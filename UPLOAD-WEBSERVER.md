# Dateien für den Webserver

Stand: 7. Dezember 2026 (Branch `feature/webapp-termine-2027`)

Der Webserver (Variomedia) wird von Hand bespielt. Dateien immer mit gleicher
Ordnerstruktur hochladen; bereits vorhandene Dateien werden überschrieben.

## Nächste Änderung (Upload am 30. oder 31. Dezember 2026: Webapp und Termine 2027, noch in Arbeit)

Wichtig: vor dem 1. Januar 0 Uhr hochladen. Dann schaltet das Startfenster von selbst um
(bis 31.12. Silvester mit Feuerwerk, 1.–6.1. Neujahrsgruß mit App-Hinweis, ab 7.1. nächster Termin
oder Galeriebild).

Noch nicht hochladen, solange der Pull Request nicht gemergt ist. Neu: Termine 2027 aus
`daten/termine-2027.json`, Kalenderdateien unter `termine/`, Webapp-Manifest mit Symbolen,
neue Cache-Kennung (`?v=20261207-1`) auf allen Seiten.

```text
index.html
manifest.webmanifest
sw.js
offline.html
css/style.css
js/script.js
js/kalender.js
js/termine.js
js/app-installieren.js
js/service-termine.js
js/start-hinweis.js
docs/datenschutz.html
docs/galerie.html
docs/gesundheit.html
docs/impressum.html
docs/kalender.html
docs/kontakt.html
docs/service.html
daten/termine-2027.json
termine/          (alle .ics-Dateien; vorher node scripts/ics-erzeugen.mjs)
.htaccess         (siehe Hinweis unten)
bilder/neujahr-2027.jpg
icons/app-192.png
icons/app-512.png
icons/app-maskable-512.png
icons/apple-touch-icon.png
icons/favicon-32.png
```

`.htaccess` (Wurzelordner) sorgt dafür, dass Variomedia `.ics` als `text/calendar` und
`.webmanifest` als `application/manifest+json` ausliefert. **Vorher prüfen, ob auf dem Server
schon eine `.htaccess` liegt** – dann nur die beiden `AddType`-Zeilen dort ergänzen, nicht
überschreiben. Im FTP-Programm versteckte Dateien (Punkt am Anfang) einblenden.

## Frühere Änderung (Dezember 2026: Jahresausklang, hochgeladen; `bilder/huhn.jpg` auf dem Server gelöscht)

Neu: Startfenster-Kette Adventszeit (bis 24.12.), Weihnachten (25.–30.12.),
Silvester mit Feuerwerk (31.12.), Neujahr mit Feuerwerk (1.–6.1.2027), danach wieder
Galeriebilder. Rückblick „4. Thürne-Adventsmarkt“ unter „Aktuelles“, acht neue
Galeriebilder (`e6bild02` bis `e6bild09`), Film und Bild des Monats Dezember
(`medien/eis-am-bach-2026-12.mp4`, `medien/huhn.jpg`) und neue Cache-Kennung (`?v=20261203-3`) auf allen Seiten.

```text
index.html
css/style.css
js/start-hinweis.js
docs/datenschutz.html
docs/galerie.html
docs/gesundheit.html
docs/impressum.html
docs/kalender.html
docs/kontakt.html
docs/service.html
bilder/e6bild02.jpg
bilder/e6bild03.jpg
bilder/e6bild04.jpg
bilder/e6bild05.jpg
bilder/e6bild06.jpg
bilder/e6bild07.jpg
bilder/e6bild08.jpg
bilder/e6bild09.jpg
medien/eis-am-bach-2026-12.mp4
medien/huhn.jpg
```

Serviceseite (`docs/service.html`) und Startseite (`index.html`) enthalten zusätzlich die Änderungen
vom 3. Dezember (Terminhinweis, Adventsmarkt-Rückblick). `docs/termine2026.pdf` bleibt bis zum
Jahresende verlinkt.

`bilder/huhn.jpg` wurde auf dem Server gelöscht (Bild liegt jetzt in `medien/`).

## Frühere Änderung (November 2026, bereits hochgeladen)

Geändert seit dem letzten Stand (`f7f930c`): Bild des Monats November,
Herbstwanderung als Rückblick mit Galerieabschnitt, neuer Galerieabschnitt
„Adventsmarkt“, Abschnitt „Wanderweg - Wääch jangs“ umbenannt, sieben Galeriebilder
in andere Abschnitte verschoben, Werbung für den 4. Thürne-Adventsmarkt
(Startfenster, Startseite, Serviceseite mit Flyer und PDF) und neue
Cache-Kennung (`?v=20261105`) auf allen Seiten.

