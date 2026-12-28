// Erzeugt aus daten/termine-JJJJ.json die Kalenderdateien unter termine/:
//   termine/<id>.ics          je Termin („In meinen Kalender“)
//   termine/thuerne-JJJJ.ics  Jahres-Abo
// Aufruf (PowerShell oder Bash):  node scripts/ics-erzeugen.mjs [jahr]
// Veraltete .ics-Dateien desselben Jahres werden entfernt.

import { readFile, writeFile, readdir, rm, mkdir } from "node:fs/promises";
import { icsErzeugen } from "./termine-lib.mjs";

const wurzel = new URL("../", import.meta.url);
const jahr = process.argv[2] ?? "2027";
const daten = JSON.parse(await readFile(new URL(`daten/termine-${jahr}.json`, wurzel), "utf8"));
const zielordner = new URL("termine/", wurzel);
await mkdir(zielordner, { recursive: true });

const dateien = icsErzeugen(daten);
for (const [name, inhalt] of Object.entries(dateien)) {
  await writeFile(new URL(name, zielordner), inhalt, "utf8");
}

const veraltet = (await readdir(zielordner)).filter(
  (name) => name.endsWith(".ics") && name.startsWith(String(jahr)) && !(name in dateien)
);
for (const name of veraltet) await rm(new URL(name, zielordner));

console.log(`${Object.keys(dateien).length} Kalenderdatei(en) für ${jahr} geschrieben, ${veraltet.length} veraltete entfernt.`);
