import { formatEuro, type Giocatore } from "./data";

export function etichettaValore(g: Giocatore): string {
  if (!g.valore) return "Non ancora calcolato";
  if (g.valore.euro === null) return "Dati insufficienti per la stima";
  return formatEuro(g.valore.euro);
}
export function totaliStagione(g: Giocatore, stagione: string) {
  const r = g.statistiche.filter((s) => s.stagione === stagione);
  if (!r.length) return { presenze: null, punti: null, mete: null };
  const sum = (k: "presenze" | "punti" | "mete") => r.reduce((a, s) => a + (s[k] ?? 0), 0);
  return { presenze: sum("presenze"), punti: sum("punti"), mete: sum("mete") };
}
