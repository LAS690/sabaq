/* ============================================================
   Sabaq — vérification de la récitation au micro, avec Tilawa (github.com/yazinsai/tilawa)
   Le moteur suit la récitation mot à mot et signale les mots oubliés, remplacés ou ajoutés.
   Tout tourne sur le téléphone : le son ne quitte jamais l'appareil.
   · Code MIT ; modèles CC BY 4.0 — « Tilawa (tilawa.dev) », entraînés notamment sur tarteel-ai/tlog (Tarteel, CC BY 4.0).
   · Le modèle (version « lite », ~25 Mo) est téléchargé une fois depuis tilawa.dev puis gardé dans le cache.
   · Le micro exige une connexion sécurisée (https).
   Limites (annoncées par Tilawa) : mémorisation seulement (pas le tajwîd), pas les voix d'enfants ni la récitation très rapide.
   ============================================================ */
const TILAWA_URL = "https://esm.sh/@tilawa/core@2.0.1/web?deps=onnxruntime-web@1.30.0";
let TLW = null, TLW_LOADING = null, TLC = null;      // moteur chargé, chargement en cours, vérification en cours

/* Le module est importé dès l'ouverture d'un écran de récitation, pour pouvoir demander le micro pendant le toucher (iOS) */
let TLMOD = null;
function tlPreload(){ if(window.isSecureContext && !TLMOD) TLMOD = import(TILAWA_URL).then(T=>(TLMOD.T = T, T)).catch(()=>{ TLMOD = null; }); }
async function tilawaLoad(onProgress){
  if(TLW) return TLW;
  if(!TLW_LOADING) TLW_LOADING = (async()=>{
    const T = TLMOD?.T || await import(TILAWA_URL);
    const t = await T.createTilawa({tier:"lite", onProgress:p=>TLC?.onProgress?.(p)});
    TLW = {T, t}; return TLW;
  })().catch(e=>{ TLW_LOADING = null; throw e; });
  return TLW_LOADING;
}
const tlKey = (s,a,w) => `tl-${s}-${a}-${w}`;
/* Lance la vérification d'une liste de versets dans un conteneur. Doit être appelé directement par le toucher
   (iOS exige que le micro soit demandé pendant le geste). opts.onDone({mistakes, coverage}) */
