/* ============================================================
   Sabaq — générateurs d'exercices + moteur de session
   ============================================================ */
const nameOf = i => { const n=LETTERS[i].n; if(HEAVY.includes(i)) return n+" (lourd)"; if(PAIRS_LH.some(p=>p[0]===i)) return n+" (léger)"; return n; };
function nearLetters(i){
  const c = LETTERS[i].c, a = [];
  SIMILAR.filter(g=>g.includes(c)).forEach(g=>[...g].forEach(x=>a.push(L(x))));
  PAIRS_LH.forEach(p=>{ if(p.includes(i)) a.push(p[0]===i?p[1]:p[0]); });
  return uniq(a).filter(k=>k!==i);
}
function letterChoices(i, n=4, pool=ALL_L){
  const near = shuffle(nearLetters(i)).slice(0,2);
  const rest = shuffle(pool.filter(k=>k!==i && !near.includes(k)));
  const extra = shuffle(ALL_L.filter(k=>k!==i && !near.includes(k) && !rest.includes(k)));
  return shuffle([i,...near,...rest,...extra].slice(0,n));
}
const big = (ar,cls="") => `<div class="glyph ar ${cls}">${ar}</div>`;
const sayBtn = js => `<button class="say" onclick="${js}" aria-label="Écouter">${ic("speaker")}</button>`;
/* Libellé du son sans ambiguïté : « S » seul se confondait avec « s » */
const SOUND_HINT = {"â":"â (a long)","ʿ":"ʿ (ʿayn, gorge serrée)","ḥ":"ḥ (h soufflé)","h":"h (h léger)","ṣ":"ṣ (s lourd)","ḍ":"ḍ (d lourd)","ṭ":"ṭ (t lourd)","ẓ":"ẓ (dh lourd)","th":"th (s zézayé, langue entre les dents)","dh":"dh (z zézayé, langue entre les dents)","q":"q (k du fond de la langue)","k":"k (k léger)","kh":"kh (jota espagnole)","gh":"gh (r grasseyé)","s":"s (s léger)","d":"d (d léger)","t":"t (t léger)","z":"z","sh":"sh (ch)","j":"j (dj)","r":"r (r battu, une seule frappe)"};
const soundLabel = i => "« " + (SOUND_HINT[LETTERS[i].t] || LETTERS[i].t) + " »";
const letterExplain = i => { const l=LETTERS[i]; return `<span class="ar inl">${l.c}</span> = <b>${nameOf(i)}</b> · son ${soundLabel(i)}. ${l.h}`; };
/* Formes d'une lettre : les 6 lettres qui ne s'attachent pas à la suivante n'ont que « seule » et « fin » */
const formsHTML = c => `<div class="forms ar mini">${(NOCONN.includes(c) ? ["f","s"] : ["i","m","f","s"]).map(p=>`<span>${formOf(c,p)}<small>${POS[p]}</small></span>`).join("")}</div>`;
const canHear = () => true;   // les 28 lettres ont un enregistrement humain

/* Quels types s'appliquent à quel préfixe d'élément */
/* 1re phrase d'un texte (sans « lookbehind » : les iPhone avant iOS 16.4 ne le comprennent pas) */
const firstSentence = d => { const i = d.indexOf(". "); return i < 0 ? d : d.slice(0, i + 1); };
const APPLIES = {
  L:["name","letter","sound","listen","similar"], F:["form","formpick"],
  S:["sread","svowel","long"], X:["xname","xrole"], Z:["sun"],
  W:["wread","whear","wbuild","wmean"], T:["tj"]
};
const NEEDS_TTS = [];

