/* ============================================================
   Sabaq — composants d'interface : icônes (style SF Symbols) et en-têtes
   ============================================================ */
const ICONS = {
  today:   '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
  learn:   '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/>',
  quran:   '<path d="M12 6.5C10 4.8 7 4 3 4v15c4 0 7 .8 9 2.5 2-1.7 5-2.5 9-2.5V4c-4 0-7 .8-9 2.5z"/><path d="M12 6.5v15"/>',
  me:      '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.3-4 4.4-6 8-6s6.7 2 8 6"/>',
  chev:    '<path d="M9 5l7 7-7 7"/>',
  back:    '<path d="M15 5l-7 7 7 7"/>',
  play:    '<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>',
  stop:    '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  repeat:  '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  eye:     '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff:  '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a9.9 9.9 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  download:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  check:   '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  flame:   '<path d="M12 22c4 0 7-2.8 7-7 0-3.3-2-5.8-4-8-.4 2-1.4 3.2-2.6 3.6C12.8 7.6 11.6 4.6 9 2c.2 3.5-1.6 5.6-3 7.4A8 8 0 0 0 5 15c0 4.2 3 7 7 7z"/>',
  snow:    '<path d="M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5"/>',
  star:    '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  lock:    '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  spark:   '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  target:  '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  brain:   '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h0a3 3 0 0 1-3-3"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  text:    '<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
  search:  '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  pause:   '<rect x="6.5" y="4.5" width="4" height="15" rx="1.2" fill="currentColor"/><rect x="13.5" y="4.5" width="4" height="15" rx="1.2" fill="currentColor"/>',
  pen:     '<path d="M4 20l4.5-1L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16z"/><path d="M14.5 7l3 3"/>',
  expand:  '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  cards:   '<rect x="3" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0 1 21 5.5V17"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.2-1-1.5-1-2.6 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>',
  next:    '<path d="M5 5l9 7-9 7z" fill="currentColor"/><rect x="16" y="5" width="3" height="14" rx="1" fill="currentColor"/>',
  bookmark:'<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/>',
  bookmarkon:'<path d="M6.5 3.5h11v17L12 16.5l-5.5 4z" fill="currentColor"/>',
  kid:     '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>',
  wbw:     '<path d="M3 7h5M10 7h4M16 7h5M3 12h8"/><rect x="12.5" y="9.5" width="8.5" height="5" rx="1.5" fill="currentColor" stroke="none"/><path d="M3 17h4M9 17h6M17 17h4"/>',
  medal:   '<circle cx="12" cy="14.5" r="6"/><path d="M8.5 9.5L6 3h4l2 4 2-4h4l-2.5 6.5"/><path d="M12 12l.9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="currentColor" stroke="none"/>',
  dua:     '<path d="M7 21v-4.5L4.2 12a2 2 0 0 1 .7-2.6 1.9 1.9 0 0 1 2.6.6L9 12.5V5a1.5 1.5 0 0 1 3 0v7"/><path d="M17 21v-4.5l2.8-4.5a2 2 0 0 0-.7-2.6 1.9 1.9 0 0 0-2.6.6L15 12.5V5a1.5 1.5 0 0 0-3 0"/>',
  close:   '<path d="M6 6l12 12M18 6L6 18"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  bulb:    '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  rec:     '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5" fill="currentColor"/>',
  car:     '<path d="M5 16.5V12l2-5h10l2 5v4.5M3.5 12h17"/><circle cx="7.5" cy="15" r="1.3" fill="currentColor"/><circle cx="16.5" cy="15" r="1.3" fill="currentColor"/><path d="M6 16.5V19M18 16.5V19"/>',
  mic:     '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  moon:    '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  home:    '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  dusk:    '<path d="M3 18h18M6 21h12"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 7v2.5M5.6 10.6l1.6 1.6M18.4 10.6l-1.6 1.6"/>',
  globe:   '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.3-3.8-8.5s1.2-6.1 3.8-8.5z"/>',
  grid:    '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  heart:   '<path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/>',
  sort:    '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
  share:   '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M6 11.5H5a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 5 20.5h14a1.5 1.5 0 0 0 1.5-1.5v-6a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
  gear:    '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5l1.6 2.4 2.8-.6.6 2.8 2.4 1.6-1.2 2.6 1.2 2.6-2.4 1.6-.6 2.8-2.8-.6L12 21.5l-1.6-2.4-2.8.6-.6-2.8-2.4-1.6 1.2-2.6L4.6 10.1 7 8.5l.6-2.8 2.8.6z"/>',
  trophy:  '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3.5 3.5 0 0 0 4 4M16 6h3.5a3.5 3.5 0 0 1-4 4M12 13v4M8 21h8M9.5 17h5"/>',
  mail:    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  xlogo:   '<path d="M4.5 4l15 16M19.5 4l-15 16"/>',
  insta:   '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>',
  tiktok:  '<path d="M13 3.5v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M13 3.5c.5 2.6 2.3 4.2 5 4.5"/>'
};
const ic = (n, cls="") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||""}</svg>`;
/* Icône dans une pastille colorée, comme dans Réglages d'iOS */
/* v4.4 : bouton de tri des sourates (1 → 114 / 114 → 1), à droite du champ de recherche ; un seul réglage pour Lire, Mémoriser et Écouter */
const sortLbl = () => S.set.surRev ? "114 → 1" : "1 → 114";
const sortBtn = after => `<button class="sortb${S.set.surRev?" on":""}" onclick="sortTog(this);${after}" aria-label="Ordre : ${S.set.surRev?"de 114 à 1":"de 1 à 114"}. Toucher pour inverser">${ic("sort")}<span>${sortLbl()}</span></button>`;
function sortTog(b){ S.set.surRev = !S.set.surRev; save(); haptic(); b.classList.toggle("on", !!S.set.surRev); b.querySelector("span").textContent = sortLbl(); b.setAttribute("aria-label", `Ordre : ${S.set.surRev?"de 114 à 1":"de 1 à 114"}. Toucher pour inverser`); }
const surSort = list => S.set.surRev ? list.slice().reverse() : list;
const tile = (n, color) => `<span class="tileic" style="--t:${color}">${ic(n)}</span>`;
/* Grand titre façon iOS, avec une ligne au-dessus (date, contexte) */
const largeTitle = (title, over="", right="", noSearch) => `<header class="lt"><div>${over?`<small>${over}</small>`:""}<h1>${title}</h1></div><div class="ltr">${right}${noSearch ? "" : `<button class="ltsearch" onclick="searchOpen()" aria-label="Rechercher">${ic("search")}</button>`}</div></header>`;
const todayLabel = () => new Date().toLocaleDateString("fr-FR",{weekday:"long", day:"numeric", month:"long"});

/* ---------- Défilement : la page défile normalement (document) ---------- */
const scroller = () => document.scrollingElement || document.documentElement;
const scrollY0 = () => window.scrollY || scroller().scrollTop || 0;
const scrollToY = y => window.scrollTo({top:y, left:0, behavior:"instant"});
function toTop(){ scrollToY(0); fitsSoon(); }
// Titre compact (façon iOS) : quand le grand titre sort de l'écran, il apparaît en petit dans une barre en verre
function syncTopbar(){
  const s = scroller(), bar = document.getElementById("topbar"); if(!s || !bar) return;
  const h = document.querySelector("#app .lt h1, #app .shead h2, #app .ttl");
  bar.firstElementChild.textContent = h ? h.textContent : "";
  const y = scrollY0();
  bar.classList.toggle("on", y > 6);
  bar.classList.toggle("ttl", !!h && y > (h.getBoundingClientRect().bottom + y - 10));
}
addEventListener("DOMContentLoaded", ()=>{
  addEventListener("scroll", syncTopbar, {passive:true});
  // chaque nouvel écran : petite animation d'entrée + barre du haut à jour
  new MutationObserver(()=>{ const a = document.getElementById("app"); a.classList.remove("enter"); void a.offsetWidth; a.classList.add("enter"); requestAnimationFrame(syncTopbar); })
    .observe(document.getElementById("app"), {childList:true});
});

/* Liste des récitants (groupés) pour un <select> */
const reciterOptions = (val=curRec()) => (isWarsh() ? [["Lecture de Warsh", WARSH_RECITERS]] : RECITER_GROUPS).map(([g,list])=>`<optgroup label="${g}">${list.map(([v,l])=>`<option value="${v}" ${v===val?"selected":""}>${l}${typeof wbwOK==="function" && wbwOK(v)?" · mot à mot":""}</option>`).join("")}</optgroup>`).join("");
const recName = (v=curRec()) => (RECITERS.find(r=>r[0]===v)||[,v])[1];

/* Écart en bas de l'écran (iOS, app installée) : on le mesure et on le compense */
function fixGap(){
  const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  let g = 0;
  if(standalone && innerHeight > innerWidth){
    g = Math.round(Math.max(screen.height, screen.width) - innerHeight);
    if(g < 0 || g > 120) g = 0;
  }
  // (mesure gardée pour le diagnostic ; plus de compensation depuis le retour au défilement normal)
  window.__screen = {standalone, screen:`${screen.width}×${screen.height}`, inner:`${innerWidth}×${innerHeight}`, gap:g,
    safe: getComputedStyle(document.documentElement).getPropertyValue("--sab").trim()};
}
addEventListener("resize", fixGap); addEventListener("orientationchange", ()=>setTimeout(fixGap, 300)); fixGap();
/* Pas de zoom à deux doigts : Safari iOS ignore « user-scalable=no », on bloque donc ses gestes de zoom.
   La taille du texte coranique se règle dans Moi › Réglages › Affichage. */
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t, e=>e.preventDefault(), {passive:false}));
document.addEventListener("touchmove", e=>{ if(e.touches.length>1) e.preventDefault(); }, {passive:false});

/* Page qui tient dans l'écran : on coupe le rebond élastique de Safari (sinon la page « bouge » pour rien) */
function fitsCheck(){ document.documentElement.classList.toggle("fits", document.documentElement.scrollHeight <= innerHeight + 1); }
function fitsSoon(){ requestAnimationFrame(fitsCheck); setTimeout(fitsCheck, 350); }
addEventListener("resize", fitsCheck);
addEventListener("DOMContentLoaded", ()=>{ const a = document.getElementById("app"); if(a && "ResizeObserver" in window) new ResizeObserver(fitsCheck).observe(a); fitsCheck(); });

/* ---------- Panneau du bas (remplace les fenêtres confirm() de Safari) ---------- */
function sheet(html){
  closeSheet(true);
  const bg = document.createElement("div"); bg.className = "sheetbg"; bg.onclick = e=>{ if(e.target===bg) closeSheet(); };
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheett"><div class="grab"></div><div id="sheetin">${html}</div></div>`;
  document.body.appendChild(bg); requestAnimationFrame(()=>bg.classList.add("on")); haptic();
  const h = bg.querySelector("h3,h2"); if(h) h.id = "sheett";
  SHEET_FROM = document.activeElement;
  setTimeout(()=>bg.querySelector("button:not([disabled])")?.focus({preventScroll:true}), 60);   // le clavier et VoiceOver arrivent dans le panneau
}
let SHEET_FROM = null;
/* Échap : ferme le panneau du bas, sinon la présentation (ordinateur, clavier) */
addEventListener("keydown", e => {
  if(e.key !== "Escape") return;
  if(document.querySelector(".sheetbg")){ closeSheet(); SHEET_FROM?.focus?.({preventScroll:true}); return; }
  if(document.querySelector(".intro") && typeof introClose === "function") introClose();
});
function sheetSet(html){ const x = $("#sheetin"); if(x){ x.innerHTML = html; x.classList.remove("swap"); void x.offsetWidth; x.classList.add("swap"); } }
function closeSheet(now){
  $$(".sheetbg").forEach(bg=>{ if(now){ bg.remove(); return; } bg.classList.remove("on"); setTimeout(()=>bg.remove(), 280); });
}
/* Demander une confirmation : ask(titre, texte, bouton, action, danger) */
let ASK_FN = null;
function ask(title, msg, ok, fn, danger){
  ASK_FN = fn;
  sheet(`<h3>${title}</h3>${msg?`<p class="mut">${msg}</p>`:""}
    <button class="btn wide ${danger?"danger":""}" onclick="const f=ASK_FN;ASK_FN=null;closeSheet();f&&f()">${ok}</button>
    <button class="btn ghost wide" onclick="closeSheet()">Annuler</button>`);
}
