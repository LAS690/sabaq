"""Génère le dossier de relecture (relecture/index.html) et la page des sources (relecture/sources.html).

Entrées :
  relecture/inventaire-v2.9.json : inventaire mot pour mot de ce que l'app a écrit (sections → items, id A1…C417)
  relecture/verifications.json   : verdict sourcé de chaque item (ok / fix / teacher), après recherche et contre-vérification
Sortie :
  index.html   : ce qu'il reste à faire relire par un enseignant (points non tranchés, corrections à confirmer, écoutes)
  sources.html : pour chacun des 881 points, le verdict et les sources consultées (page publique de transparence)
Usage : python scripts/build_relecture.py
"""
import json, html, os, re
ROOT = os.path.join(os.path.dirname(__file__), "..", "relecture")
inv = json.load(open(os.path.join(ROOT, "inventaire-v2.9.json"), encoding="utf-8"))
ver = json.load(open(os.path.join(ROOT, "verifications.json"), encoding="utf-8"))
E = lambda s: html.escape(s or "")
ROLES = {"tajwid": ("A", "Tajwîd"), "langue": ("B", "Langue arabe"), "sciences": ("C", "Sciences islamiques")}
ORDER = ["tajwid", "langue", "sciences"]
secs = sorted([s for a in inv for s in a["sections"]], key=lambda s: s["sid"])
VERS = "2.10"

def ar(t): return f'<span class="ar" dir="rtl" lang="ar">{E(t)}</span>' if t else ""
def link(u):
    u = (u or "").strip()
    return u if re.match(r"^https?://", u) else ""
def srcs(v):
    out = []
    for s in v.get("sources") or []:
        u = link(s.get("url"))
        t = E(s.get("title"))
        out.append(f'<li>{f"<a href=\"{E(u)}\" rel=\"noopener\">{t}</a>" if u else t}{" — " + E(s.get("says")) if s.get("says") else ""}</li>')
    return f'<ul class="src">{"".join(out)}</ul>' if out else ""
def proposal(v):
    p = v.get("proposal") or {}
    bits = []
    if p.get("ar"): bits.append(ar(p["ar"]))
    if p.get("text"): bits.append(f'<div class="txt">{E(p["text"])}</div>')
    if p.get("cited"): bits.append(f'<div class="cited">Référence : {E(p["cited"])}</div>')
    if p.get("code") and not bits: bits.append('<div class="cited">Correction dans le fonctionnement de l\'app (calcul, affichage).</div>')
    return "".join(bits)

CSS = """
@font-face{font-family:Amiri;src:url(../fonts/amiri-quran.woff2) format("woff2")}
:root{--ink:#1d1d1f;--mut:#6e6e73;--line:#d2d2d7;--ac:#0a9f72;--warn:#b25000;--ok:#1e8e3e}
*{box-sizing:border-box}
body{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:var(--ink);max-width:980px;margin:0 auto;padding:32px 20px 80px}
h1{font-size:32px;letter-spacing:-.02em;margin:0 0 6px} h2{font-size:22px;margin:40px 0 8px} h3{font-size:17px;margin:28px 0 8px}
h2.part{border-top:3px solid var(--ac);padding-top:14px}
p,li{max-width:74ch} small,.mut{color:var(--mut)} a{color:var(--ac)}
.kv{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0}
.kv div{border:1px solid var(--line);border-radius:12px;padding:10px 12px} .kv b{display:block;font-size:22px}
table{width:100%;border-collapse:collapse;font-size:14px}
th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;border-bottom:1px solid var(--line);padding:6px 8px}
td{border-bottom:1px solid var(--line);padding:8px;vertical-align:top}
td.id{width:70px;font-weight:600;white-space:nowrap} td.id small{display:block;font-weight:400;white-space:normal;overflow-wrap:anywhere;font-size:11px}
td.ck{width:130px;font-size:13px} td.ck label{display:block} td.ck .note{border-bottom:1px dotted var(--line);height:34px}
.ar{display:block;font-family:Amiri,"Amiri Quran","Scheherazade New","Noto Naskh Arabic",serif;font-size:21px;line-height:1.9;text-align:right}
.txt{white-space:pre-wrap} .cited{margin-top:4px;font-size:13px;color:var(--mut)}
.before{color:var(--mut);text-decoration:line-through;text-decoration-color:#c7c7cc}
.why{margin-top:6px;font-size:13px} .q{margin-top:6px;font-size:14px;font-weight:600}
ul.src{margin:6px 0 0;padding-left:18px;font-size:12.5px;color:var(--mut)} ul.src li{max-width:none}
.tag{display:inline-block;font-size:11px;font-weight:600;border-radius:6px;padding:1px 6px;margin-left:4px}
.tag.ok{background:#e8f5ec;color:var(--ok)} .tag.fix{background:#fff3e3;color:var(--warn)} .tag.teacher{background:#eef1ff;color:#3449c9}
.free{margin-top:10px;border:1px dashed var(--line);border-radius:10px;height:80px;padding:8px;color:var(--mut);font-size:13px}
.box{border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:14px 0}
.sig{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px;margin-top:12px} .sig div{border-bottom:1px solid var(--ink);height:44px;font-size:13px;color:var(--mut)}
input.find{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:10px;margin:8px 0 4px}
@media print{body{padding:0;font-size:10.5pt} a{color:inherit;text-decoration:none} h2.part{break-before:page} tr{break-inside:avoid} .noprint{display:none}}
@media (max-width:640px){.kv{grid-template-columns:1fr 1fr} td.ck{width:96px}}
"""

