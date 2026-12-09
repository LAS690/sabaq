/* ============================================================
   Sabaq — badges et niveaux : des étapes concrètes à fêter pour rester motivé
   Chaque badge : [id, emoji, nom, description, valeur(stats), objectif, couleurs, catégorie]
   Obtenu quand valeur >= objectif ; la valeur sert aussi à afficher la progression (37 / 100).
   Les identifiants des anciens badges ne changent pas : les badges déjà obtenus restent.
   ============================================================ */
function bstats(){
  const lessons = LESSONS.filter(l=>isDone(l.id)).length;
  const fullSur = SURAHS.filter(s=>memRatio(surahRefs(s.n))===1).length;
  const pages = new Set(Object.values(S.read.days).flat()).size;
  const goalDays = Object.values(S.read.days).filter(l=>S.read.goal && l.length>=S.read.goal).length;
  const st = S.stats || {};
  return { lessons, fullSur, pages, goalDays, st, streak: Math.max(streak(), S.bestStreak||0), xp: S.xp, verses: memCount(), lv: level().lv,
    letters: ALL_L.filter(i=>strength("L"+i)>=3).length, names: NAMES.filter((_,i)=>strength("N"+i)>=3).length,
    amma: juzRatio ? juzRatio(30) : 0, has: n => memRatio(surahRefs(n))===1 ? 1 : 0,
    mzDays: Object.keys(S.manzil?.done||{}).length,
    dhikrDays: Object.values(S.adhkar||{}).filter(d=>d.matin||d.soir).length, dhikrBoth: Object.values(S.adhkar||{}).filter(d=>d.matin&&d.soir).length };
}
const GOLD = ["#ffd60a","#ff9500"], GREEN = ["#30d158","#0a9f72"], BLUE = ["#64d2ff","#007aff"], PURPLE = ["#da8fff","#8e44ec"], PINK = ["#ff9dbb","#e0457b"], RED = ["#ff9f0a","#ff3b30"];
const BADGE_CATS = [["learn","Apprendre à lire"],["quran","Coran"],["reg","Régularité"],["dua","Invocations"],["misc","Divers"]];
const BADGES = [
  // Apprendre à lire
  ["first",   "🌱", "Premier pas",        "Terminer ta première leçon",                  b=>b.lessons, 1, GREEN, "learn"],
  ["l10",     "📘", "Lecteur en herbe",   "Terminer 10 leçons",                          b=>b.lessons, 10, BLUE, "learn"],
  ["l25",     "📗", "Bon élève",          "Terminer 25 leçons",                          b=>b.lessons, 25, GREEN, "learn"],
  ["path",    "🎓", "Parcours terminé",   "Terminer toutes les leçons du parcours",      b=>b.lessons, ()=>LESSONS.length, GOLD, "learn"],
  ["abc",     "🔤", "Alphabet maîtrisé",  "Connaître solidement les 28 lettres",         b=>b.letters, 28, BLUE, "learn"],
  ["perfect", "🎯", "Sans faute",         "Finir une leçon sans aucune erreur",          b=>b.st.perfect||0, 1, RED, "learn"],
  ["perf10",  "🏹", "Précision",          "Finir 10 leçons sans aucune erreur",          b=>b.st.perfect||0, 10, PURPLE, "learn"],
  ["trace",   "✍️", "Calligraphe",        "Obtenir 3 étoiles en traçant 10 lettres",     b=>b.st.trace3||0, 10, PINK, "learn"],
  ["n10",     "✨", "10 Noms",            "Mémoriser 10 des 99 Noms d'Allah",            b=>b.names, 10, GREEN, "learn"],
  ["n99",     "🌟", "Les 99 Noms",        "Mémoriser les 99 Noms d'Allah",               b=>b.names, 99, GOLD, "learn"],
  // Coran
  ["v10",     "🌿", "Premiers versets",   "Mémoriser 10 versets",                        b=>b.verses, 10, GREEN, "quran"],
  ["v100",    "💯", "100 versets",        "Mémoriser 100 versets",                       b=>b.verses, 100, GOLD, "quran"],
  ["v500",    "📚", "500 versets",        "Mémoriser 500 versets",                       b=>b.verses, 500, PURPLE, "quran"],
  ["v1000",   "🏔️", "Mille versets",      "Mémoriser 1 000 versets",                     b=>b.verses, 1000, RED, "quran"],
  ["sur1",    "📖", "Première sourate",   "Mémoriser une sourate entière",               b=>b.fullSur, 1, GREEN, "quran"],
  ["sur10",   "🕌", "Dix sourates",       "Mémoriser 10 sourates entières",              b=>b.fullSur, 10, GOLD, "quran"],
  ["sur30",   "🌠", "Trente sourates",    "Mémoriser 30 sourates entières",              b=>b.fullSur, 30, PURPLE, "quran"],
  ["amma",    "👑", "Juz ʿAmma",          "Mémoriser tout le 30e juz",                   b=>b.amma, 1, PURPLE, "quran"],
  ["mulk",    "🛡️", "Al-Mulk",            "Mémoriser la sourate al-Mulk (67)",           b=>b.has(67), 1, BLUE, "quran"],
  ["yasin",   "💚", "Yâ-Sîn",             "Mémoriser la sourate Yâ-Sîn (36)",            b=>b.has(36), 1, GREEN, "quran"],
  ["kahf",    "⛰️", "Al-Kahf",            "Mémoriser la sourate al-Kahf (18)",           b=>b.has(18), 1, GOLD, "quran"],
  ["baqara",  "🌄", "Al-Baqara",          "Mémoriser la sourate al-Baqara en entier",    b=>b.has(2), 1, RED, "quran"],
  ["recite",  "🔁", "Fidèle révision",    "Réciter de mémoire 10 fois",                  b=>b.st.recites||0, 10, GREEN, "quran"],
  ["rec50",   "🧠", "Mémoire solide",     "Réciter de mémoire 50 fois",                  b=>b.st.recites||0, 50, PURPLE, "quran"],
  ["talqin",  "🗣️", "Élève du talqîn",    "Écouter et répéter une sourate en talqîn",    b=>b.st.talqin||0, 1, PINK, "quran"],
  ["tl1",     "🎙️", "Au micro",           "Faire vérifier une récitation au micro",      b=>b.st.tilawa||0, 1, BLUE, "quran"],
  ["tl10",    "🎧", "Zéro faute",         "Réciter 10 fois au micro sans aucune erreur", b=>b.st.tlperfect||0, 10, GOLD, "quran"],
  ["mz1",     "🔄", "Premier manzil",     "Faire ton manzil du jour",                    b=>b.mzDays, 1, GREEN, "quran"],
  ["mz30",    "🗓️", "Manzil fidèle",      "Faire ton manzil 30 jours",                   b=>b.mzDays, 30, PURPLE, "quran"],
  ["goal",    "📅", "Objectif de lecture","Atteindre ton objectif de pages d'un jour",   b=>b.goalDays, 1, BLUE, "quran"],
  ["goal30",  "📆", "Lecteur régulier",   "Atteindre ton objectif de lecture 30 jours",  b=>b.goalDays, 30, GOLD, "quran"],
  ["p100",    "📜", "100 pages lues",     "Lire 100 pages du Mushaf",                    b=>b.pages, 100, GOLD, "quran"],
  ["khatm",   "🏆", "Khatm",              "Lire les 604 pages du Coran",                 b=>b.pages, 604, PURPLE, "quran"],
  // Régularité
  ["s3",      "🔥", "3 jours d'affilée",  "Pratiquer 3 jours de suite",                  b=>b.streak, 3, RED, "reg"],
  ["s7",      "⚡", "Une semaine",        "Pratiquer 7 jours de suite",                  b=>b.streak, 7, GOLD, "reg"],
  ["s30",     "🌙", "Un mois",            "Pratiquer 30 jours de suite",                 b=>b.streak, 30, PURPLE, "reg"],
  ["s100",    "💫", "100 jours",          "Pratiquer 100 jours de suite",                b=>b.streak, 100, BLUE, "reg"],
  ["s365",    "🏅", "Une année",          "Pratiquer 365 jours de suite",                b=>b.streak, 365, GOLD, "reg"],
  ["xp1000",  "💎", "1 000 XP",           "Gagner 1 000 points d'expérience",            b=>b.xp, 1000, BLUE, "reg"],
  ["xp5000",  "💠", "5 000 XP",           "Gagner 5 000 points d'expérience",            b=>b.xp, 5000, PURPLE, "reg"],
  ["lv10",    "⭐", "Niveau 10",          "Atteindre le niveau 10",                      b=>b.lv, 10, GOLD, "reg"],
  ["lv20",    "🌞", "Niveau 20",          "Atteindre le niveau 20",                      b=>b.lv, 20, RED, "reg"],
  ["dawn",    "🌅", "Lève-tôt",           "Faire une séance avant 7 h du matin",         b=>b.st.dawn||0, 1, RED, "reg"],
  ["night",   "🌌", "Veilleur",           "Faire une séance après 22 h",                 b=>b.st.night||0, 1, BLUE, "reg"],
  // Invocations
  ["dhikr1",  "🤲", "Premier dhikr",      "Terminer les adhkâr du matin ou du soir",     b=>b.dhikrDays, 1, GREEN, "dua"],
  ["dhikr7",  "🌿", "Cœur qui se souvient","Adhkâr du matin et du soir pendant 7 jours", b=>b.dhikrBoth, 7, GOLD, "dua"],
  ["dhikr30", "🍃", "Un mois de dhikr",   "Adhkâr du matin et du soir pendant 30 jours", b=>b.dhikrBoth, 30, PURPLE, "dua"],
  ["dmem1",   "📿", "Une invocation par cœur","Mémoriser une invocation",                b=>b.st.duas||0, 1, GREEN, "dua"],
  ["dmem10",  "🕊️", "Dix invocations",    "Mémoriser 10 invocations",                    b=>b.st.duas||0, 10, PURPLE, "dua"],
  ["tasbih",  "✨", "Tasbîḥ complet",     "Terminer un tasbîḥ (33 · 33 · 33 ou 34)",     b=>b.st.tasbih||0, 1, BLUE, "dua"],
  ["tasb30",  "💎", "Trente tasbîḥ",      "Terminer 30 tasbîḥ",                          b=>b.st.tasbih||0, 30, GOLD, "dua"],
  // Divers
  ["share",   "📣", "Ambassadeur",        "Partager ta progression",                     b=>b.st.share||0, 1, PINK, "misc"],
];
const bTarget = x => typeof x[5]==="function" ? x[5]() : x[5];
const bVal = (x, b) => { try{ return +x[4](b) || 0; }catch(e){ return 0; } };
const badgeHTML = (x, on) => `<button class="bdg ${on?"":"off"}" style="--b1:${x[6][0]};--b2:${x[6][1]}" onclick="badgeInfo('${x[0]}')"><i>${x[1]}</i><small>${x[2]}</small></button>`;
/* Les prochains objectifs : badges non obtenus les plus proches */
function nextBadges(n=3){
  const got = S.badges || {}, b = bstats();
  return BADGES.filter(x=>!got[x[0]]).map(x=>{ const t = bTarget(x), v = Math.min(bVal(x,b), t); return {x, v, t, r: t ? v/t : 0}; })
    .filter(o=>o.t>1 || o.r>0).sort((p,q)=>q.r-p.r).slice(0, n);
}
const goalRow = o => `<button class="bgoal" onclick="badgeInfo('${o.x[0]}')"><span class="bgi" style="--b1:${o.x[6][0]};--b2:${o.x[6][1]}">${o.x[1]}</span><span class="grow"><b>${o.x[2]}</b><small>${o.x[3]}</small><span class="bar thin"><i style="width:${o.r*100}%"></i></span></span><small class="mut">${o.v}/${o.t}</small></button>`;
function badgesHTML(){
  const got = S.badges || {}, n = BADGES.filter(x=>got[x[0]]).length;
  const last = BADGES.filter(x=>got[x[0]]).sort((a,b)=>got[a[0]]<got[b[0]]?1:-1).slice(0,4);
  const nx = nextBadges(3);
  return `<div class="card"><div class="sp" style="margin-bottom:12px"><b>${n} / ${BADGES.length} badges</b><button class="link-sm" style="padding:0" onclick="badgesView()">Tout voir ›</button></div>
    ${last.length ? `<div class="badges">${last.map(x=>badgeHTML(x, true)).join("")}</div>` : ""}
    ${nx.length ? `<p class="small mut" style="margin:14px 0 4px">Prochains objectifs</p>${nx.map(goalRow).join("")}` : ""}</div>`;
}
function badgesView(){
  setTab("me");
  const got = S.badges || {}, b = bstats(), n = BADGES.filter(x=>got[x[0]]).length;
  $("#app").innerHTML = `${back("go('me')","Moi")}${largeTitle("Badges", `${n} sur ${BADGES.length} obtenus`)}
  ${BADGE_CATS.map(([c,l])=>{ const L = BADGES.filter(x=>x[7]===c), k = L.filter(x=>got[x[0]]).length;
    return `<h2 class="sec">${l} <small class="mut">${k}/${L.length}</small></h2><div class="card"><div class="badges">${L.map(x=>badgeHTML(x, got[x[0]])).join("")}</div></div>`; }).join("")}
  <p class="foot">Touche un badge pour voir où tu en es.</p>`;
  toTop();
}
function badgeInfo(id){
  const x = BADGES.find(b=>b[0]===id), d = (S.badges||{})[id];
  if(d) return showBadge(x, `Obtenu le ${new Date(d+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}`, true);
  const t = bTarget(x), v = Math.min(bVal(x, bstats()), t);
  showBadge(x, t>1 ? `<span class="bar thin" style="display:block;margin:10px 0 6px"><i style="width:${v/t*100}%"></i></span>${v} / ${t}` : "Pas encore obtenu", false);
}
function showBadge(x, sub, on=true){
  const p = document.createElement("div"); p.className = "bpop"; p.onclick = () => p.remove();
  p.innerHTML = `<div>${badgeHTML(x, on)}<h3>${x[2]}</h3><p>${x[3]}</p><p class="small">${sub}</p><button class="btn wide" onclick="this.closest('.bpop').remove()">${on?"Super !":"OK"}</button></div>`;
  document.body.appendChild(p);
}

