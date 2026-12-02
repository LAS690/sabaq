/* ============================================================
   Sabaq — audio des invocations : enregistrements de « Ḥiṣn al-Muslim » (hisnmuslim.com), une seule voix.
   Fichier généré par scripts/match_hisn.py : on associe chaque invocation au texte de Ḥiṣn al-Muslim
   le plus proche, et on ne garde que les correspondances quasi exactes (≥ 85 % du texte identique).
   Les invocations dont le texte change entre matin et soir (mulk, bika, fitra) n'ont d'enregistrement que pour
   la version du matin (« aṣbaḥnâ ») : pas d'audio pour elles le soir.
   ============================================================ */
/* Retirés (fond sonore audible : pluie, bruitages) : rain, afterrain, iftar, wake, out. */
const DUA_AUDIO = {adhan:25,after1:66,after2:69,after4:59,afw:84,anger:193,aslamtu:111,beforesalam:55,bika:78,bismi:86,bismika:105,dream:193,dress:5,dunya:235,eat1:9,eat3:180,fitra:90,guest:182,hamm:121,hasbi:83,hayy:88,ibrahimiyya:53,in:9,istiftah:28,istighfar:96,jalsa:48,kalimat:216,karb:122,majlis:196,mulk:77,musiba:154,qini:104,radi:87,ruku:33,salat:98,sayyid:79,sick:147,subhan:91,sujud:41,tahlil:93,tasbih33:106,tashahhud:52,thanks:198,wc1:10,wc2:11,wudu0:9,yunus:124};
const DUA_AUDIO_MORNING = new Set(["bika", "fitra", "mulk"]);
