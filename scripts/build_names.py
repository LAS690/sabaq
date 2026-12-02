"""ATTENTION (v2.10) : js/names-data.js a été corrigé à la main après la relecture sourcée (champs fr, d, w, src) :
reporter ces corrections ici avant de régénérer, sinon elles seront perdues.

Génère js/names-data.js : les 99 Noms d'Allah (liste d'at-Tirmidhî, n° 3507, ordre usuel).

Pour chaque nom : arabe, translittération, sens, explication courte, quand l'invoquer.
Le script cherche ensuite le nom dans le texte du Coran (data/quran/*.json, Tanzil uthmani) pour donner
un verset de référence et la position du mot (→ audio mot à mot de Quran.com, voix humaine).
Ordre de recherche : forme exacte avec l'article (ال…), puis forme sans article. Certains noms ne figurent
pas tels quels dans le Coran (rapportés par la Sunna) : ils n'ont alors pas de verset de référence.

Lancer depuis la racine du projet :  python scripts/build_names.py
"""
import json, os, re, unicodedata

NAMES = [
 ("الرَّحْمَٰنُ","ar-Raḥmân","Le Tout Miséricordieux","Sa miséricorde englobe toute la création, croyants comme non-croyants, dans ce monde.","Pour demander Sa miséricorde dans toute situation : « Yâ Raḥmân, irḥamnî » (Ô Tout Miséricordieux, fais-moi miséricorde)."),
 ("الرَّحِيمُ","ar-Raḥîm","Le Très Miséricordieux","Sa miséricorde particulière, réservée aux croyants, surtout dans l'au-delà.","Après une faute ou dans l'épreuve, pour espérer Sa miséricorde : « Yâ Raḥîm »."),
 ("الْمَلِكُ","al-Malik","Le Roi, le Souverain","Il possède tout et dispose de tout ; aucune royauté n'égale la Sienne.","Quand on se sent dépendant des puissants : se rappeler que le vrai Roi, c'est Lui."),
 ("الْقُدُّوسُ","al-Quddûs","Le Pur, le Saint","Il est exempt de tout défaut et de toute imperfection.","Dans le tasbîḥ, par exemple en prosternation : « Subbûḥun Quddûs, Rabbu l-malâ'ikati wa r-rûḥ »."),
 ("السَّلَامُ","as-Salâm","La Paix","Il est exempt de tout mal et Il est la source de la paix et de la sécurité.","Après chaque prière : « Allâhumma anta s-Salâm wa minka s-salâm… »."),
 ("الْمُؤْمِنُ","al-Mu'min","Celui qui rassure, le Fidèle","Il accorde la sécurité à Ses serviteurs et confirme la vérité de Ses promesses.","Dans la peur ou l'angoisse, pour demander la sérénité."),
 ("الْمُهَيْمِنُ","al-Muhaymin","Le Préservateur","Il veille sur toute chose, en est témoin et la protège.","Pour confier à Allah ce qu'on ne peut pas surveiller soi-même (famille, biens)."),
 ("الْعَزِيزُ","al-ʿAzîz","Le Tout-Puissant, l'Invincible","Rien ne peut Le vaincre ni L'atteindre ; toute puissance vient de Lui.","Quand on se sent faible ou humilié, pour demander force et dignité."),
 ("الْجَبَّارُ","al-Jabbâr","Celui qui répare, le Contraignant","Il impose Sa volonté et Il « répare » les cœurs brisés et les situations difficiles.","Dans la tristesse ou après une épreuve, pour demander qu'Il répare ce qui est cassé."),
 ("الْمُتَكَبِّرُ","al-Mutakabbir","Le Suprêmement Grand","La grandeur absolue n'appartient qu'à Lui ; elle ne convient à aucune créature.","Pour se protéger de l'orgueil : se rappeler que seul Lui est grand."),
 ("الْخَالِقُ","al-Khâliq","Le Créateur","Il crée toute chose et en décrète la mesure.","En contemplant la nature, pour méditer Sa création."),
 ("الْبَارِئُ","al-Bâri'","Le Producteur","Il fait passer la création du néant à l'existence, sans défaut.","Avec al-Khâliq et al-Muṣawwir, en méditant la création de l'être humain."),
 ("الْمُصَوِّرُ","al-Muṣawwir","Le Formateur","Il donne à chaque être sa forme propre et unique.","Devant un miroir ou une naissance : remercier Celui qui nous a façonnés."),
 ("الْغَفَّارُ","al-Ghaffâr","Celui qui pardonne sans cesse","Il pardonne encore et encore, quel que soit le nombre des fautes.","Pour demander pardon, même pour une faute répétée : « Yâ Ghaffâr, ighfir lî »."),
 ("الْقَهَّارُ","al-Qahhâr","Le Dominateur suprême","Tout se soumet à Lui ; rien ne Lui résiste.","Face à l'injustice des oppresseurs, se rappeler qu'Il les domine."),
 ("الْوَهَّابُ","al-Wahhâb","Le Donateur","Il donne sans compter et sans rien attendre en retour.","Pour demander un bienfait (enfant, guidée, science) : « Rabbanâ hab lanâ… »."),
 ("الرَّزَّاقُ","ar-Razzâq","Le Pourvoyeur","Il assure la subsistance de toutes les créatures, matérielle et spirituelle.","Dans le souci d'argent ou de travail : « Yâ Razzâq, urzuqnî »."),
 ("الْفَتَّاحُ","al-Fattâḥ","Celui qui ouvre, le Juge","Il ouvre les portes du bien, de la miséricorde et de la subsistance, et tranche avec justice.","Devant une situation bloquée, pour demander une ouverture."),
 ("الْعَلِيمُ","al-ʿAlîm","L'Omniscient","Il sait tout : le passé, le futur, l'apparent et le caché.","Avant d'étudier ou face à un choix : « Rabbi zidnî ʿilmâ » (Seigneur, augmente-moi en science)."),
 ("الْقَابِضُ","al-Qâbiḍ","Celui qui retient","Il resserre la subsistance ou les âmes selon Sa sagesse.","Dans un moment de manque : se rappeler que c'est une épreuve passagère voulue par Lui."),
 ("الْبَاسِطُ","al-Bâsiṭ","Celui qui étend","Il étend Ses dons et Sa subsistance à qui Il veut.","Toujours associé à al-Qâbiḍ : pour demander l'aisance après la gêne."),
 ("الْخَافِضُ","al-Khâfiḍ","Celui qui abaisse","Il abaisse les orgueilleux et les injustes.","Pour demander à être protégé de l'arrogance."),
 ("الرَّافِعُ","ar-Râfiʿ","Celui qui élève","Il élève en rang ceux qui croient et cherchent la science.","Pour demander à être élevé en foi et en science."),
 ("الْمُعِزُّ","al-Muʿizz","Celui qui honore","Il donne l'honneur et la dignité à qui Il veut.","Quand on cherche la dignité : la demander à Lui seul."),
 ("الْمُذِلُّ","al-Mudhill","Celui qui humilie","Il humilie qui Il veut, notamment les orgueilleux.","Pour se protéger de l'humiliation : « Allâhumma lâ tukhzinâ »."),
 ("السَّمِيعُ","as-Samîʿ","Celui qui entend tout","Il entend chaque parole, même un murmure, même une prière silencieuse.","Quand on fait une invocation : être sûr qu'Il entend, même à voix basse."),
 ("الْبَصِيرُ","al-Baṣîr","Celui qui voit tout","Rien n'échappe à Son regard, ni action ni intention.","Pour faire le bien en secret, sachant qu'Il voit."),
 ("الْحَكَمُ","al-Ḥakam","L'Arbitre","Il juge entre les créatures avec une justice parfaite.","Dans un conflit, pour Lui confier le jugement."),
 ("الْعَدْلُ","al-ʿAdl","Le Juste","Il ne commet aucune injustice, pas même du poids d'un atome.","Quand on subit une injustice : avoir confiance en Sa justice."),
 ("اللَّطِيفُ","al-Laṭîf","Le Subtil, le Bienveillant","Il connaît les choses les plus fines et accorde Ses bienfaits avec douceur, de façon discrète.","Dans une épreuve délicate, pour demander Sa douceur : « Yâ Laṭîf »."),
 ("الْخَبِيرُ","al-Khabîr","Le Parfaitement Informé","Il connaît le fond et le détail de toute chose.","Quand personne ne comprend notre situation : Lui la connaît."),
 ("الْحَلِيمُ","al-Ḥalîm","Le Longanime","Il ne se hâte pas de punir et laisse le temps de se repentir.","Après une faute : se repentir vite, Il nous laisse ce temps."),
 ("الْعَظِيمُ","al-ʿAẓîm","L'Immense","Sa grandeur dépasse tout ce que l'on peut imaginer.","Dans l'inclinaison (rukûʿ) : « Subḥâna Rabbiya l-ʿAẓîm »."),
 ("الْغَفُورُ","al-Ghafûr","Le Pardonneur","Il couvre les péchés et les efface.","Pour l'istighfâr : « Astaghfirullâh »."),
 ("الشَّكُورُ","ash-Shakûr","Le Reconnaissant","Il récompense largement la moindre bonne action.","Pour ne mépriser aucune bonne action, même petite."),
 ("الْعَلِيُّ","al-ʿAliyy","Le Très-Haut","Il est au-dessus de toute chose, par Son essence et Sa puissance.","Dans la prosternation : « Subḥâna Rabbiya l-Aʿlâ »."),
 ("الْكَبِيرُ","al-Kabîr","Le Grand","Plus grand que tout ce qui existe.","À chaque « Allâhu akbar » de la prière."),
 ("الْحَفِيظُ","al-Ḥafîẓ","Le Gardien","Il préserve Ses serviteurs et conserve le compte de toute chose.","Avant un voyage ou en confiant ses proches : « Yâ Ḥafîẓ, iḥfaẓhum »."),
 ("الْمُقِيتُ","al-Muqît","Celui qui nourrit","Il donne à chaque être ce qui le fait vivre et le soutient.","Avant le repas : se rappeler d'où vient la nourriture."),
 ("الْحَسِيبُ","al-Ḥasîb","Celui qui suffit","Il suffit à qui place sa confiance en Lui, et Il tiendra compte de tout.","Dans la difficulté : « Ḥasbiyallâhu wa niʿma l-wakîl »."),
 ("الْجَلِيلُ","al-Jalîl","Le Majestueux","Sa majesté et Sa grandeur sont parfaites.","Pour méditer Sa majesté et L'aimer avec respect."),
 ("الْكَرِيمُ","al-Karîm","Le Généreux","Il donne avant qu'on demande et au-delà de ce qu'on mérite.","Pour toute demande : on demande au Généreux sans gêne."),
 ("الرَّقِيبُ","ar-Raqîb","L'Observateur","Il observe tout en permanence.","Pour garder une bonne conduite quand personne ne nous voit."),
 ("الْمُجِيبُ","al-Mujîb","Celui qui exauce","Il répond aux invocations de ceux qui L'appellent.","Avant de faire une invocation : être convaincu qu'Il exauce."),
 ("الْوَاسِعُ","al-Wâsiʿ","L'Immense en générosité","Sa science, Sa miséricorde et Sa générosité n'ont pas de limite.","Quand on se sent à l'étroit, pour demander l'ouverture."),
 ("الْحَكِيمُ","al-Ḥakîm","Le Sage","Tout ce qu'Il décide a une sagesse, même si on ne la voit pas.","Face à un événement qu'on ne comprend pas : faire confiance à Sa sagesse."),
 ("الْوَدُودُ","al-Wadûd","Le Bien-Aimant","Il aime Ses serviteurs pieux et Se fait aimer d'eux.","Pour demander Son amour et l'amour entre les cœurs."),
 ("الْمَجِيدُ","al-Majîd","Le Glorieux","Sa gloire et Sa noblesse sont parfaites.","Dans la prière sur le Prophète ﷺ : « …innaka Ḥamîdun Majîd »."),
 ("الْبَاعِثُ","al-Bâʿith","Celui qui ressuscite","Il ramènera les morts à la vie au Jour du Jugement.","Pour se préparer à l'au-delà."),
 ("الشَّهِيدُ","ash-Shahîd","Le Témoin","Il est témoin de toute chose, rien ne Lui échappe.","Quand on dit la vérité et que personne ne nous croit."),
 ("الْحَقُّ","al-Ḥaqq","La Vérité","Il est le Vrai, Son existence est certaine et Sa parole est vérité.","Pour demander à voir la vérité et à la suivre."),
 ("الْوَكِيلُ","al-Wakîl","Le Garant","Celui à qui l'on confie ses affaires, et qui s'en charge parfaitement.","Après avoir fait de son mieux : « Tawakkaltu ʿala-llâh »."),
 ("الْقَوِيُّ","al-Qawiyy","Le Fort","Sa force est parfaite, sans fatigue ni faiblesse.","Quand les forces manquent : « Lâ ḥawla wa lâ quwwata illâ billâh »."),
 ("الْمَتِينُ","al-Matîn","L'Inébranlable","Sa force est ferme et ne faiblit jamais.","Pour demander la fermeté dans la foi."),
 ("الْوَلِيُّ","al-Waliyy","Le Protecteur, l'Allié","Il protège et soutient les croyants.","Pour demander Sa protection et Son aide."),
 ("الْحَمِيدُ","al-Ḥamîd","Le Digne de louange","Il mérite toute louange, en toute situation.","Dans la joie comme dans l'épreuve : « Al-ḥamdu lillâh »."),
 ("الْمُحْصِي","al-Muḥṣî","Celui qui dénombre","Il compte toute chose avec précision, rien n'est oublié.","Pour ne mépriser aucun acte : chacun est compté."),
 ("الْمُبْدِئُ","al-Mubdi'","Celui qui commence","Il a commencé la création sans modèle préalable.","Avec al-Muʿîd, pour méditer le début et le retour."),
 ("الْمُعِيدُ","al-Muʿîd","Celui qui fait revenir","Il recréera la création après la mort.","Pour se rappeler la résurrection."),
 ("الْمُحْيِي","al-Muḥyî","Celui qui donne la vie","Il donne la vie au corps et aux cœurs.","Pour demander qu'Il fasse revivre un cœur endurci."),
 ("الْمُمِيتُ","al-Mumît","Celui qui donne la mort","Il fixe le terme de chaque vie.","Pour se préparer à la rencontre avec Lui."),
 ("الْحَيُّ","al-Ḥayy","Le Vivant","Sa vie est parfaite, sans début ni fin.","Dans la détresse : « Yâ Ḥayyu yâ Qayyûm, bi-raḥmatika astaghîth »."),
 ("الْقَيُّومُ","al-Qayyûm","Celui qui subsiste par Lui-même","Il n'a besoin de rien et fait subsister toute chose.","Avec al-Ḥayy, notamment dans Âyat al-Kursî (2:255)."),
 ("الْوَاجِدُ","al-Wâjid","Celui qui trouve tout","Rien ne Lui manque, Il trouve tout ce qu'Il veut.","Quand on a perdu quelque chose : Lui sait où tout se trouve."),
 ("الْمَاجِدُ","al-Mâjid","Le Noble","Sa noblesse et Sa générosité sont immenses.","Pour méditer Sa grandeur et Sa bonté."),
 ("الْوَاحِدُ","al-Wâḥid","L'Unique","Il est unique, sans associé ni semblable.","Pour affirmer le tawḥîd : « Lâ ilâha illa-llâh »."),
 ("الْأَحَدُ","al-Aḥad","L'Un","Il est Un, indivisible et sans égal.","En récitant la sourate al-Ikhlâṣ : « Qul huwa-llâhu aḥad »."),
 ("الصَّمَدُ","aṣ-Ṣamad","L'Absolu","Celui vers qui toutes les créatures se tournent dans leurs besoins, et qui ne dépend de rien.","Pour se rappeler que tous nos besoins se demandent à Lui."),
 ("الْقَادِرُ","al-Qâdir","Le Capable","Rien ne Lui est impossible.","Devant ce qui paraît impossible : rien ne Lui est difficile."),
 ("الْمُقْتَدِرُ","al-Muqtadir","Le Détenteur de la toute-puissance","Sa puissance s'exerce parfaitement sur toute chose.","Pour se rappeler que tout est entre Ses mains."),
 ("الْمُقَدِّمُ","al-Muqaddim","Celui qui avance","Il avance ce qu'Il veut et qui Il veut, selon Sa sagesse.","Dans l'invocation du Prophète ﷺ : « Anta l-Muqaddim wa anta l-Mu'akhkhir »."),
 ("الْمُؤَخِّرُ","al-Mu'akhkhir","Celui qui retarde","Il retarde ce qu'Il veut, selon Sa sagesse.","Quand une chose tarde : il y a une sagesse dans ce délai."),
 ("الْأَوَّلُ","al-Awwal","Le Premier","Rien n'existait avant Lui.","Avec al-Âkhir, aẓ-Ẓâhir et al-Bâṭin (57:3), notamment au coucher."),
 ("الْآخِرُ","al-Âkhir","Le Dernier","Rien ne subsistera après Lui.","Pour se rappeler que tout disparaît sauf Lui."),
 ("الظَّاهِرُ","aẓ-Ẓâhir","L'Apparent","Il est au-dessus de toute chose ; Ses signes sont manifestes.","En méditant les signes de Sa création."),
 ("الْبَاطِنُ","al-Bâṭin","Le Caché","Il est proche et connaît l'intime de toute chose.","Pour se rappeler qu'Il est plus proche de nous que nous-mêmes."),
 ("الْوَالِي","al-Wâlî","Le Gouverneur","Il gère et administre toutes les affaires de l'univers.","Pour Lui confier la gestion de ses affaires."),
 ("الْمُتَعَالِي","al-Mutaʿâlî","Le Très-Élevé","Il est au-dessus de tout défaut et de toute comparaison.","Pour méditer Sa transcendance."),
 ("الْبَرُّ","al-Barr","Le Bienfaisant","Sa bonté et Sa bienfaisance envers Ses créatures sont immenses.","Pour Le remercier de Ses bienfaits."),
 ("التَّوَّابُ","at-Tawwâb","Celui qui accepte le repentir","Il accepte le repentir encore et encore, et guide vers lui.","Après une faute : « Tub ʿalaynâ, innaka anta t-Tawwâbu r-Raḥîm »."),
 ("الْمُنْتَقِمُ","al-Muntaqim","Celui qui châtie","Il punit les injustes qui persistent, avec justice.","Pour craindre l'injustice et ne pas désespérer face aux oppresseurs."),
 ("الْعَفُوُّ","al-ʿAfuww","Celui qui efface les fautes","Il efface complètement les péchés, comme s'ils n'avaient jamais existé.","Pendant les nuits de Ramadan : « Allâhumma innaka ʿafuwwun tuḥibbu l-ʿafwa faʿfu ʿannî »."),
 ("الرَّءُوفُ","ar-Ra'ûf","Le Très Doux","Sa compassion est extrêmement tendre.","Pour demander Sa douceur dans l'épreuve."),
 ("مَالِكُ الْمُلْكِ","Mâlik al-Mulk","Le Possesseur de la royauté","Il donne le pouvoir à qui Il veut et le retire à qui Il veut (3:26).","Pour se rappeler que tout pouvoir humain est temporaire."),
 ("ذُو الْجَلَالِ وَالْإِكْرَامِ","Dhû l-Jalâli wa l-Ikrâm","Le Détenteur de la majesté et de la générosité","Il réunit la majesté qui impose le respect et la générosité qui comble.","Le Prophète ﷺ a encouragé à répéter « Yâ Dhâ l-Jalâli wa l-Ikrâm » dans l'invocation."),
 ("الْمُقْسِطُ","al-Muqsiṭ","L'Équitable","Il établit l'équité et rend justice aux opprimés.","Pour demander à être juste avec les autres."),
 ("الْجَامِعُ","al-Jâmiʿ","Celui qui rassemble","Il rassemblera les créatures au Jour du Jugement et réunit ce qui est séparé.","Pour demander de retrouver une chose perdue ou de réunir une famille."),
 ("الْغَنِيُّ","al-Ghaniyy","Le Riche","Il n'a besoin de rien ni de personne.","Pour ne dépendre que de Lui et pas des gens."),
 ("الْمُغْنِي","al-Mughnî","Celui qui enrichit","Il enrichit qui Il veut et suffit à Ses serviteurs.","Pour demander à ne manquer de rien et à ne pas dépendre des autres."),
 ("الْمَانِعُ","al-Mâniʿ","Celui qui retient","Il empêche ce qu'Il veut, parfois pour nous protéger.","Quand une chose nous est refusée : c'est peut-être une protection."),
 ("الضَّارُّ","aḍ-Ḍârr","Celui qui peut éprouver","Aucun mal ne touche quelqu'un sans Sa permission.","Pour ne craindre que Lui, pas les créatures."),
 ("النَّافِعُ","an-Nâfiʿ","Celui qui accorde le bien","Tout bienfait vient de Lui.","Pour demander une science et des biens utiles."),
 ("النُّورُ","an-Nûr","La Lumière","Il est la lumière des cieux et de la terre (24:35) et éclaire les cœurs.","Pour demander la lumière dans le cœur et la guidée."),
 ("الْهَادِي","al-Hâdî","Le Guide","Il guide qui Il veut vers la vérité.","Dans chaque prière : « Ihdinâ ṣ-ṣirâṭa l-mustaqîm »."),
 ("الْبَدِيعُ","al-Badîʿ","Le Créateur sans modèle","Il a créé les cieux et la terre sans modèle antérieur.","En admirant la beauté de la création."),
 ("الْبَاقِي","al-Bâqî","Celui qui demeure","Il est éternel ; tout disparaît sauf Lui.","Pour se détacher de ce qui est passager."),
 ("الْوَارِثُ","al-Wârith","L'Héritier","Tout Lui reviendra après la disparition des créatures.","Pour se rappeler que nos biens ne nous appartiennent pas vraiment."),
 ("الرَّشِيدُ","ar-Rashîd","Celui qui guide avec droiture","Il dirige toute chose avec sagesse vers sa juste fin.","Pour demander la bonne direction dans une décision."),
 ("الصَّبُورُ","aṣ-Ṣabûr","Le Patient","Il ne se hâte pas de punir ceux qui désobéissent.","Pour demander la patience dans l'épreuve."),
]
assert len(NAMES) == 99, len(NAMES)

