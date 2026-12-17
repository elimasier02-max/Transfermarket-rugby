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
