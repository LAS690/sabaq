/* Sabaq — écran « Téléchargements » (Moi › Réglages › Données) : tout ce qui est gardé sur l'appareil pour le hors-ligne,
   avec sa taille, et la possibilité de supprimer un élément ou tout. La progression (localStorage) n'est jamais touchée. */
const DL_FIXED = {"sabaq-mushaf-txt-v1":1, "sabaq-mushaf-v1":1, "sabaq-audio-v1":1};
let DL_ITEMS = {};                                                  // id → [[nom du cache, requête], …] à supprimer
const dlMB = b => b >= 1048576 ? (b/1048576).toFixed(b >= 10485760 ? 0 : 1).replace(".", ",") + " Mo" : Math.max(1, Math.round(b/1024)) + " Ko";
const dlSize = async r => { const l = +r.headers.get("content-length"); if(l > 0) return l; try{ return (await r.blob()).size; }catch(e){ return 0; } };
const dlRec = id => (RECITERS.find(r => r[0] === id) || [])[1] || id;
async function dlScan(){
  const items = [], add = (id, grp, title, sub, size, reqs) => { const o = items.find(x => x.id === id); if(o){ o.size += size; o.n += reqs.length; o.reqs.push(...reqs); } else items.push({id, grp, title, sub, size, n:reqs.length, reqs}); };
  const names = await caches.keys();
  /* Audio : versets (EveryAyah), sourates entières et minutages (Quran.com), invocations */
  if(names.includes("sabaq-audio-v1")){
    const c = await caches.open("sabaq-audio-v1"), ks = await c.keys(), chap = {};       // chap : URL du fichier entier → [id récitant Quran.com, sourate]
    for(const k of ks){ const m = k.url.match(/reciters\/(\d+)\/audio_files\?chapter=(\d+)/); if(m){ try{ const f = (await (await c.match(k)).json()).audio_files?.[0]; if(f?.audio_url) chap[f.audio_url] = [m[1], +m[2]]; }catch(e){} } }
    for(const k of ks){
      const r = await c.match(k), sz = await dlSize(r), q = [["sabaq-audio-v1", k]]; let m;
      if((m = k.url.match(/everyayah\.com\/data\/(.+)\/(\d{3})(\d{3})\.mp3/))){
        const s = +m[2], rec = decodeURIComponent(m[1]), qid = QDC_ID[rec];
        add("a:" + (qid ? "q" + qid : rec) + ":" + s, "audio", `${s}. ${SUR(s).name}`, dlRec(rec), sz, q);
      } else if(chap[k.url]){
        const [id, s] = chap[k.url], rec = Object.keys(QDC_ID).find(x => QDC_ID[x] == id);
        add("a:q" + id + ":" + s, "audio", `${s}. ${SUR(s).name}`, rec ? dlRec(rec) : "Quran.com", sz, q);
      } else if(/reciters\/(\d+)\/audio_files\?chapter=(\d+)/.test(k.url)){
        const [, id, s] = k.url.match(/reciters\/(\d+)\/audio_files\?chapter=(\d+)/), rec = Object.keys(QDC_ID).find(x => QDC_ID[x] == id);
        add("a:q" + id + ":" + s, "audio", `${s}. ${SUR(+s).name}`, rec ? dlRec(rec) : "Quran.com", sz, q);
      } else if(/hisnmuslim\.com/.test(k.url)) add("duas", "audio", "Invocations (audio)", "Ḥiṣn al-Muslim", sz, q);
      else if(/api\.quran\.com/.test(k.url)) add("seg", "audio", "Mot à mot (minutage)", "Surlignage pendant l'écoute", sz, q);
      else add("autre", "audio", "Autres enregistrements", "", sz, q);
    }
  }
  const whole = async (name, id, title, sub) => {
    if(!names.includes(name)) return; const c = await caches.open(name), ks = await c.keys(); if(!ks.length) return;
    let t = 0; for(const k of ks) t += await dlSize(await c.match(k)); add(id, "texte", title, sub, t, ks.map(k => [name, k]));
  };
  await whole("sabaq-mushaf-txt-v1", "mtxt", "Mushaf en texte (Médine)", "604 pages, tel que sur le Mushaf de Médine");
  await whole("sabaq-mushaf-v1", "msvg", "Pages du Mushaf en image", "Les pages déjà ouvertes (Warsh et anciennes pages)");
  /* Application : nécessaire au hors-ligne, non supprimable */
  let app = 0; for(const n of names.filter(n => n.startsWith("sabaq-v"))){ const c = await caches.open(n); for(const k of await c.keys()) app += await dlSize(await c.match(k)); }
  const est = navigator.storage?.estimate ? await navigator.storage.estimate().catch(() => null) : null;
  return {items, app, usage:est?.usage || 0, quota:est?.quota || 0};
}
async function dlView(){
  setTab("me");
  $("#app").innerHTML = `${back("settingsView()","Réglages")}${largeTitle("Téléchargements", "Disponible hors-ligne", "", true)}<p class="mut small" style="padding:8px 2px">Calcul en cours…</p>`; toTop();
  if(!("caches" in window)){ $("#app").innerHTML = `${back("settingsView()","Réglages")}${largeTitle("Téléchargements", "", "", true)}<p class="mut">Ce navigateur ne permet pas le hors-ligne.</p>`; return; }
  let d; try{ d = await dlScan(); }catch(e){ d = {items:[], app:0, usage:0, quota:0}; }
  DL_ITEMS = {}; d.items.forEach(x => DL_ITEMS[x.id] = x.reqs);
  const sum = a => a.reduce((t, x) => t + x.size, 0), aud = d.items.filter(x => x.grp === "audio"), txt = d.items.filter(x => x.grp === "texte");
  const surs = aud.filter(x => /^a:/.test(x.id)).sort((a, b) => parseInt(a.title) - parseInt(b.title) || a.sub.localeCompare(b.sub));
  const other = aud.filter(x => !/^a:/.test(x.id));
  const row = x => `<div class="set dlrow"><span class="grow"><b>${x.title}</b><small class="mut">${[x.sub, /^a:/.test(x.id) && x.n > 1 && !x.reqs.some(r => /audio_files/.test(r[1].url)) ? x.n + " versets" : "", dlMB(x.size)].filter(Boolean).join(" · ")}</small></span><button class="btn ghost sm" onclick="dlDel('${x.id}')" aria-label="Supprimer ${x.title}">${ic("close")} Supprimer</button></div>`;
  const total = sum(d.items), kid = !!S.set.kid;
  $("#app").innerHTML = `${back("settingsView()","Réglages")}${largeTitle("Téléchargements", "Disponible hors-ligne", "", true)}
  <div class="card"><div class="sp"><b>${kid ? "Sur ton appareil" : "Espace utilisé"}</b><span>${dlMB(total + d.app)}</span></div>
    <p class="small mut" style="margin:6px 0 0">${kid ? "Ce que Sabaq garde pour marcher sans internet. " : ""}Téléchargements : ${dlMB(total)} · Application : ${dlMB(d.app)}${d.quota ? ` · Libre sur l'appareil : ${dlMB(Math.max(0, d.quota - d.usage))}` : ""}</p></div>
  <h2 class="sec">Sourates à écouter</h2>
  ${surs.length ? `<div class="group">${surs.map(row).join("")}</div>` : `<p class="foot" style="text-align:left">Aucune sourate téléchargée. Dans Coran › Écouter, touche « Télécharger » pour l'écouter sans réseau.</p>`}
  <h2 class="sec">Texte du Coran</h2>
  ${txt.length ? `<div class="group">${txt.map(row).join("")}</div><p class="foot" style="text-align:left">Le Mushaf en texte se re-télécharge tout seul la prochaine fois que tu l'ouvres avec internet.</p>` : `<p class="foot" style="text-align:left">Rien de téléchargé : le Mushaf en texte se garde dès que tu l'ouvres une fois.</p>`}
  ${other.length ? `<h2 class="sec">Autres</h2><div class="group">${other.map(row).join("")}</div>` : ""}
  <h2 class="sec">Application</h2>
  <div class="group"><div class="set"><span class="grow"><b>Sabaq (pages, textes, lettres)</b><small class="mut">Nécessaire pour ouvrir l'app sans internet · ${dlMB(d.app)}</small></span></div></div>
  ${total ? `<button class="btn wide" style="margin-top:16px;background:var(--ko);color:#fff" onclick="dlDelAll()">${ic("close")} Tout supprimer (${dlMB(total)})</button>` : ""}
  <p class="foot" style="text-align:left">Supprimer un téléchargement n'efface jamais ta progression.</p>`;
}
async function dlRemove(reqs){ DLS.t = 0; for(const [n, k] of reqs){ try{ await (await caches.open(n)).delete(k); }catch(e){} } }
function dlDel(id){
  const reqs = DL_ITEMS[id]; if(!reqs) return;
  ask("Supprimer ce téléchargement ?", "Il ne sera plus disponible sans internet. Ta progression n'est pas touchée.", "Supprimer", async () => { await dlRemove(reqs); toast("Supprimé"); dlView(); }, true);
}
function dlDelAll(){
  ask("Tout supprimer ?", "Sourates, Mushaf en texte et pages en image seront effacés de cet appareil. L'application reste disponible hors-ligne et ta progression n'est pas touchée.", "Tout supprimer", async () => { await dlRemove(Object.values(DL_ITEMS).flat()); toast("Téléchargements supprimés"); dlView(); }, true);
}

