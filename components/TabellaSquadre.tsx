import Link from "next/link";
import { getSocieta, logoUrl, squadraHref, societaHref, campo, coloriSociali, type Squadra } from "@/lib/data";
import Logo from "./Logo";
import Colori from "./Colori";
import { StatoBadge } from "./ui";

export default function TabellaSquadre({ lista, mostraGirone = false }: { lista: Squadra[]; mostraGirone?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="dati">
        <thead>
          <tr>
            <th>Squadra</th>
            <th>Società</th>
            <th>Città</th>
            {mostraGirone && <th>Girone</th>}
            <th>Partecipazione</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((s) => {
            const soc = getSocieta(s.societa);
            return (
              <tr key={s.codice}>
                <td>
                  <div className="flex items-center gap-2.5">
                    <Logo src={logoUrl(soc)} nome={s.nome} size={28} />
                    <Link href={squadraHref(s)} className="font-medium">{s.nome}</Link>
                    <Colori colori={coloriSociali(soc)} />
                  </div>
                </td>
                <td>{soc ? <Link href={societaHref(soc.codice)}>{soc.nome}</Link> : "—"}</td>
                <td className="text-slate-600">{campo(soc, "Città") === "Dato non reperito" ? <span className="text-slate-400">—</span> : campo(soc, "Città")}</td>
                {mostraGirone && <td className="text-slate-600">{s.girone}</td>}
                <td><StatoBadge stato={s.partecipazione.stato} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
