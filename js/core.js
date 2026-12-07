/* ============================================================
   Sabaq — noyau : utilitaires, état, répétition espacée, XP, audio
   ============================================================ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]} return a; };
const pick = a => a[Math.random()*a.length|0];
const uniq = a => [...new Set(a)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pad3 = n => String(n).padStart(3,"0");
const fmtDate = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today = () => fmtDate(new Date());
const addDays = (ds,n) => { const d=new Date(ds+"T12:00:00"); d.setDate(d.getDate()+Math.round(n)); return fmtDate(d); };
const daysBetween = (a,b) => Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5);
const stripMarks = s => s.replace(/[ً-ٰٟۖ-ۭـ]/g,"").replace(/ٱ/g,"ا");
const AR_BASE = /[ء-يٱ]/;
const AR_MARK = /[ً-ٰٟۖ-ۭ]/;
const tokens = t => t.split(/\s+/).filter(x => AR_BASE.test(x));
const clusters = w => { const o=[]; for(const ch of w){ if((AR_MARK.test(ch)||ch===ZWJ) && o.length) o[o.length-1]+=ch; else o.push(ch); } return o; };

/* ---------------- État persistant ---------------- */
const KEY = "sabaq_v1";
const KEY_V1 = "iqra_v1";     // clé des versions ≤ 2.11 : reprise automatique, jamais effacée avant d'avoir été recopiée
const DEFAULTS = {
  xp:0, days:{}, goal:25, read:{goal:0, days:{}, marks:[]}, conf:{}, freeze:1, frozen:{}, remind:"19:00", placement:null, done:{}, srs:{}, hifz:{}, surSrs:{}, mem:{}, unlockAll:false, onboarded:false, seenVer:"", instHide:"", lvSeen:0, lastExport:"", firstDay:"", statDay:"", useDay:{}, mushafTip:0, mhideTip:0, learnPage:0, listen:{rec:"", s:0, v:0, favs:[]},
  hifzMode:"surah", hifzOrder:"amma",
  set:{ rec:"Husary_Muallim_128kbps", sp:1, gap:700, rpt:3, loops:1, B:3, r1:3, r2:3, sfx:true,
        phon:true, arSize:1, theme:"auto", translit:true, rptOn:false, lmode:"", wbw:true, accent:"vert", haptic:true, kid:false, mview:"text", mhide:true, qtab:"lire" }
};
/* v2.27 : rappel affiché au micro, dans le tajwîd et la présentation */
const SHEIKH = "Pour valider ta lecture, récite devant un cheikh ou un professeur qualifié : Sabaq t'aide à t'entraîner, il ne remplace pas un enseignant.";
let S = load();
function load(){
  let s;
  try { s = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(KEY_V1) || "null"); } catch(e){ s=null; }
  if(!s) s = structuredClone(DEFAULTS);
  s = Object.assign(structuredClone(DEFAULTS), s);
  s.set = Object.assign(structuredClone(DEFAULTS.set), s.set||{});
  s.read = Object.assign(structuredClone(DEFAULTS.read), s.read||{});
  /* v2.19 : barème d'XP revu (environ 2 à 3 XP par minute d'effort) ; l'objectif du jour suit la même durée.
     L'XP déjà gagnée ne change pas. */
  if(!s.xpv){ s.goal = ({20:15, 30:25, 50:40, 80:60})[s.goal] || s.goal; s.xpv = 2; }
  return s;
}
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

/* Mesure d'audience anonyme (GoatCounter, sans cookie) : une ouverture de l'app et, au plus une fois
   par ouverture, chaque fonction utilisée. Aucune donnée de progression, aucun texte, aucun son. */
const TRACKED = {};
function track(path, title){
  if(TRACKED[path]) return; TRACKED[path] = 1;
  const a = {path, title: title || path, event: !path.startsWith("/")};
  try { window.goatcounter?.count ? goatcounter.count(a) : window.GC_Q?.push(a); } catch(e){}
}
/* Erreurs : envoyées anonymement (version, fichier, ligne, message court) pour repérer les bugs au plus vite.
   Ignorées : scripts d'extensions ou d'autres sites, erreurs muettes du navigateur (lecture audio interrompue…). */
