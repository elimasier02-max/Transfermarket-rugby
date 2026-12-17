import { campionatiPrincipali, copertura, societa } from "@/lib/data";
import { Breadcrumb, Section } from "@/components/ui";

export const metadata = { title: "Copertura dei dati" };

export default function Copertura() {
  const tot = Object.values(copertura.statiDati).reduce((a, b) => a + b, 0);
  const daVerificare = societa.filter((s) => s.statoUnione !== "Squadra unica").length;
  const righe = [
    ["Campionati individuati", copertura.campionati], ["Società censite", copertura.societa], ["Squadre censite", copertura.squadre],
    ["Società con scheda", copertura.societaConScheda], ["Loghi ufficiali reperiti", copertura.loghi],
    ["Giocatori con scheda", copertura.giocatori], ["Giocatori con valore stimato", 0], ["Partite con risultato", copertura.partite],
    ["Stagioni coperte", "2026/27 (solo composizione dei campionati); archivio dal 2015/16 da raccogliere"],
  ];
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Copertura dei dati" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Copertura dei dati</h1>
      <p className="mb-6 text-slate-600">Cosa c&apos;è nel database al {copertura.aggiornato} e cosa manca. Il portale non viene dichiarato completo finché mancano categorie o competizioni.</p>
      <Section title="Numeri">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[260px_1fr]">
          {righe.map(([k, v]) => <div key={k as string} className="contents"><dt className="text-slate-500">{k}</dt><dd className="font-medium tabular-nums">{v}</dd></div>)}
        </dl>
      </Section>
      <Section title="Squadre per campionato">
        <table className="dati"><thead><tr><th>Campionato</th><th>Squadre censite</th><th>Gironi / fasi</th><th>Squadre secondo la fonte</th></tr></thead>
          <tbody>{campionatiPrincipali.map((c) => <tr key={c.id}><td>{c.nome}</td><td className="tabular-nums">{c.squadre.length}</td><td className="tabular-nums">{c.gironi.length}</td><td className="text-slate-600">{c.nSquadreFonte}</td></tr>)}</tbody>
        </table>
      </Section>
      <Section title={`Stato dei dati delle schede società (${tot})`}>
        <div className="space-y-2">
          {Object.entries(copertura.statiDati).sort((a, b) => b[1] - a[1]).map(([k, v]) => (
            <div key={k} className="grid grid-cols-[180px_1fr_60px] items-center gap-3 text-sm">
              <span>{k}</span>
              <div className="h-3 rounded bg-soft"><div className="h-3 rounded bg-brand" style={{ width: `${(v / tot) * 100}%` }} /></div>
              <span className="text-right tabular-nums">{v}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Cosa manca">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {copertura.mancanti.map((m) => <li key={m}>{m}</li>)}
          <li>{daVerificare} società con collegamenti squadra → società ancora da verificare</li>
        </ul>
      </Section>
    </>
  );
}
