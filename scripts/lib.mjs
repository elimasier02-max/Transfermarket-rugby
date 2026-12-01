// Utilità comuni agli script degli agenti RovigoGo (Node >= 20, nessuna dipendenza).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, "config/monitor.json"), "utf8"));
export const UA = "RovigoGo-agent/1.0 (uso personale, bassa frequenza)";
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function request(url, opts = {}, { timeout = 25000, retries = 2, as = "json" } = {}) {
  let last;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeout);
    try {
      const r = await fetch(url, { ...opts, signal: ctl.signal, headers: { "User-Agent": UA, Accept: as === "json" ? "application/json" : "*/*", ...(opts.headers || {}) } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      if (as === "json") return await r.json();
      if (as === "latin1") return new TextDecoder("iso-8859-1").decode(await r.arrayBuffer());
      return await r.text();
    } catch (e) {
      last = new Error(e.name === "AbortError" ? `timeout dopo ${timeout / 1000}s` : e.message);
      if (attempt < retries) await sleep(1500 * (attempt + 1));
    } finally {
      clearTimeout(t);
    }
  }
  throw last;
}

export function median(a) {
  const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
  return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null;
}
export const round3 = (v) => Math.round(v * 1000) / 1000;
export function haversine(a, b) {
  const R = 6371, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function isoDate(d) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
// Prossimi N fine settimana: partenza venerdì, ritorno domenica (a partire da domani).
export function weekends(n = CONFIG.weekends, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1);
  while (d.getDay() !== 5) d.setDate(d.getDate() + 1);
  const out = [];
  for (let i = 0; i < n; i++) {
    const fri = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * i), sun = new Date(fri.getFullYear(), fri.getMonth(), fri.getDate() + 2);
    out.push({ out: isoDate(fri), ret: isoDate(sun) });
  }
  return out;
}
export function readJSON(rel, fallback = null) {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")); } catch { return fallback; }
}
export function writeJSON(rel, obj) {
  const p = path.join(ROOT, rel), tmp = p + ".tmp";
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1) + "\n");
  fs.renameSync(tmp, p);
}
export const limitDest = () => {
  const all = Object.keys(CONFIG.destinations), only = process.env.ONLY_DEST;
  return only ? all.filter((k) => only.split(",").includes(k)) : all;
};
