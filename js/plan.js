/* ============================================================
   Sabaq — v2.6
   1. Plan de mémorisation : un objectif (Juz ʿAmma, un juz, une sourate, tout le Coran) et une date
      → chaque jour, les nouveaux versets à apprendre ; le rythme se recalcule seul si on prend de l'avance
      ou du retard. Les versets du jour sont fixés le matin (ils ne bougent pas pendant qu'on apprend).
   2. Carte des juz : les 30 juz, puis les sourates d'un juz en tuiles colorées selon la mémorisation.
   ============================================================ */

/* ---------- Où en est un verset ---------- */
function refKey(ref){                 // passage « par sourate » qui contient ce verset, et sa position
  const key = SURAH_PARTS[ref[0]].find(k=>{ const r = P(k).refs; return ref[1] >= r[0][1] && ref[1] <= r.at(-1)[1]; });
  return {key, i: ref[1] - P(key).refs[0][1]};
}
function verseLearned(ref){           // mémorisé, ou déjà récité sans regarder dans le pas-à-pas
  if(isMem(ref)) return true;
  const {key, i} = refKey(ref), st = S.hifz[key]?.st;
  return !!st && (st["h"+i]||0) >= S.set.r2;
}

/* ---------- Objectifs possibles ---------- */
const juzRefs = j => refsBetween(META.juz[j-1], META.juz[j]||null);
function planScope(sc, order){
  // renvoie les versets dans l'ordre d'apprentissage
  const [t, n] = sc.split(":");
  let refs = t==="juz" ? juzRefs(+n) : t==="surah" ? surahRefs(+n) : t==="all" ? juzRefs(1).concat(...Array.from({length:29},(_,k)=>juzRefs(k+2))) : juzRefs(30);
  if(order==="end"){                  // de la fin vers le début, sourate par sourate (An-Nâs, Al-Falaq…)
    const by = []; refs.forEach(r=>{ const g = by.at(-1); g && g[0][0]===r[0] ? g.push(r) : by.push([r]); });
    refs = by.reverse().flat();
  }
  return refs;
}
const planName = sc => { const [t,n] = sc.split(":"); return t==="juz" ? (+n===30 ? "Juz ʿAmma" : +n===29 ? "Juz Tabâraka" : "Juz "+n) : t==="surah" ? "Sourate "+SUR(+n).name : t==="all" ? "Tout le Coran" : "Juz ʿAmma"; };

/* ---------- Calcul du plan ---------- */
function planStats(){
  const p = S.plan; if(!p) return null;
  const refs = planScope(p.scope, p.order), left = refs.filter(r=>!verseLearned(r)), total = refs.length, done = total - left.length;
  const daysLeft = Math.max(1, daysBetween(today(), p.end) + 1), span = Math.max(1, daysBetween(p.start, p.end) + 1);
  const elapsed = Math.min(span, Math.max(0, daysBetween(p.start, today())));
  const expected = Math.round(p.base + (total - p.base) * elapsed / span);     // versets attendus au début de cette journée
  // versets du jour : calculés une fois par jour
  if(!p.day || p.day.d !== today()){
    const per = Math.ceil(left.length / daysLeft);
    p.day = {d: today(), refs: left.slice(0, per).map(rk)}; save();
  }
  const dayRefs = p.day.refs.map(k=>k.split(":").map(Number)), dayDone = dayRefs.filter(verseLearned).length;
  return {refs, total, done, left: left.length, nextRef: left[0], daysLeft, per: p.day.refs.length, dayRefs, dayDone, diff: done - expected, finished: !left.length, late: today() > p.end};
}
/* passage à ouvrir pour les versets du jour (le premier pas encore appris) */
function planNextKey(st){ const r = st.dayRefs.find(x=>!verseLearned(x)) || st.dayRefs[0]; return r ? refKey(r).key : null; }
const planRange = refs => { if(!refs.length) return ""; const s = refs[0][0], same = refs.every(r=>r[0]===s);
  return same ? `${SUR(s).name} ${refs[0][1]}${refs.length>1?"–"+refs.at(-1)[1]:""}` : refs.map(r=>SUR(r[0]).name).filter((x,i,a)=>a.indexOf(x)===i).join(", "); };

