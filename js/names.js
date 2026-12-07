/* ============================================================
   Sabaq — les 99 Noms d'Allah (al-Asmâ' al-Ḥusnâ)
   Apprendre (fiches + quiz + répétition espacée), sens, quand les invoquer, verset de référence.
   Audio : la voix d'un récitant (Quran.com, mot à mot) quand le nom figure dans le Coran. Le mot est prononcé comme dans le verset :
   la terminaison, l'article ou le « wa » qui le précède peuvent donc différer de la forme affichée.
   ============================================================ */
const NAME_GROUP = 9;                                     // 11 groupes de 9 noms
const nameKnown = i => strength("N"+i) >= 3;
const nameSeen = i => !!S.srs["N"+i];

/* Écouter un nom : les mots du verset de référence, voix humaine */
async function playName(i){
  const r = NAMES[i].ref; if(!r) return toast("Ce nom ne figure pas tel quel dans le Coran : pas d'enregistrement de récitant");
  stopAudio(); const tk = audioToken;
  for(let w=0; w<r[3]; w++){ if(tk!==audioToken) return; await playUrl(wordUrl(r[0], r[1], r[2]+w)); }
}
const nameSay = i => NAMES[i].ref ? `<button class="say" onclick="playName(${i})" aria-label="Écouter">${ic("speaker")}</button>` : "";

/* ---------- Onglet Apprendre › 99 Noms ---------- */
function namesHTML(){
  const known = NAMES.filter((_,i)=>nameKnown(i)).length, seen = NAMES.filter((_,i)=>nameSeen(i)).length;
  const due = dueItems().filter(id=>id[0]==="N").length, next = NAMES.findIndex((_,i)=>!nameSeen(i));
  const groups = Array.from({length:Math.ceil(99/NAME_GROUP)},(_,g)=>g);
  return `<div class="card names-hero"><div class="ar nh-ar">ٱلْأَسْمَاءُ ٱلْحُسْنَىٰ</div>
      <p class="small">« Allah a quatre-vingt-dix-neuf noms, cent moins un : quiconque les dénombre (<i>aḥṣâhâ</i>) entrera au Paradis. » <span class="mut">(al-Bukhârî 2736, Muslim 2677)</span></p>
      <p class="small mut">Les savants expliquent que « les dénombrer », c'est les apprendre, les comprendre et vivre selon leur sens. Nous suivons la liste usuelle rapportée par at-Tirmidhî (n° 3507). Selon la plupart des savants du hadith, cette énumération n'est pas une parole du Prophète ﷺ : elle a été ajoutée par un rapporteur. Les noms d'Allah ne se limitent pas à 99.</p>
      <div class="sp" style="margin-top:10px"><small class="mut"><b>${known}</b>/99 mémorisés · ${seen} vus</small></div><div class="bar thin"><i style="width:${known/99*100}%"></i></div>
      <div class="row">${next>=0?`<button class="btn" onclick="startNames()">${ic("spark")} ${seen?"Apprendre les suivants":"Commencer"}</button>`:""}${due?`<button class="btn ghost" onclick="reviewNames()">${ic("refresh")} Réviser (${due})</button>`:""}${seen>=4?`<button class="btn ghost" onclick="quizNames()">${ic("target")} Quiz</button>`:""}</div></div>
    ${groups.map(g=>{ const ids = Array.from({length:NAME_GROUP},(_,k)=>g*NAME_GROUP+k).filter(i=>i<99), k = ids.filter(nameKnown).length;
      return `<h3 class="sec small-sec">Noms ${ids[0]+1} à ${ids[ids.length-1]+1} <span class="mut small">${k}/${ids.length}</span></h3>
      <div class="ngrid">${ids.map(i=>`<button class="nc ${nameKnown(i)?"s3":nameSeen(i)?"s1":""}" onclick="nameView(${i})"><span class="nn">${i+1}</span><span class="ar">${NAMES[i].ar}</span><small>${NAMES[i].tr}</small></button>`).join("")}</div>`; }).join("")}`;
}

