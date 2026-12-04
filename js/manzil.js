/* ============================================================
   Sabaq — v2.9 : révision « manzil »
   Méthode traditionnelle : sabaq (la nouvelle leçon), sabqî (le récent), manzil (tout l'ancien, par roulement).
   Tout ce qui est mémorisé est partagé en N portions (une par jour, dans l'ordre du Mushaf) : en N jours,
   on a tout relu, même ce que la répétition espacée ne propose pas encore. Les coupures suivent les parties de sourates.
   ============================================================ */
const MZ_DAYS = [[3,"3 jours"],[5,"5 jours"],[7,"7 jours (une semaine)"],[10,"10 jours"],[14,"14 jours"],[30,"30 jours (un mois)"]];
const mzSet = () => (S.manzil ||= {on:true, days:7, start:today(), done:{}});
/* Morceaux mémorisés, dans l'ordre du Mushaf : une partie de sourate (versets appris seulement) */
function mzUnits(){
  const out = [];
  for(let n=1;n<=114;n++) (SURAH_PARTS[n]||[]).forEach(key=>{
    const mem = P(key).refs.filter(isMem);
    if(mem.length) out.push({key, refs:mem, n});
  });
  return out;
}
/* Partage en N jours de longueur proche (en nombre de versets), sans couper un morceau */
function mzSplit(units, N){
  const total = units.reduce((a,u)=>a+u.refs.length, 0), days = Array.from({length:N}, ()=>[]);
  let d = 0, acc = 0;
  units.forEach((u,i)=>{
    if(d < N-1 && days[d].length && acc + u.refs.length/2 > total*(d+1)/N) d++;
    days[d].push(u); acc += u.refs.length;
  });
  return days.filter(x=>x.length);
}
function mzToday(){
  const o = mzSet(), units = mzUnits(); if(!units.length) return null;
  const days = mzSplit(units, Math.min(o.days, units.length)), N = days.length;
  const idx = ((daysBetween(o.start, today()) % N) + N) % N;
  return {idx, N, units:days[idx], refs:days[idx].flatMap(u=>u.refs), done:!!o.done[today()], total:units.reduce((a,u)=>a+u.refs.length,0)};
}
const mzTitle = u => { const p = P(u.key); return p.refs.length===u.refs.length ? p.title : `${p.title} · ${u.refs.length} v.`; };
function mzTask(task){
  if(S.manzil && !S.manzil.on) return "";
  const m = mzToday(); if(!m) return "";
  return task("🔄", `Manzil · jour ${m.idx+1}/${m.N}`, m.done ? "Fait aujourd'hui" : `${m.units.map(mzTitle).slice(0,3).join(", ")}${m.units.length>3?"…":""} · ${m.refs.length} versets`, m.done?"Revoir":"Réviser", "manzilView()", m.done);
}
function manzilView(){
  setTab("quran"); const o = mzSet(), m = mzToday();
  const opt = MZ_DAYS.map(([v,l])=>`<option value="${v}" ${o.days==v?"selected":""}>${l}</option>`).join("");
  $("#app").innerHTML = `${back("go('quran')","Coran")}${largeTitle("Manzil", "Relire tout ce qu'on a appris, par roulement")}
  ${!m ? `<div class="info">Le manzil se remplit avec les versets que tu as mémorisés. Mémorise une première sourate, elle apparaîtra ici.</div>` : `
  <div class="card">
    <div class="sp"><b>Jour ${m.idx+1} sur ${m.N}</b>${m.done?`<span class="pill ok-p">${ic("check")} Fait</span>`:`<span class="pill">${m.refs.length} versets</span>`}</div>
    <p class="small mut" style="margin:4px 0 10px">En ${m.N} jour${m.N>1?"s":""}, tu relis les ${m.total} versets que tu sais.</p>
    ${m.units.map(u=>`<button class="dmrow" onclick="passageView('${u.key}')"><span class="grow"><b>${mzTitle(u)}</b><small>${u.refs[0][1]===u.refs.at(-1)[1]?"verset "+u.refs[0][1]:`versets ${u.refs[0][1]} à ${u.refs.at(-1)[1]}`}</small></span>${ic("chev")}</button>`).join("")}
  </div>
  <div class="row center" style="margin:12px 0">
    <button class="btn ghost" onclick="mzListen()">${ic("speaker")} Tout écouter</button>
    <button class="btn" onclick="mzDone()">${ic("check")} ${m.done?"Déjà fait":"J'ai récité mon manzil"}</button></div>`}
  <div class="group inset">
    <label class="set"><span>Rappel dans « Aujourd'hui »</span><input type="checkbox" ${o.on?"checked":""} onchange="mzSet().on=this.checked;save()"></label>
    <label class="set"><span>Tout relire en</span><select onchange="mzSet().days=+this.value;mzSet().start=today();save();manzilView()">${opt}</select></label>
  </div>
  <p class="foot" style="text-align:left">Comment faire : récite chaque passage de mémoire (touche-le, puis « Réciter » ou « Me tester »), et écoute le récitant là où tu hésites. La répétition espacée te propose en plus ce qui risque de s'oublier ; le manzil garantit que rien n'est laissé de côté.</p>`;
  toTop();
}
function mzListen(){ const m = mzToday(); if(m) playRefs(m.refs); }
function mzDone(){
  const o = mzSet(), m = mzToday(); if(!m) return;
  if(!o.done[today()]){ o.done[today()] = 1; addXP(5 + Math.min(15, Math.round(m.refs.length/10))); sfx("win"); toast("Manzil du jour fait, qu'Allah te le fasse garder"); }
  save(); manzilView();
}
function mzCardHTML(){
  const m = mzToday(); if(!m) return "";
  return `<button class="card errcard" onclick="manzilView()"><span class="tileic" style="--t:#5856d6">${ic("refresh")}</span><span class="grow"><b>Manzil · jour ${m.idx+1}/${m.N}</b><small>${m.done?"Fait aujourd'hui":`${m.refs.length} versets à relire aujourd'hui`} · tout ton acquis en ${m.N} jours</small></span>${m.done?`<span class="okc">${ic("check")}</span>`:ic("chev")}</button>`;
}