const GEN = {
  /* ---- Lettres ---- */
  name(id){ const i=+id.slice(1);
    return {prompt:`<p class="q">Comment s'appelle cette lettre ?</p>${big(LETTERS[i].c)}`,
      opts:letterChoices(i).map(k=>({h:nameOf(k),ok:k===i,l:k})), explain:letterExplain(i)}; },
  letter(id){ const i=+id.slice(1);
    return {prompt:`<p class="q">Trouve la lettre</p><div class="ask">${nameOf(i)}</div>`,
      opts:letterChoices(i).map(k=>({h:LETTERS[k].c,ok:k===i,l:k,ar:1})), explain:letterExplain(i)}; },
  sound(id){ const i=+id.slice(1); const ch=letterChoices(i);
    return {prompt:`<p class="q">Quel son fait cette lettre ?</p>${big(LETTERS[i].c)}`,
      opts:uniq(ch).map(k=>({h:soundLabel(k),ok:k===i,l:k})), explain:letterExplain(i)+" "+LETTERS[i].a}; },
  listen(id){ const i=+id.slice(1); const play=()=>playLetter(i);
    return {prompt:`<p class="q">Quelle lettre entends-tu ? <small class="mut">(son nom)</small></p>${sayBtn("CUR.play()")}`, play,
      opts:letterChoices(i).map(k=>({h:LETTERS[k].c,ok:k===i,l:k,ar:1})), explain:letterExplain(i)}; },
  similar(id){ const i=+id.slice(1), c=LETTERS[i].c; const g=SIMILAR.find(x=>x.includes(c));
    let ks = g ? lettersOf(g) : [i]; if(ks.length<3) ks = uniq([...ks, ...letterChoices(i,4)]).slice(0,4);
    return {prompt:`<p class="q">Attention aux points ! Trouve</p><div class="ask">${nameOf(i)} <small>${soundLabel(i)}</small></div>`,
      opts:shuffle(ks.slice(0,5)).map(k=>({h:LETTERS[k].c,ok:k===i,l:k,ar:1})), explain:letterExplain(i)}; },
  /* ---- Formes ---- */
  form(id){ const i=+id.slice(1), c=LETTERS[i].c; const pos = NOCONN.includes(c) ? "f" : pick(["i","m","f"]);
    return {prompt:`<p class="q">Quelle lettre se cache ici ? <span class="pill">${POS[pos]} de mot</span></p>${big(formOf(c,pos),"form")}`,
      opts:letterChoices(i).map(k=>({h:LETTERS[k].c,ok:k===i,l:k,ar:1})), explain:`${letterExplain(i)}${formsHTML(c)}`}; },
  formpick(id){ const i=+id.slice(1), c=LETTERS[i].c; const pos = NOCONN.includes(c) ? "f" : pick(["i","m"]);
    const ch = letterChoices(i).filter(k=> pos==="f" || !NOCONN.includes(LETTERS[k].c) || k===i);
    return {prompt:`<p class="q">Comment s'écrit <b>${nameOf(i)}</b> en <b>${POS[pos]}</b> de mot ?</p>${big(c,"sm")}`,
      opts:ch.map(k=>({h:formOf(LETTERS[k].c,pos),ok:k===i,l:k,ar:1})), explain:formsHTML(c)}; },
  /* ---- Prononcer (QuranLab) : la lettre avec fatha, ou la syllabe ---- */
  say(id){ const t = id[0]==="L" ? nameTarget(+id.slice(1)) : sayTarget(+id.slice(1).split("_")[0], id.split("_")[1]);
    return {kind:"say", target:t, prompt:`<p class="q">${t.name ? "Dis le nom de cette lettre" : "Prononce à voix haute"}</p>${big(t.ar)}${t.name ? "" : `<p class="center mut">« ${t.tr} »</p>`}`,
      play:id[0]==="L" ? ()=>playLetter(+id.slice(1)) : null, silent:1, explain:t.i>0 ? LETTERS[t.i].a : ""}; },
  /* ---- Syllabes ---- */
  sread(id){ const [i,v]=id.slice(1).split("_"); const s=syl(+i,v);
    const others = shuffle(["fa","ki","da","su","sh","an","in","un","ma","mi","mu"].filter(x=>x!==v)).slice(0,1).map(x=>syl(+i,x).tr);
    const near = letterChoices(+i,4).filter(k=>k!==+i && k>0).slice(0,2).map(k=>syl(k,v).tr);
    return {prompt:`<p class="q">Comment se lit cette syllabe ?</p>${big(s.ar)}`,
      opts:shuffle(uniq([s.tr,...others,...near])).slice(0,4).map(t=>({h:t,ok:t===s.tr})), explain:`<span class="ar inl">${s.ar}</span> se lit « <b>${s.tr}</b> ». ${VOW[v].d}`}; },
  svowel(id){ const [i,v]=id.slice(1).split("_"); const s=syl(+i,v);
    // soukoun et shadda s'écrivent après « أَ » : la fatha du alif ne doit pas être une réponse possible
    const two = v==="su" || v==="sh", c = LETTERS[+i].c;
    const set = ["fa","ki","da"].includes(v) ? ["fa","ki","da"] : uniq([v,...shuffle((two ? ["su","sh","an","in","un"] : ["fa","ki","da","su","sh","an","in","un"]).filter(x=>x!==v)).slice(0,3)]);
    const shown = two ? `أَ<span class="tgt">${s.ar.slice(2)}</span>` : s.ar;
    return {prompt:`<p class="q">${two ? "Quel signe porte la lettre en couleur ?" : "Quel signe vois-tu sur la lettre ?"}</p>${big(shown)}`,
      opts:shuffle(set).map(x=>({h:VOW[x].n+(VOW[x].t?` <small>(${VOW[x].t})</small>`:""),ok:x===v})), explain:`${VOW[v].n} : ${VOW[v].d}`}; },
  long(id){ const [i,v]=id.slice(1).split("_"); const lg=["ma","mi","mu"].includes(v); const s=syl(+i,v);
    return {prompt:`<p class="q">Court ou long ?</p>${big(s.ar)}`,
      opts:[{h:"Court · 1 temps",ok:!lg},{h:"Long · 2 temps",ok:lg}], explain:lg?`La voyelle est suivie de sa lettre de prolongation (ا après fatha, ي après kasra, و après damma) : on tient 2 temps.`:`Une seule voyelle, rien après : 1 temps.`}; },
  /* ---- Signes spéciaux ---- */
  xname(id){ const k=+id.slice(1), x=SPECIALS[k];
    return {prompt:`<p class="q">Comment s'appelle ce signe ?</p>${big(x.g)}<p class="ex ar">${x.ex}</p>`,
      opts:shuffle([k,...shuffle(SPECIALS.map((_,j)=>j).filter(j=>j!==k)).slice(0,3)]).map(j=>({h:SPECIALS[j].n,ok:j===k})), explain:`<b>${x.n}</b> : ${x.r}`}; },
  xrole(id){ const k=+id.slice(1), x=SPECIALS[k];
    return {prompt:`<p class="q">Quel signe correspond ?</p><div class="ask sm">${x.r}</div>`,
      opts:shuffle([k,...shuffle(SPECIALS.map((_,j)=>j).filter(j=>j!==k)).slice(0,3)]).map(j=>({h:SPECIALS[j].g,ok:j===k,ar:1})), explain:`<b>${x.n}</b> <span class="ar inl">${x.g}</span> — exemple : <span class="ar inl">${x.ex}</span>`}; },
  /* ---- Al- solaire / lunaire ---- */
  sun(id){ const i=+id.slice(1), l=LETTERS[i];
    // après l'article, l'alif porte une hamza bref (ٱلْأَرْض = al-arḍ) : on montre أ et non « al-â… »
    const ch = l.c==='ا' ? 'أ' : l.c, tt = l.c==='ا' ? 'a' : l.t;
    return {prompt:`<p class="q">Devant cette lettre, prononce-t-on le L de « al » ?</p>${big("ٱلْ + "+ch)}`,
      opts:[{h:"Oui · lunaire 🌙 (al-…)",ok:!l.sun},{h:"Non · solaire ☀️ (lettre doublée)",ok:l.sun}],
      explain:l.sun?`<span class="ar inl">${l.c}</span> est <b>solaire</b> : le L est muet et ${l.n} est doublé (ex. a${l.t}-${l.t}…).`:`<span class="ar inl">${ch}</span> est <b>lunaire</b> : on dit « al-${tt}… »${l.c==='ا'?` (ex. <span class="ar inl">ٱلْأَرْض</span> = al-arḍ)`:""}.`}; },
  /* ---- Mots ---- */
  wread(id){ const k=+id.slice(1), w=WORDS[k]; const o=shuffle(WORDS.filter(x=>x.k!==k)).slice(0,3);
    return {prompt:`<p class="q">Comment se lit ce mot ?</p>${big(w.ar,"word")}`, play:()=>playWord(w.s,w.a,w.w,w.ar), silent:1,
      opts:shuffle([w,...o]).map(x=>({h:x.tr,ok:x.k===k,w:x.k})), explain:`<span class="ar inl">${w.ar}</span> = « <b>${w.tr}</b> » · ${w.fr} <small>(${SUR(w.s)?.name||"sourate "+w.s} ${w.s}:${w.a})</small>`}; },
  whear(id){ const k=+id.slice(1), w=WORDS[k]; const o=shuffle(WORDS.filter(x=>x.k!==k && stripMarks(x.ar)!==stripMarks(w.ar))).slice(0,3);
    return {prompt:`<p class="q">Quel mot entends-tu ?</p>${sayBtn("CUR.play()")}`, play:()=>playWord(w.s,w.a,w.w,w.ar),
      opts:shuffle([w,...o]).map(x=>({h:x.ar,ok:x.k===k,ar:1,w:x.k})), explain:`C'était <span class="ar inl">${w.ar}</span> « ${w.tr} » · ${w.fr}`}; },
  wmean(id){ const k=+id.slice(1), w=WORDS[k]; const o=shuffle(WORDS.filter(x=>x.k!==k && x.fr!==w.fr)).slice(0,3);
    return {prompt:`<p class="q">Que veut dire ce mot ?</p>${big(w.ar,"word")}<p class="tr">${w.tr}</p>`, play:()=>playWord(w.s,w.a,w.w,w.ar), silent:1,
      opts:shuffle([w,...o]).map(x=>({h:x.fr,ok:x.k===k,w:x.k})), explain:`<span class="ar inl">${w.ar}</span> = ${w.fr}`}; },
  wbuild(id){ const k=+id.slice(1), w=WORDS[k]; const ans=clusters(w.ar);
    if(ans.length>7) return GEN.wread(id);
    const bases = new Set(ans.map(c=>c[0]));
    const pool = uniq(shuffle(WORDS.filter(x=>x.k!==k).flatMap(x=>clusters(x.ar))).filter(c=>!bases.has(c[0]))).slice(0,ans.length>5?2:3);
    return {kind:"build", prompt:`<p class="q">Écris le mot que tu entends</p><div class="ask">${w.tr} ${sayBtn("CUR.play()")}</div>`, play:()=>playWord(w.s,w.a,w.w,w.ar),
      answer:ans, tiles:shuffle([...ans,...pool]), explain:`<span class="ar inl">${w.ar}</span> « ${w.tr} » · ${w.fr}`}; },
  /* ---- Tajwîd ---- */
  tj(id){ const r=TJ(id.slice(1)); const e=pick(r.ex);
    // on écarte les règles qui s'appliquent aussi à cet exemple (sinon deux bonnes réponses) :
    // celles listées dans e[4] et celles dont un exemple recoupe le texte affiché
    const also = e[4] || [];
    const overlap = t => t.ex.some(x=>{ const a=stripMarks(x[0]), b=stripMarks(e[0]); return a.includes(b)||b.includes(a); });
    const o=shuffle(TAJWID.filter(t=>t.id!==r.id && !also.includes(t.id) && !overlap(t))).slice(0,3);
    return {prompt:`<p class="q">Quelle règle s'applique ici ? <small class="mut">(regarde : ${e[1]})</small></p>${big(e[0],"word")}<div class="center">${sayBtn(`playRefs([[${e[2]},${e[3]}]])`)}</div>`,
      opts:shuffle([r,...o]).map(t=>({h:t.t,ok:t.id===r.id,tj:t.id})), explain:`<b>${r.t}</b> — ${r.d}`}; },
  /* ---- Associer des paires ---- */
  pairs(ids){
    const side = id => { const p=id[0]; if(p==="L") return [LETTERS[+id.slice(1)].c, nameOf(+id.slice(1))];
      if(p==="S"){ const [i,v]=id.slice(1).split("_"); const s=syl(+i,v); return [s.ar,s.tr]; }
      if(p==="W"){ const w=WORDS[+id.slice(1)]; return [w.ar,w.tr]; } return ["?","?"]; };
    const it = ids.map(id=>({id, a:side(id)[0], b:side(id)[1]}));
    return {kind:"pairs", prompt:`<p class="q">Associe les paires</p>`, items:it, explain:""};
  },
  /* ---- Hifz (h = {key, i} : passage et index du verset) ---- */
  hnext({key,i}){ const R=P(key).refs, t=R.map(verseText); const o=shuffle(t.map((_,j)=>j).filter(j=>j!==i+1 && j!==i)).slice(0,2);
    const start = j => { const w=t[j].split(" "); return w.slice(0,5).join(" ")+(w.length>5?" …":""); };
    return {prompt:`<p class="q">Quel verset vient juste après ?</p><div class="verse ar">${t[i]} <span class="vn">﴿${R[i][1]}﴾</span></div>`, play:()=>playRefs([R[i]]), silent:1,
      opts:shuffle([i+1,...o]).map(j=>({h:`<span class="ar">${start(j)}</span>`,ok:j===i+1})), explain:`<div class="verse ar">${t[i+1]} <span class="vn">﴿${R[i+1][1]}﴾</span></div><div class="ph">${versePhon(R[i+1]).join(" ")}</div>`}; },
  hgap({key,i}){ const R=P(key).refs, txt=verseShow(R[i]); const tk=txt.split(" "); const idx=tk.map((x,j)=>j).filter(j=>AR_BASE.test(tk[j]) && stripMarks(tk[j]).length>1);
    const g = pick(idx.length?idx:[0]); const all = uniq(R.flatMap(r=>verseShow(r).split(" ")).filter(x=>AR_BASE.test(x) && stripMarks(x)!==stripMarks(tk[g])));
    const extra = all.length>=3 ? [] : shuffle(WORDS.map(w=>w.ar)).slice(0,3);
    const shown = tk.map((x,j)=>j===g?`<span class="gap">＿＿</span>`:x).join(" ");
    return {prompt:`<p class="q">Complète le verset</p><div class="verse ar">${shown} <span class="vn">﴿${R[i][1]}﴾</span></div>`, play:()=>playRefs([R[i]]), silent:1,
      opts:shuffle([tk[g],...shuffle(all.concat(extra)).slice(0,3)]).map(x=>({h:x,ok:x===tk[g],ar:1})), explain:`<div class="verse ar">${txt}</div><div class="ph">${versePhon(R[i]).join(" ")}</div>`}; },
  horder({key,i}){ const R=P(key).refs; const len=Math.min(4,R.length-i); const vs=Array.from({length:len},(_,j)=>i+j);
    return {kind:"order", prompt:`<p class="q">Remets les versets dans l'ordre</p>`, items:vs.map(j=>({k:j,n:R[j][1],h:verseShow(R[j])})), explain:""}; },
  hself({key,i}){ const R=P(key).refs, txt=verseShow(R[i]); const first=txt.split(" ").slice(0,2).join(" ");
    return {kind:"self", refs:[R[i]], prompt:`<p class="q">Récite le verset ${R[i][1]} à voix haute, puis vérifie</p><div class="verse ar">${first} <span class="dim">…</span></div>`,
      reveal:`<div class="verse ar">${txt} <span class="vn">﴿${R[i][1]}﴾</span></div><div class="ph">${versePhon(R[i]).join(" ")}</div>`, play:()=>playRefs([R[i]]), silent:1, explain:""}; }
};

