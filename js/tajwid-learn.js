/* ============================================================
   Sabaq — tajwîd interactif (onglet Apprendre › Tajwîd)
   9 leçons courtes : la règle, comment la prononcer, des exemples tirés de Juz ʿAmma et d'al-Fâtiḥa
   (repérés par le moteur de tajwîd de l'app, avec l'audio du mot et du verset), puis un quiz :
   · « Quelle règle ? » : une lettre est entourée, on choisit la règle ;
   · « Trouve-la » : on touche, dans un verset sans couleurs, le mot où la règle s'applique.
   Les règles sont celles de la lecture de Ḥafṣ ʿan ʿÂṣim ; l'app reste une aide, un enseignant reste la référence.
   ============================================================ */
const TJ_RULES = [
  {id:"qalqala", c:"ql", t:"Qalqala", ar:"قَلْقَلَة", sub:"Le rebond de ق ط ب ج د",
   d:"Les cinq lettres ق ط ب ج د (moyen mnémotechnique : « quṭbu jad », قُطْبُ جَدٍّ) rebondissent légèrement quand elles n'ont pas de voyelle (soukoun), et plus nettement quand on s'arrête dessus en fin de verset.",
   how:"Prononce la lettre puis relâche vite la bouche, comme un petit écho, sans ajouter de voyelle : « aḥad » finit par un léger « d’ »."},
  {id:"ghunna", c:"gh", t:"Ghunna", ar:"غُنَّة", sub:"Le son nasal de نّ et مّ",
   d:"Quand ن ou م portent une shadda (ّ), on garde le son dans le nez pendant 2 temps.",
   how:"Pince doucement ton nez : si le son se coupe, c'est bien une ghunna. Tiens-la 2 temps avant de continuer."},
  {id:"ikhfa", c:"gh", t:"Ikhfâ'", ar:"إِخْفَاء", sub:"ن sâkin ou tanwîn devant 15 lettres",
   d:"Devant ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك, le ن sans voyelle ou le tanwîn est « dissimulé » : on ne le prononce pas franchement, on garde une ghunna de 2 temps en préparant déjà la lettre suivante.",
   how:"La langue ne vient pas taper le palais pour le ن : le son reste dans le nez, la bouche se place pour la lettre qui suit."},
  {id:"idghamG", c:"gh", t:"Idghâm avec ghunna", ar:"إِدْغَام بِغُنَّة", sub:"ن sâkin ou tanwîn devant ي ن م و",
   d:"Devant les lettres de « yanmû » (ي ن م و) au début du mot suivant, le ن sans voyelle ou le tanwîn se fond dans cette lettre, avec une ghunna de 2 temps.",
   how:"Ne prononce pas le ن : passe directement à la lettre suivante, comme doublée, en nasalisant 2 temps. « man yaʿmal » se lit « may-yaʿmal »."},
  {id:"idghamN", c:"sl", t:"Idghâm sans ghunna", ar:"إِدْغَام بِلَا غُنَّة", sub:"ن sâkin ou tanwîn devant ل et ر",
   d:"Devant ل ou ر au début du mot suivant, le ن sans voyelle ou le tanwîn disparaît complètement, sans nasalisation : la lettre suivante est doublée.",
   how:"Le ن est muet : « min rabbihim » se lit « mir-rabbihim », « hudan lil » se lit « hudal-lil »."},
  {id:"iqlab", c:"gh", t:"Iqlâb", ar:"إِقْلَاب", sub:"ن sâkin ou tanwîn devant ب : il devient م",
   d:"Devant ب, le ن sans voyelle ou le tanwîn se transforme en م caché, avec une ghunna de 2 temps. Le Mushaf l'indique par un petit م (ۢ ou ۭ).",
   how:"Ferme les lèvres doucement comme pour un م, garde le son dans le nez 2 temps, puis dis le ب."},
  {id:"mim", c:"gh", t:"Le mîm sâkin", ar:"الْمِيم السَّاكِنَة", sub:"م sans voyelle devant ب ou م", r:["ikhfaS","idghamS"],
   d:"Devant ب : ikhfâ' shafawî, le م est « caché » entre les lèvres, avec ghunna. Devant م : idghâm shafawî, les deux م se fondent, avec ghunna. Devant toutes les autres lettres, le م se prononce clairement (iẓhâr shafawî).",
   how:"Devant ب, ferme doucement les lèvres sans appuyer et garde le son dans le nez 2 temps. Devant م, prononce un seul م doublé, avec ghunna de 2 temps. Devant les autres lettres, ferme les lèvres normalement, sans nasaliser."},
  {id:"madd", c:"md", t:"Madd long", ar:"الْمَدّ", sub:"Allonger la voyelle 4, 5 ou 6 temps",
   d:"Le signe ٓ (madda) sur une lettre de prolongation (ا و ي) indique un madd long : quand une hamza suit, on tient 4 ou 5 temps ; quand une shadda ou un soukoun permanent suit, 6 temps. Une voyelle longue normale dure 2 temps.",
   how:"Tiens le son en comptant dans ta tête : « jâââ’a », « walaḍ-ḍâââllîn »."},
  {id:"muet", c:"sl", t:"Lettres non prononcées", ar:"حُرُوف لَا تُنْطَق", sub:"Alif de liaison, lâm solaire, petit cercle", r:["wasla","lam","muet"],
   d:"Certaines lettres s'écrivent sans se prononcer : l'alif de liaison (ٱ) au milieu de la phrase, le ل de « al- » devant une lettre solaire (la lettre suivante porte alors une shadda), et les lettres surmontées d'un petit cercle (۟).",
   how:"Saute-les en lisant : « bismi-llâh » (pas « bismi allâh »), « ash-shams » (pas « al-shams »)."},
];
const tjRules = L => L.r || [L.id];
/* Les lettres arabes citées dans un texte français : plus grandes, dans la police du Coran */
const tjAr = t => t.replace(/[؀-ۿ](?:[؀-ۿ\s،]*[؀-ۿ])?/g, m=>`<span class="ar inl" dir="rtl">${m}</span>`);
const tjLessonOf = r => TJ_RULES.find(L=>tjRules(L).includes(r));
const TJ_SURAHS = [1, ...Array.from({length:37}, (_,k)=>78+k)];      // al-Fâtiḥa + Juz ʿAmma

