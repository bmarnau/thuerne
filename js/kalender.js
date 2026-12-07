(() => {
  const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli",
    "August", "September", "Oktober", "November", "Dezember"];
  const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const KATEGORIEN = { backes: "Backes", veranstaltung: "Veranstaltung", verein: "Verein" };
  const LADEZEIT_MS = 5000;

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

  function zeitText(termin) {
    const datum = new Date(`${termin.beginn.slice(0, 10)}T00:00:00`);
    const teile = [WOCHENTAGE[datum.getDay()]];
    if (termin.beginn.length > 10) {
      const von = termin.beginn.slice(11);
      const bis = termin.ende && termin.ende.length > 10 && termin.ende.slice(0, 10) === termin.beginn.slice(0, 10)
        ? termin.ende.slice(11) : null;
      teile.push(bis ? `${von}–${bis} Uhr` : `${von} Uhr`);
    }
    if (termin.ort) teile.push(termin.ort);
    return teile.join(", ");
  }

  function terminKarte(dokument, termin, icsOrdner) {
    const datum = termin.beginn.slice(0, 10);
    const [, monat, tag] = datum.split("-").map(Number);
    const zeit = element(dokument, "time", {}, [
      element(dokument, "strong", { textContent: String(tag) }),
      element(dokument, "span", { textContent: MONATE[monat - 1] })
    ]);
    zeit.setAttribute("datetime", datum);

    const kalenderLink = element(dokument, "a", {
      className: "termin-ics",
      href: `${icsOrdner}${encodeURIComponent(termin.id)}.ics`,
      textContent: "In meinen Kalender"
    });
    kalenderLink.setAttribute("download", `${termin.id}.ics`);
    kalenderLink.setAttribute("aria-label", `${termin.titel} am ${tag}. ${MONATE[monat - 1]} in meinen Kalender übernehmen`);

    const text = element(dokument, "div", {}, [
      element(dokument, "p", { className: "termin-typ", textContent: KATEGORIEN[termin.kategorie] ?? "Termin" }),
      element(dokument, "h4", { textContent: termin.titel }),
      element(dokument, "p", { textContent: zeitText(termin) }),
      termin.beschreibung ? element(dokument, "p", { className: "termin-beschreibung", textContent: termin.beschreibung }) : null,
      kalenderLink
    ]);
    const karte = element(dokument, "article", { className: "termin-karte" }, [zeit, text]);
    karte.dataset.terminId = termin.id;
    return karte;
  }

  function termineEinfuegen(dokument, ziel, daten) {
    const icsOrdner = ziel.dataset.icsOrdner || "../termine/";
    const termine = (Array.isArray(daten?.termine) ? daten.termine : [])
      .filter((t) => t && typeof t.beginn === "string" && typeof t.titel === "string" && typeof t.id === "string")
      .sort((a, b) => a.beginn.localeCompare(b.beginn));

    const gruppen = new Map();
    termine.forEach((termin) => {
      const schluessel = termin.beginn.slice(0, 7);
      if (!gruppen.has(schluessel)) gruppen.set(schluessel, []);
      gruppen.get(schluessel).push(termin);
    });

    gruppen.forEach((liste, schluessel) => {
      const [jahr, monat] = schluessel.split("-").map(Number);
      const gruppe = element(dokument, "div", { className: "monatsgruppe", hidden: true }, [
        element(dokument, "h3", { textContent: `${MONATE[monat - 1]} ${jahr}` }),
        element(dokument, "div", { className: "termin-grid" }, liste.map((t) => terminKarte(dokument, t, icsOrdner)))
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

  async function termineLaden(dokument) {
    const ziel = dokument.getElementById("termine-aus-datei");
    const quelle = ziel?.dataset.quelle;
    if (!ziel || !quelle) return;
    const fenster = dokument.defaultView;
    const fehler = dokument.getElementById("termine-fehler");

    try {
      if (typeof fenster.fetch !== "function") throw new Error("fetch fehlt");
      const abbruch = typeof fenster.AbortController === "function" ? new fenster.AbortController() : null;
      const zeitgeber = fenster.setTimeout(() => abbruch?.abort(), LADEZEIT_MS);
      let antwort;
      try {
        antwort = await Promise.race([
          fenster.fetch(quelle, { cache: "no-cache", signal: abbruch?.signal }),
          new Promise((_, ablehnen) => fenster.setTimeout(() => ablehnen(new Error("Zeitüberschreitung")), LADEZEIT_MS))
        ]);
      } finally {
        fenster.clearTimeout(zeitgeber);
      }
      if (!antwort.ok) throw new Error(`HTTP ${antwort.status}`);
      const anzahl = termineEinfuegen(dokument, ziel, await antwort.json());
      aboAnzeigen(dokument, anzahl);
    } catch (fehlerObjekt) {
      if (fehler) fehler.hidden = false;
      fenster.console?.warn?.("Termine konnten nicht geladen werden:", fehlerObjekt?.message ?? fehlerObjekt);
    }
    sichtbarkeitAktualisieren(dokument);
  }

  function googleKalender(dokument) {
    const ladenButton = dokument.getElementById("kalender-laden");
    const kalenderContainer = dokument.getElementById("kalender-container");
    if (!ladenButton || !kalenderContainer) return;

    ladenButton.addEventListener("click", () => {
      const istSichtbar = !kalenderContainer.classList.contains("hidden");
      if (!kalenderContainer.querySelector("iframe")) {
        const iframe = dokument.createElement("iframe");
        iframe.src = ladenButton.dataset.kalenderUrl;
        iframe.title = "Google-Veranstaltungskalender der Dörfergemeinschaft Thürne";
        iframe.loading = "lazy";
        iframe.setAttribute("frameborder", "0");
        iframe.setAttribute("scrolling", "no");
        kalenderContainer.appendChild(iframe);
      }
      kalenderContainer.classList.toggle("hidden", istSichtbar);
      ladenButton.setAttribute("aria-expanded", String(!istSichtbar));
      ladenButton.textContent = istSichtbar ? "Google-Kalender laden" : "Google-Kalender ausblenden";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (window.KalenderTermine) return;
    sichtbarkeitAktualisieren(document);
    googleKalender(document);
    window.KalenderTermine = { geladen: termineLaden(document) };
  });
})();