function tlStart(refs, box, opts={}){
  if(!window.isSecureContext) return toast("La vérification au micro a besoin d'une connexion sécurisée (https). Ouvre l'app depuis son adresse en ligne.");
  if(isWarsh()) return toast("La vérification au micro ne connaît que la lecture de Ḥafṣ : repasse en Ḥafṣ dans Moi › Mushaf pour l'utiliser.");
  stopAudio(); tlStop(true);
  let prepared = null;
  try{ const T = TLW?.T || TLMOD?.T; if(T) prepared = T.prepareMicrophone(); }catch(e){}
  const words = []; refs.forEach(([s,a])=>tokens(verseText([s,a])).forEach((w,j)=>words.push({s,a,j:j+1,w})));
  TLC = {refs, box, opts, words, idx:new Map(words.map((x,k)=>[tlKey(x.s,x.a,x.j),k])), far:-1, ko:new Set(), sus:new Set(), mic:null, session:null, state:"load"};
  box.innerHTML = `<div class="tlbox"><div class="tlstat" id="tlstat">${ic("mic")} Préparation…</div>
    <div class="tlwords ar">${refs.map(([s,a])=>tokens(verseText([s,a])).map((w,j)=>`<span class="tlw ${opts.show?"show":""}" id="${tlKey(s,a,j+1)}">${w}</span>`).join(" ")+` <span class="vn">﴿${a}﴾</span>`).join(" ")}</div>
    <div class="row center"><button class="btn red" onclick="tlFinish()">${ic("stop")} Terminer</button><button class="btn ghost sm" onclick="tlCancel()">Annuler</button></div>
    <p class="small mut center">${opts.show?"Les mots deviennent verts au fur et à mesure que tu les lis.":"Les mots apparaissent au fur et à mesure que tu récites."} <span class="tl-legend"><i class="ok"></i> juste <i class="ko"></i> erreur</span><br>Vérification par Tilawa (tilawa.dev), sur ton téléphone : le son n'est ni enregistré ni envoyé. Tilawa vérifie les mots (mémorisation), pas le tajwîd.<br>${SHEIKH}</p></div>`;
  const stat = h => { const e = document.getElementById("tlstat"); if(e) e.innerHTML = h; };
  TLC.onProgress = p => stat(`${ic("download")} Téléchargement du vérificateur (une seule fois) : ${Math.round((p.fraction||0)*100)} %`);
  const me = TLC;
  (async()=>{
    try{
      const {T, t} = await tilawaLoad();
      if(TLC !== me) return;
      if(!prepared){
        // iOS n'ouvre le micro (et son traitement audio) que pendant un toucher : si le vérificateur vient
        // seulement d'être chargé, le toucher d'origine est passé → on demande un second toucher.
        await new Promise(res=>{
          stat(`<button class="btn" id="tlgo">${ic("mic")} Toucher pour démarrer le micro</button>`);
          const b = document.getElementById("tlgo"); if(!b) return res();
          b.onclick = ev => { ev.stopPropagation(); try{ prepared = T.prepareMicrophone(); }catch(e){} stat(`${ic("mic")} Ouverture du micro…`); res(); };
        });
        if(TLC !== me) return;
      }
      const s0 = refs[0][0], one = refs.every(r=>r[0]===s0);
      const session = one ? t.startMemorization({surah:s0, fromAyah:refs[0][1], toAyah:refs[refs.length-1][1]}, {confirm:{after:"next-word"}}) : t.startFreeRecitation();
      me.session = session;
      session.subscribe(tlEvent);
      me.mic = await t.listen(session, {prepared});
      me.state = "listen"; stat(`<span class="tlrec"></span> Je t'écoute : récite à voix haute`);
    }catch(e){
      if(TLC !== me) return;
      const r = e?.reason;
      stat(`${ic("close")} ${r==="denied" ? "Micro refusé : autorise-le dans les réglages de Safari." : r==="insecure-context" ? "Il faut une connexion https." : r==="unavailable" ? "Aucun micro disponible." : "Le vérificateur n'a pas pu démarrer (connexion ?)."}`);
      me.state = "error";
    }
  })();
}
function tlEvent(e){
  const c = TLC; if(!c) return;
  if(e.type==="position" && e.observed?.[0] && e.state!=="lost"){
    const w = e.observed[0].word, k = c.idx.get(tlKey(w.surah, w.ayah, w.word));
    if(k!=null && k > c.far){ for(let i=c.far+1;i<=k;i++){ const el = document.getElementById(tlKey(c.words[i].s,c.words[i].a,c.words[i].j)); if(el && !c.ko.has(i)) el.classList.add("ok"); } c.far = k; }
  }
  if(e.type==="checker"){
    const L = e.location, k = c.idx.get(tlKey(L.surah, L.ayah, L.word)); if(k==null) return;
    const el = document.getElementById(tlKey(L.surah, L.ayah, L.word));
    if(e.state==="suspected"){ c.sus.add(e.id); el?.classList.add("sus"); }
    if(e.state==="confirmed"){
      // passage sauté : tout le reste du verset est marqué ; sinon le seul mot concerné
      const ks = e.errorClass==="skipped_passage" ? c.words.map((x,i)=>i).filter(i=>i>=k && c.words[i].s===L.surah && c.words[i].a===L.ayah) : [k];
      ks.forEach(i=>{ c.ko.add(i); const x = document.getElementById(tlKey(c.words[i].s,c.words[i].a,c.words[i].j)); x?.classList.remove("ok","sus"); x?.classList.add("ko"); x?.setAttribute("title", TL_ERR[e.errorClass]||""); });
      haptic("ko");
    }
    if(e.state==="resolved" || e.state==="uncertain"){ el?.classList.remove("sus"); if(e.state==="resolved"){ c.ko.delete(k); el?.classList.remove("ko"); } }
  }
}
const TL_ERR = {wrong_word:"mot remplacé", omitted_word:"mot oublié", added_word:"mot ajouté", skipped_passage:"passage sauté"};
async function tlFinish(){
  const c = TLC; if(!c) return;
  const stat = document.getElementById("tlstat"); if(stat) stat.innerHTML = "Analyse de la fin…";
  try{ if(c.mic) await c.mic.stop(); else if(c.session) await c.session.end(); }catch(e){}
  let mistakes = [];
  try{ mistakes = (c.session?.mistakes() || []).filter(m=>c.idx.has(tlKey(m.location?.surah, m.location?.ayah, m.location?.word))); }catch(e){}
  mistakes.forEach(m=>{ const el = document.getElementById(tlKey(m.location.surah, m.location.ayah, m.location.word)); el?.classList.add("ko"); });
  const coverage = c.words.length ? (c.far+1)/c.words.length : 0;
  errRecord(mistakes, c.words.filter((_,i)=>i<=c.far));
  use("micro"); if(typeof stat==="function"){ stat("tilawa"); if(!mistakes.length && coverage >= .9) stat("tlperfect"); }
  document.querySelectorAll(".tlw:not(.ok):not(.ko)").forEach(el=>el.classList.add("miss"));     // non récités : affichés en gris
  TLC = null;
  if(stat) stat.innerHTML = `${ic("check")} Vérification terminée`;
  const bt = document.querySelector(".tlbox .row"); if(bt) bt.remove();
  c.opts.onDone && c.opts.onDone({mistakes, coverage, words:c.words.length});
}
function tlCancel(){ tlStop(); }
function tlStop(silent){
  const c = TLC; if(!c) return; TLC = null;
  try{ c.mic ? c.mic.stop() : c.session?.end(); }catch(e){}
  if(!silent) c.opts?.onCancel?.();
}
/* Note proposée à partir du résultat : 0 = oublié, 1 = hésitant, 2 = parfait */
function tlGrade(r){
  const n = r.mistakes.length;
  if(r.coverage < 0.8 || n > Math.max(3, r.words/15)) return 0;
  return n===0 ? 2 : 1;
}
const tlSummary = r => `${r.mistakes.length===0 ? "Aucune erreur détectée" : `${r.mistakes.length} erreur${r.mistakes.length>1?"s":""} détectée${r.mistakes.length>1?"s":""}`} · ${Math.round(r.coverage*100)} % du passage récité`;

