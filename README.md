# TransferMarket Rugby – portale (Fase 3)

Portale sul rugby italiano seniores, maschile e femminile. Stack approvato il 16/12/2026:
Next.js + TypeScript + Tailwind, PostgreSQL su Supabase (dalla prossima iterazione), script Python per i dati, hosting Vercel.

## Avvio

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # sito statico completo nella cartella out/
```

## Dati

I dati arrivano dai Google Sheet delle Fasi 1 e 2 (cartella Drive "PROGETTO MATTE + ELIO"),
esportati in `.xlsx` nella cartella `fonti-xlsx/`. Per aggiornarli:

1. riesportare i fogli in `fonti-xlsx/` con gli stessi nomi;
2. `npm run import-dati` (rigenera i JSON in `data/`);
3. `npm run build`.

Lo script `scripts/import_sheets.py` non inventa nulla: i campi vuoti diventano "Dato non reperito",
ogni dato porta stato di verifica e fonte, e applica le correzioni del foglio "Correzioni e verifiche".

## Struttura

- `app/` pagine: home, campionati, gironi, squadre, società, giocatori, partite, classifiche, statistiche, ricerca, fonti, copertura
- `components/` elementi comuni (logo con segnaposto, badge dello stato del dato, tabelle)
- `lib/data.ts` accesso ai dati: è l'unico punto da cambiare quando i dati passeranno su Supabase
- `data/` JSON generati, `fonti-xlsx/` esportazioni dei fogli

## Regole rispettate

- Loghi solo dal sito ufficiale della società; se mancano o non si caricano, "Logo ufficiale non reperito".
- Rose, calendari, risultati, classifiche e statistiche non ancora raccolti: le pagine lo dicono esplicitamente.
- I valori di mercato, quando ci saranno, saranno etichettati "Stima del portale".
