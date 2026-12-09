/* ============================================================
   Sabaq — vérification de la récitation au micro : QuranLab (mots + prononciation, voir plus bas) quand il est
   disponible, sinon Tilawa (github.com/yazinsai/tilawa), qui ne vérifie que les mots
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
function tlPreload(){ if(qlOn()) return qlPreload(); if(window.isSecureContext && !TLMOD) TLMOD = import(TILAWA_URL).then(T=>(TLMOD.T = T, T)).catch(()=>{ TLMOD = null; }); }
async function tilawaLoad(onProgress){
  if(TLW) return TLW;
  if(!TLW_LOADING) TLW_LOADING = (async()=>{
    const T = TLMOD?.T || await import(TILAWA_URL);
    const t = await T.createTilawa({tier:"lite", onProgress:p=>TLC?.onProgress?.(p)});
    TLW = {T, t}; return TLW;
  })().catch(e=>{ TLW_LOADING = null; throw e; });
  return TLW_LOADING;
}
/* v4.4 : récitation parfaite au micro → on passe à la suite tout seul (si le bouton est encore à l'écran) */
function tlAutoNext(btn, ms = 1600){ if(!btn) return; toast("Parfait : on passe à la suite"); setTimeout(() => { if(btn.isConnected) btn.click(); }, ms); }
const tlKey = (s,a,w) => `tl-${s}-${a}-${w}`;
/* Lance la vérification d'une liste de versets dans un conteneur. Doit être appelé directement par le toucher
   (iOS exige que le micro soit demandé pendant le geste). opts.onDone({mistakes, coverage, words})
   QuranLab (mots + prononciation) quand il est disponible ; sinon Tilawa (mots seulement). */
