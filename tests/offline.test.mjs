import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { access } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { dateiLesen, projektWurzel } from "./helpers.mjs";

const BASIS = "https://www.thuerne.de/";

// Minimaler Nachbau von Service-Worker-Umgebung, Cache Storage und Netz.
function umgebung(code, { online = true } = {}) {
  const speicher = new Map();
  const cacheFuer = (name) => {
    if (!speicher.has(name)) speicher.set(name, new Map());
    const eintraege = speicher.get(name);
    const schluessel = (anfrage, optionen = {}) => {
      const url = new URL(typeof anfrage === "string" ? anfrage : anfrage.url);
      return optionen.ignoreSearch ? `${url.origin}${url.pathname}` : url.href;
    };
    return {
      async addAll(urls) { for (const url of urls) eintraege.set(url, { url, quelle: "vorab" }); },
      async put(url, antwort) { eintraege.set(typeof url === "string" ? url : url.url, antwort); },
      async match(anfrage, optionen) {
        // Wie auf dem Webspace (Vary: User-Agent): ohne ignoreVary kein Treffer.
        if (!optionen?.ignoreVary) return undefined;
        const gesucht = schluessel(anfrage, optionen);
        for (const [url, wert] of eintraege) {
          if ((optionen?.ignoreSearch ? schluessel(url, optionen) : url) === gesucht) return wert;
        }
        return undefined;
      }
    };
  };
  const zustand = { abgemeldet: false, geholt: [], online };
  const lauscher = {};
  const self = {
    location: { href: `${BASIS}sw.js` },
    skipWaiting() {},
    clients: { claim: async () => {} },
    registration: { unregister: async () => { zustand.abgemeldet = true; } },
    addEventListener: (typ, fn) => { lauscher[typ] = fn; }
  };
  const caches = {
    open: async (name) => cacheFuer(name),
    keys: async () => [...speicher.keys()],
    delete: async (name) => speicher.delete(name),
    match: async (anfrage, optionen) => {
      for (const name of speicher.keys()) {
        const treffer = await cacheFuer(name).match(anfrage, optionen);
        if (treffer) return treffer;
      }
      return undefined;
    }
  };
  const fetch = async (anfrage) => {
    zustand.geholt.push(anfrage.url);
    if (!zustand.online) throw new TypeError("offline");
    return { ok: true, url: anfrage.url, quelle: "netz", clone() { return { ...this, quelle: "netz-kopie" }; } };
  };
  vm.runInNewContext(code, { self, caches, fetch, URL, Promise, console });
  const ausloesen = async (typ, daten = {}) => {
    let warten = Promise.resolve();
    let antwort;
    const ereignis = { ...daten, waitUntil: (p) => { warten = p; }, respondWith: (p) => { antwort = p; } };
    lauscher[typ](ereignis);
    await warten;
    return antwort === undefined ? undefined : await antwort;
  };
  return { speicher, zustand, ausloesen };
}

const anfrage = (pfad, mode = "no-cors") => ({ url: new URL(pfad, BASIS).href, method: "GET", mode });

test("OF-01: sw.js passt zur Cache-Kennung und alle vorab gespeicherten Dateien existieren", async () => {
  const code = await dateiLesen("sw.js");
  const paket = JSON.parse(await dateiLesen("package.json"));
  assert.match(code, new RegExp(`const VERSION = "${paket.siteMetadata.cacheVersion}";`));
  assert.match(code, /^const AKTIV = true;$/m);

  const { speicher, ausloesen } = umgebung(code);
  await ausloesen("install");
  const urls = [...speicher.get(`thuerne-${paket.siteMetadata.cacheVersion}`).keys()];
  assert.ok(urls.length >= 10);
  const kalender = await dateiLesen("docs/kalender.html");
  for (const url of urls) {
    const { pathname, search } = new URL(url);
    await access(new URL(`.${pathname}`, projektWurzel));
    if (search && pathname !== "/offline.html") {
      const name = pathname.split("/").pop();
      assert.ok(kalender.includes(`${name}${search}`) || name === "cookie.css" || name === "script.js",
        `${name}${search} wird von der Kalender-Seite nicht so geladen`);
    }
  }
  assert.ok(!urls.some((u) => /bilder\/|medien\/|\.ics$/.test(u)), "keine Bilder, Filme oder .ics vorab");
});

