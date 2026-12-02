/* ============================================================
   Sabaq — v1.5 : retours haptiques, couleur d'accent, semaine,
   fiches lettres plein écran, tracé au doigt, lecture du Mushaf
   ============================================================ */

/* ---------- Retour haptique ----------
   Android : navigator.vibrate. iPhone (iOS 18+) : Safari n'a pas d'API de vibration,
   mais basculer un interrupteur natif <input switch> déclenche un petit « tic » haptique. */
let _hsw = null;
function haptic(kind="light"){
  if(S.set.haptic === false) return;
  if(navigator.userActivation && !navigator.userActivation.isActive) return;   // uniquement pendant un geste
  if(navigator.vibrate){ try{ navigator.vibrate(kind==="ko"?[25,50,25]:kind==="win"?[15,40,15,40,30]:kind==="ok"?18:10); }catch(e){} return; }
  try{
    if(!_hsw){ _hsw = document.createElement("label"); _hsw.setAttribute("aria-hidden","true");
      _hsw.style.cssText = "position:fixed;left:-200px;top:0;opacity:0;pointer-events:none";
      _hsw.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(_hsw); }
    _hsw.click(); if(kind==="ko" || kind==="win") setTimeout(()=>_hsw.click(), 110);
  }catch(e){}
}

/* ---------- Couleur d'accent ---------- */
const ACCENTS = [["vert","Émeraude","#0a9f72"],["bleu","Bleu","#007aff"],["or","Or","#c38a12"],["violet","Violet","#8e44ec"],["rose","Rose","#e0457b"]];
function setAccent(a){ S.set.accent = a; save(); applySettings(); haptic(); $$(".accents button").forEach(b=>b.classList.toggle("on", b.dataset.a===a)); }
const accentPicker = () => `<span class="accents">${ACCENTS.map(([k,l,c])=>`<button type="button" data-a="${k}" class="${(S.set.accent||"vert")===k?"on":""}" style="--sw:${c}" onclick="event.preventDefault();setAccent('${k}')" aria-label="${l}" title="${l}"></button>`).join("")}</span>`;

/* ---------- Ma semaine (anneaux façon Activité) ---------- */
function weekHTML(){
  const t = today(), dow = (new Date(t+"T12:00").getDay()+6)%7, mon = addDays(t,-dow), st = streak();
  const days = Array.from({length:7},(_,k)=>addDays(mon,k));
  const best = Math.max(st, S.bestStreak||0); if(best > (S.bestStreak||0)){ S.bestStreak = best; save(); }
  return `<div class="card week"><div class="sp"><b>Cette semaine</b><span class="small mut">${st ? `${ic("flame")} ${st} jour${st>1?"s":""} d'affilée` : "Commence ta série aujourd'hui"}${best>st?` · record ${best}`:""}</span></div>
    <div class="wdays">${days.map((d,k)=>{ const x=S.days[d]||0, r=Math.min(1,x/S.goal), fz=S.frozen[d];
      return `<div class="wd ${d===t?"today":""} ${d>t?"fut":""} ${r>=1?"full":""}" title="${d} : ${x} XP"><span class="wr" style="--p:${fz?100:r*100}" data-fz="${fz?1:""}">${fz?ic("snow"):r>=1?ic("check"):""}</span><small>${"LMMJVSD"[k]}</small></div>`; }).join("")}</div></div>`;
}

/* ---------- Glisser (balayage horizontal) ---------- */
function onSwipe(el, left, right){
  let x0 = null, y0 = 0;
  el.addEventListener("touchstart", e=>{ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  el.addEventListener("touchend", e=>{ if(x0===null) return; const dx = e.changedTouches[0].clientX-x0, dy = e.changedTouches[0].clientY-y0; x0 = null;
    if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)*1.4) (dx<0 ? left : right)(); }, {passive:true});
}
function fullScreen(html, keepAudio){ if(!keepAudio) stopAudio(); document.body.classList.add("in-session"); $("#app").innerHTML = html; toTop(); }
function fsClose(fn){ document.body.classList.remove("in-session"); if(!NOW) stopAudio(); fn(); }

/* ---------- Fiches lettres plein écran ---------- */
let LC = 0;
function letterCards(i=0){
  LC = i; setTab("learn");
  fullScreen(`<div class="fs lcards"><div class="fsbar"><button class="x" onclick="fsClose(()=>learnTab('alpha'))" aria-label="Fermer">${ic("close")}</button><span id="lcn" class="mut small"></span><button class="x" onclick="traceLetter(LC,'cards')" aria-label="Tracer">${ic("pen")}</button></div>
    <div id="lcard" class="lcard"></div>
    <div class="lcnav"><button class="btn ghost icon lg" onclick="cardGo(-1)" aria-label="Précédente">${ic("back")}</button><button class="btn icon lg" onclick="playLetter(LC);haptic()" aria-label="Écouter">${ic("speaker")}</button><button class="btn ghost icon lg" onclick="cardGo(1)" aria-label="Suivante">${ic("chev")}</button></div>
    <p class="center small mut">Glisse pour changer de lettre · touche la lettre pour l'entendre</p></div>`);
  onSwipe($(".lcards"), ()=>cardGo(1), ()=>cardGo(-1));
  drawCard(0);
}
function drawCard(dir){
  const l = LETTERS[LC], el = $("#lcard"); if(!el) return;
  $("#lcn").textContent = `${LC+1} / 28`;
  el.className = "lcard" + (dir>0?" in-l":dir<0?" in-r":"");
  el.innerHTML = `<button class="lglyph ar" onclick="playLetter(LC);haptic()">${l.c}</button>
    <h2>${l.n} <small class="mut">${soundLabel(LC)}</small></h2>
    <div class="forms mini ar">${["i","m","f","s"].map(p=>`<span>${formOf(l.c,p)}<small>${POS[p]}</small></span>`).join("")}</div>
    <div class="row center"><button class="btn ghost sm" onclick="fsClose(()=>letterView(LC))">Tout savoir</button><button class="btn ghost sm" onclick="traceLetter(LC,'cards')">${ic("pen")} Tracer</button></div>`;
}
function cardGo(d){ LC = (LC + d + 28) % 28; haptic(); drawCard(d); playLetter(LC); }

