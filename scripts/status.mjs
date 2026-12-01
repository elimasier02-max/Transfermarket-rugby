// Supervisore: scrive data/status.json con freschezza, copertura e anomalie rispetto alla versione pubblicata precedente.
import { execSync } from "node:child_process";
import { CONFIG, readJSON, writeJSON, ROOT } from "./lib.mjs";
const prevOf = (f) => { try { return JSON.parse(execSync(`git show HEAD:data/${f}.json`, { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString()); } catch { return null; } };
const age = (iso) => (iso ? Math.round((Date.now() - Date.parse(iso)) / 36e5) : null);
const fuel = readJSON("data/fuel.json", {}), trains = readJSON("data/trains.json", {}), flights = readJSON("data/flights.json", {}), trend = readJSON("data/flights-trend.json", {}), tolls = readJSON("data/tolls.json", {});
const anomalies = [], pf = prevOf("fuel");
if (pf && pf.national && fuel.national) for (const [k, v] of Object.entries(fuel.national.prices || {})) {
  const o = pf.national.prices && pf.national.prices[k];
  if (o && Math.abs(v - o) / o > 0.15) anomalies.push(`Media nazionale ${k}: ${o} → ${v} €/L (variazione > 15%)`);
}
const priced = (r) => Object.values(r || {}).filter((x) => (x.out || []).some((s) => s.price != null)).length;
const status = {
  updatedAt: new Date().toISOString(),
  agents: {
    carburanti: { updatedAt: fuel.updatedAt || null, ageHours: age(fuel.updatedAt), nationalWeek: fuel.national && fuel.national.week, localCities: Object.keys(fuel.local || {}).length, abroad: Object.keys(fuel.abroad || {}), errors: (fuel.errors || []).length },
    treni: { updatedAt: trains.updatedAt || null, ageHours: age(trains.updatedAt), weekends: (trains.weekends || []).length, destinationsWithPrices: Object.keys(CONFIG.destinations).filter((k) => priced(trains.routes && trains.routes[k])).length, errors: (trains.errors || []).length },
    voli: { updatedAt: flights.updatedAt || null, ageHours: age(flights.updatedAt), ryanairOffers: (flights.offers || []).filter((o) => o.method === "ryanair-fare-finder").length, webResearchOffers: (flights.offers || []).filter((o) => o.method === "web-research").length, destinationsCovered: [...new Set((flights.offers || []).map((o) => o.dest))].length, errors: (flights.errors || []).length },
    trackerVoli: { updatedAt: trend.updatedAt || null, ageHours: age(trend.updatedAt), historyDays: trend.routes ? Math.max(0, ...Object.values(trend.routes).map((r) => r.days)) : 0, routes: Object.keys(trend.routes || {}).length, alerts: (trend.alerts || []).length },
    pedaggi: { updatedAt: tolls.updatedAt || null, ageHours: age(tolls.updatedAt), verifiedComplete: Object.entries(tolls.routes || {}).filter(([, r]) => r.complete).map(([k]) => k), partial: Object.entries(tolls.routes || {}).filter(([, r]) => !r.complete).map(([k]) => k) },
  },
  anomalies,
  notes: process.env.SUPERVISOR_NOTES || "",
};
writeJSON("data/status.json", status);
console.log(JSON.stringify(status, null, 1));
