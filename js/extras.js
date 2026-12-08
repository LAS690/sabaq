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
const ACCENTS = [["vert","Émeraude","#077b58"],["bleu","Bleu","#0064d1"],["or","Or","#8a6007"],["violet","Violet","#8540e0"],["rose","Rose","#c02f62"]];
function setAccent(a){ S.set.accent = a; save(); applySettings(); haptic(); $$(".accents button").forEach(b=>b.classList.toggle("on", b.dataset.a===a)); }
const accentPicker = () => `<span class="accents">${ACCENTS.map(([k,l,c])=>`<button type="button" data-a="${k}" class="${(S.set.accent||"vert")===k?"on":""}" style="--sw:${c}" onclick="event.preventDefault();setAccent('${k}')" aria-label="${l}" title="${l}"></button>`).join("")}</span>`;

/* ---------- Ma semaine (anneaux façon Activité) ---------- */
function weekHTML(){
  const t = today(), st = streak();
  const mon = addDays(t, -((new Date(t+"T12:00").getDay()+6) % 7));   // la semaine en cours, du lundi au dimanche
  const days = Array.from({length:7},(_,k)=>addDays(mon,k));
  const best = Math.max(st, S.bestStreak||0); if(best > (S.bestStreak||0)){ S.bestStreak = best; save(); }
  return `<div class="card week"><div class="sp"><b class="nowrap">Cette semaine</b><span class="small mut">${st ? `${ic("flame")} ${st} jour${st>1?"s":""} d'affilée` : "Commence ta série aujourd'hui"}${best>st?` · record ${best}`:""}</span></div>
    <div class="wdays">${days.map((d,k)=>{ const x=S.days[d]||0, r=Math.min(1,x/S.goal), fz=S.frozen[d] && S.set.kid;   // adulte : le jour protégé ne s'affiche pas
      return `<div class="wd ${d===t?"today":""} ${d>t?"fut":""} ${r>=1?"full":""}" title="${d} : ${x} XP"><span class="wr" style="--p:${fz?100:r*100}" data-fz="${fz?1:""}">${fz?ic("snow"):r>=1?ic("check"):""}</span><small>${"DLMMJVS"[new Date(d+"T12:00").getDay()]}</small></div>`; }).join("")}</div></div>`;
}

/* ---------- Glisser (balayage horizontal) ---------- */
function onSwipe(el, left, right){
  let x0 = null, y0 = 0;
  el.addEventListener("touchstart", e=>{ x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  el.addEventListener("touchend", e=>{ if(x0===null) return; const dx = e.changedTouches[0].clientX-x0, dy = e.changedTouches[0].clientY-y0; x0 = null;
    if(Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)*1.4) (dx<0 ? left : right)(); }, {passive:true});
}
/* ---------- Glisser en suivant le doigt ----------
   La carte suit le pouce (et peut se balader un peu en hauteur), mais seulement si le geste part nettement à
   l'horizontale : un geste vertical laisse la page défiler (zone en touch-action:pan-y). Lâchée assez loin ou d'un
   coup sec, la carte s'envole et la suivante arrive ; sinon elle revient en place. Un vrai glisser n'ouvre rien. */
function dragSwipe(zone, getCard, next, prev, peek){
  let st = null, mute = false;
  zone.classList.add("dragz");
  zone.addEventListener("pointerdown", e=>{
    if(e.pointerType==="mouse" && e.button!==0) return;
    if(e.target.closest("input,textarea,select,canvas,.noswipe") || e.clientX < 28) return;   // bord gauche : geste « retour »
    st = {x:e.clientX, y:e.clientY, id:e.pointerId, on:false};
  });
  const under = (s0, d)=>{                      // la carte voisine, posée sous celle qu'on fait glisser
    if(!peek) return;
    if(!s0.u){
      const r = s0.c.getBoundingClientRect(), top = Math.max(0, r.top);
      s0.u = document.createElement("div");
      Object.assign(s0.u.style, {position:"fixed", left:r.left+"px", top:top+"px", width:r.width+"px", height:Math.min(r.bottom, innerHeight)-top+"px", margin:"0", zIndex:"0", overflow:"hidden", pointerEvents:"none", transformOrigin:"50% 30%"});
      document.body.appendChild(s0.u);
      s0.c.style.position = "relative"; s0.c.style.zIndex = "1";
    }
    if(s0.pd !== d){ const pk = peek(d); s0.u.className = pk.cls + " peek"; s0.u.innerHTML = pk.html; s0.pd = d; }
  };
  const clean = s0=>{ s0.u?.remove(); s0.c.style.position = s0.c.style.zIndex = ""; };
  zone.addEventListener("pointermove", e=>{
    if(!st || e.pointerId!==st.id) return;
    const dx = e.clientX-st.x, dy = e.clientY-st.y;
    if(!st.on){
      if(Math.hypot(dx,dy) < 14) return;                              // petit tremblement : rien ne bouge
      if(Math.abs(dx) < Math.abs(dy)*1.4){ st = null; return; }       // geste vertical : défilement normal
      const c = getCard(); if(!c){ st = null; return; }
      st.on = true; st.c = c; st.ox = Math.sign(dx)*14; st.lx = dx; st.lt = e.timeStamp; st.vx = 0;
      c.style.transition = "none"; c.style.willChange = "transform";
      try{ zone.setPointerCapture(e.pointerId); }catch(_){}
    }
    const mx = dx - st.ox, my = dy*.4;
    const dt = Math.max(1, e.timeStamp - st.lt); st.vx = .7*st.vx + .3*((dx - st.lx)/dt); st.lx = dx; st.lt = e.timeStamp;
    st.mx = mx; st.my = my;
    st.c.style.transform = `translate(${mx}px,${my}px) rotate(${mx/24}deg)`;
    if(mx){ under(st, mx<0 ? -1 : 1); if(st.u){ const p = Math.min(1, Math.abs(mx)/((zone.clientWidth||innerWidth)*.5)); st.u.style.opacity = .35 + .65*p; st.u.style.transform = `scale(${.94 + .06*p})`; } }
  });
  const end = e=>{
    if(!st || e.pointerId!==st.id) return;
    const s0 = st; st = null; if(!s0.on) return;
    mute = true; setTimeout(()=>mute=false, 60);
    const c = s0.c, w = zone.clientWidth || innerWidth, mx = s0.mx||0;
    const go = e.type!=="pointercancel" && (Math.abs(mx) > w*.28 || (Math.abs(s0.vx) > .55 && Math.abs(mx) > 30 && Math.sign(s0.vx)===Math.sign(mx)));
    if(go){
      const d = Math.sign(mx);
      c.style.transition = "transform .2s ease-in, opacity .2s ease-in";
      c.style.transform = `translate(${d*w*1.2}px,${(s0.my||0)*1.5}px) rotate(${d*16}deg)`; c.style.opacity = "0";
      if(s0.u){ s0.u.style.transition = "transform .2s ease-out, opacity .2s ease-out"; s0.u.style.transform = "none"; s0.u.style.opacity = "1"; }
      setTimeout(()=>{
        c.style.transition = c.style.transform = c.style.opacity = c.style.willChange = ""; clean(s0);
        (d<0 ? next : prev)();
        if(s0.u){ const n = getCard(); n?.classList.remove("in-l","in-r"); }   // la voisine était déjà visible : pas de 2e animation
      }, 190);
    } else {
      c.style.transition = "transform .35s cubic-bezier(.16,1,.3,1)"; c.style.transform = "";
      if(s0.u){ s0.u.style.transition = "opacity .3s"; s0.u.style.opacity = "0"; }
      setTimeout(()=>{ c.style.transition = c.style.willChange = ""; clean(s0); }, 360);
    }
  };
  zone.addEventListener("pointerup", end); zone.addEventListener("pointercancel", end);
  zone.addEventListener("click", e=>{ if(mute){ e.stopPropagation(); e.preventDefault(); } }, true);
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
  dragSwipe($(".lcards"), ()=>$("#lcard"), ()=>cardGo(1), ()=>cardGo(-1), d=>({cls:"lcard", html:cardBody((LC + (d<0?1:-1) + 28) % 28)}));
  drawCard(0);
}
function cardBody(i){
  const l = LETTERS[i];
  return `<button class="lglyph ar" onclick="playLetter(LC);haptic()">${l.c}</button>
    <h2>${l.n} <small class="mut">${soundLabel(i)}</small></h2>
    <div class="forms mini ar">${["i","m","f","s"].map(p=>`<span>${formOf(l.c,p)}<small>${POS[p]}</small></span>`).join("")}</div>
    <div class="row center"><button class="btn ghost sm" onclick="fsClose(()=>letterView(LC))">Tout savoir</button><button class="btn ghost sm" onclick="traceLetter(LC,'cards')">${ic("pen")} Tracer</button></div>`;
}
function drawCard(dir){
  const el = $("#lcard"); if(!el) return;
  $("#lcn").textContent = `${LC+1} / 28`;
  el.className = "lcard" + (dir>0?" in-l":dir<0?" in-r":"");
  el.innerHTML = cardBody(LC);
}
function cardGo(d){ LC = (LC + d + 28) % 28; haptic(); drawCard(d); playLetter(LC); }

/* ---------- Alphabet caché : noms masqués, désordre, deux tests ----------
   « Dis son nom » : une lettre à la fois, on la prononce à voix haute puis on vérifie (audio + nom), et on dit
   honnêtement si on l'avait. « Retrouve la lettre » : on entend le nom, on touche la bonne lettre parmi les 28.
   Chaque réponse compte dans la répétition espacée de la lettre ; une erreur de « Retrouve » note la confusion. */
const AH = {hide:false, mix:false, order:null, rev:new Set()};
const ahOrder = () => AH.mix ? (AH.order ||= shuffle(ALL_L)) : ALL_L;
function ahToggle(k){ AH[k] = !AH[k]; if(k==="mix") AH.order = null; AH.rev.clear(); haptic(); learnTab("alpha"); }
function ahTap(i, b){
  if(!AH.hide) return letterView(i);
  playLetter(i); haptic();
  AH.rev.has(i) ? AH.rev.delete(i) : AH.rev.add(i); b.classList.toggle("rev", AH.rev.has(i));
}
let AQ = null;
function aqStart(mode, list){
  const ids = list || (mode==="say" ? shuffle(ALL_L) : shuffle(ALL_L).slice(0,10));
  AQ = {mode, ids, k:0, ok:0, miss:[], tried:false, grid:shuffle(ALL_L)};
  setTab("learn"); aqDraw();
}
function aqBar(){ return `<div class="fsbar"><button class="x" onclick="fsClose(()=>learnTab('alpha'))" aria-label="Fermer">${ic("close")}</button><span class="mut small">${AQ.mode==="say"?"Dis son nom":"Retrouve la lettre"} · ${Math.min(AQ.k+1,AQ.ids.length)} / ${AQ.ids.length}</span><span style="width:38px"></span></div>`; }
function aqDraw(){
  if(AQ.k >= AQ.ids.length) return aqEnd();
  const i = AQ.ids[AQ.k];
  if(AQ.mode==="say"){
    fullScreen(`<div class="fs aq">${aqBar()}
      <div id="lcard" class="lcard in-l"><div class="lglyph ar">${LETTERS[i].c}</div>
        <div id="aqa"><h2 class="mut">?</h2><p class="small mut">${qlOn()?"Touche le micro et dis son nom : QuranLab vérifie (il peut se tromper).":"Dis son nom à voix haute, puis vérifie."}</p></div><div id="saybox" class="saybox"></div></div>
      <div id="aqb" class="row center">${qlOn()?`<button class="btn mic-s" onclick="aqMic()">${ic("mic")} Dire au micro</button>`:""}<button class="btn ghost" onclick="aqReveal()">${ic("bulb")} Je ne sais pas</button><button class="btn ${qlOn()?"ghost":""}" onclick="aqReveal()">${ic("speaker")} Vérifier</button></div></div>`);
  } else {
    fullScreen(`<div class="fs aq">${aqBar()}
      <div class="center aqq"><button class="say big" onclick="playLetter(${i});haptic()" aria-label="Réécouter">${ic("speaker")}</button>
      <p class="small mut" id="aqmsg">Écoute le nom, puis touche la bonne lettre.</p></div>
      <div class="aqgrid">${AQ.grid.map(k=>`<button class="ar" id="aq${k}" onclick="aqPick(${k})">${LETTERS[k].c}</button>`).join("")}</div>
      <div class="center" id="aqidk"><button class="btn ghost sm" onclick="aqIdk()">${ic("bulb")} Je ne sais pas</button></div></div>`);
    AQ.tried = false; setTimeout(()=>playLetter(i), 250);
  }
}
function aqReveal(){
  const i = AQ.ids[AQ.k]; if(typeof sayStop==="function") sayStop(); playLetter(i); haptic();
  $("#aqa").innerHTML = `<h2>${LETTERS[i].n} <small class="mut">${soundLabel(i)}</small></h2><p class="small mut">${LETTERS[i].h}</p>`;
  $("#aqb").innerHTML = `<button class="btn ghost" onclick="aqSelf(false)">Pas encore</button><button class="btn" onclick="aqSelf(true)">${ic("check")} Je l'avais</button>`;
}
/* « Dis son nom » au micro : juste → compté et lettre suivante ; faux → la réponse s'affiche, on choisit ; doute → réessayer */
function aqMic(){
  const i = AQ.ids[AQ.k], aq = AQ, k = AQ.k;
  sayStart(nameTarget(i), $("#saybox"), r=>{
    if(AQ!==aq || AQ.k!==k) return;
    if(r.ok){ grade("L"+i, true); AQ.ok++; save(); $("#aqa").innerHTML = `<h2>${LETTERS[i].n} <small class="mut">${soundLabel(i)}</small></h2>`; $("#aqb").innerHTML = `<button class="btn" onclick="AQ.k++;aqDraw()">Continuer</button>`; }
    else if(r.ok===false) aqReveal();
  });
}
function aqSelf(ok){ const i = AQ.ids[AQ.k]; grade("L"+i, ok); if(ok) AQ.ok++; else AQ.miss.push(i); save(); AQ.k++; aqDraw(); }
function aqPick(k){
  const i = AQ.ids[AQ.k], b = $("#aq"+k); if(!b || AQ.lock) return;
  if(k===i){
    b.classList.add("ok"); sfx("ok");
    if(!AQ.tried) AQ.ok++; grade("L"+i, !AQ.tried); save();
    AQ.lock = true; $$(".aqgrid button").forEach(x=>x.disabled = true);
    const m = $("#aqmsg"); if(m) m.innerHTML = `Bravo : <span class="ar inl">${LETTERS[i].c}</span> <b>${LETTERS[i].n}</b>`;
    $("#aqidk").innerHTML = `<button class="btn" onclick="AQ.lock=false;AQ.k++;aqDraw()">Continuer</button>`;
  } else {
    b.classList.add("ko"); setTimeout(()=>b.classList.remove("ko"), 500); sfx("ko");
    if(!AQ.tried){ AQ.tried = true; AQ.miss.push(i); noteConfusion(i, k); }
    const m = $("#aqmsg"); if(m) m.innerHTML = `Tu as touché <span class="ar inl">${LETTERS[k].c}</span> : c'est <b>${LETTERS[k].n}</b>, son ${soundLabel(k)}. Réécoute et réessaie.`;
    if(AQ.tried) setTimeout(()=>playLetter(i), 400);
  }
}
/* « Je ne sais pas » : la bonne lettre s'allume, avec son nom, son son et un repère pour la reconnaître */
function aqIdk(){
  const i = AQ.ids[AQ.k]; if(AQ.lock) return; AQ.lock = true;
  if(!AQ.tried){ AQ.tried = true; AQ.miss.push(i); grade("L"+i, false); save(); }
  $$(".aqgrid button").forEach(b=>b.disabled = true); $("#aq"+i)?.classList.add("ok"); playLetter(i); sfx("tap");
  const m = $("#aqmsg"); if(m) m.innerHTML = `C'était <span class="ar inl">${LETTERS[i].c}</span> <b>${LETTERS[i].n}</b>, son ${soundLabel(i)}. ${LETTERS[i].h}`;
  $("#aqidk").innerHTML = `<button class="btn" onclick="AQ.lock=false;AQ.k++;aqDraw()">Continuer</button>`;
}
function aqEnd(){ use("alphabet-test");
  const n = AQ.ids.length, miss = uniq(AQ.miss), xp = Math.ceil(AQ.ok/3);
  if(!AQ.paid){ AQ.paid = true; if(xp) addXP(xp); }
  fullScreen(`<div class="fs aq">${aqBar()}<div class="lcard in-l"><div class="bignum">${AQ.ok} / ${n}</div>
    <p class="mut">${AQ.ok===n ? (S.set.kid ? "Parfait, mâ shâ' Allâh !" : "Tout juste.") : AQ.ok >= n*.7 ? "Presque tout juste." : "Continue, ça vient à force de répéter."}${xp?` <b class="xpg">+${xp} XP</b>`:""}</p>
    ${miss.length ? `<p class="small mut">À revoir :</p><div class="row center">${miss.map(k=>`<button class="chip ar" onclick="playLetter(${k})">${LETTERS[k].c}<small>${LETTERS[k].n}</small></button>`).join("")}</div>` : ""}</div>
    <div class="row center">${miss.length ? `<button class="btn" onclick="aqStart('${AQ.mode}',shuffle([${miss}]))">Revoir ces lettres</button>` : ""}<button class="btn ${miss.length?"ghost":""}" onclick="aqStart('${AQ.mode}')">${ic("refresh")} Recommencer</button></div>
    <div class="row center"><button class="btn ghost sm" onclick="fsClose(()=>learnTab('alpha'))">Retour à l'alphabet</button></div></div>`);
  sfx("win");
}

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
  if(stars===3){ confetti(); addXP(2); stat("trace3"); }
}

