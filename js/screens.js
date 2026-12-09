/* ============================================================
   Sabaq — écrans : Aujourd'hui · Apprendre · (Coran : hifz.js) · Moi
   Principe : 4 onglets, au plus 1 niveau de sous-onglets, un bouton principal par écran.
   ============================================================ */
const TABS = [["today","today","Aujourd'hui"],["learn","learn","Apprendre"],["quran","quran","Coran"],["douas","dua","Douas"],["me","me","Moi"]];
let curTab = "today", learnSub = "path";
function go(t, sub){
  if(!NOW) stopAudio(); if(typeof tqMicClose==="function") tqMicClose(); CURPAGE = null; if(SES){ endSessionUI(); SES=null; }
  document.body.classList.remove("in-session"); document.querySelectorAll(".bpop").forEach(e=>e.remove());
  if(t==="home") t = "today";                       // compatibilité
  curTab = t; if(sub) learnSub = sub; renderNav();
  ({today:todayView, learn:learnTab, quran:quranView, douas:duasView, me:meView})[t]();
  miniRender();
  toTop();
}
function setTab(t){ if(curTab!==t){ curTab=t; renderNav(); } }   // garde l'onglet actif juste
function renderNav(){
  $("#nav").innerHTML = `<div class="brand"><img src="icons/favicon-64.png" alt=""> Sabaq</div>` + TABS.map(x=>`<button class="${x[0]===curTab?"on":""}" onclick="haptic();go('${x[0]}')" aria-label="${x[2]}"${x[0]===curTab?' aria-current="page"':""}>${ic(x[1])}<span>${x[2]}</span></button>`).join("");
}
const back = (fn,label="Retour") => `<button class="back" onclick="${fn}">${ic("back")}${label}</button>`;
const here = () => `go('${curTab}')`;               // où revenir après une session

/* ---------------- Cartes de présentation (leçons) ---------------- */
function describeCluster(cl){
  const b = cl[0]; const sp = SPECIALS.find(x=>x.g===b);
  const li = L(b); let name = sp ? sp.n : li>=0 ? LETTERS[li].n : (b==="ى"?"Alif maqṣûra":b==="ة"?"Tâ' marbûṭa":b);
  const MN = {"َ":"fatha","ِ":"kasra","ُ":"damma","ْ":"soukoun","ۡ":"soukoun","ّ":"shadda","ً":"tanwîn an","ٍ":"tanwîn in","ٌ":"tanwîn un","ٰ":"alif suscrit","ٓ":"madda"};
  const marks = [...cl.slice(1)].map(m=>MN[m]).filter(Boolean);
  return {name, marks};
}
function wordBreakdown(ar){
  return `<div class="brk ar">${clusters(ar).map(c=>{const d=describeCluster(c); return `<span><b>${c}</b><small>${d.name}</small><small class="dim">${d.marks.join(" + ")}</small></span>`}).join("")}</div><p class="small mut center">Lis de droite à gauche ←</p>`;
}
function teachHTML(c){
  if(c.k==="letter"){ const l=LETTERS[c.i];
    return `${big(l.c,"xl")}<h2 class="center">${l.n} <span class="pill ${HEAVY.includes(c.i)?"heavy":""}">${soundLabel(c.i)}</span></h2>
    <div class="center"><div class="saypair">${sayBtn(`playLetter(${c.i})`)}${qlOn()?micBtn(`sayNameMic(${c.i})`):""}</div><p class="small mut center">Écoute le nom de la lettre, puis répète-le${qlOn()?" : touche le micro pour vérifier (il peut se tromper)":""}.</p></div>
    ${c.i>0?`<div class="row center">${["fa","ki","da"].map(v=>sylChip(c.i,v)).join("")}</div>`:""}${sayHint()}
    <div class="info"><b>La reconnaître :</b> ${l.h}</div>
    <div class="info"><b>La prononcer :</b> ${l.a}<div class="zones"><span class="on">Point d'articulation : ${ZONES[l.z]}</span></div></div>`; }
  if(c.k==="form"){ const l=LETTERS[c.i];
    return `<h2 class="center">${l.n} <span class="pill">${soundLabel(c.i)}</span></h2><div class="forms ar">${["i","m","f","s"].map(p=>`<span>${formOf(l.c,p)}<small>${POS[p]}</small></span>`).join("")}</div>
    ${NOCONN.includes(l.c)?`<div class="tip">⚠️ ${l.n} ne s'attache <b>jamais</b> à la lettre suivante : elle n'a que 2 formes (seule / fin).</div>`:`<div class="info">${l.h}</div>`}`; }
  if(c.k==="concept") return `${c.ar?big(c.ar,"word"):""}<h2>${c.title}</h2><div class="info">${c.html}</div>
    ${c.pairs?`<div class="lh">${c.pairs.map(p=>`<div>${p.map(i=>`<button class="chip ar ${HEAVY.includes(i)?"heavy":""}" onclick="playLetter(${i})">${LETTERS[i].c}<small>${soundLabel(i)}</small></button>`).join("")}</div>`).join("")}</div>`:""}`;
  if(c.k==="vowel"){ const v=VOW[c.v]; const ex=[1,23,12].map(i=>syl(i,c.v));
    return `${big(syl(1,c.v).ar,"xl")}<h2 class="center">${v.n}</h2><div class="info">${v.d}</div><div class="row center">${[1,23,12].map(i=>sylChip(i,c.v)).join("")}</div>${qlOn()&&SAY_V[c.v]?`<p class="small mut center">Touche une syllabe, puis dis-la : QuranLab vérifie la lettre et la voyelle (il peut se tromper).</p>`:""}${sayHint()}`; }
  if(c.k==="table") return `<h2>Lis à voix haute</h2><div class="stable ar">${c.ids.map(i=>{const s=syl(i,c.v);return `<span>${s.ar}<small>${s.tr}</small></span>`}).join("")}</div><p class="small mut">Astuce : lis chaque ligne de droite à gauche, comme dans la Qaida.</p>`;
  if(c.k==="word"){ const w=WORDS[c.w];
    return `${big(w.ar,"word xl")}<h2 class="center">« ${w.tr} »</h2><p class="center mut">${w.fr} · <small>${SUR(w.s)?.name||""} ${w.s}:${w.a}</small></p><div class="center">${sayBtn(`playWord(${w.s},${w.a},${w.w},'${w.ar}')`)}<p class="small mut center">Audio : le mot du Coran, d'après l'enregistrement mot à mot de Quran.com.</p></div>${wordBreakdown(w.ar)}`; }
  if(c.k==="special"){ const x=SPECIALS[c.x];
    return `${big(x.g,"xl")}<h2 class="center">${x.n} <span class="pill">${x.tr}</span></h2><div class="info">${x.r}</div><p class="center">Exemple : <span class="ar inl lg">${x.ex}</span></p>`; }
  if(c.k==="taj"){ const r=TJ(c.id);
    return `<h2>${r.t}</h2><div class="info">${r.d}</div>${r.ex.map(e=>`<div class="exbox"><div class="ar word">${e[0]}</div><small>${e[1]} · ${SUR(e[2])?.name||"sourate "+e[2]} ${e[2]}:${e[3]}</small><br><button class="btn ghost sm" onclick="playRefs([[${e[2]},${e[3]}]])">🎧 Écouter le verset</button></div>`).join("")}`; }
  return "";
}

