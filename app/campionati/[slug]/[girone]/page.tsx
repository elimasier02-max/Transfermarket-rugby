import { notFound } from "next/navigation";
import { campionatiPrincipali, campionatoHref, getCampionatoBySlug, getGirone, getGironi, getSquadra } from "@/lib/data";
import TabellaSquadre from "@/components/TabellaSquadre";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export function generateStaticParams() {
  return campionatiPrincipali.flatMap((c) => getGironi(c.id).map((g) => ({ slug: c.slug, girone: g.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; girone: string }> }) {
  const p = await params;
  const c = getCampionatoBySlug(p.slug);
  const g = c && getGirone(c.id, p.girone);
  return { title: c && g ? `${c.nome} · ${g.nome}` : "Girone" };
}

export default async function PaginaGirone({ params }: { params: Promise<{ slug: string; girone: string }> }) {
  const p = await params;
  const c = getCampionatoBySlug(p.slug);
  const g = c && getGirone(c.id, p.girone);
  if (!c || !g) notFound();
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Campionati", href: "/campionati/" }, { label: c.nome, href: campionatoHref(c) }, { label: g.nome }]} />
      <h1 className="text-2xl font-semibold">{g.nome}</h1>
      <p className="mb-6 mt-1 text-slate-600">{c.nome} {c.stagione} · {g.squadre.length} squadre</p>
      <Section title="Squadre"><TabellaSquadre lista={g.squadre.map((x) => getSquadra(x)!)} /></Section>
      <div className="grid gap-x-6 md:grid-cols-2">
        <Section title="Giornate"><DatiMancanti titolo="Calendario non ancora caricato" testo="Ogni giornata sarà consultabile singolarmente, con risultati e partite da disputare." /></Section>
        <Section title="Classifica del girone"><DatiMancanti titolo="Classifica non ancora disponibile" testo="Comparirà quando i risultati del girone saranno verificati." /></Section>
      </div>
    </>
  );
}
