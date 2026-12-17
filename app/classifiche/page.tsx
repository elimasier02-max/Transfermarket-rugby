import Link from "next/link";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Classifiche" };

export default function Pagina() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Classifiche" }]} />
      <h1 className="mb-6 text-2xl font-semibold">Classifiche</h1>
      <Section title="Classifiche 2026/27">
        <DatiMancanti titolo="Classifiche non ancora disponibili" testo={<>Verranno pubblicate le classifiche ufficiali, o calcolate da risultati verificati secondo i criteri della competizione (punti, bonus, differenza punti), per ogni girone e stagione dal 2015/16. Vedi la <Link href="/copertura/">copertura dei dati</Link>.</>} />
      </Section>
    </>
  );
}