/* Index des exemples : pour chaque règle, les mots où elle s'applique */
let TJIDX = null;
async function tjIndex(){
  if(TJIDX) return TJIDX;
  await ensureSurahs(TJ_SURAHS);
  TJIDX = {};
  TJ_SURAHS.forEach(s=>QTEXT[s].forEach((_,a0)=>{
    const W = tajAnalyze(verseText([s,a0+1]));
    W.forEach((cl,w)=>cl.forEach((c,k)=>{ if(c.r) (TJIDX[c.r] ||= []).push({s, a:a0+1, w, k}); }));
  }));
  return TJIDX;
}
const tjExamples = L => tjRules(L).flatMap(r=>TJIDX[r]||[]);
/* Un mot, la lettre de la règle en orange (quiz) ou dans la couleur de sa règle (colors) */
function tjWordHTML(x, colors){
  const cl = tajAnalyze(verseText([x.s,x.a]))[x.w];
  return cl.map((c,k)=>{ const t = c.b+c.m; return k!==x.k ? t : `<span class="${colors ? "tj-"+c.c+" tjon" : "tjfocus"}">${t}</span>`; }).join("");
}

/* ---------- Onglet ---------- */
function tajwidHTML(){
  const done = TJ_RULES.filter(L=>(S.tj||{})[L.id]>=6).length;
  return `<div class="card tjintro"><div class="sp"><b>Le tajwîd pas à pas</b><span class="pill">${done}/${TJ_RULES.length}</span></div>
    <p class="small mut">Le tajwîd, c'est l'art de bien prononcer le Coran. Chaque leçon : la règle, des exemples à écouter dans les sourates courtes, puis un petit quiz. Les couleurs sont celles du Coran de l'app (Moi › Réglages).</p>
    <div class="tjleg">${TJ_LEGEND.map(([k,l])=>`<span class="tjc tj-${k}"><i></i>${l}</span>`).join("")}</div>
    <p class="small mut">${TJ_LIMITS}</p>
    <p class="small tjsheikh">${SHEIKH}</p></div>
  <div class="slist">${TJ_RULES.map((L,k)=>{ const sc = (S.tj||{})[L.id]; return `<button class="srow ${sc>=6?"done":""}" onclick="tjLesson('${L.id}')"><span class="sn tjn tj-${L.c}">${k+1}</span><span class="grow"><b>${L.t} <span class="ar tjar">${L.ar}</span></b><small>${tjAr(L.sub)}</small></span>${sc!=null && S.set.kid ? `<span class="st3">${[0,1,2].map(j=>ic("star",j<(sc>=8?3:sc>=6?2:1)?"on":"")).join("")}</span>` : sc!=null ? `<span class="small mut nowrap">${sc}/8</span>` : ""}</button>`; }).join("")}</div>
  <button class="btn wide" onclick="tjQuiz()">${ic("target")} Quiz sur toutes les règles</button>`;
}