/* ---- Tilawa branché partout où l'on récite du Coran ---- */
/* Résultat commun : résumé, puis boutons (recommencer / revenir) */
function tlResult(box, r, again, backFn, backLabel="Revenir au texte"){
  const g = tlGrade(r);
  box.insertAdjacentHTML("beforeend", `<div class="tlres ${["ko","mid","ok"][g]}"><b>${tlSummary(r)}</b><small>${g===2?"Mâ shâ' Allâh, c'est parfait.":g===1?"Presque : relis les mots en rouge, puis recommence.":"Encore un effort : écoute le récitant puis réessaie."}</small>
    <div class="row center"><button class="btn" onclick="${again}">${ic("mic")} Recommencer</button><button class="btn ghost" onclick="${backFn}">${backLabel}</button></div>
    <p class="small mut center tlsheikh">Le micro vérifie les mots, pas la prononciation ni le tajwîd. ${SHEIKH}</p></div>`);
  if(g===2){ sfx("win"); confetti(); } else sfx(g===1?"ok":"ko");
  return g;
}
/* Page d'une sourate : lire (ou réciter si le texte est caché) et être suivi mot à mot */
function passageCheck(key){
  if(!window.isSecureContext) return toast("Le micro a besoin de l'adresse https de l'app.");
  const box = $(".verses"); box.scrollIntoView({block:"start", behavior:"smooth"});
  tlStart(P(key).refs, box, {show:!hideRead, onCancel:()=>passageView(key,null,true),
    onDone:r=>{ tlResult(box, r, `passageCheck('${key}')`, `passageView('${key}',null,true)`); if(hideRead && tlGrade(r)===2) addXP(2); }});
}
/* Mushaf plein écran : lire la page à voix haute */
function readCheck(){
  if(!window.isSecureContext) return toast("Le micro a besoin de l'adresse https de l'app.");
  const box = $("#rdpage"), p = RD.p; stopAudio();
  tlStart(pageRefs(p), box, {show:true, onCancel:()=>readMode(p),
    onDone:r=>tlResult(box, r, "readCheck()", `readMode(${p+1})`, "Page suivante ›")});
}
/* Invocation tirée du Coran (fiche) */
function duaCheckQ(k){
  const it = duaCat(duaCurCat).items[k], box = $("#dua"+k+" .dar");
  tlStart(it.q, box, {show:true, onCancel:()=>duaList(duaCurCat), onDone:r=>tlResult(box, r, `duaCheckQ(${k})`, `duaList('${duaCurCat}')`, "Revenir à la liste")});
}

/* ============================================================
   Historique des erreurs au micro : S.errs["s:a"] = {w:{n° du mot: nombre d'erreurs}, t:date}
   · chaque erreur confirmée par Tilawa est notée sur le mot ;
   · chaque récitation sans faute d'un verset efface une erreur de chacun de ses mots (il faut donc
     réussir le verset autant de fois qu'on s'y est trompé).
   ============================================================ */
