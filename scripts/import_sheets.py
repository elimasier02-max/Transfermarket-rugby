"""Importa i fogli Google (esportati in .xlsx in fonti-xlsx/) e genera i JSON in data/.

I file .xlsx sono le esportazioni dei fogli delle Fasi 1 e 2 nella cartella Drive
"PROGETTO MATTE + ELIO". Nessun dato viene inventato: i campi vuoti diventano
"Dato non reperito" e ogni dato porta con sé stato di verifica e fonte.
Quando il database Supabase sarà attivo, questo script verrà sostituito
da un import verso le tabelle dello schema v1.1.
"""
import json, re, unicodedata
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "fonti-xlsx"
OUT = ROOT / "data"
NR = "Dato non reperito"
AGGIORNATO = "17/12/2026"

def rows(file, sheet):
    ws = openpyxl.load_workbook(SRC / file, read_only=True, data_only=True)[sheet]
    rs = [r for r in ws.iter_rows(values_only=True) if any(c not in (None, "") for c in r)]
    head = [str(h).strip() if h else f"col{i}" for i, h in enumerate(rs[0])]
    return [{head[i]: (str(v).strip() if v is not None else "") for i, v in enumerate(r) if i < len(head)} for r in rs[1:]]

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def clean(v):
    v = (v or "").strip()
    return v if v else NR

# ---------------- Campionati ----------------
CAMP_KEY = {("Maschile", "Serie A Elite"): "M-ELITE", ("Maschile", "Serie A"): "M-A", ("Maschile", "Serie B"): "M-B",
            ("Maschile", "Serie C"): "M-C", ("Femminile", "Serie A Elite Femminile"): "F-ELITE", ("Femminile", "Serie A Femminile"): "F-A"}
SLUG = {"M-ELITE": "serie-a-elite-maschile", "M-A": "serie-a-maschile", "M-B": "serie-b-maschile", "M-C": "serie-c-maschile",
        "F-ELITE": "serie-a-elite-femminile", "F-A": "serie-a-femminile", "M-COPPA": "coppa-italia-maschile"}
campionati = []
for r in rows("f1.xlsx", "Campionati"):
    cid = r["ID campionato"]
    campionati.append({
        "id": cid, "slug": SLUG.get(cid, slug(cid)), "stagione": r["Stagione"], "genere": r["Genere"],
        "livello": int(float(r["Livello"] or 0)), "nome": r["Denominazione"], "organizzatore": r["Organizzatore"],
        "formula": r["Formula 2026/27 (sintesi)"], "nSquadreFonte": r["N. squadre"], "gironiFonte": r["Gironi"],
        "promozioni": r.get("Promozioni / retrocessioni", ""), "stato": r.get("Stato verifica", ""),
        "fonte": r.get("Fonte", ""), "dataFonte": r.get("Data fonte", ""), "collaterale": cid == "M-COPPA",
    })

# ---------------- Partecipazioni Fase 1 (fonte di ogni squadra nel girone) ----------------
f1 = {}
for r in rows("f1.xlsx", "Squadre"):
    f1[r["ID"]] = {"stato": r["Stato verifica"], "fonte": r["Fonte"], "data": r["Data fonte"], "regione": r.get("Regione / comitato", ""), "note": r.get("Note", "")}
for r in rows("f1int.xlsx", "Squadre nuove"):
    if r.get("ID"):
        f1[r["ID"]] = {"stato": r["Stato verifica"], "fonte": r["Fonte"], "data": r["Data fonte"], "regione": r.get("Regione", ""), "note": r.get("Note", "")}

# ---------------- Squadre e società ----------------
squadre = []
for r in rows("squadre.xlsx", "Squadre"):
    gen = r["Genere"]
    cid = CAMP_KEY[(gen, r["Campionato 2026/27"])]
    girone = r["Girone / fase"] or "Girone non indicato dalla fonte"
    p = f1.get(r["ID Fase 1 (partecipazione 2026/27)"], {})
    squadre.append({
        "codice": r["Codice squadra"], "nome": r["Squadra (nome come da fonte)"], "genere": gen, "tipo": r["Tipo squadra"],
        "campionato": cid, "girone": girone, "gironeSlug": slug(girone), "societa": r["Codice società"],
        "statoUnione": r["Stato unione"], "idFase1": r["ID Fase 1 (partecipazione 2026/27)"],
        "partecipazione": {"stato": p.get("stato", NR), "fonte": p.get("fonte", ""), "data": p.get("data", "")},
        "noteFonte": p.get("note", ""),
    })

