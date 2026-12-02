# Faire valider Sabaq par des enseignants

## Ce qui a déjà été fait (v2.10)

Les 881 textes écrits par l'app (inventaire : `inventaire-v2.9.json`) ont chacun été recherchés dans des sources reconnues, puis contre-vérifiés par un second relecteur sceptique :
726 sont confirmés, 153 ont été corrigés dans l'app d'après les sources, 2 restent à trancher. Le détail est dans `verifications.json`
et sur la page publique `sources.html`, à laquelle l'app renvoie (écran Moi).

## Les fichiers

- `Sabaq-dossier-de-relecture-v2.10.pdf` (et `index.html`) : le dossier à envoyer, environ 37 points. Il y a 3 écoutes dans l'app, 2 points à trancher et 32 corrections à confirmer (celles faites avec une confiance « moyenne » : divergences entre savants, jugements de hadiths).
- `sources.html` : pour chacun des 881 textes, le verdict et les sources consultées.
- Pour regénérer les deux pages : `python scripts/build_relecture.py`. Pour faire le PDF : ouvrir la page et « Imprimer → Enregistrer en PDF ».

Le relecteur coche « D'accord » ou « Pas d'accord » et répond avec les numéros (C36, A49…). Un seul relecteur qualifié suffit désormais. L'idéal : un professeur de tajwîd avec ijâza qui a aussi des bases en hadith, ou deux personnes (tajwîd + sciences islamiques).

## Qui contacter

1. **Tajwîd (partie A)** : un professeur qui a une ijâza en Ḥafṣ ʿan ʿÂṣim. Où en trouver un : l'école coranique de ta mosquée, un institut (IESH, instituts locaux de langue arabe et de sciences islamiques), un enseignant en ligne qui donne des cours de Coran.
2. **Langue (partie B)** : un professeur d'arabe, par exemple dans une école de langue, une association, ou un enseignant d'arabe de l'Éducation nationale.
3. **Sciences islamiques (partie C)** : un imam formé ou un enseignant d'institut. C'est la partie la plus importante, à cause des références de hadiths.

Le dossier ne fait plus que 17 pages : une ou deux personnes suffisent.

## Message type

> Assalâmu ʿalaykum,
>
> Je développe bénévolement Sabaq, une application gratuite en français pour apprendre à lire et mémoriser le Coran (sans publicité, sans compte, rien n'est collecté) : https://las690.github.io/sabaq/
>
> Avant de la diffuser, je voudrais m'assurer qu'elle ne contient aucune erreur. Le texte du Coran, la traduction (Hamidullah, Complexe du Roi Fahd), le tafsîr (al-Mukhtaṣar) et La Citadelle du Musulman sont repris tels quels de leurs éditions officielles. Il reste ce que l'application a écrit elle-même : je l'ai rassemblé dans le dossier joint. Chaque texte a déjà été vérifié dans des sources reconnues (le détail est public) : il ne reste qu'une quarantaine de points où l'avis d'un enseignant est nécessaire.
>
> Accepteriez-vous de le relire ? Il suffit de cocher « juste » ou « à corriger » et de m'indiquer les numéros des lignes à corriger. Si vous le souhaitez, votre nom sera affiché dans l'application comme relecteur.
>
> Jazâkum Allâhu khayran.

## Après la relecture

1. Corriger chaque numéro signalé, et noter la correction dans le README (« Corrections après relecture »).
2. Afficher dans l'app une ligne « Relu par… », avec l'accord du relecteur (case prévue sur l'attestation).
3. Pour chaque nouvelle version, ne faire relire que ce qui a changé.
