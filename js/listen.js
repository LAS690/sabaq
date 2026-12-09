/* ============================================================
   Sabaq — v2.29 : « Écouter », comme une appli de musique.
   Récitants (favoris en haut) → une sourate → elle se lance, puis la suivante.
   Lecteur plein écran : grande pochette, sourate, récitant, commandes ; le texte est en option, en bas
   (mot à mot si le récitant l'a, sinon le verset en surbrillance).
   NOW = {kind:"listen", s, rec, v} : le mini-lecteur et l'écran verrouillé suivent.
   S.listen = {rec, s, v, favs} : reprendre l'écoute, favoris.
   Photos des récitants : on n'utilise que des images dont on a les droits (RECITER_IMG, vide pour l'instant) ;
   sinon un médaillon avec les initiales.
   ============================================================ */
/* id du récitant → photo libre de droits (Wikimedia Commons, détails dans img/reciters/CREDITS.md) */
const RECITER_IMG = Object.fromEntries(Object.entries({
  husary:["Husary_Muallim_128kbps","Husary_128kbps","Husary_128kbps_Mujawwad"], minshawi:["Minshawy_Teacher_128kbps","Minshawy_Murattal_128kbps","Minshawy_Mujawwad_192kbps"],
  abdulbasit:["Abdul_Basit_Murattal_192kbps","Abdul_Basit_Mujawwad_128kbps"], sudais:["Abdurrahmaan_As-Sudais_192kbps"], alafasy:["Alafasy_128kbps"], ghamdi:["Ghamdi_40kbps"]
}).flatMap(([f, ids]) => ids.map(id => [id, `img/reciters/${f}.jpg`])));
const LN = () => (S.listen ||= {rec:"", s:0, v:0, favs:[]});
const lnRecs = () => isWarsh() ? WARSH_RECITERS : RECITER_GROUPS.flatMap(g => g[1]);
const lnRec = () => lnRecs().some(r => r[0] === LN().rec) ? LN().rec : curRec();
/* « Maḥmûd Khalîl al-Ḥuṣarî · Mujawwad » → nom + style ; « ʿAlî al-Ḥudhayfî (Médine) » → nom + (Médine) */
function lnName(id){
  const l = recName(id), [a, b] = l.split(" · "), m = a.match(/^(.*?)\s*\((.*)\)$/);
  const hint = {"Murattal":"Murattal · posé, au rythme régulier", "Mujawwad":"Mujawwad · lent et mélodieux"};   // le jargon expliqué en une ligne
  return m ? [m[1], [m[2], b].filter(Boolean).join(" · ")] : [a, hint[b] || b || ""];
}
function lnAvatar(id, big){
  const [n] = lnName(id);
  if(RECITER_IMG[id]) return `<span class="lnav${big?" big":""}"><img src="${RECITER_IMG[id]}" alt=""></span>`;
  const w = n.replace(/[ʿʾ'’]/g, "").split(/[\s-]+/).filter(x => x && !/^(al|ad|an|ar|as|ash|aṣ|aṭ|ibn|ʿabd)$/i.test(x));
  const ini = (w[0]?.[0] || "?") + (w.at(-1)?.[0] || ""), h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  return `<span class="lnav${big?" big":""}" style="--h:${h}">${ini.toUpperCase()}</span>`;
}
const lnFav = id => LN().favs.includes(id);
function lnFavToggle(id, ev){
  ev?.stopPropagation(); const f = LN().favs;
  f.includes(id) ? f.splice(f.indexOf(id), 1) : f.unshift(id); save(); haptic();
  document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle("on", lnFav(id)); b.innerHTML = ic(lnFav(id) ? "star" : "star"); });
  if($("#lnlist")) listenHome();
}
/* le style (Murattal, Mujawwad, Muʿallim…) en pastille : deux lignes du même récitant se distinguent d'un coup d'œil */
const lnStyle = st => { const m = (st || "").match(/^(Murattal|Mujawwad|Muʿallim)\b\s*(?:·\s*)?(.*)$/); return m ? `<small><span class="lnst">${m[1]}</span> ${m[2].replace(/^\((.*)\)$/, "$1")}</small>` : `<small>${st || "Récitation"}</small>`; };
const lnRow = id => { const [n, st] = lnName(id); return `<div class="lnrow" role="button" tabindex="0" onclick="listenRec('${id}')">${lnAvatar(id)}<span class="grow"><b>${n}</b>${lnStyle(st)}</span><button class="lnfav ${lnFav(id)?"on":""}" data-fav="${id}" onclick="lnFavToggle('${id}',event)" aria-label="${lnFav(id)?"Retirer des favoris":"Ajouter aux favoris"}">${ic("star")}</button></div>`; };

