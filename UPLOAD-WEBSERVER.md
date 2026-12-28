# Dateien für den Webserver

Stand: 28. Dezember 2026 (Branch `feature/app-januar-2027`, Version 1.3.0)

Der Webserver (Variomedia) wird von Hand bespielt. Dateien immer mit gleicher
Ordnerstruktur hochladen; bereits vorhandene Dateien werden überschrieben.

## Upload-Ordner

Fertige Versionen liegen lokal in `C:\dev\thuerne\upload\`, je Version ein Unterordner
(`v1.2.0`). `AKTUELLE-VERSION.txt` nennt die neueste, ältere bleiben erhalten. Der Ordner ist
von Git ausgeschlossen. Hochgeladen wird der Inhalt von:

- `nur-aenderungen\`: wenn der vorherige Stand vollständig auf dem Server liegt
- `komplett\`: gesamte Website, wenn unklar ist, was auf dem Server liegt

Jede fertige Version dort ablegen, sobald sie eingecheckt und getestet ist:

```powershell
node scripts/upload-ordner.mjs <letzter-hochgeladener-commit>
```

Das Skript kopiert nur eingecheckte Webdateien und überschreibt keine vorhandene Version. Für
einen neuen Stand zuerst die Version in `package.json` erhöhen. `LIESMICH.txt` in der Version
nennt Commit, Dateiliste und auf dem Server zu löschende Dateien.

### Kleiner gewordene Dateien

Die FTP-Übertragung kürzt vorhandene Dateien nicht: Ist die neue Fassung kleiner, bleibt das
Ende der alten stehen (28.12.2026: doppelter Inhalt unten auf Kalender- und Serviceseite). Das
Skript vergleicht deshalb mit der Live-Seite und füllt kleinere Textdateien mit Leerzeilen auf.
Andere kleinere Dateien nennt `LIESMICH.txt`; sie auf dem Server zuerst löschen. Nach jedem
Upload die Live-Seite Datei für Datei mit dem Paket vergleichen.

## Nächster Upload (Version 1.3.2, noch nicht hochgeladen)

Ordner: `upload\v1.3.2\nur-aenderungen\` mit `docs/datenschutz.html`, `index.html` und den
Padlet-Hintergründen `bilder/backtag-fruehling.jpg`, `-sommer.jpg`, `-herbst.jpg`, `-winter.jpg`
(setzt 1.3.1 mit Korrektur auf dem Server voraus). Kein fester Termin. Löschen auf dem Server ist nicht
nötig. Danach prüfen: Datenschutzseite zeigt „Version: 1.05 vom 28.12.2026“.

## Letzte Änderung (Version 1.3.1 mit Korrektur, hochgeladen und geprüft am 28.12.2026)

Ordner: `upload\v1.3.1-korrektur\nur-aenderungen\` mit `docs/kalender.html` und
`docs/service.html`. Löschen auf dem Server ist nicht nötig.
## Thürne-App (Version 1.3.0, hochgeladen am 28.12.2026)

Ordner: `upload\v1.3.0\nur-aenderungen\` (setzt 1.2.0 auf dem Server voraus). Vor dem 1. Januar
0 Uhr hochladen, dann erscheinen der Neujahrsgruß mit App-Hinweis (1.–6.1.) sowie Bild und Film
des Monats Januar von selbst. Die App selbst ist sofort nach dem Upload sichtbar.

Neu: Thürne-App (Manifest, Symbole, Offline-Anzeige), Termine aus `daten/termine-2027.json`,
Kalenderdateien unter `termine/`, Neujahrsgruß, Cache-Kennung `?v=20261228-1` auf allen Seiten.

Reihenfolge: zuerst alle Ordner, dann `manifest.webmanifest` und `offline.html`, zuletzt `sw.js`
und `index.html`. `sw.js` darf nicht vor `css/` und `js/` auf dem Server liegen, sonst merkt sich
die App alte Dateien.

`.htaccess` ist nicht im Upload-Ordner. Sie wird nur gebraucht, wenn der Webspace `.ics` oder
`.webmanifest` mit falschem Dateityp ausliefert (Prüfung unten). Dann eine vorhandene
`.htaccess` nicht überschreiben, sondern nur die `AddType`-Zeilen ergänzen.

Prüfliste nach dem Upload:

1. `npm run test:live`.
2. Kalender öffnen: Termine ab März 2027, „In meinen Kalender“ und „Alle Termine 2027 abonnieren“.
3. Dateitypen: `.ics` als `text/calendar`; `.webmanifest` ist unkritisch.
4. Android (Chrome): Kalender öffnen, „App installieren“. iPhone (Safari): Teilen, „Zum
   Home-Bildschirm“.
5. App öffnen, Flugmodus an, App neu öffnen: Termine erscheinen mit Hinweis „Du bist offline“.

Rücksprung: `upload\v1.2.0\komplett\` hochladen und in `sw.js` `AKTIV = false` setzen (Datei auf dem
Server lassen, damit sich die Offline-Anzeige bei allen Besuchern abmeldet).

## Frühere Änderung (Version 1.2.0: Termine 2027, hochgeladen am 28.12.2026)

Neu: Termine 2027 im Startfenster (mit
21 Tagen Vorlauf), im Kalender und auf der Serviceseite, Eintrag „Januar am Thürne“
(8.–31.1.2027) mit Buntspecht-Foto, Galerieabschnitt „Januar – Film von Yvonne“, Jahrespool
2026 im Startfenster (Januar/Februar), Cache-Kennung `?v=20261217-1` auf allen Seiten.

Reihenfolge: zuerst Medien, dann Seiten und Skripte, `index.html` als letzte Datei.
Vorher auf dem Server den Ordner `medien/` prüfen (existiert seit Dezember 2026).
Übertragungsart für `.mp4` und `.jpg`: binär (in FileZilla reicht „Automatisch“).

```text
bilder/e7bild01.jpg                    320 KB  neu
medien/januar-2027-film.mp4          2.639 KB  neu
medien/januar-2027-film-vorschau.jpg   198 KB  neu
css/style.css                           29 KB
js/start-hinweis.js                     24 KB
docs/datenschutz.html                    9 KB
docs/galerie.html                       13 KB
docs/gesundheit.html                     8 KB
docs/impressum.html                      6 KB
docs/kalender.html                      10 KB
docs/kontakt.html                        3 KB
docs/service.html                        9 KB
index.html                              29 KB  zuletzt
```

Nicht hochladen: `docs/terminregeln.md`, Markdown-Dateien, `tests/`, `scripts/`,
`package*.json`, `.claude/`, `_config.yml`.

Rücksprung: Stand vor dem Merge ist `main` `05b6b25`. Für den Rücksprung dieselben 10
geänderten Dateien (ohne die drei neuen Medien) aus `05b6b25` erneut hochladen; die drei neuen
Medien können auf dem Server bleiben oder gelöscht werden.

Prüfliste nach dem Upload:

1. `npm run test:live` (prüft öffentliche Seite und API, nur lesend).
2. Startseite in einem privaten Fenster öffnen: Startfenster zeigt den Eintrag laut Fahrplan
   (26.–30.12. „Frohe Weihnachten“, 31.12. „Silvester“).
3. Galerie: Abschnitt „Januar – Film von Yvonne“ zeigt Vorschaubild, Film spielt
   (MIME-Typ `video/mp4`), Buntspecht-Foto erscheint.
4. Kalender und Serviceseite zeigen die Termine 2027; der Padlet-Schalter nennt „Brotbacken am
   13.03.2027“.
5. Der Cloudflare-Worker cacht weder Seiten noch Medien (nur `/api/galerie-reihenfolge`,
   `no-store`); kein Cache leeren nötig. Bei alter Anzeige Browser-Cache leeren.

## Frühere Änderung (Dezember 2026: Jahresausklang)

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
| `js/` | `script.js`, `start-hinweis.js`, `galerie.js`, `kalender.js`, `service.js`, `wartungsmenue.js`, `termine.js`, `app-installieren.js`, `service-termine.js`, `monatsmedien.js` |
| `bilder/` | Galeriebilder (`a…bild…`, `e…bild…`), Flyer und weitere Bilder |
| `medien/` | Bild und Film des Monats |
| `assets/icons/` | Symbole für Facebook und Instagram |
| `fonts/` | lokale Schrift `roboto-regular-latin.woff2` |
| `images/` | weitere Seitenbilder |
| `app-symbole/` | App-Symbole und Favicon (nicht `icons/`, das belegt der Webspace selbst) |
| `daten/` | Termindatei `termine-JJJJ.json` (und Schema) |
| `termine/` | Kalenderdateien `.ics` |
| `manifest.webmanifest`, `sw.js`, `offline.html` | Webapp-Beschreibung und Offline-Anzeige |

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
