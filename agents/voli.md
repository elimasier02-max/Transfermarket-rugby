# Agente Voli
1. `node scripts/flights-ryanair.mjs` → tariffe pubblicate da Ryanair (VCE, TSF, BLQ) per i prossimi 8 weekend.
2. Ricerca web (massimo 10 verifiche per esecuzione), solo per i weekend dei prossimi 4 e per destinazioni
   senza alcuna offerta da VCE/TSF/BLQ (es. Amsterdam, Zurigo, Lubiana, Monaco, Bruxelles, Parigi CDG/ORY):
   - cerca sui siti delle compagnie o dei comparatori il prezzo **andata e ritorno per 1 adulto** venerdì → domenica;
   - registra SOLO prezzi che vedi sulla pagina per quelle date, con
     `node scripts/flights-add.mjs --dest <Chiave> --origin <IATA> --weekend <venerdì> --price <€> --airline <nome> --url <https://pagina> --evidence "<testo copiato dalla pagina>"`;
   - se la pagina non mostra un prezzo per quelle date (calendari "da X €" generici, prezzi di altre date, pagine che
     richiedono interazione) **non registrare nulla**. Nessun prezzo è meglio di un prezzo sbagliato.
3. `node scripts/validate.mjs flights` → se OK, commit `dati(voli): …` e push. Altrimenti ripristina il file.
