"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export type Voce = { tipo: string; nome: string; dettaglio: string; href: string };

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function Ricerca({ voci }: { voci: Voce[] }) {
  const [q, setQ] = useState("");
  useEffect(() => { setQ(new URLSearchParams(window.location.search).get("q") ?? ""); }, []);
  const t = norm(q.trim());
  const ris = t.length < 2 ? [] : voci.filter((v) => norm(`${v.nome} ${v.dettaglio}`).includes(t)).slice(0, 80);
  return (
    <>
      <input autoFocus aria-label="Cerca" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome di squadra, società, città o campionato"
        className="mb-4 w-full rounded-md border border-line px-4 py-3 text-base outline-none focus:border-brand" />
      {t.length >= 2 && <p className="mb-2 text-sm text-slate-500">{ris.length} risultati</p>}
      <ul className="divide-y divide-line rounded-lg border border-line">
        {ris.map((v) => (
          <li key={v.href} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div><Link href={v.href} className="font-medium">{v.nome}</Link><p className="text-xs text-slate-500">{v.dettaglio}</p></div>
            <span className="text-xs text-slate-500">{v.tipo}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
