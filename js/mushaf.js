/* ============================================================
   Sabaq — « Page du Mushaf » : les vraies pages imprimées dans le lecteur (Ḥafṣ et Warsh)
   · Pages vectorielles du Complexe du Roi Fahd (KFGQPC), via le projet quran-svg (quran.ws), hébergées chez nous
     sur mushaf.sabaq.fr (copie allégée : tracés arrondis au centième), avec deux secours :
     un SVG par page, avec la zone de chaque verset (pour l'écoute, la surbrillance, le toucher).
     Œuvre du Complexe : utilisation libre dans les logiciels ; couche des versets : CC BY 4.0.
   · Choix enregistré dans S.set.mview : "text" (par défaut, la vue actuelle) ou "mushaf".
   · data/mushaf/hafs.json, warsh.json : versets de chaque page (numérotation de chaque riwâya).
     data/mushaf/warsh-hafs.json : verset Warsh → versets Ḥafṣ (l'app, l'audio et le texte suivent la
     numérotation Ḥafṣ) ; seules les sourates au découpage différent y figurent.
   · v4.5 : en Ḥafṣ, la page est du texte et non plus une image : les 604 pages et 15 lignes du Mushaf de Médine
     (data/mushaf/madina.json, lignes de DigitalKhatt, construit par scripts/build_mushaf_text.py), dans la police
     choisie, justifiées ligne par ligne, avec le tajwîd en couleur (S.set.tajwid, le même réglage que la vue texte). Warsh garde les pages SVG.
   ============================================================ */
const MSVG_SHA = "ed31f95b79413be19ed42d7cc6cc5c4b61751cfd";
const MSVG_SRC = (ed, p) => { const n = String(p).padStart(3, "0"); return [
  `https://mushaf.sabaq.fr/${ed}/${n}.svg`,                                   // notre copie (allégée, mêmes pages)
  `https://cdn.jsdelivr.net/gh/quran-ws/quran-svg@${MSVG_SHA}/mushafs/${ed}/kfqc/svg/${n}.svg`,
  `https://raw.githubusercontent.com/quran-ws/quran-svg/${MSVG_SHA}/mushafs/${ed}/kfqc/svg/${n}.svg`]; };
const MIDX = {}; let MW2H = null, MIDX_LOADING = null;
const mushafOn = () => S.set.mview === "mushaf";
const mEd = () => isWarsh() ? "warsh" : "hafs";
const mIdxReady = () => !!MIDX[mEd()] && (mEd() !== "warsh" || !!MW2H);
const mReady = () => mushafOn() && mIdxReady();
/* Pages du texte = pages du vrai Mushaf : en Ḥafṣ, data/meta.json suit déjà le KFGQPC ; en Warsh, on suit l'index Warsh */
const mPaging = () => mEd() === "warsh" ? mIdxReady() : mReady();
function mIndex(){
  const e = mEd();
  if(MIDX[e] && (e !== "warsh" || MW2H)) return Promise.resolve(MIDX[e]);
  return MIDX_LOADING ||= (async()=>{
    if(!MIDX[e]) MIDX[e] = await (await fetch(`data/mushaf/${e}.json?v=1`)).json();
    if(e === "warsh" && !MW2H) MW2H = await (await fetch("data/mushaf/warsh-hafs.json?v=1")).json();
    return MIDX[e];
  })().finally(()=>{ MIDX_LOADING = null; });
}
if(mushafOn() || isWarsh()) mIndex().catch(()=>{});
/* verset de la page (numérotation de la riwâya) → versets Ḥafṣ */
const mToHafs = (s, a) => mEd() === "warsh" && MW2H[s] ? (MW2H[s][a-1] || [a]) : [a];
/* versets de la page p, en références de l'app (Ḥafṣ), dans l'ordre et sans doublon */
function mPageRefs(p){
  const out = [], seen = new Set();
  (MIDX[mEd()][p-1] || []).forEach(([s,a]) => mToHafs(s,a).forEach(h => { const k = s+":"+h; if(!seen.has(k)){ seen.add(k); out.push([s,h]); } }));
  return out;
}
function mPageOf(ref){
  const idx = MIDX[mEd()], [s, a] = ref;
  for(let p = 0; p < idx.length; p++) if(idx[p].some(([ss,aa]) => ss === s && mToHafs(ss,aa).includes(a))) return p + 1;
  return 1;
}

