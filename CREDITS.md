# Sources et crédits de Sabaq

Tout ce que Sabaq utilise et qui ne vient pas de Sabaq, avec la licence relevée **à la source** le 9 décembre 2026.
Le code de Sabaq lui-même (`js/`, `css/`, `scripts/`…) et ses textes (leçons, explications, phonétique, 99 Noms d'Allah,
explications des douas) sont écrits pour l'app ; leurs vérifications sont détaillées dans
[Sources et vérifications](https://sabaq.fr/relecture/sources.html).

## Texte du Coran

| Quoi | Source | Auteur / éditeur | Licence | Ce que Sabaq en fait |
|---|---|---|---|---|
| Texte uthmani (Ḥafṣ ʿan ʿÂṣim) | [Tanzil](https://tanzil.net), téléchargé via [api.alquran.cloud](https://alquran.cloud) | Tanzil Project | [CC BY 3.0, avec les conditions Tanzil](https://tanzil.net/docs/text_license) : copie verbatim seulement, source citée avec un lien vers tanzil.net | `data/quran/*.json` et `data/meta.json` (`scripts/build_quran.py`) : texte non modifié, basmala séparée du verset 1 |
| Texte de Warsh ʿan Nâfiʿ | [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api) (édition `ara_quranwarsh`, v8), d'après le [Complexe du Roi Fahd](https://qurancomplex.gov.sa) | Complexe du Roi Fahd ; mise en forme fawazahmed0 | Dépôt : [Unlicense](https://github.com/fawazahmed0/quran-api/blob/1/LICENSE) ; texte : conditions du Complexe (usage gratuit, y compris sites et logiciels) | `data/warsh/*.json` : numérotation des versets alignée sur Ḥafṣ (faite par fawazahmed0) |
| Lignes des 604 pages du Mushaf de Médine | [DigitalKhatt](https://github.com/DigitalKhatt/digitalkhatt.org) (`medinapages.dat`) | DigitalKhatt | [MIT](https://github.com/DigitalKhatt/digitalkhatt.org/blob/master/LICENSE) | `data/mushaf/madina.json` (`scripts/build_mushaf_text.py`) : page du Mushaf en texte, ligne par ligne, dans la police de l'app |
| Pages du Mushaf en image (Ḥafṣ et Warsh) | [quran-ws/quran-svg](https://github.com/quran-ws/quran-svg), d'après les éditions du Complexe du Roi Fahd | Quran.ws ; pages : Complexe du Roi Fahd | Calque et métadonnées : [CC BY 4.0, attribution levée dans un produit](https://github.com/quran-ws/quran-svg/blob/main/NOTICE.md) ; pages : conditions du Complexe (usage gratuit, y compris sites et logiciels) | Pages SVG affichées depuis `mushaf.sabaq.fr` (copie allégée, tracés arrondis), à défaut jsDelivr ou GitHub ; en dev, seulement pour Warsh |

## Traductions et explications

| Quoi | Source | Auteur / éditeur | Conditions | Ce que Sabaq en fait |
|---|---|---|---|---|
| Traduction française des sens du Coran | [QuranEnc.com](https://quranenc.com/fr/browse/french_hameedullah) (`french_hameedullah`) | Muhammad Hamidullah, édition revue par le Complexe du Roi Fahd | [Conditions QuranEnc](https://quranenc.com/en/home/api/) : pas de modification, citer l'éditeur et QuranEnc.com, mentionner la version, suivre les mises à jour. IslamHouse a confirmé (9 déc. 2026, sans restriction de licence) que la traduction reste accessible ; ils demandent la citation « Source : QuranEnc.com » + le nom de la traduction + son numéro de version s'il existe. Aucun numéro de version n'est publié pour cette traduction (ni sur sa page ni dans l'API de liste QuranEnc, vérifié le 9 déc. 2026) : on cite « QuranEnc.com, french_hameedullah, récupérée le 2 déc. 2026 » (Réglages › crédits, pages `guides/`) | `data/fr/*.json` (`scripts/build_fr.py`) |
| Tafsîr court | [QuranEnc.com](https://quranenc.com/fr/browse/french_mokhtasar) (`french_mokhtasar`) | « Résumé de l'Exégèse du noble Coran » (al-Mukhtaṣar fî at-Tafsîr), Centre de Tafsîr pour les études coraniques | Mêmes conditions QuranEnc ; citation « Source : QuranEnc.com » + nom de la traduction (`french_mokhtasar`, récupérée le 2 déc. 2026 ; aucun numéro de version publié, vérifié le 9 déc. 2026) | `data/tafsir/*.json` (`scripts/build_tafsir.py`) |
| Traduction française des invocations | « La Citadelle du Musulman » (Ḥiṣn al-Muslim, Saʿîd al-Qaḥṭânî), éd. Message des deux Saintes Mosquées ([risala.prh.gov.sa](https://risala.prh.gov.sa)), diffusée par [IslamHouse](https://islamhouse.com/fr/) | Présidence des affaires des deux Saintes Mosquées | Aucune licence écrite trouvée ; ouvrage diffusé gratuitement par l'éditeur | `js/duas-fr.js` ; deux invocations absentes du recueil gardent le sens donné par l'app, signalé comme tel |

## Pages de guides (`guides/`)

Pages de contenu générées par `scripts/build_guides.js` : texte arabe copié tel quel de `data/quran` (Tanzil, avec la mention et le lien tanzil.net), traduction de Hamidullah telle quelle de `data/fr` avec « Source : QuranEnc.com » et la date de récupération, phonétique et règles de tajwîd de l'app (aucun ajout). Pas d'audio ni de tafsîr sur ces pages. Aucune vertu de sourate sans source validée.

## Audio

| Quoi | Source | Auteur / éditeur | Licence | Ce que Sabaq en fait |
|---|---|---|---|---|
| Récitations verset par verset (Ḥafṣ et Warsh) | [EveryAyah.com](https://everyayah.com) | Récitants indiqués dans l'app | Aucune licence publiée sur le site | Lues en direct depuis everyayah.com ; rien n'est copié dans le dépôt |
| Sourates entières d'un seul fichier (grands récitants) et leur minutage | [Quran.com](https://quran.com) : API `api.qurancdn.com`, fichiers `download.quranicaudio.com` | Quran Foundation | [Conditions développeurs Quran Foundation](https://api-docs.quran.foundation/legal/developer-terms) : gratuit, révocable ; écoute hors-ligne téléchargée sur l'appareil autorisée | Lecture continue dans Écouter, texte synchronisé, téléchargement de la sourate sur le téléphone |
| Audio mot à mot et minutage des mots | Quran.com : `audio.qurancdn.com/wbw`, `api.quran.com/api/v4` | Quran Foundation | Mêmes conditions | Un mot touché est lu seul ; mot qui s'allume pendant la récitation |
| Invocations (47 enregistrements) | [hisnmuslim.com](https://www.hisnmuslim.com) | Site Ḥiṣn al-Muslim | Aucune licence publiée sur le site | Lues en direct ; associées au texte par `scripts/match_hisn.py` (≥ 85 % identique) |
| Nom des 28 lettres | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%D8%AD%D8%B1%D9%88%D9%81_%D8%A7%D9%84%D8%A3%D8%A8%D8%AC%D8%AF%D9%8A%D8%A9_%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9_Arabic_alphabet.ogg) (Wikipédia en arabe) | Ibraheem alex | [GFDL](https://www.gnu.org/licenses/fdl-1.3.html) | `audio/letters/*.mp3` : découpé, normalisé, encodé en MP3 ; détails dans [audio/CREDITS.md](audio/CREDITS.md) |

## Images

| Quoi | Source | Licence | Détails |
|---|---|---|---|
| Photos de 6 récitants | Wikimedia Commons | Domaine public (Ḥuṣarî, Minshâwî, ʿAbd al-Bâsiṭ), GODL-India (as-Sudays, Prime Minister's Office), « Copyrighted free use » (al-ʿAfâsî, quranic.ru), CC BY-SA 4.0 (al-Ghâmidî, الشيخ هيثم الدخين ; le recadrage est sous la même licence) | [img/reciters/CREDITS.md](img/reciters/CREDITS.md) |

## Polices (dans `fonts/`)

| Police | Auteur | Licence |
|---|---|---|
| [Amiri Quran](https://github.com/aliftype/amiri) | Khaled Hosny | [SIL OFL 1.1](https://openfontlicense.org) |
| [Scheherazade New](https://github.com/silnrsi/font-scheherazade) | SIL International | SIL OFL 1.1 |
| [Noto Naskh Arabic](https://github.com/notofonts/arabic) | Google / Noto | SIL OFL 1.1 |

L'interface utilise la police du système : aucune police n'est chargée depuis un autre site.

## Vérification de la récitation au micro

| Quoi | Source | Licence | Ce que Sabaq en fait |
|---|---|---|---|
| QuranLab (mots et prononciation) | [quranlab.ai](https://quranlab.ai), SDK chargé depuis `web.quranlab.ai` | [Quran-Lab No-Profit License 1.3](https://sdk.quranlab.ai/licence) : gratuit, jamais vendu, modèle exécuté sur l'appareil de l'élève ; aucune attribution exigée | Vérificateur principal. Merci à QuranLab, qui nous permet d'utiliser gratuitement son modèle. |
| Tilawa (mots seulement, en secours) | [tilawa.dev](https://tilawa.dev), [github.com/yazinsai/tilawa](https://github.com/yazinsai/tilawa), chargé via [esm.sh](https://esm.sh) | Code [MIT](https://github.com/yazinsai/tilawa/blob/main/LICENSE) ; modèles v2 [CC BY 4.0](https://github.com/yazinsai/tilawa/blob/main/NOTICE.md), entraînés notamment sur [tarteel-ai/tlog](https://huggingface.co/datasets/tarteel-ai/tlog) (Tarteel, CC BY 4.0) | Utilisé si QuranLab ne se charge pas |
| ONNX Runtime Web | [microsoft/onnxruntime](https://github.com/microsoft/onnxruntime) | MIT | Fait tourner le modèle Tilawa dans le navigateur |

Dans les deux cas l'analyse se fait sur le téléphone ; QuranLab ne reçoit un enregistrement que si l'utilisateur l'accepte quand il le propose.

## Autres services

| Service | Licence | Rôle |
|---|---|---|
| [GoatCounter](https://www.goatcounter.com) (en prod seulement) | EUPL 1.2 modifiée ([LICENSE](https://github.com/arp242/goatcounter/blob/master/LICENSE)) | Statistiques anonymes, sans cookie ni identifiant |
| [jsDelivr](https://www.jsdelivr.com), GitHub | — | Secours pour les pages du Mushaf en image |