/* ---------- Une leçon ---------- */
let TJTK = 0;
async function tjLesson(id){
  setTab("learn"); document.body.classList.remove("in-session"); const L = TJ_RULES.find(x=>x.id===id), tk = ++TJTK;
  $("#app").innerHTML = `${back("learnTab('tajwid')","Tajwîd")}<p class="center mut">Chargement…</p>`;
  await tjIndex();
  if(tk!==TJTK || curTab!=="learn" || document.body.classList.contains("in-session")) return;      // on a changé d'écran pendant le chargement
  const all = tjExamples(L), seen = new Set(), ex = [];
  for(const x of all){ const key = stripMarks(tokens(verseText([x.s,x.a]))[x.w]); if(seen.has(key)) continue; seen.add(key); ex.push(x); }
  const shown = ex.filter((_,k)=>k % Math.max(1, Math.floor(ex.length/6)) === 0).slice(0,6);
  $("#app").innerHTML = `${back("learnTab('tajwid')","Tajwîd")}
  <div class="shead"><div><h2>${L.t}</h2><small class="mut">${tjAr(L.sub)}</small></div><span class="ar sname">${L.ar}</span></div>
  <div class="card"><p>${tjAr(L.d)}</p><div class="tip"><b>Comment faire :</b> ${tjAr(L.how)}</div>
    <p class="small mut">Dans le Coran en couleur de l'app : <span class="tjc tj-${L.c}"><i></i>${TJ_LEGEND.find(t=>t[0]===L.c)[1]}</span></p></div>
  <h2 class="sec">Exemples à écouter</h2>
  <div class="tjex">${shown.map(x=>`<div class="card tjx"><button class="tjw ar" onclick="playWord(${x.s},${x.a},${x.w+1})">${tjWordHTML(x, true)}</button>
    <div class="grow"><small class="mut">${SUR(x.s).name} ${x.a}</small><div class="row"><button class="btn ghost sm" onclick="playWord(${x.s},${x.a},${x.w+1})">${ic("speaker")} Le mot</button><button class="btn ghost sm" onclick="playRefs([[${x.s},${x.a}]])">${ic("play")} Le verset</button></div></div></div>`).join("")}</div>
  <p class="small mut">La lettre en couleur porte la règle. ${all.length} occurrences repérées dans al-Fâtiḥa et Juz ʿAmma.</p>
  <button class="btn wide big" onclick="tjQuiz('${id}')">${ic("target")} M'entraîner · 8 questions</button>`;
  toTop();
}