societa = {}
for r in rows("squadre.xlsx", "Società"):
    societa[r["Codice società"]] = {"codice": r["Codice società"], "nome": r["Nome di riferimento"],
        "regione": r.get("Regione (da Fase 1, se indicata)", "") or NR, "statoUnione": r["Stato unione"],
        "note": r.get("Note", ""), "scheda": None, "datiFonti": [], "fileScheda": None}

# Correzioni del Claude di Matte (foglio "Correzioni e verifiche", 16/12/2026)
correzioni = rows("corr.xlsx", "Correzioni")
for s in squadre:
    if s["codice"] == "SQ-0002-F1":  # ArredissimA Villorba -> Villorba Rugby
        s["societa"] = "SOC-0053"
        s["statoUnione"] = "Corretta: squadra femminile di Villorba Rugby (fonte ufficiale villorbarugby.com)"
societa.pop("SOC-0002", None)

SCHEDE = [("eliteM.xlsx", "Schede società Serie A Elite maschile (Claude di Elia, 16/12/2026)"),
          ("eliteF.xlsx", "Schede società Serie A Elite femminile (Claude di Matte, 16/12/2026)"),
          ("aG1.xlsx", "Schede società Serie A maschile Girone 1 (Claude di Matte, 16/12/2026)"),
          ("aG2.xlsx", "Schede società Serie A maschile Girone 2 (Claude di Matte, 17/12/2026)"),
          ("aG3.xlsx", "Schede società Serie A maschile Girone 3 (Claude di Matte, 17/12/2026)"),
          ("aG4.xlsx", "Schede società Serie A maschile Girone 4 (Claude di Matte, 17/12/2026)"),
          ("aF.xlsx", "Schede società Serie A femminile (Claude di Matte, 17/12/2026)"),
          ("b.xlsx", "Schede società Serie B (Claude di Matte, 17/12/2026)")]
CAMPI = ["Ragione sociale", "Città", "Provincia", "Regione", "Anno di fondazione", "Colori sociali", "Impianto",
         "Sede / indirizzo", "Partita IVA", "Sito ufficiale", "Instagram", "Facebook", "Altri canali", "Logo (file sul sito ufficiale)", "Note"]

def filled(d):
    return sum(1 for k in CAMPI if d.get(k) and d[k] != NR and not d[k].lower().startswith("vedi "))

for f, label in SCHEDE:
    for r in rows(f, "Schede"):
        code = r["Codice società"]
        if code not in societa or not code.startswith("SOC"):
            continue
        sch = {k: clean(r.get(k)) for k in CAMPI if k in r}
        if filled(sch) == 0 and societa[code]["scheda"]:
            continue
        if societa[code]["scheda"] is None or filled(sch) > filled(societa[code]["scheda"]):
            societa[code]["scheda"] = sch
            societa[code]["fileScheda"] = label
    for r in rows(f, "Dati e fonti"):
        code = r["Codice società"]
        if code in societa and r.get("Campo") and r.get("Campo") != "Campo":
            societa[code]["datiFonti"].append({"campo": r["Campo"], "valore": clean(r.get("Valore")), "stato": clean(r.get("Stato")), "fonte": r.get("Fonte", ""), "file": label})

# Serie C: solo dati base (decisione di Matte, 17/12/2026)
for r in rows("c.xlsx", "Schede"):
    code = r["Codice società"]
    if code in societa and societa[code]["scheda"] is None:
        societa[code]["scheda"] = {"Città": clean(r.get("Città")), "Provincia": clean(r.get("Provincia")), "Regione": clean(r.get("Regione")),
            "Sito ufficiale": clean(r.get("Sito ufficiale")), "Facebook": clean(r.get("Facebook")), "Instagram": clean(r.get("Instagram")),
            "Impianto": clean(r.get("Impianto")), "Note": clean(r.get("Note"))}
        societa[code]["fileScheda"] = "Serie C 2026/27 dati base società (Claude di Matte, 17/12/2026)"
for r in rows("c.xlsx", "Dati e fonti"):
    code = r["Codice società"]
    if code in societa and r.get("Campo"):
        societa[code]["datiFonti"].append({"campo": r["Campo"], "valore": clean(r.get("Valore")), "stato": clean(r.get("Stato")), "fonte": r.get("Fonte", ""), "file": "Serie C 2026/27 dati base società"})

