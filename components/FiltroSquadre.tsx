"use client";
import { useMemo, useState } from "react";
import Link from "next/link";

export type RigaSquadra = { codice: string; nome: string; href: string; societa: string; societaHref: string; citta: string; regione: string; genere: string; campionato: string; girone: string; tipo: string; logo: string | null };

export default function FiltroSquadre({ righe, campionati }: { righe: RigaSquadra[]; campionati: string[] }) {
  const [q, setQ] = useState("");
  const [genere, setGenere] = useState("");
  const [camp, setCamp] = useState("");
  const [regione, setRegione] = useState("");
  const regioni = useMemo(() => [...new Set(righe.map((r) => r.regione).filter((r) => r && r !== "Dato non reperito"))].sort(), [righe]);
  const filtrate = righe.filter((r) =>
    (!genere || r.genere === genere) && (!camp || r.campionato === camp) && (!regione || r.regione === regione) &&
    (!q || `${r.nome} ${r.societa} ${r.citta}`.toLowerCase().includes(q.toLowerCase())));
  const sel = "rounded-md border border-line bg-white px-3 py-2 text-sm";
  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <input aria-label="Cerca" placeholder="Cerca per nome o città" value={q} onChange={(e) => setQ(e.target.value)} className={sel} />
        <select aria-label="Genere" value={genere} onChange={(e) => setGenere(e.target.value)} className={sel}><option value="">Maschile e femminile</option><option>Maschile</option><option>Femminile</option></select>
        <select aria-label="Campionato" value={camp} onChange={(e) => setCamp(e.target.value)} className={sel}><option value="">Tutti i campionati</option>{campionati.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Regione" value={regione} onChange={(e) => setRegione(e.target.value)} className={sel}><option value="">Tutte le regioni</option>{regioni.map((r) => <option key={r}>{r}</option>)}</select>
      </div>
      <p className="mb-2 text-sm text-slate-500">{filtrate.length} squadre</p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="dati">
          <thead><tr><th>Squadra</th><th>Campionato</th><th>Girone / fase</th><th>Società</th><th>Città</th></tr></thead>
          <tbody>
            {filtrate.map((r) => (
              <tr key={r.codice}>
                <td>
                  <div className="flex items-center gap-2">
                    {r.logo
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={r.logo} alt="" width={22} height={22} className="h-[22px] w-[22px] object-contain" loading="lazy" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
                      : <span className="inline-block h-[22px] w-[22px] rounded border border-dashed border-slate-300" title="Logo ufficiale non reperito" />}
                    <Link href={r.href} className="font-medium">{r.nome}</Link>
                  </div>
                  <span className="text-xs text-slate-500">{r.tipo}</span>
                </td>
                <td className="whitespace-nowrap">{r.campionato}</td>
                <td className="text-slate-600">{r.girone}</td>
                <td><Link href={r.societaHref}>{r.societa}</Link></td>
                <td className="text-slate-600">{r.citta === "Dato non reperito" ? "—" : r.citta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
