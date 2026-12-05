/* ============================================================
   Sabaq — le Coran complet : métadonnées, texte local, passages
   (sourates, parties de sourates, quarts de hizb), programmes
   ============================================================ */
const SURAH_FR = ["L'Ouverture","La Vache","La Famille d'Imran","Les Femmes","La Table servie","Les Bestiaux","Al-Aʿrâf","Le Butin","Le Repentir","Jonas","Hûd","Joseph","Le Tonnerre","Abraham","Al-Ḥijr","Les Abeilles","Le Voyage nocturne","La Caverne","Marie","Ṭâ-Hâ","Les Prophètes","Le Pèlerinage","Les Croyants","La Lumière","Le Discernement","Les Poètes","Les Fourmis","Le Récit","L'Araignée","Les Romains","Luqmân","La Prosternation","Les Coalisés","Saba'","Le Créateur","Yâ-Sîn","Les Rangés","Ṣâd","Les Groupes","Le Pardonneur","Les Versets détaillés","La Consultation","L'Ornement","La Fumée","L'Agenouillée","Al-Aḥqâf","Muḥammad","La Victoire éclatante","Les Appartements","Qâf","Qui éparpillent","Aṭ-Ṭûr","L'Étoile","La Lune","Le Tout Miséricordieux","L'Événement","Le Fer","La Discussion","L'Exode","L'Éprouvée","Le Rang","Le Vendredi","Les Hypocrites","La Grande Perte","Le Divorce","L'Interdiction","La Royauté","La Plume","Celle qui montre la vérité","Les Voies d'ascension","Noé","Les Djinns","L'Enveloppé","Le Revêtu d'un manteau","La Résurrection","L'Homme","Les Envoyés","La Nouvelle","Les Anges qui arrachent","Il s'est renfrogné","L'Obscurcissement","La Rupture","Les Fraudeurs","La Déchirure","Les Constellations","L'Astre nocturne","Le Très-Haut","L'Enveloppante","L'Aube","La Cité","Le Soleil","La Nuit","Le Jour montant","L'Ouverture de la poitrine","Le Figuier","L'Adhérence","La Destinée","La Preuve","La Secousse","Les Coursiers","Le Fracas","La Course aux richesses","Le Temps","Les Calomniateurs","L'Éléphant","Quraysh","L'Ustensile","L'Abondance","Les Infidèles","Le Secours","Les Fibres","Le Monothéisme pur","L'Aube naissante","Les Hommes"];
const SURAH_NAMES = ["Al-Fâtiḥa", "Al-Baqara", "Âl ʿImrân", "An-Nisâ'", "Al-Mâ'ida", "Al-Anʿâm", "Al-Aʿrâf", "Al-Anfâl", "At-Tawba", "Yûnus", "Hûd", "Yûsuf", "Ar-Raʿd", "Ibrâhîm", "Al-Ḥijr", "An-Naḥl", "Al-Isrâ'", "Al-Kahf", "Maryam", "Ṭâ-Hâ", "Al-Anbiyâ'", "Al-Ḥajj", "Al-Mu'minûn", "An-Nûr", "Al-Furqân", "Ash-Shuʿarâ'", "An-Naml", "Al-Qaṣaṣ", "Al-ʿAnkabût", "Ar-Rûm", "Luqmân", "As-Sajda", "Al-Aḥzâb", "Saba'", "Fâṭir", "Yâ-Sîn", "Aṣ-Ṣâffât", "Ṣâd", "Az-Zumar", "Ghâfir", "Fuṣṣilat", "Ash-Shûrâ", "Az-Zukhruf", "Ad-Dukhân", "Al-Jâthiya", "Al-Aḥqâf", "Muḥammad", "Al-Fatḥ", "Al-Ḥujurât", "Qâf", "Adh-Dhâriyât", "Aṭ-Ṭûr", "An-Najm", "Al-Qamar", "Ar-Raḥmân", "Al-Wâqiʿa", "Al-Ḥadîd", "Al-Mujâdala", "Al-Ḥashr", "Al-Mumtaḥana", "Aṣ-Ṣaff", "Al-Jumuʿa", "Al-Munâfiqûn", "At-Taghâbun", "Aṭ-Ṭalâq", "At-Taḥrîm", "Al-Mulk", "Al-Qalam", "Al-Ḥâqqa", "Al-Maʿârij", "Nûḥ", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyâma", "Al-Insân", "Al-Mursalât", "An-Naba'", "An-Nâziʿât", "ʿAbasa", "At-Takwîr", "Al-Infiṭâr", "Al-Muṭaffifîn", "Al-Inshiqâq", "Al-Burûj", "Aṭ-Ṭâriq", "Al-Aʿlâ", "Al-Ghâshiya", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Aḍ-Ḍuḥâ", "Ash-Sharḥ", "At-Tîn", "Al-ʿAlaq", "Al-Qadr", "Al-Bayyina", "Az-Zalzala", "Al-ʿÂdiyât", "Al-Qâriʿa", "At-Takâthur", "Al-ʿAṣr", "Al-Humaza", "Al-Fîl", "Quraysh", "Al-Mâʿûn", "Al-Kawthar", "Al-Kâfirûn", "An-Naṣr", "Al-Masad", "Al-Ikhlâṣ", "Al-Falaq", "An-Nâs"];
let META = null, SURAHS = [];
const SUR = n => SURAHS[n-1];
const QTEXT = {};

/* v3.3 : connexion faible au premier lancement (rien encore en cache) : 3 essais, réponse vérifiée */
async function loadMeta(){
  let err;
  for(let k = 0; k < 3 && !META; k++){
    if(k) await new Promise(r => setTimeout(r, k * 1500));
    try{ const r = await fetch("data/meta.json", k ? {cache:"reload"} : {}); if(!r.ok) throw new Error("HTTP " + r.status); META = await r.json(); }
    catch(e){ err = e; }
  }
  if(!META) throw err || new Error("meta.json");
  SURAHS = META.surahs.map(([n,_en,ar,v,type])=>({n, name:SURAH_NAMES[n-1], ar, v, type, fr:SURAH_FR[n-1]}));
  buildPassages();
}
async function ensureSurahs(list){
  const need = uniq(list).filter(n=>!QTEXT[n]);
  await Promise.all(need.map(async n=>{ const r = await fetch(`data/quran/${n}.json`); QTEXT[n] = await r.json(); }));
  if(typeof frOn==="function" && frOn()) await ensureFr(list);
  if(typeof tfsOn==="function" && tfsOn()) await ensureTafsir(list);
  if(isWarsh()) await Promise.all(uniq(list).filter(n=>!QWARSH[n]).map(async n=>{ try{ const r = await fetch(`data/warsh/${n}.json`); QWARSH[n] = await r.json(); }catch(e){} }));
}
/* Texte de Warsh (Complexe du Roi Fahd, via fawazahmed0/quran-api, numérotation alignée sur Ḥafṣ) */
const QWARSH = {};
const verseShow = r => (isWarsh() && QWARSH[r[0]]?.[r[1]-1]) || verseText(r);
const basmalaShow = () => isWarsh() ? "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ" : "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
const surahText = n => QTEXT[n] || null;
const verseText = ([s,a]) => QTEXT[s]?.[a-1] || "";
const PHCACHE = {};
const versePhon = ([s,a]) => PHCACHE[s+":"+a] ||= phonetic(verseText([s,a]), s, a);

/* ---- Références ---- */
const refLt = (x,y) => x[0]<y[0] || (x[0]===y[0] && x[1]<y[1]);
function refsBetween(from, to){       // de from (inclus) à to (exclu) ; to = null → fin du Coran
  const out = []; let [s,a] = from;
  while(s<=114 && (!to || refLt([s,a],to))){ out.push([s,a]); a++; if(a>SUR(s).v){ s++; a=1; } }
  return out;
}
const rubOf = ref => { let q=0; META.rub.forEach((r,k)=>{ if(!refLt(ref,r)) q=k; }); return q+1; };     // 1..240
const juzOf = ref => Math.ceil(rubOf(ref)/8);
const refLabel = refs => {
  const a=refs[0], b=refs.at(-1);
  return a[0]===b[0] ? `${SUR(a[0]).name} ${a[1]}–${b[1]}` : `${SUR(a[0]).name} ${a[1]} → ${SUR(b[0]).name} ${b[1]}`;
};

/* ---- Passages (unités de mémorisation) ---- */
let PASSAGES = {}, SURAH_PARTS = {};
function buildPassages(){
  PASSAGES = {}; SURAH_PARTS = {};
  // a) Par sourate : les longues sourates sont coupées aux quarts de hizb
  SURAHS.forEach(s=>{
    let cuts = [1, ...META.rub.filter(r=>r[0]===s.n && r[1]>1).map(r=>r[1])];
    cuts = cuts.filter((c,k)=> k===0 || c-cuts[k-1] >= 4);                       // évite les morceaux minuscules
    if(cuts.length>1 && s.v - cuts.at(-1) + 1 < 4) cuts.pop();
    const MAX = 30;   // un passage trop long est coupé en morceaux égaux
    const parts = cuts.flatMap((c,k)=>{ const end = (cuts[k+1]||s.v+1)-1, len = end-c+1, pieces = Math.ceil(len/MAX), size = Math.ceil(len/pieces);
      return Array.from({length:pieces},(_,p)=>Array.from({length:Math.min(size, len-p*size)},(_,j)=>[s.n,c+p*size+j])); });
    SURAH_PARTS[s.n] = parts.map((refs,k)=>{
      const key = parts.length===1 ? "S"+s.n : `S${s.n}.${k+1}`;
      PASSAGES[key] = {key, refs, title: parts.length===1 ? s.name : `${s.name} · partie ${k+1}/${parts.length}`,
        sub: parts.length===1 ? `${s.fr} · ${s.v} versets` : `versets ${refs[0][1]} à ${refs.at(-1)[1]}`};
      return key;
    });
  });
  // b) Par quart de hizb (rubʿ) : 240 passages, 8 par juz
  META.rub.forEach((r,k)=>{
    const q=k+1, refs = refsBetween(r, META.rub[k+1]||null), juz=Math.ceil(q/8), hizb=Math.ceil(q/4), quart=(k%4)+1;
    PASSAGES["R"+q] = {key:"R"+q, refs, juz, hizb, quart, title:`Juz ${juz} · Hizb ${hizb} · quart ${quart}/4`,
      sub: refLabel(refs)};
  });
}
const P = key => PASSAGES[key];
function passageOrder(){
  const mode = S.hifzMode, ord = S.hifzOrder;
  if(mode==="rub"){
    const juzs = ord==="amma" ? Array.from({length:30},(_,k)=>30-k) : Array.from({length:30},(_,k)=>k+1);
    return juzs.flatMap(j=>Array.from({length:8},(_,k)=>"R"+((j-1)*8+k+1)));
  }
  const ns = ord==="amma" ? [1, ...Array.from({length:113},(_,k)=>114-k)] : Array.from({length:114},(_,k)=>k+1);
  return ns.flatMap(n=>SURAH_PARTS[n]);
}

/* ---- Versets mémorisés (partagés entre tous les modes) ---- */
const rk = ([s,a]) => s+":"+a;
const isMem = ref => !!S.mem[rk(ref)];
const memRatio = refs => refs.length ? refs.filter(isMem).length / refs.length : 0;
const memCount = () => Object.keys(S.mem).length;

/* Migration : anciennes clés numériques (v1.0) → clés de passage "S<n>" + versets mémorisés */
function migrateHifzKeys(){
  let changed = false;
  for(const k of Object.keys(S.hifz)) if(/^\d+$/.test(k)){
    const key = "S"+k; changed = true;
    if(PASSAGES[key]){ S.hifz[key] = {st:{}, done:S.hifz[k].done}; if(S.hifz[k].done) PASSAGES[key].refs.forEach(r=>S.mem[rk(r)]=S.hifz[k].done); }
    delete S.hifz[k];
  }
  for(const k of Object.keys(S.surSrs)) if(/^\d+$/.test(k)){ if(PASSAGES["S"+k]) S.surSrs["S"+k]=S.surSrs[k]; delete S.surSrs[k]; changed = true; }
  if(changed) save();
}
