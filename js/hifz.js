/* ============================================================
   Sabaq — 📖 Coran : lire, mémoriser, réciter
   Navigation : Coran › (sourate | juz) › passage › Mémoriser / Réciter / Me tester
   Un « passage » = une sourate, une partie de longue sourate (S…) ou un quart de hizb (R…).
   Méthode : écouter → lire en regardant → réciter sans regarder → enchaîner → réviser
   à intervalles croissants. Les versets mémorisés sont communs à tous les modes.
   ============================================================ */
const H = key => (S.hifz[key] ||= {st:{}});
const pasDue = () => Object.keys(S.surSrs).filter(k=>PASSAGES[k] && S.surSrs[k].due<=today()).sort((a,b)=>S.surSrs[a].due<S.surSrs[b].due?-1:1);
function pasStatus(key){
  const p = P(key), r = memRatio(p.refs);
  if(S.hifz[key]?.done || r===1) return "done";
  if(S.hifz[key] && Object.keys(S.hifz[key].st||{}).length) return "prog";
  return r>0 ? "part" : "";
}
const surahsOf = refs => uniq(refs.map(r=>r[0]));
const surahRefs = n => Array.from({length:SUR(n).v},(_,k)=>[n,k+1]);
let quranList = "surah", quranQuery = "";
const statusBadge = r => r===1 ? `<span class="badge ok">${ic("check")}</span>` : r>0 ? `<span class="badge">${Math.round(r*100)} %</span>` : "";
const dueLabel = d => { const n = daysBetween(today(), d); return n<=0 ? "aujourd'hui" : n===1 ? "demain" : `dans ${n} jours`; };

/* =================== Écran principal =================== */
/* v2.29 : l'onglet Coran en trois parties bien séparées, chacune avec sa propre reprise :
   Lire (le lecteur, page par page) · Apprendre (mémorisation, révisions, page du Mushaf à versets cachés) · Écouter (récitants). */
const QTABS = [["lire","Lire","quran"],["apprendre","Mémoriser","brain"],["ecouter","Écouter","speaker"]];
const qtab = () => QTABS.some(t => t[0] === S.set.qtab) ? S.set.qtab : "lire";
function quranView(){
  const t = qtab();
  $("#app").innerHTML = largeTitle("Coran") + `<div class="seg qtabs">${QTABS.map(([k,l,i]) => `<button class="${t===k?"on":""}" onclick="qTab('${k}')">${ic(i)} ${l}</button>`).join("")}</div><div id="qsub"></div>`;
  ({lire:qLire, apprendre:qLearn, ecouter:listenHome})[t]();
}
function qTab(t){ if(qtab() === t) return; S.set.qtab = t; save(); haptic(); quranView(); toTop(); }

/* Lire : reprendre sa lecture, objectif, signets, aller à une sourate / un juz / une page */
function qLire(){
  const last = S.readPage, g = S.read.goal, n = readToday();
  const opt = READ_GOALS.map(([v,l]) => `<option value="${v}" ${S.read.goal==v?"selected":""}>${l}</option>`).join("");
  $("#qsub").innerHTML = `<div class="card readc">
    ${last ? `<div class="task" style="padding:0">${tile("bookmarkon","var(--ac)")}<span class="grow"><b>Reprendre ma lecture</b><small>Page ${last} · ${SUR(pageRefs(last)[0][0]).name} · juz ${juzOf(pageRefs(last)[0])}</small></span><button class="btn sm" onclick="readMode(S.readPage,'read')">Reprendre</button></div>`
      : `<div class="task" style="padding:0">${tile("quran","var(--ac)")}<span class="grow"><b>Commencer au début</b><small>Al-Fâtiḥa · page 1</small></span><button class="btn sm" onclick="readMode(1,'read')">Lire</button></div>`}
    ${g ? `<div class="sp" style="margin-top:12px"><small class="mut">Aujourd'hui : <b>${n}/${g}</b> page${g>1?"s":""}</small><small class="mut">Khatm : page ${last||0}/604</small></div><div class="bar thin"><i style="width:${Math.min(1,n/g)*100}%"></i></div>` : ""}
    ${S.read.marks.length ? `<div class="marks">${S.read.marks.slice(0,12).map(p => `<button onclick="readMode(${p},'read')">${ic("bookmarkon")} p. ${p} <small>${SUR(pageRefs(p)[0][0]).name}</small></button>`).join("")}</div>` : ""}
  </div>
  <div class="group inset"><label class="set"><span>Objectif de lecture</span><select onchange="S.read.goal=+this.value;save();qLire()">${opt}</select></label></div>
  <h2 class="sec">Aller à</h2>
  <div class="seg" id="rpseg">${readPickSeg()}</div>
  <div id="rpick"></div>
  <p class="small mut center">Touche un verset pour l'entendre. Pour écouter en continu, va dans « Écouter ».</p>`;
  RD.pickCtx = "read"; readPickDraw();
}