/* ---------- Lecture du Coran en plein écran (pages du Mushaf de Médine) ---------- */
const pageOf = ref => { if(typeof mPaging==="function" && mPaging()) return mPageOf(ref); let p = 1; META.pages.forEach((r,k)=>{ if(!refLt(ref,r)) p = k+1; }); return p; };
const pageRefs = p => typeof mPaging==="function" && mPaging() ? mPageRefs(p) : refsBetween(META.pages[p-1], META.pages[p]||null);
let RD = {p:1, ui:true, shown:new Set()};
/* v2.29 : le lecteur a deux usages, chacun avec sa reprise (RD.ctx) :
   · "read"  (Coran › Lire) : la lecture ; toucher un verset le fait réciter (le récitant choisi) ; options de lecture.
   · "learn" (Coran › Apprendre › Réviser sur la page) : versets en flou à dévoiler, répétition, écoute de la page. */
function readBarHTML(){
  const learn = RD.ctx === "learn", b = (id, icn, fn, label, l) => `<button class="x"${id ? ` id="${id}"` : ""} onclick="${fn}" aria-label="${label}" data-l="${l}">${ic(icn)}</button>`;
  /* v4.3 : mêmes places dans les deux modes : Écouter, puis l'outil du mode, puis Options */
  const tools = `${learn ? "" : `<span id="rdgoal" class="pill"></span>`}${b("rdplay", "play", "readPlay()", "Écouter la page", "Écouter")}${learn
    ? b("", "repeat", "readLoopOpen()", "Répéter des versets", "Répéter")
    : isWarsh() ? "" : b("", "mic", "readCheck()", "Lire à voix haute (vérification au micro)", "Micro")}${b("", "gear", "readOpts()", "Options d'affichage", "Options")}`;
  return `<button class="x" onclick="fsClose(readBack)" aria-label="Fermer">${ic("close")}</button><span class="grow"></span>${tools}<button class="x" id="rdmark" onclick="toggleMark()" aria-label="Signet" data-l="Signet">${ic("bookmark")}</button><button class="x" id="rdview" onclick="mushafToggle()" aria-label="${mushafOn()?"Afficher le texte":"Afficher la page du Mushaf"}" data-l="${mushafOn()?"Texte":"Mushaf"}">${ic(mushafOn()?"text":"quran")}</button>`;
}
function readBarDraw(){
  const t = $(".reader .rtop"); if(!t) return;
  t.innerHTML = readBarHTML();
  readMarkBtn(); readGoalChip(); setPlaying(PLAYING);
}
/* Toucher un verset : le dévoiler s'il est caché, sinon l'entendre (re-toucher l'arrête) */
function readVerseTap(k){
  if(mHideOn() && !RD.shown.has(k)) return mReveal(k, true);
  readVersePlay(k);
}
/* Aller à une sourate / un juz / une page, sans quitter le lecteur */
function readPickSeg(){ return [["surah","Sourate"],["juz","Juz"],["page","Page"]].map(([k,l]) => `<button class="${readPick===k?"on":""}" onclick="readPick='${k}';$('#rpseg').innerHTML=readPickSeg();readPickDraw()">${l}</button>`).join(""); }
function readJump(ctx){
  RD.pickCtx = ctx || (document.querySelector(".fs.reader") ? RD.ctx : "read");
  sheet(`<h3>Aller à</h3><div class="seg" id="rpseg">${readPickSeg()}</div><div id="rpick" class="rpicksh"></div>`);
  readPickDraw();
}
function readPickGo(p){
  closeSheet(true);
  if(document.querySelector(".fs.reader") && RD.ctx === RD.pickCtx) return readMode(p);
  if(document.querySelector(".fs.reader")) document.body.classList.remove("in-session");
  $(".fs.reader")?.remove(); readMode(p, RD.pickCtx || "read");
}
/* Riwâya et style d'écriture, sans quitter le lecteur */
async function readStyle(){
  await ensureSurahs([1]);
  const sample = verseShow([1,2]), cur = S.set.mushaf || "amiri";
  sheet(`<h3>Mushaf et style d'écriture</h3>
  <div class="seg">${[["hafs","Ḥafṣ"],["warsh","Warsh"]].map(([k,l]) => `<button class="${(isWarsh()?"warsh":"hafs")===k?"on":""}" onclick="readRiwaya('${k}')">${l}</button>`).join("")}</div>
  <p class="small mut">Le style d'écriture s'applique à la vue texte. La page du Mushaf est toujours celle du Complexe du Roi Fahd.</p>
  ${MUSHAFS.map(([k,t,d]) => `<button class="card mshf ${cur===k?"on":""}" onclick="setMushaf('${k}');readStyle();readMode(RD.p)" data-m="${k}"><div class="sp"><b>${t}</b>${cur===k?`<span class="pill ok-p">${ic("check")}</span>`:""}</div><div class="ar mprev">${sample}</div><small class="mut">${d}</small></button>`).join("")}
  <button class="btn ghost wide" onclick="readOpts()">Retour aux options</button>`);
}
async function readRiwaya(k){
  if((isWarsh() ? "warsh" : "hafs") === k) return;
  S.set.riwaya = k; save(); stopAudio(); await ensureSurahs([1]);
  try{ await mIndex(); }catch(e){}
  readBarDraw(); readStyle(); readMode(RD.p);
}
/* Options de lecture (uniquement la lecture) */
function readOpts(){
  const recSet = isWarsh() ? "S.set.recW=this.value" : "S.set.rec=this.value";
  sheet(`<h3>Options de lecture</h3>
  <div class="group inset">
    ${swRow("Page du Mushaf (page imprimée)", mushafOn(), "closeSheet(true);mushafToggle()")}
    ${isWarsh() ? "" : swRow("Couleurs du tajwîd (vue texte)", tajOn(), "S.set.tajwid=this.checked;save();readMode(RD.p)")}
    ${isWarsh() ? "" : swRow("Phonétique sous chaque verset (vue texte)", !!S.set.rphon, "S.set.rphon=this.checked;save();if(this.checked&&mushafOn()){closeSheet(true);mushafToggle()}else readMode(RD.p)")}
    ${swRow("Traduction sous la page", frOn(), "S.set.fr=this.checked;save();readMode(RD.p)")}
    <label class="set"><span>Taille du texte</span><select onchange="S.set.arSize=+this.value;save();applySettings()">${[[.85,"Petite"],[1,"Normale"],[1.2,"Grande"],[1.45,"Très grande"]].map(([v,l])=>`<option value="${v}" ${S.set.arSize==v?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="set"><span>Récitant (toucher un verset)</span><select onchange="${recSet};save()">${reciterOptions()}</select></label>
    <button class="set link" onclick="readStyle()"><span>Mushaf et style d'écriture</span><span class="mut">${MUSHAFS.find(m=>m[0]===(S.set.mushaf||"amiri"))[1]}</span></button>
  </div>
  <button class="btn ghost wide" onclick="closeSheet()">Fermer</button>`);
}
function readVersePlay(k){
  const p = RD.p, refs = pageRefs(p), open = () => document.querySelector(".fs.reader") && RD.p === p;
  if(PLAYING && NOW?.kind === "page" && NOW.one && NOW.v === k){ stopAudio(); return; }
  playRefs([refs[k]], {onVerse:v => {
    if(open()) $$(".rv").forEach(x => x.classList.remove("hl"));
    if(v < 0) return;
    nowVerse(k); if(open()){ const e = rvHL(k, false); if(e) wordFollow(refs[k], e); }
  }});
  nowSet({kind:"page", page:p, v:k, one:1});
}
async function readMode(p, ctx){
  if(!document.querySelector(".fs.reader")) RD.ctx = ctx || "read";
  const learn = RD.ctx === "learn";
  p = Math.max(1, Math.min(604, p || (learn ? S.learnPage : S.readPage) || 1)); RD.p = p; if(learn) S.learnPage = p; else S.readPage = p; save();
  if(RD.shownP !== p){ RD.shown = new Set(); RD.shownP = p; }
  if((mushafOn() || isWarsh()) && !mIdxReady()){ try{ await mIndex(); }catch(e){} if(RD.p !== p) return; }
  if(!document.querySelector(".fs.reader")){
    RD.from = CURPAGE && PASSAGES[CURPAGE] ? CURPAGE : curTab; setTab("quran"); if(!isWarsh()) tlPreload();
    fullScreen(`<div class="fs reader ${RD.ui?"ui":""} ${RD.ctx}"><div class="fsbar rtop">${readBarHTML()}</div>
      <div id="rdpage" class="rpage" onclick="readTap(event)"></div></div>`, true);
    onSwipe($(".reader"), ()=>readMode(RD.p-1), ()=>readMode(RD.p+1));     // Mushaf : la page suivante est à gauche → on glisse vers la droite
  }
  const playingHere = PLAYING && NOW?.kind==="page" && NOW.page===p;
  if(!playingHere && !(NOW && (NOW.kind==="passage" || NOW.kind==="listen"))) stopAudio();
  setPlaying(PLAYING); readMarkBtn(); readGoalChip(); if(!learn) markPageRead(p);
  const refs = pageRefs(p), el = $("#rdpage");
  try{ await ensureSurahs(surahsOf(refs)); }catch(e){ el.innerHTML = `<p class="center mut">Texte introuvable.</p>`; return; }
  if(RD.p !== p) return;
  if(mushafOn() && mReady()){ el.classList.remove("turn"); void el.offsetWidth; el.classList.add("turn"); toTop(); ensureSurahs(surahsOf([...(META.pages[p]?pageRefs(p+1):[])])).catch(()=>{}); return mushafDraw(p, el, refs); }
  el.innerHTML = `${mHideBarHTML()}<div class="rtext ar${mHideOn()?" hide":""}${rPhonOn()?" phon":""}">${refs.map(([s,a],k)=>`${a===1?`<div class="surhead"><b>${SUR(s).name}</b><span class="ar">${SUR(s).ar}</span></div>${s!==1&&s!==9?`<div class="basmala ar">${basmalaShow()}</div>`:""}`:""}<span class="rv${RD.shown.has(k)?" shown":""}" id="rv${k}" onclick="event.stopPropagation();readVerseTap(${k})">${(tajOn()?tajTokens(verseText([s,a])):tokens(verseShow([s,a]))).map(w=>`<span class="tw">${w}</span>`).join(" ")} <span class="vn">﴿${a}﴾</span>${rPhonOn() ? `<span class="rph">${versePhon([s,a]).join(" ")}</span>` : ""}</span> `).join("")}</div>${rpnHTML(p)}${frOn() ? `<div class="rfr"><h2 class="sec sm">Traduction des sens · page ${p}</h2>${refs.map(r=>`<div class="rfrv"><span class="vn">${SUR(r[0]).name} ${r[1]}</span>${frHTML(r)}</div>`).join("")}<p class="frsrc">${FR_SRC}</p></div>` : ""}`;
  el.classList.remove("turn"); void el.offsetWidth; el.classList.add("turn");
  if(playingHere) rvHL(NOW.v||0);
  toTop();
  ensureSurahs(surahsOf([...(META.pages[p]?pageRefs(p+1):[])])).catch(()=>{});     // page suivante préchargée
}
/* Numéro de page, avec les pages voisines (la page suivante est à gauche, comme dans un Mushaf) */
const rpnHTML = p => `<div class="rpn"><button onclick="event.stopPropagation();readMode(${p+1})" ${p>=604?"disabled":""} aria-label="Page suivante">${ic("back")}</button><span>${p}</span><button onclick="event.stopPropagation();readMode(${p-1})" ${p<=1?"disabled":""} aria-label="Page précédente">${ic("chev")}</button></div>`;
const rPhonOn = () => !!S.set.rphon && !isWarsh() && !mushafOn();
function readTap(e){ RD.ui = !RD.ui; $(".reader").classList.toggle("ui", RD.ui); }
function readPlayBtn(on){ const b = $("#rdplay"); if(b) b.innerHTML = ic(on?"pause":"play"); }
function readPlay(from=0, page){
  const p = page || (NOW?.kind==="page" && !document.querySelector(".fs.reader") ? NOW.page : RD.p);
  if(PLAYING && NOW?.kind==="page" && from===0 && !page){ stopAudio(); return; }
  const refs = pageRefs(p), open = () => document.querySelector(".fs.reader") && RD.p===p;
  playRefs(refs.slice(from), {talqin: lmode()==="talqin", onGap:(v,g)=>talqinGap(open() ? rvEls(v+from)[0] : null, g), onVerse:v=>{
    if(open()) $$(".rv").forEach(x=>x.classList.remove("hl"));
    if(v<0){ if(p<604){ S.readPage = p+1; save(); const n0 = () => { const r = pageRefs(p+1)[0], l = refs.at(-1); return r && l && r[0]===l[0] && r[1]===l[1] ? 1 : 0; };   // verset à cheval sur deux pages (Warsh) : pas relu
      if(open()) readMode(p+1).then(()=>readPlay(n0(), p+1)); else ensureSurahs(surahsOf(pageRefs(p+1))).then(()=>readPlay(n0(), p+1)); } return; }   // la récitation enchaîne la page suivante
    nowVerse(v+from); if(open()){ const e = rvHL(v+from, true); if(e) wordFollow(refs[v+from], e); }
  }});
  nowSet({kind:"page", page:p, v:from});
}

/* ---------- Revenir en arrière en glissant depuis le bord gauche ----------
   Le « retour » d'un écran : le bouton « < Retour », ou la croix d'un écran plein écran (lecteur, écoute, leçon, quiz…).
   · App sur l'écran d'accueil (iPhone) : pouce posé tout à gauche (moins de 24 px), glissé vers la droite.
     Écran normal : la page actuelle s'écarte avec le doigt et l'écran précédent, déjà dessiné dessous, glisse en place.
     Écran plein écran : l'écran suit le doigt ; lâché assez loin, on appuie sur sa croix (qui peut demander
     « Quitter la séance ? »), sinon il revient. On n'appuie qu'au lâcher : rien n'est perdu si on se ravise.
   · Safari et Android : le geste (ou la touche) « retour » du système passe par l'historique du navigateur :
     une entrée d'historique est posée dès qu'un retour est possible, et la revenir appuie sur le bouton de retour.
   Un panneau du bas ouvert : le retour le ferme. */
const backBtn = () => {
  if($(".bpop")) return null;
  if($(".sheetbg")) return {click: () => closeSheet(), sheet:true};
  if(document.body.classList.contains("in-session")) return $("#app .fsbar .x, #app .stop .x, #app .back, #app [data-back]");
  return $("#app .back, #app [data-back]");
};
(function(){                                     // historique : geste « retour » de Safari, bouton retour d'Android
  let armed = false, skip = false;
  const sync = () => {
    const need = !!backBtn();
    if(need && !armed){ history.pushState({sabaq:1}, ""); armed = true; }
    else if(!need && armed){ armed = false; skip = true; history.back(); }
  };
  addEventListener("popstate", () => {
    if(skip){ skip = false; return; }
    armed = false; const b = backBtn(); if(b){ b.click(); haptic(); }
    setTimeout(sync, 350);
  });
  addEventListener("click", () => setTimeout(sync, 350), true);
  addEventListener("DOMContentLoaded", () => { const a = document.getElementById("app"); if(a) new MutationObserver(() => { clearTimeout(sync.t); sync.t = setTimeout(sync, 300); }).observe(a, {childList:true}); setTimeout(sync, 800); });
})();
(function(){
  const iosSafari = /iP(hone|ad|od)/.test(navigator.userAgent) && !navigator.standalone;
  if(iosSafari) return;                          // Safari a son propre geste (bord gauche) : il passe par l'historique
  let st = null;
  const app = () => document.getElementById("app");
  function lift(s0){
    const a = app(), y = scrollY0();
    s0.saved = {y, tab:curTab, page:CURPAGE, cls:document.body.className};
    const ov = document.createElement("div"); ov.className = "edgeold";
    const m = document.createElement("main"); m.style.marginTop = (-y) + "px";
    while(a.firstChild) m.appendChild(a.firstChild);
    ov.appendChild(m); document.body.appendChild(ov);
    s0.ov = ov; s0.m = m;
    a.style.transition = "none"; a.style.transform = "translateX(-28%)"; a.classList.add("edgeunder");
    s0.b.click();                                                     // dessine l'écran précédent dessous
    scrollToY(0);
  }
  addEventListener("touchstart", e=>{
    const t = e.touches[0]; if(st && st.on) return; st = null;
    if(e.touches.length > 1 || t.clientX > 24) return;
    const b = backBtn(); if(!b || b.sheet) return;
    st = {x:t.clientX, y:t.clientY, on:false, b, fs:document.body.classList.contains("in-session"), lx:t.clientX, lt:e.timeStamp, vx:0, dx:0};
  }, {passive:true});
  addEventListener("touchmove", e=>{
    if(!st) return;
    const t = e.touches[0], dx = t.clientX - st.x, dy = t.clientY - st.y;
    if(!st.on){
      if(Math.hypot(dx, dy) < 10) return;
      if(dx <= 0 || Math.abs(dy) > dx){ st = null; return; }      // geste vertical : défilement normal
      st.on = true;
      if(st.fs){ const a = app(); a.style.transition = "none"; a.classList.add("edgefs"); } else lift(st);
    }
    if(st.done) return;
    e.preventDefault();
    const dt = Math.max(1, e.timeStamp - st.lt); st.vx = .7*st.vx + .3*((t.clientX - st.lx)/dt); st.lx = t.clientX; st.lt = e.timeStamp;
    st.dx = Math.max(0, dx); const p = Math.min(1, st.dx/innerWidth);
    if(st.fs){ app().style.transform = `translateX(${st.dx}px)`; return; }
    st.ov.style.transform = `translateX(${st.dx}px)`;
    app().style.transform = `translateX(${-28*(1-p)}%)`;
  }, {passive:false});
  const end = ()=>{
    if(!st || !st.on || st.done) { if(st && !st.on) st = null; return; }
    const s0 = st; s0.done = true;
    const a = app(), w = innerWidth, go = s0.dx > w*.33 || (s0.vx > .5 && s0.dx > 40);
    const ease = "transform .25s cubic-bezier(.2,.8,.2,1)";
    if(s0.fs){                                                       // plein écran : on n'appuie sur la croix qu'au lâcher
      a.style.transition = ease; a.style.transform = go ? `translateX(${w}px)` : "translateX(0)";
      setTimeout(()=>{
        if(go){ haptic(); s0.b.click(); }
        a.style.transition = a.style.transform = ""; a.classList.remove("edgefs");
        if(go){ a.classList.remove("enter"); void a.offsetWidth; a.classList.add("enter"); }
        st = null; fitsSoon();
      }, 260);
      return;
    }
    s0.ov.style.transition = ease; a.style.transition = ease;
    s0.ov.style.transform = go ? `translateX(${w}px)` : "translateX(0)";
    a.style.transform = go ? "translateX(0)" : "translateX(-28%)";
    setTimeout(()=>{
      if(go){ haptic(); }
      else {                                                         // annulé : on remet la page telle qu'elle était
        a.innerHTML = ""; while(s0.m.firstChild) a.appendChild(s0.m.firstChild);
        document.body.className = s0.saved.cls; setTab(s0.saved.tab); CURPAGE = s0.saved.page; scrollToY(s0.saved.y);
      }
      s0.ov.remove(); a.style.transition = a.style.transform = ""; a.classList.remove("enter"); a.classList.remove("edgeunder");
      st = null; fitsSoon();
    }, 260);
  };
  addEventListener("touchend", end); addEventListener("touchcancel", end);
})();

/* ---------- Glisser vers le bas pour fermer un panneau du bas ou une notification (comme sur iPhone) ----------
   Le panneau suit le doigt ; lâché assez bas (ou d'un geste vif vers le bas), il se ferme, sinon il remonte.
   Si le contenu du panneau défile, on ne le tire que lorsqu'il est tout en haut. */
(function(){
  let d = null;
  addEventListener("touchstart", e=>{
    d = null; if(e.touches.length > 1) return;
    const t = e.touches[0], el = e.target.closest(".sheet, .toast"); if(!el) return;
    if(e.target.closest("input,textarea,select,canvas,.noswipe")) return;
    d = {el, toast:el.classList.contains("toast"), x:t.clientX, y:t.clientY, on:false, ly:t.clientY, lt:e.timeStamp, vy:0, dy:0};
  }, {passive:true});
  addEventListener("touchmove", e=>{
    if(!d) return;
    const t = e.touches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
    if(!d.on){
      if(Math.hypot(dx, dy) < 8) return;
      let sc = 0; for(let n = e.target; n && n !== d.el.parentNode; n = n.parentNode) sc += n.scrollTop || 0;   // contenu défilé : on le laisse défiler
      if(dy <= 0 || Math.abs(dx) > dy || sc > 0){ d = null; return; }
      d.on = true; d.el.style.transition = "none";
    }
    e.preventDefault();
    const dt = Math.max(1, e.timeStamp - d.lt); d.vy = .7*d.vy + .3*((t.clientY - d.ly)/dt); d.ly = t.clientY; d.lt = e.timeStamp;
    d.dy = Math.max(0, dy);
    d.el.style.transform = d.toast ? `translate(-50%,${d.dy}px)` : `translateY(${d.dy}px)`;
    if(!d.toast){ const bg = d.el.parentNode; bg.style.transition = "none"; bg.style.background = `rgba(0,0,0,${.32*Math.max(0, 1 - d.dy/d.el.offsetHeight)})`; }
  }, {passive:false});
  const end = ()=>{
    if(!d || !d.on){ d = null; return; }
    const x = d, el = x.el, h = el.offsetHeight, go = x.dy > Math.min(140, h*.3) || (x.vy > .45 && x.dy > 24);
    d = null; el.style.transition = "";
    if(x.toast){
      if(go){ el.style.transition = "transform .25s, opacity .25s"; el.style.transform = `translate(-50%,${x.dy + 80}px)`; el.style.opacity = "0"; setTimeout(()=>el.remove(), 260); }
      else el.style.transform = "";
      return;
    }
    const bg = el.parentNode; bg.style.transition = bg.style.background = "";
    if(go){ haptic(); el.style.transform = ""; closeSheet(); }
    else el.style.transform = "";
  };
  addEventListener("touchend", end); addEventListener("touchcancel", end);
})();
