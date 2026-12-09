/* ============================================================
   Sabaq — tajwîd en couleur (texte uthmani Tanzil)
   4 couleurs, comme dans les Mushaf de tajwîd, simplifiées pour apprendre :
   · vert  = nasalisation (ghunna 2 temps) : نّ مّ, ikhfâ', idghâm avec ghunna, iqlâb, ikhfâ'/idghâm shafawî
   · gris  = lettre écrite mais non prononcée : alif waṣla en liaison, lâm solaire, idghâm sans ghunna, lettres « ۟ » (et « ۠ » hors fin de verset)
   · bleu  = qalqala (ق ط ب ج د sans voyelle ou à l'arrêt) : léger rebond
   · rouge = madd long (signe ٓ) : 4 ou 5 temps devant une hamza, 6 temps devant une shadda ou un soukoun
     (pas en fin de verset sur une lettre de prolongation finale : à l'arrêt, ce madd n'existe pas)
   Règles appliquées par l'app : c'est une aide visuelle, l'oreille et un enseignant restent la référence.
   ============================================================ */
const TJ_MARK = /[ً-ٰٟۖ-ࣰۭ-ࣲ]/;      // v4.5 : + tanwîn « ouverts » (U+08F0-08F2) du texte du Mushaf de Médine
const TJ_VOWEL = /[ً-ࣰْ-ࣲ]/;                // tanwîn, fatha, damma, kasra, shadda, sukûn
const TJ_TANWIN = /[ً-ࣰٍ-ࣲ]/;
const TJ_IZHAR = "ءأإؤئآهعحغخ", TJ_IDG_G = "ينمو", TJ_IDG_N = "لر", TJ_QALQ = "قطبجد";
function tjClusters(w){
  const o = [];
  for(const ch of w.replace(/ـ/g,"")){ if(TJ_MARK.test(ch) && o.length) o[o.length-1].m += ch; else o.push({b:ch, m:"", c:""}); }
  return o;
}
const tjBase = c => c && /[ء-يٱ]/.test(c.b);
/* Analyse d'un verset : pour chaque mot, ses lettres avec la couleur (c) et la règle précise (r) */
function tajAnalyze(text){
  const W = tokens(text).map(tjClusters);
  const nextBase = (i, k) => {                      // 1re lettre prononcée qui suit (même mot ou mot suivant)
    for(let kk=k+1; kk<W[i].length; kk++) if(tjBase(W[i][kk]) && !(W[i][kk].b==="ا" && !TJ_VOWEL.test(W[i][kk].m)) && W[i][kk].b!=="ى") return {c:W[i][kk], same:true};
    for(let ii=i+1; ii<W.length; ii++) for(const c of W[ii]) if(tjBase(c)) return {c, same:false};
    return null;
  };
  W.forEach((cl, i)=>cl.forEach((c, k)=>{
    const b = c.b, m = c.m, last = i===W.length-1 && !cl.slice(k+1).some(tjBase);
    if(m.includes("ٓ") && !(last && (/[اىوي]/.test(b) || /[ۥۦ]/.test(m)))) { c.c = "md"; c.r = "madd"; return; }   // madd long (sauf madda finale à l'arrêt)
    if(m.includes("۟") || (m.includes("۠") && !last)) { c.c = "sl"; c.r = "muet"; return; }        // lettre non prononcée (۠ : prononcée à l'arrêt)
    if(b==="ٱ" && (i>0 || k>0)) { c.c = "sl"; c.r = "wasla"; return; }                               // alif waṣla en liaison
    if(b==="ل" && !TJ_VOWEL.test(m) && (cl[k-1]?.b==="ٱ" || (cl[k-1]?.b==="ل" && cl[k-1].m.includes("ِ"))) && cl[k+1]?.m.includes("ّ")) { c.c = "sl"; c.r = "lam"; return; }   // lâm solaire
    if((b==="ن" || b==="م") && m.includes("ّ")) { c.c = "gh"; c.r = "ghunna"; return; }               // ghunna
    const tanwin = TJ_TANWIN.test(m), noonSak = b==="ن" && !TJ_VOWEL.test(m.replace(/[۟-ۭ]/g,"")) && !last;
    if((tanwin || noonSak) && !last){
      const n = nextBase(i, k); if(n){
        const b2 = n.c.b === "ٱ" ? null : n.c.b;
        if(b2 && !TJ_IZHAR.includes(b2)){
          if(TJ_IDG_N.includes(b2) && !n.same){ c.c = "sl"; c.r = "idghamN"; }                       // idghâm sans ghunna
          else if(b2==="ب"){ c.c = "gh"; c.r = "iqlab"; }                                             // iqlâb
          else if(!TJ_IDG_G.includes(b2)){ c.c = "gh"; c.r = "ikhfa"; }                               // ikhfâ'
          else if(!n.same){ c.c = "gh"; c.r = "idghamG"; }                                            // idghâm avec ghunna
        }
      }
      if(c.c) return;
    }
    if(b==="م" && !/[ً-ّ]/.test(m) && !last){                                   // mîm sâkina
      const n = nextBase(i, k); if(n && (n.c.b==="ب" || n.c.b==="م")) { c.c = "gh"; c.r = n.c.b==="ب" ? "ikhfaS" : "idghamS"; return; }
    }
    if(TJ_QALQ.includes(b) && (m.includes("ْ") || last)){ c.c = "ql"; c.r = "qalqala"; }   // qalqala
  }));
  return W;
}
/* Renvoie, pour un verset, la liste des mots (comme tokens()) avec la couleur des lettres en HTML */
function tajTokens(text){
  return tajAnalyze(text).map(cl=>cl.map(c=>c.c ? `<span class="tj-${c.c}">${c.b}${c.m}</span>` : c.b+c.m).join(""));
}
const tajOn = () => S.set.tajwid !== false && !isWarsh();      // règles de Ḥafṣ
const TJ_LEGEND = [["gh","Ghunna","Nasaliser : le son passe par le nez, 2 temps (نّ مّ, ikhfâ', idghâm avec ghunna, iqlâb, et م sans voyelle devant ب ou م)."],
  ["md","Madd long","Prolonger la voyelle plus que 2 temps (signe ٓ) : 4 ou 5 temps devant une hamza, 6 temps devant une shadda ou un soukoun (et pour les lettres isolées des débuts de sourate)."],
  ["ql","Qalqala","Petit rebond sur ق ط ب ج د quand elles n'ont pas de voyelle ou à l'arrêt."],
  ["sl","Non prononcé","Lettre écrite mais muette : alif de liaison, lâm solaire, idghâm sans ghunna (ن ou tanwîn devant ل ou ر ; pour un tanwîn, seul le son « n » disparaît, la lettre elle-même se lit)."]];
const TJ_LIMITS = "Aide visuelle simplifiée : seules les règles en couleur sont signalées (pas l'iẓhâr, le madd naturel, les lettres lourdes ni le râ'), pour une lecture continue jusqu'à la fin du verset. L'écoute du récitant et un enseignant restent la référence.";
function tajBar(rerender){
  if(isWarsh()) return `<p class="small mut warshnote">Lecture de Warsh : le tajwîd en couleur, la phonétique, le mot à mot et la vérification au micro suivent les règles de Ḥafṣ, ils sont donc masqués.</p>`;
  return `<div class="tjbar"><label class="tjsw"><span>Tajwîd en couleur</span><input type="checkbox" ${tajOn()?"checked":""} onchange="S.set.tajwid=this.checked;save();${rerender}"></label>
    ${tajOn()?`<div class="tjleg">${TJ_LEGEND.map(([k,l,d])=>`<button class="tjc tj-${k}" onclick="tajInfo('${k}')"><i></i>${l}</button>`).join("")}</div><p class="small mut">${TJ_LIMITS}</p>`:""}</div>`;
}
function tajInfo(k){ const x = TJ_LEGEND.find(t=>t[0]===k); toast(`<b>${x[1]}</b> · ${x[2]}`); }
