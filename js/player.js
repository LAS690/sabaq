/* ============================================================
   Sabaq — v1.8 : mini-lecteur flottant, écran verrouillé,
   confusions de lettres, objectif de lecture, signets, mode enfant
   ============================================================ */

/* ---------- Mini-lecteur : la récitation continue quand on change d'écran ----------
   NOW = ce qui est en cours : un passage {kind:"passage", key} ou une page du Mushaf {kind:"page", page}. */
let NOW = null, CURPAGE = null;
function nowSet(o){ NOW = o; setPlaying(PLAYING); }   // met à jour bouton de la page, mini-lecteur et écran verrouillé
function nowVerse(v){ if(!NOW) return; NOW.v = v; miniRender(); mediaMeta(); }
function miniRender(){
  let m = document.getElementById("mini");
  if(!m){ m = document.createElement("div"); m.id = "mini"; document.body.appendChild(m); }
  const show = NOW && !(NOW.kind==="passage" && CURPAGE===NOW.key);
  document.body.classList.toggle("has-mini", !!show);
  if(!show){ m.className = ""; return; }
  const refs = NOW.kind==="passage" ? P(NOW.key).refs : NOW.kind==="listen" ? surahRefs(NOW.s) : pageRefs(NOW.page), r = refs[Math.min(NOW.v||0, refs.length-1)];
  const title = NOW.kind==="passage" ? P(NOW.key).title : NOW.kind==="listen" ? SUR(r[0]).name : `Page ${NOW.page} · ${SUR(r[0]).name}`;
  m.className = "on";
  m.innerHTML = `<button class="mi-main" onclick="miniOpen()" aria-label="Ouvrir"><span class="mi-ic ar">${SUR(r[0]).ar.replace("سُورَةُ ","").slice(0,14)}</span><span class="grow"><b>${title}</b><small>Verset ${r[1]} · ${recName(NOW.rec || curRec()).split(" · ")[0]}</small></span></button>
    <button class="mi-b" onclick="miniToggle()" aria-label="${PLAYING?"Pause":"Lecture"}">${ic(PLAYING?"pause":"play")}</button>
    <button class="mi-b" onclick="miniSkip(1)" aria-label="Verset suivant">${ic("next")}</button>
    <button class="mi-b x" onclick="miniClose()" aria-label="Fermer">${ic("close")}</button>`;
}
function miniOpen(){ if(!NOW) return; haptic(); if(NOW.hf) return handsFree(NOW.key); if(NOW.kind==="listen") return listenNow(); NOW.kind==="passage" ? passageView(NOW.key) : readMode(NOW.page); }
function miniToggle(){
  if(!NOW) return; haptic();
  if(PLAYING) return stopAudio(), typeof hfDraw==="function" && hfDraw();
  if(NOW.hf) return hfPlay(NOW.key, NOW.v||0);
  if(NOW.kind==="listen") return listenPlay(NOW.s, NOW.v||0);
  NOW.kind==="passage" ? playFrom(NOW.key, NOW.v||0) : readPlay(NOW.v||0);
}
function miniSkip(d){
  if(!NOW) return; haptic();
  if(NOW.kind==="listen") return listenSkip(d);
  const n = NOW.kind==="passage" ? P(NOW.key).refs.length : pageRefs(NOW.page).length, v = Math.max(0, Math.min(n-1, (NOW.v||0)+d));
  if(NOW.hf){ HF.v = v; return hfPlay(NOW.key, v); }
  NOW.kind==="passage" ? playFrom(NOW.key, v) : readPlay(v);
}
function miniClose(){ stopAudio(); NOW = null; miniRender(); mediaMeta(); if(typeof hlVerse==="function" && CURPAGE) hlVerse(-1); }

