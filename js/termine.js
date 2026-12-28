/*
  Gemeinsame Hilfen für die Termindatei daten/termine-JJJJ.json.
  Genutzt von kalender.js, service-termine.js und start-hinweis.js.
  Die Termine selbst werden nur in der JSON-Datei gepflegt (siehe CLAUDE.md).
*/
(() => {
  if (window.ThuerneTermine) return;

  const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli",
    "August", "September", "Oktober", "November", "Dezember"];
  const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const KATEGORIEN = { backes: "Backes", veranstaltung: "Veranstaltung", verein: "Verein" };
  const LADEZEIT_MS = 5000;

  function gueltig(termin) {
    return Boolean(termin) && typeof termin.id === "string" && typeof termin.titel === "string"
      && typeof termin.beginn === "string" && /^\d{4}-\d{2}-\d{2}/.test(termin.beginn);
  }

  function sortiert(daten) {
    return (Array.isArray(daten?.termine) ? daten.termine : [])
      .filter(gueltig)
      .sort((a, b) => a.beginn.localeCompare(b.beginn) || a.id.localeCompare(b.id));
  }

  function lokalesDatum(termin) {
    return new Date(`${termin.beginn.slice(0, 10)}T00:00:00`);
  }

  // Termine ab dem heutigen Tag (ein Termin von heute zählt noch als künftig).
  function kuenftige(daten, jetzt = new Date()) {
    const heute = new Date(jetzt.getTime());
    heute.setHours(0, 0, 0, 0);
    return sortiert(daten).filter((termin) => lokalesDatum(termin) >= heute);
  }

  function datumLang(termin) {
    const datum = lokalesDatum(termin);
    return `${WOCHENTAGE[datum.getDay()]}, ${datum.getDate()}. ${MONATE[datum.getMonth()]}`;
  }

  function uhrzeit(termin) {
    if (termin.beginn.length <= 10) return "";
    const von = termin.beginn.slice(11, 16);
    const bis = termin.ende && termin.ende.length > 10 && termin.ende.slice(0, 10) === termin.beginn.slice(0, 10)
      ? termin.ende.slice(11, 16) : null;
    return bis ? `${von}–${bis} Uhr` : `${von} Uhr`;
  }

  // "Samstag, 10:00–14:00 Uhr, Houverath" (ohne Datum, für Karten mit Datumskachel)
  function zeitText(termin) {
    return [WOCHENTAGE[lokalesDatum(termin).getDay()], uhrzeit(termin), termin.ort].filter(Boolean).join(", ");
  }

  // "Samstag, 16. Januar, 10:00–14:00 Uhr, Houverath"
  function langText(termin) {
    return [datumLang(termin), uhrzeit(termin), termin.ort].filter(Boolean).join(", ");
  }

  function icsPfad(ordner, termin) {
    return `${ordner}${encodeURIComponent(termin.id)}.ics`;
  }

  async function laden(quelle, fenster = window) {
    if (typeof fenster.fetch !== "function") throw new Error("fetch fehlt");
    const abbruch = typeof fenster.AbortController === "function" ? new fenster.AbortController() : null;
    let zeitgeber;
    try {
      const antwort = await Promise.race([
        fenster.fetch(quelle, { cache: "no-cache", signal: abbruch?.signal }),
        new Promise((_, ablehnen) => {
          zeitgeber = fenster.setTimeout(() => {
            abbruch?.abort();
            ablehnen(new Error("Zeitüberschreitung"));
          }, LADEZEIT_MS);
        })
      ]);
      if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
      return await antwort.json();
    } finally {
      fenster.clearTimeout(zeitgeber);
    }
  }

  window.ThuerneTermine = {
    MONATE, KATEGORIEN, laden, sortiert, kuenftige, datumLang, uhrzeit, zeitText, langText, icsPfad
  };
})();
