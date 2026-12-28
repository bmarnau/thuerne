# Termine bilden – Regeln für Startfenster, Kalender und Serviceseite

Stand: 28.12.2026 (Version 1.3.0). Gilt für alle Termine ab 2027.
Kurzfassung im README, Abschnitt „Termine bilden“.

## 1. Wo ein Termin eingetragen wird

Ein Termin steht an **zwei Stellen**, immer mit demselben Datum (ein Test prüft das):

| Stelle | Datei | Inhalt |
|---|---|---|
| Startfenster | `js/start-hinweis.js`, Liste `START_VERANSTALTUNGEN` | Einladung mit Bild, Text und Link |
| Termindatei | `daten/termine-2027.json` | Datum, Titel, Kategorie, Ort; daraus entstehen Kalender, Serviceseite und die Kalenderdateien in `termine/` |

Einträge chronologisch einfügen. Abgelaufene Einträge nicht löschen, sie werden automatisch
ausgeblendet.

## 2. Felder im Startfenster

| Feld | Pflicht | Regel |
|---|---|---|
| `titel` | ja | z. B. „Backtag im Backes“, „Pflanzenbörse 2028“ |
| `beginn` | ja | **Ausblendzeitpunkt**: Termindatum + `T23:59:00` + Offset (siehe 3) |
| `bild` | ja | Pfad in `bilder/`, Datei muss existieren |
| `bildAlt` | ja | beschreibt, was auf dem Bild zu sehen ist |
| `text` | ja | Datum ausgeschrieben („Am Samstag, 13. März, …“); Uhrzeit nur hier (siehe 4) |
| `link`, `linkText` | empfohlen | Ziel muss existieren, Anker inklusive (Test prüft das) |
| `kategorie` | nein | Zeile über dem Titel; ohne Angabe „Nächste Veranstaltung“ |
| `anzeigeAb` | nein | erster sichtbarer Zeitpunkt; ersetzt den Vorlauf (siehe 5) |
| `feuerwerk` | nein | `true` nur für Silvester/Neujahr |

## 3. Zeitzone: MEZ oder MESZ

Es gilt die Ortszeit am Termindatum:

- **MESZ `+02:00`** vom letzten Sonntag im März bis zum Samstag vor dem letzten Sonntag im Oktober.
- **MEZ `+01:00`** sonst (auch am letzten Sonntag im Oktober selbst).

| Jahr | Beginn MESZ | Ende MESZ (ab diesem Tag wieder `+01:00`) |
|---|---|---|
| 2027 | 28.03. | 31.10. |
| 2028 | 26.03. | 29.10. |
| 2029 | 25.03. | 28.10. |

`npm test` prüft die Offsets aller Einträge ab 2027 (`tests/start-vorlauf.test.mjs`).

## 4. Die 23:59-Regel

- `beginn` ist **immer** `JJJJ-MM-TTT23:59:00+0X:00`. Der Eintrag bleibt so den ganzen
  Termintag sichtbar und verschwindet um 23:59 Uhr.
- Eine Uhrzeit steht **nie** in `beginn`, sondern nur im `text` („ab 14 Uhr“).
- Unbekannte Uhrzeiten nicht raten: Text ohne Uhrzeit; bei Sonderterminen „Details folgen.“,
  bei Backtagen Verweis auf Serviceseite und Padlet.

## 5. Vorlauf und `anzeigeAb`

- `START_VORLAUF_TAGE = 21`: Ein Termin erscheint ab **00:00 Uhr 21 Kalendertage vor dem
  Termindatum** (Termin 13.03. → sichtbar ab 20.02.). Davor zeigt das Startfenster Galeriebilder.
- Sind mehrere Einträge sichtbar, erscheint der mit dem frühesten `beginn`.
- `anzeigeAb` ist nötig, wenn ein Eintrag **länger als 21 Tage** oder **lückenlos nach einem
  anderen** erscheinen soll, z. B.:
  - „Januar am Thürne“: `anzeigeAb` 08.01., `beginn` 31.01. 23:59 (direkt nach dem Neujahrsgruß);
  - Dank nach einer Veranstaltung, der direkt nach ihrem Ende beginnen soll (Kette wie
    Adventsmarkt 2026 → Weihnachten → Silvester → Neujahr).

## 6. Jahrespause Januar/Februar

- Ohne sichtbaren Eintrag zeigt das Startfenster im Januar und Februar nur Galeriebilder
  **aus dem Vorjahr**: Gruppen in `START_GALERIEGRUPPEN` mit `jahr: <Vorjahr>`.
- Neue Galeriegruppen deshalb immer mit `jahr` anlegen. Ohne Bilder des Vorjahres gilt der
  ganze Pool. Ab März gilt immer der ganze Pool.

## 7. Muster je Terminart (Stufe 1 „angekündigt“)

| Terminart | `titel` | `bild` | `link` / `linkText` | Kalender: Typ / Titel |
|---|---|---|---|---|
| Backtag | Backtag im Backes | `bilder/e2bild04.jpeg` (Ofen mit Glut) | `docs/service.html#backtermine` / Backtermine und Padlet | Backes / Backtag |
| Pflanzenbörse | Pflanzenbörse JJJJ | `bilder/e3bild09.jpg` (Tomaten) | `docs/service.html#padlet` / Zum Padlet Pflanzenbörse | Veranstaltung / Pflanzenbörse |
| Italienischer Abend | Italienischer Abend JJJJ | `bilder/e2bild03.jpeg` (Pizzen im Backes) | `docs/service.html#italienischer-abend` / Zur Serviceseite | Veranstaltung / Italienischer Abend |
| Adventsmarkt | Thürne-Adventsmarkt JJJJ | `bilder/e6bild04.jpg` (Krippe) | `docs/service.html#adventsmarkt` / Zur Serviceseite | Veranstaltung / Adventsmarkt |

