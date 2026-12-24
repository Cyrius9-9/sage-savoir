// Les exercices de l'alphabet : six façons de jouer avec le tableau des kana (ordre, rangées, voyelles, signes).
GAMES.push(
  { id: 'trous', abc: true, title: 'Le tableau à trous', desc: 'Cinq signes sont tombés du tableau. Remettez chacun dans sa case.', trains: 'Connaître le tableau', unit: '/ 20' },
  { id: 'ordre', abc: true, title: 'En file indienne', desc: 'Les signes attendent en désordre sur le quai. Faites-les monter dans l’ordre de l’alphabet.', trains: 'Réciter dans l’ordre', unit: 's', low: true },
  { id: 'tri', abc: true, title: 'L’aiguillage', desc: 'Un wagon arrive : envoyez-le sur la voie de sa voyelle. Ça accélère !', trains: 'Entendre la voyelle', unit: 'wagons' },
  { id: 'intrus', abc: true, title: 'L’intrus', desc: 'Trois signes vont ensemble, un seul n’a rien à faire là. Lequel ?', trains: 'Comprendre les familles', unit: '/ 10' },
  { id: 'bingo', abc: true, title: 'Bingo contre Pon', desc: 'Pon annonce un son : cochez le signe s’il est sur votre carte. Trois alignés et c’est gagné.', trains: 'Du son au signe', unit: 'pts' },
  { id: 'cache', abc: true, title: 'Le signe caché', desc: 'Les pétales s’envolent un par un. Plus vous devinez tôt, plus vous marquez.', trains: 'Reconnaître à demi-mot', unit: '/ 100' },
);

/* ---------- Les signes en jeu ---------- */
const VOWELS = ['a', 'i', 'ou', 'é', 'o'];
const ABC_ROWS = { 10: 2, 25: 5, 46: 10, 71: 15 };
const abcRows = () => ROWS.slice(0, ABC_ROWS[S.abc.q]);
const abcCols = () => S.abc.s === 'b' ? [2, 3] : [S.abc.s === 'k' ? 3 : 2];
// Une rangée sur cinq colonnes, avec ses cases vides (ya · you · yo). ん, sans voyelle, reste à part.
const fiveOf = (r, col) => { const c = [...r[col]]; return r[0] === 'y' ? [c[0], '', c[1], '', c[2]] : r[0] === 'w' ? [c[0], '', '', '', c[1]] : c; };
const distinctSound = k => k && !'をヲぢヂづヅ'.includes(k); // sans ceux qui se prononcent comme un autre
const abcPool = () => abcCols().flatMap(col => abcRows().flatMap(r => [...r[col]])).filter(distinctSound);
// Les réponses qui ne portent pas sur un son précis comptent pour l'objectif du jour, pas pour la mémoire du kana
const tally = ok => { bump('n'); if (ok) bump('ok'); };
A.abc = x => { const [k, v] = x.split(':'); S.abc[k] = v; save(); render(); };

