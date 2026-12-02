import json, re, glob, sys, difflib
ROOT = sys.argv[1]   # usage : python scripts/match_hisn.py <dossier de l app>  (après avoir téléchargé hisn/c*.json)
src = open(ROOT + "/js/duas-data.js", encoding="utf-8").read()
def norm(t):
    t = re.sub(r"[ً-ٰٟۖ-ۭـ]", "", t)
    t = t.replace("صلى الله عليه وسلم", "").replace("ﷺ", "")
    t = re.sub(r"[إأآٱ]", "ا", t).replace("ى","ي").replace("ة","ه").replace("ؤ","و").replace("ئ","ي")
    t = re.sub(r"[^ء-ي ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()
def clean(t):
    t = re.sub(r"\[[^\]]*\]", " ", t)                                   # ajouts entre crochets (variante du soir…)
    t = re.sub(r"\((?:[^()]*?(?:مر|ثلاث|سبع|عشر|مائة|مئة|ثلاثاً)[^()]*?)\)", " ", t)   # (ثلاث مرات)…
    t = re.sub(r"^\s*(?:يَقُولُ|يقول)\s*:", " ", t)
    return norm(t)
H = []
for f in glob.glob("hisn/c*.json"):
    d = json.load(open(f, encoding="utf-8-sig")); [(title, L)] = d.items()
    for x in L: H.append((x["ID"], clean(x["ARABIC_TEXT"]), x["AUDIO"]))
items = []
for m in re.finditer(r'\{id:"([a-z0-9_]+)"(.*?)(?=\n\s*\{id:"|\n\s*\]\}|\n\];)', src, re.S):
    body = m.group(2); ar = re.search(r'\b(ar|m):"([^"]+)"', body)
    if ar: items.append((m.group(1), ar.group(1), ar.group(2)))
acc, rej = {}, []
for iid, kind, ar in items:
    a = norm(re.sub(r"\([٠-٩0-9]+\)", "", ar))
    best = max(((difflib.SequenceMatcher(None, a, h).ratio(), hid, h) for hid, h, au in H), key=lambda x:x[0])
    if best[0] >= 0.85: acc[iid] = [best[1], kind == "m"]
    else: rej.append((iid, round(best[0],2), best[1]))
print(len(items), "invocations avec texte ;", len(acc), "avec audio ;", "rejetées :", rej)
json.dump(acc, open("hisn_ok.json","w"))
HD = {hid:h for hid,h,au in H}
IT = {i:a for i,k,a in items}
for iid, r, hid in rej: print(iid, "|", norm(IT[iid])[:150], "\n   H", hid, "|", HD[hid][:150])

# Ajoutés à la main après comparaison des textes : istighfar → 96, ruku → 33, sujud → 41 (le texte de Ḥiṣn al-Muslim ajoute seulement « (100 / 3 fois) »).
