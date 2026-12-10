/* ============================================================
   Sabaq — v2.21 : présentation au premier lancement, installation sur l'écran d'accueil, nouveautés.
   · Nouvel utilisateur : 3 écrans (bienvenue, les onglets, installer / ta progression), une seule fois.
   · Utilisateur existant : à chaque nouvelle version, un panneau « Nouveautés » (une seule fois par version).
   · Hors app installée : une carte discrète dans « Aujourd'hui » explique comment l'installer (masquable).
   Champs sauvegardés : S.seenVer (dernière version vue), S.instHide (date où la carte a été masquée).
   ============================================================ */
/* APP_VER : la version réellement chargée (lue dans index.html, une seule source) ; NEWS_VER : la dernière version qui a des nouveautés à montrer */
const APP_VER = (document.querySelector("script[src*=\"core.js\"]")?.src.match(/v=([\d.]+)/) || [,"?"])[1];
const NEWS_VER = () => NEWS[0][0];
const NEWS = [
  ["4.5", [
    ["download", "Touche la flèche d'une sourate téléchargée pour supprimer son téléchargement ; la barre de progression de l'écoute suit mieux ton doigt"],
    ["spark", "Nos réseaux : Sabaq est maintenant sur YouTube (@sabaq_fr), en plus de X et Instagram"],
    ["download", "Dans les listes de sourates (Lire, Mémoriser, Écouter), une petite flèche verte indique celles qui sont disponibles hors-ligne"],
    ["download", "Nouvel écran Téléchargements (Réglages › Données) : les sourates et le Mushaf gardés pour le hors-ligne, leur taille, et la suppression d'un élément ou de tout"],
    ["quran", "Page du Mushaf : les 604 pages et 15 lignes du Mushaf de Médine en texte net à toute taille, avec le tajwîd en couleur (Options › Tajwîd en couleur)"],
    ["play", "Pendant l'écoute, le verset et le mot récités s'allument sur la page ; touche un verset pour l'entendre, cache-les pour réviser"],
    ["download", "Tout le Mushaf reste disponible hors connexion dès la première ouverture"],
    ["spark", "Sabaq s'ouvre plus vite et pèse un quart de moins sur le téléphone"],
  ]],
  ["4.4", [
    ["mic", "Coran › Écouter › « Quelle sourate est récitée ? » : fais écouter une récitation, Sabaq retrouve la sourate et le verset (Tilawa, sur ton téléphone ; il peut se tromper)"],
    ["play", "Écouter : la récitation s'enchaîne sans coupure, d'un seul souffle, pour la plupart des grands récitants (al-Ḥuṣarî, ʿAbd al-Bâsiṭ, al-Minshâwî, al-ʿAfâsî, as-Sudays…)"],
    ["text", "Le texte défile verset par verset, en grand, comme des paroles, avec phonétique, traduction et tafsîr au choix. Touche un verset pour y aller"],
    ["speaker", "Temps écoulé et durée de la sourate, et la photo du récitant (quand une photo libre existe), jusque sur l'écran verrouillé"],
    ["check", "Récitation parfaite au micro : on passe à la suite tout seul"],
    ["calendar", "Aujourd'hui : ta semaine, du lundi au dimanche"],
    ["quran", "Listes de sourates (Lire, Mémoriser, Écouter) : bouton de tri 1 → 114 ou 114 → 1. Lire : barre du haut nette sur iPhone"],
    ["target", "Tu sais déjà lire ? Le parcours est débloqué et Aujourd'hui ne te propose plus l'alphabet"],
  ]],
  ["4.3", [
    ["refresh", "Tu as déjà mémorisé ? Coran › Mémoriser › « Ce que je connais déjà » : ajoute d'un coup Juz ʿAmma, plusieurs juz ou tout le Coran, Sabaq organise ta révision"],
    ["gear", "Les réglages ont leur page : Moi › Réglages"],
    ["quran", "Coran : Lire, Mémoriser, Écouter. Apprendre : Parcours, Alphabet, Tajwîd, 99 Noms, À revoir"],
    ["eyeoff", "Page du Mushaf : un seul bouton, versets Cachés ou Visibles"],
    ["text", "Phonétique : ṣ ḍ ṭ ẓ partout, comme dans le nom des lettres (Ṣâd, Ḍâd, Ṭâ', Ẓâ')"],
    ["check", "Une leçon ratée propose « Refaire cette leçon », et quitter une séance garde tes réponses"],
    ["medal", "Les badges sont de retour pour tous, dans Moi"],
    ["share", "Sabaq est sur X : @Sabaq_fr, pour suivre les nouveautés"],
  ]],
  ["4.0", [
    ["mic", "Le micro vérifie maintenant ta prononciation, pas seulement les mots : les mots mal prononcés passent en rouge pendant que tu récites. Touche un mot rouge pour savoir ce qui a été entendu (« ou » au lieu de « i », voyelle trop courte…)"],
    ["repeat", "Talqîn et « imiter le récitant » : ta répétition est vérifiée de la même façon, mots et prononciation"],
    ["text", "Alphabet : un micro à côté du haut-parleur pour répéter le nom de chaque lettre, des syllabes à prononcer, « Dis son nom » au micro, et des exercices à voix haute dans les leçons"],
    ["check", "Quiz : la question ne ressemble plus à une réponse"],
    ["bulb", "La vérification automatique peut se tromper (un mot juste en rouge, une faute qui passe) : elle t'aide à t'entraîner, elle ne remplace pas un professeur"],
  ], "Merci à QuranLab (quranlab.ai) qui nous permet d'utiliser gratuitement son modèle de reconnaissance de la récitation ♥"],
  ["3.1", [
    ["eye", "Page du Mushaf sur iPhone : « Tout dévoiler » et le dernier verset dévoilé ne restent plus flous"],
  ]],
  ["3.0", [
    ["quran", "Onglet Coran refait en trois parties : Lire, Apprendre et Écouter, chacune avec sa propre reprise"],
    ["speaker", "Écouter : comme une appli de musique. Choisis un récitant (★ pour tes favoris), une sourate, et ça s'enchaîne. Le texte s'affiche en bas si tu veux"],
    ["eyeoff", "Apprendre : récite sur la vraie page du Mushaf, versets floutés. Touche un verset pour vérifier, ou « Tout dévoiler »"],
    ["text", "Lire : la phonétique sous chaque verset (réglages ⚙), et le choix de ton Mushaf et du style d'écriture sans quitter la page"],
    ["target", "Surbrillance des versets recalée sur les pages du Mushaf (Ḥafṣ et Warsh), vérifiée page par page"],
    ["back", "Retour en glissant depuis le bord gauche, partout dans l'app. Et les panneaux du bas se ferment en les glissant vers le bas"],
  ], "Bienvenue à toutes celles et ceux qui nous ont rejoints ces dernières semaines, et merci à vous ♥ Vos messages font avancer Sabaq : qu'Allah facilite votre lecture et votre mémorisation."],
  ["2.27", [
    ["quran", "Lire le Coran : les vraies pages du Mushaf, en Ḥafṣ et en Warsh. Touche le bouton livre en haut pour passer du texte à la page"],
    ["mic", "Pour valider ta lecture, récite devant un cheikh ou un professeur : Sabaq t'aide à t'entraîner"],
  ]],
  ["2.26", [
    ["bulb", "Quiz : un bouton « Je ne sais pas » qui montre la réponse et l'explique"],
    ["check", "Après une erreur : ce qu'était ta réponse, et la bonne expliquée en une ou deux phrases"],
  ]],
  ["2.22", [
    ["medal", "25 nouveaux badges (Al-Mulk, Yâ-Sîn, 100 jours, zéro faute au micro…) et tes prochains objectifs dans Moi"],
    ["star", "Les niveaux ont un titre et chaque niveau t'offre un gel de série"],
    ["share", "Partage ta progression en image (Moi › Partager)"],
    ["repeat", "Manzil : « Écouter et répéter » et la liste des portions à consolider"],
    ["repeat", "Lire le Coran : répète en boucle les versets de ton choix"],
    ["download", "Un rappel pour sauvegarder ta progression"],
  ]],
  ["2.21", [
    ["mic", "Micro (Tilawa) plus fiable dans « Lire le Coran », même avec des écouteurs"],
    ["eye", "Texte caché : touche un mot pour le dévoiler (Manzil, récitation, mémorisation)"],
    ["spark", "Une présentation pour les nouveaux et l'aide pour installer l'app sur l'écran d'accueil"],
  ]],
  ["2.20", [
    ["refresh", "Manzil : récite portion par portion, uniquement les versets que tu connais, avec indices et micro"],
    ["quran", "Lire le Coran : reprends ta lecture ou choisis une sourate, un juz ou une page"],
    ["gear", "Page d'une sourate plus simple : les réglages se replient"],
    ["check", "Mes versets : le texte de ce que tu sais par cœur"],
  ]],
];
const isStandalone = () => !!(navigator.standalone || matchMedia("(display-mode: standalone)").matches);
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints > 1);
const isAndroid = () => /Android/.test(navigator.userAgent);
let INSTALL_EVT = null;
addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); INSTALL_EVT = e; });
addEventListener("appinstalled", ()=>{ INSTALL_EVT = null; track("installee","App installée"); });

