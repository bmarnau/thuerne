import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { dateiLesen } from "./helpers.mjs";

const daten = {
  schema: "termine/v1",
  jahr: 2027,
  stand: "2027-01-01",
  termine: [
    { id: "2027-01-backtag", titel: "Backtag", kategorie: "backes",
      beginn: "2027-01-16T10:00", ende: "2027-01-16T14:00", ort: "Houverath" },
    { id: "2027-01-empfang", titel: "Neujahrsempfang", kategorie: "verein", beginn: "2027-01-30T17:00" },
    { id: "2027-03-backtag", titel: "Backtag", kategorie: "backes", beginn: "2027-03-13T10:00" }
  ]
};
const antwort = (inhalt) => async () => ({ ok: true, status: 200, json: async () => structuredClone(inhalt) });

async function seite(pfad, skripte, vorbereiten = () => {}) {
  const dom = new JSDOM(await dateiLesen(pfad), {
    runScripts: "outside-only",
    url: new URL(pfad, "https://www.thuerne.de/").href
  });
  vorbereiten(dom.window);
  for (const skript of skripte) dom.window.eval(await dateiLesen(skript));
  dom.window.document.dispatchEvent(new dom.window.Event("DOMContentLoaded", { bubbles: true }));
  return dom;
}

function geraet(fenster, { userAgent = "Mozilla/5.0 (Linux; Android 14) Chrome/130", standalone = false } = {}) {
  Object.defineProperty(fenster.navigator, "userAgent", { value: userAgent, configurable: true });
  fenster.matchMedia = (abfrage) => ({ matches: standalone && abfrage.includes("standalone") });
}

test("WA-03: Android zeigt den Knopf erst, wenn der Browser die Installation anbietet", async () => {
  const dom = await seite("docs/kalender.html", ["js/app-installieren.js"], (w) => geraet(w));
  const { window } = dom;
  const d = window.document;
  const knopf = d.getElementById("app-installieren-knopf");
  assert.equal(knopf.hidden, true);
  assert.equal(d.getElementById("app-anleitung-allgemein").hidden, false);

  let gefragt = 0;
  const angebot = new window.Event("beforeinstallprompt", { cancelable: true });
  angebot.prompt = async () => { gefragt += 1; };
  angebot.userChoice = Promise.resolve({ outcome: "accepted" });
  window.dispatchEvent(angebot);
  assert.equal(angebot.defaultPrevented, true);
  assert.equal(knopf.hidden, false);
  assert.equal(d.getElementById("app-anleitung-allgemein").hidden, true);

  knopf.click();
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(gefragt, 1);
  assert.equal(knopf.hidden, true);
  assert.equal(d.getElementById("app-installiert").hidden, false);
  window.close();
});

test("WA-03: iPhone zeigt die Anleitung, die installierte App blendet den Abschnitt aus", async () => {
  const ios = await seite("docs/kalender.html", ["js/app-installieren.js"], (w) => geraet(w, {
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) Version/17.5 Mobile Safari/604.1"
  }));
  const d = ios.window.document;
  assert.equal(d.getElementById("app-anleitung-ios").hidden, false);
  assert.equal(d.getElementById("app-anleitung-allgemein").hidden, true);
  assert.equal(d.getElementById("app-installieren-knopf").hidden, true);
  assert.equal(d.querySelectorAll("#app-anleitung-ios li").length, 3);
  ios.window.close();

  const app = await seite("docs/kalender.html", ["js/app-installieren.js"], (w) => geraet(w, { standalone: true }));
  assert.equal(app.window.document.getElementById("app-installieren").hidden, true);
  app.window.close();
});

