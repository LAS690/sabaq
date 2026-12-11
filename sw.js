/* Sabaq — service worker : tout fonctionne hors-ligne après la première ouverture.
   - Interface, texte du Coran (114 sourates) et audio des lettres : préchargés.
   - Audio des récitants : téléchargé à la demande par l'app (cache « sabaq-audio-v1 »). */
const V = "sabaq-v4.5.20";
const APP = ["index.html","css/app.css","js/data.js","js/core.js","js/ui.js","js/phonetic.js","js/tajwid.js","js/quran.js","js/curriculum.js","js/exercises.js","js/screens.js","js/hifz.js","js/extras.js","js/player.js","js/names-data.js","js/names.js","js/duas-data.js","js/duas.js","js/duamem.js","js/tasbih.js","js/speech.js","js/recite-check.js","js/duas-audio.js","js/tajwid-learn.js","js/search.js","js/freq-data.js","js/freq.js","js/voice.js","js/plan.js","js/fr.js","js/duas-fr.js","js/tafsir.js","js/manzil.js","js/remind.js","js/duacar.js","js/stats.js","js/don.js","js/badges.js","js/memlist.js","js/intro.js","js/share.js","js/downloads.js","js/metrics.js","js/mushaf.js","js/listen.js"].map(f=>f.endsWith(".html")?f:f+"?v=4.5.16");
const MV = "sabaq-mushaf-v1", MMAX = 160, MT = "sabaq-mushaf-txt-v1";                                        // pages du Mushaf gardées hors-ligne (les plus récentes)
const SHELL = ["./", ...APP, "manifest.json", "icons/icon.svg", ...["husary","minshawi","abdulbasit","sudais","alafasy","ghamdi"].map(f=>`img/reciters/${f}.jpg`), "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "data/meta.json", "fonts/amiri-quran.woff2", "fonts/scheherazade.woff2",
  ...Array.from({length:114}, (_,k)=>`data/quran/${k+1}.json`), ...Array.from({length:28}, (_,k)=>`audio/letters/${k+1}.mp3`)];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(async c => {
  await Promise.all(SHELL.map(u => c.add(u).catch(()=>{})));
})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sabaq-v") && k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
/* Sans réseau et sans copie de l'app : une page qui le dit, au lieu d'un écran blanc (et ce qu'il y a dans le téléphone, pour comprendre) */
const offlinePage = async () => {
  const ks = await caches.keys(), n = await Promise.all(ks.map(async k => k + " : " + (await (await caches.open(k)).keys()).length));
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sabaq</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;font:16px -apple-system,system-ui,sans-serif;background:#f2f2f7;color:#1c1c1e;text-align:center;padding:24px;box-sizing:border-box">
<div><div style="font-size:44px">📶</div><h2>Sabaq n'est pas encore enregistré pour le hors-ligne</h2><p style="color:#8e8e93">Ouvre l'app une fois avec internet, attends quelques secondes, puis elle marchera sans réseau.</p>
<button onclick="location.reload()" style="font-size:17px;padding:12px 22px;border:0;border-radius:12px;background:#21c38a;color:#fff">Réessayer</button>
<p style="color:#8e8e93;font-size:12px;margin-top:24px">${V} · ${n.join(" · ") || "aucune copie"}</p></div>`, {headers: {"Content-Type": "text/html; charset=utf-8"}});
};
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method === "GET" && (/quran-ws\/quran-svg[@/]/.test(u.href) || u.host === "mushaf.sabaq.fr")) {                // pages du Mushaf : immuables (version figée)
    e.respondWith(caches.open(MV).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) { c.put(e.request, r.clone()).then(() => c.keys()).then(ks => { if (ks.length > MMAX) ks.slice(0, ks.length - MMAX).forEach(k => c.delete(k)); }); }
      return r;
    }))));
    return;
  }
  // v4.5 : données du Mushaf (texte des 604 pages, index des versets) : gardées d'une version à l'autre, hors-ligne dès la 1re ouverture
  if (e.request.method === "GET" && u.origin === location.origin && /\/data\/mushaf\//.test(u.pathname) && u.searchParams.has("v")) {
    e.respondWith(caches.open(MT).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname === "/robots.txt" || u.pathname === "/sitemap.xml" || u.pathname.startsWith("/guides/") || u.pathname.startsWith("/enregistrer/")) return;   // v4.5.16 : les robots lisent toujours la version en ligne           // audio des récitants : géré par l'app
  const net = () => fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  const nav = e.request.mode === "navigate";
  // v4.4.9 : tout fichier du site (sauf la page d'accueil) vient d'abord de la copie : chaque version recopie tout à l'installation,
  // et sans réseau l'iPhone ne fait plus attendre 3 s par fichier (lettres, données…)
  if (!nav) { e.respondWith(caches.match(e.request, {ignoreVary: true}).then(hit => hit || net())); return; }
  // v4.4.6 : une page gardée après une redirection (index.html → / sur Cloudflare) est refusée par Safari pour ouvrir l'app : on la sert « propre »
  const clean = r => r && (r.redirected ? new Response(r.body, {status: 200, headers: {"Content-Type": r.headers.get("Content-Type") || "text/html; charset=utf-8"}}) : r);
  if (self.navigator.onLine === false) { e.respondWith(caches.match(e.request, {ignoreSearch: true, ignoreVary: true}).then(hit => hit || caches.match("./", {ignoreVary: true})).then(hit => clean(hit) || offlinePage())); return; }   // mode avion : tout de suite la copie
  const p = net();   // réseau d'abord ; s'il ne répond pas en 3 s (réseau faible), la copie hors-ligne, sinon on attend le réseau
  e.respondWith(Promise.race([p, new Promise((_, no) => setTimeout(no, 3000))])
    .catch(() => caches.match(e.request, {ignoreSearch: nav, ignoreVary: true})
      .then(hit => hit || (nav ? caches.match("./", {ignoreVary: true}).then(h => h || caches.match("index.html", {ignoreVary: true})) : null))
      .then(hit => clean(hit) || (nav ? p.catch(offlinePage) : p))));
});
