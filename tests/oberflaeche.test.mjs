import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { dateiLesen, ereignisseVerarbeiten, seiteLaden } from "./helpers.mjs";

test("Navigation, Cookie-Hinweis und Nach-oben-Schaltfläche funktionieren", async () => {
  // Der allgemeine Seitencode bleibt unabhängig vom redaktionellen Startfenster.
  const dom = await seiteLaden("index.html", ["js/script.js"]);
  const { document, Event } = dom.window;
  const menue = document.getElementById("menu");
  const menueSchalter = document.getElementById("menu-toggle");

  menueSchalter.click();
  assert.ok(menue.classList.contains("visible"));
  assert.equal(menueSchalter.getAttribute("aria-expanded"), "true");

  document.getElementById("cookie-accept").click();
  assert.equal(dom.window.localStorage.getItem("cookieAccepted"), "true");
  assert.ok(document.getElementById("cookie-banner").classList.contains("hidden"));

  const filmDesMonats = document.querySelector("video.monatsmedium");
  assert.equal(filmDesMonats.querySelector("source").getAttribute("src"), "medien/eis-am-bach-2026-12.mp4");
  assert.equal(filmDesMonats.querySelector("source").getAttribute("type"), "video/mp4");
  assert.equal(document.querySelector(".monatsfilm-platzhalter"), null);

  Object.defineProperty(dom.window, "scrollY", { configurable: true, value: 400 });
  dom.window.dispatchEvent(new Event("scroll"));
  assert.equal(document.getElementById("back-to-top").style.display, "block");
  dom.window.close();
});

test("Kalender wird erst nach Zustimmung eingebettet und wieder ausgeblendet", async () => {
  const dom = await seiteLaden("docs/kalender.html", ["js/kalender.js"]);
  const { document } = dom.window;
  const schalter = document.getElementById("kalender-laden");
  const container = document.getElementById("kalender-container");

  assert.equal(container.querySelector("iframe"), null);
  schalter.click();
  assert.ok(container.querySelector("iframe"));
  assert.equal(schalter.getAttribute("aria-expanded"), "true");
  assert.ok(!container.classList.contains("hidden"));

  schalter.click();
  assert.equal(schalter.getAttribute("aria-expanded"), "false");
  assert.ok(container.classList.contains("hidden"));
  dom.window.close();
});

test("Service-Padlets lassen sich öffnen und schließen", async () => {
  const dom = await seiteLaden("docs/service.html", ["js/service.js"]);
  const { document } = dom.window;

  // Die Termine 2027 stehen ohne Uhrzeit in der Liste; der Schalter nennt den nächsten Backtag.
  assert.match(document.querySelector(".termine-hinweis").textContent, /Details folgen/);
  dom.window.ServicePadlets.backterminAktualisieren(new Date(2027, 0, 10));
  assert.equal(
    document.getElementById("padlet-toggle").textContent,
    "Brotbacken am 13.03.2027 – Padlet laden"
  );
  // Nach dem letzten Backtag des Jahres gibt es keinen neuen Termin.
  dom.window.ServicePadlets.backterminAktualisieren(new Date(2027, 10, 1));
  assert.equal(
    document.getElementById("padlet-toggle").textContent.trim(),
    "Brotbacken – derzeit kein neuer Backtermin"
  );
  const kuenftigerTesttermin = document.createElement("li");
  kuenftigerTesttermin.dataset.backtermin = "2026-10-17";
  document.querySelector(".termine-liste").appendChild(kuenftigerTesttermin);

  dom.window.ServicePadlets.backterminAktualisieren(new Date(2026, 8, 12));
  assert.equal(
    document.getElementById("padlet-toggle").textContent,
    "Brotbacken am 17.10.2026 – Padlet laden"
  );

  document.getElementById("padlet-toggle").click();
  assert.ok(document.querySelector("#padlet-container iframe"));
  assert.equal(
    document.getElementById("padlet-toggle").textContent,
    "Brotbacken am 17.10.2026 – Padlet ausblenden"
  );
  document.getElementById("padlet-toggle").click();
  assert.equal(document.querySelector("#padlet-container iframe"), null);

  const vergangenerTesttermin = document.createElement("li");
  vergangenerTesttermin.dataset.backtermin = "2026-09-12";
  document.querySelector(".termine-liste").appendChild(vergangenerTesttermin);

  dom.window.ServicePadlets.backterminAktualisieren(new Date(2026, 8, 13));
  assert.equal(
    document.getElementById("padlet-toggle").textContent,
    "Brotbacken am 12.09.2026 – Padlet laden"
  );

  dom.window.ServicePadlets.backterminAktualisieren(new Date(2026, 9, 1));
  assert.equal(
    document.getElementById("padlet-toggle").textContent,
    "Brotbacken am 17.10.2026 – Padlet laden"
  );

  dom.window.ServicePadlets.backterminAktualisieren(new Date(2026, 8, 14));
  assert.equal(
    document.getElementById("padlet-toggle").textContent,
    "Brotbacken am 17.10.2026 – Padlet laden"
  );

  document.getElementById("padlet-toggle2").click();
  assert.ok(document.querySelector("#padlet-container2 iframe"));
  dom.window.close();
});

