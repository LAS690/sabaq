"""Tafsîr court : traduction française du « Résumé de l'Exégèse du noble Coran » (al-Mukhtaṣar fî at-Tafsîr,
Centre de Tafsîr pour les études coraniques), publiée par QuranEnc.com : data/tafsir/<sourate>.json = un texte par verset."""
import json, time, urllib.request, os
os.makedirs("data/tafsir", exist_ok=True)
for n in range(1, 115):
    url = f"https://quranenc.com/api/v1/translation/sura/french_mokhtasar/{n}"
    for k in range(5):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0"}), timeout=40)); break
        except Exception as e:
            time.sleep(3)
    res = sorted(d["result"], key=lambda x:int(x["aya"]))
    out = [x["translation"].strip() for x in res]
    json.dump(out, open(f"data/tafsir/{n}.json","w",encoding="utf-8"), ensure_ascii=False, separators=(",",":"))
    time.sleep(0.3)
print("ok")