/* Onglet Coran › Écouter */
function listenHome(){
  const el = $("#qsub"); if(!el) return;
  const L = LN(), favs = L.favs.filter(id => lnRecs().some(r => r[0] === id)), others = lnRecs().map(r => r[0]).filter(id => !favs.includes(id));
  const playing = NOW?.kind === "listen";
  el.innerHTML = `${L.s ? `<div class="card lnres" role="button" onclick="listenResume()">${lnAvatar(lnRec())}<span class="grow"><small class="mut">${playing ? "En cours" : "Reprendre l'écoute"}</small><b>${SUR(L.s).name}</b><small>${playing ? "verset " + ((NOW.v||0)+1) + " · " : L.v ? "verset " + (L.v+1) + " · " : ""}${lnName(lnRec())[0]}</small></span><span class="lnplay">${ic(playing && PLAYING ? "pause" : "play")}</span></div>` : `<div class="card lnres" role="button" onclick="listenPlay(1,0).then(listenNow)">${lnAvatar(lnRec())}<span class="grow"><small class="mut">Commencer l'écoute</small><b>${SUR(1).name}</b><small>${lnName(lnRec())[0]}</small></span><span class="lnplay">${ic("play")}</span></div>`}
  ${window.isSecureContext && !isWarsh() ? `<button class="card lnsz" onclick="szOpen()">${tile("mic","var(--ac)")}<span class="grow"><b>Quelle sourate est récitée ?</b><small>Fais écouter une récitation : Sabaq retrouve la sourate et le verset</small></span></button>` : ""}
  <div id="lnlist">
  ${favs.length ? `<h2 class="sec">Mes favoris</h2><div class="slist">${favs.map(lnRow).join("")}</div>` : ""}
  ${isWarsh() ? `<h2 class="sec">${favs.length ? "Les autres récitants" : "Récitants"}</h2><div class="slist">${others.map(lnRow).join("")}</div>`
    : RECITER_GROUPS.map(([t, rs]) => { const ids = rs.map(r => r[0]).filter(id => others.includes(id)); return ids.length ? `<h2 class="sec">${t}</h2><div class="slist">${ids.map(lnRow).join("")}</div>` : ""; }).join("")}
  ${favs.length ? "" : `<p class="small mut center" style="margin-top:10px">Touche ${ic("star")} pour garder tes récitants préférés en haut.</p>`}
  </div>`;
}
function listenResume(){
  const L = LN();
  if(NOW?.kind === "listen"){ if(PLAYING) return listenNow(); return listenPlay(NOW.s, NOW.v||0); }
  listenPlay(L.s, L.v || 0).then(listenNow);
}
/* Page d'un récitant : ses sourates */
let lnQ = "";
function listenRec(id){
  setTab("quran"); CURPAGE = null; document.body.classList.remove("in-session");
  const [n, st] = lnName(id);
  $("#app").innerHTML = `${back("S.set.qtab='ecouter';go('quran')","Écouter")}
  <div class="lnhead">${lnAvatar(id, true)}<div class="grow"><h2>${n}</h2><small class="mut">${st || "Récitation"} · 114 sourates</small></div>
    <button class="lnfav big ${lnFav(id)?"on":""}" data-fav="${id}" onclick="lnFavToggle('${id}',event)" aria-label="Favori">${ic("star")}</button></div>
  <button class="btn wide" onclick="listenPlay(1,0,'${id}').then(listenNow)">${ic("play")} Écouter depuis Al-Fâtiḥa</button>
  <div class="srchrow"><input class="search" type="search" placeholder="Sourate : nom ou numéro" aria-label="Rechercher une sourate" value="${esc(lnQ)}" oninput="lnQ=this.value;lnSurList('${id}')">${sortBtn(`lnSurList('${id}')`)}</div>
  <div id="lnsl" class="slist"></div>`;
  lnSurList(id); toTop();
}
function lnSurList(id){
  const q = normalize(lnQ.trim()), el = $("#lnsl"); if(!el) return;
  const cur = NOW?.kind === "listen" && NOW.rec === id ? NOW.s : 0;
  el.innerHTML = surSort(SURAHS).filter(s => !q || String(s.n) === q || normalize(s.name).includes(q) || normalize(s.fr).includes(q)).map(s =>
    `<button class="srow ${cur===s.n?"lncur":""}" data-s="${s.n}" onclick="listenPlay(${s.n},0,'${id}').then(listenNow)"><span class="sn">${s.n}</span><span class="grow"><b>${s.name}</b><small>${s.fr} · ${s.v} versets</small></span><span class="ar sar">${s.ar.replace("سُورَةُ ","")}</span></button>`).join("") || `<p class="mut center">Aucune sourate trouvée.</p>`;
  dlPaint(el, id);
}

/* Lecture : la basmala (verset 1:1) est lue avant chaque sourate, sauf Al-Fâtiḥa et At-Tawba */
const lnBasm = s => s !== 1 && s !== 9;
async function listenPlay(s, v = 0, rec, atMs){
  const L = LN(); if(rec) L.rec = rec; L.rec = lnRec(); L.s = s; L.v = v; save();
  try{ await ensureSurahs([s]); }catch(e){ toast("Sourate indisponible hors connexion."); return; }
  if(typeof use === "function") use("ecoute");
  const noNet = navigator.onLine === false;              // v4.4.9 : sans réseau, la sourate téléchargée (fichier entier ou versets)
  let ch = QDC_ID[L.rec] && !isWarsh() ? await lnChapter(s, L.rec, noNet) : null;
  if(ch && noNet && !(await cachedCount([ch.url]))) ch = null;
  if(noNet && !ch && !(await cachedCount(surahRefs(s).map(([ss, a]) => verseUrl(ss, a, L.rec))))){ toast("Cette sourate n'est pas téléchargée : télécharge-la avec internet (bouton Télécharger) pour l'écouter hors-ligne."); return; }
  if(ch && await lnChapPlay(s, v, L.rec, ch, atMs) !== false) return;          // échec (réseau) : verset par verset, avec l'audio téléchargé
  const off = lnBasm(s) && v === 0 ? 1 : 0, refs = [...(off ? [[1,1]] : []), ...surahRefs(s).slice(v)];
  nowSet({kind:"listen", s, rec:L.rec, v});
  playRefs(refs, {rec:L.rec, noGap:true, onVerse:k => {
    const nx = refs[k + 1]; if(nx) fetch(verseUrl(nx[0], nx[1], L.rec)).catch(()=>{});   // le verset suivant est déjà là : pas de blanc
    if(k < 0){ if(NOW?.kind === "listen" && NOW.s === s){ if(s < 114) listenPlay(s + 1, 0); else { L.s = 0; save(); } } return; }
    const a = Math.max(0, k - off) + v;               // indice du verset dans la sourate (la basmala compte pour le 1er)
    L.v = a; if(k % 3 === 0) save();
    NOW.basm = k < off; nowVerse(a); lnDraw();
  }});
}
function listenToggle(){
  haptic();
  if(NOW?.kind !== "listen") return listenResume();
  if(PLAYING){ stopAudio(); lnDraw(); return; }
  listenPlay(NOW.s, NOW.v || 0);
}
/* ---- Sourate entière d'un seul fichier (Quran.com) : la récitation s'enchaîne comme elle a été enregistrée,
   le minutage de chaque verset (et de chaque mot) vient avec. Même identifiants que l'appli Quran.com. ---- */
const QDC_ID = {Abdul_Basit_Mujawwad_128kbps:1, Abdul_Basit_Murattal_192kbps:2, "Abdurrahmaan_As-Sudais_192kbps":3, Husary_128kbps:6, Alafasy_128kbps:7,
  Minshawy_Mujawwad_192kbps:8, Minshawy_Murattal_128kbps:9, "Saood_ash-Shuraym_128kbps":10, Husary_Muallim_128kbps:12};
const LNCH = {};
async function lnChapter(s, rec, noNet){
  const k = rec + ":" + s; if(LNCH[k]) return LNCH[k];
  const url = `https://api.qurancdn.com/api/qdc/audio/reciters/${QDC_ID[rec]}/audio_files?chapter=${s}&segments=true`;
  try{
    const ok = j => { const f = j.audio_files?.[0]; return !!f?.audio_url && f.verse_timings?.length === SUR(s).v; };
    const j = await cachedJson(url, ok, noNet); if(!j) return null;
    const f = j.audio_files[0];
    const t = [], segs = [];
    f.verse_timings.forEach(x => { const a = +x.verse_key.split(":")[1]; t[a - 1] = [x.timestamp_from, x.timestamp_to]; segs[a - 1] = (x.segments || []).filter(g => g.length >= 3).map(g => [g[0], g[1], g[2]]); });
    if(t.length !== SUR(s).v || t.some(x => !x)) return null;          // minutage incomplet : on reste verset par verset
    return LNCH[k] = {url:f.audio_url, t, segs};
  }catch(e){ return null; }
}
let LNCT = 0;
async function lnChapPlay(s, v, rec, ch, atMs){
  const same = NOW?.kind === "listen" && NOW.chap === ch && AU.src && !AU.ended;
  const at = (atMs != null ? atMs : v === 0 ? 0 : ch.t[v][0]) / 1000;
  const keep = atMs == null && same && (NOW.v || 0) === v && AU.currentTime >= at && AU.currentTime < ch.t[v][1] / 1000;   // reprise après pause : on repart d'où on était
  stopAudio(); const tk = audioToken;
  nowSet({kind:"listen", s, rec, v, chap:ch}); NOW.basm = false;
  if(!same){ const src = await offlineSrc(ch.url); if(tk !== audioToken) return; AU.src = src; }
  AU.playbackRate = S.set.sp || 1;
  if(!keep){ try{ AU.currentTime = at; }catch(e){ AU.addEventListener("loadedmetadata", () => { AU.currentTime = at; }, {once:true}); } }
  AU.onerror = null;
  AU.onended = () => { if(tk !== audioToken) return; setPlaying(false); if(s < 114) listenPlay(s + 1, 0); else { LN().s = 0; save(); } };
  try{ await AU.play(); }catch(e){ if(tk === audioToken){ NOW.chap = null; return false; } return; }
  if(tk !== audioToken) return;
  setPlaying(true); nowVerse(v); lnDraw();
  clearInterval(LNCT); LNCT = setInterval(() => {
    if(tk !== audioToken || NOW?.chap !== ch){ clearInterval(LNCT); return; }
    const ms = AU.currentTime * 1000; let a = NOW.v || 0;
    while(a < ch.t.length - 1 && ms >= ch.t[a + 1][0]) a++;
    while(a > 0 && ms < ch.t[a][0]) a--;
    const basm = lnBasm(s) && a === 0 && ms < ch.t[0][0] - 100;              // la basmala est au début du fichier
    if(basm !== !!NOW.basm){ NOW.basm = basm; lnDraw(); }
    if(a !== NOW.v){ LN().v = a; if(a % 3 === 0) save(); nowVerse(a); lnDraw(); }
    else lnTime();
  }, 250);
}
function listenSkip(d){            // d = ±1 : verset ; ±2 : sourate (même fichier : on se déplace dedans, sans coupure)
  if(NOW?.kind !== "listen") return; haptic();
  if(Math.abs(d) === 2){ const s = Math.max(1, Math.min(114, NOW.s + d/2)); return listenPlay(s, 0); }
  const n = SUR(NOW.s).v, v = Math.max(0, Math.min(n - 1, (NOW.v || 0) + d));
  listenPlay(NOW.s, v);
}