test("Serviceseite: künftige Backes-Termine aus der Termindatei setzen den Padlet-Schalter", async () => {
  const dom = await seite("docs/service.html", ["js/service.js", "js/termine.js", "js/service-termine.js"],
    (w) => { w.fetch = antwort(daten); });
  const { window } = dom;
  const anzahl = await window.ServiceTermine.backesTermineLaden(window.document, new window.Date(2027, 0, 20));
  // Beim automatischen Laden (echtes Datum) und beim Testaufruf werden Einträge angehängt;
  // maßgeblich ist der zweite Aufruf mit festem Datum.
  assert.equal(anzahl, 1, "nur der Backtag im März liegt nach dem 20.1.");
  const eintraege = [...window.document.querySelectorAll("#backes-termine li")];
  const letzter = eintraege.at(-1);
  assert.equal(letzter.dataset.backtermin, "2027-03-13");
  assert.match(letzter.textContent, /Samstag, 13\. März, 10:00 Uhr/);
  assert.equal(letzter.querySelector("a.termin-ics").getAttribute("href"), "../termine/2027-03-backtag.ics");
  assert.equal(window.document.getElementById("backes-termine").hidden, false);
  assert.equal(window.document.querySelector("#backtermine .termine-hinweis").hidden, true);
  assert.match(window.document.getElementById("padlet-toggle").textContent, /Brotbacken am 13\.03\.2027/);
  window.close();
});

test("Startfenster nennt ohne eigenen Eintrag den nächsten Termin der nächsten 30 Tage", async () => {
  const dom = await seite("index.html", ["js/termine.js", "js/start-hinweis.js"], (w) => {
    w.fetch = antwort(daten);
    w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    w.HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
  });
  const { window } = dom;
  const dialog = window.document.getElementById("start-hinweis");
  delete dialog.dataset.initialisiert;

  const ergebnis = window.StartHinweis.initialisieren({ jetzt: new window.Date("2027-01-10T12:00:00+01:00"), zufall: () => 0 });
  assert.equal(ergebnis.typ, "galerie");
  const termin = await ergebnis.terminGeladen;
  assert.equal(termin.id, "2027-01-backtag");
  assert.equal(window.document.getElementById("start-hinweis-kategorie").textContent, "Nächster Termin");
  assert.equal(window.document.getElementById("start-hinweis-titel").textContent, "Backtag");
  assert.match(window.document.getElementById("start-hinweis-beschreibung").textContent, /Samstag, 16\. Januar, 10:00–14:00 Uhr, Houverath/);
  assert.equal(window.document.getElementById("start-hinweis-link").getAttribute("href"), "docs/kalender.html");

  delete dialog.dataset.initialisiert;
  const spaeter = window.StartHinweis.initialisieren({ jetzt: new window.Date("2027-01-31T12:00:00+01:00"), zufall: () => 0 });
  assert.equal(await spaeter.terminGeladen, null, "nächster Termin erst am 13.3. – mehr als 30 Tage");
  assert.equal(window.document.getElementById("start-hinweis-kategorie").textContent, "Ein Blick rund um den Thürne");
  window.close();
});

test("TE-06: ohne Termine 2027 zeigen Serviceseite und Startfenster nur einen Hinweis", async () => {
  const leer = { ...daten, termine: [] };
  const service = await seite("docs/service.html", ["js/service.js", "js/termine.js", "js/service-termine.js"],
    (w) => { w.fetch = antwort(leer); });
  const w = service.window;
  assert.equal(await w.ServiceTermine.backesTermineLaden(w.document, new w.Date(2027, 0, 2)), 0);
  assert.equal(w.document.getElementById("backes-termine").hidden, true);
  assert.equal(w.document.querySelector("#backtermine .termine-hinweis").hidden, false);
  assert.match(w.document.querySelector("#backtermine .termine-hinweis").textContent, /in Kürze/);
  assert.match(w.document.getElementById("padlet-toggle").textContent, /derzeit kein neuer Backtermin/);
  w.close();

  const start = await seite("index.html", ["js/termine.js", "js/start-hinweis.js"], (fenster) => {
    fenster.fetch = antwort(leer);
    fenster.HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
  });
  const dialog = start.window.document.getElementById("start-hinweis");
  delete dialog.dataset.initialisiert;
  const ergebnis = start.window.StartHinweis.initialisieren({ jetzt: new start.window.Date("2027-01-10T12:00:00+01:00"), zufall: () => 0 });
  assert.equal(await ergebnis.terminGeladen, null);
  assert.equal(start.window.document.getElementById("start-hinweis-kategorie").textContent, "Ein Blick rund um den Thürne");
  start.window.close();
});
