/* ============================================================
   Sabaq — reconnaissance vocale du téléphone (Web Speech API : Siri sur iPhone, Google sur Android / Chrome)
   Sert là où Tilawa ne peut pas aider, car Tilawa ne connaît que le Coran :
   · le tasbîḥ : on compte les formules réellement prononcées (et non n'importe quel bruit) ;
   · les invocations hors Coran : vérification approximative de la récitation par cœur.
   Le son part vers le service de reconnaissance de l'appareil (Apple ou Google), comme pour la dictée.
   ============================================================ */
const SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
const srOK = () => !!SRec && window.isSecureContext;
/* Arabe sans voyelles ni variantes de hamza : pour comparer ce qui a été dit et le texte attendu */
const arNorm = t => (t||"").replace(/[ً-ٰٟۖ-ۭـ]/g, "").replace(/[إأآٱا]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[ؤئء]/g, "ء").replace(/ﷺ/g, "").replace(/[^ء-يa-z\s]/gi, " ").replace(/\s+/g, " ").trim().toLowerCase();
/* Écoute continue : onText(texte entendu depuis le début). Sur iPhone la reconnaissance s'arrête d'elle-même
   après un silence : on la relance tant qu'on n'a pas demandé l'arrêt. */
function srListen({onText, onError, lang="ar-SA"}){
  const h = {stopped:false, done:"", rec:null, fails:0};
  const start = () => {
    const rec = h.rec = new SRec(); rec.lang = lang; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    let cur = "";
    rec.onresult = e => { cur = Array.from(e.results).map(r=>r[0].transcript).join(" "); h.fails = 0; onText((h.done+" "+cur).trim()); };
    rec.onerror = e => { if(e.error==="not-allowed" || e.error==="service-not-allowed"){ h.stopped = true; onError && onError(e.error); } else h.fails++; };
    rec.onend = () => { h.done = (h.done+" "+cur).trim(); if(!h.stopped && h.fails < 5) setTimeout(()=>{ if(!h.stopped) try{ start(); }catch(e){} }, 120); };
    try{ rec.start(); }catch(e){ onError && onError("start"); }
  };
  start();
  h.stop = () => { h.stopped = true; try{ h.rec?.stop(); }catch(e){} };
  return h;
}
/* Nombre de fois où un mot-clé apparaît dans ce qui a été dit (arabe ou transcription latine) */
function srCount(text, keys){
  const t = arNorm(text); let n = 0;
  for(const k of keys){ const m = t.split(arNorm(k)).length - 1; n = Math.max(n, m); }
  return n;
}
/* Proximité de deux mots (0 à 1), en tolérant les petites erreurs de la reconnaissance */
function wordSim(a, b){
  if(a===b) return 1; if(!a || !b) return 0;
  const m = a.length, n = b.length, d = Array.from({length:m+1}, (_,i)=>[i, ...Array(n).fill(0)]);
  for(let j=1;j<=n;j++) d[0][j] = j;
  for(let i=1;i<=m;i++) for(let j=1;j<=n;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return 1 - d[m][n]/Math.max(m, n);
}

/* ---- Vérification approximative d'un texte (invocation) : même affichage que Tilawa ---- */
let SRC = null;
function srCheck(text, box, opts={}){
  if(!srOK()) return toast("La reconnaissance vocale n'est pas disponible sur ce navigateur. Sur iPhone : Réglages › Siri, active « Siri » ou la dictée.");
  stopAudio(); srStop(true);
  const words = text.replace(/\([٠-٩0-9]+\)/g, "").split(/\s+/).filter(w=>/[ء-ي]/.test(w));
  const target = words.map(arNorm);
  SRC = {box, opts, words, target, ok:new Set(), ko:new Set(), far:-1};
  box.innerHTML = `<div class="tlbox"><div class="tlstat" id="tlstat"><span class="tlrec"></span> Je t'écoute : récite à voix haute</div>
    <div class="tlwords ar">${words.map((w,i)=>`<span class="tlw ${opts.show?"show":""}" id="sr-${i}">${w}</span>`).join(" ")}</div>
    <div class="row center"><button class="btn red" onclick="srFinish()">${ic("stop")} Terminer</button><button class="btn ghost sm" onclick="srStop()">Annuler</button></div>
    <p class="small mut center">Les mots apparaissent quand ils sont reconnus. <span class="tl-legend"><i class="ok"></i> reconnu <i class="ko"></i> sauté</span><br>Vérification <b>approximative</b> par la reconnaissance vocale de ton téléphone (Apple ou Google) : elle n'entend pas le tajwîd et peut se tromper sur un mot.<br>${SHEIKH}</p></div>`;
  const me = SRC;
  me.h = srListen({onText: t => { if(SRC===me) srAlign(t); }, onError: () => { const s = document.getElementById("tlstat"); if(s) s.innerHTML = `${ic("close")} Micro ou reconnaissance vocale refusés : autorise-les dans les réglages.`; }});
}
/* Aligne ce qui a été dit sur le texte, dans l'ordre : un mot reconnu valide aussi les mots sautés juste avant (marqués en rouge) */
function srAlign(said){
  const c = SRC, S2 = arNorm(said).split(" ").filter(Boolean); let p = 0; const ok = new Set(), ko = new Set();
  for(const w of S2){
    for(let look=0; look<4 && p+look<c.target.length; look++){
      if(wordSim(w, c.target[p+look]) >= 0.66){ for(let k=p;k<p+look;k++) ko.add(k); ok.add(p+look); p = p+look+1; break; }
    }
    if(p>=c.target.length) break;
  }
  c.ok = ok; c.ko = ko; c.far = p-1;
  c.words.forEach((_,i)=>{ const el = document.getElementById("sr-"+i); if(!el) return; el.classList.toggle("ok", ok.has(i)); el.classList.toggle("ko", ko.has(i)); });
}
function srFinish(){
  const c = SRC; if(!c) return; SRC = null; c.h?.stop();
  c.words.forEach((_,i)=>{ const el = document.getElementById("sr-"+i); if(el && !c.ok.has(i) && !c.ko.has(i)) el.classList.add("miss"); });
  const stat = document.getElementById("tlstat"); if(stat) stat.innerHTML = `${ic("check")} Vérification terminée`;
  document.querySelector(".tlbox .row")?.remove();
  const mistakes = [...c.ko].map(i=>({word:i}));
  c.opts.onDone && c.opts.onDone({mistakes, coverage: c.words.length ? (c.far+1)/c.words.length : 0, words:c.words.length, approx:true});
}
function srStop(silent){ const c = SRC; if(!c) return; SRC = null; c.h?.stop(); if(!silent) c.opts.onCancel?.(); }
