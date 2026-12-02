/* ============================================================
   Sabaq — onglet « Douas » : invocations du quotidien
   Liste par moment de la journée, fiche (arabe, phonétique, sens, source, explication),
   et mode guidé plein écran avec compteur (on touche l'écran à chaque répétition).
   ============================================================ */
/* Phonétique d'une invocation (texte arabe standard → conventions du texte uthmani, puis moteur phonétique de l'app) */
function duaPh(txt){
  return txt.replace(/\([٠-٩0-9]+\)/g, "").replace(/آ/g, "ءَا").split(/\s*[،.؛]\s*|\s+—\s+/).filter(s=>s.trim()).map(seg=>{
    const w = seg.trim().split(/\s+/).map(x=>x.replace(/^([وفب][َِ]?|لِ)?ا(?=[^ًٌٍَُِّْ])/, (m,p)=>(p||"")+"ٱ"));
    return phonetic(w.join(" "), 0, 0).join(" ");
  }).join(", ");
}
const duaCat = id => DUA_CATS.find(c=>c.id===id);
const duaDone = id => !!(S.adhkar?.[today()]?.[id]);
const duaText = it => it.q ? it.q.map((r,k)=>`${verseText(r)} <span class="vn">﴿${r[1]}﴾</span>`).join(" ") : (it.ar||"");
async function duaLoad(cat){ const s = uniq(cat.items.flatMap(it=>(it.q||[]).map(r=>r[0]))); if(s.length) try{ await ensureSurahs(s); }catch(e){} }
function duaNow(){
  const h = new Date().getHours();
  return h>=4 && h<12 ? "matin" : h>=15 && h<20 ? "soir" : h>=20 || h<4 ? "coucher" : (duaDone("matin") ? "soir" : "matin");
}

/* ---------- Onglet ---------- */
function duasView(){
  const now = duaCat(duaNow()), done = duaDone(now.id);
  $("#app").innerHTML = largeTitle("Invocations", "Adhkâr du quotidien") + `
  <div class="card goal duanow"><div class="dn-e">${now.e}</div><div class="grow"><div class="gt">${now.id==="coucher"?"Avant de dormir":"Adhkâr du "+now.t.toLowerCase()}</div>
    <p>${done ? "Fait aujourd'hui, qu'Allah l'accepte. Tu peux les relire." : now.sub}</p>
    <button class="btn wide light" onclick="duaSession('${now.id}')">${done?ic("refresh")+" Relire":ic("play")+" Commencer"} · ${now.items.length} invocations</button></div></div>
  <div class="duagrid">
    <button class="card dtile" onclick="tasbih()"><span class="tileic" style="--t:#30b0c7">${ic("spark")}</span><b>Tasbîḥ</b><small>Compter sur les doigts, en touchant ou en parlant</small></button>
    <button class="card dtile" onclick="${dmDue().length?"dmReview()":"toast('Choisis une invocation puis « Mémoriser »')"}"><span class="tileic" style="--t:#af52de">${ic("brain")}</span><b>Par cœur</b><small>${dmCount()} apprise${dmCount()>1?"s":""}${dmDue().length?` · <b class="warn">${dmDue().length} à réviser</b>`:""}</small></button>
  </div>
  <h3 class="sec">Par moment</h3>
  <div class="slist">${DUA_CATS.map(c=>`<button class="srow" onclick="duaList('${c.id}')"><span class="sn dcat">${c.e}</span><span class="grow"><b>${c.t}${duaDone(c.id)?` <span class="badge ok">${ic("check")}</span>`:""}</b><small>${c.sub}</small></span><span class="mut small">${c.items.length}</span></button>`).join("")}</div>
  <p class="foot" style="text-align:left">Invocations du Coran et de hadiths authentiques, avec leur source (recueils de hadiths, numérotation usuelle), dans l'esprit du recueil « Ḥiṣn al-Muslim ». Les traductions et explications sont faites pour comprendre : en cas de doute, demande à une personne de science.</p>`;
}

