/* ============================================================
   Sabaq — soutien facultatif et avis (version bêta)
   L'app reste gratuite en entier : pas de publicité, pas de compte, pas de version payante.
   Le don ne débloque rien et n'est jamais proposé pendant une séance : seulement depuis l'écran Moi.
   Les liens sont vides tant qu'ils ne sont pas choisis : le bouton correspondant n'apparaît pas.
   ============================================================ */
const DON_URL = "https://liberapay.com/Sabaq/donate";   // Liberapay : association, sans commission
const AVIS_URL = "mailto:contact@sabaq.fr?subject=Sabaq%20%C2%B7%20mon%20avis%20(b%C3%AAta)";
function aboutRows(){
  return `<button class="set link" onclick="donView()"><span>Soutenir Sabaq <small class="mut">· facultatif</small></span></button>
    ${AVIS_URL ? `<a class="set link" href="${AVIS_URL}" target="_blank" rel="noopener"><span>Donner mon avis (bêta)</span></a>` : ""}
    <a class="set link" href="relecture/sources.html" target="_blank" rel="noopener"><span>Sources et vérifications</span></a>`;
}
function donView(){
  setTab("me");
  $("#app").innerHTML = `${back("go('me')","Moi")}${largeTitle("Soutenir Sabaq", "Facultatif")}
  <div class="card">
    <p><b>Sabaq est gratuit, en entier, pour tout le monde.</b> Pas de publicité, pas de compte, pas de version payante, et rien de ce que tu fais ne quitte ton téléphone. Un don ne débloque rien : tout est déjà à toi.</p>
  </div>
  <h3 class="sec">Si tu veux aider</h3>
  <div class="card">
    <p style="margin-top:0"><b>À quoi servent les dons</b></p>
    <ol class="donl">
      <li><b>Les frais de l'app</b> : le nom de domaine (une dizaine d'euros par an) et, si un jour il en faut, l'hébergement.</li>
      <li><b>Tout le reste est donné en sadaqa.</b></li>
    </ol>
    <p class="small mut">Transparence : chaque année, nous publierons le total reçu, les frais payés et à qui le reste a été donné.</p>
    ${DON_URL ? `<a class="btn wide" href="${DON_URL}" target="_blank" rel="noopener">${ic("heart")} Faire un don</a>
      <p class="small mut center">Pour un don unique sur Liberapay, choisis « Renouvellement manuel » : rien ne sera prélevé ensuite (au plus un rappel par e-mail, à ignorer).</p>` : `<p class="small mut center">Le lien de don arrive bientôt, in shâ' Allâh.</p>`}
  </div>
  <h3 class="sec">Sans dépenser un centime</h3>
  <div class="card">
    <p style="margin-top:0">Une douʿâ pour ceux qui ont fait l'app, et la partager à qui en a besoin : c'est le plus beau soutien.</p>
    <p class="small mut">« Celui qui guide vers un bien a la même récompense que celui qui le fait. » (Muslim 1893)</p>
    <button class="btn ghost wide" onclick="shareApp()">${ic("share")} Partager Sabaq</button>
  </div>`;
  toTop();
}
function shareApp(){
  const d = {title:"Sabaq", text:"Sabaq : apprendre à lire et mémoriser le Coran, gratuit, sans pub, sans compte.", url:"https://sabaq.fr/"};
  if(navigator.share) navigator.share(d).catch(()=>{});
  else navigator.clipboard?.writeText(d.url).then(()=>toast("Lien copié"));
}
