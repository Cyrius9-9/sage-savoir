// Le moteur de séance : une suite d'étapes (découvrir, tracer, écouter, construire…), puis le bilan.
const A = {}; // actions des boutons : data-a="nom" data-x="argument"
let ses = null, keyHook = null; // séance en cours, et raccourci clavier de l'écran affiché
const fine = () => matchMedia('(pointer:fine)').matches;
const lineName = { h: 'Hiragana', k: 'Katakana', v: 'Voyage' };

// Pendant une séance, le reste de la page est hors d'atteinte du clavier et des lecteurs d'écran
const freeze = on => $$('.top, #nav, #view').forEach(x => { x.inert = on; });
function openStage(html, cls = '') { keyHook = null; const s = $('#stage'); s.className = cls; s.innerHTML = html; s.hidden = false; document.body.classList.add('locked'); freeze(true); s.tabIndex = -1; s.focus({ preventScroll: true }); }
let stageStop = null; // ce que le jeu en cours doit arrêter en partant
function closeStage() { stageStop?.(); stageStop = null; ses = null; synth?.cancel(); $('#stage').hidden = true; $('#stage').innerHTML = ''; document.body.classList.remove('locked'); freeze(false); render(); }
// Quitter en pleine leçon demande une confirmation : un second appui
A.quit = () => {
  if (ses && (ses.i > 1 || ses.check) && !ses.leaving) { const me = ses; me.leaving = true; toast(me.check ? 'Encore une fois pour quitter. Le contrôle ne rouvrira que demain.' : 'Encore une fois pour quitter. Vos réponses sont gardées, pas le tampon.'); setTimeout(() => { me.leaving = false; }, 3500); return; }
  closeStage();
};

/* ---------- Déroulé ---------- */
function startSession(o) {
  ses = { i: 0, ok: 0, ko: 0, combo: 0, best: 0, t0: Date.now(), fix: 0, row: 0, up: new Set(), errs: new Map(), ...o };
  ses.total = ses.steps.length;
  sfx.go();
  openStage(`<header class="st-top"><button class="round" data-a="quit" aria-label="Quitter la séance">${icon('close')}</button><div class="rail" role="progressbar" aria-label="Progression"><i></i>${railTrain}</div><span class="combo" aria-live="polite"></span></header><div class="st-main" id="q" tabindex="-1"></div><footer class="st-foot" id="foot" aria-live="polite"></footer>`, 'session l-' + (o.line || 'h'));
  mountStep();
}
function mountStep() {
  if (!ses) return;
  if (ses.i >= ses.steps.length) return openQuai() ? mountStep() : finish();
  const pct = (ses.i - (ses.quai || 0)) / (ses.steps.length - (ses.quai || 0)) * 100; // le quai de correction a sa propre barre
  $('#stage').classList.toggle('at-quai', !!ses.quai);
  $('#stage .rail').style.setProperty('--p', pct + '%'); $('#stage .rail').setAttribute('aria-valuenow', Math.round(pct));
  const q = $('#q'), step = ses.steps[ses.i];
  ses.locked = false; ses.enter = null; ses.given = ''; ses.hint = false; keyHook = null; $('#foot').innerHTML = ''; $('#foot').className = 'st-foot';
  q.className = 'st-main in t-' + step.t; q.scrollTop = 0; q.innerHTML = '';
  T[step.t](q, step);
  const tag = ses.fix ? 'Correction' : step.quai ? 'Quai de correction' : step.warm ? 'Échauffement' : step.redo ? 'On y revient' : '', slow = !tag && caution(step);
  if (tag) q.insertAdjacentHTML('afterbegin', `<p class="again">${icon('redo')}${tag}</p>`);
  if (slow) q.insertAdjacentHTML('afterbegin', `<p class="caution">${slow}</p>`);
  if (!q.contains(document.activeElement)) q.focus({ preventScroll: true }); // le clavier et le lecteur d'écran suivent la question
}
function next() { if (!ses) return; if (ses.stop && ses.errs.size >= ses.stop) ses.steps.length = ses.i + 1; ses.i++; ses.fix = 0; ses.trap = null; mountStep(); }
// Après une erreur : la même question revient, sans la solution. Au micro, on répète alors le modèle
A.fix = () => { if (!ses?.fix || !ses.locked) return; const s = ses.steps[ses.i]; if (s.t === 'speak' && micOK()) s.mode = 'repeat'; mountStep(); };
A.next = next;
const contBtn = (txt = 'Continuer') => { $('#foot').innerHTML = `<button class="btn big" data-a="next">${txt}</button>`; ses.enter = next; };

// La faute sifflée : Pon croise ses drapeaux, « Essaie encore ! » en grand, puis on corrige. Un appui ou Entrée suffit pour passer
function foul(short, then) {
  const d = document.createElement('div'), t0 = Date.now(), end = () => { if (!d.isConnected || Date.now() - t0 < 250) return; d.remove(); then(); };
  d.className = 'foul' + (short ? ' short' : ''); d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `${pon('foul')}<p class="foul-t">Essaie encore&nbsp;!</p><p class="foul-j"><span class="kn">もう いちど</span> ${phJa('もう いちど')}<small>mō ichido, « encore une fois »</small></p>`;
  d.addEventListener('click', end); $('#stage').append(d); sfx.foul(short); buzz(short ? 60 : [40, 50, 160]);
  if (ses) ses.enter = end;
  setTimeout(end, short ? 1000 : 1800);
}

