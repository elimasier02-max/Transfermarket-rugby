import { agenzie, fonti } from "@/lib/data";
import { Breadcrumb, LinkEsterno, Section } from "@/components/ui";

export const metadata = { title: "Fonti" };

export default function Fonti() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Fonti" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Fonti utilizzate</h1>
      <p className="mb-6 text-slate-600">Federazione, Comitati regionali e altre fonti da cui provengono campionati, gironi e squadre. Le fonti di ogni singolo dato sono nella scheda della società.</p>
      <Section title={`Fonti ufficiali e secondarie (${fonti.length})`}>
        <div className="overflow-x-auto">
          <table className="dati">
            <thead><tr><th>Tipo</th><th>Fonte</th><th>Uso</th></tr></thead>
            <tbody>{fonti.map((f, i) => <tr key={i}><td className="whitespace-nowrap text-slate-600">{f.tipo}</td><td>{f.url.startsWith("http") ? <LinkEsterno href={f.url}>{f.nome}</LinkEsterno> : f.nome}</td><td className="text-slate-600">{f.uso}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
      <Section title={`Procuratori e agenzie (${agenzie.length})`}>
        <div className="overflow-x-auto">
          <table className="dati">
            <thead><tr><th>Nome</th><th>Agenzia</th><th>Cosa sappiamo</th><th>Stato</th></tr></thead>
            <tbody>{agenzie.map((a, i) => <tr key={i}><td>{a["Nome"]}</td><td>{a["Agenzia"]}</td><td className="text-slate-600">{a["Cosa sappiamo"]}</td><td className="text-xs text-slate-500">{a["Stato verifica"]}</td></tr>)}</tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
