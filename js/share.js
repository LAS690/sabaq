/* ============================================================
   Sabaq — v2.22 : partager sa progression (une image 1080 × 1350, faite sur le téléphone)
   Rien n'est envoyé : l'image est dessinée localement, puis la feuille de partage du téléphone s'ouvre
   (ou l'image est enregistrée sur ordinateur).
   ============================================================ */
let SHARE_BLOB = null;
function loadImg(src){ return new Promise(r=>{ const i = new Image(); i.onload = ()=>r(i); i.onerror = ()=>r(null); i.src = src; }); }
async function shareCard(){
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), F = `-apple-system, "SF Pro Display", system-ui, "Segoe UI", sans-serif`;
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#0fb07f"); bg.addColorStop(1, "#06584a");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // motif léger
  g.globalAlpha = .07; g.fillStyle = "#fff";
  for(let k=0;k<7;k++){ g.beginPath(); g.arc(W-120, 140, 120+k*95, 0, Math.PI*2); g.lineWidth = 3; g.strokeStyle = "#fff"; g.stroke(); }
  g.globalAlpha = 1;
  const icon = await loadImg("icons/apple-touch-icon.png");
  if(icon){ g.save(); rr(g, 80, 86, 120, 120, 28); g.clip(); g.drawImage(icon, 80, 86, 120, 120); g.restore(); }
  g.fillStyle = "#fff"; g.font = `700 58px ${F}`; g.fillText("Ma progression", 230, 140);
  g.font = `500 36px ${F}`; g.globalAlpha = .8; g.fillText("sur Sabaq", 230, 190); g.globalAlpha = 1;

  const lv = level(), st = Math.max(streak(), 0), nv = memCount(), ns = SURAHS.filter(s=>memRatio(surahRefs(s.n))===1).length;
  const got = S.badges || {}, nb = BADGES.filter(x=>got[x[0]]).length, pages = new Set(Object.values(S.read.days).flat()).size;
  const tiles = [
    [String(st), st>1 ? "jours d'affilée" : "jour d'affilée", "🔥"],
    [String(nv), nv>1 ? "versets par cœur" : "verset par cœur", "📖"],
    [String(ns), ns>1 ? "sourates complètes" : "sourate complète", "🕌"],
    [`${nb}/${BADGES.length}`, "badges", "🏅"],
  ];
  if(pages) tiles[3] = [String(pages), pages>1 ? "pages du Coran lues" : "page du Coran lue", "📜"];
  tiles.forEach(([v,l,e],k)=>{
    const x = 80 + (k%2)*470, y = 270 + Math.floor(k/2)*290;
    g.fillStyle = "rgba(255,255,255,.13)"; rr(g, x, y, 450, 260, 36); g.fill();
    g.fillStyle = "#fff"; g.font = `60px ${F}`; g.fillText(e, x+36, y+90);
    g.fillStyle = "#fff"; g.font = `800 96px ${F}`; g.fillText(v, x+36, y+190);
    g.font = `500 32px ${F}`; g.globalAlpha = .85; g.fillText(l, x+36, y+236); g.globalAlpha = 1;
  });
  // niveau
  const y0 = 870;
  g.fillStyle = "rgba(255,255,255,.13)"; rr(g, 80, y0, 920, 170, 36); g.fill();
  g.fillStyle = "#fff"; g.font = `800 54px ${F}`; g.fillText(`Niveau ${lv.lv}`, 120, y0+72);
  g.font = `500 34px ${F}`; g.globalAlpha = .85; g.fillText(lvTitle(lv.lv), 120, y0+122); g.globalAlpha = 1;
  g.fillStyle = "rgba(255,255,255,.25)"; rr(g, 560, y0+70, 400, 22, 11); g.fill();
  g.fillStyle = "#fff"; rr(g, 560, y0+70, Math.max(22, 400*lv.cur/lv.need), 22, 11); g.fill();
  // derniers badges
  const last = BADGES.filter(x=>got[x[0]]).sort((a,b)=>got[a[0]]<got[b[0]]?1:-1).slice(0,7);
  if(last.length){ g.font = `64px ${F}`; last.forEach((x,k)=>g.fillText(x[1], 90 + k*130, 1140)); }
  g.font = `600 36px ${F}`; g.fillStyle = "#fff"; g.globalAlpha = .9;
  g.fillText("Apprendre à lire et mémoriser le Coran · sabaq.fr", 80, 1265); g.globalAlpha = 1;
  return new Promise(r=>c.toBlob(r, "image/png"));
}
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x+r, y); g.arcTo(x+w, y, x+w, y+h, r); g.arcTo(x+w, y+h, x, y+h, r); g.arcTo(x, y+h, x, y, r); g.arcTo(x, y, x+w, y, r); g.closePath(); }
async function shareOpen(){
  track("partage-ouvert","Partage (aperçu)");
  sheet(`<h3>Partager ma progression</h3><p class="center mut">Préparation de l'image…</p>`);
  SHARE_BLOB = await shareCard();
  const url = URL.createObjectURL(SHARE_BLOB);
  const canFile = (()=>{ try{ return navigator.canShare?.({files:[new File([SHARE_BLOB], "sabaq.png", {type:"image/png"})]}); }catch(e){ return false; } })();
  sheetSet(`<h3>Partager ma progression</h3><img class="shimg" src="${url}" alt="Ma progression sur Sabaq">
    ${canFile ? `<button class="btn wide" onclick="shareGo()">${ic("share")} Partager</button>` : ""}
    <button class="btn ${canFile?"ghost ":""}wide" onclick="shareSave()">${ic("download")} Enregistrer l'image</button>
    <p class="small mut center">L'image est faite sur ton téléphone : rien n'est envoyé tant que tu ne la partages pas.</p>
    <button class="btn ghost wide" onclick="closeSheet()">Fermer</button>`);
}
async function shareGo(){
  try{ await navigator.share({files:[new File([SHARE_BLOB], "sabaq-progression.png", {type:"image/png"})], text:"J'apprends le Coran avec Sabaq : https://sabaq.fr"}); shareDone(); }
  catch(e){ if(e?.name!=="AbortError") shareSave(); }
}
function shareSave(){
  const a = document.createElement("a"); a.href = URL.createObjectURL(SHARE_BLOB); a.download = `sabaq-progression-${today()}.png`; a.click(); shareDone();
}
function shareDone(){ use("partage"); track("partage","Progression partagée"); if(!(S.stats||{}).share) stat("share"); }
