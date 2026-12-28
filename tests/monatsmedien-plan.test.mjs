import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import test from "node:test";
import { JSDOM } from "jsdom";
import { dateiLesen, projektWurzel } from "./helpers.mjs";

async function startseite() {
  const dom = new JSDOM(await dateiLesen("index.html"), {
    runScripts: "outside-only",
    url: "https://www.thuerne.de/index.html"
  });
  dom.window.HTMLMediaElement.prototype.load = function load() { this.dataset.geladen = "ja"; };
  dom.window.eval(await dateiLesen("js/monatsmedien.js"));
  return dom;
}

test("Bild und Film des Monats wechseln am 1. Januar 2027 um 0 Uhr", async () => {
  const dom = await startseite();
  const { document, Monatsmedien } = dom.window;
  const bereich = document.querySelector(".monatsmedien");
  const vorher = bereich.innerHTML;

  Monatsmedien.anwenden(new Date("2026-12-31T23:59:59+01:00"));
  assert.equal(bereich.innerHTML, vorher, "bis Silvester bleibt der Dezember stehen");
  assert.match(vorher, /medien\/huhn\.jpg/);

  Monatsmedien.anwenden(new Date("2027-01-01T00:00:00+01:00"));
  assert.equal(bereich.querySelector("source").getAttribute("src"), "medien/januar-2027-film.mp4");
  assert.equal(bereich.querySelector("video").dataset.geladen, "ja");
  assert.equal(bereich.querySelector("img").getAttribute("src"), "bilder/e7bild01.jpg");
  assert.deepEqual([...bereich.querySelectorAll("time")].map((t) => `${t.getAttribute("datetime")} ${t.textContent}`),
    ["2027-01 Januar 2027", "2027-01 Januar 2027"]);
  assert.match(bereich.textContent, /Film: Yvonne/);
  assert.match(bereich.textContent, /Foto: Bernd/);
  assert.doesNotMatch(bereich.textContent, /Dezember|Rainer|Eis am Bach/);
  dom.window.close();
});

test("geplante Monatsmedien sind vollständig und ihre Dateien vorhanden", async () => {
  const dom = await startseite();
  for (const { ab, monat, film, bild } of dom.window.Monatsmedien.geplant) {
    assert.ok(ab.startsWith(`${monat}-01T00:00:00+0`), ab);
    for (const pfad of [film?.datei, film?.vorschaubild, bild?.datei].filter(Boolean)) {
      await access(new URL(pfad, projektWurzel));
    }
    for (const medium of [film, bild].filter(Boolean)) assert.ok(medium.name && medium.urheber);
  }
  assert.match(await dateiLesen("index.html"), /js\/monatsmedien\.js\?v=/);
  dom.window.close();
});
