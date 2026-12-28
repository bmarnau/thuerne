/*
  Terminliste der Serviceseite aus daten/termine-JJJJ.json. Benötigt js/termine.js.
  Backtage (Kategorie "backes") tragen data-backtermin, damit service.js den
  Padlet-Schalter „Brotbacken am …“ auf den nächsten Backtermin setzt.
*/
(() => {
  async function termineLaden(dokument = document, jetzt = new Date()) {
    const liste = dokument.getElementById("service-termine");
    const quelle = liste?.dataset.quelle;
    const T = dokument.defaultView?.ThuerneTermine;
    if (!liste || !quelle || !T) return 0;

    let termine = [];
    try {
      termine = T.sortiert(await T.laden(quelle, dokument.defaultView));
    } catch (fehler) {
      dokument.defaultView.console?.warn?.("Termine konnten nicht geladen werden:", fehler?.message ?? fehler);
      return 0;
    }

    // service.js braucht auch den letzten vergangenen Backtag (Padlet bis Sonntag danach),
    // deshalb bleiben vergangene Termine unsichtbar in der Liste.
    const kuenftige = new Set(T.kuenftige({ termine }, jetzt));
    const icsOrdner = liste.dataset.icsOrdner || "../termine/";
    liste.replaceChildren();
    termine.forEach((termin) => {
      const eintrag = dokument.createElement("li");
      eintrag.hidden = !kuenftige.has(termin);
      if (termin.kategorie === "backes") eintrag.dataset.backtermin = termin.beginn.slice(0, 10);
      const titel = dokument.createElement("strong");
      titel.textContent = termin.titel;
      const zeit = dokument.createElement("time");
      zeit.setAttribute("datetime", termin.beginn.slice(0, 10));
      zeit.textContent = T.langText(termin);
      const link = dokument.createElement("a");
      link.className = "termin-ics";
      link.href = T.icsPfad(icsOrdner, termin);
      link.setAttribute("download", `${termin.id}.ics`);
      link.textContent = "In meinen Kalender";
      link.setAttribute("aria-label", `${termin.titel}, ${T.datumLang(termin)}, in meinen Kalender übernehmen`);
      const text = dokument.createElement("div");
      text.append(titel, zeit);
      eintrag.append(text, link);
      liste.append(eintrag);
    });

    liste.hidden = kuenftige.size === 0;
    dokument.defaultView.ServicePadlets?.backterminAktualisieren?.(jetzt);
    return kuenftige.size;
  }

  window.ServiceTermine = { termineLaden };
  document.addEventListener("DOMContentLoaded", () => {
    if (window.ServiceTermine.geladen) return;
    window.ServiceTermine.geladen = termineLaden(document);
  });
})();