# Chiarimenti del foglio "Correzioni e verifiche" applicati alle schede (con la loro fonte)
OVERRIDE = {
    "SOC-0009": {"Anno di fondazione": "1956"},
    "SOC-0006": {"Impianto": "Stadio Plebiscito (partite casalinghe); Centro Memo Geremia come centro di allenamento (da confermare)"},
    "SOC-0011": {"Logo (file sul sito ufficiale)": "https://www.rugbylyons.it/wp-content/uploads/2018/09/2023-New-LOGO-nero-1.png"},
}
for c in correzioni:
    m = re.search(r"(SOC-\d{4})", c.get("Riguarda", ""))
    if m and m.group(1) in societa:
        code = m.group(1)
        societa[code].setdefault("correzioni", []).append(c)
        for campo, val in OVERRIDE.get(code, {}).items():
            if societa[code]["scheda"] is not None:
                societa[code]["scheda"][campo] = val
                societa[code]["datiFonti"].insert(0, {"campo": campo, "valore": val, "stato": c.get("Stato", ""), "fonte": c.get("Fonte", ""), "file": "Correzioni e verifiche (Claude di Matte, 16/12/2026)"})
for s in societa.values():
    s.setdefault("correzioni", [])

# de-duplica dati e fonti (vince la prima voce per campo: le correzioni sono in testa)
for s in societa.values():
    seen, out = set(), []
    for d in s["datiFonti"]:
        k = d["campo"]
        if k not in seen:
            seen.add(k); out.append(d)
    s["datiFonti"] = out
    sch = s["scheda"] or {}
    if sch.get("Regione") and sch["Regione"] != NR:
        s["regione"] = sch["Regione"]
    s["squadre"] = [q["codice"] for q in squadre if q["societa"] == s["codice"]]
    s["slug"] = s["codice"].lower()

# ---------------- Gironi ----------------
gironi = {}
for q in squadre:
    key = (q["campionato"], q["gironeSlug"])
    g = gironi.setdefault(key, {"campionato": q["campionato"], "slug": q["gironeSlug"], "nome": q["girone"], "squadre": []})
    g["squadre"].append(q["codice"])
def gsort(g):
    m = re.search(r"(\d+)", g["nome"]); return (g["campionato"], g["nome"].split(" ")[0] if g["campionato"] == "M-C" else "", int(m.group(1)) if m else 0, g["nome"])
gironi = sorted(gironi.values(), key=gsort)
for c in campionati:
    c["squadre"] = [q["codice"] for q in squadre if q["campionato"] == c["id"]]
    c["gironi"] = [g["slug"] for g in gironi if g["campionato"] == c["id"]]


# ---------------- Giocatori, partite, classifiche (Fase 2 -> Fase 3) ----------------
# Fogli facoltativi in fonti-xlsx/: rose.xlsx, partite.xlsx, classifiche.xlsx.
# I modelli vuoti con le colonne giuste sono in fonti-xlsx/modelli/ (generati da questo script).
MODELLI = {
    "rose.xlsx": {
        "Giocatori": ["ID giocatore", "Nome", "Cognome", "Genere", "Data di nascita (gg/mm/aaaa)", "Nazionalità sportiva", "Ruolo", "Altezza (cm)", "Peso (kg)", "Foto (URL ufficiale)", "Fonte foto", "Codice squadra", "Maglia", "Stagione", "Biografia sportiva", "Stato", "Fonte"],
        "Statistiche": ["ID giocatore", "Stagione", "Campionato", "Codice squadra", "Presenze", "Da titolare", "Minuti", "Mete", "Trasformazioni", "Punizioni", "Drop", "Punti", "Gialli", "Rossi", "Fonte"],
        "Carriera": ["ID giocatore", "Stagione", "Squadra", "Campionato", "Paese", "Fonte"],
        "Nazionali": ["ID giocatore", "Selezione", "Stagione", "Presenze", "Fonte"],
        "Valori reali": ["ID giocatore", "Tipo (ingaggio / trasferimento)", "Cifra", "Fonte", "Data"],
    },
    "partite.xlsx": {
        "Partite": ["ID partita", "Stagione", "Campionato (ID)", "Girone", "Giornata", "Fase", "Data (gg/mm/aaaa)", "Ora", "Codice squadra casa", "Codice squadra ospite", "Campo", "Punti casa", "Punti ospite", "Mete casa", "Mete ospite", "Bonus casa", "Bonus ospite", "Parziale", "Arbitro", "Stato", "Fonte", "Data fonte"],
        "Eventi": ["ID partita", "Tipo (meta / trasformazione / punizione / drop / meta tecnica / giallo / rosso)", "Codice squadra", "ID giocatore", "Nome giocatore", "Minuto"],
    },
    "classifiche.xlsx": {
        "Classifiche": ["Campionato (ID)", "Girone", "Stagione", "Aggiornata al", "Fonte", "Codice squadra", "G", "V", "N", "P", "PF", "PS", "MF", "MS", "BO", "BD", "Penalità", "Punti"],
    },
}
(SRC / "modelli").mkdir(exist_ok=True)
for f, fogli in MODELLI.items():
    wb = openpyxl.Workbook(); wb.remove(wb.active)
    for nome, cols in fogli.items():
        ws = wb.create_sheet(nome); ws.append(cols)
    wb.save(SRC / "modelli" / f)

