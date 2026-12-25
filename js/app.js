// Les écrans : Accueil, Kana, Parler, Explorer, Carnet. Navigation par l'adresse (#kana/jeux).
const TABS = [['accueil', 'Accueil', 'home', 'えき'], ['kana', 'Kana', '', 'かな'], ['parler', 'Parler', 'talk', 'ことば'], ['explorer', 'Explorer', 'map', 'にほん'], ['carnet', 'Carnet', 'book', 'てちょう']];
const route = () => { const [a, b] = (location.hash.slice(1) || 'accueil').split('/'); return [TABS.some(t => t[0] === a) ? a : 'accueil', b]; };
const go = h => { location.hash = h; };
A.go = h => { closeSheet(); go(h); };

function applyTheme() { const t = S.cfg.theme, r = document.documentElement; t === 'auto' ? r.removeAttribute('data-theme') : r.setAttribute('data-theme', t); }
function paintNav() {
  const [cur] = route();
  $('#nav').innerHTML = TABS.map(([id, name, ic]) => `<a href="#${id}" ${id === cur ? 'aria-current="page"' : ''}>${ic ? icon(ic) : '<span class="ic kn">あ</span>'}<span>${name}</span></a>`).join('');
}
function paintChips() { const s = streak(); $('#chips').innerHTML = `<button class="chipx" data-a="go" data-x="carnet" aria-label="Série : ${plural(s, 'jour')}">${icon('flame')}<b>${s}</b></button><button class="chipx" data-a="go" data-x="carnet" aria-label="${S.xp} points">${icon('star')}<b>${S.xp}</b></button><button class="chipx" data-a="settings" aria-label="Réglages">${icon('gear')}</button>`; }
let lastView = '';
function render() {
  const [a, b] = route(), v = $('#view'), key = a + '/' + (b || ''), same = key === lastView, y = scrollY;
  paintNav(); paintChips(); v.className = 'v-' + a; v.innerHTML = VIEWS[a](b); lastView = key;
  document.title = (a === 'accueil' ? '' : TABS.find(t => t[0] === a)[1] + ' · ') + 'けんじゃのちえ · Sage Savoir';
  scrollTo(0, same ? y : 0); AFTER[a]?.(b);
}

