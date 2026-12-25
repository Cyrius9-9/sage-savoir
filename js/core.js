// Outils communs : sauvegarde, dates, progression, voix, sons, tracé des kana.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Le japonais est signalé comme tel : un lecteur d'écran le lit alors avec une voix japonaise.
// Texte entièrement japonais : l'élément reçoit lang="ja" ; texte mêlé de français : les passages japonais sont entourés.
const JA_ANY = /[぀-ヿ一-鿿々]/, JA_RUN = /[　-〿぀-ヿ一-鿿＀-￯々]+(?:[ 　]+[　-〿぀-ヿ一-鿿＀-￯々]+)*/g;
function markJa(root) {
  if (!root || (root.nodeType === 1 && root.closest('[lang=ja],script,style'))) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => JA_ANY.test(n.data) && n.parentElement && !n.parentElement.closest('[lang=ja],script,style,textarea') ? 1 : 2 });
  const todo = []; while (w.nextNode()) todo.push(w.currentNode);
  for (const n of todo) {
    const el = n.parentElement; if (!el || el.closest('[lang=ja]')) continue;
    if (!/[A-Za-zÀ-ÿ]/.test(el.textContent)) { el.setAttribute('lang', 'ja'); continue; }
    const svg = el.namespaceURI === 'http://www.w3.org/2000/svg';
    const f = document.createDocumentFragment(); let last = 0;
    for (const m of n.data.matchAll(JA_RUN)) { if (m.index > last) f.append(n.data.slice(last, m.index)); const s = svg ? document.createElementNS(el.namespaceURI, 'tspan') : document.createElement('span'); s.setAttribute('lang', 'ja'); s.textContent = m[0]; f.append(s); last = m.index + m[0].length; }
    if (last < n.data.length) f.append(n.data.slice(last));
    n.replaceWith(f);
  }
}
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) markJa(n.nodeType === 1 ? n : n.parentElement); }).observe(document.body, { childList: true, subtree: true });
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const sample = (a, n) => shuffle(a).slice(0, n);
const uniq = a => [...new Set(a)];
// {romaji} dans un texte -> « romaji » suivi de sa prononciation
const tx = s => esc(s).replace(/\{([^}]+)\}/g, (m, r) => `« ${r} » ${ph(r)}`);
const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const plural = (n, s, p) => `${n} ${n > 1 ? (p || s + 's') : s}`;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Sauvegarde ---------- */
const KEY = 'sage-savoir.v1';
const BLANK = {
  xp: 0, kana: {}, ph: {}, done: {}, days: {}, best: {}, med: {}, tried: {}, cop: 0, name: '', depart: '', checks: {}, extra: [], rate: 175, intro: false, err: {}, mix: {}, fixed: 0, nf: {}, oral: {},
  pool: { s: 'h', q: 'seen' }, abc: { s: 'h', q: '10' }, cfg: { theme: 'auto', sound: true, auto: true, romaji: 'on', aid: 'off', goal: 60, speed: 0.9, voice: '', mic: true },
};
// Première ouverture du carnet d'erreurs : on y range ce qui est déjà fragile
function seedErr(s) { const o = {}; for (const [p, st] of [['k:', s?.kana], ['p:', s?.ph]]) for (const [id, e] of Object.entries(st || {})) if (e.ko && e.l <= 1) o[p + id] = { n: e.ko, d: e.d, c: 0, u: 0 }; return o; }
const merge = s => {
  const o = { ...structuredClone(BLANK), ...s, err: s?.err || seedErr(s), cfg: { ...BLANK.cfg, ...s?.cfg }, pool: { ...BLANK.pool, ...s?.pool } };
  for (const k in BLANK) if (o[k] === null || typeof o[k] !== typeof BLANK[k] || Array.isArray(o[k]) !== Array.isArray(BLANK[k])) o[k] = structuredClone(BLANK[k]); // champ abîmé
  return renamed(o);
};
// 25/12/2026 : les leçons de mots M23 à M450 sont rangées par thème (M501 et suivantes). Une nouvelle leçon garde son tampon si tous ses mots venaient de leçons tamponnées.
const renamed = o => {
  const old = Object.keys(o.done).filter(id => /^M\d+$/.test(id) && +id.slice(1) >= 23 && +id.slice(1) <= 450);
  if (!old.length) return o;
  try { for (const u of THEMES) if (+u.id.slice(1) > 500) {
    const ds = [...new Set(u.items.map(p => p.id.split('.')[0]))].map(id => o.done[id]);
    if (ds.some(d => !d)) continue;
    const v = ds.every(d => d.v), max = k => Math.max(...ds.map(d => d[k] || 0));
    o.done[u.id] = { stars: Math.min(...ds.map(d => d.stars || 1)), d: max('d'), ...(v ? { v: max('v') } : { c: max('c') || max('d') + 3 }) };
  } } catch { return o; } // en cas de souci, on garde les anciens tampons tels quels
  old.forEach(id => delete o.done[id]);
  return o;
};
const keep = (name, raw) => { try { if (raw) localStorage.setItem(KEY + name, raw); } catch { /* plus de place */ } };
const stored = () => { try { return localStorage.getItem(KEY) || localStorage.getItem('eki.v1') || ''; } catch { return ''; } };
let S = (() => { const raw = stored(); try { return merge(JSON.parse(raw || '{}')); } catch { keep('.abime', raw); return merge({}); } })();
let saveKO = false;
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveKO = false; }
  catch { if (!saveKO) { saveKO = true; toast('Cet appareil refuse d’enregistrer votre progression. Faites une copie depuis les réglages.'); } }
};
// Deux onglets ouverts : celui qui n'a pas la main reprend aussitôt ce que l'autre vient d'enregistrer
function resync(raw) { if (!raw || raw === JSON.stringify(S)) return; try { S = merge(JSON.parse(raw)); } catch { return; } if ($('#stage').hidden && !$('#sheet').open) render(); }
addEventListener('storage', e => { if (e.key === KEY) resync(e.newValue); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) resync(stored()); });

