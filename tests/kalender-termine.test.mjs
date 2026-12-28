import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { dateiLesen } from "./helpers.mjs";

const daten = {
  schema: "termine/v1",
  jahr: 2027,
  stand: "2027-01-01",
  termine: [
    { id: "2027-01-neujahrsempfang", titel: "Neujahrsempfang", kategorie: "verein",
      beginn: "2027-01-30T17:00", ort: "Dorfplatz" },
    { id: "2027-01-backtag", titel: "Backtag <b>frisch</b>", kategorie: "backes",
      beginn: "2027-01-16T10:00", ende: "2027-01-16T14:00", ort: "Houverath" },
    { id: "2027-02-backtag", titel: "Backtag", kategorie: "backes", beginn: "2027-02-13" }
  ]
};

// Lädt docs/kalender.html mit fester Uhrzeit und einem vorgegebenen fetch-Verhalten.
async function kalenderLaden({ heute, fetch }) {
  const html = await dateiLesen("docs/kalender.html");
  const skripte = [await dateiLesen("js/termine.js"), await dateiLesen("js/kalender.js")];
  const dom = new JSDOM(html, {
    runScripts: "outside-only",
    url: "https://www.thuerne.de/docs/kalender.html"
  });
  const { window } = dom;
  const EchtesDate = window.Date;
  const fest = new EchtesDate(heute).getTime();
  window.Date = class extends EchtesDate {
    constructor(...werte) { super(...(werte.length ? werte : [fest])); }
    static now() { return fest; }
  };
  window.fetch = fetch;
  window.console.warn = () => {};
  skripte.forEach((skript) => window.eval(skript));
  window.document.dispatchEvent(new window.Event("DOMContentLoaded", { bubbles: true }));
  await window.KalenderTermine.geladen;
  return dom;
}

const antwortMit = (inhalt) => async (url) => {
  antwortMit.letzteUrl = url;
  return { ok: true, status: 200, json: async () => structuredClone(inhalt) };
};

test("TE-02: Termine aus der JSON-Datei erscheinen, vergangene sind ausgeblendet", async () => {
  const dom = await kalenderLaden({ heute: "2027-01-20T09:00:00", fetch: antwortMit(daten) });
  const { document } = dom.window;

  assert.equal(antwortMit.letzteUrl, "../daten/termine-2027.json");
  const gruppen = [...document.querySelectorAll("#termine-aus-datei .monatsgruppe")];
  assert.deepEqual(gruppen.map((g) => g.dataset.monat), ["2027-01", "2027-02"]);

  const januar = gruppen[0];
  assert.equal(januar.hidden, false, "Januar ist die nächste Gruppe");
  assert.equal(gruppen[1].hidden, true, "nur die nächste Gruppe ist sichtbar");
  assert.equal(januar.querySelector("h3").textContent, "Januar 2027");

  const karten = [...januar.querySelectorAll(".termin-karte")];
  assert.deepEqual(karten.map((k) => k.dataset.terminId), ["2027-01-backtag", "2027-01-neujahrsempfang"]);
  assert.equal(karten[0].hidden, true, "16.1. liegt vor dem 20.1.");
  assert.equal(karten[1].hidden, false);
  assert.equal(karten[1].querySelector("time").getAttribute("datetime"), "2027-01-30");
  assert.match(karten[1].textContent, /Samstag, 17:00 Uhr, Dorfplatz/);

  assert.equal(karten[0].querySelector("h4").textContent, "Backtag <b>frisch</b>", "Text wird nicht als HTML gelesen");
  assert.equal(karten[0].querySelector("h4 b"), null);
  assert.match(karten[0].textContent, /Samstag, 10:00–14:00 Uhr, Houverath/);

  assert.equal(document.getElementById("keine-monatstermine").hidden, true);
  assert.equal(document.getElementById("termine-fehler").hidden, true);
  dom.window.close();
});

test("TE-03: jeder Termin hat „In meinen Kalender“, das Jahres-Abo nutzt webcal", async () => {
  const dom = await kalenderLaden({ heute: "2027-01-02T09:00:00", fetch: antwortMit(daten) });
  const { document } = dom.window;

  const links = [...document.querySelectorAll("#termine-aus-datei .termin-ics")];
  assert.equal(links.length, 3);
  assert.equal(links[0].getAttribute("href"), "../termine/2027-01-backtag.ics");
  assert.equal(links[0].getAttribute("download"), "2027-01-backtag.ics");
  assert.match(links[0].getAttribute("aria-label"), /16\. Januar/);

  assert.equal(document.getElementById("termine-abo").hidden, false);
  assert.equal(document.getElementById("termine-abo-link").getAttribute("href"),
    "webcal://www.thuerne.de/termine/thuerne-2027.ics");
  dom.window.close();
});

test("TE-02: ohne Termine 2027 bleibt der Januar-Hinweis sichtbar und kein Abo", async () => {
  const dom = await kalenderLaden({
    heute: "2026-12-10T09:00:00",
    fetch: antwortMit({ ...daten, termine: [] })
  });
  const { document } = dom.window;
  assert.equal(document.getElementById("keine-monatstermine").hidden, false);
  assert.match(document.getElementById("keine-monatstermine").textContent, /keine zukünftigen Veranstaltungen/);
  assert.equal(document.getElementById("termine-abo").hidden, true);
  assert.equal(document.getElementById("termine-fehler").hidden, true);
  dom.window.close();
});

test("TE-04: kann die Datei nicht geladen werden, erscheint der Hinweis", async () => {
  for (const fetch of [
    async () => { throw new TypeError("Netzwerkfehler"); },
    async () => ({ ok: false, status: 404, json: async () => ({}) }),
    undefined
  ]) {
    const dom = await kalenderLaden({ heute: "2027-01-20T09:00:00", fetch });
    const { document } = dom.window;
    assert.equal(document.getElementById("termine-fehler").hidden, false);
    assert.equal(document.getElementById("keine-monatstermine").hidden, true);
    assert.equal(document.querySelectorAll("#termine-aus-datei .monatsgruppe").length, 0);
    assert.ok(document.querySelector("#termine-fehler a[href='kontakt.html']"));
    dom.window.close();
  }
});
