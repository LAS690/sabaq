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
async function duaLoad(cat){ const s = uniq(cat.items.flatMap(it=>(it.q||[]).map(r=>r[0]))); if(s.length) try{ await ensureSurahs(s); await ensureFr(s); }catch(e){} }
function duaNow(){
  const h = new Date().getHours();
  return h>=4 && h<12 ? "matin" : h>=15 && h<20 ? "soir" : h>=20 || h<4 ? "coucher" : (duaDone("matin") ? "soir" : "matin");
}

/* ---------- Audio (Ḥiṣn al-Muslim, voir duas-audio.js) ---------- */
function duaAudioUrl(it, cat){
  if(it.q || it.sura || S.set.duaAudio===false) return null; const id = DUA_AUDIO[it.id]; if(!id) return null;
  if(DUA_AUDIO_MORNING.has(it.id) && cat==="soir") return null;          // enregistrement du matin seulement
  return `https://www.hisnmuslim.com/audio/ar/${id}.mp3`;
}
function duaPlay(url){
  if(PLAYING){ stopAudio(); return; }
  stopAudio(); const tk = audioToken; setPlaying(true);
  playUrl(url).then(ok=>{ if(tk===audioToken){ setPlaying(false); if(!ok) toast("Audio indisponible (connexion ?)"); } });
}
/* Icônes au trait à la place des emoji des catégories (même famille que le reste de l'app) */
const DUA_IC = {"☀️":"spark","🌅":"today","🌇":"dusk","🌙":"moon","🌛":"calendar","🏠":"home","📖":"quran","🕌":"dua","🤲":"heart","🧭":"globe"};   // une icône différente par catégorie
const duaIc = e => ic(DUA_IC[e] || "dua");
/* ---------- Recherche dans les invocations ---------- */
let duaQuery = "";
function duaFind(q){
  q = q.trim(); if(q.length < 2) return [];
  const ar = /[\u0621-\u064A]/.test(q), n = ar ? arNorm(q) : frNorm(q);
  const terms = ar ? [] : qTerms(q);
  return DUA_CATS.flatMap(c=>c.items.map((it,k)=>({c, it, k}))).filter(({c,it})=> ar ? arNorm(it.ar||it.m||"").includes(n)
    : matchAll([it.t, it.fr, duaFrText(it).t, it.ex, it.src, c.t, c.sub].join(" "), terms));
}
function duaSearchDraw(){
  const r = duaFind(duaQuery), box = $("#dsearch"), cats = $("#dcats"); if(!box) return;
  cats.hidden = !!duaQuery.trim();
  box.innerHTML = !duaQuery.trim() ? "" : r.length ? `<div class="slist">${r.slice(0,40).map(({c,it,k})=>`<button class="srow" onclick="duaOpen('${c.id}',${k})"><span class="sn dcat">${duaIc(c.e)}</span><span class="grow"><b>${it.t}</b><small>${c.t}${it.n>1?` · × ${it.n}`:""}</small></span></button>`).join("")}</div>`
    : `<p class="mut center">Aucune invocation trouvée.</p>`;
}
async function duaOpen(cat, k){ await duaList(cat); const e = $("#dua"+k); if(e){ e.classList.add("open"); e.scrollIntoView({block:"center"}); e.classList.add("flash"); } }

