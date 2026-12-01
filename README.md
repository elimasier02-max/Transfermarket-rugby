# rovigogo-data

Prezzi aggiornati ogni giorno da una squadra di agenti AI per **RovigoGo** (calcolatore costi di viaggio).
Nessuna API key: gli agenti lavorano nel cloud, interrogano le fonti pubbliche ufficiali e pubblicano qui file JSON
che la pagina HTML legge direttamente.

- `data/fuel.json` – carburanti (Italia: media nazionale SISEN e prezzi locali MIMIT; estero: Spagna, Austria, Francia)
- `data/trains.json` – calendario prezzi Trenitalia da Rovigo, prossimi 8 weekend
- `data/flights.json` – voli da Venezia, Treviso e Bologna (Ryanair + ricerca web verificata)
- `data/flights-trend.json` e `data/flights-history.json` – andamento dei prezzi dei voli (cali, minimi)
- `data/tolls.json` – pedaggi esatti da Rovigo e vignette estere, verificati sulle pagine ufficiali
- `data/status.json` – stato della squadra, freschezza dei dati e anomalie

Regole e istruzioni degli agenti: [AGENTS.md](AGENTS.md), cartella `agents/` e orari in [agents/PIANIFICAZIONE.md](agents/PIANIFICAZIONE.md).
I prezzi sono informativi: verifica sempre sul sito del vettore prima di acquistare.
