# Agente Tracker Voli (gira dopo l'Agente Voli)
1. `git pull` per avere il `data/flights.json` appena pubblicato. Se `updatedAt` è più vecchio di 6 ore, l'Agente Voli
   non ha ancora pubblicato: attendi 10 minuti e riprova una volta; se ancora vecchio, procedi e segnalalo.
2. `node scripts/flights-track.mjs` → aggiorna lo storico (60 giorni) e l'andamento con le segnalazioni.
3. Per ogni segnalazione di calo ≥ 10% (massimo 3), controlla sulla pagina della fonte (`sourceUrl` in flights.json)
   che il prezzo sia davvero visibile. Se non lo è, scrivilo nel riepilogo: non modificare i numeri.
4. `node scripts/validate.mjs trend` → se OK, commit `dati(tracker-voli): …` e push. Altrimenti ripristina i file.
5. Nel riepilogo: le 5 variazioni più interessanti (cali, nuovi minimi) con aeroporto, destinazione, weekend e prezzo.
