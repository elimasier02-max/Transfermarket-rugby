import Link from "next/link";
import { getCampionato, getGirone, giocata, nomeSquadra, partitaHref, partite, squadraHref, getSquadra } from "@/lib/data";
import FiltroPartite, { type RigaPartita } from "@/components/FiltroPartite";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Partite" };

export default function Partite() {
  const righe: RigaPartita[] = partite.map((p) => ({
    id: p.id, href: partitaHref(p), stagione: p.stagione, campionato: getCampionato(p.campionato)?.nome ?? p.campionato, girone: getGirone(p.campionato, p.girone)?.nome ?? p.girone,
    giornata: p.giornata, data: p.data ?? "Da definire", casa: nomeSquadra(p.casa), ospite: nomeSquadra(p.ospite),
    casaHref: getSquadra(p.casa) ? squadraHref(getSquadra(p.casa)!) : "/squadre/", ospiteHref: getSquadra(p.ospite) ? squadraHref(getSquadra(p.ospite)!) : "/squadre/",
    risultato: giocata(p) ? `${p.puntiCasa} - ${p.puntiOspite}` : "–:–", giocata: giocata(p),
  }));
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Partite" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Partite e calendari</h1>
      <p className="mb-6 text-slate-600">Tutte le giornate, disputate e da disputare, per campionato, girone, giornata, stagione e squadra.</p>
      {righe.length ? <FiltroPartite righe={righe} /> : (
        <Section title="Calendari 2026/27">
          <DatiMancanti titolo="Calendari e risultati non ancora caricati" testo={<>Ogni partita avrà squadre, data, orario, campo, giornata, risultato, marcatori, mete, cartellini e arbitro quando disponibili. Vedi la <Link href="/copertura/">copertura dei dati</Link>.</>} />
        </Section>
      )}
    </>
  );
}
