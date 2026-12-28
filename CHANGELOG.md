# Changelog

Alle wesentlichen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.0.0/),
und dieses Projekt folgt der [Semantischen Versionierung](https://semver.org/lang/de/).

## [Unreleased]

- `scripts/upload-ordner.mjs` füllt kleiner gewordene Textdateien auf die Länge der Live-Datei auf,
  weil die FTP-Übertragung vorhandene Dateien nicht kürzt. `--zusatz=name` für Korrekturpakete.

- Projektpflege: `scripts/upload-ordner.mjs` legt fertige Versionen für den FTP-Upload unter
  `upload/v<Version>/` ab (lokal, nicht in Git), getrennt nach Änderungen und komplettem Stand.

## [1.3.2] - 2026-12-28

- Datenschutzerklärung (Version 1.05): Padlet mit Anbieter, Link zur Datenschutzerklärung und
  Hinweis auf öffentlich lesbare Einträge; neuer Abschnitt zu Thürne-App, Offline-Speicher,
  Startfenster und Kalender-Abo.
- Vier Hintergrundbilder für das Backtag-Padlet (`bilder/backtag-*.jpg`), auf den Seiten selbst nicht
  gezeigt. Das Padlet lädt sie unter dieser Adresse, deshalb nicht umbenennen oder löschen.

## [1.3.1] - 2026-12-28

- Offline-Anzeige funktioniert auch auf dem Webspace: `sw.js` ignoriert dessen Angabe
  `Vary: User-Agent`, wegen der Browser den gespeicherten Stand nicht fanden.
- `scripts/upload-ordner.mjs` nimmt auf Wunsch Dateien erneut auf und nennt kleiner gewordene
  Dateien, die auf dem Server vor dem Hochladen gelöscht werden müssen.

## [1.3.0] - 2026-12-28

Januar-Paket mit der Thürne-App (baut auf 1.2.0 auf).

- App-Symbole liegen in `app-symbole/` statt `icons/`: Der Webspace belegt `/icons/` selbst, die
  App wäre dort nicht installierbar gewesen.
- `daten/termine-2027.json` ist die einzige Quelle der Termine ab 2027 (Schema
  `daten/termine.schema.json`, Prüfung in `scripts/termine-lib.mjs`). Die Kalender-Seite baut
  daraus die Monatsgruppen; lädt die Datei nicht, erscheint ein Hinweis mit Kontakt-Link.
- `scripts/ics-erzeugen.mjs` erzeugt `termine/<id>.ics` je Termin („In meinen Kalender“) und
  `termine/thuerne-2027.ics` als Jahres-Abo (webcal); `.gitattributes` hält CRLF für `.ics`.
- `manifest.webmanifest` (Start auf der Kalender-Seite, Schnellzugriffe Termine, Backes,
  Startseite), vorläufige App-Symbole und Favicon unter `app-symbole/` (werden durch das Vereinslogo
  ersetzt); alle Seiten verweisen darauf.
- Neue Tests: `tests/termine.test.mjs`, `tests/kalender-termine.test.mjs`, `tests/webapp.test.mjs`.
- Abschnitt „Thürne als App“ auf der Kalender-Seite (`js/app-installieren.js`): Knopf „App
  installieren“ auf Android, Kurzanleitung auf iPhone/iPad, ausgeblendet in der installierten App.
- Gemeinsame Termin-Hilfen in `js/termine.js`; Terminliste auf der Serviceseite
  (`js/service-termine.js`) und der nächste Termin der kommenden 21 Tage im Startfenster
  (wenn kein eigener Startfenster-Eintrag gilt) kommen aus der Termindatei.
- Google-Kalender auf der Kalender-Seite und Link auf `termine2026.pdf` entfernt (TE-05);
  `.htaccess` (optional) setzt die Dateitypen für `.ics` und `.webmanifest`.
- Alle neun Termine 2027 stehen in der Termindatei; ein Test gleicht sie mit dem Startfenster ab.
- Startfenster 1.–6.1.2027: Neujahrsgruß `bilder/neujahr-2027.jpg` (Gesundheit und Zuversicht,
  Hinweis auf die App, Link auf „Thürne als App“); Flyer `e3bild01` und `e4bild08` nicht mehr als
  Startbild (Ausnahmeliste `START_NICHT_ALS_STARTBILD`).
- Offline-Anzeige (`sw.js`, `offline.html`): Kalender-Seite und Termindatei kommen immer zuerst
  vom Server, ohne Netz wird der zuletzt geladene Stand gezeigt (mit Hinweis „Stand vom …“);
  andere Seiten zeigen offline einen Hinweis mit Link zu den Terminen. Vorab gespeichert werden
  unter 1 MB, keine Bilder oder Filme. Notausschalter `AKTIV` in `sw.js`; `js/script.js` meldet
  den Service Worker an.
- Bild und Film des Monats wechseln am 1. Januar 2027 von selbst (`js/monatsmedien.js`): Buntspecht
  (Foto: Bernd) und Vögel im Beerenstrauch (Film: Yvonne). Kommende Monate lassen sich vorausplanen.
- Cache-Kennung `20261228-1`, Projektversion 1.3.0.

## [1.2.0] - 2026-12-17

Upload-Paket 2027 (manueller FTP-Upload 26.–29.12.2026).

- Termine 2027 (Stufe „angekündigt“, ohne Uhrzeit): sechs Backtage, Pflanzenbörse (8.5.),
  Italienischer Abend (7.8.) und Adventsmarkt (27.11.) im Startfenster, im Kalender und auf der
  Serviceseite. `beginn` ist immer das Termindatum um 23:59 Uhr mit Offset nach Ortszeit.
- Startfenster: Vorlauf `START_VORLAUF_TAGE = 21` (ab 00:00 Uhr, 21 Kalendertage vor dem Termin),
  optionales Feld `anzeigeAb`; im Januar/Februar ohne Eintrag nur Galeriebilder aus dem Vorjahr
  (Feld `jahr` je Galeriegruppe, Jahrespool 2026 mit 18 Bildern).
- Januar 2027: Eintrag „Januar am Thürne“ (8.–31.1.) mit Buntspecht-Foto (Foto: Bernd, `e7bild01`,
  ohne EXIF/GPS) und Verweis auf den neuen Galerieabschnitt „Januar – Film von Yvonne“
  (`medien/januar-2027-film.mp4`, 2,6 MB, mit Vorschaubild, ohne Metadaten).
- Serviceseite: Terminliste 2027 statt Januar-Hinweis, Anker `#italienischer-abend`.
- Regeln zur Terminbildung: `docs/terminregeln.md` (Verweis im README).
- Tests: Soll-Fahrplan an Stichtagen, Offsets nach E2, Anker der Startfenster-Links, Galerie-Film.
- Cache-Kennung `20261217-1`, Projektversion 1.2.0.

- Projektpflege: Arbeitsordner einheitlich `C:\dev\thuerne` (AGENTS.md); veralteter Hinweis auf den
  Branch `galerie-oberflaeche-wiederherstellen` in CLAUDE.md durch „Feature-Branch von `main`“ ersetzt.

- Kalender: Ohne zukünftige Termine nennt die Seite zusätzlich „Im Januar veröffentlichen wir die
  neuen Termine.“ Die vergangenen Termine 2026 werden vom Skript ohnehin ausgeblendet.

- Serviceseite: Padlet „Pflanzenbörse im Mai“ heißt jetzt „Pflanzenbörse 2027“ (gleiches Padlet,
  Inhalt wird 2027 angepasst); `js/service.js` geändert, Cache-Kennung auf `20261203-3` erhöht.

- Startfenster erscheint nur noch einmal pro Browser-Sitzung (`sessionStorage`), nicht mehr bei
  jedem Wechsel zurück auf die Startseite. Cache-Kennung auf `20261203-2` erhöht.

- Serviceseite: Backes-Termine durch den Hinweis „Im Januar veröffentlichen wir die neuen
  Termine“ ersetzt (Terminübersicht 2026 bleibt bis Jahresende verlinkt, im Januar entfernen); der Adventsmarkt-Flyer ist durch den
  Rückblick mit Krippenbild ersetzt (Sprungmarke `#adventsmarkt` bleibt). Die abgelaufene
  Einladungskarte zum Adventsmarkt entfällt auf der Startseite.
- Vorschau (Claude-Artifact): `scripts/vorschau-ordner.mjs`, Befehl `/vorschau` und ein Hook
  (`scripts/vorschau-hinweis.mjs`), der nach jedem Commit an die Aktualisierung erinnert.

- Jahresausklang 2026: Startfenster zeigt nach dem Adventsmarkt bis 24.12. das Bild
  „Weihnachtsbaum mit Krippe“ (`e6bild04`), danach „Frohe Weihnachten“ (bis 30.12.),
  „Silvester“ und „Neujahr 2027“ (bis 6.1.2027) mit dekorativem Canvas-Feuerwerk
  (entfällt bei „Bewegung reduzieren“); anschließend wieder Galeriebilder.
  Einträge können eine eigene `kategorie` und `feuerwerk: true` tragen.
- Startseite: Rückblick „4. Thürne-Adventsmarkt: ein voller Erfolg“ unter „Aktuelles“.
- Galerie: acht Fotos vom Adventsmarkt (`e6bild02` bis `e6bild09`, ohne Metadaten,
  1600 px) auch im Startbild-Pool (jetzt 54 Bilder).
- Film des Monats Dezember 2026: „Eis am Bach“ (Film: Bernd, `medien/eis-am-bach-2026-12.mp4`,
  SDR-H.264, ohne Standortdaten). Bild des Monats Dezember 2026: „Henne mit Küken“
  (Foto: Rainer, `medien/huhn.jpg`, verschoben aus `bilder/`).
- Cache-Kennung auf `20261203` erhöht (geändertes `js/start-hinweis.js` und `css/style.css`).

- Sitzungsroutine: Abschnitt „Tagesstart und Tagesabschluss“ mit Projektprofil in
  `AGENTS.md` (werkzeugneutral, nach ADG `SITZUNGSROUTINE.md`), Ordner
  `docs/protokolle/` für Tagesprotokolle; der Ordner ist in `_config.yml` von
  GitHub Pages ausgeschlossen (Test in `tests/struktur.test.mjs`).
- Werbung für den 4. Thürne-Adventsmarkt (28.11.2026, ab 14 Uhr): Einladung im
  Startfenster (ersetzt den abgelaufenen Italienischen Abend), hervorgehobene Karte
  unter „Aktuelles“ auf der Startseite, Flyer neben den Backes-Terminen auf der
  Serviceseite (Sprungmarke `#adventsmarkt`) mit PDF zum Herunterladen
  (`docs/adventsmarkt2026.pdf`, `bilder/adventsmarkt-2026-flyer.jpg`).
- Cache-Kennung auf `20261105` erhöht (geändertes `js/start-hinweis.js`).
- Galerie: neuer Abschnitt „Adventsmarkt“ (`galerie-adventsmarkt-2026`,
  Nummernkreis `e6bild`); weitere Bilder `e6bild02` usw. werden automatisch gefunden.
- Galerie: Abschnitt „Wanderwege“ heißt jetzt „Wanderweg - Wääch jangs“ (ID und
  Nummernkreis `a6bild` unverändert, Alternativtext im Startbild-Pool angepasst).
- Galerie: `e2bild01`, `e3bild03`, `e3bild05` und `e3bild06` in den Abschnitt
  „Wanderweg - Wääch jangs“ verschoben (jetzt `a6bild06` bis `a6bild09`);
  Zuordnungsliste und Startbild-Pool angepasst.
- Galerie: `e3bild02` in den Abschnitt „Aktivitäten“ verschoben (jetzt `e4bild08`).
- Galerie: `a2bild03` aus „Astronomie“ nach „Noch nicht zugeordnet“ verschoben
  (jetzt `a5bild01`); eigene Gruppe im Startbild-Pool.
- Galerie: `e4bild06` aus „Aktivitäten“ als erstes Bild in den Abschnitt „Adventsmarkt“
  verschoben (jetzt `e6bild01`); eigene Gruppe im Startbild-Pool.
- Galerie: Zuordnungsliste nennt die Abschnitte jetzt wie ihre Überschriften
  („Italienischer Abend“ statt „Sommerfest“, „Aktivitäten“ statt „Dorffest“).
- Strukturtest prüft zusätzlich, dass jeder Bildnummernkreis nur einmal vorkommt
  und in der Zuordnungsliste der Galerie steht.
- Cache-Kennung auf `20261104-2` erhöht (geändertes `js/start-hinweis.js`).
- Cache-Kennung auf `20261104` erhöht, damit Browser das geänderte
  `js/start-hinweis.js` (Startbild-Gruppe Herbstwanderung) neu laden.
- `UPLOAD-WEBSERVER.md` mit aktueller Dateiliste, vollständiger Ordnerübersicht
  (einschließlich `js/` und `medien/`) und Liste nicht hochzuladender Dateien.
- `npm run test:live` läuft über `scripts/live-test.mjs` jetzt auch unter Windows.
- `CLAUDE.md` um Arbeitsweise (Feature-Branch, Pull Request), Veröffentlichung und
  Hilfsbefehle ergänzt und in `_config.yml` von GitHub Pages ausgeschlossen.
- `README.md`: Git-Workflow auf Feature-Branch und Pull Request umgestellt, Abschnitt
  zur Weiterentwicklung mit Claude Code ergänzt.
- `.gitignore` schließt lokale Claude-Code-Einstellungen, `.wrangler/` und `.env.*` aus.
- Die Herbstwanderung (27. September) erscheint auf Start- und Serviceseite als
  Rückblick mit Foto und verlinkt den Galerieabschnitt „Herbstwanderung 2026“; die
  Einladung wurde ersetzt.
- Die veraltete Vorschau (`preview/`, `preview.zip`) wurde entfernt.
- `_config.yml` schließt Pflege- und Entwicklungsdateien von GitHub Pages aus; die
  Wartungshilfe verlinkt Galeriepflege, Cloudflare-Betrieb und Changelog auf GitHub.
- Die Herbstwanderung am 27. September ersetzt den Italienischen Abend auf der
  Startseite und ist dort sowie auf der Serviceseite direkt mit dem Flyer verlinkt.
- Der vergangene September-Backtermin wurde von der Serviceseite entfernt.
- Die Beschriftung des Brotback-Padlets wird automatisch aus dem nächsten
  Backtermin der Serviceseite gebildet, bleibt bis zum Ende der Kalenderwoche
  beim gerade vergangenen Backtermin und ist beim Ein- und Ausblenden konsistent.
- Die zentrale Cache-Kennung wurde aktualisiert, damit Browser das geänderte
  Service-Skript zuverlässig neu laden.

### Changed
- Wechselndes Startbild wird auch auf flachen Bildschirmen vollständig und mit
  einem dezenten Rahmen dargestellt
- `bilder/dachs.mp4` ersetzt den Platzhalter als Film des Monats
- Film des Monats für eine breite Browserunterstützung von HEVC/MP2 auf
  H.264/AAC mit Weboptimierung umgewandelt
- Roboto und die verwendeten Font-Awesome-Markensymbole werden einschließlich
  ihrer Originallizenzen lokal bereitgestellt; externe Font-CDNs entfallen
- Wartungsmenü nennt Ablageorte und Originallizenzen der lokalen Schrift- und
  Symboldateien sowie das verbindliche H.264/AAC-Webformat für Filme
- Nicht für die Öffentlichkeit freigegebene Aufnahmen zur digitalen Arztpraxis
  und ihre Mini-Galerie vollständig entfernt

## [1.1.0] - 2026-07-27

### Added
- Kompakte Wartungshilfe auf der Startseite mit Architekturübersicht,
  Entwicklungstagebuch und aktuellem Systemstand
- Tastaturbedienbare Reiter, Fokusführung und automatisierte Tests für das
  Wartungsmenü
- Einheitliche Cache-Versionierung für lokale CSS- und JavaScript-Dateien mit
  automatischer Konsistenzprüfung

### Changed
- Projektversion, Arbeitsstand, Dokumentationsstand und Cache-Kennung klar
  voneinander getrennt und zentral in `package.json` beschrieben
- Veraltete Versionsangaben im Entwicklerleitfaden synchronisiert
- Galerie-Konfiguration und Startbild-Pool mit dem vorhandenen Bildbestand
  abgeglichen
- Wartungszugang dezent in den Footer verschoben, Tagebuch um die belegbare
  Vorgeschichte ergänzt und Systemübersicht um Zustände sowie eine lesende
  Worker-/D1-Live-Prüfung erweitert
- Weiterführende Wartungsdokumente öffnen aus dem Panel in einem neuen Tab
- Tagebucheinträge verlinken vorhandene GitHub-Tags und Commit-Kennungen
- Systemstatus meldet offene, konfliktbehaftete oder noch unklare
  GitHub-Synchronisationsvorgänge
- Offene Wartungsaufgaben aus GitHub Issues werden nach Dringlichkeit geordnet
  im Systemstatus angezeigt
- Galeriereihenfolge kann nur auf erlaubten Live-Domains und erst nach
  erfolgreichem Laden einer aktiven D1-Reihenfolge gespeichert werden
- Systemstatus zeigt Anzahl und letzten Änderungszeitpunkt der aktiven
  D1-Galeriereihenfolge

## [1.1.0] - 2026-07-27

### Added
- MIT Lizenz hinzugefügt
- Versionierungssystem implementiert
- CHANGELOG.md erstellt
- Vollständige Cloudflare-Betriebsdokumentation
- Automatisierte Struktur-, UI-, Galerie- und Worker-Tests
- Lesender Live-Test für Webseite und Galerie-API
- GitHub-Actions-Statusprüfung bei Pull Requests und Änderungen an `main`
- Datumsabhängiges, responsives Startfenster für Veranstaltungseinladungen
- Zufällige Galerie-Ersatzanzeige mit Bildwechsel und Fehlerbehandlung
- Automatisierte Tests für Ablaufdatum, Bildwechsel, Bedienung und Darstellung
- Redaktioneller Ein-/Aus-Schalter für das Startfenster
- Automatischer Abgleich zwischen Startbild-Pool und Galerie-Dateibestand

### Changed
- README.md mit Lizenzinformation aktualisiert
- Galerie lädt den bekannten Bildbestand schneller und sucht neue Bilder in
  kleineren Hintergrundblöcken
- Dateiaustausch über GitHub und GitHub Desktop dokumentiert
- Redaktionelle Pflege des Startfensters in einer eigenen, kommentierten Datei
- Zufallsauswahl des Startfensters von 5 auf alle 42 Galeriebilder erweitert
- Datenschutzerklärung um Cloudflare Workers und Cloudflare D1 ergänzt

## [1.0.0] - 2026-07-08

### Added
- Initiales Release
- Projektstruktur etabliert
- Grundlegende Website mit folgenden Seiten:
  - Startseite (index.html)
  - Galerie (docs/galerie.html)
  - Services (docs/service.html)
  - Kontakt (docs/kontakt.html)
  - Kalender (docs/kalender.html)
  - Gesundheit (docs/gesundheit.html)
  - Datenschutzerklärung (docs/datenschutz.html)
  - Impressum (docs/impressum.html)
- CSS-Styling mit Style.css und Cookie-Banner
- JavaScript-Funktionalität für Galerie und Services
- Favicon und Custom-Fonts

### Fixed
- Initiale Bugs behoben

---

## Versionierungsrichtlinien

### Versionsformat: MAJOR.MINOR.PATCH (z.B. 1.2.3)

- **MAJOR**: Inkompatible API/Funktionalität Änderungen
- **MINOR**: Neue Funktionalität, abwärtskompatibel
- **PATCH**: Bugfixes und kleine Verbesserungen

### Release-Prozess

1. Version in `package.json` aktualisieren
2. CHANGELOG.md aktualisieren
3. Commit: `git commit -m "chore: Release v1.x.x"`
4. Git Tag erstellen: `git tag -a v1.x.x -m "Release version 1.x.x"`
5. Zu GitHub pushen: `git push origin main --tags`
