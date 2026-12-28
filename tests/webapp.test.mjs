import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { dateiLesen, projektWurzel } from "./helpers.mjs";

const seiten = [
  "index.html",
  "docs/datenschutz.html",
  "docs/galerie.html",
  "docs/gesundheit.html",
  "docs/impressum.html",
  "docs/kalender.html",
  "docs/kontakt.html",
  "docs/service.html"
];

async function pngGroesse(pfad) {
  const daten = await readFile(new URL(pfad, projektWurzel));
  assert.equal(daten.subarray(1, 4).toString("latin1"), "PNG", `${pfad} ist kein PNG`);
  return `${daten.readUInt32BE(16)}x${daten.readUInt32BE(20)}`;
}

test("WA-02: Manifest öffnet die Termine und ist installierbar beschrieben", async () => {
  const manifest = JSON.parse(await dateiLesen("manifest.webmanifest"));
  assert.equal(manifest.start_url, "docs/kalender.html");
  assert.equal(manifest.scope, "./");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.short_name, "Thürne");
  assert.ok(manifest.short_name.length <= 12, "Kurzname passt unter das Symbol");

  // Apache belegt /icons/ auf dem Webspace selbst (Alias); dort sind eigene Dateien nicht erreichbar.
  for (const symbol of manifest.icons) {
    assert.ok(!symbol.src.startsWith("icons/"), "Ordner icons/ ist auf dem Webspace gesperrt");
    assert.ok(!symbol.src.startsWith("/"), "relative Pfade für Variomedia und GitHub Pages");
    assert.equal(await pngGroesse(symbol.src), symbol.sizes, symbol.src);
  }
  const zwecke = manifest.icons.map((s) => `${s.sizes} ${s.purpose}`);
  assert.ok(zwecke.includes("192x192 any") && zwecke.includes("512x512 any") && zwecke.includes("512x512 maskable"));

  const ziele = manifest.shortcuts.map((s) => s.url.split("#")[0]);
  for (const ziel of [manifest.start_url, ...ziele]) {
    await dateiLesen(ziel);
  }
  assert.ok(manifest.shortcuts.some((s) => s.url === "docs/service.html#backtermine"));
  assert.match(await dateiLesen("docs/service.html"), /id="backtermine"/);
});

test("WA-01: jede Seite verweist auf Manifest, Farbe und Symbole", async () => {
  assert.equal(await pngGroesse("app-symbole/apple-touch-icon.png"), "180x180");
  assert.equal(await pngGroesse("app-symbole/favicon-32.png"), "32x32");

  for (const seite of seiten) {
    const { document } = new JSDOM(await dateiLesen(seite), {
      url: new URL(seite, "https://www.thuerne.de/").href
    }).window;
    const manifest = document.querySelector('link[rel="manifest"]');
    assert.ok(manifest, `${seite}: Manifest-Verweis fehlt`);
    assert.equal(manifest.href, "https://www.thuerne.de/manifest.webmanifest", seite);
    assert.equal(document.querySelector('meta[name="theme-color"]')?.content, "#2c7a4b", seite);
    assert.equal(document.querySelector('link[rel="apple-touch-icon"]')?.href,
      "https://www.thuerne.de/app-symbole/apple-touch-icon.png", seite);
    assert.equal(document.querySelector('link[rel="icon"]')?.href,
      "https://www.thuerne.de/app-symbole/favicon-32.png", seite);
  }
});

test("WA-04: .htaccess setzt die Dateitypen für .ics und .webmanifest", async () => {
  const htaccess = await dateiLesen(".htaccess");
  assert.match(htaccess, /^AddType text\/calendar \.ics$/m);
  assert.match(htaccess, /^AddType application\/manifest\+json \.webmanifest$/m);
});