# ---------------- verset de référence (choisi à la main, vérifié par le script) ----------------
# Verset où le nom désigne Allah. None = le Coran ne l'emploie pas tel quel comme nom (rapporté par la Sunna).
REFS = {1:(1,3),2:(1,3),3:(59,23),4:(59,23),5:(59,23),6:(59,23),7:(59,23),8:(59,23),9:(59,23),10:(59,23),
 11:(59,24),12:(59,24),13:(59,24),14:(38,66),15:(13,16),16:(3,8),17:(51,58),18:(34,26),19:(2,32),
 26:(2,127),27:(17,1),28:(6,114),30:(6,103),31:(6,18),32:(2,225),33:(2,255),34:(10,107),35:(35,30),
 36:(2,255),37:(13,9),38:(11,57),39:(4,85),40:(4,6),42:(82,6),43:(5,117),44:(11,61),45:(2,115),46:(2,32),
 47:(85,14),48:(11,73),50:(4,33),51:(22,6),52:(3,173),53:(11,66),54:(51,58),55:(42,9),56:(31,26),
 60:(30,50),62:(2,255),63:(2,255),66:(13,16),67:(112,1),68:(112,2),69:(6,65),70:(54,55),
 73:(57,3),74:(57,3),75:(57,3),76:(57,3),78:(13,9),79:(52,28),80:(2,37),82:(4,43),83:(2,207),
 84:(3,26),85:(55,27),87:(3,9),88:(31,26),93:(24,35),94:(25,31),95:(2,117)}

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QURAN = {n: json.load(open(os.path.join(ROOT, "data", "quran", f"{n}.json"), encoding="utf-8")) for n in range(1, 115)}
AR_BASE = re.compile("[ء-يٱ]")
def tokens(t): return [x for x in t.split() if AR_BASE.search(x)]
def letters(w):
    w = re.sub("[ٱأإآ]", "ا", unicodedata.normalize("NFC", w)).replace("ى", "ي")
    return "".join(ch for ch in w if "ء" <= ch <= "ي")
