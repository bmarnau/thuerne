/*
  Angebot „Thürne als App“ (Abschnitt #app-installieren).
  - Android/Chrome: Knopf „App installieren“, sobald der Browser die Installation anbietet.
  - iPhone/iPad (Safari): Kurzanleitung „Teilen → Zum Home-Bildschirm“, da Apple keinen Knopf erlaubt.
  - Andere Browser: allgemeiner Hinweis auf das Browser-Menü.
  - Läuft die Seite bereits als App, wird der Abschnitt ausgeblendet.
*/
(() => {
  function istAppModus(fenster) {
    try {
      if (fenster.matchMedia?.("(display-mode: standalone)").matches) return true;
    } catch {
      // ältere Browser ohne matchMedia-Unterstützung
    }
    return fenster.navigator?.standalone === true;
  }

  function istIos(navigator) {
    const kennung = navigator?.userAgent || "";
    const ipadAlsMac = /Macintosh/.test(kennung) && (navigator.maxTouchPoints || 0) > 1;
    return /iPhone|iPad|iPod/.test(kennung) || ipadAlsMac;
  }

  function einrichten(fenster = window) {
    const dokument = fenster.document;
    const bereich = dokument.getElementById("app-installieren");
    if (!bereich || bereich.dataset.eingerichtet) return null;
    bereich.dataset.eingerichtet = "true";

    const knopf = dokument.getElementById("app-installieren-knopf");
    const ios = dokument.getElementById("app-anleitung-ios");
    const allgemein = dokument.getElementById("app-anleitung-allgemein");
    const fertig = dokument.getElementById("app-installiert");

    const zustand = { typ: "allgemein", angebot: null };
    const zeigen = (typ) => {
      zustand.typ = typ;
      bereich.hidden = typ === "app";
      if (knopf) knopf.hidden = typ !== "knopf";
      if (ios) ios.hidden = typ !== "ios";
      if (allgemein) allgemein.hidden = typ !== "allgemein";
      if (fertig) fertig.hidden = typ !== "installiert";
    };

    if (istAppModus(fenster)) {
      zeigen("app");
      return zustand;
    }
    zeigen(istIos(fenster.navigator) ? "ios" : "allgemein");

    fenster.addEventListener("beforeinstallprompt", (ereignis) => {
      ereignis.preventDefault();
      zustand.angebot = ereignis;
      zeigen("knopf");
    });

    knopf?.addEventListener("click", async () => {
      const angebot = zustand.angebot;
      if (!angebot) return;
      zustand.angebot = null;
      knopf.disabled = true;
      try {
        await angebot.prompt();
        const wahl = await angebot.userChoice;
        zeigen(wahl?.outcome === "accepted" ? "installiert" : "allgemein");
      } catch {
        zeigen("allgemein");
      } finally {
        knopf.disabled = false;
      }
    });

    fenster.addEventListener("appinstalled", () => zeigen("installiert"));
    return zustand;
  }

  window.AppInstallieren = { einrichten, istIos, istAppModus };
  document.addEventListener("DOMContentLoaded", () => einrichten(window));
})();