/* Les SVG : gardés en mémoire (quelques pages) ; le service worker les garde hors-ligne */
const MSVG = new Map();
async function mSvg(ed, p){
  const key = ed + p; if(MSVG.has(key)) return MSVG.get(key);
  let err;
  for(const u of MSVG_SRC(ed, p)){
    try{ const r = await fetch(u); if(!r.ok) throw new Error("HTTP " + r.status); const t = await r.text(); MSVG.set(key, t); if(MSVG.size > 6) MSVG.delete(MSVG.keys().next().value); return t; }
    catch(e){ err = e; }
  }
  throw err;
}
/* Éléments (zones de verset) à surligner pour le verset k de la page ; en vue texte : le verset lui-même */
let MRV = {};
const rvEls = k => mushafOn() && document.getElementById("msvg") ? (MRV[k] || []) : [$("#rv"+k)].filter(Boolean);
function rvHL(k, scroll){
  const els = rvEls(k); els.forEach(e => e.classList.add("hl"));
  if(scroll && els[0]) els[0].scrollIntoView({block:"center", behavior:"smooth"});
  return els[0] || null;
}
/* Dessine la page p dans el (appelé par readMode) */
async function mushafDraw(p, el, refs){
  const ed = mEd(); MRV = {};
  if(ed === "hafs") return mTextDraw(p, el, refs);
  el.innerHTML = `${mHideBarHTML()}<div class="mpage"><div class="msvg" id="msvg"><div class="mload">${ic("quran")}<span>Page ${p}…</span></div></div></div>${rpnHTML(p)}${frOn() ? `<div class="rfr"><h2 class="sec sm">Traduction des sens · page ${p}</h2>${refs.map(r=>`<div class="rfrv"><span class="vn">${SUR(r[0]).name} ${r[1]}</span>${frHTML(r)}</div>`).join("")}<p class="frsrc">${FR_SRC}</p></div>` : ""}<p class="msrc">Mushaf ${ed === "warsh" ? "Warsh" : "Ḥafṣ"} du Complexe du Roi Fahd · pages : quran.ws</p>`;
  let svg;
  try{ svg = await mSvg(ed, p); }
  catch(e){ if(RD.p === p) $("#msvg").innerHTML = `<div class="mload"><span>Page indisponible hors connexion.</span><button class="btn ghost sm" onclick="readMode(${p})">Réessayer</button></div>`; return; }
  if(RD.p !== p || mEd() !== ed || !mushafOn()) return;
  const box = $("#msvg"); box.innerHTML = svg;
  const root = box.querySelector("svg"); if(!root) return;
  root.removeAttribute("width"); root.removeAttribute("height"); root.setAttribute("role", "img"); root.setAttribute("aria-label", `Page ${p} du Mushaf`);
  const idx = new Map(refs.map(([s,a],k) => [s+":"+a, k]));
  const polys = [...root.querySelectorAll(".ayahPolygon")];
  polys.forEach(pl => {
    const s = +pl.getAttribute("surah"), a = +pl.getAttribute("ayah");
    const ks = mToHafs(s, a).map(h => idx.get(s+":"+h)).filter(k => k != null);
    pl.removeAttribute("id"); pl.classList.add("rv"); pl._ks = ks;
    ks.forEach(k => (MRV[k] ||= []).push(pl));
    if(ks.length) pl.addEventListener("click", e => { e.stopPropagation(); readVerseTap(ks[0]); });
  });
  if(mHideOn()) mBlurSetup(root);
  if(p <= 2 && polys.length){                       // pages d'ouverture : le cadre déclaré est presque vide, on recadre
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    polys.forEach(pl => { const b = pl.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x+b.width); y1 = Math.max(y1, b.y+b.height); });
    const m = 26; root.setAttribute("viewBox", `${x0-m} ${y0-m} ${x1-x0+2*m} ${y1-y0+2*m}`); root.classList.add("open");
  }
  if(PLAYING && NOW?.kind === "page" && NOW.page === p) rvHL(NOW.v || 0);
  if(p < 604) mSvg(ed, p+1).catch(()=>{});          // page suivante préchargée
}
/* Mémorisation : versets cachés en flou (S.set.mhide), en vue texte comme sur la page du Mushaf.
   Toucher un verset flou le dévoile ; RD.shown garde les versets dévoilés de la page.
   Page du Mushaf : l'écriture passe dans <defs>, dessinée deux fois : floue partout, nette seulement
   dans les zones des versets dévoilés (clipPath). Les zones de verset restent au-dessus pour le toucher. */
