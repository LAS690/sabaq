# Historique des versions

Les versions les plus récentes en premier. L'app en ligne : https://sabaq.fr/

## v4.0 — Le micro vérifie la prononciation (QuranLab)
- Récitation vérifiée au micro (pages des sourates, Mushaf, révision, Me tester, Manzil, invocations du Coran, erreurs) : QuranLab (quranlab.ai) remplace Tilawa. Le modèle tourne sur le téléphone ; Sabaq compare, son par son (consonnes, voyelles brèves et longues), ce qu'il entend à la référence QuranLab de chaque verset.
  - Ce qui n'est pas encore récité n'est jamais compté ; arrêt (waqf) et enchaînement (waṣl) tolérés ; ta'awwudh, basmala et répétitions ignorés ; un son entendu avec peu d'assurance n'est pas compté.
  - Les mots fautifs passent en rouge pendant la récitation (jugés dès qu'on les a dépassés d'environ un mot, revus à la fin), avec le détail en français sous le résultat et au toucher.
  - Avertissement permanent : la vérification automatique peut se tromper ; le tajwîd (shadda, ghunna, qalqala) n'est pas vérifié.
  - Repli automatique sur Tilawa (mots seulement) si QuranLab ne se charge pas. Clés web QuranLab par domaine (`QL_KEYS`).
- Talqîn (écoute de la répétition) et « imiter le récitant » : même vérification, via le son poussé au modèle (`qlPushCheck`).
- Alphabet : micro à côté du haut-parleur (répéter le nom de la lettre), syllabes à prononcer (cartes des lettres et des voyelles), « Dis son nom » au micro, exercice « à voix haute » dans les leçons (un échec ne pénalise pas la révision). Jugement sur les scores image par image du modèle (`decoded.frames`) : 27 noms de lettres de référence sur 28 reconnus.
- Correctif : en mode texte affiché, les mots en erreur restaient noirs au lieu de rouges.
- Quiz : la question (« Trouve la lettre ») n'a plus l'allure d'une réponse.
- Réglages : ligne sur QuranLab (analyse sur le téléphone, statistiques anonymes de son outil, partage d'un enregistrement seulement avec accord).

## v3.3 — Chargement au premier lancement (discrète)
- Un utilisateur Android voyait « Impossible de charger les données… lance python -m http.server » : `data/meta.json` n'avait pas pu être téléchargé au premier lancement (rien encore en cache, connexion faible ou navigateur intégré d'une appli).
- `loadMeta()` : 3 essais (le 2e et le 3e sans cache), réponse vérifiée.
- Écran d'échec pour les utilisateurs : « Sabaq n'a pas pu se charger », conseil (connexion, navigateur intégré), bouton Réessayer, rechargement automatique au retour du réseau. L'erreur est envoyée à GoatCounter (`erreur/…/chargement`).

## v3.2 — Compatibilité des anciens iPhone (discrète, sans écran de nouveautés)
- iOS antérieur à 16.4 : une expression régulière « lookbehind » empêchait tout `exercises.js` de se charger (leçons et quiz cassés, erreurs « APPLIES » et « SES » remontées par GoatCounter). Remplacée par `firstSentence()`.
- iOS antérieur à 15.4 : petite compatibilité dans index.html pour `structuredClone` (chargement de la progression) et `.at()`.
- Apprendre › Les bases du tajwîd : l'icône (un signe de pause seul, placé tout en haut) est remplacée par « مٓ », centré.

## v3.1 — Flou de la page du Mushaf sur iPhone
- Safari (iPhone) ne redessinait pas le masque du flou quand il devenait vide : le dernier verset dévoilé et « Tout dévoiler » restaient flous. Les masques sont maintenant recréés (nouveau nom) à chaque changement, la couche floue est retirée quand tout est dévoilé, et la page est redessinée. Vérifié dans WebKit sur les 604 pages en Ḥafṣ et en Warsh.

