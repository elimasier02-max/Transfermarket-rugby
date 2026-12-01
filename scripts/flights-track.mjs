// Agente Tracker Voli – storico giornaliero dei prezzi e andamento (calo/aumento, minimo del periodo).
// Legge data/flights.json, aggiorna data/flights-history.json (ultimi 60 giorni) e scrive data/flights-trend.json.
import { readJSON, writeJSON, isoDate } from "./lib.mjs";

const KEEP_DAYS = 60, today = isoDate(new Date());
const flights = readJSON("data/flights.json");
if (!flights || !Array.isArray(flights.offers)) { console.error("flights.json mancante: esegui prima l'Agente Voli"); process.exit(1); }
const hist = readJSON("data/flights-history.json", { days: {} });

// Prezzo minimo per persona (A/R) per ogni combinazione aeroporto → destinazione → weekend.
const snap = {};
for (const o of flights.offers) {
  if (!Number.isFinite(o.pricePerPerson)) continue;
  const k = `${o.origin}|${o.dest}|${o.weekend}`;
  if (snap[k] == null || o.pricePerPerson < snap[k]) snap[k] = o.pricePerPerson;
}
hist.days[today] = snap; // un'istantanea al giorno (riesecuzioni nello stesso giorno la sostituiscono)
const days = Object.keys(hist.days).sort();
for (const d of days.slice(0, Math.max(0, days.length - KEEP_DAYS))) delete hist.days[d];
hist.updatedAt = new Date().toISOString();
writeJSON("data/flights-history.json", hist);

const kept = Object.keys(hist.days).sort(), prevDay = kept.filter((d) => d < today).pop();
const routes = {}, alerts = [];
for (const [k, cur] of Object.entries(snap)) {
  const series = kept.map((d) => ({ date: d, price: hist.days[d][k] })).filter((x) => Number.isFinite(x.price));
  const prices = series.map((x) => x.price), prev = prevDay ? hist.days[prevDay][k] : undefined;
  const min = Math.min(...prices), max = Math.max(...prices);
  const change = Number.isFinite(prev) ? Math.round(((cur - prev) / prev) * 1000) / 10 : null;
  const trend = change == null ? "nuovo" : change <= -3 ? "giù" : change >= 3 ? "su" : "stabile";
  const r = { current: cur, previous: Number.isFinite(prev) ? prev : null, changePct: change, trend, min, max, days: series.length, firstSeen: series[0].date, isLowest: series.length > 1 && cur <= min, series: series.slice(-30) };
  routes[k] = r;
  const [origin, dest, weekend] = k.split("|");
  if (change != null && change <= -10) alerts.push({ type: "calo", origin, dest, weekend, from: prev, to: cur, changePct: change });
  else if (r.isLowest && series.length >= 3) alerts.push({ type: "minimo", origin, dest, weekend, to: cur, days: series.length });
}
alerts.sort((a, b) => (a.changePct ?? 0) - (b.changePct ?? 0));
writeJSON("data/flights-trend.json", { updatedAt: new Date().toISOString(), basedOn: flights.updatedAt, previousSnapshot: prevDay || null, routes, alerts });
console.log(`Storico: ${kept.length} giorni · combinazioni monitorate: ${Object.keys(snap).length} · segnalazioni: ${alerts.length}`);
alerts.slice(0, 10).forEach((a) => console.log(`  ${a.type === "calo" ? "📉" : "⭐"} ${a.origin}→${a.dest} weekend ${a.weekend}: ${a.from != null ? a.from + " → " : ""}${a.to} €${a.changePct != null ? " (" + a.changePct + "%)" : ""}`));