const MNS = "http://www.w3.org/2000/svg", XNS = "http://www.w3.org/1999/xlink";
const mHideOn = () => RD.ctx === "learn" && !!S.set.mhide;      // versets cachés : seulement en révision (Apprendre)
/* v4.1 : un seul réglage, en haut de la page : versets cachés ou visibles (re-toucher « Cachés » recache tout) */
const mHideBarHTML = () => RD.ctx === "learn" ? `<div class="mbar seg" onclick="event.stopPropagation()"><button class="${mHideOn()?"on":""}" onclick="mHideSet(true)">${ic("eyeoff")} Cachés</button><button class="${mHideOn()?"":"on"}" onclick="mHideSet(false)">${ic("eye")} Visibles</button></div>` : "";
function mHideSet(v){ if(mHideOn() !== v) return mHideToggle(); if(v) mShowAll(false); }
const mEl = (n, at = {}) => { const e = document.createElementNS(MNS, n); for(const k in at) e.setAttribute(k, at[k]); return e; };
function mBlurSetup(root){
  const polys = new Set(root.querySelectorAll(".ayahPolygon"));
  const defs = mEl("defs", {id:"mdefs"}), g = mEl("g", {id:"mg"});
  [...root.childNodes].forEach(n => { if(!polys.has(n)) g.appendChild(n); });
  const f = mEl("filter", {id:"mblur", x:"-5%", y:"-5%", width:"110%", height:"110%"}); f.appendChild(mEl("feGaussianBlur", {stdDeviation:"3"}));
  defs.append(g, f); root.insertBefore(defs, root.firstChild);
  const use = (cls, at) => { const u = mEl("use", {href:"#mg", class:cls, ...at}); u.setAttributeNS(XNS, "xlink:href", "#mg"); return u; };
  // net partout sauf sur les versets cachés ; flou seulement sur les versets cachés (masques posés par mClipDraw)
  defs.after(use("msharp"), use("mblur", {filter:"url(#mblur)"}));
  mClipDraw();
}
/* v3.1 : Safari (iPhone) ne redessine pas un masque SVG dont on change le contenu, surtout quand il devient vide
   (dernier verset dévoilé, « Tout dévoiler ») : à chaque changement, on crée des masques neufs, sous un nouveau
   nom, et quand plus rien n'est caché on retire le masque et la couche floue. */
