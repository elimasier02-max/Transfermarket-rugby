// Agente Voli – fase 1: tariffe pubblicate dal "fare finder" di Ryanair (dati della pagina pubblica ryanair.com),
// dagli aeroporti VCE/TSF/BLQ verso le destinazioni RovigoGo, per i prossimi fine settimana.
// Prezzo per 1 adulto, solo andata + solo ritorno sommati. Le voci "web-research" aggiunte dall'agente vengono conservate.
import { CONFIG, request, sleep, weekends, readJSON, writeJSON } from "./lib.mjs";

const API = "https://services-api.ryanair.com/farfnd/v4/oneWayFares";
const W = weekends(Number(process.env.WEEKENDS) || CONFIG.weekends);
const prev = readJSON("data/flights.json", {});
const byCity = Object.fromEntries(Object.entries(CONFIG.destinations).map(([k, d]) => [d.ryanairCity, k]));
const out = { updatedAt: new Date().toISOString(), weekends: W, offers: [], errors: [] };
const q = (o) => new URLSearchParams({ currency: "EUR", market: "it-it", language: "it", ...o });

for (const w of W) {
  for (const ap of CONFIG.airports) {
    let fares = [];
    try { fares = (await request(`${API}?${q({ departureAirportIataCode: ap, outboundDepartureDateFrom: w.out, outboundDepartureDateTo: w.out })}`)).fares || []; }
    catch (e) { out.errors.push({ route: `${ap} ${w.out}`, error: e.message }); continue; }
    await sleep(700);
    for (const f of fares) {
      const a = f.outbound.arrivalAirport, dest = byCity[a.city && a.city.code];
      if (!dest) continue;
      let ret = null;
      try {
        const r = (await request(`${API}?${q({ departureAirportIataCode: a.iataCode, arrivalAirportIataCode: ap, outboundDepartureDateFrom: w.ret, outboundDepartureDateTo: w.ret })}`)).fares || [];
        ret = r[0] ? r[0].outbound : null;
      } catch (e) { out.errors.push({ route: `${a.iataCode}→${ap} ${w.ret}`, error: e.message }); }
      await sleep(700);
      const o = f.outbound;
      out.offers.push({
        dest, origin: ap, destAirport: a.iataCode, destAirportName: a.name, weekend: w.out, method: "ryanair-fare-finder", airline: "Ryanair",
        out: { date: o.departureDate, arrival: o.arrivalDate, flight: o.flightNumber, price: o.price.value },
        ret: ret ? { date: ret.departureDate, arrival: ret.arrivalDate, flight: ret.flightNumber, price: ret.price.value } : null,
        pricePerPerson: ret ? Math.round((o.price.value + ret.price.value) * 100) / 100 : null,
        sourceUrl: `https://www.ryanair.com/it/it/trip/flights/select?adults=1&dateOut=${w.out}&dateIn=${w.ret}&isReturn=true&originIata=${ap}&destinationIata=${a.iataCode}`,
        foundAt: new Date().toISOString(),
      });
    }
  }
  console.log(`weekend ${w.out}: ${out.offers.filter((o) => o.weekend === w.out).length} offerte Ryanair verso destinazioni RovigoGo`);
}
// Conserva le offerte trovate dall'agente con ricerca web (ancora nei weekend monitorati e non più vecchie di 3 giorni).
const keep = (prev.offers || []).filter((o) => o.method === "web-research" && W.some((w) => w.out === o.weekend) && Date.now() - Date.parse(o.foundAt) < 3 * 864e5);
out.offers.push(...keep);
writeJSON("data/flights.json", out);
console.log(`flights.json scritto · Ryanair: ${out.offers.length - keep.length} · ricerca web conservate: ${keep.length} · errori: ${out.errors.length}`);