/* =================== ☀️ AUJOURD'HUI =================== */
function startLesson(id){
  const les = lessonById(id);
  if(!LESSONS.some(l=>isDone(l.id))) funnel("4-1re-lecon-commencee", "1re leçon commencée");
  startSession({title:les.title, lesson:id, queue:buildLessonQueue(les), after:here()});
}
/* Nos réseaux : une adresse vide = « bientôt » (ne mettre que des adresses confirmées par le CM) */
const TIKTOK_URL = "https://www.tiktok.com/@sabaq.fr";
const reseauxList = () => [["mail","Mail", "mailto:contact@sabaq.fr", "contact@sabaq.fr"], ["xlogo","X", "https://x.com/Sabaq_fr", "@Sabaq_fr"], ["insta","Instagram", "https://www.instagram.com/sabaq.fr/", "@sabaq.fr"],
  ["youtube","YouTube", "https://www.youtube.com/@sabaq_fr", "@sabaq_fr"], ["tiktok","TikTok", TIKTOK_URL, "@sabaq.fr"]];
const reseauxRow = ([i,n,url,sub]) => `<a class="set link" href="${url}"${url.startsWith("http")?' target="_blank" rel="noopener"':""}><span class="setic">${ic(i)}<span><b>${n}</b>${sub?`<small class="mut">${sub}</small>`:""}</span></span></a>`;
/* v4.5.8 : message de nouveauté « Sabaq est sur les réseaux », une seule fois (S.socialSeen, gardé avec la progression, donc aussi après une mise à jour) ;
   jamais en mode enfant, jamais au tout premier lancement, jamais par-dessus un autre panneau (on réessaie quelques secondes plus tard). */
function socialCheck(){
  if(S.socialSeen || S.set.kid) return;
  if(!S.onboarded && !S.xp && !memCount() && !Object.keys(S.done || {}).length) return;      // tout premier lancement : l'accueil d'abord
  // un autre panneau (nouveautés, badge gagné, rappel…) est ouvert : on attend qu'il soit fermé, sans limite de temps
  if(document.querySelector(".bpop, .sheetbg, .intro") || document.body.classList.contains("in-session")){ clearTimeout(socialCheck.t); socialCheck.t = setTimeout(socialCheck, 2500); return; }
  S.socialSeen = true; save();
  sheet(`<h3>Nouveau : Sabaq est sur les réseaux !</h3><p class="mut">Suis-nous.</p><div class="group">${reseauxList().filter(r => r[0] !== "mail" && r[2]).map(reseauxRow).join("")}</div>
    <button class="btn wide" onclick="closeSheet()">Fermer</button>`);
}
function reseauxOpen(){
  const R = reseauxList();
  sheet(`<h3>Nos réseaux</h3><div class="group">${R.map(([i,n,url,sub])=> url
    ? `<a class="set link" href="${url}"${url.startsWith("http")?' target="_blank" rel="noopener"':""}><span class="setic">${ic(i)}<span><b>${n}</b>${sub?`<small class="mut">${sub}</small>`:""}</span></span></a>`
    : `<div class="set" aria-disabled="true" style="opacity:.55"><span class="setic">${ic(i)}<span><b>${n}</b><small class="mut">Bientôt</small></span></span></div>`).join("")}</div>
    <button class="btn ghost wide" onclick="closeSheet()">Fermer</button>`);
}
function todayView(){
  const nx = nextLesson(), due = dueItems().length, seen = Object.keys(S.srs).length;
  const order = passageOrder(), prog = order.filter(k=>pasStatus(k)==="prog"), dueQ = pasDue();
  const g = Math.min(1, xpToday()/S.goal), st = streak();
  const lessonToday = Object.values(S.done).some(d=>d.d===today() && !d.placed);
  const TI = {"🤲":["dua","#ff9500"],"📘":["learn","#007aff"],"🏁":["trophy","#34c759"],"🔁":["refresh","#ff9500"],"🧠":["brain","#af52de"],"📖":["quran","#0a9f72"],"🔄":["refresh","#5856d6"],"🎯":["target","#ff9500"]};
  let prim = false;   // une seule action pleine : la première tâche à faire
  const task = (icon, title, sub, btn, fn, done) => `<div class="task ${done?"done":""}">${tile(done?"check":TI[icon][0], TI[icon][1])}<span class="grow"><b>${title}</b><small>${sub}</small></span>${btn?`<button class="btn ${done||prim?"ghost ":(prim=true,"")}sm" onclick="${fn}">${btn}</button>`:""}</div>`;
  let tasks = "";
  const reads = S.reads || (!LESSONS.some(l=>isDone(l.id)) && memCount() > 0);   // sait déjà lire : pas de leçon d'alphabet proposée
  if(!reads) tasks += nx ? task("📘", lessonToday ? "Leçon suivante" : "Ta leçon du jour", `${nx.unit.title} · ${nx.title}`, lessonToday?"Encore une":"Commencer", `startLesson('${nx.id}')`, false)
              : task("🏁", "Parcours de lecture terminé", "Tu peux rejouer les leçons dans Apprendre", "", "", true);
  tasks += seen ? task("🔁", "Révision des lettres et des mots", due ? `${due} élément${due>1?"s":""} à revoir aujourd'hui` : "Tout est à jour", due?"Réviser":"", "startReview()", !due) : "";
  tasks += planTask(task);
  tasks += mzTask(task);
  if(prog.length) tasks += prog.slice(0,2).map(k=>task("🧠", "Mémoriser : "+P(k).title, `étape ${planDone(k)+1} sur ${hifzPlan(k).length}`, "Continuer", `memoMode('${k}')`, false)).join("");
  else if(!S.plan && (reads || memCount() || !nx || LESSONS.filter(l=>isDone(l.id)).length>=20)){ const k = order.find(k=>!pasStatus(k)||pasStatus(k)==="part"); if(k) tasks += task("🧠", "Mémoriser une sourate", "Suggestion : "+P(k).title, "Voir", `passageView('${k}')`, false); }
  { const h = new Date().getHours(), d = h<12 ? "matin" : h>=15 ? "soir" : null;      // adhkâr du matin / du soir
    if(d){ const c = duaCat(d); tasks += task("🤲", `Adhkâr du ${c.t.toLowerCase()}`, duaDone(d) ? "Faits aujourd'hui" : `${c.items.length} invocations · quelques minutes`, duaDone(d)?"Relire":"Commencer", `duaSession('${d}')`, duaDone(d)); } }
  { const dd = dmDue().length; if(dd) tasks += task("🤲", "Invocations par cœur", `${dd} à réciter de mémoire`, "Réciter", "dmReview()", false); }
  { const ew = errWordCount(); if(ew) tasks += task("🎯", "Mes erreurs au micro", `${ew} mot${ew>1?"s":""} à retravailler`, "Revoir", "errReview()", false); }
  if(S.read.goal){ const n = readToday(); tasks += task("📖", "Lecture du Coran", n>=S.read.goal ? `${n} page${n>1?"s":""} lue${n>1?"s":""} aujourd'hui · objectif atteint` : `${n}/${S.read.goal} page${S.read.goal>1?"s":""} aujourd'hui${S.readPage?` · reprendre p. ${S.readPage}`:""}`, n>=S.read.goal?"Continuer":"Lire", "readMode()", n>=S.read.goal); }
  if(dueQ.length) tasks += task("📖", "Réciter de mémoire", `${dueQ.length} passage${dueQ.length>1?"s":""} : ${dueQ.slice(0,3).map(k=>P(k).title).join(", ")}${dueQ.length>3?"…":""}`, "Réciter", `reciteMode('${dueQ[0]}')`, false);
  else if(memCount()) tasks += task("📖", "Réciter de mémoire", "Aucune récitation prévue aujourd'hui", "", "", true);

  const fresh = !S.onboarded && !LESSONS.some(l=>isDone(l.id));   // premier lancement : le choix du point de départ, seul
  $("#app").innerHTML = largeTitle("Aujourd'hui", todayLabel(), `${S.set.kid ? `<div class="hstats"><span class="st fl ${st?"":"off"}" title="Jours d'affilée">${ic("flame")}${st}</span><span class="st fz" title="Gels : protègent ta série si tu manques un jour">${ic("snow")}${S.freeze}</span></div>` : ""}`) + `
  ${fresh ? welcomeCard() : `
  <div class="card goal"><div class="ring" style="--p:${g*100}"><span>${S.set.kid ? `<b>${xpToday()}</b><small>/ ${S.goal} XP</small>` : `<b>${Math.round(g*100)}%</b><small>du jour</small>`}</span></div><div class="grow"><div class="gt">${g>=1?(S.set.kid?"Objectif atteint 🎉":"Objectif atteint"):greeting()}</div><p>${g>=1?"Tout ce que tu fais en plus renforce ta mémoire.":"10 à 15 minutes par jour suffisent : la régularité fait la mémoire."}</p></div></div>
  ${weekHTML()}
  <h2 class="sec">Ton programme</h2>
  <div class="card tasks">${tasks}</div>
  ${installCardHTML()}
  <section id="votdsec"><h2 class="sec">Verset du jour</h2>
  <div class="card votd" id="votd"><div class="sk sk1"></div><div class="sk sk2"></div></div></section>
  <div class="group"><button class="set link" onclick="reseauxOpen()"><span class="setic">${ic("heart")}<span><b>Suis Sabaq</b><small class="mut">Nos réseaux, et pour nous écrire</small></span></span></button></div>`}`;
  if(!fresh) verseOfDay();
}
/* Verset du jour : un verset court de Juz ʿAmma, le même toute la journée */
async function verseOfDay(){
  const el = $("#votd"); if(!el || !META) return;
  const pool = []; for(let n=93;n<=114;n++) for(let a=1;a<=SUR(n).v;a++) pool.push([n,a]);
  if(Object.keys(S.days||{}).length < 7){ pool.length = 0; for(const [n,a] of [[1,1],[1,2],[1,3],[1,5],[112,1],[112,2],[94,5],[94,6],[93,3],[93,5],[93,11],[110,1],[110,3],[108,1]]) pool.push([n,a]); }   // les premiers jours : des versets doux
  const d = Math.floor(Date.now()/864e5), ref = pool[(d*7919) % pool.length];
  try{ await ensureSurahs([ref[0]]); }catch(e){ $("#votdsec")?.remove(); return; }   // hors ligne : la section entière disparaît, pas de titre orphelin
  if(!document.body.contains(el)) return;
  const sur = SURAHS[ref[0]-1];
  el.innerHTML = `<div class="verse ar">${verseText(ref)}</div>${S.set.phon?`<div class="ph">${versePhon(ref).join(" ")}</div>`:""}${frOn()?frHTML(ref):""}${tfsOn()?tfsHTML(ref):""}
    <div class="sp"><small class="mut">${sur.name} · ${sur.fr} · verset ${ref[1]}</small>
    <span class="row" style="margin:0;flex-wrap:nowrap"><button class="btn ghost icon" onclick="playRefs([[${ref}]])" aria-label="Écouter">${ic("play")}</button><button class="btn ghost icon" onclick="passageView('S${ref[0]}')" aria-label="Ouvrir la sourate" title="Ouvrir la sourate">${ic("chev")}</button></span></div>`;
}
function greeting(){ const h=new Date().getHours(); return h<5?"Bonne nuit":h<12?"Bonjour, prêt pour ta séance ?":h<18?"Bon après-midi":"Bonsoir, une petite séance ?"; }

