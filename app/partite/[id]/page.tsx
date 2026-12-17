import Link from "next/link";
import { notFound } from "next/navigation";
import { campionatoHref, getCampionato, getGirone, getPartita, getSquadra, gironeHref, giocata, giocatori, giocatoreHref, partite, squadraHref, type Evento } from "@/lib/data";
import { Breadcrumb, LinkEsterno, Section, StatoBadge } from "@/components/ui";

export function generateStaticParams() {
  return partite.length ? partite.map((p) => ({ id: p.id.toLowerCase() })) : [{ id: "nessuna" }];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const p = getPartita((await params).id);
  return { title: p ? `${getSquadra(p.casa)?.nome ?? p.casa} - ${getSquadra(p.ospite)?.nome ?? p.ospite}` : "Partita" };
}

const ETICHETTA: Record<string, string> = { meta: "Meta", trasformazione: "Trasformazione", punizione: "Punizione", drop: "Drop", "meta tecnica": "Meta tecnica", giallo: "Cartellino giallo", rosso: "Cartellino rosso" };

function NomeEvento({ e }: { e: Evento }) {
  const g = e.giocatore ? giocatori.find((x) => x.id === e.giocatore) : undefined;
  return g ? <Link href={giocatoreHref(g)}>{g.nome} {g.cognome}</Link> : <>{e.nome ?? "—"}</>;
}

export default async function PaginaPartita({ params }: { params: Promise<{ id: string }> }) {
  const p = getPartita((await params).id);
  if (!p) notFound();
  const c = getCampionato(p.campionato);
  const g = getGirone(p.campionato, p.girone);
  const [casa, ospite] = [getSquadra(p.casa), getSquadra(p.ospite)];
  const ev = (sq: string) => (p.eventi ?? []).filter((e) => e.squadra === sq).sort((a, b) => (a.minuto ?? 0) - (b.minuto ?? 0));
  const info: [string, string | undefined][] = [["Data", p.data], ["Orario", p.ora], ["Campo", p.campo], ["Giornata", p.giornata], ["Fase", p.fase], ["Parziale", p.parziale], ["Arbitro", p.arbitro]];
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Partite", href: "/partite/" }, { label: c.nome, href: campionatoHref(c) }, ...(g ? [{ label: g.nome, href: gironeHref(g) }] : [])]} />
      <section className="mb-6 rounded-lg border border-line p-6 text-center">
        <p className="text-sm text-slate-500">{c.nome} {p.stagione} · {g?.nome} · Giornata {p.giornata}</p>
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <p className="text-right text-lg font-semibold">{casa ? <Link href={squadraHref(casa)}>{casa.nome}</Link> : p.casa}</p>
          <p className="rounded-md bg-brand px-4 py-2 text-2xl font-semibold tabular-nums text-white">{giocata(p) ? `${p.puntiCasa} - ${p.puntiOspite}` : "–:–"}</p>
          <p className="text-left text-lg font-semibold">{ospite ? <Link href={squadraHref(ospite)}>{ospite.nome}</Link> : p.ospite}</p>
        </div>
        {giocata(p) && (p.meteCasa != null || p.bonusCasa != null) && (
          <p className="mt-2 text-sm text-slate-500">{p.meteCasa != null && `Mete ${p.meteCasa} - ${p.meteOspite}`}{p.bonusCasa != null && ` · Bonus ${p.bonusCasa} - ${p.bonusOspite}`}</p>
        )}
      </section>
      <div className="grid gap-x-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section title="Marcatori e cartellini">
            {(p.eventi ?? []).length ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {[p.casa, p.ospite].map((sq) => (
                  <ul key={sq} className="space-y-1 text-sm">
                    <li className="mb-1 font-semibold">{getSquadra(sq)?.nome ?? sq}</li>
                    {ev(sq).map((e, i) => <li key={i}><span className="tabular-nums text-slate-500">{e.minuto != null ? `${e.minuto}'` : "—"}</span> {ETICHETTA[e.tipo] ?? e.tipo}: <NomeEvento e={e} /></li>)}
                  </ul>
                ))}
              </div>
            ) : <p className="text-sm text-slate-500">Marcatori e cartellini non reperiti.</p>}
          </Section>
        </div>
        <div>
          <Section title="Dettagli">
            <dl className="space-y-1.5 text-sm">{info.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500">{k}</dt><dd className="text-right">{v || <span className="text-slate-400">Dato non reperito</span>}</dd></div>)}</dl>
          </Section>
          <Section title="Fonte">
            <p className="mb-2"><StatoBadge stato={p.stato} /></p>
            <p className="text-sm"><LinkEsterno href={p.fonte} /> {p.dataFonte && <span className="text-slate-500">({p.dataFonte})</span>}</p>
          </Section>
        </div>
      </div>
    </>
  );
}