/* v4.5.5 : dans les listes de sourates (Lire, Mémoriser, Écouter), une petite flèche verte « Disponible hors-ligne » sur chaque sourate
   dont l'audio est entièrement téléchargé pour le récitant en cours (fichier entier ou tous les versets) ; rien sinon. */
let DLS = {rec:"", t:0, set:new Set()};
async function dlOffline(rec){
  if(DLS.rec === rec && Date.now() - DLS.t < 8000) return DLS.set;
  const set = new Set();
  try{
    const c = await caches.open("sabaq-audio-v1"), ks = (await c.keys()).map(k => k.url), have = new Set(ks), qid = QDC_ID[rec], cnt = {};
    const pre = `https://everyayah.com/data/${rec}/`;
    for(const u of ks) if(u.startsWith(pre)){ const s = +u.slice(pre.length, pre.length + 3); cnt[s] = (cnt[s] || 0) + 1; }
    for(const s of SURAHS) if(cnt[s.n] >= s.v) set.add(s.n);
    if(qid && !isWarsh()) for(const u of ks){ const m = (u.includes("reciters/" + qid + "/") ? u.match(/audio_files\?chapter=(\d+)/) : null); if(!m || set.has(+m[1])) continue;
      try{ const f = (await (await c.match(u)).json()).audio_files?.[0]; if(f?.audio_url && have.has(f.audio_url)) set.add(+m[1]); }catch(e){} }
  }catch(e){}
  DLS = {rec, t:Date.now(), set}; return set;
}
async function dlPaint(el, rec){
  if(!el || !("caches" in window)) return; const set = await dlOffline(rec || curRec());
  if(!set.size) return;
  el.querySelectorAll(".srow[data-s]").forEach(r => { if(!set.has(+r.dataset.s) || r.querySelector(".dlok")) return;
    const m = document.createElement("span"); m.className = "dlok"; m.setAttribute("role", "img"); m.setAttribute("aria-label", "Disponible hors-ligne"); m.title = "Disponible hors-ligne · toucher pour supprimer"; m.innerHTML = ic("download");
    m.onclick = e => { e.stopPropagation(); e.preventDefault(); dlAskSurah(+r.dataset.s, rec || curRec()); };
    const ar = r.querySelector(".sar"); ar ? ar.after(m) : r.appendChild(m); });
}