/* =================== أ APPRENDRE =================== */
function learnTab(sub){
  if(sub) learnSub = sub;
  const subs = [["path","Parcours"],["alpha","Alphabet"],["tajwid","Tajwîd"],["names","99 Noms"],["train","À revoir"]];
  const head = largeTitle("Apprendre", "Lire l'arabe du Coran") + `<div class="seg top">${subs.map(([k,l])=>`<button class="${learnSub===k?"on":""}" onclick="learnTab('${k}')">${l}</button>`).join("")}</div>`;
  $("#app").innerHTML = head + ({path:pathHTML, alpha:alphaHTML, tajwid:tajwidHTML, names:namesHTML, train:trainHTML})[learnSub]();
  toTop();
}
/* -- Parcours : les unités, celle en cours ouverte -- */
function pathHTML(){
  const nx = nextLesson();
  return `<p class="small mut">7 étapes, de l'alphabet au tajwîd, inspirées de la Qaida Nouraniya. Touche une leçon pour la faire ou la refaire.</p>` + UNITS.map(u=>{
    const d = u.lessons.filter(l=>isDone(l.id)).length, open = nx ? nx.unit===u : u===UNITS[0];
    return `<details class="unit" style="--c:${u.color}" ${open?"open":""}><summary class="uhead"><span class="uic ar">${u.icon}</span><span class="grow"><b>${u.title}</b><small>${u.sub}</small><span class="bar thin"><i style="width:${d/u.lessons.length*100}%"></i></span></span><span class="badge ${d===u.lessons.length?"ok":""}">${d===u.lessons.length?ic("check"):d+"/"+u.lessons.length}</span></summary>
    <div class="path">${u.lessons.map((l,k)=>{ const done=isDone(l.id), un=isUnlocked(l.id), cur=nx&&nx.id===l.id; const acc=S.done[l.id]?.acc;
      const stars = done ? (acc>=95?3:acc>=75?2:1) : 0;
      return `<button class="node ${done?"done":""} ${cur?"cur":""} ${un?"":"lock"} ${l.check?"chk":""}" onclick="${un?`startLesson('${l.id}')`:`openLocked('${l.id}')`}">
        <span class="dot">${done?ic("check"):un?(l.check?ic("trophy"):k+1):ic("lock")}</span><span class="nl"><b>${l.title}</b><small>${l.sub}</small>${done && S.set.kid ? `<span class="st3">${[0,1,2].map(j=>ic("star",j<stars?"on":"")).join("")}</span>` : ""}</span>${cur?`<span class="pill new">À faire</span>`:""}</button>`; }).join("")}</div></details>`;
  }).join("");
}
function openLocked(id){ ask("Ouvrir cette leçon ?", "Elle s'appuie sur les précédentes.", "L'ouvrir quand même", ()=>startLesson(id)); }

