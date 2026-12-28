import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";
import { dateiLesen, projektWurzel } from "./helpers.mjs";

/*
  Diese Hilfsfunktion lädt nur das neutrale HTML und das Startfenster-Skript.
  Das Testdatum wird anschließend ausdrücklich übergeben, damit die Tests auch
  nach dem echten Veranstaltungsdatum unverändert funktionieren.
*/
async function startseiteVorbereiten({ startbildAktiv = true } = {}) {
  const dom = new JSDOM(await dateiLesen("index.html"), {
    runScripts: "outside-only",
    url: "https://www.thuerne.de/index.html"
  });
  const dialog = dom.window.document.getElementById("start-hinweis");

  // JSDOM zeichnet den Dialogzustand nach, ohne ein sichtbares Fenster zu öffnen.
  dialog.showModal = function showModal() {
    this.open = true;
  };
  dialog.close = function close() {
    this.open = false;
  };

  /*
    Für den Ausschalttest wird ausschließlich im Arbeitsspeicher eine zweite
    Schalterstellung erzeugt. Die Projektdatei selbst bleibt dabei unverändert.
  */
  const startHinweisQuelltext = (await dateiLesen("js/start-hinweis.js")).replace(
    "const STARTBILD_AKTIV = true;",
    `const STARTBILD_AKTIV = ${startbildAktiv};`
  );
  dom.window.eval(startHinweisQuelltext);
  return dom;
}

test("redaktioneller Schalter kann das Startbild vollständig ausschalten", async () => {
  const dom = await startseiteVorbereiten({ startbildAktiv: false });
  const ergebnis = dom.window.StartHinweis.initialisieren();
  const dialog = dom.window.document.getElementById("start-hinweis");

  assert.equal(dom.window.StartHinweis.startbildAktiv, false);
  assert.equal(ergebnis.typ, "deaktiviert");
  assert.equal(dialog.open, false);
  assert.equal(dialog.dataset.initialisiert, "deaktiviert");
  assert.equal(dom.window.localStorage.length, 0);
  dom.window.close();
});

test("Startbild-Pool enthält den vollständigen nummerierten Galeriebestand", async () => {
  const dom = await startseiteVorbereiten();
  const vorhandeneGaleriebilder = (await readdir(new URL("bilder/", projektWurzel)))
    .filter((datei) => /^[ae]\d+bild\d+\.(?:jpe?g|png)$/i.test(datei))
    .map((datei) => `bilder/${datei}`)
    .sort();
  const startbildPool = [...dom.window.StartHinweis.galeriebilder].sort();
  const ausgenommen = [...dom.window.StartHinweis.nichtAlsStartbild];

  // Jedes nummerierte Galeriebild steht genau einmal: im Pool oder in der Ausnahmeliste.
  assert.deepEqual([...startbildPool, ...ausgenommen].sort(), vorhandeneGaleriebilder);
  assert.equal(new Set(startbildPool).size, startbildPool.length);
  assert.ok(!startbildPool.some((bild) => ausgenommen.includes(bild)));
  assert.ok(ausgenommen.includes("bilder/e4bild08.jpeg"), "Flyer von 2023 nicht als Startbild");
  assert.ok(ausgenommen.includes("bilder/e3bild01.jpg"), "Flyer Pflanzenbörse nicht als Startbild");
  assert.equal(startbildPool.length, 53);
  dom.window.close();
});