/* ---------- Onglet ---------- */
function duasView(){
  const now = duaCat(duaNow()), done = duaDone(now.id);
  $("#app").innerHTML = largeTitle("Douas", "Invocations et adhkâr du quotidien") + `
  <div class="card goal duanow"><div class="dn-e">${duaIc(now.e)}</div><div class="grow"><div class="gt">${now.id==="coucher"?"Avant de dormir":"Adhkâr du "+now.t.toLowerCase()}</div>
    <p>${done ? "Fait aujourd'hui, qu'Allah l'accepte. Tu peux les relire." : now.sub}</p>
    <button class="btn wide light" onclick="duaSession('${now.id}')">${done?ic("refresh")+" Relire":ic("play")+" Commencer"} (${now.items.length})</button></div></div>
  <div class="duagrid">
    <button class="card dtile" onclick="tasbih()"><span class="tileic" style="--t:#30b0c7">${ic("spark")}</span><b>Tasbîḥ</b><small>Compter sur les doigts, en touchant ou en parlant</small></button>
    <button class="card dtile" onclick="dmList()"><span class="tileic" style="--t:#af52de">${ic("brain")}</span><b>Par cœur</b><small>${dmCount()} apprise${dmCount()>1?"s":""}${dmDue().length?` · <b class="warn">${dmDue().length} à réviser</b>`:""}</small></button>
  </div>
  <div class="dtools"><button class="lnk" onclick="remindView('douas')">${ic("calendar")} Rappels</button><button class="lnk" onclick="dcarView()">${ic("car")} Écouter mes douas apprises</button></div>
  <input class="search" type="search" placeholder="Rechercher : pluie, voyage, colère, sommeil…" value="${esc(duaQuery)}" oninput="duaQuery=this.value;duaSearchDraw()">
  <div id="dsearch"></div>
  <div id="dcats"><h2 class="sec">Par moment</h2>
  <div class="dcgrid">${DUA_CATS.map(c=>`<button class="card dcg" onclick="duaList('${c.id}')"><span class="dce">${duaIc(c.e)}</span><b>${c.t}</b><small>${c.items.length} invocation${c.items.length>1?"s":""}${duaDone(c.id)?` · <span class="okc">${ic("check")} fait</span>`:""}</small></button>`).join("")}</div></div>
  <details class="small how dsrcs"><summary>Sources et authenticité</summary><p>Audio : enregistrements de « Ḥiṣn al-Muslim » (hisnmuslim.com) pour les invocations dont le texte correspond, et récitant choisi pour celles du Coran. Invocations du Coran et de hadiths jugés authentiques ou bons par les savants, avec leur source (recueils de hadiths, numérotation usuelle) ; les quelques mérites d'authenticité discutée sont signalés. Dans l'esprit du recueil « Ḥiṣn al-Muslim ». Traductions : Hamidullah (éd. du Complexe du Roi Fahd) pour le Coran, « La Citadelle du Musulman » (éd. Message des deux Saintes Mosquées) pour les invocations. Les explications sont faites pour comprendre : en cas de doute, demande à une personne de science.</p></details>`;
}

