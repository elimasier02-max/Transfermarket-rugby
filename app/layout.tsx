import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { AGGIORNATO, STAGIONE } from "@/lib/data";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "TransferMarket Rugby – il database del rugby italiano", template: "%s · TransferMarket Rugby" },
  description: "Campionati, società, squadre e giocatori del rugby italiano seniores, maschile e femminile, con le fonti di ogni dato.",
};

const NAV = [
  ["Home", "/"], ["Campionati", "/campionati/"], ["Squadre", "/squadre/"], ["Giocatori", "/giocatori/"],
  ["Partite", "/partite/"], ["Classifiche", "/classifiche/"], ["Statistiche", "/statistiche/"],
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={inter.variable}>
      <body className="min-h-screen font-sans">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 text-ink hover:no-underline">
              <span className="flex h-8 w-8 items-center justify-center rounded bg-brand text-sm font-bold text-white">TR</span>
              <span className="text-lg font-semibold tracking-tight">TransferMarket Rugby</span>
            </Link>
            <form action="/ricerca/" className="order-last w-full sm:order-none sm:ml-auto sm:w-72">
              <label className="sr-only" htmlFor="q">Cerca</label>
              <input id="q" name="q" placeholder="Cerca squadre, società, campionati…"
                className="w-full rounded-md border border-line bg-soft px-3 py-2 text-sm outline-none focus:border-brand focus:bg-white" />
            </form>
          </div>
          <nav className="bg-brand">
            <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2">
              {NAV.map(([l, h]) => (
                <Link key={h} href={h} className="whitespace-nowrap px-3 py-2.5 text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white hover:no-underline">{l}</Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <footer className="mt-12 border-t border-line bg-soft">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-6 text-sm text-slate-500">
            <p>Stagione {STAGIONE} · dati aggiornati al {AGGIORNATO}. Ogni dato riporta fonte e stato di verifica.</p>
            <p className="flex gap-4"><Link href="/fonti/">Fonti</Link><Link href="/copertura/">Copertura dei dati</Link></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
