"use client";
import { useState } from "react";
import Link from "next/link";

export type RigaGiocatore = { id: string; nome: string; href: string; ruolo: string; eta: number | null; nazionalita: string; squadra: string; squadraHref: string; campionato: string; genere: string; valore: string; presenze: number | null; punti: number | null };

export default function FiltroGiocatori({ righe, campionati }: { righe: RigaGiocatore[]; campionati: string[] }) {
  const [q, setQ] = useState(""); const [genere, setGenere] = useState(""); const [camp, setCamp] = useState(""); const [ruolo, setRuolo] = useState("");
  const ruoli = [...new Set(righe.map((r) => r.ruolo).filter(Boolean))].sort();
  const lista = righe.filter((r) => (!genere || r.genere === genere) && (!camp || r.campionato === camp) && (!ruolo || r.ruolo === ruolo) && (!q || `${r.nome} ${r.squadra}`.toLowerCase().includes(q.toLowerCase())));
  const sel = "rounded-md border border-line bg-white px-3 py-2 text-sm";
  return (
    <>
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <input aria-label="Cerca" placeholder="Cerca giocatore o squadra" value={q} onChange={(e) => setQ(e.target.value)} className={sel} />
        <select aria-label="Genere" value={genere} onChange={(e) => setGenere(e.target.value)} className={sel}><option value="">Maschile e femminile</option><option>Maschile</option><option>Femminile</option></select>
        <select aria-label="Campionato" value={camp} onChange={(e) => setCamp(e.target.value)} className={sel}><option value="">Tutti i campionati</option>{campionati.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Ruolo" value={ruolo} onChange={(e) => setRuolo(e.target.value)} className={sel}><option value="">Tutti i ruoli</option>{ruoli.map((r) => <option key={r}>{r}</option>)}</select>
      </div>
      <p className="mb-2 text-sm text-slate-500">{lista.length} giocatori</p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="dati">
          <thead><tr><th>Giocatore</th><th>Ruolo</th><th className="text-right">Età</th><th>Squadra</th><th className="text-right">Presenze</th><th className="text-right">Punti</th><th className="text-right">Stima del portale</th></tr></thead>
          <tbody>
            {lista.map((r) => (
              <tr key={r.id}>
                <td><Link href={r.href} className="font-medium">{r.nome}</Link><p className="text-xs text-slate-500">{r.nazionalita}</p></td>
                <td className="text-slate-600">{r.ruolo || "—"}</td>
                <td className="text-right tabular-nums">{r.eta ?? "—"}</td>
                <td><Link href={r.squadraHref}>{r.squadra}</Link><p className="text-xs text-slate-500">{r.campionato}</p></td>
                <td className="text-right tabular-nums">{r.presenze ?? "—"}</td>
                <td className="text-right tabular-nums">{r.punti ?? "—"}</td>
                <td className="text-right text-sm">{r.valore}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