Object.assign(PLAY, {
  /* ---------- Le tableau à trous ---------- */
  trous() {
    const rows = abcRows(), tall = Math.min(3, rows.length), g = openGame('trous', ''); let round = 0, good = 0, before = [];
    const play = () => {
      if (round === 4) return endGame('trous', good, { xp: good * 1.2, title: good === 20 ? 'Sans une erreur' : undefined, text: good >= 17 ? 'Le tableau n’a presque plus de secret pour vous.' : 'Chaque rangée suit toujours le même ordre : a, i, ou, é, o.' });
      round++;
      const col = pick(abcCols()), at = Math.random() * (rows.length - tall + 1) | 0, shown = rows.slice(at, at + tall), cells = shown.flatMap(r => fiveOf(r, col)), all = cells.filter(Boolean);
      const holes = [...byWeak(all.filter(k => !before.includes(k))), ...shuffle(all.filter(k => before.includes(k)))].slice(0, 5); before = holes;
      const extra = sample(rows.flatMap(r => fiveOf(r, col)).filter(k => k && !all.includes(k)), 2), missed = new Set(); let on, miss = 0;
      g.innerHTML = `<p class="ask">Touchez le signe qui va dans la case jaune <span class="qn">Tableau ${round} sur 4</span></p><div class="hol"><div class="hol-row hol-h"><i></i>${VOWELS.map(v => `<b>${v}</b>`).join('')}</div>${shown.map((r, y) => `<div class="hol-row"><i>${r[0] === 'a' ? '' : r[0]}</i>${cells.slice(y * 5, y * 5 + 5).map((k, x) => !k ? '<span></span>' : holes.includes(k) ? `<button class="hole" data-k="${k}" aria-label="Case vide, colonne ${VOWELS[x]}">?</button>` : `<div class="hcell"><span class="kn">${k}</span><small>${phon(KANA[k].r)}</small></div>`).join('')}</div>`).join('')}</div><div class="tiles">${shuffle([...holes, ...extra]).map(k => `<button class="tile kn" data-k="${k}">${k}</button>`).join('')}</div>`;
      const cell = k => $$('.hole', g).find(b => b.dataset.k === k), tile = k => $$('.tile', g).find(b => b.dataset.k === k);
      const aim = k => { on = k; miss = 0; $$('.hole', g).forEach(b => b.classList.toggle('on', b.dataset.k === k)); $$('.tile', g).forEach(b => b.classList.remove('tipped')); };
      const todo = cells.filter(k => holes.includes(k)); $('#gs').innerHTML = `<b>${good}</b> / 20`; gProg(good, 20); aim(todo[0]);
      $('.hol', g).onclick = e => { const b = e.target.closest('.hole'); if (b && !b.disabled) { sfx.tap(); aim(b.dataset.k); } };
      $('.tiles', g).onclick = async e => {
        const b = e.target.closest('.tile'); if (!b || !on) return; const k = on;
        if (b.dataset.k !== k) { miss++; missed.add(k); sfx.ko(); buzz(40); const c = cell(k); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); if (miss > 1) tile(k).classList.add('tipped'); return; }
        const c = cell(k), ok = !missed.has(k); c.disabled = true; c.classList.remove('on', 'shake'); c.classList.add(ok ? 'full' : 'late'); c.innerHTML = `<span class="kn">${k}</span><small>${phon(KANA[k].r)}</small>`; c.setAttribute('aria-label', k); b.disabled = true;
        record(S.kana, k, ok); if (ok) good++; save(); sfx.ok(); say(k); $('#gs').innerHTML = `<b>${good}</b> / 20`; gProg(good, 20);
        todo.splice(todo.indexOf(k), 1); if (todo.length) return aim(todo[0]); on = null; await wait(1300); if (c.isConnected) play();
      };
    };
    play(); sfx.go();
  },

  /* ---------- En file indienne ---------- */
  ordre() {
    const rows = abcRows(), g = openGame('ordre', ''), starts = rows.length < 3 ? [0, 0] : sample(Array.from({ length: rows.length - 1 }, (_, i) => i).filter(i => i !== 9), 2).sort((a, b) => a - b); let round = 0, errs = 0, from = Date.now(), spent = 0, live = true;
    const secs = () => Math.round((spent + (live ? Date.now() - from : 0)) / 1000) + errs * 3, clock = () => { const t = $('#gs'); if (t) t.innerHTML = `<b>${secs()}</b> s`; }, iv = setInterval(clock, 250); stageStop = () => clearInterval(iv);
    const play = () => {
      if (round === 2) { const s = secs(); return endGame('ordre', s, { xp: Math.max(8, 30 - errs * 2), text: errs ? `${plural(errs, 'erreur')}, soit ${errs * 3} secondes de pénalité. Récitez à voix haute en touchant.` : 'Sans une erreur : le train part à l’heure.' }); }
      const at = starts[round++], col = pick(abcCols()), ks = rows.slice(at, at + 2).flatMap(r => [...r[col]]); let i = 1, miss = 0; live = true; from = Date.now(); gProg(round - 1, 2);
      g.innerHTML = `<p class="ask">Dans l’ordre de l’alphabet, après <b class="kn">${ks[0]}</b> <span class="qn">Train ${round} sur 2</span></p><div class="file">${ks.map((k, n) => `<span class="${n ? '' : 'in'}">${n ? '' : `<b class="kn">${k}</b>`}</span>`).join('')}</div><div class="quai">${shuffle(ks.slice(1)).map((k, n) => `<button class="pax kn" data-k="${k}" style="--r:${(n * 47 % 15) - 7}deg;--y:${(n * 29 % 17) - 8}px">${k}</button>`).join('')}</div><p class="tip">Une erreur coûte trois secondes.</p>`;
      $('.quai', g).onclick = async e => {
        const b = e.target.closest('.pax'); if (!b || b.classList.contains('gone') || i >= ks.length) return;
        if (b.dataset.k !== ks[i]) { errs++; miss++; tally(false); sfx.ko(); buzz(40); clock(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); if (miss > 1) $$('.pax', g).find(x => x.dataset.k === ks[i] && !x.classList.contains('gone')).classList.add('tipped'); return; }
        tally(true); miss = 0; b.classList.remove('tipped'); b.classList.add('gone'); b.disabled = true; const s = $$('.file span', g)[i]; s.className = 'in'; s.innerHTML = `<b class="kn">${ks[i]}</b>`; tone(520 + i * 45, 0, 0.09); say(ks[i]); i++; gProg(round - 1 + (i - 1) / (ks.length - 1), 2);
        if (i === ks.length) { spent += Date.now() - from; live = false; clock(); save(); sfx.go(); $('.file', g).classList.add('off'); await wait(1200); if (b.isConnected) play(); }
      };
    };
    play(); clock(); sfx.go();
  },

  /* ---------- L'aiguillage ---------- */
  tri() {
    const pool = abcPool().filter(k => !'んン'.includes(k)), X = [10, 30, 50, 70, 90], line = x => `M50 0V34C50 64 ${x} 56 ${x} 100`;
    const g = openGame('tri', `<p class="ask">Sur quelle voie finit ce signe ?</p><div class="rails"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${X.map(x => `<path class="bed" d="${line(x)}"/>`).join('')}${X.map(x => `<path class="rl" d="${line(x)}"/>`).join('')}</svg><div class="wagon"><span class="kn" id="wk"></span></div></div><div class="voies">${VOWELS.map((v, i) => `<button class="voie" data-i="${i}"><b>${v}</b></button>`).join('')}</div><p class="tip" id="tt" aria-live="polite"></p>`);
    const wg = $('.wagon', g), tip = $('#tt', g), base = fine() ? 'Touches 1 à 5, ou un clic sur la voie.' : 'Touchez la voie avant que le wagon n’arrive à l’aiguillage.'; let k, T = 7, n = 0, lives = 3, locked = true, to, anim, over = false;
    const stats = () => { $('#gs').innerHTML = `<b>${n}</b>${hearts(lives)}`; gProg(n, Math.max(10, S.best.tri || 0)); }, want = () => 'aiueo'.indexOf(KANA[k].r.at(-1));
    const run = () => { anim?.cancel(); k = draw(pool); $('#wk').textContent = k; tip.textContent = base; $$('.voie', g).forEach(b => b.classList.remove('yes', 'no')); locked = false; anim = wg.animate([{ left: '50%', top: '-16%' }, { left: '50%', top: '30%' }], { duration: T * 1000, fill: 'forwards' }); to = setTimeout(() => go(-1), T * 1000); };
    const go = async i => {
      if (locked || over) return; locked = true; clearTimeout(to); const w = want(), ok = i === w, b = $$('.voie', g); record(S.kana, k, ok); save(); say(k);
      const top = wg.offsetTop / wg.parentElement.clientHeight * 100 + '%'; anim.cancel(); anim = wg.animate([{ left: '50%', top }, { left: '50%', top: '34%', offset: 0.3 }, { left: X[w] + '%', top: '84%', transform: 'scale(.72)' }], { duration: 480, fill: 'forwards', easing: 'ease-in' });
      b[w].classList.add('yes');
      if (ok) { n++; T = Math.max(still ? 4 : 1.9, T * 0.94); sfx.ok(); buzz(10); } else { lives--; if (i >= 0) b[i].classList.add('no'); sfx.ko(); buzz(60); }
      tip.innerHTML = `<span class="kn">${k}</span> ${ph(KANA[k].r)} voie « ${VOWELS[w]} »`; stats(); await wait(ok ? 750 : 1900); if (!g.isConnected || over) return;
      if (!lives) { over = true; return endGame('tri', n, { xp: n * 1.3, text: n >= 25 ? 'Pas un retard sur la ligne. Le chef de gare vous salue.' : 'La voyelle est le dernier son du signe. Dites-le à voix haute avant de choisir.' }); } run();
    };
    $('.voies', g).onclick = e => { const b = e.target.closest('.voie'); if (b) go(+b.dataset.i); };
    keyHook = e => { if (e.key >= '1' && e.key <= '5') go(e.key - 1); };
    stageStop = () => { over = true; clearTimeout(to); anim?.cancel(); }; stats(); sfx.go(); run();
  },

  /* ---------- L'intrus ---------- */
  intrus() {
    const rows = abcRows(), g = openGame('intrus', ''); let i = 0, good = 0, last = '';
    const rowOf = k => rows.find(r => [...r[2], ...r[3]].includes(k)), vowel = k => KANA[k].r.at(-1);
    const mix = () => { // trois signes d'une écriture, un de l'autre, sans autre point commun
      const col = pick([2, 3]), pool = rows.flatMap(r => fiveOf(r, col)).filter(k => distinctSound(k) && !'へヘりリ'.includes(k)); let four; const most = f => Math.max(...four.map(a => four.filter(b => f(a) === f(b)).length));
      do four = sample(pool, 4); while (most(rowOf) > 2 || most(vowel) > 2);
      const flip = k => col === 2 ? toKata(k) : toHira(k), odd = flip(four[3]), n = ['hiragana', 'katakana'];
      return { three: four.slice(0, 3), odd, why: `Trois ${n[col - 2]}, et un ${n[3 - col]} : <span class="kn">${odd}</span>` };
    };
    const family = () => {
      const col = pick(abcCols()), all = rows.map(r => [r, fiveOf(r, col).map(k => distinctSound(k) ? k : '')]), v = Math.random() * 5 | 0, inCol = all.map(([, c]) => c[v]).filter(Boolean);
      if (rows.length > 2 && Math.random() < 0.5) { const three = sample(inCol, 3), odd = pick(all.flatMap(([, c]) => c).filter(k => k && !inCol.includes(k))); return { three, odd, why: `${three.map(k => `<span class="kn">${k}</span>`).join(' ')} finissent par « ${VOWELS[v]} »` }; }
      const [r, c] = pick(all.filter(([, c]) => c.filter(Boolean).length > 2)), ks = c.filter(Boolean), odd = pick(all.filter(x => x[0] !== r).flatMap(x => x[1]).filter(Boolean));
      return { three: sample(ks, 3), odd, why: `Les trois autres sont de la même rangée ${phRow(ks)}` };
    };
    const ask = () => {
      if (i === 10) return endGame('intrus', good, { xp: good * 1.8, text: good >= 8 ? 'Vous voyez les familles au premier coup d’œil.' : 'Une famille, c’est une rangée du tableau (même début) ou une colonne (même voyelle).' });
      let q; do q = S.abc.s === 'b' && Math.random() < 0.4 ? mix() : family(); while (q.odd === last); last = q.odd; i++; $('#gs').innerHTML = `<b>${i}</b> / 10`; gProg(i, 10);
      choice(g, { ask: 'Trois signes vont ensemble. Touchez l’intrus.', prompt: pon('ok'), cls: 'who', opts: shuffle([...q.three, q.odd]).map(k => ({ h: k, c: 'kn vast', ok: k === q.odd })), done: ok => {
        tally(ok); save(); say(q.odd); if (ok) { good++; sfx.ok(); } else sfx.ko();
        g.insertAdjacentHTML('beforeend', `<div class="twintip"><p>${q.why}. <span class="kn">${q.odd}</span> se dit ${ph(KANA[q.odd].r)}</p><button class="btn">${i === 10 ? 'Voir le résultat' : 'Suivant'}</button></div>`);
        const b = $('.twintip .btn', g); b.onclick = ask; b.scrollIntoView({ block: 'nearest' }); if (fine()) b.focus({ preventScroll: true });
      } });
    }; ask(); sfx.go();
  },

  /* ---------- Bingo contre Pon ---------- */
  bingo() {
    const pool = distinct(abcPool(), 99), mine = sample(pool, 9), his = sample(pool, 9), got = new Set(), pon9 = new Set(), LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const g = openGame('bingo', `<div class="order bg-top"><div class="order-pon">${pon('ok')}</div><div class="bubble"><small>Pon annonce</small><b id="call"></b><span id="cph"></span></div><div class="bg-him"><small>Sa carte</small><div>${his.map(() => '<i></i>').join('')}</div></div></div><div class="bg-card">${mine.map((k, i) => `<button class="bgc kn" data-i="${i}">${k}</button>`).join('')}</div><button class="btn ghost big" id="none">Pas sur ma carte</button><p class="tip" id="bt" aria-live="polite">Trois signes alignés, dans n’importe quel sens.</p>`);
    let k, pts = 0, last, locked = true, win = 0; const near = () => gProg(Math.max(...LINES.map(l => l.filter(x => got.has(x)).length)), 3), line = s => LINES.find(l => l.every(i => s.has(i))), cell = i => $$('.bgc', g)[i], tip = h => { $('#bt').innerHTML = h; };
    const turn = () => {
      const a = mine.filter((x, i) => !got.has(i) && x !== last), b = his.filter((x, i) => !pon9.has(i) && x !== last && !got.has(mine.indexOf(x))); k = last = pick(b.length && (!a.length || Math.random() < 0.4) ? b : a);
      $('#call').textContent = label(k); $('#cph').innerHTML = phK(k) + sayBtn(k); $('#gs').innerHTML = `<b>${pts}</b>`; near(); $$('.bgc', g).forEach(x => x.classList.remove('no', 'was')); say(k); locked = false;
    };
    const answer = async i => {
      if (locked || got.has(i)) return; locked = true; const at = mine.indexOf(k), ok = i === at; record(S.kana, k, ok); save();
      if (ok) { pts += at < 0 ? 5 : 10; if (at >= 0) { got.add(at); cell(at).classList.add('got'); } sfx.stamp(); tip(at < 0 ? 'Bien vu, il n’y est pas.' : 'Coché !'); }
      else { if (i >= 0) cell(i).classList.add('no'); if (at >= 0) cell(at).classList.add('was'); sfx.ko(); tip(at < 0 ? `Il n’était pas sur votre carte : <span class="kn">${k}</span>` : `C’était <span class="kn">${k}</span>. Il peut encore revenir.`); }
      $('#gs').innerHTML = `<b>${pts}</b>`; near(); const h = his.indexOf(k); await wait(450); if (!g.isConnected) return; if (h >= 0) { pon9.add(h); $$('.bg-him i', g)[h].classList.add('got'); }
      const me = line(got), him = line(pon9); if (!me && !him) { await wait(ok ? 550 : 1500); return g.isConnected && turn(); }
      if (me) { me.forEach(x => cell(x).classList.add('line')); pts += 50; win = 1; sfx.go(); } else him.forEach(x => $$('.bg-him i', g)[x].classList.add('line')); $('#gs').innerHTML = `<b>${pts}</b>`; tip(me ? '<b>Bingo !</b>' : '<b>Pon crie bingo !</b>'); await wait(1600);
      if (g.isConnected) endGame('bingo', pts, { mood: win ? 'sad' : 'joy', title: win ? 'Bingo !' : 'Pon a été plus rapide', xp: pts / 5, text: win ? 'Trois signes alignés avant Pon. Il demande déjà sa revanche.' : 'Les cartes changent à chaque partie : la chance peut tourner.' });
    };
    $('.bg-card', g).onclick = e => { const b = e.target.closest('.bgc'); if (b) answer(+b.dataset.i); }; $('#none', g).onclick = () => answer(-1); sfx.go(); setTimeout(() => g.isConnected && turn(), 500);
  },

  /* ---------- Le signe caché ---------- */
  cache() {
    const list = byWeak(distinct(abcPool(), 99)).slice(0, 10), g = openGame('cache', ''); let i = 0, pts = 0, seen = 0, iv; stageStop = () => clearInterval(iv);
    const ask = () => {
      clearInterval(iv); if (i === list.length) return endGame('cache', pts, { xp: pts / 4, text: `${plural(seen, 'signe reconnu', 'signes reconnus')} sur 10. ${pts >= 65 ? 'Un bout de trait vous suffit.' : 'Cherchez le détail qui n’appartient qu’à un seul signe.'}` });
      const k = list[i++], leaves = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]); let left = 10; $('#gs').innerHTML = `<b>${pts}</b> pts`; gProg(i, list.length);
      choice(g, { ask: `Quel signe se cache ici ? <span class="qn">${i} sur 10</span>`, cls: 'veil', prompt: `<div class="veil-k">${glyphSVG(k)}<div>${leaves.map(() => `<i>${motif('sakura')}</i>`).join('')}</div></div><p class="bet"><b>10</b> points à prendre</p>`, opts: shuffle([k, ...foils(k, 3)]).map(x => ({ h: `${label(x)} ${phK(x)}`, ok: x === k })), done: async ok => {
        clearInterval(iv); $$('.veil i', g).forEach(x => x.classList.add('off')); record(S.kana, k, ok); save(); say(k); if (ok) { pts += left; seen++; sfx.ok(); } else sfx.ko(); $('.bet', g).innerHTML = ok ? `<b>+${left}</b> points` : `<span class="kn">${k}</span> se dit ${ph(KANA[k].r)}`; $('#gs').innerHTML = `<b>${pts}</b> pts`;
        const q = $('.veil', g); await wait(ok ? 1100 : 2300); if (q.isConnected) ask();
      } });
      const tiles = $$('.veil i', g); iv = setInterval(() => { if (!leaves.length) return clearInterval(iv); tiles[leaves.pop()].classList.add('off'); left--; $('.bet b', g).textContent = left; $('.bet', g).lastChild.textContent = ` ${left > 1 ? 'points' : 'point'} à prendre`; sfx.tap(); }, 1300);
    }; ask(); sfx.go();
  },
});

