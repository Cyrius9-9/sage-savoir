// Le guide : quel train prendre maintenant, l'échauffement, les pauses quand ça coince, et les médailles.

/* ---------- Le prochain train ---------- */
// Une seule leçon conseillée, toutes lignes confondues : d'abord le niveau le plus bas, puis la ligne la moins avancée.
// Les hiragana passent devant ; chaque ligne s'ouvre quand ses bases sont là. Rien n'est verrouillé : on ne fait que conseiller.
const PATH = { h: { w: 0.3, on: () => true }, v: { w: 0.8, on: h => h >= 5 || S.trip }, k: { w: 0.6, on: h => h >= 12 }, m: { w: 1, on: h => h >= 10 }, g: { w: 0.8, on: h => h >= 15 }, d: { w: 1, on: h => h >= 15 }, j: { w: 1, on: (h, k) => h >= 15 && k >= 10 } };
const lineOf = l => 'hk'.includes(l) ? STATIONS.filter(s => s.line === l) : LINES[l];
const nextOf = l => lineOf(l).find(u => !S.done[u.id]);
function nextLesson() {
  const n = l => lineOf(l).filter(u => S.done[u.id]).length, h = n('h'), k = n('k');
  return Object.entries(PATH).filter(([, p]) => p.on(h, k)).map(([l, p]) => { const u = nextOf(l); if (!u) return null; const lv = u.lv || 1, same = lineOf(l).filter(x => (x.lv || 1) === lv); return { u, s: lv * 10 + same.filter(x => S.done[x.id]).length / same.length * p.w }; })
    .filter(Boolean).sort((a, b) => a.s - b.s)[0]?.u;
}
const LINE_NAME = { h: 'Hiragana', k: 'Katakana', v: 'Voyage', m: 'Mots', d: 'Dialogue', g: 'Grammaire', j: 'Kanji' };
const errsNow = () => errIds().filter(id => S.err[id].u !== today());
function lessonTrain(u, why) {
  const st = !!u.city, some = st ? 0 : seenIn(u);
  return { b: badge(u.id, u.line), dest: `${esc(u.city || u.title)} ${lvTag(u.lv)}`, info: st && u.kana.length && u.kana.every(k => MEMO[k]) ? '7 min' : '6 min', act: st ? 'station' : 'unit', go: st ? 'station-go' : 'unit-go', x: u.id, why,
    sub: st ? (u.kana.length ? `<span class="kn">${u.kana.slice(0, 5).join(' ')}</span> ${phRow(u.kana.slice(0, 5))}` : 'Petit っ et sons longs') : some ? `${LINE_NAME[u.line]} · ${some} vus sur ${u.items.length}` : `${LINE_NAME[u.line]} · <span class="kn">${u.kana}</span> ${exPh(u.kana)}` };
}
// Tout ce qui peut partir, dans l'ordre conseillé : ce qu'on est en train d'oublier passe avant la nouveauté
function trains() {
  const due = dueKana().length + duePh().length, e = errsNow().length, chk = toCheck(), r = (b, dest, sub, info, act, x, why) => ({ b: `<span class="badge l-r"><b>${b}</b></span>`, dest, sub, info, act, go: act, x, why });
  const late = due >= 60, rev = due && r('R', 'Révisions', due > 24 ? `24 pour cette séance, ${due} en attente` : `${due} à revoir aujourd’hui`, '5 min', 'review', '', late ? 'Beaucoup de révisions attendent : on les rattrape avant d’ajouter du neuf, sinon tout s’empile.' : 'C’est le moment : encore un peu et vous les oublieriez.');
  const err = e && r('!', 'Vos erreurs', `${plural(e, 'erreur')} à corriger`, '4 min', 'errs', '', 'Les reprendre maintenant évite de buter dessus plus loin.');
  const chq = chk.length && r('C', 'Contrôle', 'Vérifier de mémoire ' + plural(chk.length, 'leçon déjà faite', 'leçons déjà faites'), '2 min', 'check', chk[0].id, 'Huit questions sans aide, quelques jours après la leçon : si c’est resté, le tampon devient définitif.');
  const u = nextLesson(), les = u && lessonTrain(u, Object.keys(S.done).length ? 'Vous êtes à jour : place à la suite.' : 'Tout commence ici : cinq signes et leur son.');
  const d = hasVoice() && DIALOGUES.find(x => S.done[x.id] && !S.done[x.id].ear && S.done[x.id].d < today()), h = lineOf('h').every(x => S.done[x.id]), txt = h && TEXTS.find(x => !(S.best[x.id] >= 60) && (x.lv === 1 ? nDone('m') >= 3 : u?.lv >= x.lv)), lec = txt && r('L', 'Lecture', `${esc(txt.title)} ${lvTag(txt.lv)}`, '3 min', 'text', txt.id, 'Un petit texte entier, puis trois questions.'), ear = d ? r('É', 'À l’oreille', `${esc(d.title)}, sans texte`, '3 min', 'ear', d.id, 'Vous connaissez cette scène : la comprenez-vous sans la lire ?') : hasVoice() && S.tried.nf !== today() && nfReady().length >= 8 && r('É', 'À l’oreille', 'Huit phrases jamais entendues', '4 min', 'nf', '', 'Des phrases absentes des leçons, faites de mots que vous connaissez : comme en vrai.');
  const first = [due >= 15 && rev, e >= 5 && err, chq, due >= 5 && rev, ...(today() % 2 ? [ear, lec, !late && les] : [!late && les, ear, lec]), rev, err].filter(Boolean);
  const more = [...first.slice(1), ...'hkvmgdj'.split('').map(nextOf).filter(x => x && x !== u).map(x => lessonTrain(x))];
  return [first[0] || more[0], [...new Set(more)].filter(t => t !== first[0])];
}
const trainRow = t => `<button class="dep" data-a="${t.act}" data-x="${t.x}">${t.b}<span class="dep-d"><b>${t.dest}</b><small>${t.sub}</small></span><span class="dep-i">${t.info}</span></button>`;
const trainMain = t => `<div class="dep-main">${t.b}<div class="dep-d"><b>${t.dest}</b><small>${t.sub}</small>${t.why ? `<p>${t.why}</p>` : ''}</div><button class="btn big" data-a="${t.go}" data-x="${t.x}">${icon('play')}Partir <small>${t.info}</small></button></div>`;

