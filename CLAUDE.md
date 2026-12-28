# Thürne-Website – Hinweise für Claude

Statische Vereins-Website (HTML/CSS/JS, ohne Build-Schritt). Sprache der Inhalte,
Commits und Dokumentation: Deutsch. Die Arbeit hier ist überwiegend redaktionelle
Pflege (Termine, Rückblicke, Galerie, Bild/Film des Monats).

@AGENTS.md

## Arbeitsstand und Branches

- Arbeitsordner: `C:\dev\thuerne`. Der frühere Ordner
  `C:\Users\bmarn\OneDrive\HTML\thuerne` ist die alte Arbeitskopie – dort nichts ändern.
- Basis jeder Änderung ist `main`. Vor Änderungen `git fetch` ausführen und einen neuen
  Feature-Branch von `origin/main` anlegen.
- Fremde, nicht zum Auftrag gehörende lokale Änderungen bewahren und nicht mitcommitten.

## Arbeitsweise

- Änderungen immer auf einem Feature-Branch (`feature/...`, `fix/...`), nie direkt
  auf `main`. Zusammenführen nur per Pull Request nach grünen GitHub-Prüfungen.
- Kleine, thematisch getrennte Commits (Conventional Commits, deutsch: `feat:`,
  `fix:`, `docs:`, `chore:`). Vor jedem Commit `npm test`.
- Nichts pushen, mergen oder Pull Requests anlegen ohne ausdrückliche Freigabe.
- Auf diesem Windows-PC nur PowerShell-kompatible Befehle nennen.
- Im Arbeitsordner liegen Dateien mit Windows-Zeilenenden (CRLF), im Repository mit LF.
  Erscheinen Dateien in `git diff` komplett als geändert, nicht committen, sondern
  zuerst Zeilenenden klären (`git diff --ignore-cr-at-eol --stat`).

## Veröffentlichung

- GitHub Pages veröffentlicht das Repository; `_config.yml` schließt Pflege- und
  Entwicklungsdateien aus (siehe Regel oben).
- Der Webserver (Variomedia) wird manuell bespielt, maßgeblich ist
  `UPLOAD-WEBSERVER.md`. Am Ende jeder Änderung die hochzuladenden Dateien nennen.