/* ---------- Écran verrouillé, écouteurs, Centre de contrôle (Media Session) ---------- */
function mediaMeta(){
  if(!("mediaSession" in navigator)) return;
  try{
    if(!NOW){ navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; return; }
    const refs = NOW.kind==="passage" ? P(NOW.key).refs : NOW.kind==="listen" ? surahRefs(NOW.s) : pageRefs(NOW.page), r = refs[Math.min(NOW.v||0, refs.length-1)];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${SUR(r[0]).name} · verset ${r[1]}`, artist: recName(NOW.rec || curRec()).split(" · ")[0], album: "Sabaq",
      artwork: typeof RECITER_IMG !== "undefined" && RECITER_IMG[NOW.rec || curRec()]     // photo du récitant sur l'écran verrouillé et la Dynamic Island
        ? [{src:new URL(RECITER_IMG[NOW.rec || curRec()], location.href).href, sizes:"256x256", type:"image/jpeg"}]
        : [{src:"icons/icon-512.png", sizes:"512x512", type:"image/png"}, {src:"icons/apple-touch-icon.png", sizes:"180x180", type:"image/png"}]});
    navigator.mediaSession.playbackState = PLAYING ? "playing" : "paused";
  }catch(e){}
}
if("mediaSession" in navigator){
  const h = (a, f) => { try{ navigator.mediaSession.setActionHandler(a, f); }catch(e){} };
  h("play", ()=>{ if(!PLAYING) miniToggle(); });
  h("pause", ()=>{ if(PLAYING) stopAudio(); });
  h("stop", miniClose);
  h("nexttrack", ()=>miniSkip(NOW?.kind==="listen" ? 2 : 1));        // Écouter : sourate suivante (comme un morceau)
  h("previoustrack", ()=>miniSkip(NOW?.kind==="listen" ? -2 : -1));
}

/* ---------- Mes confusions : les paires de lettres que je mélange ---------- */
function noteConfusion(a, b){
  if(a==null || b==null || a===b) return;
  const k = Math.min(a,b)+"-"+Math.max(a,b); S.conf = S.conf || {};
  S.conf[k] = (S.conf[k]||0) + 1;
}
const confusions = () => Object.entries(S.conf||{}).filter(([,n])=>n>=2).sort((x,y)=>y[1]-x[1]).map(([k,n])=>[...k.split("-").map(Number), n]);
function confHTML(){
  const c = confusions().slice(0,6);
  if(!c.length) return `<p class="small mut">Pas encore de confusion repérée. Quand tu mélanges deux lettres plusieurs fois, elles apparaîtront ici.</p>`;
  return `<div class="conf">${c.map(([a,b,n])=>`<button class="confp" onclick="practicePair(${a},${b})"><span class="ar">${LETTERS[a].c}</span><i>↔</i><span class="ar">${LETTERS[b].c}</span><small>${LETTERS[a].n} / ${LETTERS[b].n} · ${n}×</small></button>`).join("")}</div>`;
}
function practicePair(a, b){
  const q = [];
  for(let k=0;k<10;k++){ const i = k%2 ? a : b; q.push({id:"L"+i, type:["listen","letter","name","similar","sound"][k%5], pool:[a,b]}); }
  startSession({title:`${LETTERS[a].n} ou ${LETTERS[b].n} ?`, queue:shuffle(q), after:"go('learn','train')", onDone:()=>{ const k=Math.min(a,b)+"-"+Math.max(a,b); if(S.conf?.[k]) S.conf[k] = Math.max(0, S.conf[k]-2); save(); }});
}

/* ---------- Objectif de lecture du Coran + signets ---------- */
const READ_GOALS = [[0,"Aucun"],[1,"1 page / jour"],[2,"2 pages / jour"],[4,"4 pages · khatm ≈ 5 mois"],[10,"10 pages · khatm en 2 mois"],[20,"20 pages · khatm en 30 jours (Ramadan)"]];
const readToday = () => (S.read.days[today()]||[]).length;
function markPageRead(p){
  setTimeout(()=>{ if(RD.p!==p || !document.querySelector(".fs.reader")) return;      // compté après 6 s sur la page
    const d = today(), list = S.read.days[d] || [];
    use("lecture");
    if(!list.includes(p)){ list.push(p); S.read.days[d] = list; addXP(1); save();
      if(S.read.goal && list.length===S.read.goal){ sfx("win"); confetti(); toast("Objectif de lecture atteint, mâ shâ' Allâh !"); } }
    readGoalChip();
  }, 6000);
}
function readGoalChip(){ const e = $("#rdgoal"); if(e) e.textContent = S.read.goal ? `${readToday()}/${S.read.goal}` : ""; }
function toggleMark(){
  const p = RD.p, m = S.read.marks, i = m.indexOf(p);
  if(i>=0) m.splice(i,1); else { m.unshift(p); if(m.length>20) m.pop(); }
  save(); haptic(); readMarkBtn(); toast(i>=0 ? "Signet retiré" : `Signet ajouté · page ${p}`);
}
function readMarkBtn(){ const b = $("#rdmark"); if(b){ const on = S.read.marks.includes(RD.p); b.innerHTML = ic(on?"bookmarkon":"bookmark"); b.classList.toggle("on", on); } }
function readCardHTML(){
  const n = readToday(), g = S.read.goal, last = S.readPage;
  return `<div class="card readc"><div class="task" style="padding:0">${tile("quran","var(--ac)")}<span class="grow"><b>Lire le Coran</b><small>${last?`Reprendre à la page ${last} · ${SUR(pageRefs(last)[0][0]).name}`:"Plein écran, page par page, comme un Mushaf"}</small></span><button class="btn sm" onclick="${last?"readMode()":"readHome()"}">${last?"Reprendre":"Ouvrir"}</button></div>
    ${g?`<div class="sp" style="margin-top:12px"><small class="mut">Aujourd'hui : <b>${n}/${g}</b> page${g>1?"s":""}</small><small class="mut">Khatm : page ${last||0}/604</small></div><div class="bar thin"><i style="width:${Math.min(1,n/g)*100}%"></i></div>`
       :""}
    <button class="link-sm" onclick="readHome()">Choisir une sourate, un juz ou une page ›</button>
    ${S.read.marks.length?`<div class="marks">${S.read.marks.slice(0,8).map(p=>`<button onclick="readMode(${p})">${ic("bookmarkon")} p. ${p} <small>${SUR(pageRefs(p)[0][0]).name}</small></button>`).join("")}</div>`:""}</div>`;
}

/* ---------- Mode enfant ---------- */
function setKid(on){ S.set.kid = on; save(); applySettings(); haptic(); toast(on ? "Mode enfant activé" : "Mode enfant désactivé"); }

/* ---------- Mot à mot : chaque mot s'allume au rythme du récitant ----------
   Uniquement pour les récitants dont Quran.com fournit l'horodatage de chaque mot SUR LES MÊMES FICHIERS
   que ceux de l'app (vérifié : fichiers EveryAyah identiques octet par octet). Pour les autres, l'option n'existe pas.
   (al-Ḥuṣarî « Murattal » est exclu : Quran.com l'horodate sur une autre version du fichier.) */
const QC_ID = {Abdul_Basit_Mujawwad_128kbps:1, Abdul_Basit_Murattal_192kbps:2, "Abdurrahmaan_As-Sudais_192kbps":3,
  Alafasy_128kbps:7, Minshawy_Mujawwad_192kbps:8, Minshawy_Murattal_128kbps:9, "Saood_ash-Shuraym_128kbps":10, Mohammad_al_Tablaway_128kbps:11, Husary_Muallim_128kbps:12};
const SEG = {};
const wbwOK = (rec=curRec()) => !isWarsh() && !!QC_ID[rec];
const segUrl = (id, s) => `https://api.quran.com/api/v4/recitations/${id}/by_chapter/${s}?fields=segments&per_page=300`;
async function segsFor(s, rec=S.set.rec){
  const id = !isWarsh() && QC_ID[rec]; if(!id) return null;
  const k = id+":"+s; if(SEG[k]) return SEG[k];
  try{
    const url = segUrl(id, s); let r = null, c = null;
    try{ c = await caches.open(AUDIO_CACHE); r = await c.match(url); }catch(e){}
    if(!r){ r = await fetch(url); if(!r.ok) return null; if(c) c.put(url, r.clone()).catch(()=>{}); }
    const j = await r.json(), m = {};
    (j.audio_files||[]).forEach(f=>{ m[+f.verse_key.split(":")[1]] = (f.segments||[]).filter(x=>x.length>=4).map(x=>[x[1], x[2], x[3]]); });
    return SEG[k] = m;
  }catch(e){ return null; }
}
let WF = null, wfRun = false;
function wordFollow(ref, el, rec, segs){      // segs : minutage déjà connu (sourate entière d'un seul fichier, en ms depuis le début)
  if(WF) WF.words.forEach(x=>x.classList.remove("wl"));
  WF = null;
  if(!ref || !el || S.set.wbw===false || !(segs || wbwOK(rec || curRec()))) return;
  const words = [...el.querySelectorAll(".tw")]; if(!words.length) return;
  const me = WF = {ref, el, words, segs:segs || null, src:null};
  if(!segs) segsFor(ref[0], rec || S.set.rec).then(m=>{ if(m && WF===me) me.segs = m[ref[1]] || null; });
  if(!wfRun){ wfRun = true; requestAnimationFrame(wfTick); }
}
function wfTick(){
  const f = WF;
  if(!f || !PLAYING){ if(f) f.words.forEach(x=>x.classList.remove("wl")); wfRun = false; return; }
  if(!f.src) f.src = AU.src;                                   // on attend que l'audio du verset soit chargé
  let w = -1;
  if(AU.src===f.src && !AU.paused){
    const t = AU.currentTime*1000;
    if(f.segs && f.segs.length){ for(const [n,a,b] of f.segs) if(t>=a-60 && t<b+120){ w = n-1; break; } }
  }
  f.words.forEach((x,k)=>x.classList.toggle("wl", k===w));
  requestAnimationFrame(wfTick);
}
// le verset change : l'audio change de source → on garde la nouvelle
const _wfOnVerse = () => { if(WF) WF.src = null; };
AU.addEventListener("loadstart", _wfOnVerse);

/* ---------- Talqîn : « à toi ! » pendant le silence ---------- */
function talqinGap(el, on){
  document.body.classList.toggle("talqin-turn", on);
  $$(".yourturn").forEach(x=>x.classList.remove("yourturn"));
  if(on && el) el.classList.add("yourturn");
  if(on) haptic();
  const m = document.querySelector("#mini small"); if(m && on) m.textContent = "À toi de répéter…";
}

/* ---------- v2.20 : « Lire le Coran », un menu : reprendre, ou aller à une sourate / un juz / une page ---------- */
let readPick = "surah", readQ = "";
function readHome(){ S.set.qtab = "lire"; save(); go("quran"); }   // v2.29 : l'écran « Lire le Coran » est devenu l'onglet Coran › Lire
function readHomeOld(){
  setTab("quran"); CURPAGE = null; document.body.classList.remove("in-session");
  const last = S.readPage, g = S.read.goal, n = readToday();
  const opt = READ_GOALS.map(([v,l])=>`<option value="${v}" ${S.read.goal==v?"selected":""}>${l}</option>`).join("");
  $("#app").innerHTML = `${back("go('quran')","Coran")}${largeTitle("Lire le Coran", "Page par page, comme un Mushaf")}
  <div class="card readc">
    ${last ? `<div class="task" style="padding:0">${tile("bookmarkon","var(--ac)")}<span class="grow"><b>Reprendre ma lecture</b><small>Page ${last} · ${SUR(pageRefs(last)[0][0]).name} · juz ${juzOf(pageRefs(last)[0])}</small></span><button class="btn sm" onclick="readMode()">Reprendre</button></div>`
      : `<div class="task" style="padding:0">${tile("quran","var(--ac)")}<span class="grow"><b>Commencer au début</b><small>Al-Fâtiḥa · page 1</small></span><button class="btn sm" onclick="readMode(1)">Lire</button></div>`}
    ${g ? `<div class="sp" style="margin-top:12px"><small class="mut">Aujourd'hui : <b>${n}/${g}</b> page${g>1?"s":""}</small><small class="mut">Khatm : page ${last||0}/604</small></div><div class="bar thin"><i style="width:${Math.min(1,n/g)*100}%"></i></div>` : ""}
    ${S.read.marks.length?`<div class="marks">${S.read.marks.slice(0,12).map(p=>`<button onclick="readMode(${p})">${ic("bookmarkon")} p. ${p} <small>${SUR(pageRefs(p)[0][0]).name}</small></button>`).join("")}</div>`:""}
  </div>
  <h2 class="sec">Lire un endroit précis</h2>
  <div class="seg">${[["surah","Sourate"],["juz","Juz"],["page","Page"]].map(([k,l])=>`<button class="${readPick===k?"on":""}" onclick="readPick='${k}';readHome()">${l}</button>`).join("")}</div>
  <div id="rpick"></div>
  <div class="group inset"><label class="set"><span>Objectif de lecture</span><select onchange="S.read.goal=+this.value;save();readHome()">${opt}</select></label></div>`;
  readPickDraw(); toTop();
}
function readPickDraw(){
  const el = $("#rpick"); if(!el) return;
  if(readPick==="surah"){ el.innerHTML = `<div class="srchrow"><input class="search" type="search" placeholder="Sourate : nom ou numéro" aria-label="Rechercher une sourate" value="${esc(readQ)}" oninput="readQ=this.value;readSurList()">${sortBtn("readSurList()")}</div><div id="rslist" class="slist"></div>`; readSurList(); }
  else if(readPick==="juz") el.innerHTML = `<div class="rjuz">${Array.from({length:30},(_,k)=>{ const p = pageOf(META.juz[k]); return `<button onclick="readPickGo(${p})"><b>${k+1}</b><small>p. ${p}</small></button>`; }).join("")}</div>`;
  else el.innerHTML = `<div class="card"><div class="mfirst" style="margin:0"><span>Aller à la page</span><input id="rpg" type="number" inputmode="numeric" min="1" max="604" value="${S.readPage||1}"><button class="btn sm" onclick="readPickGo(Math.max(1,Math.min(604,+$('#rpg').value||1)))">Ouvrir</button></div><p class="small mut" style="margin:8px 0 0">Le Mushaf de Médine compte 604 pages.</p></div>`;
}
function readSurList(){
  const q = normalize(readQ.trim()), el = $("#rslist"); if(!el) return;
  const list = SURAHS.filter(s=>!q || String(s.n)===q || normalize(s.name).includes(q) || normalize(s.fr).includes(q));
  el.innerHTML = surSort(list).map(s=>`<button class="srow" onclick="readPickGo(${pageOf([s.n,1])})"><span class="sn">${s.n}</span><span class="grow"><b>${s.name}</b><small>${s.fr} · page ${pageOf([s.n,1])}</small></span><span class="ar sar">${s.ar.replace("سُورَةُ ","")}</span></button>`).join("") || `<p class="mut center">Aucune sourate trouvée.</p>`;
}
const readBack = () => PASSAGES[RD.from] ? passageView(RD.from) : go(["today","learn","douas","me"].includes(RD.from) ? RD.from : "quran");   // retour là d'où l'on vient (jamais l'écran « Lire le Coran »)

/* ---------- v2.22 : répéter en boucle quelques versets de la page lue ---------- */
function readLoopOpen(){
  const refs = pageRefs(RD.p), o = sel => refs.map(([s,a],k)=>`<option value="${k}" ${k===sel?"selected":""}>${SUR(s).name} ${a}</option>`).join("");
  const opt = (arr, v) => arr.map(([x,l])=>`<option value="${x}" ${x===v?"selected":""}>${l}</option>`).join("");
  sheet(`<h3>Répéter des versets</h3><p class="mut small">Page ${RD.p} : choisis les versets, le récitant les répète en boucle.</p>
    <div class="group inset">
      <label class="set"><span>Du verset</span><select id="rl1">${o(0)}</select></label>
      <label class="set"><span>Au verset</span><select id="rl2">${o(Math.min(refs.length-1, 2))}</select></label>
      <label class="set"><span>Chaque verset</span><select id="rlr">${opt([[1,"1 fois"],[2,"2 fois"],[3,"3 fois"],[5,"5 fois"]],1)}</select></label>
      <label class="set"><span>Le tout</span><select id="rln">${opt([[3,"3 fois"],[5,"5 fois"],[10,"10 fois"],[20,"20 fois"]],5)}</select></label>
    </div>
    <button class="btn wide" onclick="readLoopGo()">${ic("repeat")} Lancer la répétition</button>
    <button class="btn ghost wide" onclick="closeSheet()">Fermer</button>`);
}
function readLoopGo(){ use("lecture-boucle");
  let a = +$("#rl1").value, b = +$("#rl2").value; if(a > b) [a, b] = [b, a];
  const rep = +$("#rlr").value, loops = +$("#rln").value, p = RD.p, all = pageRefs(p), refs = all.slice(a, b+1);
  const open = () => document.querySelector(".fs.reader") && RD.p===p;
  closeSheet(true); track("lecteur-boucle","Lecteur : répétition de versets");
  playRefs(refs, {rep, loops, onVerse:v=>{
    if(open()) $$(".rv").forEach(x=>x.classList.remove("hl"));
    if(v<0){ toast("Répétition terminée"); return; }
    nowVerse(a+v); if(open()){ const e = rvHL(a+v, true); if(e) wordFollow(all[a+v], e); }
  }});
  nowSet({kind:"page", page:p, v:a});
  toast(`Versets ${SUR(refs[0][0]).name} ${refs[0][1]} à ${refs.at(-1)[1]} · ${loops} fois`);
}