/* -- Alphabet : référence des 28 lettres -- */
const sClass = id => { const b=strength(id); return b<0?"":b>=3?"s3":b>=1?"s1":"s0"; };
function alphaHTML(){
  const m = ALL_L.filter(i=>strength("L"+i)>=3).length, stName = {s0:"à revoir", s1:"en cours", s3:"solide"};
  return `<p class="small mut">${m}/28 lettres solides · <span class="lg0">à revoir</span> · <span class="lg1">en cours</span> · <span class="lg3">solide</span> · sans marque : pas encore vue. Touche une lettre pour l'écouter. Le point sous ḥ ṣ ḍ ṭ ẓ marque un son soufflé ou lourd.</p>
  <div class="seg ahseg"><button class="${AH.hide?"on":""}" onclick="ahToggle('hide')">${ic(AH.hide?"eyeoff":"eye")} ${AH.hide?"Noms cachés":"Cacher les noms"}</button><button class="${AH.mix?"on":""}" onclick="ahToggle('mix')">${ic("refresh")} ${AH.mix?"Dans le désordre":"Mélanger"}</button></div>
  ${AH.hide?`<p class="small mut center">Touche une lettre pour l'entendre et révéler son nom.</p>`:""}
  <div class="lgrid ${AH.hide?"hid":""}">${ahOrder().map(i=>{ const c = sClass("L"+i); return `<button class="lc ${c} ${AH.rev.has(i)?"rev":""}" onclick="ahTap(${i},this)" aria-label="${LETTERS[i].n}${c?", "+stName[c]:""}"><span class="ar">${LETTERS[i].c}</span><small>${LETTERS[i].n}</small></button>`; }).join("")}</div>
  <div class="card aqcard"><h3 role="heading" aria-level="2">S'exercer</h3>
    <div class="slist">
      <button class="srow" onclick="aqStart('say')">${tile("mic","var(--ac)")}<span class="grow"><b>Dis son nom</b><small>Les lettres en désordre, tu dis leur nom</small></span></button>
      <button class="srow" onclick="aqStart('find')">${tile("speaker","var(--ac)")}<span class="grow"><b>Retrouve la lettre</b><small>Tu entends un son, tu touches la lettre</small></span></button>
      <button class="srow" onclick="letterCards(0)">${tile("cards","var(--ac)")}<span class="grow"><b>Fiches plein écran</b><small>Une lettre par écran, avec le son</small></span></button>
      <button class="srow" onclick="traceLetter(0)">${tile("pen","var(--ac)")}<span class="grow"><b>Tracer les lettres</b><small>Au doigt, dans le bon sens</small></span></button>
    </div></div>
  <div class="card"><h3 role="heading" aria-level="2">Les familles de lettres</h3><p class="small mut">Même corps, souvent seuls les points changent : apprends-les ensemble.</p><div class="fam">${SIMILAR.map(g=>`<span class="ar">${[...g].join(" ")}</span>`).join("")}</div></div>`;
}
function letterBody(i){
  const l=LETTERS[i], c=l.c, sims=nearLetters(i);
  return `<p class="small mut center lvhint">${i+1} / 28 · glisse pour changer de lettre</p><div class="card teach">${teachHTML({k:"letter",i})}</div>
  <div class="card"><h3>${NOCONN.includes(c)?"Ses 2 formes":"Les 4 formes"}</h3><div class="forms ar">${(NOCONN.includes(c)?["s","f"]:["i","m","f","s"]).map(p=>`<span>${formOf(c,p)}<small>${POS[p]}</small></span>`).join("")}</div>${NOCONN.includes(c)?`<p class="small mut">Ne s'attache pas à la lettre suivante : seule, ou attachée à celle d'avant (fin et milieu de mot s'écrivent pareil).</p>`:""}</div>
  ${i>0?`<div class="card"><h3>Avec toutes les voyelles</h3><div class="stable ar">${["fa","ki","da","su","sh","an","in","un","ma","mi","mu"].map(v=>{const s=syl(i,v);return `<span>${s.ar}<small>${s.tr}</small></span>`}).join("")}</div></div>`:""}
  ${sims.length?`<div class="card"><h3>À ne pas confondre avec</h3><div class="row">${sims.map(k=>`<button class="chip ar" onclick="letterView(${k})">${LETTERS[k].c}<small>${LETTERS[k].n}</small></button>`).join("")}</div></div>`:""}
  <button class="btn wide" onclick="practiceLetter(${i})">${ic("target")} M'entraîner sur ${l.n}</button>
  <div class="row center lvtools"><button class="btn ghost" onclick="traceLetter(${i})">${ic("pen")} Tracer</button><button class="btn ghost" onclick="letterCards(${i})">${ic("cards")} Fiches</button></div>
  <div class="lvnav"><button class="btn ghost sm" onclick="letterView(${(i+27)%28},-1)" aria-label="Lettre précédente : ${LETTERS[(i+27)%28].n}"><small>Précédente</small><span class="ar">${LETTERS[(i+27)%28].c}</span></button><button class="btn ghost sm" onclick="letterView(${(i+1)%28},1)" aria-label="Lettre suivante : ${LETTERS[(i+1)%28].n}"><span class="ar">${LETTERS[(i+1)%28].c}</span><small>Suivante</small></button></div>`;
}
function letterView(i, dir=0){
  setTab("learn");
  $("#app").innerHTML = `${back("learnTab('alpha')","Alphabet")}<div id="lview" class="lview ${dir>0?"in-l":dir<0?"in-r":""}">${letterBody(i)}</div>`;
  dragSwipe($("#lview"), ()=>$("#lview"), ()=>{ haptic(); letterView((i+1)%28, 1); playLetter((i+1)%28); }, ()=>{ haptic(); letterView((i+27)%28, -1); playLetter((i+27)%28); },
    d=>({cls:"lview", html:letterBody(d<0 ? (i+1)%28 : (i+27)%28)}));
  toTop();
}
function practiceLetter(i){
  const ids = ["L"+i, ...nearLetters(i).slice(0,2).map(k=>"L"+k)];
  const q = []; for(let k=0;k<6;k++) q.push({id:k%2?pick(ids):"L"+i, type:pick(["name","letter","sound","similar","listen"])});
  q.push({id:"F"+i,type:"form"},{id:"F"+i,type:"formpick"});
  if(qlOn()) q.push({id:"L"+i, type:"say"});
  startSession({title:"Entraînement : "+LETTERS[i].n, queue:q, after:`letterView(${i})`});
}

/* -- S'entraîner : révision espacée + entraînement ciblé -- */
function startReview(){
  const ids = dueItems().slice(0,20);
  if(!ids.length){ toast(S.set.kid ? "Rien à réviser, bravo ! 🎉" : "Rien à réviser aujourd'hui"); return; }
  startSession({title:"Révision du jour", queue:buildReviewQueue(ids), after:here()});
}
const PK = {L:new Set(), V:new Set(["fa","ki","da"]), T:new Set()};
const VOW_GROUPS = [["fa","Fatha  َ"],["ki","Kasra  ِ"],["da","Damma  ُ"],["su","Soukoun  ْ"],["sh","Shadda  ّ"],["an","Tanwîn an"],["in","Tanwîn in"],["un","Tanwîn un"],["ma","Long â"],["mi","Long î"],["mu","Long û"]];
function pkToggle(set, v, el){ PK[set].has(v) ? PK[set].delete(v) : PK[set].add(v); el.classList.toggle("on"); }
function pkSet(set, vals){ PK[set] = new Set(vals); learnTab("train"); }
let trainOpen = "";
function trainHTML(){
  const due = dueItems(), weak = weakItems(12).filter(id=>S.srs[id].b<3);
  const presets = [["Toutes",ALL_L],["Aucune",[]],["Les sosies",uniq(SIMILAR.join("").split("")).map(L)],["Légères / lourdes",PAIRS_LH.flat()],["Lettres lourdes",lettersOf(HEAVY7)]];
  const SI = {L:["text","#007aff"],V:["spark","#ff9500"],W:["quran","#0a9f72"],T:["speaker","#af52de"]};
  const sec = (id, title, sub, body) => `<details class="card sect" ${trainOpen===id?"open":""} ontoggle="if(this.open)trainOpen='${id}'"><summary>${tile(...SI[id])}<span class="grow"><b>${title.replace(/^\S+ /,"")}</b><small>${sub}</small></span></summary><div class="body">${body}</div></details>`;
  const nl = nextLesson();
  return `${due.length ? `<div class="card center"><div class="bignum">${due.length}</div><p class="mut">élément${due.length>1?"s":""} à revoir aujourd'hui <br><small>Chaque élément revient juste avant que tu l'oublies.</small></p>
    <button class="btn wide" onclick="startReview()">Lancer la révision</button></div>`
    : `<div class="card center"><div class="donemark">${ic("check")}</div><p><b>Rien à revoir aujourd'hui</b><br><small class="mut">Chaque élément revient juste avant que tu l'oublies&nbsp;: reviens demain.</small></p>
    ${nl ? `<button class="btn wide" onclick="startLesson('${nl.id}')">Leçon suivante : ${nl.title}</button>` : `<button class="btn wide" onclick="freqView()">Travailler les 100 mots</button>`}</div>`}
  ${weak.length?`<div class="card"><h3>Tes points faibles</h3><div class="weak">${weak.map(id=>{const x=itemInfo(id);return `<span><b class="ar">${x.ar}</b><small>${x.fr}</small></span>`}).join("")}</div><button class="btn ghost sm" onclick="startSession({title:'Points faibles',queue:buildReviewQueue(weakItems(12).filter(id=>S.srs[id].b<3)),after:here()})">${ic("target")} Travailler mes points faibles</button></div>`:""}
  <button class="card fqcard" onclick="freqView()"><span class="tileic" style="--t:#0a9f72">${ic("quran")}</span><span class="grow"><b>Les 100 mots les plus fréquents</b><small>${Math.round(FREQ_COVER*100)} % du texte du Coran · ${freqKnown()} mots maîtrisés</small></span></button>
  <div class="card"><h3>Mes confusions</h3><p class="small mut">Les lettres que tu mélanges le plus. Touche une paire pour t'entraîner à les distinguer.</p>${confHTML()}</div>
  <h2 class="sec">Choisir ce que je travaille</h2>
  ${sec("L","🔤 Des lettres précises","Reconnaître, écouter, formes", `
    <div class="row">${presets.map(([l,ids])=>`<button class="btn ghost sm" onclick="trainOpen='L';pkSet('L',[${ids}])">${l}</button>`).join("")}</div>
    <div class="pick">${ALL_L.map(i=>`<button class="${PK.L.has(i)?"on":""}" onclick="pkToggle('L',${i},this)">${LETTERS[i].c}<small>${LETTERS[i].n}</small></button>`).join("")}</div>
    <div class="row"><button class="btn" onclick="runCustom('letters')">Reconnaître ces lettres</button><button class="btn ghost" onclick="runCustom('forms')">Leurs formes</button></div>`)}
  ${sec("V","بَ Des voyelles et signes","Fatha, soukoun, shadda, tanwîn, voyelles longues…", `
    <p class="small mut">Sur les lettres choisies ci-dessus (ou toutes si aucune).</p>
    <div class="pick txt">${VOW_GROUPS.map(([v,l])=>`<button class="${PK.V.has(v)?"on":""}" onclick="pkToggle('V','${v}',this)">${l}</button>`).join("")}</div>
    <button class="btn" onclick="runCustom('syl')">Lire ces syllabes</button>`)}
  ${sec("W","📖 Des mots du Coran","Par groupe de mots, avec l'audio du récitant", `<div class="opts">
    <button class="opt list" onclick="runCustom('X')">Signes de l'écriture coranique <small class="mut">· hamza, tâ' marbûṭa…</small></button>
    <button class="opt list" onclick="runCustom('Z')">Al- solaire ou lunaire</button>
    ${UNITS.find(u=>u.id==="u6").lessons.filter(l=>l.items.some(id=>id[0]==="W")).map(l=>`<button class="opt list" onclick="runCustom('W','${l.id}')">${l.title}</button>`).join("")}</div>`)}
  ${sec("T","🎼 Des règles de tajwîd","Choisis une ou plusieurs règles", `
    <div class="pick txt">${TAJWID.map(t=>`<button class="${PK.T.has(t.id)?"on":""}" onclick="pkToggle('T','${t.id}',this)">${t.t}</button>`).join("")}</div>
    <div class="row"><button class="btn" onclick="runCustom('tj')">Quiz sur ces règles</button><button class="btn ghost" onclick="runCustom('tjlearn')">Revoir les explications</button></div>`)}`;
}
function runCustom(kind, arg){
  const lettersSel = PK.L.size ? [...PK.L] : ALL_L;
  let ids = [], title = "Entraînement";
  if(kind==="letters"){ if(PK.L.size<2) return toast("Choisis au moins 2 lettres"); ids = [...PK.L].map(i=>"L"+i); title = "Lettres choisies"; }
  if(kind==="forms"){ if(PK.L.size<2) return toast("Choisis au moins 2 lettres"); ids = [...PK.L].map(i=>"F"+i); title = "Formes des lettres"; }
  if(kind==="syl"){ if(!PK.V.size) return toast("Choisis au moins un signe"); ids = [...PK.V].flatMap(v=>lettersSel.filter(i=>i>0).map(i=>`S${i}_${v}`)); title = "Syllabes"; }
  if(kind==="X"){ ids = SPECIALS.map((_,k)=>"X"+k); title = "Signes coraniques"; }
  if(kind==="Z"){ ids = NO_ALIF.map(i=>"Z"+i); title = "Al- solaire / lunaire"; }
  if(kind==="W"){ const l = lessonById(arg); ids = l.items.filter(id=>id[0]==="W"); title = l.title; }
  if(kind==="tj"||kind==="tjlearn"){ if(!PK.T.size) return toast("Choisis au moins une règle"); ids = [...PK.T].map(id=>"T"+id); title = "Tajwîd"; }
  if(kind==="tjlearn") return startSession({title, queue:[...PK.T].map(id=>({teach:{k:"taj",id}})), noGrade:true, teachOnly:true, after:"go('learn','train')"});
  const n = Math.min(15, Math.max(8, ids.length));
  let pool = shuffle(ids); while(pool.length<n) pool = pool.concat(shuffle(ids));
  const queue = buildReviewQueue(pool.slice(0,n));
  if(["letters","syl"].includes(kind) && ids.length>=4) queue.splice(3,0,{type:"pairs", ids:shuffle(ids).slice(0,4)});
  startSession({title, queue, after:"go('learn','train')"});
}

/* =================== 👤 MOI =================== */
const daysAgo = d => { const n = daysBetween(d, today()); return n<=0 ? "aujourd'hui" : n===1 ? "hier" : `il y a ${n} jours`; };
/* Rappel de sauvegarde : dès qu'il y a une vraie progression, si jamais exportée ou depuis plus de 30 jours */
function backupCardHTML(){
  if(!(S.xp >= 150 || memCount() >= 10)) return "";
  if(S.lastExport && daysBetween(S.lastExport, today()) < 30) return "";
  return `<div class="card errcard bkc"><span class="tileic" style="--t:var(--ac)">${ic("download")}</span><span class="grow"><b>Garder une copie de ta progression</b><small>${S.lastExport ? `Dernière sauvegarde : ${daysAgo(S.lastExport)}.` : "Jamais sauvegardée."} Sans compte, elle n'existe que sur ce téléphone : garde une copie (Fichiers, iCloud, mail…).</small><button class="btn sm" style="margin-top:8px" onclick="exportData()">Exporter maintenant</button></span></div>`;
}
function meView(){
  const lv = level(), st = streak();
  const days = Array.from({length:14},(_,k)=>addDays(today(),k-13));
  const mx = Math.max(S.goal, ...days.map(d=>S.days[d]||0));
  const nL = ALL_L.filter(i=>strength("L"+i)>=3).length, nW = Object.keys(S.srs).filter(id=>id[0]==="W"&&S.srs[id].b>=3).length;
  const opt = (arr,val) => arr.map(([v,l])=>`<option value="${v}" ${String(v)===String(val)?"selected":""}>${l}</option>`).join("");
  const recOpts = reciterOptions();
  const prog = S.hifzMode+"|"+S.hifzOrder;
  const set = (label, ctrl) => `<label class="set"><span>${label}</span>${ctrl}</label>`;
  $("#app").innerHTML = largeTitle("Moi", S.set.kid ? `Niveau ${lv.lv} · ${S.xp} XP` : "Ta progression") + `
  <div class="card">${S.set.kid ? `<div class="sp"><b>Niveau ${lv.lv} · ${lvTitle(lv.lv)}</b><span class="mut small">${lv.cur} / ${lv.need} XP</span></div><div class="bar"><i style="width:${lv.cur/lv.need*100}%"></i></div>
  <details class="small how"><summary>À quoi servent l'XP et les niveaux ?</summary><p>L'XP mesure ton effort (environ 2 à 3 XP par minute de pratique), pas ton savoir : ce que tu sais vraiment se voit dans tes versets, tes lettres et tes badges. Chaque niveau te donne un <b>titre</b> et un <b>gel de série</b> (3 au plus) : un jour manqué ne cassera pas ta série.${lvNextTitle(lv.lv) ? ` Prochain titre au niveau ${lvNextTitle(lv.lv)[0]} : ${lvNextTitle(lv.lv)[1]}.` : ""}</p></details>
` : ""}
  <div class="kpis"><div><b>${st}</b><small>jours d'affilée</small></div><div><b>${nL}/28</b><small>lettres solides</small></div><div><b>${nW}</b><small>mots solides</small></div><div><b>${memCount()}</b><small>versets appris</small></div></div>
  ${days.some(d=>S.days[d])?"":`<p class="small mut center" style="margin:14px 0 -6px">Ton activité des 14 derniers jours apparaîtra ici.</p>`}
  <p class="small mut chartcap">Ton activité des 14 derniers jours · barre pleine : objectif du jour atteint</p><div class="chart">${days.map(d=>`<div title="${d} : ${S.days[d]||0} XP"><i style="height:${(S.days[d]||0)/mx*100}%" class="${(S.days[d]||0)>=S.goal?"full":S.frozen[d]?"frz":""}"></i><small>${"DLMMJVS"[new Date(d+"T12:00").getDay()]}</small></div>`).join("")}</div><div class="row" style="margin-top:10px"><button class="btn ghost" style="flex:1" onclick="statsView()">${ic("calendar")} Régularité</button><button class="btn ghost" style="flex:1" onclick="shareOpen()">${ic("share")} Partager</button></div></div>

  <h2 class="sec">Mes badges</h2>${badgesHTML()}

  <div class="group"><button class="set link" onclick="settingsView()"><span class="setic">${ic("gear")}<span><b>Réglages</b><small class="mut">Rythme, récitation, affichage, données</small></span></span></button></div>

  <h2 class="sec">Sabaq</h2>
  <div class="group">${aboutRows()}</div>`;
}
/* v4.1 : les réglages sur leur propre page (Moi restait trop long) */
function settingsView(){
  setTab("me");
  const lv = level(), st = streak();
  const days = Array.from({length:14},(_,k)=>addDays(today(),k-13));
  const mx = Math.max(S.goal, ...days.map(d=>S.days[d]||0));
  const nL = ALL_L.filter(i=>strength("L"+i)>=3).length, nW = Object.keys(S.srs).filter(id=>id[0]==="W"&&S.srs[id].b>=3).length;
  const opt = (arr,val) => arr.map(([v,l])=>`<option value="${v}" ${String(v)===String(val)?"selected":""}>${l}</option>`).join("");
  const recOpts = reciterOptions();
  const prog = S.hifzMode+"|"+S.hifzOrder;
  const set = (label, ctrl) => `<label class="set"><span>${label}</span>${ctrl}</label>`;
  $("#app").innerHTML = `${back("go('me')","Moi")}` + largeTitle("Réglages", "", "", true) + `
  <h2 class="sec">Mon rythme</h2>
  <div class="group">
    ${set("Objectif quotidien", `<select onchange="S.goal=+this.value;save()">${opt([[15,"~5 min"],[25,"~10 min"],[40,"~15 min"],[60,"~25 min"]],S.goal)}</select>`)}
    <button class="set lnkrow" onclick="remindView()"><span>Rappels (adhkâr, séance, révision du jour)</span><span class="mut small nowrap">${S.remDone ? `${remList().filter(r=>r.on).length} actif${remList().filter(r=>r.on).length>1?"s":""}` : "Non activés"} ${ic("chev")}</span></button>
    ${set("Programme", `<select onchange="const [m,o]=this.value.split('|');S.hifzMode=m;S.hifzOrder=o;save()">${opt([["surah|amma","Juz ʿAmma d'abord"],["surah|mushaf","Ordre du Mushaf"],["rub|amma","Quarts de hizb · 30 → 1"],["rub|mushaf","Quarts de hizb · 1 → 30"]],prog)}</select>`)}
  </div>
  <p class="foot" style="text-align:left">Le programme décide quel passage t'est proposé ensuite ; tu restes libre de choisir n'importe quelle sourate.</p>

  <h2 class="sec">Récitation</h2>
  <div class="group">
    ${set("Récitant", `<select onchange="setRec(this.value)">${recOpts}</select>`)}
    <button class="set link" onclick="mushafPick()"><span>Mushaf (style d'écriture)</span><span class="mut">${MUSHAFS.find(m=>m[0]===(S.set.mushaf||"amiri"))[1]}</span></button>
    ${set("Vitesse", `<select onchange="S.set.sp=+this.value;save()">${opt([[.75,"0,75×"],[.9,"0,9×"],[1,"1×"],[1.15,"1,15×"]],S.set.sp)}</select>`)}
    ${set("Pause entre versets", `<select onchange="S.set.gap=+this.value;save()">${opt([[0,"Aucune"],[700,"0,7 s"],[1500,"1,5 s"],[3000,"3 s"]],S.set.gap)}</select>`)}
    ${set("Phonétique sous les versets", `<input type="checkbox" ${S.set.phon?"checked":""} onchange="S.set.phon=this.checked;save()">`)}
    ${set("Traduction française du Coran", `<input type="checkbox" ${frOn()?"checked":""} onchange="frToggle()">`)}
    ${set("Tafsîr court sous les versets", `<input type="checkbox" ${tfsOn()?"checked":""} onchange="tfsToggle()">`)}
  </div>
  <p class="foot" style="text-align:left">En tête de liste : les maîtres du tajwîd (al-Ḥuṣarî, al-Minshâwî, ʿAbd al-Bâsiṭ…), références de la récitation Ḥafṣ ʿan ʿÂṣim. La version « Muʿallim » est la plus lente, faite pour apprendre.</p>

  <h2 class="sec">Affichage</h2>
  <div class="group">
    ${set("Apparence", `<select onchange="S.set.theme=this.value;save();applySettings()">${opt([["auto","Automatique"],["light","Claire"],["dark","Sombre"]],S.set.theme)}</select>`)}
    <div class="set"><span>Couleur</span>${accentPicker()}</div>
    ${set("Tajwîd en couleur", `<input type="checkbox" ${S.set.tajwid!==false?"checked":""} onchange="S.set.tajwid=this.checked;save()">`)}
    ${set("Taille du texte coranique", `<select onchange="S.set.arSize=+this.value;save();applySettings()">${opt([[.85,"Petite"],[1,"Normale"],[1.2,"Grande"],[1.45,"Très grande"]],S.set.arSize)}</select>`)}
  </div>

  <h2 class="sec">Apprentissage</h2>
  <div class="group">
    ${set("Mode enfant <small class='mut'>· étoiles, niveaux, confettis</small>", `<input type="checkbox" ${S.set.kid?"checked":""} onchange="setKid(this.checked)">`)}
    ${set("Débloquer tout le parcours", `<input type="checkbox" ${S.unlockAll?"checked":""} onchange="S.unlockAll=this.checked;save()">`)}
    ${set("Sons des quiz", `<input type="checkbox" ${S.set.sfx?"checked":""} onchange="S.set.sfx=this.checked;save()">`)}
    ${set("Vibrations", `<input type="checkbox" ${S.set.haptic!==false?"checked":""} onchange="S.set.haptic=this.checked;save();haptic()">`)}
    ${set("Audio des invocations (Ḥiṣn al-Muslim)", `<input type="checkbox" ${S.set.duaAudio!==false?"checked":""} onchange="S.set.duaAudio=this.checked;save()">`)}
    <button class="set link" onclick="voicesView()"><span>Écouter les 28 lettres</span></button>
  </div>

  <h2 class="sec">L'app</h2>
  <div class="group">
    <button class="set link" onclick="newsOpen(true)"><span>Nouveautés</span><small class="mut">v${APP_VER}</small></button>
    ${isStandalone() ? "" : `<button class="set link" onclick="installOpen()"><span>Installer sur l'écran d'accueil</span></button>`}
    <button class="set link" onclick="introOpen()"><span>Revoir la présentation</span></button>
    <a class="set link" href="https://x.com/Sabaq_fr" target="_blank" rel="noopener"><span>Suivre Sabaq sur X</span><small class="mut">@Sabaq_fr</small></a>
  </div>

  <h2 class="sec">Données</h2>
  ${backupCardHTML()}
  <div class="group">
    ${location.search.includes("debug") ? `<button class="set link" onclick="alert(JSON.stringify(window.__screen,null,1))"><span>Infos écran (diagnostic)</span></button>` : ""}
    <div class="set"><span>Audio hors-ligne</span><span class="mut small" id="offinfo">…</span></div>
    <button class="set link" onclick="dlView()"><span>Téléchargements (hors-ligne)</span></button>
    <button class="set link" onclick="clearAudio()"><span>Supprimer l'audio téléchargé</span></button>
    <button class="set link" onclick="exportData()"><span>Exporter ma progression</span><small class="mut">${S.lastExport ? daysAgo(S.lastExport) : "jamais"}</small></button>
    <button class="set link" onclick="$('#imp').click()"><span>Importer une progression</span></button>
    <button class="set link" onclick="resetAll()"><span style="color:var(--ko)">Tout réinitialiser</span></button>
  </div>
  <input id="imp" type="file" accept=".json" hidden onchange="importData(this.files[0])">
  <p class="foot" style="text-align:left">Ta progression reste sur cet appareil. Seules des statistiques anonymes, sans cookie ni identifiant, sont envoyées.</p>
  <details class="small how setcred"><summary>Confidentialité et crédits</summary><p class="foot" style="text-align:left">Statistiques envoyées : tranches de progression, fonctions utilisées, erreurs techniques, pour améliorer l'app. Vérification au micro : QuranLab (quranlab.ai) analyse ta voix sur ton téléphone ; son outil compte son utilisation de façon anonyme, et un enregistrement n'est partagé que si tu l'acceptes quand il te le propose (pour améliorer son modèle). À défaut, Tilawa (tilawa.dev, mots seulement). Texte coranique : <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil</a> (uthmani, CC BY 3.0, sans modification). Source : QuranEnc.com. Traduction : « La traduction en français – Muhammad Hamidullah » (revue par le Complexe du Roi Fahd) et tafsîr « Résumé de l'Exégèse du noble Coran » (al-Mukhtaṣar), récupérés le 2 décembre 2026. Invocations : La Citadelle du Musulman, recueil audio hisnmuslim.com. Récitations : EveryAyah.com et Quran.com. Nom des lettres : Wikipédia arabe, licence GFDL (audio/CREDITS.md). Photos des récitants : Wikimedia Commons, domaine public ou licences libres, dont Saʿd al-Ghâmidî par الشيخ هيثم الدخين (CC BY-SA 4.0) et ʿAbd ar-Raḥmân as-Sudays par le Prime Minister's Office (Inde, GODL) (<a href="img/reciters/CREDITS.md" target="_blank" rel="noopener">détails</a>). Chaque texte écrit par l'app a été vérifié dans des sources reconnues : <a href="relecture/sources.html" target="_blank" rel="noopener">sources et vérifications</a>. En mode enfant, seul Tilawa est utilisé : aucun partage d'enregistrement n'est proposé.</p><p class="foot" style="text-align:left"><a href="guides/" target="_blank" rel="noopener">Guides</a> · <a href="mentions-legales.html" target="_blank" rel="noopener">Mentions légales</a> · <a href="confidentialite.html" target="_blank" rel="noopener">Politique de confidentialité</a> · <a href="https://github.com/LAS690/sabaq/blob/main/CREDITS.md" target="_blank" rel="noopener">Sources et crédits complets</a></p></details>`;
  offlineInfo(); toTop();
}
function clearAudio(){ ask("Supprimer l'audio téléchargé ?", "L'audio des récitants enregistré pour le hors-ligne sera effacé. Ta progression n'est pas touchée.", "Supprimer", ()=>caches.delete(AUDIO_CACHE).then(()=>{ DLS.t = 0; toast("Audio supprimé"); settingsView(); }), true); }
/* Les 28 lettres, une seule voix : pour écouter et vérifier */
function voicesView(){
  setTab("me");
  $("#app").innerHTML = `${back("settingsView()","Réglages")}` + largeTitle("Les 28 lettres", "Une seule voix") + `
  <p class="small mut">Le nom de chaque lettre, prononcé par la même personne (enregistrement de l'article « Alphabet arabe » de Wikipédia en arabe).</p>
  <div class="group">${ALL_L.map(i=>`<div class="vrow"><span class="vl">${LETTERS[i].c}</span><span class="grow"><b>${LETTERS[i].n}</b><small class="mut">${soundLabel(i)}</small></span><button class="btn ghost sm" onclick="playLetter(${i})">${ic("play")} Écouter</button></div>`).join("")}</div>`;
  toTop();
}
function exportData(){
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:"application/json"}));
  a.download=`sabaq-progression-${today()}.json`; a.click();
  S.lastExport = today(); save(); track("export","Progression exportée"); if(curTab==="me") setTimeout(meView, 300);
}
// v4.4.4 : un fichier importé est une donnée étrangère ; ses textes sont ensuite affichés tels quels, donc on refuse tout caractère qui pourrait devenir du code
const safeImport = v => typeof v === "number" ? isFinite(v) : typeof v === "string" ? !/[<>"'`()=;{}\\]/.test(v)
  : Array.isArray(v) ? v.every(safeImport) : v && typeof v === "object" ? Object.entries(v).every(([k, x]) => safeImport(k) && safeImport(x)) : true;
function importData(f){
  if(!f) return; const r=new FileReader();
  r.onload=()=>{ try{ const o=JSON.parse(r.result); if(typeof o.xp!=="number"||!o.srs||!safeImport(o)) throw 0; S=Object.assign(structuredClone(DEFAULTS),o); S.set=Object.assign(structuredClone(DEFAULTS.set),o.set||{}); save(); toast("Progression importée ✔"); go("me"); }catch(e){ toast("Fichier invalide"); } };
  r.readAsText(f);
}
function resetAll(){ ask("Effacer toute ta progression ?", "Cette action est définitive. Pense à exporter ta progression avant.", "Tout effacer", ()=>{ localStorage.removeItem(KEY); localStorage.removeItem(KEY_V1); S=structuredClone(DEFAULTS); save(); go("today"); }, true); }
async function offlineInfo(){
  const el = $("#offinfo"); if(!el) return;
  try{
    const keys = await (await caches.open(AUDIO_CACHE)).keys();
    const est = navigator.storage?.estimate ? await navigator.storage.estimate() : null;
    el.textContent = `${keys.length} verset${keys.length>1?"s":""}` + (est ? ` · ${(est.usage/1048576).toFixed(1)} Mo` : "");
  }catch(e){ el.textContent = "indisponible"; }
}

/* ---------------- Accueil des nouveaux + test de niveau ---------------- */
function welcomeCard(){
  return `<div class="welcome"><div class="hero"><img src="icons/apple-touch-icon.png" alt=""><div><b>Par où commencer ?</b><small>Choisis ton point de départ, tu pourras changer plus tard.</small></div></div>
    <div class="slist">
      <button class="srow" onclick="funnel('3-choix-debutant','choix : je débute');S.onboarded=true;save();todayView()">${tile("spark","#34c759")}<span class="grow"><b>Je débute</b><small>Je ne connais pas encore l'alphabet</small></span></button>
      <button class="srow" onclick="funnel('3-choix-test-niveau','choix : test de niveau');startPlacement()">${tile("target","#007aff")}<span class="grow"><b>Je sais déjà un peu lire</b><small>Test de niveau · 5 min</small></span></button>
      <button class="srow" onclick="funnel('3-choix-coran','choix : mémoriser');S.onboarded=S.reads=S.unlockAll=true;save();go('quran')">${tile("quran","#0a9f72")}<span class="grow"><b>Je sais lire, je veux mémoriser</b><small>Aller directement au Coran</small></span></button>
      <button class="srow" onclick="funnel('3-choix-hafiz','choix : réviser');S.onboarded=S.reads=S.unlockAll=true;save();bulkKnownView('welcome')">${tile("refresh","var(--ac)")}<span class="grow"><b>J'ai mémorisé, je veux réviser</b><small>Indique ce que tu connais, Sabaq organise ta révision</small></span></button>
    </div></div>`;
}
const PLACEMENT = [
  ["u1", ["name","letter","sound","listen"], 5, ALL_L.map(i=>"L"+i)],
  ["u2", ["form","formpick"], 4, ALL_L.map(i=>"F"+i)],
  ["u3", ["sread","svowel"], 4, ["fa","ki","da"].flatMap(v=>sylIds(v))],
  ["u4", ["sread","svowel"], 4, ["su","sh","an","in","un"].flatMap(v=>sylIds(v))],
  ["u5", ["long","sread"], 4, ["ma","mi","mu"].flatMap(v=>sylIds(v))],
  ["u6", null, 5, [...SPECIALS.map((_,k)=>"X"+k), ...NO_ALIF.map(i=>"Z"+i), ...WORDS.map(w=>"W"+w.k)]]
];
function startPlacement(){
  const queue = PLACEMENT.flatMap(([u,types,n,pool])=>shuffle(pool).slice(0,n).map(id=>{
    const ts = (types||APPLIES[id[0]]).filter(t=>APPLIES[id[0]].includes(t) && t!=="wbuild");
    return {id, type:pick(ts), u};
  }));
  startSession({title:"Test de niveau", queue, log:[], noRequeue:true, noGrade:true, after:"placementResult()"});
}
function placementResult(){
  const log = LAST_SES?.log || [], res = PLACEMENT.map(([u])=>{ const a=log.filter(x=>x.u===u); return {u, ratio: a.length ? a.filter(x=>x.ok).length/a.length : 0}; });
  const passed = []; for(const r of res){ if(r.ratio>=.75) passed.push(r.u); else break; }
  passed.forEach(u=>UNITS.find(x=>x.id===u).lessons.forEach(l=>{ if(!S.done[l.id]) S.done[l.id]={d:today(), acc:90, placed:1}; }));
  S.placement = {d:today(), res}; S.onboarded = true; save();
  const nx = nextLesson();
  $("#app").innerHTML = `${largeTitle("Ton niveau","Test terminé")}<div class="card">${res.map(r=>{const u=UNITS.find(x=>x.id===r.u); return `<div class="sp" style="margin:8px 0"><span><b>${u.title}</b></span><span class="${r.ratio>=.75?"":"mut"}">${Math.round(r.ratio*100)} % ${passed.includes(r.u)?ic("check"):""}</span></div><div class="bar thin"><i style="width:${r.ratio*100}%;background:${u.color}"></i></div>`}).join("")}</div>
  <div class="tip">${passed.length?`${passed.length} étape${passed.length>1?"s":""} validée${passed.length>1?"s":""} : tu reprends directement à <b>${nx?nx.title:"la fin du parcours"}</b>. Les leçons validées restent rejouables dans Apprendre.`:"On commence par le début : c'est la meilleure base pour lire sans erreur."}</div>
  <button class="btn wide" onclick="go('today')">C'est parti</button>`;
}

