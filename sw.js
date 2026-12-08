/* Sabaq — service worker : tout fonctionne hors-ligne après la première ouverture.
   - Interface, texte du Coran (114 sourates) et audio des lettres : préchargés.
   - Audio des récitants : téléchargé à la demande par l'app (cache « sabaq-audio-v1 »). */
const V = "sabaq-v4.4.3";
const APP = ["index.html","css/app.css","js/data.js","js/core.js","js/ui.js","js/phonetic.js","js/tajwid.js","js/quran.js","js/curriculum.js","js/exercises.js","js/screens.js","js/hifz.js","js/extras.js","js/player.js","js/names-data.js","js/names.js","js/duas-data.js","js/duas.js","js/duamem.js","js/tasbih.js","js/speech.js","js/recite-check.js","js/duas-audio.js","js/tajwid-learn.js","js/search.js","js/freq-data.js","js/freq.js","js/voice.js","js/plan.js","js/fr.js","js/duas-fr.js","js/tafsir.js","js/manzil.js","js/remind.js","js/duacar.js","js/stats.js","js/don.js","js/badges.js","js/memlist.js","js/intro.js","js/share.js","js/metrics.js","js/mushaf.js","js/listen.js"].map(f=>f.endsWith(".html")?f:f+"?v=4.4.3");
const MV = "sabaq-mushaf-v1", MMAX = 160;                                        // pages du Mushaf gardées hors-ligne (les plus récentes)
const SHELL = ["./", ...APP, "manifest.json", "icons/icon.svg", ...["husary","minshawi","abdulbasit","sudais","alafasy","ghamdi"].map(f=>`img/reciters/${f}.jpg`), "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "data/meta.json", "fonts/amiri-quran.woff2", "fonts/scheherazade.woff2",
  ...Array.from({length:114}, (_,k)=>`data/quran/${k+1}.json`), ...Array.from({length:28}, (_,k)=>`audio/letters/${k+1}.wav`)];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(async c => {
  await Promise.all(SHELL.map(u => c.add(u).catch(()=>{})));
})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("sabaq-v") && k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method === "GET" && (/quran-ws\/quran-svg[@/]/.test(u.href) || u.host === "mushaf.sabaq.fr")) {                // pages du Mushaf : immuables (version figée)
    e.respondWith(caches.open(MV).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok) { c.put(e.request, r.clone()).then(() => c.keys()).then(ks => { if (ks.length > MMAX) ks.slice(0, ks.length - MMAX).forEach(k => c.delete(k)); }); }
      return r;
    }))));
    return;
  }
  if (e.request.method !== "GET" || u.origin !== location.origin) return;           // audio des récitants : géré par l'app
  e.respondWith(fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: e.request.mode === "navigate"})));   // réseau d'abord, cache si hors-ligne
});
