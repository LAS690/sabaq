/* ============================================================
   Sabaq — v2.24 : statistiques anonymes (GoatCounter, sans cookie ni identifiant)
   Rien ne permet de reconnaître une personne : on n'envoie que des TRANCHES (« série 3-6 jours »),
   jamais une valeur exacte, jamais le contenu de la progression.
   · Bilan du jour : une fois par jour et par appareil (ancienneté, série, niveau, versets, appareil…).
     « ancienneté » donne une courbe de rétention sans identifiant (combien d'actifs en sont à leur 2e semaine…).
   · Usage : chaque fonction utilisée compte au plus une fois par jour et par appareil.
   · Parcours des nouveaux : présentation, premier choix, première leçon.
   Le suivi des erreurs JavaScript est dans core.js (il doit être actif dès le chargement).
   ============================================================ */
const stBucket = (n, cuts) => {
  for(let k=0; k<cuts.length; k++){ const lo = cuts[k], hi = cuts[k+1];
    if(hi==null) return `${lo}+`;
    if(n < hi) return hi-lo===1 ? `${lo}` : `${lo}-${hi-1}`; }
  return "?";
};
const stEv = (k, v) => track(`jour/${k}/${v}`, `Bilan du jour · ${k} : ${v}`);
function dailyStats(){
  try{
    if(!S.firstDay){ S.firstDay = Object.keys(S.days||{}).sort()[0] || today(); save(); }
    if(S.statDay === today()) return;
    S.statDay = today(); save();
    stEv("anciennete", stBucket(daysBetween(S.firstDay, today()), [0,1,2,7,14,30,60,90,180,365]));
    stEv("serie", stBucket(streak(), [0,1,3,7,14,30,100]));
    stEv("niveau", stBucket(level().lv, [1,5,10,15,20,30]));
    stEv("versets", stBucket(memCount(), [0,1,10,50,100,500,1000]));
    stEv("xp-hier", stBucket(S.days[addDays(today(),-1)]||0, [0,1,15,25,40,60]));
    stEv("objectif", S.goal);
    stEv("mode", isStandalone() ? "app-installee" : "navigateur");
    stEv("appareil", isIOS() ? "iphone-ipad" : isAndroid() ? "android" : "ordinateur");
    stEv("mushaf", isWarsh() ? "warsh" : "hafs");
    stEv("lecons", stBucket(LESSONS.filter(l=>isDone(l.id)).length, [0,1,5,10,20,30]));
  }catch(e){}
}
/* Une fonction utilisée : comptée une fois par jour et par appareil */
function use(f){
  try{
    S.useDay = S.useDay || {};
    if(S.useDay[f] === today()) return;
    S.useDay[f] = today(); save();
    track(`usage/${f}`, `Utilisé aujourd'hui : ${f}`);
  }catch(e){}
}
const funnel = (step, title) => track(`parcours/${step}`, `Parcours des nouveaux : ${title}`);
