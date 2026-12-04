/* ============================================================
   Sabaq — compteur de tasbîḥ
   · On compte de préférence sur les doigts (sunna) : l'app montre où on en est sur la main droite.
   · On peut toucher l'écran, ou laisser le téléphone compter en écoutant (voir plus bas).
     Le micro exige une connexion sécurisée (https).
   ============================================================ */
const TASBIH_PRESETS = {
  priere:  {t:"Après la prière", steps:[["سُبْحَانَ اللَّهِ","subḥâna-llâh",33],["الْحَمْدُ لِلَّهِ","al-ḥamdu lillâh",33],["اللَّهُ أَكْبَرُ","allâhu akbar",33],["لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ","lâ ilâha illa-llâhu waḥdahu lâ sharîka lah, lahu-l-mulku wa lahu-l-ḥamdu wa huwa ʿalâ kulli shay'in qadîr",1]], src:"Muslim 597"},
  coucher: {t:"Avant de dormir", steps:[["سُبْحَانَ اللَّهِ","subḥâna-llâh",33],["الْحَمْدُ لِلَّهِ","al-ḥamdu lillâh",33],["اللَّهُ أَكْبَرُ","allâhu akbar",34]], src:"al-Bukhârî 3113 ; Muslim 2727"},
  subhan:  {t:"Subḥâna-llâhi wa bi-ḥamdih", steps:[["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ","subḥâna-llâhi wa bi-ḥamdih",100]], src:"Muslim 2692"},
  istighfar:{t:"Astaghfirullâh", steps:[["أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ","astaghfiru-llâha wa atûbu ilayh",100]], src:"Muslim 2702"},
  salat:   {t:"Prière sur le Prophète ﷺ", steps:[["اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ","allâhumma ṣalli wa sallim ʿalâ nabiyyinâ muḥammad",10]], src:"Ḥiṣn al-Muslim n° 98 (aṭ-Ṭabarânî, 10 fois matin et soir ; authenticité discutée) ; mérite : Muslim 408"},
  libre:   {t:"Libre", steps:[["ذِكْرُ اللَّهِ","dhikr libre",0]], src:""},
};
/* Audio : enregistrements de Ḥiṣn al-Muslim (même voix que les invocations), un par formule */
const TB_AUDIO = {priere:[69,69,69,93], coucher:[106,106,106], subhan:[91], istighfar:[96], salat:[98]};
/* Sens d'après « La Citadelle du Musulman » (éd. Message des deux Saintes Mosquées), formulations raccourcies par l'app */
const TB_FR = {"سُبْحَانَ اللَّهِ":"Gloire et Pureté à Allah", "الْحَمْدُ لِلَّهِ":"Louange à Allah", "اللَّهُ أَكْبَرُ":"Allah est le Plus Grand",
  "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ":"Gloire et Pureté à Allah que je loue", "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ":"J’implore le pardon d’Allah et je me repens à Lui",
  "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَىٰ نَبِيِّنَا مُحَمَّدٍ":"Ô Allah ! Prie sur notre Prophète Muhammad et salue-le"};