/* Construit la file de questions d'une leçon */
const canSay = id => id[0]==="L" || /^S\d+_(fa|ki|da|ma|mi|mu)$/.test(id);
function buildLessonQueue(les){
  const Q = [], taught = [];
  // 1) Présentation, avec une vérification après chaque carte (récupération immédiate)
  les.teach.forEach(card=>{
    Q.push({teach:card});
    if(card.k==="letter"){ taught.push(card.i); if(taught.length>=2) Q.push({id:"L"+card.i, type:"letter", pool:taught.slice()}); }
    if(card.k==="word" && canHear()) Q.push({id:"W"+card.w, type:"wread"});
  });
  // 2) Pratique : chaque élément au moins une fois si possible, types variés
  const types = t => les.types.filter(x=>APPLIES[t[0]]?.includes(x) && (!NEEDS_TTS.includes(x)||canHear()));
  let items = shuffle(les.items);
  while(items.length < les.n) items = items.concat(shuffle(les.items));
  items.slice(0,les.n).forEach(id=>{ const ts=types(id); if(ts.length) Q.push({id, type:pick(ts)}); });
  // 3) Paires (ludique) + entrelacement avec 2 éléments déjà vus ailleurs
  if(les.pairs && les.items.length>=4) Q.splice(Math.min(Q.length, les.teach.length*2+3), 0, {type:"pairs", ids:shuffle(les.items).slice(0,4)});
  const old = shuffle(Object.keys(S.srs).filter(id=>!les.items.includes(id) && APPLIES[id[0]])).slice(0, les.check?0:2);
  // 2 bis) Prononcer au micro (QuranLab) : 2 lettres ou syllabes de la leçon
  if(qlOn() && !les.check) shuffle(les.items.filter(canSay)).slice(0, 2).forEach(id=>Q.push({id, type:"say"}));
  old.forEach(id=>{ const ts=APPLIES[id[0]].filter(x=>!NEEDS_TTS.includes(x)||canHear()).filter(x=>x!=="long"||/_(ma|mi|mu|fa|ki|da)$/.test(id)); Q.push({id, type:pick(ts)}); });
  return Q;
}
function buildReviewQueue(ids){
  return shuffle(ids).map(id=>{ const ts=APPLIES[id[0]].filter(x=>!NEEDS_TTS.includes(x)||canHear()).filter(x=>x!=="long"||/_(ma|mi|mu|fa|ki|da)$/.test(id)); return {id, type:pick(ts)}; });
}