let MSEQ = 0;
function mClipDraw(){
  const sh = document.querySelector("#msvg use.msharp"), bl = document.querySelector("#msvg use.mblur"), defs = document.getElementById("mdefs");
  if(!sh || !bl || !defs) return;
  const hidden = [...document.querySelectorAll("#msvg .ayahPolygon")].filter(pl => pl._ks?.length && !pl._ks.some(k => RD.shown.has(k)));
  defs.querySelectorAll(":scope > mask").forEach(m => m.remove());
  if(!hidden.length){ sh.removeAttribute("mask"); bl.removeAttribute("mask"); bl.setAttribute("display", "none"); mRepaint(); return; }
  const n = ++MSEQ, box = {maskUnits:"userSpaceOnUse", x:"-2000", y:"-2000", width:"5000", height:"5000"};
  const paths = fill => hidden.map(pl => mEl("path", {d:pl.getAttribute("d"), fill}));
  const mv = mEl("mask", {id:"mvis" + n, ...box}), mh = mEl("mask", {id:"mhid" + n, ...box});
  mv.append(mEl("rect", {x:"-2000", y:"-2000", width:"5000", height:"5000", fill:"#fff"}), ...paths("#000"));
  mh.append(...paths("#fff"));
  defs.append(mv, mh);
  sh.setAttribute("mask", `url(#mvis${n})`); bl.setAttribute("mask", `url(#mhid${n})`); bl.removeAttribute("display");
  mRepaint();
}
/* oblige Safari à redessiner la page (il garde parfois l'ancienne image du masque) */
function mRepaint(){
  const sv = document.querySelector("#msvg svg"); if(!sv) return;
  sv.style.opacity = ".999"; requestAnimationFrame(() => requestAnimationFrame(() => { sv.style.opacity = ""; }));
}
/* dévoile (on) ou recache un verset k de la page */
function mReveal(k, on){
  on ? RD.shown.add(k) : RD.shown.delete(k); haptic();
  rvEls(k).forEach(t => t.classList.toggle("shown", on));
  mClipDraw();
}
function mShowAll(on){
  RD.shown = on ? new Set(pageRefs(RD.p).map((r, k) => k)) : new Set();
  $$(".rtext .rv, .mtxt .rv").forEach(e => e.classList.toggle("shown", on)); mClipDraw(); haptic();
}
function mHideToggle(){
  S.set.mhide = !mHideOn(); save(); RD.shown = new Set();
  if(typeof use === "function") use(mHideOn() ? "lecteur-cacher" : "lecteur-montrer");
  if(mHideOn() && !S.mhideTip){ S.mhideTip = 1; save(); toast(`${ic("eyeoff")} Versets cachés : récite de mémoire, puis touche un verset pour le dévoiler.`); }
  readBarDraw(); readMode(RD.p);
}
/* Bascule Texte / Page du Mushaf */
async function mushafToggle(){
  S.set.mview = mushafOn() ? "text" : "mushaf"; save();
  if(mushafOn()){
    try{ await mIndex(); }catch(e){ S.set.mview = "text"; save(); return toast("Pages du Mushaf indisponibles hors connexion pour l'instant."); }
    if(!S.mushafTip){ S.mushafTip = 1; save(); toast(`${ic("quran")} Page du Mushaf : touche un verset pour l'entendre. Le bouton ${ic("text")} revient au texte.`); }
  }
  if(typeof use === "function") use("mushaf-" + S.set.mview);
  const b = $("#rdview"); if(b){ b.innerHTML = ic(mushafOn() ? "text" : "quran"); b.setAttribute("aria-label", mushafOn() ? "Afficher le texte" : "Afficher la page du Mushaf"); b.dataset.l = mushafOn() ? "Texte" : "Mushaf"; }
  readMode(RD.p);
}