/* ---------- Anticiper les blocages ---------- */
// L'échauffement : avant une leçon, trois erreurs de la même ligne, avec un autre exercice. Il ne compte pas dans la note
function warmUp(u) {
  const mine = id => id[0] === 'k' ? KANA[id.slice(2)].s === u.line : id[0] === 'p' && ITEM.get(id.slice(2))?.u !== u.id && unitById(ITEM.get(id.slice(2))?.u)?.line === u.line;
  return errsNow().filter(mine).sort((a, b) => S.err[b].n - S.err[a].n).slice(0, 3).map(id => drillsFor({ id })[0]).filter(Boolean).map(s => ({ ...s, redo: 1, warm: 1 }));
}
// Avant une question déjà ratée plusieurs fois, un mot pour ralentir, sans donner la réponse
function caution(step) {
  if (!ses || ses.test || ses.fix || step.redo || !/^(read|find|listen|type|p|h|k(mean|word|find)|spell|w|build)/.test(step.t) || step.t === 'pairs' || step.t === 'pcard') return '';
  const id = idOf(step), e = S.err[id]; if (!e || e.d === today() && e.n < 2) return '';
  const mix = id[0] === 'k' && mixList().find(m => m.includes(step.k));
  return mix ? `Prenez votre temps : <span class="kn">${mix[0]}</span> et <span class="kn">${mix[1]}</span> se confondent vite.` : e.n >= 2 ? `Déjà ratée ${e.n} fois : prenez votre temps.` : '';
}
// Trois fautes d'affilée : on s'arrête une minute sur ce qui coince, une fois par séance
T.breath = (q, { E }) => {
  q.innerHTML = `<div class="rule quai"><p class="ask">On souffle</p>${pon('ok')}<h2>Trois erreurs d’affilée, cela arrive</h2><p class="lead">Regardez et écoutez encore ces éléments, sans vous presser. La suite sera plus facile.</p>${errHTML(E.map(e => e.id))}</div>`;
  contBtn('On repart');
};