// Panneau de gare : le titre de chaque écran, avec les « arrêts » voisins
function sign(id, sub) {
  const i = TABS.findIndex(t => t[0] === id), t = TABS[i], p = TABS[i - 1], n = TABS[i + 1];
  return `<header class="sign"><div class="sign-in"><h1>${t[1]}</h1><p class="kn" aria-hidden="true">${t[3]} ${phJa(t[3])}</p>${sub ? `<p class="sign-sub">${sub}</p>` : ''}</div><div class="sign-strip"><i></i></div><div class="sign-nb">${p ? `<a href="#${p[0]}">${icon('back')}${p[1]}</a>` : '<span></span>'}${n ? `<a href="#${n[0]}">${n[1]}${icon('next')}</a>` : '<span></span>'}</div></header>`;
}
const seg = (items, cur) => `<div class="seg" role="tablist">${items.map(([h, t]) => `<a role="tab" href="#${h}" aria-selected="${h === cur}">${t}</a>`).join('')}</div>`;
const stars = n => `<span class="stars" role="img" aria-label="${n} étoiles sur 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const row5 = [['parler', 'Voyage'], ['parler/mots', 'Mots'], ['parler/dialogues', 'Dialogues'], ['parler/grammaire', 'Grammaire'], ['parler/kanji', 'Kanji']];
const badge = (id, line) => `<span class="badge l-${line}"><b>${id[0]}</b>${id.slice(1)}</span>`;

/* ---------- Accueil ---------- */
// Les missions récompensent ce qui progresse, pas le temps passé : un élément ne monte qu'une fois par jour
// Le bilan qui compte : ce qu'on retrouve des jours plus tard, sans prononciation ni indice
function sansAide(def) {
  const L = n => Object.entries(S.days).filter(([t]) => +t > today() - n).reduce((a, [, d]) => [a[0] + (d.mo || 0), a[1] + (d.ma || 0)], [0, 0]), pc = ([o, a]) => a ? Math.round(o / a * 100) + ' %' : '–', nf = Object.values(S.nf);
  return `<section class="sans"><h2>Ce que vous savez sans aide</h2><p class="sub">Réponses écrites, tracées ou construites seul aux contrôles et aux révisions, des jours après la leçon, sans prononciation affichée : c’est ce qui vous restera au Japon.</p><dl><div><dt>Retrouvé seul, 7 derniers jours</dt><dd>${pc(L(7))}</dd></div><div><dt>Retrouvé seul, 30 derniers jours</dt><dd>${pc(L(30))}</dd></div><div><dt>Mots et phrases produits seul</dt><dd>${nSolid(false)}</dd></div><div><dt>Tampons confirmés</dt><dd>${def}</dd></div><div><dt>Phrases inédites comprises</dt><dd>${nf.length ? `${nf.filter(x => x === 1).length} sur ${nf.length}` : '–'}</dd></div><div><dt>Kanji lus seul</dt><dd>${nSolid(true)}</dd></div><div><dt>Phrases dites juste à l’oral</dt><dd>${oralSum()}</dd></div></dl></section>`;
}
const MISSIONS = [['up', 10, 'Faire monter 10 éléments d’un niveau'], ['re', 8, 'Écrire ou tracer 8 réponses sans aide'], ['st', 1, 'Obtenir un tampon'], ['up', 20, 'Faire monter 20 éléments d’un niveau'], ['re', 15, 'Écrire ou tracer 15 réponses sans aide'], ['xp', 60, 'Gagner 60 points'], ['re', 10, 'Écrire ou tracer 10 réponses sans aide']];
const missions = () => { const t = today(); return uniq([t, t + 2, t + 4].map(i => i % 7)).map(i => MISSIONS[i]); };
function hello() {
  const h = new Date().getHours(), n = S.name ? ' ' + esc(S.name) : '', [jp, fr] = h < 5 ? ['おやすみ', 'Bonne nuit'] : h < 11 ? ['おはよう', 'Bonjour'] : h < 18 ? ['こんにちは', 'Bonjour'] : ['こんばんは', 'Bonsoir'];
  const due = dueKana().length + duePh().length, s = streak(), d = daysToGo();
  const line = !seenKana().length ? 'Je suis Pon, vieux sage et chef de gare. On embarque pour les premiers hiragana ?' : due >= 5 ? `${due} éléments vous attendent sur le quai des révisions.` : d !== null && d > 0 && d < 400 ? `Départ pour le Japon dans ${plural(d, 'jour')}. Le prochain train est à quai.` : s > 1 ? `${s} jours de suite : la ligne est à l’heure !` : 'Le prochain train est à quai.';
  return [jp, fr + n, line];
}
const daysToGo = () => S.depart ? Math.round((new Date(S.depart + 'T12:00') - new Date(new Date().toDateString() + ' 12:00')) / 864e5) : null;
const VIEWS = {
  accueil() {
    const [jp, fr, line] = hello(), log = dayLog(), goal = S.cfg.goal, pct = Math.min(1, log.xp / goal), [main, more] = trains(), fresh = !Object.keys(S.done).length;
    const w = WORDS[(today() * 37) % WORDS.length], rec = Object.keys(S.done).slice(-4).reverse().map(id => stationById(id) || unitById(id)).filter(Boolean);
    const wk = Array.from({ length: 7 }, (_, i) => { const d = today() - 6 + i, l = dayLog(d); return `<li class="${l.xp >= goal ? 'full' : l.xp ? 'half' : ''}"><i></i>${'DLMMJVS'[(d + 4) % 7]}</li>`; }).join('');
    return `<section class="hero">${sceneSVG()}<div class="hero-in"><div class="hi"><p class="kn">${jp} ${phJa(jp)}</p><h1>${fr}</h1></div><div class="pon-say">${pon('ok')}<div class="bubble">${line}</div></div></div></section>
    <div class="wrap home"><section class="board" aria-label="Prochains départs"><header><span class="kn">しゅっぱつ ${phJa('しゅっぱつ')}</span><span>Prochains départs</span><time>${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</time></header>${main ? trainMain(main) : ''}${more.length ? `<details class="others"><summary>Choisir un autre départ</summary>${more.map(trainRow).join('')}</details>` : ''}</section>
    ${fresh ? '<p class="sub how">Chaque train est une leçon de quelques minutes. Réussie, elle vous donne un tampon. Quelques jours plus tard, un court contrôle de mémoire le rend définitif.</p>' : ''}
    ${fresh ? '' : `<section class="today"><div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="v ${pct ? '' : 'zero'}" cx="50" cy="50" r="42" pathLength="1"/></svg><div><b>${log.xp}</b>sur ${goal}</div></div><div class="today-t"><h2>${pct >= 1 ? 'Objectif du jour atteint' : 'Objectif du jour'}</h2><ul class="week" aria-label="Sept derniers jours">${wk}</ul></div>
      <ul class="miss">${missions().map(([f, n, t]) => { const v = Math.min(n, log[f] || 0); return `<li class="${v >= n ? 'ok' : ''}"><i>${v >= n ? icon('check') : ''}</i>${t}<span>${v}/${n}</span></li>`; }).join('')}</ul></section>`}
    ${fresh ? tripCard() + placeCard('h') : ''}
    <a class="wide-card w2 abc-link" href="#kana/alphabet"><span class="kn">あア</span><span><b>L’alphabet japonais</b>Tous les hiragana et katakana, avec la prononciation sous chaque signe.</span>${icon('next')}</a>
    ${fresh ? '' : `<section class="arc"><h2>Cinq minutes ? Jouez</h2><div class="arc-row">${GAMES.slice(0, 4).map(gameTile).join('')}</div><a class="link" href="#kana/jeux">Toute l’arcade${icon('next')}</a></section>
    <section class="word l-${w.s}"><p>Le mot du jour</p><div class="kn">${w.k}</div><p class="sub">${w.r} ${sayBtn(w.v)}</p>${ph(w.r)}<h2>${esc(w.fr)}</h2></section>`}
    ${nDone() >= 5 && today() - S.cop >= 30 ? `<button class="wide-card w2 full" data-a="export">${motif('sac')}<span><b>Mettez vos progrès à l’abri</b>Ils ne sont gardés que sur cet appareil. Une copie, un seul appui, une fois par mois.</span></button>` : ''}
    ${rec.length ? `<section class="rec"><h2>Derniers tampons</h2><div class="rec-row">${rec.map(s => stampSVG(s)).join('')}</div><a class="link" href="#carnet">Ouvrir le carnet${icon('next')}</a></section>` : `<section class="rec new"><h2>Votre carnet est vierge</h2><p>Au Japon, chaque gare a son tampon, et on les collectionne dans un petit carnet. Terminez une étape : le premier est pour vous.</p>${stampSVG(STATIONS[0], false)}</section>`}</div>`;
  },

  /* ---------- Kana ---------- */
  kana(sub = '') {
    const cur = 'kana' + (sub ? '/' + sub : ''), n = s => seenKana(s).length, tot = s => Object.values(KANA).filter(x => x.s === s).length;
    return sign('kana', `${n('h')} hiragana et ${n('k')} katakana déjà croisés`) + `<div class="wrap">${seg([['kana', 'Parcours'], ['kana/alphabet', 'Alphabet'], ['kana/exercices', 'Exercices'], ['kana/jeux', 'Arcade']], cur)}${({ jeux: vGames, alphabet: vAlphabet, exercices: vExercices }[sub] || vPath)(tot)}</div>`;
  },
  parler(sub = '') {
    if (TALK[sub]) return sign('parler', 'Des mots, des phrases, et de vraies conversations') + `<div class="wrap">${seg(row5, 'parler/' + sub)}${vUnits(sub)}</div>`;
    const dn = UNITS.filter(u => S.done[u.id]).length, nx = UNITS.find(u => !S.done[u.id]);
    return sign('parler', 'Les phrases qui servent vraiment sur place') + `<div class="wrap">${seg(row5, 'parler')}<div class="path l-v"><div class="path-h"><h2>Ligne Voyage</h2><p>${dn} sur ${UNITS.length}</p></div><ol>${UNITS.map(u => `<li class="${S.done[u.id] ? 'done' : u === nx ? 'next' : ''}"><button data-a="unit" data-x="${u.id}"><span class="node">${S.done[u.id] ? icon('check') : ''}</span>${badge(u.id, 'v')}<span class="st-n"><b>${esc(u.title)} ${lvTag(u.lv)}</b><small><span class="kn">${u.kana}</span> ${phJa(u.kana)}</small></span>${S.done[u.id] ? doneTag(u.id) : u === nx ? '<span class="pill">Prochain arrêt</span>' : ''}</button></li>`).join('')}</ol></div>
    <aside class="side">${recCls() ? `<button class="wide-card w1" data-a="oral">${motif('lanterne')}<span><b>Atelier d’oral</b>Dites à voix haute les phrases déjà apprises : l’appli écoute et vous corrige.</span></button>` : ''}<button class="wide-card w1" data-a="game" data-x="caisse">${motif('des')}<span><b>À la caisse ${lvTag(1)}</b>On vous annonce un prix : trouvez le bon montant en yens.${S.best.caisse !== undefined ? `<small>Record : ${S.best.caisse} sur 10</small>` : ''}</span></button>
    <a class="wide-card w2" href="#explorer/phrases">${motif('main')}<span><b>Phrases à montrer</b>En grand sur l’écran, quand les mots ne sortent pas.</span></a>
    ${phonHelp}<h2>Six idées pour tout comprendre</h2><div class="memos">${UNITS.filter((_, i) => [1, 3, 5, 6, 7, 9].includes(i)).map(u => `<details><summary>${esc(u.memo[0])}</summary><p class="kn">${esc(u.memo[1])}</p>${phJa(u.memo[1])}<p>${tx(u.memo[2])}</p></details>`).join('')}</div></aside></div>`;
  },
  explorer(sub = '') {
    const cur = 'explorer' + (sub ? '/' + sub : '');
    return sign('explorer', 'Le pays, les usages et votre départ') + `<div class="wrap">${seg([['explorer', 'Carte'], ['explorer/phrases', 'Phrases'], ['explorer/culture', 'Culture'], ['explorer/depart', 'Départ']], cur)}${({ phrases: vPhrases, culture: vCulture, depart: vTrip }[sub] || vMap)()}</div>`;
  },
  carnet(sub = '') {
    const tabs = seg([['carnet', 'Mes tampons'], ['carnet/erreurs', 'Mes erreurs']], 'carnet' + (sub ? '/' + sub : ''));
    if (sub) return sign('carnet', 'Ce qui vous résiste, pour y revenir') + `<div class="wrap">${tabs}${vErrors()}</div>`;
    const g = grade(), all = [...STATIONS, ...ALL_UNITS], got = all.filter(s => S.done[s.id]).length, def = all.filter(s => sealed(s.id)).length, ok = Object.values(S.days).reduce((a, d) => a + (d.ok || 0), 0), n = Object.values(S.days).reduce((a, d) => a + (d.n || 0), 0);
    const page = (t, l, c) => `<section class="page l-${c}"><h2>${t}</h2><div class="stamps">${l.map(s => `<button data-a="${'hk'.includes(c) ? 'station' : 'unit'}" data-x="${s.id}">${stampSVG(s, !!S.done[s.id])}</button>`).join('')}</div></section>`;
    const hard = seenKana().filter(k => S.kana[k].ko > 0).sort((a, b) => S.kana[b].ko / (S.kana[b].ok + 1) - S.kana[a].ko / (S.kana[a].ok + 1)).slice(0, 8);
    return sign('carnet', `${plural(got, 'tampon')} sur ${all.length}${got ? `, dont ${plural(def, 'définitif')}` : ''}`) + `<div class="wrap">${tabs}<section class="me">${pon('joy')}<div><label for="nm">Votre prénom</label><input id="nm" maxlength="20" value="${esc(S.name)}" placeholder="Comment vous appeler ?"><h2>${g.name}</h2><div class="bar"><i style="width:${g.next ? (S.xp - g.from) / (g.next[0] - g.from) * 100 : 100}%"></i></div><p class="sub">${g.next ? `Encore ${g.next[0] - S.xp} points avant « ${g.next[1]} »` : 'Le plus haut grade du réseau'}</p></div>
      <dl><div><dt>Série</dt><dd>${plural(streak(), 'jour')}</dd></div><div><dt>Points</dt><dd>${S.xp}</dd></div><div><dt>Réussite</dt><dd>${n ? Math.round(ok / n * 100) + ' %' : '–'}</dd></div><div><dt>Kana solides</dt><dd>${seenKana().filter(k => lvl(k) >= 3).length}</dd></div><div><dt>Mots et phrases</dt><dd>${ALL_ITEMS.filter(p => S.ph[p.id] && !p.kj).length}</dd></div><div><dt>Kanji</dt><dd>${KANJI.flatMap(u => u.items).filter(p => S.ph[p.id]).length}</dd></div></dl></section>
    ${sansAide(def)}${vMedals()}${lvReport()}
    ${hard.length ? `<section class="hard"><h2>Ceux qui vous résistent</h2><div>${hard.map(k => `<button class="chip kn" data-a="kana" data-x="${k}">${k}<small>${KANA[k].r}</small></button>`).join('')}</div></section>` : ''}
    ${page('Ligne Hiragana, de Wakkanai à Tōkyō', STATIONS.filter(s => s.line === 'h'), 'h')}${page('Ligne Katakana, de Yokohama à Naha', STATIONS.filter(s => s.line === 'k'), 'k')}${page('Ligne Voyage', UNITS, 'v')}${page('Les mots', THEMES, 'm')}${page('Les conversations', DIALOGUES, 'd')}${page('La grammaire', GRAMMAR, 'g')}${page('Les kanji', KANJI, 'j')}</div>`;
  },
};
const AFTER = {
  carnet(sub) { if (!sub) $('#nm').addEventListener('change', e => { S.name = e.target.value.trim(); save(); if (S.name) toast(`Enchanté, ${S.name}.`); }); },
  explorer(sub) { if (sub === 'depart') tripEvents(); if (sub === 'phrases') dicoEvents(); },
};

// Avancement par niveau : toutes les étapes de ce niveau, gares des kana comprises pour le A1
function lvReport() {
  const all = [...STATIONS.map(s => ({ id: s.id, lv: 1 })), ...ALL_UNITS];
  return `<section class="lvls"><h2>Vos niveaux</h2><p class="sub">Du A1 au B2, comme pour les langues européennes. Entre parenthèses, l’équivalent approximatif au test officiel de japonais. Couleur pleine : tampons définitifs. Couleur pâle : provisoires.</p><ul>${[1, 2, 3, 4].map(l => { const L = all.filter(u => u.lv === l), d = L.filter(u => S.done[u.id]).length, v = L.filter(u => sealed(u.id)).length, pc = n => L.length ? n / L.length * 100 : 0; return `<li>${lvTag(l)}<span><b>${NIV[l].t}</b> <small>(JLPT ${NIV[l].j})</small></span><span class="bar"><i style="width:${pc(v)}%"></i><i class="prov" style="width:${pc(d - v)}%"></i></span><small>${d} sur ${L.length}</small></li>`; }).join('')}</ul></section>`;
}

/* ---------- Kana : parcours, arcade, tableau ---------- */
function vPath() {
  const col = line => {
    const L = STATIONS.filter(s => s.line === line), nx = nextStation(line), dn = L.filter(s => S.done[s.id]).length;
    return `<div class="path l-${line}" data-line="${line}"><div class="path-h"><h2>Ligne ${lineName[line]}</h2><p>${dn} sur ${L.length}</p></div><ol>${L.map(s => `<li class="${S.done[s.id] ? 'done' : s === nx ? 'next' : ''}"><button data-a="station" data-x="${s.id}"><span class="node">${S.done[s.id] ? icon('check') : ''}</span>${badge(s.id, line)}<span class="st-n"><b>${esc(s.city)} ${lvTag(1)}</b><small>${s.kana.length ? `<span class="kn">${s.kana.slice(0, 6).join(' ')}${s.kana.length > 6 ? ' …' : ''}</span> ${phRow(s.kana.slice(0, 6))}` : `<span class="kn">きって おかあさん</span> ${phJa('きって おかあさん')}`}</small></span>${S.done[s.id] ? doneTag(s.id) : s === nx ? '<span class="pill">Prochain arrêt</span>' : ''}</button></li>`).join('')}</ol></div>`;
  };
  const due = dueKana().length;
  return `<div class="pathbar"><button class="wide-card w1" data-a="review">${motif('horloge')}<span><b>Révisions intelligentes</b>${due ? `${due} kana à revoir aujourd’hui, les plus fragiles d’abord.` : 'Rien d’urgent. Une séance pour entretenir ?'}</span></button><button class="wide-card w2" data-a="custom">${motif('boussole')}<span><b>Séance sur mesure</b>Choisissez vos gares et vos exercices.</span></button></div>
  <p class="hint">Les hiragana notent les mots japonais et la grammaire, les katakana surtout les mots venus d’ailleurs. Les kanji s’y ajoutent plus tard. Commencez par les hiragana, mais rien n’est verrouillé : montez où vous voulez.</p>${'hk'.split('').map(placeCard).join('')}<div class="paths">${col('h')}${col('k')}</div>`;
}
const gameTile = g => `<button class="gt gt-${g.id}" data-a="game" data-x="${g.id}"><span class="gt-art">${GART[g.id]()}</span><span class="gt-t"><b>${g.title} ${lvTag(g.lv || 1)}</b><span>${g.desc}</span><small>${S.best[g.id] !== undefined ? `Record : ${S.best[g.id]} ${g.unit}` : g.trains}</small></span></button>`;
const GART = {
  ...ABC_ART,
  kaiten: () => `<i class="mini-plate">${plateSVG(0)}<b class="kn">か</b></i><i class="mini-plate">${plateSVG(2)}<b class="kn">ね</b></i>`,
  express: () => miniTrain, karuta: () => ['は', 'つ', 'ゆ'].map(k => `<i class="mini-card kn">${k}</i>`).join(''), sosies: () => '<i class="duo kn">シ</i><i class="duo kn">ツ</i>',
  pinceau: () => glyphSVG('ふ'), enseignes: () => '<i class="neon n1"><b class="kn">ラーメン</b></i>', memory: () => `<i class="mini-card kn">の</i><i class="mini-card kn">ノ</i>`,
  caisse: () => `${motif('des')}<i class="yen-tag">850</i>`, manieres: () => motif('torii'),
};
function vGames() {
  const p = S.pool, o = (k, v, t) => `<button class="${p[k] === v ? 'on' : ''}" aria-pressed="${p[k] === v}" data-a="pool" data-x="${k}:${v}">${t}</button>`, few = p.q === 'seen' && seenKana(p.s === 'b' ? undefined : p.s).length < 10;
  return `<div class="pool"><div class="tog">${o('s', 'h', 'Hiragana')}${o('s', 'k', 'Katakana')}${o('s', 'b', 'Les deux')}</div><div class="tog">${o('q', 'seen', 'Ceux que je connais')}${o('q', 'base', 'Les 46 de base')}${o('q', 'all', 'Tous')}</div></div>${few ? '<p class="hint">Vous débutez : les jeux complètent avec les premières rangées. Parfait pour découvrir.</p>' : ''}<div class="gts">${GAMES.filter(g => !g.abc).map(gameTile).join('')}</div>`;
}
// L'alphabet : le signe et, dessous, comment le dire (pour les sons à deux signes, leur composition)
let chartS = 'h';
A.chart = x => { chartS = x; render(); };
// Le point sur les signes d'une écriture, avec le conseil et l'entraînement ciblé
function kPanel(s) {
  const ks = Object.values(KANA).filter(x => s === 'b' || x.s === s).map(x => x.k), [c, msg] = kAdvice(ks.filter(k => S.kana[k]).length ? ks.filter(k => S.kana[k]) : ks);
  return `<section class="kpanel"><div>${kLegend(kCount(ks))}<p>${msg}</p></div><button class="btn" data-a="smart" data-x="${s}">${icon('play')}Entraînement ciblé</button></section>`;
}
function vAlphabet() {
  const both = chartS === 'b', col = chartS === 'k' ? 3 : 2;
  const cell = k => {
    const r = KANA[k].r, ka = toKata(k), ex = k.length === 2 ? `<small class="ex kn">${k[0]}+${k[1]}</small>` : '';
    return `<button class="cell abc${'んン'.includes(k) ? ' solo' : ''} lv${Math.max(-1, both ? Math.min(lvl(k), lvl(ka)) : lvl(k))}" data-a="kana" data-x="${k}"><small class="lat">${'をヲ'.includes(k) ? 'wo' : r}</small><span class="kn">${k}${both && ka !== k ? `<i>${ka}</i>` : ''}</span><b>${phon(r)}</b>${ex}${both && ka !== k ? mBar(k, ka) : mBar(k)}</button>`;
  };
  const line = r => { return [...fiveOf(r, col), ...(r[0] === 'w' ? [r[col][2]] : [])].map(k => k ? cell(k) : '<span></span>').join(''); };
  const combos = COMBOS.flatMap(([, b]) => [...'ゃゅょ'].map(y => chartS === 'k' ? toKata(b + y) : b + y)), head = (l, c = '') => `<div class="chart chart-h ${c}" aria-hidden="true">${l.map(x => `<span>${x}</span>`).join('')}</div>`, V = VOWELS;
  const demo = chartS === 'k' ? 'カ' : 'か', tab = (v, t) => `<button class="${chartS === v ? 'on' : ''}" aria-pressed="${chartS === v}" data-a="chart" data-x="${v}">${t}</button>`;
  return `<div class="abc-top"><div><h2>L’alphabet japonais</h2><p>Un signe, un son. ${both ? 'À gauche le hiragana, à droite le katakana : deux écritures pour le même son.' : chartS === 'k' ? 'Les katakana notent surtout les mots venus d’ailleurs.' : 'Les hiragana notent les mots japonais et la grammaire.'}</p><div class="tog chart-t">${tab('h', 'Hiragana')}${tab('k', 'Katakana')}${tab('b', 'Les deux')}</div></div>
  <div class="abc-key">${cell(demo)}<ul><li><b>En coin</b> l’écriture en lettres latines</li><li><b>En dessous</b> comment le dire</li><li><b>La barre</b> où vous en êtes</li></ul></div></div>${kPanel(chartS)}
  <a class="wide-card w1 abc-go" href="#kana/exercices"><span><b>S’exercer sur l’alphabet</b>Six jeux rien que pour ce tableau : à trous, dans l’ordre, l’intrus, bingo…</span>${icon('next')}</a>
  <p class="hint">Touchez une case pour l’entendre, voir son tracé et son astuce. Plus elle est colorée, mieux vous la connaissez.</p>
  <div class="charts l-${both ? 'h' : chartS}"><section><h2>Les 46 sons de base</h2>${head(V)}<div class="chart">${ROWS.slice(0, 10).map(line).join('')}</div></section><section><h2>Avec deux traits ou un rond, le son change</h2>${head(V)}<div class="chart">${ROWS.slice(10).map(line).join('')}</div><h2>Deux signes, un seul son</h2>${head(['ya', 'you', 'yo'], 'c3')}<div class="chart c3">${combos.map(cell).join('')}</div>${chartS === 'h' ? '' : `<h2>Les sons venus d’ailleurs, en katakana</h2><div class="chart">${EXTRAS.map(x => cell(x[0])).join('')}</div>`}</section></div>`;
}

A.station = id => {
  const s = stationById(id), d = S.done[id];
  openSheet(`<div class="sh-st l-${s.line}"><div class="sh-top">${stampSVG(s, !!d)}<div><h2>${esc(s.city)} ${lvTag(1)}</h2><p><span class="kn">${s.kanji}</span> ${ph(s.city)}</p>${d ? stars(d.stars) + stampState(id) : ''}</div></div><p class="lead">${esc(s.fact)}</p>${s.kana.length ? `<div class="kgrid">${s.kana.map(k => `<button class="ktile lv${Math.max(-1, lvl(k))}" data-a="kana" data-x="${k}"><span class="kn">${k}</span><small>${KANA[k].r}</small>${phK(k)}${mBar(k)}</button>`).join('')}</div>` : `<div class="rules-l">${s.rules.map(r => `<p><b>${esc(r[0])}.</b> ${tx(r[2])}</p>`).join('')}</div>`}
  <div class="sh-btns">${canCheck(id) ? checkBtn(id) : ''}<button class="btn ${canCheck(id) ? 'ghost' : 'big'}" data-a="station-go" data-x="${id}">${icon('play')}${d ? 'Refaire le trajet' : 'Monter à bord'}</button>${d ? '' : `<button class="btn ghost" data-a="station-test" data-x="${id}">Je connais déjà : contrôle rapide</button>`}</div></div>`);
};
A.kana = k => {
  const x = KANA[k], e = S.kana[k], tw = TWINS.filter(t => t[0].includes(k)), ws = WORDS.filter(w => splitKana(w.k).includes(k)).slice(0, 4), other = x.s === 'h' ? toKata(k) : toHira(k), can = !!STROKES[k];
  openSheet(`<div class="kd l-${x.s}"><div class="kd-top"><div class="kd-g">${glyphSVG(k, { anim: true })}</div><div><div class="rom">${label(k)} ${phK(k)} ${sayBtn(k, 'lg')}</div>${sonOf(k)}${KANA[other] ? `<p class="sub">En ${x.s === 'h' ? 'katakana' : 'hiragana'} : <button class="chip kn" data-a="kana" data-x="${other}">${other}</button></p>` : ''}${e ? `<p class="sub">Niveau ${e.l} sur 6, ${e.ok} justes, ${plural(e.ko, 'erreur')}</p>` : ''}</div></div>
  ${can ? `<div class="sh-row"><button class="btn ghost" data-a="replay" data-x="${k}">${icon('redo')}Revoir le tracé</button><button class="btn" data-a="practice" data-x="${k}">${icon('pen')}M’entraîner</button></div>` : ''}${MEMO[k] ? `<p class="memo">${bold(MEMO[k])}</p>` : ''}${tw.map(t => `<p class="tw"><b>Sosies ${[...t[0]].join(' ')}</b>${esc(t[1])}</p>`).join('')}
  ${ws.length ? `<h3>Dans de vrais mots</h3><ul class="plist">${ws.map(w => `<li><div><span class="kn">${w.k}</span><small>${w.r}</small>${ph(w.r)}</div><span>${esc(w.fr)}</span>${sayBtn(w.v)}</li>`).join('')}</ul>` : ''}</div>`);
  say(k);
};
A.practice = k => { closeSheet(); startSession({ line: KANA[k].s, steps: [{ t: 'trace', k }, { t: 'trace', k }, { t: 'trace', k, free: 1 }, { t: 'trace', k, free: 1 }, { t: 'find', k }], onEnd: () => ({ title: `${k}, c’est dans la main`, bonus: 4 }) }); };

const KINDS = [['read', 'Lire'], ['find', 'Retrouver'], ['listen', 'Écouter'], ['trace', 'Écrire'], ['type', 'Taper'], ['words', 'Mots']];
A.custom = () => {
  const def = STATIONS.filter(s => s.kana.length && s.kana.some(k => S.kana[k])).slice(-3).map(s => s.id), on = new Set(def.length ? def : ['H01']);
  openSheet(`<form id="cust"><h2>Séance sur mesure</h2>${['h', 'k'].map(l => `<fieldset class="l-${l}"><legend>${lineName[l]}</legend>${STATIONS.filter(s => s.line === l && s.kana.length).map(s => `<label class="ck"><input type="checkbox" name="st" value="${s.id}" ${on.has(s.id) ? 'checked' : ''}><span class="kn">${s.kana.slice(0, 5).join('')}</span></label>`).join('')}</fieldset>`).join('')}<fieldset><legend>Exercices</legend>${KINDS.map(([v, t]) => `<label class="ck"><input type="checkbox" name="kd" value="${v}" ${v === 'type' && !fine() ? '' : 'checked'}><span>${t}</span></label>`).join('')}</fieldset><fieldset><legend>Durée</legend>${[[10, '10 questions'], [20, '20'], [40, '40']].map(([v, t], i) => `<label class="ck"><input type="radio" name="n" value="${v}" ${i === 1 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><button class="btn big">${icon('play')}Partir</button></form>`);
  $('#cust').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), sts = f.getAll('st'), kd = f.getAll('kd'), n = +f.get('n'); if (!sts.length || !kd.length) return toast('Cochez au moins une rangée et un exercice.');
    const ks = byWeak(sts.flatMap(i => stationById(i).kana)), ws = shuffle(WORDS.filter(w => splitKana(w.k).some(u => ks.includes(u)) && splitKana(w.k).every(u => u === 'ー' || ks.includes(u) || S.kana[u])));
    const steps = Array.from({ length: n }, (_, i) => { const k = ks[i % ks.length]; let t = kd[i % kd.length]; if (t === 'words') return ws.length ? { t: i % 4 < 2 ? 'build' : 'wread', w: ws.pop() } : { t: 'read', k }; return t === 'trace' ? (STROKES[k] ? { t, k, free: 1 } : { t: 'find', k }) : { t, k }; });
    closeSheet(); startSession({ line: stationById(sts[0]).line, steps, onEnd: () => ({ title: 'Séance terminée', bonus: n / 2 }) });
  };
};

