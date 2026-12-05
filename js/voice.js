/* ============================================================
   Sabaq — v2.5
   1. Mode « mains libres » (trajets) : chaque verset × N, pause pour le répéter, le passage en boucle.
      Les pauses sont jouées comme un vrai fichier audio silencieux : l'iPhone continue ainsi la lecture
      écran verrouillé (une simple attente en JavaScript y serait suspendue). Commandes : écran verrouillé,
      écouteurs, Centre de contrôle.
   2. « Ma voix » : on s'enregistre sur un verset, on réécoute, on compare avec le récitant (l'un puis l'autre,
      formes d'onde à la même échelle de temps) et Tilawa vérifie les mots de l'enregistrement.
      L'enregistrement reste sur le téléphone, le temps de la séance.
   ============================================================ */

/* ---------- Silence audio (pauses qui continuent écran verrouillé) ---------- */
function silenceUrl(ms){
  const sr = 8000, n = Math.max(1, Math.round(sr*ms/1000)), b = new ArrayBuffer(44+n), d = new DataView(b);
  const w = (o, s) => [...s].forEach((c,i)=>d.setUint8(o+i, c.charCodeAt(0)));
  w(0,"RIFF"); d.setUint32(4, 36+n, true); w(8,"WAVE"); w(12,"fmt "); d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true);
  d.setUint32(24,sr,true); d.setUint32(28,sr,true); d.setUint16(32,1,true); d.setUint16(34,8,true); w(36,"data"); d.setUint32(40,n,true);
  new Uint8Array(b, 44).fill(128);
  return URL.createObjectURL(new Blob([b], {type:"audio/wav"}));
}
const playSilence = ms => ms > 0 ? playUrl(silenceUrl(ms), null, 1) : Promise.resolve(true);

/* ---------- Mains libres ---------- */
const HF_REP = [1,3,5,7,10], HF_PAUSE = [[0,"Sans pause"],[1,"Pause courte"],[1.6,"Pause longue"]], HF_LOOP = [[1,"1 fois"],[3,"3 fois"],[5,"5 fois"],[99,"En boucle"]];
const hfSet = () => S.set.hf ||= {rep:3, pause:1, loops:3};
let HF = null;                     // {key, v, r, gap}
function handsFree(key){ track("ecoute","Écoute mains libres");
  CURPAGE = null; setTab("quran"); hfSet();
  HF = {key, v: NOW?.key===key ? NOW.v||0 : 0, r:0, gap:false};
  fullScreen(`<div class="fs hfree"><div class="fsbar"><button class="x" onclick="hfClose()" aria-label="Fermer">${ic("close")}</button><span class="small mut">Mains libres</span><span style="width:36px"></span></div><div id="hfb"></div></div>`, true);
  hfDraw();
}
function hfDraw(){
  const b = $("#hfb"); if(!b || !HF) return;
  const p = P(HF.key), refs = p.refs, v = Math.min(HF.v, refs.length-1), r = refs[v], o = hfSet(), on = PLAYING && NOW?.hf && NOW.key===HF.key;
  const sel = (k, list) => list.map(([x,l])=>`<option value="${x}" ${o[k]==x?"selected":""}>${l}</option>`).join("");
  b.innerHTML = `<div class="hfhead"><b>${p.title}</b><small>Verset ${r[1]} · ${v+1} / ${refs.length}</small></div>
    <div class="hfverse ar ${HF.gap?"turn":""}">${verseShow(r)}</div>${frOn()?frHTML(r,"center"):""}
    <p class="hfstate">${HF.gap ? `${ic("mic")} À toi de répéter` : on ? `${ic("speaker")} Écoute ${HF.r+1} sur ${o.rep}` : "&nbsp;"}</p>
    <div class="hfctl"><button class="hfb" onclick="hfSkip(-1)" aria-label="Verset précédent">${ic("back")}</button>
      <button class="hfb main" onclick="hfToggle()" aria-label="${on?"Pause":"Lecture"}">${ic(on?"pause":"play")}</button>
      <button class="hfb" onclick="hfSkip(1)" aria-label="Verset suivant">${ic("chev")}</button></div>
    <div class="group inset hfopts">
      <label class="set"><span>Chaque verset</span><select onchange="hfOpt('rep',+this.value)">${sel("rep", HF_REP.map(x=>[x, x+" fois"]))}</select></label>
      <label class="set"><span>Pour répéter</span><select onchange="hfOpt('pause',+this.value)">${sel("pause", HF_PAUSE)}</select></label>
      <label class="set"><span>Tout le passage</span><select onchange="hfOpt('loops',+this.value)">${sel("loops", HF_LOOP)}</select></label>
      <label class="set"><span>Récitant</span><select onchange="setRec(this.value);if(PLAYING&&NOW?.hf)hfPlay(HF.key,HF.v)">${reciterOptions()}</select></label>
    </div>
    <p class="small mut center">Tu peux verrouiller l'écran et ranger le téléphone : l'écoute continue. Pause et verset suivant depuis les écouteurs ou l'écran verrouillé.<br>Sans réseau en route ? Télécharge d'abord le passage (bouton « Hors-ligne » de la sourate).</p>`;
}
function hfOpt(k, v){ hfSet()[k] = v; save(); if(PLAYING && NOW?.hf) hfPlay(HF.key, HF.v); }
function hfPlay(key, from=0){
  const o = hfSet(), refs = P(key).refs;
  HF = {key, v:from, r:0, gap:false};
  nowSet({kind:"passage", key, v:from, hf:true});
  playRefs(refs, {start:from, rep:o.rep, loops:o.loops, pauseX:o.pause,
    onRep:(v,r)=>{ HF.v = v; HF.r = r; HF.gap = false; nowVerse(v); hfDraw(); },
    onGap:(v,g)=>{ HF.gap = g; hfDraw(); },
    onVerse:v=>{ if(v<0){ HF.v = 0; HF.gap = false; nowVerse(0); hfDraw(); } }});
}
function hfToggle(){ haptic(); if(PLAYING && NOW?.hf) { stopAudio(); hfDraw(); } else hfPlay(HF.key, HF.v); }
function hfSkip(d){ haptic(); const n = P(HF.key).refs.length; HF.v = Math.max(0, Math.min(n-1, HF.v+d)); HF.r = 0; if(PLAYING && NOW?.hf) hfPlay(HF.key, HF.v); else hfDraw(); }
function hfClose(){ const key = HF?.key; fsClose(()=>passageView(key)); }