/* ================= Moteur de session ================= */
let SES = null, CUR = null;
function startSession(cfg){ track("lecon","Leçon ou quiz");
  if(NOW) miniClose(); stopAudio();
  SES = Object.assign({k:0, ok:0, ko:0, combo:0, best:0, first:new Set(), t0:Date.now()}, cfg);
  document.body.classList.add("in-session");
  renderStep();
}
function quitSession(sure){
  if(!sure && SES && SES.k>0) return ask("Quitter la séance ?", "Tes réponses sont gardées. Seule la séance ne sera pas marquée terminée.", "Quitter", ()=>quitSession(true), true);
  const after = SES?.log ? null : SES?.after; endSessionUI(); SES=null; if(after) eval(after); else go(curTab);
}
function endSessionUI(){ stopAudio(); if(typeof sayStop==="function") sayStop(); document.body.classList.remove("in-session"); }
function sessionTop(){
  const p = SES.k / SES.queue.length * 100;
  return `<h1 class="vh">${esc(SES.title||"Séance")}</h1><div class="stop"><button class="x" onclick="quitSession()" aria-label="Quitter">${ic("close")}</button><div class="bar grow"><i style="width:${p}%"></i></div>${SES.combo>=3?`<span class="combo">${ic("flame")} ${SES.combo}</span>`:""}</div>`;
}
function renderStep(){
  if(SES.k >= SES.queue.length) return finishSession();
  const step = SES.queue[SES.k];
  if(step.teach) return renderTeach(step.teach);
  if(step.type==="say" && (SES.noSay || !qlOn())){ SES.k++; return renderStep(); }   // « je ne peux pas parler maintenant »
  const q = step.type==="pairs" ? GEN.pairs(step.ids) : GEN[step.type](step.h || step.id, step);
  if(step.pool && step.type==="letter"){ // vérification limitée aux lettres déjà présentées
    const i=+step.id.slice(1); const pool=shuffle(step.pool.filter(k=>k!==i)).slice(0,3);
    q.opts = shuffle([i,...pool]).map(k=>({h:LETTERS[k].c, ok:k===i, ar:1, l:k}));
  }
  CUR = Object.assign(q, {step, answered:false});
  const kind = q.kind || "mcq";
  let body = "";
  if(kind==="mcq") body = `<div class="opts ${q.opts.length>3 && q.opts.every(o=>o.ar)?"g2":""}">${q.opts.map((o,j)=>`<button class="opt ${o.ar?"ar":""}" onclick="answer(${j},this)">${o.h}</button>`).join("")}</div>`;
  if(kind==="pairs"){ const L1=shuffle(q.items), R1=shuffle(q.items); body = `<div class="pairs"><div>${L1.map(x=>`<button class="pc ar" data-id="${x.id}" data-s="a" onclick="pairTap(this)">${x.a}</button>`).join("")}</div><div>${R1.map(x=>`<button class="pc" data-id="${x.id}" data-s="b" onclick="pairTap(this)">${x.b}</button>`).join("")}</div></div>`; CUR.sel=null; CUR.left=q.items.length; CUR.err=new Set(); }
  if(kind==="build"){ CUR.built=[]; body = `<div class="build ar" id="built"></div><div class="tiles ar">${q.tiles.map((t,j)=>`<button class="tile" id="tl${j}" onclick="tileTap(${j})">${t}</button>`).join("")}</div><div class="center"><button class="btn ghost" onclick="tileUndo()">↶ Effacer</button></div>`; }
  if(kind==="order"){ CUR.ord=[]; CUR.sh=shuffle(q.items); body = `<div id="ordd" class="ordd"></div><div class="ordl">${CUR.sh.map((x,j)=>`<button class="ordi ar" id="or${j}" onclick="ordTap(${j})">${x.h}</button>`).join("")}</div>`; }
  if(kind==="mcq" || kind==="build" || kind==="order") body += `<div class="center"><button class="btn ghost sm idkb" onclick="dontKnow()">${ic("bulb")} Je ne sais pas</button></div>`;
  if(kind==="say") body = `<div id="saybox" class="saybox"></div><div class="center" id="sayb"><div class="saypair">${q.play?`<button class="say sm2" onclick="CUR.play()" aria-label="Écouter le modèle">${ic("speaker")}</button>`:""}<button class="say big" onclick="sayQ()" aria-label="Parler au micro">${ic("mic")}</button></div>
    <p class="saylbl" id="saylbl">Appuie sur le micro, puis dis-le</p><button class="lnk" onclick="sayStop();SES.noSay=true;nextStep()">Je ne peux pas parler maintenant</button></div>`;
  if(kind==="self") body = `<div id="rev"></div><div class="center" id="revb"><button class="btn" onclick="selfReveal()">👁 Vérifier</button>${q.refs && window.isSecureContext ? ` <button class="btn mic-s" onclick="selfMic()">${ic("mic")} Réciter au micro</button>` : ""}</div>`;
  toTop(); $("#app").innerHTML = `<div class="session">${sessionTop()}<div class="qbox">${q.prompt}${body}</div><div id="fb" class="fb" aria-live="polite"></div></div>`;
  if(q.play && !q.silent) setTimeout(()=>{ if(CUR===q) q.play(); }, 250);
}
function renderTeach(card){
  CUR = null;
  toTop(); $("#app").innerHTML = `<div class="session">${sessionTop()}<div class="qbox teach"><span class="pill new">Nouveau</span>${teachHTML(card)}</div>
  <div class="fb on neutral"><button class="btn wide" onclick="SES.k++;stopAudio();renderStep()">Continuer</button></div></div>`;
  if(card.k==="letter") setTimeout(()=>playLetter(card.i),300);
  if(card.k==="word"){ const w=WORDS[card.w]; setTimeout(()=>playWord(w.s,w.a,w.w,w.ar),300); }
}
function answer(j, btn){
  if(CUR.answered) return; CUR.answered = true; stopAudio();
  const ok = CUR.opts[j].ok;
  if(!ok && CUR.opts[j].l!=null){ const r = CUR.opts.find(o=>o.ok); if(r && r.l!=null) noteConfusion(r.l, CUR.opts[j].l); }   // « Mes confusions »
  $$(".opt").forEach((b,k)=>{ b.disabled=true; if(CUR.opts[k].ok) b.classList.add("ok"); });
  if(!ok){ btn.classList.add("ko"); CUR.wrongNote = wrongNote(CUR.opts[j]); }
  result(ok);
}
/* « Tu as choisi X : c'est … » (lettre, mot, règle de tajwîd, Nom d'Allah) */
function wrongNote(o){
  try{
    if(o.l!=null) return `Tu as choisi <span class="ar inl">${LETTERS[o.l].c}</span> : c'est <b>${nameOf(o.l)}</b>, son ${soundLabel(o.l)}.`;
    if(o.w!=null){ const w = WORDS[o.w]; return `Tu as choisi <span class="ar inl">${w.ar}</span> « ${w.tr} » : ${w.fr}.`; }
    if(o.tj){ const t = TAJWID.find(x=>x.id===o.tj); return `Tu as choisi <b>${t.t}</b> : ${firstSentence(t.d)}`; }
    if(o.n!=null) return `Tu as choisi <span class="ar inl">${NAMES[o.n].ar}</span> ${NAMES[o.n].tr} : ${NAMES[o.n].fr}.`;
  }catch(e){}
  return "";
}
/* « Je ne sais pas » : on montre la réponse et l'explication, sans pénaliser plus qu'une erreur (la question revient plus tard) */
function dontKnow(){
  if(!CUR || CUR.answered) return; CUR.answered = true; CUR.idk = true; stopAudio();
  const kind = CUR.kind || "mcq";
  if(kind==="mcq") $$(".opt").forEach((b,k)=>{ b.disabled = true; if(CUR.opts[k].ok) b.classList.add("ok"); });
  if(kind==="build"){ $("#built").innerHTML = CUR.answer.join(""); $("#built").classList.add("ok"); $$(".tile").forEach(t=>t.disabled = true); }
  if(kind==="order"){ $$(".ordi").forEach(t=>t.disabled = true); CUR.explain = CUR.items.map(i=>`<div class="ar small">${i.h} ﴿${i.n}﴾</div>`).join(""); }
  $(".idkb")?.remove();
  result(false);
}
function result(ok, partialIds){
  const step = CUR.step, ids = step.type==="pairs" ? step.ids : step.id ? [step.id] : [];
  ids.forEach(id=>{
    if(SES.first.has(id+step.type)) return; SES.first.add(id+step.type);
    if(!SES.noGrade && APPLIES[id[0]] && !(step.type==="say" && !ok)) grade(id, step.type==="pairs" ? !(partialIds||new Set()).has(id) : ok);   // micro : un échec ne pénalise pas (il peut se tromper)
  });
  if(SES.log && !step.requeued) SES.log.push({u:step.u, ok});
  if(ok){ SES.ok++; SES.combo++; SES.best=Math.max(SES.best,SES.combo); sfx("ok"); if(S.set.kid && SES.combo%3===0) confetti(); const x=SES.combo>=5?2:1; SES.xp=(SES.xp||0)+x; addXP(x); }
  else { SES.ko++; SES.combo=0; sfx(CUR.idk ? "tap" : "ko");
    if(!step.requeued && !SES.noRequeue && step.type!=="say"){ SES.queue.splice(Math.min(SES.queue.length, SES.k+4), 0, Object.assign({}, step, {requeued:true, pool:null})); } }
  save();
  const praise = S.set.kid ? pick(["Bravo ! ⭐","Super ! 🎉","Génial ! 🌟","Trop fort ! 💪","Mâ shâ' Allâh ! ✨"]) : "C'est ça";
  const ex = (CUR.wrongNote && !ok ? `<div class="exp wn">${CUR.wrongNote}</div>` : "") + (CUR.explain ? `<div class="exp">${CUR.explain}</div>` : "");
  $(".idkb")?.remove();
  const fb = $("#fb");
  fb.className = "fb on " + (ok?"good":CUR.idk?"idk":"bad");
  fb.innerHTML = `<div class="fbh">${ok?ic("check")+" "+praise:CUR.idk?ic("bulb")+" Pas de souci, voici la réponse":ic("close")+" Pas tout à fait"}${CUR.play?` <button class="say sm" onclick="CUR.play()" aria-label="Écouter">${ic("speaker")}</button>`:""}</div>${ok&&!CUR.step.type?.startsWith("h")?"":ex}<button class="btn wide" id="cont" onclick="nextStep()">Continuer</button>`;
  if(ok && CUR.play && CUR.silent) CUR.play();
  $("#cont").focus();
}
function nextStep(){ stopAudio(); if(typeof sayStop==="function") sayStop(); SES.k++; renderStep(); }
/* Paires */
function pairTap(b){
  if(b.classList.contains("done")) return;
  const s=b.dataset.s;
  if(!CUR.sel || CUR.sel.dataset.s===s){ $$(".pc.sel").forEach(x=>x.classList.remove("sel")); b.classList.add("sel"); CUR.sel=b;
    if(s==="a"){ const id=b.dataset.id; if(id[0]==="W"){ const w=WORDS[+id.slice(1)]; playWord(w.s,w.a,w.w,w.ar); } } return; }
  const a=CUR.sel; CUR.sel=null; a.classList.remove("sel");
  if(a.dataset.id===b.dataset.id){ [a,b].forEach(x=>{x.classList.add("done");x.disabled=true}); sfx("tap"); if(--CUR.left===0) result(CUR.err.size===0, CUR.err); }
  else { [a,b].forEach(x=>{x.classList.add("shake"); setTimeout(()=>x.classList.remove("shake"),400)}); CUR.err.add(a.dataset.id); CUR.err.add(b.dataset.id); sfx("ko"); }
}
/* Construction de mot */
function tileTap(j){ if(CUR.answered) return; const t=$("#tl"+j); if(t.disabled) return; t.disabled=true; CUR.built.push(j); drawBuilt();
  if(CUR.built.length===CUR.answer.length){ CUR.answered=true; const ok = CUR.built.map(k=>CUR.tiles[k]).join("")===CUR.answer.join(""); $("#built").classList.add(ok?"ok":"ko"); result(ok); } }
