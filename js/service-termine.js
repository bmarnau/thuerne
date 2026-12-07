/*
  Backes-Termine auf der Serviceseite aus daten/termine-JJJJ.json (Kategorie "backes").
  Benötigt js/termine.js. Jeder Eintrag trägt data-backtermin, damit service.js den
  Padlet-Schalter „Brotbacken am …“ auf den nächsten Backtermin setzt.
*/
(() => {
  async function backesTermineLaden(dokument = document, jetzt = new Date()) {
    const liste = dokument.getElementById("backes-termine");
    const quelle = liste?.dataset.quelle;
    const T = dokument.defaultView?.ThuerneTermine;
    if (!liste || !quelle || !T) return 0;

    let termine = [];
    try {
      termine = T.kuenftige(await T.laden(quelle, dokument.defaultView), jetzt)
        .filter((termin) => termin.kategorie === "backes");
    } catch (fehler) {
      dokument.defaultView.console?.warn?.("Backes-Termine konnten nicht geladen werden:", fehler?.message ?? fehler);
      return 0;
    }

    const icsOrdner = liste.dataset.icsOrdner || "../termine/";
    termine.forEach((termin) => {
      const eintrag = dokument.createElement("li");
      eintrag.dataset.backtermin = termin.beginn.slice(0, 10);
      const zeit = dokument.createElement("time");
      zeit.setAttribute("datetime", termin.beginn.slice(0, 10));
      zeit.textContent = T.langText(termin);
      const link = dokument.createElement("a");
      link.className = "termin-ics";
      link.href = T.icsPfad(icsOrdner, termin);
      link.setAttribute("download", `${termin.id}.ics`);
      link.textContent = "In meinen Kalender";
      link.setAttribute("aria-label", `Backtag ${T.datumLang(termin)} in meinen Kalender übernehmen`);
      eintrag.append(zeit, link);
      liste.append(eintrag);
    });

    liste.hidden = termine.length === 0;
    const hinweis = dokument.querySelector("#backtermine .termine-hinweis");
    if (hinweis) hinweis.hidden = termine.length > 0;
    dokument.defaultView.ServicePadlets?.backterminAktualisieren?.(jetzt);
    return termine.length;
  }

  window.ServiceTermine = { backesTermineLaden };
  document.addEventListener("DOMContentLoaded", () => {
    if (window.ServiceTermine.geladen) return;
    window.ServiceTermine.geladen = backesTermineLaden(document);
  });
})();