let ERRN = 0;
function reportError(msg, src, line){
  try{
    msg = String(msg || "").replace(/https?:\/\/\S+/g, "").slice(0, 100).trim();
    src = String(src || "");
    if(!msg || ERRN >= 5 || /^Script error/i.test(msg)) return;
    if(/^https?:/.test(src) && !src.includes(location.host)) return;
    if(/AbortError|NotAllowedError|play\(\) request|interrupted by a call to pause|The operation was aborted/i.test(msg)) return;
    ERRN++;
    const file = src.split("/").pop().split("?")[0] || "inconnu", v = (document.querySelector("script[src*=\"core.js\"]")?.src.match(/v=([\d.]+)/) || [,"?"])[1];
    track(`erreur/v${v}/${file}:${line||0}/${msg.replace(/[^\w\s'().:-]/g, "").replace(/\s+/g, "-").slice(0, 60)}`, `Erreur v${v} · ${file}:${line||0} · ${msg}`);
  }catch(e){}
}
addEventListener("error", e=>{ if(e.message) reportError(e.message, e.filename, e.lineno); });
addEventListener("unhandledrejection", e=>{ const r = e.reason; reportError(r && (r.message || r.name) || String(r), "promesse", 0); });
/* Demande au navigateur de ne jamais effacer la progression de lui-même (sans fenêtre, sauf Firefox : on s'abstient) */
if(navigator.storage?.persist && !/Firefox\//.test(navigator.userAgent)) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(()=>{});

/* ---------------- Répétition espacée (Leitner) ----------------
   Boîtes 0..6 → intervalle en jours. Bonne réponse : boîte +1. Erreur : boîte -2. */
const BOX_DAYS = [0,1,2,4,8,16,35];
function grade(id, ok){
  const r = S.srs[id] || {b:0,seen:0,ok:0};
  r.b = ok ? Math.min(6, r.b+1) : Math.max(0, r.b-2);
  r.seen++; if(ok) r.ok++; else r.lap=(r.lap||0)+1;
  r.due = addDays(today(), ok ? BOX_DAYS[r.b] : 0);
  r.last = today();
  S.srs[id] = r;
}
const isDue = id => S.srs[id] && S.srs[id].due <= today();
const dueItems = () => Object.keys(S.srs).filter(isDue).sort((a,b)=>S.srs[a].b-S.srs[b].b);
const strength = id => S.srs[id] ? S.srs[id].b : -1;   // -1 = jamais vu
const weakItems = (n=15) => Object.keys(S.srs).sort((a,b)=> (S.srs[a].b - S.srs[b].b) || ((S.srs[b].lap||0)-(S.srs[a].lap||0))).slice(0,n);

/* ---------------- XP, objectif, série ---------------- */
function addXP(n){
  const t = today(), before = S.days[t]||0;
  S.xp += n; S.days[t] = before + n;
  if(before < S.goal && S.days[t] >= S.goal && streak() % 7 === 0 && S.freeze < 2){ S.freeze++; if(S.set.kid) setTimeout(()=>toast("❄️ Gel de série gagné : un jour manqué ne cassera pas ta série"),1200); }
  save();
}
const xpToday = () => S.days[today()]||0;
const active = d => S.days[d] > 0 || S.frozen[d];
function streak(){
  let d = today(), n = 0;
  if(!active(d)) d = addDays(d,-1);
  while(active(d)){ n++; d = addDays(d,-1); }
  return n;
}
/* Gel de série : un jour manqué est « gelé » automatiquement s'il reste un gel.
   On gagne 1 gel tous les 7 jours de série (2 maximum). */
function applyFreeze(){
  const y = addDays(today(),-1), yy = addDays(today(),-2);
  if(!active(y) && active(yy) && S.freeze > 0){ S.frozen[y] = 1; S.freeze--; save(); return true; }
  return false;
}
const level = () => { let lv=1, need=50, x=S.xp; while(x>=need){ x-=need; lv++; need=Math.round(need*1.25); } return {lv, cur:x, need}; };

/* ---------------- Audio ---------------- */
const AU = new Audio(); AU.preload = "auto";
let audioToken = 0, PLAYING = false;
function stopAudio(){ audioToken++; try{AU.pause()}catch(e){} if(PLAYING) setPlaying(false); }
/* état lecture : le bouton Écouter devient Pause pendant la récitation */
function setPlaying(v){
  PLAYING = v; document.body.classList.toggle("playing", v);
  const mine = typeof NOW!=="undefined" && NOW;
  const b = document.getElementById("pbtn"); if(b && typeof cbSet==="function"){ const on = v && mine && NOW.kind==="passage" && NOW.key===CURPAGE; cbSet(b, on?"pause":"play", on?"Pause":"Écouter"); }
  const r = document.getElementById("rdplay"); if(r) r.innerHTML = ic(v && mine && NOW.kind==="page" ? "pause" : "play");
  if(typeof miniRender==="function"){ miniRender(); mediaMeta(); }
}
/* Uniquement des enregistrements humains : aucune voix de synthèse */
let blobUrl = null;
async function playUrl(url, _unused, rate=1){
  const tk = audioToken;
  const src = await offlineSrc(url);
  if(tk !== audioToken) return false;
  return new Promise(res=>{
    let finished = false; const end = ok => { if(!finished){ finished=true; res(ok); } };
    AU.onended = () => end(true);
    AU.onerror = () => end(false);
    if(blobUrl && blobUrl !== src){ URL.revokeObjectURL(blobUrl); blobUrl = null; }
    if(src.startsWith("blob:")) blobUrl = src;
    AU.src = src; AU.playbackRate = rate;
    AU.play().catch(()=>end(false));
  });
}

/* ---------------- Audio hors-ligne (Cache API) ---------------- */
const AUDIO_CACHE = "sabaq-audio-v1";
async function offlineSrc(url){
  if(!/^https?:/.test(url) || !("caches" in window)) return url;
  try{ const r = await (await caches.open(AUDIO_CACHE)).match(url); if(r) return URL.createObjectURL(await r.blob()); }catch(e){}
  return url;
}
async function cacheUrls(urls, onProgress){
  const c = await caches.open(AUDIO_CACHE); let done = 0, fail = 0;
  for(const u of urls){
    try{ if(!(await c.match(u))){ const r = await fetch(u, {mode:"cors"}); if(!r.ok) throw 0; await c.put(u, r); } }catch(e){ fail++; }
    onProgress && onProgress(++done, urls.length);
  }
  return fail;
}
async function cachedCount(urls){
  try{ const c = await caches.open(AUDIO_CACHE); let n=0; for(const u of urls) if(await c.match(u)) n++; return n; }catch(e){ return 0; }
}
/* Nom de la lettre, prononcé par un locuteur arabophone (Lingua Libre, voir audio/CREDITS.md) */
const letterUrl = i => `audio/letters/${i+1}.wav`;   // une seule voix pour les 28 lettres (voir audio/CREDITS.md)
function playLetter(i){ stopAudio(); return playUrl(letterUrl(i)); }
/* Riwâya : Ḥafṣ (par défaut) ou Warsh. En Warsh : texte, récitant et affichage changent ; le micro, le tajwîd en couleur,
   la phonétique et le mot à mot restent propres à Ḥafṣ et sont masqués. */
const isWarsh = () => S.set.riwaya === "warsh";
const curRec = () => isWarsh() ? (S.set.recW || WARSH_RECITERS[0][0]) : S.set.rec;
function setRec(v){ if(isWarsh()) S.set.recW = v; else S.set.rec = v; save(); }
const verseUrl = (s,a,rec) => `https://everyayah.com/data/${rec||curRec()}/${pad3(s)}${pad3(a)}.mp3`;
const wordUrl  = (s,a,w) => `https://audio.qurancdn.com/wbw/${pad3(s)}_${pad3(a)}_${pad3(w)}.mp3`;
function playWord(s,a,w,text){ stopAudio(); return playUrl(wordUrl(s,a,w), text); }
/* Joue une liste de versets [[sourate, verset], …] ; onVerse reçoit l'index dans la liste */
async function playRefs(refs, o={}){
  stopAudio(); const tk = audioToken; setPlaying(true);
  const loops = o.loops||1, rep = o.rep||1; let tries = 0;
  // Les silences sont joués comme un fichier audio muet : sur iPhone, une attente JavaScript s'arrête écran verrouillé
  const wait = ms => o.silent!==false && ms >= 60 && typeof playSilence==="function" ? playSilence(ms) : sleep(ms);
  for(let l=0;l<loops;l++){
    for(let v = l ? 0 : (o.start||0); v<refs.length; v++){
      for(let r=0;r<rep;r++){
        if(tk!==audioToken) return false;
        o.onVerse && o.onVerse(v); o.onRep && o.onRep(v, r);
        await playUrl(verseUrl(refs[v][0],refs[v][1],o.rec), null, S.set.sp);
        if(tk!==audioToken) return false;
        if(o.pauseX){            // mains libres : une pause proportionnelle au verset pour le répéter
          const d = Math.max(1500, (AU.duration||2)*1000/(S.set.sp||1)) * o.pauseX;
          o.onGap && o.onGap(v, true); await wait(d);
          if(tk!==audioToken) return false; o.onGap && o.onGap(v, false);
        }
        if(o.talqin){            // talqîn : un silence aussi long que le verset (+10 %) pour le répéter
          const d = Math.max(1500, (AU.duration||2)*1000/(S.set.sp||1));
          o.onGap && o.onGap(v, true);
          const res = o.listen ? await o.listen(v, refs[v], d, () => tk===audioToken) : null;     // talqîn + vérification au micro
          if(!res && !o.listen) await wait(d*1.1 + 400);
          if(tk!==audioToken) return false; o.onGap && o.onGap(v, false);
          if(res?.again && (tries = (tries||0) + 1) <= 2){ r--; continue; }    // le récitant relit le verset (2 fois au plus)
          tries = 0;
        }
        if(!o.noGap) await wait(S.set.gap);        // Écouter : les versets s'enchaînent sans pause
      }
    }
    if(tk!==audioToken) return false;
    o.onLoop && o.onLoop(l);
  }
  setPlaying(false);
  o.onVerse && o.onVerse(-1);
  return true;
}

/* Petits sons de retour (Web Audio, sans fichier) */
let actx;
function sfx(kind){
  if(typeof haptic==="function") haptic(kind);
  if(!S.set.sfx) return;
  try{
    actx = actx || new (window.AudioContext||window.webkitAudioContext)();
    const notes = kind==="ok" ? [660,880] : kind==="ko" ? [220,180] : kind==="win" ? [523,659,784,1047] : [440];
    notes.forEach((f,k)=>{
      const o=actx.createOscillator(), g=actx.createGain(), t=actx.currentTime+k*.09;
      o.type = kind==="ko" ? "triangle" : "sine"; o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.18,t+.02); g.gain.exponentialRampToValueAtTime(.0001,t+.22);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t+.25);
    });
  }catch(e){}
}