/* Apprendre : mémorisation (révisions, en cours, plan, manzil, erreurs), révision sur la page du Mushaf, sourates */
function qLearn(){
  const order = passageOrder(), due = pasDue(), prog = order.filter(k=>pasStatus(k)==="prog");
  const next = order.find(k=>!pasStatus(k) || pasStatus(k)==="part");
  const nm = memCount(), nSur = SURAHS.filter(s=>memRatio(surahRefs(s.n))===1).length;
  const row = (k, sub, btn, fn, t) => `<div class="task">${t}<span class="grow"><b>${P(k).title}</b><small>${sub}</small></span><button class="btn sm" onclick="${fn}">${btn}</button></div>`;
  const lp = S.learnPage;
  const pick = `(pageOf(P(passageOrder().find(k=>pasStatus(k))||passageOrder()[0]).refs[0]))`;
  $("#qsub").innerHTML = `
  <h2 class="sec">Mémoriser</h2>
  <p class="small mut qhint">Apprendre une nouvelle sourate pas à pas : écouter, répéter, réciter sans regarder.</p>
  <div class="card tasks">${prog.length ? prog.map(k=>row(k, `En cours · étape ${planDone(k)+1} sur ${hifzPlan(k).length}`, "Continuer", `memoMode('${k}')`, tile("brain","#af52de"))).join("")
    : next ? `<div class="task">${tile("spark","#007aff")}<span class="grow"><b>${P(next).title}</b><small>Prochaine sourate de ton programme · ${P(next).sub}</small></span><button class="btn sm" onclick="passageView('${next}')">Commencer</button></div>`
    : `<p class="mut">Tout le Coran est mémorisé, mâ shâ' Allâh !</p>`}</div>
  ${planCardHTML()}
  <h2 class="sec">Réviser</h2>
  <p class="small mut qhint">Garder ce que tu connais déjà : réciter de mémoire, puis vérifier.</p>
  ${due.length?`<div class="card tasks">${due.map(k=>row(k, "À réciter aujourd'hui", "Réciter", `reciteMode('${k}')`, tile("refresh","#ff9500"))).join("")}</div>`:""}
  <div class="card"><div class="task" style="padding:0">${tile("eyeoff","#5856d6")}<span class="grow"><b>Réciter sur la page du Mushaf</b><small>Les versets sont flous : récite de mémoire, puis touche un verset pour vérifier${lp ? ` · page ${lp}` : ""}</small></span><button class="btn ghost sm" onclick="readMode(${lp||pick},'learn')">${lp ? "Reprendre" : "Ouvrir"}</button></div>
    <button class="link-sm" onclick="readJump('learn')">Choisir une sourate, un juz ou une page ›</button></div>
  ${mzCardHTML()}
  <div class="card"><div class="task" style="padding:0">${tile("check","var(--ac)")}<span class="grow"><b>Ce que je connais déjà</b><small>Ajoute d'un coup les sourates que tu sais par cœur (Juz ʿAmma, plusieurs juz, tout le Coran)</small></span><button class="btn ghost sm" onclick="bulkKnownView('quran')">Ajouter</button></div></div>
  ${errWordCount() ? `<button class="card errcard" onclick="errReview()"><span class="tileic" style="--t:#ff9500">${ic("target")}</span><span class="grow"><b>Mes erreurs au micro</b><small>${errWordCount()} mot${errWordCount()>1?"s":""} à retravailler dans ${errRefs().length} verset${errRefs().length>1?"s":""}</small></span></button>` : ""}
  <h2 class="sec">Ma progression</h2>
  <div class="card"><button class="bigstat link" onclick="memView()"><b>${nm}</b><span>verset${nm>1?"s":""} mémorisé${nm>1?"s":""}<small>${nSur} sourate${nSur>1?"s":""} complète${nSur>1?"s":""} · ${(nm/6236*100).toLocaleString("fr-FR",{maximumFractionDigits:1})} % du Coran</small></span><span class="chevr">${ic("chev")}</span></button><div class="bar"><i style="width:${nm/6236*100}%"></i></div>
    <details class="small how"><summary>Comment ça marche ?</summary>
      <p>1. <b>Choisis</b> une sourate dans la liste (ou prends celle de ton programme).<br>2. <b>Mémorise-la</b> pas à pas : écouter, lire, réciter sans regarder, par petits blocs de versets.<br>3. Une fois apprise, l'app te la fait <b>réciter de mémoire</b> le lendemain, puis à intervalles de plus en plus longs (2 j, 5 j, 12 j…) : c'est la répétition espacée.</p></details>
  </div>
  <details class="allsur" ${window.qAllOpen||quranQuery?"open":""} ontoggle="window.qAllOpen=this.open"><summary class="card allsum"><span class="tileic" style="--t:var(--ac)">${ic("quran")}</span><span class="grow"><b>Toutes les sourates</b><small>Choisir une sourate ou un juz à mémoriser</small></span><span class="chevr">${ic("chev")}</span></summary>
  <div class="seg">${[["surah","Par sourate"],["juz","Par juz"]].map(([k,l])=>`<button class="${quranList!=="juz"&&k==="surah"||quranList===k?"on":""}" onclick="quranList='${k}';qLearn()">${l}</button>`).join("")}<button onclick="juzMap()">${ic("grid")} Carte</button></div>
  ${quranList!=="juz" ? `<div class="srchrow"><input class="search" type="search" placeholder="Sourate : nom ou numéro" aria-label="Rechercher une sourate" value="${esc(quranQuery)}" oninput="quranQuery=this.value;drawSurahList()">${sortBtn("drawSurahList()")}</div><div id="slist" class="slist"></div>`
    : `<p class="small mut" style="margin:0 4px 8px">Un juz, c'est un trentième du Coran : une vingtaine de pages.</p><div class="slist">${Array.from({length:30},(_,k)=>k+1).map(j=>{ const r=juzRatio(j); return `<button class="srow ${r===1?"done":r>0?"prog":""}" onclick="juzPage(${j})"><span class="sn">${j}</span><span class="grow"><b>Juz ${j}</b><small>commence à ${SUR(META.juz[j-1][0]).name} ${META.juz[j-1][1]}</small></span>${statusBadge(r)}</button>`; }).join("")}</div>`}</details>`;
  if(quranList!=="juz") drawSurahList();
}
const normalize = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[ʿ'’\- ]/g,"");
function drawSurahList(){
  const q = normalize(quranQuery.trim()), el = $("#slist"); if(!el) return;
  const list = SURAHS.filter(s=>!q || String(s.n)===q || normalize(s.name).includes(q) || normalize(s.fr).includes(q));
  if(S.set.surRev) list.reverse();
  let lastJuz = 0;   // les séparateurs « Juz » suivent l'ordre choisi
  el.innerHTML = list.map(s=>{ const r = memRatio(surahRefs(s.n)), j = juzOf([s.n,1]);
    const sep = !q && j!==lastJuz ? `<div class="hizb">Juz ${lastJuz=j}</div>` : "";
    return `${sep}<button class="srow ${r===1?"done":r>0?"prog":""}" data-s="${s.n}" onclick="surahPage(${s.n})"><span class="sn">${s.n}</span><span class="grow"><b>${s.name}</b><small>${s.fr} · ${s.v} versets</small></span><span class="ar sar">${s.ar.replace("سُورَةُ ","")}</span>${statusBadge(r)}</button>`; }).join("") || `<p class="mut center">Aucune sourate trouvée.</p>`;
  dlPaint(el);
}
function juzRatio(j){ const a = META.juz[j-1], b = META.juz[j]||null; return memRatio(refsBetween(a,b)); }

/* Une sourate : directement son passage, ou la liste de ses parties si elle est longue */
function surahPage(n){
  setTab("quran");
  const parts = SURAH_PARTS[n];
  if(parts.length===1) return passageView(parts[0]);
  const s = SUR(n);
  $("#app").innerHTML = `${back("go('quran')","Coran")}<div class="shead"><div><h2>${s.name}</h2><small class="mut">${s.fr} · ${s.v} versets</small></div><span class="ar sname">${s.ar}</span></div>
  <p class="small mut">Sourate longue : elle est découpée en ${parts.length} parties, à mémoriser une par une.</p>
  <div class="slist">${parts.map((k,i)=>{ const p=P(k), r=memRatio(p.refs), st=pasStatus(k);
    return `<button class="srow ${st==="done"?"done":st?"prog":""}" onclick="passageView('${k}')"><span class="sn">${i+1}</span><span class="grow"><b>Partie ${i+1}</b><small>${p.sub}${st==="prog"?" · en cours":""}</small></span>${statusBadge(r)}</button>`; }).join("")}</div>`;
  toTop();
}
/* Un juz : ses 2 hizb et 8 quarts */
function juzPage(j){
  setTab("quran");
  const keys = Array.from({length:8},(_,k)=>"R"+((j-1)*8+k+1));
  $("#app").innerHTML = `${back("quranList='juz';go('quran')","Coran")}<h2 class="ttl">Juz ${j}</h2>
  <p class="small mut">Un juz = 2 hizb = 8 quarts. Chaque quart se mémorise comme un passage.</p>
  <div class="slist">${keys.map(k=>{ const p=P(k), r=memRatio(p.refs), st=pasStatus(k);
    return `${p.quart===1?`<div class="hizb">Hizb ${p.hizb}</div>`:""}<button class="srow ${st==="done"?"done":st?"prog":""}" onclick="passageView('${k}')"><span class="sn">¼${p.quart>1?"×"+p.quart:""}</span><span class="grow"><b>Quart ${p.quart}/4</b><small>${p.sub}</small></span>${statusBadge(r)}</button>`; }).join("")}</div>`;
  toTop();
}
const parentOf = key => key[0]==="R" ? `juzPage(${P(key).juz})` : /\./.test(key) ? `surahPage(${key.slice(1).split(".")[0]})` : "go('quran')";

/* =================== Page d'un passage =================== */
let hideRead = false, PSET = false;
/* Réglages de la page d'une sourate : repliés par défaut, avec un résumé de ce qui est actif */
const swRow = (label, on, fn) => `<label class="set"><span>${label}</span><input type="checkbox" ${on?"checked":""} onchange="${fn}"></label>`;
const psetSummary = () => [!isWarsh() && S.set.phon && "Phonétique", wbwOK() && S.set.wbw!==false && "Mot à mot", frOn() && "Traduction", tfsOn() && "Tafsîr", !isWarsh() && tajOn() && "Tajwîd", recName(curRec()).split(" · ")[0]].filter(Boolean).join(" · ");
function psetToggle(){
  PSET = !PSET; haptic();
  const p = $("#pset"); if(p) p.hidden = !PSET; const m = $("#psum"); if(m) m.hidden = PSET;
  $("#psetb")?.classList.toggle("on", PSET); fitsSoon();
}
async function passageView(key, legacyTab, keep){ track("sourate","Sourate ouverte");
  if(!keep && !NOW) stopAudio();
  CURPAGE = key;
  document.body.classList.remove("in-session"); setTab("quran");
  const y = keep ? scrollY0() : 0;
  const p = P(key); if(!p) return go("quran");
  if(legacyTab==="learn") return memoMode(key);
  if(legacyTab==="recite") return reciteMode(key);
  if(!await loadPassage(key)) return;
  if(!isWarsh()) tlPreload();
  const st = pasStatus(key), T = hifzPlan(key), nd = planDone(key), sr = S.surSrs[key];
  const parts = key[0]==="S" && /\./.test(key) ? SURAH_PARTS[key.slice(1).split(".")[0]] : null, idx = parts ? parts.indexOf(key) : -1;
  let main;
  if(st==="done") main = `<div class="status ok">${ic("check")} Mémorisé${sr?` · prochaine récitation ${dueLabel(sr.due)}`:""}</div>
    <button class="btn wide big" onclick="reciteMode('${key}')">${ic("refresh")} Réciter de mémoire</button>
    <div class="row center"><button class="btn ghost sm" onclick="startPassageTest('${key}')">${ic("target")} Me tester</button><button class="btn ghost sm" onclick="pasMore('${key}')">Autres actions</button></div>`;
  else if(st==="prog") main = `<div class="status">En cours · étape ${nd+1} sur ${T.length}</div><div class="bar"><i style="width:${nd/T.length*100}%"></i></div>
    <button class="btn wide big" onclick="memoMode('${key}')">${ic("play")} Continuer à mémoriser</button>
    <div class="row center"><button class="btn ghost sm" onclick="startPassageTest('${key}')">${ic("target")} Me tester</button></div>`;
  else main = `<div class="status">${st==="part"?"Une partie de ces versets est déjà mémorisée.":"Pas encore mémorisé. Écoute-le d'abord, puis lance la mémorisation guidée."}</div>
    <button class="btn wide big" onclick="memoMode('${key}')">${ic("brain")} Mémoriser ce passage</button>
    <button class="link-sm" onclick="knownAsk('${key}')">Je le connais déjà, en entier ou en partie ›</button>`;
  $("#app").innerHTML = `${back(`stopAudio();${parentOf(key)}`, key[0]==="R"?"Juz "+p.juz:parts?SUR(+key.slice(1).split(".")[0]).name:"Coran")}
  <div class="shead"><div><h2>${p.title}</h2><small class="mut">${p.sub}${/versets? \d|\d+ versets?/.test(p.sub)?"":` · ${p.refs.length} verset${p.refs.length>1?"s":""}`}</small></div>${key[0]==="S"?`<span class="ar sname">${SUR(p.refs[0][0]).ar.replace("سُورَةُ ","")}</span>`:""}</div>
  <div class="card">${main}</div>
  ${!isWarsh() && errWordCount(p.refs) ? `<button class="card errcard" onclick="errReview('${key}')"><span class="tileic" style="--t:#ff9500">${ic("target")}</span><span class="grow"><b>${errWordCount(p.refs)} mot${errWordCount(p.refs)>1?"s":""} à retravailler</b><small>Tes erreurs au micro, soulignées en orange dans le texte</small></span></button>` : ""}
  <div class="card player">
    <div class="ctrls q4">
      ${cb(PLAYING&&NOW?.key===key?"pause":"play",PLAYING&&NOW?.key===key?"Pause":"Écouter",`togglePlay('${key}')`,"main","pbtn")}
      ${isWarsh()?"":cb("mic","Réciter",`passageCheck('${key}')`)}
      ${cb(hideRead?"eye":"eyeoff",hideRead?"Montrer":"Cacher",`hideRead=!hideRead;passageView('${key}',null,true)`,hideRead?"on":"")}
      ${cb("gear","Options",`psetToggle()`,PSET?"on":"","psetb")}
    </div>
    <button class="psum" id="psum" onclick="psetToggle()" ${PSET?"hidden":""}><span>${psetSummary()}</span>${ic("chev")}</button>
    <div class="seg lmode">${[["simple","Écoute"],["talqin","Talqîn"],["rpt","Répétition"]].map(([m,l])=>`<button class="${lmode()===m?"on":""}" data-m="${m}" onclick="setLmode('${m}','${key}')">${l}</button>`).join("")}</div>
    <div id="talqhint" class="rptopt" ${lmode()==="talqin"?"":"hidden"}><p><b>Talqîn</b> : le récitant lit un verset, puis se tait le temps que tu le répètes à voix haute. Apprendre le Coran de la bouche d'un récitant est la voie de transmission depuis le Prophète ﷺ : il écoutait attentivement Jibrîl, puis récitait comme il l'avait entendu (Coran 75:16-19 ; al-Bukhârî 5). On l'enseigne encore ainsi aux enfants.</p>
      ${window.isSecureContext && !isWarsh()?`<label class="tqsw"><span>${ic("mic")} Vérifier ma répétition au micro<small>${qlOn()?"QuranLab écoute pendant le silence : mots et prononciation justes, on continue ; sinon le récitant relit le verset. Il peut se tromper.":"Tilawa écoute pendant le silence : mots justes, on continue ; sinon le récitant relit le verset."}</small></span><input type="checkbox" ${S.set.talqMic?"checked":""} onchange="S.set.talqMic=this.checked;save();if(!this.checked)tqMicClose();if(PLAYING&&NOW?.key==='${key}'){tqPrepare();playFrom('${key}',NOW.v||0)}"></label>`:""}</div>
    <div id="rptopt" class="rptopt" ${lmode()==="rpt"?"":"hidden"}>Répéter chaque verset <select onchange="S.set.rpt=+this.value;save()">${[2,3,5,7,10].map(x=>`<option ${x===S.set.rpt?"selected":""}>${x}</option>`).join("")}</select> fois, puis le tout <select onchange="S.set.loops=+this.value;save()">${[1,2,3,5,10].map(x=>`<option ${x===S.set.loops?"selected":""}>${x}</option>`).join("")}</select> fois</div>
    <div id="pset" class="pset" ${PSET?"":"hidden"}>
      <div class="group inset">
        ${isWarsh()?"":swRow("Phonétique", S.set.phon, `S.set.phon=this.checked;save();passageView('${key}',null,true)`)}
        ${wbwOK()?swRow("Mot à mot <small>le mot récité s'allume</small>", S.set.wbw!==false, "toggleWbw(this)"):""}
        ${swRow("Traduction des sens", frOn(), `frToggle(()=>passageView('${key}',null,true))`)}
        ${swRow("Tafsîr <small>explication courte</small>", tfsOn(), `tfsToggle(()=>passageView('${key}',null,true))`)}
        ${isWarsh()?"":swRow("Tajwîd en couleur <small>touche une couleur pour sa règle</small>", tajOn(), `S.set.tajwid=this.checked;save();passageView('${key}',null,true)`)}
        <label class="set"><span>Récitant</span><select onchange="changeReciter(this.value,'${key}')">${reciterOptions()}</select></label>
        <button class="set link" onclick="mushafPick()"><span>${ic("text")} Mushaf : ${isWarsh()?"Warsh":"Ḥafṣ"} · ${MUSHAFS.find(m=>m[0]===(S.set.mushaf||"amiri"))[1]}</span></button>
      </div>
      <div class="ctrls q4">
        ${cb("download","Hors-ligne",`downloadPassage('${key}')`,"","dlb")}
        ${cb("car","Mains libres",`handsFree('${key}')`)}
        ${cb("rec","Ma voix",`voiceMode('${key}',RESUME.key==='${key}'?Math.min(RESUME.v,P('${key}').refs.length-1):0)`)}
        ${cb("expand","Mushaf",`readMode(pageOf(P('${key}').refs[0]))`)}
      </div>
      <p class="small mut">${isWarsh()?"Touche un <b>verset</b> pour l'écouter.":`Touche un <b>mot</b> pour l'entendre seul, un <b>verset</b> pour l'écouter. <b>Réciter</b> : lis à voix haute (ou récite de mémoire avec « Cacher »), ${qlOn()?"QuranLab suit chaque mot et signale les erreurs de mots et de prononciation (il peut se tromper).":"Tilawa suit chaque mot et signale les erreurs."}<br>${tajOn()?TJ_LIMITS:""}`}</p>
    </div>
  </div>
  ${isWarsh() ? tajBar("") : tajOn() ? `<div class="tjleg tjtop">${TJ_LEGEND.map(([k,l])=>`<button class="tjc tj-${k}" onclick="tajInfo('${k}')"><i></i>${l}</button>`).join("")}</div>` : ""}
  <div class="verses">${versesHTML(key,{hide:hideRead, click:i=>`playFrom('${key}',${i},true)`})}</div>
  ${parts?`<div class="row center">${idx>0?`<button class="btn ghost" onclick="passageView('${parts[idx-1]}')">‹ Partie ${idx}</button>`:""}${idx<parts.length-1?`<button class="btn ghost" onclick="passageView('${parts[idx+1]}')">Partie ${idx+2} ›</button>`:""}</div>`:""}`;
  refreshDl(key); miniRender();
  if(keep) scrollToY(y); else toTop();
  if(PLAYING && NOW?.key===key) hlVerse(NOW.v||0, true);
}
/* Écoute simple : la sourate une seule fois, du début (ou d'où on s'est arrêté) à la fin.
   Le mode « Répéter » (répétition de chaque verset + boucles) sert à mémoriser. */
let RESUME = {key:null, v:0};
function togglePlay(key){
  use("ecoute-sourate");
  if(!(PLAYING && NOW?.key===key)) tqPrepare();
  if(PLAYING && NOW?.key===key){ stopAudio(); tqMicClose(); return; }
  const n = P(key).refs.length;
  playFrom(key, RESUME.key===key && RESUME.v < n ? RESUME.v : 0);
}
function playFrom(key, start, single){
  const refs = P(key).refs, m = lmode(), on = m==="rpt";
  const list = single ? [refs[start]] : refs.slice(start);
  const here = () => CURPAGE===key;                       // on ne surligne que si la page affichée est celle qui joue
  playRefs(list, {rep: on ? S.set.rpt : 1, loops: on && !single ? S.set.loops : 1, talqin: m==="talqin", onGap:(v,g)=>talqinGap(here() ? $("#v"+(start+v)) : null, g),
    listen: tqOn() ? (v, ref, d, alive) => tqListen(ref, d, here() ? $("#v"+(start+v)) : null, alive) : null, onVerse: v=>{
    if(v<0){ if(here()) hlVerse(-1); if(m==="talqin" && !single) stat("talqin"); tqMicClose(); RESUME = {key, v: single ? start+1 : 0}; nowVerse(RESUME.v>=refs.length?0:RESUME.v); return; }
    RESUME = {key, v:start+v}; nowVerse(start+v); if(here()){ hlVerse(start+v); wordFollow(refs[start+v], $("#v"+(start+v))); }
  }});
  nowSet({kind:"passage", key, v:start});
}
/* Modes d'écoute : simple (une fois), talqîn (silence pour répéter), répétition (mémorisation) */
const lmode = () => S.set.lmode || (S.set.rptOn ? "rpt" : "simple");
function setLmode(m, key){
  S.set.lmode = m; S.set.rptOn = m==="rpt"; save(); haptic();
  $$(".lmode button").forEach(b=>b.classList.toggle("on", b.dataset.m===m));
  const o = $("#rptopt"); if(o) o.hidden = m!=="rpt"; const h = $("#talqhint"); if(h) h.hidden = m!=="talqin";
  if(PLAYING && NOW?.key===key) playFrom(key, NOW.v||0);          // on reprend au verset en cours avec le nouveau mode
}
function toggleWbw(b){ track("mot-a-mot-reglage","Mot à mot (réglage)"); S.set.wbw = S.set.wbw===false; save(); haptic(); b.classList.toggle("on", S.set.wbw); if(S.set.wbw===false) wordFollow(null); toast(S.set.wbw ? "Mot à mot : chaque mot s'allume pendant la récitation" : "Mot à mot désactivé"); }
function changeReciter(v, key){
  const was = PLAYING; setRec(v); stopAudio();
  passageView(key, null, true);                                  // réaffiche le lecteur (bouton mot à mot selon le récitant)
  toast(recName(v).split(" · ")[0] + (wbwOK(v) ? " · mot à mot disponible" : ""));
  if(was) togglePlay(key);
}
async function loadPassage(key){
  const p = P(key); if(p.refs.every(r=>QTEXT[r[0]])) return true;
  $("#app").innerHTML = `<p class="center mut">Chargement…</p>`;
  try{ await ensureSurahs(surahsOf(p.refs)); return true; }catch(e){ toast("Texte introuvable (lance l'app via un serveur)"); return false; }
}
/* Versets d'un passage, avec en-têtes de sourate et basmala */
function versesHTML(key, o={}){
  const p = P(key);
  return p.refs.map((r,i)=>{
    const head = r[1]===1 ? `<div class="surhead"><b>${SUR(r[0]).name}</b><span class="ar">${SUR(r[0]).ar}</span></div>${r[0]!==1&&r[0]!==9?`<div class="basmala ar">${basmalaShow()}</div>`:""}` : "";
    const txt = verseShow(r), W = isWarsh(), er = !W && o.mask==null ? errOf(r) : null;
    const shown = o.mask==null && tajOn() ? tajTokens(txt) : null;
    const body = o.mask!=null ? maskVerse(txt, o.mask) : tokens(txt).map((w,j)=>`<span class="tw${er?.[j+1]?" errw":""}" ${W?"":`onclick="event.stopPropagation();track('mot-a-mot','Mot à mot (mot touché)');playWord(${r[0]},${r[1]},${j+1},'${w}')"`}>${shown?shown[j]:w}</span>`).join(" ");
    const ph = (o.phon ?? S.set.phon) && !W ? `<div class="ph">${versePhon(r).join(" ")}</div>` : "";
    const fr = (o.mask==null && frOn() ? frHTML(r) : "") + (o.mask==null && tfsOn() ? tfsHTML(r) : "");
    return `${head}<div id="v${i}" class="verse-w ${o.hide?"masked":""}" ${o.click?`onclick="this.classList.remove('masked');${o.click(i)}"`:""}><div class="verse ar">${body} <span class="vn">﴿${r[1]}﴾</span></div>${ph}${fr}</div>`;
  }).join("");
}
function hlVerse(v, still){ $$(".verse-w").forEach(x=>x.classList.remove("hl")); const e=$("#v"+v); if(e){ e.classList.add("hl"); if(!still) e.scrollIntoView({block:"center",behavior:"smooth"}); } }
const refsJS = key => `P('${key}').refs`;

/* Audio du récitant pour tout un passage, gardé sur l'appareil */
const passageUrls = key => P(key).refs.map(([s,a])=>verseUrl(s,a));
// bouton rond façon iOS : icône dans une pastille, légende dessous
const cb = (icon, label, fn, cls="", id="") => `<button class="cb ${cls}" ${id?`id="${id}"`:""} onclick="${fn}" aria-label="${label}"><i>${ic(icon)}</i><span>${label}</span></button>`;
const cbSet = (b, icon, label) => { b.innerHTML = `<i>${ic(icon)}</i><span>${label}</span>`; };
async function refreshDl(key){
  const b = $("#dlb"); if(!b) return; const u = passageUrls(key), n = await cachedCount(u);
  if(n===u.length){ cbSet(b, "check", "Hors-ligne"); b.classList.add("on"); } else if(n) cbSet(b, "download", `${n}/${u.length}`);
}
async function downloadPassage(key){
  const b = $("#dlb"), u = passageUrls(key);
  if(b?.classList.contains("on")) return ask("Supprimer ce téléchargement ?", "Il ne sera plus disponible sans internet. Ta progression n'est pas touchée.", "Supprimer", async () => {   // déjà téléchargé : toucher propose de le supprimer
    await dlRemove(u.map(x => [AUDIO_CACHE, x])); toast("Supprimé"); const x = $("#dlb"); if(x){ x.classList.remove("on"); cbSet(x, "download", "Hors-ligne"); } }, true);
  if(!("caches" in window)) return toast("Hors-ligne non pris en charge par ce navigateur");
  surahsOf(P(key).refs).forEach(s=>segsFor(s));                // horodatage mot à mot gardé aussi
  b.disabled = true;
  const fail = await cacheUrls(u, (d,t)=>{ if($("#dlb")) cbSet($("#dlb"), "download", `${d}/${t}`); });
  if($("#dlb")) $("#dlb").disabled = false;
  DLS.t = 0; toast(fail ? `${fail} verset(s) non téléchargé(s) : vérifie ta connexion` : "Audio disponible hors-ligne ✔");
  refreshDl(key);
}

/* =================== Plan de mémorisation =================== */
function hifzPlan(key){
  const m = P(key).refs.length, B = S.set.B, blocks = [];
  for(let a=0;a<m;a+=B) blocks.push(Array.from({length:Math.min(B,m-a)},(_,k)=>a+k));
  const T = [], n = i => P(key).refs[i][1];
  blocks.forEach((b,k)=>{
    b.forEach(v=>{
      T.push({id:`r${v}`, t:`Verset ${n(v)}`, d:"Écoute, puis lis à voix haute en suivant le texte.", vs:[v], hid:false, n:S.set.r1});
      T.push({id:`h${v}`, t:`Verset ${n(v)}`, d:"Récite-le sans regarder.", vs:[v], hid:true, n:S.set.r2});
    });
    if(b.length>1) T.push({id:`b${k}`, t:`Versets ${n(b[0])} à ${n(b.at(-1))}`, d:"Enchaîne ces versets de mémoire.", vs:b, hid:true, n:3});
    if(k>0) T.push({id:`l${k}`, t:`Du début au verset ${n(b.at(-1))}`, d:"Relie avec ce que tu as déjà appris.", vs:blocks.slice(0,k+1).flat(), hid:true, n:2});
  });
  if(m>1) T.push({id:"full", t:"Tout le passage", d:"Récite tout le passage de mémoire.", vs:[...Array(m).keys()], hid:true, n:3});
  return T;
}
const planDone = key => { const st = H(key).st; return hifzPlan(key).filter(t=>(st[t.id]||0)>=t.n).length; };
function pasMore(key){
  sheet(`<h3>${P(key).title}</h3>
    <button class="btn ghost wide" onclick="closeSheet();restartMemo('${key}',1)">${ic("refresh")} Réapprendre ce passage</button>
    ${key[0]==="S" ? `<button class="btn ghost wide" onclick="closeSheet();memSurah(${P(key).refs[0][0]})">${ic("check")} Corriger les versets sus</button>` : ""}
    <button class="btn ghost wide" onclick="closeSheet()">Annuler</button>`);
}
/* « Je le connais déjà » : panneau de confirmation, puis la suggestion suivante tout de suite (on peut enchaîner). */
function knownAsk(key){
  sheet(`<h3>Tu connais déjà ${P(key).title} par cœur ?</h3><p class="mut">Il sera ajouté à tes récitations : Sabaq te le fera réciter de mémoire de temps en temps pour ne pas l'oublier.</p>
    <button class="btn wide" onclick="knownYes('${key}')">${ic("check")} Oui, je le connais</button>
    ${key[0]==="S" ? `<button class="btn ghost wide" onclick="closeSheet();memSurah(${P(key).refs[0][0]})">Seulement une partie (choisir les versets)</button>` : ""}
    <button class="btn ghost wide" onclick="closeSheet()">Annuler</button>`);
}
let KNOWN_UNDO = null;
function knownYes(key){
  const added = P(key).refs.map(rk).filter(k=>!S.mem[k]);   // pour « Annuler » : on ne retire que ce que ce geste a ajouté
  KNOWN_UNDO = {key, added, srs:!S.surSrs[key], done:!S.hifz[key]?.done};
  markMemorized(key, 2); sfx("ok");
  const nx = passageOrder().find(k=>!pasStatus(k) || pasStatus(k)==="part");
  if(CURPAGE===key) passageView(key, null, true);
  sheetSet(`<div class="sheetok">${ic("check")}</div><h3>${P(key).title} est dans tes récitations</h3>
    ${nx ? `<p class="mut">Suivant dans ton programme :</p><div class="task sheetnx"><span class="grow"><b>${P(nx).title}</b><small>${P(nx).sub}</small></span></div>
      <button class="btn wide" onclick="closeSheet();passageView('${nx}')">${ic("brain")} Voir et le mémoriser</button>
      <button class="btn ghost wide" onclick="knownYes('${nx}')">${ic("check")} Je le connais aussi</button>`
    : `<p class="mut">Tout le Coran est mémorisé, mâ shâ' Allâh !</p>`}
    <button class="btn ghost wide" onclick="closeSheet()">Fermer</button>
    <button class="link-sm" onclick="knownUndo()">Annuler : je ne le connais pas</button>`);
}
function knownUndo(){
  const u = KNOWN_UNDO; if(!u) return closeSheet();
  u.added.forEach(k=>delete S.mem[k]);
  if(u.srs) delete S.surSrs[u.key];
  if(u.done && S.hifz[u.key]) delete S.hifz[u.key].done;
  KNOWN_UNDO = null; save(); closeSheet(); toast(`${P(u.key).title} retiré de tes récitations`);
  if(CURPAGE===u.key) passageView(u.key, null, true);
}
function restartMemo(key, again){ ask(again ? "Réapprendre ce passage ?" : "Recommencer ce passage ?", "La mémorisation guidée de ce passage repart de la première étape.", again ? "Réapprendre" : "Recommencer à zéro", ()=>{ S.hifz[key]={st:{}}; save(); memoMode(key); }, true); }
function markMemorized(key, iv=1){
  const h = H(key); h.done = h.done || today();
  P(key).refs.forEach(r=>{ if(!S.mem[rk(r)]) S.mem[rk(r)] = today(); });
  if(!S.surSrs[key]) S.surSrs[key] = {iv, due:addDays(today(),iv), last:today()};
  save();
}
/* Masquage progressif : 0 = caché, 1 = 1er mot, 2 = initiales, 3 = tout */
function maskVerse(txt, lvl){
  if(lvl>=3) return txt;
  // chaque mot caché se dévoile quand on le touche (en orange : « aidé »)
  const rv = (w, m) => `<span class="mw" onclick="event.stopPropagation();this.classList.add('rev')"><span class="m">${m}</span><span class="w">${w}</span></span>`;
  return txt.split(" ").map((x,k)=>{
    if(lvl===1 && k===0) return x;
    if(lvl===2) return AR_BASE.test(x) ? rv(x, `${clusters(x)[0]}<span class="dim">…</span>`) : x;
    return rv(x, `<span class="dot3">•••</span>`);
  }).join(" ");
}
let hintLvl = 0, phonHint = false;
const hintBtns = fn => `<div class="row center"><button class="btn ghost sm" onclick="hintLvl=(hintLvl+1)%4;${fn}">${ic("bulb")} ${["Indice : 1er mot","Indice : initiales","Tout afficher","Tout cacher"][hintLvl]}</button><button class="btn ghost sm ${phonHint?"on":""}" onclick="phonHint=!phonHint;${fn}">${ic("text")} ${phonHint?"Cacher la phonétique":"Phonétique"}</button></div>`;
const fullTop = (exit, label, pct) => `<div class="stop"><button class="x" onclick="stopAudio();${exit}" aria-label="Quitter">${ic("close")}</button><div class="grow"><small class="mut">${label}</small>${pct!=null?`<div class="bar"><i style="width:${pct}%"></i></div>`:""}</div></div>`;

/* =================== Mode Mémoriser (plein écran, pas à pas) =================== */
async function memoMode(key){
  if(NOW) miniClose(); tlPreload();
  stopAudio(); if(!P(key)) return go("quran");
  if(!await loadPassage(key)) return;
  document.body.classList.add("in-session");
  const p = P(key), T = hifzPlan(key), h = H(key), cur = T.find(x=>(h.st[x.id]||0)<x.n), nd = planDone(key);
  if(!cur && !h.done){ markMemorized(key); addXP(Math.min(30, 10 + p.refs.length)); confetti(); sfx("win"); }
  if(!cur){ $("#app").innerHTML = `${fullTop(`passageView('${key}')`, p.title, 100)}<div class="card center"><div class="stars">${ic("trophy","on")}</div><h2>Passage mémorisé !</h2>
    <p class="mut">Il rejoint tes récitations : l'app te demandera de le réciter demain, puis à intervalles de plus en plus longs.</p>
    <button class="btn wide" onclick="startPassageTest('${key}')">${ic("target")} Me tester maintenant</button><button class="btn ghost wide" onclick="go('quran')">Retour au Coran</button></div>`; return; }
  const c = h.st[cur.id]||0;
  const vHTML = v => { const r=p.refs[v]; return `<div id="v${v}" class="verse-w"><div class="verse ar">${cur.hid?maskVerse(verseText(r),hintLvl):verseText(r)} <span class="vn">﴿${r[1]}﴾</span></div>${(cur.hid?phonHint:S.set.phon)?`<div class="ph">${versePhon(r).join(" ")}</div>`:""}${!cur.hid && frOn() ? frHTML(r) : ""}</div>`; };
  const opt = (arr,val) => arr.map(x=>`<option ${x===val?"selected":""}>${x}</option>`).join("");
  toTop(); $("#app").innerHTML = `<div class="session">${fullTop(`passageView('${key}')`, `${p.title} · étape ${nd+1}/${T.length}`, nd/T.length*100)}
  <div class="card step-card ${cur.hid?"mem":""}">
    <span class="pill ${cur.hid?"heavy":""}">${cur.hid?"Sans regarder":"En regardant"}</span>
    <h3>${cur.t}</h3><p class="mut small">${cur.d}</p>
    <div class="verses flat">${cur.vs.map(vHTML).join("")}</div>
    ${cur.hid?hintBtns(`memoMode('${key}')`):""}
    <div class="counter"><b>${c}</b><small> / ${cur.n} fois</small></div>
    <div class="row center"><button class="btn ghost" onclick="playRefs(${JSON.stringify(cur.vs.map(v=>p.refs[v]))},{onVerse:i=>hlVerse(i<0?-1:${JSON.stringify(cur.vs)}[i])})">${ic("speaker")} Écouter</button>
      ${cur.hid?"":`<button class="btn ghost" onclick="autoLoop('${key}','${cur.id}')">${ic("repeat")} ×${cur.n-c} en boucle</button>`}<button class="btn ghost" onclick="stopAudio()" aria-label="Pause">${ic("pause")}</button></div>
    ${cur.hid?`<button class="btn wide mic" onclick="memoCheck('${key}','${cur.id}')">${ic("mic")} Réciter au micro (vérification)</button>`:""}
    <button class="btn wide big" onclick="stepPlus('${key}','${cur.id}')">${ic("check")} ${cur.hid?"Je l'ai récité":"Je l'ai lu"}</button>
    <p class="small mut center">${cur.hid?"Bloqué ? Prends un indice, puis recommence : c'est l'effort pour se souvenir qui fixe la mémoire.":"Lis à voix haute en imitant le récitant."}</p>
  </div>
  <details class="card small"><summary>Réglages de la méthode</summary><div class="row">Blocs de <select onchange="S.set.B=+this.value;save();memoMode('${key}')">${opt([1,2,3,4,5],S.set.B)}</select> versets · lire <select onchange="S.set.r1=+this.value;save();memoMode('${key}')">${opt([1,3,5,7,10],S.set.r1)}</select> fois · réciter <select onchange="S.set.r2=+this.value;save();memoMode('${key}')">${opt([1,2,3,5,10],S.set.r2)}</select> fois</div>
    <a href="#" onclick="skipStep('${key}','${cur.id}');return false">Passer cette étape</a> · <a href="#" onclick="restartMemo('${key}');return false">Recommencer à zéro</a></details></div>`;
  toTop();
}
function memoCheck(key, id){
  const p = P(key), cur = hifzPlan(key).find(x=>x.id===id), box = $(".step-card .verses");
  tlStart(cur.vs.map(v=>p.refs[v]), box, {
    onCancel: () => memoMode(key),
    onDone: r => {
      const g = tlGrade(r);
      if(g===2){ toast("Parfait, aucune erreur : étape validée"); confetti(); return stepPlus(key, id); }
      box.insertAdjacentHTML("afterbegin", `<div class="tip">${tlSummary(r)}. Relis les mots en rouge, puis réessaie.</div>`);
      box.insertAdjacentHTML("beforeend", `<div class="row center"><button class="btn" onclick="memoMode('${key}')">${ic("refresh")} Réessayer</button></div>`);
      sfx("ko");
    }});
}
function stepPlus(key,id){ use("memorisation"); stopAudio(); const h=H(key); h.st[id]=(h.st[id]||0)+1; hintLvl=0; phonHint=false; addXP(2); save(); sfx("ok"); memoMode(key); }
function skipStep(key,id){ const t=hifzPlan(key).find(x=>x.id===id); H(key).st[id]=t.n; save(); memoMode(key); }
function autoLoop(key,id){
  const cur = hifzPlan(key).find(x=>x.id===id), h=H(key), left = cur.n-(h.st[id]||0);
  playRefs(cur.vs.map(v=>P(key).refs[v]), {loops:left, onVerse:i=>hlVerse(i<0?-1:cur.vs[i]), onLoop:()=>{ h.st[id]=(h.st[id]||0)+1; addXP(1); save(); const b=$(".counter b"); if(b) b.textContent=h.st[id]; }})
    .then(ok=>{ if(ok) memoMode(key); });
}

/* =================== Me tester (questions) =================== */
function startPassageTest(key){
  loadPassage(key).then(ok=>{ if(!ok) return;
    const m = P(key).refs.length, q = [];
    for(let k=0;k<8;k++){
      const i = Math.random()*m|0, types = ["hgap","hself"];
      if(m>=3 && i<m-1) types.push("hnext","hnext");
      if(m>=3 && i<=m-3) types.push("horder");
      q.push({type:pick(types), h:{key, i}});
    }
    startSession({title:P(key).title+" · test", queue:q, noGrade:true, after:`passageView('${key}')`});
  });
}

/* =================== Mode Réciter (révision espacée) =================== */
async function reciteMode(key){
  if(NOW) miniClose();
  stopAudio(); if(!P(key)) return go("quran");
  if(!await loadPassage(key)) return;
  document.body.classList.add("in-session");
  const r = S.surSrs[key], due = pasDue(), rest = due.filter(k=>k!==key).length;
  const iv1 = Math.max(1,Math.round((r?.iv||1)*1.3)), iv2 = Math.min(60,Math.max(2,Math.round((r?.iv||1)*2.3)));
  toTop(); $("#app").innerHTML = `<div class="session">${fullTop(`passageView('${key}')`, `Réciter · ${P(key).title}${rest?` · encore ${rest} après`:""}`)}
  <div class="card"><h3>Récite tout le passage de mémoire</h3><p class="mut small">À voix haute, idéalement devant quelqu'un. Le texte est caché : prends un indice seulement si tu bloques, puis évalue-toi honnêtement.</p>
  <button class="btn wide mic" onclick="reciteCheck('${key}')">${ic("mic")} Vérifier ma récitation au micro</button>
  ${hintBtns(`reciteMode('${key}')`)}<div class="row center"><button class="btn ghost sm" onclick="playRefs(${refsJS(key)},{onVerse:hlVerse})">${ic("speaker")} Écouter le récitant</button><button class="btn ghost sm" onclick="stopAudio()" aria-label="Pause">${ic("pause")}</button></div></div>
  <div id="rcbox"><div class="verses">${versesHTML(key,{mask:hintLvl, phon:phonHint})}</div></div>
  <div class="card center" id="rcrate"><p id="rcsum"><b>Comment ça s'est passé ?</b></p><div class="rate">
    <button class="btn red" onclick="rateSurah('${key}',0)">Oublié<small>revoir demain</small></button>
    <button class="btn amber" onclick="rateSurah('${key}',1)">Hésitant<small>dans ${iv1} j</small></button>
    <button class="btn" onclick="rateSurah('${key}',2)">Parfait<small>dans ${iv2} j</small></button></div></div></div>`;
  toTop(); tlPreload();
}
/* Vérification au micro (Tilawa) : les mots apparaissent quand on les récite, les erreurs en rouge, puis l'app propose la note */
function reciteCheck(key){ track("tilawa","Tilawa (récitation vérifiée)");
  tlStart(P(key).refs, $("#rcbox"), {
    onCancel: () => reciteMode(key),
    onDone: r => {
      const g = tlGrade(r), sum = $("#rcsum"), rate = $$("#rcrate .rate .btn");
      if(sum) sum.innerHTML = `<b>${tlSummary(r)}</b><br><small class="mut">Note proposée par la vérification : <b>${["Oublié","Hésitant","Parfait"][g]}</b>. Tu peux la changer.</small>`;
      rate.forEach((b,k)=>b.classList.toggle("sugg", k===g));
      $("#rcrate")?.scrollIntoView({block:"center", behavior:"smooth"});
      if(g===2){ sfx("win"); confetti(); tlAutoNext(rate[2]); } else sfx(g===1?"ok":"ko");
    }});
}
function _rateSurahStat(){ stat("recites"); }
function rateSurah(key,q){ _rateSurahStat(); use("recitation");
  stopAudio(); hintLvl=0; phonHint=false;
  const r = S.surSrs[key] || {iv:1};
  r.iv = q===0 ? 1 : q===1 ? Math.max(1,Math.round(r.iv*1.3)) : Math.min(60,Math.max(2,Math.round(r.iv*2.3)));
  r.due = addDays(today(), r.iv); r.last = today(); r.n=(r.n||0)+1; S.surSrs[key]=r;
  markMemorized(key);
  addXP([3,5,8][q]); save(); sfx(q===0?"ko":"win");
  toast(q===0?"Pas grave : on le reprend demain":`Prochaine récitation dans ${r.iv} jour${r.iv>1?"s":""}`);
  const next = pasDue()[0];
  if(next) reciteMode(next); else go(curTab==="today"?"today":"quran");
}
