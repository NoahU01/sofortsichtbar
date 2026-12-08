#!/usr/bin/env python3
"""AVRG-Darstellung (Daniel, 08.12.2026): Bilder für drei Wege, die ganze Landingpage zu zeigen, ohne sie kopierbar zu machen.

Eingang: Ganzseiten-Fotos aus werkzeuge/avrg_seitenfotos.mjs (lp1..3 × desktop/iphone + abschnitte.json).
Ausgang: src/entwicklung/kampagnen/avrg/assets/darstellung/ – nur Bilder in kleiner Auflösung (Fließtext nicht lesbar):
  lpN-lang.webp      Desktop, 640 px breit (Gerät-Lauf und Lupe)
  lpN-iphone.webp    iPhone, 300 px breit (Gerät-Lauf)
  lpN-mini.webp      Desktop, 200 px breit (Seitenkarte)
  lpN-tN.webp        Abschnitte, 640 px breit (aufgefächerte Seite)
  daten.json         Abschnitte je Stil (Lage in Prozent der Seitenhöhe)
Aufruf: python3 werkzeuge/avrg_darstellung.py <ordner-mit-fotos>
"""
import json, os, sys
from PIL import Image

ROH = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = f"{ROOT}/src/entwicklung/kampagnen/avrg/assets/darstellung"
os.makedirs(ZIEL, exist_ok=True)
ab = json.load(open(f"{ROH}/abschnitte.json"))

# Abschnitte je Stil: Beginn (Pixel in der Desktop-Aufnahme 1280 px) und was der Abschnitt für den Kunden leistet
TEILE = {
    "1": [(0, "Einstieg", "Mitnehmen oder abhaken"), (674, "Problem", "Viel Gerede, wenig Klarheit"),
          (1525, "Lösung", "Drei Fragen, mehr nicht"), (2198, "Ergebnis", "Zwei Ausgänge, beide gut"),
          (2946, "Rechner", "Was der Staat dazulegt"), (4195, "Ablauf", "So kommst du zu Klarheit"),
          (4807, "Termin", "Direkt auf der Seite buchen"), (5724, "Fragen", "Häufige Fragen")],
    "2": [(0, "Einstieg", "Betrifft mich das?"), (955, "Gespräch", "30 Minuten, dann weißt du es"),
          (1632, "Versprechen", "Was du bekommst und was nicht"), (2403, "Rechner", "Spiele es kurz durch"),
          (3376, "Termin", "Direkt auf der Seite buchen"), (4293, "Fragen", "Häufige Fragen")],
    "3": [(0, "Einstieg", "Das Klarheits-Ticket"), (862, "Gespräch", "Hier wird dir nichts verkauft"),
          (1633, "Rechner", "Spiele es kurz durch"), (2662, "Zielgruppen", "Fünf Leben, eine Frage"),
          (3651, "Ablauf", "In drei Schritten zur Klarheit"), (4348, "Ergebnis", "Zwei Ausgänge, beide gut"),
          (5364, "Termin", "Löse dein Ticket ein"), (6480, "Fragen", "Kurz beantwortet")],
}

def webp(im, pfad, q=62):
    im.convert("RGB").save(pfad, "WEBP", quality=q, method=6)

daten = {}
for s, teile in TEILE.items():
    d = Image.open(f"{ROH}/lp{s}-desktop.png").convert("RGB")
    W, H = d.size
    lang = d.resize((640, round(H * 640 / W)), Image.LANCZOS)
    webp(lang, f"{ZIEL}/lp{s}-lang.webp")
    webp(d.resize((200, round(H * 200 / W)), Image.LANCZOS), f"{ZIEL}/lp{s}-mini.webp", 70)
    i = Image.open(f"{ROH}/lp{s}-iphone.png").convert("RGB")
    webp(i.resize((300, round(i.height * 300 / i.width)), Image.LANCZOS), f"{ZIEL}/lp{s}-iphone.webp")
    ende = H
    liste = []
    for n, (y, rolle, satz) in enumerate(teile):
        y2 = teile[n + 1][0] if n + 1 < len(teile) else ende
        stueck = d.crop((0, y, W, min(y2, y + 1100)))   # sehr lange Abschnitte nur mit ihrem oberen Teil
        stueck = stueck.resize((640, round(stueck.height * 640 / W)), Image.LANCZOS)
        webp(stueck, f"{ZIEL}/lp{s}-t{n + 1}.webp")
        liste.append({"rolle": rolle, "satz": satz, "oben": round(y / H * 100, 2), "unten": round(y2 / H * 100, 2),
                      "b": 640, "h": stueck.height})
    daten[s] = {"hoehe_lang": lang.height, "teile": liste}
json.dump(daten, open(f"{ZIEL}/daten.json", "w"), ensure_ascii=False, indent=1)
json.dump({"dar": daten}, open(f"{ROOT}/src/entwicklung/kampagnen/avrg/darstellung.11tydata.json", "w"), ensure_ascii=False, indent=1)
print("ok", sum(os.path.getsize(f"{ZIEL}/{f}") for f in os.listdir(ZIEL)) // 1024, "kB")