/* ---------------- Divers UI ---------------- */
function toast(msg){
  const t = document.createElement("div"); t.className="toast"; t.setAttribute("role","status"); t.innerHTML=msg; document.body.appendChild(t);
  setTimeout(()=>t.classList.add("on"),10); setTimeout(()=>{t.classList.remove("on"); setTimeout(()=>t.remove(),300)}, Math.min(6000, 1800 + String(msg).length*30));
}
function confetti(){
  if(!S.set.kid) return;   // v4.1 : ton sobre ; les confettis restent pour le mode enfant
  const c = document.createElement("div"); c.className="confetti";
  c.innerHTML = Array.from({length:40},()=>`<i style="left:${Math.random()*100}%;background:hsl(${Math.random()*360},80%,60%);animation-delay:${Math.random()*.4}s;transform:rotate(${Math.random()*360}deg)"></i>`).join("");
  document.body.appendChild(c); setTimeout(()=>c.remove(),2500);
}

/* Réglages d'affichage : thème et taille du texte arabe */
function applySettings(){
  document.documentElement.dataset.theme = S.set.theme || "auto";
  document.documentElement.dataset.accent = S.set.accent || "vert";
  document.documentElement.dataset.kid = S.set.kid ? "1" : "";
  document.documentElement.dataset.mushaf = S.set.mushaf || "amiri";
  document.documentElement.style.setProperty("--arz", S.set.arSize || 1);
  // couleur de la barre d'état : suit le thème choisi (ou le système en mode auto)
  const [l, d] = document.querySelectorAll('meta[name=theme-color]'), th = S.set.theme || "auto";
  if(l && d){ l.content = th==="dark" ? "#000000" : "#f2f2f7"; d.content = th==="light" ? "#f2f2f7" : "#000000"; }
}

/* Rappel quotidien : un événement de calendrier récurrent (.ics), sans serveur ni compte */
function downloadReminder(time){
  const [h,m] = (time||"19:00").split(":"), d = today().replace(/-/g,"");
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Sabaq//FR","BEGIN:VEVENT",
    `UID:sabaq-rappel-${Date.now()}@sabaq.fr`,`DTSTAMP:${d}T000000`,`DTSTART:${d}T${h}${m}00`,`DURATION:PT15M`,
    "RRULE:FREQ=DAILY","SUMMARY:📖 Sabaq : ma séance du jour","DESCRIPTION:Quelques minutes de lecture et de révision. La régularité fait la mémoire.",
    "BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Sabaq","TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"].join(String.fromCharCode(13,10));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics],{type:"text/calendar"})); a.download = "sabaq-rappel.ics"; a.click();
}