// Garde la trace des fautes : dans le carnet, d'un jour à l'autre, et pour le quai de correction, en fin de séance.
// Une phrase ratée au micro va au quai mais pas au carnet : c'est peut-être le micro qui a mal entendu
const idOf = s => s.p ? 'p:' + s.p.id : s.w ? 'w:' + s.w.k : s.k ? 'k:' + s.k : '';
function note(step, ok, x, bad) {
  const ids = bad || [idOf(step)].filter(Boolean);
  if (ok) { if (step.t !== 'kwrite' && (step.t !== 'trace' || step.free)) ids.forEach(errOk); return; }
  ids.forEach(id => { if (step.t !== 'speak') errKo(id); ses.errs.set(id, { id, n: (ses.errs.get(id)?.n || 0) + 1, t: step.t, x }); });
  if (x) mixUp(step.k, x);
}

// Un élément ne devient « solide » (niveau 4) qu'en le produisant : le reconnaître parmi des réponses ne suffit plus à partir du niveau 3
const MAKE = ['pwrite', 'pread', 'speak', 'spell', 'order', 'trace', 'kwrite', 'rwrite', 'rorder'];
// Ce qui compte comme « retrouvé sans aide » : écrire, tracer sans modèle, construire. Le micro, trop variable selon l'appareil, n'y entre pas
const RECALL = ['pwrite', 'pread', 'spell', 'order', 'trace', 'kwrite', 'rwrite', 'rorder', 'type', 'wtype', 'build', 'nbuild'];
const recall = s => RECALL.includes(s.t) && !(s.t === 'trace' && !s.free) || (s.t === 'speak' && s.mode === 'recall' && !s.self && micOK()); // dit de mémoire et reconnu par le micro
// La question ratée revient plus loin sous une forme à produire : on ne recopie pas la réponse qu'on vient de voir
const harder = s => {
  if (s.p && !s.p.kj && ['pmean', 'pjp', 'plisten'].includes(s.t)) return canWrite(s.p) ? { ...s, t: 'pwrite' } : s.p.tk?.length >= 3 ? { ...s, t: 'order' } : s;
  if (s.k && KANA[s.k] && ['read', 'find', 'listen'].includes(s.t)) return STROKES[s.k] ? { t: 'trace', k: s.k } : fine() ? { t: 'type', k: s.k } : s;
  return s;
};
const tooEasy = ({ t, p }) => !!p && S.ph[p.id]?.l >= 3 && (p.kj || canWrite(p)) && !MAKE.includes(t);

// Résultat d'une étape. msg : la bonne réponse ; memo : l'aide affichée après une erreur ; x : le kana répondu à la place ;
// right : la bonne réponse à mettre en face de la vôtre ; bad : les paires ratées.
// Une erreur se corrige avant d'avancer : sifflet, comparaison, puis la même question. Après trois échecs, on laisse passer.
function result(ok, { msg = '', memo = '', k, ph, voice, slow, x, right, bad } = {}) {
  if (!ses || ses.locked) return; ses.locked = true; keyHook = null;
  const step = ses.steps[ses.i], fails = ses.fix, one = k && !Array.isArray(k), again = !ok && !ses.test && !bad, last = again && fails + 1 >= (step.t === 'speak' ? 2 : 3);
  if (!step.redo && !fails) {
    const was = ph && S.ph[ph]?.l;
    for (const x of [].concat(k || [])) if (KANA[x]) { const l = lvl(x); record(S.kana, x, ok, recall(step)); if (lvl(x) > l) ses.up.add(x); }
    if (ph && !(ok ? ses.hint || tooEasy(step) : step.t === 'speak')) { // au micro, l'appareil a pu mal entendre : pas de baisse de niveau
      record(S.ph, ph, ok, recall(step)); if (S.ph[ph].l > was) ses.up.add(ph); } // avec un indice, l'élément ne monte pas de niveau
    ok ? ses.ok++ : ses.ko++; ses.row = ok ? 0 : ses.row + 1;
    if (recall(step)) { if (ses.check || ses.rev) { bump('ma'); if (ok && !ses.hint) bump('mo'); } if (ok && !ses.hint) { bump('re'); ses.re = (ses.re || 0) + 1; } } // la mémoire mesurée : ce qu'on produit des jours plus tard, sans aide
  }
  if (!fails && !(ok && ses.hint)) note(step, ok, x, bad);
  if (ok) { if (!fails) ses.combo++; ses.best = Math.max(ses.best, ses.combo); sfx.ok(); buzz(12); } else ses.combo = 0;
  if (again && !fails) { // la question revient trois exercices plus loin, ou à la fin du quai si on y est déjà
    if (step.quai) { if (step.quai < 2) ses.steps.push({ ...step, quai: 2 }); }
    else if (!step.redo && !step.u && step.t !== 'speak') { let at = ses.i + 4; while (['trace', 'kwrite'].includes(ses.steps[at]?.t)) at++; if (at <= ses.steps.length) ses.steps.splice(at, 0, { ...harder(step), redo: 1 }); }
  }
  if (again && !fails && ses.row >= 3 && !ses.calm) { ses.calm = true; ses.steps.splice(ses.i + 1, 0, { t: 'breath', E: [...ses.errs.values()].slice(-3) }); }
  if (again) { ses.fix++; ses.trap = x; }
  $('#stage .combo').textContent = ses.combo >= 3 ? `${ses.combo} d’affilée` : '';
  save();
  if (again) return foul(fails > 0, () => feedback(ok, { msg, memo, k, one, voice, x, right, again, last, fails }));
  if (!ok && ses.test) { sfx.ko(); buzz([30, 40, 30]); }
  feedback(ok, { msg, memo, k, ph, one, voice, slow, fails });
}
function feedback(ok, { msg, memo, k, ph, one, voice, slow, x, right, again, last, fails }) {
  if (voice) say(voice);
  const f = $('#foot'), sign = y => `<span class="kn">${y}</span> ${label(y)} ${phK(y)}`, mine = x ? sign(x) : again && ses.given; f.className = 'st-foot ' + (ok ? 'good' : 'bad');
  let cmp = '';
  if (mine) { cmp = `<div class="cmp"><div><small>Votre réponse</small>${mine}</div><div class="yes"><small>La bonne réponse</small>${one ? sign(k) : right || msg}</div></div>`; if (!right) msg = ''; }
  if (!ok && memo && one) msg = ''; // l'aide contient déjà la bonne réponse
  const word = ok ? fails ? 'Corrigé' : pick(['Exact', 'Bien vu', 'Parfait', 'C’est ça', 'Impeccable']) : last ? 'On y reviendra' : 'Pas tout à fait', redo = again && !last;
  f.innerHTML = `<div class="fb"><b>${icon(ok ? 'check' : 'close')}${word}</b>${cmp}${msg ? `<span>${msg}</span>` : ''}${!ok && memo && !ses.test ? `<p>${memo}</p>` : ''}</div><button class="btn" data-a="${redo ? 'fix' : 'next'}">${redo ? 'À moi de corriger' : 'Continuer'}</button>`;
  ses.enter = redo ? A.fix : next;
  if (ok && S.cfg.auto) { // on laisse le temps de lire, et la voix finir sa phrase
    const at = ses.i, me = ses, t0 = Date.now(), tick = () => { if (ses !== me || ses.i !== at) return; if (hasVoice() && synth.speaking && Date.now() - t0 < 6000) setTimeout(tick, 150); else next(); };
    setTimeout(tick, slow || ph ? 2200 : 1100);
  } else if (fine()) $('#foot .btn').focus({ preventScroll: true });
}
const memoOf = k => MEMO[k] ? `<b><span class="kn">${k}</span> = ${label(k)}</b>${phK(k) && " " + phK(k)}. ${bold(MEMO[k])}` : `<span class="kn">${k}</span> se lit « ${label(k)} » ${phK(k)}.`;