/* Carte « Mon plan » (onglet Coran) et tâche du jour (Aujourd'hui) */
function planCardHTML(){
  if(!S.plan) return `<button class="card plancta" onclick="planSetup()"><span class="tileic" style="--t:#5856d6">${ic("calendar")}</span><span class="grow"><b>Créer mon plan de mémorisation</b><small>Un objectif, une date : l'app te donne chaque jour les versets à apprendre</small></span></button>`;
  const st = planStats();
  if(st.finished) return `<div class="card plan"><div class="sp"><b>${ic("trophy")} ${planName(S.plan.scope)} : objectif atteint !</b></div><p class="small">Mâ shâ' Allâh. Continue les révisions pour le garder.</p><div class="row"><button class="btn sm" onclick="planSetup()">Nouveau plan</button></div></div>`;
  const pace = st.late ? `<span class="pill ko-p">Date dépassée</span>` : st.diff >= 1 ? `<span class="pill ok-p">En avance de ${st.diff} v.</span>` : st.diff <= -1 ? `<span class="pill warn-p">En retard de ${-st.diff} v.</span>` : `<span class="pill ok-p">Dans les temps</span>`;
  const dayOk = st.dayDone >= st.per;
  return `<div class="card plan">
    <div class="sp"><b>${planName(S.plan.scope)}</b>${pace}</div>
    <small class="mut">${st.done} / ${st.total} versets · objectif le ${fmtLong(S.plan.end)} · ${st.daysLeft} jour${st.daysLeft>1?"s":""}</small>
    <div class="bar"><i style="width:${st.done/st.total*100}%"></i></div>
    <div class="planday ${dayOk?"ok":""}"><span class="grow"><b>${dayOk ? `${ic("check")} Versets du jour appris` : `Aujourd'hui : ${st.per} verset${st.per>1?"s":""}`}</b><small>${planRange(st.dayRefs)} · ${st.dayDone}/${st.per}</small></span>
      ${dayOk ? `<button class="btn ghost sm" onclick="memoMode('${refKey(st.nextRef).key}')">Prendre de l'avance</button>` : `<button class="btn sm" onclick="memoMode('${planNextKey(st)}')">Apprendre</button>`}</div>
    <div class="row"><button class="btn ghost sm" onclick="planSetup()">Modifier</button><button class="btn ghost sm" onclick="juzMap(${juzOf(st.refs[0])})">${ic("grid")} Carte du juz</button></div>
  </div>`;
}
function planTask(task){
  if(!S.plan) return "";
  const st = planStats(); if(st.finished) return "";
  const ok = st.dayDone >= st.per;
  return task("🧠", `Plan · ${planName(S.plan.scope)}`, ok ? `Versets du jour appris (${planRange(st.dayRefs)})` : `${st.per} verset${st.per>1?"s":""} à apprendre : ${planRange(st.dayRefs)} · ${st.dayDone}/${st.per}`, ok ? "" : "Apprendre", `memoMode('${planNextKey(st)}')`, ok);
}
const fmtLong = d => new Date(d+"T12:00:00").toLocaleDateString("fr-FR", {day:"numeric", month:"long", year: d.slice(0,4)===today().slice(0,4) ? undefined : "numeric"});

/* ---------- Création / modification du plan ---------- */
let PS = null;
function planSetup(){
  setTab("quran");
  const p = S.plan;
  PS = {scope: p?.scope || "juz:30", order: p?.order || "end", mode: "per", per: 3, end: p?.end || addDays(today(), 90)};
  if(p) PS.mode = "date";
  planSetupDraw(); toTop();
}
function planSetupDraw(){
  const [t, n] = PS.scope.split(":"), refs = planScope(PS.scope, PS.order), left = refs.filter(r=>!verseLearned(r)).length;
  const per = PS.mode==="per" ? PS.per : Math.ceil(left / Math.max(1, daysBetween(today(), PS.end) + 1));
  const days = PS.mode==="per" ? Math.ceil(left / PS.per) : Math.max(1, daysBetween(today(), PS.end) + 1);
  const end = PS.mode==="per" ? addDays(today(), Math.max(0, days-1)) : PS.end;
  const multi = t!=="surah";
  const chip = (v, l) => `<button class="${PS.scope===v || (v==="juz:x" && t==="juz" && !["29","30"].includes(n)) || (v==="surah:x" && t==="surah") ? "on" : ""}" onclick="planPick('${v}')">${l}</button>`;
  $("#app").innerHTML = `${back("go('quran')","Coran")}${largeTitle("Mon plan", "Mémoriser à un rythme régulier")}
  <h3 class="sec">Que veux-tu mémoriser ?</h3>
  <div class="seg wrap">${chip("juz:30","Juz ʿAmma")}${chip("juz:29","Juz Tabâraka")}${chip("juz:x","Un juz")}${chip("surah:x","Une sourate")}${chip("all","Tout le Coran")}</div>
  ${t==="juz" && !["29","30"].includes(n) ? `<div class="group inset"><label class="set"><span>Juz</span><select onchange="PS.scope='juz:'+this.value;planSetupDraw()">${Array.from({length:30},(_,k)=>`<option value="${k+1}" ${+n===k+1?"selected":""}>Juz ${k+1} · ${SUR(META.juz[k][0]).name} ${META.juz[k][1]}</option>`).join("")}</select></label></div>` : ""}
  ${t==="surah" ? `<div class="group inset"><label class="set"><span>Sourate</span><select onchange="PS.scope='surah:'+this.value;planSetupDraw()">${SURAHS.map(s=>`<option value="${s.n}" ${+n===s.n?"selected":""}>${s.n}. ${s.name} (${s.v} v.)</option>`).join("")}</select></label></div>` : ""}
  ${multi ? `<h3 class="sec">Dans quel ordre ?</h3><div class="seg">${[["end","Des plus courtes (fin du Mushaf)"],["start","Dans l'ordre du Mushaf"]].map(([k,l])=>`<button class="${PS.order===k?"on":""}" onclick="PS.order='${k}';planSetupDraw()">${l}</button>`).join("")}</div>` : ""}
  <h3 class="sec">À quel rythme ?</h3>
  <div class="seg">${[["per","Versets par jour"],["date","Date à atteindre"]].map(([k,l])=>`<button class="${PS.mode===k?"on":""}" onclick="PS.mode='${k}';planSetupDraw()">${l}</button>`).join("")}</div>
  <div class="group inset">${PS.mode==="per"
    ? `<label class="set"><span>Chaque jour</span><select onchange="PS.per=+this.value;planSetupDraw()">${[1,2,3,4,5,7,10,15,20].map(x=>`<option value="${x}" ${PS.per===x?"selected":""}>${x} verset${x>1?"s":""}</option>`).join("")}</select></label>`
    : `<label class="set"><span>Objectif le</span><input type="date" min="${addDays(today(),1)}" value="${PS.end}" onchange="if(this.value){PS.end=this.value;planSetupDraw()}"></label>`}</div>
  <div class="card plansum">${left ? `<b>${left} verset${left>1?"s":""} à apprendre</b> sur ${refs.length}<br>soit <b>${per} verset${per>1?"s":""} par jour</b> jusqu'au <b>${fmtLong(end)}</b> (${days} jour${days>1?"s":""})${per>10?`<p class="small warn">C'est beaucoup : 3 à 5 versets bien ancrés par jour valent mieux qu'un grand nombre vite oubliés.</p>`:""}` : `<b>Tout est déjà mémorisé ici</b>, mâ shâ' Allâh. Choisis un autre objectif.`}</div>
  <p class="small mut">Les révisions continuent à côté (onglet Coran › À réciter aujourd'hui) : c'est ce qui garde les sourates en mémoire. Si tu prends du retard, les versets restants sont répartis sur les jours qui restent.</p>
  <button class="btn wide big" ${left?"":"disabled"} onclick="planSave('${end}')">${S.plan ? "Mettre à jour mon plan" : "Commencer ce plan"}</button>
  ${S.plan ? `<button class="btn ghost wide" onclick="ask('Arrêter ce plan ?','Tes versets mémorisés restent mémorisés.','Arrêter le plan',()=>{S.plan=null;save();go('quran')},true)">Arrêter le plan</button>` : ""}`;
}
function planPick(v){
  if(v==="juz:x") v = "juz:" + (PS.scope.startsWith("juz:") && !["juz:29","juz:30"].includes(PS.scope) ? PS.scope.split(":")[1] : "1");
  if(v==="surah:x") v = "surah:" + (PS.scope.startsWith("surah:") ? PS.scope.split(":")[1] : "67");
  if(v==="all") v = "all:1";
  PS.scope = v; planSetupDraw();
}
async function planSave(end){
  const refs = planScope(PS.scope, PS.order);
  S.plan = {scope: PS.scope, order: PS.order, start: today(), end, base: refs.filter(verseLearned).length};
  save(); await ensureSurahs(uniq(refs.slice(0,40).map(r=>r[0]))); haptic(); toast("Plan enregistré : les versets du jour sont dans « Aujourd'hui »"); go("quran");
}

/* ---------- Carte des juz ---------- */
function surahLevel(n, refs){         // refs : les versets de la sourate dans ce juz
  const r = memRatio(refs), keys = SURAH_PARTS[n].filter(k=>P(k).refs.some(x=>refs.some(y=>y[1]===x[1])));
  const learning = refs.some(verseLearned);
  if(r===1){
    const srs = keys.map(k=>S.surSrs[k]).filter(Boolean);
    if(srs.some(x=>x.due<=today())) return ["due", "À réviser"];
    if(srs.length && srs.every(x=>x.iv>=30)) return ["solid", "Solide"];
    return ["mem", "Mémorisée"];
  }
  if(r>0 || learning) return ["prog", `${Math.round(Math.max(r, refs.filter(verseLearned).length/refs.length)*100)} %`];
  return ["", ""];
}
const MAP_LEGEND = `<div class="maplg"><span><i class="lv-"></i>À apprendre</span><span><i class="lv-prog"></i>En cours</span><span><i class="lv-mem"></i>Mémorisée</span><span><i class="lv-due"></i>À réviser</span><span><i class="lv-solid"></i>Solide</span></div>`;
function juzMap(j){
  setTab("quran"); document.body.classList.remove("in-session");
  if(!j){                              // vue d'ensemble : les 30 juz
    $("#app").innerHTML = `${back("go('quran')","Coran")}${largeTitle("Carte du Coran", "Les 30 juz · touche un juz")}
    <div class="jzgrid">${Array.from({length:30},(_,k)=>k+1).map(n=>{ const r = juzRatio(n);
      return `<button class="jz ${r===1?"lv-mem":r>0?"lv-prog":""}" style="--p:${Math.round(r*100)}%" onclick="juzMap(${n})"><b>${n}</b><small>${r>0&&r<1?Math.round(r*100)+" %":r===1?ic("check"):SUR(META.juz[n-1][0]).name.replace(/^(Al-|An-|Ar-|As-|At-|Az-|Ash-|Adh-|Ad-)/,"")}</small></button>`; }).join("")}</div>
    ${MAP_LEGEND.replace(/<span><i class="lv-due">.*?<\/span><span><i class="lv-solid">.*?<\/span>/,"")}`;
    return toTop();
  }
  const refs = juzRefs(j), by = [];
  refs.forEach(r=>{ const g = by.at(-1); g && g[0][0]===r[0] ? g.push(r) : by.push([r]); });
  const r = memRatio(refs);
  $("#app").innerHTML = `${back("juzMap()","Carte")}${largeTitle(j===30?"Juz ʿAmma":j===29?"Juz Tabâraka":"Juz "+j, `${by.length} sourate${by.length>1?"s":""} · ${refs.length} versets · ${Math.round(r*100)} % mémorisé`)}
  <div class="bar"><i style="width:${r*100}%"></i></div>
  <div class="smap">${by.map(g=>{ const n = g[0][0], s = SUR(n), whole = g.length===s.v, [lv, lab] = surahLevel(n, g);
    return `<button class="st lv-${lv}" onclick="surahPage(${n})"><span class="sn">${n}</span><span class="ar">${s.ar.replace("سُورَةُ ","")}</span><b>${s.name}</b><small>${whole ? `${s.v} v.` : `v. ${g[0][1]}–${g.at(-1)[1]}`}${lab?" · "+lab:""}</small></button>`; }).join("")}</div>
  ${MAP_LEGEND}
  <div class="row center">${j>1?`<button class="btn ghost sm" onclick="juzMap(${j-1})">‹ Juz ${j-1}</button>`:""}${j<30?`<button class="btn ghost sm" onclick="juzMap(${j+1})">Juz ${j+1} ›</button>`:""}</div>
  ${!S.plan ? `<button class="btn ghost wide" onclick="PS=null;planSetup();PS.scope='juz:${j}';planSetupDraw()">${ic("calendar")} Faire un plan pour ce juz</button>` : ""}`;
  toTop();
}