Texte: Backtag „Am Samstag, 13. März, ist Backtag im Backes in Houverath. Uhrzeit und
Anmeldung findest du auf der Serviceseite im Padlet.“ – Sondertermine „Am Samstag, …, laden wir
herzlich zum/zur … ein. Details folgen.“

Eintrag in der Termindatei (Muster, Schema: `daten/termine.schema.json`):

```json
{
  "id": "2028-03-backtag",
  "titel": "Backtag",
  "kategorie": "backes",
  "beginn": "2028-03-11",
  "ort": "Houverath",
  "beschreibung": "Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
  "link": "docs/service.html#backtermine"
}
```

- `beginn` ist hier das **echte Datum**, mit Uhrzeit `2028-03-11T10:00`, sobald sie feststeht.
- `kategorie`: `backes`, `veranstaltung` oder `verein`. `backes` steuert den Padlet-Schalter.
- `id` nie ändern oder wiederverwenden, sonst erscheint der Termin in abonnierten Kalendern doppelt.
- Nach jeder Änderung `stand` anpassen und `node scripts/ics-erzeugen.mjs` ausführen.
- Für ein neues Jahr eine eigene Datei anlegen und `data-quelle` in Kalender, Serviceseite und
  Startseite sowie `VORAB` in `sw.js` umstellen.

## 8. Lebenszyklus eines Termins

1. **Stufe 1 „angekündigt“**: Datum steht fest, keine Uhrzeit. Muster aus Abschnitt 7.
2. **Stufe 2 „Flyer“**: Uhrzeit in den `text` („Am Samstag, 27. November, ab 14 Uhr …“),
   `beginn` bleibt 23:59. Flyerbild nach `bilder/` (z. B. `adventsmarkt-2028-flyer.jpg`), als
   `bild` eintragen, `bildAlt` mit Datum und Ort, `linkText` „Programm und Flyer ansehen“.
   Uhrzeit in der Termindatei und Flyer auf der Serviceseite ergänzen. Vorbild: Adventsmarkt 2026
   (Commit `3c129af`).
3. **Stufe 3 „Nachlese“**: neuer Eintrag direkt nach dem Termin mit `anzeigeAb` = Ende des
   Termins, Dank im `text` und Link auf den Galerieabschnitt. Vorbild: „Danke für einen
   gelungenen Adventsmarkt“ (Commit `0285e72`).

## 9. Medienregeln

- Fotos: JPG, lange Seite 1600–2048 px, EXIF- und GPS-Daten entfernen
  (`ffmpeg -i original.jpg -vf scale=2048:-2 -q:v 3 -map_metadata -1 bilder/e7bild02.jpg`).
  Galeriebilder im nächsten freien Nummernkreis (`codex-vorschrift-neuer-abschnitt.md`).
- Filme: `medien/`, MP4/H.264 mit AAC, höchstens 1280 px breit, `faststart`, **unter 25 MB**
  (hart unter 100 MB), Metadaten entfernen, Vorschaubild als JPG; in der Galerie mit
  `<video controls preload="none" poster="…">`.
- Quellenangabe bei jedem Foto und Film („Foto: Vorname“, „Film: Vorname“).
- Vor der Veröffentlichung müssen die Einverständnisse von Urheber und gezeigten Personen vorliegen.
- Keine Screenshots mit App-Leisten, immer das Original verwenden.

## 10. Pflicht vor dem Upload

1. Cache-Kennung erhöhen: `?v=` in allen HTML-Dateien, `VERSION` in `sw.js` und
   `siteMetadata.cacheVersion` in `package.json` (gleicher Wert).
2. `npm test` muss grün sein (Fahrplan, Offsets, Anker, Bildpfade).
3. `CHANGELOG.md` fortschreiben.
4. Upload per FTP nach der Upload-Liste in `UPLOAD-WEBSERVER.md`: erst Medien, dann Seiten,
   `index.html` zuletzt; danach `npm run test:live`.

## 11. Beispiel: Backtag am 11. März 2028 anlegen

1. Datum 11.03.2028 liegt vor dem 26.03. → `+01:00`.
2. Startfenster:

   ```js
   {
     titel: "Backtag im Backes",
     beginn: "2028-03-11T23:59:00+01:00",
     bild: "bilder/e2bild04.jpeg",
     bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
     text: "Am Samstag, 11. März, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
     link: "docs/service.html#backtermine",
     linkText: "Backtermine und Padlet"
   },
   ```

   Sichtbar ab 19.02.2028, 00:00 Uhr (21 Tage vorher), bis 11.03.2028, 23:59 Uhr.
3. Eintrag in der Termindatei nach Abschnitt 7, dann `node scripts/ics-erzeugen.mjs`.
4. Stufe 2: Wenn die Uhrzeit feststeht, nur den `text` ergänzen („… ab 10 Uhr …“),
   `beginn` unverändert lassen.
5. Abschnitt 10 abarbeiten.