test("Herbstwanderung ist auf Start- und Serviceseite als Rückblick mit Fotos verlinkt", async () => {
  const startseite = new JSDOM(await dateiLesen("index.html"));
  const serviceseite = new JSDOM(await dateiLesen("docs/service.html"));
  const startLink = startseite.window.document.querySelector(
    'a[href="docs/galerie.html#galerie-herbstwanderung-2026"]'
  );
  const serviceLink = serviceseite.window.document.querySelector(
    'a[href="galerie.html#galerie-herbstwanderung-2026"]'
  );

  assert.ok(startLink);
  assert.match(
    startLink.closest(".aktuelles-karte").textContent,
    /Großartiges Wetter, beste Stimmung/
  );
  assert.ok(serviceLink);
  assert.ok(serviceseite.window.document.querySelector(
    '.herbstwanderung-rueckblick img[src="../bilder/e5bild03.jpg"]'
  ));
  assert.match(
    serviceseite.window.document.getElementById("herbstwanderung").textContent,
    /Großartiges Wetter, beste Stimmung/
  );
  assert.equal(
    serviceseite.window.document.querySelector('[data-backtermin="2026-09-12"]'),
    null
  );

  startseite.window.close();
  serviceseite.window.close();
});

test("Adventsmarkt 2026 ist auf Start- und Serviceseite als Rückblick mit Fotos verlinkt", async () => {
  const startseite = new JSDOM(await dateiLesen("index.html"));
  const serviceseite = new JSDOM(await dateiLesen("docs/service.html"));
  const rueckblick = startseite.window.document.querySelector(
    'a[href="docs/galerie.html#galerie-adventsmarkt-2026"]'
  )?.closest(".aktuelles-karte");
  const service = serviceseite.window.document;

  assert.ok(rueckblick);
  assert.match(rueckblick.textContent, /4\. Thürne-Adventsmarkt: ein voller Erfolg/);
  // Die abgelaufene Einladung steht nicht mehr unter "Aktuelles".
  assert.equal(startseite.window.document.querySelector('a[href="docs/service.html#adventsmarkt"]'), null);
  assert.ok(service.getElementById("adventsmarkt"));
  assert.ok(service.querySelector('a[href="galerie.html#galerie-adventsmarkt-2026"] img[src="../bilder/e6bild04.jpg"]'));
  // Die Termine 2027 stehen auf der Serviceseite, der Anker für den Italienischen Abend existiert.
  assert.equal(service.querySelectorAll("#backtermine time[datetime^='2027-']").length, 9);
  assert.equal(service.querySelectorAll("#backtermine [data-backtermin^='2027-']").length, 6);
  assert.ok(service.getElementById("italienischer-abend"));
  // Die Terminübersicht 2026 bleibt bis zum Jahresende verlinkt (im Januar entfernen).
  assert.ok(service.querySelector('a[href="./termine2026.pdf"]'));

  startseite.window.close();
  serviceseite.window.close();
});