items = [(it, s) for s in secs for it in s["items"]]
n_ok = sum(1 for it, _ in items if ver[it["id"]]["verdict"] == "ok")
n_fix = sum(1 for it, _ in items if ver[it["id"]]["verdict"] == "fix")
n_t = sum(1 for it, _ in items if ver[it["id"]]["verdict"] == "teacher")
confirm = [(it, s) for it, s in items if ver[it["id"]]["verdict"] == "fix" and ver[it["id"]].get("confidence") != "haute"]
open_q = [(it, s) for it, s in items if ver[it["id"]]["verdict"] == "teacher"]

# ---------- Dossier pour les enseignants ----------
def row_confirm(it, s):
    v = ver[it["id"]]
    return f'''<tr><td class="id">{it["id"]}<small>{E(it["ref"])}</small></td>
<td><div class="before">{ar(it.get("ar"))}{E(it["text"])}{(" · " + E(it["cited"])) if it.get("cited") else ""}</div>
<div style="margin-top:6px"><b>Devient :</b>{proposal(v)}</div><div class="why">{E(v["reason"])}</div>{srcs(v)}</td>
<td class="ck"><label>☐ D'accord</label><label>☐ Pas d'accord</label><div class="note"></div></td></tr>'''
def row_open(it, s):
    v = ver[it["id"]]
    return f'''<tr><td class="id">{it["id"]}<small>{E(it["ref"])}</small></td>
<td>{ar(it.get("ar"))}<div class="txt">{E(it["text"])}</div><div class="q">Question : {E(v.get("question") or v["reason"])}</div>{srcs(v)}</td>
<td class="ck"><label>☐ Juste</label><label>☐ À corriger</label><div class="note"></div></td></tr>'''

LISTEN = [
 ("É1", "Nom des 28 lettres (Alphabet › chaque lettre › bouton haut-parleur)", "Un seul enregistrement (Wikipédia arabe, contributeur Ibraheem alex), découpé lettre par lettre. Le nom de chaque lettre est-il bien prononcé ?"),
 ("É2", "Audio des invocations (Invocations › une catégorie › déplier une invocation › écouter)", "Enregistrements de Ḥiṣn al-Muslim (hisnmuslim.com), associés automatiquement quand le texte correspond à 85 % au moins. L'audio correspond-il bien au texte affiché ? Il y a 47 invocations avec audio."),
 ("É3", "Couleurs du tajwîd (Coran › un passage › réglage « Couleurs du tajwîd »)", "Les couleurs sont calculées automatiquement (ghunna, madd, qalqala, lettres non prononcées). Un coup d'œil sur al-Fâtiḥa et quelques sourates de Juz ʿAmma suffit : voyez-vous une couleur fausse ?"),
]
listen_rows = "".join(f'<tr><td class="id">{a}</td><td><b>{E(b)}</b><div class="why">{E(c)}</div></td><td class="ck"><label>☐ Juste</label><label>☐ À corriger</label><div class="note"></div></td></tr>' for a, b, c in LISTEN)

