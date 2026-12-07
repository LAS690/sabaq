/* ============================================================
   Sabaq — v2.9 : statistiques de régularité
   Calendrier des 6 derniers mois (une case par jour, plus foncée quand l'objectif est atteint),
   séries, adhkâr du matin et du soir, lecture et manzil sur 30 jours. Tout est calculé sur l'appareil.
   ============================================================ */
function bestStreak(){
  const ds = Object.keys(S.days).filter(d=>S.days[d]>0).concat(Object.keys(S.frozen||{})).sort();
  let best = 0, cur = 0, prev = null;
  uniq(ds).sort().forEach(d=>{ cur = prev && daysBetween(prev, d)===1 ? cur+1 : 1; best = Math.max(best, cur); prev = d; });
  return Math.max(best, streak());
}
function statsView(){
  setTab("me");
  const W = 26, end = today(), dow = (new Date(end+"T12:00").getDay()+6)%7;           // semaine du lundi au dimanche
  const start = addDays(end, -(W-1)*7 - dow);
  const lvl = d => { const x = S.days[d]||0; return !x ? (S.frozen?.[d] ? "frz" : "") : x >= S.goal ? "l3" : x >= S.goal/2 ? "l2" : "l1"; };
  let cells = "", months = "";
  for(let w=0; w<W; w++){
    const d0 = addDays(start, w*7), m = new Date(d0+"T12:00");
    if(m.getDate() <= 7) months += `<span style="grid-column:${w+1}">${m.toLocaleDateString("fr-FR",{month:"short"}).replace(".","")}</span>`;
    for(let k=0;k<7;k++){ const d = addDays(d0,k); if(d>end) continue;
      cells += `<i class="${lvl(d)}${d===end?" now":""}" style="grid-column:${w+1};grid-row:${k+1}" title="${d} · ${S.days[d]||0} XP"></i>`; }
  }
  const last = Array.from({length:30},(_,k)=>addDays(end,-k));
  const act = last.filter(d=>active(d)).length, ad = S.adhkar||{};
  const nM = last.filter(d=>ad[d]?.matin).length, nS = last.filter(d=>ad[d]?.soir).length, nC = last.filter(d=>ad[d]?.coucher).length;
  const pages = last.reduce((a,d)=>a+(S.read.days[d]||[]).length, 0), mz = last.filter(d=>S.manzil?.done?.[d]).length;
  const wd = [0,0,0,0,0,0,0]; Object.keys(S.days).forEach(d=>{ if(S.days[d]>0) wd[(new Date(d+"T12:00").getDay()+6)%7]++; });
  const wmx = Math.max(1, ...wd);
  const bar = (n, of, c) => `<div class="bar thin"><i style="width:${Math.round(n/of*100)}%;${c?`background:${c}`:""}"></i></div>`;
  $("#app").innerHTML = `${back("go('me')","Moi")}${largeTitle("Régularité", "Ton rythme")}
  <p class="small mut" style="margin:-4px 2px 12px">« L'acte le plus aimé d'Allah est le plus régulier, même s'il est petit. » (al-Bukhârî 6464 ; Muslim 783)</p>
  <div class="card"><div class="kpis k3"><div><b>${streak()}</b><small>jours d'affilée</small></div><div><b>${bestStreak()}</b><small>meilleure série</small></div><div><b>${act}/30</b><small>jours actifs</small></div></div></div>
  <h2 class="sec">6 derniers mois</h2>
  <div class="card heat"><div class="hmonths">${months}</div><div class="hgrid">${cells}</div>
    <div class="hleg"><small class="mut">Moins</small><i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><small class="mut">Objectif atteint</small><i class="frz"></i><small class="mut">gel</small></div></div>
  <h2 class="sec">Sur 30 jours</h2>
  <div class="card stl">
    <div class="sp"><span>🌅 Adhkâr du matin</span><b>${nM} / 30</b></div>${bar(nM,30,"#ff9500")}
    <div class="sp"><span>🌇 Adhkâr du soir</span><b>${nS} / 30</b></div>${bar(nS,30,"#5856d6")}
    <div class="sp"><span>🌙 Avant de dormir</span><b>${nC} / 30</b></div>${bar(nC,30,"#007aff")}
    <div class="sp"><span>🔄 Manzil récité</span><b>${mz} / 30</b></div>${bar(mz,30,"#34c759")}
    <div class="sp"><span>📖 Pages du Coran lues</span><b>${pages}</b></div>
  </div>
  <h2 class="sec">Tes jours les plus réguliers</h2>
  <div class="card"><div class="chart wk">${["L","M","M","J","V","S","D"].map((l,k)=>`<div title="${wd[k]} jours"><i style="height:${wd[k]/wmx*100}%" class="${wd[k]===wmx?"full":""}"></i><small>${l}</small></div>`).join("")}</div></div>
  <button class="btn ghost wide" onclick="remindView()">${ic("calendar")} Régler mes rappels</button>`;
  toTop();
}
