// Strumento dell'Agente Pedaggi: registra un pedaggio o una vignetta VERIFICATI su una pagina ufficiale.
// Tratta (solo andata, auto classe A):
//   node scripts/tolls-add.mjs --dest Munich --type segment --country IT --operator "Autostrada del Brennero" \
//     --from "Verona Nord" --to "Brennero" --price 20.10 --url https://... --evidence "testo copiato dalla pagina"
// Vignetta (una volta per viaggio):
//   node scripts/tolls-add.mjs --dest Zurich --type vignette --country CH --name "Vignetta annuale 2026" \
//     --price 40 --currency CHF --priceEUR 42.70 --rateNote "BCE 01/12/2026 1 EUR = 0,9367 CHF" --url https://... --evidence "..."
// Chiusura del percorso (tutte le tratte e vignette verificate):
//   node scripts/tolls-add.mjs --dest Munich --complete yes --route "Rovigo → A13 → A4 → A22 Brennero → A13 (AT) → A93/A8 (DE)" --notes "Germania senza pedaggio per le auto"
// Azzeramento di una destinazione prima di una nuova verifica: --dest Munich --reset yes
import { CONFIG, readJSON, writeJSON } from "./lib.mjs";

const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
const fail = (m) => { console.error("RIFIUTATO: " + m); process.exit(1); };
if (!CONFIG.destinations[a.dest]) fail(`destinazione sconosciuta (usa una di: ${Object.keys(CONFIG.destinations).join(", ")})`);
const t = readJSON("data/tolls.json", { routes: {} });
t.origin = "Rovigo"; t.vehicleClass = "Classe A (autovettura)";
const now = new Date().toISOString();
const r = t.routes[a.dest] || (t.routes[a.dest] = { segments: [], vignettes: [], complete: false });
const sum = () => {
  r.oneWayEUR = Math.round(r.segments.reduce((s, x) => s + x.priceEUR, 0) * 100) / 100;
  r.vignettesEUR = Math.round(r.vignettes.reduce((s, x) => s + x.priceEUR, 0) * 100) / 100;
};
const needUrl = () => { if (!/^https:\/\/\S+$/.test(a.url || "")) fail("--url deve essere l'indirizzo https della pagina ufficiale che mostra il prezzo"); if (!a.evidence || a.evidence.length < 10) fail("--evidence obbligatorio: testo copiato dalla pagina"); };

if (a.reset === "yes") { t.routes[a.dest] = { segments: [], vignettes: [], complete: false, checkedAt: now }; }
else if (a.complete) {
  if (!r.segments.length && !r.vignettes.length && a.complete === "yes" && !a.notes) fail("nessuna tratta registrata: spiega nelle --notes perché il percorso non ha pedaggi");
  r.complete = a.complete === "yes"; r.route = a.route || r.route || ""; r.notes = a.notes || r.notes || ""; r.checkedAt = now;
} else if (a.type === "segment") {
  needUrl();
  const p = Number(a.price);
  if (!(p > 0 && p < 300)) fail("--price fuori intervallo (0–300 € per tratta)");
  if (!/^[A-Z]{2}$/.test(a.country || "") || !a.operator || !a.from || !a.to) fail("--country (es. IT), --operator, --from e --to sono obbligatori");
  r.segments = r.segments.filter((s) => !(s.country === a.country && s.from === a.from && s.to === a.to));
  r.segments.push({ country: a.country, operator: a.operator, from: a.from, to: a.to, priceEUR: Math.round(p * 100) / 100, url: a.url, evidence: a.evidence.slice(0, 300), checkedAt: now });
  r.complete = false; r.checkedAt = now;
} else if (a.type === "vignette") {
  needUrl();
  const cur = (a.currency || "EUR").toUpperCase(), p = Number(a.price), pe = cur === "EUR" ? p : Number(a.priceEUR);
  if (!(p > 0 && p < 500) || !(pe > 0 && pe < 500)) fail("prezzo non valido (per valute diverse dall'euro servono --priceEUR e --rateNote)");
  if (cur !== "EUR" && !a.rateNote) fail("--rateNote obbligatorio: indica il cambio usato e la sua fonte (es. BCE con data)");
  if (!/^[A-Z]{2}$/.test(a.country || "") || !a.name) fail("--country e --name obbligatori");
  r.vignettes = r.vignettes.filter((v) => v.country !== a.country);
  r.vignettes.push({ country: a.country, name: a.name, validity: a.validity || "", price: p, currency: cur, priceEUR: Math.round(pe * 100) / 100, rateNote: a.rateNote || "", url: a.url, evidence: a.evidence.slice(0, 300), checkedAt: now });
  r.complete = false; r.checkedAt = now;
} else fail("specifica --type segment|vignette, oppure --complete yes|no, oppure --reset yes");
sum();
t.updatedAt = now;
writeJSON("data/tolls.json", t);
console.log(`${a.dest}: ${r.segments.length} tratte (${r.oneWayEUR} € solo andata) · ${r.vignettes.length} vignette (${r.vignettesEUR} €) · completo: ${r.complete ? "sì" : "no"}`);
