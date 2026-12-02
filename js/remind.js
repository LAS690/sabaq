/* ============================================================
   Sabaq — v2.9 : rappels discrets (adhkâr, séance, manzil)
   Sans serveur ni compte : on ajoute à l'agenda du téléphone des événements qui se répètent chaque jour,
   avec une alerte à l'heure choisie. Le lien de l'événement ouvre directement la bonne séance.
   ============================================================ */
const REM_DEF = [
  {id:"matin",   t:"Adhkâr du matin",       time:"08:00", on:true,  a:"matin",   d:"Les invocations du matin (quelques minutes)."},
  {id:"soir",    t:"Adhkâr du soir",        time:"16:30", on:true,  a:"soir",    d:"Les invocations du soir, de préférence entre ʿAṣr et le Maghrib (quelques minutes). Règle l'heure selon les prières de chez toi."},
  {id:"coucher", t:"Avant de dormir",       time:"22:30", on:false, a:"coucher", d:"Les invocations avant de dormir."},
  {id:"seance",  t:"Ma séance Sabaq",       time:"19:00", on:false, a:"today",   d:"Quelques minutes de lecture et de révision. La régularité fait la mémoire."},
  {id:"manzil",  t:"Manzil du jour",        time:"06:30", on:false, a:"manzil",  d:"Relire de mémoire la portion du jour."},
];
function remList(){
  S.rem ||= {};
  return REM_DEF.map(r=>Object.assign({}, r, S.rem[r.id] || (r.id==="seance" && S.remind ? {time:S.remind} : {})));
}
function remSet(id, k, v){ S.rem ||= {}; const cur = remList().find(r=>r.id===id); S.rem[id] = {time:cur.time, on:cur.on, [k]:v}; S.rem[id][k] = v; if(id==="seance" && k==="time") S.remind = v; save(); }
const APP_URL = "https://las690.github.io/sabaq/";
function remICS(list){
  const d = today().replace(/-/g,""), NL = String.fromCharCode(13,10), stamp = new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const ev = list.map(r=>{ const [h,m] = r.time.split(":");
    return ["BEGIN:VEVENT", `UID:sabaq-${r.id}@las690.github.io`, `DTSTAMP:${stamp}`, `DTSTART:${d}T${h}${m}00`, "DURATION:PT10M", "RRULE:FREQ=DAILY",
      `SUMMARY:${r.id==="seance"?"📖":r.id==="manzil"?"🔄":"🤲"} ${r.t}`, `DESCRIPTION:${r.d}`, `URL:${APP_URL}?a=${r.a}`, "TRANSP:TRANSPARENT",
      "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${r.t}`,"TRIGGER:PT0M","END:VALARM","END:VEVENT"].join(NL); });
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Sabaq//FR","CALSCALE:GREGORIAN", ...ev, "END:VCALENDAR"].join(NL);
}
function remExport(){
  const list = remList().filter(r=>r.on); if(!list.length) return toast("Active au moins un rappel");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([remICS(list)],{type:"text/calendar"})); a.download = "sabaq-rappels.ics"; a.click();
  S.remDone = today(); save(); haptic();
}
function remindView(from){
  const back_ = from==="douas" ? back("go('douas')","Invocations") : back("go('me')","Moi");
  $("#app").innerHTML = `${back_}${largeTitle("Rappels", "Une alerte discrète, à l'heure que tu choisis")}
  <div class="group">${remList().map(r=>`<div class="set remrow"><span class="grow"><b>${r.t}</b><small>${r.d}</small></span>
    <input type="time" value="${r.time}" onchange="remSet('${r.id}','time',this.value)" aria-label="Heure : ${r.t}">
    <input type="checkbox" ${r.on?"checked":""} onchange="remSet('${r.id}','on',this.checked)" aria-label="Activer : ${r.t}"></div>`).join("")}</div>
  <button class="btn wide" onclick="remExport()">${ic("calendar")} Ajouter à mon agenda</button>
  <div class="info small">Le fichier s'ouvre dans l'agenda du téléphone : touche « Tout ajouter ». Chaque jour, une alerte arrive à l'heure choisie ; touche-la pour ouvrir la bonne séance dans Sabaq.<br><br>
  Pour changer une heure plus tard : supprime les anciens événements « Sabaq » de ton agenda, puis ajoute à nouveau.</div>
  <p class="foot" style="text-align:left">Pourquoi l'agenda ? Une app web ne peut pas envoyer de notification à heure fixe sans serveur, et l'agenda de l'iPhone sonne même app fermée, sans compte ni donnée envoyée.</p>`;
  toTop();
}
/* Ouverture depuis un rappel (lien ?a=matin…) */
function remOpen(){
  const a = new URLSearchParams(location.search).get("a"); if(!a) return false;
  history.replaceState(null, "", location.pathname);
  if(["matin","soir","coucher"].includes(a)){ go("douas"); duaSession(a); return true; }
  if(a==="manzil"){ manzilView(); return true; }
  return false;
}
