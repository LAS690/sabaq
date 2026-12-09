/* ============================================================
   Sabaq — contenu pédagogique (lettres, voyelles, mots, tajwîd, sourates)
   ============================================================ */

/* Lettres : c = caractère, n = nom, t = translittération (point dessous ṣ ḍ ṭ ẓ = lettre lourde),
   a = articulation, z = zone (index dans ZONES : 0 lèvres … 5 gorge, 6 côtés de la langue, 7 cavité), h = indice visuel, sun = lettre solaire */
const LETTERS = [
  ["ا","Alif","â","Voyelle longue « â » : le son sort librement de la bouche ouverte, sans point d'appui. Il sert aussi de support à la hamza (coup de glotte, au fond de la gorge). Ne se lie jamais à la lettre suivante.",7,"Un simple trait vertical."],
  ["ب","Bâ'","b","Lèvres fermées puis ouvertes : « b ».",0,"Une barque avec 1 point <b>en dessous</b>."],
  ["ت","Tâ'","t","Bout de la langue contre la base des dents de devant du haut : « t » net et léger.",2,"Même barque, 2 points <b>au-dessus</b>."],
  ["ث","Thâ'","th","Langue entre les dents, souffle doux, comme le « th » anglais de « think ».",1,"Même barque, 3 points au-dessus."],
  ["ج","Jîm","j","Milieu de la langue au palais : « dj » doux.",3,"Un crochet avec 1 point dans le creux."],
  ["ح","Ḥâ'","ḥ","« h » soufflé depuis le milieu de la gorge, comme pour embuer une vitre.",5,"Même crochet, <b>aucun</b> point."],
  ["خ","Khâ'","kh","Frottement en haut de la gorge, comme la « jota » espagnole.",5,"Même crochet, 1 point <b>au-dessus</b>."],
  ["د","Dâl","d","Bout de la langue contre la base des dents de devant du haut : « d » léger. Ne se lie pas à la suivante.",2,"Petit crochet, aucun point."],
  ["ذ","Dhâl","dh","Comme le « th » anglais de « this » (avec la voix). Ne se lie pas.",1,"Le د avec 1 point au-dessus."],
  ["ر","Râ'","r","« r » battu : le bout de la langue frappe une seule fois derrière les dents du haut, sans rouler. Il est tantôt lourd, tantôt léger, selon sa voyelle ou celle de la lettre d'avant. Ne se lie pas.",2,"Descend sous la ligne, aucun point."],
  ["ز","Zây","z","Comme le « z » de zèbre. Ne se lie pas.",2,"Le ر avec 1 point au-dessus."],
  ["س","Sîn","s","Comme le « s » de sac.",2,"Trois petites « dents », aucun point."],
  ["ش","Shîn","sh","Comme le « ch » de chat.",3,"Trois dents + 3 points au-dessus."],
  ["ص","Ṣâd","ṣ","« s » <b>lourd</b> : l'arrière de la langue monte, la voix devient grave.",2,"Une boucle allongée + une petite dent."],
  ["ض","Ḍâd","ḍ","« d » <b>lourd</b> : un côté de la langue (le plus souvent le gauche) s'appuie contre les molaires du haut.",6,"Le ص avec 1 point au-dessus."],
  ["ط","Ṭâ'","ṭ","« t » <b>lourd</b> : langue plaquée, voix grave.",2,"Une boucle + une barre verticale."],
  ["ظ","Ẓâ'","ẓ","« dh » <b>lourd</b> : comme ذ mais grave et plein.",1,"Le ط avec 1 point au-dessus."],
  ["ع","ʿAyn","ʿ","Gorge serrée, la voix vibre au milieu de la gorge. Se travaille surtout à l'oreille.",5,"Une « tête » ouverte, aucun point."],
  ["غ","Ghayn","gh","Comme un « r » grasseyé français (Paris).",5,"Le ع avec 1 point au-dessus."],
  ["ف","Fâ'","f","Bout des dents du haut posé sur l'intérieur de la lèvre du bas.",0,"Une petite boucle + 1 point au-dessus."],
  ["ق","Qâf","q","« k » prononcé tout au fond de la langue, contre le fond du palais : plus grave que ك.",4,"Boucle + 2 points, descend sous la ligne."],
  ["ك","Kâf","k","« k » léger, prononcé plus en avant que ق.",4,"Grande forme anguleuse avec un petit signe dedans."],
  ["ل","Lâm","l","Comme le « l » français.",2,"Grand trait vertical qui se termine en crochet."],
  ["م","Mîm","m","Lèvres fermées : « m ».",0,"Petite boucle ronde avec une queue."],
  ["ن","Nûn","n","Bout de la langue aux gencives : « n ».",2,"Un bol avec 1 point au-dessus."],
  ["ه","Hâ'","h","« h » aspiré léger, comme un soupir.",5,"Forme ronde, change beaucoup selon la position."],
  ["و","Wâw","w","Lèvres arrondies : « w » (ou voyelle longue « û »). Ne se lie pas.",0,"Une petite boucle avec une queue."],
  ["ي","Yâ'","y","« y » de yaourt (ou voyelle longue « î »).",3,"Comme ى, avec 2 points <b>en dessous</b>."]
].map(([c,n,t,a,z,h],i)=>({i,c,n,t,a,z,h,sun:"تثدذرزسشصضطظلن".includes(c)}));