def num(v):
    try:
        return int(float(v)) if v not in ("", None) else None
    except ValueError:
        return None

def opt(file, sheet):
    if not (SRC / file).exists():
        return []
    try:
        return rows(file, sheet)
    except (KeyError, IndexError):
        return []

def col(r, prefix):
    for k, v in r.items():
        if k.startswith(prefix):
            return v
    return ""

giocatori = {}
for r in opt("rose.xlsx", "Giocatori"):
    gid = col(r, "ID giocatore")
    if not gid:
        continue
    giocatori[gid] = {"id": gid, "nome": col(r, "Nome"), "cognome": col(r, "Cognome"), "genere": col(r, "Genere"),
        "dataNascita": col(r, "Data di nascita") or None, "nazionalita": col(r, "Nazionalità") or None, "ruolo": col(r, "Ruolo") or None,
        "altezza": num(col(r, "Altezza")), "peso": num(col(r, "Peso")), "foto": col(r, "Foto") or None, "fotoFonte": col(r, "Fonte foto") or None,
        "squadra": col(r, "Codice squadra") or None, "maglia": col(r, "Maglia") or None, "stagione": col(r, "Stagione") or "2026/27",
        "biografia": col(r, "Biografia") or None, "carriera": [], "statistiche": [], "nazionali": [], "valoriReali": [],
        "fonti": [{"campo": "Scheda", "stato": col(r, "Stato") or NR, "fonte": col(r, "Fonte")}]}
for r in opt("rose.xlsx", "Statistiche"):
    g = giocatori.get(col(r, "ID giocatore"))
    if g:
        g["statistiche"].append({"stagione": col(r, "Stagione"), "campionato": col(r, "Campionato"), "squadra": col(r, "Codice squadra"),
            **{k: num(col(r, c)) for k, c in [("presenze", "Presenze"), ("titolare", "Da titolare"), ("minuti", "Minuti"), ("mete", "Mete"), ("trasformazioni", "Trasformazioni"),
                                              ("punizioni", "Punizioni"), ("drop", "Drop"), ("punti", "Punti"), ("gialli", "Gialli"), ("rossi", "Rossi")]}, "fonte": col(r, "Fonte")})
for r in opt("rose.xlsx", "Carriera"):
    g = giocatori.get(col(r, "ID giocatore"))
    if g:
        g["carriera"].append({"stagione": col(r, "Stagione"), "squadra": col(r, "Squadra"), "campionato": col(r, "Campionato"), "paese": col(r, "Paese"), "fonte": col(r, "Fonte")})
for r in opt("rose.xlsx", "Nazionali"):
    g = giocatori.get(col(r, "ID giocatore"))
    if g:
        g["nazionali"].append({"selezione": col(r, "Selezione"), "stagione": col(r, "Stagione"), "presenze": num(col(r, "Presenze")), "fonte": col(r, "Fonte")})
for r in opt("rose.xlsx", "Valori reali"):
    g = giocatori.get(col(r, "ID giocatore"))
    if g:
        g["valoriReali"].append({"tipo": col(r, "Tipo"), "cifra": col(r, "Cifra"), "fonte": col(r, "Fonte"), "data": col(r, "Data")})

gir_slug = {(g["campionato"], g["nome"]): g["slug"] for g in gironi}
def girone_slug(camp, v):
    return gir_slug.get((camp, v), slug(v)) if v else ""

