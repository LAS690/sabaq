"""Traduction française des sens du Coran (Muhammad Hamidullah, édition du Complexe du Roi Fahd)
téléchargée depuis QuranEnc.com (traductions vérifiées, API publique) : data/fr/<sourate>.json
= liste [texte, note] par verset (note vide si aucune)."""
import json, time, urllib.request, os
os.makedirs("data/fr", exist_ok=True)
for n in range(1, 115):
    url = f"https://quranenc.com/api/v1/translation/sura/french_hameedullah/{n}"
    for k in range(4):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0"}), timeout=30)); break
        except Exception as e:
            time.sleep(2)
    res = sorted(d["result"], key=lambda x:int(x["aya"]))
    out = [[x["translation"].strip(), (x.get("footnotes") or "").strip()] for x in res]
    json.dump(out, open(f"data/fr/{n}.json","w",encoding="utf-8"), ensure_ascii=False, separators=(",",":"))
    time.sleep(0.3)
print("ok")
