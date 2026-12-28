/*
  ================================================================
  REDAKTION: STARTBILD EIN- ODER AUSSCHALTEN
  ================================================================

  true  = Das Startfenster wird beim Öffnen der Startseite angezeigt.
  false = Das Startfenster bleibt vollständig ausgeschaltet.

  Nur das Wort true oder false ändern. Anführungszeichen sind nicht nötig.
*/
const STARTBILD_AKTIV = true;

/*
  ================================================================
  REDAKTION: AKTUELLE VERANSTALTUNGEN
  ================================================================

  Für eine neue Einladung:
  1. Das Einladungsbild im Ordner bilder/ speichern.
  2. Einen vollständigen Block zwischen { und } kopieren.
  3. Titel, Beginn, Bild, Bildbeschreibung, Text und Link ändern.
  4. Das Datum immer mit Uhrzeit und Zeitzone schreiben:
     JJJJ-MM-TTTHH:MM:SS+02:00 (Sommerzeit) oder +01:00 (Winterzeit).
  5. Ab dem eingetragenen Beginn wird die Einladung automatisch nicht mehr
     angezeigt. Bei mehreren Einträgen erscheint die zeitlich nächste.
  6. Vorlauf: Ein Eintrag erscheint frühestens START_VORLAUF_TAGE Tage vor
     seinem Beginn. Davor zeigt das Startfenster Galeriebilder.
     Das optionale Feld anzeigeAb (gleiches Datumsformat) legt den ersten
     sichtbaren Zeitpunkt eines Eintrags selbst fest und ersetzt den Vorlauf.
     Regeln zur Terminbildung: docs/terminregeln.md

  WICHTIG:
  - Texte in Anführungszeichen setzen.
  - Zwischen zwei Veranstaltungsblöcken steht ein Komma.
  - Keine abgelaufene Veranstaltung muss von Hand gelöscht werden.
*/

const START_VORLAUF_TAGE = 21;