const L = c => LETTERS.findIndex(l => l.c === c);
const ZONES = ["Lèvres","Entre les dents","Bout de la langue / gencives","Milieu de la langue / palais","Fond de la langue","Gorge","Côtés de la langue","Cavité (voyelles longues)"];
const HEAVY = [13,14,15,16];                 // ص ض ط ظ
const HEAVY7 = "خصضغطقظ";                    // lettres toujours lourdes (isti'lâ')
const PAIRS_LH = [[2,15],[11,13],[7,14],[8,16]]; // légère / lourde
const NOCONN = "ادذرزو";
const SIMILAR = ["بتثني","جحخ","دذ","رز","سش","صض","طظ","عغ","فق"];
const ZWJ = "‍";
const formOf = (c,p) => p==='i'? c+ZWJ : p==='m'? ZWJ+c+ZWJ : p==='f'? ZWJ+c : c;
const POS = {i:"début", m:"milieu", f:"fin", s:"seule"};

const LETTER_GROUPS = [
  ["ا ب ت ث","Alif, Bâ', Tâ', Thâ'","Un simple trait (ا), puis une barque dont les points changent tout (ب ت ث)."],
  ["ج ح خ","Jîm, Ḥâ', Khâ'","Même corps, seul le point change."],
  ["د ذ ر ز","Dâl, Dhâl, Râ', Zây","Quatre lettres qui ne se lient jamais à gauche."],
  ["س ش ص ض","Sîn, Shîn, Ṣâd, Ḍâd","Les « dents », et deux lettres lourdes (ص ض)."],
  ["ط ظ ع غ","Ṭâ', Ẓâ', ʿAyn, Ghayn","Deux lettres très lourdes (ط ظ) et deux lettres de gorge (ع غ) ; غ est lui aussi une lettre lourde."],
  ["ف ق ك ل","Fâ', Qâf, Kâf, Lâm","Deux « k » différents à bien distinguer."],
  ["م ن ه و ي","Mîm, Nûn, Hâ', Wâw, Yâ'","Les dernières lettres : bravo, l'alphabet est presque fini !"]
].map(([s,n,d])=>({ids:s.split(" ").map(L),n,d}));

