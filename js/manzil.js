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
/* Partage en N jours de longueur proche (en nombre de versets), sans couper une portion */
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
const mzTitle = u => SUR(u.n).name;
const mzShort = u => P(u.key).refs.length===u.refs.length && SURAH_PARTS[u.n].length===1 ? SUR(u.n).name : `${SUR(u.n).name} ${u.refs[0][1]}–${u.refs.at(-1)[1]}`;
function mzTask(task){
  if(S.manzil && !S.manzil.on) return "";
  const m = mzToday(); if(!m) return "";
  return task("🔄", `Manzil · jour ${m.idx+1}/${m.N}`, m.done ? "Fait aujourd'hui" : `${m.units.map(mzShort).slice(0,3).join(", ")}${m.units.length>3?"…":""} · ${m.refs.length} versets`, m.done?"Revoir":"Réviser", "manzilView()", m.done);
}
/* v2.20 : le manzil se récite portion par portion, en plein écran, uniquement les versets sus
   (si on ne connaît que les versets 60 à 70 d'al-Baqara, on ne récite que ceux-là). Pour chaque portion :
   texte caché, indices, écoute du récitant, vérification au micro, puis « Oublié / Hésitant / Parfait ».
   La progression du jour est gardée : on peut s'arrêter et reprendre. */