/* ---------- Vignettes et écran ---------- */
const mini = (k, c = '') => `<b class="mini-k kn ${c}">${k}</b>`;
const ABC_ART = {
  trous: () => `<span class="mini-grid">${mini('あ')}${mini('い')}${mini('?', 'q')}${mini('か')}${mini('?', 'q')}${mini('く')}</span>`,
  ordre: () => `${mini('さ')}${icon('next')}${mini('し')}${icon('next')}${mini('す')}`,
  tri: () => `<svg class="mini-rails" viewBox="0 0 200 128" aria-hidden="true">${[30, 100, 170].map(x => `<path d="M100 0V34C100 74 ${x} 60 ${x} 128"/>`).join('')}</svg>${mini('ね', 'car')}`,
  intrus: () => `${mini('ま')}${mini('み')}${mini('た', 'odd')}${mini('む')}`,
  bingo: () => `<span class="mini-grid">${mini('ぬ', 'on')}${mini('ら')}${mini('け')}${mini('ほ')}${mini('の', 'on')}${mini('へ')}${mini('る')}${mini('こ')}${mini('や', 'on')}</span>`,
  cache: () => `<span class="mini-veil">${glyphSVG('き')}${[0, 1, 2, 3].map(() => `<i>${motif('sakura')}</i>`).join('')}</span>`,
};
function vExercices() {
  const p = S.abc, o = (k, v, t) => `<button class="${String(p[k]) === v ? 'on' : ''}" aria-pressed="${String(p[k]) === v}" data-a="abc" data-x="${k}:${v}">${t}</button>`;
  const ends = c => ({ 10: ['あ', 'こ'], 25: ['あ', 'の'], 46: ['あ', 'ん'], 71: ['あ', 'ぽ'] })[p.q].map(k => c ? toKata(k) : k).join(' à '), range = p.s === 'b' ? `${ends(0)} et ${ends(1)}` : ends(p.s === 'k');
  return `<div class="abc-ex"><h2>S’exercer sur l’alphabet</h2><p>Choisissez vos signes, puis un jeu. Commencez par dix, et élargissez quand c’est facile.</p></div>
  <div class="pool"><div class="tog">${o('s', 'h', 'Hiragana')}${o('s', 'k', 'Katakana')}${o('s', 'b', 'Les deux')}</div><div class="tog">${o('q', '10', '10 signes')}${o('q', '25', '25 signes')}${o('q', '46', 'Les 46')}${o('q', '71', 'Les 71')}</div></div>
  <p class="hint">En jeu : de ${range}${+p.q === 71 ? ', avec les traits et le rond' : ''}. <a href="#kana/alphabet">Revoir le tableau</a></p>
  ${abcPanel()}
  <div class="gts">${GAMES.filter(x => x.abc).map(gameTile).join('')}</div>`;
}
function abcPanel() {
  const ks = abcPool(), sizes = ['10', '25', '46', '71'], nx = sizes[sizes.indexOf(String(S.abc.q)) + 1];
  const [c, msg] = kAdvice(ks, nx ? `Élargissez la sélection : <button class="link" data-a="abc" data-x="q:${nx}">passer à ${nx === '71' ? 'tous les signes' : nx + ' signes'}</button>.` : '');
  return `<section class="kpanel abc-sel"><div><div class="kstrip">${ks.map(k => `<span class="kchip kn">${k}${mBar(k)}</span>`).join('')}</div>${kLegend(c)}<p>${msg}</p></div><button class="btn" data-a="smart" data-x="${S.abc.s}">${icon('play')}Entraînement ciblé</button></section>`;
}