/* ---------- v4.5 : page du Mushaf en texte (Ḥafṣ) ---------- */
let MTXT = null; const MPARSE = new Map();
const mTxtLoad = () => MTXT ? Promise.resolve(MTXT) : fetch("data/mushaf/madina.json?v=1").then(r => { if(!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(j => MTXT = j);
/* v4.5.2 : un seul réglage du tajwîd pour les deux vues ; l'ancien choix de la page du Mushaf (4.5.0) : activé si l'un des deux l'était */
if("mtajwid" in S.set){ S.set.tajwid = S.set.tajwid !== false || !!S.set.mtajwid; delete S.set.mtajwid; save(); }
/* Lignes de la page p : {h:s} cadre de sourate, {b:1} basmala, sinon {ws:[…]} : mot {s,a,t}, fin de verset {s,a,t,m}, signe {t} (۞) */
function mParse(p){
  if(MPARSE.has(p)) return MPARSE.get(p);
  let [s, a, ...ls] = MTXT[p-1];
  const out = ls.map(l => {
    if(l[0] === "#"){ s = +l.slice(1); a = 1; return {h:s}; }
    if(l === "*") return {b:1};
    return {ws: l.split(" ").map(t => {
      if(t[0] === "۝"){ const w = {s, a, t, m:1}; a++; return w; }
      return AR_BASE.test(t) ? {s, a, t} : {t};
    })};
  });
  MPARSE.set(p, out); return out;
}
/* Chaque page du Mushaf de Médine commence par un verset (vérifié par le script) : un verset est entier sur sa page */
const mWordsOf = (p, s, a) => mParse(p).flatMap(l => l.ws || []).filter(w => w.s === s && w.a === a && !w.m);
async function mTextDraw(p, el, refs){
  const fr = frOn() ? `<div class="rfr"><h2 class="sec sm">Traduction des sens · page ${p}</h2>${refs.map(r=>`<div class="rfrv"><span class="vn">${SUR(r[0]).name} ${r[1]}</span>${frHTML(r)}</div>`).join("")}<p class="frsrc">${FR_SRC}</p></div>` : "";
  el.innerHTML = `${mHideBarHTML()}<div class="mpage"><div class="mtxt ar${mHideOn()?" hide":""}${p <= 2 ? " open" : ""}" id="msvg"><div class="mload">${ic("quran")}<span>Page ${p}…</span></div></div></div>${rpnHTML(p)}${fr}<p class="msrc">Mushaf de Médine (Ḥafṣ) · 604 pages et 15 lignes : DigitalKhatt</p>`;
  try{ await mTxtLoad(); }
  catch(e){ if(RD.p === p) $("#msvg").innerHTML = `<div class="mload"><span>Page indisponible hors connexion.</span><button class="btn ghost sm" onclick="readMode(${p})">Réessayer</button></div>`; return; }
  if(RD.p !== p || mEd() !== "hafs" || !mushafOn()) return;
  const idx = new Map(refs.map(([s,a],k) => [s+":"+a, k])), box = $("#msvg"), V = new Map(), cnt = {};
  const taj = (s, a) => { const key = s+":"+a; if(!V.has(key)) V.set(key, tajOn() ? tajTokens(mWordsOf(p, s, a).map(x => x.t).join(" ")) : []); return V.get(key); };
  box.innerHTML = mParse(p).map(l => {
    if(l.h) return `<div class="ml mh"><span>${SUR(l.h).ar}</span></div>`;
    if(l.b) return `<div class="ml mb"><span>${basmalaShow()}</span></div>`;
    const segs = []; let cur = null;
    l.ws.forEach(w => {
      const k = w.s ? idx.get(w.s+":"+w.a) : null;
      let h = w.t;
      if(w.m) h = `<span class="vn">${w.t}</span>`;
      else if(w.s){                              // n : rang du mot dans le verset (1 = premier), comme le minutage mot à mot
        const key = w.s+":"+w.a, n = cnt[key] = (cnt[key] || 0) + 1;
        h = `<span class="tw" data-n="${n}">${taj(w.s, w.a)[n-1] ?? w.t}</span>`;
      }
      if(k == null){ cur = null; segs.push(h); return; }
      if(!cur || cur.k !== k){ cur = {k, h:[]}; segs.push(cur); }
      cur.h.push(h);
    });
    return `<div class="ml"><span>${segs.map(x => typeof x === "string" ? x : `<span class="rv${RD.shown.has(x.k)?" shown":""}" data-k="${x.k}" onclick="event.stopPropagation();readVerseTap(${x.k})">${x.h.join(" ")}</span>`).join(" ")}</span></div>`;
  }).join("");
  box.querySelectorAll(".rv").forEach(e => (MRV[e.dataset.k] ||= []).push(e));
  mFit(box); document.fonts?.ready.then(() => { if(box.isConnected) mFit(box); });
  if(PLAYING && NOW?.kind === "page" && NOW.page === p) rvHL(NOW.v || 0);
}
/* Taille du texte : la ligne la plus longue remplit la largeur ; chaque ligne est ensuite justifiée (une ligne
   de moins de la moitié reste centrée, comme les pages d'ouverture) */
function mFit(box){
  const W = box.clientWidth; if(!W) return;
  box.style.fontSize = "20px"; box.classList.add("fit");
  const ls = [...box.querySelectorAll(".ml:not(.mh):not(.mb)")], ws = ls.map(l => l.firstChild.getBoundingClientRect().width);
  const max = Math.max(...ws, 1);
  ls.forEach((l, i) => l.classList.toggle("c", box.classList.contains("open") || ws[i] < max * .5));
  box.classList.remove("fit");
  box.style.fontSize = (20 * W / max * .985).toFixed(2) + "px";
}
addEventListener("resize", () => { const b = document.querySelector(".mtxt"); if(b) mFit(b); });
