/* ============================================================
   Sabaq — les 100 mots les plus fréquents du Coran (données : freq-data.js)
   10 groupes de 10, du plus fréquent au moins fréquent. Pour chaque groupe : les fiches (mot, prononciation,
   sens, audio du mot dans un verset), puis un quiz de 10 questions (sens ↔ mot, à l'oreille).
   ============================================================ */
const FREQ_G = 10;
const freqGroup = g => FREQ.slice(g*FREQ_G, g*FREQ_G+FREQ_G);
const freqBest = g => (S.freq||{})[g];
const freqKnown = () => Object.entries(S.freq||{}).filter(([,v])=>v>=8).length * FREQ_G;
const freqPh = x => { try{ return versePhon(x.ref.slice(0,2))[x.ref[2]-1] || ""; }catch(e){ return ""; } };
async function freqLoad(){ await ensureSurahs(uniq(FREQ.map(x=>x.ref[0]))); }

/* Couverture cumulée : en connaissant les k premiers mots, on reconnaît x % du texte */
const freqCover = k => FREQ.slice(0,k).reduce((s,x)=>s+x.n,0) / (FREQ.reduce((s,x)=>s+x.n,0) / FREQ_COVER);

async function freqView(){
  setTab("learn"); await freqLoad();
  const known = freqKnown();
  $("#app").innerHTML = `${back("learnTab('train')","À revoir")}${largeTitle("100 mots", "Les plus fréquents du Coran")}
  <div class="card center"><div class="bignum">${Math.round(FREQ_COVER*100)} %</div>
    <p class="mut">des mots du Coran sont l'un de ces 100 mots (avec leurs variantes).</p>
    <div class="bar"><i style="width:${known}%"></i></div><p class="small mut">${known} mots maîtrisés · avec eux tu reconnais déjà ${Math.round(freqCover(known)*100)} % du texte</p></div>
  <div class="slist">${Array.from({length:FREQ.length/FREQ_G},(_,g)=>{ const b = freqBest(g), W = freqGroup(g), open = g===0 || freqBest(g-1)!=null;
    return `<button class="srow ${b>=8?"done":b!=null?"prog":""}" onclick="freqGroupView(${g})"><span class="sn">${g+1}</span><span class="grow"><b>Mots ${g*FREQ_G+1} à ${g*FREQ_G+W.length}</b><small class="ar">${W.slice(0,4).map(x=>x.ar).join(" · ")} …</small></span>${b!=null?`<span class="mut small">${b}/10</span>`:open?"":`<span class="mut small">${ic("lock")}</span>`}</button>`; }).join("")}</div>
  <p class="foot" style="text-align:left">Comptage fait par l'app sur le texte du Coran : chaque forme écrite (sans les voyelles), en regroupant celles qui ne diffèrent que par و / ف collé au début, l'article ou un pronom. Quelques mots différents s'écrivent pareil sans voyelles (ex. مِن min / مَن man) : ils sont comptés ensemble et leurs sens sont indiqués. Les sens sont simplifiés pour débuter.</p>`;
  toTop();
}
async function freqGroupView(g){
  setTab("learn"); await freqLoad();
  const W = freqGroup(g);
  $("#app").innerHTML = `${back("freqView()","100 mots")}<h2 class="ttl">Mots ${g*FREQ_G+1} à ${g*FREQ_G+W.length}</h2>
  <p class="small mut">Touche un mot pour l'entendre dans la bouche du récitant, puis lance le quiz.</p>
  <div class="fqlist">${W.map((x,k)=>`<button class="card fq" onclick="playWord(${x.ref.join(",")})"><span class="ar fqa">${x.ar}</span><span class="grow"><b>${x.fr}</b><small>${freqPh(x)} · ${x.n.toLocaleString("fr-FR")} fois</small></span><span class="fqi">${ic("speaker")}</span></button>`).join("")}</div>
  <button class="btn wide big" onclick="freqQuiz(${g})">${ic("target")} Quiz · 10 questions</button>
  <p class="foot">Exemples : ${W.map(x=>`${SUR(x.ref[0]).name} ${x.ref[1]}`).join(" · ")}</p>`;
  toTop();
}

