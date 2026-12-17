import Link from "next/link";
import { giocata, nomeSquadra, partitaHref, squadraHref, getSquadra, type Partita } from "@/lib/data";

function NomeSq({ code }: { code: string }) {
  const s = getSquadra(code);
  return s ? <Link href={squadraHref(s)}>{s.nome}</Link> : <span>{code}</span>;
}

export default function TabellaPartite({ lista, raggruppa = true }: { lista: Partita[]; raggruppa?: boolean }) {
  const gruppi = new Map<string, Partita[]>();
  for (const p of lista) {
    const k = raggruppa ? (p.fase ? `${p.fase} · ` : "") + `Giornata ${p.giornata}` : "";
    gruppi.set(k, [...(gruppi.get(k) ?? []), p]);
  }
  return (
    <div className="space-y-5">
      {[...gruppi.entries()].map(([k, ps]) => (
        <div key={k}>
          {k && <h3 className="mb-2 text-sm font-semibold text-slate-600">{k}</h3>}
          <div className="overflow-x-auto">
            <table className="dati">
              <thead><tr><th>Data</th><th className="text-right">Casa</th><th className="text-center">Risultato</th><th>Ospite</th><th>Campo</th></tr></thead>
              <tbody>
                {ps.map((p) => (
                  <tr key={p.id}>
                    <td className="whitespace-nowrap text-slate-600">{p.data ?? "Data da definire"}{p.ora && ` · ${p.ora}`}</td>
                    <td className={`text-right ${giocata(p) && p.puntiCasa! > p.puntiOspite! ? "font-semibold" : ""}`}><NomeSq code={p.casa} /></td>
                    <td className="whitespace-nowrap text-center">
                      <Link href={partitaHref(p)} className="inline-block min-w-16 rounded bg-soft px-2 py-0.5 font-semibold tabular-nums" title={`${nomeSquadra(p.casa)} - ${nomeSquadra(p.ospite)}`}>
                        {giocata(p) ? `${p.puntiCasa} - ${p.puntiOspite}` : "–:–"}
                      </Link>
                    </td>
                    <td className={giocata(p) && p.puntiOspite! > p.puntiCasa! ? "font-semibold" : ""}><NomeSq code={p.ospite} /></td>
                    <td className="text-slate-600">{p.campo ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
