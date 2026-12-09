/* ============================================================
   Sabaq — le parcours : unités → leçons
   Progression inspirée de la Qaida Nouraniya : lettres → formes → voyelles →
   soukoun/shadda/tanwîn → voyelles longues → mots → tajwîd
   ============================================================ */
const ALL_L = LETTERS.map(l=>l.i);
const NO_ALIF = ALL_L.filter(i=>i>0);
const sylIds = (v, ids=NO_ALIF) => ids.map(i=>`S${i}_${v}`);
const lettersOf = s => [...s].map(L);
const sylTable = (v, ids=NO_ALIF) => ({k:"table", v, ids});

const UNITS = [
  { id:"u1", icon:"أ", title:"L'alphabet", sub:"Reconnaître et prononcer les 28 lettres", color:"#34d399",
    lessons:[
      ...LETTER_GROUPS.map((g,k)=>({ id:"a"+(k+1), title:g.n, sub:g.d,
        teach:g.ids.map(i=>({k:"letter",i})), items:g.ids.map(i=>"L"+i),
        types:["name","letter","sound","listen","similar"], n:10, pairs:true })),
      { id:"a8", title:"Les sosies", sub:"Lettres qui ne diffèrent que par les points",
        teach:[{k:"concept", title:"Les points font toute la différence", ar:"ب ت ث ن ي",
          html:"Beaucoup de lettres ont <b>le même corps</b> et ne changent que par le <b>nombre</b> et la <b>position</b> des points. Astuce : regarde toujours d'abord les points !<div class='fam'>"+SIMILAR.map(g=>`<span class="ar">${[...g].join(" ")}</span>`).join("")+"</div>"}],
        items:uniq(SIMILAR.join("").split("")).map(c=>"L"+L(c)), types:["similar","letter","name"], n:12 },
      { id:"a9", title:"Légères & lourdes", sub:"ت / ط · س / ص · د / ض · ذ / ظ",
        teach:[{k:"concept", title:"Le secret des lettres lourdes", ar:"ت ط · س ص · د ض · ذ ظ",
          html:"Une lettre <b>lourde</b> se dit l'arrière de la langue relevé vers le palais, la bouche « pleine » : la voix devient <b>grave</b>. Il y en a 7 : <span class='ar'>خ ص ض غ ط ق ظ</span>. Dans Sabaq, les 4 plus lourdes (<span class='ar'>ص ض ط ظ</span>) s'écrivent avec un <b>point dessous</b> (<b>ṣ, ḍ, ṭ, ẓ</b>), et leurs sœurs légères sans point (s, d, t, dh). Les 3 autres lettres lourdes gardent kh, gh, q.", pairs:PAIRS_LH}],
        items:PAIRS_LH.flat().map(i=>"L"+i), types:["letter","sound","similar","listen"], n:10 },
      { id:"a10", title:"Bilan de l'alphabet", sub:"20 questions sur les 28 lettres", check:true,
        teach:[], items:ALL_L.map(i=>"L"+i), types:["name","letter","sound","similar","listen"], n:20 }
    ]},
  { id:"u2", icon:"ـبـ", title:"Les lettres attachées", sub:"Début, milieu, fin de mot", color:"#60a5fa",
    lessons:[
      ...[["بتثني","La famille de la barque"],["جحخعغ","Crochets et gorges"],["سشصضطظ","Dents et boucles"],["فقكلمه","Boucles et grands traits"],["ادذرزو","Les 6 lettres qui ne s'attachent pas à gauche"]]
      .map(([s,t],k)=>({ id:"f"+(k+1), title:t, sub:[...s].join(" "),
        teach:[...(k===0?[{k:"concept",title:"Les lettres s'attachent",ar:"بسم",html:"En arabe, les lettres d'un mot sont <b>liées entre elles</b>, comme en écriture cursive. Chaque lettre a donc jusqu'à <b>4 formes</b> : seule, en début, au milieu et en fin de mot. Bonne nouvelle : le « corps » reste presque toujours reconnaissable."}]:[]),
                ...(k===4?[{k:"concept",title:"Les lettres « égoïstes »",ar:"ا د ذ ر ز و",html:"Ces 6 lettres s'attachent à la lettre d'<b>avant</b>, mais <b>jamais</b> à celle d'après. La lettre suivante reprend alors sa forme de début de mot. C'est pour ça qu'on voit des « trous » dans certains mots comme <span class='ar'>وَرَدَ</span>."}]:[]),
                ...lettersOf(s).map(i=>({k:"form",i}))],
        items:lettersOf(s).map(i=>"F"+i), types:["form","formpick"], n:10 })),
      { id:"f6", title:"Bilan des formes", sub:"Reconnaître les lettres dans toutes les positions", check:true,
        teach:[], items:ALL_L.map(i=>"F"+i), types:["form","formpick"], n:15 }
    ]},
  { id:"u3", icon:"بَ", title:"Les voyelles courtes", sub:"Fatha, kasra, damma : lire des syllabes", color:"#fbbf24",
    lessons:[
      { id:"v1", title:"La fatha  ـَ", sub:"Le son « a »", teach:[{k:"vowel",v:"fa"}, sylTable("fa")], items:sylIds("fa"), types:["sread","svowel"], n:10, pairs:true },
      { id:"v2", title:"La kasra  ـِ", sub:"Le son « i »", teach:[{k:"vowel",v:"ki"}, sylTable("ki")], items:sylIds("ki"), types:["sread","svowel"], n:10, pairs:true },
      { id:"v3", title:"La damma  ـُ", sub:"Le son « u »", teach:[{k:"vowel",v:"da"}, sylTable("da")], items:sylIds("da"), types:["sread","svowel"], n:10, pairs:true },
      { id:"v4", title:"Les 3 voyelles mélangées", sub:"a, i ou u ?", teach:[], items:[...sylIds("fa"),...sylIds("ki"),...sylIds("da")], types:["sread","svowel"], n:14 },
      { id:"v5", title:"Voyelles et lettres lourdes", sub:"خ ص ض غ ط ق ظ assombrissent le son",
        teach:[{k:"concept",title:"Le « a » plein et grave",ar:"خَ صَ ضَ غَ طَ قَ ظَ",html:"Sur les 7 lettres lourdes (<span class='ar'>خ ص ض غ ط ق ظ</span>), la fatha devient pleine et grave : l'arrière de la langue se relève et la voix résonne au fond de la bouche. Attention : ce n'est pas un « o », les lèvres ne s'arrondissent pas. Compare <span class='ar'>قَ</span> et <span class='ar'>صَ</span> avec <span class='ar'>كَ</span> et <span class='ar'>سَ</span>, plus clairs."}],
        items:["fa","ki","da"].flatMap(v=>sylIds(v,lettersOf(HEAVY7+"كسدت"))), types:["sread","svowel"], n:10 }
    ]},
  { id:"u4", icon:"بّ", title:"Soukoun, shadda, tanwîn", sub:"Les signes qui changent tout", color:"#f472b6",
    lessons:[
      { id:"s1", title:"Le soukoun  ـْ", sub:"Pas de voyelle : « ab », « am »", teach:[{k:"vowel",v:"su"}, sylTable("su",lettersOf("بتدرسفقكلمن"))], items:sylIds("su"), types:["sread","svowel"], n:10, pairs:true },
      { id:"s2", title:"La shadda  ـّ", sub:"Lettre doublée : « abba »", teach:[{k:"vowel",v:"sh"}, sylTable("sh",lettersOf("بتدرسلمن"))], items:sylIds("sh"), types:["sread","svowel"], n:10 },
      { id:"s3", title:"Le tanwîn  ـً ـٍ ـٌ", sub:"an, in, un", teach:[{k:"vowel",v:"an"},{k:"vowel",v:"in"},{k:"vowel",v:"un"}, sylTable("an",lettersOf("بتدرسلمن"))], items:[...sylIds("an"),...sylIds("in"),...sylIds("un")], types:["sread","svowel"], n:12 },
      { id:"s4", title:"Bilan des signes", sub:"Tous les signes mélangés", check:true, teach:[], items:["fa","ki","da","su","sh","an","in","un"].flatMap(v=>sylIds(v)), types:["sread","svowel"], n:15 }
    ]},
  { id:"u5", icon:"بَا", title:"Les voyelles longues", sub:"Le madd : â, î, û", color:"#a78bfa",
    lessons:[
      { id:"m1", title:"Le « â » long  ـَا", sub:"Fatha + alif", teach:[{k:"vowel",v:"ma"}, sylTable("ma")], items:sylIds("ma"), types:["sread","long"], n:10 },
      { id:"m2", title:"Le « î » et le « û »", sub:"Kasra + yâ' · Damma + wâw", teach:[{k:"vowel",v:"mi"},{k:"vowel",v:"mu"}, sylTable("mi",lettersOf("بتسقلمن")), sylTable("mu",lettersOf("بتسقلمن"))], items:[...sylIds("mi"),...sylIds("mu")], types:["sread","svowel"], n:12 },
      { id:"m3", title:"Court ou long ?", sub:"La différence qui change le sens", teach:[{k:"concept",title:"Tenir le son",ar:"بَ ← بَا",html:"Une voyelle courte dure <b>1 temps</b>, une voyelle longue <b>2 temps</b> (le temps de plier un doigt). Dans le Coran, confondre les deux peut changer le sens du mot !"}],
        items:[...sylIds("ma"),...sylIds("fa"),...sylIds("mi"),...sylIds("ki")], types:["long","sread"], n:12, check:true }
    ]},
  { id:"u6", icon:"قُلْ", title:"Lire des mots du Coran", sub:"Mots réels, avec l'audio du récitant", color:"#2dd4bf",
    lessons:[
      { id:"w1", title:"Signes de l'écriture coranique", sub:"Hamza, tâ' marbûṭa, alif waṣla…", teach:SPECIALS.map((_,k)=>({k:"special",x:k})), items:SPECIALS.map((_,k)=>"X"+k), types:["xname","xrole"], n:10 },
      { id:"w2", title:"Premiers mots", sub:"Des mots courts et fréquents du Coran", teach:["قُلْ","هُوَ","لَمْ","خَلَقَ","رَبِّ"].map(a=>({k:"word",w:W(a)})),
        items:["قُلْ","هُوَ","لَمْ","مَا","مِن","خَلَقَ","رَبِّ","يَوْمِ","كَيْفَ","فَعَلَ","أَحَدٌ","ٱقْرَأْ"].map(a=>"W"+W(a)), types:["wread","whear","wbuild"], n:12, pairs:true },
      { id:"w3", title:"« Al- » lunaire", sub:"On prononce le L : al-qamar",
        teach:[{k:"concept",title:"Les lettres lunaires",ar:"ٱلْقَمَر",html:"« ٱلْ » = « le / la ». Devant les 14 lettres <b>lunaires</b> (<span class='ar'>ا ب ج ح خ ع غ ف ق ك م ه و ي</span>), on <b>prononce le L</b>, qui porte un soukoun : <span class='ar'>ٱلْحَمْدُ</span> = « al-ḥamdu ». Moyen mnémotechnique : « Ibghi ḥajjaka wa khaf ʿaqîmah »."}],
        items:[...ALL_L.filter(i=>!LETTERS[i].sun).map(i=>"Z"+i), ...["ٱلْحَمْدُ","ٱلْفَلَقِ","وَٱلْعَصْرِ","ٱلْكَوْثَرَ","ٱلْقَدْرِ","وَٱلْفَجْرِ","ٱلْمُسْتَقِيمَ"].map(a=>"W"+W(a))], types:["sun","wread","whear"], n:12 },
      { id:"w4", title:"« Al- » solaire", sub:"Le L disparaît : ash-shams",
        teach:[{k:"concept",title:"Les lettres solaires",ar:"ٱلشَّمْس",html:"Devant les 14 lettres <b>solaires</b> (<span class='ar'>ت ث د ذ ر ز س ش ص ض ط ظ ل ن</span>), le L <b>ne se prononce pas</b> : la lettre suivante prend une <b>shadda</b> et se double. <span class='ar'>ٱلشَّمْس</span> = « ash-shams », pas « al-shams »."}],
        items:[...ALL_L.filter(i=>LETTERS[i].sun).map(i=>"Z"+i), ...["ٱلنَّاسِ","ٱلرَّحْمَٰنِ","ٱلرَّحِيمِ","ٱلدِّينِ","ٱلصَّمَدُ","وَٱلشَّمْسِ","وَٱلتِّينِ","وَٱلضُّحَىٰ"].map(a=>"W"+W(a))], types:["sun","wread","whear"], n:12 },
      { id:"w5", title:"Al-Fâtiḥa · versets 1 à 4", sub:"Lire mot à mot", teach:["بِسْمِ","ٱللَّهِ","ٱلْعَٰلَمِينَ","مَٰلِكِ"].map(a=>({k:"word",w:W(a)})),
        items:["بِسْمِ","ٱللَّهِ","ٱلرَّحْمَٰنِ","ٱلرَّحِيمِ","ٱلْحَمْدُ","لِلَّهِ","رَبِّ","ٱلْعَٰلَمِينَ","مَٰلِكِ","يَوْمِ","ٱلدِّينِ"].map(a=>"W"+W(a)), types:["wread","whear","wbuild","wmean"], n:14, pairs:true },
      { id:"w6", title:"Al-Fâtiḥa · versets 5 à 7", sub:"Lire mot à mot", teach:["إِيَّاكَ","ٱهْدِنَا","ٱلضَّآلِّينَ"].map(a=>({k:"word",w:W(a)})),
        items:["إِيَّاكَ","نَعْبُدُ","نَسْتَعِينُ","ٱهْدِنَا","ٱلصِّرَٰطَ","ٱلْمُسْتَقِيمَ","ٱلَّذِينَ","أَنْعَمْتَ","عَلَيْهِمْ","غَيْرِ","ٱلْمَغْضُوبِ","وَلَا","ٱلضَّآلِّينَ"].map(a=>"W"+W(a)), types:["wread","whear","wbuild","wmean"], n:14, pairs:true },
      { id:"w7", title:"Al-Ikhlâṣ & An-Nâs", sub:"Les mots des sourates protectrices", teach:["أَعُوذُ","يُولَدْ","ٱلصَّمَدُ"].map(a=>({k:"word",w:W(a)})),
        items:["ٱللَّهُ","ٱلصَّمَدُ","يَلِدْ","يُولَدْ","كُفُوًا","أَعُوذُ","بِرَبِّ","مَلِكِ","إِلَٰهِ","ٱلنَّاسِ"].map(a=>"W"+W(a)), types:["wread","whear","wbuild","wmean"], n:12, check:true }
    ]},
  { id:"u7", icon:"مٓ", title:"Les bases du tajwîd", sub:"Réciter comme il se doit", color:"#fb7185",
    lessons:[
      ["Le nûn sâkin et le tanwîn","4 règles à connaître",["izhar","ikhfa","idgham","idghamb","iqlab"]],
      ["Ghunna et mîm sâkin","La nasalisation",["ghunna","ikhfashafawi","idghamshafawi","izharshafawi"]],
      ["Qalqala et lettres lourdes","Le rebond et la voix pleine",["qalqala","heavy"]],
      ["Les allongements (madd)","2, 4, 5 ou 6 temps",["madd_asli","madd_muttasil","madd_munfasil","madd_lazim"]],
      ["Lâm, râ' et l'arrêt","Finitions",["lam","ra","waqf"]]
    ].map(([t,s,ids],k)=>({ id:"t"+(k+1), title:t, sub:s, teach:ids.map(id=>({k:"taj",id})), items:ids.map(id=>"T"+id), types:["tj"], n:Math.max(6,ids.length*2) }))
  }
];
const LESSONS = UNITS.flatMap(u=>u.lessons.map(l=>(l.unit=u, l)));
const lessonById = id => LESSONS.find(l=>l.id===id);
const isDone = id => !!S.done[id];
function isUnlocked(id){
  if(S.unlockAll) return true;
  const k = LESSONS.findIndex(l=>l.id===id);
  return k===0 || isDone(LESSONS[k-1].id) || isDone(id);
}
const nextLesson = () => LESSONS.find(l=>!isDone(l.id) && isUnlocked(l.id));

/* -------- Description d'un élément (pour listes et révisions) -------- */
function itemInfo(id){
  const p = id[0], r = id.slice(1);
  if(p==="L"){ const l=LETTERS[+r]; return {ar:l.c, fr:l.n, kind:"Lettre"}; }
  if(p==="F"){ const l=LETTERS[+r]; return {ar:formOf(l.c,"m"), fr:l.n+" (formes)", kind:"Forme"}; }
  if(p==="S"){ const [i,v]=r.split("_"); const s=syl(+i,v); return {ar:s.ar, fr:s.tr, kind:"Syllabe"}; }
  if(p==="X"){ const x=SPECIALS[+r]; return {ar:x.g, fr:x.n, kind:"Signe"}; }
  if(p==="Z"){ const l=LETTERS[+r]; return {ar:"ٱل"+l.c, fr:l.sun?"solaire":"lunaire", kind:"Al-"}; }
  if(p==="W"){ const w=WORDS[+r]; return {ar:w.ar, fr:w.tr, kind:"Mot"}; }
  if(p==="T"){ const t=TJ(r); return {ar:t.ex[0][0], fr:t.t, kind:"Tajwîd"}; }
  return {ar:"?",fr:id,kind:""};
}