/* Les étapes d'installation, selon l'appareil */
function installSteps(){
  const share = `<span class="kbd">${ic("share")}</span>`;
  if(isStandalone()) return `<p>Sabaq est déjà installée sur cet appareil.</p>`;
  if(isIOS()){
    const other = /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
    return `<ol class="steps">
      ${other ? `<li>Touche le bouton Partager ${share} (en haut à droite, à côté de l'adresse).</li>
      <li>Fais défiler et choisis <b>« Sur l'écran d'accueil »</b>.</li>
      <li>Laisse <b>« Ouvrir comme app web »</b> activé, puis touche <b>Ajouter</b>.</li>`
      : `<li>Touche les trois points <b>•••</b> en bas à droite de Safari, puis <b>Partager</b> ${share}.</li>
      <li>Choisis <b>« Sur l'écran d'accueil »</b>.</li>
      <li>Laisse <b>« Ouvrir comme app web »</b> activé, puis touche <b>Ajouter</b>.</li>`}
      <li>Ouvre Sabaq depuis son icône.</li></ol>
      <p class="small mut">Sur une version plus ancienne d'iOS : le bouton Partager ${share} est directement en bas de Safari (en haut sur iPad), sans les trois points, et il n'y a pas l'option « Ouvrir comme app web ».</p>
      ${S.xp || memCount() ? `<div class="tip"><b>Ta progression actuelle</b> : sur iPhone, l'app installée ne voit pas les données de Safari. Avant d'installer, touche « Exporter ma progression » ci-dessous, puis dans l'app : Moi › Réglages › Importer une progression.</div>
      <button class="btn ghost wide" onclick="exportData()">${ic("download")} Exporter ma progression</button>` : ""}`;
  }
  if(INSTALL_EVT) return `<p>Ton navigateur peut installer Sabaq directement :</p><button class="btn wide" onclick="installNow()">${ic("download")} Installer Sabaq</button>`;
  if(isAndroid()) return `<ol class="steps"><li>Ouvre le menu ⋮ de Chrome (en haut à droite).</li><li>Choisis <b>« Installer et créer un raccourci »</b> (parfois « Ajouter à l'écran d'accueil »).</li><li>Touche <b>Installer</b>, puis ouvre Sabaq depuis son icône.</li></ol>`;
  return `<ol class="steps"><li>Chrome ou Edge : touche l'icône d'installation à droite de la barre d'adresse.</li><li>Safari sur Mac : menu Fichier › <b>Ajouter au Dock</b>.</li></ol>`;
}
const installWhy = `<p class="small mut">Pourquoi ? L'app s'ouvre en plein écran comme une vraie application, fonctionne hors-ligne, et ta progression est mieux protégée : Safari peut effacer les données d'un site qu'on n'a pas ouvert depuis 7 jours, pas celles d'une app installée.</p>`;
async function installNow(){
  if(!INSTALL_EVT) return;
  INSTALL_EVT.prompt(); try{ await INSTALL_EVT.userChoice; }catch(e){}
  INSTALL_EVT = null; closeSheet();
}
function installOpen(){ track("installer-aide","Aide installation"); sheet(`<h3>Installer Sabaq sur l'écran d'accueil</h3>${installSteps()}${installWhy}<button class="btn ghost wide" onclick="closeSheet()">Fermer</button>`); }
function installCardHTML(){
  if(isStandalone() || !S.onboarded && !S.xp) return "";
  if(S.instHide && daysBetween(S.instHide, today()) < 14) return "";
  if(Object.keys(S.days||{}).filter(d=>d!==today()).length < 1) return "";   // pas le premier jour : une chose à la fois
  return `<div class="card instc"><button class="instx" onclick="S.instHide=today();save();this.closest('.instc').remove()" aria-label="Masquer">${ic("close")}</button>
    <button class="task" style="padding:0;width:100%;background:none;border:0;text-align:left;color:inherit;font:inherit" onclick="installOpen()">${tile("download","#007aff")}<span class="grow"><b>Installe Sabaq sur ton écran d'accueil</b><small>Plein écran, hors-ligne, progression mieux protégée · 20 secondes</small></span></button></div>`;
}

/* Présentation (premier lancement) */
let IN = 0;
const INTRO = () => [
  `<img class="inimg" src="icons/apple-touch-icon.png" alt=""><h2>Bienvenue dans Sabaq</h2>
   <p>Apprendre à lire l'arabe du Coran, mémoriser des sourates et garder ses invocations, pas à pas, quelques minutes par jour.</p>
   <p class="mut small">Gratuit, sans compte et sans publicité. Récitations de vrais récitants, aucune voix de synthèse.</p>
   <p class="mut small">${SHEIKH}</p>`,
  `<h2>Cinq onglets</h2><div class="intabs">
   ${[["today","Aujourd'hui","ton programme du jour et ta série"],["learn","Apprendre","l'alphabet et la lecture, leçon après leçon"],["quran","Coran","lire, écouter, mémoriser, réciter au micro"],["dua","Douas","invocations du matin, du soir et du quotidien"],["me","Moi","objectifs, réglages, ta progression"]]
     .map(([i,t,d])=>`<div class="intab"><span class="tileic" style="--t:var(--ac)">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div>
   <p class="mut small">Glisse depuis le bord gauche de l'écran pour revenir en arrière.</p>`,
  isStandalone()
    ? `<h2>Ta progression reste chez toi</h2><p>Pas de compte : tout est gardé sur ce téléphone. Pour changer d'appareil, utilise Moi › Réglages › Exporter ma progression.</p><p class="mut small">Un souci, une idée ? <b>contact@sabaq.fr</b></p>`
    : `<h2>Installe l'app</h2>${installSteps()}${installWhy}`,
];
function introOpen(){ if(!S.seenVer) funnel("1-presentation-vue", "présentation vue");
  IN = 0; document.querySelector(".intro")?.remove();
  const d = document.createElement("div"); d.className = "intro"; document.body.appendChild(d);
  introDraw(); track("presentation","Présentation");
}
function introDraw(){
  const d = document.querySelector(".intro"); if(!d) return; const L = INTRO();
  d.innerHTML = `<div class="inbox"><div class="inslide" key="${IN}">${L[IN]}</div>
    <div class="indots">${L.map((_,k)=>`<i class="${k===IN?"on":""}"></i>`).join("")}</div>
    <button class="btn wide" onclick="${IN<L.length-1?"IN++;introDraw()":"funnel('2-presentation-finie','présentation finie');introClose()"}">${IN<L.length-1?"Suivant":"Commencer"}</button>
    ${IN<L.length-1?`<button class="btn ghost wide" onclick="funnel('2-presentation-passee','présentation passée');introClose()">Passer</button>`:""}</div>`;
}
function introClose(){ document.querySelector(".intro")?.remove(); S.seenVer = NEWS_VER(); save(); }

/* Nouveautés (une fois par version, pour ceux qui utilisaient déjà l'app) */
function newsOpen(all){
  const list = all ? NEWS : NEWS.filter(([v])=>!S.seenVer || verLt(S.seenVer, v)).slice(0, S.seenVer ? 9 : 2);
  S.seenVer = NEWS_VER(); save();
  sheet(`<h3>Nouveautés de Sabaq</h3>
    ${list.map(([v,items,msg])=>`<div class="news"><small class="mut">Version ${v}</small>${msg?`<p class="newsmsg">${msg}</p>`:""}${items.map(([i,t])=>`<div class="newsi">${ic(i)}<span>${t}</span></div>`).join("")}</div>`).join("")}
    <div class="tip">Tu remarques un bug ou tu aimerais une nouvelle fonctionnalité ? Écris-nous : <a href="mailto:contact@sabaq.fr">contact@sabaq.fr</a> · Suis Sabaq sur X : <a href="https://x.com/Sabaq_fr" target="_blank" rel="noopener">@Sabaq_fr</a></div>
    <button class="btn wide" onclick="closeSheet()">Super</button>`);
}
const verLt = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); return x[0]<y[0] || (x[0]===y[0] && x[1]<y[1]); };
/* Au lancement : présentation (nouveaux) ou nouveautés (anciens), une seule fois */
function introCheck(){
  if(S.seenVer === NEWS_VER()) return;
  const fresh = !S.onboarded && !S.xp && !memCount();
  setTimeout(()=>{ if(document.querySelector(".bpop, .sheetbg, .intro") || document.body.classList.contains("in-session")) return;
    fresh ? introOpen() : newsOpen(); }, 700);
}
