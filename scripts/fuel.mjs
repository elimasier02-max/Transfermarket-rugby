// Agente Carburanti – raccolta deterministica dei prezzi dalle fonti ufficiali.
// Scrive data/fuel.json. In caso di errore di una fonte mantiene l'ultimo dato valido e registra l'errore.
import { CONFIG, request, median, round3, haversine, readJSON, writeJSON, sleep } from "./lib.mjs";

const SISEN = "https://sisen.mase.gov.it/dgsaie/api/v1/weekly-prices/report/export?format=CSV&lang=it";
const MIMIT = "https://carburanti.mise.gov.it/ospzApi/search/zone";
const ES = "https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/";
const AT = "https://api.e-control.at/sprit/1.0/search/gas-stations/by-address";
const FR = "https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records";
const FUELS = { diesel: 2, petrol: 1, lpg: 4, methane: 3 }; // codici MIMIT
const ok = (v) => Number.isFinite(v) && v > 0.3 && v < 5;

const prev = readJSON("data/fuel.json", {});
const out = { updatedAt: new Date().toISOString(), national: prev.national || null, local: prev.local || {}, abroad: prev.abroad || {}, errors: [] };

// --- 1. Media nazionale settimanale SISEN (MASE) ---
function parseCsvLine(line) {
  const r = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { r.push(cur); cur = ""; } else cur += c;
  }
  r.push(cur); return r;
}
const itNum = (s) => { s = String(s || "").trim(); return s ? parseFloat(s.replace(/\./g, "").replace(",", ".")) : NaN; };
try {
  const lines = (await request(SISEN, {}, { as: "latin1", timeout: 40000 })).split(/\r?\n/).filter((l) => l.trim());
  const head = parseCsvLine(lines[0]).map((h) => h.trim().toUpperCase());
  const ix = { petrol: head.indexOf("BENZINA"), diesel: head.indexOf("GASOLIO_AUTO"), lpg: head.indexOf("GPL"), methane: head.indexOf("METANO") };
  if (head.indexOf("DATA_RILEVAZIONE") !== 0 || ix.petrol < 0 || ix.diesel < 0) throw new Error("formato CSV SISEN cambiato");
  const prices = {}, dates = {};
  for (let i = lines.length - 1; i > 0 && Object.keys(prices).length < 4; i--) {
    const c = parseCsvLine(lines[i]), d = c[0].trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    for (const k of Object.keys(ix)) {
      if (prices[k] != null || ix[k] < 0) continue;
      const v = itNum(c[ix[k]]) / 1000;
      if (ok(v)) { prices[k] = round3(v); dates[k] = d; }
    }
  }
  if (prices.diesel == null || prices.petrol == null) throw new Error("nessun prezzo valido nel CSV SISEN");
  out.national = { source: "SISEN – Ministero dell'Ambiente e della Sicurezza Energetica", url: "https://sisen.mase.gov.it/dgsaie/prezzi-settimanali", week: dates.diesel, dates, prices, fetchedAt: new Date().toISOString() };
} catch (e) { out.errors.push({ source: "SISEN", error: e.message }); }

// --- 2. Prezzi locali MIMIT vicino alle città di partenza (mediana self-service, prezzi < 14 giorni) ---
async function zone(lat, lng, fuelType, radius) {
  const j = await request(MIMIT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ points: [{ lat, lng }], radius, fuelType: `${fuelType}-x`, priceOrder: "asc" }) });
  if (!Array.isArray(j.results)) throw new Error("risposta MIMIT non valida");
  return j.results;
}
for (const [city, [lat, lng]] of Object.entries(CONFIG.origins)) {
  try {
    const prices = {}, counts = {};
    let stations = 0;
    for (const [fuel, code] of Object.entries(FUELS)) {
      let res = await zone(lat, lng, code, 10), radius = 10;
      const recent = (list) => list.filter((s) => Date.now() - Date.parse(s.insertDate) < 14 * 864e5);
      let pool = recent(res);
      const has = (pl) => pl.some((s) => (s.fuels || []).some((f) => f.fuelId === code));
      if (!has(pool)) { res = await zone(lat, lng, code, 20); radius = 20; pool = recent(res); }
      const all = [], self = [];
      pool.forEach((s) => (s.fuels || []).forEach((f) => { if (f.fuelId === code && ok(f.price)) { all.push(f.price); if (f.isSelf) self.push(f.price); } }));
      const use = self.length ? self : all;
      if (use.length) { prices[fuel] = round3(median(use)); counts[fuel] = { n: use.length, radius }; }
      stations = Math.max(stations, pool.length);
      await sleep(800);
    }
    if (!Object.keys(prices).length) throw new Error("nessun prezzo recente");
    out.local[city] = { source: "MIMIT – Osservaprezzi carburanti", url: "https://carburanti.mise.gov.it/", prices, counts, stations, fetchedAt: new Date().toISOString() };
  } catch (e) { out.errors.push({ source: `MIMIT ${city}`, error: e.message }); }
}

