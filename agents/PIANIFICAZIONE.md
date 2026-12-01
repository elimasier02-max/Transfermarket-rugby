# Pianificazione della squadra (attività pianificate di Claude, ogni giorno, ora italiana)

| Ora | Agente | Durata tipica | Cosa pubblica |
|---|---|---|---|
| 04:17 | Treni | ~15–20 min | `data/trains.json` |
| 04:43 | Voli | ~10 min + ricerca web | `data/flights.json` |
| 05:19 | Tracker Voli | ~3 min | `data/flights-history.json`, `data/flights-trend.json` |
| 09:37 | Carburanti | ~5 min (dopo l'aggiornamento MIMIT delle 8:00) | `data/fuel.json` |
| lunedì 06:11 | Pedaggi (settimanale) | ~20–30 min, 5 destinazioni per volta | `data/tolls.json` |
| 10:23 | Supervisore | ~5 min | `data/status.json` |

Ogni esecuzione avvia una sessione nuova nel cloud, collega questo repository, segue `AGENTS.md` e il file
dell'agente in `agents/`, valida i dati e li pubblica con un commit su `main`.
Le attività si gestiscono da claude.ai/code (sezione attività pianificate): si possono sospendere, modificare o avviare a mano.
