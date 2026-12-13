#!/usr/bin/env python3
"""AVRG-Redaktionsplan (Daniel, 13.12.2026): baut die Daten für /entwicklung/kampagnen/avrg/redaktionsplan/.

Quellen: black-week.11tydata.json (Postings 1–35), serie-2.11tydata.json (36–70), reels-2.11tydata.json (Reels ab 4),
die drei ersten Reels (hier unten fest), PLAN (wer läuft wann auf welchem Kanal) und ARCHIV (aus Buffer „Sent“).
Ausgang: src/entwicklung/kampagnen/avrg/redaktionsplan.11tydata.json und kleine Vorschaubilder in assets/redaktionsplan/.
Aufruf: python3 werkzeuge/avrg_redaktionsplan.py
"""
import datetime as dt, json, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AV = f"{ROOT}/src/entwicklung/kampagnen/avrg"
URL = "/entwicklung/kampagnen/avrg/assets"
LINK = "https://www.sofortsichtbar.de/zielgruppen/avrg"
os.makedirs(f"{AV}/assets/redaktionsplan", exist_ok=True)
WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
ZEIT = {"li": ("7:45", "9:30"), "fb": ("12:15", "10:00"), "ig": ("19:30", "10:30")}


def ohne_link(t):
    a = t.strip().split("\n\n")
    return "\n\n".join(a[:-1] if a[-1].startswith("Alles zur AVRG") else a)


def klar(h):
    return h.replace("<v>", "").replace("</v>", "").replace(" ", " ")


def vorschau(quelle, name, breite=360):
    ziel = f"{AV}/assets/redaktionsplan/{name}.webp"
    if os.path.exists(quelle) and (not os.path.exists(ziel) or os.path.getmtime(ziel) < os.path.getmtime(quelle)):
        im = Image.open(quelle).convert("RGB")
        if im.height / im.width > 1.3:   # Reel 9:16 → 4:5 aus der Mitte
            h = int(im.width * 5 / 4); o = (im.height - h) // 2; im = im.crop((0, o, im.width, o + h))
        im.resize((breite, int(breite * 5 / 4)), Image.LANCZOS).save(ziel, "WEBP", quality=82)
    return f"{URL}/redaktionsplan/{name}.webp?v={int(os.path.getmtime(ziel)) if os.path.exists(ziel) else 0}"


# ---------- Bausteine ----------
B = {}
SP1 = json.load(open(f"{ROOT}/werkzeuge/avrg_sprueche_serie1.json")) if os.path.exists(f"{ROOT}/werkzeuge/avrg_sprueche_serie1.json") else {}
for x in json.load(open(f"{AV}/black-week.11tydata.json"))["bw"]["postings"]:
    q = f"{AV}/assets/black-week/export/serie-{x['nr']:02d}.jpg"
    B[f"p{x['nr']}"] = dict(id=f"p{x['nr']}", art="posting", nr=x["nr"], titel=klar(x["h"]), li=ohne_link(x["li"]), fb=ohne_link(x["fb"]),
                            ko=(SP1.get(str(x["nr"]), "") + ("\n\n" + LINK if SP1.get(str(x["nr"])) else "")), preis=x.get("preis", False),
                            bild=f"{URL}/black-week/export/serie-{x['nr']:02d}.jpg", thumb=vorschau(q, f"p{x['nr']:02d}"), serie=1)
for x in json.load(open(f"{AV}/serie-2.11tydata.json"))["s2"]["postings"]:
    q = f"{AV}/assets/serie-2/export/serie-{x['nr']:02d}.jpg"
    B[f"p{x['nr']}"] = dict(id=f"p{x['nr']}", art="posting", nr=x["nr"], titel=klar(x["h"]), li=x["li"], fb=x["fb"], ko=x["ko"] + "\n\n" + LINK,
                            bild=f"{URL}/serie-2/export/serie-{x['nr']:02d}.jpg", thumb=vorschau(q, f"p{x['nr']:02d}"), serie=2, fertig=os.path.exists(q))
R1 = json.load(open(f"{ROOT}/werkzeuge/avrg_reels_serie1.json"))
for r in R1:
    B[f"r{r['nr']}"] = dict(id=f"r{r['nr']}", art="reel", nr=r["nr"], titel=r["titel"], li=r["li"], fb=r["fb"], ko=r["ko"] + "\n\n" + LINK,
                            video=f"{URL}/black-week/reels/{r['datei']}", bild=f"{URL}/black-week/reels/{r['poster']}",
                            thumb=vorschau(f"{AV}/assets/black-week/reels/{r['poster']}", f"r{r['nr']:02d}"), serie=1)
