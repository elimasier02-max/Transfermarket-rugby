import Link from "next/link";
import { getSquadra, squadraHref, type Classifica } from "@/lib/data";
import { StatoBadge } from "./ui";

export default function TabellaClassifica({ c, compatta = false }: { c: Classifica; compatta?: boolean }) {
  const conMete = c.righe.some((r) => r.mf || r.ms);
  const conBonus = c.righe.some((r) => r.bo || r.bd);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="dati">
          <thead>
            <tr>
              <th>#</th><th>Squadra</th><th className="text-right">Pt</th><th className="text-right">G</th><th className="text-right">V</th><th className="text-right">N</th><th className="text-right">P</th>
              {!compatta && <><th className="text-right">PF</th><th className="text-right">PS</th></>}<th className="text-right">Diff</th>
              {!compatta && conMete && <><th className="text-right">MF</th><th className="text-right">MS</th></>}
              {!compatta && conBonus && <><th className="text-right">BO</th><th className="text-right">BD</th></>}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {c.righe.map((r, i) => {
              const s = getSquadra(r.squadra);
              return (
                <tr key={r.squadra}>
                  <td className="text-slate-500">{i + 1}</td>
                  <td className="font-medium">{s ? <Link href={squadraHref(s)}>{s.nome}</Link> : r.squadra}</td>
                  <td className="text-right font-semibold">{r.punti}</td><td className="text-right">{r.g}</td><td className="text-right">{r.v}</td><td className="text-right">{r.n}</td><td className="text-right">{r.p}</td>
                  {!compatta && <><td className="text-right">{r.pf}</td><td className="text-right">{r.ps}</td></>}<td className="text-right">{r.pf - r.ps > 0 ? "+" : ""}{r.pf - r.ps}</td>
                  {!compatta && conMete && <><td className="text-right">{r.mf ?? "—"}</td><td className="text-right">{r.ms ?? "—"}</td></>}
                  {!compatta && conBonus && <><td className="text-right">{r.bo ?? "—"}</td><td className="text-right">{r.bd ?? "—"}</td></>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {c.tipo === "ufficiale"
          ? <><StatoBadge stato="Verificato (fonte ufficiale)" /> Classifica ufficiale · fonte: {c.fonte}</>
          : <><span className="rounded border border-indigo-200 bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-800">Calcolata dal portale</span> {c.fonte}</>}
        · aggiornata al {c.aggiornata}
        {c.note && <span className="text-amber-700">({c.note})</span>}
      </p>
    </>
  );
}
