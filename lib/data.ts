import giocatoriJson from "@/data/giocatori.json";
import partiteJson from "@/data/partite.json";
import classificheJson from "@/data/classifiche.json";
import campionatiJson from "@/data/campionati.json";
import gironiJson from "@/data/gironi.json";
import squadreJson from "@/data/squadre.json";
import societaJson from "@/data/societa.json";
import fontiJson from "@/data/fonti.json";
import agenzieJson from "@/data/agenzie.json";
import coperturaJson from "@/data/copertura.json";

export const NR = "Dato non reperito";

export type Campionato = {
  id: string; slug: string; stagione: string; genere: string; livello: number; nome: string;
  organizzatore: string; formula: string; nSquadreFonte: string; gironiFonte: string; promozioni: string;
  stato: string; fonte: string; dataFonte: string; collaterale: boolean; squadre: string[]; gironi: string[];
};
export type Girone = { campionato: string; slug: string; nome: string; squadre: string[] };
export type Squadra = {
  codice: string; nome: string; genere: string; tipo: string; campionato: string; girone: string; gironeSlug: string;
  societa: string; statoUnione: string; idFase1: string;
  partecipazione: { stato: string; fonte: string; data: string }; noteFonte: string;
};
export type DatoFonte = { campo: string; valore: string; stato: string; fonte: string; file: string };
export type Societa = {
  codice: string; slug: string; nome: string; regione: string; statoUnione: string; note: string;
  scheda: Record<string, string> | null; datiFonti: DatoFonte[]; fileScheda: string | null; squadre: string[];
  correzioni: Record<string, string>[];
};

export const campionati = campionatiJson as Campionato[];
export const gironi = gironiJson as Girone[];
export const squadre = squadreJson as Squadra[];
export const societa = societaJson as Societa[];
export const fonti = fontiJson as { tipo: string; nome: string; url: string; uso: string }[];
export const agenzie = agenzieJson as Record<string, string>[];
export const copertura = coperturaJson as {
  aggiornato: string; campionati: number; societa: number; squadre: number; societaConScheda: number; loghi: number;
  statiDati: Record<string, number>; giocatori: number; partite: number; classifiche: number; mancanti: string[];
};

export const AGGIORNATO = copertura.aggiornato;
export const STAGIONE = "2026/27";

const byId = new Map(campionati.map((c) => [c.id, c]));
const sqByCode = new Map(squadre.map((s) => [s.codice, s]));
const socByCode = new Map(societa.map((s) => [s.codice, s]));

export const campionatiPrincipali = campionati.filter((c) => !c.collaterale);
export const getCampionato = (id: string) => byId.get(id)!;
export const getCampionatoBySlug = (slug: string) => campionati.find((c) => c.slug === slug);
export const getGironi = (campId: string) => gironi.filter((g) => g.campionato === campId);
export const getGirone = (campId: string, slug: string) => gironi.find((g) => g.campionato === campId && g.slug === slug);
export const getSquadra = (code: string) => sqByCode.get(code);
export const getSquadraBySlug = (slug: string) => sqByCode.get(slug.toUpperCase());
export const getSocieta = (code: string) => socByCode.get(code);
export const getSocietaBySlug = (slug: string) => socByCode.get(slug.toUpperCase());

export const squadraHref = (s: Squadra) => `/squadre/${s.codice.toLowerCase()}/`;
export const societaHref = (code: string) => `/societa/${code.toLowerCase()}/`;
export const campionatoHref = (c: Campionato) => `/campionati/${c.slug}/`;
export const gironeHref = (g: Girone) => `/campionati/${getCampionato(g.campionato).slug}/${g.slug}/`;

export function campo(s: Societa | undefined, k: string): string {
  const v = s?.scheda?.[k];
  if (!v || v.toLowerCase().startsWith("vedi ")) return NR;
  return v;
}

export function logoUrl(s: Societa | undefined): string | null {
  const v = s?.scheda?.["Logo (file sul sito ufficiale)"];
  return v && v.startsWith("http") ? v : null;
}

export function fonteDi(s: Societa | undefined, k: string): DatoFonte | undefined {
  return s?.datiFonti.find((d) => d.campo === k);
}