const START_VERANSTALTUNGEN = [
  {
    titel: "4. Thürne-Adventsmarkt",
    beginn: "2026-11-28T14:00:00+01:00",
    bild: "bilder/adventsmarkt-2026-flyer.jpg",
    bildAlt: "Flyer zum 4. Thürne-Adventsmarkt am 28. November 2026 im Pfarrheim Houverath",
    text: "Am Samstag, 28. November, ab 14 Uhr laden wir herzlich zum Adventsmarkt ein.",
    link: "docs/service.html#adventsmarkt",
    linkText: "Programm und Flyer ansehen"
  },
  {
    /*
      Jahresausklang: Jeder Eintrag gilt bis zu seinem "beginn" und wird
      danach vom nächsten abgelöst. Reihenfolge: Adventszeit, Weihnachten,
      Silvester mit Feuerwerk, Neujahr mit Feuerwerk, danach wieder die
      Galeriebilder. Es muss nichts von Hand umgestellt werden.
    */
    kategorie: "Frohe Adventszeit",
    titel: "Danke für einen gelungenen Adventsmarkt",
    // anzeigeAb: direkt nach dem Adventsmarkt, länger als der Vorlauf von 21 Tagen.
    anzeigeAb: "2026-11-28T14:00:00+01:00",
    beginn: "2026-12-25T00:00:00+01:00",
    bild: "bilder/e6bild04.jpg",
    bildAlt: "Weihnachtsbaum mit Krippe auf dem Thürne-Adventsmarkt in Houverath",
    text: "Der 4. Thürne-Adventsmarkt war ein voller Erfolg. Herzlichen Dank an alle für die Bilder und Beiträge! Wir wünschen eine besinnliche Adventszeit.",
    link: "docs/galerie.html#galerie-adventsmarkt-2026",
    linkText: "Fotos vom Adventsmarkt ansehen"
  },
  {
    kategorie: "Frohe Weihnachten",
    titel: "Frohe Weihnachten am Thürne",
    beginn: "2026-12-31T00:00:00+01:00",
    bild: "bilder/e6bild04.jpg",
    bildAlt: "Weihnachtsbaum mit Krippe auf dem Thürne-Adventsmarkt in Houverath",
    text: "Wir wünschen allen ein gesegnetes Weihnachtsfest und erholsame Tage. Danke an alle für Bilder und Beiträge in diesem Jahr!",
    link: "docs/galerie.html#galerie-adventsmarkt-2026",
    linkText: "Fotos vom Adventsmarkt ansehen"
  },
  {
    kategorie: "Silvester",
    titel: "Guten Rutsch ins neue Jahr!",
    beginn: "2027-01-01T00:00:00+01:00",
    bild: "bilder/e6bild03.jpg",
    bildAlt: "Feuerkörbe und Lichter am Abend auf dem Thürne-Adventsmarkt",
    text: "Wir wünschen einen guten Rutsch und ein glückliches neues Jahr!",
    feuerwerk: true
  },
  {
    // Neujahrsgruß mit Hinweis auf die neue App, gilt bis einschließlich Dreikönig (6.1.).
    kategorie: "Neujahr",
    titel: "Gesundheit und Zuversicht für 2027",
    beginn: "2027-01-07T00:00:00+01:00",
    bild: "bilder/neujahr-2027.jpg",
    bildAlt: "Neujahrsgruß 2027: Wiese im Morgennebel am Thürne, darunter gute Wünsche und der Hinweis auf die neue Thürne-App",
    text: "Allen Leserinnen und Lesern, ihren Familien und allen Menschen am Thürne wünschen wir ein gesundes, friedliches neues Jahr. Neu: Mit der Thürne-App hast du alle Termine immer dabei.",
    link: "docs/kalender.html#app-installieren",
    linkText: "Thürne als App installieren",
    feuerwerk: true
  },
  /*
    Termine 2027 (Stufe 1 "angekündigt", Regeln: docs/terminregeln.md):
    beginn = Termindatum 23:59 Uhr, sichtbar ab 21 Tage vorher.
    Uhrzeiten stehen erst mit dem Flyer im Text, nie in beginn.
  */
  {
    kategorie: "Ein Blick rund um den Thürne",
    titel: "Januar am Thürne",
    anzeigeAb: "2027-01-08T00:00:00+01:00",
    beginn: "2027-01-31T23:59:00+01:00",
    bild: "bilder/e7bild01.jpg",
    bildAlt: "Buntspecht am Futterspender mit Meisenknödeln",
    text: "Ein Buntspecht zu Gast am Futterhaus (Foto: Bernd). In der Galerie zeigt ein kurzer Film von Yvonne Vögel im Beerenstrauch.",
    link: "docs/galerie.html#galerie-januar-2027",
    linkText: "Film von Yvonne ansehen"
  },
  {
    titel: "Backtag im Backes",
    beginn: "2027-03-13T23:59:00+01:00",
    bild: "bilder/e2bild04.jpeg",
    bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
    text: "Am Samstag, 13. März, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
    link: "docs/service.html#backtermine",
    linkText: "Backtermine und Padlet"
  },
  {
    titel: "Backtag im Backes",
    beginn: "2027-04-10T23:59:00+02:00",
    bild: "bilder/e2bild04.jpeg",
    bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
    text: "Am Samstag, 10. April, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
    link: "docs/service.html#backtermine",
    linkText: "Backtermine und Padlet"
  },
  {
    titel: "Pflanzenbörse 2027",
    beginn: "2027-05-08T23:59:00+02:00",
    bild: "bilder/e3bild09.jpg",
    bildAlt: "Tomaten in Rot, Orange und Grün von der Pflanzenbörse 2026",
    text: "Am Samstag, 8. Mai, laden wir herzlich zur Pflanzenbörse in Houverath ein. Details folgen.",
    link: "docs/service.html#padlet",
    linkText: "Zum Padlet Pflanzenbörse"
  },
  {
    titel: "Backtag im Backes",
    beginn: "2027-06-12T23:59:00+02:00",
    bild: "bilder/e2bild04.jpeg",
    bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
    text: "Am Samstag, 12. Juni, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
    link: "docs/service.html#backtermine",
    linkText: "Backtermine und Padlet"
  },
  {
    titel: "Backtag im Backes",
    beginn: "2027-07-10T23:59:00+02:00",
    bild: "bilder/e2bild04.jpeg",
    bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
    text: "Am Samstag, 10. Juli, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
    link: "docs/service.html#backtermine",
    linkText: "Backtermine und Padlet"
  },
  {
    titel: "Italienischer Abend 2027",
    beginn: "2027-08-07T23:59:00+02:00",
    bild: "bilder/e2bild03.jpeg",
    bildAlt: "Frisch belegte Pizzen im Backes in Houverath",
    text: "Am Samstag, 7. August, laden wir herzlich zum Italienischen Abend am Thürne ein. Details folgen.",
    link: "docs/service.html#italienischer-abend",
    linkText: "Zur Serviceseite"
  },
  {
    titel: "Backtag im Backes",
    beginn: "2027-09-11T23:59:00+02:00",
    bild: "bilder/e2bild04.jpeg",
    bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
    text: "Am Samstag, 11. September, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
    link: "docs/service.html#backtermine",
    linkText: "Backtermine und Padlet"
  },
  {
    titel: "Backtag im Backes",
    beginn: "2027-10-09T23:59:00+02:00",
    bild: "bilder/e2bild04.jpeg",
    bildAlt: "Backes-Ofen mit glühender Holzkohle in Houverath",
    text: "Am Samstag, 9. Oktober, ist Backtag im Backes in Houverath. Uhrzeit und Anmeldung findest du auf der Serviceseite im Padlet.",
    link: "docs/service.html#backtermine",
    linkText: "Backtermine und Padlet"
  },
  {
    titel: "Thürne-Adventsmarkt 2027",
    beginn: "2027-11-27T23:59:00+01:00",
    bild: "bilder/e6bild04.jpg",
    bildAlt: "Weihnachtsbaum mit Krippe auf dem Thürne-Adventsmarkt in Houverath",
    text: "Am Samstag, 27. November, laden wir herzlich zum Adventsmarkt ein. Details folgen.",
    link: "docs/service.html#adventsmarkt",
    linkText: "Zur Serviceseite"
  }
];

