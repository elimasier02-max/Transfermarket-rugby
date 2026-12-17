import Link from "next/link";
import { notFound } from "next/navigation";
import { accento, campionatoHref, campo, coloriSociali, getCampionato, getGirone, getSocieta, getSquadra, getSquadraBySlug, gironeHref, logoUrl, societaHref, squadraHref, squadre } from "@/lib/data";
import Logo from "@/components/Logo";
import TabellaPartite from "@/components/TabellaPartite";
import { eta, getClassifica, giocata, giocatoriDiSquadra, giocatoreHref, partiteDi } from "@/lib/data";
import { etichettaValore, totaliStagione } from "@/lib/giocatori";
import Colori from "@/components/Colori";
import { Breadcrumb, DatiMancanti, LinkEsterno, Section, StatoBadge, Valore } from "@/components/ui";

export function generateStaticParams() {
  return squadre.map((s) => ({ codice: s.codice.toLowerCase() }));
}

export async function generateMetadata({ params }: { params: Promise<{ codice: string }> }) {
  const s = getSquadraBySlug((await params).codice);
  return { title: s?.nome ?? "Squadra" };
}

export default async function PaginaSquadra({ params }: { params: Promise<{ codice: string }> }) {
  const s = getSquadraBySlug((await params).codice);
  if (!s) notFound();
  const soc = getSocieta(s.societa);
  const c = getCampionato(s.campionato);
  const g = getGirone(c.id, s.gironeSlug);
  const col = accento(soc);
  const rosa = giocatoriDiSquadra(s.codice, c.stagione).sort((a, b) => (a.ruolo ?? "").localeCompare(b.ruolo ?? "") || a.cognome.localeCompare(b.cognome));
  const pt = partiteDi({ squadra: s.codice, stagione: c.stagione });
  const riga = getClassifica(c.id, s.gironeSlug)?.righe.find((r) => r.squadra === s.codice);
  const giocate = pt.filter(giocata);
  const altre = (soc?.squadre ?? []).filter((x) => x !== s.codice).map((x) => getSquadra(x)!);
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Squadre", href: "/squadre/" }, { label: s.nome }]} />
      <header className="mb-6 overflow-hidden rounded-lg border border-line">
        <div className="h-1.5" style={{ background: col }} />
        <div className="flex flex-wrap items-center gap-5 p-5">
          <Logo src={logoUrl(soc)} nome={s.nome} size={88} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold">{s.nome}</h1>
            <p className="mt-1 text-sm text-slate-600">
              {s.tipo} · <Link href={campionatoHref(c)}>{c.nome}</Link>{g && <> · <Link href={gironeHref(g)}>{g.nome}</Link></>} · {c.stagione}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
              Società: {soc ? <Link href={societaHref(soc.codice)} style={{ color: col === "#151515" ? undefined : col }}>{soc.nome}</Link> : "—"}
              <Colori colori={coloriSociali(soc)} />
            </p>
          </div>
          <div className="text-right text-xs text-slate-500">Codice {s.codice}</div>
        </div>
      </header>

      <div className="grid gap-x-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section title={`Rosa ${c.stagione}${rosa.length ? ` (${rosa.length})` : ""}`}>
            {rosa.length ? (
              <div className="overflow-x-auto">
                <table className="dati">
                  <thead><tr><th>#</th><th>Giocatore</th><th>Ruolo</th><th className="text-right">Età</th><th>Naz.</th><th className="text-right">Pres.</th><th className="text-right">Punti</th><th className="text-right">Stima del portale</th></tr></thead>
                  <tbody>{rosa.map((g) => { const t = totaliStagione(g, c.stagione); return (
                    <tr key={g.id}><td className="text-slate-500">{g.maglia ?? ""}</td><td><Link href={giocatoreHref(g)} className="font-medium">{g.nome} {g.cognome}</Link></td><td className="text-slate-600">{g.ruolo ?? "—"}</td><td className="text-right tabular-nums">{eta(g.dataNascita) ?? "—"}</td><td className="text-slate-600">{g.nazionalita ?? "—"}</td><td className="text-right tabular-nums">{t.presenze ?? "—"}</td><td className="text-right tabular-nums">{t.punti ?? "—"}</td><td className="text-right text-sm">{etichettaValore(g)}</td></tr>
                  ); })}</tbody>
                </table>
              </div>
            ) : <DatiMancanti titolo="Rosa non ancora caricata" testo="La rosa 2026/27 comparirà quando sarà raccolta da fonti ufficiali (sito e social della società, comunicati). Non vengono riprese rose di stagioni precedenti." />}
          </Section>
          <Section title="Calendario e risultati">{pt.length ? <TabellaPartite lista={pt} raggruppa={false} /> : <DatiMancanti titolo="Calendario non ancora caricato" testo="Partite giocate e da giocare della squadra nella stagione." />}</Section>
          <Section title="Statistiche di squadra">
            {riga ? (
              <dl className="grid grid-cols-3 gap-4 text-center sm:grid-cols-6">
                {([["Giocate", riga.g], ["Vinte", riga.v], ["Pari", riga.n], ["Perse", riga.p], ["Punti fatti", riga.pf], ["Punti subiti", riga.ps], ["Differenza", riga.pf - riga.ps], ["Mete fatte", riga.mf ?? "—"], ["Mete subite", riga.ms ?? "—"], ["Bonus", riga.bo != null || riga.bd != null ? (riga.bo ?? 0) + (riga.bd ?? 0) : "—"], ["Punti classifica", riga.punti]] as [string, number | string][]).map(([k, v]) => (
                  <div key={k} className="rounded-md bg-soft p-2"><dd className="text-xl font-semibold tabular-nums">{v}</dd><dt className="text-xs text-slate-500">{k}</dt></div>
                ))}
              </dl>
            ) : <DatiMancanti titolo="Statistiche non disponibili" testo="Vittorie, pareggi, sconfitte, punti e mete saranno calcolati solo da risultati verificati." />}
            {riga && giocate.length > 0 && <p className="mt-2 text-xs text-slate-500">Da {giocate.length} partite con risultato verificato.</p>}
          </Section>
        </div>
        <div>
          <Section title="Informazioni">
            <dl className="space-y-2 text-sm">
              <div><dt className="text-slate-500">Città</dt><dd><Valore v={campo(soc, "Città")} /></dd></div>
              <div><dt className="text-slate-500">Regione</dt><dd><Valore v={soc?.regione ?? ""} /></dd></div>
              <div><dt className="text-slate-500">Campo di gioco</dt><dd><Valore v={campo(soc, "Impianto")} /></dd></div>
              <div><dt className="text-slate-500">Colori sociali</dt><dd><Valore v={campo(soc, "Colori sociali")} /></dd></div>
              <div><dt className="text-slate-500">Sito ufficiale</dt><dd><LinkEsterno href={campo(soc, "Sito ufficiale")} /></dd></div>
            </dl>
          </Section>
          <Section title="Partecipazione 2026/27">
            <p className="mb-2"><StatoBadge stato={s.partecipazione.stato} /></p>
            <p className="text-sm text-slate-600">Fonte: <LinkEsterno href={s.partecipazione.fonte} /> {s.partecipazione.data && `(${s.partecipazione.data})`}</p>
            {s.noteFonte && <p className="mt-2 text-xs text-slate-500">{s.noteFonte}</p>}
            {s.statoUnione !== "Squadra unica" && <p className="mt-2 text-xs text-amber-700">Collegamento alla società: {s.statoUnione.toLowerCase()}.</p>}
          </Section>
          {altre.length > 0 && (
            <Section title="Altre squadre della società">
              <ul className="space-y-1.5 text-sm">
                {altre.map((a) => <li key={a.codice}><Link href={squadraHref(a)}>{a.nome}</Link> <span className="text-slate-500">· {getCampionato(a.campionato).nome}</span></li>)}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </>
  );
}