/* ---------- Choix multiples ---------- */
function choice(root, { ask, prompt, opts, cols = 2, cls = '', done }) {
  root.innerHTML = `<p class="ask">${ask}</p><div class="prompt ${cls}">${prompt}</div><div class="opts c${cols}">${opts.map((o, i) => `<button class="opt ${o.c || ''}" data-i="${i}">${fine() ? `<kbd>${i + 1}</kbd>` : ''}<span>${o.h}</span></button>`).join('')}</div>`;
  const pickOne = i => {
    if (ses?.locked || !opts[i]) return;
    const b = $$('.opt', root); b.forEach((x, j) => { x.disabled = true; if (opts[j].ok) x.classList.add('right'); }); if (!opts[i].ok) b[i].classList.add('wrong');
    if (ses && !opts[i].ok) ses.given = opts[i].h;
    done(!!opts[i].ok, opts[i]);
  };
  $('.opts', root).addEventListener('click', e => { const b = e.target.closest('.opt'); if (b) pickOne(+b.dataset.i); });
  keyHook = e => { const n = +e.key; if (n >= 1 && n <= opts.length) { keyHook = null; pickOne(n - 1); } };
}
// Mauvaises réponses plausibles : les sosies d'abord, puis les kana déjà vus
function foils(k, n) {
  const me = KANA[k], pool = Object.values(KANA).filter(x => x.s === me.s && x.r !== me.r && x.k.length === k.length), ok = new Set(pool.map(x => x.k));
  const list = [...(ses?.trap ? [ses.trap] : []), ...sample(twinsOf(k), 2), ...shuffle(pool.filter(x => S.kana[x.k] || x.st === me.st).map(x => x.k)), ...shuffle(pool.filter(x => x.row.length === 1 && 'akstnhmyrw'.includes(x.row) === 'akstnhmyrw'.includes(me.row)).map(x => x.k)), ...shuffle(pool).map(x => x.k)].filter(x => ok.has(x));
  const out = [], seen = new Set();
  for (const x of list) { if (!seen.has(KANA[x].r)) { seen.add(KANA[x].r); out.push(x); } if (out.length === n) break; }
  return out;
}

