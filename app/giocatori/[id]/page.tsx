import Link from "next/link";
import { notFound } from "next/navigation";
import { eta, formatEuro, getCampionato, getGiocatore, getSquadra, giocatori, nomeSquadra, squadraHref, NR } from "@/lib/data";
import { etichettaValore } from "@/lib/giocatori";
import FotoGiocatore from "@/components/FotoGiocatore";
import { Breadcrumb, LinkEsterno, Section, StatoBadge, Valore } from "@/components/ui";

export function generateStaticParams() {
  // l'export statico richiede almeno un percorso: senza giocatori si genera solo la pagina "non trovata"
  return giocatori.length ? giocatori.map((g) => ({ id: g.id.toLowerCase() })) : [{ id: "nessuno" }];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const g = getGiocatore((await params).id);
  return { title: g ? `${g.nome} ${g.cognome}` : "Giocatore" };
}

const nomeCamp = (id: string) => { try { return getCampionato(id).nome; } catch { return id; } };

export default async function PaginaGiocatore({ params }: { params: Promise<{ id: string }> }) {
  const g = getGiocatore((await params).id);
  if (!g) notFound();
  const sq = g.squadra ? getSquadra(g.squadra) : undefined;
  const nome = `${g.nome} ${g.cognome}`;
  const e = eta(g.dataNascita);
  const anag: [string, string][] = [
    ["Data di nascita", g.dataNascita ? `${g.dataNascita}${e !== null ? ` (${e} anni)` : ""}` : NR], ["Nazionalità sportiva", g.nazionalita ?? NR], ["Ruolo", g.ruolo ?? NR],
    ["Altezza", g.altezza ? `${g.altezza} cm` : NR], ["Peso", g.peso ? `${g.peso} kg` : NR], ["Numero di maglia", g.maglia ?? NR],
  ];
  const stat = [...g.statistiche].sort((a, b) => b.stagione.localeCompare(a.stagione));
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Giocatori", href: "/giocatori/" }, { label: nome }]} />
      <header className="mb-6 flex flex-wrap gap-5 rounded-lg border border-line p-5">
        <FotoGiocatore src={g.foto} nome={nome} size={110} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold">{nome}</h1>
          <p className="mt-1 text-slate-600">{g.ruolo ?? "Ruolo non reperito"}{sq && <> · <Link href={squadraHref(sq)}>{sq.nome}</Link> · {getCampionato(sq.campionato).nome}</>} · {g.stagione}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
            {anag.map(([k, v]) => <div key={k}><dt className="text-slate-500">{k}</dt><dd><Valore v={v} /></dd></div>)}
          </dl>
        </div>
        <div className="w-full rounded-md bg-soft p-4 sm:w-56">
          <p className="text-xs text-slate-500">Valore di mercato</p>
          <p className={`font-semibold tabular-nums ${g.valore?.euro ? "text-2xl" : "text-base"}`}>{etichettaValore(g)}</p>
          <p className="text-xs font-medium text-slate-600">Stima del portale</p>
          {g.valore && <p className="mt-1 text-xs text-slate-500">Affidabilità {g.valore.affidabilita ?? "—"} · aggiornato al {g.valore.data}</p>}
        </div>
      </header>

      <div className="grid gap-x-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section title="Statistiche per stagione e competizione">
            {stat.length ? (
              <div className="overflow-x-auto">
                <table className="dati">
                  <thead><tr><th>Stagione</th><th>Competizione</th><th>Squadra</th><th className="text-right">Pres.</th><th className="text-right">Tit.</th><th className="text-right">Mete</th><th className="text-right">Tr.</th><th className="text-right">Pun.</th><th className="text-right">Drop</th><th className="text-right">Punti</th><th className="text-right">G/R</th></tr></thead>
                  <tbody className="tabular-nums">
                    {stat.map((s, i) => (
                      <tr key={i}>
                        <td>{s.stagione}</td><td>{nomeCamp(s.campionato)}</td><td>{nomeSquadra(s.squadra)}</td>
                        {[s.presenze, s.titolare, s.mete, s.trasformazioni, s.punizioni, s.drop, s.punti].map((v, j) => <td key={j} className="text-right">{v ?? "—"}</td>)}
                        <td className="text-right">{s.gialli ?? "—"}/{s.rossi ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-sm text-slate-500">Statistiche non disponibili.</p>}
          </Section>
          <Section title="Carriera">
            {g.carriera.length ? (
              <table className="dati"><thead><tr><th>Stagione</th><th>Squadra</th><th>Campionato</th><th>Paese</th></tr></thead>
                <tbody>{[...g.carriera].sort((a, b) => b.stagione.localeCompare(a.stagione)).map((c, i) => <tr key={i}><td>{c.stagione}</td><td>{c.squadra}</td><td>{c.campionato}</td><td>{c.paese || "Italia"}</td></tr>)}</tbody>
              </table>
            ) : <p className="text-sm text-slate-500">Carriera non reperita.</p>}
          </Section>
          {g.biografia && <Section title="Biografia sportiva"><p className="text-sm text-slate-700">{g.biografia}</p></Section>}
        </div>
        <div>
          {g.valore && (
            <Section title="Andamento della stima">
              <ul className="space-y-1 text-sm tabular-nums">{g.valore.storico.map((s) => <li key={s.stagione} className="flex justify-between"><span>{s.stagione}</span><span>{formatEuro(s.euro)}</span></li>)}</ul>
              {g.valore.fattori.length > 0 && <ul className="mt-3 space-y-1 text-xs text-slate-600">{g.valore.fattori.map((f) => <li key={f.fattore}>{f.effetto === "su" ? "▲" : "▼"} {f.fattore}</li>)}</ul>}
            </Section>
          )}
          {g.valoriReali && g.valoriReali.length > 0 && (
            <Section title="Dati economici reali">
              <ul className="space-y-2 text-sm">{g.valoriReali.map((v, i) => <li key={i}><b>{v.tipo}:</b> {v.cifra}<p className="text-xs text-slate-500">Fonte: {v.fonte}{v.data && ` (${v.data})`}</p></li>)}</ul>
            </Section>
          )}
          {g.nazionali && g.nazionali.length > 0 && (
            <Section title="Nazionali e selezioni">
              <ul className="space-y-1 text-sm">{g.nazionali.map((n, i) => <li key={i}>{n.selezione} · {n.stagione}{n.presenze != null && ` · ${n.presenze} presenze`}</li>)}</ul>
            </Section>
          )}
          <Section title="Fonti">
            <ul className="space-y-2 text-sm">{g.fonti.map((f, i) => <li key={i} className="flex flex-wrap items-center gap-2"><StatoBadge stato={f.stato} /> <LinkEsterno href={f.fonte} /></li>)}</ul>
            {g.fotoFonte && <p className="mt-2 text-xs text-slate-500">Foto: {g.fotoFonte}</p>}
          </Section>
        </div>
      </div>
    </>
  );
}
