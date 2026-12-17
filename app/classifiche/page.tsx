import Link from "next/link";
import { campionatiPrincipali, campionatoHref, getClassifica, getGironi, gironeHref, STAGIONE } from "@/lib/data";
import TabellaClassifica from "@/components/TabellaClassifica";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Classifiche" };

export default function Classifiche() {
  const blocchi = campionatiPrincipali.flatMap((c) => getGironi(c.id).map((g) => ({ c, g, cl: getClassifica(c.id, g.slug, STAGIONE) }))).filter((b) => b.cl);
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Classifiche" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Classifiche {STAGIONE}</h1>
      <p className="mb-6 text-slate-600">Classifiche ufficiali quando pubblicate; altrimenti calcolate dal portale dai soli risultati verificati, e segnalate come tali.</p>
      {blocchi.length ? blocchi.map(({ c, g, cl }) => (
        <Section key={`${c.id}-${g.slug}`} title={`${c.nome} · ${g.nome}`} right={<Link href={gironeHref(g)} className="text-sm">Girone →</Link>}>
          <TabellaClassifica c={cl!} />
        </Section>
      )) : (
        <Section title="Classifiche">
          <DatiMancanti titolo="Classifiche non ancora disponibili" testo={<>Compariranno quando saranno caricati classifiche ufficiali o risultati verificati. Vedi i <Link href="/campionati/">campionati</Link> e la <Link href="/copertura/">copertura dei dati</Link>.</>} />
        </Section>
      )}
      <p className="text-xs text-slate-500">Nel calcolo: 4 punti per la vittoria, 2 per il pareggio, punti bonus solo se riportati dalla fonte per ogni partita. Ordine: punti, differenza punti, punti fatti. I criteri ufficiali di ogni campionato prevalgono: <Link href={campionatoHref(campionatiPrincipali[0])}>vedi la scheda del campionato</Link>.</p>
    </>
  );
}