/* ---------- Réviser de plus en plus difficile ---------- */
// Reconnaître, puis retrouver, puis produire sans aide : l'exercice suit le niveau atteint par l'élément
const canWrite = p => !p.kj && !(p.hole >= 0) && /^[ぁ-ヿ ]+$/.test(p.k) && p.k.replace(/ /g, '').length <= 14;
function reviewStep(p, i) {
  const l = S.ph[p.id]?.l || 0, t = L => ({ t: L[i % L.length], p }), long = p.tk?.length >= 3;
  if (p.kj) return t(l <= 1 ? ['kmean', 'kfind'] : l === 2 ? ['kword', 'kfind', 'kmean'] : ['pread']);
  if (p.hole >= 0) return t(l >= 3 && p.tk.length >= 4 ? ['order', 'hole'] : ['hole']);
  if (l <= 1) return t(['pmean', 'plisten']);
  const n = splitKana(p.k).length, mid = ['pjp', ...(long ? ['order'] : []), ...(p.id[0] === 'M' && !p.k.includes(' ') && n > 1 && n < 9 ? ['spell'] : [])];
  if (l === 2) return t(mid);
  if (long && i % 2 && micOK()) return { t: 'speak', p, mode: 'recall' };
  return canWrite(p) ? { t: 'pwrite', p } : t(mid);
}
const kanaRead = (v, p) => plain(v) === plain(p.r) || toHira(v.replace(/\s/g, '')) === toHira(p.k.replace(/ /g, ''));
const start = p => { const u = splitKana(p.k.replace(/ /g, '')); return `<span class="kn">${u[0]}</span> ${phJa(u[0])} … en ${plural(u.length, 'kana', 'kana')}`; };
Object.assign(T, {
  // Du français au japonais, sans choix proposé. Un autre mot déjà vu, de même sens, est accepté aussi
  pwrite(q, { p }) {
    const same = [p, ...ALL_ITEMS.filter(x => x !== p && !x.kj && S.ph[x.id] && near(x, p))];
    typed(q, { ask: 'Écrivez-le en japonais, en lettres latines', prompt: `<b class="mean">${esc(p.fr)}</b>`, good: v => same.some(x => kanaRead(v, x)), max: 60, hint: !ses.check && start(p), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${p.r} ${ph(p.r)}`, memo: p.note && tx(p.note) }) });
  },
  pread(q, { p }) {
    typed(q, { ask: 'Lisez ce mot, écrivez-le en lettres latines', prompt: `<span class="kn word">${p.jp}</span><span class="sub">${esc(p.wfr || p.fr)}</span>`, good: v => kanaRead(v, p), max: 40, hint: !ses.check && start(p), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: kjSay(p) }) });
  },
});

/* ---------- Les médailles ---------- */
const nDone = l => Object.keys(S.done).filter(id => !l || (stationById(id) || unitById(id))?.line === l).length;
const nSolid = kj => ALL_ITEMS.filter(p => !!p.kj === kj && S.ph[p.id]?.l >= 4).length;
const nSealed = () => Object.keys(S.done).filter(sealed).length;
const A1 = [...STATIONS, ...ALL_UNITS.filter(u => u.lv === 1)];
// [repère, dessin, nom, ce qu'il faut faire, combien, où on en est]
const MEDALS = [
  ['s1', 'torii', 'Premier tampon', 'Réussir une leçon à 80 % du premier coup', 1, () => nDone()],
  ['s10', 'train', 'Dix arrêts', 'Obtenir dix tampons', 10, () => nDone()],
  ['s50', 'boussole', 'Cinquante arrêts', 'Rendre cinquante tampons définitifs', 50, nSealed],
  ['s200', 'carte', 'Grand voyageur', 'Rendre deux cents tampons définitifs', 200, nSealed],
  ['h', 'pingouin', 'Terminus Hiragana', 'Finir la ligne Hiragana', 15, () => nDone('h')],
  ['k', 'bateau', 'Terminus Katakana', 'Finir la ligne Katakana', 15, () => nDone('k')],
  ['v', 'sac', 'Prêt à partir', 'Finir la ligne Voyage', UNITS.length, () => nDone('v')],
  ['a1', 'fuji', 'Sommet A1', 'Obtenir tous les tampons A1', A1.length, () => A1.filter(u => S.done[u.id]).length],
  ['c5', 'sakura', 'Mémoire sûre', 'Rendre cinq tampons définitifs', 5, nSealed],
  ['c30', 'chateau', 'Mémoire de pierre', 'Rendre trente tampons définitifs', 30, nSealed],
  ['e10', 'citrouille', 'Persévérance', 'Sortir dix erreurs du carnet', 10, () => S.fixed],
  ['e100', 'volcan', 'Rien ne résiste', 'Sortir cent erreurs du carnet', 100, () => S.fixed],
  ['j3', 'lanterne', 'Trois jours', 'Venir trois jours de suite', 3, streak],
  ['j7', 'horloge', 'Une semaine', 'Venir sept jours de suite', 7, streak],
  ['j30', 'tour', 'Un mois', 'Venir trente jours de suite', 30, streak],
  ['m50', 'etoile', 'Cinquante mots', 'Rendre solides 50 mots ou phrases', 50, () => nSolid(false)],
  ['m300', 'tokyo', 'Trois cents mots', 'Rendre solides 300 mots ou phrases', 300, () => nSolid(false)],
  ['m1000', 'montagne', 'Mille mots', 'Rendre solides 1 000 mots ou phrases', 1000, () => nSolid(false)],
  ['kj20', 'bouddha', 'Vingt kanji', 'Rendre solides vingt kanji', 20, () => nSolid(true)],
  ['kj200', 'cerf', 'Deux cents kanji', 'Rendre solides deux cents kanji', 200, () => nSolid(true)],
];
function newMedals() { const L = MEDALS.filter(m => !S.med[m[0]] && m[5]() >= m[4]); L.forEach(m => { S.med[m[0]] = today(); }); if (L.length) save(); return L; }
const medal = m => { const got = S.med[m[0]], n = Math.min(m[4], m[5]()); return `<li class="med ${got ? 'got' : ''}"><span class="med-i">${motif(m[1])}</span><div><b>${m[2]}</b><small>${got ? `Gagnée le ${dayText(got)}` : m[3]}</small>${got ? '' : `<span class="bar" role="img" aria-label="${n} sur ${m[4]}"><i style="width:${n / m[4] * 100}%"></i></span><small>${n} sur ${m[4]}</small>`}</div></li>`; };
const medalsWon = L => L.length ? `<div class="won"><h2>${L.length > 1 ? 'Nouvelles médailles' : 'Nouvelle médaille'}</h2><ul class="meds">${L.slice(0, 3).map(medal).join('')}</ul>${L.length > 3 ? `<p class="sub">… et ${L.length - 3} de plus dans votre carnet.</p>` : ''}</div>` : '';
function vMedals() {
  newMedals();
  const got = MEDALS.filter(m => S.med[m[0]]), left = MEDALS.filter(m => !S.med[m[0]]).sort((a, b) => b[5]() / b[4] - a[5]() / a[4]);
  return `<section class="meds-s"><h2>Médailles <small>${got.length} sur ${MEDALS.length}</small></h2><p class="sub">Un jour compte dans la série quand vous y retrouvez au moins une réponse seul. Un jour de repos par semaine ne la casse pas.</p><ul class="meds">${[...got, ...left.slice(0, 3)].map(medal).join('')}</ul>${left.length > 3 ? `<details><summary>Voir les ${left.length - 3} autres</summary><ul class="meds">${left.slice(3).map(medal).join('')}</ul></details>` : ''}</section>`;
}

// À la fin d'une leçon : le même départ conseillé que sur l'accueil, ou rester sur la ligne qu'on suivait
function suite(same) {
  const t = trains()[0], stay = same && [same.city ? 'station-go' : 'unit-go', same.id];
  return t ? { next: [t.go, t.x, `Suite : ${t.dest.replace(/ <.*/, '')}`], alt: stay && t.x !== same.id ? stay : undefined } : {};
}

/* ---------- Test de départ : ne pas réapprendre ce qu'on sait déjà ---------- */
// Deux questions par gare, arrêt après quatre erreurs. Une gare sans faute est validée, et ses kana reviennent vite en révision.
// Au tout premier lancement : qui part bientôt commence par les phrases utiles sur place, en romaji
const tripCard = () => `<button class="wide-card w1 full" data-a="trip">${motif('bateau')}<span><b>Vous partez bientôt ?</b>Commencez par les phrases du voyage, écrites aussi en lettres latines. Les signes japonais viendront ensuite.</span>${icon('next')}</button>`;
A.trip = () => { S.trip = true; save(); startUnit(UNITS[0].id); };
const placeCard = l => STATIONS.filter(s => s.line === l && S.done[s.id]).length < 3 && (l === 'h' || S.done.H10) ? `<button class="wide-card w1 full" data-a="place" data-x="${l}">${motif('train')}<span><b>Vous lisez déjà des ${l === 'h' ? 'hiragana' : 'katakana'} ?</b>Un test de trois minutes vous évite les leçons que vous connaissez.</span></button>` : '';
A.place = line => {
  const L = STATIONS.filter(s => s.line === line && s.kana.length), name = line === 'h' ? 'hiragana' : 'katakana';
  startSession({ line, test: true, stop: 4, steps: L.flatMap(s => sample(s.kana, 2).map((k, i) => ({ t: i ? 'find' : 'read', k, st: s.id }))), onEnd: ({ s }) => {
    const won = L.filter(x => { const q = s.steps.filter(y => y.st === x.id); return q.length === 2 && q.every(y => !s.errs.has('k:' + y.k)); }), fresh = won.filter(x => !S.done[x.id]);
    fresh.forEach((x, i) => { stampDone(x.id, 1); S.done[x.id].c += i >> 1; });
    fresh.flatMap(x => x.kana).forEach((k, i) => { if ((S.kana[k]?.l ?? 0) < 2) S.kana[k] = { ok: 0, ko: 0, ...S.kana[k], l: 2, d: today() + 2 + i % 10, up: today() }; });
    const more = suite();
    return { bonus: fresh.length * 5, title: won.length ? `${plural(won.length, 'gare validée', 'gares validées')} !` : 'On part du début', text: won.length ? `${won.length === L.length ? `Vous lisez tous les ${name}, bravo.` : `Vous reprenez là où vos ${name} hésitent.`} Un contrôle confirmera ces tampons dans quelques jours.` : 'C’est le meilleur endroit pour commencer : cinq signes par leçon.', ...(line === 'h' && won.length >= 12 && !S.done.K01 ? { next: ['place', 'k', 'Tester les katakana'] } : more) };
  } });
};

/* ---------- À l'oreille : une scène entière, sans texte ---------- */
const words = s => s.toLowerCase().match(/[a-zà-ÿœ]{5,}|\d+/g) || [];
// Des phrases proches de la scène mais jamais dites : le thème ne suffit pas pour deviner
const NEAR = {
  D01: ['ça fait 860 yens', 'voulez-vous des baguettes ?', 'en espèces, s’il vous plaît', 'voulez-vous un reçu ?', 'je vous réchauffe la soupe ?'],
  D02: ['nous sommes trois', 'du thé, s’il vous plaît', 'les sushi sont délicieux', 'alors, deux sushi, s’il vous plaît', 'avez-vous réservé ?', 'et comme dessert ?'],
  D03: ['un thé, s’il vous plaît', 'sucré ou non sucré ?', 'avez-vous du lait ?', 'petit ou grand ?', 'un gâteau, s’il vous plaît'],
  D04: ['bonjour, je voudrais aller à Ōsaka', 'c’est la voie 4', 'vers sept heures', 'un aller-retour, s’il vous plaît', 'fenêtre ou couloir ?', 'une place libre, s’il vous plaît'],
  D05: ['ça fait 4 200 yens', 'environ vingt minutes', 'à l’aéroport, s’il vous plaît', 'tournez à gauche, s’il vous plaît', 'payez-vous par carte ?'],
  D06: ['votre chambre est au deuxième étage', 'à partir de six heures', 'le petit-déjeuner n’est pas compris', 'votre carte, s’il vous plaît', 'je n’ai pas de réservation'],
  D07: ['je viens du Canada', 'vous parlez bien français !', 'non, c’est la deuxième fois', 'quel est votre travail ?', 'j’habite à Tokyo'],
  D08: ['tournez à gauche au prochain coin de rue', 'excusez-moi, où est l’hôtel ?', 'oui, c’est à quinze minutes environ', 'il faut prendre le bus', 'traversez le pont'],
  D09: ['c’est un peu grand', 'nous l’avons aussi en petite taille', 'l’avez-vous en bleu ?', 'c’est trop cher', 'je vais réfléchir'],
  D10: ['j’ai mal au ventre', 'depuis ce matin', 'prenez ce médicament deux fois par jour', 'avez-vous des allergies ?', 'je tousse beaucoup'],
  D11: ['que faites-vous ce soir ?', 'on va au cinéma ensemble ?', 'retrouvons-nous devant le café', 'sept heures, ça vous va ?', 'désolé, je suis occupé'],
  D12: ['sans doute à l’hôtel', 'il est rouge et grand', 'excusez-moi, j’ai perdu mon téléphone', 'un passeport et des clés', 'non, ce n’est pas le mien'],
};
const earLines = u => u.items.filter(p => p.fr.length >= 10 && !/merci beaucoup$/.test(p.fr));
const earFoils = (u, p) => { const like = x => words(x).filter(w => words(p.fr).includes(w)).length; return shuffle(NEAR[u.id]).sort((a, b) => like(b) - like(a)).slice(0, 2).map(fr => ({ fr })); };
const earBtn = u => hasVoice() ? `<button class="btn ghost" data-a="ear" data-x="${u.id}">${icon('sound')}À l’oreille${S.done[u.id].ear ? ' : réussi' : ''}</button>` : '';
const earPlay = (u, t, c) => `<button class="btn ${c}" data-a="ear-play" data-x="${u.id}">${icon('sound')}${t}</button>`;
A['ear-play'] = id => sayAll(unitById(id).items, () => {});
T.ear = (q, { u }) => { q.innerHTML = `<p class="ask">À l’oreille</p><div class="scn">${pon('ok')}<h2>${esc(u.title)}</h2><p>Écoutez toute la scène, sans texte. Inutile de tout comprendre : attrapez les mots que vous connaissez.</p>${earPlay(u, 'Écouter la scène', 'ghost')}</div>`; contBtn('Passer aux questions'); };
T.earq = (q, { u, p }) => choice(q, { ask: 'Qu’avez-vous entendu ?', prompt: earPlay(u, 'Réécouter la scène', 'ghost'), cols: 1, opts: shuffle([p, ...earFoils(u, p)]).map(x => ({ h: esc(x.fr), ok: x === p })), done: ok => { synth.cancel(); result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${ph(p.r)}` }); } });
A.ear = id => {
  const u = unitById(id); closeSheet();
  startSession({ line: 'd', steps: [{ t: 'ear', u }, ...shuffle(earLines(u)).slice(0, 5).map(p => ({ t: 'earq', u, p })), { t: 'whole', u }], onEnd: ({ acc }) => {
    const good = acc >= 0.6; if (good && S.done[id]) { S.done[id].ear = today(); save(); }
    return { title: good ? 'Compris à l’oreille !' : 'L’oreille se fait', text: good ? 'Vous avez reconnu l’essentiel de la scène sans lire une ligne.' : 'Réécoutez la scène demain : chaque écoute en éclaire un peu plus.', bonus: 15, ...suite() };
  } });
};

