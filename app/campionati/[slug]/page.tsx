import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { campionatiPrincipali, getCampionatoBySlug, getClassifica, getGironi, getSquadra, gironeHref, LIVELLO_ETICHETTA, partiteDi } from "@/lib/data";
import TabellaClassifica from "@/components/TabellaClassifica";
import TabellaSquadre from "@/components/TabellaSquadre";
import { Breadcrumb, DatiMancanti, LinkEsterno, Section, StatoBadge } from "@/components/ui";

export function generateStaticParams() {
  return campionatiPrincipali.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCampionatoBySlug((await params).slug);
  return { title: c?.nome ?? "Campionato" };
}

export default async function PaginaCampionato({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCampionatoBySlug((await params).slug);
  if (!c) notFound();
  const gir = getGironi(c.id);
  const info = [
    ["Denominazione", c.nome], ["Stagione", c.stagione], ["Genere", c.genere], ["Livello", LIVELLO_ETICHETTA[c.id]],
    ["Organizzazione", c.organizzatore], ["Federazione", "Federazione Italiana Rugby (FIR)"], ["Formula", c.formula],
    ["Promozioni e retrocessioni", c.promozioni || "Dato non reperito"],
  ];
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Campionati", href: "/campionati/" }, { label: c.nome }]} />
      <h1 className="text-2xl font-semibold">{c.nome} <span className="font-normal text-slate-500">{c.stagione}</span></h1>
      <p className="mb-6 mt-1 text-slate-600">{c.squadre.length} squadre in {gir.length} {gir.length === 1 ? "girone" : "gironi o fasi"}</p>

      <Section title="Scheda del campionato" right={<StatoBadge stato={c.stato} />}>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[200px_1fr]">
          {info.map(([k, v]) => (<Fragment key={k}><dt className="text-slate-500">{k}</dt><dd>{v}</dd></Fragment>))}
          <dt className="text-slate-500">Fonte</dt><dd><LinkEsterno href={c.fonte} /> {c.dataFonte && <span className="text-slate-500">({c.dataFonte})</span>}</dd>
        </dl>
      </Section>

      {gir.length > 1 && (
        <nav className="mb-6 flex flex-wrap gap-2">
          {gir.map((g) => <Link key={g.slug} href={gironeHref(g)} className="rounded-full border border-line px-3 py-1 text-sm hover:border-brand hover:no-underline">{g.nome} <span className="text-slate-400">({g.squadre.length})</span></Link>)}
        </nav>
      )}

      {gir.map((g) => (
        <Section key={g.slug} title={g.nome} right={<Link href={gironeHref(g)} className="text-sm">Calendario e classifica →</Link>}>
          {getClassifica(c.id, g.slug) ? <TabellaClassifica c={getClassifica(c.id, g.slug)!} compatta /> : <TabellaSquadre lista={g.squadre.map((x) => getSquadra(x)!)} />}
        </Section>
      ))}

      {partiteDi({ campionato: c.id, stagione: c.stagione }).length === 0 && (
        <div className="grid gap-x-6 md:grid-cols-2">
          <Section title="Calendario e risultati"><DatiMancanti titolo="Calendario non ancora caricato" testo="Giornate disputate e da disputare, playoff e fasi finali compariranno nelle pagine dei gironi dalle fonti ufficiali." /></Section>
          <Section title="Classifica"><DatiMancanti titolo="Classifica non ancora disponibile" testo="Verrà mostrata secondo i criteri ufficiali (punti, bonus, differenza punti) quando i risultati saranno verificati." /></Section>
        </div>
      )}
    </>
  );
}