/* ---------- Les étapes ---------- */
const T = {
  rule(q, { r, line }) {
    q.innerHTML = `<div class="rule"><p class="ask">À savoir</p><h2>${esc(r[0])}</h2><div class="rule-ex kn">${esc(r[1])}</div>${exPh(r[1])}<p class="lead">${tx(r[2])}</p></div>`; contBtn('Compris');
  },
  meet(q, { k }) {
    if (!S.kana[k]) { S.kana[k] = { l: 0, d: today(), ok: 0, ko: 0, up: 0 }; save(); }
    q.innerHTML = `<p class="ask">Nouveau kana</p><div class="meet"><div class="meet-g">${glyphSVG(k, { anim: true })}<button class="link" data-a="replay" data-x="${k}">${icon('redo')}Revoir le tracé</button></div><div class="meet-t"><div class="rom">${label(k)} ${phK(k)} ${sayBtn(k, 'lg')}</div>${sonOf(k)}<p class="memo">${bold(MEMO[k] || '')}</p></div></div>`;
    say(k); contBtn();
  },
  grid(q, { ks }) {
    ks.forEach(k => { if (!S.kana[k]) S.kana[k] = { l: 0, d: today(), ok: 0, ko: 0, up: 0 }; }); save();
    q.innerHTML = `<p class="ask">${hasVoice() ? 'Touchez chaque kana pour l’entendre' : 'Parcourez la série une fois'}</p><div class="kgrid">${ks.map(k => `<button class="ktile" data-a="say" data-x="${k}"><span class="kn">${k}</span><small>${KANA[k].r}</small>${phK(k)}</button>`).join('')}</div>`; contBtn('C’est parti');
  },
  read(q, { k }) {
    choice(q, { ask: 'Quel est ce son ?', prompt: `<span class="kn huge">${k}</span>`, cols: 2, opts: shuffle([k, ...foils(k, 3)]).map(x => ({ h: KANA[x].r, ok: x === k, x })),
      done: (ok, o) => result(ok, { k, x: ok ? '' : o.x, voice: k, msg: `<span class="kn">${k}</span> = ${label(k)} ${phK(k)}`, memo: memoOf(k) + twinTip(k, o.x) }) });
  },
  find(q, { k }) {
    choice(q, { ask: `Trouvez le ${lineName[KANA[k].s].toLowerCase()}`, prompt: `<span class="rom huge">${label(k)}</span>${phK(k)}${sayBtn(k)}`, cols: 3, opts: shuffle([k, ...foils(k, 5)]).map(x => ({ h: x, c: 'kn', ok: x === k, x })),
      done: (ok, o) => result(ok, { k, x: ok ? '' : o.x, voice: k, msg: `${label(k)} = <span class="kn">${k}</span> ${phK(k)}`, memo: memoOf(k) + twinTip(k, o.x) }) });
  },
  listen(q, s) {
    if (!hasVoice()) return T.find(q, s); const { k } = s;
    choice(q, { ask: 'Qu’entendez-vous ?', prompt: `<button class="ear" data-a="say" data-x="${k}" aria-label="Réécouter">${icon('sound')}</button>`, cols: 3, opts: shuffle([k, ...foils(k, 5)]).map(x => ({ h: x, c: 'kn', ok: x === k, x })),
      done: (ok, o) => result(ok, { k, x: ok ? '' : o.x, msg: `<span class="kn">${k}</span> = ${label(k)} ${phK(k)}`, memo: memoOf(k) + twinTip(k, o.x) }) });
    setTimeout(() => say(k), 250);
  },
  type(q, { k }) {
    typed(q, { ask: 'Écrivez ce son au clavier', prompt: `<span class="kn huge">${k}</span>`, good: v => romajiOk(v, KANA[k].r), max: KANA[k].r.length + 1,
      done: (ok, v) => { const x = ok ? '' : Object.values(KANA).find(o => o.s === KANA[k].s && romajiOk(v, o.r))?.k || ''; result(ok, { k, x, voice: k, msg: `<span class="kn">${k}</span> = ${label(k)} ${phK(k)}`, memo: memoOf(k) + twinTip(k, x) }); } });
  },
  trace(q, { k, free }) {
    q.innerHTML = `<p class="ask">${free ? 'De mémoire : écrivez' : 'Suivez le modèle'} « ${label(k)} » ${phK(k)} ${sayBtn(k)}</p><div class="padbox"></div><button class="link" id="help">${icon('bulb')}${free ? 'Un coup de pouce' : 'Montrer le trait'}</button>`;
    const pad = tracePad($('.padbox', q), k, { guide: !free, onDone: ({ miss, strokes }) => { say(k); $('#help', q).style.visibility = 'hidden'; const ok = !free || miss <= strokes; result(ok, { k, slow: true, msg: miss === 0 ? `Tracé sans faute : <span class="kn">${k}</span> ${phK(k)}` : `<span class="kn">${k}</span> = ${label(k)} ${phK(k)}`, memo: memoOf(k) }); } });
    $('#help', q).onclick = () => pad.hint();
  },
  pairs(q, { ks, ph: phs }) {
    phs &&= phs.filter((p, i) => !phs.slice(0, i).some(o => near(o, p)));
    const L = phs ? phs.map(p => ({ id: p.id, a: p.c || p.k, b: p.fr, v: p.v, r: p.c ? '' : p.r })) : ks.map(k => ({ id: k, a: k, b: label(k), v: k }));
    q.innerHTML = `<p class="ask">Reliez les paires</p><div class="pairs ${phs ? 'wide' : ''}"><div>${shuffle(L).map(x => `<button class="opt kn" data-s="a" data-k="${x.id}">${x.a}${phs && x.r && romOn(x) ? ph(x.r) : ''}</button>`).join('')}</div><div>${shuffle(L).map(x => `<button class="opt" data-s="b" data-k="${x.id}">${esc(x.b)}</button>`).join('')}</div></div>`;
    let sel = null, left = L.length, siffle = false; const bad = new Set(), p = phs ? 'p:' : 'k:';
    $('.pairs', q).addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return; if (b.dataset.s === 'a') say(L.find(x => x.id === b.dataset.k).v);
      if (!sel || sel.dataset.s === b.dataset.s) { sel?.classList.remove('sel'); sel = b; b.classList.add('sel'); sfx.tap(); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.k === b.dataset.k) { [a, b].forEach(x => { x.disabled = true; x.classList.add('right'); }); sfx.ok(); if (!--left) result(!bad.size, { slow: !!phs, k: phs ? undefined : bad.size ? [...bad] : ks, bad: [...bad].map(x => p + x), msg: bad.size ? `${bad.size} éléments confondus : ils reviendront au quai de correction.` : 'Sans une erreur' }); }
      else {
        const off = () => setTimeout(() => [a, b].forEach(x => x.classList.remove('wrong')), 600);
        bad.add(a.dataset.k).add(b.dataset.k); if (!phs) mixUp(a.dataset.k, b.dataset.k); [a, b].forEach(x => x.classList.add('wrong'));
        if (siffle) { sfx.ko(); off(); } else { siffle = true; foul(false, () => { ses.enter = null; off(); }); }
      }
    });
  },
  twin(q, { k, o }) {
    const t = TWINS.find(x => x[0].includes(k) && x[0].includes(o));
    choice(q, { ask: 'Attention, sosies !', prompt: `<span class="rom huge">${label(k)}</span>${phK(k)}`, cols: 2, opts: shuffle([k, o]).map(x => ({ h: x, c: 'kn vast', ok: x === k })), done: ok => result(ok, { k, x: ok ? '' : o, voice: k, slow: true, msg: `${label(k)} = <span class="kn">${k}</span> ${phK(k)}`, memo: t ? esc(t[1]) : memoOf(k) }) });
  },
  build(q, { w }) {
    const u = splitKana(w.k), extra = sample(Object.values(KANA).filter(x => x.s === w.s && !u.includes(x.k) && S.kana[x.k] && x.k.length === 1).map(x => x.k), u.length < 4 ? 3 : 2);
    tiles(q, { ask: 'Composez le mot', prompt: `<b class="mean">${esc(w.fr)}</b><span class="sub">${(S.cfg.romaji !== 'off' && !noAid()) || !hasVoice() ? `${w.r} ${ph(w.r)}` : ''} ${sayBtn(w.v)}</span>`, parts: u, extra, done: ok => result(ok, { k: u.filter(x => KANA[x]), voice: w.v, slow: true, msg: `<span class="kn">${w.k}</span> ${w.r} ${ph(w.r)}${w.hint ? ` · ${esc(w.hint)}` : ''}` }) });
  },
  wread(q, { w }) {
    const u = splitKana(w.k), alts = new Set([w.r]); let guard = 0; // variantes : on change un seul kana
    while (alts.size < 4 && guard++ < 80) { const i = Math.random() * u.length | 0; if (!KANA[u[i]]) continue; const f = foils(u[i], 4), v = [...u]; if (!f.length) continue; v[i] = pick(f); const r = romajiWord(v.join('')); if (plain(r) !== plain(w.r)) alts.add(r); }
    choice(q, { ask: 'Comment se lit ce mot ?', prompt: `<span class="kn word">${w.k}</span>`, cols: 1, opts: shuffle([...alts]).map(r => ({ h: r, ok: r === w.r })), done: ok => result(ok, { k: u.filter(x => KANA[x]), voice: w.v, slow: true, msg: `<b>${w.r}</b> ${ph(w.r)} ${esc(w.fr)}${w.hint ? ` (${esc(w.hint)})` : ''}` }) });
  },
  wtype(q, { w }) {
    typed(q, { ask: 'Lisez le mot, écrivez-le en lettres latines', prompt: `<span class="kn word">${w.k}</span>`, good: v => plain(v) === plain(w.r), max: 30, done: ok => result(ok, { k: splitKana(w.k).filter(x => KANA[x]), voice: w.v, slow: true, msg: `<b>${w.r}</b> ${ph(w.r)} ${esc(w.fr)}` }) });
  },
  pcard(q, { p }) {
    if (!S.ph[p.id]) { S.ph[p.id] = { l: 0, d: today(), ok: 0, ko: 0, up: 0 }; save(); }
    q.innerHTML = `<p class="ask">${p.id[0] === 'M' ? 'Nouveau mot' : 'Nouvelle expression'}</p><div class="pcard"><div class="kn phrase">${phraseHTML(p)}</div><p class="sub">${p.r} ${sayBtn(p.v, 'lg')}</p>${ph(p.r)}<h2>${esc(p.fr)}</h2>${p.jp === p.k.replace(/ /g, '') ? '' : `<p class="wr">Dans la vraie vie, cela s’écrit <span class="kn" lang="ja">${esc(p.jp)}</span></p>`}${slowBtn(p.v)}${p.note ? `<p class="memo">${tx(p.note)}</p>` : ''}${exBox(p)}</div>`; say(p.v); contBtn();
  },
  pmean(q, { p }) {
    choice(q, { ask: 'Que veut dire…', prompt: `<span class="kn phrase">${phraseHTML(p)}</span><span class="sub">${romOn(p) ? ph(p.r) : ''} ${sayBtn(p.v)}</span>`, cols: 1, opts: shuffle([p, ...pFoils(p)]).map(x => ({ h: esc(x.fr), ok: x === p })), done: ok => result(ok, { ph: p.id, voice: p.v, msg: `${esc(p.fr)} ${ph(p.r)}`, memo: p.note && tx(p.note) }) });
  },
  pjp(q, { p }) {
    choice(q, { ask: 'Comment dit-on…', prompt: `<b class="mean">${esc(p.fr)}</b>`, cols: 1, opts: shuffle([p, ...pFoils(p)]).map(x => ({ h: `<span class="kn">${phraseHTML(x)}</span>${romOn(x) ? ph(x.r) : ''}`, ok: x === p })), done: ok => result(ok, { ph: p.id, voice: p.v, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${ph(p.r)}`, memo: `${p.r}${p.note ? '. ' + tx(p.note) : ''}` }) });
  },
  plisten(q, s) {
    if (!hasVoice()) return T.pmean(q, s); const { p } = s;
    choice(q, { ask: 'Qu’avez-vous entendu ?', prompt: `<button class="ear" data-a="say" data-x="${esc(p.v)}" aria-label="Réécouter">${icon('sound')}</button>${slowBtn(p.v)}`, cols: 1, opts: shuffle([p, ...pFoils(p)]).map(x => ({ h: esc(x.fr), ok: x === p })), done: ok => result(ok, { ph: p.id, msg: `${esc(p.fr)} ${ph(p.r)}` }) });
    setTimeout(() => say(p.v), 250);
  },
  order(q, { p }) {
    tiles(q, { same: sameOrder, ask: 'Remettez la phrase dans l’ordre', prompt: `<b class="mean">${esc(p.fr)}</b>`, parts: p.tk, extra: [], wide: true, romaji: romOn(p), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${ph(p.r)}` }) });
  },
};
const twinTip = (k, o) => { const t = o && o !== k && TWINS.find(x => x[0].includes(k) && x[0].includes(o)); return t ? `<br>${esc(t[1])}` : ''; };
// Deux traductions qui partagent un sens ne vont jamais ensemble : les deux réponses seraient justes
const senses = x => x.sn || (x.sn = x.fr.toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,:!?]/).map(s => s.trim().replace(/^(l’|le |la |les |un |une |des |se |s’|être |avoir )/, '')).filter(Boolean));
const near = (a, b) => a.fr === b.fr || senses(a).some(s => senses(b).includes(s));
const pFoils = p => { const ok = x => x !== p && !near(x, p) && x.k !== p.k, u = unitById(p.u).items.filter(ok), fr = new Set(), seen = new Set(); return [...sample(u, 5), ...sample(PHRASES.filter(ok), 3)].filter(x => !fr.has(x.fr) && !seen.has(x.k) && fr.add(x.fr) && seen.add(x.k)).slice(0, 3); };
// En japonais, les blocs « nom + particule » peuvent changer de place tant que le verbe ferme la phrase
const blocks = tk => { const out = [[]]; tk.forEach(t => { out.at(-1).push(t); if (/^(は|を|に|で|が|へ|も|から|まで|きのう|あした|きょう|まいにち|いま|もう)$/.test(t)) out.push([]); }); return out.map(b => b.join(' ')).filter(Boolean); };
const sameOrder = (got, want) => { const a = blocks(got), b = blocks(want); return a.at(-1) === b.at(-1) && a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|'); };
// Les phrases longues se coupent entre les mots, jamais au milieu
GRAMMAR.flatMap(u => u.items).forEach(p => { if (/\?$/.test(p.fr)) { p.ask = '？'; p.v += '？'; } }); // une question sans か ne s'entend qu'à l'intonation
const phraseHTML = p => p.tk.map(t => `<span>${t}</span>`).join(' ') + (p.ask || '');
// Phrase d'exemple annotée : {kanji|lecture}, mots séparés par des espaces
const exRuby = a => a.split(' ').map(t => `<span>${t.replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>')}</span>`).join(' ');
const exKana = a => a.replace(/\{[^|}]+\|は\}/g, 'ハ').replace(/\{[^|}]+\|([^}]+)\}/g, '$1').replace(/[、。！？]/g, '');
const exText = a => a.replace(/\{([^|}]+)\|[^}]+\}/g, '$1').replace(/ /g, '');
const exBox = p => p.ex ? `<div class="exs"><p class="ask">En situation</p><p class="kn ex-j" lang="ja">${exRuby(p.ex[0])}</p>${ph(romajiPhrase(exKana(p.ex[0])))}<p class="ex-f">${esc(p.ex[1])} ${sayBtn(exText(p.ex[0]))}</p></div>` : '';

