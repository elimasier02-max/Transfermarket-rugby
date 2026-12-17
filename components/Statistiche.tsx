"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

export type RigaStatG = { nome: string; href: string; squadra: string; squadraHref: string; stagione: string; campionato: string; girone: string; presenze: number; mete: number; trasformazioni: number; punizioni: number; drop: number; punti: number };
export type RigaStatS = { squadra: string; href: string; stagione: string; campionato: string; girone: string; g: number; v: number; n: number; p: number; pf: number; ps: number; mf: number | null; ms: number | null; bonus: number | null };

export default function Statistiche({ giocatori, squadre }: { giocatori: RigaStatG[]; squadre: RigaStatS[] }) {
  const tutte = [...giocatori, ...squadre];
  const opz = (k: "stagione" | "campionato" | "girone", rows = tutte) => [...new Set(rows.map((r) => r[k]))].sort((a, b) => a.localeCompare(b, "it", { numeric: true }));
  const [f, setF] = useState({ stagione: opz("stagione").at(-1) ?? "", campionato: "", girone: "" });
  const ok = (r: { stagione: string; campionato: string; girone: string }) => (!f.stagione || r.stagione === f.stagione) && (!f.campionato || r.campionato === f.campionato) && (!f.girone || r.girone === f.girone);
  const G = useMemo(() => giocatori.filter(ok), [giocatori, f]); // eslint-disable-line react-hooks/exhaustive-deps
  const S = useMemo(() => squadre.filter(ok), [squadre, f]); // eslint-disable-line react-hooks/exhaustive-deps
  const top = (k: "punti" | "mete" | "presenze") => [...G].sort((a, b) => b[k] - a[k]).filter((r) => r[k] > 0).slice(0, 10);
  const dist = { Mete: G.reduce((a, r) => a + r.mete * 5, 0), Trasformazioni: G.reduce((a, r) => a + r.trasformazioni * 2, 0), Punizioni: G.reduce((a, r) => a + r.punizioni * 3, 0), Drop: G.reduce((a, r) => a + r.drop * 3, 0) };
  const totDist = Object.values(dist).reduce((a, b) => a + b, 0);
  const sel = "rounded-md border border-line bg-white px-3 py-2 text-sm";
  const set = (k: string) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value, ...(k === "campionato" ? { girone: "" } : {}) });
  const Box = ({ t, children }: { t: string; children: React.ReactNode }) => <section className="rounded-lg border border-line"><h2 className="border-b border-line px-4 py-3 font-semibold">{t}</h2><div className="p-4">{children}</div></section>;
  const Classifica = ({ k, l }: { k: "punti" | "mete" | "presenze"; l: string }) => (
    <Box t={l}>
      {top(k).length ? <ol className="space-y-1.5 text-sm">{top(k).map((r, i) => <li key={r.href + r.campionato + i} className="flex justify-between gap-2"><span><span className="mr-2 text-slate-400">{i + 1}</span><Link href={r.href}>{r.nome}</Link> <Link href={r.squadraHref} className="text-xs text-slate-500">{r.squadra}</Link></span><b className="tabular-nums">{r[k]}</b></li>)}</ol> : <p className="text-sm text-slate-500">Nessun dato per questa selezione.</p>}
    </Box>
  );
  return (
    <>
      <div className="mb-5 grid gap-2 sm:grid-cols-3">
        <select aria-label="Stagione" value={f.stagione} onChange={set("stagione")} className={sel}><option value="">Tutte le stagioni</option>{opz("stagione").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Campionato" value={f.campionato} onChange={set("campionato")} className={sel}><option value="">Tutti i campionati</option>{opz("campionato").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Girone" value={f.girone} onChange={set("girone")} className={sel}><option value="">Tutti i gironi</option>{opz("girone", tutte.filter((r) => !f.campionato || r.campionato === f.campionato)).map((o) => <option key={o}>{o}</option>)}</select>
      </div>
      <h2 className="mb-3 text-lg font-semibold">Statistiche individuali</h2>
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Classifica k="punti" l="Punti realizzati" /><Classifica k="mete" l="Mete segnate" /><Classifica k="presenze" l="Presenze" />
        <Box t="Punti per tipologia">
          {totDist ? <div className="space-y-2 text-sm">{Object.entries(dist).map(([k, v]) => <div key={k}><div className="flex justify-between"><span>{k}</span><span className="tabular-nums">{v}</span></div><div className="h-2 rounded bg-soft"><div className="h-2 rounded bg-brand" style={{ width: `${(v / totDist) * 100}%` }} /></div></div>)}</div> : <p className="text-sm text-slate-500">Nessun dato per questa selezione.</p>}
        </Box>
      </div>
      <h2 className="mb-3 text-lg font-semibold">Statistiche delle squadre</h2>
      {S.length ? (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="dati">
            <thead><tr><th>Squadra</th><th>Girone</th><th className="text-right">G</th><th className="text-right">V</th><th className="text-right">N</th><th className="text-right">P</th><th className="text-right">PF</th><th className="text-right">PS</th><th className="text-right">Diff</th><th className="text-right">MF</th><th className="text-right">MS</th><th className="text-right">Bonus</th></tr></thead>
            <tbody className="tabular-nums">{[...S].sort((a, b) => b.v - a.v || (b.pf - b.ps) - (a.pf - a.ps)).map((r) => (
              <tr key={r.href + r.stagione}><td><Link href={r.href}>{r.squadra}</Link></td><td className="text-xs text-slate-600">{r.girone}</td>{[r.g, r.v, r.n, r.p, r.pf, r.ps, r.pf - r.ps, r.mf ?? "—", r.ms ?? "—", r.bonus ?? "—"].map((v, i) => <td key={i} className="text-right">{v}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="text-sm text-slate-500">Nessun dato per questa selezione.</p>}
      <p className="mt-3 text-xs text-slate-500">Le statistiche usano solo dati raccolti e verificati: se per un campionato mancano partite o giocatori, i totali sono parziali.</p>
    </>
  );
}
