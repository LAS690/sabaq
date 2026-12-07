/* ============================================================
   Sabaq — lecture phonétique d'un verset (texte uthmani Tanzil)
   Conventions de l'app : â î û = voyelles longues, ʿ = ʿayn, ' = hamza,
   ḥ = ḥâ', ṣ ḍ ṭ ẓ = ص ض ط ظ, comme dans les noms des lettres (lettres emphatiques ; خ غ ق, lourdes
   elles aussi, ne sont pas marquées). On lit comme le récitant :
   alif waṣla, lettres solaires, assimilations (idghâm), iqlâb, arrêt en fin de verset.
   Une aide pour débuter : la référence reste le texte arabe et l'oreille.
   ============================================================ */
const PH_LAT = {"ب":"b","ت":"t","ث":"th","ج":"j","ح":"ḥ","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"ṣ","ض":"ḍ","ط":"ṭ","ظ":"ẓ","ع":"ʿ","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y","ى":"y","ة":"t","ء":"'","أ":"'","إ":"'","ؤ":"'","ئ":"'"};
const PH_MUQ = {"الم":"alif-lâm-mîm","المص":"alif-lâm-mîm-ṣâd","الر":"alif-lâm-râ","المر":"alif-lâm-mîm-râ","كهيعص":"kâf-hâ-yâ-ʿayn-ṣâd","طه":"ṭâ-hâ","طسم":"ṭâ-sîn-mîm","طس":"ṭâ-sîn","يس":"yâ-sîn","ص":"ṣâd","حم":"ḥâ-mîm","عسق":"ʿayn-sîn-qâf","ق":"qâf","ن":"nûn"};
const PH_MUQ_SURAHS = [2,3,7,10,11,12,13,14,15,19,20,26,27,28,29,30,31,32,36,38,40,41,42,43,44,45,46,50,68];
const PH = {F:"َ",K:"ِ",D:"ُ",SUK:"ْ",SH:"ّ",TF:"ً",TK:"ٍ",TD:"ٌ",DAG:"ٰ",MAD:"ٓ",Z0:"۟",Z1:"۠",IQ1:"ۢ",IQ2:"ۭ",SW:"ۥ",SY:"ۦ"};

function phClusters(w){
  w = w.replace(/﻿/g,"").replace(/ـٔ/g,"ء").replace(/ٔ/g,"ء").replace(/ـ/g,"");
  const o = [];
  for(const ch of w){
    if(/[ً-ٰٟۖ-ۭ]/.test(ch) && o.length) o[o.length-1].m += ch;
    else o.push({b:ch, m:""});
  }
  return o;
}
const phHas = (c,k) => c && c.m.includes(PH[k]);
const lengthen = (s, v) => s.endsWith(v) ? s.slice(0,-1)+{a:"â",i:"î",u:"û"}[v] : s;

/* Un mot → {t, endN, firstShadda, firstLat, waslaStart, smallVowelEnd, taEnd} */
function phWord(word, verseStart, verseEnd){
  const cl = phClusters(word);
  let o = "", prev = "", tanF = false, sun = false, waslaStart = false, artLam = false, smallEnd = false, taEnd = false;
  cl.forEach((c,k)=>{
    const b = c.b; smallEnd = false; taEnd = false;
    // ۟ : toujours muette ; ۠ (ex. أَنَا۠) : muette en liaison, prononcée à l'arrêt en fin de verset
    if(phHas(c,"Z0") || (phHas(c,"Z1") && !verseEnd)){ return; }
    if(b === "ٱ"){
      if(o === "" && verseStart){ const n2 = cl[k+2]; o += cl[k+1]?.b === "ل" ? "a" : phHas(n2,"D") ? "u" : "i"; }
      if(o === "") waslaStart = true;
      artLam = cl[k+1]?.b === "ل"; prev = ""; return;
    }
    if(artLam && b === "ل"){ artLam = false;
      if(phHas(c,"SUK")){ o += "l-"; prev=""; return; }                    // lettre lunaire
      if(!/[َ-ِ]/.test(c.m)){ sun = true; prev=""; return; }    // lettre solaire : L muet
    }
    artLam = false;
    const dag = phHas(c,"DAG"), vowel = phHas(c,"F")?"a":phHas(c,"K")?"i":phHas(c,"D")?"u":"";
    const tan = phHas(c,"TF")?"an":phHas(c,"TK")?"in":phHas(c,"TD")?"un":"";
    const bare = !vowel && !tan && !phHas(c,"SUK") && !phHas(c,"SH");
    // Consonne sans voyelle ni soukoun suivie d'une shadda : elle se fond dans la suivante (لِّلنَّاسِ → linnâsi, نَخْلُقكُّم → nakhlukkum)
    if(bare && !dag && !/[اىويٱ]/.test(b) && PH_LAT[b] && phHas(cl[k+1],"SH")) return;
    // Lettres de prolongation
    if(b === "ا" || (b === "ى" && tanF && bare)){ if(tanF){ tanF=false; return; } if(prev==="a"){ o=lengthen(o,"a"); prev=""; } return; }
    if((b==="ى"||b==="و"||b==="ي") && bare){
      if(dag){ o = prev==="a" ? lengthen(o,"a") : o+"â"; prev=""; return; }
      if(b==="ى" && prev==="a"){ o=lengthen(o,"a"); prev=""; return; }
      if((b==="ى"||b==="ي") && prev==="i"){ o=lengthen(o,"i"); prev=""; return; }
      if(b==="و" && prev==="u"){ o=lengthen(o,"u"); prev=""; return; }
    }
    // Consonne
    let lat = PH_LAT[b]; if(lat == null) return;
    if(lat === "'" && (o === "" || o.endsWith("-"))) lat = "";             // hamza en début de mot / après l'article
    if(phHas(c,"SH")) lat = sun ? lat+"-"+lat : (verseStart && k === 0) ? lat : lat+lat;   // shadda sur la 1re lettre du verset : pas de doublement
    else if(sun) lat = lat+"-"+lat;
    sun = false;
    o += lat + vowel + tan;
    tanF = tan === "an";
    prev = tan ? "" : vowel;
    if(b === "ب" && /n$/.test(o.slice(0, o.length-lat.length-vowel.length-tan.length))){        // iqlâb dans le mot : n + b → m
      const k = o.length-lat.length-vowel.length-tan.length; o = o.slice(0,k-1)+"m"+o.slice(k);
    }
    if(dag) { o = prev==="a" ? lengthen(o,"a") : o+"â"; prev=""; }
    if(phHas(c,"SW") && prev==="u"){ o=lengthen(o,"u"); prev=""; smallEnd = true; }
    if(phHas(c,"SY") && prev==="i"){ o=lengthen(o,"i"); prev=""; smallEnd = true; }
    taEnd = b === "ة";
  });
  if(/لله(م)?$/.test(stripMarks(word).replace(/^[وفبتل]?ا?/,"")) || /^ا?لله/.test(stripMarks(word)))
    o = o.replace(/l-lah|llah/, "llâh");
  return {t:o, endN:/n$/.test(o) && (/[ً-ٍ]/.test(word) || [...word].reverse().find(ch=>/[ء-ي]/.test(ch))==="ن"), first:cl[0], lastC:cl[cl.length-1], waslaStart, smallEnd, taEnd, raw:word};
}

/* Phonétique d'un verset : tableau aligné sur tokens(verset) */
function phonetic(text, s, a){
  const words = tokens(text);
  if(a <= 2 && PH_MUQ_SURAHS.includes(s)){
    const m = PH_MUQ[stripMarks(words[0]||"")];
    if(m && (words[0].includes("ٓ") || words.length===1 || s===20)) { const rest = phonetic(words.slice(1).join(" "), 0, 99); return [m, ...rest]; }
  }
  const W = words.map((w,k)=>phWord(w, k===0, k===words.length-1));
  for(let k=0;k<W.length;k++){
    const cur = W[k], nx = W[k+1];
    if(!nx) continue;
    if(nx.waslaStart) cur.t = cur.t.replace(/[âîû]$/, m=>({â:"a",î:"i",û:"u"})[m]);   // voyelle longue raccourcie devant waṣla
    if(nx.waslaStart && /n$/.test(cur.t) && /[ًٌٍ]/.test(cur.raw)) cur.t += "i";         // tanwîn + waṣla : kasra de liaison (nûḥuni bnahû)
    if(cur.endN && nx.first?.b === "ب") cur.t = cur.t.slice(0,-1)+"m";                       // iqlâb entre deux mots
    // Assimilation (idghâm) : n final + lettre suivante avec shadda (ي ن م و ل ر)
    if(cur.endN && nx.first && /[ينمولر]/.test(nx.first.b) && phHas(nx.first,"SH")){
      const l = PH_LAT[nx.first.b]; cur.t = cur.t.slice(0,-1) + l; if(nx.t.startsWith(l+l)) nx.t = nx.t.slice(l.length);
    } else if(nx.first && phHas(nx.first,"SH") && cur.lastC && !/[اىويٱ]/.test(cur.lastC.b) && PH_LAT[cur.lastC.b] && !/[ً-ْ]/.test(cur.lastC.m)){
      // Consonne finale sans voyelle + lettre avec shadda : elle s'y fond (qat tabayyana, qur rabbi, rkam maʿanâ)
      const l = PH_LAT[nx.first.b], p = PH_LAT[cur.lastC.b];
      if(l && cur.t.endsWith(p)){ cur.t = cur.t.slice(0,-p.length)+l; if(nx.t.startsWith(l+l)) nx.t = nx.t.slice(l.length); }
    } else if(nx.first && phHas(nx.first,"SH")){                                               // même consonne qui se rejoint
      const l = PH_LAT[nx.first.b]; if(l && cur.t.endsWith(l) && nx.t.startsWith(l+l)) nx.t = nx.t.slice(l.length);
    }
  }
  // Arrêt (waqf) en fin de verset
  const last = W[W.length-1];
  if(last){
    let t = last.t;
    if(last.taEnd) t = t.replace(/t(a|i|u|an|in|un)$/, "h");
    else if(last.smallEnd) t = t.slice(0,-1);
    else if(/an$/.test(t) && /[ً]/.test(last.raw||"")) t = t.replace(/an$/, "â");
    else if(/(un|in)$/.test(t) && /[ٌٍ]/.test(last.raw||"")) t = t.slice(0,-2);
    else if(/.[aiu]$/.test(t)) t = t.slice(0,-1);
    last.t = t;
  }
  return W.map(w=>w.t);
}
