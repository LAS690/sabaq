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
  <h3 class="sec">Ajouter des versets que je connais</h3>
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
  $("#mtext").innerHTML = `<h3 class="sec">Ce que tu sais par cœur</h3>
  <div class="row" style="margin:0 0 8px"><button class="btn ghost sm" onclick='playRefs(${JSON.stringify(refs)},{onVerse:v=>{ $$("#mtext .verse-w").forEach(x=>x.classList.remove("hl")); const e=$("#mt"+v); if(e) e.classList.add("hl"); }})'>${ic("speaker")} Tout écouter</button><button class="btn ghost sm" onclick="stopAudio();$$('#mtext .verse-w').forEach(x=>x.classList.remove('hl'))" aria-label="Arrêter">${ic("stop")}</button></div>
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