if os.path.exists(f"{AV}/reels-2.11tydata.json"):
    d = json.load(open(f"{AV}/reels-2.11tydata.json"))
    for r in (d if isinstance(d, list) else next(iter(d.values()))["reels"] if isinstance(next(iter(d.values())), dict) else next(iter(d.values()))):
        B[f"r{r['nr']}"] = dict(id=f"r{r['nr']}", art="reel", nr=r["nr"], titel=r["titel"], li=r["li"], fb=r["fb"], ko=r["ko"] + "\n\n" + LINK,
                                video=f"{URL}/reels-2/{r['datei']}", bild=f"{URL}/reels-2/{r['poster']}",
                                thumb=vorschau(f"{AV}/assets/reels-2/{r['poster']}", f"r{r['nr']:02d}"), serie=2)

# ---------- Plan ----------
TAGE = {}   # datum → {li, fb, ig, status}


def setze(datum, li, fb, ig, status):
    TAGE[datum] = dict(li=li, fb=fb, ig=ig, status=status)


# Archiv (veröffentlicht) aus Buffer „Sent“, erzeugt von avrg_buffer_archiv (Datei werkzeuge/avrg_archiv.json)
if os.path.exists(f"{ROOT}/werkzeuge/avrg_archiv.json"):
    for t, k in json.load(open(f"{ROOT}/werkzeuge/avrg_archiv.json")).items():
        setze(t, k.get("li"), k.get("fb"), k.get("ig"), "archiv")
# In Buffer (13.12.2026): 22–35 ohne 32, Versatz LinkedIn 0 / Facebook 4 / Instagram 8; Reels 27.–29.12.
NR = [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 33, 34, 35]
for i in range(13):
    t = dt.date(2026, 12, 14) + dt.timedelta(days=i)
    setze(t.isoformat(), f"p{NR[i]}", f"p{NR[(i + 4) % 13]}", f"p{NR[(i + 8) % 13]}", "buffer")
for i in range(3):
    t = dt.date(2026, 12, 27) + dt.timedelta(days=i)
    setze(t.isoformat(), f"r{(i) % 3 + 1}", f"r{(i + 1) % 3 + 1}", f"r{(i + 2) % 3 + 1}", "buffer")
# Vorschlag ab 30.12.: Serie 2 in Reihenfolge, Reels dazwischen (zwei pro Woche), Facebook +3, Instagram +5 Tage versetzt
FOLGE = []
REELS = [k for k in sorted((k for k in B if k.startswith("r")), key=lambda k: B[k]["nr"]) if B[k]["nr"] >= 4] + ["r1", "r2", "r3"]
posts = [f"p{n}" for n in range(36, 71)]
ri = 0
while posts:
    for slot in range(7):
        if slot in (2, 5) and ri < len(REELS):
            FOLGE.append(REELS[ri]); ri += 1
        elif posts:
            FOLGE.append(posts.pop(0))
n = len(FOLGE)
for i in range(n):
    t = dt.date(2026, 12, 30) + dt.timedelta(days=i)
    setze(t.isoformat(), FOLGE[i], FOLGE[(i + 3) % n], FOLGE[(i + 5) % n], "offen")

# ---------- Wochen ----------
heute = dt.date.today()
def woche_von(d): return d - dt.timedelta(days=d.weekday())
wochen = {}
for t in sorted(TAGE):
    d = dt.date.fromisoformat(t); w = woche_von(d)
    wochen.setdefault(w, []).append(t)
aus = {"kommend": [], "archiv": []}
for w in sorted(wochen):
    tage = []
    for i in range(7):
        d = w + dt.timedelta(days=i); k = d.isoformat(); e = TAGE.get(k)
        we = d.weekday() >= 5
        tage.append(dict(datum=f"{WT[i]} {d:%d.%m.}", leer=not e, status=e["status"] if e else None,
                         kanaele=[dict(k=c, name={"li": "LinkedIn", "fb": "Facebook", "ig": "Instagram"}[c], zeit=ZEIT[c][1 if we else 0], id=e[c]) for c in ("li", "fb", "ig")] if e else []))
    alle = [x["status"] for x in tage if not x["leer"]]
    kw = w.isocalendar()[1]
    eintrag = dict(kw=f"KW {kw}", spanne=f"{w:%d.%m.}–{w + dt.timedelta(days=6):%d.%m.}", jahr=w.year, tage=tage)
    (aus["archiv"] if alle and all(s == "archiv" for s in alle) else aus["kommend"]).append(eintrag)
aus["archiv"].reverse()
json.dump(dict(rp=dict(wochen=aus["kommend"], archiv=aus["archiv"], bausteine=B, stand=f"{dt.datetime.now():%d.%m.%Y %H:%M}")),
          open(f"{AV}/redaktionsplan.11tydata.json", "w"), ensure_ascii=False, indent=1)
print("Wochen kommend", len(aus["kommend"]), "Archiv", len(aus["archiv"]), "Bausteine", len(B), "Folge", n)