/* ---------- Une catégorie ---------- */
let duaCurCat = "";
async function duaList(id){
  setTab("douas"); const c = duaCat(id); duaCurCat = id; await duaLoad(c);
  $("#app").innerHTML = `${back("go('douas')","Invocations")}${largeTitle(c.t, c.sub)}
  ${c.intro?`<div class="info">${c.intro}</div>`:""}
  <button class="btn wide" onclick="duaSession('${id}')">${ic("play")} Réciter dans l'ordre, avec compteur</button>
  ${c.items.map((it,k)=>duaCard(it, k)).join("")}`;
  toTop();
}
function duaCard(it, k){
  const ar = duaText(it);
  const key = duaCurCat + "." + it.id;
  return `<div class="card dua" id="dua${k}"><div class="sp"><b>${it.t}</b><span>${dmBadge(key)} ${it.n>1?`<span class="pill">× ${it.n}</span>`:""}</span></div>
    ${it.sura ? `<button class="btn ghost" style="margin-top:10px" onclick="passageView('S${it.sura}')">${ic("quran")} Lire la sourate ${SUR(it.sura).name}</button>` : `<div class="dar ar">${ar}</div>
    ${S.set.phon && !it.q ? `<div class="ph">${duaPh(it.ar)}</div>` : ""}`}
    <p class="dfr">${it.fr}</p>
    <div class="dsrc"><span>${ic("text")} ${it.src}</span>${it.q?`<button class="btn ghost icon" onclick="playRefs(${JSON.stringify(it.q)})" aria-label="Écouter">${ic("play")}</button>`:""}</div>
    ${it.ex?`<p class="dex">${it.ex}</p>`:""}
    ${it.sura?"":`<button class="btn ghost sm dmb" onclick="duaMemo('${key}')">${ic("brain")} ${dmState(key)?.b>=0?"Réviser par cœur":dmState(key)?"Continuer à mémoriser":"Mémoriser"}</button>`}</div>`;
}

/* ---------- Mode guidé : une invocation à la fois, on touche pour compter ---------- */
let DS = null;
async function duaSession(id){
  const c = duaCat(id); await duaLoad(c);
  DS = {id, k:0, n:0}; stopAudio(); document.body.classList.add("in-session"); duaStep();
}
function duaStep(){
  const c = duaCat(DS.id), it = c.items[DS.k];
  if(!it) return duaFinish();
  const p = DS.k / c.items.length * 100;
  $("#app").innerHTML = `<div class="session dsess"><div class="stop"><button class="x" onclick="duaQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>${c.t} · ${DS.k+1} / ${c.items.length}</small><div class="bar"><i style="width:${p}%"></i></div></div></div>
    <div class="dtap" onclick="duaTap()">
      <b class="dt">${it.t}</b>
      ${it.sura ? `<p class="dfr">${it.fr}</p><button class="btn" onclick="event.stopPropagation();duaQuit();passageView('S${it.sura}')">${ic("quran")} Ouvrir la sourate</button>` : `<div class="dar ar">${duaText(it)}</div>${S.set.phon && !it.q ? `<div class="ph">${duaPh(it.ar)}</div>` : ""}<p class="dfr">${it.fr}</p>`}
      <p class="dsrc small"><span>${it.src}</span></p>
    </div>
    <div class="fb on neutral dctl">
      <button class="dcount" onclick="duaTap()" aria-label="Compter"><span id="dcn">${DS.n}</span><small>/ ${it.n}</small></button>
      <div class="row center">${it.q?`<button class="btn ghost sm" onclick="playRefs(${JSON.stringify(it.q)})">${ic("speaker")} Écouter</button>`:""}<button class="btn ghost sm" onclick="duaNext()">Suivante ${ic("chev")}</button></div>
    </div></div>`;
  toTop();
}
function duaTap(){
  const it = duaCat(DS.id).items[DS.k]; if(!it) return;
  DS.n++; haptic(); const e = $("#dcn"); if(e) e.textContent = DS.n;
  const b = $(".dcount"); if(b){ b.classList.remove("tick"); void b.offsetWidth; b.classList.add("tick"); }
  if(DS.n >= it.n){ $(".dcount")?.classList.add("ok"); setTimeout(()=>{ if(DS && DS.n >= it.n) duaNext(); }, 450); }
}
function duaNext(){ DS.k++; DS.n = 0; stopAudio(); duaStep(); }
function duaQuit(){ stopAudio(); const id = DS?.id; DS = null; document.body.classList.remove("in-session"); id ? duaList(id) : go("douas"); }
function duaFinish(){
  const id = DS.id, c = duaCat(id); DS = null; document.body.classList.remove("in-session");
  const first = !duaDone(id);
  S.adhkar = S.adhkar || {}; S.adhkar[today()] = Object.assign(S.adhkar[today()]||{}, {[id]:1});
  if(first) addXP(5); save(); sfx("win");
  $("#app").innerHTML = `<div class="done-screen"><div class="dn-big">${c.e}</div><h2>${c.t} : terminé</h2>
    <p class="mut">Qu'Allah accepte tes invocations.${first?" +5 XP":""}</p>
    <button class="btn wide" onclick="go('douas')">Continuer</button></div>`;
  toTop();
}
