# Sabaq · Lire et mémoriser le Coran

> *Sabaq* : la leçon du jour dans les écoles coraniques (avec *sabqi*, le récent, et *manzil*, l'ancien).
> Logo : l'étoile ۞ qui marque les quarts de hizb dans le Mushaf, avec la lettre س.

Application web installable (PWA) pour apprendre à **lire** l'arabe du Coran puis **mémoriser** les sourates.
Aucune dépendance, aucun build : du HTML/CSS/JS pur.

## Lancer

```powershell
python -m http.server 8765
```
Puis ouvrir http://localhost:8765. Sur téléphone : héberger le dossier (GitHub Pages, Netlify…) puis « Ajouter à l'écran d'accueil ».

## Navigation (v1.3)

| Onglet | Contenu |
|---|---|
| ☀️ **Aujourd'hui** | Le programme du jour : leçon, révision, sourate en cours, récitations prévues |
| أ **Apprendre** | Parcours (7 étapes, 40 leçons) · Alphabet (fiche de chaque lettre) · S'entraîner (révision + choix libre) |
| 📖 **Coran** | Liste des 114 sourates (recherche) ou des 30 juz › page d'un passage › Mémoriser / Réciter / Me tester |
| 👤 **Moi** | Progression, rythme, programme de mémorisation, affichage, audio des lettres, données |

## Structure

| Fichier | Rôle |
|---|---|
| `js/data.js` | Contenu : 28 lettres, voyelles, signes spéciaux, 52 mots du Coran, 16 règles de tajwîd |
| `js/core.js` | État (localStorage), répétition espacée (Leitner), XP/série, audio, réglages |
| `js/names.js`, `js/names-data.js` | Les 99 Noms (données générées par `scripts/build_names.py`) |
| `js/badges.js` | Badges |
| `js/duas.js`, `js/duas-data.js` | Invocations du quotidien |
| `js/duamem.js` | Mémoriser les invocations |
| `js/tasbih.js` | Compteur de tasbîḥ |
| `js/recite-check.js` | Vérification de la récitation au micro (Tilawa) |
| `js/tajwid.js` | Tajwîd en couleur |
| `js/player.js` | Mini-lecteur, écran verrouillé, confusions, objectif de lecture, signets, mode enfant |
| `js/extras.js` | Haptique, couleur d'accent, semaine, fiches, tracé, lecture du Mushaf |
| `js/ui.js` | Icônes (style SF Symbols) et composants d'interface |
| `js/phonetic.js` | Phonétique des versets générée à partir du texte uthmani (waṣla, solaires, idghâm, iqlâb, arrêt) |
| `js/quran.js` | Coran complet : 114 sourates, juz, hizb, quarts ; découpage en passages |
| `js/curriculum.js` | Le parcours : 7 unités, 40 leçons |
| `js/exercises.js` | 22 types d'exercices + moteur de session |
| `js/screens.js` | Parcours, Lettres, Réviser (dont « À la carte »), Profil |
| `js/hifz.js` | Mémorisation : par sourate ou par juz / hizb, plan par blocs, tests, révisions |
| `data/` | Texte uthmani Tanzil (1 fichier par sourate) + `meta.json` (juz, quarts, pages) |
| `scripts/build_quran.py` | Re-télécharge `data/` depuis api.alquran.cloud |
| `_v0/` | Le prototype précédent (sauvegarde) |

## Audio

- **Lettres** : une seule voix pour les 28 lettres (leur nom), extraite de l'enregistrement de l'article
  « الأبجدية العربية » de Wikipédia en arabe (auteur Ibraheem alex, licence GFDL). Découpage et sources : `audio/CREDITS.md`.
  **Aucune voix de synthèse.**
- **Coran** : 22 récitants EveryAyah (versets) et Quran.com (mot à mot), téléchargeables passage par passage pour le hors-ligne.
  En tête : les maîtres du tajwîd (al-Ḥuṣarî, al-Minshâwî, ʿAbd al-Bâsiṭ, al-Bannâ, Ayman Suwayd…), dont les versions
  *Muʿallim* (enseignement, très lentes).

## Design (v1.4 → v1.5)

Inspiré d'iOS / macOS : grands titres datés, cartes sans bordure, boutons en pilule, listes groupées façon Réglages,
contrôles segmentés, icônes vectorielles. Navigation en **barre flottante en verre dépoli** sur mobile, **barre latérale** sur ordinateur.
Mode clair / sombre automatique.

v1.5 : le contenu défile dans un conteneur (`#scroller`), la page ne bouge pas → la barre d'onglets reste au même endroit
sur tous les écrans (sur iPhone, Safari ne la déplace plus). Contour + fondu sous la barre (lisible en sombre), titre compact
qui apparaît en haut quand on fait défiler, animation d'entrée des écrans, lecteur audio en boutons ronds, « Verset du jour ».

## Méthodes d'apprentissage utilisées

- **Progression inspirée de la Qaida Nouraniya** : lettres → formes → voyelles → soukoun/shadda/tanwîn → madd → mots → tajwîd.
- **Rappel actif** : on teste au lieu de relire ; vérification juste après chaque nouvelle lettre.
- **Répétition espacée** : chaque élément revient à 1, 2, 4, 8, 16 puis 35 jours ; une erreur le fait revenir plus tôt.
- **Entrelacement** : chaque leçon mélange deux éléments déjà vus ailleurs.
- **Maîtrise** : une question ratée revient plus loin dans la session.
- **Double codage** : forme + son + articulation pour chaque lettre.
- **Hifz** : écoute → lecture répétée → récitation par petits blocs → liaison → sourate entière → Sabaq / Sabqi / Manzil avec révision espacée et auto-évaluation.

## Feuille de route

### v1.1 — fait
- [x] Coran complet : 114 sourates, programme par sourate ou par juz / hizb / quart, ordre ʿAmma ou Mushaf
- [x] Phonétique sous les versets (et comme indice pendant la récitation)
- [x] Entraînement « à la carte » + leçons verrouillées ouvrables
- [x] « Je la connais déjà » pour ajouter des sourates connues aux révisions
- [x] Thème clair / sombre, taille du texte coranique, police corrigée pour les voyelles

### v1.2 — fait
- [x] Audio des lettres : enregistrements humains libres de droits (Lingua Libre), plus aucune synthèse vocale
- [x] Hors-ligne : interface, texte complet et lettres préchargés ; audio des récitants téléchargeable par passage
- [x] Accueil + test de niveau (valide automatiquement les unités maîtrisées)
- [x] Gel de série (1 offert, +1 tous les 7 jours, max 2)
- [x] Rappel quotidien via l'agenda (.ics, sans compte ni serveur)
- [x] Icônes PNG (iPhone / Android)

### v1.3 — fait
- [x] Navigation refondue : 4 onglets (Aujourd'hui, Apprendre, Coran, Moi)
- [x] Coran : liste avec recherche, page de passage avec un bouton principal, modes Mémoriser / Réciter en plein écran
- [x] Audio de ز corrigé (voix « zây ») + choix de la voix pour les lettres qui en ont plusieurs
- [x] Quiz : libellés de sons sans ambiguïté, plus de question de tajwîd à deux bonnes réponses
- [x] « Leçon suivante » directement en fin de leçon ; « Passer cette étape » en mémorisation

### v1.4 — fait
- [x] Audio des lettres harmonisé : une seule voix, une seule source, 28 fichiers
- [x] 22 récitants, dont les maîtres du tajwîd et leurs versions d'enseignement
- [x] Refonte visuelle dans l'esprit Apple : barre flottante (mobile) / latérale (ordinateur), grands titres, listes groupées

### v1.5 — en cours
- [x] Barre d'onglets stable sur iPhone + contour en thème sombre
- [x] Titre compact au défilement, accueil revu, verset du jour, lecteur en boutons ronds
- [x] Écoute simple d'une sourate (une fois, avec pause/reprise) ; mode « Répéter » séparé pour mémoriser
- [x] Choix du récitant directement sur la page d'une sourate
- [x] Lecture plein écran page par page (604 pages du Mushaf de Médine), avec écoute de la page
- [x] Fiches lettres plein écran (glisser), tracé des lettres au doigt avec note
- [x] Écran de fin de leçon animé, anneaux de la semaine, couleur d'accent, retours haptiques
- [x] Icône et écrans de lancement iPhone (clair/sombre)
- [x] v2.1 : retour au défilement normal de la page (Safari iOS 26 : plus de bande vide sous la barre d'adresse),
  mémorisation des invocations (5 étapes + répétition espacée), compteur de tasbîḥ (doigts / toucher / écoute au micro),
  lien vers la mosquée Mawaqit de l'utilisateur
- [x] v2.2 : en ligne en https sur GitHub Pages ; vérification de la récitation au micro avec
  Tilawa (tilawa.dev, code MIT, modèle « lite » CC BY 4.0) dans « Réciter de mémoire » et les étapes « sans regarder » de la mémorisation
- [x] v2.14 : dons via Ko-fi (don unique par défaut) à la place de Liberapay
- [x] v2.15 : mesure d'audience anonyme GoatCounter (sabaq.goatcounter.com, sans cookie) : une ouverture par lancement (« / » navigateur, « /app » installée) et, une fois par lancement, les fonctions utilisées (sourate, mot à mot, Tilawa, leçon, écoute, tasbîḥ, soutenir, partage). Jamais de donnée de progression.
- [x] v2.12 : domaine sabaq.fr ; dons via Liberapay, avis par e-mail (contact@sabaq.fr) ; le navigateur est prié de ne pas
  effacer la progression (stockage persistant) ; reprise automatique de la progression des versions précédentes
- [x] v2.11 : écran « Soutenir Sabaq » dans Moi (facultatif : tout reste gratuit, un don ne débloque rien ; dons pour
  le nom de domaine, le reste en sadaqa, bilan publié chaque année), partage de l'app, lien vers « Sources et vérifications » ;
  audio des invocations vérifié (47 enregistrements comparés), dossier de relecture réduit à 2 écoutes
- [x] v2.10 : relecture sourcée des 881 textes écrits par l'app (recherche puis contre-vérification) : 726 confirmés,
  153 corrigés (points d'articulation, règles de tajwîd, références et jugements des hadiths, sens des mots fréquents,
  99 Noms…), page publique « Sources et vérifications » (`relecture/sources.html`) et dossier réduit pour les enseignants
- [x] v2.9 : rappels discrets (adhkâr du matin 8 h, du soir 21 h, coucher, séance, manzil : heures au choix, ajoutés à
  l'agenda du téléphone, le rappel ouvre la bonne séance) ; révision « manzil » (tout l'acquis relu par roulement en
  3 à 30 jours) ; tafsîr court repliable sous les versets (Résumé de l'Exégèse, al-Mukhtaṣar, via QuranEnc) ; douas apprises
  en écoute mains libres (voiture) ; écran « Régularité » (calendrier de 6 mois, séries, adhkâr et manzil sur 30 jours)
- [x] v2.8 : invocations traduites d'après « La Citadelle du Musulman » (traduction officielle de Ḥiṣn al-Muslim publiée
  par la Présidence des deux Saintes Mosquées), versions du matin et du soir distinctes, source affichée ; invocations
  repliées (titre + description, on déplie pour l'arabe, la traduction et l'audio ; « tout déplier ») ; écran « Par cœur »
  avec les invocations apprises, en cours et à réviser ; tasbîḥ : audio humain pour chaque formule et sens en français
- [x] v2.7 : traduction française des sens du Coran (M. Hamidullah, édition du Complexe du Roi Fahd, via QuranEnc) sous
  les versets, dans le Mushaf plein écran, le verset du jour, les invocations coraniques, les 99 Noms, la recherche, les
  modes mains libres et « Ma voix » (notes consultables, désactivable) ; chaque nouvelle question s'affiche en haut de
  l'écran ; tasbîḥ : pouce à droite, plus caché, phonétique complète ; contrôle automatique des textes qui dépassent ou se
  chevauchent sur tous les écrans à la largeur d'un iPhone (99 Noms, quiz de tajwîd et des 100 mots, exemples corrigés)
- [x] v2.6 : plan de mémorisation (objectif + date ou versets par jour, versets du jour fixés le matin, avance/retard,
  tâche dans « Aujourd'hui ») ; carte du Coran (30 juz, puis les sourates d'un juz colorées : à apprendre, en cours,
  mémorisée, à réviser, solide) ; écrans d'apprentissage en Noto Naskh (tanwîn kasr et double damma lisibles) ;
  vérification automatique de l'affichage des 2 356 questions (aucun signe coupé) ; question soukoun/shadda sans
  ambiguïté (lettre visée en couleur) ; leçon de tajwîd qui restait sur « Chargement… » corrigée
- [x] v2.5 : mode mains libres (trajets) : chaque verset × N, pause pour le répéter, passage en boucle, qui continue écran
  verrouillé (les silences sont un vrai fichier audio muet) et se pilote depuis les écouteurs ; « Ma voix » : s'enregistrer
  sur un verset, réécouter, comparer avec le récitant (formes d'onde à la même échelle, rythme), mots vérifiés par Tilawa
- [x] v2.4 : Mushaf Warsh (texte du Complexe du Roi Fahd, 2 récitants, numérotation alignée sur Ḥafṣ) ; historique des
  erreurs au micro (mots soulignés, révision dédiée) ; talqîn + Tilawa (le récitant relit le verset tant qu'il n'est pas juste) ;
  les 100 mots les plus fréquents du Coran (44 % du texte, fiches + quiz) ; recherche à plusieurs mots ; audio des invocations
  désactivable, enregistrements avec fond sonore retirés
- [x] v2.3 : Tilawa partout où l'on récite du Coran (page d'une sourate, Mushaf plein écran, tests de mémorisation,
  invocations coraniques) ; tasbîḥ à la voix qui reconnaît la formule (reconnaissance vocale du téléphone) ou suit le rythme
  sans pause marquée ; vérification approximative des invocations par cœur ; audio de 52 invocations (Ḥiṣn al-Muslim) ;
  recherche globale (loupe) et recherche dans les invocations, catégories en tuiles ; tajwîd interactif (9 leçons,
  exemples de Juz ʿAmma, quiz) ; choix du style d'écriture du Mushaf (polices libres hébergées avec l'app)
- [x] v2.0 : onglet « Douas » (93 invocations du Coran et de la Sunna, d'après La Citadelle du Musulman, avec la référence de chaque hadith : matin, soir, réveil, coucher, prière,
  maison, voyage, épreuves, Ramadan, invocations coraniques ; source + explication ; mode guidé avec compteur),
  tajwîd en couleur (ghunna, madd, qalqala, lettres muettes), mot à mot limité aux 9 récitants à synchro garantie,
  correction de l'écart en bas d'écran sur iPhone (mode app)
- [x] v1.9 : talqîn (écoute puis silence pour répéter), mot à mot pendant la récitation (horodatage Quran.com pour 10 récitants,
  estimation pour les autres), les 99 Noms d'Allah (sens, quand les invoquer, verset, audio, quiz, répétition espacée), 22 badges
- [x] v1.8 : nom Sabaq, mini-lecteur flottant + écran verrouillé, « Mes confusions », objectif de lecture et signets, mode enfant
- [x] v1.7 : nouveau logo, flou léger en bas d'écran, tracé figé après vérification, zoom bloqué
- [ ] Test sur iPhone / Android (installation, audio, hors-ligne)
- [ ] Statistiques par lettre (taux d'erreur, confusions fréquentes)
- [ ] Syllabes avec voyelles enregistrées par un enseignant

### v2 — écouter et s'entendre
- [x] **Enregistrement de sa voix** et comparaison avec le récitant
- [x] Mode **écoute mains libres** (trajets) : verset × N, pause pour répéter
- [x] Texte **colorisé tajwîd**
- [x] Mode « mushaf » par pages de Médine
- [x] Mushaf Warsh (lettres ف / ق orientales : police maghrébine à obtenir)
- [ ] Mushaf IndoPak

### v3 — comprendre et partager
- [x] Traduction française (Hamidullah, éd. du Complexe du Roi Fahd)
- [ ] Sens mot à mot
- [x] Les 100 mots les plus fréquents du Coran (44 % du texte)
- [x] Reconnaissance vocale de la récitation (Tilawa)
- [ ] Comptes + synchronisation, suivi par un enseignant

## Mise en ligne

L'app est publiée par GitHub Pages depuis la branche `main` (dossier racine), sur le domaine https://sabaq.fr/ (fichier `CNAME`).

**Ne jamais faire perdre sa progression à quelqu'un.** Tout est dans le `localStorage` du téléphone, sous la clé `sabaq_v1` :
- ne jamais renommer la clé ni changer d'adresse (domaine, dossier) : un autre site = un stockage vide ;
- ne jamais supprimer ni changer le sens d'un champ : en ajouter un nouveau, avec sa valeur dans `DEFAULTS` (fusionnés au chargement) ;
- si une structure doit changer, écrire une reprise qui lit l'ancien format, sans l'effacer ;
- le service worker ne vide que ses propres caches (`sabaq-v…`), jamais le `localStorage` ni l'audio téléchargé.
Pour publier une nouvelle version : monter le numéro `?v=` dans `index.html` et le cache de `sw.js`, puis `git push`.
Le https est nécessaire pour le micro (vérification de la récitation, tasbîḥ à la voix).

## Crédits
- Traduction française des sens du Coran : Muhammad Hamidullah, édition revue par le Complexe du Roi Fahd, publiée par
  QuranEnc.com (Encyclopédie du noble Coran) ; données dans `data/fr/`, générées par `scripts/build_fr.py`.
- Tafsîr court : traduction française du « Résumé de l'Exégèse du noble Coran » (al-Mukhtaṣar fî at-Tafsîr, Centre de
  Tafsîr pour les études coraniques), publiée par QuranEnc.com ; données dans `data/tafsir/`, `scripts/build_tafsir.py`.
- Traduction française des invocations : « La Citadelle du Musulman, issue des invocations du Coran et de la Tradition
  Prophétique » (Ḥiṣn al-Muslim, Saʿîd al-Qaḥṭânî), éd. Message des deux Saintes Mosquées (risala.prh.gov.sa), diffusée
  par IslamHouse ; textes dans `js/duas-fr.js`. Deux invocations absentes du recueil (Laylat al-Qadr, salutation)
  gardent le sens donné par l'app, signalé comme tel.

- Texte du Coran : Tanzil (texte uthmani). Récitations : EveryAyah.com ; mot à mot et horodatage : Quran.com.
- Nom des lettres : Wikipédia arabe (GFDL), voir `audio/CREDITS.md`.
- Vérification de la récitation : Tilawa (tilawa.dev), code MIT, modèles CC BY 4.0 (entraînés notamment sur tarteel-ai/tlog, Tarteel, CC BY 4.0).
- Audio des invocations : Ḥiṣn al-Muslim (hisnmuslim.com), associées automatiquement par `scripts/match_hisn.py`.
- Polices : Amiri Quran (Khaled Hosny), Scheherazade New (SIL), Noto Naskh Arabic (Google), licence SIL OFL, dans `fonts/`.
- Texte de Warsh : Complexe du Roi Fahd, via fawazahmed0/quran-api (numérotation alignée sur Ḥafṣ). Récitations Warsh : EveryAyah.com.