/* ---------- Dates, séries et points ---------- */
const dayNum = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
const today = () => dayNum();
const dayLog = (n = today()) => S.days[n] || { xp: 0, ok: 0, n: 0, g: 0, st: 0, tr: 0 };
function bump(field, v = 1) { const t = today(), d = dayLog(t); S.days[t] = { ...d, [field]: (d[field] || 0) + v }; }
function gainXp(n) { if (n <= 0) return; S.xp += n; bump('xp', n); save(); paintChips(); }
// Jours de suite où l'on a vraiment travaillé : au moins une réponse retrouvée seul, un tampon ou un contrôle (avant 20812, tout jour avec des points). Un jour de repos par semaine ne casse pas la série
const worked = t => { const d = dayLog(t); return t < 20812 ? d.xp > 0 : (d.re || 0) + (d.st || 0) + (d.v || 0) > 0; };
function streak() {
  let t = today(), n = 0, rest = Infinity; if (!worked(t)) t--;
  for (;;) { if (worked(t)) n++; else if (rest - t >= 7 && worked(t - 1)) rest = t; else return n; t--; }
}

const GRADES = [[0, 'Voyageur sans billet'], [60, 'Passager'], [250, 'Habitué du quai'], [600, 'Poinçonneur'], [1200, 'Contrôleur'], [2200, 'Conducteur'], [3600, 'Conducteur de Shinkansen'], [5500, 'Chef de gare'], [8000, 'Légende du rail'], [12000, 'Sage du réseau'], [18000, 'Grand sage, l’égal de Pon']];
const grade = () => { let i = GRADES.length - 1; while (S.xp < GRADES[i][0]) i--; return { i, name: GRADES[i][1], from: GRADES[i][0], next: GRADES[i + 1] }; };