/* Lecteur plein écran */
let LNTXT = false;
function listenNow(){
  if(NOW?.kind !== "listen") return;
  const from = curTab;
  fullScreen(`<div class="fs lnnow"><div class="fsbar"><button class="x" onclick="fsClose(()=>{S.set.qtab='ecouter';go('${from==="quran"?"quran":from}')})" aria-label="Fermer">${ic("chev")}</button><span class="small mut">En écoute</span><span style="width:36px"></span></div>
    <div id="lnbody"></div></div>`, true);
  lnDraw();
}
function lnDraw(){
  const b = $("#lnbody"); if(!b || NOW?.kind !== "listen") return;
  const basm = !!NOW.basm;
  const s = SUR(NOW.s), v = NOW.v || 0, [n, st] = lnName(NOW.rec);
  const head = `<div class="lnttl"><div class="grow"><h2>${s.name}</h2><small class="mut">${n}${st ? " · " + st : ""}</small></div><span class="ar sname">${s.ar.replace("سُورَةُ ","")}</span></div>
    <div class="lnprog"><div class="lnseekw"><div class="bar thin"><i id="lnbar" style="width:${(v + 1) / s.v * 100}%"></i></div><input type="range" class="lnseek" id="lnseek" min="0" max="1000" value="${Math.round((v + 1) / s.v * 1000)}" aria-label="Position dans la sourate" oninput="lnSeekPrev(this.value / 1000)" onchange="lnSeek(this.value / 1000)" onpointerup="lnSeek(this.value / 1000)"></div><div class="sp"><small class="mut tnum" id="lnpos"></small><small class="mut" id="lnvs">${basm ? "Basmala" : `Verset ${v + 1} / ${s.v}`}</small><small class="mut tnum" id="lnend"></small></div></div>
    <div class="lnctl">
      <button onclick="listenSkip(-2)" aria-label="Sourate précédente" ${NOW.s<=1?"disabled":""}>${ic("next")}</button>
      <button onclick="listenSkip(-1)" aria-label="Verset précédent">${ic("chev")}</button>
      <button class="lnbig" onclick="listenToggle()" aria-label="${PLAYING?"Pause":"Lecture"}">${ic(PLAYING ? "pause" : "play")}</button>
      <button onclick="listenSkip(1)" aria-label="Verset suivant">${ic("chev")}</button>
      <button onclick="listenSkip(2)" aria-label="Sourate suivante" ${NOW.s>=114?"disabled":""}>${ic("next")}</button>
    </div>
    <div class="lnbtns"><button class="lntxtb ${LNTXT?"on":""}" onclick="LNTXT=!LNTXT;lnDraw()">${ic("text")} ${LNTXT ? "Masquer le texte" : "Afficher le texte"}</button><button class="lntxtb" id="lndl" onclick="lnDownload()">${ic("download")} Télécharger</button></div>
    ${LNTXT ? `<div class="lnopts">${isWarsh() ? "" : `<button class="${S.set.phon?"on":""}" onclick="S.set.phon=!S.set.phon;save();lnRedraw()">Phonétique</button>`}<button class="${frOn()?"on":""}" onclick="frToggle(lnRedraw)">Traduction</button><button class="${tfsOn()?"on":""}" onclick="tfsToggle(lnRedraw)">Tafsîr</button></div>` : ""}`;
  if(!b.dataset.s || +b.dataset.s !== NOW.s || !!b.dataset.t !== LNTXT || b.dataset.r !== NOW.rec || !$("#lnhead")){
    b.dataset.s = NOW.s; b.dataset.t = LNTXT ? "1" : ""; b.dataset.r = NOW.rec;   // v4.4.6 : la photo du récitant est posée une fois, plus à chaque verset (elle clignotait)
    // texte façon paroles : un verset par ligne, le verset lu en haut du cadre, touche un verset pour y aller
    b.innerHTML = `${LNTXT ? "" : `<div class="lncover">${lnAvatar(NOW.rec, true)}</div>`}<div id="lnhead"></div>${LNTXT ? `<div class="lntext" ontouchstart="LNUS=Date.now()" onwheel="LNUS=Date.now()">${surahRefs(NOW.s).map(([ss,a],k) => `<div class="lv" id="lv${k}" role="button" tabindex="0" onclick="listenPlay(${ss},${k})"><div class="ar">${tokens(verseShow([ss,a])).map(w => `<span class="tw">${w}</span>`).join(" ")} <span class="vn">﴿${a}﴾</span></div>${S.set.phon && !isWarsh() ? `<div class="ph">${versePhon([ss,a]).join(" ")}</div>` : ""}${frOn() ? frHTML([ss,a]) : ""}${tfsOn() ? tfsHTML([ss,a]) : ""}</div>`).join("")}</div>` : ""}`;
  }
  if(LNDRAG) return;                 // le doigt est sur la barre : on ne la redessine pas sous lui
  $("#lnhead").innerHTML = head;
  $$(".lntext .lv").forEach(x => x.classList.remove("hl"));
  const e = LNTXT && !basm && $("#lv" + v);
  if(e){ e.classList.add("hl"); const box = e.closest(".lntext"); if(Date.now() - LNUS > 4000) box.scrollTo({top: e.offsetTop - box.clientHeight/3, behavior:"smooth"}); if(PLAYING) wordFollow([NOW.s, v + 1], e, NOW.rec, NOW.chap?.segs[v]); }
  lnTime(); if(!LNTICK) LNTICK = setInterval(lnTime, 500);
  lnDlState();
}
/* v4.4.9 : télécharger la sourate pour l'écouter sans réseau (le fichier entier pour les grands récitants, sinon chaque verset) */
const lnDlUrls = async () => { const ch = QDC_ID[NOW.rec] && !isWarsh() ? await lnChapter(NOW.s, NOW.rec, navigator.onLine === false) : null;
  return ch ? [ch.url] : surahRefs(NOW.s).map(([s, a]) => verseUrl(s, a, NOW.rec)); };
