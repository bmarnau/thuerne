// Die Website rechnet in der Ortszeit der Besucher (Europe/Berlin), CI läuft in UTC.
process.env.TZ = "Europe/Berlin";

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

test("ohne anzeigeAb erscheint ein Eintrag ab Tagesbeginn 21 Tage vor dem Termin", async () => {
  const dom = await startfensterMit(TESTEINTRAEGE);
  const titel = (zeit) => dom.window.StartHinweis.naechsteVeranstaltung(new Date(zeit))?.titel;
  assert.equal(titel("2027-02-19T23:59:59+01:00"), undefined);
  assert.equal(titel("2027-02-20T00:00:00+01:00"), "Ohne anzeigeAb");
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

/*
  Abnahme Soll-Fahrplan 2027 mit den echten Einträgen aus js/start-hinweis.js.
  null = Galeriebilder.
*/
test("Soll-Fahrplan des Startfensters an den Stichtagen", async () => {
  const dom = await startfensterMit();
  const anzeige = (zeit) => {
    const eintrag = dom.window.StartHinweis.naechsteVeranstaltung(new Date(zeit));
    return eintrag ? `${eintrag.titel} ${eintrag.beginn.slice(0, 10)}` : null;
  };
  const SOLL = [
    ["2026-12-20T12:00:00+01:00", "Danke für einen gelungenen Adventsmarkt 2026-12-25"],
    ["2026-12-27T12:00:00+01:00", "Frohe Weihnachten am Thürne 2026-12-31"],
    ["2026-12-31T12:00:00+01:00", "Guten Rutsch ins neue Jahr! 2027-01-01"],
    ["2027-01-03T12:00:00+01:00", "Gesundheit und Zuversicht für 2027 2027-01-07"],
    ["2027-01-07T12:00:00+01:00", null],
    ["2027-01-08T00:00:00+01:00", "Januar am Thürne 2027-01-31"],
    ["2027-01-31T23:58:00+01:00", "Januar am Thürne 2027-01-31"],
    ["2027-02-01T00:00:00+01:00", null],
    ["2027-02-15T12:00:00+01:00", null],
    ["2027-02-19T23:59:59+01:00", null],
    ["2027-02-20T00:00:00+01:00", "Backtag im Backes 2027-03-13"],
    ["2027-03-13T23:58:00+01:00", "Backtag im Backes 2027-03-13"],
    ["2027-03-14T12:00:00+01:00", null],
    ["2027-03-19T23:59:59+01:00", null],
    ["2027-03-20T00:00:00+01:00", "Backtag im Backes 2027-04-10"],
    ["2027-03-27T12:00:00+01:00", "Backtag im Backes 2027-04-10"],
    ["2027-03-28T12:00:00+02:00", "Backtag im Backes 2027-04-10"],
    ["2027-04-17T00:00:00+02:00", "Pflanzenbörse 2027 2027-05-08"],
    ["2027-07-17T12:00:00+02:00", "Italienischer Abend 2027 2027-08-07"],
    ["2027-10-31T12:00:00+01:00", null],
    ["2027-11-06T00:00:00+01:00", "Thürne-Adventsmarkt 2027 2027-11-27"],
    ["2027-11-27T23:58:00+01:00", "Thürne-Adventsmarkt 2027 2027-11-27"],
    ["2027-11-28T12:00:00+01:00", null],
    ["2027-12-31T12:00:00+01:00", null]
  ];
  for (const [zeit, erwartet] of SOLL) {
    assert.equal(anzeige(zeit), erwartet, zeit);
  }
  dom.window.close();
});

test("Termine ab Januar 2027: beginn um 23:59 Uhr mit Offset nach Ortszeit (E2, E6)", async () => {
  const dom = await startfensterMit();
  const quelltext = await dateiLesen("js/start-hinweis.js");
  const werte = [...quelltext.matchAll(/beginn: "(\d{4}-\d{2}-\d{2})T([\d:]+)([+-]\d{2}:\d{2})"/g)]
    .filter(([, datum]) => datum >= "2027-01-08");
  assert.equal(werte.length, 10);
  for (const [, datum, uhrzeit, offset] of werte) {
    assert.equal(uhrzeit, "23:59:00", datum);
    // Mittag des Termintags in Europe/Berlin liefert den gültigen Offset (MEZ/MESZ).
    const mittag = new Date(`${datum}T12:00:00`);
    const stunden = -mittag.getTimezoneOffset() / 60;
    assert.equal(offset, `+0${stunden}:00`, datum);
    // Alle Termine E1 sind Samstage; der Januar-Eintrag (31.01.) ist kein Termin.
    if (datum !== "2027-01-31") assert.equal(mittag.getDay(), 6, `${datum} ist kein Samstag`);
  }
  dom.window.close();
});

test("Startfenster und Termindatei nennen dieselben Termine 2027", async () => {
  const quelltext = await dateiLesen("js/start-hinweis.js");
  const startfenster = [...quelltext.matchAll(/beginn: "(2027-\d{2}-\d{2})T23:59:00/g)]
    .map(([, datum]) => datum)
    .filter((datum) => datum !== "2027-01-31"); // Januar-Eintrag ist kein Termin
  const { termine } = JSON.parse(await dateiLesen("daten/termine-2027.json"));
  assert.deepEqual(termine.map(({ beginn }) => beginn.slice(0, 10)).sort(), startfenster.sort());
});

test("Links der Startfenster-Einträge treffen vorhandene Seiten und Anker", async () => {
  const quelltext = await dateiLesen("js/start-hinweis.js");
  const links = [...new Set([...quelltext.matchAll(/link: "([^"]+)"/g)].map(([, link]) => link))];
  assert.ok(links.length >= 5);
  for (const link of links) {
    const [pfad, anker] = link.split("#");
    const html = await dateiLesen(pfad);
    if (anker) assert.match(html, new RegExp(`id="${anker}"`), link);
  }
});

test("Galerie-Film hat Vorschaubild, Quellenangaben und lädt erst auf Klick", async () => {
  const dom = new JSDOM(await dateiLesen("docs/galerie.html"));
  const abschnitt = dom.window.document.getElementById("galerie-januar-2027");
  assert.ok(abschnitt);
  const video = abschnitt.querySelector("video");
  assert.equal(video.getAttribute("preload"), "none");
  assert.ok(video.hasAttribute("controls"));
  const poster = video.getAttribute("poster");
  await dateiLesen(new URL(poster, "https://x/docs/").pathname.slice(1));
  assert.equal(abschnitt.querySelector("source").getAttribute("type"), "video/mp4");
  assert.match(abschnitt.textContent, /Film: Yvonne/);
  assert.match(abschnitt.textContent, /Foto: Bernd/);
  dom.window.close();
});