function tileUndo(){ if(CUR.answered) return; const j=CUR.built.pop(); if(j!=null) $("#tl"+j).disabled=false; drawBuilt(); }
function drawBuilt(){ $("#built").innerHTML = CUR.built.map(k=>CUR.tiles[k]).join("") || "<span class='dim'>…</span>"; }
/* Ordre des versets */
function ordTap(j){ if(CUR.answered) return; const b=$("#or"+j); if(b.disabled) return; b.disabled=true; CUR.ord.push(CUR.sh[j].k);
  $("#ordd").innerHTML = CUR.ord.map((k,x)=>`<div class="ordx ar"><b>${x+1}</b> ${CUR.items.find(i=>i.k===k).h}</div>`).join("");
  if(CUR.ord.length===CUR.items.length){ CUR.answered=true; const ok=CUR.ord.every((k,x)=>k===CUR.items[x].k);
    CUR.explain = ok?"":CUR.items.map(i=>`<div class="ar small">${i.h} ﴿${i.n}﴾</div>`).join(""); result(ok); } }
/* Auto-évaluation */
/* Réciter au micro : Tilawa vérifie, et la réponse est notée toute seule */
function selfMic(){
  const q = CUR; $("#revb").remove();
  tlStart(q.refs, $("#rev"), {onCancel:()=>renderStep(), onDone:r=>{ if(CUR!==q) return; const g = tlGrade(r); q.answered = true;
    $("#rev").insertAdjacentHTML("beforeend", `<p class="center"><b>${tlSummary(r)}</b></p>`); result(g===2); }});
}
/* Prononcer : bien → réussi ; faux → on peut réessayer ou continuer (compté comme erreur, sans baisser la révision) ; doute → réessayer */
function sayQ(){
  const q = CUR; if(!q || q.answered || SAY) return; q.tries = (q.tries||0) + 1;
  sayStart(q.target, $("#saybox"), r=>{
    if(CUR!==q) return;
    if(r.ok){ q.answered = true; $("#sayb").hidden = true; return result(true); } $("#saylbl").textContent = "Appuie pour réessayer";
    if(r.err && !$("#sayskip")) $("#sayb").insertAdjacentHTML("beforeend", ` <button class="btn ghost sm" id="sayskip" onclick="CUR.answered=true;nextStep()">Passer</button>`);   // micro en panne : on passe sans compter d'erreur
    if(r.ok===false && q.tries>=2 && !$("#saynext")) $("#sayb").insertAdjacentHTML("beforeend", ` <button class="btn ghost sm" id="saynext" onclick="CUR.answered=true;result(false)">Continuer</button>`);
  });
}
function selfReveal(){ $("#rev").innerHTML = CUR.reveal; $("#revb").outerHTML = `<div class="center"><button class="btn red" onclick="CUR.answered=true;result(false)">Je ne savais pas</button> <button class="btn" onclick="CUR.answered=true;result(true)">Je savais ✔</button></div>`; CUR.play&&CUR.play(); }

