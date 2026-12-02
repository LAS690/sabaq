/* ============================================================
   Sabaq — v2.7 : traduction française des sens du Coran
   Muhammad Hamidullah, édition revue par le Complexe du Roi Fahd (Médine), telle que publiée par
   QuranEnc.com (traductions vérifiées sous la supervision de savants). Données : data/fr/<sourate>.json,
   une entrée [texte, notes] par verset (scripts/build_fr.py). Les appels de note « [12] » deviennent
   un petit numéro qu'on touche pour lire la note.
   Seul le Coran est traduit ainsi : les invocations hors Coran gardent leur propre traduction.
   ============================================================ */
const QFR = {};
const frOn = () => S.set.fr !== false;
async function ensureFr(list){
  await Promise.all(uniq(list).filter(n=>!QFR[n]).map(async n=>{ try{ const r = await fetch(`data/fr/${n}.json`); if(r.ok) QFR[n] = await r.json(); }catch(e){} }));
}
const frRaw = ([s,a]) => QFR[s]?.[a-1] || null;
/* texte seul, sans appels de note (invocations, lecture continue) */
const frPlain = ref => (frRaw(ref)?.[0] || "").replace(/\s*\[\d+\]/g, "").trim();
function frHTML(ref, cls=""){
  const x = frRaw(ref); if(!x) return "";
  const txt = esc(x[0]).replace(/\s*\[(\d+)\]/g, (_,n)=>`<button class="fnr" onclick="event.stopPropagation();frNote(this)" aria-label="Note ${n}">${n}</button>`);
  const note = x[1] ? `<div class="fnt" hidden>${esc(x[1]).replace(/\[(\d+)\]/g, "<b>$1.</b>")}</div>` : "";
  return `<div class="fr ${cls}">${txt}${note}</div>`;
}
function frNote(b){ const n = b.closest(".fr")?.querySelector(".fnt"); if(n) n.hidden = !n.hidden; haptic(); }
/* plusieurs versets à la suite (invocations du Coran) */
const frJoin = refs => refs.map(r=>frPlain(r)).filter(Boolean).join(" ");
const FR_SRC = "Traduction des sens : M. Hamidullah, éd. du Complexe du Roi Fahd";
/* Invocation : traduction validée — Hamidullah pour le Coran, « La Citadelle du Musulman » (éd. des deux Saintes Mosquées)
   pour les invocations de la Sunna ; à défaut, le sens donné par l'app, signalé comme tel. */
function duaFrText(it){
  if(it.sura) return {t:it.fr, src:"", raw:true};   // sourate entière : jamais la traduction d'une invocation au même id
  if(it.q){ const t = frJoin(it.q); return t ? {t, src:FR_SRC} : {t:it.fr, src:"", raw:true}; }
  if(DUA_FR_Q[it.id]) return {t:DUA_FR_Q[it.id], src:FR_SRC};
  const t = (it.ev && DUA_FR_E[it.id]) || DUA_FR[it.id];
  if(t) return {t, src:DUA_FR_SRC};
  return {t:it.fr, src:"Sens donné par Sabaq (pas de traduction validée trouvée)", raw:true};
}
function duaFrHTML(it){
  const x = duaFrText(it);
  return `<p class="dfr">${x.raw ? x.t : esc(x.t)}</p>${x.src?`<p class="frsrc">${x.src}</p>`:""}`;
}
async function frToggle(after){
  S.set.fr = !frOn(); save();
  if(frOn()){ const ss = Object.keys(QTEXT).map(Number); await ensureFr(ss); }
  haptic(); after && after();
}