/* ---------- Quiz ---------- */
let TJQ = null;
async function tjQuiz(id){
  await tjIndex();
  const pool = id ? [TJ_RULES.find(x=>x.id===id)] : TJ_RULES;
  const Q = Array.from({length:8}, (_,k)=>{
    const L = pick(pool), ex = pick(tjExamples(L));
    return k%2===0 || !id ? {type:"which", L, x:ex} : {type:"find", L, x:ex};
  });
  TJQ = {id, Q, i:0, ok:0}; stopAudio(); document.body.classList.add("in-session"); tjDraw();
}
function tjDraw(){
  const q = TJQ.Q[TJQ.i]; if(!q) return tjEnd();
  q.done = false;
  const top = `<div class="stop"><button class="x" onclick="tjQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>Tajwîd${TJQ.id?" · "+TJ_RULES.find(x=>x.id===TJQ.id).t:""} · ${TJQ.i+1} / ${TJQ.Q.length}</small><div class="bar"><i style="width:${TJQ.i/TJQ.Q.length*100}%"></i></div></div></div>`;
  let body;
  if(q.type==="which"){
    const others = shuffle(TJ_RULES.filter(L=>L!==q.L)).slice(0,3);
    q.opts = shuffle([q.L, ...others]);
    body = `<p class="q">Quelle règle s'applique à la lettre en orange ?</p>
      <button class="tjbig ar" onclick="playWord(${q.x.s},${q.x.a},${q.x.w+1})">${tjWordHTML(q.x, false)}</button><p class="center small mut">${SUR(q.x.s).name} ${q.x.a} · touche le mot pour l'écouter</p>
      <div class="opts">${q.opts.map((L,j)=>`<button class="opt" onclick="tjAnswer(${j},this)">${L.t}<small class="mut"> · ${tjAr(L.sub)}</small></button>`).join("")}</div>`;
  } else {
    const W = tajAnalyze(verseText([q.x.s,q.x.a]));
    q.good = W.map(cl=>cl.some(c=>tjRules(q.L).includes(c.r)));
    body = `<p class="q">Touche un mot où il y a : <b>${q.L.t}</b></p><p class="center small mut">${tjAr(q.L.sub)}</p>
      <div class="verse ar tjfind">${W.map((cl,w)=>`<span class="tjpw" id="tjw${w}" onclick="tjFind(${w})">${cl.map(c=>c.b+c.m).join("")}</span>`).join(" ")} <span class="vn">﴿${q.x.a}﴾</span></div>
      <p class="center small mut">${SUR(q.x.s).name} ${q.x.a}</p>`;
  }
  body += `<div class="center"><button class="btn ghost sm idkb" onclick="tjIdk()">${ic("bulb")} Je ne sais pas</button></div>`;
  toTop(); $("#app").innerHTML = `<div class="session">${top}<div class="qbox">${body}</div><div id="fb" class="fb" aria-live="polite"></div></div>`;
  toTop();
}
function tjIdk(){
  const q = TJQ.Q[TJQ.i]; if(q.done) return; q.done = true;
  if(q.type==="which"){ $$(".opts .opt").forEach((b,k)=>{ b.disabled = true; if(q.opts[k]===q.L) b.classList.add("ok"); }); $(".tjbig").innerHTML = tjWordHTML(q.x, true); }
  else { const W = tajTokens(verseText([q.x.s,q.x.a])); q.good.forEach((g,k)=>{ const e = $("#tjw"+k); e.innerHTML = W[k]; if(g) e.classList.add("good"); }); }
  tjFeedback(false, q, "idk");
}
function tjAnswer(j, el){
  const q = TJQ.Q[TJQ.i]; if(q.done) return; q.done = true;
  const ok = q.opts[j]===q.L; $$(".opts .opt").forEach((b,k)=>{ if(q.opts[k]===q.L) b.classList.add("ok"); });
  if(!ok) el.classList.add("ko");
  $(".tjbig").innerHTML = tjWordHTML(q.x, true);
  tjFeedback(ok, q, ok ? "" : `Tu as choisi <b>${q.opts[j].t}</b> : ${tjAr(q.opts[j].sub).toLowerCase()}.`);
}
function tjFind(w){
  const q = TJQ.Q[TJQ.i]; if(q.done) return; q.done = true;
  const ok = q.good[w], W = tajTokens(verseText([q.x.s,q.x.a]));
  q.good.forEach((g,k)=>{ const e = $("#tjw"+k); e.innerHTML = W[k]; if(g) e.classList.add("good"); });
  if(!ok) $("#tjw"+w).classList.add("bad");
  tjFeedback(ok, q, ok ? "" : "Ce mot n'a pas cette règle : les mots en vert l'ont.");
}
function tjFeedback(ok, q, note){
  const idk = note==="idk"; $(".idkb")?.remove();
  if(ok) TJQ.ok++; sfx(ok?"ok":idk?"tap":"ko");
  $("#fb").className = "fb on " + (ok?"good":idk?"idk":"bad");
  $("#fb").innerHTML = `<div class="fbh">${ok?ic("check")+" Bien vu !":idk?ic("bulb")+" Pas de souci, voici la réponse":ic("close")+" Pas tout à fait"} <button class="say sm" onclick="playRefs([[${q.x.s},${q.x.a}]])" aria-label="Écouter le verset">${ic("speaker")}</button></div>
    ${!ok && !idk && note ? `<p class="small exp wn">${note}</p>` : ""}
    <p class="small"><b>${q.L.t}</b> (${tjAr(q.L.sub).toLowerCase()}) : ${tjAr(q.L.how)}</p>
    <button class="btn wide ${ok||idk?"":"red"}" onclick="TJQ.i++;stopAudio();tjDraw()">Continuer</button>`;
}
function tjEnd(){
  const {id, ok, Q} = TJQ; TJQ = null; document.body.classList.remove("in-session");
  if(id){ S.tj = S.tj || {}; S.tj[id] = Math.max(S.tj[id]||0, ok); }
  addXP(ok>=6 ? 5 : 3); save(); if(ok>=7){ sfx("win"); confetti(); }
  $("#app").innerHTML = `<div class="done-screen"><div class="dn-big">${ok>=7?"🌟":ok>=5?"👍":"📖"}</div><h2>${ok} / ${Q.length}</h2>
    <p class="mut">${ok>=7?"Excellent, cette règle est acquise.":ok>=6?"Leçon validée ! Encore un petit tour pour bien la fixer.":ok>=5?"Bien ! Encore un petit tour pour la fixer.":"Relis la leçon et écoute les exemples, puis réessaie."}</p>
    <button class="btn wide" data-back onclick="${id?`tjLesson('${id}')`:"learnTab('tajwid')"}">Continuer</button>
    <button class="btn ghost wide" onclick="tjQuiz(${id?`'${id}'`:""})">Recommencer</button></div>`;
  toTop();
}
function tjQuit(){ stopAudio(); const id = TJQ?.id; TJQ = null; document.body.classList.remove("in-session"); id ? tjLesson(id) : learnTab("tajwid"); }
