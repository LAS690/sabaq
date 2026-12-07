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
const RECITER_IMG = {};          // id du récitant → "img/reciters/xxx.jpg" (à remplir avec des photos autorisées)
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
  <input class="search" type="search" placeholder="Rechercher une sourate" value="${esc(lnQ)}" oninput="lnQ=this.value;lnSurList('${id}')">
  <div id="lnsl" class="slist"></div>`;
  lnSurList(id); toTop();
}
function lnSurList(id){
  const q = normalize(lnQ.trim()), el = $("#lnsl"); if(!el) return;
  const cur = NOW?.kind === "listen" && NOW.rec === id ? NOW.s : 0;
  el.innerHTML = SURAHS.filter(s => !q || String(s.n) === q || normalize(s.name).includes(q) || normalize(s.fr).includes(q)).map(s =>
    `<button class="srow ${cur===s.n?"lncur":""}" onclick="listenPlay(${s.n},0,'${id}').then(listenNow)"><span class="sn">${s.n}</span><span class="grow"><b>${s.name}</b><small>${s.fr} · ${s.v} versets</small></span><span class="ar sar">${s.ar.replace("سُورَةُ ","")}</span></button>`).join("") || `<p class="mut center">Aucune sourate trouvée.</p>`;
}

/* Lecture : la basmala (verset 1:1) est lue avant chaque sourate, sauf Al-Fâtiḥa et At-Tawba */
const lnBasm = s => s !== 1 && s !== 9;
async function listenPlay(s, v = 0, rec){
  const L = LN(); if(rec) L.rec = rec; L.rec = lnRec(); L.s = s; L.v = v; save();
  try{ await ensureSurahs([s]); }catch(e){ toast("Sourate indisponible hors connexion."); return; }
  const off = lnBasm(s) && v === 0 ? 1 : 0, refs = [...(off ? [[1,1]] : []), ...surahRefs(s).slice(v)];
  nowSet({kind:"listen", s, rec:L.rec, v});
  if(typeof use === "function") use("ecoute");
  playRefs(refs, {rec:L.rec, onVerse:k => {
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
function listenSkip(d){            // d = ±1 : verset ; ±2 : sourate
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
  const head = `<div class="lncover">${lnAvatar(NOW.rec, true)}</div>
    <div class="lnttl"><div class="grow"><h2>${s.name}</h2><small class="mut">${n}${st ? " · " + st : ""}</small></div><span class="ar sname">${s.ar.replace("سُورَةُ ","")}</span></div>
    <div class="lnprog"><div class="bar thin"><i style="width:${(v + 1) / s.v * 100}%"></i></div><div class="sp"><small class="mut">${basm ? "Basmala" : "Verset " + (v + 1)}</small><small class="mut">${s.v} versets</small></div></div>
    <div class="lnctl">
      <button onclick="listenSkip(-2)" aria-label="Sourate précédente" ${NOW.s<=1?"disabled":""}>${ic("next")}</button>
      <button onclick="listenSkip(-1)" aria-label="Verset précédent">${ic("chev")}</button>
      <button class="lnbig" onclick="listenToggle()" aria-label="${PLAYING?"Pause":"Lecture"}">${ic(PLAYING ? "pause" : "play")}</button>
      <button onclick="listenSkip(1)" aria-label="Verset suivant">${ic("chev")}</button>
      <button onclick="listenSkip(2)" aria-label="Sourate suivante" ${NOW.s>=114?"disabled":""}>${ic("next")}</button>
    </div>
    <button class="lntxtb ${LNTXT?"on":""}" onclick="LNTXT=!LNTXT;lnDraw()">${ic("text")} ${LNTXT ? "Masquer le texte" : "Afficher le texte"}</button>`;
  if(!b.dataset.s || +b.dataset.s !== NOW.s || !!b.dataset.t !== LNTXT || !$("#lnhead")){
    b.dataset.s = NOW.s; b.dataset.t = LNTXT ? "1" : "";
    b.innerHTML = `<div id="lnhead"></div>${LNTXT ? `<div class="lntext ar">${surahRefs(NOW.s).map(([ss,a],k) => `<span class="lv" id="lv${k}">${tokens(verseShow([ss,a])).map(w => `<span class="tw">${w}</span>`).join(" ")} <span class="vn">﴿${a}﴾</span></span>`).join(" ")}</div>` : ""}`;
  }
  $("#lnhead").innerHTML = head;
  $$(".lntext .lv").forEach(x => x.classList.remove("hl"));
  const e = LNTXT && !basm && $("#lv" + v);
  if(e){ e.classList.add("hl"); const box = e.closest(".lntext"); box.scrollTo({top: e.offsetTop - box.clientHeight/2 + e.offsetHeight/2, behavior:"smooth"}); if(PLAYING) wordFollow([NOW.s, v + 1], e, NOW.rec); }
}
