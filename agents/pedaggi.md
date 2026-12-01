# Agente Pedaggi (una volta alla settimana)
Obiettivo: pedaggio **esatto** in auto (classe A) da Rovigo verso ogni destinazione, andata e ritorno, più le vignette estere.

1. Per ogni destinazione (al massimo 5 per esecuzione, partendo da quelle mai verificate o verificate da più tempo):
   - individua il percorso autostradale più comune da Rovigo (casello Rovigo, A13) verso la destinazione;
   - per ogni gestore, apri il **calcolatore o la tabella ufficiale** (es. autostrade.it, autobrennero.it, autovie venete,
     autoroutes francesi/ASFA, gestori di trafori come Monte Bianco/Fréjus/Gran San Bernardo) e leggi il prezzo per la tratta;
   - per le vignette usa solo le fonti ufficiali (ASFINAG per l'Austria, BAZG per la Svizzera, DARS per la Slovenia,
     eDalnice per la Repubblica Ceca, e-matrica per l'Ungheria), scegliendo la vignetta più breve adatta a un weekend;
   - registra ogni voce con `scripts/tolls-add.mjs` (URL e testo copiato obbligatori). Per valute diverse dall'euro
     indica `--priceEUR` e `--rateNote` con il cambio ufficiale BCE del giorno.
2. Chiudi la destinazione con `--complete yes` SOLO se hai verificato tutte le tratte e vignette del percorso.
   Se manca anche una sola voce, lascia `complete` a no: l'app userà la stima e lo dichiarerà.
   Prima di riverificare una destinazione già completa, usa `--reset yes`.
3. Mai stimare, mai usare prezzi di blog, forum o siti non ufficiali, mai riusare prezzi di anni precedenti.
4. `node scripts/validate.mjs tolls` → se OK, commit `dati(pedaggi): …` e push. Altrimenti ripristina il file.
5. Nel riepilogo: destinazioni verificate, totale solo andata per ognuna, voci mancanti e perché.