// --- 3. Prezzi nei paesi di destinazione (open data nazionali) ---
for (const [key, d] of Object.entries(CONFIG.destinations)) {
  if (!["ES", "AT", "FR"].includes(d.cc)) continue;
  try {
    const lists = { diesel: [], petrol: [], lpg: [], methane: [] };
    let source, url;
    if (d.cc === "ES") {
      const j = await request(ES + d.esProv, {}, { timeout: 60000 });
      const col = { diesel: "Precio Gasoleo A", petrol: "Precio Gasolina 95 E5", lpg: "Precio Gases licuados del petróleo", methane: "Precio Gas Natural Comprimido" };
      const num = (v) => parseFloat(String(v || "").replace(",", "."));
      for (const st of j.ListaEESSPrecio || []) {
        const la = num(st["Latitud"]), lo = num(st["Longitud (WGS84)"]);
        if (!Number.isFinite(la) || !Number.isFinite(lo) || haversine([la, lo], d.city) > 15) continue;
        for (const k of Object.keys(col)) { const p = num(st[col[k]]); if (ok(p)) lists[k].push(p); }
      }
      source = "Minetur – Ministerio para la Transición Ecológica (Spagna)"; url = "https://geoportalgasolineras.es/";
    } else if (d.cc === "AT") {
      for (const [k, ft] of Object.entries({ diesel: "DIE", petrol: "SUP", methane: "GAS" })) {
        const j = await request(`${AT}?latitude=${d.city[0]}&longitude=${d.city[1]}&fuelType=${ft}&includeClosed=false`);
        (Array.isArray(j) ? j : []).forEach((s) => (s.prices || []).forEach((p) => { if (ok(p.amount)) lists[k].push(p.amount); }));
        await sleep(500);
      }
      source = "E-Control (Austria) – solo i 5 distributori più economici pubblicano il prezzo"; url = "https://www.spritpreisrechner.at/";
    } else {
      const w = `within_distance(geom, geom'POINT(${d.city[1]} ${d.city[0]})', 10km)`;
      const j = await request(`${FR}?where=${encodeURIComponent(w)}&select=gazole_prix,e10_prix,gplc_prix&limit=100`);
      for (const o of j.results || []) for (const [k, c] of Object.entries({ diesel: "gazole_prix", petrol: "e10_prix", lpg: "gplc_prix" })) { const p = Number(o[c]); if (ok(p)) lists[k].push(p); }
      source = "prix-carburants – Ministère de l'Économie (Francia)"; url = "https://www.prix-carburants.gouv.fr/";
    }
    const prices = {};
    for (const [k, l] of Object.entries(lists)) if (l.length) prices[k] = { price: round3(median(l)), count: l.length };
    if (!Object.keys(prices).length) throw new Error("nessun prezzo trovato");
    out.abroad[key] = { cc: d.cc, source, url, prices, fetchedAt: new Date().toISOString() };
  } catch (e) { out.errors.push({ source: `${d.cc} ${key}`, error: e.message }); }
}

writeJSON("data/fuel.json", out);
console.log(`fuel.json scritto · nazionale: ${out.national ? out.national.week : "—"} · città locali: ${Object.keys(out.local).length} · estero: ${Object.keys(out.abroad).join(", ") || "—"} · errori: ${out.errors.length}`);
out.errors.forEach((e) => console.log("  ERRORE", e.source, "→", e.error));