/* Voyelles et variantes de syllabes */
const VOW = {
  fa:{n:"Fatha", m:"َ", t:"a",  d:"Petit trait <b>au-dessus</b> : « a »."},
  ki:{n:"Kasra", m:"ِ", t:"i",  d:"Petit trait <b>en dessous</b> : « i »."},
  da:{n:"Damma", m:"ُ", t:"u",  d:"Petit « و » au-dessus : « u » (se prononce « ou »)."},
  su:{n:"Soukoun",           d:"Pas de voyelle : on s'arrête sur la lettre (ab). Selon le livre, il s'écrit comme un petit rond (ْ) ou, dans le Mushaf de Médine, comme une petite tête de « ح » sans point (ۡ). Attention : dans le Mushaf de Médine, un petit rond posé sur ا, و ou ي veut dire au contraire que la lettre ne se prononce pas (ex. مِا۟ئَةٍ)."},
  sh:{n:"Shadda",            d:"Petit « w » : la lettre est doublée, on appuie (abba). Elle se combine avec une voyelle : la fatha ou la damma se placent au-dessus de la shadda ; la kasra se place, selon le Mushaf ou la police, juste sous la shadda ou sous la lettre. Les deux se lisent pareil."},
  an:{n:"Tanwîn fatḥ", m:"ً", t:"an", d:"Deux traits au-dessus : « an » (souvent suivi d'un alif)."},
  in:{n:"Tanwîn kasr", m:"ٍ", t:"in", d:"Deux traits en dessous : « in »."},
  un:{n:"Tanwîn ḍamm", m:"ٌ", t:"un", d:"Double damma : « un ». Dans le Mushaf, la seconde damma est souvent écrite retournée et plus petite, collée à la première."},
  ma:{n:"Madd alif", m:"َا", t:"â", d:"Fatha + alif : « â » tenu 2 temps."},
  mi:{n:"Madd yâ'",  m:"ِي", t:"î", d:"Kasra + yâ' : « î » tenu 2 temps."},
  mu:{n:"Madd wâw",  m:"ُو", t:"û", d:"Damma + wâw : « û » tenu 2 temps."}
};
const lt = i => LETTERS[i].t==='â' ? 'ʾ' : LETTERS[i].t;   // consonne de translittération
function syl(i,v){
  const c = LETTERS[i].c, t = lt(i);
  if(v==='su') return {ar:"أَ"+c+"ْ", tr:"a"+t};
  if(v==='sh') return {ar:"أَ"+c+"َّ", tr:"a"+t+t+"a"};
  if(v==='an') return {ar:c+"ً"+(c==='ة'?'':'ا'), tr:t+"an"};
  return {ar:c+VOW[v].m, tr:t+VOW[v].t};
}

/* Signes spéciaux de l'écriture coranique */
const SPECIALS = [
  {g:"ء", ex:"جَآءَ", n:"Hamza", r:"Coup de glotte : une petite coupure nette dans la gorge, comme entre les deux « a » de « la amie » quand on ne les lie pas.", tr:"ʾ coup de glotte"},
  {g:"أ", ex:"أَحَدٌ", n:"Hamza sur alif", r:"Le alif porte une hamza : on prononce la voyelle nettement.", tr:"a / u"},
  {g:"إ", ex:"إِيَّاكَ", n:"Hamza sous alif", r:"Toujours avec kasra : « i ».", tr:"i"},
  {g:"ة", ex:"لَيْلَةِ", n:"Tâ' marbûṭa", r:"En fin de mot (souvent la marque du féminin) : « t » quand on enchaîne, « h » quand on s'arrête dessus.", tr:"t / h"},
  {g:"ى", ex:"ٱلضُّحَىٰ", n:"Alif maqṣûra", r:"Un yâ' sans points : après une fatha, il se lit « â » (ٱلضُّحَىٰ). Dans le Coran, il note aussi « î » après une kasra (فِى = fî).", tr:"â"},
  {g:"ٱ", ex:"ٱلْحَمْدُ", n:"Alif waṣla", r:"Alif avec petit ṣâd : il est muet quand on enchaîne avec le mot d'avant. Si on commence la lecture par ce mot, on le prononce : « a » devant l'article ٱلْ (ٱلْحَمْدُ = al-ḥamdu), sinon « i » ou « u ».", tr:"(muet)"},
  {g:"مَٰ", ex:"مَٰلِكِ", n:"Alif suscrit", r:"Petit alif vertical au-dessus d'une lettre : « â » long.", tr:"â"},
  {g:"آ", ex:"ٱلضَّآلِّينَ", n:"Madda", r:"Vague (~) au-dessus d'une lettre de prolongation : on allonge plus que 2 temps. 4 ou 5 temps devant une hamza, 6 temps devant une lettre doublée ou sans voyelle (ٱلضَّآلِّينَ).", tr:"âââ"}
];