/* ---------- Mémoire espacée (kana et phrases) ---------- */
const GAPS = [0, 1, 2, 4, 8, 16, 35];
// f : facilité propre à l'élément (0,5 à 2). Elle monte quand on le retrouve, surtout de mémoire (hard : réponse écrite
// ou tracée), et baisse à chaque oubli. L'écart avant la révision suivante est multiplié par f : un mot souvent raté
// revient plus tôt, un mot facile plus tard.
const ease = e => e.f ?? 1;
function record(store, id, ok, hard) {
  const t = today(), e = store[id] || (store[id] = { l: 0, d: t, ok: 0, ko: 0, up: 0 });
  // Au dernier niveau, l'écart grandit à chaque réussite (il double pour un élément moyen), jusqu'à six mois
  if (ok) { e.ok++; if (e.up !== t) { e.f = Math.min(2, ease(e) + (hard ? 0.15 : 0.05)); e.g = e.l === 6 ? Math.min(180, Math.round((e.g || GAPS[6] * e.f) * (1 + Math.min(1.5, e.f)))) : 0; e.l = Math.min(6, e.l + 1); e.up = t; e.d = t + (e.g || Math.max(1, Math.round(GAPS[e.l] * e.f))); bump('up'); } }
  // Un oubli ramène au niveau 3 au plus : l'élément reviendra vite, puis de plus en plus loin
  else { e.ko++; e.f = Math.max(0.5, ease(e) - 0.2); e.l = Math.max(0, Math.min(3, e.l - 1)); e.d = t; e.up = 0; e.g = 0; }
  bump('n'); if (ok) bump('ok');
}
// Carnet d'erreurs. n : fautes, d : jour de la dernière, c et u : réussite déjà comptée et son jour.
// Une erreur en sort après deux réussites, deux jours différents ; une nouvelle faute efface la première.
function errKo(id) { S.err[id] = { n: (S.err[id]?.n || 0) + 1, d: today(), c: 0, u: 0 }; }
function errOk(id) {
  const e = S.err[id], t = today(); if (!e || e.u === t) return;
  if (!e.c) { e.c = 1; e.u = t; return; }
  delete S.err[id]; S.fixed++;
  for (const p of Object.keys(S.mix)) if (id[0] === 'k' && p.split('|').includes(id.slice(2)) && !p.split('|').some(k => S.err['k:' + k])) delete S.mix[p];
}
// Deux kana pris l'un pour l'autre
const mixUp = (a, b) => { const p = [a, b].sort().join('|'); S.mix[p] = (S.mix[p] || 0) + 1; };
// La prononciation pendant les exercices : toujours, jamais, ou seulement tant que l'élément n'est pas solide
// Contrôles, tests, révisions et textes notés : la prononciation des signes déjà connus est masquée, pour vérifier qu'on lit vraiment. Elle s'affiche après la réponse
const noAid = () => !!ses && !!(ses.check || ses.test || ses.rev || ses.read) && S.cfg.aid !== 'on';
const canRead = p => !p?.k || [...p.k].every(c => !KANA[c] || S.kana[c]?.l >= 1);
const romOn = p => (S.cfg.romaji === 'on' || (S.cfg.romaji === 'fade' && !(S.ph[p?.id]?.l >= 4))) && !(noAid() && canRead(p));
const lvl = k => S.kana[k]?.l ?? -1;
const seenKana = s => Object.keys(S.kana).filter(k => KANA[k] && (!s || KANA[k].s === s));
const dueKana = () => seenKana().filter(k => S.kana[k].d <= today());
const duePh = () => ALL_ITEMS.filter(p => S.ph[p.id] && S.ph[p.id].d <= today());
// Les plus fragiles d'abord : beaucoup d'erreurs, niveau bas
const weakness = k => { const e = S.kana[k]; return e ? (e.ko + 1) / (e.ok + e.ko + 2) + (6 - e.l) * 0.08 + Math.random() * 0.15 : 0.6 + Math.random() * 0.2; };
const byWeak = a => [...a].map(k => [weakness(k), k]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
// Où en est l'élève sur un signe. Le niveau monte d'un cran par jour au plus : un signe n'est acquis
// qu'après plusieurs jours de bonnes réponses, jamais en une seule séance.
//  new  : jamais vu        weak : raté récemment, à retravailler (il faut insister)
//  mid  : en cours          got  : acquis, le refaire aujourd'hui ne sert à rien (on tournerait en rond)
const kState = k => { const e = S.kana[k]; if (!e) return 'new'; if ((e.ko && e.l <= 1) || (e.ok + e.ko >= 4 && e.ok / (e.ok + e.ko) < 0.6)) return 'weak'; return e.l >= 4 ? 'got' : 'mid'; };
const K_STATE = { new: 'À découvrir', weak: 'À retravailler', mid: 'En cours', got: 'Acquis' };
const K_ORDER = ['weak', 'new', 'mid', 'got'];
// La barre : vide si jamais vu, sinon remplie selon le niveau (0 à 6), couleur selon l'état
const mBar = (...ks) => { const st = ks.map(kState).sort((a, b) => K_ORDER.indexOf(a) - K_ORDER.indexOf(b))[0], l = Math.min(...ks.map(k => Math.max(0, lvl(k)))); return `<i class="mb mb-${st}" style="--m:${st === 'new' ? 0 : Math.max(0.15, l / 6)}" aria-hidden="true"></i><span class="vh">, ${K_STATE[st].toLowerCase()}</span>`; };
const kCount = ks => { const c = { new: 0, weak: 0, mid: 0, got: 0 }; ks.forEach(k => c[kState(k)]++); return c; };
const kLegend = c => `<ul class="klegend">${['weak', 'mid', 'got', 'new'].map(s => `<li><i class="mb mb-${s}" style="--m:${{ weak: 0.3, mid: 0.6, got: 1, new: 0 }[s]}" aria-hidden="true"></i>${K_STATE[s]}${c ? ` <b>${c[s]}</b>` : ''}</li>`).join('')}</ul>`;
// Le conseil qui va avec : insister, continuer, découvrir, ou passer à autre chose
function kAdvice(ks, wider) {
  const c = kCount(ks), n = ks.length;
  if (c.weak) return [c, `<b>Insistez.</b> ${plural(c.weak, 'signe')} à retravailler : l’entraînement ciblé et les jeux les feront revenir en priorité.`];
  if (c.got >= n * 0.8) return [c, `<b>Vous tournez en rond.</b> ${c.got} signes sur ${n} sont acquis : inutile de les refaire aujourd’hui.${wider ? ` ${wider}` : ' Passez aux mots et aux kanji, ils reviendront tout seuls en révision.'}`];
  if (c.new >= n / 2) return [c, `<b>À découvrir.</b> ${c.new} signes jamais vus : les gares du parcours les présentent un par un.`];
  return [c, `<b>Continuez.</b> ${c.mid} signes en cours. Un signe passe au vert après de bonnes réponses sur plusieurs jours : mieux vaut un peu chaque jour qu’une longue séance.`];
}

/* ---------- Voix japonaise ---------- */
const synth = window.speechSynthesis;
let voices = [];
function loadVoices() {
  const rank = v => { const i = [/nanami|七海/i, /keita|圭太/i, /google/i, /kyoko|o-ren|otoya|hattori/i, /haruka|ayumi|ichiro|sayaka/i].findIndex(r => r.test(v.name)); return i < 0 ? 9 : i; };
  voices = synth.getVoices().filter(v => /^ja/i.test(v.lang)).sort((a, b) => rank(a) - rank(b));
}
if (synth) {
  loadVoices();
  // Les voix arrivent après l'affichage : on redessine pour faire apparaître les haut-parleurs
  synth.addEventListener?.('voiceschanged', () => { const had = voices.length; loadVoices(); if (!had && voices.length && typeof render === 'function' && $('#stage').hidden && !$('#sheet').open) render(); });
}
// Les voix « en ligne » ne marchent qu'avec du réseau ; si la lecture échoue, on passe en mode lecture
let voiceOut = false; addEventListener('online', () => { voiceOut = false; });
const usable = () => voices.filter(v => v.localService || navigator.onLine);
const voiceName = v => ({ 七海: 'Nanami, voix féminine', 圭太: 'Keita, voix masculine' }[v.name.match(/七海|圭太/)?.[0]] || v.name.replace(/^Microsoft /, '').split(/ Online| - /)[0]);
const hasVoice = () => S.cfg.sound && !voiceOut && usable().length > 0;
// other : l'interlocuteur d'une conversation, avec une autre voix si l'appareil en a deux
function say(text, speed = S.cfg.speed, other = false, keep = false) {
  if (!hasVoice()) return;
  if (!keep) synth.cancel();
  const u = new SpeechSynthesisUtterance({ は: 'ハ', へ: 'ヘ', を: 'お', ヲ: 'お' }[text] || text);
  const vs = usable(); me = vs.find(v => v.name === S.cfg.voice) || vs[0], him = vs.find(v => v.name !== me.name); u.voice = other && him || me; if (other && !him) u.pitch = 0.75; u.lang = 'ja-JP'; u.rate = speed;
  u.onerror = e => {
    if (!/network|unavailable|failed/.test(e.error)) return; // « interrupted » : simple changement de phrase
    voiceOut = true; toast('La voix ne répond pas : on continue en lecture.');
    if (ses && !ses.locked && /listen/.test(ses.steps[ses.i]?.t)) mountStep();
  };
  synth.speak(u); return u;
}
// Une conversation entière, réplique après réplique ; onLine(i) suit la lecture, -1 à la fin
function sayAll(items, onLine) {
  if (!hasVoice()) return; synth.cancel();
  items.forEach((p, i) => { const u = say(p.v, undefined, p.who === 'a', true); if (!u) return; u.onstart = () => onLine(i); if (i === items.length - 1) u.onend = () => onLine(-1); });
}

/* ---------- Effets sonores (fabriqués à la volée) ---------- */
let ac;
const audio = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
function tone(f, at = 0, dur = 0.12, type = 'sine', vol = 0.14) {
  if (!S.cfg.sound) return;
  try {
    audio(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch { /* pas de son disponible */ }
}
// Sifflet d'arbitre : un souffle et deux notes très aiguës que la bille fait trembler
function whistle(c, t, dur, vol) {
  const out = c.createGain(), trill = c.createOscillator(), dev = c.createGain(), trem = c.createGain(), amp = c.createGain(), hiss = c.createBufferSource(), band = c.createBiquadFilter(), hg = c.createGain();
  out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vol, t + 0.015); out.gain.setValueAtTime(vol, t + dur - 0.05); out.gain.linearRampToValueAtTime(0, t + dur); out.connect(c.destination);
  amp.gain.value = 0.7; trem.gain.value = 0.3; trill.frequency.value = 38; dev.gain.value = 90; trill.connect(dev); trill.connect(trem).connect(amp.gain); amp.connect(out);
  const nodes = [[2350, 0.5], [2790, 0.35]].map(([f, g]) => { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 0.9, t); o.frequency.linearRampToValueAtTime(f, t + 0.04); dev.connect(o.frequency); og.gain.value = g; o.connect(og).connect(amp); return o; });
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  hiss.buffer = b; band.type = 'bandpass'; band.frequency.value = 2600; band.Q.value = 2; hg.gain.value = 0.25; hiss.connect(band).connect(hg).connect(amp);
  [trill, hiss, ...nodes].forEach(n => { n.start(t); n.stop(t + dur + 0.02); });
}
const sfx = {
  foul: short => { if (!S.cfg.sound) return; try { const t = audio().currentTime + 0.02; if (!short) whistle(ac, t, 0.13, 0.16); whistle(ac, t + (short ? 0 : 0.18), short ? 0.22 : 0.46, 0.16); } catch { /* pas de son disponible */ } },
  ok: () => { tone(880, 0, 0.1); tone(1318, 0.07, 0.16); },
  ko: () => { tone(196, 0, 0.18, 'triangle', 0.2); tone(155, 0.1, 0.22, 'triangle', 0.2); },
  tap: () => tone(660, 0, 0.05, 'sine', 0.06),
  stamp: () => { tone(90, 0, 0.16, 'square', 0.14); tone(60, 0.02, 0.2, 'triangle', 0.3); },
  go: () => { tone(523, 0, 0.12); tone(659, 0.1, 0.12); tone(784, 0.2, 0.2); },
  // Petite mélodie de départ, comme sur les quais japonais (composition maison)
  jingle: () => [784, 988, 1175, 988, 880, 1175, 1568].forEach((f, i) => tone(f, i * 0.15, 0.34, 'sine', 0.1)),
};
const buzz = ms => { try { if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate?.(ms); } catch { /* rien */ } };

/* ---------- Petits morceaux d'interface ---------- */
const ICONS = {
  find: 'M10.5 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L20 20',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', talk: 'M4 5h16v11h-8l-5 4v-4H4z', map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', book: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2zM5 18a2 2 0 012-2h12M9 8h6',
  play: 'M8 5l11 7-11 7z', close: 'M6 6l12 12M18 6L6 18', sound: 'M4 9v6h4l5 4V5L8 9zM16 9c2 2 2 4 0 6M18.5 6.500c4 3.500 4 7.500 0 11', check: 'M5 13l4 4L19 7', gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-7 1 1 2 2 2 3 1-2 1-4 1-7z', star: 'M12 4l2.500 5.200 5.500.800-4 4 1 5.700-5-2.700-5 2.700 1-5.700-4-4 5.500-.800z', redo: 'M5 12a7 7 0 107-7H7M10 2L7 5l3 3', pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', bulb: 'M9 18h6M10 21h4M7 10a5 5 0 1110 0c0 3-3 4-3 6h-4c0-2-3-3-3-6z', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', big: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const sayBtn = (t, c = '') => hasVoice() ? `<button class="say ${c}" data-a="say" data-x="${esc(t)}" aria-label="Écouter">${icon('sound')}</button>` : '';
// La ligne de prononciation, entre crochets comme dans un dictionnaire
const ph = romaji => `<span class="ph" title="Prononciation">[${phon(romaji).split(' ').map(w => `<i>${w}</i>`).join(' ')}]</span>`;
const phJa = kana => ph(romajiPhrase(kana));
// Prononciation d'un exemple : chaque morceau en kana, sans les signes autour
const exPh = s => { const p = s.split(/[·→+=…]/).map(x => x.trim()).filter(x => /^[ぁ-ヿ ]+$/.test(x)); return p.length ? p.map(phJa).join(' · ') : ''; };
const slowBtn = t => hasVoice() ? `<button class="link" data-a="slow" data-x="${esc(t)}">Réécouter lentement</button>` : '';
// Pour une rangée de kana : « a · i · ou · é · o »
const phRow = ks => `<span class="ph" title="Prononciation">[${ks.map(k => phon(KANA[k].r)).join(' · ')}]</span>`;
// Pour un kana seul : seulement quand la lecture française diffère du romaji (u -> ou, e -> é, chi -> tchi)
const phK = k => KANA[k] && phon(KANA[k].r) !== KANA[k].r ? ph(KANA[k].r) : '';
// Conseil de prononciation, quand il y en a un
const sonOf = k => SON[KANA[k].r] && !'をヲ'.includes(k) ? `<p class="son">${SON[KANA[k].r]}</p>` : '';
// Nom du son, précisé pour les kana homophones
const label = k => ({ を: 'o (particule)', ヲ: 'o (particule)', ぢ: 'ji (famille t)', ヂ: 'ji (famille t)', づ: 'zu (famille t)', ヅ: 'zu (famille t)' }[k] || KANA[k].r);

let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }
let lastFocus;
function openSheet(html, cls = '') {
  const s = $('#sheet'); if (!s.open) lastFocus = document.activeElement;
  s.className = cls; $('#sheet-body').innerHTML = html; if (!s.open) s.showModal(); $('#sheet-body').scrollTop = 0;
}
function closeSheet() { const s = $('#sheet'); if (s.open) s.close(); if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true }); }