const mzRun = () => { const o = mzSet(); if(o.run?.d !== today()) o.run = {d:today(), q:{}}; return o.run; };
const mzQ = u => mzRun().q[u.key];
const mzSub = u => u.refs[0][1]===u.refs.at(-1)[1] ? "verset "+u.refs[0][1] : `versets ${u.refs[0][1]} à ${u.refs.at(-1)[1]}`;
const mzMark = q => q==null ? "" : `<span class="mzq q${q}">${q===2?ic("check"):q===1?"~":"!"}</span>`;
function manzilView(){ mzTok++;
  setTab("quran"); CURPAGE = null; document.body.classList.remove("in-session");
  const o = mzSet(), m = mzToday();
  const opt = MZ_DAYS.map(([v,l])=>`<option value="${v}" ${o.days==v?"selected":""}>${l}</option>`).join("");
  let body = `<div class="info">Le manzil se remplit avec les versets que tu as mémorisés. Mémorise une sourate (ou indique ceux que tu connais dans « Mes versets »), ils apparaîtront ici.</div>`;
  if(m){
    const nd = m.units.filter(u=>mzQ(u)!=null).length, nx = m.units.findIndex(u=>mzQ(u)==null);
    body = `<div class="card">
    <div class="sp"><b>Jour ${m.idx+1} sur ${m.N}</b>${m.done?`<span class="pill ok-p">${ic("check")} Fait</span>`:`<span class="pill">${m.refs.length} verset${m.refs.length>1?"s":""}</span>`}</div>
    <p class="small mut" style="margin:4px 0 8px">Aujourd'hui, ${m.units.length} portion${m.units.length>1?"s":""} à réciter de mémoire. En ${m.N} jour${m.N>1?"s":""}, tu repasses sur les ${m.total} versets que tu sais.</p>
    ${nd && nx>=0 ? `<div class="bar thin"><i style="width:${nd/m.units.length*100}%"></i></div>` : ""}
    <div class="mzlist">${m.units.map((u,i)=>`<button class="dmrow" onclick="mzStep(${i})"><span class="grow"><b>${mzTitle(u)}</b><small>${mzSub(u)}</small></span>${mzMark(mzQ(u))}${ic("chev")}</button>`).join("")}</div>
    <button class="btn wide big" onclick="mzStep(${nx<0?0:nx})">${ic(nx<0?"refresh":"play")} ${nx<0 ? "Réciter à nouveau" : nd ? `Continuer · portion ${nx+1} sur ${m.units.length}` : "Réciter mon manzil"}</button>
    </div>
    <h3 class="sec">Autres façons de le faire</h3>
    <div class="group inset">
      <button class="set link" onclick="mzListen()"><span>${ic("speaker")} Écouter tout le manzil du jour</span></button>
      ${m.done ? "" : `<button class="set link" onclick="mzDone()"><span>${ic("check")} Je l'ai déjà récité (prière, avec quelqu'un…)</span></button>`}
    </div>
    <p class="small mut" style="margin:0 4px 14px">« Écouter tout » : le récitant lit à la suite tous les versets du jour (en voiture, en marchant). Ça entretient l'oreille, mais réciter soi-même reste le cœur du manzil.</p>`;
  }
  $("#app").innerHTML = `${back("go('quran')","Coran")}${largeTitle("Manzil", "Relire tout ce qu'on a appris, par roulement")}${body}
  <div class="group inset">
    <label class="set"><span>Rappel dans « Aujourd'hui »</span><input type="checkbox" ${o.on?"checked":""} onchange="mzSet().on=this.checked;save()"></label>
    <label class="set"><span>Tout relire en</span><select onchange="mzSet().days=+this.value;mzSet().start=today();save();manzilView()">${opt}</select></label>
  </div>
  <p class="foot" style="text-align:left">Le manzil, c'est la révision de l'ancien par roulement : chaque jour une portion, pour que rien ne soit laissé de côté. Une portion « Oubliée » revient aussi dans tes récitations dès demain.</p>`;
  toTop();
}
/* Une portion du manzil, en plein écran */
let mzTok = 0;
async function mzStep(i){ const tk = ++mzTok;
  const m = mzToday(); if(!m) return manzilView();
  const u = m.units[i]; if(!u) return mzEnd();
  if(NOW) miniClose(); stopAudio();
  try{ await ensureSurahs(surahsOf(u.refs)); }catch(e){ return toast("Texte introuvable"); }
  if(tk !== mzTok) return;                    // entre-temps, on a quitté ou changé de portion
  document.body.classList.add("in-session"); setTab("quran"); CURPAGE = null;
  const nd = m.units.filter(x=>mzQ(x)!=null).length, q = mzQ(u);
  $("#app").innerHTML = `<div class="session">${fullTop("hintLvl=0;phonHint=false;manzilView()", `Manzil · portion ${i+1} sur ${m.units.length}`, nd/m.units.length*100)}
  <div class="card"><div class="sp"><h3 style="margin:0">${mzTitle(u)}</h3>${mzMark(q)}</div><p class="mut small" style="margin:4px 0 10px">${mzSub(u)} · récite de mémoire, à voix haute. Bloqué ? Touche un mot caché pour le dévoiler, ou un verset pour l'entendre.</p>
    <button class="btn wide mic" onclick="mzCheck(${i})">${ic("mic")} Vérifier ma récitation au micro</button>
    ${hintBtns(`mzStep(${i})`)}
    <div class="row center"><button class="btn ghost sm" onclick='playRefs(${JSON.stringify(u.refs)},{onVerse:hlVerse})'>${ic("speaker")} Écouter cette portion</button><button class="btn ghost sm" onclick="stopAudio()" aria-label="Pause">${ic("pause")}</button></div></div>
  <div id="mzbox"><div class="verses">${u.refs.map((r,k)=>`<div id="v${k}" class="verse-w" onclick='playRefs([${JSON.stringify(r)}])'><div class="verse ar">${maskVerse(verseText(r),hintLvl)} <span class="vn">﴿${r[1]}﴾</span></div>${phonHint?`<div class="ph">${versePhon(r).join(" ")}</div>`:""}</div>`).join("")}</div></div>
  <div class="card center" id="mzrate"><p id="mzsum"><b>Comment ça s'est passé ?</b></p><div class="rate">
    <button class="btn red" onclick="mzRate(${i},0)">Oublié<small>à revoir demain</small></button>
    <button class="btn amber" onclick="mzRate(${i},1)">Hésitant<small>quelques blocages</small></button>
    <button class="btn" onclick="mzRate(${i},2)">Parfait<small>sans aide</small></button></div>
    <div class="row center" style="margin-top:10px">${i>0?`<button class="btn ghost sm" onclick="hintLvl=0;phonHint=false;mzStep(${i-1})">‹ Précédent</button>`:""}${i<m.units.length-1?`<button class="btn ghost sm" onclick="hintLvl=0;phonHint=false;mzStep(${i+1})">Passer ›</button>`:""}</div></div></div>`;
  toTop(); tlPreload();
}
function mzCheck(i){
  const u = mzToday()?.units[i]; if(!u) return;
  tlStart(u.refs, $("#mzbox"), {
    onCancel: () => mzStep(i),
    onDone: r => {
      const g = tlGrade(r), sum = $("#mzsum");
      if(sum) sum.innerHTML = `<b>${tlSummary(r)}</b><br><small class="mut">Note proposée : <b>${["Oublié","Hésitant","Parfait"][g]}</b>. Tu peux la changer.</small>`;
      $$("#mzrate .rate .btn").forEach((b,k)=>b.classList.toggle("sugg", k===g));
      $("#mzrate")?.scrollIntoView({block:"center", behavior:"smooth"});
      if(g===2){ sfx("win"); confetti(); } else sfx(g===1?"ok":"ko");
    }});
}
function mzRate(i, q){
  const m = mzToday(); if(!m) return manzilView();
  const u = m.units[i]; stopAudio(); hintLvl = 0; phonHint = false;
  mzRun().q[u.key] = q;
  if(q===0 && S.surSrs[u.key]) Object.assign(S.surSrs[u.key], {iv:1, due:addDays(today(),1)});   // oublié : revient dans les récitations demain
  save(); sfx(q===0?"ko":"ok");
  const nx = m.units.findIndex((x,k)=>k>i && mzQ(x)==null), any = m.units.findIndex(x=>mzQ(x)==null);
  if(nx>=0) mzStep(nx); else if(any>=0) mzStep(any); else mzEnd();
}
function mzEnd(){ mzTok++;
  const m = mzToday(); if(!m) return manzilView();
  const o = mzSet(), first = !o.done[today()];
  if(first){ o.done[today()] = 1; addXP(5 + Math.min(15, Math.round(m.refs.length/10))); confetti(); sfx("win"); save(); }
  const weak = m.units.map((u,i)=>[u,i]).filter(([u])=>mzQ(u)!=null && mzQ(u)<2);
  $("#app").innerHTML = `<div class="session">${fullTop("manzilView()", "Manzil du jour", 100)}<div class="card center"><div class="stars">${ic("trophy","on")}</div><h2>Manzil du jour terminé</h2>
    <p class="mut">${m.refs.length} verset${m.refs.length>1?"s":""} récité${m.refs.length>1?"s":""}, qu'Allah te les fasse garder.</p></div>
    ${weak.length ? `<h3 class="sec">À retravailler</h3><div class="card mzlist">${weak.map(([u,i])=>`<button class="dmrow" onclick="mzStep(${i})"><span class="grow"><b>${mzTitle(u)}</b><small>${mzSub(u)} · ${mzQ(u)===0?"oublié":"hésitant"}</small></span>${mzMark(mzQ(u))}${ic("chev")}</button>`).join("")}</div>
      <p class="small mut" style="margin:0 4px 12px">Réécoute-les, puis récite-les à nouveau.${weak.some(([u])=>mzQ(u)===0)?" Les passages oubliés reviennent aussi demain dans tes récitations.":""}</p>` : ""}
    <button class="btn wide" onclick="manzilView()">Terminer</button></div>`;
  toTop();
}
function mzListen(){ const m = mzToday(); if(!m) return; playRefs(m.refs); toast("Le récitant lit les versets du jour"); }
function mzDone(){
  const o = mzSet(), m = mzToday(); if(!m) return;
  if(!o.done[today()]){ o.done[today()] = 1; addXP(5 + Math.min(15, Math.round(m.refs.length/10))); sfx("win"); toast("Manzil du jour fait, qu'Allah te le fasse garder"); }
  save(); manzilView();
}
function mzCardHTML(){
  const m = mzToday(); if(!m) return "";
  return `<button class="card errcard" onclick="manzilView()"><span class="tileic" style="--t:#5856d6">${ic("refresh")}</span><span class="grow"><b>Manzil · jour ${m.idx+1}/${m.N}</b><small>${m.done?"Fait aujourd'hui":`${m.refs.length} versets à relire aujourd'hui`} · tout ton acquis en ${m.N} jours</small></span>${m.done?`<span class="okc">${ic("check")}</span>`:ic("chev")}</button>`;
}