```text
index.html
css/style.css
js/start-hinweis.js
docs/datenschutz.html
docs/entwicklung.html
docs/galerie.html
docs/gesundheit.html
docs/impressum.html
docs/kalender.html
docs/kontakt.html
docs/service.html
docs/adventsmarkt2026.pdf
bilder/adventsmarkt-2026-flyer.jpg
bilder/e5bild01.jpg
bilder/e5bild02.jpg
bilder/e5bild03.jpg
bilder/e5bild04.jpg
bilder/a6bild06.jpeg
bilder/a6bild07.jpeg
bilder/a6bild08.jpeg
bilder/a6bild09.jpeg
bilder/e4bild08.jpeg
bilder/a5bild01.jpg
bilder/e6bild01.jpeg
medien/maeusebussard.jpg
```

**Auf dem Server löschen** (die Bilder wurden verschoben: nach „Wanderweg - Wääch
jangs“ als `a6bild06` bis `a6bild09`, `e3bild02` nach „Aktivitäten“ als `e4bild08`,
`a2bild03` nach „Noch nicht zugeordnet“ als `a5bild01`,
`e4bild06` nach „Adventsmarkt“ als `e6bild01`; bleiben die alten
Dateien liegen, zeigt die Galerie sie weiterhin in ihren alten Abschnitten):

```text
bilder/e2bild01.jpeg
bilder/e3bild03.jpeg
bilder/e3bild05.jpeg
bilder/e3bild06.jpeg
bilder/e3bild02.jpeg
bilder/a2bild03.jpg
bilder/e4bild06.jpeg
```

## Gesamten Website-Stand veröffentlichen

Wenn unklar ist, was auf dem Server liegt, diese Ordner und Dateien vollständig
hochladen:

| Ordner / Datei | Inhalt |
| --- | --- |
| `index.html` | Startseite |
| `docs/` | Unterseiten (`*.html`) und PDF-Dokumente |
| `css/` | `style.css`, `cookie.css`, `wartungsmenue.css` |
| `js/` | `script.js`, `start-hinweis.js`, `galerie.js`, `kalender.js`, `service.js`, `wartungsmenue.js`, `termine.js`, `app-installieren.js`, `service-termine.js` |
| `bilder/` | Galeriebilder (`a…bild…`, `e…bild…`), Flyer und weitere Bilder |
| `medien/` | Bild und Film des Monats |
| `assets/icons/` | Symbole für Facebook und Instagram |
| `fonts/` | lokale Schrift `roboto-regular-latin.woff2` |
| `images/` | weitere Seitenbilder |
| `icons/` | App-Symbole und Favicon |
| `daten/` | Termindatei `termine-JJJJ.json` (und Schema) |
| `termine/` | Kalenderdateien `.ics` |
| `manifest.webmanifest` | Webapp-Beschreibung |

## Nicht hochladen

Diese Dateien dienen nur der Pflege und Entwicklung:

```text
tests/
scripts/
cloudflare/
licenses/
node_modules/
.github/
.claude/
package.json
package-lock.json
_config.yml
.gitattributes
.gitignore
*.md   (README, CHANGELOG, CLAUDE, AGENTS, Anleitungen)
```

Auch unversionierte Dateien aus dem Arbeitsordner (zum Beispiel noch nicht
eingebundene `signal-…`-Fotos) gehören nicht auf den Server.

## Filme und Bilder

- Filme im Webformat H.264/AVC mit AAC-Ton und YUV 4:2:0 hochladen, damit sie in
  üblichen Desktop- und Mobilbrowsern laufen.
- Dateinamen exakt so übernehmen, wie sie in Git stehen (Groß-/Kleinschreibung und
  Leerzeichen, zum Beispiel `medien/Blinder Passagier.mp4`).

## Nach dem Hochladen

1. Startseite, Galerie und Serviceseite im Browser vollständig neu laden.
2. Prüfen, dass Bild und Film des Monats erscheinen und die Galerie den neuen
   Abschnitt zeigt.
3. Optional den Live-Test ausführen: `npm run test:live`.
4. Erscheint weiterhin der alte Stand, Browser- und gegebenenfalls Servercache
   leeren. Bei geänderten CSS- oder JavaScript-Dateien muss die Cache-Kennung
   (`?v=…`) in den HTML-Dateien erhöht worden sein.

## Diese Datei pflegen

Bei jeder Änderung, die auf den Server soll, den Abschnitt „Aktuelle Änderung
hochladen“ mit Datum, Commit und Dateiliste aktualisieren. Die Liste ergibt sich aus:

```powershell
git diff --name-only <letzter-hochgeladener-commit> HEAD
```