/* ---------- Tracés ---------- */
const CROSS = '<path class="cross" d="M54.5 4V105M4 54.5H105"/>';
// Dessine un kana. anim : chaque trait s'écrit à son tour. num : numéros d'ordre.
function glyphSVG(k, { anim = false, num = false } = {}) {
  const st = STROKES[k];
  if (!st) return `<span class="glyph glyph-txt kn">${k}</span>`;
  const ink = st.map((d, i) => `<path pathLength="1" d="${d}" ${anim ? `class="draw" style="animation-delay:${(0.2 + i * (st.length > 7 ? 0.38 : 0.6)).toFixed(2)}s"` : ''}/>`).join('');
  const nums = num ? st.map((d, i) => { const m = d.match(/M\s*([\d.]+)[ ,]([\d.]+)/i); return `<circle cx="${m[1]}" cy="${m[2]}" r="5"/><text x="${m[1]}" y="${+m[2] + 2.6}">${i + 1}</text>`; }).join('') : '';
  return `<svg class="glyph" viewBox="0 0 109 109" role="img" aria-label="${k}">${CROSS}<g class="ghost">${anim ? st.map(d => `<path d="${d}"/>`).join('') : ''}</g><g class="ink">${ink}</g><g class="nums">${nums}</g></svg>`;
}

