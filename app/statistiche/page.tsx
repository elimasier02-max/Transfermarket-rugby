import Link from "next/link";
import { campionatiPrincipali, getCampionato, getClassifica, getGirone, getGironi, getSquadra, giocatori, giocatoreHref, squadraHref, stagioniDisponibili } from "@/lib/data";
import Statistiche, { type RigaStatG, type RigaStatS } from "@/components/Statistiche";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Statistiche" };

export default function PaginaStatistiche() {
  const G: RigaStatG[] = giocatori.flatMap((g) => g.statistiche.map((s) => {
    const sq = getSquadra(s.squadra);
    const camp = (() => { try { return getCampionato(s.campionato).nome; } catch { return s.campionato; } })();
    return {
      nome: `${g.nome} ${g.cognome}`, href: giocatoreHref(g), squadra: sq?.nome ?? s.squadra, squadraHref: sq ? squadraHref(sq) : "/squadre/", stagione: s.stagione,
      campionato: camp ?? s.campionato, girone: sq ? getGirone(sq.campionato, sq.gironeSlug)?.nome ?? "" : "",
      presenze: s.presenze ?? 0, mete: s.mete ?? 0, trasformazioni: s.trasformazioni ?? 0, punizioni: s.punizioni ?? 0, drop: s.drop ?? 0, punti: s.punti ?? 0,
    };
  }));
  const S: RigaStatS[] = stagioniDisponibili().flatMap((st) => campionatiPrincipali.flatMap((c) => getGironi(c.id).flatMap((gi) => {
    const cl = getClassifica(c.id, gi.slug, st);
    return (cl?.righe ?? []).map((r) => {
      const sq = getSquadra(r.squadra);
      return { squadra: sq?.nome ?? r.squadra, href: sq ? squadraHref(sq) : "/squadre/", stagione: st, campionato: c.nome, girone: gi.nome, g: r.g, v: r.v, n: r.n, p: r.p, pf: r.pf, ps: r.ps, mf: r.mf ?? null, ms: r.ms ?? null, bonus: r.bo != null || r.bd != null ? (r.bo ?? 0) + (r.bd ?? 0) : null };
    }).filter((r) => r.g > 0);
  })));
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Statistiche" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Statistiche</h1>
      <p className="mb-6 text-slate-600">Classifiche dei marcatori e statistiche delle squadre, filtrabili per stagione, campionato e girone.</p>
      {G.length || S.length ? <Statistiche giocatori={G} squadre={S} /> : (
        <Section title="Statistiche 2026/27">
          <DatiMancanti titolo="Statistiche non ancora disponibili" testo={<>Migliori marcatori, presenze, punti e mete per i giocatori; vittorie, pareggi, sconfitte, punti, mete e bonus per le squadre. Compariranno con i primi dati verificati. Vedi la <Link href="/copertura/">copertura dei dati</Link>.</>} />
        </Section>
      )}
    </>
  );
}
