import Link from "next/link";
import { notFound } from "next/navigation";
import { accento, campionatoHref, campo, coloriSociali, getCampionato, getGirone, getSocieta, getSquadra, getSquadraBySlug, gironeHref, logoUrl, societaHref, squadraHref, squadre } from "@/lib/data";
import Logo from "@/components/Logo";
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
          <Section title="Rosa"><DatiMancanti titolo="Rosa non ancora caricata" testo="La rosa 2026/27 comparirà quando sarà raccolta da fonti ufficiali (sito e social della società, comunicati). Non vengono riprese rose di stagioni precedenti." /></Section>
          <Section title="Calendario e risultati"><DatiMancanti titolo="Calendario non ancora caricato" testo="Partite giocate e da giocare della squadra nella stagione." /></Section>
          <Section title="Statistiche di squadra"><DatiMancanti titolo="Statistiche non disponibili" testo="Vittorie, pareggi, sconfitte, punti e mete saranno calcolati solo da risultati verificati." /></Section>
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
