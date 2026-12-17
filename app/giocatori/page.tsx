import Link from "next/link";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Giocatori" };

export default function Giocatori() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Giocatori" }]} />
      <h1 className="mb-6 text-2xl font-semibold">Giocatori</h1>
      <Section title="Schede giocatori">
        <DatiMancanti titolo="Nessuna scheda giocatore ancora pubblicata" testo={<>Le rose della stagione 2026/27 sono in raccolta dalle fonti ufficiali e dalle pagine di agenzie e procuratori. Ogni scheda avrà dati anagrafici, ruolo, statistiche per stagione e competizione, carriera e valore di mercato etichettato &quot;Stima del portale&quot;. Intanto puoi consultare le <Link href="/squadre/">squadre</Link>.</>} />
      </Section>
      <Section title="Valore di mercato">
        <p className="text-sm text-slate-600">Il valore di ogni giocatore sarà una <b>stima del portale</b>, calcolata con un modello trasparente (fattori, pesi e formula approvati il 16/12/2026), con indice di affidabilità e storico per stagione. Se una fonte attendibile riporta un dato economico reale, verrà mostrato separato dalla stima. Per chi ha dati troppo scarsi comparirà &quot;Dati insufficienti per la stima&quot;.</p>
      </Section>
    </>
  );
}
