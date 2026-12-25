// L’arcade : sept jeux de kana et deux jeux de voyage.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches; // l'appareil demande moins de mouvement : les jeux ralentissent
const GAMES = [
  { id: 'kaiten', title: 'Kaiten sushi', jp: 'かいてんずし', desc: 'Attrapez l’assiette demandée avant qu’elle ne file. Le tapis accélère.', trains: 'Reconnaître vite', unit: 'pts' },
  { id: 'express', title: 'Tōkyō express', jp: 'とっきゅう', desc: '60 secondes : chaque kana lu fait avancer le train. Irez-vous jusqu’à Fukuoka ?', trains: 'Lire sans réfléchir', unit: 'km' },
  { id: 'karuta', title: 'Karuta contre Pon', jp: 'かるた', desc: 'Le vrai jeu de cartes japonais. Écoutez, et prenez la carte avant Pon.', trains: 'L’oreille', unit: 'cartes' },
  { id: 'sosies', title: 'Les sosies', jp: 'そっくり', desc: 'シ ou ツ ? ぬ ou め ? Quinze duels, et le détail qui les sépare.', trains: 'Ne plus confondre', unit: '/ 15' },
  { id: 'pinceau', title: 'Le pinceau', jp: 'ふで', desc: 'Huit kana à écrire de mémoire, dans le bon ordre. Pon vous note.', trains: 'Écrire', unit: '%' },
  { id: 'enseignes', title: 'Néons de Shinjuku', jp: 'ネオン', desc: 'Déchiffrez de vrais mots sur les enseignes. Vous en connaissez déjà plein.', trains: 'Lire des mots', unit: 'pts', line: 'k' },
  { id: 'memory', title: 'Les jumeaux', jp: 'ふたご', desc: 'Retournez les cartes et retrouvez les paires de même son.', trains: 'Associer', unit: 'coups', low: true },
  // Deux jeux hors kana, pour le voyage
  { id: 'caisse', title: 'À la caisse', jp: 'いくら', desc: 'On vous annonce un prix. Trouvez le bon montant en yens.', trains: 'Comprendre les nombres', unit: '/ 10' },
  { id: 'manieres', title: 'Ça se fait ?', jp: 'マナー', desc: 'Baguettes, trains, onsen : dix situations pour tester votre savoir-vivre.', trains: 'Les usages', unit: '/ 10' },
];
const BASE46 = { h: ROWS.slice(0, 10).flatMap(r => [...r[2]]), k: ROWS.slice(0, 10).flatMap(r => [...r[3]]) };

// Les kana en jeu, selon le réglage choisi en haut de l'arcade
function gamePool({ single = false, script = S.pool.s } = {}) {
  const ss = script === 'b' ? ['h', 'k'] : [script];
  return ss.flatMap(s => {
    let p = S.pool.q === 'all' ? Object.values(KANA).filter(x => x.s === s).map(x => x.k) : S.pool.q === 'base' ? BASE46[s] : seenKana(s);
    if (single) p = p.filter(k => k.length === 1 && STROKES[k]);
    return p.length >= 6 ? p : uniq([...p, ...BASE46[s].slice(0, 10)]);
  }).filter(k => !'をヲぢヂづヅ'.includes(k));
}
// Tirage qui insiste sur les kana fragiles, sans jamais répéter le précédent
let lastDraw; const draw = pool => { const c = byWeak(sample(pool.filter(k => k !== lastDraw), 4)); return lastDraw = c[0]; };

