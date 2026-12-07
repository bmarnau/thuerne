(() => {
  // Benötigt js/termine.js (wird vorher geladen).

  // Blendet vergangene Termine aus und zeigt nur die nächste Monatsgruppe mit künftigen Terminen.
  function sichtbarkeitAktualisieren(dokument) {
    const heute = new Date();
    heute.setHours(0, 0, 0, 0);
    const keineTermine = dokument.getElementById("keine-monatstermine");
    const fehler = dokument.getElementById("termine-fehler");
    let naechsteGruppeGefunden = false;

    dokument.querySelectorAll(".monatsgruppe").forEach((gruppe) => {
      let zukuenftigeTermine = 0;
      gruppe.querySelectorAll(".termin-karte").forEach((termin) => {
        const datumText = termin.querySelector("time")?.getAttribute("datetime");
        const terminDatum = datumText ? new Date(`${datumText}T00:00:00`) : null;
        const istZukuenftig = terminDatum && !Number.isNaN(terminDatum.getTime()) && terminDatum >= heute;
        termin.hidden = !istZukuenftig;
        if (istZukuenftig) zukuenftigeTermine += 1;
      });
      const istNaechsteGruppe = !naechsteGruppeGefunden && zukuenftigeTermine > 0;
      gruppe.hidden = !istNaechsteGruppe;
      if (istNaechsteGruppe) naechsteGruppeGefunden = true;
    });

    if (keineTermine) keineTermine.hidden = naechsteGruppeGefunden || Boolean(fehler && !fehler.hidden);
  }

  function element(dokument, tag, eigenschaften = {}, kinder = []) {
    const knoten = dokument.createElement(tag);
    Object.assign(knoten, eigenschaften);
    kinder.filter(Boolean).forEach((kind) => knoten.append(kind));
    return knoten;
  }

  function terminKarte(dokument, termin, icsOrdner, T) {
    const datum = termin.beginn.slice(0, 10);
    const [, monat, tag] = datum.split("-").map(Number);
    const zeit = element(dokument, "time", {}, [
      element(dokument, "strong", { textContent: String(tag) }),
      element(dokument, "span", { textContent: T.MONATE[monat - 1] })
    ]);
    zeit.setAttribute("datetime", datum);

    const kalenderLink = element(dokument, "a", {
      className: "termin-ics",
      href: T.icsPfad(icsOrdner, termin),
      textContent: "In meinen Kalender"
    });
    kalenderLink.setAttribute("download", `${termin.id}.ics`);
    kalenderLink.setAttribute("aria-label", `${termin.titel} am ${tag}. ${T.MONATE[monat - 1]} in meinen Kalender übernehmen`);

    const text = element(dokument, "div", {}, [
      element(dokument, "p", { className: "termin-typ", textContent: T.KATEGORIEN[termin.kategorie] ?? "Termin" }),
      element(dokument, "h4", { textContent: termin.titel }),
      element(dokument, "p", { textContent: T.zeitText(termin) }),
      termin.beschreibung ? element(dokument, "p", { className: "termin-beschreibung", textContent: termin.beschreibung }) : null,
      kalenderLink
    ]);
    const karte = element(dokument, "article", { className: "termin-karte" }, [zeit, text]);
    karte.dataset.terminId = termin.id;
    return karte;
  }

  function termineEinfuegen(dokument, ziel, daten, T) {
    const icsOrdner = ziel.dataset.icsOrdner || "../termine/";
    const termine = T.sortiert(daten);
    const gruppen = new Map();
    termine.forEach((termin) => {
      const schluessel = termin.beginn.slice(0, 7);
      if (!gruppen.has(schluessel)) gruppen.set(schluessel, []);
      gruppen.get(schluessel).push(termin);
    });

    gruppen.forEach((liste, schluessel) => {
      const [jahr, monat] = schluessel.split("-").map(Number);
      const gruppe = element(dokument, "div", { className: "monatsgruppe", hidden: true }, [
        element(dokument, "h3", { textContent: `${T.MONATE[monat - 1]} ${jahr}` }),
        element(dokument, "div", { className: "termin-grid" }, liste.map((t) => terminKarte(dokument, t, icsOrdner, T)))
      ]);
      gruppe.dataset.monat = schluessel;
      ziel.append(gruppe);
    });
    return termine.length;
  }

  function aboAnzeigen(dokument, anzahl) {
    const abo = dokument.getElementById("termine-abo");
    const link = dokument.getElementById("termine-abo-link");
    if (!abo || !link) return;
    abo.hidden = anzahl === 0;
    const ort = dokument.defaultView?.location;
    if (ort?.protocol === "https:") {
      const ziel = new URL(link.getAttribute("href"), ort.href);
      link.href = `webcal://${ziel.host}${ziel.pathname}`;
    }
  }

  // Ohne Netz zeigt die App den zuletzt geladenen Stand (sw.js); das wird hier gesagt.
  function offlineHinweis(dokument, daten) {
    const hinweis = dokument.getElementById("termine-offline");
    if (!hinweis || dokument.defaultView?.navigator?.onLine !== false) return;
    const [jahr, monat, tag] = String(daten?.stand ?? "").split("-");
    hinweis.textContent = jahr && monat && tag
      ? `Du bist offline. Angezeigt werden die Termine mit Stand vom ${Number(tag)}.${Number(monat)}.${jahr}.`
      : "Du bist offline. Angezeigt werden die zuletzt geladenen Termine.";
    hinweis.hidden = false;
  }

  async function termineLaden(dokument) {
    const ziel = dokument.getElementById("termine-aus-datei");
    const quelle = ziel?.dataset.quelle;
    if (!ziel || !quelle) return;
    const fenster = dokument.defaultView;
    const fehler = dokument.getElementById("termine-fehler");

    try {
      const T = fenster.ThuerneTermine;
      if (!T) throw new Error("termine.js fehlt");
      const daten = await T.laden(quelle, fenster);
      const anzahl = termineEinfuegen(dokument, ziel, daten, T);
      aboAnzeigen(dokument, anzahl);
      offlineHinweis(dokument, daten);
    } catch (fehlerObjekt) {
      if (fehler) fehler.hidden = false;
      fenster.console?.warn?.("Termine konnten nicht geladen werden:", fehlerObjekt?.message ?? fehlerObjekt);
    }
    sichtbarkeitAktualisieren(dokument);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (window.KalenderTermine) return;
    sichtbarkeitAktualisieren(document);
    window.KalenderTermine = { geladen: termineLaden(document) };
  });
})();
