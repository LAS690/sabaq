/* ============================================================
   Sabaq — v2.9 : tafsîr court sous les versets
   « Résumé de l'Exégèse du noble Coran » (al-Mukhtaṣar fî at-Tafsîr, Centre de Tafsîr pour les études coraniques, Riyad),
   traduction française publiée par QuranEnc.com (traductions vérifiées). Données : data/tafsir/<sourate>.json,
   un texte par verset (scripts/build_tafsir.py). Repliée sous chaque verset : on touche « Tafsîr » pour la lire.
   ============================================================ */
const QTF = {};
const tfsOn = () => !!S.set.tfs;
const TFS_SRC = "Tafsîr : Résumé de l'Exégèse du noble Coran (al-Mukhtaṣar), via QuranEnc";
async function ensureTafsir(list){
  await Promise.all(uniq(list).filter(n=>!QTF[n]).map(async n=>{ try{ const r = await fetch(`data/tafsir/${n}.json`); if(r.ok) QTF[n] = await r.json(); }catch(e){} }));
}
function tfsHTML([s,a]){
  const t = QTF[s]?.[a-1]; if(!t) return "";
  return `<details class="tfs" onclick="event.stopPropagation()"><summary>Tafsîr</summary><p>${esc(t)}</p><p class="frsrc">${TFS_SRC}</p></details>`;
}
async function tfsToggle(after){
  S.set.tfs = !tfsOn(); save();
  if(tfsOn()) await ensureTafsir(Object.keys(QTEXT).map(Number));
  haptic(); after && after();
}
