# Les 100 mots les plus fréquents du Coran -> js/freq-data.js
# On compte dans le texte uthmani (Tanzil) chaque forme écrite, en ignorant les voyelles et le و / ف collé au début.
# Les formes d'un même mot (avec l'article, une préposition ou un pronom collés) sont regroupées à la main ci-dessous.
# usage : python scripts/build_freq.py <dossier de l'app>
import json, re, sys, collections
ROOT = sys.argv[1]
def base(w):
    w = re.sub(r"[ً-ٰٟۖ-ۭـ]", "", w)
    return w.replace("ٱ","ا").replace("أ","ا").replace("إ","ا").replace("آ","ا").replace("ى","ي")
# clé (forme sans voyelles) : sens ; « + » = autres formes regroupées
# 3e élément facultatif : forme vocalisée à prendre comme exemple (quand des mots différents s'écrivent pareil sans voyelles)
WORDS = [
 ("من","de, parmi (min) · celui qui, qui ? (man)"), ("الله+لله+بالله+تالله","Allah"), ("ان+انّ","certes (inna) · que (an, anna) · si (in)"), ("في","dans"),
 ("ما+مما+بما","ce que · ne… pas"), ("لا","non, ne… pas"), ("الذين+للذين","ceux qui"), ("الا","sauf, si ce n'est"),
 ("علي","sur"), ("الي","vers"), ("قال","il dit"), ("لهم","à eux, pour eux"), ("ثم","puis, ensuite"), ("لكم","à vous, pour vous"),
 ("كان","il était"), ("به","par lui, en lui"), ("قل","dis !"), ("الارض+الارض","la terre"), ("ذلك","cela"), ("او","ou"),
 ("له","à lui"), ("الذي","celui qui"), ("هو","il, lui"), ("ءامنوا","ils ont cru"), ("هم","ils, eux"), ("قالوا","ils dirent"),
 ("كل","tout, chaque"), ("فيها","en elle, dedans"), ("كانوا","ils étaient"), ("عن","de, au sujet de"), ("انا","certes nous (innâ) · moi (anâ)"),
 ("اذا","quand, lorsque (idhâ) · alors (idhan)","إِذَا"), ("رب+ربك+ربهم+ربنا+ربكم+ربي+ربه","Seigneur"), ("يوم+اليوم","jour"), ("عليهم","sur eux"), ("شيء+شيا","chose"),
 ("هذا","ceci, celui-ci"), ("كفروا","ils ont mécru"), ("كنتم","vous étiez"), ("الناس+للناس","les gens, les hommes"),
 ("السموت","les cieux"), ("لم","ne… pas (passé)"), ("انه","certes il (innahu) · que lui, qu'il (annahu)","إِنَّهُ"), ("اذ","lorsque (dans le passé)"), ("عليكم","sur vous"),
 ("الكتب+كتب","le Livre, l'Écriture"), ("اني","certes je (innî) · que je (annî) · comment ? (annâ)"), ("منهم","d'entre eux"), ("عذاب+العذاب","châtiment"), ("بعد","après"),
 ("عليه","sur lui"), ("يايها","ô ! (appel : ô vous…, ô toi…)"), ("حتي","jusqu'à"), ("اولئك","ceux-là"), ("انما","seulement, ne… que"), ("ام","ou bien"),
 ("لقد","certes, déjà"), ("بل","mais plutôt"), ("قد","déjà, certes"), ("عند","auprès de"), ("قبل","avant"), ("خير","bien, meilleur"),
 ("يشاء","il veut"), ("الدنيا","ce monde-ci, ici-bas"), ("لكن","mais"), ("لو","si (supposition)"), ("السماء","le ciel"),
 ("الحق+بالحق","la vérité"), ("منكم","d'entre vous"), ("عليم","Omniscient, qui sait tout"), ("موسي","Moïse (Mûsâ)"),
 ("انهم","certes ils (innahum) · qu'ils (annahum)"), ("النار","le Feu"), ("لما","lorsque (lammâ) · pour ce que (li-mâ)","لَمَّا"), ("انزل","il a fait descendre (anzala) · a été descendu (unzila)","أَنزَلَ"), ("لمن","pour celui qui (li-man) · certes parmi (la-min)","لِمَن"),
 ("خلق","il a créé"), ("دون","en dehors de"), ("منه","de lui"), ("سبيل","chemin, voie"), ("يؤمنون","ils croient"),
 ("كذلك","ainsi"), ("مبين","clair, évident"), ("لنا","à nous"), ("تعملون","vous faites, vous œuvrez"), ("يعلمون","ils savent"),
 ("بين","entre"), ("قوم+القوم","peuple"), ("المؤمنين+المؤمنون","les croyants"), ("اليك","vers toi"), ("اليه","vers lui"),
 ("انتم","vous"), ("عنهم","d'eux"), ("اله","divinité"), ("انفسهم","eux-mêmes, leurs âmes"), ("جهنم","l'Enfer"),
 ("لك","à toi"), ("يعلم","il sait"), ("القيمة","la Résurrection"), ("الءاخرة+بالءاخرة","l'au-delà, la vie dernière"),
 ("غير","autre que"), ("هل","est-ce que ?"), ("رسول+الرسول+رسوله+رسولا","messager"), ("قلوبهم","leurs cœurs"), ("نحن","nous"),
 ("التي","celle qui"), ("يومئذ","ce jour-là"), ("الشيطن","Satan"), ("الحيوة","la vie"), ("جنت","jardins (du Paradis)"),
 ("كيف","comment ?"), ("العلمين","les mondes, l'univers"), ("الصلحت","les bonnes œuvres"),
]
toks = []
for n in range(1, 115):
    for a, v in enumerate(json.load(open(f"{ROOT}/data/quran/{n}.json", encoding="utf-8"))):
        for j, w in enumerate([x for x in v.split() if re.search(r"[ء-ي]", x)]):   # comme tokens() dans l'app
            toks.append((base(w), n, a+1, j+1, w))
form2i = {}
for i, (k, *_) in enumerate(WORDS):
    for f in k.split("+"): form2i.setdefault(f, i)
cnt = collections.Counter(); first = {}
for b, n, a, j, w in toks:
    i = form2i.get(b)
    if i is None and len(b) > 2 and b[0] in "وف": i = form2i.get(b[1:])
    if i is None: continue
    cnt[i] += 1
    if b == WORDS[i][0].split("+")[0] and i not in first:
        if len(WORDS[i]) > 2 and not re.sub(r"[ۖ-ۭ]", "", w).startswith(WORDS[i][2]): continue
        first[i] = [n, a, j, w]
miss = [WORDS[i][0] for i in range(len(WORDS)) if i not in first]
if miss: raise SystemExit("sans exemple : %s" % miss)
order = sorted(range(len(WORDS)), key=lambda i: -cnt[i])[:100]
out = [{"ar": first[i][3], "fr": WORDS[i][1], "n": cnt[i], "ref": first[i][:3]} for i in order]
cover = sum(cnt[i] for i in order) / len(toks)
js = ("/* Les 100 mots les plus fréquents du Coran — généré par scripts/build_freq.py (ne pas modifier à la main).\n"
      "   n = nombre d'occurrences (formes avec و / ف et formes regroupées comprises) ; ref = [sourate, verset, mot] d'un exemple. */\n"
      f"const FREQ_COVER = {cover:.4f};   // part des {len(toks)} mots du Coran couverte par cette liste\n"
      "const FREQ = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
open(f"{ROOT}/js/freq-data.js", "w", encoding="utf-8").write(js)
print(len(out), "mots, couverture", round(cover*100, 1), "%")