/* ---------- Tracer une lettre au doigt ---------- */
let TR = null;
async function traceLetter(i, from="letter"){
  setTab("learn"); TR = {i, from, strokes:[]};
  fullScreen(`<div class="fs trace"><div class="fsbar"><button class="x" onclick="traceBack()" aria-label="Fermer">${ic("close")}</button><span class="mut small">Trace la lettre</span><button class="x" onclick="playLetter(TR.i);haptic()" aria-label="Écouter">${ic("speaker")}</button></div>
    <h2 class="center">${LETTERS[i].n} <span class="ar inl">${LETTERS[i].c}</span></h2>
    <p class="center small mut">Repasse sur la lettre avec ton doigt (l'arabe s'écrit de droite à gauche).</p>
    <div class="tcanvas"><canvas id="tcv"></canvas></div>
    <div id="tres" class="center"></div>
    <div id="tact" class="row center"><button class="btn ghost" onclick="traceClear()">${ic("refresh")} Effacer</button><button class="btn" onclick="traceCheck()">${ic("check")} Vérifier</button></div>
    <div id="tnav" class="row center"><button class="btn ghost sm" onclick="traceLetter((TR.i+27)%28,TR.from)">${ic("back")} ${LETTERS[(i+27)%28].n}</button><button class="btn ghost sm" onclick="traceLetter((TR.i+1)%28,TR.from)">${LETTERS[(i+1)%28].n} ${ic("chev")}</button></div></div>`);
  try{ await document.fonts.load('200px "Scheherazade New"'); }catch(e){}
  const cv = $("#tcv"); if(!cv) return;
  const size = Math.min(cv.parentElement.clientWidth, 380), dpr = window.devicePixelRatio||1;
  cv.width = cv.height = size*dpr; cv.style.width = cv.style.height = size+"px"; TR.size = size; TR.dpr = dpr;
  traceDraw();
  let cur = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*size, (e.clientY-r.top)/r.height*size]; };
  cv.onpointerdown = e => { e.preventDefault(); if(TR.done) return; cv.setPointerCapture(e.pointerId); cur = [pt(e)]; TR.strokes.push(cur); $("#tres").innerHTML=""; traceDraw(); };
  cv.onpointermove = e => { if(!cur) return; cur.push(pt(e)); traceDraw(); };
  cv.onpointerup = cv.onpointercancel = () => { cur = null; };
}
const traceBack = () => fsClose(()=> TR.from==="cards" ? letterCards(TR.i) : letterView(TR.i));
function glyphOn(ctx, size, fill, stroke=0){
  const c = LETTERS[TR.i].c; ctx.font = `${size*.62}px "Scheherazade New", "Amiri", serif`; ctx.textAlign = "center"; ctx.direction = "rtl";
  const m = ctx.measureText(c), h = (m.actualBoundingBoxAscent||size*.4) + (m.actualBoundingBoxDescent||0);
  const y = size/2 + (m.actualBoundingBoxAscent||size*.4) - h/2;
  ctx.fillStyle = fill; ctx.fillText(c, size/2, y);
  if(stroke){ ctx.lineWidth = stroke; ctx.lineJoin = "round"; ctx.strokeStyle = fill; ctx.strokeText(c, size/2, y); }
}
function traceDraw(){
  const cv = $("#tcv"); if(!cv) return; const ctx = cv.getContext("2d"), {size, dpr} = TR;
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,size,size);
  const css = getComputedStyle(document.documentElement);
  glyphOn(ctx, size, css.getPropertyValue("--c3").trim() || "#ddd");
  ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = size*.055; ctx.strokeStyle = css.getPropertyValue("--ac").trim();
  for(const s of TR.strokes){ ctx.beginPath(); s.forEach(([x,y],k)=> k ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); if(s.length===1) ctx.lineTo(s[0][0]+.1, s[0][1]); ctx.stroke(); }
}
function traceClear(){ TR.strokes = []; $("#tres").innerHTML = ""; traceDraw(); }
function traceCheck(){
  if(!TR.strokes.length) return toast("Trace d'abord la lettre avec ton doigt");
  const N = 160, mk = () => { const c = document.createElement("canvas"); c.width = c.height = N; return c.getContext("2d", {willReadFrequently:true}); };
  const L = mk(), Lw = mk(), D = mk();
  glyphOn(L, N, "#000"); glyphOn(Lw, N, "#000", N*.09);                 // la lettre, et la lettre « élargie » (marge de tolérance)
  D.lineCap = D.lineJoin = "round"; D.lineWidth = N*.07; D.strokeStyle = "#000"; const k = N/TR.size;
  for(const s of TR.strokes){ D.beginPath(); s.forEach(([x,y],j)=> j ? D.lineTo(x*k,y*k) : D.moveTo(x*k,y*k)); if(s.length===1) D.lineTo(s[0][0]*k+.1, s[0][1]*k); D.stroke(); }
  const a = c => c.getImageData(0,0,N,N).data;
  const l = a(L), lw = a(Lw), d = a(D); let nL=0, cov=0, nD=0, ins=0;
  for(let p=3; p<l.length; p+=4){ if(l[p]>100){ nL++; if(d[p]>100) cov++; } if(d[p]>100){ nD++; if(lw[p]>100) ins++; } }
  // couverture : part de la lettre repassée · précision : part de l'encre posée SUR la lettre (± marge).
  // Les deux sont multipliées : colorier tout le carré couvre la lettre mais la précision s'effondre → 0 étoile.
  const c = cov/Math.max(1,nL), pr = ins/Math.max(1,nD);
  const score = Math.round(100 * Math.pow(Math.min(c/.85,1),2.2) * Math.pow(Math.min(pr/.85,1),2));
  const stars = score>=80?3:score>=55?2:score>=30?1:0; TR.last = {c, pr, score};
  sfx(stars>=2?"ok":"ko");
  // tracé validé : la toile est figée, on propose de continuer (ou de réessayer si c'est raté)
  TR.done = true; $("#tcv").classList.add("locked"); const tn = $("#tnav"); if(tn) tn.hidden = true;
  const nx = (TR.i+1)%28;
  $("#tact").innerHTML = `${stars<2?`<button class="btn ghost" onclick="traceLetter(TR.i,TR.from)">${ic("refresh")} Réessayer</button>`:""}<button class="btn" onclick="traceLetter(${nx},TR.from)">Lettre suivante : ${LETTERS[nx].n} ${ic("chev")}</button>`;
  $("#tres").innerHTML = `<div class="stars pop">${[0,1,2].map(j=>ic("star",j<stars?"on":"")).join("")}</div><p class="small ${stars>=2?"":"mut"}">${stars===3?"Superbe tracé !":stars===2?"Bien ! Encore un peu plus précis.":stars===1?"Pas mal : suis bien la forme grise.":"Essaie de repasser sur toute la lettre."}</p>`;
  if(stars===3){ confetti(); addXP(3); stat("trace3"); }
}

