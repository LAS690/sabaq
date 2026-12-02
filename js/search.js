/* ============================================================
   Sabaq — recherche globale (loupe en haut de chaque onglet) et choix du mushaf
   On cherche partout : sourates (nom, numéro, « 2:255 »), pages du Mushaf, invocations, 99 Noms,
   lettres, leçons, tajwîd, réglages ; et, en arabe, dans tout le texte du Coran.
   ============================================================ */
const frNorm = s => (s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[ʿʾ'’\-]/g,"").replace(/\s+/g," ");
let SQ = "";
function searchOpen(){
  stopAudio(); document.body.classList.remove("in-session");
  $("#app").innerHTML = `<div class="srchtop"><input id="sq" class="search big" type="search" placeholder="Sourate, invocation, nom d'Allah, lettre, règle…" value="${esc(SQ)}" oninput="SQ=this.value;searchDraw()" autocomplete="off"><button class="btn ghost sm" onclick="go(curTab)">Fermer</button></div>
    <div id="sres"></div>`;
  toTop(); searchDraw(); setTimeout(()=>$("#sq")?.focus(), 50);
}
function searchResults(q){
  const R = [], n = frNorm(q.trim()), ar = /[ء-ي]/.test(q), an = ar ? arNorm(q) : "";
  if(!n) return R;
  const has = (...f) => frNorm(f.join(" ")).includes(n);
  // Référence « sourate:verset » ou page du Mushaf
  let m = n.match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})$/);
  if(m && SUR(+m[1]) && +m[2] <= SUR(+m[1]).v){ const s = +m[1], a = +m[2], key = SURAH_PARTS[s].find(k=>P(k).refs.some(r=>r[1]===a));
    R.push(["Coran", `${SUR(s).name}, verset ${a}`, "Ouvrir le passage", `passageView('${key}')`, "quran"]); }
  m = n.match(/^(?:p|page)\s*(\d{1,3})$/); if(m && +m[1]>=1 && +m[1]<=604) R.push(["Coran", `Page ${m[1]} du Mushaf`, "Lire en plein écran", `readMode(${m[1]})`, "expand"]);
  SURAHS.filter(s=>String(s.n)===n || has(s.name, s.fr) || (ar && arNorm(s.ar).includes(an))).slice(0,8)
    .forEach(s=>R.push(["Sourates", `${s.n}. ${s.name}`, `${s.fr} · ${s.v} versets`, `surahPage(${s.n})`, "quran"]));
  if(typeof duaFind==="function") duaFind(q).slice(0,10).forEach(({c,it,k})=>R.push(["Invocations", it.t, c.t, `duaOpen('${c.id}',${k})`, "dua"]));
  NAMES.forEach((x,i)=>{ if(has(x.tr, x.fr) || (ar && arNorm(x.ar).includes(an))) R.push(["99 Noms", `${x.tr} · ${x.fr}`, x.ar, `setTab('learn');nameView(${i})`, "spark"]); });
  LETTERS.forEach((x,i)=>{ if(frNorm(x.n)===n || (n.length>2 && has(x.n)) || q.trim()===x.c) R.push(["Lettres", `${x.c}  ${x.n}`, "Écouter, formes, prononciation", `setTab('learn');letterView(${i})`, "text"]); });
  UNITS.forEach(u=>u.lessons.forEach(l=>{ if(has(l.title, l.sub, u.title)) R.push(["Leçons", l.title, u.title, `${isUnlocked(l.id)?`startLesson('${l.id}')`:`openLocked('${l.id}')`}`, "learn"]); }));
  TJ_RULES.forEach(L=>{ if(has(L.t, L.sub, "tajwid") || (ar && arNorm(L.ar).includes(an))) R.push(["Tajwîd", L.t, L.sub, `tjLesson('${L.id}')`, "palette"]); });
  [["tasbih tasbeeh chapelet dhikr compteur","Tasbîḥ","Compter sur les doigts ou au micro","tasbih()","spark"],
   ["mushaf police ecriture style","Choisir le mushaf","Style d'écriture du Coran","mushafPick()","quran"],
   ["recitant reciteur imam voix","Choisir le récitant","Réglages › Récitation","go('me')","speaker"],
   ["theme sombre clair couleur accent","Apparence","Thème, couleur d'accent","go('me')","palette"],
   ["badge medaille recompense","Mes badges","Dans Moi","go('me')","medal"],
   ["revision repetition espacee","Révisions du jour","S'entraîner","learnTab('train')","refresh"],
   ["alphabet lettres","L'alphabet","Les 28 lettres","learnTab('alpha')","text"],
   ["tracer ecrire dessiner","Tracer les lettres","Écrire avec le doigt","traceLetter(0)","pen"]]
    .forEach(([k,t,s,fn,icn])=>{ if(n.length>=3 && (frNorm(k+" "+t).includes(n))) R.push(["Raccourcis", t, s, fn, icn]); });
  return R;
}
function searchDraw(){
  const box = $("#sres"); if(!box) return;
  const q = SQ.trim();
  if(!q){ box.innerHTML = `<p class="mut center small" style="margin-top:30px">Exemples : « Yâ-Sîn », « 2:255 », « page 50 », « pluie », « ar-Raḥmân », « qalqala », « tasbih », ou un mot en arabe.</p>`; return; }
  const R = searchResults(q), groups = {};
  R.forEach(r=>(groups[r[0]] ||= []).push(r));
  const ar = /[ء-ي]/.test(q) && arNorm(q).length >= 2;
  box.innerHTML = Object.entries(groups).map(([g, L])=>`<h3 class="sec sm">${g}</h3><div class="slist">${L.slice(0,12).map(([,t,s,fn,icn])=>`<button class="srow" onclick="${fn}"><span class="sn sic">${ic(icn)}</span><span class="grow"><b>${t}</b><small ${/[ء-ي]/.test(s)?'class="ar"':""}>${s}</small></span></button>`).join("")}</div>`).join("")
    + (ar ? `<button class="btn ghost wide" onclick="searchQuran()">${ic("search")} Chercher « ${esc(q)} » dans tout le texte du Coran</button><div id="sqr"></div>` : "")
    + (!R.length && !ar ? `<p class="mut center">Rien trouvé pour « ${esc(q)} ».</p>` : "");
}
/* Recherche d'un mot arabe dans les 6 236 versets (texte sans voyelles) */
async function searchQuran(){
  const box = $("#sqr"), q = arNorm(SQ); box.innerHTML = `<p class="mut center">Recherche…</p>`;
  await ensureSurahs(Array.from({length:114},(_,k)=>k+1));
  const hits = [];
  for(let s=1; s<=114 && hits.length<300; s++) QTEXT[s].forEach((t,a0)=>{ if(arNorm(t).includes(q)) hits.push([s,a0+1]); });
  box.innerHTML = `<p class="small mut">${hits.length>=300?"Plus de 300":hits.length} verset${hits.length>1?"s":""}${hits.length>60?" (60 premiers affichés)":""}</p>` + hits.slice(0,60).map(([s,a])=>{
    const key = SURAH_PARTS[s].find(k=>P(k).refs.some(r=>r[1]===a));
    return `<button class="card sqv" onclick="passageView('${key}')"><small class="mut">${SUR(s).name} ${a}</small><div class="ar">${verseText([s,a])}</div></button>`; }).join("");
}

