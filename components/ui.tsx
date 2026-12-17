import Link from "next/link";
import { NR } from "@/lib/data";

export function Section({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="mb-8 rounded-lg border border-line bg-white">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {right}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="mb-4 text-sm text-slate-500" aria-label="Percorso">
      {items.map((it, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5">›</span>}
          {it.href ? <Link href={it.href}>{it.label}</Link> : <span className="text-slate-700">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

const STATO_STILE: Record<string, string> = {
  verificato: "bg-emerald-50 text-emerald-800 border-emerald-200",
  secondaria: "bg-sky-50 text-sky-800 border-sky-200",
  nonverificato: "bg-amber-50 text-amber-800 border-amber-200",
  nonreperito: "bg-slate-100 text-slate-500 border-slate-200",
};
export function statoClasse(stato: string) {
  const s = stato.toLowerCase();
  if (s.startsWith("non verificato") || s.includes("da verificare")) return "nonverificato";
  if (s.includes("non reperito") || s.includes("non disponibile") || s === "") return "nonreperito";
  if (s.includes("secondaria")) return "secondaria";
  if (s.includes("ufficiale") || s.startsWith("verificato")) return "verificato";
  return "nonverificato";
}
const STATO_LABEL: Record<string, string> = {
  verificato: "Fonte ufficiale", secondaria: "Fonte secondaria", nonverificato: "Non verificato", nonreperito: "Non reperito",
};
export function StatoBadge({ stato }: { stato: string }) {
  const k = statoClasse(stato);
  return <span className={`inline-block whitespace-nowrap rounded border px-1.5 py-0.5 text-[11px] font-medium ${STATO_STILE[k]}`} title={stato}>{STATO_LABEL[k]}</span>;
}

export function Valore({ v }: { v: string }) {
  if (!v || v === NR) return <span className="text-slate-400">{NR}</span>;
  return <>{v}</>;
}

export function LinkEsterno({ href, children }: { href: string; children?: React.ReactNode }) {
  if (!href || !href.startsWith("http")) return <Valore v={href} />;
  return <a href={href} target="_blank" rel="noopener noreferrer" className="break-all">{children ?? href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>;
}

export function DatiMancanti({ titolo, testo }: { titolo: string; testo: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-slate-300 bg-soft px-4 py-6 text-center">
      <p className="font-medium text-slate-700">{titolo}</p>
      <p className="mx-auto mt-1 max-w-xl text-sm text-slate-500">{testo}</p>
    </div>
  );
}

export function Pill({ children, color }: { children: React.ReactNode; color?: string }) {
  return <span className="inline-block rounded-full border border-line bg-soft px-2 py-0.5 text-xs text-slate-600" style={color ? { borderColor: color } : undefined}>{children}</span>;
}