// Colori sociali: traduzione indicativa dei nomi dei colori, solo per gli accenti grafici.
const COLORI: [RegExp, string][] = [
  [/granata/, "#7a1f2b"], [/amaranto/, "#8b1c3b"], [/bordeaux/, "#6d1a36"], [/rosso|rossa/, "#c8102e"],
  [/celeste/, "#6cb4e4"], [/azzurr/, "#1f78c8"], [/blu|navy/, "#0b3a82"], [/verde/, "#0a7d3b"],
  [/giall/, "#f2c200"], [/oro/, "#c9a227"], [/arancio/, "#ef7d00"], [/viola/, "#5b2a86"],
  [/nero|nera/, "#151515"], [/grigio/, "#8a8f95"], [/bianc/, "#ffffff"],
];
export function coloriSociali(s: Societa | undefined): string[] {
  const t = campo(s, "Colori sociali").toLowerCase();
  if (t === NR.toLowerCase()) return [];
  const found: { i: number; c: string }[] = [];
  for (const [re, c] of COLORI) {
    const m = t.match(re);
    if (m && m.index !== undefined && !found.some((f) => f.c === c)) found.push({ i: m.index, c });
  }
  return found.sort((a, b) => a.i - b.i).map((f) => f.c);
}
export function accento(s: Societa | undefined): string {
  const cols = coloriSociali(s).filter((c) => c !== "#ffffff");
  return cols[0] ?? "#1d3557";
}

export const LIVELLO_ETICHETTA: Record<string, string> = {
  "M-ELITE": "1° livello", "M-A": "2° livello", "M-B": "3° livello", "M-C": "4° livello (regionale)",
  "F-ELITE": "1° livello", "F-A": "2° livello", "M-COPPA": "Coppa",
};

// ---------------------------------------------------------------------------
// Giocatori, partite, classifiche (Fase 3). I file sono vuoti finché la raccolta
// della Fase 2 non li riempie: le pagine mostrano allora "dati non ancora caricati".
// ---------------------------------------------------------------------------

export type Fonte = { stato: string; fonte: string; data?: string };

export type RigaStatistica = {
  stagione: string; campionato: string; squadra: string; presenze?: number; titolare?: number; minuti?: number;
  mete?: number; trasformazioni?: number; punizioni?: number; drop?: number; punti?: number; gialli?: number; rossi?: number; fonte?: string;
};
export type Giocatore = {
  id: string; nome: string; cognome: string; genere: string; dataNascita?: string; nazionalita?: string; ruolo?: string;
  altezza?: number; peso?: number; foto?: string; fotoFonte?: string; squadra?: string; maglia?: string; stagione: string;
  carriera: { stagione: string; squadra: string; campionato: string; paese?: string; fonte?: string }[];
  statistiche: RigaStatistica[];
  nazionali?: { selezione: string; stagione: string; presenze?: number; fonte?: string }[];
  valore?: null | { euro: number | null; affidabilita: "alta" | "media" | "bassa" | null; data: string; storico: { stagione: string; euro: number }[]; fattori: { fattore: string; effetto: string }[] };
  valoriReali?: { tipo: string; cifra: string; fonte: string; data?: string }[];
  biografia?: string; fonti: { campo: string; stato: string; fonte: string }[];
};
export type Evento = { tipo: "meta" | "trasformazione" | "punizione" | "drop" | "meta tecnica" | "giallo" | "rosso"; squadra: string; giocatore?: string; nome?: string; minuto?: number };
export type Partita = {
  id: string; stagione: string; campionato: string; girone: string; giornata: string; fase?: string;
  data?: string; ora?: string; casa: string; ospite: string; campo?: string;
  puntiCasa?: number | null; puntiOspite?: number | null; meteCasa?: number | null; meteOspite?: number | null;
  bonusCasa?: number | null; bonusOspite?: number | null; parziale?: string; arbitro?: string; eventi?: Evento[];
  stato: string; fonte: string; dataFonte?: string;
};
export type RigaClassifica = { squadra: string; g: number; v: number; n: number; p: number; pf: number; ps: number; mf?: number; ms?: number; bo?: number; bd?: number; penalita?: number; punti: number };
export type Classifica = { campionato: string; girone: string; stagione: string; tipo: "ufficiale" | "calcolata"; aggiornata: string; fonte: string; righe: RigaClassifica[]; note?: string };

export const giocatori = giocatoriJson as unknown as Giocatore[];
export const partite = partiteJson as unknown as Partita[];
const classificheUfficiali = classificheJson as unknown as Classifica[];

export const giocatoreHref = (g: Giocatore) => `/giocatori/${g.id.toLowerCase()}/`;
export const partitaHref = (p: Partita) => `/partite/${p.id.toLowerCase()}/`;
export const getGiocatore = (slug: string) => giocatori.find((g) => g.id.toLowerCase() === slug);
export const getPartita = (slug: string) => partite.find((p) => p.id.toLowerCase() === slug);
export const giocatoriDiSquadra = (sq: string, stagione = STAGIONE) => giocatori.filter((g) => g.squadra === sq && g.stagione === stagione);
export const partiteDi = (f: { campionato?: string; girone?: string; squadra?: string; stagione?: string }) =>
  partite.filter((p) => (!f.campionato || p.campionato === f.campionato) && (!f.girone || p.girone === f.girone) &&
    (!f.stagione || p.stagione === f.stagione) && (!f.squadra || p.casa === f.squadra || p.ospite === f.squadra))
    .sort((a, b) => (a.data ?? "").localeCompare(b.data ?? "") || a.giornata.localeCompare(b.giornata, "it", { numeric: true }));