- Jede fertige Version mit `node scripts/upload-ordner.mjs <letzter-hochgeladener-commit>` nach
  `upload\v<Version>\` legen und dem Nutzer den Pfad nennen (Ablauf in `UPLOAD-WEBSERVER.md`).
- Das Repository ist öffentlich: weder Zugangsdaten noch Redaktions-PIN in `CLAUDE.md`,
  `AGENTS.md`, Skripten oder Dokumentation.

## Vorschau (Claude-Artifact)

- Es gibt eine private Vorschau der ganzen Seite als Claude-Artifact:
  https://claude.ai/artifact/RT7Rxii4DzKFVu89kHiv7e (nur für den Eigentümer sichtbar).
- Nach größeren Änderungen die Vorschau aktualisieren: Seite ohne `cloudflare/`, `tests/`,
  `scripts/`, `licenses/` und Markdown-Dateien in einen Ordner kopieren und mit dem
  Artifact-Werkzeug unter derselben URL erneut veröffentlichen (wegen der Größe von rund
  70 MB in zwei Teilen: zuerst alles außer `bilder/`, dann `bilder/`).
- Grenzen der Vorschau: Die Galerie holt ihre Reihenfolge live vom Server; Standortdaten,
  Cloudflare-Worker und Redaktionsfunktionen laufen dort nicht. Für das Feuerwerk oder
  zeitabhängige Startfenster-Einträge die Systemzeit des Rechners umstellen.
- **Bei jeder neuen Version** (Commit mit Änderung an Seite, Medien, CSS oder JavaScript) die
  Vorschau aktualisieren, ohne dass der Nutzer daran erinnern muss: `/vorschau` ausführen
  (`node scripts/vorschau-ordner.mjs` bereitet `vorschau-build/` vor, danach Artifact
  veröffentlichen). Ein Hook (`scripts/vorschau-hinweis.mjs`) erinnert nach jedem Commit daran.
- Die Vorschau ersetzt weder `npm test` noch den Upload auf den Webserver.

## Zurückgestellte Fotos

- `fotos-zurueckgestellt/` (lokal, von Git ignoriert) enthält Fotos für spätere Verwendung
  (Stand 3. Dezember 2026: vier Signal-Bilder vom 2.8., ein Signal-Bild vom 5.10. und das
  Eichhörnchen-Foto vom Oktober). Nicht committen, nicht veröffentlichen. Vor einer Verwendung
  EXIF-/GPS-Daten entfernen, Einwilligung klären und die Gallery-Regeln beachten.
- Version 1.2.0 (Termine 2027) ist seit 28.12.2026 online. Nächste Version: 1.3.0 mit der Thürne-App
  und dem Neujahrsgruß (1.–6.1.2027), Upload bis 31.12.2026.

## Wichtige Anleitungen im Repo

- `README.md` – Startfenster (`js/start-hinweis.js`) pflegen, Veranstaltungen eintragen
- `galeriepflege.md`, `codex-vorschrift-neuer-abschnitt.md` – Galerieabschnitte; die
  Vorschrift gilt auch für Claude
- `MONATSCHECK.md` – Bild und Film des Monats (`scripts\monatscheck.ps1`)
- `UPLOAD-WEBSERVER.md` – welche Dateien auf den Webserver (Variomedia) gehören
- `cloudflare/README.md` – Worker/D1 für die Galeriesortierung

## Regeln, die leicht vergessen werden

- Termine nach `docs/terminregeln.md` bilden (beginn = Datum + `T23:59:00` + Offset, Uhrzeit
  nur im Text, Vorlauf 21 Tage, `anzeigeAb`). Jeder Termin steht an zwei Stellen: Startfenster und
  `daten/termine-2027.json` (daraus entstehen Kalender, Serviceseite und `termine/`). Danach
  `node scripts/ics-erzeugen.mjs` ausführen.
- Keinen Ordner `icons/` im Wurzelverzeichnis anlegen: Der Webspace belegt `/icons/` selbst.
- Nach Änderungen an CSS/JS die Cache-Kennung (`?v=...` bzw.
  `siteMetadata.cacheVersion` in `package.json`) erhöhen; `tests/versionierung.test.mjs`
  prüft die Konsistenz. Dieselbe Kennung steht in `sw.js` (`VERSION`, geprüft von
  `tests/offline.test.mjs`); `sw.js` dann immer mit hochladen.
- Offline-Anzeige abschalten (Notfall): in `sw.js` `AKTIV = false` setzen und nur `sw.js`
  hochladen.
- Neue Galeriebilder zusätzlich in `START_GALERIEGRUPPEN` in `js/start-hinweis.js`
  eintragen; vorhandene Abschnitts-IDs und Nummernkreise nie wiederverwenden.
- Neue Pflege-/Entwicklungsdateien in `_config.yml` unter `exclude` aufnehmen, damit
  GitHub Pages sie nicht veröffentlicht.
- `CHANGELOG.md` unter `[Unreleased]` fortschreiben.
- Niemals Redaktions-PIN, Tokens oder Passwörter speichern.

## Tests

- `npm test` – lokale Struktur-, Oberflächen- und Worker-Tests (jsdom)
- `npm run test:month` – nur Monatsmedien
- `npm run test:live` – prüft die öffentliche Webseite und die Cloudflare-API (nur
  lesend); läuft über `scripts/live-test.mjs` auch unter Windows

## Hilfsbefehle (`.claude/commands/`)

- `/pruefen` – `npm test` und `npm run test:month` ausführen und berichten
- `/veranstaltung` – neue Veranstaltung im Startfenster eintragen
- `/galeriebild` – Galeriebilder bzw. neuen Galerieabschnitt aufnehmen
- `/monatscheck` – Bild und Film des Monats aktualisieren und prüfen
- `/pr` – Branch, Commits und Pull Request vorbereiten (ohne Merge)
