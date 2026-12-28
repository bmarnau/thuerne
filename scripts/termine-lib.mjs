// Gemeinsame Funktionen für die Termindatei (daten/termine-JJJJ.json):
// Prüfung gegen termine/v1 und Erzeugung der .ics-Dateien (RFC 5545).
// Wird von scripts/ics-erzeugen.mjs und den Tests genutzt, nicht von der Webseite.

const KATEGORIEN = new Set(["backes", "veranstaltung", "verein"]);
const KATEGORIE_TEXT = { backes: "Backes", veranstaltung: "Veranstaltung", verein: "Verein" };
const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const DATUM_ZEIT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const ID = /^\d{4}-\d{2}-[a-z0-9-]+$/;
const ERLAUBT = new Set(["id", "titel", "kategorie", "beginn", "ende", "ort", "beschreibung", "link"]);

function gueltigesDatum(text) {
  const [j, m, t] = text.slice(0, 10).split("-").map(Number);
  const d = new Date(Date.UTC(j, m - 1, t));
  if (d.getUTCFullYear() !== j || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== t) return false;
  if (text.length > 10) {
    const [h, min] = text.slice(11).split(":").map(Number);
    return h <= 23 && min <= 59;
  }
  return true;
}

export function terminePruefen(daten) {
  const fehler = [];
  if (daten?.schema !== "termine/v1") fehler.push('schema muss "termine/v1" sein');
  if (!Number.isInteger(daten?.jahr)) fehler.push("jahr fehlt");
  if (typeof daten?.stand !== "string" || !DATUM.test(daten.stand)) fehler.push("stand muss JJJJ-MM-TT sein");
  if (!Array.isArray(daten?.termine)) return [...fehler, "termine muss eine Liste sein"];

  const ids = new Set();
  daten.termine.forEach((t, i) => {
    const wo = `termine[${i}]${t?.id ? ` (${t.id})` : ""}`;
    for (const schluessel of Object.keys(t ?? {})) {
      if (!ERLAUBT.has(schluessel)) fehler.push(`${wo}: unbekanntes Feld ${schluessel}`);
    }
    if (typeof t?.id !== "string" || !ID.test(t.id)) fehler.push(`${wo}: id muss JJJJ-MM-name sein`);
    else if (ids.has(t.id)) fehler.push(`${wo}: id doppelt`);
    else ids.add(t.id);
    if (typeof t?.titel !== "string" || !t.titel.trim()) fehler.push(`${wo}: titel fehlt`);
    if (!KATEGORIEN.has(t?.kategorie)) fehler.push(`${wo}: kategorie muss backes, veranstaltung oder verein sein`);

    const formatOk = (w) => typeof w === "string" && (DATUM.test(w) || DATUM_ZEIT.test(w)) && gueltigesDatum(w);
    if (!formatOk(t?.beginn)) {
      fehler.push(`${wo}: beginn muss JJJJ-MM-TT oder JJJJ-MM-TTThh:mm sein`);
      return;
    }
    if (Number(t.beginn.slice(0, 4)) !== daten.jahr) fehler.push(`${wo}: beginn liegt nicht im Jahr ${daten.jahr}`);
    if (typeof t.id === "string" && !t.id.startsWith(t.beginn.slice(0, 7))) {
      fehler.push(`${wo}: id muss mit ${t.beginn.slice(0, 7)} beginnen`);
    }
    if (t.ende !== undefined) {
      if (!formatOk(t.ende)) fehler.push(`${wo}: ende hat ein ungültiges Format`);
      else if (t.ende.length !== t.beginn.length) fehler.push(`${wo}: beginn und ende brauchen dasselbe Format`);
      else if (t.ende < t.beginn) fehler.push(`${wo}: ende liegt vor beginn`);
    }
    if (t.link !== undefined && !/^(https:\/\/|[a-z0-9])/i.test(t.link)) {
      fehler.push(`${wo}: link muss relativ oder https sein`);
    }
  });
  return fehler;
}

export function termineSortiert(daten) {
  return [...daten.termine].sort((a, b) => a.beginn.localeCompare(b.beginn) || a.id.localeCompare(b.id));
}

// --- iCalendar ---------------------------------------------------------------

