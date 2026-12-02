/* ============================================================
   Sabaq — v2.9 : réviser ses douas apprises en voiture (mains libres)
   Chaque invocation apprise est jouée (voix de Ḥiṣn al-Muslim, ou récitant pour celles du Coran), N fois,
   avec un silence pour la répéter. Les silences sont un fichier muet : la lecture continue écran verrouillé.
   ============================================================ */
let DC = null;
const dcSet = () => (S.set.dc ||= {rep:3, pause:1, loops:1, all:false});
function dcItems(){
  const o = dcSet();
  return Object.entries(S.duaMem||{}).filter(([k,v])=>o.all || v.b>=0).map(([key])=>duaByKey(key)).filter(Boolean)
    .map(d=>({...d, urls: d.it.q ? d.it.q.map(r=>verseUrl(r[0],r[1])) : [duaAudioUrl(d.it, d.c.id)].filter(Boolean)})).filter(d=>d.urls.length);
}
async function dcarView(){
  setTab("douas");
  const cats = uniq(Object.keys(S.duaMem||{}).map(k=>k.split(".")[0])).map(duaCat).filter(Boolean);
  for(const c of cats) await duaLoad(c);
  DC = {i:0, r:0, gap:false};
  fullScreen(`<div class="fs hfree"><div class="fsbar"><button class="x" onclick="dcClose()" aria-label="Fermer">${ic("close")}</button><span class="small mut">Mes douas en écoute</span><span style="width:36px"></span></div><div id="dcb"></div></div>`, true);
  dcDraw();
}
function dcDraw(){
  const b = $("#dcb"); if(!b || !DC) return;
  const L = dcItems(), o = dcSet(), on = PLAYING && DC.on;
  const sel = (k, list) => list.map(([x,l])=>`<option value="${x}" ${o[k]==x?"selected":""}>${l}</option>`).join("");
  if(!L.length){ b.innerHTML = `<div class="info">Aucune invocation apprise avec un audio pour l'instant. Mémorise une invocation (bouton « Mémoriser » sur sa fiche), elle apparaîtra ici.</div>
    <label class="set"><span>Inclure celles en cours</span><input type="checkbox" ${o.all?"checked":""} onchange="dcSet().all=this.checked;save();dcDraw()"></label>`; return; }
  const d = L[Math.min(DC.i, L.length-1)];
  b.innerHTML = `<div class="hfhead"><b>${d.it.t}</b><small>${d.c.t} · ${DC.i+1} / ${L.length}</small></div>
    <div class="hfverse ar dcar">${duaText(d.it)}</div>
    <p class="dfr center">${esc(duaFrText(d.it).t)}</p>
    <p class="hfstate">${DC.gap ? `${ic("mic")} À toi de la répéter` : on ? `${ic("speaker")} Écoute ${DC.r+1} sur ${o.rep}` : "&nbsp;"}</p>
    <div class="hfctl"><button class="hfb" onclick="dcSkip(-1)" aria-label="Précédente">${ic("back")}</button>
      <button class="hfb main" onclick="dcToggle()" aria-label="${on?"Pause":"Lecture"}">${ic(on?"pause":"play")}</button>
      <button class="hfb" onclick="dcSkip(1)" aria-label="Suivante">${ic("chev")}</button></div>
    <div class="group inset hfopts">
      <label class="set"><span>Chaque invocation</span><select onchange="dcOpt('rep',+this.value)">${sel("rep", [1,2,3,5,7].map(x=>[x, x+" fois"]))}</select></label>
      <label class="set"><span>Pour répéter</span><select onchange="dcOpt('pause',+this.value)">${sel("pause", HF_PAUSE)}</select></label>
      <label class="set"><span>Toute la liste</span><select onchange="dcOpt('loops',+this.value)">${sel("loops", HF_LOOP)}</select></label>
      <label class="set"><span>Inclure celles en cours</span><input type="checkbox" ${o.all?"checked":""} onchange="dcOpt('all',this.checked)"></label>
    </div>
    <p class="small mut center">Tu peux verrouiller l'écran : l'écoute continue. Les invocations sans enregistrement fiable ne sont pas jouées.</p>`;
}
function dcOpt(k, v){ dcSet()[k] = v; save(); if(PLAYING && DC?.on) dcPlay(DC.i); else dcDraw(); }
async function dcPlay(from=0){
  const L = dcItems(), o = dcSet(); if(!L.length) return;
  stopAudio(); const tk = audioToken; setPlaying(true); DC = {i:from, r:0, gap:false, on:true};
  const wait = ms => typeof playSilence==="function" ? playSilence(ms) : sleep(ms);
  for(let l=0; l<o.loops; l++){
    for(let i = l ? 0 : from; i<L.length; i++){
      for(let r=0; r<o.rep; r++){
        if(tk!==audioToken) return;
        DC.i = i; DC.r = r; DC.gap = false; dcDraw();
        let dur = 0;
        for(const u of L[i].urls){ await playUrl(u, null, 1); if(tk!==audioToken) return; dur += (AU.duration||3)*1000; }
        if(o.pause){ DC.gap = true; dcDraw(); await wait(Math.max(2000, dur*o.pause)); if(tk!==audioToken) return; }
        await wait(600);
      }
    }
  }
  if(tk===audioToken){ setPlaying(false); DC.on = false; DC.gap = false; DC.i = 0; dcDraw(); }
}
function dcToggle(){ haptic(); if(PLAYING && DC?.on){ stopAudio(); DC.on = false; DC.gap = false; dcDraw(); } else dcPlay(DC?.i||0); }
function dcSkip(d){ haptic(); const n = dcItems().length; DC.i = Math.max(0, Math.min(n-1, DC.i+d)); DC.r = 0; if(PLAYING && DC.on) dcPlay(DC.i); else dcDraw(); }
function dcClose(){ stopAudio(); DC = null; fsClose(()=>go("douas")); }
