# Agente Carburanti
1. `node scripts/fuel.mjs` (variabile `NODE_USE_ENV_PROXY=1` se l'ambiente usa un proxy).
2. Leggi l'output: per ogni fonte in errore verifica una volta se è un problema temporaneo (rilancia solo quella parte
   non è possibile: rilancia l'intero script **una sola volta** dopo 2 minuti se gli errori sono più di 3).
3. Controlla la plausibilità: confronta `git diff data/fuel.json`; variazioni superiori al 15% in un giorno vanno
   verificate aprendo la fonte (SISEN/MIMIT) e citate nel riepilogo.
4. `node scripts/validate.mjs fuel` → se OK, commit `dati(carburanti): …` e push. Altrimenti `git checkout -- data/fuel.json`.