/* Mots du Coran : ar, translittération, sens, [sourate, verset, mot] pour l'audio mot à mot */
const WORDS = [
  ["قُلْ","qul","dis",112,1,1],
  ["هُوَ","huwa","Lui",112,1,2],
  ["لَمْ","lam","n'a pas",112,3,1],
  ["مَا","mâ","ce que",113,2,3],
  ["مِن","min","de",113,2,1],
  ["خَلَقَ","khalaqa","Il a créé",113,2,4],
  ["رَبِّ","rabbi","Seigneur",1,2,3],
  ["يَوْمِ","yawmi","jour",1,4,2],
  ["كَيْفَ","kayfa","comment",105,1,3],
  ["فَعَلَ","faʿala","Il a fait",105,1,4],
  ["أَحَدٌ","aḥadun","Unique",112,1,4],
  ["ٱلْحَمْدُ","al-ḥamdu","la louange",1,2,1],
  ["ٱلْفَلَقِ","al-falaqi","l'aube naissante",113,1,4],
  ["وَٱلْعَصْرِ","wal-ʿaṣri","par le Temps",103,1,1],
  ["ٱلْكَوْثَرَ","al-kawthara","l'Abondance",108,1,3],
  ["ٱلْقَدْرِ","al-qadri","la Destinée",97,1,5],
  ["وَٱلْفَجْرِ","wal-fajri","par l'aube",89,1,1],
  ["ٱلْمُسْتَقِيمَ","al-mustaqîma","droit",1,6,3],
  ["ٱلنَّاسِ","an-nâsi","les hommes",114,1,4],
  ["ٱلرَّحْمَٰنِ","ar-raḥmâni","le Tout Miséricordieux",1,1,3],
  ["ٱلرَّحِيمِ","ar-raḥîmi","le Très Miséricordieux",1,1,4],
  ["ٱلدِّينِ","ad-dîni","la Rétribution",1,4,3],
  ["ٱلصَّمَدُ","aṣ-ṣamadu","le Seul imploré",112,2,2],
  ["وَٱلشَّمْسِ","wash-shamsi","par le soleil",91,1,1],
  ["وَٱلتِّينِ","wat-tîni","par le figuier",95,1,1],
  ["وَٱلضُّحَىٰ","waḍ-ḍuḥâ","par le jour montant",93,1,1],
  ["بِسْمِ","bismi","au nom de",1,1,1],
  ["ٱللَّهِ","allâhi","Allah",1,1,2],
  ["لِلَّهِ","lillâhi","à Allah",1,2,2],
  ["ٱلْعَٰلَمِينَ","al-ʿâlamîna","les mondes",1,2,4],
  ["مَٰلِكِ","mâliki","Maître",1,4,1],
  ["إِيَّاكَ","iyyâka","c'est Toi",1,5,1],
  ["نَعْبُدُ","naʿbudu","nous adorons",1,5,2],
  ["نَسْتَعِينُ","nastaʿînu","nous implorons le secours",1,5,4],
  ["ٱهْدِنَا","ihdinâ","guide-nous",1,6,1],
  ["ٱلصِّرَٰطَ","aṣ-ṣirâṭa","le chemin",1,6,2],
  ["ٱلَّذِينَ","alladhîna","ceux",1,7,2],
  ["أَنْعَمْتَ","anʿamta","Tu as comblé",1,7,3],
  ["عَلَيْهِمْ","ʿalayhim","sur eux",1,7,4],
  ["غَيْرِ","ghayri","non pas",1,7,5],
  ["ٱلْمَغْضُوبِ","al-maghḍûbi","ceux qui ont encouru la colère",1,7,6],
  ["وَلَا","walâ","ni",1,7,8],
  ["ٱلضَّآلِّينَ","aḍ-ḍâââllîna","les égarés",1,7,9],
  ["ٱللَّهُ","allâhu","Allah",112,1,3],
  ["يَلِدْ","yalid","engendrer",112,3,2],
  ["يُولَدْ","yûlad","être engendré",112,3,4],
  ["كُفُوًا","kufuwan","égal",112,4,4],
  ["أَعُوذُ","aʿûdhu","je cherche refuge",114,1,2],
  ["بِرَبِّ","birabbi","auprès du Seigneur",114,1,3],
  ["مَلِكِ","maliki","Roi",114,2,1],
  ["إِلَٰهِ","ilâhi","Dieu",114,3,1],
  ["ٱقْرَأْ","iqra'","lis !",96,1,1]
].map(([ar,tr,fr,s,a,w],k)=>({k,ar,tr,fr,s,a,w}));
const W = ar => WORDS.findIndex(w=>w.ar===ar);