function errRecord(mistakes, recited){
  S.errs = S.errs || {};
  const bad = new Set();
  mistakes.forEach(m=>{ const L = m.location; if(!L) return; const k = L.surah+":"+L.ayah, e = S.errs[k] ||= {w:{}};
    e.w[L.word] = (e.w[L.word]||0) + 1; e.t = today(); bad.add(k); });
  // versets récités en entier et sans faute
  const byV = {}; recited.forEach(x=>{ const k = x.s+":"+x.a; byV[k] = (byV[k]||0) + 1; });
  Object.entries(byV).forEach(([k,n])=>{ const [s,a] = k.split(":").map(Number); const e = S.errs[k];
    if(!e || bad.has(k) || n < tokens(verseText([s,a])).length) return;
    for(const w of Object.keys(e.w)) if(--e.w[w] <= 0) delete e.w[w];
    if(!Object.keys(e.w).length) delete S.errs[k]; });
  save();
}
const errOf = ([s,a]) => S.errs?.[s+":"+a]?.w || null;
const errRefs = refs => (refs || Object.keys(S.errs||{}).map(k=>k.split(":").map(Number))).filter(r=>errOf(r) && Object.keys(errOf(r)).length)
  .sort((x,y)=>Object.values(errOf(y)).reduce((a,b)=>a+b,0) - Object.values(errOf(x)).reduce((a,b)=>a+b,0));
const errWordCount = refs => errRefs(refs).reduce((n,r)=>n+Object.keys(errOf(r)).length, 0);
/* Révision des erreurs : verset par verset, mots ratés en orange ; on écoute, puis on récite au micro */
let EQ = null;
async function errReview(key){
  const list = errRefs(key ? P(key).refs : null); if(!list.length) return toast("Aucune erreur à revoir, mâ shâ' Allâh");
  await ensureSurahs(uniq(list.map(r=>r[0])));
  EQ = {key, list, i:0, fixed:0}; stopAudio(); document.body.classList.add("in-session"); errDraw();
}
function errDraw(){
  const r = EQ.list[EQ.i]; if(!r) return errEnd();
  const e = errOf(r) || {}, W = tokens(verseText(r));
  toTop(); $("#app").innerHTML = `<div class="session dsess"><div class="stop"><button class="x" onclick="errQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>Mes erreurs · ${EQ.i+1} / ${EQ.list.length}</small><div class="bar"><i style="width:${EQ.i/EQ.list.length*100}%"></i></div></div></div>
    <div class="dtap"><b class="dt">${SUR(r[0]).name} ${r[1]}</b>
      <div id="eqbox"><div class="verse ar eqv">${W.map((w,j)=>`<span class="tw ${e[j+1]?"errw":""}" onclick="playWord(${r[0]},${r[1]},${j+1})">${w}</span>`).join(" ")} <span class="vn">﴿${r[1]}﴾</span></div>
      <p class="center small mut">En orange : les mots où tu t'es trompé${Object.keys(e).length>1?` (${Object.keys(e).length} mots)`:""}. Touche un mot pour l'entendre. Réussis le verset au micro pour effacer l'erreur.</p></div>
      <div class="row center"><button class="btn ghost sm" onclick="playRefs([[${r}]])">${ic("speaker")} Écouter le verset</button></div></div>
    <div class="fb on neutral"><button class="btn wide mic" onclick="errMic()">${ic("mic")} Réciter au micro</button><button class="btn ghost wide" onclick="EQ.i++;stopAudio();errDraw()">Passer</button></div></div>`;
  toTop();
}
function errMic(){
  const r = EQ.list[EQ.i], eq = EQ; $(".fb .mic").hidden = true;
  tlStart([r], $("#eqbox"), {show:false, onCancel:()=>errDraw(), onDone:res=>{
    if(EQ!==eq) return; const g = tlGrade(res);
    if(g===2) EQ.fixed++;
    tlResult($("#eqbox"), res, "errDraw();errMic()", "EQ.i++;errDraw()", "Verset suivant ›");
  }});
}
function errEnd(){
  const n = EQ.fixed, key = EQ.key; EQ = null; document.body.classList.remove("in-session"); addXP(2); save();
  $("#app").innerHTML = `<div class="done-screen"><div class="dn-big">🎯</div><h2>Révision terminée</h2><p class="mut">${n} verset${n>1?"s":""} réussi${n>1?"s":""} sans faute. ${errWordCount()?`Il reste ${errWordCount()} mot${errWordCount()>1?"s":""} à retravailler.`:"Plus aucune erreur en attente !"}</p>
    <button class="btn wide" data-back onclick="${key?`passageView('${key}')`:"go('quran')"}">Continuer</button></div>`;
  toTop();
}
function errQuit(){ stopAudio(); if(TLC) tlStop(true); const key = EQ?.key; EQ = null; document.body.classList.remove("in-session"); key ? passageView(key) : go("quran"); }