function typed(q, { ask, prompt, good, max, hint, done }) {
  q.innerHTML = `<p class="ask">${ask}</p><div class="prompt">${prompt}</div><form class="typed"><input id="ans" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" lang="en" aria-label="Votre réponse" placeholder="en lettres latines"><button class="btn">Valider</button></form><p class="aids">${hint ? `<button class="link" data-h="1">${icon('bulb')}Un indice</button>` : ''}<button class="link" data-h="0">Je ne sais pas</button></p>`;
  const i = $('#ans', q), end = ok => { i.disabled = true; i.classList.add(ok ? 'right' : 'wrong'); if (ses && !ok) ses.given = esc(i.value.trim()); done(ok, i.value); };
  i.focus({ preventScroll: true });
  i.addEventListener('input', () => { if (i.disabled || ses?.locked) return; if (good(i.value)) end(true); else if (i.value.trim().length > max) end(false); });
  $('.aids', q).addEventListener('click', e => { // bloqué ? un coup de pouce, ou la réponse
    const b = e.target.closest('[data-h]'); if (!b || i.disabled || ses?.locked) return;
    if (b.dataset.h === '1') { if (ses) ses.hint = true; b.outerHTML = `<span>Cela commence par ${hint}</span>`; i.focus({ preventScroll: true }); } else { i.value = ''; end(false); }
  });
  $('form', q).addEventListener('submit', e => { e.preventDefault(); if (i.value.trim() && !i.disabled) end(good(i.value)); });
}
function tiles(q, { ask, prompt, parts, extra, wide, romaji, same, done }) {
  const all = shuffle([...parts, ...extra]).map((t, i) => ({ t, i })), got = []; let over = false;
  q.innerHTML = `<p class="ask">${ask}</p><div class="prompt">${prompt}</div><div class="slots ${wide ? 'wide' : ''}"></div><div class="tiles ${wide ? 'wide' : ''}"></div>`;
  const tok = t => `${t}${romaji ? phJa(t) : ''}`;
  const draw = () => {
    $('.slots', q).innerHTML = parts.map((_, i) => got[i] ? `<button class="tile kn" data-r="${i}">${tok(got[i].t)}</button>` : '<span class="slot"></span>').join('');
    $('.tiles', q).innerHTML = all.map(x => `<button class="tile kn" data-i="${x.i}" ${got.includes(x) ? 'disabled' : ''}>${tok(x.t)}</button>`).join('');
  };
  q.onclick = e => {
    const b = e.target.closest('.tile'); if (!b || over) return; sfx.tap();
    if (b.dataset.r) got.splice(+b.dataset.r, 1); else if (got.length < parts.length) got.push(all[+b.dataset.i]);
    draw();
    if (got.length === parts.length) { over = true; const ok = got.every((g, i) => g.t === parts[i]) || !!same?.(got.map(g => g.t), parts); $('.slots', q).classList.add(ok ? 'right' : 'wrong'); if (ses && !ok) { const t = got.map(g => g.t).join(wide ? ' ' : ''); ses.given = `<span class="kn cut">${t}</span> ${phJa(t)}`; } done(ok); }
  };
  draw();
}
A.say = x => say(x);
A.slow = x => say(x, 0.55);
A.replay = (x, b) => { $('.glyph', b.closest('.meet, .kd')).outerHTML = glyphSVG(x, { anim: true }); say(x); };