partite = {}
for r in opt("partite.xlsx", "Partite"):
    pid = col(r, "ID partita")
    if not pid:
        continue
    camp = col(r, "Campionato")
    partite[pid] = {"id": pid, "stagione": col(r, "Stagione"), "campionato": camp, "girone": girone_slug(camp, col(r, "Girone")), "giornata": col(r, "Giornata"),
        "fase": col(r, "Fase") or None, "data": col(r, "Data") or None, "ora": col(r, "Ora") or None, "casa": col(r, "Codice squadra casa"), "ospite": col(r, "Codice squadra ospite"),
        "campo": col(r, "Campo") or None, "puntiCasa": num(col(r, "Punti casa")), "puntiOspite": num(col(r, "Punti ospite")), "meteCasa": num(col(r, "Mete casa")),
        "meteOspite": num(col(r, "Mete ospite")), "bonusCasa": num(col(r, "Bonus casa")), "bonusOspite": num(col(r, "Bonus ospite")), "parziale": col(r, "Parziale") or None,
        "arbitro": col(r, "Arbitro") or None, "eventi": [], "stato": col(r, "Stato") or NR, "fonte": col(r, "Fonte"), "dataFonte": col(r, "Data fonte") or None}
for r in opt("partite.xlsx", "Eventi"):
    p = partite.get(col(r, "ID partita"))
    if p:
        p["eventi"].append({"tipo": col(r, "Tipo"), "squadra": col(r, "Codice squadra"), "giocatore": col(r, "ID giocatore") or None, "nome": col(r, "Nome giocatore") or None, "minuto": num(col(r, "Minuto"))})

classifiche = {}
for r in opt("classifiche.xlsx", "Classifiche"):
    camp = col(r, "Campionato")
    key = (camp, girone_slug(camp, col(r, "Girone")), col(r, "Stagione"))
    c = classifiche.setdefault(key, {"campionato": key[0], "girone": key[1], "stagione": key[2], "tipo": "ufficiale", "aggiornata": col(r, "Aggiornata al"), "fonte": col(r, "Fonte"), "righe": []})
    c["righe"].append({"squadra": col(r, "Codice squadra"), **{k.lower() if k != "Penalità" else "penalita": num(col(r, k)) or 0 for k in ["G", "V", "N", "P", "PF", "PS", "MF", "MS", "BO", "BD", "Penalità", "Punti"]}})
for c in classifiche.values():
    for x in c["righe"]:
        x["punti"] = x.pop("punti", 0)

# ---------------- Fonti e agenzie ----------------
fonti = [{"tipo": r.get("Tipo", ""), "nome": r.get("Fonte", ""), "url": r.get("URL", ""), "uso": r.get("Uso", "")} for r in rows("f1.xlsx", "Fonti")]
fonti += [{"tipo": r.get("Tipo", ""), "nome": r.get("Fonte", ""), "url": r.get("URL", ""), "uso": r.get("Uso", "")} for r in rows("f1int.xlsx", "Fonti nuove")]
agenzie = rows("f1.xlsx", "Agenzie") + rows("f1int.xlsx", "Agenzie nuove")

# ---------------- Copertura ----------------
stati = {}
for s in societa.values():
    for d in s["datiFonti"]:
        stati[d["stato"]] = stati.get(d["stato"], 0) + 1
copertura = {
    "aggiornato": AGGIORNATO, "campionati": len([c for c in campionati if not c["collaterale"]]),
    "societa": len(societa), "squadre": len(squadre),
    "societaConScheda": sum(1 for s in societa.values() if s["scheda"]),
    "loghi": sum(1 for s in societa.values() if (s["scheda"] or {}).get("Logo (file sul sito ufficiale)", "").startswith("http")),
    "statiDati": stati, "giocatori": len(giocatori), "partite": sum(1 for p in partite.values() if p["puntiCasa"] is not None), "classifiche": len(classifiche),
    "mancanti": ["Rose e schede giocatori (Fase 2, non ancora raccolte)", "Calendari, risultati e classifiche 2026/27 e archivio dal 2015/16",
                  "Serie C Sicilia (il Comitato non ha ancora pubblicato l'elenco)", "Valori di mercato: modello v6 approvato, calcolo dopo la raccolta delle rose"],
    "correzioni": correzioni,
}

OUT.mkdir(exist_ok=True)
for name, obj in [("campionati", campionati), ("gironi", gironi), ("squadre", squadre), ("societa", sorted(societa.values(), key=lambda s: s["codice"])),
                  ("fonti", fonti), ("agenzie", agenzie), ("copertura", copertura),
                  ("giocatori", list(giocatori.values())), ("partite", list(partite.values())), ("classifiche", list(classifiche.values()))]:
    (OUT / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=1))
print(len(campionati), len(gironi), len(squadre), len(societa), copertura["societaConScheda"], copertura["loghi"], stati)