const tbFr = ar => TB_FR[ar] || (ar.startsWith("لَا إِلَٰهَ") ? "Il n’y a aucune divinité [digne d’adoration] excepté Allah, Seul, sans associé. La Royauté Lui appartient et la louange Lui revient. Et Il est Omnipotent sur toute chose." : "");
const tbAudioUrl = () => { const id = TB_AUDIO[TB.p]?.[TB.s]; return id && S.set.duaAudio!==false ? `https://www.hisnmuslim.com/audio/ar/${id}.mp3` : null; };
function tbListen(){ if(TB.mic){ tbStop(); tbDraw(); } const u = tbAudioUrl(); if(u) duaPlay(u); }
const TB_SHORT = {priere:"Prière", coucher:"Coucher", subhan:"Subḥân", istighfar:"Istighfâr", salat:"Ṣalât ﷺ", libre:"Libre"};
let TB = null;
function tasbih(preset){ track("tasbih","Tasbîḥ");
  preset = preset || S.tbPreset || "priere"; S.tbPreset = preset; save();
  TB = {p:preset, s:0, n:0, total:0, mic:null};
  document.body.classList.add("in-session"); stopAudio(); tbDraw();
}
function tbDraw(){
  const P0 = TASBIH_PRESETS[TB.p], st = P0.steps[TB.s], goal = st[2];
  const pct = goal ? Math.min(1, TB.n/goal) : (TB.n%33)/33;
  const seg = TB.n % 14;                                     // position sur la main : pouce 2 phalanges + 4 doigts × 3 = 14
  $("#app").innerHTML = `<div class="session tbs"><div class="stop"><button class="x" onclick="tbQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>Tasbîḥ · ${P0.t}${P0.steps.length>1?` · ${TB.s+1}/${P0.steps.length}`:""}</small></div><span class="mut small">Total ${TB.total}</span></div>
    <div class="seg tbp">${Object.entries(TASBIH_PRESETS).map(([k,v])=>`<button class="${k===TB.p?"on":""}" onclick="tbStop();tasbih('${k}')">${TB_SHORT[k]}</button>`).join("")}</div>
    <div class="tbmain" onclick="tbTap()">
      <div class="tbar ar">${st[0]}</div><div class="tbtr">${st[1]}</div>${tbFr(st[0])?`<div class="tbfr">${tbFr(st[0])}</div>`:""}
      <div class="tbring" style="--p:${pct*100}"><span><b id="tbn">${TB.n}</b><small>${goal?`/ ${goal}`:"&nbsp;"}</small></span></div>
      <p class="center small mut">Touche n'importe où pour compter${TB.mic?" · ou parle : le téléphone écoute":""}</p>
    </div>
    <div class="card tbhand"><div class="sp"><b>Sur tes doigts</b><small class="mut">main droite</small></div>
      <div class="hand">${["Pouce","Index","Majeur","Annulaire","Auriculaire"].map((f,fi)=>`<div class="fing"><div class="phal">${(fi===0?[1,0]:[2,1,0]).map(pi=>{ const k = fi===0 ? pi : 2+(fi-1)*3+pi; return `<i data-k="${k}" class="${k===seg?"on":""}"></i>`; }).join("")}</div><small>${f}</small></div>`).join("")}</div>
      <p class="small mut">« Comptez sur le bout des doigts : ils seront interrogés et on les fera parler. » (Abû Dâwûd 1501 ; at-Tirmidhî 3583 ; ḥasan selon al-Albânî). Le Prophète ﷺ comptait le tasbîḥ sur sa main droite (Abû Dâwûd 1502). Les savants précisent qu'aucune façon de compter n'est imposée : l'app propose une méthode courante, une phalange par formule (2 au pouce, 3 aux autres doigts), du bas vers le haut, en commençant par le pouce (à droite, comme ta main droite vue de face).</p></div>
    <div class="row center">
      ${tbAudioUrl()?`<button class="btn ghost" onclick="tbListen()">${ic("speaker")} ${(TB.p==="priere" && TB.s<3) || TB.p==="coucher" ? "Écouter la séquence entière" : "Écouter"}</button>`:""}
      <button class="btn ${TB.mic?"red-t":"ghost"}" onclick="tbMic()">${ic("mic")} ${TB.mic?"Arrêter l'écoute":"Compter en écoutant"}</button>
      <button class="btn ghost" onclick="tbReset()">${ic("refresh")} Remettre à zéro</button></div>
    ${tbMicUI()}
    ${P0.src?`<p class="foot">${P0.src}</p>`:""}</div>`;
}
function tbTap(){
  const st = TASBIH_PRESETS[TB.p].steps[TB.s];
  TB.n++; TB.total++; haptic(TB.n%33===0?"ok":"light");
  if(st[2] && TB.n >= st[2]){
    if(TB.s < TASBIH_PRESETS[TB.p].steps.length-1){ TB.s++; TB.n = 0; sfx("ok"); }
    else { sfx("win"); confetti(); addXP(2); stat("tasbih"); use("tasbih"); toast("Tasbîḥ terminé, qu'Allah l'accepte"); TB.s = 0; TB.n = 0; }
    return tbDraw();
  }
  const b = $("#tbn"); if(b) b.textContent = TB.n;
  const r = $(".tbring"); if(r){ r.style.setProperty("--p", (st[2]?TB.n/st[2]:(TB.n%33)/33)*100); r.classList.remove("tick"); void r.offsetWidth; r.classList.add("tick"); }
  const seg = TB.n % 14; $$(".phal i").forEach(x=>x.classList.toggle("on", +x.dataset.k===seg));
}
function tbReset(){ TB.n = 0; TB.s = 0; tbDraw(); }
function tbQuit(){ tbStop(); stopAudio(); TB = null; document.body.classList.remove("in-session"); go("douas"); }

/* ---- Compter en écoutant ----
   1. « Mots » : la reconnaissance vocale du téléphone écrit ce qu'on dit, et on compte la formule attendue
      (subḥân, al-ḥamd, akbar…) : un bruit ou une autre parole ne compte pas, et on peut enchaîner vite, sans pause.
   2. « Rythme » (sans reconnaissance, rien ne quitte le téléphone) : chaque élan de voix compte pour un ;
      un léger creux entre deux formules suffit. Utilisé aussi pour le dhikr libre. */
