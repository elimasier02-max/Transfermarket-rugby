import Link from "next/link";
import { campionatiPrincipali, eta, getCampionato, getSquadra, giocatori, giocatoreHref, squadraHref, STAGIONE } from "@/lib/data";
import { etichettaValore, totaliStagione } from "@/lib/giocatori";
import FiltroGiocatori, { type RigaGiocatore } from "@/components/FiltroGiocatori";
import { Breadcrumb, DatiMancanti, Section } from "@/components/ui";

export const metadata = { title: "Giocatori" };

export default function Giocatori() {
  const righe: RigaGiocatore[] = giocatori.filter((g) => g.stagione === STAGIONE).map((g) => {
    const s = g.squadra ? getSquadra(g.squadra) : undefined;
    const t = totaliStagione(g, STAGIONE);
    return {
      id: g.id, nome: `${g.nome} ${g.cognome}`, href: giocatoreHref(g), ruolo: g.ruolo ?? "", eta: eta(g.dataNascita), nazionalita: g.nazionalita ?? "",
      squadra: s?.nome ?? "—", squadraHref: s ? squadraHref(s) : "/squadre/", campionato: s ? getCampionato(s.campionato).nome : "", genere: g.genere,
      valore: etichettaValore(g), presenze: t.presenze, punti: t.punti,
    };
  });
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Giocatori" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Giocatori {STAGIONE}</h1>
      <p className="mb-6 text-slate-600">Schede dei giocatori e delle giocatrici con dati verificabili. Il valore è sempre una stima del portale.</p>
      {righe.length ? <FiltroGiocatori righe={righe} campionati={campionatiPrincipali.map((c) => c.nome)} /> : (
        <Section title="Schede giocatori">
          <DatiMancanti titolo="Nessuna scheda giocatore ancora pubblicata" testo={<>Le rose della stagione 2026/27 sono in raccolta dalle fonti ufficiali e dalle pagine di agenzie e procuratori. Intanto puoi consultare le <Link href="/squadre/">squadre</Link>.</>} />
        </Section>
      )}
      <Section title="Come si calcola il valore di mercato">
        <p className="text-sm text-slate-600">Il valore è una <b>stima del portale</b>, calcolata con un modello trasparente (fattori, pesi e formula approvati il 16/12/2026), con indice di affidabilità e storico per stagione. Se una fonte attendibile riporta un dato economico reale, è mostrato separato dalla stima. Per chi ha dati troppo scarsi compare &quot;Dati insufficienti per la stima&quot;.</p>
      </Section>
    </>
  );
}
