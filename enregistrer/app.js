/* Page d'enregistrement guidé. Autonome : aucune donnée envoyée, aucun traceur. WAV 48 kHz mono 16 bits fabriqué dans le navigateur. */
"use strict";
const $ = id => document.getElementById(id);
const SR = 48000, PAD = 0.3, VERSION = 1;
const TEXTE_DROITS = "Utilisation dans l'application Sabaq, ses vidéos et ses publications sur les réseaux sociaux, sur tous les supports, dans le monde entier, sans limite de durée (montage, découpe et mixage autorisés). Mention selon le choix de l'auteur. Aucune voix de synthèse ni clonage sans accord écrit, séparé et explicite. Textes de règles relisibles et corrigeables sur demande. Rémunération : gratuite ou à convenir avant de commencer.";
const LOTS = [
  { id: "essai", nom: "Essai", aide: "Trois passages pour vérifier ensemble le son et le niveau avant de continuer.", t: i => ["nom-sad", "ta2-a", "regle-qalqala"].includes(i.f) },
  { id: "noms", nom: "Alphabet", aide: "Les 28 lettres de l'alphabet. Pour chacune, dites son nom comme on l'épelle (par exemple « bâ' », « jîm »).", t: i => i.lot === 1 },
  { id: "lettres", nom: "Lettres avec voyelles", aide: "Chaque lettre avec ses voyelles et ses signes (8 par lettre). Lisez simplement ce qui est écrit à l'écran, lentement.", t: i => i.lot === 2 },
  { id: "regles", nom: "Règles de lecture", aide: "20 petits mots du Coran, un par règle de lecture. Lisez chaque mot lentement, comme dans une récitation.", t: i => i.lot === 3 }
];
const ITEMS = window.ITEMS;
const byF = Object.fromEntries(ITEMS.map(i => [i.f, i]));