dossier = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sabaq · Dossier de relecture</title><meta name="robots" content="noindex"><style>{CSS}</style></head><body>
<small>Dossier de relecture · Sabaq version {VERS}</small>
<h1>Sabaq · Dossier de relecture</h1>
<p>Sabaq est une application gratuite, en français, pour apprendre à lire l'arabe du Coran et le mémoriser : alphabet, tajwîd, mémorisation, invocations. Elle est sans compte, sans publicité, et rien ne quitte le téléphone de l'utilisateur.</p>
<p>Nous avons recensé, mot pour mot, les <b>{len(items)} textes</b> que l'application a écrits elle-même (le reste vient d'éditions reconnues : texte Tanzil, traduction Hamidullah du Complexe du Roi Fahd, Tafsîr al-Mukhtaṣar, La Citadelle du Musulman). Chacun a été vérifié dans des sources reconnues, puis contre-vérifié :</p>
<div class="kv"><div><b>{n_ok}</b><small>confirmés, sources à l'appui</small></div><div><b>{n_fix}</b><small>corrigés d'après les sources</small></div><div><b>{len(confirm)}</b><small>corrections à confirmer</small></div><div><b>{n_t + len(LISTEN)}</b><small>points à trancher ou écouter</small></div></div>
<p>Il ne reste donc que <b>{len(confirm) + n_t + len(LISTEN)} points</b> pour lesquels un enseignant est nécessaire. Le détail de toutes les vérifications, avec leurs sources, est public : <a href="sources.html">sources.html</a>.</p>

<h2>Comment relire</h2>
<ol>
<li><b>Partie 1 · Écouter</b> : trois vérifications à faire dans l'application elle-même (<a href="https://las690.github.io/sabaq/">las690.github.io/sabaq</a>), qu'aucune recherche écrite ne peut remplacer.</li>
<li><b>Partie 2 · Trancher</b> : les points où nous n'avons pas trouvé de réponse sûre.</li>
<li><b>Partie 3 · Confirmer</b> : les corrections faites avec une confiance seulement « moyenne » (souvent une divergence entre savants, ou un hadith dont le jugement varie). L'ancien texte est barré, le nouveau suit, avec la raison et les sources. Cochez « D'accord » ou « Pas d'accord ».</li>
</ol>
<p>Les références de hadiths suivent la numérotation de sunnah.com ; les jugements viennent de sunnah.com et dorar.net. Pour la lecture, l'app suit Ḥafṣ ʿan ʿÂṣim par la voie de ash-Shâṭibiyya (Mushaf de Médine). Vous pouvez imprimer ce dossier ou répondre par message avec les numéros. Merci, qu'Allah vous récompense.</p>

<h2 class="part">Partie 1 · Écouter dans l'application</h2>
<table><thead><tr><th>N°</th><th>Quoi</th><th>Avis</th></tr></thead><tbody>{listen_rows}</tbody></table>

<h2 class="part">Partie 2 · Points à trancher ({len(open_q)})</h2>
<table><thead><tr><th>N°</th><th>Ce que l'app affiche</th><th>Avis</th></tr></thead><tbody>{"".join(row_open(it, s) for it, s in open_q)}</tbody></table>

<h2 class="part">Partie 3 · Corrections à confirmer ({len(confirm)})</h2>
<table><thead><tr><th>N°</th><th>Avant → après</th><th>Avis</th></tr></thead><tbody>{"".join(row_confirm(it, s) for it, s in confirm)}</tbody></table>