/* ---------- Ma voix : s'enregistrer et comparer ---------- */
let VR = null;
function voiceMode(key, i=0){
  stopAudio(); setTab("quran");
  VR = {key, i, recs:{}, ac:null, au:new Audio(), mr:null};
  fullScreen(`<div class="fs vrec"><div class="fsbar"><button class="x" onclick="vrClose()" aria-label="Fermer">${ic("close")}</button><span class="small mut">Ma voix</span><span style="width:36px"></span></div><div id="vrb"></div></div>`);
  vrDraw();
}
const vrRef = () => P(VR.key).refs[VR.i];
function vrDraw(){
  const b = $("#vrb"); if(!b || !VR) return;
  const refs = P(VR.key).refs, r = vrRef(), rec = VR.recs[VR.i], recording = !!VR.mr;
  b.innerHTML = `<div class="hfhead"><b>${SUR(r[0]).name} ${r[1]}</b><small>Verset ${VR.i+1} / ${refs.length}</small></div>
    <div class="hfverse ar" id="vrv">${tokens(verseShow(r)).map((w,j)=>`<span id="vw${j+1}">${w}</span>`).join(" ")}</div>${frOn()?frHTML(r,"center"):""}
    <div class="vrbtns">
      <button class="btn ghost" onclick="vrPlayReciter()">${ic("speaker")} Le récitant</button>
      ${recording ? `<button class="btn red vrrec" onclick="vrStop()">${ic("stop")} Arrêter <span id="vrt">0,0 s</span></button>`
        : `<button class="btn vrrec" onclick="vrRec()">${ic("rec")} ${rec?"Réenregistrer":"M'enregistrer"}</button>`}
    </div>
    ${rec ? `<div class="card vrcmp">
      <div class="vrw"><small>Récitant</small><canvas id="wfR"></canvas></div>
      <div class="vrw"><small>Toi</small><canvas id="wfM"></canvas></div>
      <p class="small center" id="vrdur"></p>
      <div class="row center"><button class="btn ghost sm" onclick="vrPlayMine()">${ic("play")} Ma voix</button><button class="btn sm" onclick="vrCompare()">${ic("refresh")} Comparer : lui puis moi</button></div>
      <p class="small center" id="vrchk">${rec.chk || ""}</p></div>` : `<p class="small mut center">Écoute le récitant, puis enregistre-toi en imitant son rythme et ses prolongations. Tu pourras ensuite comparer les deux, et Tilawa${isWarsh()?" (lecture de Ḥafṣ seulement)":""} vérifiera tes mots.</p>`}
    <div class="row center"><button class="btn ghost" ${VR.i?"":"disabled"} onclick="vrGo(-1)">‹ Précédent</button><button class="btn ghost" ${VR.i<refs.length-1?"":"disabled"} onclick="vrGo(1)">Suivant ›</button></div>`;
  if(rec) vrWaves();
}
function vrGo(d){ if(VR.mr) return; stopAudio(); VR.au.pause(); VR.i += d; vrDraw(); }
function vrClose(){ vrStop(true); stopAudio(); VR?.au.pause(); Object.values(VR?.recs||{}).forEach(x=>URL.revokeObjectURL(x.url)); const key = VR?.key; VR = null; fsClose(()=>passageView(key)); }
const vrCtx = () => VR.ac ||= new (window.AudioContext||window.webkitAudioContext)();
async function vrRec(){
  if(!window.isSecureContext || !window.MediaRecorder) return toast("L'enregistrement demande l'adresse https de l'app et un navigateur récent.");
  stopAudio(); VR.au.pause(); vrCtx().resume?.();
  let stream; try{ stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}}); }
  catch(e){ return toast("Micro refusé : autorise-le dans les réglages de Safari."); }
  const mime = ["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(m=>MediaRecorder.isTypeSupported?.(m));
  const mr = new MediaRecorder(stream, mime ? {mimeType:mime} : undefined), chunks = [], i = VR.i, t0 = Date.now();
  VR.mr = mr; VR.stream = stream;
  mr.ondataavailable = e => e.data.size && chunks.push(e.data);
  mr.onstop = async () => {
    stream.getTracks().forEach(t=>t.stop());
    if(!VR || VR.cancel){ return; }
    const blob = new Blob(chunks, {type: mr.mimeType || mime || "audio/webm"});
    const old = VR.recs[i]; if(old) URL.revokeObjectURL(old.url);
    const rec = VR.recs[i] = {url:URL.createObjectURL(blob)};
    try{ rec.buf = await vrCtx().decodeAudioData(await blob.arrayBuffer()); }catch(e){}
    vrDraw(); vrCheck(i);
  };
  mr.start(250); vrDraw(); haptic();
  const max = 60000, tick = () => { if(VR?.mr!==mr) return; const s = (Date.now()-t0)/1000, e = $("#vrt"); if(e) e.textContent = s.toFixed(1).replace(".",",")+" s"; if(s*1000 > max) vrStop(); else setTimeout(tick, 100); };
  tick();
}
function vrStop(cancel){ const mr = VR?.mr; if(!mr) return; VR.mr = null; VR.cancel = !!cancel; try{ mr.stop(); }catch(e){} haptic(); }
function vrPlayReciter(){ VR.au.pause(); const r = vrRef(); return playUrl(verseUrl(r[0], r[1]), null, 1); }
function vrPlayMine(){ stopAudio(); const rec = VR.recs[VR.i]; if(!rec) return Promise.resolve(); VR.au.src = rec.url; VR.au.currentTime = 0;
  return new Promise(res=>{ VR.au.onended = res; VR.au.onerror = res; VR.au.play().catch(res); }); }