/* ---------- IndexedDB ---------- */
let db;
const idb = () => new Promise((ok, ko) => { const r = indexedDB.open("sabaq-enregistrer", 1); r.onupgradeneeded = () => { r.result.createObjectStore("rec", { keyPath: "f" }); r.result.createObjectStore("kv"); }; r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const tx = (s, m, f) => new Promise((ok, ko) => { const t = db.transaction(s, m), q = f(t.objectStore(s)); t.oncomplete = () => ok(q && q.result); t.onerror = () => ko(t.error); });
const kvGet = k => tx("kv", "readonly", s => s.get(k)), kvSet = (k, v) => tx("kv", "readwrite", s => s.put(v, k));
const recAll = () => tx("rec", "readonly", s => s.getAll()), recPut = r => tx("rec", "readwrite", s => s.put(r)), recClear = () => tx("rec", "readwrite", s => s.clear());

/* ---------- état ---------- */
const ENVOI = (window.ENVOI_URL || "").replace(/\/$/, "");
let CLE = null, envoiEnCours = false;
let REC = new Map(), SKIP = new Set(), INFO = null, lot = LOTS[1], cur = null, pending = null, restants = false;
const lotItems = () => ITEMS.filter(lot.t);
const done = f => REC.has(f);

/* ---------- WAV ---------- */
function resample(x, from, to) {
  if (from === to) return x;
  const n = Math.round(x.length * to / from), o = new Float32Array(n), k = from / to;
  for (let i = 0; i < n; i++) { const p = i * k, a = Math.floor(p), f = p - a; o[i] = x[a] * (1 - f) + (x[Math.min(a + 1, x.length - 1)] * f); }
  return o;
}
function analyse(raw) {
  const B = 480, nb = Math.floor(raw.length / B), pk = [], rms = [];
  let peak = 0, sat = 0;
  for (let b = 0; b < nb; b++) { let m = 0, s = 0; for (let i = b * B; i < (b + 1) * B; i++) { const v = Math.abs(raw[i]); if (v > m) m = v; s += v * v; if (v >= 0.99) sat++; } pk.push(m); rms.push(Math.sqrt(s / B)); if (m > peak) peak = m; }
  const thr = Math.max(0.01, peak * 0.05); let a = pk.findIndex(v => v > thr), z = pk.length - 1 - [...pk].reverse().findIndex(v => v > thr);
  const sorted = [...rms].sort((x, y) => x - y), bruit = sorted[Math.floor(sorted.length * 0.2)] || 0;
  return { peak, sat, a, z, bruit, nb, vide: a < 0 || peak < 0.02 };
}
function rogner(raw, an) {
  const B = 480, marge = Math.round(0.04 * SR), fade = Math.round(0.015 * SR);
  const s = Math.max(0, an.a * B - marge), e = Math.min(raw.length, (an.z + 1) * B + marge), core = raw.slice(s, e);
  for (let i = 0; i < Math.min(fade, core.length); i++) { const g = i / fade; core[i] *= g; core[core.length - 1 - i] *= g; }
  const pad = Math.round(PAD * SR), out = new Float32Array(pad + core.length + pad); out.set(core, pad); return { pcm: out, parole: core.length / SR };
}
function wav(pcm) {
  const n = pcm.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) { const s = Math.max(-1, Math.min(1, pcm[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([buf], { type: "audio/wav" });
}
function avertissements(an, parole, item) {
  const w = [];
  if (an.vide) { w.push(["ko", "Aucune voix détectée. Vérifiez le micro et recommencez."]); return w; }
  if (an.peak < 0.12) w.push(["", "Voix un peu faible : rapprochez-vous du micro ou parlez un peu plus fort."]);
  if (an.sat >= 3) w.push(["ko", "Le son sature (trop fort) : éloignez-vous un peu du micro et refaites."]);
  if (parole > (item.lot === 3 ? 12 : 8)) w.push(["", "Passage long : une seule lecture lente suffit, sans pause."]);
  if (an.bruit > 0.015) w.push(["", "Bruit de fond perceptible : une pièce plus calme donnerait un meilleur résultat."]);
  if (!w.length) w.push(["ok", "Niveau et durée corrects."]);
  return w;
}

/* ---------- micro ---------- */
let stream, ctx, analyser, proc, chunks = [], capturing = false, meterRAF = 0;
async function micro() {
  if (stream && stream.active && ctx) { if (ctx.state === "suspended") await ctx.resume(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error("micro indisponible"), { name: "ouvrez la page en HTTPS" });
  stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const AC = window.AudioContext || window.webkitAudioContext;
  try { ctx = new AC({ sampleRate: SR }); } catch (_) { ctx = new AC(); }
  const src = ctx.createMediaStreamSource(stream);
  analyser = ctx.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
  proc = ctx.createScriptProcessor(4096, 1, 1);
  proc.onaudioprocess = e => { if (capturing) chunks.push(new Float32Array(e.inputBuffer.getChannelData(0))); };
  const mute = ctx.createGain(); mute.gain.value = 0; src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
  if (ctx.state === "suspended") await ctx.resume();
  meter();
}
function meter() {
  const d = new Float32Array(analyser.fftSize);
  const f = () => { analyser.getFloatTimeDomainData(d); let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); const n = $("niv"); n.style.width = Math.min(100, Math.round(Math.sqrt(p) * 100)) + "%"; n.className = p >= 0.97 ? "hot" : ""; meterRAF = requestAnimationFrame(f); };
  f();
}
function coupeMicro() { cancelAnimationFrame(meterRAF); if (stream) stream.getTracks().forEach(t => t.stop()); if (ctx) ctx.close().catch(() => {}); stream = ctx = null; $("niv").style.width = "0"; }
document.addEventListener("visibilitychange", () => { if (document.hidden && !capturing) coupeMicro(); });

/* ---------- écran ---------- */
function etat(t) { $("etat").textContent = t; }
function fit() {
  const el = $("ar"); el.style.fontSize = ""; el.style.whiteSpace = "nowrap";
  let size = parseFloat(getComputedStyle(el).fontSize); const min = 30;
  while (el.scrollWidth > el.clientWidth + 1 && size > min) { size -= 2; el.style.fontSize = size + "px"; }
  if (el.scrollWidth > el.clientWidth + 1) el.style.whiteSpace = "normal";
}
window.addEventListener("resize", () => fit());
function afficher(f) {
  cur = byF[f]; pending = null; stopPlay();
  $("ar").textContent = cur.t; $("ar").classList.toggle("long", [...cur.t].length > 9); fit(); if (document.fonts) document.fonts.ready.then(fit);
  $("consigne").textContent = cur.c; $("regle").textContent = [cur.r, cur.ref].filter(Boolean).join(" · "); $("aide").textContent = cur.a || ""; $("lotintro").textContent = lot.aide;
  $("warns").innerHTML = ""; $("rec").textContent = done(f) ? "Réenregistrer" : "Enregistrer"; $("rec").classList.remove("on");
  $("valider").disabled = true; $("refaire").disabled = true; $("passer").disabled = false;
  if (done(f)) { const r = REC.get(f); play(new Blob([r.buf], { type: "audio/wav" })); etat("Déjà enregistré ✓ (vous pouvez le réécouter ou le refaire)."); } else etat(SKIP.has(f) ? "Passé pour l'instant." : "Prêt.");
  majListe();
}
function play(blob) { const p = $("player"); p.src = URL.createObjectURL(blob); p.classList.remove("hide"); }
function stopPlay() { const p = $("player"); p.pause(); if (p.src) URL.revokeObjectURL(p.src); p.removeAttribute("src"); p.classList.add("hide"); }
function majListe() {
  majEnvoi();
  const L = lotItems(), n = L.filter(i => done(i.f)).length;
  $("barre").style.width = (L.length ? 100 * n / L.length : 0) + "%";
  $("prog").textContent = `${lot.nom} : ${n} sur ${L.length} enregistrés` + (SKIP.size && L.some(i => SKIP.has(i.f) && !done(i.f)) ? ` · ${L.filter(i => SKIP.has(i.f) && !done(i.f)).length} passés` : "");
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lot === lot.id));
  const chips = $("chips"); chips.innerHTML = "";
  for (const i of L) { if (restants && done(i.f)) continue; const b = document.createElement("button"); b.type = "button"; b.dataset.f = i.f; b.lang = "ar"; b.textContent = i.t; b.textContent += done(i.f) ? (REC.get(i.f).sent ? " ✓" : " ↑") : ""; b.className = done(i.f) ? "done" : SKIP.has(i.f) ? "skip" : ""; b.setAttribute("aria-label", `Passage ${L.indexOf(i) + 1}${done(i.f) ? (REC.get(i.f).sent ? ", enregistré et envoyé" : ", enregistré, à renvoyer") : SKIP.has(i.f) ? ", passé" : ""}`); if (cur && cur.f === i.f) b.setAttribute("aria-current", "true"); chips.appendChild(b); }
}
function suivant(depuis) {
  const L = lotItems(), k = Math.max(0, L.findIndex(i => i.f === depuis));
  const ordre = [...L.slice(k + 1), ...L.slice(0, k + 1)];
  return ordre.find(i => !done(i.f) && !SKIP.has(i.f)) || ordre.find(i => !done(i.f)) || null;
}
function choisirLot(l) { lot = l; const L = lotItems(); afficher((L.find(i => !done(i.f)) || L[0]).f); }

/* ---------- actions ---------- */
async function basculer() {
  const b = $("rec");
  if (!capturing) {
    try { await micro(); } catch (e) { $("warns").innerHTML = `<div class="w ko">Micro inaccessible (${e.name || "erreur"}). Autorisez le micro dans le navigateur, puis réessayez.</div>`; return; }
    chunks = []; capturing = true; pending = null; stopPlay(); $("warns").innerHTML = ""; b.textContent = "Arrêter"; b.classList.add("on"); etat("Enregistrement en cours…"); $("valider").disabled = true; $("refaire").disabled = true;
  } else {
    capturing = false; b.classList.remove("on"); b.textContent = "Enregistrer";
    let n = chunks.reduce((a, c) => a + c.length, 0), raw = new Float32Array(n), o = 0; for (const c of chunks) { raw.set(c, o); o += c.length; }
    raw = resample(raw, ctx.sampleRate, SR);
    const an = analyse(raw), W = avertissements(an, 0, cur);
    if (an.vide) { pending = null; $("warns").innerHTML = `<div class="w ko">${W[0][1]}</div>`; etat("Rien d'enregistré."); return; }
    const r = rogner(raw, an), W2 = avertissements(an, r.parole, cur), blob = wav(r.pcm);
    pending = { blob, duree: r.pcm.length / SR, avert: W2.filter(x => x[0] !== "ok").map(x => x[1]) };
    $("warns").innerHTML = W2.map(([c, t]) => `<div class="w ${c}">${t}</div>`).join("");
    play(blob); etat(`Durée ${pending.duree.toFixed(1)} s. Réécoutez avant de valider.`); $("valider").disabled = false; $("refaire").disabled = false;
  }
}
async function valider() {
  if (!pending) return;
  const r = { f: cur.f, buf: await pending.blob.arrayBuffer(), duree: pending.duree, avert: pending.avert, at: new Date().toISOString() };
  await recPut(r); REC.set(cur.f, r); envoyerTout(); SKIP.delete(cur.f); await kvSet("skip", [...SKIP]);
  const nx = suivant(cur.f);
  if (nx) afficher(nx.f); else { majListe(); etat("Lot terminé 🎉 Vous pouvez l'exporter ci-dessous."); pending = null; $("valider").disabled = true; }
}
async function passer() { SKIP.add(cur.f); await kvSet("skip", [...SKIP]); const nx = suivant(cur.f); if (nx && nx.f !== cur.f) afficher(nx.f); else majListe(); }
function refaire() { pending = null; stopPlay(); $("warns").innerHTML = ""; $("valider").disabled = true; $("refaire").disabled = true; etat("Prêt."); }

/* ---------- envoi automatique vers notre stockage privé (Cloudflare Worker + R2) ---------- */
const envoiActif = () => !!(ENVOI && CLE);
async function put(path, body, type) {
  const r = await fetch(ENVOI + path, { method: "PUT", headers: { "x-cle": CLE, "content-type": type }, body });
  if (!r.ok) throw new Error("HTTP " + r.status);
}
function manifestJSON() {
  return JSON.stringify({ version: VERSION, mis_a_jour_le: new Date().toISOString(), consentement: { accepte: true, le: INFO.consentLe, texte: TEXTE_DROITS }, nom: INFO.nom || "", mention: INFO.mention || "",
    fichiers: [...REC.values()].map(r => ({ nom: r.f + ".wav", duree_s: +r.duree.toFixed(2), enregistre_le: r.at, avertissements: r.avert || [] })) }, null, 2);
}
function majEnvoi() {
  const n = REC.size, ko = [...REC.values()].filter(r => !r.sent).length, p = $("envoi");
  if (!envoiActif()) { p.textContent = "Envoi automatique non activé : utilisez l'export ZIP ci-dessous."; $("renvoyer").classList.add("hide"); return; }
  p.textContent = n ? (ko ? `${n - ko} envoyés, ${ko} à renvoyer.` : `Tous les enregistrements (${n}) sont envoyés ✓`) : "Les enregistrements validés seront envoyés automatiquement.";
  $("renvoyer").classList.toggle("hide", !ko);
}
async function envoyerTout() {
  if (!envoiActif() || envoiEnCours || !navigator.onLine) return;
  envoiEnCours = true; let ok = true;
  try {
    for (const r of [...REC.values()].filter(r => !r.sent)) {
      try { await put("/f/" + r.f, new Blob([r.buf], { type: "audio/wav" }), "audio/wav"); r.sent = true; await recPut(r); } catch (e) { ok = false; $("envoi").textContent = "Envoi impossible pour l'instant (" + e.message + "), nouvel essai automatique."; break; }
      majListe();
    }
    if (ok) { try { await put("/manifest", manifestJSON(), "application/json"); } catch (_) {} }
  } finally { envoiEnCours = false; if (ok) majEnvoi(); majListe(); }
}
window.addEventListener("online", envoyerTout);
setInterval(envoyerTout, 45000);

/* ---------- ZIP (sans compression, sans bibliothèque) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const d = new Date(), dt = ((d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate()), tm = (d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1);
  for (const { name, data } of files) {
    const nm = enc.encode(name), crc = crc32(data), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true);
    parts.push(h.buffer, nm, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(c.buffer, nm); off += 30 + nm.length + data.length;
  }
  const cs = cen.reduce((a, b) => a + (b.byteLength ?? b.length), 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, e.buffer], { type: "application/zip" });
}
async function exporter(nom, items) {
  const faits = items.filter(i => done(i.f));
  if (!faits.length) { $("exp-msg").textContent = "Rien à exporter pour l'instant."; return; }
  const files = [];
  for (const i of faits) { const r = REC.get(i.f); files.push({ name: i.f + ".wav", data: new Uint8Array(r.buf) }); }
  const manifest = { version: VERSION, genere_le: new Date().toISOString(), lot: nom, format: "WAV 48 kHz mono 16 bits, environ 0,3 s de silence avant et après",
    consentement: { accepte: true, le: INFO.consentLe, texte: TEXTE_DROITS }, nom: INFO.nom || "", mention: INFO.mention || "",
    fichiers: faits.map(i => ({ nom: i.f + ".wav", duree_s: +REC.get(i.f).duree.toFixed(2), enregistre_le: REC.get(i.f).at, avertissements: REC.get(i.f).avert || [] })),
    manquants: items.filter(i => !done(i.f)).map(i => i.f + ".wav") };
  files.push({ name: "manifest.json", data: new TextEncoder().encode(JSON.stringify(manifest, null, 2)) });
  const a = document.createElement("a"), url = URL.createObjectURL(zip(files));
  a.href = url; a.download = `sabaq-enregistrements-${nom}-${new Date().toISOString().slice(0, 10)}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  $("exp-msg").textContent = `${faits.length} fichiers exportés${manifest.manquants.length ? `, ${manifest.manquants.length} restent à enregistrer` : ""}. Envoyez le ZIP à contact@sabaq.fr.`;
}

/* ---------- démarrage ---------- */
function montrer(id) { $("accueil").classList.toggle("hide", id !== "accueil"); $("app").classList.toggle("hide", id !== "app"); window.scrollTo(0, 0); }
function formAccueil() {
  const ok = () => { $("commencer").disabled = !$("consent").checked; };
  $("consent").onchange = ok; ok();
  $("commencer").onclick = async () => {
    INFO = { consent: true, consentLe: (INFO && INFO.consentLe) || new Date().toISOString(), nom: $("nom").value.trim(), mention: $("mention").value.trim() };
    await kvSet("info", INFO); montrer("app"); choisirLot(lot);
  };
}
async function init() {
  db = await idb();
  const k = new URLSearchParams(location.search).get("k");
  if (k) { await kvSet("cle", k); history.replaceState(null, "", location.pathname); }
  CLE = (await kvGet("cle")) || null;
  (await recAll()).forEach(r => REC.set(r.f, r)); SKIP = new Set((await kvGet("skip")) || []); INFO = await kvGet("info");
  const tabs = $("tabs");
  for (const l of LOTS) { const b = document.createElement("button"); b.type = "button"; b.dataset.lot = l.id; b.textContent = l.nom; b.onclick = () => choisirLot(l); tabs.appendChild(b); }
  formAccueil();
  $("rec").onclick = basculer; $("valider").onclick = valider; $("passer").onclick = passer; $("refaire").onclick = refaire;
  $("chips").onclick = e => { const b = e.target.closest("button[data-f]"); if (b) { if (capturing) return; afficher(b.dataset.f); $("cur").scrollIntoView({ block: "start" }); } };
  $("restants").onchange = e => { restants = e.target.checked; majListe(); };
  $("renvoyer").onclick = envoyerTout; $("exp-lot").onclick = () => exporter(lot.id, lotItems()); $("exp-tout").onclick = () => exporter("tout", ITEMS);
  $("infos").onclick = () => { $("consent").checked = true; $("nom").value = INFO.nom || ""; $("mention").value = INFO.mention || ""; $("consent").onchange(); montrer("accueil"); };
  $("effacer").onclick = async () => { if (!confirm("Effacer tous les enregistrements de cet appareil ? Cette action est définitive. Pensez à exporter d'abord.")) return; await recClear(); REC.clear(); SKIP.clear(); await kvSet("skip", []); afficher(cur.f); };
  envoyerTout();
  if (INFO && INFO.consent) { montrer("app"); choisirLot(LOTS[1]); } else montrer("accueil");
}
init().catch(e => { document.body.insertAdjacentHTML("afterbegin", `<p style="padding:16px;color:#b3261e">Cette page ne peut pas enregistrer dans ce navigateur (${e && e.message || e}). Essayez Chrome ou Safari récents, hors navigation privée.</p>`); });