/*
const START_VERANSTALTUNGEN = [];


  ================================================================
  REDAKTION: ERSATZBILDER OHNE AKTUELLE VERANSTALTUNG
  ================================================================

  Wenn keine Veranstaltung mehr aktuell ist, wird eines der unten aufgeführten
  Galeriebilder gezeigt. Der Pool enthält den vollständigen nummerierten
  Bildbestand aus docs/galerie.html.

  Der Browser merkt sich das zuletzt gezeigte Bild. Beim nächsten Öffnen der
  Startseite wird nach Möglichkeit ein anderes Bild ausgewählt.

  Für neue Galeriebilder:
  1. Das Bild wie gewohnt im Ordner bilder/ und in der Galerie ergänzen.
  2. Den exakten Dateinamen zusätzlich in der passenden Gruppe unten eintragen.
  3. Mit npm test prüfen. Der Test meldet fehlende oder überzählige Einträge.

  Nicht in diesen Pool gehören Flyer, PDF-Dateien, Logos oder Servicebilder.

  Feld jahr (optional): Aufnahmejahr der Gruppe. Im Januar und Februar zeigt
  das Startfenster ohne sichtbaren Eintrag nur Bilder aus dem Vorjahr
  (Jahrespause). Gruppen ohne jahr erscheinen in den übrigen Monaten.
*/
/*
  Galeriebilder, die NICHT als Startbild erscheinen sollen (zum Beispiel alte
  Flyer mit Datum). Sie bleiben in der Galerie; der Test verlangt, dass jedes
  nummerierte Galeriebild entweder unten im Pool oder hier steht.
*/
const START_NICHT_ALS_STARTBILD = [
  "e3bild01.jpg", // Flyer 8. Pflanzenbörse und Gartenflohmarkt
  "e4bild08.jpeg" // Flyer Adventswanderung 26.11.2023
];