/* ---------- Explorer ---------- */
function vMap() {
  const X = s => (s.lon - 128) * 32, Y = s => (46 - s.lat) * 40, pts = STATIONS.filter(s => s.id !== 'K15'), naha = stationById('K15');
  const h = pts.filter(s => s.line === 'h'), k = [h[h.length - 1], ...pts.filter(s => s.line === 'k')], line = (l, c) => `<polyline class="ln ${c}" points="${l.map(s => X(s).toFixed(0) + ',' + Y(s).toFixed(0)).join(' ')}"/>`;
  // Zone sensible au doigt : aussi grande que possible sans empiéter sur la gare voisine
  const hitR = s => Math.max(15, Math.min(24, ...pts.filter(o => o !== s).map(o => Math.hypot(X(o) - X(s), Y(o) - Y(s)) / 2))).toFixed(0);
  const dot = s => `<g class="mp l-${s.line} ${S.done[s.id] ? 'got' : ''}" data-a="station" data-x="${s.id}" tabindex="0" role="button" aria-label="${esc(s.city)}"><circle class="hit" cx="${X(s)}" cy="${Y(s)}" r="${hitR(s)}"/><circle cx="${X(s)}" cy="${Y(s)}" r="6"/></g>`;
  const LB = { H01: [12, 4], H03: [-12, 14, 'e'], H05: [-13, 6, 'e'], H06: [13, 0], H09: [-12, 4, 'e'], H10: [13, 5], H12: [13, 0], H15: [14, 4], K05: [-4, -13, 'm'], K06: [-12, -6, 'e'], K08: [4, 25, 'm'], K12: [-4, -14, 'm'], K13: [-11, -10, 'e'], K14: [-13, 12, 'e'], K03: [6, 21, 'm'] };
  const lb = pts.filter(s => LB[s.id]).map(s => { const [dx, dy, a] = LB[s.id]; return `<text x="${X(s) + dx}" y="${Y(s) + dy}" class="${a || ''}">${esc(s.city)}</text>`; }).join('');
  return `<div class="mapw"><div class="map"><svg viewBox="-12 0 632 640" aria-label="Carte du Japon et de vos deux lignes"><path class="land" d="${JAPAN.main}"/>${line(h, 'h')}${line(k, 'k')}${pts.map(dot).join('')}${lb}<g transform="translate(470 470)"><rect class="inset" width="140" height="150" rx="12"/><g transform="translate(70 -705)"><path class="land" d="${JAPAN.oki}"/><g class="mp l-k ${S.done.K15 ? 'got' : ''}" data-a="station" data-x="K15" tabindex="0" role="button" aria-label="Naha"><circle class="hit" cx="${X(naha)}" cy="${Y(naha)}" r="15"/><circle cx="${X(naha)}" cy="${Y(naha)}" r="6"/></g><text x="${X(naha) + 12}" y="${Y(naha) + 14}">Naha</text></g></g></svg></div>
  <div class="cities"><h2>Vos trente étapes</h2><p>Chaque gare de kana est une vraie ville. Touchez-en une pour la découvrir.</p><div class="clist">${STATIONS.map(s => `<button data-a="station" data-x="${s.id}" class="l-${s.line} ${S.done[s.id] ? 'got' : ''}">${motif(s.motif)}<span><b>${esc(s.city)}</b><small class="kn">${s.kanji}</small>${ph(s.city)}</span></button>`).join('')}</div></div></div>`;
}
const phonHelp = `<details class="phelp"><summary>Comment lire la prononciation ${ph('konnichiwa')}</summary><ul><li>Lisez-la à voix haute comme du français, un morceau après l’autre, tous de même force.</li><li><b>â, î, oû, ê, ô</b> : tenez la voyelle deux fois plus longtemps.</li><li><b>nn, mm</b> : on entend bien le n. Jamais « an » ni « on » du nez.</li><li><b>kk, pp, ss, tt</b>, de part et d’autre du tiret : marquez une courte pause avant.</li><li><b>h</b> se souffle, comme dans « hello ». <b>sh</b> se dit comme dans « sushi ».</li><li><b>déss, mass</b> : on écrit « desu », « masu », mais le u final ne s’entend presque pas.</li><li><b>r</b> est léger, entre le r roulé et le l.</li></ul></details>`;
function vPhrases() {
  return `<label class="dico" for="dico">${icon('find')}<input id="dico" type="search" autocomplete="off" placeholder="Chercher un mot : gare, eau, sumimasen…" aria-label="Chercher un mot ou une phrase"></label><div id="dico-r" aria-live="polite"></div><div id="phs"><p class="hint">Touchez une phrase pour l’afficher en grand et la montrer à votre interlocuteur.</p>${phonHelp}<div class="phs">${UNITS.map(u => `<details ${u.id === 'V10' || u.id === 'V05' ? 'open' : ''}><summary>${motif(u.motif)}${esc(u.title)}<small>${u.items.length}</small></summary><ul>${u.items.map(p => `<li><button data-a="show" data-x="${p.id}"><b>${esc(p.fr)}</b><span class="kn">${phraseHTML(p)}</span><small>${p.r}</small>${ph(p.r)}</button>${sayBtn(p.v)}</li>`).join('')}</ul></details>`).join('')}</div></div>`;
}
A.show = id => { const p = ITEM.get(id) || dico().find(x => x.id === id); openStage(`<div class="show"><button class="round" data-a="quit" aria-label="Fermer">${icon('close')}</button><p class="kn" lang="ja">${esc(p.jp)}</p><div><h2>${esc(p.kj ? p.wfr : p.fr)}</h2><p>${p.r}</p>${ph(p.r)}${sayBtn(p.v, 'lg')}</div></div>`, 'showing'); say(p.v); };
function vCulture() {
  const m = new Date().getMonth() + 1;
  return `<button class="wide-card w2 full" data-a="game" data-x="manieres">${motif('torii')}<span><b>Ça se fait ?</b>Dix situations du quotidien japonais. Baguettes, trains, onsen : testez votre savoir-vivre.${S.best.manieres !== undefined ? `<small>Record : ${S.best.manieres} sur 10</small>` : ''}</span></button>
  <h2>Une année au Japon</h2><ol class="year">${FESTIVALS.map(f => `<li class="${f[0] === m ? 'now' : ''}"><time>${new Date(2000, f[0] - 1, 1).toLocaleDateString('fr-FR', { month: 'long' })}</time><div><b>${f[1]}</b> <span class="kn">${f[2]}</span> ${phJa(f[2])}<p>${tx(f[3])}</p></div></li>`).join('')}</ol>`;
}
function vTrip() {
  const d = daysToGo(), all = [...PACKING, ...(S.extra.length ? [['Vos ajouts', S.extra]] : [])], total = all.flatMap(x => x[1]), done = total.filter(i => S.checks[i]).length;
  return `<div class="trip"><section class="count"><label for="dep">Date de départ</label><input id="dep" type="date" value="${esc(S.depart)}"><p>${d === null ? 'Indiquez une date, Pon fera le décompte.' : d > 0 ? `<b>${d}</b> ${d > 1 ? 'jours' : 'jour'} avant le Japon` : d === 0 ? '<b>C’est aujourd’hui</b> Bon voyage !' : '<b>Bon retour</b> Alors, c’était comment ?'}</p></section>
  <section class="yen"><h2>Yens et euros</h2><div class="yen-r"><label>Yens<input id="y" type="number" inputmode="decimal" value="1000" min="0"></label><span>=</span><label>Euros<input id="e" type="number" inputmode="decimal" min="0"></label></div><label class="rate">1 € = <input id="rt" type="number" inputmode="decimal" value="${+S.rate}" min="1" step="0.1"> ¥</label><p class="sub">Le taux n’est pas mis à jour tout seul : recopiez celui de votre banque.</p></section>
  <section class="pack"><h2>La valise <small>${done} sur ${total.length}</small></h2>${all.map(([t, l]) => `<h3>${t}</h3><ul>${l.map(i => `<li><label><input type="checkbox" data-c="${esc(i)}" ${S.checks[i] ? 'checked' : ''}><span>${esc(i)}</span></label>${S.extra.includes(i) ? `<button class="round sm" data-a="unpack" data-x="${esc(i)}" aria-label="Retirer ${esc(i)}">${icon('trash')}</button>` : ''}</li>`).join('')}</ul>`).join('')}<form id="addp"><input id="np" maxlength="60" placeholder="Ajouter un objet" aria-label="Ajouter un objet"><button class="btn">Ajouter</button></form></section></div>`;
}
A.unpack = x => { S.extra = S.extra.filter(i => i !== x); delete S.checks[x]; save(); render(); };
function tripEvents() {
  const y = $('#y'), e = $('#e'), r = $('#rt'), toE = () => { e.value = y.value === '' ? '' : (y.value / S.rate).toFixed(2); }; toE();
  y.oninput = toE; e.oninput = () => { y.value = e.value === '' ? '' : Math.round(e.value * S.rate); }; r.onchange = () => { if (+r.value > 0) { S.rate = +r.value; save(); toE(); } };
  $('#dep').onchange = ev => { S.depart = ev.target.value; save(); render(); };
  $('.pack').addEventListener('change', ev => { const c = ev.target.dataset.c; if (c !== undefined) { S.checks[c] = ev.target.checked; save(); render(); } });
  $('#addp').onsubmit = ev => { ev.preventDefault(); const v = $('#np').value.trim(); if (v && !S.extra.includes(v)) { S.extra.push(v); save(); render(); $('#np').focus(); } };
}

