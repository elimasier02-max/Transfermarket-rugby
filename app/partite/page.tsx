import Link from "next/link";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Partite" };

export default function Pagina() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Partite" }]} />
      <h1 className="mb-6 text-2xl font-semibold">Partite</h1>
      <Section title="Partite 2026/27">
        <DatiMancanti titolo="Calendari e risultati non ancora caricati" testo={<>Ogni partita avrà squadre, data, orario, campo, giornata, risultato, marcatori, mete, cartellini e arbitro quando disponibili, organizzata per campionato, girone, giornata, stagione e squadra. Vedi la <Link href="/copertura/">copertura dei dati</Link>.</>} />
      </Section>
    </>
  );
}
