# Pages du Mushaf de Médine en texte (Ḥafṣ, 604 pages × 15 lignes) → data/mushaf/madina.json
# Source : medinapages.dat de DigitalKhatt (github.com/DigitalKhatt/digitalkhatt.org, ClientApp/src/assets),
#   QDataStream Qt : double, puis 604 pages, chacune une liste de lignes (chaînes UTF-16 BE).
# Sortie : une page = [sourate, verset du 1er mot, ligne1, …] ; ligne « #s » = cadre de la sourate s, « * » = basmala.
# Vérifie : versets de chaque page = data/mushaf/hafs.json, nombre de mots de chaque verset = data/quran (minutage mot à mot).
# Usage : python scripts/build_mushaf_text.py chemin/medinapages.dat
import json, re, struct, sys
ROOT = __file__.replace("\\", "/").rsplit("/scripts/", 1)[0] + "/"
b = open(sys.argv[1], "rb").read(); o = 8
def u32():
    global o; v = struct.unpack(">I", b[o:o+4])[0]; o += 4; return v
pages = []
for _ in range(u32()):
    lines = []
    for _ in range(u32()):
        n = u32(); lines.append(b[o:o+n].decode("utf-16-be")); o += n
    pages.append(lines)
assert len(pages) == 604
AR = re.compile("[ء-يٱ]")
DIG = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")
idx = json.load(open(ROOT + "data/mushaf/hafs.json", encoding="utf-8"))
quran = {}
def qwords(s, a):
    if s not in quran: quran[s] = json.load(open(ROOT + f"data/quran/{s}.json", encoding="utf-8"))
    return len([w for w in quran[s][a-1].split() if AR.search(w)])
out, s, a, words = [], 1, 1, {}
for p, lines in enumerate(pages, 1):
    page, seen = [], []
    first = None
    for l in lines:
        if "۝" not in l and l.startswith("سُورَةُ"):
            s, a = (1 if p == 1 else s + 1), 1; page.append(f"#{s}"); continue
        if page and page[-1] == f"#{s}" and s not in (1, 9): assert l.startswith("ب") and len(l.split()) == 4, (p, l); page.append("*"); continue
        page.append(l)
        for w in l.split(" "):
            if w.startswith("۝"):
                assert int(re.sub(r"[^0-9]", "",w.translate(DIG))) == a, (p, s, a, w); a += 1; continue
            if not AR.search(w): continue
            if first is None: first = (s, a)
            words[(s, a)] = words.get((s, a), 0) + 1
            if (s, a) not in seen: seen.append((s, a))
    assert [list(x) for x in seen] == idx[p-1], (p, seen[:3], idx[p-1][:3])
    assert not out or first not in prev, p      # la page commence par un nouveau verset (l'app colore et numérote les mots page par page)
    prev = seen
    out.append([*first, *page])
bad = [(k, n, qwords(*k)) for k, n in words.items() if n != qwords(*k)]
assert len(words) == 6236, len(words)
print("versets", len(words), "nombre de mots différent de data/quran :", len(bad), bad[:10])
json.dump(out, open(ROOT + "data/mushaf/madina.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