test("Galerie lädt, sortiert, zeigt Beschriftungen und schützt das Speichern", async () => {
  const html = await dateiLesen("docs/galerie.html");
  const dom = new JSDOM(html, {
    runScripts: "outside-only",
    url: "https://www.thuerne.de/docs/galerie.html"
  });
  const { document } = dom.window;
  const abschnittIds = [...document.querySelectorAll(".galerie-ereignis")].map(({ id }) => id);
  const anfragen = [];

  dom.window.fetch = async (_url, optionen = {}) => {
    anfragen.push(optionen);
    if ((optionen.method || "GET") === "PUT") {
      return {
        ok: true,
        json: async () => ({
          gespeichert: true,
          aktualisiertAm: "2026-07-31T05:30:00.000Z"
        })
      };
    }
    return {
      ok: true,
      json: async () => ({
        reihenfolge: [...abschnittIds].reverse(),
        aktualisiertAm: "2026-07-31T05:00:00.000Z"
      })
    };
  };
  dom.window.HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  dom.window.HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };

  dom.window.eval(await dateiLesen("js/galerie.js"));
  assert.equal(
    document.getElementById("galerie-sortierung-speichern").disabled,
    true,
    "Speichern ist vor dem zentralen Laden nicht gesperrt"
  );
  await ereignisseVerarbeiten();
  await ereignisseVerarbeiten();

  assert.equal(
    document.querySelector(".galerie-ereignis").id,
    abschnittIds.at(-1),
    "zentrale Reihenfolge wurde nicht angewendet"
  );
  assert.equal(document.querySelectorAll("#galerie-sortierliste > li").length, abschnittIds.length);
  assert.equal(document.getElementById("galerie-sortierung-speichern").disabled, false);
  assert.match(
    document.getElementById("galerie-sortierung-status").textContent,
    /Zentrale Reihenfolge aktiv.*zuletzt geändert/i
  );

  const ersterTitel = document.querySelector("#galerie-sortierliste > li span").textContent;
  document.querySelector("#galerie-sortierliste > li button:nth-child(2)").click();
  assert.notEqual(
    document.querySelector("#galerie-sortierliste > li span").textContent,
    ersterTitel,
    "Pfeil nach unten hat die Reihenfolge nicht geändert"
  );

  const beschriftungen = document.getElementById("galerie-beschriftungen-schalter");
  beschriftungen.click();
  assert.equal(beschriftungen.getAttribute("aria-pressed"), "true");
  assert.equal(document.getElementById("galerie-nummernkreise").hidden, false);

  document.getElementById("galerie-sortierung-speichern").click();
  assert.equal(document.getElementById("galerie-speicherdialog").open, true);

  document.getElementById("galerie-redaktions-pin").value = "kurz";
  document.getElementById("galerie-speichern-bestaetigen").click();
  await ereignisseVerarbeiten();
  assert.match(document.getElementById("galerie-dialog-status").textContent, /mindestens acht/i);

  document.getElementById("galerie-redaktions-pin").value = "gueltige-test-pin";
  document.getElementById("galerie-speichern-bestaetigen").click();
  await ereignisseVerarbeiten();
  assert.equal(anfragen.filter(({ method }) => method === "PUT").length, 1);
  assert.match(document.getElementById("galerie-sortierung-status").textContent, /gespeichert/i);
  dom.window.close();
});

test("Galeriespeichern bleibt außerhalb der Live-Seite vollständig gesperrt", async () => {
  const html = await dateiLesen("docs/galerie.html");
  const dom = new JSDOM(html, {
    runScripts: "outside-only",
    url: "http://127.0.0.1:8765/docs/galerie.html"
  });
  const { document } = dom.window;
  let anfragen = 0;
  dom.window.fetch = async () => {
    anfragen += 1;
    return {
      ok: true,
      json: async () => ({
        reihenfolge: ["galerie-aktionen"],
        aktualisiertAm: "2026-07-31T05:00:00.000Z"
      })
    };
  };

  dom.window.eval(await dateiLesen("js/galerie.js"));
  await ereignisseVerarbeiten();

  assert.equal(anfragen, 0, "Vorschauseite hat den zentralen Speicher angesprochen");
  assert.equal(document.getElementById("galerie-sortierung-speichern").disabled, true);
  assert.match(document.getElementById("galerie-sortierung-status").textContent, /Vorschauseite/i);
  dom.window.close();
});