export const giocata = (p: Partita) => typeof p.puntiCasa === "number" && typeof p.puntiOspite === "number";
export const stagioniDisponibili = () => [...new Set([STAGIONE, ...partite.map((p) => p.stagione), ...giocatori.map((g) => g.stagione)])].sort().reverse();

// Punti in classifica per il calcolo dai risultati: 4 vittoria, 2 pareggio, 0 sconfitta (regola FIR da confermare
// sul regolamento di ogni campionato). I punti bonus si usano solo se la fonte li riporta partita per partita.
export function risultatoAttendibile(p: Partita) {
  const s = p.stato.toLowerCase();
  return !s.startsWith("non verificato") && !s.includes("non reperito") && (s.includes("ufficiale") || s.includes("secondaria") || s.startsWith("verificato"));
}

export const PUNTI = { vittoria: 4, pareggio: 2, sconfitta: 0 };

export function calcolaClassifica(campionato: string, girone: string, stagione = STAGIONE): Classifica | null {
  // solo risultati da fonte ufficiale o secondaria attendibile
  const lista = partiteDi({ campionato, girone, stagione }).filter((p) => giocata(p) && risultatoAttendibile(p));
  if (!lista.length) return null;
  const squadreGirone = getGirone(campionato, girone)?.squadre ?? [];
  const t = new Map<string, RigaClassifica>();
  const riga = (s: string) => { if (!t.has(s)) t.set(s, { squadra: s, g: 0, v: 0, n: 0, p: 0, pf: 0, ps: 0, punti: 0 }); return t.get(s)!; };
  squadreGirone.forEach(riga);
  let bonusMancanti = false, meteMancanti = false;
  for (const p of lista) {
    const [c, o] = [riga(p.casa), riga(p.ospite)];
    const [pc, po] = [p.puntiCasa!, p.puntiOspite!];
    c.g++; o.g++; c.pf += pc; c.ps += po; o.pf += po; o.ps += pc;
    if (typeof p.meteCasa === "number" && typeof p.meteOspite === "number") { c.mf = (c.mf ?? 0) + p.meteCasa; c.ms = (c.ms ?? 0) + p.meteOspite; o.mf = (o.mf ?? 0) + p.meteOspite; o.ms = (o.ms ?? 0) + p.meteCasa; } else meteMancanti = true;
    if (pc > po) { c.v++; o.p++; c.punti += PUNTI.vittoria; } else if (pc < po) { o.v++; c.p++; o.punti += PUNTI.vittoria; } else { c.n++; o.n++; c.punti += PUNTI.pareggio; o.punti += PUNTI.pareggio; }
    if (typeof p.bonusCasa === "number" && typeof p.bonusOspite === "number") { c.punti += p.bonusCasa; o.punti += p.bonusOspite; c.bo = (c.bo ?? 0) + p.bonusCasa; o.bo = (o.bo ?? 0) + p.bonusOspite; } else bonusMancanti = true;
  }
  const righe = [...t.values()].sort((a, b) => b.punti - a.punti || (b.pf - b.ps) - (a.pf - a.ps) || b.pf - a.pf);
  const note = [bonusMancanti && "punti bonus non riportati dalla fonte per tutte le partite", meteMancanti && "mete non disponibili per tutte le partite"].filter(Boolean).join("; ");
  return { campionato, girone, stagione, tipo: "calcolata", aggiornata: AGGIORNATO, fonte: `Calcolata dal portale da ${lista.length} risultati da fonte ufficiale o secondaria attendibile`, righe, note: note || undefined };
}

export function getClassifica(campionato: string, girone: string, stagione = STAGIONE): Classifica | null {
  return classificheUfficiali.find((c) => c.campionato === campionato && c.girone === girone && c.stagione === stagione) ?? calcolaClassifica(campionato, girone, stagione);
}

export function nomeSquadra(code: string) { return getSquadra(code)?.nome ?? code; }
export function eta(dataNascita?: string): number | null {
  if (!dataNascita) return null;
  const [d, m, y] = dataNascita.includes("/") ? dataNascita.split("/").map(Number) : dataNascita.split("-").reverse().map(Number);
  if (!y) return null;
  const oggi = new Date(); let e = oggi.getFullYear() - y;
  if (oggi.getMonth() + 1 < m || (oggi.getMonth() + 1 === m && oggi.getDate() < d)) e--;
  return e;
}
export function formatEuro(n: number) { return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n); }
