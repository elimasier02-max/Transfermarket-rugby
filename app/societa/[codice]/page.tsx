import Link from "next/link";
import { notFound } from "next/navigation";
import { accento, campo, coloriSociali, fonteDi, getCampionato, getSocietaBySlug, getSquadra, logoUrl, NR, societa, squadraHref } from "@/lib/data";
import Logo from "@/components/Logo";
import Colori from "@/components/Colori";
import { Breadcrumb, LinkEsterno, Section, StatoBadge, Valore } from "@/components/ui";

export function generateStaticParams() {
  return societa.map((s) => ({ codice: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ codice: string }> }) {
  const s = getSocietaBySlug((await params).codice);
  return { title: s?.nome ?? "Società" };
}

// Se la scheda ha un valore ma il foglio delle fonti non lo documenta, il dato è "Non verificato".
function statoCampo(s: NonNullable<ReturnType<typeof getSocietaBySlug>>, k: string) {
  const f = fonteDi(s, k);
  if (!f || f.valore !== campo(s, k) || /non reperito/i.test(f.stato)) return "Non verificato";
  return f.stato;
}

const CAMPI_SCHEDA = ["Ragione sociale", "Città", "Provincia", "Regione", "Anno di fondazione", "Colori sociali", "Impianto", "Sede / indirizzo", "Partita IVA"];
const SOCIAL = ["Sito ufficiale", "Instagram", "Facebook"];

function AltriCanali({ v }: { v: string }) {
  if (!v || v === NR) return <Valore v={NR} />;
  return (
    <ul className="space-y-1">
      {v.split(";").map((p) => p.trim()).filter(Boolean).map((p) => {
        const m = p.match(/^(.*?)(https?:\/\/\S+)/);
        return <li key={p}>{m ? <>{m[1].trim()} <LinkEsterno href={m[2]} /></> : p}</li>;
      })}
    </ul>
  );
}

export default async function PaginaSocieta({ params }: { params: Promise<{ codice: string }> }) {
  const s = getSocietaBySlug((await params).codice);
  if (!s) notFound();
  const col = accento(s);
  const sq = s.squadre.map((x) => getSquadra(x)!);
  const conteggio = s.datiFonti.reduce<Record<string, number>>((acc, d) => { acc[d.stato] = (acc[d.stato] ?? 0) + 1; return acc; }, {});
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Squadre", href: "/squadre/" }, { label: s.nome }]} />
      <header className="mb-6 overflow-hidden rounded-lg border border-line">
        <div className="h-1.5" style={{ background: col }} />
        <div className="flex flex-wrap items-center gap-5 p-5">
          <Logo src={logoUrl(s)} nome={s.nome} size={96} />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-500">Società · {s.codice}</p>
            <h1 className="text-2xl font-semibold">{s.nome}</h1>
            <p className="mt-1 text-sm text-slate-600"><Valore v={campo(s, "Ragione sociale")} /></p>
            <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">{campo(s, "Città") !== NR && campo(s, "Città")}{s.regione !== NR && ` · ${s.regione}`} <Colori colori={coloriSociali(s)} /></p>
          </div>
        </div>
      </header>

      <div className="grid gap-x-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section title="Squadre della società">
            <ul className="divide-y divide-line">
              {sq.map((q) => (
                <li key={q.codice} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div><Link href={squadraHref(q)} className="font-medium">{q.nome}</Link><p className="text-xs text-slate-500">{q.tipo}</p></div>
                  <span className="text-sm text-slate-600">{getCampionato(q.campionato).nome} · {q.girone}</span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Scheda">
            {s.scheda ? (
              <dl className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[170px_1fr]">
                {CAMPI_SCHEDA.filter((k) => s.scheda && k in s.scheda).map((k) => (
                  <div key={k} className="contents">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="flex flex-wrap items-start gap-2"><span><Valore v={campo(s, k)} /></span>{campo(s, k) !== NR && <StatoBadge stato={statoCampo(s, k)} />}</dd>
                  </div>
                ))}
                {s.scheda["Note"] && s.scheda["Note"] !== NR && (<><dt className="text-slate-500">Note</dt><dd className="text-slate-600">{s.scheda["Note"]}</dd></>)}
              </dl>
            ) : <p className="text-sm text-slate-500">Scheda non ancora compilata.</p>}
          </Section>
          {s.correzioni.length > 0 && (
            <Section title="Chiarimenti e verifiche">
              <ul className="space-y-3 text-sm">
                {s.correzioni.map((c, i) => (
                  <li key={i}><p>{c["Correzione / esito"]}</p><p className="text-xs text-slate-500">Fonte: {c["Fonte"]} · {c["Stato"]}</p></li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="Fonti dei dati" right={<span className="text-xs text-slate-500">{Object.entries(conteggio).map(([k, v]) => `${v} ${k.toLowerCase()}`).join(" · ")}</span>}>
            <div className="overflow-x-auto">
              <table className="dati">
                <thead><tr><th>Dato</th><th>Stato</th><th>Fonte</th></tr></thead>
                <tbody>
                  {s.datiFonti.map((d) => (
                    <tr key={d.campo}><td className="whitespace-nowrap">{d.campo}</td><td><StatoBadge stato={d.stato} /></td><td className="text-slate-600">{d.fonte || "—"}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {s.fileScheda && <p className="mt-3 text-xs text-slate-500">Raccolta: {s.fileScheda}.</p>}
          </Section>
        </div>
        <div>
          <Section title="Canali ufficiali">
            <dl className="space-y-2.5 text-sm">
              {SOCIAL.map((k) => <div key={k}><dt className="text-slate-500">{k}</dt><dd><LinkEsterno href={campo(s, k)} /></dd></div>)}
              <div><dt className="text-slate-500">Altri canali</dt><dd><AltriCanali v={campo(s, "Altri canali")} /></dd></div>
            </dl>
          </Section>
          <Section title="Logo">
            <div className="flex items-center gap-3">
              <Logo src={logoUrl(s)} nome={s.nome} size={64} />
              <p className="text-xs text-slate-500">{logoUrl(s) ? "File originale pubblicato sul sito ufficiale della società." : "Logo ufficiale non reperito."}</p>
            </div>
          </Section>
          {s.statoUnione !== "Squadra unica" && (
            <Section title="Da verificare"><p className="text-sm text-amber-800">Il collegamento tra le squadre e questa società è segnato come &quot;{s.statoUnione.toLowerCase()}&quot;.</p></Section>
          )}
        </div>
      </div>
    </>
  );
}
