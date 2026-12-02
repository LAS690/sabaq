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
  stopAudio(); tlStop(true);
  let prepared = null;
  try{ const T = TLW?.T || TLMOD?.T; if(T) prepared = T.prepareMicrophone(); }catch(e){}
  const words = []; refs.forEach(([s,a])=>tokens(verseText([s,a])).forEach((w,j)=>words.push({s,a,j:j+1,w})));
  TLC = {refs, box, opts, words, idx:new Map(words.map((x,k)=>[tlKey(x.s,x.a,x.j),k])), far:-1, ko:new Set(), sus:new Set(), mic:null, session:null, state:"load"};
  box.innerHTML = `<div class="tlbox"><div class="tlstat" id="tlstat">${ic("mic")} Préparation…</div>
    <div class="tlwords ar">${refs.map(([s,a])=>tokens(verseText([s,a])).map((w,j)=>`<span class="tlw ${opts.show?"show":""}" id="${tlKey(s,a,j+1)}">${w}</span>`).join(" ")+` <span class="vn">﴿${a}﴾</span>`).join(" ")}</div>
    <div class="row center"><button class="btn red" onclick="tlFinish()">${ic("stop")} Terminer</button><button class="btn ghost sm" onclick="tlCancel()">Annuler</button></div>
    <p class="small mut center">${opts.show?"Les mots deviennent verts au fur et à mesure que tu les lis.":"Les mots apparaissent au fur et à mesure que tu récites."} <span class="tl-legend"><i class="ok"></i> juste <i class="ko"></i> erreur</span><br>Vérification par Tilawa (tilawa.dev), sur ton téléphone : le son n'est ni enregistré ni envoyé.</p></div>`;
  const stat = h => { const e = document.getElementById("tlstat"); if(e) e.innerHTML = h; };
  TLC.onProgress = p => stat(`${ic("download")} Téléchargement du vérificateur (une seule fois) : ${Math.round((p.fraction||0)*100)} %`);
  const me = TLC;
  (async()=>{
    try{
      const {T, t} = await tilawaLoad();
      if(TLC !== me) return;
      if(!prepared) prepared = T.prepareMicrophone();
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
    <div class="row center"><button class="btn" onclick="${again}">${ic("mic")} Recommencer</button><button class="btn ghost" onclick="${backFn}">${backLabel}</button></div></div>`);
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