/* Tajwîd : ex = [texte, explication, sourate, verset, (règles qui s'appliquent aussi à cet exemple : exclues des mauvaises réponses du quiz)] */
const TAJWID = [
  {id:"izhar",t:"Iẓhâr (clarté)",d:"Nûn sâkina (نْ) ou tanwîn devant une lettre de gorge : ء هـ ع ح غ خ. Le « n » se prononce clairement, sans nasaliser.",ex:[["أَنْعَمْتَ","نْ devant ع",1,7,["izharshafawi"]]]},
  {id:"ikhfa",t:"Ikhfâ' (dissimulation)",d:"Nûn sâkina ou tanwîn devant 15 lettres (ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك) : le « n » est à moitié caché, avec une nasalisation de 2 temps.",ex:[["مِن شَرِّ","نْ devant ش",113,2,["ra"]]]},
  {id:"idgham",t:"Idghâm avec ghunna",d:"Nûn sâkina ou tanwîn en fin de mot devant ي ن م و au début du mot suivant (mot « YaNMOU ») : le « n » se fond dans la lettre suivante, avec nasalisation. Dans un même mot (دُنْيَا), pas d'idghâm : le « n » se prononce clairement.",ex:[["فَمَن يَعْمَلْ","نْ devant ي",99,7]]},
  {id:"idghamb",t:"Idghâm sans ghunna",d:"Nûn sâkina ou tanwîn devant ل ou ر : fusion complète, SANS nasalisation.",ex:[["هُدًى لِّلْمُتَّقِينَ","tanwîn devant ل",2,2]]},
  {id:"iqlab",t:"Iqlâb (conversion)",d:"Nûn sâkina ou tanwîn devant ب : le « n » devient un « m » nasalisé (petit mîm écrit au-dessus).",ex:[["لَيُنۢبَذَنَّ","نْ devant ب",104,4,["ghunna"]]]},
  {id:"ghunna",t:"Ghunna (nasalisation)",d:"Un nûn ou mîm avec shadda (نّ مّ) se prononce avec 2 temps de nasalisation, par le nez.",ex:[["ٱلنَّاسِ","نّ avec shadda",114,1,["madd_asli","waqf"]],["إِنَّآ","نّ avec shadda",108,1]]},
  {id:"ikhfashafawi",t:"Ikhfâ' shafawî (labial)",d:"Mîm sâkina (مْ) devant ب : le « m » est caché, les lèvres se ferment doucement sans appuyer (certains enseignants laissent une très légère ouverture), avec ghunna de 2 temps.",ex:[["تَرْمِيهِم بِحِجَارَةٍ","مْ devant ب",105,4,["ra"]]]},
  {id:"idghamshafawi",t:"Idghâm shafawî (mîm + mîm)",d:"Mîm sâkina (مْ) devant un autre م : les deux م se fondent en un seul م avec shadda, avec une ghunna de 2 temps.",ex:[["أَطْعَمَهُم مِّن","مْ devant م",106,4,["ghunna","heavy"]]]},
  {id:"izharshafawi",t:"Iẓhâr shafawî (labial)",d:"Mîm sâkina (مْ) devant toute lettre autre que ب et م : le « m » se prononce clairement, sans ghunna (attention surtout devant و et ف).",ex:[["عَلَيْهِمْ طَيْرًا","مْ devant ط",105,3,["heavy"]]]},
  {id:"qalqala",t:"Qalqala (rebond)",d:"Les lettres ق ط ب ج د (mot « QuṬB JaD ») avec soukoun ou à l'arrêt rebondissent : petit écho sonore.",ex:[["يَلِدْ","دْ avec soukoun",112,3],["ٱلْفَلَقِ","ق à l'arrêt",113,1,["heavy","waqf"]]]},
  {id:"heavy",t:"Lettres lourdes (isti'lâ')",d:"Les 7 lettres خ ص ض غ ط ق ظ (« KhuṢṢa ḌaGhṬin QiẒ ») se prononcent toujours lourdes, bouche pleine.",ex:[["ٱلصَّمَدُ","ص lourd",112,2,["qalqala","waqf"]],["خَلَقَ","خ et ق lourds",113,2,["qalqala","waqf"]]]},
  {id:"madd_asli",t:"Madd naturel",d:"Alif après fatha, wâw après damma, yâ' après kasra, sans hamza ni soukoun après : on tient 2 temps.",ex:[["أَعُوذُ","و après damma",114,1]]},
  {id:"madd_muttasil",t:"Madd muttaṣil (lié)",d:"Lettre de madd suivie d'un hamza DANS LE MÊME mot : allongement obligatoire de 4 à 5 temps.",ex:[["جَآءَ","ا + ء dans le même mot",110,1]]},
  {id:"madd_munfasil",t:"Madd munfaṣil (séparé)",d:"Lettre de madd en fin de mot suivie d'un hamza au début du mot suivant : 4 à 5 temps.",ex:[["إِنَّآ أَعْطَيْنَٰكَ","ا puis ء au mot suivant",108,1]]},
  {id:"madd_lazim",t:"Madd lâzim (nécessaire)",d:"Lettre de madd suivie d'une shadda ou d'un soukoun permanent : 6 temps.",ex:[["ٱلضَّآلِّينَ","ا devant لّ",1,7,["heavy"]]]},
  {id:"lam",t:"Le lâm d'« Allâh »",d:"Au début de la lecture, ou après fatha ou damma : « l » lourd (tafkhîm). Après kasra : « l » léger (tarqîq).",ex:[["هُوَ ٱللَّهُ","après fatha : lourd",112,1],["نَصْرُ ٱللَّهِ","après damma : lourd",110,1,["ra","heavy"]],["بِسْمِ ٱللَّهِ","après kasra : léger",1,1]]},
  {id:"ra",t:"Le râ' lourd ou léger",d:"Râ' avec fatha ou damma : lourd. Avec kasra : léger. Râ' sâkin : il suit la voyelle d'avant (après fatha ou damma : lourd ; après kasra : léger), sauf si une lettre lourde le suit dans le même mot (قِرْطَاسٍ) ou si la kasra vient d'un alif de liaison (ٱرْجِعِىٓ) : il est alors lourd.",ex:[["رَبِّ","fatha : lourd",114,1],["وَفِرْعَوْنَ","sâkin après kasra : léger",89,10]]},
  {id:"waqf",t:"L'arrêt (waqf)",d:"À l'arrêt on supprime la voyelle finale : أَحَدٌ → « aḥad ». Un tanwîn fatḥ devient « â » (sauf sur la tâ' marbûṭa). La tâ' marbûṭa devient toujours « h ».",ex:[["أَحَدٌ","à l'arrêt : aḥad",112,1,["qalqala"]]]}
];
const TJ = id => TAJWID.find(t=>t.id===id);