/* ---------- Niveaux : un titre, et un gel de série offert à chaque niveau (3 au plus) ---------- */
const LV_TITLES = [[1,"Premiers pas"],[5,"Apprenti"],[10,"Élève assidu"],[15,"Lecteur régulier"],[20,"Lecteur confirmé"],[30,"Persévérant"],[40,"Exemplaire"]];
const lvTitle = lv => LV_TITLES.filter(([n])=>lv>=n).at(-1)[1];
const lvNextTitle = lv => LV_TITLES.find(([n])=>n>lv);
function checkLevel(){
  const lv = level().lv;
  if(!S.lvSeen){ S.lvSeen = lv; save(); return false; }          // première fois : on part du niveau actuel, sans fête
  if(lv <= S.lvSeen) return false;
  const gel = S.freeze < FREEZE_MAX; if(gel) S.freeze++;
  S.lvSeen = lv; save();
  const nt = lvNextTitle(lv);
  if(!S.set.kid) return false;   // v4.1 : niveaux seulement en mode enfant (on les compte quand même)
  const p = document.createElement("div"); p.className = "bpop"; p.onclick = () => p.remove();
  p.innerHTML = `<div><div class="lvbig">${lv}</div><h3>Niveau ${lv}</h3><p>${lvTitle(lv)}</p>
    <p class="small">${gel ? `${ic("snow")} Récompense : un gel de série (tu en as ${S.freeze})` : `Tes ${FREEZE_MAX} gels de série sont déjà pleins`}${nt ? `<br>Prochain titre au niveau ${nt[0]} : ${nt[1]}` : ""}</p>
    <button class="btn wide" onclick="this.closest('.bpop').remove()">Super !</button></div>`;
  document.body.appendChild(p); sfx("win"); confetti();
  return true;
}

