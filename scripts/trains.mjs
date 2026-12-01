// Agente Treni – calendario prezzi Trenitalia (LeFrecce) da Rovigo verso le 15 destinazioni,
// per i prossimi fine settimana (andata venerdì, ritorno domenica), prezzo per 1 adulto.
import { CONFIG, request, sleep, weekends, readJSON, writeJSON, limitDest } from "./lib.mjs";

const LF = "https://www.lefrecce.it/Channels.Website.BFF.WEB/website/ticket/solutions";
const st = CONFIG.trainStation, prev = readJSON("data/trains.json", {});
const W = weekends(Number(process.env.WEEKENDS) || CONFIG.weekends);
const out = { updatedAt: new Date().toISOString(), source: "Trenitalia – LeFrecce (trenitalia.com)", station: st, adultsBasis: 1, weekends: W, routes: {}, errors: [] };

async function solutions(from, to, date) {
  const j = await request(LF, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ departureLocationId: from, arrivalLocationId: to, departureTime: `${date}T06:00:00.000`, adults: 1, children: 0,
      criteria: { frecceOnly: false, regionalOnly: false, noChanges: false, order: "DEPARTURE_DATE", limit: 10, offset: 0 }, advancedSearchRequest: { bestFare: false } }),
  }, { timeout: 30000 });
  return (j.solutions || []).map((x) => x && x.solution).filter(Boolean).map((so) => ({
    departure: so.departureTime, arrival: so.arrivalTime, duration: so.duration, origin: so.origin, destination: so.destination,
    price: so.price && !so.price.hideAmount && Number.isFinite(so.price.amount) ? so.price.amount : null,
    indicative: !!(so.price && so.price.indicative),
    trains: (so.trains || []).map((t) => `${t.acronym || ""} ${t.name || ""}`.trim()), changes: Math.max(0, (so.nodes || []).length - 1),
  })).filter((s) => s.departure && s.departure.slice(0, 10) === date);
}

async function route(key) {
  const d = CONFIG.destinations[key], res = {};
  for (const w of W) {
    const rec = { out: null, ret: null, fetchedAt: new Date().toISOString() };
    for (const [leg, from, to, date] of [["out", st.id, d.train, w.out], ["ret", d.train, st.id, w.ret]]) {
      try { rec[leg] = await solutions(from, to, date); }
      catch (e) {
        out.errors.push({ route: `${key} ${leg} ${date}`, error: e.message });
        const old = prev.routes && prev.routes[key] && prev.routes[key][w.out];
        if (old && old[leg]) { rec[leg] = old[leg]; rec.stale = true; } // ultimo dato valido, marcato come vecchio
      }
      await sleep(1200);
    }
    res[w.out] = rec;
  }
  out.routes[key] = res;
  const n = Object.values(res).reduce((s, r) => s + (r.out || []).filter((x) => x.price != null).length, 0);
  console.log(`${key}: ${n} soluzioni con prezzo all'andata nei ${W.length} fine settimana`);
}
// Al massimo 3 destinazioni in parallelo (uso moderato del servizio Trenitalia).
const queue = limitDest(), workers = Math.max(1, Math.min(3, Number(process.env.CONCURRENCY) || 3));
await Promise.all(Array.from({ length: workers }, async () => { while (queue.length) await route(queue.shift()); }));
const ordered = {}; for (const k of limitDest()) if (out.routes[k]) ordered[k] = out.routes[k]; out.routes = ordered;
writeJSON("data/trains.json", out);
console.log(`trains.json scritto · errori: ${out.errors.length}`);
out.errors.slice(0, 20).forEach((e) => console.log("  ERRORE", e.route, "→", e.error));
