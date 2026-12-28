// Bereitet den Ordner "vorschau-build" für die Vorschau (Claude-Artifact) vor.
// Aufruf: node scripts/vorschau-ordner.mjs
// Kopiert nur öffentliche Seitendateien und gibt zwei Teillisten aus
// (Teil 1 ohne bilder/, Teil 2 nur bilder/), weil ein Upload höchstens 64 MB hat.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projekt = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ziel = path.join(projekt, "vorschau-build");
const NUR_ORDNER = ["assets", "bilder", "css", "daten", "docs", "fonts", "app-symbole", "images", "js", "medien", "termine"];
const EINZELDATEIEN = ["manifest.webmanifest", "sw.js", "offline.html"];
const AUSGESCHLOSSEN = [/\.md$/i, /^docs\/protokolle\//];

function dateien(ordner, relativ = "") {
  return readdirSync(path.join(ordner, relativ)).flatMap((name) => {
    const rel = relativ ? `${relativ}/${name}` : name;
    return statSync(path.join(ordner, rel)).isDirectory() ? dateien(ordner, rel) : [rel];
  });
}

rmSync(ziel, { recursive: true, force: true });
mkdirSync(ziel, { recursive: true });
cpSync(path.join(projekt, "index.html"), path.join(ziel, "index.html"));
for (const datei of EINZELDATEIEN) {
  if (existsSync(path.join(projekt, datei))) cpSync(path.join(projekt, datei), path.join(ziel, datei));
}
for (const ordner of NUR_ORDNER) {
  if (existsSync(path.join(projekt, ordner))) {
    cpSync(path.join(projekt, ordner), path.join(ziel, ordner), { recursive: true });
  }
}

const alle = dateien(ziel).filter((datei) => !AUSGESCHLOSSEN.some((muster) => muster.test(datei)));
for (const datei of dateien(ziel)) {
  if (!alle.includes(datei)) rmSync(path.join(ziel, datei));
}
const teil1 = alle.filter((datei) => datei !== "index.html" && !datei.startsWith("bilder/"));
const teil2 = alle.filter((datei) => datei.startsWith("bilder/"));
console.log(JSON.stringify({ ordner: ziel, seite: "index.html", teil1, teil2 }, null, 2));
