---
description: Vorschau der Seite (Claude-Artifact) auf den aktuellen Stand bringen
---

Aktualisiere die Vorschau der Thürne-Seite unter derselben Artifact-URL (siehe `CLAUDE.md`, Abschnitt "Vorschau").

Vorgehen:

1. `node scripts/vorschau-ordner.mjs` ausführen. Es füllt `vorschau-build/` (nicht committen) und nennt `teil1` und `teil2`.
2. Mit dem Artifact-Werkzeug `vorschau-build/index.html` unter der URL aus `CLAUDE.md` veröffentlichen, zuerst mit den Dateien aus `teil1`, danach mit `teil2` (je Upload höchstens 64 MB).
3. Kurz melden, was sich in der Vorschau geändert hat. Nichts pushen.