const START_GALERIEGRUPPEN = [
  {
    bildAlt: "Galeriebild aus dem Bereich Astronomie am Thürne",
    dateien: [
      "a2bild01.jpg",
      "a2bild02.jpg",
      "a2bild04.jpg",
      "a2bild05.jpg",
      "a2bild06.jpg"
    ]
  },
  {
    bildAlt: "Galeriebild aus dem Bereich Wettbewerbe am Thürne",
    dateien: [
      "a3bild01.jpeg"
    ]
  },
  {
    bildAlt: "Naturaufnahme aus der Dörfergemeinschaft am Thürne",
    dateien: [
      "a4bild01.jpg",
      "a4bild02.jpg",
      "a4bild03.jpg",
      "a4bild04.jpg",
      "a4bild08.jpg",
      "a4bild09.jpg"
    ]
  },
  {
    bildAlt: "Galeriebild aus dem Bereich Wanderweg „Wääch jangs“ rund um den Thürne",
    dateien: [
      "a6bild01.jpg",
      "a6bild02.jpg",
      "a6bild03.jpg",
      "a6bild04.jpg",
      "a6bild05.jpg",
      "a6bild06.jpeg",
      "a6bild07.jpeg",
      "a6bild08.jpeg",
      "a6bild09.jpeg"
    ]
  },
  {
    bildAlt: "Galeriebild aus der Dörfergemeinschaft am Thürne",
    dateien: [
      "a5bild01.jpg"
    ]
  },
  {
    bildAlt: "Galeriebild vom Besuch der Backes-Freunde aus Wietzen",
    dateien: [
      "e1bild01.jpg",
      "e1bild02.png",
      "e1bild03.png",
      "e1bild04.png",
      "e1bild05.png",
      "e1bild06.jpg"
    ]
  },
  {
    bildAlt: "Galeriebild vom Sommerfest 2026",
    jahr: 2026,
    dateien: [
      "e2bild03.jpeg",
      "e2bild04.jpeg"
    ]
  },
  {
    bildAlt: "Galeriebild von der Pflanzenbörse 2026",
    jahr: 2026,
    dateien: [
      "e3bild07.jpeg",
      "e3bild08.jpg",
      "e3bild09.jpg"
    ]
  },
  {
    bildAlt: "Galeriebild vom Dorffest 2025",
    dateien: [
      "e4bild01.jpeg",
      "e4bild02.jpeg",
      "e4bild03.jpeg",
      "e4bild04.jpeg",
      "e4bild05.jpeg",
      "e4bild07.jpeg"
    ]
  },
  {
    // e6bild01 ist älter und gehört nicht zum Jahrespool 2026.
    bildAlt: "Galeriebild vom Adventsmarkt",
    dateien: [
      "e6bild01.jpeg"
    ]
  },
  {
    bildAlt: "Galeriebild vom Adventsmarkt 2026",
    jahr: 2026,
    dateien: [
      "e6bild02.jpg",
      "e6bild03.jpg",
      "e6bild04.jpg",
      "e6bild05.jpg",
      "e6bild06.jpg",
      "e6bild07.jpg",
      "e6bild08.jpg",
      "e6bild09.jpg"
    ]
  },
  {
    bildAlt: "Galeriebild von der Herbstwanderung 2026",
    jahr: 2026,
    dateien: [
      "e5bild01.jpg",
      "e5bild02.jpg",
      "e5bild03.jpg",
      "e5bild04.jpg"
    ]
  },
  {
    bildAlt: "Buntspecht am Futterspender im Januar 2027",
    jahr: 2027,
    dateien: [
      "e7bild01.jpg"
    ]
  }
];