/* ---------- Lecture du Coran en plein écran (pages du Mushaf de Médine) ---------- */
const pageOf = ref => { let p = 1; META.pages.forEach((r,k)=>{ if(!refLt(ref,r)) p = k+1; }); return p; };
const pageRefs = p => refsBetween(META.pages[p-1], META.pages[p]||null);
let RD = {p:1, ui:true};
async function readMode(p){
  p = Math.max(1, Math.min(604, p || S.readPage || 1)); RD.p = p; S.readPage = p; save();
  if(!document.querySelector(".fs.reader")){
    setTab("quran");
    fullScreen(`<div class="fs reader ${RD.ui?"ui":""}"><div class="fsbar rtop"><button class="x" onclick="fsClose(()=>go('quran'))" aria-label="Fermer">${ic("close")}</button><span id="rdh" class="small"></span><span id="rdgoal" class="pill"></span><button class="x" id="rdmark" onclick="toggleMark()" aria-label="Signet">${ic("bookmark")}</button>${isWarsh()?"":`<button class="x" onclick="readCheck()" aria-label="Lire à voix haute (vérification au micro)">${ic("mic")}</button>`}<button class="x" id="rdplay" onclick="readPlay()" aria-label="Écouter la page">${ic("play")}</button></div>
      <div id="rdpage" class="rpage" onclick="readTap(event)"></div>
      <div class="fsbar rbot"><button class="btn ghost icon" onclick="readMode(RD.p+1)" aria-label="Page suivante">${ic("back")}</button><input type="range" id="rdr" min="1" max="604" dir="rtl" value="${p}" oninput="$('#rdh').textContent='Page '+this.value" onchange="readMode(+this.value)"><button class="btn ghost icon" onclick="readMode(RD.p-1)" aria-label="Page précédente">${ic("chev")}</button></div></div>`, true);
    onSwipe($(".reader"), ()=>readMode(RD.p-1), ()=>readMode(RD.p+1));     // Mushaf : la page suivante est à gauche → on glisse vers la droite
  }
  const playingHere = PLAYING && NOW?.kind==="page" && NOW.page===p;
  if(!playingHere && !(NOW && NOW.kind==="passage")) stopAudio();
  setPlaying(PLAYING); readMarkBtn(); readGoalChip(); markPageRead(p);
  const refs = pageRefs(p), el = $("#rdpage");
  try{ await ensureSurahs(surahsOf(refs)); }catch(e){ el.innerHTML = `<p class="center mut">Texte introuvable.</p>`; return; }
  if(RD.p !== p) return;
  const s0 = SUR(refs[0][0]), juz = juzOf ? juzOf(refs[0]) : "";
  $("#rdh").innerHTML = `${s0.name} · Juz ${juz} · page ${p}`; $("#rdr").value = p;
  el.innerHTML = `<div class="rtext ar">${refs.map(([s,a],k)=>`${a===1?`<div class="surhead"><b>${SUR(s).name}</b><span class="ar">${SUR(s).ar}</span></div>${s!==1&&s!==9?`<div class="basmala ar">${basmalaShow()}</div>`:""}`:""}<span class="rv" id="rv${k}" onclick="event.stopPropagation();readPlay(${k})">${(tajOn()?tajTokens(verseText([s,a])):tokens(verseShow([s,a]))).map(w=>`<span class="tw">${w}</span>`).join(" ")} <span class="vn">﴿${a}﴾</span></span> `).join("")}</div><div class="rpn">${p}</div>${frOn() ? `<div class="rfr"><h3 class="sec sm">Traduction des sens · page ${p}</h3>${refs.map(r=>`<div class="rfrv"><span class="vn">${SUR(r[0]).name} ${r[1]}</span>${frHTML(r)}</div>`).join("")}<p class="frsrc">${FR_SRC}</p></div>` : ""}`;
  el.classList.remove("turn"); void el.offsetWidth; el.classList.add("turn");
  if(playingHere){ const e = $("#rv"+(NOW.v||0)); if(e) e.classList.add("hl"); }
  toTop();
  ensureSurahs(surahsOf([...(META.pages[p]?pageRefs(p+1):[])])).catch(()=>{});     // page suivante préchargée
}
function readTap(e){ RD.ui = !RD.ui; $(".reader").classList.toggle("ui", RD.ui); }
function readPlayBtn(on){ const b = $("#rdplay"); if(b) b.innerHTML = ic(on?"pause":"play"); }
function readPlay(from=0, page){
  const p = page || (NOW?.kind==="page" && !document.querySelector(".fs.reader") ? NOW.page : RD.p);
  if(PLAYING && NOW?.kind==="page" && from===0 && !page){ stopAudio(); return; }
  const refs = pageRefs(p), open = () => document.querySelector(".fs.reader") && RD.p===p;
  playRefs(refs.slice(from), {talqin: lmode()==="talqin", onGap:(v,g)=>talqinGap(open() ? $("#rv"+(v+from)) : null, g), onVerse:v=>{
    if(open()) $$(".rv").forEach(x=>x.classList.remove("hl"));
    if(v<0){ if(p<604){ S.readPage = p+1; save(); if(open()) readMode(p+1).then(()=>readPlay(0, p+1)); else ensureSurahs(surahsOf(pageRefs(p+1))).then(()=>readPlay(0, p+1)); } return; }   // la récitation enchaîne la page suivante
    nowVerse(v+from); if(open()){ const e=$("#rv"+(v+from)); if(e){ e.classList.add("hl"); e.scrollIntoView({block:"center",behavior:"smooth"}); wordFollow(refs[v+from], e); } }
  }});
  nowSet({kind:"page", page:p, v:from});
}
