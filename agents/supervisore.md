# Agente Supervisore (gira dopo gli altri tre)
1. `git pull` e `node scripts/validate.mjs` (tutti i file). Se un file non è valido, ripristina la versione
   precedente valida con `git log -- data/<file>.json` + `git checkout <commit> -- data/<file>.json`.
2. Controlla la freschezza: carburanti < 30 ore, treni < 30 ore, voli < 30 ore. Se un agente non ha pubblicato,
   indicalo nelle note.
3. Controllo a campione (massimo 3 verifiche): scegli un prezzo treno e uno volo del prossimo weekend e verifica che
   la fonte (risposta Trenitalia / pagina Ryanair indicata in `sourceUrl`) mostri lo stesso valore. Discrepanze → note.
4. `SUPERVISOR_NOTES="<note sintetiche in italiano>" node scripts/status.mjs` → commit `dati(supervisore): …` e push.
