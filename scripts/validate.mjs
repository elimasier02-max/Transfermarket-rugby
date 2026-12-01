// Controllo qualità: verifica struttura e plausibilità dei dati prima della pubblicazione.
// Uscita 1 se ci sono errori bloccanti (i dati NON vanno pubblicati), 0 altrimenti.
import { CONFIG, readJSON } from "./lib.mjs";
const errors = [], warnings = [];
const inRange = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
const files = (process.argv[2] ? [process.argv[2]] : ["fuel", "trains", "flights", "tolls", "trend"]);

if (files.includes("fuel")) {
  const f = readJSON("data/fuel.json");
  if (!f) errors.push("fuel.json mancante o non valido");
  else {
    if (!f.national || !f.national.prices) errors.push("fuel: media nazionale assente");
    else for (const [k, v] of Object.entries(f.national.prices)) if (!inRange(v, 0.4, 4)) errors.push(`fuel: prezzo nazionale ${k}=${v} fuori intervallo`);
    for (const [c, l] of Object.entries(f.local || {})) for (const [k, v] of Object.entries(l.prices || {})) if (!inRange(v, 0.4, 4)) errors.push(`fuel: ${c} ${k}=${v} fuori intervallo`);
    for (const [c, l] of Object.entries(f.abroad || {})) for (const [k, v] of Object.entries(l.prices || {})) if (!inRange(v.price, 0.4, 4)) errors.push(`fuel: ${c} ${k}=${v.price} fuori intervallo`);
    if (f.national && f.national.week && Date.now() - Date.parse(f.national.week) > 21 * 864e5) warnings.push(`fuel: media nazionale vecchia (settimana del ${f.national.week})`);
    for (const e of f.errors || []) warnings.push(`fuel: fonte ${e.source} non disponibile (${e.error})`);
  }
}
if (files.includes("trains")) {
  const t = readJSON("data/trains.json");
  if (!t) errors.push("trains.json mancante o non valido");
  else {
    let priced = 0;
    for (const [k, r] of Object.entries(t.routes || {})) {
      if (!CONFIG.destinations[k]) errors.push(`trains: destinazione sconosciuta ${k}`);
      for (const [w, rec] of Object.entries(r)) for (const leg of ["out", "ret"]) for (const s of rec[leg] || []) {
        if (s.price != null && !inRange(s.price, 1, 2000)) errors.push(`trains: ${k} ${w} ${leg} prezzo ${s.price} fuori intervallo`);
        if (s.price != null) priced++;
        if (!/^\d{4}-\d{2}-\d{2}T/.test(s.departure || "")) errors.push(`trains: ${k} ${w} orario non valido`);
      }
    }
    if (!priced) errors.push("trains: nessun prezzo nel calendario");
    if ((t.errors || []).length) warnings.push(`trains: ${t.errors.length} richieste fallite (usato l'ultimo dato valido dove presente)`);
  }
}
if (files.includes("flights")) {
  const f = readJSON("data/flights.json");
  if (!f) errors.push("flights.json mancante o non valido");
  else for (const o of f.offers || []) {
    if (!CONFIG.destinations[o.dest]) errors.push(`flights: destinazione sconosciuta ${o.dest}`);
    if (o.pricePerPerson != null && !inRange(o.pricePerPerson, 5, 3000)) errors.push(`flights: ${o.origin}→${o.dest} prezzo ${o.pricePerPerson} fuori intervallo`);
    if (!/^https:\/\//.test(o.sourceUrl || "")) errors.push(`flights: ${o.origin}→${o.dest} senza URL della fonte`);
    if (o.method === "web-research" && !o.evidence) errors.push(`flights: ${o.origin}→${o.dest} ricerca web senza evidenza`);
  }
}
if (files.includes("tolls")) {
  const t = readJSON("data/tolls.json");
  if (!t) errors.push("tolls.json mancante o non valido");
  else for (const [k, r] of Object.entries(t.routes || {})) {
    if (!CONFIG.destinations[k]) errors.push(`tolls: destinazione sconosciuta ${k}`);
    for (const s of r.segments || []) {
      if (!inRange(s.priceEUR, 0.1, 300)) errors.push(`tolls: ${k} tratta ${s.from}→${s.to} prezzo ${s.priceEUR} fuori intervallo`);
      if (!/^https:\/\//.test(s.url || "") || !s.evidence) errors.push(`tolls: ${k} tratta ${s.from}→${s.to} senza URL o evidenza`);
    }
    for (const v of r.vignettes || []) {
      if (!inRange(v.priceEUR, 1, 500)) errors.push(`tolls: ${k} vignetta ${v.country} prezzo ${v.priceEUR} fuori intervallo`);
      if (!/^https:\/\//.test(v.url || "") || !v.evidence) errors.push(`tolls: ${k} vignetta ${v.country} senza URL o evidenza`);
    }
    if (r.complete && r.checkedAt && Date.now() - Date.parse(r.checkedAt) > 45 * 864e5) warnings.push(`tolls: ${k} verificato più di 45 giorni fa`);
  }
}
if (files.includes("trend")) {
  const tr = readJSON("data/flights-trend.json");
  if (tr) for (const [k, r] of Object.entries(tr.routes || {})) if (!inRange(r.current, 5, 3000)) errors.push(`trend: ${k} prezzo ${r.current} fuori intervallo`);
}
warnings.forEach((w) => console.log("AVVISO  " + w));
errors.forEach((e) => console.log("ERRORE  " + e));
console.log(errors.length ? `VALIDAZIONE FALLITA: ${errors.length} errori` : `VALIDAZIONE OK (${warnings.length} avvisi)`);
process.exit(errors.length ? 1 : 0);
