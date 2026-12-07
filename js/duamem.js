/* ============================================================
   Sabaq — mémoriser les invocations
   1. Apprendre : le texte s'efface petit à petit (5 niveaux) ; on récite, on vérifie, on passe au niveau suivant.
   2. Réviser : répétition espacée (1, 3, 7, 16, 35 jours…) — on récite de mémoire puis on note.
   ============================================================ */
const DM_DAYS = [1,3,7,16,35,90];
const duaAll = () => DUA_CATS.flatMap(c=>c.items.filter(it=>!it.sura).map(it=>({c, it, key:c.id+"."+it.id})));
const duaByKey = key => duaAll().find(x=>x.key===key);
const dmState = key => (S.duaMem||{})[key];
const dmDue = () => Object.entries(S.duaMem||{}).filter(([k,v])=>v.due && v.due<=today() && duaByKey(k)).map(([k])=>k);
const dmWords = it => (it.q ? it.q.map(r=>verseText(r)).join(" ") : it.ar).split(/\s+/).filter(Boolean);
let DMX = null;                      // séance en cours {key, lvl, shown:Set, mode:"learn"|"review"}
async function duaMemo(key, mode="learn"){
  const d = duaByKey(key); if(!d) return;
  await duaLoad(d.c);
  const st = dmState(key);
  DMX = {key, mode, lvl: mode==="review" ? 4 : Math.min(st?.lvl||0, 4), shown:new Set()};
  stopAudio(); document.body.classList.add("in-session"); dmDraw();
}
const DM_LVL = ["Lis en entier, à voix haute", "Quelques mots sont cachés", "La moitié est cachée", "Seuls quelques mots restent", "Tout est caché : récite de mémoire"];
function dmHidden(i, lvl){ return lvl>=4 || (lvl===1 && i%4===1) || (lvl===2 && i%2===1) || (lvl===3 && i%4!==0); }
function dmDraw(){
  const d = duaByKey(DMX.key), it = d.it, W = dmWords(it), L = DMX.lvl;
  toTop(); $("#app").innerHTML = `<div class="session dsess"><div class="stop"><button class="x" onclick="dmQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>${DMX.mode==="review"?"Révision de mémoire":"Mémoriser"} · ${it.t}</small><div class="bar"><i style="width:${(L+(DMX.mode==="review"?1:0))/5*100}%"></i></div></div></div>
    <div class="dtap">
      <p class="dmlvl">${DMX.mode==="review" ? "Récite de mémoire, puis vérifie" : `Étape ${L+1} / 5 · ${DM_LVL[L]}`}</p>
      <div class="dar ar dmtext">${W.map((w,i)=>dmHidden(i,L) && !DMX.shown.has(i) ? `<span class="dmw" onclick="DMX.shown.add(${i});dmDraw()">${w}</span>` : `<span>${w}</span>`).join(" ")}</div>
      ${L<4 || DMX.shown.size ? "" : ""}
      <p class="dfr">${L<3 ? esc(duaFrText(it).t) : ""}</p>
      <p class="center small mut">Touche un mot caché pour le voir.${it.n>1?` · À dire ${it.n} fois`:""}</p>
      ${it.q?`<div class="row center"><button class="btn ghost sm" onclick="playRefs(${JSON.stringify(it.q)})">${ic("speaker")} Écouter</button></div>`:duaAudioUrl(it, DMX.key.split(".")[0])?`<div class="row center"><button class="btn ghost sm" onclick="duaPlay('${duaAudioUrl(it, DMX.key.split(".")[0])}')">${ic("speaker")} Écouter</button></div>`:""}
    </div>
    <div class="fb on neutral">
      ${DMX.mode==="review" ? `${dmMicOK(it)?`<button class="btn wide mic" onclick="dmMic()">${ic("mic")} Réciter au micro${it.q?"":" (approximatif)"}</button>`:""}<button class="btn ghost wide" onclick="W_all()">${ic("eye")} Tout afficher pour vérifier</button>
        <div class="rate" style="margin-top:10px"><button class="btn red" onclick="dmRate(0)">Oublié<small>revoir demain</small></button><button class="btn amber" onclick="dmRate(1)">Hésitant</button><button class="btn" onclick="dmRate(2)">Parfait</button></div>`
      : `${dmMicOK(it)?`<button class="btn wide mic" onclick="dmMic()">${ic("mic")} Réciter au micro${it.q?"":" (approximatif)"}</button>`:""}<button class="btn wide" onclick="dmNext()">${ic("check")} ${L<4?"Je l'ai dit · étape suivante":"Je l'ai récité sans regarder"}</button>
         ${L>0?`<button class="btn ghost wide" onclick="DMX.lvl--;DMX.shown.clear();dmDraw()">Revenir à l'étape ${L}</button>`:""}`}
    </div></div>`;
  toTop();
}
function W_all(){ dmWords(duaByKey(DMX.key).it).forEach((_,i)=>DMX.shown.add(i)); dmDraw(); }
function dmNext(){
  haptic(); S.duaMem = S.duaMem || {};
  const st = S.duaMem[DMX.key] || {lvl:0, b:-1};
  if(DMX.lvl < 4){ DMX.lvl++; DMX.shown.clear(); st.lvl = Math.max(st.lvl||0, DMX.lvl); S.duaMem[DMX.key] = st; save(); sfx("ok"); return dmDraw(); }
  st.lvl = 4; st.b = 0; st.due = addDays(today(), DM_DAYS[0]); st.learned = st.learned || today(); S.duaMem[DMX.key] = st;
  addXP(5); save(); sfx("win"); confetti(); stat("duas"); use("doua-apprise");
  dmDone("Invocation mémorisée !", `Tu la réciteras de mémoire ${dueLabel ? dueLabel(st.due) : "demain"}.`);
}
function dmRate(q){
  const st = S.duaMem[DMX.key];
  st.b = q===0 ? 0 : q===1 ? Math.max(0, st.b) : Math.min(DM_DAYS.length-1, st.b+1);
  st.due = addDays(today(), q===0 ? 1 : DM_DAYS[st.b]); save(); haptic(); addXP(q===2?2:1);
  const next = dmDue().find(k=>k!==DMX.key);
  if(next) return duaMemo(next, "review");
  dmDone(q===0?"On la reprend demain":"Révision terminée", "Qu'Allah te fasse retenir ce que tu apprends.");
}
function dmDone(h, p){
  document.body.classList.remove("in-session"); const key = DMX.key; DMX = null;
  $("#app").innerHTML = `<div class="done-screen"><div class="dn-big">🤲</div><h2>${h}</h2><p class="mut">${p}</p>
    <button class="btn wide" data-back onclick="duaList('${key.split(".")[0]}')">Continuer</button></div>`;
}
function dmQuit(){ stopAudio(); const key = DMX?.key, from = DMX?.mode; DMX = null; document.body.classList.remove("in-session"); from==="review" ? dmList() : key ? duaList(key.split(".")[0]) : go("douas"); }
function dmReview(){ const k = dmDue()[0]; if(!k) return toast("Aucune invocation à réviser aujourd'hui"); duaMemo(k, "review"); }
const dmBadge = key => { const st = dmState(key); return !st ? "" : st.lvl>=4 && st.b>=0 ? `<span class="pill ok-p">${ic("check")} Apprise</span>` : `<span class="pill">Étape ${(st.lvl||0)+1}/5</span>`; };
/* Écran « Par cœur » : les invocations apprises et en cours, avec la prochaine révision */
function dmList(){
  setTab("douas");
  const all = Object.entries(S.duaMem||{}).map(([key,st])=>({key, st, d:duaByKey(key)})).filter(x=>x.d);
  const learned = all.filter(x=>x.st.b>=0).sort((a,b)=>(a.st.due||"").localeCompare(b.st.due||""));
  const prog = all.filter(x=>!(x.st.b>=0));
  const due = dmDue();
  const row = x => { const lr = x.st.b>=0, isDue = lr && x.st.due<=today();
    return `<button class="dmrow" onclick="duaMemo('${x.key}','${lr?"review":"learn"}')"><span class="sn dcat">${duaIc(x.d.c.e)}</span><span class="grow"><b>${x.d.it.t}</b><small>${x.d.c.t} · ${lr ? (isDue ? `<b class="warn">à réviser aujourd'hui</b>` : `prochaine révision ${dueLabel(x.st.due)}`) : `étape ${(x.st.lvl||0)+1} / 5`}</small></span>${ic("chev")}</button>`; };
  $("#app").innerHTML = `${back("go('douas')","Invocations")}${largeTitle("Par cœur", `${learned.length} apprise${learned.length>1?"s":""}${prog.length?` · ${prog.length} en cours`:""}`)}
  ${due.length ? `<button class="btn wide" onclick="dmReview()">${ic("brain")} Réviser maintenant · ${due.length}</button>` : learned.length ? `<div class="info">${ic("check")} Rien à réviser aujourd'hui. Les révisions reviennent de plus en plus espacées (1, 3, 7, 16, 35 jours…).</div>` : ""}
  ${learned.length ? `<h2 class="sec">Apprises</h2><div class="card" style="padding:0">${learned.map(row).join("")}</div>` : ""}
  ${prog.length ? `<h2 class="sec">En cours</h2><div class="card" style="padding:0">${prog.map(row).join("")}</div>` : ""}
  ${all.length ? "" : `<div class="empty"><p class="mut center">Aucune invocation apprise pour l'instant.<br>Ouvre une invocation puis touche « Mémoriser ».</p><button class="btn wide" onclick="duaList('${duaNow()}')">${ic("play")} Choisir une invocation</button></div>`}`;
  toTop();
}
const dmCount = () => Object.values(S.duaMem||{}).filter(v=>v.b>=0).length;

/* Réciter au micro : Tilawa pour les invocations du Coran, reconnaissance vocale du téléphone pour les autres (approximatif) */
const dmMicOK = it => window.isSecureContext && (it.q || srOK());
function dmMic(){
  const it = duaByKey(DMX.key).it, box = $(".dtap .dmtext"), dx = DMX, show = DMX.lvl===0 && DMX.mode!=="review";
  $$(".fb .mic").forEach(b=>b.hidden = true);
  const done = r => {
    if(DMX!==dx) return; const g = tlGrade(r);
    if(dx.mode==="review"){ $$(".fb .rate .btn").forEach((b,k)=>b.classList.toggle("sugg", k===g)); box.insertAdjacentHTML("beforeend", `<p class="center small"><b>${tlSummary(r)}</b> · note proposée : <b>${["Oublié","Hésitant","Parfait"][g]}</b></p>`); sfx(g===2?"win":g===1?"ok":"ko"); if(g===2) tlAutoNext($$(".fb .rate .btn")[2]); return; }
    if(g===2){ toast("Parfait : étape validée"); sfx("ok"); setTimeout(()=>{ if(DMX===dx) dmNext(); }, 900); }
    else { box.insertAdjacentHTML("beforeend", `<div class="tip">${tlSummary(r)}. Relis les mots en rouge, puis réessaie.</div><div class="row center"><button class="btn" onclick="dmDraw()">${ic("refresh")} Réessayer</button></div>`); sfx("ko"); }
  };
  const o = {show, onCancel:()=>dmDraw(), onDone:done};
  it.q ? tlStart(it.q, box, o) : srCheck(it.ar, box, o);
}