async function lnDlState(){
  const b = $("#lndl"); if(!b || NOW?.kind !== "listen") return; const k = NOW.rec + ":" + NOW.s; if(b.dataset.k === k) return; b.dataset.k = k;
  const u = await lnDlUrls(), n = await cachedCount(u);
  if($("#lndl") === b && n === u.length){ b.innerHTML = `${ic("check")} Hors-ligne`; b.classList.add("on"); b.disabled = false; b.title = "Toucher pour supprimer le téléchargement"; }
}
async function lnDownload(){
  if($("#lndl")?.classList.contains("on")) return lnUndownload();        // déjà téléchargée : toucher propose de la supprimer
  if(NOW?.kind !== "listen" || !("caches" in window)) return; if(navigator.onLine === false) return toast("Connecte-toi à internet pour télécharger.");
  const b = $("#lndl"); haptic(); if(b){ b.disabled = true; b.innerHTML = `${ic("download")} Téléchargement…`; }
  const u = await lnDlUrls(), fail = await cacheUrls(u, (d, t) => { const x = $("#lndl"); if(x && t > 1) x.innerHTML = `${ic("download")} ${d}/${t}`; });
  DLS.t = 0; toast(fail ? "Téléchargement incomplet : vérifie ta connexion." : "Sourate disponible hors-ligne ✔");
  const x = $("#lndl"); if(x){ x.disabled = false; delete x.dataset.k; x.innerHTML = `${ic("download")} Télécharger`; lnDlState(); }
}
function lnUndownload(){
  ask("Supprimer ce téléchargement ?", "Il ne sera plus disponible sans internet. Ta progression n'est pas touchée.", "Supprimer", async () => {
    const u = await lnDlUrls(); await dlRemove(u.map(x => [AUDIO_CACHE, x])); toast("Supprimé");
    const x = $("#lndl"); if(x){ x.classList.remove("on"); x.removeAttribute("title"); delete x.dataset.k; x.innerHTML = `${ic("download")} Télécharger`; lnDlState(); } }, true);
}
let LNUS = 0, LNTICK = 0;
async function lnRedraw(){ const b = $("#lnbody"); if(!b) return; if(NOW?.s){ if(frOn()) await ensureFr([NOW.s]); if(tfsOn()) await ensureTafsir([NOW.s]); } delete b.dataset.s; LNUS = 0; lnDraw(); }          // LNUS : dernier défilement à la main (on ne recentre pas pendant 4 s)
/* Temps écoulé / durée de la sourate : la durée de chaque verset vient de l'audio déjà lu, sinon du découpage
   mot à mot de Quran.com (récitants qui l'ont). Sans l'un ni l'autre, on garde seulement le numéro du verset. */