// Points d'un jeu : 3 par signe qui monte d'un niveau pendant la partie (une fois par jour au plus), plus 3 pour avoir joué.
// Le score sert au record ; ce sont les progrès qui font gagner des points et des grades.
let gUp = 0; const gameUp = () => Math.max(0, (dayLog(today()).up || 0) - gUp);
function openGame(id, body, title) {
  gUp = dayLog(today()).up || 0; const g = GAMES.find(x => x.id === id); stageStop?.(); stageStop = null; ses = null;
  openStage(`<header class="st-top"><button class="round" data-a="quit" aria-label="Quitter le jeu">${icon('close')}</button><h2>${title || g.title}</h2><div class="gstats" id="gs" aria-live="polite"></div></header><div class="gprog" id="gp" role="progressbar" aria-label="Progression de la partie" aria-valuemin="0" aria-valuemax="100" hidden><i></i></div><div class="g g-${id}" id="g">${body}</div>`, 'game');
  return $('#g');
}
// Barre sous le titre : x étapes faites sur n
const gProg = (x, n) => { const e = $('#gp'); if (!e || !n) return; const p = Math.max(0, Math.min(100, x / n * 100)); e.hidden = false; e.firstChild.style.width = p + '%'; e.setAttribute('aria-valuenow', Math.round(p)); e.setAttribute('aria-valuetext', `${Math.round(x)} sur ${n}`); };
const hearts = n => `<span class="hearts" aria-label="${n} vies">${[0, 1, 2].map(i => `<i class="${i < n ? '' : 'off'}"></i>`).join('')}</span>`;
function endGame(id, score, { text = '', xp = 0, title, mood, extra = '' } = {}) {
  stageStop?.(); stageStop = null;
  const g = GAMES.find(x => x.id === id) || { unit: '', title: '' }, old = S.best[id], rec = old === undefined || (g.low ? score < old : score > old);
  if (rec) S.best[id] = score; bump('g'); const up = gameUp(), pts = Math.min(45, up * 3 + (xp > 0 ? 3 : 0)); gainXp(pts); save(); sfx.jingle();
  openStage(`<div class="end">${pon(mood || (rec ? 'joy' : 'ok'))}<h1>${title || (rec && old !== undefined ? 'Nouveau record !' : 'Partie terminée')}</h1><p class="score"><b>${score}</b> ${g.unit}</p><p class="lead">${text}</p>${extra}
  <div class="nums"><div><b>${S.best[id]}</b>votre record</div><div><b>+${pts}</b>points${up ? ' · ' + plural(up, 'signe en progrès', 'signes en progrès') : ''}</div></div><div class="end-btns"><button class="btn big" data-a="game" data-x="${id}">${icon('redo')}Rejouer</button><button class="btn ghost" data-a="quit">Revenir</button></div></div>`, 'ending');
}
A.game = id => PLAY[id]();
A.pool = x => { const [k, v] = x.split(':'); S.pool[k] = v; save(); render(); };

const SUSHI = [['#ff8f6b', '#ffc4ad'], ['#d8394a', '#ef7d86'], ['#ffd04a', '#fff0b3'], ['#ff9f7a', '#fff'], ['#9ec7c9', '#dff0f0']];
const plateSVG = i => { const [a, b] = SUSHI[i % 5], p = ['#e5402b', '#1668d6', '#ffc629', '#203a78', '#12915c'][i % 5]; return `<svg viewBox="0 0 120 78" aria-hidden="true"><ellipse cx="60" cy="58" rx="56" ry="16" fill="${p}"/><ellipse cx="60" cy="54" rx="50" ry="13" fill="#fff"/><ellipse cx="60" cy="54" rx="43" ry="10" fill="none" stroke="${p}" stroke-width="2.5"/><rect x="26" y="32" width="68" height="24" rx="12" fill="#fdfaf2"/><path d="M22 36c2-18 18-22 38-22s36 4 38 22c-8 5-16-2-24 1s-16 4-26 0-18 4-26-1z" fill="${a}"/><path d="M36 20l8 15M54 16l7 20M73 17l5 18" stroke="${b}" stroke-width="4" stroke-linecap="round"/></svg>`; };

