import assert from "node:assert/strict";
import test from "node:test";
import { readdir } from "node:fs/promises";
import { dateiLesen, projektWurzel } from "./helpers.mjs";
import { terminePruefen, icsErzeugen, aboDateiname } from "../scripts/termine-lib.mjs";

const beispiel = {
  schema: "termine/v1",
  jahr: 2027,
  stand: "2027-01-01",
  termine: [
    { id: "2027-01-neujahrsempfang", titel: "Neujahrsempfang", kategorie: "verein",
      beginn: "2027-01-30T17:00", ort: "Dorfplatz, Houverath", beschreibung: "Mit Glühwein; für alle" },
    { id: "2027-01-backtag", titel: "Backtag", kategorie: "backes",
      beginn: "2027-01-16T10:00", ende: "2027-01-16T14:00", ort: "Backes Houverath" },
    { id: "2027-07-dorffest", titel: "Dorffest mit sehr langem Titel, damit die Zeile gefaltet werden muss und Umlaute äöü vorkommen",
      kategorie: "veranstaltung", beginn: "2027-07-10", ende: "2027-07-11", link: "docs/kalender.html" }
  ]
};

test("TE-01: daten/termine-2027.json ist gültig und die einzige Terminquelle 2027", async () => {
  const daten = JSON.parse(await dateiLesen("daten/termine-2027.json"));
  assert.deepEqual(terminePruefen(daten), []);
  assert.equal(daten.jahr, 2027);

  for (const seite of ["docs/kalender.html", "docs/service.html", "index.html"]) {
    const html = await dateiLesen(seite);
    assert.doesNotMatch(html, /datetime="2027-/, `${seite} enthält handgeschriebene Termine 2027`);
  }
});

test("TE-01: die Prüfung erkennt typische Eingabefehler", () => {
  const fehler = terminePruefen({
    schema: "termine/v1", jahr: 2027, stand: "2027-01-01",
    termine: [
      { id: "2027-02-a", titel: "A", kategorie: "backes", beginn: "2027-02-30" },
      { id: "2027-03-b", titel: "", kategorie: "markt", beginn: "2027-03-01T10:00", ende: "2027-03-01" },
      { id: "2027-03-b", titel: "C", kategorie: "verein", beginn: "2028-03-01", farbe: "rot" },
      { id: "2027-05-d", titel: "D", kategorie: "verein", beginn: "2027-04-01" }
    ]
  });
  const text = fehler.join("\n");
  assert.match(text, /termine\[0\].*beginn/);
  assert.match(text, /titel fehlt/);
  assert.match(text, /kategorie/);
  assert.match(text, /dasselbe Format/);
  assert.match(text, /id doppelt/);
  assert.match(text, /nicht im Jahr 2027/);
  assert.match(text, /unbekanntes Feld farbe/);
  assert.match(text, /id muss mit 2027-04 beginnen/);
});

test("TE-03: .ics-Dateien je Termin und Jahres-Abo entsprechen RFC 5545", () => {
  const dateien = icsErzeugen(beispiel);
  assert.deepEqual(Object.keys(dateien).sort(), [
    "2027-01-backtag.ics", "2027-01-neujahrsempfang.ics", "2027-07-dorffest.ics", "thuerne-2027.ics"
  ]);

  for (const [name, inhalt] of Object.entries(dateien)) {
    assert.ok(inhalt.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"), name);
    assert.ok(inhalt.endsWith("END:VCALENDAR\r\n"), name);
    assert.doesNotMatch(inhalt, /[^\r]\n/, `${name}: nur CRLF-Zeilenenden`);
    for (const zeile of inhalt.split("\r\n")) {
      assert.ok(Buffer.byteLength(zeile) <= 75, `${name}: Zeile zu lang: ${zeile}`);
    }
    assert.equal((inhalt.match(/BEGIN:VEVENT/g) ?? []).length, (inhalt.match(/END:VEVENT/g) ?? []).length);
  }

  const backtag = dateien["2027-01-backtag.ics"];
  assert.match(backtag, /UID:2027-01-backtag@thuerne\.de/);
  assert.match(backtag, /DTSTART;TZID=Europe\/Berlin:20270116T100000/);
  assert.match(backtag, /DTEND;TZID=Europe\/Berlin:20270116T140000/);
  assert.match(backtag, /BEGIN:VTIMEZONE\r\nTZID:Europe\/Berlin/);

  const empfang = dateien["2027-01-neujahrsempfang.ics"];
  assert.match(empfang, /DTEND;TZID=Europe\/Berlin:20270130T190000/, "ohne Ende: zwei Stunden");
  assert.match(empfang, /LOCATION:Dorfplatz\\, Houverath/);
  assert.match(empfang, /DESCRIPTION:Mit Glühwein\\; für alle\\nDörfergemeinschaft/);

  const fest = dateien["2027-07-dorffest.ics"];
  assert.match(fest, /DTSTART;VALUE=DATE:20270710/);
  assert.match(fest, /DTEND;VALUE=DATE:20270712/, "ganztägig: Ende exklusiv");
  assert.match(fest.replace(/\r\n /g, ""), /URL:https:\/\/www\.thuerne\.de\/docs\/kalender\.html/);
  assert.match(fest.replace(/\r\n /g, ""), /SUMMARY:Dorffest mit sehr langem Titel\\, damit .* äöü vorkommen/);

  const abo = dateien[aboDateiname(2027)];
  assert.equal((abo.match(/BEGIN:VEVENT/g) ?? []).length, 3);
  assert.match(abo, /X-WR-CALNAME:Thürne Termine 2027/);
  assert.ok(abo.indexOf("20270116T100000") < abo.indexOf("20270130T170000"), "Abo ist nach Datum sortiert");
});

test("TE-03: termine/ ist auf dem Stand von daten/termine-2027.json", async () => {
  const daten = JSON.parse(await dateiLesen("daten/termine-2027.json"));
  const erwartet = icsErzeugen(daten);
  const vorhanden = (await readdir(new URL("termine/", projektWurzel))).filter(
    (name) => name.endsWith(".ics") && (name.startsWith("2027-") || name === aboDateiname(2027))
  );
  assert.deepEqual(vorhanden.sort(), Object.keys(erwartet).sort(),
    "Bitte node scripts/ics-erzeugen.mjs ausführen");
  for (const [name, inhalt] of Object.entries(erwartet)) {
    assert.equal(await dateiLesen(`termine/${name}`), inhalt, `termine/${name} ist veraltet`);
  }
});