/* ---------- Bilan ---------- */
function finish() {
  const s = ses, n = s.ok + s.ko, acc = n ? s.ok / n : 1, mins = Math.max(1, Math.round((Date.now() - s.t0) / 60000));
  const r = s.onEnd?.({ acc, n, s }) || {}; const xp = s.ok + (s.re || 0) * 2 + s.up.size * 3 + (r.bonus ?? 10); /* ce qu'on retrouve seul et ce qui progresse rapportent plus que ce qu'on reconnaît */ gainXp(xp); save();
  const won = newMedals(), hard = !s.test && r.next && acc < 0.6 && s.errs.size >= 3; // une leçon qui a résisté : on conseille de la reprendre avant d'avancer
  sfx.jingle(); ses = null;
  openStage(`<div class="end l-${s.line || 'h'}">${r.stamp ? `<div class="stamp-in">${stampSVG(r.stamp)}</div>` : pon(acc >= 0.7 ? 'joy' : 'ok')}<h1>${r.title || 'Terminus, bravo !'}</h1>${r.text ? `<p class="lead">${r.text}</p>` : ''}${r.note ? `<p class="prov-n">${r.note}</p>` : ''}
  ${hard ? '<p class="caution">Cette séance a résisté. Reprenez vos erreurs avant d’avancer : la suite sera plus facile.</p>' : ''}${medalsWon(won)}
  <div class="nums"><div><b>${Math.round(acc * 100)} %</b>justes du premier coup</div>${s.up.size ? `<div><b>${s.up.size}</b>${s.up.size > 1 ? 'éléments' : 'élément'} en progrès</div>` : ''}<div><b>+${xp}</b>points</div><div><b>${mins} min</b>de trajet</div></div>
  ${s.errs.size ? `<div class="missed"><p>${s.test ? 'À revoir' : 'Corrigé aujourd’hui, à confirmer un autre jour'} :</p>${errHTML([...s.errs.keys()], 'kana', 6)}<button class="link" data-a="errs-open">Ouvrir le carnet d’erreurs${icon('next')}</button></div>` : ''}
  <div class="end-btns">${hard ? '<button class="btn big" data-a="errs">Reprendre mes erreurs</button>' : ''}${r.next ? `<button class="btn ${hard ? 'ghost' : 'big'}" data-a="${r.next[0]}" data-x="${r.next[1]}">${r.next[2]}</button>` : ''}${r.alt && !hard ? `<button class="btn ghost" data-a="${r.alt[0]}" data-x="${r.alt[1]}">Rester sur cette ligne</button>` : ''}<button class="btn ghost" data-a="quit">Revenir</button></div></div>`, 'ending');
  navigator.storage?.persist?.().catch(() => {}); // demande au navigateur de ne pas effacer la progression
  if (r.stamp) setTimeout(() => { sfx.stamp(); buzz(40); }, 620);
}

