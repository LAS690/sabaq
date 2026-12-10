/* Portail : sans lien d'invitation valide, la page n'affiche rien d'utile, ne charge aucun contenu et n'appelle aucun serveur. */
(function () {
  "use strict";
  const racine = document.getElementById("racine"), cfg = (window.ENVOI_URL || "").replace(/\/$/, "");
  const neutre = t => { racine.innerHTML = ""; const p = document.createElement("p"); p.style.cssText = "text-align:center;margin-top:30vh;font-weight:600"; p.textContent = t; racine.appendChild(p); };
  const lireCle = () => new Promise(ok => { try { const r = indexedDB.open("sabaq-enregistrer", 1); r.onupgradeneeded = () => { r.result.createObjectStore("rec", { keyPath: "f" }); r.result.createObjectStore("kv"); }; r.onsuccess = () => { try { const q = r.result.transaction("kv").objectStore("kv").get("cle"); q.onsuccess = () => { r.result.close(); ok(q.result || null); }; q.onerror = () => ok(null); } catch (_) { ok(null); } }; r.onerror = () => ok(null); } catch (_) { ok(null); } });
  const ecrireCle = (k, v) => new Promise(ok => { try { const r = indexedDB.open("sabaq-enregistrer", 1); r.onsuccess = () => { const t = r.result.transaction("kv", "readwrite"), s = t.objectStore("kv"); v ? s.put(v, "cle") : s.delete("cle"); t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => ok(); }; r.onerror = () => ok(); } catch (_) { ok(); } });
  const charger = src => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.body.appendChild(s); });
  async function demarrer() {
    const url = new URLSearchParams(location.search).get("k"), stockee = await lireCle(), cle = url || stockee;
    if (url) history.replaceState(null, "", location.pathname);
    if (!cfg || !cle || cle.length < 24) return neutre("Lien invalide ou expiré.");
    let statut = 0;
    try { statut = (await fetch(cfg + "/ping", { headers: { "x-cle": cle } })).status; } catch (_) { statut = 0; }
    if (statut === 401 || statut === 403) { await ecrireCle("cle", null); return neutre("Lien invalide ou expiré."); }
    if (statut !== 200) { if (!(stockee && stockee === cle)) return neutre("Impossible de vérifier le lien pour l'instant. Vérifiez votre connexion."); }   // hors ligne : seulement avec un lien déjà validé sur cet appareil
    if (url && url !== stockee) await ecrireCle("cle", url);
    const ui = await fetch("ui.html").then(r => r.text());
    racine.innerHTML = ui;
    await charger("items.js"); await charger("app.js");
  }
  demarrer().catch(() => neutre("Lien invalide ou expiré."));
})();
