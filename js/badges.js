/* ============================================================
   Sabaq — badges : des étapes concrètes à fêter pour rester motivé
   Chaque badge : [id, emoji, nom, description, test(stats), couleurs]
   ============================================================ */
function bstats(){
  const lessons = LESSONS.filter(l=>isDone(l.id)).length;
  const fullSur = SURAHS.filter(s=>memRatio(surahRefs(s.n))===1).length;
  const pages = new Set(Object.values(S.read.days).flat()).size;
  const goalDays = Object.values(S.read.days).filter(l=>S.read.goal && l.length>=S.read.goal).length;
  const st = S.stats || {};
  return { lessons, fullSur, pages, goalDays, st, streak: Math.max(streak(), S.bestStreak||0), xp: S.xp, verses: memCount(),
    letters: ALL_L.filter(i=>strength("L"+i)>=3).length, names: NAMES.filter((_,i)=>strength("N"+i)>=3).length,
    amma: juzRatio ? juzRatio(30) : 0,
    dhikrDays: Object.values(S.adhkar||{}).filter(d=>d.matin||d.soir).length, dhikrBoth: Object.values(S.adhkar||{}).filter(d=>d.matin&&d.soir).length };
}
const GOLD = ["#ffd60a","#ff9500"], GREEN = ["#30d158","#0a9f72"], BLUE = ["#64d2ff","#007aff"], PURPLE = ["#da8fff","#8e44ec"], PINK = ["#ff9dbb","#e0457b"], RED = ["#ff9f0a","#ff3b30"];
const BADGES = [
  ["first",   "🌱", "Premier pas",        "Terminer ta première leçon",                  b=>b.lessons>=1, GREEN],
  ["l10",     "📘", "Lecteur en herbe",   "Terminer 10 leçons",                          b=>b.lessons>=10, BLUE],
  ["path",    "🎓", "Parcours terminé",   "Terminer toutes les leçons du parcours",      b=>b.lessons>=LESSONS.length, GOLD],
  ["abc",     "🔤", "Alphabet maîtrisé",  "Connaître solidement les 28 lettres",         b=>b.letters>=28, BLUE],
  ["perfect", "🎯", "Sans faute",         "Finir une leçon sans aucune erreur",          b=>(b.st.perfect||0)>=1, RED],
  ["s3",      "🔥", "3 jours d'affilée",  "Pratiquer 3 jours de suite",                  b=>b.streak>=3, RED],
  ["s7",      "⚡", "Une semaine",        "Pratiquer 7 jours de suite",                  b=>b.streak>=7, GOLD],
  ["s30",     "🌙", "Un mois",            "Pratiquer 30 jours de suite",                 b=>b.streak>=30, PURPLE],
  ["xp1000",  "💎", "1 000 XP",           "Gagner 1 000 points d'expérience",            b=>b.xp>=1000, BLUE],
  ["sur1",    "📖", "Première sourate",   "Mémoriser une sourate entière",               b=>b.fullSur>=1, GREEN],
  ["sur10",   "🕌", "Dix sourates",       "Mémoriser 10 sourates entières",              b=>b.fullSur>=10, GOLD],
  ["amma",    "👑", "Juz ʿAmma",          "Mémoriser tout le 30e juz",                   b=>b.amma>=1, PURPLE],
  ["v100",    "💯", "100 versets",        "Mémoriser 100 versets",                       b=>b.verses>=100, GOLD],
  ["recite",  "🔁", "Fidèle révision",    "Réciter de mémoire 10 fois",                  b=>(b.st.recites||0)>=10, GREEN],
  ["talqin",  "🗣️", "Élève du talqîn",    "Écouter et répéter une sourate en talqîn",    b=>(b.st.talqin||0)>=1, PINK],
  ["goal",    "📅", "Objectif de lecture","Atteindre ton objectif de pages d'un jour",   b=>b.goalDays>=1, BLUE],
  ["p100",    "📜", "100 pages lues",     "Lire 100 pages du Mushaf",                    b=>b.pages>=100, GOLD],
  ["khatm",   "🏆", "Khatm",              "Lire les 604 pages du Coran",                 b=>b.pages>=604, PURPLE],
  ["n10",     "✨", "10 Noms",            "Mémoriser 10 des 99 Noms d'Allah",            b=>b.names>=10, GREEN],
  ["n99",     "🌟", "Les 99 Noms",        "Mémoriser les 99 Noms d'Allah",               b=>b.names>=99, GOLD],
  ["trace",   "✍️", "Calligraphe",        "Obtenir 3 étoiles en traçant 10 lettres",     b=>(b.st.trace3||0)>=10, PINK],
  ["dhikr1",  "🤲", "Premier dhikr",      "Terminer les adhkâr du matin ou du soir",     b=>b.dhikrDays>=1, GREEN],
  ["dhikr7",  "🌿", "Cœur qui se souvient","Adhkâr du matin et du soir pendant 7 jours", b=>b.dhikrBoth>=7, GOLD],
  ["dmem1",   "📿", "Une invocation par cœur","Mémoriser une invocation",                b=>(b.st.duas||0)>=1, GREEN],
  ["dmem10",  "🕊️", "Dix invocations",    "Mémoriser 10 invocations",                    b=>(b.st.duas||0)>=10, PURPLE],
  ["tasbih",  "✨", "Tasbîḥ complet",     "Terminer un tasbîḥ (33 · 33 · 33 ou 34)",     b=>(b.st.tasbih||0)>=1, BLUE],
  ["dawn",    "🌅", "Lève-tôt",           "Faire une séance avant 7 h du matin",         b=>(b.st.dawn||0)>=1, RED],
];
const badgeHTML = (x, on) => `<button class="bdg ${on?"":"off"}" style="--b1:${x[5][0]};--b2:${x[5][1]}" onclick="badgeInfo('${x[0]}')"><i>${x[1]}</i><small>${x[2]}</small></button>`;
function badgesHTML(){
  const got = S.badges || {}, n = BADGES.filter(x=>got[x[0]]).length;
  return `<div class="card"><div style="margin-bottom:14px"><b>${n} / ${BADGES.length} badges obtenus</b><br><small class="mut">Touche un badge pour voir comment l'obtenir</small></div>
    <div class="badges">${BADGES.map(x=>badgeHTML(x, got[x[0]])).join("")}</div></div>`;
}
function badgeInfo(id){
  const x = BADGES.find(b=>b[0]===id), d = (S.badges||{})[id];
  showBadge(x, d ? `Obtenu le ${new Date(d+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}` : "Pas encore obtenu", !!d);
}
function showBadge(x, sub, on=true){
  const p = document.createElement("div"); p.className = "bpop"; p.onclick = () => p.remove();
  p.innerHTML = `<div>${badgeHTML(x, on)}<h3>${x[2]}</h3><p>${x[3]}</p><p class="small">${sub}</p><button class="btn wide" onclick="this.closest('.bpop').remove()">${on?"Super !":"OK"}</button></div>`;
  document.body.appendChild(p);
}
/* Vérifie les badges (après chaque gain d'XP) ; un nouveau badge s'affiche en grand */
let _bT = 0;
function checkBadges(){
  clearTimeout(_bT);
  _bT = setTimeout(()=>{
    if(typeof META==="undefined" || !META) return;
    S.badges = S.badges || {}; const b = bstats(), fresh = [];
    for(const x of BADGES) if(!S.badges[x[0]]) { let ok = false; try{ ok = x[4](b); }catch(e){} if(ok){ S.badges[x[0]] = today(); fresh.push(x); } }
    if(!fresh.length) return; save();
    if(document.body.classList.contains("in-session") && SES) return;   // on attend la fin de la session pour ne pas déranger
    sfx("win"); confetti(); showBadge(fresh[0], fresh.length>1 ? `+ ${fresh.length-1} autre${fresh.length>2?"s":""} badge${fresh.length>2?"s":""} !` : "Nouveau badge !");
  }, 900);
}
function stat(k, n=1){ S.stats = S.stats || {}; S.stats[k] = (S.stats[k]||0) + n; save(); checkBadges(); }
/* le badge « Lève-tôt » */
const _addXP = addXP;
addXP = n => { _addXP(n); if(new Date().getHours() < 7 && !(S.stats||{}).dawn) stat("dawn"); else checkBadges(); };