/* Récitants (EveryAyah.com), lecture Ḥafṣ ʿan ʿÂṣim. Les « maîtres du tajwîd » sont les références
   historiques de la récitation enregistrée, réputés pour la rigueur de leur tajwîd et leurs chaînes de transmission. */
const RECITER_GROUPS = [
  ["Maîtres du tajwîd · pour apprendre", [
    ["Husary_Muallim_128kbps","Maḥmûd Khalîl al-Ḥuṣarî · Muʿallim (enseignement, très lent)"],
    ["Minshawy_Teacher_128kbps","Muḥammad Ṣiddîq al-Minshâwî · Muʿallim (avec élèves)"],
    ["Husary_128kbps","Maḥmûd Khalîl al-Ḥuṣarî · Murattal"],
    ["Minshawy_Murattal_128kbps","Muḥammad Ṣiddîq al-Minshâwî · Murattal"],
    ["Abdul_Basit_Murattal_192kbps","ʿAbd al-Bâsiṭ ʿAbd aṣ-Ṣamad · Murattal"],
    ["mahmoud_ali_al_banna_32kbps","Maḥmûd ʿAlî al-Bannâ · Murattal"],
    ["Ayman_Sowaid_64kbps","Ayman Suwayd · Murattal (professeur de tajwîd)"]]],
  ["Maîtres du tajwîd · récitation embellie (mujawwad)", [
    ["Husary_128kbps_Mujawwad","Maḥmûd Khalîl al-Ḥuṣarî · Mujawwad"],
    ["Minshawy_Mujawwad_192kbps","Muḥammad Ṣiddîq al-Minshâwî · Mujawwad"],
    ["Abdul_Basit_Mujawwad_128kbps","ʿAbd al-Bâsiṭ ʿAbd aṣ-Ṣamad · Mujawwad"],
    ["Mustafa_Ismail_48kbps","Muṣṭafâ Ismâʿîl"],
    ["Mohammad_al_Tablaway_128kbps","Muḥammad aṭ-Ṭablâwî"]]],
  ["Imams de La Mecque et de Médine (actuels et anciens)", [
    ["Hudhaify_128kbps","ʿAlî al-Ḥudhayfî (Médine)"],
    ["Muhammad_Ayyoub_128kbps","Muḥammad Ayyûb (ancien imam de Médine)"],
    ["Ibrahim_Akhdar_32kbps","Ibrâhîm al-Akhḍar (ancien imam de Médine)"],
    ["Abdurrahmaan_As-Sudais_192kbps","ʿAbd ar-Raḥmân as-Sudays (La Mecque)"],
    ["Saood_ash-Shuraym_128kbps","Saʿûd ash-Shuraym (ancien imam de La Mecque)"],
    ["Maher_AlMuaiqly_64kbps","Mâhir al-Muʿayqlî (La Mecque)"]]],
  ["Autres récitants", [
    ["Abdullah_Basfar_192kbps","ʿAbd Allâh Baṣfar"],
    ["Muhammad_Jibreel_128kbps","Muḥammad Jibrîl"],
    ["Alafasy_128kbps","Mishârî al-ʿAfâsî"],
    ["Ghamadi_40kbps","Saʿd al-Ghâmidî"]]]
];
/* Lecture de Warsh ʿan Nâfiʿ : le Mushaf de Warsh suit le compte médinois des versets ; ici le texte est découpé et numéroté comme Ḥafṣ (compte kûfî) pour garder la progression. Récitants complets sur EveryAyah. */
const WARSH_RECITERS = [["warsh/warsh_ibrahim_aldosary_128kbps","Ibrâhîm ad-Dawsarî · Warsh"],["warsh/warsh_yassin_al_jazaery_64kbps","Yâsîn al-Jazâ'irî · Warsh"]];
const RECITERS = [...RECITER_GROUPS.flatMap(g=>g[1]), ...WARSH_RECITERS];