/* ---------- À l'oreille : des phrases jamais entendues ---------- */
// Des phrases absentes des leçons, faites seulement de mots déjà vus : comprendre du neuf, comme en vrai. S.nf[n° de phrase] = 1 si comprise du premier coup
const NF = NEUF.map(([lv, a, fr, need], i) => ({ i, lv, a, fr, need, v: exText(a), r: romajiPhrase(exKana(a)), tk: a.replace(/[、。！？]/g, '').split(' ').filter(Boolean).map(t => t.replace(/\{[^|}]+\|([^}]+)\}/g, '$1')) }));
const nfReady = () => NF.filter(n => S.nf[n.i] !== 1 && n.need.every(id => S.ph[id]));
const nfFoils = n => { const like = x => x.need.filter(id => n.need.includes(id)).length; return shuffle(NF.filter(x => x.fr !== n.fr && Math.abs(x.lv - n.lv) <= 1)).sort((a, b) => like(b) - like(a)).slice(0, 2); };
const nfMsg = n => `<span class="kn ex-j" lang="ja">${exRuby(n.a)}</span> ${ph(n.r)} ${esc(n.fr)}`;
const nfEar = n => `<button class="ear" data-a="say" data-x="${esc(n.v)}" aria-label="Réécouter">${icon('sound')}</button>${slowBtn(n.v)}`;
const nfEnd = n => ok => { S.nf[n.i] = ok && !ses?.fix ? 1 : 0; result(ok, { voice: n.v, slow: true, msg: nfMsg(n) }); };
T.nlisten = (q, { n }) => { choice(q, { ask: 'Phrase jamais entendue : que dit-elle ?', prompt: nfEar(n), cols: 1, opts: shuffle([n, ...nfFoils(n)]).map(x => ({ h: esc(x.fr), ok: x === n })), done: nfEnd(n) }); setTimeout(() => say(n.v), 250); };
T.nbuild = (q, { n }) => { const extra = shuffle(NF.filter(x => x !== n && x.lv <= n.lv).flatMap(x => x.tk).filter(t => !n.tk.includes(t))).slice(0, 2); tiles(q, { ask: 'Écoutez, puis reconstituez la phrase', prompt: nfEar(n), parts: n.tk, extra, wide: true, done: nfEnd(n) }); setTimeout(() => say(n.v), 250); };
A.nf = () => {
  const L = shuffle(nfReady()).sort((a, b) => (S.nf[a.i] === 0) - (S.nf[b.i] === 0) || a.lv - b.lv).slice(0, 8); closeSheet();
  if (!L.length) return toast('Apprenez encore quelques mots : les phrases arrivent avec eux.');
  S.tried.nf = today(); save();
  startSession({ line: 'd', steps: L.map((n, i) => ({ t: i % 2 && n.tk.length >= 3 ? 'nbuild' : 'nlisten', n })), onEnd: ({ acc }) => ({ title: acc >= 0.6 ? 'Du neuf, et compris !' : 'L’oreille se fait', text: acc >= 0.6 ? 'Ces phrases n’étaient dans aucune leçon : vous les avez comprises avec ce que vous savez déjà.' : 'Ces phrases reviendront : chaque écoute en éclaire un peu plus.', bonus: 10, ...suite() }) });
};
const vNf = () => hasVoice() ? `<div class="uhead l-d"><div><h2>Phrases jamais entendues</h2><p>Des phrases absentes des leçons, faites de mots que vous avez vus. On les écoute sans texte.</p><button class="btn ghost" data-a="nf">${icon('sound')}Écouter huit phrases</button></div><p class="ucount"><b>${NF.filter(n => S.nf[n.i] === 1).length}</b> comprises</p></div>` : '';