/* ============================================================
   Talqîn + Tilawa : le récitant lit un verset, puis, pendant le silence, l'app écoute ta répétition.
   Le micro est ouvert une fois (au toucher, exigé par iPhone) et le son n'est transmis à Tilawa que pendant
   tes silences : la voix du récitant n'est jamais analysée. Verset réussi → on continue ; sinon le récitant
   le relit (2 essais au plus).
   ============================================================ */
let TQM = null;
async function tqMicOpen(){
  if(TQM) return TQM;
  const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}});
  const ctx = new (window.AudioContext||window.webkitAudioContext)(), src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(4096, 1, 1);
  const m = TQM = {stream, ctx, src, proc, sink:null};
  proc.onaudioprocess = e => { if(m.sink) m.sink(new Float32Array(e.inputBuffer.getChannelData(0))); };
  src.connect(proc); proc.connect(ctx.destination);         // sortie muette : nécessaire pour que le traitement tourne
  return m;
}
function tqMicClose(){ const m = TQM; if(!m) return; TQM = null; try{ m.proc.disconnect(); m.src.disconnect(); m.stream.getTracks().forEach(t=>t.stop()); m.ctx.close(); }catch(e){} }
const tqOn = () => window.isSecureContext && S.set.talqMic && lmode()==="talqin";
/* À appeler pendant le toucher qui lance l'écoute */
function tqPrepare(){
  if(!tqOn()) return;
  tlPreload(); tqMicOpen().catch(()=>{ toast("Micro refusé : le talqîn continue sans vérification"); });
  tilawaLoad().catch(()=>{});
}
/* Écoute la répétition d'un verset ; renvoie {again:true} s'il faut le relire */
async function tqListen(ref, durMs, el, alive){
  if(!TQM) return null;
  if(!TLW){ toast(`${ic("download")} Préparation du vérificateur (une seule fois)…`); try{ await tilawaLoad(); }catch(e){ return null; } }
  if(!alive() || !TQM) return null;
  const {t} = TLW, W = tokens(verseText(ref)).length, spans = el ? [...el.querySelectorAll(".tw")] : [];
  spans.forEach(x=>x.classList.remove("tq-ok","tq-ko"));
  const session = t.startMemorization({surah:ref[0], fromAyah:ref[1], toAyah:ref[1]}, {confirm:{after:"next-word"}});
  let far = 0, reached = 0, heard = 0; const t0 = Date.now();
  session.subscribe(e=>{
    if(e.type==="position" && e.observed?.[0] && e.state!=="lost"){ const w = e.observed[0].word; if(w.ayah===ref[1] && w.word>far){ for(let k=far;k<w.word;k++) spans[k]?.classList.add("tq-ok"); far = w.word; heard = Date.now(); if(far>=W && !reached) reached = Date.now(); } }
    if(e.type==="checker" && e.state==="confirmed" && e.location?.ayah===ref[1]){ const s = spans[e.location.word-1]; s?.classList.remove("tq-ok"); s?.classList.add("tq-ko"); haptic("ko"); }
  });
  TQM.sink = buf => { try{ session.pushAudio(buf, TQM.ctx.sampleRate); }catch(e){} };
  const max = durMs*1.7 + 2500;
  while(alive() && Date.now()-t0 < max){
    if(reached && Date.now()-reached > 700) break;                       // dernier mot atteint
    if(far>0 && heard && Date.now()-heard > Math.max(2500, durMs*0.5)) break;   // plus rien depuis un moment
    await sleep(120);
  }
  if(TQM) TQM.sink = null;
  try{ await session.end(); }catch(e){}
  if(!alive()) return null;
  let mistakes = []; try{ mistakes = session.mistakes().filter(m=>m.location?.ayah===ref[1]); }catch(e){}
  mistakes.forEach(m=>{ const s = spans[m.location.word-1]; s?.classList.remove("tq-ok"); s?.classList.add("tq-ko"); });
  const cover = far / W, ok = !mistakes.length && cover >= 0.8;
  errRecord(mistakes, ok ? Array.from({length:W},(_,k)=>({s:ref[0], a:ref[1], j:k+1})) : []);
  if(ok){ sfx("ok"); } else { sfx("ko"); toast(far===0 ? "Je ne t'ai pas entendu : le récitant relit le verset" : `${mistakes.length ? mistakes.length+" erreur"+(mistakes.length>1?"s":"") : "Verset incomplet"} : écoute encore une fois`); }
  return {again: !ok};
}