/* Toucher la flèche d'une sourate : confirmation, puis suppression de l'audio de cette sourate pour ce récitant (la progression n'est pas touchée) */
function dlAskSurah(s, rec){
  ask("Supprimer le téléchargement de cette sourate ?", `${s}. ${SUR(s).name} · ${dlRec(rec)}. Elle ne sera plus disponible sans internet. Ta progression n'est pas touchée.`, "Supprimer", async () => {
    const c = await caches.open("sabaq-audio-v1"), ks = await c.keys(), pre = `https://everyayah.com/data/${rec}/`, qid = QDC_ID[rec];
    for(const k of ks){
      if(k.url.startsWith(pre) && +k.url.slice(pre.length, pre.length + 3) === s) await c.delete(k);
      else if(qid && k.url.includes("reciters/" + qid + "/") && k.url.endsWith("chapter=" + s + "&segments=true")){ try{ const f = (await (await c.match(k)).json()).audio_files?.[0]; if(f?.audio_url) await c.delete(f.audio_url); }catch(e){} await c.delete(k); }
    }
    delete LNCH[rec + ":" + s]; DLS.t = 0;
    document.querySelectorAll(`.srow[data-s="${s}"] .dlok`).forEach(x => x.remove()); toast("Téléchargement supprimé");
  }, true);
}