/* ---------- Lire un texte entier ---------- */
const textById = id => TEXTS.find(x => x.id === id), lineJp = l => `<span class="kn ex-j" lang="ja">${exRuby(l.a + '。')}</span>`;
const textHTML = (x, fr) => x.L.map(l => `<div class="txl"><p>${lineJp(l)}${sayBtn(exText(l.a))}</p>${(fr ? S.cfg.romaji !== 'off' : S.cfg.romaji === 'on' && !noAid()) ? ph(romajiPhrase(exKana(l.a))) : ''}${fr ? `<p class="ex-f">${esc(l.fr)}</p>` : ''}</div>`).join('');
const textPlay = x => hasVoice() ? `<button class="btn ghost" data-a="text-play" data-x="${x.id}">${icon('sound')}Tout écouter</button>` : '';
A['text-play'] = id => sayAll(textById(id).L.map(l => ({ v: exText(l.a) })), () => {});
T.text = (q, { u }) => { q.innerHTML = `<p class="ask">Lisez à votre rythme</p><div class="txt"><h2>${esc(u.title)} ${lvTag(u.lv)}</h2>${textPlay(u)}${textHTML(u)}</div>`; contBtn('Passer aux questions'); };
T.tq = (q, { u, c }) => choice(q, { ask: esc(c.q), cls: 'txt', prompt: textHTML(u), cols: 1, opts: shuffle([c.ok, ...c.bad]).map(x => ({ h: esc(x), ok: x === c.ok })), done: ok => result(ok, { right: esc(c.ok), msg: `${lineJp(u.L[c.n])}${ph(romajiPhrase(exKana(u.L[c.n].a)))} ${esc(u.L[c.n].fr)}` }) });
T.textfr = (q, { u }) => { q.innerHTML = `<p class="ask">Le texte et sa traduction</p><div class="txt"><h2>${esc(u.title)}</h2>${textPlay(u)}${textHTML(u, true)}</div>`; contBtn('Terminer'); };
A.text = id => {
  const u = textById(id); closeSheet();
  startSession({ line: 'd', read: true, steps: [{ t: 'text', u }, ...u.Q.map(c => ({ t: 'tq', u, c })), { t: 'textfr', u }], onEnd: ({ acc }) => {
    S.best[id] = Math.max(S.best[id] || 0, Math.round(acc * 100)); save();
    return { title: 'Texte lu en entier !', text: acc === 1 ? 'Tout est compris. Relisez-le à voix haute dans quelques jours.' : 'Relisez-le dans quelques jours : il paraîtra plus court.', bonus: 15, ...suite() };
  } });
};
const vTexts = () => `<div class="uhead l-d"><div><h2>Douze textes à lire</h2><p>Quatre phrases qui se suivent, avec la lecture des kanji au-dessus, puis trois questions.</p></div><p class="ucount"><b>${TEXTS.filter(x => S.best[x.id] !== undefined).length}</b> sur ${TEXTS.length}</p></div><div class="ucards l-d">${TEXTS.map(x => `<button class="ucard ${S.best[x.id] !== undefined ? 'done' : ''}" data-a="text" data-x="${x.id}">${motif(x.motif)}<span><b>${esc(x.title)} ${lvTag(x.lv)}</b><small><span class="kn">${x.kana}</span> ${exPh(x.kana)}</small></span>${S.best[x.id] !== undefined ? `<span class="pill">${S.best[x.id]} %</span>` : ''}</button>`).join('')}</div>`;