test("vor Veranstaltungsbeginn erscheint die zeitlich nächste Einladung", async () => {
  const dom = await startseiteVorbereiten();
  const ergebnis = dom.window.StartHinweis.initialisieren({
    jetzt: new Date("2026-11-28T13:59:59+01:00")
  });
  const { document } = dom.window;

  assert.equal(ergebnis.typ, "veranstaltung");
  assert.equal(document.getElementById("start-hinweis").open, true);
  assert.equal(document.getElementById("start-hinweis-titel").textContent, "4. Thürne-Adventsmarkt");
  assert.equal(
    document.getElementById("start-hinweis-bild").getAttribute("src"),
    "bilder/adventsmarkt-2026-flyer.jpg"
  );
  assert.match(document.getElementById("start-hinweis-link").href, /service\.html#adventsmarkt$/);
  dom.window.close();
});

test("nach dem Adventsmarkt erscheint bis Heiligabend das Krippenbild der Adventszeit", async () => {
  const dom = await startseiteVorbereiten();
  const ergebnis = dom.window.StartHinweis.initialisieren({
    jetzt: new Date("2026-12-03T09:00:00+01:00")
  });
  const { document } = dom.window;

  assert.equal(ergebnis.typ, "veranstaltung");
  assert.equal(document.getElementById("start-hinweis-kategorie").textContent, "Frohe Adventszeit");
  assert.equal(document.getElementById("start-hinweis-bild").getAttribute("src"), "bilder/e6bild04.jpg");
  assert.match(document.getElementById("start-hinweis-link").href, /galerie\.html#galerie-adventsmarkt-2026$/);

  // Letzter Moment am 24. Dezember: Das Krippenbild bleibt noch sichtbar.
  const heiligabend = dom.window.StartHinweis.naechsteVeranstaltung(new Date("2026-12-24T23:59:59+01:00"));
  assert.equal(heiligabend.bild, "bilder/e6bild04.jpg");
  dom.window.close();
});

test("Silvester zeigt Feuerwerk, bei reduzierter Bewegung nur das Bild", async () => {
  const dom = await startseiteVorbereiten();
  const { window } = dom;
  const zeichnung = new Proxy({}, { get: () => () => {}, set: () => true });
  window.HTMLCanvasElement.prototype.getContext = () => zeichnung;
  window.requestAnimationFrame = () => 1;
  window.cancelAnimationFrame = () => {};

  const ergebnis = window.StartHinweis.initialisieren({
    jetzt: new Date("2026-12-31T20:00:00+01:00")
  });
  const { document } = window;
  assert.equal(ergebnis.typ, "veranstaltung");
  assert.equal(document.getElementById("start-hinweis-kategorie").textContent, "Silvester");
  const canvas = document.querySelector(".start-hinweis-feuerwerk");
  assert.ok(canvas);
  assert.equal(canvas.getAttribute("aria-hidden"), "true");
  window.close();

  const ruhig = await startseiteVorbereiten();
  ruhig.window.matchMedia = () => ({ matches: true });
  ruhig.window.requestAnimationFrame = () => 1;
  ruhig.window.StartHinweis.initialisieren({ jetzt: new Date("2026-12-31T20:00:00+01:00") });
  assert.equal(ruhig.window.document.querySelector(".start-hinweis-feuerwerk"), null);
  ruhig.window.close();
});

test("Kette der Jahresausklang-Einträge schaltet zeitlich ohne Lücke um", async () => {
  const dom = await startseiteVorbereiten();
  const titel = (zeit) => dom.window.StartHinweis.naechsteVeranstaltung(new Date(zeit))?.kategorie;
  assert.equal(titel("2026-12-24T23:59:59+01:00"), "Frohe Adventszeit");
  assert.equal(titel("2026-12-25T00:00:00+01:00"), "Frohe Weihnachten");
  assert.equal(titel("2026-12-30T23:59:59+01:00"), "Frohe Weihnachten");
  assert.equal(titel("2026-12-31T00:00:00+01:00"), "Silvester");
  assert.equal(titel("2027-01-01T00:00:00+01:00"), "Neujahr");
  assert.equal(titel("2027-01-07T00:00:00+01:00"), undefined);
  assert.equal(titel("2027-01-08T00:00:00+01:00"), "Ein Blick rund um den Thürne");

  // Neujahrsgruß bis Dreikönig mit eigenem Bild und Link auf das App-Angebot.
  const neujahr = dom.window.StartHinweis.naechsteVeranstaltung(new Date("2027-01-06T20:00:00+01:00"));
  assert.equal(neujahr.bild, "bilder/neujahr-2027.jpg");
  assert.equal(neujahr.link, "docs/kalender.html#app-installieren");
  await dateiLesen("bilder/neujahr-2027.jpg", "latin1");
  assert.match(await dateiLesen("docs/kalender.html"), /id="app-installieren"/);
  dom.window.close();
});

test("ab Veranstaltungsbeginn erscheint ein Galeriebild statt der Einladung", async () => {
  const dom = await startseiteVorbereiten();
  const ergebnis = dom.window.StartHinweis.initialisieren({
    jetzt: new Date("2027-02-10T00:00:00+01:00"),
    zufall: () => 0
  });
  const { document } = dom.window;

  assert.equal(ergebnis.typ, "galerie");
  assert.equal(
    document.getElementById("start-hinweis-titel").textContent,
    "Willkommen in unserer Dörfergemeinschaft"
  );
  assert.match(document.getElementById("start-hinweis-link").href, /docs\/galerie\.html$/);
  assert.match(document.getElementById("start-hinweis-bild").getAttribute("src"), /^bilder\//);
  dom.window.close();
});

test("das Startfenster erscheint nur einmal pro Browser-Sitzung", async () => {
  const dom = await startseiteVorbereiten();
  const { document, sessionStorage } = dom.window;
  const optionen = { jetzt: new Date("2026-12-03T09:00:00+01:00") };

  const erster = dom.window.StartHinweis.beiSeitenstart(optionen);
  assert.equal(erster.typ, "veranstaltung");
  assert.equal(document.getElementById("start-hinweis").open, true);
  assert.equal(sessionStorage.getItem("startHinweisInDieserSitzungGezeigt"), "1");

  // Neuer Seitenaufruf in derselben Sitzung (Wechsel über das Menü).
  const dialog = document.getElementById("start-hinweis");
  dialog.open = false;
  dialog.dataset.initialisiert = "false";
  const zweiter = dom.window.StartHinweis.beiSeitenstart(optionen);
  assert.equal(zweiter.typ, "bereits-gezeigt");
  assert.equal(dialog.open, false);

  // Neue Sitzung: Der Speicher ist leer, das Fenster erscheint wieder.
  sessionStorage.clear();
  dialog.dataset.initialisiert = "false";
  assert.equal(dom.window.StartHinweis.beiSeitenstart(optionen).typ, "veranstaltung");
  dom.window.close();
});

test("zwei aufeinanderfolgende Starts wählen unterschiedliche Galeriebilder", async () => {
  const dom = await startseiteVorbereiten();
  const { document } = dom.window;
  const optionen = {
    jetzt: new Date("2027-02-10T12:00:00+01:00"),
    zufall: () => 0
  };

  dom.window.StartHinweis.initialisieren(optionen);
  const erstesBild = document.getElementById("start-hinweis-bild").getAttribute("src");

  // Simuliert einen neuen Seitenstart mit erhaltenem localStorage.
  document.getElementById("start-hinweis").dataset.initialisiert = "false";
  dom.window.StartHinweis.initialisieren(optionen);
  const zweitesBild = document.getElementById("start-hinweis-bild").getAttribute("src");

  assert.notEqual(zweitesBild, erstesBild);
  dom.window.close();
});

test("Bildfehler führen zu Reservebildern und nie zu einem leeren Fenster", async () => {
  const dom = await startseiteVorbereiten();
  const { document, Event } = dom.window;
  dom.window.StartHinweis.initialisieren({
    jetzt: new Date("2027-02-10T12:00:00+01:00"),
    zufall: () => 0
  });

  const bild = document.getElementById("start-hinweis-bild");
  // Der vollständige konfigurierte Pool schlägt nacheinander fehl.
  for (let index = 0; index < dom.window.StartHinweis.galeriebilder.length; index += 1) {
    bild.dispatchEvent(new Event("error"));
  }

  assert.equal(bild.hidden, true);
  assert.match(document.getElementById("start-hinweis-beschreibung").textContent, /nicht geladen/i);
  assert.ok(document.getElementById("start-hinweis-titel").textContent.trim());
  dom.window.close();
});

test("Schaltfläche und abgedunkelter Hintergrund schließen das Startfenster", async () => {
  const dom = await startseiteVorbereiten();
  const { document, MouseEvent } = dom.window;
  const dialog = document.getElementById("start-hinweis");

  dom.window.StartHinweis.initialisieren({
    jetzt: new Date("2026-07-30T12:00:00+02:00")
  });
  document.querySelector(".start-hinweis-schliessen").click();
  assert.equal(dialog.open, false);

  dialog.open = true;
  dialog.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.equal(dialog.open, false);
  dom.window.close();
});

test("responsive CSS begrenzt Startfenster und Bild in Breite und Höhe", async () => {
  const css = await dateiLesen("css/style.css");

  // Diese Regeln sichern insbesondere kleine Geräte und das Querformat ab.
  assert.match(css, /\.start-hinweis\s*\{[^}]*max-height:\s*calc\(100dvh - 2rem\)/s);
  assert.match(css, /\.start-hinweis-bild\s*\{[^}]*object-fit:\s*contain/s);
  assert.match(css, /\.start-hinweis-bild\s*\{[^}]*object-position:\s*center top/s);
  assert.match(css, /\.start-hinweis-bild\s*\{[^}]*border:\s*2px solid/s);
  assert.match(css, /@media \(orientation:\s*landscape\) and \(max-height:\s*600px\)/);
  assert.doesNotMatch(css, /\.start-hinweis-bild\s*\{[^}]*height:\s*calc\(100dvh - 2rem\)/s);
});
