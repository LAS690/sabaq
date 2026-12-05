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
   ============================================================ */
const MSVG_SHA = "ed31f95b79413be19ed42d7cc6cc5c4b61751cfd";
const MSVG_SRC = (ed, p) => { const n = String(p).padStart(3, "0"); return [
  `https://mushaf.sabaq.fr/${ed}/${n}.svg`,                                   // notre copie (allégée, mêmes pages)
  `https://cdn.jsdelivr.net/gh/quran-ws/quran-svg@${MSVG_SHA}/mushafs/${ed}/kfqc/svg/${n}.svg`,
  `https://raw.githubusercontent.com/quran-ws/quran-svg/${MSVG_SHA}/mushafs/${ed}/kfqc/svg/${n}.svg`]; };
const MIDX = {}; let MW2H = null, MIDX_LOADING = null;
const mushafOn = () => S.set.mview === "mushaf";
const mEd = () => isWarsh() ? "warsh" : "hafs";
const mReady = () => mushafOn() && !!MIDX[mEd()] && (mEd() !== "warsh" || !!MW2H);
function mIndex(){
  const e = mEd();
  if(MIDX[e] && (e !== "warsh" || MW2H)) return Promise.resolve(MIDX[e]);
  return MIDX_LOADING ||= (async()=>{
    if(!MIDX[e]) MIDX[e] = await (await fetch(`data/mushaf/${e}.json`)).json();
    if(e === "warsh" && !MW2H) MW2H = await (await fetch("data/mushaf/warsh-hafs.json")).json();
    return MIDX[e];
  })().finally(()=>{ MIDX_LOADING = null; });
}
if(mushafOn()) mIndex().catch(()=>{});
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
const rvEls = k => mushafOn() && document.querySelector("#rdpage .msvg") ? (MRV[k] || []) : [$("#rv"+k)].filter(Boolean);
function rvHL(k, scroll){
  const els = rvEls(k); els.forEach(e => e.classList.add("hl"));
  if(scroll && els[0]) els[0].scrollIntoView({block:"center", behavior:"smooth"});
  return els[0] || null;
}
/* Dessine la page p dans el (appelé par readMode) */
async function mushafDraw(p, el, refs){
  const ed = mEd(); MRV = {};
  el.innerHTML = `<div class="mpage"><div class="msvg" id="msvg"><div class="mload">${ic("quran")}<span>Page ${p}…</span></div></div></div><div class="rpn">${p}</div>${frOn() ? `<div class="rfr"><h3 class="sec sm">Traduction des sens · page ${p}</h3>${refs.map(r=>`<div class="rfrv"><span class="vn">${SUR(r[0]).name} ${r[1]}</span>${frHTML(r)}</div>`).join("")}<p class="frsrc">${FR_SRC}</p></div>` : ""}<p class="msrc">Mushaf ${ed === "warsh" ? "Warsh" : "Ḥafṣ"} du Complexe du Roi Fahd · pages : quran.ws</p>`;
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
    pl.removeAttribute("id"); pl.classList.add("rv");
    ks.forEach(k => (MRV[k] ||= []).push(pl));
    if(ks.length) pl.addEventListener("click", e => { e.stopPropagation(); readPlay(ks[0]); });
  });
  if(p <= 2 && polys.length){                       // pages d'ouverture : le cadre déclaré est presque vide, on recadre
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    polys.forEach(pl => { const b = pl.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x+b.width); y1 = Math.max(y1, b.y+b.height); });
    const m = 26; root.setAttribute("viewBox", `${x0-m} ${y0-m} ${x1-x0+2*m} ${y1-y0+2*m}`); root.classList.add("open");
  }
  if(PLAYING && NOW?.kind === "page" && NOW.page === p) rvHL(NOW.v || 0);
  if(p < 604) mSvg(ed, p+1).catch(()=>{});          // page suivante préchargée
}
/* Bascule Texte / Page du Mushaf */
async function mushafToggle(){
  S.set.mview = mushafOn() ? "text" : "mushaf"; save();
  if(mushafOn()){
    try{ await mIndex(); }catch(e){ S.set.mview = "text"; save(); return toast("Pages du Mushaf indisponibles hors connexion pour l'instant."); }
    if(!S.mushafTip){ S.mushafTip = 1; save(); toast(`${ic("quran")} Page du Mushaf : touche un verset pour l'écouter. Le bouton ${ic("text")} revient au texte.`); }
  }
  if(typeof use === "function") use("mushaf-" + S.set.mview);
  const b = $("#rdview"); if(b){ b.innerHTML = ic(mushafOn() ? "text" : "quran"); b.setAttribute("aria-label", mushafOn() ? "Afficher le texte" : "Afficher la page du Mushaf"); }
  readMode(RD.p);
}
