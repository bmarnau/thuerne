/*
  Service Worker der Thürne-App: Offline-Anzeige der Termine.

  - Seiten und die Termindatei kommen IMMER zuerst vom Server; nur ohne Netz
    wird der zuletzt geladene Stand gezeigt. So erscheint kein veralteter Inhalt.
  - Vorab gespeichert wird nur das Nötigste für den Kalender (unter 1 MB).
    Galerie-Bilder, Filme und .ics-Dateien werden nie gespeichert.
  - VERSION muss gleich siteMetadata.cacheVersion in package.json sein
    (tests/offline.test.mjs prüft das). Bei jeder neuen Cache-Kennung mit hochladen.

  NOTAUSSCHALTER: AKTIV auf false setzen und nur diese Datei hochladen.
  Die Browser holen sw.js spätestens nach 24 Stunden neu; dann löscht der
  Service Worker seinen Speicher und meldet sich ab.
*/
const AKTIV = true;
const VERSION = "20261228-1";
const SPEICHER = `thuerne-${VERSION}`;
const OFFLINE_SEITE = "offline.html";

const VORAB = [
  "docs/kalender.html",
  OFFLINE_SEITE,
  "manifest.webmanifest",
  "daten/termine-2027.json",
  `css/style.css?v=${VERSION}`,
  `css/cookie.css?v=${VERSION}`,
  `js/script.js?v=${VERSION}`,
  `js/termine.js?v=${VERSION}`,
  `js/kalender.js?v=${VERSION}`,
  `js/app-installieren.js?v=${VERSION}`,
  "app-symbole/app-192.png",
  "app-symbole/favicon-32.png"
];

const basis = new URL("./", self.location.href);
const adresse = (pfad) => new URL(pfad, basis).href;

self.addEventListener("install", (ereignis) => {
  self.skipWaiting();
  if (!AKTIV) return;
  ereignis.waitUntil(
    caches.open(SPEICHER).then((speicher) => speicher.addAll(VORAB.map(adresse)))
  );
});

self.addEventListener("activate", (ereignis) => {
  ereignis.waitUntil((async () => {
    const namen = await caches.keys();
    await Promise.all(namen
      .filter((name) => name.startsWith("thuerne-") && (!AKTIV || name !== SPEICHER))
      .map((name) => caches.delete(name)));
    if (!AKTIV) {
      await self.registration.unregister();
      return;
    }
    await self.clients.claim();
  })());
});

function artDerAnfrage(anfrage) {
  if (anfrage.method !== "GET") return "netz";
  const url = new URL(anfrage.url);
  if (url.origin !== basis.origin || !url.href.startsWith(basis.href)) return "netz";
  const pfad = url.href.slice(basis.href.length).split("#")[0];
  if (anfrage.mode === "navigate") return "seite";
  if (/^daten\/termine-\d{4}\.json$/.test(pfad.split("?")[0])) return "seite";
  if (VORAB.includes(pfad)) return "vorab";
  return "netz";
}

// Der Webspace sendet "Vary: User-Agent"; ohne ignoreVary findet der Browser den
// gespeicherten Stand offline nicht.
// Erst vom Server (und Speicher auffrischen), ohne Netz aus dem Speicher.
async function zuerstNetz(anfrage) {
  const speicher = await caches.open(SPEICHER);
  try {
    const antwort = await fetch(anfrage);
    const url = new URL(anfrage.url);
    const ohneSuche = `${url.origin}${url.pathname}`;
    // Nur die Kalender-Seite und die Termindatei werden aufgefrischt, sonst nichts.
    if (antwort.ok && VORAB.map(adresse).includes(ohneSuche)) {
      await speicher.put(ohneSuche, antwort.clone());
    }
    return antwort;
  } catch (fehler) {
    const gespeichert = await speicher.match(anfrage, { ignoreSearch: anfrage.mode === "navigate", ignoreVary: true });
    if (gespeichert) return gespeichert;
    if (anfrage.mode === "navigate") {
      const offline = await speicher.match(adresse(OFFLINE_SEITE), { ignoreVary: true });
      if (offline) return offline;
    }
    throw fehler;
  }
}

async function zuerstSpeicher(anfrage) {
  const gespeichert = await caches.match(anfrage, { ignoreVary: true });
  return gespeichert || fetch(anfrage);
}

self.addEventListener("fetch", (ereignis) => {
  if (!AKTIV) return;
  const art = artDerAnfrage(ereignis.request);
  if (art === "seite") ereignis.respondWith(zuerstNetz(ereignis.request));
  else if (art === "vorab") ereignis.respondWith(zuerstSpeicher(ereignis.request));
});