/* ---------- Choix du mushaf (style d'écriture) ---------- */
const MUSHAFS = [
  ["amiri", "Classique", "Amiri Quran : calligraphie naskh traditionnelle, proche des Mushaf imprimés"],
  ["sch", "Grands caractères", "Scheherazade : lettres larges et très lisibles, idéal pour débuter"],
  ["naskh", "Moderne", "Noto Naskh : trait net et régulier, comme les livres actuels"],
  ["sys", "Police du téléphone", "L'écriture arabe par défaut de l'appareil"],
];
function setMushaf(k){ S.set.mushaf = k; save(); applySettings(); }
function mushafPick(){
  setTab("me");
  const sample = verseText([1,2]) || "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ";
  $("#app").innerHTML = `${back("go('me')","Moi")}${largeTitle("Mushaf", "Style d'écriture du Coran")}
  <p class="small mut">Le texte reste celui du Mushaf de Médine (lecture de Ḥafṣ ʿan ʿÂṣim, écriture ʿuthmânî) : seul le style des lettres change. Il s'applique partout dans l'app.</p>
  ${MUSHAFS.map(([k,t,d])=>`<button class="card mshf ${(S.set.mushaf||"amiri")===k?"on":""}" onclick="setMushaf('${k}');mushafPick()" data-m="${k}"><div class="sp"><b>${t}</b>${(S.set.mushaf||"amiri")===k?`<span class="pill ok-p">${ic("check")} Choisi</span>`:""}</div>
    <div class="ar mprev">${sample}</div><small class="mut">${d}</small></button>`).join("")}
  <p class="foot" style="text-align:left">Polices libres (licence SIL OFL) : Amiri Quran (Khaled Hosny), Scheherazade New (SIL), Noto Naskh Arabic (Google). Les Mushaf Warsh (Maghreb) et IndoPak utilisent un autre texte et une autre numérotation des versets : ils demandent un travail à part.</p>`;
  toTop();
}