const VTIMEZONE = [
  "BEGIN:VTIMEZONE",
  "TZID:Europe/Berlin",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:MESZ",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:MEZ",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE"
];

function textEscapen(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// Zeilen nach RFC 5545 auf 75 Oktette falten, ohne UTF-8-Zeichen zu zerteilen.
function falten(zeile) {
  const teile = [];
  let aktuell = "";
  let laenge = 0;
  for (const zeichen of zeile) {
    const bytes = Buffer.byteLength(zeichen);
    const grenze = teile.length === 0 ? 75 : 74;
    if (laenge + bytes > grenze) {
      teile.push(aktuell);
      aktuell = "";
      laenge = 0;
    }
    aktuell += zeichen;
    laenge += bytes;
  }
  teile.push(aktuell);
  return teile.join("\r\n ");
}

function datumWert(wert) {
  const kompakt = wert.replace(/-/g, "").replace(":", "");
  return wert.length === 10 ? `;VALUE=DATE:${kompakt}` : `;TZID=Europe/Berlin:${kompakt}00`;
}

function folgetag(datum) {
  const [j, m, t] = datum.split("-").map(Number);
  return new Date(Date.UTC(j, m - 1, t + 1)).toISOString().slice(0, 10);
}

function plusZweiStunden(datumZeit) {
  const [datum, zeit] = datumZeit.split("T");
  const [h, min] = zeit.split(":").map(Number);
  if (h + 2 > 23) return `${datum}T23:59`;
  return `${datum}T${String(h + 2).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

function vevent(t, stand, basisUrl) {
  const ganztags = t.beginn.length === 10;
  const ende = ganztags
    ? folgetag(t.ende ?? t.beginn)
    : (t.ende ?? plusZweiStunden(t.beginn));
  const beschreibung = [t.beschreibung, `Dörfergemeinschaft am Thürne – ${KATEGORIE_TEXT[t.kategorie]}`]
    .filter(Boolean).join("\n");
  const zeilen = [
    "BEGIN:VEVENT",
    `UID:${t.id}@thuerne.de`,
    `DTSTAMP:${stand.replace(/-/g, "")}T000000Z`,
    `DTSTART${datumWert(t.beginn)}`,
    `DTEND${datumWert(ende)}`,
    `SUMMARY:${textEscapen(t.titel)}`,
    `CATEGORIES:${textEscapen(KATEGORIE_TEXT[t.kategorie])}`,
    `DESCRIPTION:${textEscapen(beschreibung)}`
  ];
  if (t.ort) zeilen.push(`LOCATION:${textEscapen(t.ort)}`);
  const link = t.link ? (t.link.startsWith("https://") ? t.link : new URL(t.link, basisUrl).href) : null;
  if (link) zeilen.push(`URL:${link}`);
  zeilen.push("END:VEVENT");
  return zeilen;
}

function kalender(name, ereignisse) {
  const zeilen = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Dörfergemeinschaft am Thürne//Termine//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${textEscapen(name)}`,
    "X-WR-TIMEZONE:Europe/Berlin",
    "REFRESH-INTERVAL;VALUE=DURATION:P1D",
    "X-PUBLISHED-TTL:P1D",
    ...VTIMEZONE,
    ...ereignisse.flat(),
    "END:VCALENDAR"
  ];
  return zeilen.map(falten).join("\r\n") + "\r\n";
}

export function aboDateiname(jahr) {
  return `thuerne-${jahr}.ics`;
}

// Liefert { "dateiname.ics": inhalt } für alle Einzeltermine und das Jahres-Abo.
export function icsErzeugen(daten, basisUrl = "https://www.thuerne.de/") {
  const fehler = terminePruefen(daten);
  if (fehler.length) throw new Error(`Termindatei ungültig:\n- ${fehler.join("\n- ")}`);
  const dateien = {};
  const alle = termineSortiert(daten);
  for (const t of alle) {
    dateien[`${t.id}.ics`] = kalender(t.titel, [vevent(t, daten.stand, basisUrl)]);
  }
  dateien[aboDateiname(daten.jahr)] = kalender(
    `Thürne Termine ${daten.jahr}`,
    alle.map((t) => vevent(t, daten.stand, basisUrl))
  );
  return dateien;
}
