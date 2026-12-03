"""Télécharge le texte uthmani complet (Tanzil via api.alquran.cloud) et les découpages
juz / hizb / quart de hizb, puis écrit :
  data/quran/<n>.json   -> liste des versets de la sourate n (basmala retirée du verset 1, sauf Al-Fâtiha)
  data/meta.json        -> sourates, débuts de juz, débuts de quarts de hizb (rub'), pages
Usage : python scripts/build_quran.py
"""
import json, os, re, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data")
MARKS = re.compile("[ً-ٰٟۖ-ۭـ]")

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "sabaq-local-build"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)["data"]

def strip_basmala(t):
    w = t.strip().split()
    if len(w) > 4 and MARKS.sub("", " ".join(w[:4])).replace("ٱ", "ا") == "بسم الله الرحمن الرحيم":
        return " ".join(w[4:])
    return t.strip()

def main():
    q = get("https://api.alquran.cloud/v1/quran/quran-uthmani")
    os.makedirs(os.path.join(OUT, "quran"), exist_ok=True)
    surahs, juz, rub, pages = [], {}, {}, {}
    for s in q["surahs"]:
        n = s["number"]
        verses = []
        for a in s["ayahs"]:
            t = a["text"].strip()
            if a["numberInSurah"] == 1 and n not in (1, 9):
                t = strip_basmala(t)
            verses.append(t)
            ref = [n, a["numberInSurah"]]
            juz.setdefault(a["juz"], ref)
            rub.setdefault(a["hizbQuarter"], ref)
            pages.setdefault(a["page"], ref)
        with open(os.path.join(OUT, "quran", f"{n}.json"), "w", encoding="utf-8") as f:
            json.dump(verses, f, ensure_ascii=False, separators=(",", ":"))
        surahs.append([n, s["englishName"], s["name"], len(verses), s["revelationType"]])
    meta = {
        "source": "Tanzil Quran Text (Uthmani) via api.alquran.cloud — texte non modifié, basmala séparée",
        "surahs": surahs,
        "juz": [juz[k] for k in sorted(juz)],
        "rub": [rub[k] for k in sorted(rub)],
        "pages": [pages[k] for k in sorted(pages)],
    }
    with open(os.path.join(OUT, "meta.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
    print(len(surahs), "sourates,", len(meta["juz"]), "juz,", len(meta["rub"]), "quarts,", len(meta["pages"]), "pages")

if __name__ == "__main__":
    sys.exit(main())
