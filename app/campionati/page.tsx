import Link from "next/link";
import { campionati, campionatoHref, LIVELLO_ETICHETTA, STAGIONE } from "@/lib/data";
import { Breadcrumb, StatoBadge } from "@/components/ui";

export const metadata = { title: "Campionati" };

export default function Campionati() {
  return (
    <>
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Campionati" }]} />
      <h1 className="mb-1 text-2xl font-semibold">Campionati {STAGIONE}</h1>
      <p className="mb-6 text-slate-600">I campionati seniores italiani, maschili e femminili, con formula, gironi e squadre.</p>
      {(["Maschile", "Femminile"] as const).map((g) => (
        <div key={g} className="mb-8">
          <h2 className="mb-3 text-lg font-semibold">{g}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {campionati.filter((c) => c.genere === g).sort((a, b) => a.livello - b.livello || Number(a.collaterale) - Number(b.collaterale)).map((c) => (
              <div key={c.id} className="rounded-lg border border-line p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {c.collaterale ? <span className="font-semibold">{c.nome}</span> : <Link href={campionatoHref(c)} className="font-semibold">{c.nome}</Link>}
                    <p className="text-xs text-slate-500">{LIVELLO_ETICHETTA[c.id]} · {c.organizzatore}</p>
                  </div>
                  <StatoBadge stato={c.stato} />
                </div>
                <p className="mt-2 text-sm text-slate-600">{c.formula}</p>
                {c.collaterale
                  ? <p className="mt-2 text-xs text-slate-500">Competizione collaterale: squadre non ancora collegate.</p>
                  : <p className="mt-2 text-sm"><b className="tabular-nums">{c.squadre.length}</b> squadre censite · <b>{c.gironi.length}</b> {c.gironi.length === 1 ? "girone" : "gironi / fasi"}</p>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