function tlStart(refs, box, opts={}){
  if(!window.isSecureContext) return toast("La vérification au micro a besoin d'une connexion sécurisée (https). Ouvre l'app depuis son adresse en ligne.");
  if(isWarsh()) return toast("La vérification au micro ne connaît que la lecture de Ḥafṣ : repasse en Ḥafṣ dans Moi › Réglages › Mushaf pour l'utiliser.");
  return qlOn() ? qlStart(refs, box, opts) : tlStartTilawa(refs, box, opts);
}
const tlWords = refs => { const words = []; refs.forEach(([s,a])=>tokens(verseText([s,a])).forEach((w,j)=>words.push({s,a,j:j+1,w}))); return words; };
function tlBoxHTML(refs, opts, note){
  return `<div class="tlbox"><div class="tlstat" id="tlstat">${ic("mic")} Préparation…</div>
    <div class="tlwords ar">${refs.map(([s,a])=>tokens(verseText([s,a])).map((w,j)=>`<span class="tlw ${opts.show?"show":""}" id="${tlKey(s,a,j+1)}">${w}</span>`).join(" ")+` <span class="vn">﴿${a}﴾</span>`).join(" ")}</div>
    <div class="row center"><button class="btn red" onclick="tlFinish()">${ic("stop")} Terminer</button><button class="btn ghost sm" onclick="tlCancel()">Annuler</button></div>
    <p class="small mut center">${opts.show?"Les mots deviennent verts au fur et à mesure que tu les lis.":"Les mots apparaissent au fur et à mesure que tu récites."} <span class="tl-legend"><i class="ok"></i> juste <i class="ko"></i> erreur</span><br>${note}<br>${SHEIKH}</p></div>`;
}
const tlStat = h => { const e = document.getElementById("tlstat"); if(e) e.innerHTML = h; };
function tlStartTilawa(refs, box, opts={}, noPrep){
  stopAudio(); tlStop(true);
  let prepared = null;
  if(!noPrep) try{ const T = TLW?.T || TLMOD?.T; if(T) prepared = T.prepareMicrophone(); }catch(e){}
  const words = tlWords(refs);
  TLC = {engine:"tilawa", refs, box, opts, words, idx:new Map(words.map((x,k)=>[tlKey(x.s,x.a,x.j),k])), far:-1, ko:new Set(), sus:new Set(), mic:null, session:null, state:"load"};
  box.innerHTML = tlBoxHTML(refs, opts, "Vérification par Tilawa (tilawa.dev), sur ton téléphone : le son n'est ni enregistré ni envoyé. Tilawa vérifie les mots (mémorisation), pas la prononciation ni le tajwîd.");
  const stat = tlStat;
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
  if(c.engine==="ql") return qlFinish(c);
  const stat = document.getElementById("tlstat"); if(stat) stat.innerHTML = "Analyse de la fin…";
  try{ if(c.mic) await c.mic.stop(); else if(c.session) await c.session.end(); }catch(e){}
  let mistakes = [];
  try{ mistakes = (c.session?.mistakes() || []).filter(m=>c.idx.has(tlKey(m.location?.surah, m.location?.ayah, m.location?.word))); }catch(e){}
  mistakes.forEach(m=>{ const el = document.getElementById(tlKey(m.location.surah, m.location.ayah, m.location.word)); el?.classList.add("ko"); });
  const coverage = c.words.length ? (c.far+1)/c.words.length : 0;
  errRecord(mistakes, c.words.filter((_,i)=>i<=c.far));
  if(c.engine==="tilawa") use("tilawa");
  use("micro"); if(typeof stat==="function"){ stat("tilawa"); if(!mistakes.length && coverage >= .9) stat("tlperfect"); }
  document.querySelectorAll(".tlw:not(.ok):not(.ko)").forEach(el=>el.classList.add("miss"));     // non récités : affichés en gris
  TLC = null;
  if(stat) stat.innerHTML = `${ic("check")} Vérification terminée`;
  const bt = document.querySelector(".tlbox .row"); if(bt) bt.remove();
  c.opts.onDone && c.opts.onDone({mistakes, coverage, words:c.words.length, engine:"tilawa"});
}
function tlCancel(){ tlStop(); }
function tlStop(silent){
  const c = TLC; if(!c) return; TLC = null;
  if(c.engine==="ql") qlKill(c);
  else try{ c.mic ? c.mic.stop() : c.session?.end(); }catch(e){}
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
  const ql = r.engine==="ql", det = ql ? r.mistakes.filter(m=>m.detail).slice(0, 8) : [];
  box.insertAdjacentHTML("beforeend", `<div class="tlres ${["ko","mid","ok"][g]}"><b>${tlSummary(r)}</b><small>${g===2?"Mâ shâ' Allâh, c'est parfait.":g===1?(ql?"Presque : touche un mot en rouge pour voir ce qui a été entendu, puis recommence.":"Presque : relis les mots en rouge, puis recommence."):"Encore un effort : écoute le récitant puis réessaie."}</small>
    ${det.length ? `<ul class="tldet">${det.map(m=>`<li><span class="ar">${m.w}</span><span>${m.detail}</span></li>`).join("")}${r.mistakes.length>det.length?`<li class="mut">… et ${r.mistakes.length-det.length} autre${r.mistakes.length-det.length>1?"s":""}</li>`:""}</ul>` : ""}
    <div class="row center"><button class="btn" onclick="${again}">${ic("mic")} Recommencer</button><button class="btn ghost" onclick="${backFn}">${backLabel}</button></div>
    <p class="small mut center tlsheikh">${ql ? QL_WARN : "Le micro vérifie les mots, pas la prononciation ni le tajwîd."} ${SHEIKH}</p></div>`);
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
    if(g===2) tlAutoNext($("#eqbox [onclick^='EQ.i++']"));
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
  if(qlOn()) qlLoad().catch(()=>{}); else tilawaLoad().catch(()=>{});
}
/* Écoute la répétition d'un verset ; renvoie {again:true} s'il faut le relire */
async function tqListen(ref, durMs, el, alive){
  if(!TQM) return null;
  if(qlOn()){                                                             // QuranLab ; s'il ne se charge pas : Tilawa
    if(!QL.model){ toast(`${ic("download")} Préparation du vérificateur (une seule fois)…`); try{ await qlLoad(); }catch(e){ QL.failed = true; reportError("QuranLab " + (e?.code || e?.message || e), "quranlab", 0); } }
    if(QL.model){ if(!alive() || !TQM) return null; try{ return await tqListenQL(ref, durMs, el, alive); }catch(e){ if(TQM) TQM.sink = null; return null; } }
  }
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

/* ============================================================
   QuranLab (sdk.quranlab.ai) : vérifie les mots ET la prononciation, son par son
   · le modèle tourne sur le téléphone ; il découpe ce qu'il entend en sons (consonnes, voyelles brèves et longues) ;
   · Sabaq compare ces sons à ceux attendus pour chaque verset (référence QuranLab, lu verset par verset avec arrêt à la fin) ;
   · ce qui n'a pas encore été récité n'est jamais compté comme une faute (la comparaison s'arrête là où l'on s'arrête) ;
   · arrêt (waqf) toléré : voyelle finale ou tanwîn non prononcés en fin de mot ; hamza + voyelle de début de verset
     non prononcées quand on enchaîne (waṣl) ;
   · seuls les sons (lettres, voyelles, longueur des voyelles) sont jugés : pas la shadda, la qalqala, la ghunna ni
     le tafkhîm, que QuranLab ne valide pas encore ;
   · un son entendu avec peu d'assurance n'est pas compté comme faute.
   Conditions de la licence QuranLab : gratuit, aucun paiement lié ; rien de ce que dit le modèle n'est mesuré
   (seulement « fonction utilisée ») ; toujours prévenir que la vérification automatique peut se tromper.
   ============================================================ */
const QL_KEYS = {"sabaq.fr":"qlk_v1_kmbz6wsx7jk6_4A_fmlgvFNDUGKsQeEIC8k", "dev.sabaq.fr":"qlk_v1_kwfthskeiqen_vdZ5lNnpCp1gahOF6Mmy7x"};   // clés web publiques, liées chacune à un domaine
const QL = {key:QL_KEYS[location.hostname], client:null, model:null, loading:null, failed:false, onProgress:null, T:null};
const QL_WARN = "⚠️ QuranLab vérifie les mots et la prononciation des lettres et des voyelles, mais il peut se tromper : un mot juste peut sortir en rouge et une faute peut passer. Les règles du tajwîd (shadda, ghunna, qalqala…) ne sont pas encore vérifiées.";
const qlOn = () => !!QL.key && window.isSecureContext && !QL.failed && !S.set?.kid;   // mode enfant : jamais QuranLab (il peut proposer de partager un enregistrement) → Tilawa, qui n'envoie rien
function qlScript(src){ return new Promise((ok,ko)=>{ const e = document.createElement("script"); e.src = src; e.crossOrigin = "anonymous"; e.onload = ok; e.onerror = ()=>ko(new Error("script")); document.head.appendChild(e); }); }
/* Chargement : SDK, modèle (téléchargé une fois puis gardé sur le téléphone), référence des versets */
function qlLoad(){
  if(QL.model) return Promise.resolve(QL.model);
  if(!QL.loading) QL.loading = (async()=>{
    if(!window.QuranLab) await qlScript("https://web.quranlab.ai/4/loader.js").catch(()=>qlScript("https://web2.quranlab.ai/4/loader.js"));
    QL.client ||= await QuranLab.TajweedClient.create({key:QL.key});
    if(!localStorage.getItem("sabaq_ql")) try{ await QL.client.prefetch?.({onProgress:p=>QL.onProgress?.(p)}); }catch(e){}
    const m = await QL.client.model();
    await m.reference.fetch();
    qlTokens(m); QL.model = m;
    try{ localStorage.setItem("sabaq_ql", "1"); }catch(e){}
    return m;
  })().catch(e=>{ QL.loading = null; throw e; });
  return QL.loading;
}
/* Préchargement à l'ouverture d'un écran de récitation : le SDK toujours, le modèle s'il est déjà sur le téléphone */
function qlPreload(){
  if(!qlOn() || QL.model || QL.loading) return;
  if(localStorage.getItem("sabaq_ql")) qlLoad().catch(()=>{});
  else if(!window.QuranLab) qlScript("https://web.quranlab.ai/4/loader.js").catch(()=>{});
}
/* Noms des sons du modèle → identifiants utiles */
function qlTokens(m){
  const t = m.tokens, id = nm => { try{ const k = t.id(nm); return k==null || k<0 ? -1 : k; }catch(e){ return -1; } };
  const T = QL.T = {blank:t.blank ?? 0, bar:t.wordBar ?? 1, a:id("a"), i:id("i"), u:id("u"), aa:id("aa"), ii:id("ii"), uu:id("uu"), n:id("ن"), hamza:id("ء"), name:k=>{ try{ return t.name(k); }catch(e){ return "?"; } }};
  T.short = new Set([T.a, T.i, T.u].filter(k=>k>=0));
  T.vowel = new Set([T.a, T.i, T.u, T.aa, T.ii, T.uu].filter(k=>k>=0));
  return T;
}
const QL_LAB = {a:"« a » (fatḥa)", i:"« i » (kasra)", u:"« ou » (ḍamma)", aa:"« â » (a long)", ii:"« î » (i long)", uu:"« oû » (ou long)"};
const qlLab = k => { const nm = QL.T.name(k); return QL_LAB[nm] || `« ${nm} »`; };

/* ---- Sons attendus : référence QuranLab, rattachée aux mots affichés par Sabaq ---- */
const qlSkelApp = w => w.normalize("NFC").replace(/[ً-ٰٟۖ-ۭـٱ]/g, "").replace(/[أإآؤئ]/g, "ء").replace(/[اىوي]/g, "").replace(/ة/g, "ت");
function qlLev(a, b){
  if(!a.length || !b.length) return Math.max(a.length, b.length);
  let prev = Array.from({length:b.length+1}, (_,j)=>j);
  for(let i=1;i<=a.length;i++){ const cur = [i]; for(let j=1;j<=b.length;j++) cur[j] = Math.min(prev[j]+1, cur[j-1]+1, prev[j-1]+(a[i-1]===b[j-1]?0:1)); prev = cur; }
  return prev[b.length];
}
/* Mot QuranLab n° k → mot Sabaq n° j (0, 1, …) : identique si le compte est le même, sinon alignement des squelettes de consonnes */
function qlWordMap(qlSkel, appSkel){
  const n = qlSkel.length, m = appSkel.length;
  if(n===m) return qlSkel.map((_,k)=>k);
  const D = Array.from({length:n+1}, ()=>new Float32Array(m+1)), B = Array.from({length:n+1}, ()=>new Uint8Array(m+1));
  for(let i=1;i<=n;i++){ D[i][0] = i*.8; B[i][0] = 1; } for(let j=1;j<=m;j++){ D[0][j] = j*.8; B[0][j] = 2; }
  for(let i=1;i<=n;i++) for(let j=1;j<=m;j++){
    const a = qlSkel[i-1], b = appSkel[j-1], c = qlLev(a, b) / Math.max(1, a.length, b.length);
    let best = D[i-1][j-1] + c, k = 0;
    if(D[i-1][j] + .8 < best){ best = D[i-1][j] + .8; k = 1; }
    if(D[i][j-1] + .8 < best){ best = D[i][j-1] + .8; k = 2; }
    D[i][j] = best; B[i][j] = k;
  }
  const map = new Array(n).fill(-1); let i = n, j = m;
  while(i>0 && j>0){ const k = B[i][j]; if(k===0){ map[i-1] = j-1; i--; j--; } else if(k===1) i--; else j--; }
  for(let k=0;k<n;k++) if(map[k]<0) map[k] = k ? map[k-1] : 0;           // mot QuranLab sans pendant : rattaché au précédent
  return map.map(x=>Math.max(0, x));
}
async function qlExpect(c){
  const T = QL.T, E = [], m = QL.model;
  for(const [s,a] of c.refs){
    const u = await m.reference.units(s, a), ids = u.units || [], wi = u.words || [];
    const aw = []; c.words.forEach((x,k)=>{ if(x.s===s && x.a===a) aw.push(k); });
    const real = ids.map((id,k)=>k).filter(k=>ids[k]!==T.blank && ids[k]!==T.bar);
    if(!real.length || !aw.length) continue;
    const base = Math.min(...real.map(k=>wi[k]));
    const nq = Math.max(...real.map(k=>wi[k])) - base + 1, sk = Array.from({length:nq}, ()=>"");
    real.forEach(k=>{ const id = ids[k]; if(!T.vowel.has(id)){ const nm = T.name(id); if(nm.length===1 && nm!=="و" && nm!=="ي") sk[wi[k]-base] += nm; } });
    const map = qlWordMap(sk, aw.map(k=>qlSkelApp(c.words[k].w)));
    real.forEach(k=>E.push({id:ids[k], wk:aw[Math.min(map[wi[k]-base], aw.length-1)], v0:aw[0]}));
  }
  c.E = E;
  c.wr = c.words.map(()=>null);                                           // sons de chaque mot : [premier, dernier]
  E.forEach((e,k)=>{ const r = c.wr[e.wk]; if(r) r[1] = k; else c.wr[e.wk] = [k, k]; });
  c.res = new Array(E.length).fill(null);                                 // résultat de chaque son attendu
  c.eI = 0; c.hI = 0; c.farE = -1; c.st = c.words.map(()=>"");
}

/* ---- Alignement des sons entendus sur les sons attendus ----
   Distance d'édition « libre au bout » : la fin du passage non récitée ne coûte rien. Fenêtre glissante :
   seuls les sons pas encore figés sont réalignés ; on fige ce que le modèle ne changera plus (settled). */
function qlStep(c, H, settled, final){
  const E = c.E, T = QL.T, e0 = c.eI, h0 = c.hI, m = H.length - h0;
  if(m<=0) return;
  const eMax = Math.min(E.length, e0 + Math.ceil(m*1.6) + 300), n = eMax - e0, W = m + 1;
  const D = new Float32Array((n+1)*W), B = new Uint8Array((n+1)*W), free = e0===0 && h0===0;
  for(let j=1;j<=m;j++){ D[j] = free ? j : j*2; B[j] = 2; }              // au tout début : ce qui précède (ta'awwudh, basmala…) coûte peu
  for(let i=1;i<=n;i++){
    const ei = E[e0+i-1].id, ev = T.vowel.has(ei), r = i*W, q = r - W;
    D[r] = i*2; B[r] = 1;
    for(let j=1;j<=m;j++){
      const hi = H[h0+j-1].id;
      let best = D[q+j-1] + (ei===hi ? 0 : ev===T.vowel.has(hi) ? 3 : 3.5), b = 0;
      const del = D[q+j] + 2; if(del<best){ best = del; b = 1; }
      const ins = D[r+j-1] + 2; if(ins<best){ best = ins; b = 2; }
      D[r+j] = best; B[r+j] = b;
    }
  }
  let iEnd = 0; for(let i=1;i<=n;i++) if(D[i*W+m] <= D[iEnd*W+m]) iEnd = i;   // à égalité : le plus loin
  const ops = []; let i = iEnd, j = m;
  while(i>0 || j>0){
    const b = i===0 ? 2 : j===0 ? 1 : B[i*W+j];
    if(b===0){ ops.push({t:E[e0+i-1].id===H[h0+j-1].id?"m":"s", e:e0+i-1, h:h0+j-1}); i--; j--; }
    else if(b===1){ ops.push({t:"d", e:e0+i-1}); i--; }
    else { ops.push({t:"i", h:h0+j-1}); j--; }
  }
  ops.reverse();
  let cut = -1;
  if(final) cut = ops.length - 1;
  else {                                                                  // on ne fige qu'au milieu d'une suite d'au moins 5 sons reconnus
    const run = []; ops.forEach((o,k)=>run[k] = o.t==="m" ? (k ? run[k-1] : 0) + 1 : 0);
    for(let k=ops.length-1;k>=0;k--) if(run[k]>=5 && ops[k].h < settled - 6){ cut = k; break; }
  }
  const R = o => o.t==="m" ? {t:"m"} : o.t==="d" ? {t:"d"} : {t:"s", h:H[o.h]};
  for(let k=0;k<=cut;k++){ const o = ops[k]; if(o.e!=null) c.res[o.e] = R(o); }
  c.prov = null;                                                          // le reste : provisoire, pour juger les mots déjà dépassés
  if(!final){ c.prov = {}; for(let k=cut+1;k<ops.length;k++){ const o = ops[k]; if(o.e!=null) c.prov[o.e] = R(o); } }
  if(cut>=0){ const o = ops[cut]; c.eI = final ? e0 + iEnd : (o.e ?? c.eI - 1) + 1; c.hI = final ? H.length : (o.h ?? c.hI - 1) + 1; }
  let far = -1; for(let k=ops.length-1;k>=0;k--) if(ops[k].e!=null && ops[k].t!=="d"){ far = ops[k].e; break; }   // dernier son vraiment entendu
  c.farE = final ? e0 + iEnd - 1 : Math.max(c.farE, far);
}
/* Jugement d'un mot : liste des fautes (texte en français) et des doutes */
function qlJudge(c, wk, final){
  const T = QL.T, r = c.wr[wk]; if(!r) return {ok:true};
  const us = []; for(let k=r[0];k<=r[1];k++) us.push(k);
  const R = us.map(k=>c.res[k] || c.prov?.[k] || (k >= c.eI ? {t:"d", tail:true} : {t:"m"})), id = k=>c.E[us[k]].id;
  const tol = new Set();
  // arrêt (waqf) en fin de mot : voyelle brève finale et tanwîn non prononcés ; fatḥatân lu « â »
  for(let k=us.length-1, tn=false; k>=0; k--){
    const x = R[k], e = id(k);
    if(x.t==="m") break;
    if(x.t==="d" && e===T.n && k>0 && T.short.has(id(k-1)) && !tn){ tol.add(k); tn = true; continue; }
    if(x.t==="d" && T.short.has(e)){ tol.add(k); continue; }
    if(x.t==="s" && e===T.a && x.h?.id===T.aa && tn){ tol.add(k); continue; }
    break;
  }
  // enchaînement (waṣl) au début d'un verset : hamza + voyelle de départ non prononcées
  if(wk===c.E[us[0]].v0){ let k = 0; if(R[0]?.t==="d" && id(0)===T.hamza){ tol.add(0); k = 1; } if(k && R[k]?.t==="d" && T.short.has(id(k))) tol.add(k); }
  const bad = [], doubt = [];
  R.forEach((x,k)=>{
    if(x.t==="m" || tol.has(k)) return;
    if(x.t==="s" && x.h?.confidence!=null && x.h.confidence < .6){ doubt.push(k); return; }
    bad.push(k);
  });
  const dels = bad.filter(k=>R[k].t==="d").length;
  if(!bad.length) return {ok:true, doubt:doubt.length>0};
  if(dels >= Math.max(2, Math.ceil(us.length*.6))) return {ok:false, detail:R.some(x=>x.tail) && final ? "mot pas terminé" : "mot oublié ou pas entendu"};
  const say = bad.slice(0, 2).map(k=>{
    const x = R[k], e = id(k), h = x.h?.id;
    if(x.t==="d") return T.vowel.has(e) ? `voyelle ${qlLab(e)} pas entendue` : `lettre ${qlLab(e)} pas entendue`;
    const lo = {[T.a]:T.aa, [T.i]:T.ii, [T.u]:T.uu};
    if(lo[h]===e) return `${qlLab(e)} trop court : il faut l'allonger`;
    if(lo[e]===h) return `${qlLab(e)} allongé à tort : la voyelle est brève`;
    return `entendu ${qlLab(h)} au lieu de ${qlLab(e)}`;
  });
  return {ok:false, detail:say.join(" ; ") + (bad.length>2 ? "…" : "")};
}
/* Couleurs des mots : figés → jugés (vert / rouge), atteints → affichés */
const QL_CL = {ok:"ok", ko:"ko", sus:"sus"}, QL_NOEL = document.createElement("span");
function qlPaint(c, final, elOf, CL=QL_CL){
  elOf ||= wk => { const x = c.words[wk]; return document.getElementById(tlKey(x.s,x.a,x.j)); };
  let prev = -1;                                                          // dernier son du mot précédent (mots sans son propre)
  c.words.forEach((x,wk)=>{
    const r = c.wr[wk], last = r ? r[1] : prev; if(r) prev = r[1];
    if(c.st[wk]) return;
    const el = elOf(wk) || QL_NOEL;
    const settled = last < c.eI, reached = (r ? r[0] : last) <= c.farE && last >= 0;
    if(!reached){ if(final) el.classList.remove(CL.ok); return; }
    if(!settled && !final){
      // mot déjà dépassé d'environ un mot : jugé tout de suite (provisoire, revu quand le modèle aura figé ces sons)
      if(r && r[1] + 6 <= c.farE){ const j = qlJudge(c, wk, false); el.classList.toggle(CL.ko, !j.ok); el.classList.toggle(CL.ok, j.ok);
        if(!j.ok){ el.dataset.why = j.detail; if(!(c.buzz ||= new Set()).has(wk)){ c.buzz.add(wk); haptic("ko"); } } }
      else el.classList.add(CL.ok);
      return;
    }
    if(!r){ c.st[wk] = "ok"; el.classList.add(CL.ok); return; }
    const j = qlJudge(c, wk, final);
    c.st[wk] = j.ok ? "ok" : "ko"; c.det = c.det || {}; if(!j.ok) c.det[wk] = j.detail;
    el.classList.remove(CL.ok, CL.sus, CL.ko); el.classList.add(j.ok ? CL.ok : CL.ko); if(j.ok && j.doubt) el.classList.add(CL.sus);
    if(!j.ok){ el.dataset.why = j.detail; if(!final && !(c.buzz ||= new Set()).has(wk)){ c.buzz.add(wk); haptic("ko"); } }
  });
}
/* Sons entendus (sans blancs ni séparateurs de mots) et combien sont figés ; au pire, on considère figé tout ce qui a plus de 80 sons */
const qlHeard = (d, T) => { const H = []; let st = 0; (d?.tokens || []).forEach((x,k)=>{ const t = typeof x==="number" ? {id:x} : x; if(t.id!==T.blank && t.id!==T.bar){ H.push(t); if(k < (d.settled||0)) st++; } }); return {H, st:Math.max(st, H.length - 80)}; };

function qlStart(refs, box, opts={}){
  stopAudio(); tlStop(true);
  const words = tlWords(refs), me = TLC = {engine:"ql", refs, box, opts, words, session:null, dead:false, ended:false, last:null};
  box.innerHTML = tlBoxHTML(refs, opts, "Vérification par QuranLab (quranlab.ai), sur ton téléphone : mots et prononciation. <b>Elle peut se tromper</b>, garde un œil critique. Le son n'est pas envoyé, sauf si tu acceptes de le partager quand QuranLab te le propose.");
  box.querySelector(".tlwords").addEventListener("click", ev=>{ const w = ev.target.closest(".tlw.ko"); if(w?.dataset.why) toast(`${w.textContent} : ${w.dataset.why}`); });
  const open = () => { try{ return QL.model.listen({endOnSilenceMs:9000}); }catch(e){ return Promise.reject(e); } };
  const listen = () => open().catch(async e=>{ if(e?.code!=="session_open") throw e; await QL.closing; await sleep(300); return open(); });   // écoute précédente pas encore refermée
  if(QL.model) me.listenP = listen();                                     // pendant le toucher (iPhone)
  (async()=>{
    try{
      if(!QL.model){
        QL.onProgress = p => { const f = typeof p==="number" ? p : p?.fraction ?? (p?.total ? p.loaded/p.total : null); if(TLC===me) tlStat(`${ic("download")} Téléchargement du vérificateur (une seule fois)${f!=null?` : ${Math.round(f*100)} %`:"…"}`); };
        tlStat(`${ic("download")} Préparation du vérificateur…`);
        await qlLoad();
        if(TLC!==me) return;
        me.listenP = await new Promise(res=>{                             // le toucher d'origine est passé : iPhone en demande un autre
          tlStat(`<button class="btn" id="tlgo">${ic("mic")} Toucher pour démarrer le micro</button>`);
          const b = document.getElementById("tlgo"); if(!b) return res(null);
          b.onclick = ev => { ev.stopPropagation(); tlStat(`${ic("mic")} Ouverture du micro…`); res({p:listen()}); };
        }).then(x=>x?.p);
        if(TLC!==me || !me.listenP) return;
      }
      await qlExpect(me);
      const session = me.session = await me.listenP;
      if(me.dead){ try{ await session.cancel(); }catch(e){} return; }
      tlStat(`<span class="tlrec"></span> Je t'écoute : récite à voix haute`);
      use("quranlab");
      for await (const ch of session.chunks){
        if(me.dead) break;
        me.last = ch.decoded;
        const {H, st} = qlHeard(ch.decoded, QL.T); qlStep(me, H, st, false); qlPaint(me, false);
      }
      if(!me.dead) qlEnd(me);
    }catch(e){
      if(TLC!==me || me.dead) return;
      const code = e?.code || "";
      if(code==="microphone_denied") return tlStat(`${ic("close")} Micro refusé : autorise-le dans les réglages (Safari › Micro), puis réessaie.`);
      if(code==="microphone_unavailable") return tlStat(`${ic("close")} Aucun micro disponible.`);
      // QuranLab indisponible (connexion, appareil, clé…) : on bascule sur la vérification des mots seuls
      reportError("QuranLab " + (code || e?.message || e), "quranlab", 0);
      if(!me.session){ QL.failed = true; TLC = null; toast("Vérification de la prononciation indisponible : vérification des mots seulement"); tlStartTilawa(refs, box, opts, true); }
      else qlEnd(me);
    }
  })();
}
async function qlFinish(c){
  tlStat("Analyse de la fin…");
  if(!c.session){ tlStop(); return; }
  try{ await c.session.finish(); }catch(e){}
  setTimeout(()=>{ if(!c.ended && !c.dead) qlEnd(c); }, 1500);           // au cas où le flux ne se refermerait pas
}
function qlKill(c){
  c.dead = true;
  const s = c.session;
  QL.closing = (s ? Promise.resolve(s.cancel?.()) : Promise.resolve(c.listenP).then(x=>x?.cancel?.())).catch(()=>{});
}
function qlEnd(c){
  if(c.ended || c.dead) return; c.ended = true;
  if(c.E){ const {H} = qlHeard(c.last, QL.T); qlStep(c, H, H.length, true); qlPaint(c, true); }
  const {mistakes, reached, coverage} = qlTally(c);
  errRecord(mistakes, reached);
  use("micro"); if(!mistakes.length && coverage >= .9) use("micro-parfait");
  document.querySelectorAll(".tlw:not(.ok):not(.ko)").forEach(el=>el.classList.add("miss"));
  if(TLC===c) TLC = null;
  tlStat(`${ic("check")} Vérification terminée${mistakes.length ? " · touche un mot rouge pour le détail" : ""}`);
  const bt = c.box.querySelector(".tlbox .row"); if(bt) bt.remove();
  c.opts.onDone && c.opts.onDone({mistakes, coverage, words:c.words.length, engine:"ql"});
}

/* Bilan d'une vérification : fautes (avec leur explication), mots atteints, part du passage récité */
function qlTally(c){
  const mistakes = [], reached = [];
  c.words.forEach((x,wk)=>{ if(c.st[wk]) reached.push(x); if(c.st[wk]==="ko") mistakes.push({location:{surah:x.s, ayah:x.a, word:x.j}, w:x.w, detail:c.det?.[wk] || ""}); });
  return {mistakes, reached, coverage:c.words.length ? reached.length / c.words.length : 0};
}
/* Vérifie un verset dont on fournit soi-même le son (talqîn : micro déjà ouvert ; imitation : enregistrement).
   elOf(n° du mot) → élément à colorer (ou rien) ; renvoie c avec c.push(son) et c.end() → bilan */
function qlPushCheck(ref, rate, elOf, CL){
  const c = {refs:[ref], words:tlWords([ref]), last:null, nH:0, heardAt:0};
  const ready = qlExpect(c);
  const session = QL.model.session({sampleRate:rate, onChunk:ch=>{
    c.last = ch.decoded; if(!c.E) return;
    const {H, st} = qlHeard(c.last, QL.T); if(H.length > c.nH){ c.nH = H.length; c.heardAt = Date.now(); }
    qlStep(c, H, st, false); qlPaint(c, false, elOf, CL);
  }});
  c.push = buf => { try{ session.push(buf); }catch(e){} };
  c.end = async () => {
    try{ await session.finish(); }catch(e){}
    await ready; await sleep(30);
    const {H} = qlHeard(c.last, QL.T); qlStep(c, H, H.length, true); qlPaint(c, true, elOf, CL);
    return qlTally(c);
  };
  c.cancel = () => { try{ session.cancel(); }catch(e){} };
  return c;
}
const QL_TQ = {ok:"tq-ok", ko:"tq-ko", sus:"tq-sus"};
/* Talqîn avec QuranLab : même rôle que la version Tilawa plus haut, mots ET prononciation */
async function tqListenQL(ref, durMs, el, alive){
  const spans = el ? [...el.querySelectorAll(".tw")] : [];
  spans.forEach(x=>x.classList.remove("tq-ok","tq-ko","tq-sus"));
  const c = qlPushCheck(ref, TQM.ctx.sampleRate, wk=>spans[wk], QL_TQ);
  const t0 = Date.now(); let reachedAt = 0;
  TQM.sink = c.push;
  const max = durMs*1.7 + 2500;
  while(alive() && Date.now()-t0 < max){
    if(c.E && c.farE >= c.E.length - 2 && !reachedAt) reachedAt = Date.now();
    if(reachedAt && Date.now()-reachedAt > 700) break;                                   // dernier mot atteint
    if(c.nH > 3 && Date.now()-c.heardAt > Math.max(2500, durMs*0.5)) break;              // plus rien depuis un moment
    await sleep(120);
  }
  if(TQM) TQM.sink = null;
  if(!alive()){ c.cancel(); return null; }
  const {mistakes, reached, coverage} = await c.end();
  if(!alive()) return null;
  const ok = !mistakes.length && coverage >= 0.8;
  errRecord(mistakes, ok ? reached : []);
  use("quranlab");
  if(ok) sfx("ok");
  else { sfx("ko"); const m = mistakes[0];
    toast(!reached.length ? "Je ne t'ai pas entendu : le récitant relit le verset" : m ? `${mistakes.length>1 ? mistakes.length+" erreurs · " : ""}${m.w} : ${m.detail.replace(/…$/, "")}. Écoute encore une fois` : "Verset incomplet : écoute encore une fois"); }
  return {again: !ok};
}
/* Imitation du récitant avec QuranLab : l'enregistrement est vérifié mots ET prononciation */
async function vrCheckQL(i, rec, r, set){
  set(`${ic("mic")} QuranLab vérifie ta récitation…`);
  await qlLoad(); if(!VR) return;
  const W = tokens(verseText(r)).length;
  const c = qlPushCheck(r, rec.buf.sampleRate, wk => VR?.i===i ? $("#vw"+(wk+1)) : null, QL_TQ);
  if(VR?.i===i) for(let k=1;k<=W;k++) $("#vw"+k)?.classList.remove("tq-ok","tq-ko","tq-sus");
  const d = rec.buf.getChannelData(0); for(let k=0;k<d.length;k+=4800) c.push(d.slice(k, k+4800));
  const {mistakes, reached, coverage} = await c.end();
  const ok = !mistakes.length && coverage >= 0.8;
  errRecord(mistakes, ok ? reached : []);
  use("quranlab");
  set(mistakes.length ? `${ic("close")} ${mistakes.length} mot${mistakes.length>1?"s":""} à revoir : ${mistakes.slice(0,2).map(m=>`<span class="ar">${m.w}</span> ${m.detail}`).join(" · ")}<br><small>${QL_WARN}</small>`
    : ok ? `${ic("check")} Mots et prononciation justes<br><small>${QL_WARN}</small>` : `Verset incomplet (${reached.length} mot${reached.length>1?"s":""} sur ${W} reconnus)`);
  sfx(ok ? "ok" : "ko");
}

/* ============================================================
   Prononcer une lettre (avec sa voyelle) : QuranLab écoute une syllabe seule (« ba », « ti », « dû »…)
   et dit si la lettre et la voyelle ont été bien entendues. Le modèle a appris sur des récitations du Coran :
   une syllabe isolée est un cas plus difficile pour lui → on reste indulgent (une voyelle allongée sur une
   syllabe brève est acceptée) et, au moindre doute, on demande de réessayer plutôt que de compter une faute.
   ============================================================ */
const SAY_V = {fa:"a", ki:"i", da:"u", ma:"aa", mi:"ii", mu:"uu"};
/* Cible : lettre n° i avec la voyelle v (alif → hamza, pour pouvoir le prononcer seul) */
function sayTarget(i, v="fa"){
  const s = syl(i, v), ar = i===0 ? "أ" + VOW[v].m : s.ar;
  return {i, v, ar, tr:i===0 ? VOW[v].t : s.tr, c:i===0 ? "ء" : LETTERS[i].c};
}
/* Cible : le nom de la lettre n° i (on juge la lettre elle-même, pas la fin du nom) */
const nameTarget = i => ({i, name:true, ar:LETTERS[i].c, tr:LETTERS[i].n, c:i===0 ? "ء" : LETTERS[i].c});
/* Sons que QuranLab confond lui-même sur des lettres isolées (mesuré sur les enregistrements de référence) :
   entendre l'un pour l'autre n'est pas compté comme une faute */
const SAY_NEAR = {"ث":"ف", "ظ":"وذ", "غ":"خ", "ط":"ق"};          // les vraies confusions d'élève (س/ص, ت/ط, د/ض, ك/ق, ح/ه…) restent signalées
const sayName = ch => { const k = L(ch); return k>0 ? `« ${ch} » (${LETTERS[k].n})` : ch==="ء" ? "« ء » (hamza)" : `« ${ch} »`; };
/* Autres consonnes du nom de chaque lettre (Dâl → ل, Ṣâd → د…) : ignorées pour juger la lettre elle-même */
const SAY_NAMEC = ["لف","","","","م","","","ل","ل","","ي","ن","ن","د","د","","","ين","ين","","ف","ف","م","م","ن","","و",""];
/* Score de chaque son sur la prise : meilleure log-probabilité où il est 1er ou 2e choix d'une image (frame).
   Sur une syllabe isolée, le modèle préfère souvent « rien » (blanc) : le texte décodé est alors vide alors que
   la bonne lettre est bien là en 2e choix → on juge sur ces scores, la lettre attendue étant connue. */
function sayScores(d){
  const sc = {}, put = (id, lp) => { if(id>1 && lp!=null && (sc[id]==null || lp>sc[id])) sc[id] = lp; };
  if(d?.frames?.length) d.frames.forEach(f=>{ put(f.top1, f.top1LogProb); put(f.runnerUp, f.runnerUpLogProb); });
  else qlHeard(d, QL.T).H.forEach(h=>put(h.id, 0));
  return sc;
}
function sayJudge(t, d){
  const T = QL.T, tk = QL.model.tokens, cid = tk.id(t.c), v = id => sc[id] ?? -99;
  if(cid==null || cid<0) return {ok:null, msg:"Cette lettre ne peut pas encore être vérifiée."};
  const sc = sayScores(d), skip = new Set([...(SAY_NAMEC[t.i] || "")].filter(c=>c!==t.c).map(c=>tk.id(c)));
  if(t.c!=="ء") skip.add(T.hamza);
  const cons = Object.keys(sc).map(Number).filter(id=>!T.vowel.has(id) && !skip.has(id)).sort((a,b)=>sc[b]-sc[a]);
  if(!cons.length || sc[cons[0]] < -4) return {ok:null, msg:"Je n'ai rien entendu de clair. Attends « Parle maintenant », parle près du micro, et dis-le deux fois de suite (ça m'aide)."};
  const b = cons[0], bn = T.name(b); let near = null;
  if(v(cid) < sc[b] - .7){                                                // la lettre attendue n'est pas (presque) en tête
    if((SAY_NEAR[t.c] || "").includes(bn)) near = bn;                     // confusion propre au modèle : pas une faute
    else if(sc[b] - v(cid) >= 1.5 && sc[b] > -2.5) return {ok:false, msg:`J'ai entendu ${sayName(bn)} au lieu de ${sayName(t.c)}.`, tip:t.i>0 ? LETTERS[t.i].a : ""};
    else return {ok:null, msg:"Je n'ai pas bien saisi. Réessaie en articulant bien la lettre."};
  }
  const nearMsg = near ? ` (J'entends un son proche de ${sayName(near)} : compare bien avec le modèle.)` : "";
  if(t.name) return {ok:true, msg:`J'ai bien entendu ${LETTERS[t.i].n}.${nearMsg}`};
  // voyelle : a / i / u (brève ou longue)
  const F = {a:[T.a,T.aa], i:[T.i,T.ii], u:[T.u,T.uu]}, want = SAY_V[t.v], key = want[0], long = want.length===2;
  const fs = f => Math.max(v(F[f][0]), v(F[f][1]));
  const best = ["a","i","u"].sort((x,y)=>fs(y)-fs(x))[0];
  if(fs(best) < -4) return {ok:null, msg:`La lettre ${sayName(t.c)} est bien là, mais je n'ai pas entendu la voyelle. Réessaie en la prononçant clairement.`};
  if(best!==key && fs(best) - fs(key) >= 1.5){ const h = v(F[best][1]) > v(F[best][0]) ? F[best][1] : F[best][0];
    return {ok:false, msg:`La lettre est juste, mais j'ai entendu ${qlLab(h)} au lieu de ${qlLab(long ? F[key][1] : F[key][0])}.`}; }
  if(long && v(F[key][1]) < v(F[key][0]) - 1.5) return {ok:false, msg:`La lettre est juste, mais la voyelle est trop courte : allonge-la (${qlLab(F[key][1])}, 2 temps).`};
  return {ok:true, msg:`J'ai bien entendu « ${t.tr} ».${nearMsg}`};
}
let SAY = null;
const sayLive = on => document.body.classList.toggle("saying", on);
function sayStop(){ const s = SAY; if(!s) return; SAY = null; sayLive(false); s.dead = true; clearTimeout(s.wd); Promise.resolve(s.session || s.p).then(x=>x?.cancel?.()).catch(()=>{}); }
/* À appeler pendant le toucher (iPhone). box : où afficher ; onDone({ok:true|false|null, msg}) */
function sayStart(t, box, onDone){
  if(!qlOn()) return toast("La vérification de la prononciation n'est pas disponible ici.");
  stopAudio(); if(TLC) tlStop(true); sayStop();
  const me = SAY = {t, box, onDone, dead:false}; sayLive(true);
  const st = h => { if(SAY===me || !SAY) box.innerHTML = `<div class="saystat">${h}</div>`; };
  /* Garde-fou : chargement figé ou micro qui ne renvoie aucun son → on sort avec un message au lieu de tourner sans fin */
  const watch = (ms, why) => { clearTimeout(me.wd); me.wd = setTimeout(()=>{ if(SAY!==me) return; sayStop();
    reportError("QuranLab " + why, "quranlab", 0);
    box.innerHTML = `<div class="sayres mid"><p>${why==="load" ? "Le vérificateur ne s'est pas chargé (connexion ?)." : "Le micro ne s'est pas activé."} Réessaie ; si ça recommence, ferme puis rouvre l'app.</p></div>`;
    onDone && onDone({ok:null, err:true}); }, ms); };
  const open = () => { watch(15000, "micro"); try{ return QL.model.listen({endOnSilenceMs:1500}); }catch(e){ return Promise.reject(e); } };
  if(QL.model) me.p = open(); else watch(30000, "load");
  st(`${ic("mic")} Préparation…`);
  (async()=>{
    try{
      if(!QL.model){
        QL.onProgress = p => { if(SAY===me) watch(30000, "load"); const f = typeof p==="number" ? p : p?.fraction ?? (p?.total ? p.loaded/p.total : null); if(SAY===me) st(`${ic("download")} Téléchargement du vérificateur (une seule fois)${f!=null?` : ${Math.round(f*100)} %`:"…"}`); };
        await qlLoad(); clearTimeout(me.wd); if(SAY!==me) return;
        me.p = await new Promise(res=>{
          box.innerHTML = `<div class="saystat"><button class="btn" id="saygo">${ic("mic")} Toucher pour démarrer le micro</button></div>`;
          $("#saygo").onclick = ev => { ev.stopPropagation(); res({p:open()}); };
        }).then(x=>x.p);
        if(SAY!==me) return;
      }
      const s = me.session = await me.p; if(me.dead){ s.cancel?.(); return; }
      st(`${ic("mic")} Ouverture du micro… attends un instant`);
      let last = null, stop = 0;
      for await (const ch of s.chunks){                                   // le 1er morceau prouve que le micro est vraiment ouvert
        if(me.dead) break; last = ch.decoded;
        if(!stop){ clearTimeout(me.wd); stop = setTimeout(()=>s.finish?.().catch?.(()=>{}), 6500); haptic(); st(`<span class="tlrec"></span> Parle maintenant : ${t.name ? `dis le nom de <span class="ar inl">${t.ar}</span>` : `dis « <span class="ar inl">${t.ar}</span> » <small>(${t.tr})</small>`}`); }
      }
      clearTimeout(stop); clearTimeout(me.wd); if(me.dead) return; SAY = null; sayLive(false);
      use("quranlab-lettre");
      const r = sayJudge(t, last);
      box.innerHTML = `<div class="sayres ${r.ok ? "ok" : r.ok===false ? "ko" : "mid"}"><b>${r.ok ? ic("check")+" Bien prononcé" : r.ok===false ? ic("close")+" Pas tout à fait" : "🤔 Pas sûr"}</b><p>${r.msg}</p>${r.tip ? `<p class="small mut">${r.tip}</p>` : ""}<p class="small mut">La vérification automatique peut se tromper.</p></div>`;
      if(r.ok) sfx("ok"); else if(r.ok===false){ sfx("ko"); haptic("ko"); }
      onDone && onDone(r);
    }catch(e){
      clearTimeout(me.wd); if(SAY!==me) return; SAY = null; sayLive(false);
      const code = e?.code || "";
      if(code!=="microphone_denied" && code!=="microphone_unavailable") reportError("QuranLab " + (code || e?.message || e), "quranlab", 0);
      box.innerHTML = `<div class="sayres mid"><p>${code==="microphone_denied" ? "Micro refusé : autorise-le dans les réglages (Safari › Micro), puis réessaie." : code==="microphone_unavailable" ? "Aucun micro disponible." : "La vérification n'a pas pu se faire (connexion ?)."}</p></div>`;
      onDone && onDone({ok:null, err:true});
    }
  })();
}
/* Boutons : répéter le nom d'une lettre ; prononcer une syllabe (cartes des lettres et des voyelles) */
function sayNameMic(i){ sayStart(nameTarget(i), $("#saybox")); }
function saySyl(i, v){ sayStart(sayTarget(i, v), $("#saybox")); }
const micBtn = js => `<button class="say mic" onclick="${js}" aria-label="Répéter au micro">${ic("mic")}</button>`;
/* Syllabe : à toucher pour la prononcer (si QuranLab est là et la voyelle vérifiable), sinon simple étiquette */
const sylChip = (i, v) => { const s = syl(i, v); return qlOn() && SAY_V[v] ? `<button class="chip ar saychip" onclick="saySyl(${i},'${v}')">${s.ar}<small>${s.tr} ${ic("mic")}</small></button>` : `<span class="chip ar">${s.ar}<small>${s.tr}</small></span>`; };
const sayHint = () => qlOn() ? `<div id="saybox" class="saybox"></div>` : "";
