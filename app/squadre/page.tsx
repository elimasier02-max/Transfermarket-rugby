import { campionatiPrincipali, campo, getCampionato, getSocieta, logoUrl, societaHref, squadre, squadraHref, STAGIONE } from "@/lib/data";
import FiltroSquadre, { type RigaSquadra } from "@/components/FiltroSquadre";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Squadre" };

export default function Squadre() {
  const ordine = new Map(campionatiPrincipali.map((c) => [c.id, (c.genere === "Femminile" ? 10 : 0) + c.livello]));
  const righe: RigaSquadra[] = [...squadre]
    .sort((a, b) => ordine.get(a.campionato)! - ordine.get(b.campionato)! || a.girone.localeCompare(b.girone) || a.nome.localeCompare(b.nome))
    .map((s) => {
      const soc = getSocieta(s.societa);
      return {
        codice: s.codice, nome: s.nome, href: squadraHref(s), societa: soc?.nome ?? "—", societaHref: societaHref(s.societa),
        citta: campo(soc, "Città"), regione: soc?.regione ?? "", genere: s.genere, campionato: getCampionato(s.campionato).nome,
        girone: s.girone, tipo: s.tipo, logo: logoUrl(soc),
      };
    });
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Squadre" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Squadre {STAGIONE}</h1>
      <p className="mb-6 text-slate-600">Ogni squadra (prima squadra, cadetta, femminile) ha una scheda propria ed è collegata alla sua società.</p>
      <FiltroSquadre righe={righe} campionati={campionatiPrincipali.map((c) => c.nome)} />
    </>
  );
}