function finishSession(){
  endSessionUI();
  const total = SES.ok+SES.ko, acc = total ? Math.round(SES.ok/total*100) : 100;
  const firstTry = SES.ko===0;
  const before = xpToday() >= S.goal;
  let bonus = 5 + (firstTry?3:0); addXP(bonus);
  if(SES.onDone) try{ SES.onDone(); }catch(e){}
  if(SES.lesson && SES.ko===0 && SES.ok>0) stat("perfect");
  use(SES.lesson ? "lecon" : "quiz");
  if(SES.lesson && !LESSONS.some(l=>l.id!==SES.lesson && isDone(l.id)) && !isDone(SES.lesson)) funnel("4-1re-lecon-finie", "1re leçon terminée");
  if(SES.lesson){ const prev=S.done[SES.lesson]; S.done[SES.lesson] = {d:today(), acc:Math.max(acc, prev?.acc||0)}; save(); }
  const goalNow = !before && xpToday() >= S.goal;
  if(SES.teachOnly){ const after=SES.after; LAST_SES=SES; SES=null; toast("Explications revues ✔"); return eval(after); }
  const stars = acc>=95?3:acc>=75?2:1;
  sfx("win"); if(stars===3 || goalNow) confetti();
  const mins = Math.max(1, Math.round((Date.now()-SES.t0)/60000));
  const after = SES.after;
  const gained = (SES.xp||0)+bonus, g1 = Math.min(1, xpToday()/S.goal), g0 = Math.min(1, Math.max(0, xpToday()-gained)/S.goal), st = streak();
  $("#app").innerHTML = `<div class="done-screen">
    ${S.set.kid ? `<div class="stars pop">${[0,1,2].map(j=>ic("star",j<stars?"on":"")).join("")}</div>` : `<div class="donemark pop">${ic("check")}</div>`}
    <h2>${S.set.kid ? (stars===3?"Parfait !":stars===2?"Très bien !":"Session terminée") : SES.lesson ? "Leçon terminée" : "Séance terminée"}</h2>
    ${SES.lesson && SES.title ? `<p class="donelearn">Tu as travaillé : <b>${SES.title}</b></p>` : ""}
    <p class="mut">${SES.lesson ? "" : (SES.title||"") + " · "}${pick(["Chaque lettre apprise te rapproche de la lecture du Coran.","Petit à petit, on remplit le vase.","La régularité vaut mieux que la quantité.","Continue ainsi, tu progresses !"])}</p>
    <div class="card goal fin"><div class="ring" id="finring" style="--p:${g0*100}"><span>${S.set.kid ? `<b id="finxp">+0</b><small>XP</small>` : `<b>${Math.round(g1*100)}%</b><small>du jour</small>`}</span></div><div class="grow"><div class="gt">${g1>=1?"Objectif du jour atteint":S.set.kid?`Objectif : ${xpToday()} / ${S.goal} XP`:"Objectif du jour en cours"}</div><p>${st?`${ic("flame")} Série de <b>${st} jour${st>1?"s":""}</b>${goalNow?" · bravo, la série continue !":""}`:"Reviens demain pour lancer ta série."}</p></div></div>
    <div class="kpis"><div><b>${SES.ok} / ${total}</b><small>Justes</small></div><div><b>${total}</b><small>Questions</small></div><div><b>${mins} min</b><small>Durée</small></div></div>
    ${SES.lesson && total && acc < 60 ? `<p class="small mut">Moins de 6 réponses justes sur 10 : refaire la leçon maintenant aide à bien la fixer.</p><button class="btn wide" onclick="startLesson('${SES.lesson}')">${ic("refresh")} Refaire cette leçon</button><button class="btn ghost wide" data-back onclick="${nextLesson() && nextLesson().id!==SES.lesson ? `startLesson('${nextLesson().id}')` : after||"go('today')"}">Continuer quand même</button>`
      : SES.lesson && nextLesson() && nextLesson().id!==SES.lesson ? `<button class="btn wide" onclick="startLesson('${nextLesson().id}')">Leçon suivante : ${nextLesson().title} ›</button><button class="btn ghost wide" data-back onclick="${after||"go('today')"}">Plus tard</button>` : `<button class="btn wide" data-back onclick="${after||"go('today')"}">Continuer</button>`}
  </div>`;
  LAST_SES = SES; SES = null;
  // animations : XP qui défilent, anneau de l'objectif qui se remplit
  const t0 = performance.now(), ring = $("#finring"), xpEl = $("#finxp");
  const tick = now => { const k = Math.min(1, (now-t0)/1100), e = 1-Math.pow(1-k,3);
    if(xpEl) xpEl.textContent = "+"+Math.round(gained*e); if(ring) ring.style.setProperty("--p", (g0+(g1-g0)*e)*100);
    if(k<1) requestAnimationFrame(tick); };
  setTimeout(()=>requestAnimationFrame(tick), 450);
}
let LAST_SES = null;