/* ---------- Fiche d'un nom ---------- */
function nameView(i){
  setTab("learn"); learnSub = "names";
  const n = NAMES[i], r = n.ref;
  $("#app").innerHTML = `<div id="nview">${back("learnTab('names')","99 Noms")}
  <div class="card ncard"><span class="pill">${i+1} / 99</span>
    <div class="nbig ar">${n.ar}</div><h2>${n.tr}</h2><p class="nfr">${n.fr}</p>
    ${nameSay(i)}</div>
  <div class="group">
    <div class="set col"><b>Sens</b><span>${n.d}</span></div>
    <div class="set col"><b>Quand l'invoquer</b><span>${n.w}</span></div>
  </div>
  ${r ? `<h2 class="sec">Dans le Coran</h2><div class="card"><div class="verse ar nverse">${nameVerse(i)}</div>${frOn()?frHTML([r[0],r[1]]):""}
      <div class="sp"><small class="mut">${SUR(r[0]).name} · ${r[0]}:${r[1]}</small><span class="row" style="margin:0;flex-wrap:nowrap"><button class="btn ghost icon" onclick="playRefs([[${r[0]},${r[1]}]])" aria-label="Écouter le verset">${ic("play")}</button><button class="btn ghost icon" onclick="readMode(pageOf([${r[0]},${r[1]}]))" aria-label="Ouvrir dans le Mushaf">${ic("expand")}</button></span></div></div>
      <p class="foot" style="text-align:left">${n.src ? `Nom établi aussi par un hadith authentique : ${n.src}. ` : ""}Audio : le mot est prononcé comme dans le verset ; la terminaison, l'article ou le « wa » qui le précède peuvent donc différer de la forme affichée.</p>`
    : n.src ? `<p class="foot" style="text-align:left">Ce nom ne figure pas tel quel dans le Coran, mais il est établi par un hadith authentique : ${n.src}.</p>`
    : `<p class="foot" style="text-align:left">Ce nom ne figure pas tel quel dans le Coran. Il fait partie de la liste usuelle rapportée par at-Tirmidhî (n° 3507), une énumération que la plupart des savants attribuent à un rapporteur. Son sens se retrouve souvent dans le Coran ou la Sunna, par exemple dans des verbes qui décrivent l'action d'Allah.</p>`}
  <div class="row center"><button class="btn ghost" onclick="nameView(${(i+98)%99})">${ic("back")} ${NAMES[(i+98)%99].tr}</button><button class="btn ghost" onclick="nameView(${(i+1)%99})">${NAMES[(i+1)%99].tr} ${ic("chev")}</button></div></div>`;
  toTop();
  onSwipe($("#nview"), ()=>nameView((i+1)%99), ()=>nameView((i+98)%99));
  if(r) ensureSurahs([r[0]]).then(()=>{ const e=$(".nverse"); if(e) e.innerHTML = nameVerse(i); });
}
function nameVerse(i){
  const [s,a,j,len] = NAMES[i].ref, t = verseText([s,a]); if(!t) return "…";
  return tokens(t).map((w,k)=>k+1>=j && k+1<j+len ? `<mark>${w}</mark>` : w).join(" ") + ` <span class="vn">﴿${a}﴾</span>`;
}

/* ---------- Sessions ---------- */
function startNames(){
  const fresh = NAMES.map((_,i)=>i).filter(i=>!nameSeen(i)).slice(0,5); if(!fresh.length) return reviewNames();
  const q = [];
  fresh.forEach((i,k)=>{ q.push({teach:{k:"name", i}}); q.push({id:"N"+i, type:"nmean"}); if(k%2) q.push({id:"N"+fresh[k-1], type:"nname"}); });
  shuffle(fresh).forEach(i=>q.push({id:"N"+i, type:pick(["nname","ntr","nlisten"])}));
  const old = shuffle(NAMES.map((_,i)=>i).filter(i=>nameSeen(i))).slice(0,3); old.forEach(i=>q.push({id:"N"+i, type:pick(APPLIES.N)}));
  startSession({title:`99 Noms · ${fresh.map(i=>NAMES[i].tr).join(", ")}`, queue:q, after:"learnTab('names')"});
}
function reviewNames(){
  const ids = dueItems().filter(id=>id[0]==="N").slice(0,15); if(!ids.length) return toast("Rien à réviser pour le moment");
  startSession({title:"Révision des Noms", queue:buildReviewQueue(ids), after:"learnTab('names')"});
}
function quizNames(){
  const ids = shuffle(NAMES.map((_,i)=>"N"+i).filter(id=>S.srs[id])).slice(0,12);
  startSession({title:"Quiz des 99 Noms", queue:buildReviewQueue(ids), after:"learnTab('names')"});
}

/* ---------- Questions ---------- */
APPLIES.N = ["nmean","nname","ntr","nlisten"];
const nameOthers = (i, key) => shuffle(NAMES.map((_,k)=>k).filter(k=>k!==i && NAMES[k][key]!==NAMES[i][key])).slice(0,3);
const nameExplain = i => `<span class="ar inl">${NAMES[i].ar}</span> <b>${NAMES[i].tr}</b> : ${NAMES[i].fr}.`;
Object.assign(GEN, {
  nmean(id){ const i=+id.slice(1);
    return {prompt:`<p class="q">Que signifie ce nom ?</p>${big(NAMES[i].ar,"word")}<p class="tr">${NAMES[i].tr}</p>`, play:NAMES[i].ref?()=>playName(i):null, silent:1,
      opts:shuffle([i,...nameOthers(i,"fr")]).map(k=>({h:NAMES[k].fr,ok:k===i,n:k})), explain:nameExplain(i)}; },
  nname(id){ const i=+id.slice(1);
    return {prompt:`<p class="q">Quel nom signifie…</p><div class="ask">${NAMES[i].fr}</div>`,
      opts:shuffle([i,...nameOthers(i,"ar")]).map(k=>({h:`<span class="ar">${NAMES[k].ar}</span>`,ok:k===i,n:k})), explain:nameExplain(i)}; },
  ntr(id){ const i=+id.slice(1);
    return {prompt:`<p class="q">Comment se lit ce nom ?</p>${big(NAMES[i].ar,"word")}`, play:NAMES[i].ref?()=>playName(i):null, silent:1,
      opts:shuffle([i,...nameOthers(i,"tr")]).map(k=>({h:NAMES[k].tr,ok:k===i,n:k})), explain:nameExplain(i)}; },
  nlisten(id){ const i=+id.slice(1); if(!NAMES[i].ref) return GEN.nname(id);
    return {prompt:`<p class="q">Quel nom entends-tu ?</p>${sayBtn("CUR.play()")}`, play:()=>playName(i),
      opts:shuffle([i,...nameOthers(i,"ar").filter(k=>NAMES[k].ref)]).map(k=>({h:`<span class="ar">${NAMES[k].ar}</span>`,ok:k===i,n:k})), explain:nameExplain(i)}; },
});

/* ---------- Branchements : fiche « nouveau », description, onglet ---------- */
const _teachHTML = teachHTML;
teachHTML = c => c.k!=="name" ? _teachHTML(c) : (()=>{ const n = NAMES[c.i];
  return `<div class="glyph ar word xl">${n.ar}</div><h2 class="center">${n.tr}</h2><p class="center nfr">${n.fr}</p>
    <div class="center">${nameSay(c.i)}</div>
    <div class="info"><b>Sens :</b> ${n.d}</div><div class="info"><b>Quand l'invoquer :</b> ${n.w}</div>`; })();
const _renderTeach = renderTeach;
renderTeach = card => { _renderTeach(card); if(card.k==="name" && NAMES[card.i].ref) setTimeout(()=>playName(card.i), 300); };
const _itemInfo = itemInfo;
itemInfo = id => id[0]==="N" ? {ar:NAMES[+id.slice(1)].ar, fr:NAMES[+id.slice(1)].tr, kind:"Nom d'Allah"} : _itemInfo(id);