def skel(raw):
    """Squelette : sans l'article, sans alif (écrit ou suscrit) ni hamza isolée."""
    if raw.startswith("ال") and len(raw) > 3: raw = raw[2:]
    return raw.replace("ا", "").replace("ء", "")
def match(tok, target, prefixed):
    raw = letters(tok)
    cands = [raw[1:], raw[2:]] if prefixed else [raw]           # préfixes و ف ب ل (2e passe seulement)
    for c in cands:
        t = skel(c)
        if t and t in (target, target.rstrip("ي"), target[:-1]): return True
    return False

out, errs = [], []
for k, (ar, tr, fr, d, when) in enumerate(NAMES, 1):
    ref = None
    if k in REFS:
        s, a = REFS[k]; tk = tokens(QURAN[s][a-1]); parts = [skel(letters(x)) for x in ar.split()]
        hits = []
        for pre in (False, True):                                   # mot exact, puis avec préfixe (و ف ب ل)
            for j in range(len(tk) - len(parts) + 1):
                if all(match(tk[j+m], parts[m], pre and m==0) or (m>0 and match(tk[j+m], parts[m], True)) for m in range(len(parts))):
                    hits.append(j)
        if hits:
            art = letters(ar.split()[0]).startswith("ال")
            best = [j for j in hits if ("ال" in letters(tk[j])[:3]) == art] or hits   # même forme (avec/sans article) que le nom
            ref = [s, a, best[0]+1, len(parts)]
        if not ref: errs.append(f"{k} {tr} introuvable en {s}:{a}")
    out.append({"ar": ar, "tr": tr, "fr": fr, "d": d, "w": when, "ref": ref})
if errs: print("\n".join(errs))

found = sum(1 for x in out if x["ref"])
js = ("/* Les 99 Noms d'Allah — généré par scripts/build_names.py (ne pas modifier à la main).\n"
      "   ref = [sourate, verset, position du mot] de la 1re occurrence dans le Coran (form: def = avec l'article,\n"
      "   indef = sans l'article) ; null = nom rapporté par la Sunna (liste d'at-Tirmidhî, n° 3507). */\n"
      "const NAMES = " + json.dumps(out, ensure_ascii=False, indent=0).replace("\n", "") + ";\n")
open(os.path.join(ROOT, "js", "names-data.js"), "w", encoding="utf-8").write(js)
print(f"{found}/99 noms trouvés dans le Coran")
for i, x in enumerate(out, 1):
    if x["ref"]: s, a, j, n = x["ref"]; print(i, x["tr"], f"{s}:{a} mot {j}", " ".join(tokens(QURAN[s][a-1])[j-1:j-1+n]))