/* ---------- Réglages ---------- */
A.settings = () => {
  const c = S.cfg, sw = (k, t, h) => `<label class="sw"><span><b>${t}</b>${h ? `<small>${h}</small>` : ''}</span><input type="checkbox" data-k="${k}" ${c[k] ? 'checked' : ''}></label>`, sel = (k, t, o) => `<label class="sw"><span><b>${t}</b></span><select data-k="${k}">${o.map(([v, n]) => `<option value="${esc(v)}" ${String(c[k]) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  openSheet(`<div class="set"><h2>Réglages</h2>${sel('theme', 'Apparence', [['auto', 'Comme l’appareil'], ['light', 'Jour'], ['dark', 'Nuit']])}${sel('goal', 'Objectif par jour', [[30, 'Tranquille, 30 points'], [60, 'Régulier, 60 points'], [120, 'Intensif, 120 points'], [200, 'Immersion, 200 points']])}${sel('romaji', 'Prononciation des phrases', [['on', 'Toujours affichée'], ['fade', 'S’efface quand le mot est solide'], ['off', 'Masquée pendant les exercices']])}${sel('aid', 'Prononciation pendant les contrôles et les révisions', [['off', 'Masquée, montrée après la réponse'], ['on', 'Affichée aussi']])}${sw('sound', 'Sons et voix')}${sw('auto', 'Enchaîner après une bonne réponse', 'Sinon, on attend votre clic.')}
  ${voices.length ? `${sel('voice', 'Voix japonaise', [['', 'Automatique'], ...voices.map(v => [v.name, voiceName(v)])])}${sel('speed', 'Vitesse de la voix', [[0.6, 'Lente'], [0.9, 'Normale'], [1.1, 'Rapide']])}<button class="btn ghost" data-a="say" data-x="こんにちは、ポンです。">${icon('sound')}Essayer la voix</button>` : '<p class="memo">Aucune voix japonaise n’est installée sur cet appareil : les exercices d’écoute deviennent des exercices de lecture. Pour l’activer, ouvrez l’app dans Chrome ou Edge, ou sous Windows : Paramètres, Heure et langue, Voix, Ajouter des voix, Japonais.</p>'}
  ${recCls() ? `${sw('mic', 'Exercices au micro', 'Dire les phrases à voix haute. La voix est analysée par le service de votre navigateur ; l’application n’enregistre rien.')}` : ''}
  <h3>Votre progression</h3><p class="sub">Elle est enregistrée sur cet appareil uniquement. Pensez à faire une copie de temps en temps.</p><div class="sh-row"><button class="btn ghost" data-a="export">Enregistrer une copie</button><button class="btn ghost" data-a="import">Reprendre une copie</button><input id="imp" type="file" accept=".json,application/json" hidden></div><button class="link danger" data-a="reset">Tout effacer et recommencer</button>
  <p class="sub"><b lang="ja">けんじゃのちえ</b> se lit « Kenja no Chie » ${ph('kenja no chie')} : le savoir du sage. En kanji, les caractères que le japonais a empruntés au chinois, cela s’écrit 賢者の知恵.</p><p class="sub">Mots et kanji classés par niveau d’après les listes de Jonathan Waller (CC BY), reprises par open-anki-jlpt-decks (MIT). Vocabulaire contrôlé avec JMdict et kanji avec KANJIDIC2 (EDRDG, CC BY-SA 4.0). Phrases d’exemple et de grammaire : projet Tatoeba (CC BY 2.0 FR), écrites par des Japonais natifs ; quelques traductions françaises écrites ou corrigées pour l’application. Tracés des kana et des kanji : KanjiVG (CC BY-SA 3.0). Carte : Natural Earth. Polices : Zen Maru Gothic, Klee One, DotGothic16 et M PLUS Rounded 1c (OFL).</p></div>`);
  $('.set').onchange = e => { const k = e.target.dataset.k; if (k) { const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; S.cfg[k] = k === 'goal' || k === 'speed' ? +v : v; save(); applyTheme(); render(); if (k === 'voice' || k === 'speed') say('こんにちは'); } else if (e.target.id === 'imp') restore(e.target.files[0]); };
};
A.export = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `sage-savoir-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); S.cop = today(); save(); toast('Copie enregistrée dans vos téléchargements.'); if (!$('#sheet').open) render(); };
A.import = () => $('#imp').click();
let copy = null; // la copie choisie, en attente de confirmation
async function restore(f) {
  try { const d = JSON.parse(await f.text()); if (typeof d.xp !== 'number' || !d.kana || typeof d.kana !== 'object') throw 0; copy = merge(d); } catch { return toast('Ce fichier n’est pas une copie de Sage Savoir.'); }
  const sum = (t, s) => `<div class="cpy"><h3>${t}</h3><p>${plural(s.xp, 'point')}</p><p>${plural(Object.keys(s.done).length, 'tampon')}</p><p>${plural(Object.keys(s.kana).length + Object.keys(s.ph).length, 'élément vu', 'éléments vus')}</p></div>`;
  openSheet(`<div class="set"><h2>Remplacer votre progression ?</h2><p>La copie prendra la place de ce qui est enregistré sur cet appareil.</p><div class="cpys">${sum('Sur cet appareil', S)}${sum('Dans la copie', copy)}</div><div class="sh-btns"><button class="btn big" data-a="import-ok">Remplacer par la copie</button><button class="btn ghost" data-a="sheet-close">Garder la mienne</button></div></div>`);
}
A['import-ok'] = () => { if (!copy) return; keep('.avant', JSON.stringify(S)); S = copy; copy = null; save(); applyTheme(); closeSheet(); render(); toast('Progression retrouvée.'); };
A.reset = (x, b) => { if (b.dataset.sure) { S = merge({}); save(); applyTheme(); closeSheet(); go('accueil'); render(); } else { b.dataset.sure = 1; b.textContent = 'Toucher encore pour effacer définitivement'; } };
A['sheet-close'] = closeSheet;

/* ---------- Événements ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; A[b.dataset.a]?.(b.dataset.x, b); });
document.addEventListener('keydown', e => {
  if ($('#sheet').open) return;
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-a]')) { e.preventDefault(); return A[e.target.dataset.a](e.target.dataset.x); }
  if ($('#stage').hidden) return;
  if (e.key === 'Escape') return A.quit();
  if (e.key === 'Enter' && ses?.enter && !e.target.closest?.('button, form')) { e.preventDefault(); return ses.enter(); }
  if (!e.target.matches?.('input')) keyHook?.(e);
});
$('#sheet').addEventListener('click', e => { if (e.target === e.currentTarget) closeSheet(); });
addEventListener('hashchange', () => { if (!$('#stage').hidden) closeStage(); else { synth?.cancel(); render(); } });
applyTheme(); render(); markJa(document.body);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
