/* ============================================================
   Sabaq — traduction validée des invocations (hors Coran)
   Source : « La Citadelle du Musulman, issue des invocations du Coran et de la Tradition Prophétique »
   (Ḥiṣn al-Muslim, Saʿîd al-Qaḥṭânî), traduction française publiée par « Message des deux Saintes Mosquées »
   (Présidence des affaires des deux Saintes Mosquées, risala.prh.gov.sa), diffusée par IslamHouse.
   Texte repris tel quel ; seules les coupures de mise en page du PDF (« Lui- même ») et les appels de note ont été retirés.
   Les invocations tirées du Coran utilisent la traduction de Hamidullah (éd. du Complexe du Roi Fahd), voir fr.js.
   DUA_FR_E : version du soir quand elle diffère.
   ============================================================ */
const DUA_FR_SRC = "Traduction : La Citadelle du Musulman, éd. Message des deux Saintes Mosquées";
const DUA_FR = {
  mulk:"Nous voici au matin et la royauté appartient à Allah. Louange à Allah. Il n’y a de divinité [digne d’adoration] qu’Allah, Seul, sans associé. À Lui appartient la royauté et à Lui revient la louange, et Il est capable de toute chose. Seigneur, je Te demande le bien qui se trouve dans ce jour et le bien qui vient après lui, et je cherche refuge auprès de Toi contre le mal qui se trouve dans ce jour et le mal qui vient après lui. Seigneur, je cherche refuge auprès de Toi contre la paresse et les méfaits de la vieillesse. Seigneur, je cherche refuge auprès de Toi contre un châtiment dans le Feu et contre le châtiment de la tombe.",
  bika:"Ô Allah ! C’est par Toi que nous entrons au matin, c’est par Toi que nous entrons au soir, c’est par Toi que nous vivons et c’est par Toi que nous mourons, et vers Toi sera la résurrection.",
  sayyid:"Ô Allah ! Tu es mon Seigneur, il n’y a de divinité [digne d’adoration] que Toi. Tu m’as créé et je suis Ton serviteur. Je demeure fidèle à Ton pacte et à Ta promesse autant que je le peux. Je cherche refuge auprès de Toi contre le mal de ce que j’ai commis. Je reconnais devant Toi les bienfaits dont Tu m’as comblé et je reconnais mon péché. Pardonne-moi donc, car nul ne pardonne les péchés si ce n’est Toi.",
  bismi:"Au Nom d’Allah, Par le Nom de Celui que rien ni personne ne peut porter préjudice, sur la Terre comme au ciel, et Il est l’Oyant, l’Omniscient.",
  radi:"J’ai agréé Allah comme Seigneur, l’Islam comme religion et Muhammad ﷺ comme Prophète.",
  afini:"Ô Allah ! Accorde-moi la préservation dans mon corps. Ô Allah ! Accorde-moi la préservation dans mon ouïe. Ô Allah ! Accorde-moi la préservation dans ma vue. Il n’y a de divinité [digne d’adoration] que Toi. Ô Allah ! Je cherche refuge auprès de Toi contre la mécréance et la pauvreté, et je cherche refuge auprès de Toi contre le châtiment de la tombe. Il n’y a de divinité [digne d’adoration] que Toi.",
  afini:"Ô Allah ! Accorde-moi la préservation dans mon corps. Ô Allah ! Accorde-moi la préservation dans mon ouïe. Ô Allah ! Accorde-moi la préservation dans ma vue. Il n’y a de divinité [digne d’adoration] que Toi. Ô Allah ! Je cherche refuge auprès de Toi contre la mécréance et la pauvreté, et je cherche refuge auprès de Toi contre le châtiment de la tombe. Il n’y a de divinité [digne d’adoration] que Toi.",
  hasbi:"Allah me suffit. Nulle divinité digne d’adoration en dehors de Lui. En Lui je place ma confiance, et Il est le Seigneur du Trône immense.",
  hayy:"Ô Vivant ! Ô Celui qui subsiste par Lui-même [et par Qui tout subsiste] ! Par Ta miséricorde j’implore Ton secours, réforme toute ma situation et ne me laisse pas livré à moi-même, ne serait-ce le temps d’un clin d’œil.",
  afw:"Ô Allah ! Je Te demande le pardon et la préservation dans ce bas monde et dans l’au-delà. Ô Allah ! Je Te demande le pardon et la préservation dans ma religion, ma vie présente, ma famille et mes biens. Ô Allah ! Couvre mes défauts et apaise mes frayeurs. Ô Allah ! Protège-moi de devant moi, de derrière moi, de ma droite, de ma gauche et d’au-dessus de moi. Et je cherche refuge auprès de Ta grandeur contre le fait d’être frappé subitement par-dessous moi.",
  fitra:"Nous voici au matin sur la disposition naturelle de l’Islam, sur la parole de la sincérité, sur la religion de notre Prophète Muhammad ﷺ et sur la voie de notre père Abraham, un pur monothéiste soumis, qui ne fut pas parmi les polythéistes.",
  kalimat:"Je me réfugie auprès des paroles parfaites d’Allah contre le mal de ce qu’Il a créé.",
  subhan:"Gloire et Pureté à Allah que je loue.",
  tahlil:"Il n’y a aucune divinité [digne d’adoration] excepté Allah, Seul, sans associé. La Royauté Lui appartient et la louange Lui revient. Et Il est Omnipotent sur toute chose.",
  istighfar:"J’implore le pardon d’Allah et je me repens à Lui.",
  salat:"Ô Allah ! Prie sur notre Prophète Muhammad et salue-le.",
  wake:"Louange à Allah, Celui qui nous a fait revivre après nous avoir fait mourir, et vers Lui est le retour.",
  dream:"Je me réfugie auprès d’Allah contre le diable lapidé.",
  bismika:"En Ton nom, ô Allah, je meurs et je vis.",
  qini:"Ô Allah ! Épargne-moi Ton châtiment au Jour où Tu ressusciteras Tes serviteurs.",
  aslamtu:"Ô Allah ! Je me suis soumis à Toi, je T’ai confié mon affaire, j’ai tourné mon visage vers Toi et je me suis appuyé sur Toi, par désir et par crainte de Toi. Il n’y a de refuge ni d’échappatoire contre Toi qu’auprès de Toi. J’ai cru en Ton Livre que Tu as révélé et en Ton Prophète que Tu as envoyé.",
  tasbih33:"Gloire à Allah (trente-trois fois). Et louange à Allah (trente-trois fois). Et Allah est le Plus Grand (trente-quatre fois).",
  wudu0:"Au nom d’Allah.",
  wudu1:"J’atteste qu’il n’y a aucune divinité [digne d’adoration] excepté Allah, Seul et sans associé ; et j’atteste que Muhammad est Son serviteur et Son Messager. Ô Allah ! Fais que je sois parmi ceux qui se repentent constamment et fais que je sois parmi ceux qui se purifient.",
  adhan:"Ô Allah ! Seigneur de cet appel parfait et de la prière que l’on va accomplir, donne à Muhammad Al-Wassîlah et le rang méritoire, et ressuscite-le dans la position louable que Tu lui as promise.",
  masjid1:"Ô Allah ! Ouvre-moi les portes de Ta miséricorde.",
  masjid2:"Ô Allah, je Te demande de Ta grâce.",
  istiftah:"Gloire et louanges à Toi, ô Allah. Que Ton Nom soit béni, que Ta Majesté soit élevée et il n’y a aucune divinité [digne d’adoration] autre que Toi.",
  ruku:"Gloire à mon Seigneur, le Majestueux.",
  rafa:"Allah a entendu celui qui L’a loué. Notre Seigneur ! La louange T’appartient.",
  sujud:"Gloire à mon Seigneur, le Plus-Haut.",
  jalsa:"Seigneur ! Pardonne-moi. Seigneur ! Pardonne-moi.",
  tashahhud:"Les salutations appartiennent à Allah, ainsi que les prières et les bonnes choses. Que la paix soit sur toi, ô Prophète, ainsi que la miséricorde d’Allah et Ses bénédictions. Que la paix soit sur nous et sur les vertueux serviteurs d’Allah. J’atteste qu’il n’y a aucune divinité [digne d’adoration] excepté Allah et j’atteste que Muhammad est Son serviteur et Son Messager.",
  ibrahimiyya:"Ô Allah ! Prie sur Muhammad et sur la famille de Muhammad comme Tu as prié sur Abraham et sur la famille d’Abraham. Certes, Tu es digne de louange et de glorification. Ô Allah ! Bénis Muhammad et la famille de Muhammad comme Tu as béni Abraham et la famille d’Abraham. Certes, Tu es digne de louange et de glorification.",
  beforesalam:"Ô Allah, je me réfugie auprès de Toi contre le châtiment de la tombe, contre le châtiment de la Géhenne, contre l’épreuve de la vie et de la mort et contre le mal de l’épreuve du Faux-Messie.",
  after1:"J’implore le pardon d’Allah (trois fois). Ô Allah ! Tu es le Salut, de Toi provient le salut. Béni sois-Tu ! Ô Détenteur de la Majesté et de la Générosité !",
  after2:"Gloire et Pureté à Allah ; louange à Allah ; et Allah est plus Grand [que tout] (trente-trois fois). Il n’y a aucune divinité [digne d’adoration] excepté Allah, Seul, sans associé. La Royauté Lui appartient et la louange Lui revient. Et Il est Omnipotent sur toute chose.",
  after4:"Ô Allah ! Aide-moi à T’évoquer, Te remercier et à T’adorer de la meilleure manière.",
  out:"Au nom d’Allah. Je place ma confiance en Allah. Et il n’y a ni puissance ni force excepté par Allah.",
  in:"Au nom d’Allah.",
  wc1:"[Au nom d’Allah] Ô Allah ! Je me réfugie auprès de Toi contre les démons mâles et femelles.",
  wc2:"[J’implore] Ton pardon.",
  eat1:"Au nom d’Allah.",
  eat2:"Au nom d’Allah à son début et à sa fin.",
  eat3:"Louange à Allah qui m’a nourri de ceci et m’en a pourvu sans puissance ni force de ma part.",
  guest:"Ô Allah ! Bénis-leur ce dont Tu les as pourvus, pardonne-leur et fais-leur miséricorde.",
  dress:"Louange à Allah qui m’a habillé de cet habit et m’en a pourvu, sans aucune puissance ni force de ma part.",
  sneeze:"Celui qui éternue dit : « La louange appartient à Allah. » On lui répond : « Qu’Allah te fasse miséricorde. » Il répond alors : « Qu’Allah vous guide et réforme votre situation. »",
  thanks:"Qu’Allah te récompense en bien.",
  majlis:"Gloire à Toi, ô Allah, et je Te loue ! J’atteste qu’il n’y a aucune divinité [digne d’adoration] excepté Toi. J’implore Ton pardon et je me repens auprès de Toi.",
  rain:"Ô Allah ! Rends cette pluie abondante et bénéfique.",
  afterrain:"Nous avons reçu la pluie par la grâce d’Allah et Sa miséricorde.",
  hamm:"Ô Allah, je me réfugie auprès de Toi contre le souci et la tristesse, l’impuissance et la paresse, l’avarice et la lâcheté, le poids de la dette et la domination des hommes.",
  karb:"Il n’y a aucune divinité [digne d’adoration] excepté Allah, L’Immense, L’Indulgent. Il n’y a aucune divinité [digne d’adoration] excepté Allah, Le Seigneur du Trône Immense. Il n’y a aucune divinité [digne d’adoration] excepté Allah, Le Seigneur des Cieux, Le Seigneur de la Terre et Le Seigneur du noble Trône.",
  yunus:"Il n’y a aucune divinité [digne d’adoration] excepté Toi ! Gloire à Toi ! Certes, j’ai été parmi les injustes.",
  anger:"Je me réfugie auprès d’Allah contre le diable lapidé.",
  musiba:"Nous appartenons certes à Allah et c’est vers Lui que nous retournerons. Ô Allah, récompense-moi dans mon malheur et accorde-moi quelque chose de meilleur en échange.",
  istikhara:"Ô Allah ! Je Te demande de me guider par Ta science, et je Te demande la capacité d’agir par Ta puissance, et je Te demande de Ton immense grâce. Car Tu es capable et je ne le suis pas ; Tu sais et je ne sais pas ; et Tu es le Parfait Connaisseur de l’invisible. Ô Allah ! Si Tu sais que cette affaire — et il nomme alors son besoin — est un bien pour moi dans ma religion, ma vie présente et l’issue de mon affaire, alors décrète-la pour moi, facilite-la-moi, puis bénis-la pour moi. Et si Tu sais que cette affaire est un mal pour moi dans ma religion, ma vie présente et l’issue de mon affaire, alors détourne-la de moi et détourne-moi d’elle, décrète pour moi le bien où qu’il soit, puis rends-moi satisfait de celui-ci.",
  sick:"Il n’y a aucun mal, c’est une purification, si Allah le veut.",
  pain:"Pose ta main sur l’endroit de ton corps qui te fait mal et dis trois fois : « Au nom d’Allah », et dis sept fois : « Je me réfugie auprès d’Allah et Son omnipotence contre le mal que je ressens et dont je me prémunis. »",
  iftar:"La soif s’en est allée, les veines ont été irriguées, et la récompense est [bien] établie, si Allah le veut.",
  dunya:"Seigneur ! Accorde-nous bonheur ici-bas et félicité dans l’au-delà, et préserve-nous du châtiment de l’Enfer !"
};
/* Passages du Coran cités seuls : traduction de Hamidullah (éd. du Complexe du Roi Fahd), extrait du verset */
const DUA_FR_Q = {
  ilm:"Mon Seigneur ! Accroît mon savoir !",
  parents:"Seigneur ! Fais-leur, à tous deux, miséricorde comme ils m’ont élevé tout petit !"
};
const DUA_FR_E = {
  mulk:"Nous voici au soir et la royauté appartient à Allah. Louange à Allah. Il n’y a de divinité [digne d’adoration] qu’Allah, Seul, sans associé. À Lui appartient la royauté et à Lui revient la louange, et Il est capable de toute chose. Seigneur, je Te demande le bien qui se trouve dans cette nuit et le bien qui vient après elle, et je cherche refuge auprès de Toi contre le mal qui se trouve dans cette nuit et le mal qui vient après elle. Seigneur, je cherche refuge auprès de Toi contre la paresse et les méfaits de la vieillesse. Seigneur, je cherche refuge auprès de Toi contre un châtiment dans le Feu et contre le châtiment de la tombe.",
  bika:"Ô Allah ! C’est par Toi que nous nous retrouvons au soir et par Toi que nous nous retrouvons au matin. C’est par Toi que nous vivons, par Toi que nous mourons et c’est vers Toi qu’est le devenir.",
  fitra:"Nous voilà au soir sur la disposition naturelle de l’Islam, sur la parole de la sincérité, sur la religion de notre Prophète Muhammad ﷺ et sur la voie de notre père Abraham, un pur monothéiste musulman (soumis), qui ne fut pas parmi les polythéistes."
};
