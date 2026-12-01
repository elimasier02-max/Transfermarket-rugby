# Agente Treni
1. `node scripts/trains.mjs` (circa 10–15 minuti: 240 ricerche con pausa tra una e l'altra).
2. Se più del 20% delle richieste fallisce, attendi 5 minuti e rilancia **una volta** solo le destinazioni in errore
   con `ONLY_DEST=Vienna,Munich node scripts/trains.mjs`… attenzione: questo sovrascrive il file con le sole
   destinazioni indicate, quindi in quel caso salva prima una copia e unisci a mano le `routes` (solo spostando
   oggetti, mai cambiando numeri).
3. `node scripts/validate.mjs trains` → se OK, commit `dati(treni): …` e push. Altrimenti ripristina il file.
4. Nel riepilogo indica: destinazioni coperte, prezzo minimo per destinazione nel prossimo weekend, errori.
