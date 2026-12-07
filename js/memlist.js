/* ============================================================
   Sabaq — v2.18 : « Mes versets » : ce qui est su par cœur, sourate par sourate, et la correction verset par verset.
   On peut dire qu'on ne connaît qu'une partie d'une sourate (par ex. les 2 premiers versets d'al-Baqara) :
   ces versets entrent dans les révisions (manzil) et la mémorisation guidée part de là.
   Tout reste dans S.mem (clé "sourate:verset" → date) : rien de nouveau dans la sauvegarde.
   ============================================================ */
function memSurahCount(n){ let k = 0; for(let a=1; a<=SUR(n).v; a++) if(S.mem[n+":"+a]) k++; return k; }

function memView(){
  setTab("quran"); CURPAGE = null;
  const list = SURAHS.filter(s=>memSurahCount(s.n));
  const nm = memCount(), full = list.filter(s=>memSurahCount(s.n)===s.v).length;
  $("#app").innerHTML = `${back("go('quran')","Coran")}${largeTitle("Mes versets", `${nm} verset${nm>1?"s":""} par cœur · ${full} sourate${full>1?"s":""} complète${full>1?"s":""}`)}
  <p class="small mut">Touche une sourate pour voir ses versets et corriger : tu peux retirer un verset que tu ne sais plus, ou ajouter ceux que tu connais déjà (par exemple seulement le début d'une sourate).</p>
  ${list.length ? `<div class="card slist">${list.map(s=>{ const k = memSurahCount(s.n), r = k/s.v;
    return `<button class="srow ${r===1?"done":"prog"}" onclick="memSurah(${s.n})"><span class="sn">${s.n}</span><span class="grow"><b>${s.name}</b><small>${k===s.v ? `les ${s.v} versets` : `${memRanges(s.n)} · ${k} sur ${s.v}`}</small></span>${statusBadge(r)}</button>`; }).join("")}</div>`
    : `<div class="info">Aucun verset pour l'instant. Mémorise une sourate, ou ajoute ci-dessous celles que tu connais déjà.</div>`}
  <h2 class="sec">Ajouter des versets que je connais</h2>
  <div class="group inset"><label class="set"><span>Sourate</span><select onchange="if(this.value)memSurah(+this.value)"><option value="">Choisir…</option>${SURAHS.map(s=>`<option value="${s.n}">${s.n}. ${s.name}</option>`).join("")}</select></label></div>`;
  toTop();
}
/* « 1-7, 10, 12-15 » : les versets sus, en plages */
function memRanges(n){
  const out = []; let a0 = null;
  for(let a=1; a<=SUR(n).v+1; a++){
    const m = a<=SUR(n).v && S.mem[n+":"+a];
    if(m && a0===null) a0 = a;
    if(!m && a0!==null){ out.push(a0===a-1 ? `${a0}` : `${a0} à ${a-1}`); a0 = null; }
  }
  return out.length > 3 ? `versets ${out.slice(0,3).join(", ")}…` : `verset${out.length>1||/à/.test(out[0]||"")?"s":""} ${out.join(", ")}`;
}
function memSurah(n){
  setTab("quran"); CURPAGE = null;
  const s = SUR(n);
  $("#app").innerHTML = `${back("memView()","Mes versets")}<div class="shead"><div><h2>${s.name}</h2><small class="mut">${s.fr} · ${s.v} versets</small></div><span class="ar sname">${s.ar}</span></div>
  <div class="card">
    <div class="sp"><b id="msum"></b><button class="btn ghost sm" onclick="surahPage(${n})">${ic("quran")} Ouvrir</button></div>
    <p class="small mut" style="margin:6px 0 10px">Touche un numéro pour dire si tu connais ce verset par cœur (vert) ou non.</p>
    <div class="row"><button class="btn ghost sm" onclick="memSetRange(${n},1,${s.v},true)">Je les connais tous</button><button class="btn ghost sm" onclick="ask('Retirer tous les versets de ${esc(s.name).replace(/'/g,"\\'")} ?','Ils ne seront plus dans tes révisions. Tu pourras les remettre ici.','Tout retirer',()=>memSetRange(${n},1,${s.v},false),true)">Aucun</button></div>
    ${s.v>3 ? `<div class="mfirst"><span>Je connais les versets 1 à</span><input id="mupto" type="number" inputmode="numeric" min="1" max="${s.v}" value="${Math.max(1,memSurahCount(n))}"><button class="btn sm" onclick="memUpTo(${n})">OK</button></div>` : ""}
  </div>
  <div class="vgrid" id="vgrid">${Array.from({length:s.v},(_,k)=>`<button id="mv${k+1}" onclick="memToggle(${n},${k+1})">${k+1}</button>`).join("")}</div>
  <div id="mtext"></div>`;
  memPaint(n); toTop();
}
function memPaint(n){
  const v = SUR(n).v, k = memSurahCount(n);
  for(let a=1; a<=v; a++) $("#mv"+a)?.classList.toggle("on", !!S.mem[n+":"+a]);
  const m = $("#msum"); if(m) m.textContent = k===v ? `Les ${v} versets, mâ shâ' Allâh` : `${k} verset${k>1?"s":""} sur ${v}`;
  memText(n);
}
/* Le texte des versets sus, sous la grille (touche un verset pour l'écouter) */
async function memText(n){
  const el = $("#mtext"); if(!el) return;
  const refs = surahRefs(n).filter(isMem);
  if(!refs.length){ el.innerHTML = ""; return; }
  try{ await ensureSurahs([n]); }catch(e){ return; }
  if(!$("#mtext")) return;
  $("#mtext").innerHTML = `<h2 class="sec">Ce que tu sais par cœur</h2>
  <div class="row" style="margin:0 0 8px"><button class="btn ghost sm" onclick='playRefs(${JSON.stringify(refs)},{onVerse:v=>{ $$("#mtext .verse-w").forEach(x=>x.classList.remove("hl")); const e=$("#mt"+v); if(e) e.classList.add("hl"); }})'>${ic("speaker")} Tout écouter</button><button class="btn ghost sm" onclick="stopAudio();$$('#mtext .verse-w').forEach(x=>x.classList.remove('hl'))" aria-label="Pause">${ic("pause")}</button></div>
  <div class="verses mverses">${refs.map((r,k)=>`<div id="mt${k}" class="verse-w" onclick='playRefs([${JSON.stringify(r)}])'><div class="verse ar">${verseShow(r)} <span class="vn">﴿${r[1]}﴾</span></div>${S.set.phon && !isWarsh() ? `<div class="ph">${versePhon(r).join(" ")}</div>` : ""}</div>`).join("")}</div>`;
}
function memToggle(n, a){
  const k = n+":"+a; if(S.mem[k]) delete S.mem[k]; else S.mem[k] = today();
  haptic(); memSync(n); memPaint(n);
}
function memSetRange(n, a, b, on){
  for(let x=a; x<=b; x++){ const k = n+":"+x; if(on){ if(!S.mem[k]) S.mem[k] = today(); } else delete S.mem[k]; }
  haptic(); memSync(n); memPaint(n);
}
function memUpTo(n){
  const v = SUR(n).v, x = Math.min(v, Math.max(0, parseInt($("#mupto").value)||0));
  memSetRange(n, 1, x, true); if(x < v) memSetRange(n, x+1, v, false);
  toast(x ? `Versets 1 à ${x} : par cœur` : "Aucun verset");
}
/* Remet d'accord les passages qui contiennent cette sourate avec les versets sus :
   passage complet → récitation programmée ; passage incomplet → plus marqué « mémorisé », plus de récitation. */
