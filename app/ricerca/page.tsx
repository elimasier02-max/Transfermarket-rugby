import { campionatiPrincipali, campionatoHref, campo, getCampionato, getSocieta, societa, societaHref, squadre, squadraHref } from "@/lib/data";
import Ricerca, { type Voce } from "@/components/Ricerca";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Ricerca" };

export default function PaginaRicerca() {
  const voci: Voce[] = [
    ...campionatiPrincipali.map((c) => ({ tipo: "Campionato", nome: c.nome, dettaglio: `${c.stagione} · ${c.squadre.length} squadre`, href: campionatoHref(c) })),
    ...squadre.map((s) => ({ tipo: "Squadra", nome: s.nome, dettaglio: `${getCampionato(s.campionato).nome} · ${s.girone} · ${campo(getSocieta(s.societa), "Città")}`, href: squadraHref(s) })),
    ...societa.map((s) => ({ tipo: "Società", nome: s.nome, dettaglio: `${campo(s, "Città")} · ${s.regione}`, href: societaHref(s.codice) })),
  ];
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Ricerca" }]} />
      <h1 className="mb-4 text-2xl font-semibold">Cerca nel database</h1>
      <Ricerca voci={voci} />
    </>
  );
}