test("OF-02: online zuerst vom Server, offline Kalender aus dem Speicher, sonst Offline-Seite", async () => {
  const code = await dateiLesen("sw.js");
  const { zustand, ausloesen } = umgebung(code);
  await ausloesen("install");
  await ausloesen("activate");

  const online = await ausloesen("fetch", { request: anfrage("docs/kalender.html", "navigate") });
  assert.equal(online.quelle, "netz");
  const daten = await ausloesen("fetch", { request: anfrage("daten/termine-2027.json", "cors") });
  assert.equal(daten.quelle, "netz", "Termindatei immer zuerst vom Server");

  zustand.online = false;
  const kalender = await ausloesen("fetch", { request: anfrage("docs/kalender.html?von=app", "navigate") });
  assert.equal(kalender.quelle, "netz-kopie", "zuletzt geladene Kalender-Seite");
  const termine = await ausloesen("fetch", { request: anfrage("daten/termine-2027.json", "cors") });
  assert.equal(termine.quelle, "netz-kopie", "zuletzt geladene Termine");
  const start = await ausloesen("fetch", { request: anfrage("index.html", "navigate") });
  assert.equal(start.url, `${BASIS}offline.html`);

  const vorher = zustand.geholt.length;
  assert.equal(await ausloesen("fetch", { request: anfrage("bilder/e6bild04.jpg") }), undefined, "Bilder gehen am Speicher vorbei");
  assert.equal(await ausloesen("fetch", { request: anfrage("termine/thuerne-2027.ics") }), undefined);
  assert.equal(await ausloesen("fetch", { request: { ...anfrage("docs/kontakt.html", "navigate"), method: "POST" } }), undefined);
  assert.equal(zustand.geholt.length, vorher);
});

test("OF-03: Notausschalter löscht den Speicher und meldet den Service Worker ab", async () => {
  const code = (await dateiLesen("sw.js")).replace("const AKTIV = true;", "const AKTIV = false;");
  const { speicher, zustand, ausloesen } = umgebung(code);
  speicher.set("thuerne-alt", new Map([["x", {}]]));
  await ausloesen("install");
  await ausloesen("activate");
  assert.equal(speicher.size, 0);
  assert.equal(zustand.abgemeldet, true);
  assert.equal(await ausloesen("fetch", { request: anfrage("docs/kalender.html", "navigate") }), undefined);
});

test("OF-04: Seiten melden sw.js an, die Kalender-Seite nennt offline den Stand", async () => {
  for (const [seite, umfang] of [["index.html", "/"], ["docs/kalender.html", "/"]]) {
    const dom = new JSDOM(await dateiLesen(seite), { runScripts: "outside-only", url: new URL(seite, BASIS).href });
    const angemeldet = [];
    Object.defineProperty(dom.window.navigator, "serviceWorker", {
      value: { register: async (url, optionen) => { angemeldet.push([url, optionen.scope]); } }, configurable: true
    });
    dom.window.eval(await dateiLesen("js/script.js"));
    dom.window.dispatchEvent(new dom.window.Event("load"));
    assert.deepEqual(angemeldet, [[`${BASIS}sw.js`, umfang]], seite);
    dom.window.close();
  }

  const dom = new JSDOM(await dateiLesen("docs/kalender.html"), {
    runScripts: "outside-only", url: `${BASIS}docs/kalender.html`
  });
  Object.defineProperty(dom.window.navigator, "onLine", { value: false, configurable: true });
  dom.window.fetch = async () => ({ ok: true, status: 200, json: async () => ({ schema: "termine/v1", jahr: 2027, stand: "2027-01-05", termine: [] }) });
  dom.window.eval(await dateiLesen("js/termine.js"));
  dom.window.eval(await dateiLesen("js/kalender.js"));
  dom.window.document.dispatchEvent(new dom.window.Event("DOMContentLoaded", { bubbles: true }));
  await dom.window.KalenderTermine.geladen;
  const hinweis = dom.window.document.getElementById("termine-offline");
  assert.equal(hinweis.hidden, false);
  assert.match(hinweis.textContent, /offline.*Stand vom 5\.1\.2027/);
  dom.window.close();

  assert.match(await dateiLesen(".htaccess"), /<Files "sw\.js">/);
});