/* ---------- Construire les séances ---------- */
const ORDER = [...STATIONS.map(s => s.id)];
const nextStation = line => STATIONS.find(s => s.line === line && !S.done[s.id]);
const stIdx = st => +st.id.slice(1) - 1;

function stationSteps(st) {
  const ks = st.kana, idx = stIdx(st), steps = st.rules.map(r => ({ t: 'rule', r })), key = fine() ? 'type' : 'read', make = k => fine() ? { t: 'type', k } : STROKES[k] ? { t: 'trace', k, free: 1 } : { t: 'read', k }; // retrouver le signe : au clavier, ou au doigt sans modèle
  const before = STATIONS.filter(s => s.line === st.line && stIdx(s) < idx).flatMap(s => s.kana).filter(k => S.kana[k]);
  const solo = ks.length && ks.every(k => MEMO[k]);
  if (solo) {
    ks.forEach((k, i) => { steps.push({ t: 'meet', k }, { t: 'trace', k }); if (i) steps.push({ t: i % 2 ? 'find' : 'read', k: i % 2 ? ks[i - 1] : pick(ks.slice(0, i)) }); });
    const q = shuffle(ks), at = i => q[i % q.length];
    steps.push({ t: 'pairs', ks }, { t: 'listen', k: at(0) }, { t: 'trace', k: at(1), free: 1 }, make(at(2)), { t: 'listen', k: at(3) }, { t: 'trace', k: at(4), free: 1 });
    const tw = ks.flatMap(k => twinsOf(k).filter(o => ks.includes(o) || S.kana[o]).map(o => [k, o]));
    sample(tw, 2).forEach(([k, o]) => steps.push({ t: 'twin', k, o }));
  } else if (ks.length) {
    steps.push({ t: 'grid', ks });
    sample(ks, Math.min(9, ks.length)).forEach((k, i) => steps.push(i % 2 ? make(k) : { t: ['find', 'listen'][i % 4 / 2], k }));
    steps.push({ t: 'pairs', ks: distinct(ks, 5) });
  }
  byWeak(before).slice(0, 3).forEach((k, i) => steps.push({ t: ['read', 'find', 'listen'][i], k }));
  const mine = WORDS.filter(w => w.s === st.line && w.n === idx), more = WORDS.filter(w => w.s === st.line && w.n < idx);
  const ws = [...sample(mine, ks.length ? 4 : 7), ...sample(more, 4)].slice(0, ks.length ? 4 : 8);
  ws.forEach((w, i) => steps.push({ t: ['build', 'wread', 'build', fine() ? 'wtype' : 'wread'][i % 4], w }));
  return steps;
}
// Kana aux sons tous différents (pour relier des paires sans ambiguïté)
const distinct = (ks, n) => { const seen = new Set(); return shuffle(ks).filter(k => !seen.has(KANA[k].r) && seen.add(KANA[k].r)).slice(0, n); };

