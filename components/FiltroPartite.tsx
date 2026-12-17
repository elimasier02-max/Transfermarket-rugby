"use client";
import { useState } from "react";
import Link from "next/link";

export type RigaPartita = { id: string; href: string; stagione: string; campionato: string; girone: string; giornata: string; data: string; casa: string; ospite: string; casaHref: string; ospiteHref: string; risultato: string; giocata: boolean };

export default function FiltroPartite({ righe }: { righe: RigaPartita[] }) {
  const opz = (k: keyof RigaPartita) => [...new Set(righe.map((r) => String(r[k])))].filter(Boolean).sort((a, b) => a.localeCompare(b, "it", { numeric: true }));
  const [f, setF] = useState({ stagione: opz("stagione").at(-1) ?? "", campionato: "", girone: "", giornata: "", q: "", stato: "" });
  const lista = righe.filter((r) => (!f.stagione || r.stagione === f.stagione) && (!f.campionato || r.campionato === f.campionato) && (!f.girone || r.girone === f.girone) &&
    (!f.giornata || r.giornata === f.giornata) && (!f.stato || (f.stato === "giocate") === r.giocata) && (!f.q || `${r.casa} ${r.ospite}`.toLowerCase().includes(f.q.toLowerCase())));
  const sel = "rounded-md border border-line bg-white px-3 py-2 text-sm";
  const set = (k: string) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <select aria-label="Stagione" value={f.stagione} onChange={set("stagione")} className={sel}><option value="">Tutte le stagioni</option>{opz("stagione").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Campionato" value={f.campionato} onChange={set("campionato")} className={sel}><option value="">Tutti i campionati</option>{opz("campionato").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Girone" value={f.girone} onChange={set("girone")} className={sel}><option value="">Tutti i gironi</option>{opz("girone").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Giornata" value={f.giornata} onChange={set("giornata")} className={sel}><option value="">Tutte le giornate</option>{opz("giornata").map((o) => <option key={o}>{o}</option>)}</select>
        <select aria-label="Stato" value={f.stato} onChange={set("stato")} className={sel}><option value="">Giocate e da giocare</option><option value="giocate">Giocate</option><option value="dagiocare">Da giocare</option></select>
        <input aria-label="Squadra" placeholder="Squadra" value={f.q} onChange={set("q")} className={sel} />
      </div>
      <p className="mb-2 text-sm text-slate-500">{lista.length} partite</p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="dati">
          <thead><tr><th>Data</th><th>Competizione</th><th className="text-right">Casa</th><th className="text-center">Ris.</th><th>Ospite</th></tr></thead>
          <tbody>
            {lista.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap text-slate-600">{r.data}</td>
                <td className="text-xs text-slate-600">{r.campionato}<br />{r.girone} · G{r.giornata}</td>
                <td className="text-right"><Link href={r.casaHref}>{r.casa}</Link></td>
                <td className="text-center"><Link href={r.href} className="rounded bg-soft px-2 py-0.5 font-semibold tabular-nums">{r.risultato}</Link></td>
                <td><Link href={r.ospiteHref}>{r.ospite}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