function memSync(n){
  for(const key of Object.keys(PASSAGES)){
    const p = PASSAGES[key]; if(!p.refs.some(r=>r[0]===n)) continue;
    const r = memRatio(p.refs);
    if(r===1){ if(!S.surSrs[key]) S.surSrs[key] = {iv:2, due:addDays(today(),2), last:today()}; }
    else { if(S.hifz[key]?.done) delete S.hifz[key].done; delete S.surSrs[key]; }
  }
  save();
}

/* ============================================================
   v4.3 : « Ce que je connais déjà » en bloc, pour celui qui a mémorisé (ḥâfiẓ, ou plusieurs juz).
   Les sourates choisies entrent dans S.mem (versets sus) : rien de nouveau dans la sauvegarde.
   Les récitations sont étalées sur 4 semaines pour ne pas tout faire revenir le même jour ;
   le manzil fait relire le tout par roulement.
   ============================================================ */
const BULK_SETS = [["Juz ʿAmma",78,114],["Juz 29",67,77],["Juz 28",58,66],["Tout le Coran",1,114]];
let BULK = null, BULK_FROM = "quran";
const bulkFull = n => memSurahCount(n) === SUR(n).v;
function bulkKnownView(from){
  if(from) BULK_FROM = from;
  setTab(BULK_FROM === "welcome" ? "today" : "quran"); CURPAGE = null;
  BULK ||= new Set();
  const md = S.manzil?.days || 7;
  $("#app").innerHTML = `${BULK_FROM === "welcome" ? back("bulkBack()","Accueil") : back("go('quran')","Coran")}${largeTitle("Ce que je connais par cœur", "", "", true)}
  <p class="small mut">Ajoute d'un coup les sourates que tu sais déjà. Sabaq te les fera réciter de mémoire de temps en temps, et le manzil te fera tout relire par roulement. Tu pourras retirer un verset plus tard dans « Mes versets ».</p>
  <div class="bkchips">${BULK_SETS.map(([l,a,b])=>`<button class="chip" onclick="bulkRange(${a},${b})">${l}</button>`).join("")}</div>
  <div class="card slist bklist">${SURAHS.map(s=>{ const full = bulkFull(s.n);
    return `<label class="srow bkrow${full?" done":""}"><span class="sn">${s.n}</span><span class="grow"><b>${s.name}</b><small>${full ? "déjà dans tes versets" : `${s.v} versets`}</small></span><input type="checkbox" data-n="${s.n}" ${full||BULK.has(s.n)?"checked":""} ${full?"disabled":""} onchange="bulkTog(${s.n},this.checked)" aria-label="${s.name}"></label>`; }).join("")}</div>
  <div class="group inset"><label class="set"><span>Tout relire en</span><select onchange="mzSet().days=+this.value;save()">${MZ_DAYS.map(([v,l])=>`<option value="${v}" ${md==v?"selected":""}>${l}</option>`).join("")}</select></label></div>
  <div class="bkbar"><button class="btn wide" id="bkgo" onclick="bulkSave()"></button></div>`;
  bulkCount(); toTop();
}
function bulkBack(){ S.onboarded = S.reads = S.unlockAll = false; todayView(); }
function bulkTog(n, on){ if(on) BULK.add(n); else BULK.delete(n); bulkCount(); }
function bulkRange(a, b){
  const ns = []; for(let n=a; n<=b; n++) if(!bulkFull(n)) ns.push(n);
  const all = ns.every(n=>BULK.has(n));
  ns.forEach(n => { if(all) BULK.delete(n); else BULK.add(n); });
  $$(".bklist input").forEach(x => { if(!x.disabled) x.checked = BULK.has(+x.dataset.n); });
  haptic(); bulkCount();
}
function bulkCount(){
  const b = $("#bkgo"); if(!b) return;
  const k = BULK.size, v = [...BULK].reduce((a,n)=>a+SUR(n).v, 0);
  b.disabled = !k;
  b.textContent = k ? `Ajouter ${k} sourate${k>1?"s":""} · ${v} versets` : "Choisis tes sourates";
}
function bulkSave(){
  if(!BULK?.size) return;
  const t = today(), ns = [...BULK].sort((a,b)=>a-b);
  ns.forEach(n => { for(let a=1; a<=SUR(n).v; a++) S.mem[n+":"+a] ||= t; });
  let k = 0;
  for(const key of Object.keys(PASSAGES)){
    const p = PASSAGES[key]; if(key[0] !== "S" || !p.refs.some(r=>BULK.has(r[0])) || memRatio(p.refs) !== 1) continue;
    if(!S.surSrs[key]) S.surSrs[key] = {iv:7, due:addDays(t, 2 + (k++ % 28)), last:t};
  }
  const o = mzSet(); o.on = true; if(!o.start) o.start = t;
  S.onboarded = true; save(); sfx("ok");
  const n = ns.length; BULK = null;
  S.set.qtab = "apprendre"; go("quran");
  sheet(`<div class="sheetok">${ic("check")}</div><h3>${n} sourate${n>1?"s":""} ajoutée${n>1?"s":""}</h3><p class="mut">Ta révision du jour (manzil) est prête dans Aujourd'hui. Les récitations reviendront petit à petit, sur environ quatre semaines.</p><button class="btn wide" onclick="closeSheet();go('today')">Voir ma révision du jour</button><button class="btn ghost wide" onclick="closeSheet()">Rester ici</button>`);
}
