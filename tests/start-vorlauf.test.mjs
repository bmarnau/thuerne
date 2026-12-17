import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { dateiLesen } from "./helpers.mjs";

/*
  Prüft die Vorlauf-Logik (START_VORLAUF_TAGE, anzeigeAb) und den
  Jahrespool im Januar/Februar. Die Einträge werden nur im Arbeitsspeicher
  ersetzt; die Projektdatei bleibt unverändert.
*/
async function startfensterMit(eintraegeQuelltext) {
  const dom = new JSDOM(await dateiLesen("index.html"), {
    runScripts: "outside-only",
    url: "https://www.thuerne.de/index.html"
  });
  let quelltext = await dateiLesen("js/start-hinweis.js");
  if (eintraegeQuelltext) {
    quelltext = quelltext.replace(
      /const START_VERANSTALTUNGEN = \[[\s\S]*?\n\];/,
      `const START_VERANSTALTUNGEN = ${eintraegeQuelltext};`
    );
  }
  dom.window.eval(quelltext);
  return dom;
}

const TESTEINTRAEGE = `[
  { titel: "Ohne anzeigeAb", beginn: "2027-03-13T23:59:00+01:00", text: "x" },
  { titel: "Mit anzeigeAb", anzeigeAb: "2027-01-08T00:00:00+01:00", beginn: "2027-01-31T23:59:00+01:00", text: "y" }
]`;

test("Vorlauf beträgt 21 Tage", async () => {
  const dom = await startfensterMit();
  assert.equal(dom.window.StartHinweis.vorlaufTage, 21);
  dom.window.close();
});

test("ohne anzeigeAb erscheint ein Eintrag erst 21 Tage vor beginn", async () => {
  const dom = await startfensterMit(TESTEINTRAEGE);
  const titel = (zeit) => dom.window.StartHinweis.naechsteVeranstaltung(new Date(zeit))?.titel;
  assert.equal(titel("2027-02-19T23:59:59+01:00"), undefined);
  assert.equal(titel("2027-02-20T23:59:00+01:00"), "Ohne anzeigeAb");
  assert.equal(titel("2027-03-13T23:58:59+01:00"), "Ohne anzeigeAb");
  assert.equal(titel("2027-03-13T23:59:00+01:00"), undefined);
  dom.window.close();
});

test("anzeigeAb übersteuert den Vorlauf", async () => {
  const dom = await startfensterMit(TESTEINTRAEGE);
  const titel = (zeit) => dom.window.StartHinweis.naechsteVeranstaltung(new Date(zeit))?.titel;
  // 21 Tage vor dem 31.01. wäre der 10.01.; anzeigeAb zieht den Beginn auf den 08.01. vor.
  assert.equal(titel("2027-01-07T23:59:59+01:00"), undefined);
  assert.equal(titel("2027-01-08T00:00:00+01:00"), "Mit anzeigeAb");
  assert.equal(titel("2027-01-31T23:58:59+01:00"), "Mit anzeigeAb");
  assert.equal(titel("2027-02-01T00:00:00+01:00"), undefined);
  dom.window.close();
});

test("bei mehreren sichtbaren Einträgen gewinnt der früheste beginn", async () => {
  const dom = await startfensterMit(`[
    { titel: "Spät", anzeigeAb: "2026-12-20T00:00:00+01:00", beginn: "2027-03-01T23:59:00+01:00" },
    { titel: "Früh", beginn: "2027-01-20T23:59:00+01:00" }
  ]`);
  const titel = (zeit) => dom.window.StartHinweis.naechsteVeranstaltung(new Date(zeit))?.titel;
  // "Früh" ist erst ab 30.12. (21 Tage vor dem 20.01.) sichtbar, "Spät" schon ab 20.12.
  assert.equal(titel("2026-12-25T12:00:00+01:00"), "Spät");
  assert.equal(titel("2026-12-31T12:00:00+01:00"), "Früh");
  assert.equal(titel("2027-01-21T12:00:00+01:00"), "Spät");
  dom.window.close();
});

test("Januar und Februar zeigen nur Galeriebilder aus dem Vorjahr", async () => {
  const dom = await startfensterMit();
  const { StartHinweis } = dom.window;
  const pool2027 = StartHinweis.galeriepool(new Date("2027-02-15T12:00:00+01:00"));
  const poolMaerz = StartHinweis.galeriepool(new Date("2027-03-14T12:00:00+01:00"));

  assert.ok(pool2027.length >= 10, "Vorjahrespool hat genug Bilder");
  assert.ok(pool2027.every((bild) => /^bilder\/e[2356]bild\d+\./.test(bild)));
  assert.ok(!pool2027.includes("bilder/e6bild01.jpeg"));
  assert.ok(!pool2027.some((bild) => /^bilder\/(a\d|e1|e4)bild/.test(bild)));
  assert.deepEqual([...poolMaerz].sort(), [...StartHinweis.galeriebilder].sort());
  dom.window.close();
});

test("ohne Vorjahresbilder gilt der vollständige Pool", async () => {
  const dom = await startfensterMit();
  const { StartHinweis } = dom.window;
  const pool = StartHinweis.galeriepool(new Date("2031-01-15T12:00:00+01:00"));
  assert.deepEqual([...pool].sort(), [...StartHinweis.galeriebilder].sort());
  dom.window.close();
});

test("Galerie-Startfenster im Februar nimmt ein Bild aus dem Vorjahrespool", async () => {
  const dom = await startfensterMit("[]");
  const { document, StartHinweis } = dom.window;
  const dialog = document.getElementById("start-hinweis");
  dialog.showModal = function showModal() { this.open = true; };
  const ergebnis = StartHinweis.initialisieren({
    jetzt: new Date("2027-02-15T12:00:00+01:00"),
    zufall: () => 0
  });
  assert.equal(ergebnis.typ, "galerie");
  const bild = document.getElementById("start-hinweis-bild").getAttribute("src");
  assert.ok(StartHinweis.galeriepool(new Date("2027-02-15T12:00:00+01:00")).includes(bild));
  dom.window.close();
});