<h2 class="part">Attestation de relecture</h2>
<div class="box">
<p>Je soussigné(e) atteste avoir relu le dossier de relecture de Sabaq (version {VERS}) et transmis mes remarques.</p>
<p>☐ J'accepte que mon nom et ma fonction soient affichés dans l'application (« Relu par… »). &nbsp; ☐ Je préfère rester anonyme.</p>
<div class="sig"><div>Nom et prénom</div><div>Fonction, établissement</div><div>Ijâza ou diplôme (si vous le souhaitez)</div><div>Date</div><div>Contact</div><div>Signature</div></div>
<p style="margin-top:18px">Remarques générales :</p><div class="free" style="height:140px"></div></div>
</body></html>'''
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(dossier)

# ---------- Page publique des sources ----------
LAB = {"ok": ("ok", "Confirmé"), "fix": ("fix", "Corrigé"), "teacher": ("teacher", "En relecture")}
body = ""
for role in ORDER:
    p, name = ROLES[role]
    body += f'<h2 class="part">{p} · {name}</h2>'
    for s in [s for s in secs if s["reviewer"] == role]:
        rows = ""
        for it in s["items"]:
            v = ver[it["id"]]; cls, lab = LAB[v["verdict"]]
            now = proposal(v) if v["verdict"] == "fix" else (ar(it.get("ar")) + f'<div class="txt">{E(it["text"])}</div>' + (f'<div class="cited">Référence : {E(it["cited"])}</div>' if it.get("cited") else ""))
            before = f'<div class="before" style="margin-top:6px">Avant : {E(it["text"])}</div>' if v["verdict"] == "fix" else ""
            rows += f'<tr data-q="{E((it["text"] + " " + (it.get("ar") or "") + " " + it["id"]).lower())}"><td class="id">{it["id"]}<small>{E(it["ref"])}</small></td><td>{now}{before}<div class="why"><span class="tag {cls}">{lab}</span> {E(v["reason"])}</div>{srcs(v)}</td></tr>'
        body += f'<h3>{E(s["title"])}</h3><table><tbody>{rows}</tbody></table>'

sources = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sabaq · Sources et vérifications</title><style>{CSS}</style></head><body>
<p class="noprint"><a href="../">← Retour à Sabaq</a></p>
<h1>Sources et vérifications</h1>
<p>Tout ce que Sabaq affiche vient soit d'une édition reconnue, reprise telle quelle, soit d'un texte écrit pour l'app. Ces {len(items)} textes ont chacun été vérifiés dans des sources reconnues et contre-vérifiés ; cette page donne, pour chacun, le résultat et les sources consultées.</p>
<div class="kv"><div><b>{len(items)}</b><small>textes vérifiés</small></div><div><b>{n_ok}</b><small>confirmés</small></div><div><b>{n_fix}</b><small>corrigés</small></div><div><b>{n_t}</b><small>en relecture par un enseignant</small></div></div>
<h2>Éditions reprises telles quelles</h2>
<ul>
<li>Texte du Coran : Tanzil.net (écriture uthmani, Ḥafṣ ʿan ʿÂṣim) ; texte de Warsh : Complexe du Roi Fahd.</li>
<li>Traduction des sens du Coran : M. Hamidullah, édition revue par le Complexe du Roi Fahd (QuranEnc.com).</li>
<li>Tafsîr court : Résumé de l'Exégèse du noble Coran (al-Mukhtaṣar fî at-Tafsîr), Centre de Tafsîr pour les études coraniques, traduction française (QuranEnc.com).</li>
<li>Invocations : La Citadelle du Musulman (Ḥiṣn al-Muslim, Saʿîd al-Qaḥṭânî), traduction de « Message des deux Saintes Mosquées » (Présidence des affaires des deux Saintes Mosquées).</li>
<li>Audio : récitants d'EveryAyah.com, audio mot à mot de Quran.com, invocations de hisnmuslim.com, nom des lettres de Wikipédia arabe (licence GFDL).</li>
</ul>
<h2>Méthode</h2>
<p>Lecture : Ḥafṣ ʿan ʿÂṣim par la voie de ash-Shâṭibiyya (Mushaf de Médine). Hadiths : numérotation de sunnah.com, jugements de sunnah.com et dorar.net (al-Albânî, Shuʿayb al-Arnaʾûṭ, Ibn Ḥajar…) ; un mérite d'authenticité discutée est signalé comme tel. En cas de divergence entre savants, l'app suit l'avis majoritaire. Les textes évidents (par exemple la forme d'une lettre) sont confirmés par une source commune à leur section.</p>
<p>Une erreur ? Écris-nous en donnant le numéro du texte (par exemple C36).</p>
<input class="find noprint" type="search" placeholder="Rechercher un mot, un numéro…" oninput="const q=this.value.toLowerCase();document.querySelectorAll('tr[data-q]').forEach(r=>r.style.display=!q||r.dataset.q.includes(q)?'':'none')">
{body}
</body></html>'''
open(os.path.join(ROOT, "sources.html"), "w", encoding="utf-8").write(sources)
print(len(items), "items ·", n_ok, "ok ·", n_fix, "corrigés ·", n_t, "à trancher ·", len(confirm), "à confirmer")