// Surface d'écriture : compare chaque trait au modèle (position, sens, longueur).
function tracePad(el, k, { guide = true, onDone, onMiss } = {}) {
  const st = STROKES[k], NS = 'http://www.w3.org/2000/svg', N = 22;
  el.innerHTML = `<svg class="pad ${guide ? 'guided' : ''}" viewBox="0 0 109 109" role="img" aria-label="Zone d’écriture">${CROSS}<g class="ghost">${st.map(d => `<path d="${d}"/>`).join('')}</g><g class="ink"></g><g class="hint"></g><path class="live" d=""/></svg>`;
  const svg = $('svg', el), ink = $('.ink', svg), hint = $('.hint', svg), live = $('.live', svg), ghosts = $$('.ghost path', svg);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const model = ghosts.map(p => { const L = p.getTotalLength(); return Array.from({ length: N }, (_, i) => { const q = p.getPointAtLength(L * i / (N - 1)); return [q.x, q.y]; }); });
  let i = 0, pts = null, miss = 0, missHere = 0, over = false;
  function showHint(strong) {
    if (over) { hint.innerHTML = ''; return; }
    const [x, y] = model[i][0];
    hint.innerHTML = (strong ? `<path pathLength="1" class="draw" d="${st[i]}"/>` : '') + (guide || strong ? `<circle cx="${x}" cy="${y}" r="5"/><text x="${x}" y="${y + 2.6}">${i + 1}</text>` : '');
    ghosts.forEach((g, j) => g.classList.toggle('cur', guide && j === i));
  }
  const pos = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; };
  svg.addEventListener('pointerdown', e => { if (over) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } pts = [pos(e)]; live.setAttribute('d', ''); });
  svg.addEventListener('pointermove', e => { if (!pts) return; const p = pos(e); if (dist(p, pts[pts.length - 1]) > 0.8) { pts.push(p); live.setAttribute('d', 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')); } });
  svg.addEventListener('pointercancel', () => { pts = null; live.setAttribute('d', ''); });
  svg.addEventListener('pointerup', () => {
    if (!pts) return; const raw = pts; pts = null; live.setAttribute('d', ''); if (over) return;
    if (raw.length > 1 && judge(raw, model[i])) {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', st[i]); p.setAttribute('class', 'pop'); ink.append(p); sfx.tap(); buzz(8); i++; missHere = 0;
      if (i === st.length) { over = true; showHint(); svg.classList.add('full'); onDone?.({ miss, strokes: st.length }); } else showHint();
    } else {
      miss++; missHere++; svg.classList.remove('shake'); void svg.getBoundingClientRect(); svg.classList.add('shake'); tone(200, 0, 0.08, 'triangle', 0.1);
      onMiss?.(miss); showHint(missHere >= 2);
    }
  });
  function judge(raw, m) {
    const acc = [0]; for (let j = 1; j < raw.length; j++) acc.push(acc[j - 1] + dist(raw[j], raw[j - 1]));
    const L = acc[acc.length - 1]; if (L < 2) return false;
    let j = 1; // le trait du joueur, rééchantillonné à pas constant
    const u = Array.from({ length: N }, (_, n) => { const t = L * n / (N - 1); while (j < acc.length - 1 && acc[j] < t) j++; const a = raw[j - 1], b = raw[j], f = acc[j] === acc[j - 1] ? 0 : (t - acc[j - 1]) / (acc[j] - acc[j - 1]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; });
    const avg = a => a.reduce((s, p, n) => s + dist(p, m[n]), 0) / N;
    let mL = 0; for (let n = 1; n < N; n++) mL += dist(m[n], m[n - 1]);
    const tol = guide ? 13 : 18, e = avg(u);
    return e < tol && e <= avg([...u].reverse()) && dist(u[0], m[0]) < tol * 1.7 && dist(u[N - 1], m[N - 1]) < tol * 1.9 && L > mL * 0.45 && L < mL * 2.1;
  }
  showHint();
  return { hint() { miss++; showHint(true); } };
}