/* Vérifie les badges et le niveau (après chaque gain d'XP) ; un nouveau badge s'affiche en grand */
let _bT = 0;
function checkBadges(){
  clearTimeout(_bT);
  _bT = setTimeout(()=>{
    if(typeof META==="undefined" || !META) return;
    if(document.body.classList.contains("in-session") && SES) return;   // on attend la fin de la session pour ne pas déranger
    if(document.querySelector(".bpop")) return;
    if(checkLevel()) return;
    S.badges = S.badges || {}; const b = bstats(), fresh = [];
    for(const x of BADGES) if(!S.badges[x[0]] && bVal(x, b) >= bTarget(x)){ S.badges[x[0]] = today(); fresh.push(x); }
    if(!fresh.length) return; save();
    if(!S.set.kid) return toast(`Nouveau badge : ${fresh[0][2]}${fresh.length>1 ? ` (+${fresh.length-1})` : ""}`);
    sfx("win"); confetti(); showBadge(fresh[0], fresh.length>1 ? `+ ${fresh.length-1} autre${fresh.length>2?"s":""} badge${fresh.length>2?"s":""} !` : "Nouveau badge !");
  }, 900);
}
function stat(k, n=1){ S.stats = S.stats || {}; S.stats[k] = (S.stats[k]||0) + n; save(); checkBadges(); }
/* les badges « Lève-tôt » et « Veilleur » */
const _addXP = addXP;
addXP = n => { _addXP(n); const h = new Date().getHours(), s = S.stats||{};
  if(h < 7 && !s.dawn) stat("dawn"); else if(h >= 22 && !s.night) stat("night"); else checkBadges(); };
