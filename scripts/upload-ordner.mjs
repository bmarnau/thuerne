// Legt eine fertige Version für den FTP-Upload im Ordner "upload" ab (nicht in Git).
// Aufruf: node scripts/upload-ordner.mjs <letzter-hochgeladener-commit> [datei ...]
// Weitere Dateien werden erneut aufgenommen, z. B. nach einer beschädigten Übertragung.
//
// Ergebnis (Beispiel für Version 1.2.0):
//   C:\dev\thuerne\upload\AKTUELLE-VERSION.txt
//   C:\dev\thuerne\upload\v1.2.0\nur-aenderungen\   geänderte Dateien seit dem letzten Upload
//   C:\dev\thuerne\upload\v1.2.0\komplett\          gesamte Website
//   C:\dev\thuerne\upload\v1.2.0\LIESMICH.txt       Herkunft, Dateiliste, zu löschende Dateien
//
// Kopiert nur eingecheckte Webdateien. Vorhandene Versionen werden nie überschrieben.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projekt = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ablage = path.join(projekt, "upload");
const WEBDATEI = /^((index|offline)\.html$|manifest\.webmanifest$|sw\.js$|(app-symbole|assets|bilder|css|daten|docs|fonts|images|js|medien|termine)\/)/;
const AUSGESCHLOSSEN = [/\.md$/i, /^docs\/protokolle\//];

const git = (...args) => execFileSync("git", args, { cwd: projekt, encoding: "utf8" });
const liste = (...args) =>
  git(...args).split("\0").filter((d) => WEBDATEI.test(d) && !AUSGESCHLOSSEN.some((m) => m.test(d)));

function abbruch(text) {
  console.error(text);
  process.exit(1);
}

const basis = process.argv[2];
if (!basis) abbruch("Aufruf: node scripts/upload-ordner.mjs <letzter-hochgeladener-commit>");

const geaendertLokal = liste("diff", "--name-only", "-z", "HEAD");
if (geaendertLokal.length) abbruch(`Nicht eingecheckte Änderungen an Webdateien:\n${geaendertLokal.join("\n")}`);

const { version } = JSON.parse(readFileSync(path.join(projekt, "package.json"), "utf8"));
const ziel = path.join(ablage, `v${version}`);
if (existsSync(ziel)) abbruch(`${ziel} gibt es schon. Für einen neuen Stand die Version in package.json erhöhen.`);

const basisCommit = git("rev-parse", "--short", `${basis}^{commit}`).trim();
const commit = git("rev-parse", "--short", "HEAD").trim();
const komplett = liste("ls-files", "-z");
const aenderungen = liste("diff", "--name-only", "--no-renames", "--diff-filter=d", "-z", basisCommit, "HEAD");
const geloescht = liste("diff", "--name-only", "--no-renames", "--diff-filter=D", "-z", basisCommit, "HEAD");
const erneut = process.argv.slice(3);
for (const datei of erneut) {
  if (!komplett.includes(datei)) abbruch(`${datei} ist keine eingecheckte Webdatei.`);
  if (!aenderungen.includes(datei)) aenderungen.push(datei);
}
// Manche FTP-Übertragungen kürzen vorhandene Dateien nicht: Kleinere vorher löschen.
const groesse = (stand, datei) => Number(git("cat-file", "-s", `${stand}:${datei}`));
const imBasisstand = new Set(liste("ls-tree", "-r", "--name-only", "-z", basisCommit));
const vorherLoeschen = aenderungen.filter((datei) => erneut.includes(datei)
  || (imBasisstand.has(datei) && groesse("HEAD", datei) < groesse(basisCommit, datei)));
// Ordner zuerst, sw.js und index.html zuletzt: Beide setzen die übrigen Dateien voraus.
const ZULETZT = ["manifest.webmanifest", "offline.html", "sw.js", "index.html"];
aenderungen.sort((a, b) => ZULETZT.indexOf(a) - ZULETZT.indexOf(b));

// Erst vollständig in einem Zwischenordner aufbauen, dann umbenennen.
const bau = `${ziel}.unfertig`;
rmSync(bau, { recursive: true, force: true });
for (const [ordner, dateien] of [["komplett", komplett], ["nur-aenderungen", aenderungen]]) {
  mkdirSync(path.join(bau, ordner), { recursive: true });
  for (const datei of dateien) {
    const nach = path.join(bau, ordner, datei);
    mkdirSync(path.dirname(nach), { recursive: true });
    copyFileSync(path.join(projekt, datei), nach);
  }
}

const datum = new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
const text = (zeilen) => `\uFEFF${zeilen.join("\r\n")}\r\n`;
writeFileSync(path.join(bau, "LIESMICH.txt"), text([
  `Thürne-Website, Version ${version} (Commit ${commit}, bereitgestellt am ${datum})`,
  "",
  "Hochgeladen wird immer der INHALT eines der beiden Ordner, nicht der Ordner selbst.",
  "",
  `nur-aenderungen   ${aenderungen.length} Dateien. Reicht, wenn auf dem Server der Stand ${basisCommit} liegt.`,
  `komplett          ${komplett.length} Dateien. Nehmen, wenn unklar ist, was auf dem Server liegt.`,
  "",
  "Reihenfolge: zuerst alle Ordner, danach die einzelnen Dateien, sw.js und index.html zuletzt.",
  "",
  "Dateien in nur-aenderungen:",
  ...aenderungen.map((d) => `  ${d}`),
  "",
  "Auf dem Server ZUERST löschen, dann neu hochladen (sonst bleibt altes Dateiende stehen):",
  ...(vorherLoeschen.length ? vorherLoeschen.map((d) => `  ${d}`) : ["  nichts"]),
  "",
  "Auf dem Server endgültig löschen:",
  ...(geloescht.length ? geloescht.map((d) => `  ${d}`) : ["  nichts"]),
]));
renameSync(bau, ziel);
writeFileSync(path.join(ablage, "AKTUELLE-VERSION.txt"), text([
  `Aktuelle Version: ${version} (bereitgestellt am ${datum})`,
  `Ordner: ${ziel}`,
  "",
  "Ältere Versionen bleiben in ihren Ordnern erhalten.",
]));

console.log(`${ziel}\nnur-aenderungen: ${aenderungen.length}, komplett: ${komplett.length}, zu löschen: ${geloescht.length}`);