## v3.0 — Coran : Lire, Apprendre, Écouter
- Onglet Coran refait en trois parties séparées, chacune avec sa propre reprise (`S.readPage`, `S.learnPage`, `S.listen`) :
  - **Lire** : la lecture ; toucher un verset le fait réciter. Phonétique sous les versets en option (`S.set.rphon`), choix du Mushaf et du style d'écriture dans un volet, sans quitter la page. Lecteur épuré (plus de barre du bas ni de bouton de page en haut).
  - **Apprendre** : « Mémoriser » (nouvelle sourate, plan) et « Réviser » (réciter sur la page du Mushaf avec les versets floutés, toucher un verset pour vérifier, « Tout dévoiler »).
  - **Écouter** : façon appli de musique (`js/listen.js`) : récitants et favoris, sourates enchaînées avec la basmala, lecteur plein écran, texte en option (mot à mot ou verset en surbrillance).
- Flou des versets : seul l'intérieur des versets cachés est flouté ; « Tout dévoiler » vérifié sur les 604 pages en Ḥafṣ et en Warsh.
- Pages du texte alignées sur le Mushaf KFGQPC (`data/meta.json`, 25 débuts de page corrigés) ; pagination Warsh suivie ; surbrillance recalée.
- Retour en glissant depuis le bord gauche sur tous les écrans (plein écran, leçons, quiz avec confirmation, recherche, écrans de fin) ; dans Safari et sur Android, le geste ou la touche « retour » du système passent par l'historique.
- Panneaux du bas et notifications : se ferment en les glissant vers le bas.
- Numérotée 3.0 (et non 2.3) pour rester au-dessus de la 2.28, retirée mais déjà reçue par certains appareils.

## v2.27 — Pages du Mushaf
- Lire le Coran : nouveau bouton pour afficher les vraies pages imprimées du Complexe du Roi Fahd (Ḥafṣ et Warsh), à la place du texte. La vue texte reste celle par défaut ; le choix est retenu (`S.set.mview`).
- Sur la page : écoute avec le verset en surbrillance, toucher un verset pour l'écouter, répétition, signet, objectif, traduction sous la page, mode sombre. ~160 pages gardées hors-ligne.
- Warsh : correspondance verset Warsh → numérotation Ḥafṣ de l'app (`data/mushaf/warsh-hafs.json`) pour l'audio et la surbrillance.
- Pages servies par mushaf.sabaq.fr (copie allégée des SVG de quran-svg / KFGQPC), avec jsDelivr puis GitHub en secours.
- Rappel « fais valider ta lecture par un cheikh ou un professeur qualifié » : résultat du micro, vérification au micro, tajwîd, présentation.

## v2.26