async function vrCompare(){ const i = VR.i; await vrPlayReciter(); if(VR?.i===i) await vrPlayMine(); }

/* Formes d'onde à la même échelle de temps (silences du début et de la fin retirés) */
async function vrReciterBuf(r){
  const url = verseUrl(r[0], r[1]); VR.rb ||= {};
  if(VR.rb[url]) return VR.rb[url];
  try{ let res = null; try{ res = await (await caches.open(AUDIO_CACHE)).match(url); }catch(e){}
    res = res || await fetch(url, {mode:"cors"});
    return VR.rb[url] = await vrCtx().decodeAudioData(await res.arrayBuffer()); }catch(e){ return null; }
}
function vrTrim(buf){
  const d = buf.getChannelData(0), W = Math.round(buf.sampleRate*0.02), env = [];
  for(let i=0;i+W<=d.length;i+=W){ let s=0; for(let j=i;j<i+W;j++) s += d[j]*d[j]; env.push(Math.sqrt(s/W)); }
  const mx = Math.max(...env, 1e-6), th = mx*0.08; let a = env.findIndex(x=>x>th), b = env.length-1; while(b>a && env[b]<=th) b--;
  if(a<0) a = 0;
  return {env: env.slice(a, b+1).map(x=>x/mx), dur: (b-a+1)*0.02};
}
async function vrWaves(){
  const i = VR.i, rec = VR.recs[i], rb = await vrReciterBuf(vrRef());
  if(!VR || VR.i!==i || !rec?.buf) return;
  const R = rb ? vrTrim(rb) : null, M = vrTrim(rec.buf), T = Math.max(R?.dur||0, M.dur);
  const draw = (id, X, color) => { const c = document.getElementById(id); if(!c || !X) return; const dpr = devicePixelRatio||1, w = c.clientWidth, h = c.clientHeight; c.width = w*dpr; c.height = h*dpr;
    const g = c.getContext("2d"); g.scale(dpr,dpr); g.fillStyle = color; const bw = 3, len = X.dur/T*w;
    for(let x=0; x<len; x+=bw+1){ const k = Math.floor(x/len*X.env.length), v = Math.max(0.04, X.env[k]||0), bh = v*(h-4); g.fillRect(x, (h-bh)/2, bw, bh); } };
  const css = getComputedStyle(document.documentElement);
  draw("wfR", R, css.getPropertyValue("--mut").trim() || "#888"); draw("wfM", M, css.getPropertyValue("--ac").trim() || "#0a9f72");
  const e = $("#vrdur"); if(e && R){ const ratio = M.dur / R.dur, f = x => x.toFixed(1).replace(".",",");
    e.innerHTML = `Récitant ${f(R.dur)} s · toi ${f(M.dur)} s — ${ratio > 1.25 ? "tu es plus lent : c'est bien pour apprendre, garde les prolongations régulières" : ratio < 0.8 ? "tu vas plus vite que lui : prends le temps des prolongations (madd)" : "ton rythme est proche du sien 👍"}`; }
}
/* QuranLab vérifie l'enregistrement (mots + prononciation) ; à défaut, Tilawa (mots seulement) */
async function vrCheck(i){
  const rec = VR.recs[i], r = P(VR.key).refs[i];
  if(!rec?.buf || isWarsh() || !window.isSecureContext) return;
  const set = h => { rec.chk = h; if(VR?.i===i){ const e = $("#vrchk"); if(e) e.innerHTML = h; } };
  if(qlOn()) try{ return await vrCheckQL(i, rec, r, set); }catch(e){ QL.failed = true; }   // QuranLab indisponible : Tilawa
  set(`${ic("mic")} Tilawa vérifie tes mots…`);
  try{
    const {t} = await tilawaLoad(); if(!VR) return;
    const s = t.startMemorization({surah:r[0], fromAyah:r[1], toAyah:r[1]}, {confirm:{after:"next-word"}});
    let far = 0; s.subscribe(e=>{ if(e.type==="position" && e.observed?.[0]?.word?.ayah===r[1]) far = Math.max(far, e.observed[0].word.word); });
    const d = rec.buf.getChannelData(0); for(let k=0;k<d.length;k+=4800) s.pushAudio(d.subarray(k, k+4800), rec.buf.sampleRate);
    await s.end();
    const ms = s.mistakes().filter(m=>m.location?.ayah===r[1]), W = tokens(verseText(r)).length;
    errRecord(ms, ms.length || far < W ? [] : Array.from({length:W},(_,k)=>({s:r[0], a:r[1], j:k+1})));
    if(VR?.i===i){ for(let k=1;k<=W;k++) $("#vw"+k)?.classList.toggle("tq-ok", k<=far); ms.forEach(m=>{ const x = $("#vw"+m.location.word); x?.classList.remove("tq-ok"); x?.classList.add("tq-ko"); }); }
    set(ms.length ? `${ic("close")} ${ms.length} mot${ms.length>1?"s":""} à revoir (en rouge)` : far >= W*0.8 ? `${ic("check")} Tous les mots sont justes` : `Verset incomplet (${far} mot${far>1?"s":""} sur ${W} reconnus)`);
    sfx(!ms.length && far >= W*0.8 ? "ok" : "ko");
  }catch(e){ set("La vérification n'a pas pu se faire (connexion ?)"); }
}