const PLAY = {
  /* ---------- Kaiten sushi ---------- */
  kaiten() {
    const pool = gamePool(), g = openGame('kaiten', `<div class="order"><div class="order-pon">${pon('ok')}</div><div class="bubble"><small>Un client demande</small><b id="want"></b></div></div><div class="belt" id="belt"></div><p class="tip">Touchez la bonne assiette.${fine() ? ' Espace pour réécouter.' : ''}</p>`), belt = $('#belt', g);
    let lives = 3, score = 0, combo = 0, speed = still ? 34 : 62, target, plates = [], raf, t0 = 0, n = 0, since = 0, dead = false;
    const gap = () => Math.max(112, Math.min(150, belt.clientWidth / 3.4));
    const stats = () => { $('#gs').innerHTML = `<b>${score}</b>${hearts(lives)}`; };
    const spawn = x => {
      const has = plates.some(p => p.k === target && !p.gone); since = has ? 0 : since + 1;
      const k = !has && (since >= 3 || Math.random() < 0.4) ? target : (() => { const tw = twinsOf(target).filter(t => pool.includes(t)); const c = Math.random() < 0.25 && tw.length ? pick(tw) : pick(pool); return c === target && has ? pick(pool.filter(z => z !== target)) : c; })();
      const el = document.createElement('button'); el.className = 'plate'; el.innerHTML = `${plateSVG(n++)}<span class="kn">${k}</span>`; belt.append(el);
      const p = { k, x, el }; el.addEventListener('pointerdown', e => { e.preventDefault(); grab(p); }); el.addEventListener('click', e => { if (e.detail === 0) grab(p); }); plates.push(p);
    };
    const ask = () => { const vis = plates.filter(p => !p.gone && p.x > belt.clientWidth * 0.5 && pool.includes(p.k)); target = vis.length && Math.random() < 0.6 ? pick(vis).k : draw(pool); since = 2; const w = $('#want'); w.textContent = label(target); w.classList.remove('flip'); void w.offsetWidth; w.classList.add('flip'); say(target); };
    const lose = () => { lives--; combo = 0; sfx.ko(); buzz(60); belt.classList.remove('shake'); void belt.offsetWidth; belt.classList.add('shake'); stats(); if (lives <= 0) { dead = true; setTimeout(() => belt.isConnected && endGame('kaiten', score, { xp: score / 8, text: score > 250 ? 'Le chef vous offre le dessert.' : 'Le tapis a gagné cette fois. Les kana ratés reviendront plus souvent.' }), 700); } };
    const grab = p => {
      if (p.gone || dead) return;
      if (KANA[p.k].r === KANA[target].r && (S.pool.s === 'b' || p.k === target)) { p.gone = true; p.el.classList.add('eaten'); combo++; score += 10 + Math.min(combo, 10); speed = Math.min(still ? 90 : 230, speed * 1.035); record(S.kana, p.k, true); sfx.ok(); buzz(10); setTimeout(() => p.el.remove(), 350); stats(); ask(); }
      else { p.gone = true; p.el.classList.add('no'); $('span', p.el).textContent = label(p.k); $('span', p.el).className = 'kn small'; record(S.kana, target, false); lose(); }
    };
    const loop = t => {
      const dt = Math.min(0.05, (t - t0) / 1000 || 0); t0 = t; if (!dead) {
        for (const p of plates) { p.x -= speed * dt; p.el.style.transform = `translateX(${p.x}px)`; }
        const out = plates.filter(p => p.x < -130); if (out.length) { plates = plates.filter(p => p.x >= -130); for (const p of out) { p.el.remove(); if (!p.gone && p.k === target && !dead) { record(S.kana, target, false); lose(); if (!dead) ask(); } } }
        const last = plates.length ? Math.max(...plates.map(p => p.x)) : belt.clientWidth * 0.15; if (last < belt.clientWidth + 10) spawn(last + gap());
      } raf = requestAnimationFrame(loop);
    };
    const key = e => { if (e.key === ' ') { e.preventDefault(); say(target); } }; addEventListener('keydown', key);
    stageStop = () => { cancelAnimationFrame(raf); removeEventListener('keydown', key); dead = true; };
    ask(); stats(); sfx.go(); raf = requestAnimationFrame(loop);
  },

  /* ---------- Tōkyō express ---------- */
  express() {
    const pool = gamePool(), stops = [[0, 'Tōkyō'], [29, 'Yokohama'], [84, 'Odawara'], [366, 'Nagoya'], [514, 'Kyōto'], [553, 'Ōsaka'], [894, 'Hiroshima'], [1175, 'Fukuoka']], kb = fine();
    const g = openGame('express', `<div class="track"><div class="hills"></div><div class="tr">${miniTrain}</div><div class="ballast"></div></div><div class="led"><span id="leg"></span><b id="km">0 km</b></div><div class="timer"><i id="tm"></i></div><div class="xk kn" id="xk"></div>${kb ? '<input id="xi" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Le son de ce kana" placeholder="tapez le son">' : '<div class="opts c2" id="xo"></div>'}<p class="tip" id="xt">${kb ? 'Pas besoin d’appuyer sur Entrée. Touche Tab pour passer.' : 'Touchez le bon son.'}</p>`);
    let km = 0, combo = 0, k, left = 60, ok = 0, over = false; const leg = () => { const i = stops.findIndex(s => s[0] > km); return i < 0 ? ['Fukuoka, terminus !', ''] : [stops[i - 1][1], stops[i][1]]; };
    const paint = () => { const [a, b] = leg(); $('#leg').textContent = b ? `${a} → ${b}` : a; $('#km').textContent = km + ' km'; $('#gs').innerHTML = combo >= 3 ? `<b>×${combo}</b>` : ''; $('.track', g).style.setProperty('--v', (3.2 - Math.min(combo, 12) * 0.22) + 's'); };
    const ask = () => { k = draw(pool); const x = $('#xk'); x.textContent = k; x.classList.remove('flip'); void x.offsetWidth; x.classList.add('flip'); if (kb) $('#xi').value = ''; else $('#xo').innerHTML = shuffle([k, ...foils(k, 3)]).map(o => `<button class="opt" data-k="${o}"><span>${KANA[o].r}</span></button>`).join(''); };
    const good = () => { const before = leg()[0]; combo++; ok++; km += 10 + Math.min(combo, 10) * 2; record(S.kana, k, true); tone(600 + Math.min(combo, 12) * 50, 0, 0.08); paint(); if (leg()[0] !== before) { sfx.go(); toast(`${leg()[0]} !`); } ask(); };
    const bad = () => { record(S.kana, k, false); combo = 0; sfx.ko(); $('#xt').innerHTML = `<span class="kn">${k}</span> se lit « ${label(k)} » ${phK(k)}`; paint(); ask(); };
    if (kb) { const i = $('#xi'); i.focus(); i.addEventListener('input', () => { if (over) return; const v = i.value.trim().toLowerCase(), r = KANA[k].r, all = [r, ...(ALT[r] || [])]; if (all.includes(v)) good(); else if (v && !all.some(a => a.startsWith(v))) bad(); }); i.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); bad(); } }); }
    else $('#xo').addEventListener('click', e => { const b = e.target.closest('.opt'); if (b && !over) b.dataset.k === k ? good() : bad(); });
    const iv = setInterval(() => { left -= 0.1; $('#tm').style.width = Math.max(0, left / 60 * 100) + '%'; if (left <= 0 && !over) { over = true; clearInterval(iv); const i = stops.filter(s => s[0] <= km).pop(); endGame('express', km, { xp: ok, text: `${plural(ok, 'kana lu', 'kana lus')} en une minute. ${i[0] ? `Vous avez atteint ${i[1]}, à environ ${i[0]} km de Tōkyō par le Shinkansen.` : 'Encore un peu d’élan et vous quittez Tōkyō.'}` }); } }, 100);
    stageStop = () => { clearInterval(iv); over = true; }; ask(); paint(); sfx.go();
  },

  /* ---------- Karuta ---------- */
  karuta(level) {
    if (level === undefined) {
      openGame('karuta', `<div class="pick"><div class="pick-pon">${pon('ok')}</div><h1>Pon vous défie</h1><p class="lead">Douze cartes sur le tatami. ${hasVoice() ? 'Un son est lu à voix haute' : 'Un son s’affiche'} : prenez la carte avant lui. Une carte touchée par erreur lui revient, c’est la faute « otetsuki ».</p><div class="opts c1">${[['Pon somnole', '8 secondes'], ['Pon est réveillé', '5 secondes'], ['Pon a bu trois matchas', '3 secondes']].map((l, i) => `<button class="opt" data-a="karuta" data-x="${i}"><span>${l[0]}</span><small>${l[1]}</small></button>`).join('')}</div></div>`); return;
    }
    const pool = gamePool(), cards = []; const seen = new Set(); for (const k of shuffle(byWeak(pool).slice(0, 30)).concat(shuffle(BASE46[S.pool.s === 'k' ? 'k' : 'h']))) { if (!seen.has(KANA[k].r) && cards.length < 12) { seen.add(KANA[k].r); cards.push(k); } }
    const time = [8, 5, 3][level], g = openGame('karuta', `<div class="kar-top"><div class="kar-me"><b id="me">0</b>vous</div><div class="kar-call"><span class="rom" id="call"></span><div class="timer"><i id="tm"></i></div></div><div class="kar-pon"><b id="him">0</b>Pon</div></div><div class="tatami">${cards.map((k, i) => `<button class="kcard" style="--r:${(i * 37 % 9) - 4}deg" data-k="${k}"><span class="kn">${k}</span></button>`).join('')}</div>`);
    let me = 0, him = 0, left = shuffle(cards), k, t, iv, locked = true;
    const turn = async () => {
      if (!left.length) { stageStop(); const win = me > him; return endGame('karuta', me, { mood: win ? 'sad' : 'joy', title: win ? 'Vous battez Pon !' : me === him ? 'Égalité' : 'Pon l’emporte', xp: me * 2 + (win ? 6 + level * 4 : 0), text: `${me} à ${him}. ${win && level < 2 ? 'Il réclame une revanche, en mieux réveillé.' : 'Au championnat du Japon, les joueurs réagissent à la première syllabe du poème.'}` }); }
      k = left.pop(); $('#call').textContent = hasVoice() ? '…' : label(k); say(k); t = time; locked = false;
    };
    const take = async (who, card) => { locked = true; $('#call').textContent = label(k); card.classList.add(who === 'me' ? 'mine' : 'his'); who === 'me' ? me++ : him++; $('#me').textContent = me; $('#him').textContent = him; await wait(750); if (g.isConnected) turn(); };
    const find = x => $$('.kcard', g).find(c => c.dataset.k === x);
    $('.tatami', g).addEventListener('pointerdown', e => { const c = e.target.closest('.kcard'); if (!c || locked || c.classList.contains('mine') || c.classList.contains('his')) return; if (c.dataset.k === k) { record(S.kana, k, true); sfx.ok(); take('me', c); } else { record(S.kana, k, false); sfx.ko(); c.classList.add('nope'); setTimeout(() => c.classList.remove('nope'), 600); take('him', find(k)); } });
    iv = setInterval(() => { if (locked) return; t -= 0.05; $('#tm').style.width = Math.max(0, t / time * 100) + '%'; if (t < time * 0.45 && hasVoice()) $('#call').textContent = label(k); if (t <= 0) { record(S.kana, k, false); sfx.ko(); take('him', find(k)); } }, 50);
    stageStop = () => clearInterval(iv); sfx.go(); setTimeout(() => g.isConnected && turn(), 900);
  },

  /* ---------- Les sosies ---------- */
  sosies() {
    const groups = TWINS.filter(t => S.pool.s === 'b' || KANA[t[0][0]].s === S.pool.s), g = openGame('sosies', ''); let i = 0, ok = 0; const t0 = Date.now(); let deck = [];
    const ask = () => {
      if (i === 15) return endGame('sosies', ok, { xp: ok * 1.5, text: `En ${Math.round((Date.now() - t0) / 1000)} secondes. ${ok >= 13 ? 'Plus personne ne vous trompera.' : 'Relisez les différences, puis retentez : ça vient vite.'}` });
      if (!deck.length) deck = shuffle(groups); const [chars, tip] = deck.pop(), k = byWeak([...chars])[0]; i++; $('#gs').innerHTML = `<b>${i}</b> / 15`; gProg(i, 15);
      choice(g, { ask: 'Lequel est…', prompt: `<span class="rom huge">${label(k)}</span>`, cols: Math.min(3, chars.length), opts: shuffle([...chars]).map(x => ({ h: x, c: 'kn vast', ok: x === k })), done: good => {
        record(S.kana, k, good); save(); say(k); if (good) { ok++; sfx.ok(); setTimeout(() => g.isConnected && ask(), 650); } else { sfx.ko(); g.insertAdjacentHTML('beforeend', `<div class="twintip"><p>${esc(tip)}</p><button class="btn">J’ai compris</button></div>`); $('.twintip .btn', g).onclick = ask; }
      } });
    }; ask();
  },

  /* ---------- Le pinceau ---------- */
  pinceau() {
    const list = byWeak(gamePool({ single: true })).slice(0, 8), g = openGame('pinceau', ''); let i = 0, clean = 0, total = 0; const marks = [];
    const ask = () => {
      if (i === list.length) { const s = Math.round(clean / total * 100); return endGame('pinceau', s, { xp: s / 4, title: s >= 90 ? 'Magnifique' : s >= 70 ? 'Belle main' : 'Continuez à tracer', text: s >= 90 ? 'Pon encadre votre page dans la salle d’attente.' : 'Le secret : toujours le même ordre, de haut en bas et de gauche à droite.', extra: `<div class="marks">${marks.map(m => `<div><span class="kn">${m[0]}</span><small class="${m[1] ? '' : 'top'}">${m[1] ? plural(m[1], 'essai raté', 'essais ratés') : 'sans faute'}</small></div>`).join('')}</div>` }); }
      const k = list[i++]; $('#gs').innerHTML = `<b>${i}</b> / ${list.length}`; gProg(i, list.length);
      g.innerHTML = `<p class="ask">${KANA[k].s === 'h' ? 'En hiragana' : 'En katakana'}</p><div class="prompt"><span class="rom huge">${label(k)}</span>${sayBtn(k)}</div><div class="padbox"></div><button class="link" id="help">${icon('bulb')}Montrer le trait</button>`;
      const pad = tracePad($('.padbox', g), k, { guide: false, onDone: async ({ miss, strokes }) => { total += strokes; clean += Math.max(0, strokes - miss); marks.push([k, miss]); record(S.kana, k, miss <= strokes); save(); sfx.ok(); say(k); await wait(900); if (g.isConnected) ask(); } });
      $('#help', g).onclick = () => pad.hint(); say(k);
    }; ask();
  },

  /* ---------- Néons de Shinjuku ---------- */
  enseignes() {
    const known = WORDS.filter(w => w.s === 'k' && splitKana(w.k).every(u => u === 'ー' || S.kana[u])), src = known.length >= 14 && S.pool.q === 'seen' ? known : WORDS.filter(w => w.s === 'k'), list = sample(src, 10), g = openGame('enseignes', ''); let i = 0, pts = 0, right = 0;
    const ask = () => {
      if (i === 10) return endGame('enseignes', pts, { xp: pts / 4, text: `${right} enseignes sur 10. ${right >= 8 ? 'Vous pouvez sortir seul à Shinjuku.' : 'Lisez à voix haute, lentement : le mot anglais finit par apparaître.'}` });
      const w = list[i++]; let aid = false; $('#gs').innerHTML = `<b>${pts}</b>`;
      choice(g, { ask: 'Que vend-on, que dit-on ici ?', cls: 'street', prompt: `<span class="neon n${i % 4}"><span class="kn">${w.k}</span></span><button class="link" id="aid">${icon('bulb')}Lire en lettres latines (−5 points)</button>`, cols: 2, opts: shuffle([w, ...sample(WORDS.filter(x => x.s === 'k' && x.fr !== w.fr), 3)]).map(x => ({ h: esc(x.fr), ok: x === w })), done: ok => {
        splitKana(w.k).filter(u => S.kana[u]).forEach(u => record(S.kana, u, ok || S.kana[u].l > 2)); save(); say(w.v); ok ? (pts += aid ? 5 : 10, right++, sfx.ok()) : sfx.ko();
        g.insertAdjacentHTML('beforeend', `<div class="twintip"><p><b>${w.r}</b> ${ph(w.r)} ${esc(w.fr)}${w.hint ? ` · ${esc(w.hint)}` : ''}</p><button class="btn">${i === 10 ? 'Voir le résultat' : 'Enseigne suivante'}</button></div>`); const b = $('.twintip .btn', g); b.onclick = ask; if (fine()) b.focus();
      } });
      $('#aid', g).onclick = e => { aid = true; e.currentTarget.outerHTML = `<span class="sub">${w.r} ${ph(w.r)}</span>`; };
    }; ask();
  },

  /* ---------- Les jumeaux ---------- */
  memory() {
    const both = S.pool.s === 'b', pool = gamePool({ script: both ? 'h' : S.pool.s }), ks = distinct(pool.filter(k => !both || k.length < 3), 6);
    const cards = shuffle(ks.flatMap(k => [[k, k, 'kn'], [k, both ? toKata(k) : KANA[k].r, both ? 'kn' : 'rom']])), g = openGame('memory', `<p class="ask">${both ? 'Un hiragana, un katakana, le même son' : 'Un kana, son écriture en lettres latines'}</p><div class="mem">${cards.map((c, i) => `<button class="mcard" data-i="${i}" aria-label="Carte ${i + 1}"><span class="face ${c[2]}">${c[1]}</span><span class="back">${motif('sakura')}</span></button>`).join('')}</div>`);
    let open = [], moves = 0, found = 0, busy = false; const st = () => { $('#gs').innerHTML = `<b>${moves}</b> coups`; gProg(found, ks.length); }; st();
    $('.mem', g).addEventListener('click', async e => {
      const b = e.target.closest('.mcard'); if (!b || busy || b.classList.contains('up')) return; b.classList.add('up'); const c = cards[+b.dataset.i]; say(c[0]); sfx.tap(); open.push([b, c]); if (open.length < 2) return;
      moves++; st(); busy = true; const [[b1, c1], [b2, c2]] = open; open = []; const ok = c1[0] === c2[0]; await wait(ok ? 350 : 950); if (!g.isConnected) return;
      if (ok) { b1.classList.add('won'); b2.classList.add('won'); record(S.kana, c1[0], true); if (both) record(S.kana, toKata(c1[0]), true); sfx.ok(); gProg(found + 1, ks.length); if (++found === ks.length) { await wait(700); if (g.isConnected) endGame('memory', moves, { xp: Math.max(6, 26 - moves), text: moves <= 9 ? 'Une mémoire d’éléphant.' : 'Six paires retrouvées. Dites les sons à voix haute, ça aide à les fixer.' }); } } else { b1.classList.remove('up'); b2.classList.remove('up'); } busy = false;
    });
  },

  /* ---------- À la caisse ---------- */
  caisse() {
    const g = openGame('caisse', '', 'À la caisse'); let i = 0, ok = 0;
    const ask = () => {
      if (i === 10) return endGame('caisse', ok, { xp: ok * 2, text: `${ok} prix compris sur 10. ${ok >= 8 ? 'Vous pouvez payer sans regarder l’écran.' : 'Repérez d’abord « sen » (mille) et « hyaku » (cent), le reste suit.'}` });
      const lv = i < 3 ? [1, 99, 10] : i < 7 ? [2, 98, 50] : [12, 180, 100], n = (lv[0] + (Math.random() * (lv[1] - lv[0]) | 0)) * lv[2]; i++; $('#gs').innerHTML = `<b>${i}</b> / 10`; gProg(i, 10);
      const near = new Set([n]); while (near.size < 4) { const v = n + pick([1, -1]) * pick([lv[2], lv[2] * 2, 100, 200, 1000]); if (v > 0) near.add(v); }
      const kn = numKana(n) + 'えん', yen = v => v.toLocaleString('fr-FR') + ' ¥';
      choice(g, { ask: 'Combien faut-il payer ?', cls: 'till', prompt: `${hasVoice() ? `<button class="ear" data-a="say" data-x="${n}円" aria-label="Réécouter">${icon('sound')}</button>` : ''}<span class="kn phrase">${kn}</span>`, cols: 2, opts: shuffle([...near]).map(v => ({ h: yen(v), ok: v === n })), done: good => { say(n + '円'); good ? (ok++, sfx.ok()) : sfx.ko(); g.insertAdjacentHTML('beforeend', `<div class="twintip"><p><b>${romajiWord(numKana(n).replace(/ /g, ''))} en</b> ${ph(romajiPhrase(numKana(n)) + ' en')} ${yen(n)}, environ ${(n / S.rate).toFixed(2).replace('.', ',')} €</p><button class="btn">Continuer</button></div>`); const b = $('.twintip .btn', g); b.onclick = ask; if (fine()) b.focus(); } });
      setTimeout(() => g.isConnected && say(n + '円'), 250);
    }; ask();
  },

  /* ---------- Ça se fait ? ---------- */
  manieres() {
    const list = sample(MANNERS, 10), g = openGame('manieres', '', 'Ça se fait ?'); let i = 0, ok = 0;
    const ask = () => {
      if (i === 10) return endGame('manieres', ok, { xp: ok * 1.5, text: ok >= 8 ? 'Vous ferez un invité parfait.' : 'Pas de panique : un « sumimasen » souriant rattrape presque tout.' });
      const [txt, good, why] = list[i++]; $('#gs').innerHTML = `<b>${i}</b> / 10`; gProg(i, 10);
      choice(g, { ask: 'Au Japon…', cls: 'situ', prompt: `<h2>${esc(txt)}</h2>`, cols: 2, opts: [{ h: 'Ça se fait', ok: !!good }, { h: 'À éviter', ok: !good }], done: r => { r ? (ok++, sfx.ok()) : sfx.ko(); g.insertAdjacentHTML('beforeend', `<div class="twintip"><p>${tx(why)}</p><button class="btn">Continuer</button></div>`); const b = $('.twintip .btn', g); b.onclick = ask; if (fine()) b.focus(); } });
    }; ask();
  },
};
A.karuta = x => PLAY.karuta(+x);

// Un nombre en hiragana, avec ses exceptions : 300 さんびゃく, 8000 はっせん…
function numKana(n) {
  const D = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'], out = [];
  const man = Math.floor(n / 10000), sen = Math.floor(n / 1000) % 10, hya = Math.floor(n / 100) % 10, ju = Math.floor(n / 10) % 10, u = n % 10;
  if (man) out.push((man >= 10 ? numKana(man) : D[man]) + 'まん');
  if (sen) out.push({ 1: 'せん', 3: 'さんぜん', 8: 'はっせん' }[sen] || D[sen] + 'せん');
  if (hya) out.push({ 1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく' }[hya] || D[hya] + 'ひゃく');
  if (ju) out.push((ju === 1 ? '' : D[ju]) + 'じゅう');
  if (u) out.push(D[u]);
  return out.join(' ');
}