Quiz (leçons, révisions, 99 Noms, alphabet, tajwîd, 100 mots) : bouton « Je ne sais pas », qui montre la réponse avec son explication sans compter plus qu'une erreur (la question revient plus tard). Après une erreur, une phrase dit ce qu'était le choix fait (« Tu as choisi د : c'est dâl… ») avant l'explication de la bonne réponse ; le tajwîd explique comment prononcer la règle.

## v2.25

Le numéro affiché dans Moi (Nouveautés) est maintenant la version réellement chargée ; le panneau Nouveautés suit sa propre liste.

## v2.24

Statistiques anonymes (GoatCounter, sans cookie ni identifiant) : bilan du jour une fois par jour et par appareil, en tranches (ancienneté, série, niveau, versets, XP de la veille, objectif, app installée ou navigateur, type d'appareil, Mushaf, leçons) ; fonctions utilisées (une fois par jour) ; parcours des nouveaux (présentation, premier choix, première leçon) ; erreurs JavaScript (version, fichier, ligne, message court, 5 au plus par lancement). Textes de vie privée mis à jour.

## v2.23

Rappel de sauvegarde déplacé dans la section Données, en bas de Moi, au ton plus discret.

## v2.22

Badges : 25 nouveaux (52 en tout), rangés par catégorie avec la progression chiffrée (37 / 100), et les « prochains objectifs » dans Moi ; les badges déjà obtenus restent. Niveaux : un titre (Premiers pas, Apprenti, Élève assidu…) et un gel de série offert à chaque niveau (3 au plus), avec une explication de l'XP. Partage de la progression en image (faite sur le téléphone). Manzil : « Écouter et répéter » (talqîn) sur la portion, historique par portion et liste « À consolider ». Lecteur : répéter en boucle une plage de versets de la page. Rappel de sauvegarde dans Moi (jamais exportée ou depuis plus de 30 jours).

## v2.21

Présentation au premier lancement (bienvenue, les onglets, installation sur l'écran d'accueil selon l'appareil), carte « Installe Sabaq » dans Aujourd'hui hors app installée (masquable 14 jours), panneau « Nouveautés » à chaque version avec contact pour les bugs et idées, section « L'app » dans Moi. Manzil : « portion » au lieu de « morceau ». Texte caché : toucher un mot le dévoile. Bouton pause (deux barres) au lieu du carré. Tilawa : si le vérificateur n'était pas encore chargé, un second toucher ouvre le micro (iOS), et il est préchargé dès l'ouverture du lecteur.

## v2.20

Manzil repensé : on le récite morceau par morceau en plein écran, uniquement les versets qu'on sait (par ex. al-Baqara 60 à 70 seulement), texte caché avec indices, écoute du morceau, vérification au micro, puis « Oublié / Hésitant / Parfait » ; la progression du jour est gardée, un morceau oublié revient dans les récitations le lendemain. « Écouter tout » et « Je l'ai déjà récité » deviennent des options secondaires expliquées. Page d'une sourate épurée : 4 boutons (Écouter, Réciter, Cacher, Réglages), réglages repliés avec un résumé de ce qui est actif, tajwîd rangé dans les réglages. « Lire le Coran » devient un menu : reprendre, ou aller à une sourate, un juz ou une page ; le titre du lecteur ramène à ce menu. « Mes versets » : le texte des versets sus s'affiche sous la grille.

## v2.19

Barème d'XP revu, environ 2 à 3 XP par minute d'effort : 1 XP par bonne réponse (2 en série de 5), fin de leçon 5 (+3 sans faute), passage mémorisé 10 + 1 par verset (max 30), récitation de mémoire 3 / 5 / 8 selon la note, manzil 5 à 20 selon sa longueur, tests de l'alphabet 1 XP pour 3 bonnes réponses ; objectifs du jour recalés sur la même durée (15 / 25 / 40 / 60 XP), l'XP déjà gagnée ne change pas. Geste retour depuis le bord gauche : l'écran précédent est affiché sous la page qu'on écarte. Fiches de lettres : la lettre voisine apparaît sous la carte pendant le glisser.

## v2.18

Plus de défilement inutile : la marge sous le contenu correspond juste à la barre d'onglets, les écrans plein écran tiennent dans l'écran, et une page qui tient dans l'écran ne rebondit plus. Nouvelle page « Mes versets » (en touchant le compteur de versets dans Coran) : les versets sus, sourate par sourate, et la correction verset par verset ; on peut dire qu'on ne connaît qu'une partie d'une sourate (« Je connais les versets 1 à N », ou « Une partie seulement » depuis la page d'une sourate). Les révisions et le manzil suivent ces corrections.

## v2.17

Tests de l'alphabet sur une seule page, sans défilement ; les fenêtres de confirmation de Safari remplacées par un panneau en bas d'écran ; « Je le connais déjà » propose aussitôt la sourate suivante du programme (la voir, ou dire qu'on la connaît aussi, à la suite) ; retour à l'écran précédent en glissant depuis le bord gauche, la page suivant le doigt.

## v2.16

Alphabet : la fiche suit le pouce quand on glisse (seulement si le geste part à l'horizontale, pour ne pas gêner le défilement), en plein écran comme sur la fiche d'une lettre dans Alphabet ; noms cachés et lettres dans le désordre sur la grille (on touche pour entendre et révéler) ; deux tests : « Dis son nom » (on prononce, puis on vérifie) et « Retrouve la lettre » (on entend le nom, on touche la bonne lettre), comptés dans la répétition espacée et dans « Mes confusions ».

## v2.15

Mesure d'audience anonyme GoatCounter (sabaq.goatcounter.com, sans cookie) : une ouverture par lancement (« / » navigateur, « /app » installée) et, une fois par lancement, les fonctions utilisées (sourate, mot à mot, Tilawa, leçon, écoute, tasbîḥ, soutenir, partage). Jamais de donnée de progression.

## v2.14

Dons via Ko-fi (don unique par défaut) à la place de Liberapay.

## v2.13

Don unique expliqué (renouvellement manuel sur Liberapay), remplacé ensuite par Ko-fi.

## v2.12

Domaine sabaq.fr ; dons via Liberapay, avis par e-mail (contact@sabaq.fr) ; le navigateur est prié de ne pas effacer la progression (stockage persistant) ; reprise automatique de la progression des versions précédentes

## v2.11

Écran « Soutenir Sabaq » dans Moi (facultatif : tout reste gratuit, un don ne débloque rien ; dons pour le nom de domaine, le reste en sadaqa, bilan publié chaque année), partage de l'app, lien vers « Sources et vérifications » ; audio des invocations vérifié (47 enregistrements comparés), dossier de relecture réduit à 2 écoutes

## v2.10

Relecture sourcée des 881 textes écrits par l'app (recherche puis contre-vérification) : 726 confirmés, 153 corrigés (points d'articulation, règles de tajwîd, références et jugements des hadiths, sens des mots fréquents, 99 Noms…), page publique « Sources et vérifications » (`relecture/sources.html`) et dossier réduit pour les enseignants

## v2.9

Rappels discrets (adhkâr du matin 8 h, du soir 21 h, coucher, séance, manzil : heures au choix, ajoutés à l'agenda du téléphone, le rappel ouvre la bonne séance) ; révision « manzil » (tout l'acquis relu par roulement en 3 à 30 jours) ; tafsîr court repliable sous les versets (Résumé de l'Exégèse, al-Mukhtaṣar, via QuranEnc) ; douas apprises en écoute mains libres (voiture) ; écran « Régularité » (calendrier de 6 mois, séries, adhkâr et manzil sur 30 jours)

## v2.8

Invocations traduites d'après « La Citadelle du Musulman » (traduction officielle de Ḥiṣn al-Muslim publiée par la Présidence des deux Saintes Mosquées), versions du matin et du soir distinctes, source affichée ; invocations repliées (titre + description, on déplie pour l'arabe, la traduction et l'audio ; « tout déplier ») ; écran « Par cœur » avec les invocations apprises, en cours et à réviser ; tasbîḥ : audio humain pour chaque formule et sens en français

## v2.7

Traduction française des sens du Coran (M. Hamidullah, édition du Complexe du Roi Fahd, via QuranEnc) sous les versets, dans le Mushaf plein écran, le verset du jour, les invocations coraniques, les 99 Noms, la recherche, les modes mains libres et « Ma voix » (notes consultables, désactivable) ; chaque nouvelle question s'affiche en haut de l'écran ; tasbîḥ : pouce à droite, plus caché, phonétique complète ; contrôle automatique des textes qui dépassent ou se chevauchent sur tous les écrans à la largeur d'un iPhone (99 Noms, quiz de tajwîd et des 100 mots, exemples corrigés)

## v2.6

Plan de mémorisation (objectif + date ou versets par jour, versets du jour fixés le matin, avance/retard, tâche dans « Aujourd'hui ») ; carte du Coran (30 juz, puis les sourates d'un juz colorées : à apprendre, en cours, mémorisée, à réviser, solide) ; écrans d'apprentissage en Noto Naskh (tanwîn kasr et double damma lisibles) ; vérification automatique de l'affichage des 2 356 questions (aucun signe coupé) ; question soukoun/shadda sans ambiguïté (lettre visée en couleur) ; leçon de tajwîd qui restait sur « Chargement… » corrigée

## v2.5

Mode mains libres (trajets) : chaque verset × N, pause pour le répéter, passage en boucle, qui continue écran verrouillé (les silences sont un vrai fichier audio muet) et se pilote depuis les écouteurs ; « Ma voix » : s'enregistrer sur un verset, réécouter, comparer avec le récitant (formes d'onde à la même échelle, rythme), mots vérifiés par Tilawa

## v2.4

Mushaf Warsh (texte du Complexe du Roi Fahd, 2 récitants, numérotation alignée sur Ḥafṣ) ; historique des erreurs au micro (mots soulignés, révision dédiée) ; talqîn + Tilawa (le récitant relit le verset tant qu'il n'est pas juste) ; les 100 mots les plus fréquents du Coran (44 % du texte, fiches + quiz) ; recherche à plusieurs mots ; audio des invocations désactivable, enregistrements avec fond sonore retirés

## v2.3

Tilawa partout où l'on récite du Coran (page d'une sourate, Mushaf plein écran, tests de mémorisation, invocations coraniques) ; tasbîḥ à la voix qui reconnaît la formule (reconnaissance vocale du téléphone) ou suit le rythme sans pause marquée ; vérification approximative des invocations par cœur ; audio de 52 invocations (Ḥiṣn al-Muslim) ; recherche globale (loupe) et recherche dans les invocations, catégories en tuiles ; tajwîd interactif (9 leçons, exemples de Juz ʿAmma, quiz) ; choix du style d'écriture du Mushaf (polices libres hébergées avec l'app)

## v2.2

En ligne en https sur GitHub Pages ; vérification de la récitation au micro avec Tilawa (tilawa.dev, code MIT, modèle « lite » CC BY 4.0) dans « Réciter de mémoire » et les étapes « sans regarder » de la mémorisation

## v2.1

Retour au défilement normal de la page (Safari iOS 26 : plus de bande vide sous la barre d'adresse), mémorisation des invocations (5 étapes + répétition espacée), compteur de tasbîḥ (doigts / toucher / écoute au micro), lien vers la mosquée Mawaqit de l'utilisateur

## v2.0

Onglet « Douas » (93 invocations du Coran et de la Sunna, d'après La Citadelle du Musulman, avec la référence de chaque hadith : matin, soir, réveil, coucher, prière, maison, voyage, épreuves, Ramadan, invocations coraniques ; source + explication ; mode guidé avec compteur), tajwîd en couleur (ghunna, madd, qalqala, lettres muettes), mot à mot limité aux 9 récitants à synchro garantie, correction de l'écart en bas d'écran sur iPhone (mode app)

## v1.9

Talqîn (écoute puis silence pour répéter), mot à mot pendant la récitation (horodatage Quran.com pour 10 récitants, estimation pour les autres), les 99 Noms d'Allah (sens, quand les invoquer, verset, audio, quiz, répétition espacée), 22 badges

## v1.8

Nom Sabaq, mini-lecteur flottant + écran verrouillé, « Mes confusions », objectif de lecture et signets, mode enfant

## v1.7

Nouveau logo, flou léger en bas d'écran, tracé figé après vérification, zoom bloqué

## v1.5

- Barre d'onglets stable sur iPhone + contour en thème sombre
- Titre compact au défilement, accueil revu, verset du jour, lecteur en boutons ronds
- Écoute simple d'une sourate (une fois, avec pause/reprise) ; mode « Répéter » séparé pour mémoriser
- Choix du récitant directement sur la page d'une sourate
- Lecture plein écran page par page (604 pages du Mushaf de Médine), avec écoute de la page
- Fiches lettres plein écran (glisser), tracé des lettres au doigt avec note
- Écran de fin de leçon animé, anneaux de la semaine, couleur d'accent, retours haptiques
- Icône et écrans de lancement iPhone (clair/sombre)

## v1.4

- Audio des lettres harmonisé : une seule voix, une seule source, 28 fichiers
- 22 récitants, dont les maîtres du tajwîd et leurs versions d'enseignement
- Refonte visuelle dans l'esprit Apple : barre flottante (mobile) / latérale (ordinateur), grands titres, listes groupées

## v1.3

- Navigation refondue : 4 onglets (Aujourd'hui, Apprendre, Coran, Moi)
- Coran : liste avec recherche, page de passage avec un bouton principal, modes Mémoriser / Réciter en plein écran
- Audio de ز corrigé (voix « zây ») + choix de la voix pour les lettres qui en ont plusieurs
- Quiz : libellés de sons sans ambiguïté, plus de question de tajwîd à deux bonnes réponses
- « Leçon suivante » directement en fin de leçon ; « Passer cette étape » en mémorisation

## v1.2

- Audio des lettres : enregistrements humains libres de droits (Lingua Libre), plus aucune synthèse vocale
- Hors-ligne : interface, texte complet et lettres préchargés ; audio des récitants téléchargeable par passage
- Accueil + test de niveau (valide automatiquement les unités maîtrisées)
- Gel de série (1 offert, +1 tous les 7 jours, max 2)
- Rappel quotidien via l'agenda (.ics, sans compte ni serveur)
- Icônes PNG (iPhone / Android)

## v1.1

- Coran complet : 114 sourates, programme par sourate ou par juz / hizb / quart, ordre ʿAmma ou Mushaf
- Phonétique sous les versets (et comme indice pendant la récitation)
- Entraînement « à la carte » + leçons verrouillées ouvrables
- « Je la connais déjà » pour ajouter des sourates connues aux révisions
- Thème clair / sombre, taille du texte coranique, police corrigée pour les voyelles