const TB_KEYS = [["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",["بحمده","سبحان","subhan"]],["سُبْحَانَ اللَّهِ",["سبحان","subhan"]],["الْحَمْدُ لِلَّهِ",["الحمد","حمد","hamd"]],["اللَّهُ أَكْبَرُ",["اكبر","akbar"]],
  ["لَا إِلَٰهَ",["شريك","قدير"]],["أَسْتَغْفِرُ",["استغفر","astaghfir"]],["اللَّهُمَّ صَلِّ",["محمد","muhammad"]]];
const tbKeys = () => { const ar = TASBIH_PRESETS[TB.p].steps[TB.s][0]; return TB_KEYS.find(([k])=>ar.startsWith(k))?.[1] || null; };
const tbWordMode = () => srOK() && S.set.tbMode !== "rythme" && !!tbKeys();
function tbMicUI(){
  return `<div class="tbmode">${srOK()?`<div class="seg">${[["mots","Reconnaître les mots"],["rythme","Rythme de la voix"]].map(([k,l])=>`<button class="${(S.set.tbMode||"mots")===k?"on":""}" onclick="S.set.tbMode='${k}';save();if(TB.mic){tbStop();tbMic()}else tbDraw()">${l}</button>`).join("")}</div>`:""}
    <p class="small mut center">${tbWordMode() ? "Le téléphone reconnaît la formule : seule celle-ci compte, et tu peux l'enchaîner sans pause. La reconnaissance passe par le service vocal de ton téléphone (Siri ou Google)." : "Chaque formule compte pour un : laisse juste un petit creux entre deux. Rien ne quitte le téléphone."}</p></div>`;
}
async function tbMic(){
  if(TB.mic) { tbStop(); return tbDraw(); }
  stopAudio();
  if(!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)
    return toast("Le micro n'est disponible qu'en connexion sécurisée (https). Ouvre l'app depuis son adresse https pour utiliser l'écoute.");
  if(tbWordMode()){
    const m = TB.mic = {kind:"sr", seen:0, text:"", s:TB.s};
    m.h = srListen({onText: t => {
      if(TB?.mic !== m) return;
      m.text = t; if(m.s !== TB.s){ m.s = TB.s; m.seen = srCount(t, tbKeys()); return; }      // nouvelle formule : on repart de ce qui a déjà été dit
      const n = srCount(t, tbKeys());
      while(m.seen < n && TB?.mic === m){ m.seen++; tbTap(); if(m.s !== TB.s){ m.s = TB.s; m.seen = srCount(t, tbKeys()); break; } }
    }, onError: () => { if(TB?.mic === m){ TB.mic = null; tbDraw(); toast("Reconnaissance vocale refusée : on passe au rythme de la voix"); S.set.tbMode = "rythme"; tbMic(); } }});
    tbDraw(); toast("Je t'écoute : dis la formule, à ton rythme");
    return;
  }
  try{
    const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}});
    const ctx = new (window.AudioContext||window.webkitAudioContext)(), src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
    an.fftSize = 1024; src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const m = TB.mic = {kind:"vad", stream, ctx, floor:0.01, speaking:false, on:0, off:0, peak:0, len:0, t0:performance.now(), last:0};
    const loop = () => {
      if(TB?.mic !== m) return;
      an.getFloatTimeDomainData(buf); let e = 0; for(const v of buf) e += v*v; const rms = Math.sqrt(e/buf.length), now = performance.now();
      if(now - m.t0 < 800) m.floor = Math.max(0.004, m.floor*0.9 + rms*0.1);        // calibrage du bruit ambiant
      else if(!m.speaking) m.floor = m.floor*0.995 + Math.min(rms, m.floor*1.5)*0.005;
      const thr = Math.max(0.015, m.floor*3);
      if(!m.speaking){
        if(rms > thr){ if(++m.on >= 4){ m.speaking = true; m.peak = rms; m.len = m.on; m.off = 0; } } else m.on = 0;      // ≥ ~65 ms de voix
      } else {
        m.peak = Math.max(m.peak*0.995, rms); m.len++;
        const low = rms < Math.max(thr, m.peak*0.22);                                   // creux : silence ou forte baisse de la voix
        if(low){ if(++m.off >= 8){                                                     // ~130 ms suffisent
          m.speaking = false; m.on = 0;
          if(m.len - m.off >= 16 && now - m.last > 350){ m.last = now; tbTap(); }      // une formule dure au moins ~0,25 s
        } } else m.off = 0;
      }
      requestAnimationFrame(loop);
    };
    loop(); tbDraw(); toast("Je t'écoute : un petit creux entre deux formules suffit");
  }catch(e){ toast("Micro refusé ou indisponible"); }
}
function tbStop(){ const m = TB?.mic; if(!m) return; TB.mic = null; try{ if(m.kind==="sr") m.h.stop(); else { m.stream.getTracks().forEach(t=>t.stop()); m.ctx.close(); } }catch(e){} }
