// Strumento dell'agente Voli per registrare un prezzo trovato con ricerca web.
// Accetta SOLO prezzi visti su una pagina, con URL https della pagina. Esempio:
// node scripts/flights-add.mjs --dest Paris --origin VCE --weekend 2026-12-11 --price 129.90 --airline easyJet \
//   --url "https://www.easyjet.com/..." --outTime "2026-12-11T07:05" --retTime "2026-12-13T19:40" --evidence "testo copiato dalla pagina"
import { CONFIG, readJSON, writeJSON, weekends } from "./lib.mjs";

const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
const fail = (m) => { console.error("RIFIUTATO: " + m); process.exit(1); };
const W = weekends();
if (!CONFIG.destinations[a.dest]) fail(`destinazione sconosciuta (usa una di: ${Object.keys(CONFIG.destinations).join(", ")})`);
if (!/^[A-Z]{3}$/.test(a.origin || "")) fail("--origin deve essere un codice IATA (es. VCE)");
if (!W.some((w) => w.out === a.weekend)) fail(`--weekend deve essere un venerdì monitorato: ${W.map((w) => w.out).join(", ")}`);
const price = Number(a.price);
if (!(price >= 10 && price <= 3000)) fail("--price fuori intervallo plausibile (10–3000 € a persona, andata e ritorno)");
if (!/^https:\/\/[^\s]+$/.test(a.url || "")) fail("--url deve essere l'indirizzo https della pagina in cui il prezzo è visibile");
if (!a.airline) fail("--airline obbligatorio");
if (!a.evidence || a.evidence.length < 10) fail("--evidence obbligatorio: copia il testo della pagina che mostra il prezzo");
const f = readJSON("data/flights.json", { offers: [] });
f.offers = (f.offers || []).filter((o) => !(o.method === "web-research" && o.dest === a.dest && o.origin === a.origin && o.weekend === a.weekend));
f.offers.push({ dest: a.dest, origin: a.origin, weekend: a.weekend, method: "web-research", airline: a.airline, pricePerPerson: Math.round(price * 100) / 100,
  out: a.outTime ? { date: a.outTime } : null, ret: a.retTime ? { date: a.retTime } : null, sourceUrl: a.url, evidence: a.evidence.slice(0, 300), foundAt: new Date().toISOString() });
writeJSON("data/flights.json", f);
console.log(`Registrato: ${a.origin}→${a.dest} weekend ${a.weekend} · ${price} € a persona · ${a.airline}`);
