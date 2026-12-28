/*
  ================================================================
  REDAKTION: BILD UND FILM DES MONATS VORAUSPLANEN
  ================================================================

  In index.html steht der Monat, der beim Hochladen gilt. Hier stehen die
  nächsten Monate: Ab dem Zeitpunkt "ab" ersetzt der Eintrag Bild und Film auf
  der Startseite, ohne dass etwas hochgeladen werden muss.

  - ab: JJJJ-MM-TTTHH:MM:SS+01:00 (Winterzeit) oder +02:00 (Sommerzeit).
  - film und bild sind einzeln möglich; was fehlt, bleibt unverändert.
  - Gelten mehrere Einträge, zählt der späteste.
  - Danach ?v= in index.html erhöhen und npm test ausführen.
*/
const MONATSMEDIEN = [
  {
    ab: "2027-01-01T00:00:00+01:00",
    monat: "2027-01",
    film: {
      datei: "medien/januar-2027-film.mp4",
      vorschaubild: "medien/januar-2027-film-vorschau.jpg",
      name: "Vögel im Beerenstrauch",
      urheber: "Yvonne"
    },
    bild: {
      datei: "bilder/e7bild01.jpg",
      breite: 2048,
      hoehe: 1152,
      alt: "Buntspecht am Futterspender mit Meisenknödeln",
      name: "Buntspecht am Futterhaus",
      urheber: "Bernd"
    }
  }
];

/* TECHNIK: AB HIER IST KEINE REDAKTIONELLE ÄNDERUNG NÖTIG */
(() => {
  const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli",
    "August", "September", "Oktober", "November", "Dezember"];

  function monatsText(monat) {
    const [jahr, nummer] = monat.split("-").map(Number);
    return `${MONATE[nummer - 1]} ${jahr}`;
  }

  function monatEintragen(karte, monat) {
    const zeit = karte?.querySelector("time");
    if (!zeit) return;
    zeit.setAttribute("datetime", monat);
    zeit.textContent = monatsText(monat);
  }

  function filmZeigen(dokument, { monat, film }) {
    const video = dokument.querySelector(".monatsmedien video.monatsmedium");
    const quelle = video?.querySelector("source");
    if (!quelle) return;
    const karte = video.closest(".monatsmedium-karte");
    quelle.setAttribute("src", film.datei);
    video.setAttribute("poster", film.vorschaubild);
    video.setAttribute("aria-label", `Film des Monats: ${film.name}`);
    const text = karte.querySelector("video ~ p");
    if (text) text.textContent = `${film.name} · Film: ${film.urheber} · Film des Monats ${monatsText(monat)}`;
    monatEintragen(karte, monat);
    video.load();
  }

  function bildZeigen(dokument, { monat, bild }) {
    const element = dokument.querySelector(".monatsmedien img.monatsmedium");
    if (!element) return;
    const karte = element.closest(".monatsmedium-karte");
    element.setAttribute("width", bild.breite);
    element.setAttribute("height", bild.hoehe);
    element.setAttribute("alt", bild.alt);
    element.setAttribute("src", bild.datei);
    const text = karte.querySelector("figcaption");
    if (text) text.textContent = `${bild.name} · Foto: ${bild.urheber} · Bild des Monats ${monatsText(monat)}`;
    monatEintragen(karte, monat);
  }

  function anwenden(jetzt = new Date(), dokument = document) {
    const faellig = MONATSMEDIEN
      .filter(({ ab }) => new Date(ab) <= jetzt)
      .sort((a, b) => new Date(b.ab) - new Date(a.ab));
    const film = faellig.find((eintrag) => eintrag.film);
    const bild = faellig.find((eintrag) => eintrag.bild);
    if (film) filmZeigen(dokument, film);
    if (bild) bildZeigen(dokument, bild);
  }

  window.Monatsmedien = { anwenden, geplant: MONATSMEDIEN };
  document.addEventListener("DOMContentLoaded", () => anwenden());
})();