const LNDUR = {}; let LNT = {};
const lnFmt = ms => { const t = Math.max(0, Math.round(ms/1000)), h = Math.floor(t/3600), m = Math.floor(t/60) % 60, s = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2,"0")}:${s}` : `${m}:${s}`; };
function lnTime(){
  const pos = $("#lnpos"); if(!pos || NOW?.kind !== "listen"){ clearInterval(LNTICK); LNTICK = 0; return; }
  if(LNDRAG) return;
  const s = NOW.s, v = NOW.v || 0, k = NOW.rec + ":" + s, d = LNDUR[k] ||= {};
  if(NOW.chap){ const t = NOW.chap.t, tot = isFinite(AU.duration) && AU.duration ? AU.duration * 1000 : t.at(-1)[1], cur = AU.currentTime * 1000;
    pos.textContent = lnFmt(cur); $("#lnend").textContent = lnFmt(tot);
    if(!LNDRAG) lnBar(cur / tot);
    try{ navigator.mediaSession?.setPositionState?.({duration:tot / 1000, position:Math.min(cur, tot) / 1000, playbackRate:AU.playbackRate || 1}); }catch(e){}
    return; }
  if(LNT.v !== v || LNT.s !== s){ LNT = {v, s, stale:AU.src}; }            // au changement de verset, l'audio du verset précédent peut finir : on l'ignore
  const fresh = AU.src !== LNT.stale;
  if(PLAYING && fresh && !NOW.basm && AU.currentTime > .5 && isFinite(AU.duration)) d[v + 1] = AU.duration * 1000;
  if(!d.seg && wbwOK(NOW.rec)){ d.seg = 1; segsFor(s, NOW.rec).then(m => { if(m) d.seg = m; }); }
  const durs = lnDurs(), sp = S.set.sp || 1; if(!durs || LNDRAG) return;
  const tot = durs.reduce((x, y) => x + y, 0), before = durs.slice(0, v).reduce((x, y) => x + y, 0);
  const cur = before + (PLAYING && fresh && !NOW.basm ? AU.currentTime * 1000 : 0);
  pos.textContent = lnFmt(cur / sp); $("#lnend").textContent = lnFmt(tot / sp);
  lnBar(cur / tot);
}
/* Durée de chaque verset de la sourate (audio déjà lu, sinon découpage Quran.com) ; null tant qu'il en manque une */
function lnDurs(){
  const d = LNDUR[NOW.rec + ":" + NOW.s] || {}, seg = typeof d.seg === "object" ? d.seg : null, out = [];
  for(let a = 1; a <= SUR(NOW.s).v; a++){ const x = d[a] || (seg?.[a]?.length ? seg[a].at(-1)[2] + 300 : 0); if(!x) return null; out.push(x); }
  return out;
}
const lnBar = f => { const bar = $("#lnbar"), r = $("#lnseek"); f = Math.max(0, Math.min(1, f)); if(bar) bar.style.width = f * 100 + "%"; if(r && !LNDRAG) r.value = Math.round(f * 1000); };
const lnTot = () => NOW?.chap ? (isFinite(AU.duration) && AU.duration ? AU.duration * 1000 : NOW.chap.t.at(-1)[1]) : (lnDurs() || []).reduce((x, y) => x + y, 0);
/* Barre glissable : f = 0..1 de la sourate → verset et position (ms) dans le fichier (sourate entière) ou dans le verset */
function lnAt(f){
  const n = SUR(NOW.s).v, tot = lnTot();
  if(NOW.chap){ const ms = f * tot, t = NOW.chap.t; let a = 0; while(a < n - 1 && ms >= t[a + 1][0]) a++; return {a, ms, tot}; }
  const durs = lnDurs();
  if(!durs) return {a: Math.min(n - 1, Math.floor(f * n)), ms: null, tot: 0};         // durées inconnues : au début du verset
  let ms = f * tot, a = 0; while(a < n - 1 && ms >= durs[a]){ ms -= durs[a]; a++; }
  return {a, ms: null, tot, at: f * tot};
}
let LNDRAG = false;
function lnSeekPrev(f){                // pendant le glissement : temps et verset sous le doigt, sans couper la récitation
  if(NOW?.kind !== "listen") return; LNDRAG = true;
  const p = lnAt(f), sp = S.set.sp || 1, bar = $("#lnbar"); if(bar) bar.style.width = f * 100 + "%";
  const pos = $("#lnpos"), vs = $("#lnvs");
  if(pos && p.tot) pos.textContent = lnFmt((p.ms ?? p.at) / sp);
  if(vs) vs.textContent = `Verset ${p.a + 1} / ${SUR(NOW.s).v}`;
}
function lnSeek(f, force){             // force : depuis l'écran verrouillé (pas de glissement dans l'app)
  if(NOW?.kind !== "listen" || (!LNDRAG && !force)) return; LNDRAG = false;
  const p = lnAt(f); haptic();
  if(NOW.chap && PLAYING && AU.src){ AU.currentTime = p.ms / 1000; return; }        // même fichier : on se déplace dedans, le verset suit tout seul
  listenPlay(NOW.s, p.a, null, p.ms);
}

/* « Quelle sourate ? » façon Shazam : Tilawa écoute une récitation libre (sur le téléphone, rien n'est envoyé)
   et donne la sourate et le verset dès qu'il est sûr de sa position. */
let SZ = null;
function szOpen(){
  stopAudio(); if(typeof tlStop === "function") tlStop(true); szStop();
  let prepared = null; try{ const T = TLW?.T || TLMOD?.T; if(T) prepared = T.prepareMicrophone(); }catch(e){}   // iPhone : micro demandé pendant le toucher
  sheet(`<div id="szbox" class="szbox"><div class="szmic">${ic("mic")}</div><h3>Quelle sourate ?</h3><p class="mut" id="szstat">Préparation…</p><div id="szres"></div>
    <p class="small mut">Reconnaissance par Tilawa (tilawa.dev), sur ton téléphone : le son n'est ni enregistré ni envoyé. Elle peut se tromper, surtout avec du bruit ou une récitation très rapide.</p>
    <button class="btn ghost wide" onclick="szStop();closeSheet()">Fermer</button></div>`);
  const me = SZ = {mic:null, t0:Date.now(), hit:null}, stat = h => { if(SZ === me){ const x = $("#szstat"); if(x) x.innerHTML = h; } };
  me.watch = setInterval(() => { if(!$("#szbox")) szStop(); else if(!me.hit && me.mic && Date.now() - me.t0 > 25000) stat("Je n'arrive pas encore à reconnaître. Rapproche le téléphone du son, je continue d'écouter."); }, 1000);
  (async()=>{
    try{
      if(!TLW) stat("Chargement de la reconnaissance (environ 25 Mo, une seule fois)…");
      const {T, t} = await tilawaLoad();
      if(SZ !== me) return;
      if(!prepared) await new Promise(res => {
        stat(`<button class="btn" id="szgo">${ic("mic")} Toucher pour démarrer le micro</button>`);
        $("#szgo").onclick = () => { try{ prepared = T.prepareMicrophone(); }catch(e){} stat("Ouverture du micro…"); res(); };
      });
      if(SZ !== me) return;
      const session = t.startFreeRecitation();
      session.subscribe(e => { const w = e.type === "position" && e.state === "locked" && e.observed?.[0]?.word; if(w && SZ === me) szHit(me, w.surah, w.ayah); });
      me.mic = await t.listen(session, {prepared}); me.t0 = Date.now();
      if(SZ !== me) return szKill(me);
      stat(`<span class="tlrec"></span> J'écoute… approche le téléphone de la récitation`);
      if(typeof use === "function") use("shazam");
    }catch(e){
      const r = e?.reason;
      stat(r === "denied" ? "Micro refusé : autorise-le dans les réglages de Safari." : r === "unavailable" ? "Aucun micro disponible." : "La reconnaissance n'a pas pu démarrer (connexion ?).");
    }
  })();
}
function szHit(me, s, a){
  if(me.hit && me.hit[0] === s && me.hit[1] === a) return;
  if(!me.hit) haptic("ok");
  me.hit = [s, a]; const x = $("#szres"), sur = SUR(s); if(!x || !sur) return;
  $("#szstat").innerHTML = `<span class="tlrec"></span> Trouvé, je continue de suivre`;
  x.innerHTML = `<div class="szhit"><span class="ar sar">${sur.ar.replace("سُورَةُ ","")}</span><b>${sur.name}</b><small class="mut">${sur.fr !== sur.name ? sur.fr + " · " : ""}verset ${a}</small></div>
    <button class="btn wide" onclick="szStop();closeSheet();listenPlay(${s},${a-1}).then(listenNow)">${ic("play")} Écouter depuis ce verset</button>
    <button class="btn ghost wide" onclick="szStop();closeSheet();readMode(pageOf([${s},${a}]))">${ic("quran")} Lire dans le Mushaf</button>`;
}
function szStop(){ const me = SZ; SZ = null; if(me) szKill(me); }
function szKill(me){ clearInterval(me.watch); try{ me.mic?.stop(); }catch(e){} }
