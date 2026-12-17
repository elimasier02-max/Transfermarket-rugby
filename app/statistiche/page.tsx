import Link from "next/link";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Statistiche" };

export default function Pagina() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Statistiche" }]} />
      <h1 className="mb-6 text-2xl font-semibold">Statistiche</h1>
      <Section title="Statistiche 2026/27">
        <DatiMancanti titolo="Statistiche non ancora disponibili" testo={<>Migliori marcatori, presenze, punti e mete per i giocatori; vittorie, pareggi, sconfitte, punti, mete e bonus per le squadre. Con filtri per campionato, girone e stagione. Statistiche su dati incompleti verranno segnalate. Vedi la <Link href="/copertura/">copertura dei dati</Link>.</>} />
      </Section>
    </>
  );
}
