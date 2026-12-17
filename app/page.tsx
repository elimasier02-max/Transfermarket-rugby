import Link from "next/link";
import { campionatiPrincipali, campionatoHref, copertura, getCampionato, getSquadra, getSocieta, logoUrl, squadraHref, LIVELLO_ETICHETTA, STAGIONE } from "@/lib/data";
import Logo from "@/components/Logo";
import { DatiMancanti, Section } from "@/components/ui";

function BloccoGenere({ genere }: { genere: "Maschile" | "Femminile" }) {
  const lista = campionatiPrincipali.filter((c) => c.genere === genere).sort((a, b) => a.livello - b.livello);
  return (
    <Section title={`Rugby ${genere.toLowerCase()}`}>
      <ul className="divide-y divide-line">
        {lista.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-4 py-2.5">
            <div>
              <Link href={campionatoHref(c)} className="font-medium">{c.nome}</Link>
              <p className="text-xs text-slate-500">{LIVELLO_ETICHETTA[c.id]} · {c.gironi.length} {c.gironi.length === 1 ? "girone" : "gironi"}</p>
            </div>
            <span className="text-sm tabular-nums text-slate-600">{c.squadre.length} squadre</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default function Home() {
  const elite = getCampionato("M-ELITE");
  const eliteF = getCampionato("F-ELITE");
  const numeri = [
    [copertura.campionati, "campionati"], [copertura.squadre, "squadre"], [copertura.societa, "società"], [copertura.loghi, "loghi ufficiali"],
  ];
  return (
    <>
      <section className="mb-8 rounded-lg bg-brand px-6 py-8 text-white">
        <p className="text-sm text-white/70">Stagione {STAGIONE}</p>
        <h1 className="mt-1 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">Il database del rugby italiano, dalla Serie A Elite alla Serie C</h1>
        <p className="mt-3 max-w-2xl text-white/80">Campionati, gironi, società e squadre maschili e femminili. Ogni dato ha la sua fonte e il suo stato di verifica.</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {numeri.map(([n, l]) => (
            <div key={l as string}><dt className="text-3xl font-semibold tabular-nums">{n}</dt><dd className="text-sm text-white/70">{l}</dd></div>
          ))}
        </dl>
      </section>

      <div className="grid gap-x-6 md:grid-cols-2">
        <BloccoGenere genere="Maschile" />
        <BloccoGenere genere="Femminile" />
      </div>

      <div className="grid gap-x-6 md:grid-cols-2">
        <Section title="Ultimi risultati">
          <DatiMancanti titolo="Risultati non ancora caricati" testo="Calendari e risultati della stagione 2026/27 sono in raccolta. Appariranno qui solo quelli verificati." />
        </Section>
        <Section title="Prossime partite">
          <DatiMancanti titolo="Calendari non ancora caricati" testo="Le giornate da disputare compariranno quando i calendari ufficiali saranno nel database." />
        </Section>
      </div>

      {[elite, eliteF].map((c) => (
        <Section key={c.id} title={`Squadre in evidenza · ${c.nome}`} right={<Link href={campionatoHref(c)} className="text-sm">Tutto il campionato →</Link>}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {c.squadre.map((code) => {
              const s = getSquadra(code)!;
              const soc = getSocieta(s.societa);
              return (
                <Link key={code} href={squadraHref(s)} className="flex items-center gap-3 rounded-md border border-line p-3 text-ink hover:border-brand hover:no-underline">
                  <Logo src={logoUrl(soc)} nome={s.nome} size={36} />
                  <span className="text-sm font-medium leading-snug">{s.nome}</span>
                </Link>
              );
            })}
          </div>
        </Section>
      ))}

      <Section title="Classifiche">
        <DatiMancanti titolo="Classifiche non ancora disponibili" testo={<>Verranno pubblicate solo le classifiche ufficiali o calcolate da risultati verificati. Intanto puoi consultare la <Link href="/copertura/">copertura dei dati</Link>.</>} />
      </Section>
    </>
  );
}