function endStation(st, test, again) {
  return ({ acc }) => {
    if (!test && acc < STAMP_MIN && !S.done[st.id]) return notYet(st.city, 'station-go', st.id);
    if (test && acc < 0.85) return { title: 'Pas encore', text: `Il faut 85 % pour valider ${esc(st.city)} d’un coup. La leçon complète prend cinq minutes.`, bonus: 0, next: ['station-go', st.id, 'Faire la leçon'] };
    const first = stampDone(st.id, acc, test && !again);
    if (test) st.kana.forEach(k => { const e = S.kana[k]; if (!e || e.l < 2) S.kana[k] = { ok: 0, ko: 0, ...e, l: 2, d: today() + 2, up: today() }; });
    const nx = nextStation(st.line);
    return { stamp: st, title: stampTitle(st.id, st.city, first), text: esc(st.fact), note: stampNote(st.id), bonus: first ? 30 : 10, ...suite(nx !== st && nx) };
  };
}
function startStation(id) { const st = stationById(id); closeSheet(); startSession({ line: st.line, steps: [...warmUp(st), ...stationSteps(st)], onEnd: endStation(st) }); }
function testStation(id) {
  const st = stationById(id); closeSheet();
  const ks = shuffle(st.kana), steps = ks.length ? Array.from({ length: Math.max(8, Math.min(12, ks.length)) }, (_, i) => ({ t: i % 2 ? 'find' : 'read', k: ks[i % ks.length] })) : sample(WORDS.filter(w => w.s === st.line && w.n === 14), 8).map(w => ({ t: 'wread', w }));
  const again = S.tried[id] === today(); S.tried[id] = today(); save(); // au deuxième essai du jour, le tampon ne sera que provisoire
  startSession({ line: st.line, test: true, steps, onEnd: endStation(st, true, again) });
}
A['station-go'] = startStation; A['station-test'] = testStation;

function kanaStep(k, i) {
  const l = Math.max(0, lvl(k)), pool = l <= 1 ? ['read', 'find', 'listen'] : l <= 3 ? ['listen', 'type', 'find', 'write'] : ['write', 'type', 'listen'];
  let t = pool[i % pool.length]; if (t === 'type' && !fine()) t = 'write'; /* sur téléphone, on trace au doigt plutôt que de reconnaître */ if (t === 'write') return STROKES[k] ? { t: 'trace', k, free: 1 } : { t: 'find', k };
  return { t, k };
}
const byLate = a => shuffle(a).sort((x, y) => S.ph[x.id].d - S.ph[y.id].d || S.ph[x.id].l - S.ph[y.id].l); // le plus en retard d'abord
function startReview() {
  const due = byWeak(dueKana()).slice(0, 12), ph = byLate(duePh()).slice(0, 24 - due.length), ks = due.length + ph.length >= 8 ? due : uniq([...due, ...byWeak(seenKana())]).slice(0, 12);
  if (!ks.length && !ph.length) { toast('Faites d’abord une première gare, les révisions suivront.'); return; }
  const steps = ks.map(kanaStep), tw = ks.flatMap(k => twinsOf(k).filter(o => S.kana[o]).map(o => ({ t: 'twin', k, o })));
  steps.push(...sample(tw, 2), ...ph.map(reviewStep));
  const known = w => splitKana(w.k).every(u => u === 'ー' || S.kana[u]);
  steps.push(...sample(WORDS.filter(known), 2).map(w => ({ t: 'wread', w })));
  startSession({ line: KANA[ks[0]]?.s || 'v', rev: true, steps, onEnd: () => { const n = dueKana().length + duePh().length; return { title: n ? 'Révisions avancées' : 'Révisions terminées', text: 'Ce que vous savez bien reviendra plus tard, ce qui résiste reviendra demain.', bonus: 15, next: n ? ['review', '', `Encore ${n} à revoir`] : undefined }; } });
}
A.review = startReview;
function startSmart(s = 'h') {
  const pool = seenKana(s === 'b' ? undefined : s), of = st => pool.filter(k => kState(k) === st), due = k => S.kana[k].d <= today();
  const ks = uniq([...byWeak(of('weak')), ...byWeak(of('mid').filter(due)), ...of('mid').sort((a, b) => lvl(a) - lvl(b)), ...byWeak(of('got').filter(due))]).slice(0, 12);
  if (ks.length < 4) { const st = nextStation(s === 'k' ? 'k' : 'h') || nextStation('h') || nextStation('k'); if (st) { toast(pool.length ? 'Rien à retravailler : place aux signes suivants.' : 'On commence par les premiers signes.'); return startStation(st.id); } return toast('Tous ces signes sont acquis : passez aux mots et aux kanji.'); }
  const steps = ks.map(kanaStep), tw = ks.flatMap(k => twinsOf(k).filter(o => S.kana[o]).map(o => ({ t: 'twin', k, o })));
  steps.push(...sample(tw, 2));
  startSession({ line: KANA[ks[0]]?.s || 'h', steps, onEnd: () => ({ title: 'Entraînement terminé', text: 'Les barres ont bougé : regardez le tableau. Un signe vert n’a plus besoin de vous aujourd’hui.', bonus: 10 }) });
}
A.smart = startSmart;

function unitSteps(u) {
  const steps = [{ t: 'rule', r: u.memo }], it = u.items;
  it.forEach((p, i) => { steps.push({ t: 'pcard', p }); if (i % 2) steps.push({ t: i % 4 === 1 ? 'pmean' : 'pjp', p: it[i - 1] }); });
  steps.push({ t: 'pairs', ph: sample(it.filter(p => p.k.length < 16), 4) });
  const long = shuffle(it.filter(p => p.tk.length >= 3)), q = shuffle(it);
  q.slice(0, 6).forEach((p, i) => { steps.push({ t: i % 3 === 1 && canWrite(p) ? 'pwrite' : ['plisten', 'pjp', 'pmean'][i % 3], p }); /* au second tour, on écrit déjà */ if (i % 2 && long.length) steps.push({ t: 'order', p: long.pop() }); });
  q.slice(6, 9).concat(q).slice(0, 3).forEach((p, i) => steps.push({ t: 'speak', p, mode: i < 2 ? 'repeat' : 'recall' }));
  sample(it.filter(canWrite), 2).forEach(p => steps.push({ t: 'pwrite', p })); // pour finir, deux phrases à retrouver seul
  return steps;
}