/*
  ================================================================
  TECHNIK: AB HIER IST KEINE REDAKTIONELLE ÄNDERUNG NÖTIG
  ================================================================
*/
(() => {
  const SPEICHER_SCHLUESSEL = "startHinweisLetztesGaleriebild";
  const START_GALERIEBILDER = START_GALERIEGRUPPEN.flatMap(({ bildAlt, jahr, dateien }) =>
    dateien.map((datei) => ({
      bild: `bilder/${datei}`,
      bildAlt,
      jahr
    }))
  );

  /*
    Ein Eintrag ist sichtbar ab anzeigeAb (falls angegeben), sonst ab
    Tagesbeginn (00:00 Uhr Ortszeit) START_VORLAUF_TAGE Kalendertage vor
    dem Termindatum, und bis vor beginn. Kalendertage statt Stunden, damit
    die Zeitumstellung den Starttag nicht verschiebt.
  */
  function sichtbarAb(veranstaltung, beginnAlsDatum) {
    if (veranstaltung.anzeigeAb) return new Date(veranstaltung.anzeigeAb);
    const ab = new Date(beginnAlsDatum.getTime());
    ab.setDate(ab.getDate() - START_VORLAUF_TAGE);
    ab.setHours(0, 0, 0, 0);
    return ab;
  }

  /*
    Jahrespause: Im Januar und Februar nur Galeriebilder aus dem Vorjahr.
    Gibt es keine, gilt der vollständige Pool.
  */
  function galeriepool(zeitpunkt = new Date()) {
    const monat = zeitpunkt.getMonth();
    if (monat > 1) return START_GALERIEBILDER;
    const vorjahr = zeitpunkt.getFullYear() - 1;
    const vorjahresBilder = START_GALERIEBILDER.filter(({ jahr }) => jahr === vorjahr);
    return vorjahresBilder.length ? vorjahresBilder : START_GALERIEBILDER;
  }

  function naechsteVeranstaltung(zeitpunkt) {
    return START_VERANSTALTUNGEN
      .map((veranstaltung) => ({
        ...veranstaltung,
        beginnAlsDatum: new Date(veranstaltung.beginn)
      }))
      .filter((veranstaltung) => {
        const { beginnAlsDatum } = veranstaltung;
        if (Number.isNaN(beginnAlsDatum.getTime()) || beginnAlsDatum <= zeitpunkt) return false;
        const ab = sichtbarAb(veranstaltung, beginnAlsDatum);
        return Number.isNaN(ab.getTime()) || ab <= zeitpunkt;
      })
      .sort((a, b) => a.beginnAlsDatum - b.beginnAlsDatum)[0] || null;
  }

  /*
    Feuerwerk für Silvester und Neujahr: reine Canvas-Animation ohne
    Fremdbibliothek. Sie läuft nur, wenn der Eintrag "feuerwerk: true" trägt,
    und entfällt bei der Systemeinstellung "Bewegung reduzieren".
    Das Canvas ist rein dekorativ (aria-hidden) und nicht anklickbar.
  */
  function feuerwerkStarten(dialog) {
    const inhalt = dialog.querySelector(".start-hinweis-inhalt");
    const bewegungReduziert = typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!inhalt || bewegungReduziert || typeof window.requestAnimationFrame !== "function") {
      return null;
    }

    const canvas = document.createElement("canvas");
    canvas.className = "start-hinweis-feuerwerk";
    canvas.setAttribute("aria-hidden", "true");

    let zeichnung = null;
    try {
      zeichnung = canvas.getContext("2d");
    } catch {
      zeichnung = null;
    }
    if (!zeichnung) return null;

    inhalt.append(canvas);

    const FARBEN = [45, 12, 190, 130, 320, 28];
    let funken = [];
    let naechsterStart = 0;
    let bildNummer = 0;
    let letzteZeit = 0;

    function groesseAnpassen() {
      const faktor = Math.min(window.devicePixelRatio || 1, 2);
      // Das Feuerwerk liegt nur über dem Bild, nicht über dem Text.
      const bildBox = document.getElementById("start-hinweis-bild");
      canvas.style.top = `${bildBox ? bildBox.offsetTop : 0}px`;
      canvas.style.left = `${bildBox ? bildBox.offsetLeft : 0}px`;
      canvas.style.width = `${bildBox ? bildBox.offsetWidth : inhalt.clientWidth}px`;
      canvas.style.height = `${bildBox ? bildBox.offsetHeight : inhalt.clientHeight}px`;
      const breite = Math.max((bildBox || inhalt).clientWidth, 1);
      const hoehe = Math.max((bildBox || inhalt).clientHeight, 1);
      if (canvas.width !== Math.round(breite * faktor) || canvas.height !== Math.round(hoehe * faktor)) {
        canvas.width = Math.round(breite * faktor);
        canvas.height = Math.round(hoehe * faktor);
      }
      return { breite: canvas.width, hoehe: canvas.height, faktor };
    }

    function zuenden(breite, hoehe, faktor) {
      const x = breite * (0.15 + Math.random() * 0.7);
      const y = hoehe * (0.12 + Math.random() * 0.45);
      const farbe = FARBEN[Math.floor(Math.random() * FARBEN.length)];
      for (let i = 0; i < 70; i += 1) {
        const winkel = (Math.PI * 2 * i) / 70;
        const tempo = (2 + Math.random() * 3.5) * faktor;
        funken.push({
          x, y, vx: Math.cos(winkel) * tempo, vy: Math.sin(winkel) * tempo,
          leben: 1, farbton: farbe + Math.random() * 25
        });
      }
    }

    function bild(zeit) {
      bildNummer = window.requestAnimationFrame(bild);
      const { breite, hoehe, faktor } = groesseAnpassen();
      const dauer = Math.min((zeit - letzteZeit) / 16.7 || 1, 3);
      letzteZeit = zeit;

      if (zeit >= naechsterStart) {
        zuenden(breite, hoehe, faktor);
        naechsterStart = zeit + 350 + Math.random() * 650;
      }

      zeichnung.clearRect(0, 0, breite, hoehe);
      zeichnung.globalCompositeOperation = "source-over";
      funken = funken.filter((funke) => funke.leben > 0);
      funken.forEach((funke) => {
        zeichnung.strokeStyle = `hsla(${funke.farbton}, 100%, 55%, ${funke.leben})`;
        zeichnung.lineWidth = 2.5 * faktor;
        zeichnung.beginPath();
        zeichnung.moveTo(funke.x, funke.y);
        funke.x += funke.vx * dauer;
        funke.y += funke.vy * dauer;
        funke.vy += 0.035 * faktor * dauer;
        funke.vx *= 0.992;
        funke.leben -= 0.009 * dauer;
        zeichnung.lineTo(funke.x, funke.y);
        zeichnung.stroke();
      });
    }

    bildNummer = window.requestAnimationFrame(bild);
    dialog.addEventListener("close", () => {
      window.cancelAnimationFrame?.(bildNummer);
      canvas.remove();
    }, { once: true });
    return canvas;
  }

  function galeriebilderMischen(zufall = Math.random, zeitpunkt = new Date()) {
    const pool = galeriepool(zeitpunkt);
    const letztesBild = localStorage.getItem(SPEICHER_SCHLUESSEL);
    const andereBilder = pool.filter(({ bild }) => bild !== letztesBild);
    const moeglicheBilder = andereBilder.length ? andereBilder : [...pool];

    /*
      Fisher-Yates-Mischung: Das erste Bild ist die aktuelle Zufallsauswahl.
      Die weitere Reihenfolge dient zugleich als Reserve bei einem Bildfehler.
    */
    for (let index = moeglicheBilder.length - 1; index > 0; index -= 1) {
      const tauschIndex = Math.floor(zufall() * (index + 1));
      [moeglicheBilder[index], moeglicheBilder[tauschIndex]] =
        [moeglicheBilder[tauschIndex], moeglicheBilder[index]];
    }

    return moeglicheBilder;
  }

  function inhaltEintragen(elemente, inhalt) {
    elemente.kategorie.textContent = inhalt.kategorie;
    elemente.titel.textContent = inhalt.titel;
    elemente.beschreibung.textContent = inhalt.text;

    if (inhalt.link && inhalt.linkText) {
      elemente.link.href = inhalt.link;
      elemente.link.textContent = inhalt.linkText;
      elemente.link.hidden = false;
    } else {
      elemente.link.hidden = true;
    }
  }

  function bildMitReserveLaden(elemente, bilder, istGaleriebild) {
    let bildIndex = 0;

    const naechstesBild = () => {
      const bild = bilder[bildIndex];
      bildIndex += 1;

      if (!bild) {
        // Der Text bleibt als zugängliche Rückfallebene sichtbar.
        elemente.bild.hidden = true;
        elemente.beschreibung.textContent += " Ein Bild konnte leider nicht geladen werden.";
        return;
      }

      elemente.bild.hidden = false;
      elemente.bild.alt = bild.bildAlt;
      elemente.bild.src = bild.bild;

      if (istGaleriebild) {
        localStorage.setItem(SPEICHER_SCHLUESSEL, bild.bild);
      }
    };

    elemente.bild.addEventListener("error", naechstesBild);
    naechstesBild();
  }

  async function naechstenTerminZeigen(dialog, elemente, jetzt) {
    const quelle = dialog.dataset.termineQuelle;
    const T = window.ThuerneTermine;
    if (!quelle || !T) return null;
    try {
      const grenze = new Date(jetzt.getTime());
      grenze.setDate(grenze.getDate() + START_VORLAUF_TAGE);
      const termin = T.kuenftige(await T.laden(quelle, window), jetzt)
        .find((eintrag) => new Date(`${eintrag.beginn.slice(0, 10)}T00:00:00`) <= grenze);
      if (!termin) return null;
      inhaltEintragen(elemente, {
        kategorie: "Nächster Termin",
        titel: termin.titel,
        text: T.langText(termin),
        link: "docs/kalender.html",
        linkText: "Alle Termine ansehen"
      });
      return termin;
    } catch {
      return null;
    }
  }

  function initialisieren({ jetzt = new Date(), zufall = Math.random } = {}) {
    const dialog = document.getElementById("start-hinweis");
    if (!dialog || dialog.dataset.initialisiert === "true") return null;

    /*
      Der Redaktionsschalter wird vor allen weiteren Arbeiten geprüft.
      So werden bei ausgeschaltetem Startbild weder Ereignisse registriert
      noch Bilder geladen oder Browserdaten gespeichert.
    */
    if (!STARTBILD_AKTIV) {
      dialog.removeAttribute("open");
      dialog.dataset.initialisiert = "deaktiviert";
      return { typ: "deaktiviert", dialog };
    }

    const elemente = {
      bild: document.getElementById("start-hinweis-bild"),
      kategorie: document.getElementById("start-hinweis-kategorie"),
      titel: document.getElementById("start-hinweis-titel"),
      beschreibung: document.getElementById("start-hinweis-beschreibung"),
      link: document.getElementById("start-hinweis-link"),
      schliessen: dialog.querySelector(".start-hinweis-schliessen")
    };

    if (Object.values(elemente).some((element) => !element)) return null;
    dialog.dataset.initialisiert = "true";

    const veranstaltung = naechsteVeranstaltung(jetzt);
    if (veranstaltung) {
      inhaltEintragen(elemente, {
        ...veranstaltung,
        kategorie: veranstaltung.kategorie || "Nächste Veranstaltung"
      });
      bildMitReserveLaden(elemente, [veranstaltung], false);
      if (veranstaltung.feuerwerk) feuerwerkStarten(dialog);
    } else {
      inhaltEintragen(elemente, {
        kategorie: "Ein Blick rund um den Thürne",
        titel: "Willkommen in unserer Dörfergemeinschaft",
        text: "Entdecke Eindrücke aus unseren Dörfern, Veranstaltungen und der Natur.",
        link: "docs/galerie.html",
        linkText: "Zur vollständigen Galerie"
      });
      bildMitReserveLaden(elemente, galeriebilderMischen(zufall, jetzt), true);
    }

    /*
      Ohne eigenen Eintrag oben wird der nächste Termin aus der Termindatei
      (daten/termine-JJJJ.json) nachgeladen und über dem Galeriebild genannt.
      Schlägt das fehl, bleibt der Galerietext stehen.
    */
    const terminGeladen = veranstaltung ? Promise.resolve(null) : naechstenTerminZeigen(dialog, elemente, jetzt);

    const schliessen = () => {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    };

    elemente.schliessen.addEventListener("click", schliessen);
    dialog.addEventListener("click", (event) => {
      // Nur ein Klick direkt auf den abgedunkelten Dialogrand schließt.
      if (event.target === dialog) schliessen();
    });

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      // Rückfall für ältere Browser ohne native dialog-Unterstützung.
      dialog.setAttribute("open", "");
    }

    elemente.schliessen.focus();
    return { typ: veranstaltung ? "veranstaltung" : "galerie", dialog, terminGeladen };
  }

  /*
    Das Startfenster erscheint einmal pro Browser-Sitzung. Beim Wechsel zwischen
    den Seiten (zum Beispiel über "Start" im Menü) bleibt es geschlossen.
    Ist sessionStorage nicht verfügbar, erscheint es wie bisher bei jedem Aufruf.
  */
  const SITZUNG_SCHLUESSEL = "startHinweisInDieserSitzungGezeigt";

  function beiSeitenstart(optionen) {
    const dialog = document.getElementById("start-hinweis");
    if (!dialog) return null;

    let bereitsGezeigt = false;
    try {
      bereitsGezeigt = sessionStorage.getItem(SITZUNG_SCHLUESSEL) === "1";
    } catch {
      bereitsGezeigt = false;
    }

    if (STARTBILD_AKTIV && bereitsGezeigt) {
      dialog.removeAttribute("open");
      dialog.dataset.initialisiert = "sitzung";
      return { typ: "bereits-gezeigt", dialog };
    }

    const ergebnis = initialisieren(optionen);
    if (ergebnis && ergebnis.typ !== "deaktiviert") {
      try {
        sessionStorage.setItem(SITZUNG_SCHLUESSEL, "1");
      } catch {
        // Ohne Sitzungsspeicher bleibt es beim Verhalten "bei jedem Aufruf".
      }
    }
    return ergebnis;
  }

  // Die öffentliche Test-Schnittstelle hält Datum und Zufall reproduzierbar.
  window.StartHinweis = {
    initialisieren,
    beiSeitenstart,
    naechsteVeranstaltung,
    galeriepool: (zeitpunkt) => galeriepool(zeitpunkt).map(({ bild }) => bild),
    vorlaufTage: START_VORLAUF_TAGE,
    // Diese Angaben werden vom automatischen Bestandsabgleich verwendet.
    startbildAktiv: STARTBILD_AKTIV,
    galeriebilder: START_GALERIEBILDER.map(({ bild }) => bild),
    nichtAlsStartbild: START_NICHT_ALS_STARTBILD.map((datei) => `bilder/${datei}`)
  };
  document.addEventListener("DOMContentLoaded", () => beiSeitenstart());
})();
