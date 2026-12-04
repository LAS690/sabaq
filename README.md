<p align="center">
  <img src="icons/icon-512.png" alt="Icône de Sabaq" width="120">
</p>

<h1 align="center">Sabaq</h1>

<p align="center">
  <b>Apprendre à lire et mémoriser le Coran, en français.</b><br>
  Gratuit · sans publicité · sans compte · ta progression reste sur ton téléphone
</p>

<p align="center">
  👉 <a href="https://sabaq.fr/"><b>sabaq.fr</b></a>
</p>

---

> *Sabaq* : la leçon du jour dans les écoles coraniques (avec *sabqi*, le récent, et *manzil*, l'ancien).
> Le logo reprend l'étoile ۞ qui marque les quarts de hizb dans le Mushaf, avec la lettre س.

## Ce que fait Sabaq

- 🎙️ **Récite, Sabaq t'écoute** : au micro, Tilawa suit chaque mot et signale l'oubli ou l'erreur. L'analyse se fait sur le téléphone : la voix n'est ni enregistrée ni envoyée.
- ✨ **Mot à mot** : chaque mot s'allume pendant la récitation ; on touche un mot pour l'entendre seul.
- 📖 **Lire l'arabe en partant de zéro** : les 28 lettres et leurs formes, les voyelles, le tajwîd pas à pas, avec une vraie voix humaine (aucune voix de synthèse).
- 🎨 **Le Coran en couleur** : tajwîd coloré, phonétique, traduction Hamidullah (éd. du Complexe du Roi Fahd), tafsîr court al-Mukhtaṣar, 24 récitants, Mushaf Ḥafṣ et Warsh.
- 🧠 **Mémoriser pour de bon** : plan sur mesure, répétition espacée, révision manzil, écoute mains libres écran verrouillé.
- 🤲 **Douas et adhkâr** d'après *La Citadelle du Musulman*, avec audio, compteur de tasbîḥ et rappels.
- 📚 **881 textes relus et sourcés** : [Sources et vérifications](https://sabaq.fr/relecture/sources.html).

## L'installer

Pas besoin de store : c'est une application web installable, qui marche ensuite hors-ligne.

- **iPhone** : ouvrir [sabaq.fr](https://sabaq.fr/) dans Safari › Partager › *Sur l'écran d'accueil*
- **Android** : ouvrir [sabaq.fr](https://sabaq.fr/) dans Chrome › ⋮ › *Ajouter à l'écran d'accueil*

## Vie privée

- Aucun compte, aucune publicité.
- La progression est enregistrée **uniquement sur le téléphone** (export / import possible depuis l'écran Moi).
- La vérification de la récitation tourne sur l'appareil : le son ne quitte jamais le téléphone.
- Seules des statistiques anonymes sont comptées, sans cookie ni identifiant ([GoatCounter](https://www.goatcounter.com/)) : visites, tranches de progression (par ex. « série de 3 à 6 jours », jamais de valeur exacte), fonctions utilisées dans la journée et erreurs techniques. Rien ne permet de reconnaître une personne.

## Soutenir et contacter

Sabaq est gratuit en entier ; un don ne débloque rien. Les dons, facultatifs, paient le nom de domaine et le reste est donné en sadaqa : [ko-fi.com/sabaq](https://ko-fi.com/sabaq).

Un bug, une idée, une correction ? **contact@sabaq.fr**

## Méthodes d'apprentissage

- **Progression inspirée de la Qaida Nouraniya** : lettres → formes → voyelles → soukoun/shadda/tanwîn → madd → mots → tajwîd.
- **Rappel actif** : on teste au lieu de relire ; vérification juste après chaque nouvelle lettre.
- **Répétition espacée** : chaque élément revient à 1, 2, 4, 8, 16 puis 35 jours ; une erreur le fait revenir plus tôt.
- **Entrelacement** et **maîtrise** : chaque leçon mélange des éléments déjà vus ; une question ratée revient plus loin.
- **Hifz** : écoute → lecture répétée → récitation par petits blocs → liaison → sourate entière → sabaq / sabqi / manzil.

## Sources et crédits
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

## Versions

L'historique complet est dans [CHANGELOG.md](CHANGELOG.md).

À venir, in shâ' Allâh : sens mot à mot, statistiques par lettre, syllabes enregistrées par un enseignant, Mushaf IndoPak.

<details>
<summary><b>Pour les développeurs</b></summary>

### Lancer en local

HTML/CSS/JS pur, sans dépendance ni build. Les données sont chargées par `fetch`, il faut donc un petit serveur :

```powershell
python -m http.server 8765
```

puis ouvrir http://localhost:8765.

### Organisation

| Dossier | Contenu |
|---|---|
| `index.html`, `sw.js`, `manifest.json` | Page de l'app, service worker (hors-ligne), manifeste PWA |
| `js/` | Code de l'app (un fichier par fonction : `core.js` état et audio, `screens.js` onglets, `hifz.js` Coran et mémorisation, `recite-check.js` Tilawa, `duas*.js` invocations…) |
| `css/` | Styles |
| `data/` | Texte du Coran (Ḥafṣ et Warsh), traduction, tafsîr : un fichier par sourate |
| `audio/letters/` | Nom des 28 lettres (voix humaine) |
| `fonts/`, `icons/` | Polices arabes (OFL) et icônes |
| `scripts/` | Scripts Python qui régénèrent `data/` et la relecture |
| `relecture/` | Page « Sources et vérifications » et dossier de relecture |

### Publier une version

L'app est servie par GitHub Pages depuis la branche `main`, sur https://sabaq.fr/ (fichier `CNAME`).
Monter le numéro `?v=` dans `index.html`, le cache `V` et le suffixe `?v=` de `sw.js`, puis `git push`.

**Ne jamais faire perdre sa progression à quelqu'un.** Tout est dans le `localStorage` du téléphone, sous la clé `sabaq_v1` :
- ne jamais renommer la clé ni changer d'adresse (domaine, dossier) : un autre site = un stockage vide ;
- ne jamais supprimer ni changer le sens d'un champ : en ajouter un nouveau, avec sa valeur dans `DEFAULTS` (fusionnés au chargement) ;
- si une structure doit changer, écrire une reprise qui lit l'ancien format, sans l'effacer ;
- le service worker ne vide que ses propres caches (`sabaq-v…`), jamais le `localStorage` ni l'audio téléchargé.

</details>