/* ---------- Une catégorie ---------- */
let duaCurCat = "";
async function duaList(id){
  setTab("douas"); const c = duaCat(id); duaCurCat = id; await duaLoad(c);
  if(SRC) srStop(true); if(TLC) tlStop(true);
  $("#app").innerHTML = `${back("go('douas')","Invocations")}${largeTitle(c.t, c.sub)}
  ${c.intro?`<div class="info">${c.intro}</div>`:""}
  <button class="btn wide" onclick="duaSession('${id}')">${ic("play")} Réciter dans l'ordre, avec compteur</button>
  <div class="dtools"><small class="mut">Touche pour déplier</small><span><button class="lnk" onclick="duaFold(true)">Tout déplier</button><button class="lnk" onclick="duaFold(false)">Replier</button></span></div>
  ${c.items.map((it,k)=>duaCard(it, k)).join("")}`;
  toTop();
}
/* Carte repliée : titre + une ligne de description ; on la déplie pour l'arabe, la traduction, l'audio et les boutons */
const duaDesc = it => { const t = (it.ex || duaFrText(it).t || "").replace(/<[^>]+>/g, ""); return t.length > 110 ? t.slice(0, t.lastIndexOf(" ", 105)) + "…" : t; };
function duaToggle(k){ const e = $("#dua"+k); if(!e) return; e.classList.toggle("open"); e.querySelector(".dhead")?.setAttribute("aria-expanded", e.classList.contains("open")); haptic(); }
function duaFold(open){ $$(".card.dua").forEach(e=>{ e.classList.toggle("open", open); e.querySelector(".dhead")?.setAttribute("aria-expanded", open); }); }
function duaCard(it, k){
  const ar = duaText(it);
  const key = duaCurCat + "." + it.id;
  return `<div class="card dua" id="dua${k}">
    <button class="dhead" onclick="duaToggle(${k})" aria-expanded="false"><span class="grow"><b>${it.t}</b><small>${esc(duaDesc(it))}</small></span>
      <span class="dmeta">${dmBadge(key)}${it.n>1?`<span class="pill">× ${it.n}</span>`:""}<span class="dchev">${ic("chev")}</span></span></button>
    <div class="dbody">
    ${it.sura ? `<button class="btn ghost" style="margin-top:10px" onclick="passageView('S${it.sura}')">${ic("quran")} Lire la sourate ${SUR(it.sura).name}</button>` : `<div class="dar ar">${ar}</div>
    ${S.set.phon && !it.q ? `<div class="ph">${duaPh(it.ar)}</div>` : ""}`}
    ${duaFrHTML(it)}
    <div class="dsrc"><span>${ic("text")} ${it.src}</span><span class="dbtns">${it.q?`<button class="btn ghost icon" onclick="duaCheckQ(${k})" aria-label="Réciter au micro">${ic("mic")}</button><button class="btn ghost icon" onclick="playRefs(${JSON.stringify(it.q)})" aria-label="Écouter">${ic("play")}</button>`:duaAudioUrl(it, duaCurCat)?`<button class="btn ghost icon" onclick="duaPlay('${duaAudioUrl(it, duaCurCat)}')" aria-label="Écouter">${ic("play")}</button>`:""}</span></div>
    ${it.ex?`<p class="dex">${it.ex}</p>`:""}
    ${it.sura?"":`<button class="btn ghost sm dmb" onclick="duaMemo('${key}')">${ic("brain")} ${dmState(key)?.b>=0?"Réviser par cœur":dmState(key)?"Continuer à mémoriser":"Mémoriser"}</button>`}</div></div>`;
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
  toTop(); $("#app").innerHTML = `<div class="session dsess"><div class="stop"><button class="x" onclick="duaQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>${c.t} · ${DS.k+1} / ${c.items.length}</small><div class="bar"><i style="width:${p}%"></i></div></div></div>
    <div class="dtap" onclick="duaTap()">
      <b class="dt">${it.t}</b>
      ${it.sura ? `<p class="dfr">${it.fr}</p><button class="btn" onclick="event.stopPropagation();duaQuit();passageView('S${it.sura}')">${ic("quran")} Ouvrir la sourate</button>` : `<div class="dar ar">${duaText(it)}</div>${S.set.phon && !it.q ? `<div class="ph">${duaPh(it.ar)}</div>` : ""}${duaFrHTML(it)}`}
      <p class="dsrc small"><span>${it.src}</span></p>
    </div>
    <div class="fb on neutral dctl">
      <span class="dside">${it.q?`<button class="btn ghost sm" onclick="playRefs(${JSON.stringify(it.q)})">${ic("speaker")} Écouter</button>`:duaAudioUrl(it, DS.id)?`<button class="btn ghost sm" onclick="duaPlay('${duaAudioUrl(it, DS.id)}')">${ic("speaker")} Écouter</button>`:""}</span>
      <button class="dcount" onclick="duaTap()" aria-label="Compter"><span id="dcn">${DS.n}</span><small>/ ${it.n}</small></button>
      <span class="dside r"><button class="btn ghost sm" onclick="duaNext()">Suivante ${ic("chev")}</button></span>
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
  use("adhkar");
  S.adhkar = S.adhkar || {}; S.adhkar[today()] = Object.assign(S.adhkar[today()]||{}, {[id]:1});
  if(first) addXP(4); save(); sfx("win");
  $("#app").innerHTML = `<div class="done-screen"><div class="dn-big">${duaIc(c.e)}</div><h2>${c.t} : terminé</h2>
    <p class="mut">Qu'Allah accepte tes invocations.${first&&S.set.kid?" +4 XP":""}</p>
    <button class="btn wide" data-back onclick="go('douas')">Continuer</button></div>`;
  toTop();
}