/* ---------- Quiz ---------- */
let FQ = null;
async function freqQuiz(g){
  await freqLoad();
  const W = freqGroup(g), pool = FREQ.slice(0, Math.max(30, (g+1)*FREQ_G));
  const Q = shuffle(W).map((x,k)=>({x, type:["fr","ar","ear"][k%3]}));
  FQ = {g, Q, i:0, ok:0, pool}; stopAudio(); document.body.classList.add("in-session"); freqDraw();
}
function freqDraw(){
  const q = FQ.Q[FQ.i]; if(!q) return freqEnd();
  q.done = false;
  const others = shuffle(FQ.pool.filter(y=>y!==q.x && y.fr!==q.x.fr)).slice(0,3);
  q.opts = shuffle([q.x, ...others]);
  const top = `<div class="stop"><button class="x" onclick="freqQuit()" aria-label="Quitter">${ic("close")}</button><div class="grow"><small>100 mots · groupe ${FQ.g+1} · ${FQ.i+1} / ${FQ.Q.length}</small><div class="bar"><i style="width:${FQ.i/FQ.Q.length*100}%"></i></div></div></div>`;
  let body;
  if(q.type==="fr") body = `<p class="q">Que veut dire ce mot ?</p><button class="tjbig ar" onclick="playWord(${q.x.ref.join(",")})">${q.x.ar}</button>
    <div class="opts">${q.opts.map((o,j)=>`<button class="opt" onclick="freqAnswer(${j},this)">${o.fr}</button>`).join("")}</div>`;
  else body = `<p class="q">${q.type==="ear" ? "Écoute, puis choisis le mot entendu" : `Quel mot veut dire « ${q.x.fr} » ?`}</p>
    ${q.type==="ear" ? `<div class="center"><button class="say big" onclick="playWord(${q.x.ref.join(",")})" aria-label="Écouter">${ic("speaker")}</button></div>` : ""}
    <div class="opts g2">${q.opts.map((o,j)=>`<button class="opt ar" onclick="freqAnswer(${j},this)">${o.ar}</button>`).join("")}</div>`;
  body += `<div class="center"><button class="btn ghost sm idkb" onclick="freqAnswer(-1)">${ic("bulb")} Je ne sais pas</button></div>`;
  toTop(); $("#app").innerHTML = `<div class="session">${top}<div class="qbox">${body}</div><div id="fb" class="fb" aria-live="polite"></div></div>`;
  if(q.type==="ear") setTimeout(()=>{ if(FQ && FQ.Q[FQ.i]===q) playWord(...q.x.ref); }, 300);
  toTop();
}
function freqAnswer(j, el){
  const q = FQ.Q[FQ.i]; if(q.done) return; q.done = true;
  const idk = j<0, ok = !idk && q.opts[j]===q.x, w = idk ? null : q.opts[j]; if(ok) FQ.ok++; $(".idkb")?.remove();
  $$(".opts .opt").forEach((b,k)=>{ b.disabled = true; if(q.opts[k]===q.x) b.classList.add("ok"); }); if(!ok && el) el.classList.add("ko");
  sfx(ok?"ok":idk?"tap":"ko"); if(q.type!=="ear" || idk) playWord(...q.x.ref);
  $("#fb").className = "fb on " + (ok?"good":idk?"idk":"bad");
  $("#fb").innerHTML = `<div class="fbh">${ok?ic("check")+" Bien !":idk?ic("bulb")+" Pas de souci, voici la réponse":ic("close")+" Pas tout à fait"}</div>
    ${!ok && !idk ? `<p class="small exp wn">Tu as choisi <span class="ar inl">${w.ar}</span> : ${w.fr}.</p>` : ""}
    <p class="small"><span class="ar inl">${q.x.ar}</span> · ${freqPh(q.x)} : <b>${q.x.fr}</b> (${q.x.n.toLocaleString("fr-FR")} fois dans le Coran)</p>
    <button class="btn wide ${ok||idk?"":"red"}" onclick="FQ.i++;stopAudio();freqDraw()">Continuer</button>`;
}
function freqEnd(){
  const {g, ok, Q} = FQ; FQ = null; document.body.classList.remove("in-session");
  S.freq = S.freq || {}; S.freq[g] = Math.max(S.freq[g]||0, ok); addXP(ok>=8 ? 5 : 3); save();
  if(ok>=8){ sfx("win"); confetti(); }
  $("#app").innerHTML = `<div class="done-screen"><div class="dn-big">${ok>=8?"🌟":ok>=6?"👍":"📖"}</div><h2>${ok} / ${Q.length}</h2>
    <p class="mut">${ok>=8?`Groupe maîtrisé ! Tu reconnais maintenant ${Math.round(freqCover(freqKnown())*100)} % des mots du Coran.`:"Réécoute les mots du groupe, puis réessaie : 8 bonnes réponses pour le valider."}</p>
    <button class="btn wide" onclick="${ok>=8 && g<9 ? `freqGroupView(${g+1})` : `freqGroupView(${g})`}">${ok>=8 && g<9 ? "Groupe suivant" : "Revoir les mots"}</button>
    <button class="btn ghost wide" data-back onclick="freqView()">Tous les groupes</button></div>`;
  toTop();
}
function freqQuit(){ stopAudio(); const g = FQ?.g; FQ = null; document.body.classList.remove("in-session"); freqGroupView(g||0); }
