// Mots, conversations, grammaire et kanji : écrans, séances et petit dictionnaire.

const kanaOnly = s => /^[ぁ-ヿ ]+$/.test(s);
const phOn = (r, p) => romOn(p) ? ph(r) : '';
const seenIn = u => u.items.filter(p => S.ph[p.id]).length;
const uniqBy = (a, f) => { const s = new Set(); return a.filter(x => !s.has(f(x)) && s.add(f(x))); };

/* ---------- Étapes : conversations ---------- */
const bubble = (p, hide) => `<div class="bub ${p.who}"><div><span class="kn">${phraseHTML(p)}</span>${phOn(p.r, p)}${hide ? '' : `<small>${esc(p.fr)}</small>`}</div>${sayBtn(p.v)}</div>`;
const lineFoils = (u, p) => { const ok = x => x.who === p.who && x.fr !== p.fr && x.k !== p.k; return uniqBy([...sample(u.items.filter(ok), 2), ...sample(DIALOGUES.flatMap(d => d.items).filter(ok), 4)], x => x.k).slice(0, 2); };
const toEnd = q => { const c = $('.conv', q); c.scrollTop = c.scrollHeight; };

/* ---------- Étapes : kanji ---------- */
const bare = s => s.replace(/[()]/g, '');
const kjFoils = (p, n) => { const u = unitById(p.u).items; return uniqBy([...shuffle(u), ...shuffle(KANJI.flatMap(x => x.items))].filter(x => x !== p && !near(x, p)), x => x.fr).slice(0, n); };
const kjSay = p => `<span class="kn">${p.jp}</span> ${ph(p.r)} ${esc(p.wfr)}`;
const kjCard = p => `<div class="meet kj"><div class="meet-g">${glyphSVG(p.c, { anim: true })}<button class="link" data-a="kj-redo" data-x="${p.id}">${icon('redo')}Revoir le tracé</button></div><div class="meet-t"><h2>${esc(p.fr)}</h2>
  <dl class="reads">${p.kun ? `<div><dt>Seul, ou suivi de kana</dt><dd><span class="kn">${p.kun}</span> ${ph(romajiWord(bare(p.kun)))}</dd></div>` : ''}<div><dt>Dans les mots composés</dt><dd><span class="kn">${p.on}</span> ${ph(romajiWord(p.on))}</dd></div></dl>
  <div class="kjw"><span class="kn">${p.jp}</span><div><span class="kn">${p.k}</span> ${ph(p.r)}<b>${esc(p.wfr)}</b></div>${sayBtn(p.v)}</div></div></div>`;
A['kj-redo'] = (id, b) => { $('.glyph', b.closest('.meet')).outerHTML = glyphSVG(ITEM.get(id).c, { anim: true }); };

// Pourquoi cette particule ? Affiché après une erreur.
const WHY = { は: 'annonce de quoi on parle', も: 'veut dire « aussi »', を: 'marque ce que l’on mange, voit ou achète', に: 'vise un point : destination, heure, emplacement', へ: 'indique la direction', で: 'donne le lieu de l’action ou le moyen', の: 'relie deux noms : la ville de, le livre de', が: 'désigne qui ou quoi', と: 'veut dire « et » ou « avec »', な: 'relie ces adjectifs au nom qui suit', から: 'marque le départ ou la raison', まで: 'marque l’arrivée, la limite', より: 'veut dire « que », dans « plus que »' };
function whyOf(p) {
  const a = p.tk[p.hole], u = unitById(p.u);
  if (WHY[a]) return `<b class="kn">${a}</b> ${phJa(a)} ${WHY[a]}.`;
  const r = u.rules.find(x => x[2].includes(`{${romajiPhrase(a)}}`)) || u.rules.at(-1); return tx(r[2]);
}
const newPh = id => { if (!S.ph[id]) { S.ph[id] = { l: 0, d: today(), ok: 0, ko: 0, up: 0 }; save(); } };

Object.assign(T, {
  spell(q, { p }) {
    const u = splitKana(p.k), kt = /[ァ-ヺ]/.test(u[0]); if (p.k.includes(' ') || u.length < 2 || u.length > 8) return T.pjp(q, { p });
    const extra = sample(Object.values(KANA).filter(x => x.s === (kt ? 'k' : 'h') && x.k.length === 1 && !u.includes(x.k) && x.row.length === 1 && 'kstnhmyr'.includes(x.row)).map(x => x.k), u.length < 4 ? 3 : 2);
    tiles(q, { ask: 'Composez le mot', prompt: `<b class="mean">${esc(p.fr)}</b><span class="sub">${romOn(p) ? `${p.r} ${ph(p.r)}` : ''} ${sayBtn(p.v)}</span>`, parts: u, extra, done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn">${p.k}</span> ${ph(p.r)} ${esc(p.fr)}` }) });
  },
  scene(q, { u }) {
    q.innerHTML = `<div class="rule scene"><p class="ask">Conversation</p>${motif(u.motif)}<h2>${esc(u.title)}</h2><p class="lead">${esc(u.scene)}</p><p class="sub">On vous parle à gauche, vous répondez à droite.</p></div>`; contBtn('Entrer en scène');
  },
  heard(q, { u, p, i }) {
    choice(q, { ask: 'Que vous dit-on ?', cls: 'conv', prompt: u.items.slice(Math.max(0, i - 2), i).map(x => bubble(x)).join('') + bubble(p, true), cols: 1, opts: shuffle([p, ...lineFoils(u, p)]).map(x => ({ h: esc(x.fr), ok: x === p })), done: ok => result(ok, { ph: p.id, msg: esc(p.fr), memo: p.note && tx(p.note) }) });
    toEnd(q); setTimeout(() => say(p.v, undefined, true), 250);
  },
  reply(q, { u, p, i }) {
    choice(q, { ask: `À vous : « ${esc(p.fr)} »`, cls: 'conv', prompt: u.items.slice(Math.max(0, i - 2), i).map(x => bubble(x)).join('') || `<p class="sub">C’est vous qui engagez la conversation.</p>`, cols: 1, opts: shuffle([p, ...lineFoils(u, p)]).map(x => ({ h: `<span class="kn">${phraseHTML(x)}</span>${phOn(x.r, x)}`, ok: x === p })), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${ph(p.r)}`, memo: p.note && tx(p.note) }) });
    toEnd(q);
  },
  yourturn(q) {
    q.innerHTML = `<div class="rule scene"><p class="ask">À vous de jouer</p>${pon('ok')}<h2>Sans choix, cette fois</h2><p class="lead">On rejoue la scène : écrivez ou construisez vous-même chacune de vos répliques.</p></div>`; contBtn('C’est parti');
  },
  // Sa réplique, à produire soi-même : tapée en lettres latines si elle est courte, sinon construite avec ses morceaux
  rwrite(q, { u, p, i }) {
    typed(q, { ask: `À vous : « ${esc(p.fr)} »`, prompt: `<div class="conv">${u.items.slice(Math.max(0, i - 2), i).map(x => bubble(x)).join('')}</div>`, good: v => kanaRead(v, p), max: 60, hint: !ses.check && start(p), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${p.r} ${ph(p.r)}`, memo: p.note && tx(p.note) }) });
    const b = u.items[i - 1]; if (b?.who === 'a') setTimeout(() => say(b.v, undefined, true), 250);
  },
  rorder(q, { u, p, i }) {
    const extra = sample(u.items.filter(x => x !== p).flatMap(x => x.tk).filter(t => !p.tk.includes(t)), 2);
    tiles(q, { same: sameOrder, ask: `À vous : « ${esc(p.fr)} »`, prompt: `<div class="conv">${u.items.slice(Math.max(0, i - 2), i).map(x => bubble(x)).join('')}</div>`, parts: p.tk, extra, wide: true, romaji: romOn(p), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${ph(p.r)}` }) });
    const b = u.items[i - 1]; if (b?.who === 'a') setTimeout(() => say(b.v, undefined, true), 250);
  },
  whole(q, { u }) {
    q.innerHTML = `<p class="ask">La scène en entier</p>${hasVoice() ? `<button class="btn ghost" data-a="play-all" data-x="${u.id}">${icon('sound')}Tout écouter</button>` : ''}<div class="talk">${u.items.map(x => bubble(x)).join('')}</div>`; contBtn('Terminer');
  },
  hole(q, { p }) {
    const on = romOn(p), show = (t, hid) => `<span class="tkp">${hid ? '<b class="gap">?</b>' : `<span class="kn">${t}</span>${on ? phJa(t) : ''}`}</span>`;
    choice(q, { ask: 'Complétez la phrase', prompt: `<b class="mean">${esc(p.fr)}</b><div class="tks">${p.tk.map((t, i) => show(t, i === p.hole)).join('')}${p.ask || ''}</div>`, cols: [p.tk[p.hole], ...p.bad].some(t => t.length > 7) ? 1 : 2, opts: shuffle([p.tk[p.hole], ...p.bad]).map(t => ({ h: `<span class="kn">${t}</span>${on ? phJa(t) : ''}`, ok: t === p.tk[p.hole] })),
      done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, right: `<span class="kn">${p.tk[p.hole]}</span> ${phJa(p.tk[p.hole])}`, msg: `<span class="kn cut">${phraseHTML(p)}</span> ${ph(p.r)}`, memo: whyOf(p) }) });
  },
  pex(q, { p }) {
    const f = uniqBy([...shuffle(unitById(p.u).items), ...shuffle(THEMES.filter(u => u.lv === unitById(p.u).lv).flatMap(u => u.items))].filter(x => x.ex && x.ex[1] !== p.ex[1]), x => x.ex[1]).slice(0, 2);
    choice(q, { ask: 'Que veut dire cette phrase ?', prompt: `<p class="kn ex-j" lang="ja">${exRuby(p.ex[0])}</p>${romOn(p) ? ph(romajiPhrase(exKana(p.ex[0]))) : ''}<span class="sub">${sayBtn(exText(p.ex[0]))}</span>`, cols: 1, opts: shuffle([p, ...f]).map(x => ({ h: esc(x.ex[1]), ok: x === p })),
      done: ok => result(ok, { ph: p.id, voice: exText(p.ex[0]), right: esc(p.ex[1]), msg: `${ok ? esc(p.ex[1]) : `<span class="kn" lang="ja">${exRuby(p.ex[0])}</span>`} ${ph(romajiPhrase(exKana(p.ex[0])))}`, memo: `<span class="kn">${p.jp}</span> ${ph(p.r)} ${esc(p.fr)}` }) });
  },
  kcard(q, { p }) { newPh(p.id); q.innerHTML = `<p class="ask">Nouveau kanji</p>${kjCard(p)}`; say(p.v); contBtn(); },
  kmean(q, { p }) {
    choice(q, { ask: 'Que veut dire ce kanji ?', prompt: `<span class="kn huge">${p.c}</span>`, cols: 2, opts: shuffle([p, ...kjFoils(p, 3)]).map(x => ({ h: esc(x.fr), ok: x === p })), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: `<span class="kn">${p.c}</span> = ${esc(p.fr)}. ${kjSay(p)}` }) });
  },
  kfind(q, { p }) {
    choice(q, { ask: 'Trouvez le kanji', prompt: `<b class="mean">${esc(p.fr)}</b>`, cols: 3, opts: shuffle([p, ...kjFoils(p, 5)]).map(x => ({ h: x.c, c: 'kn', ok: x === p, p: x })), done: (ok, o) => { if (!ok) ses.given = `<span class="kn">${o.p.c}</span> ${esc(o.p.fr)}`; result(ok, { ph: p.id, voice: p.v, slow: true, msg: `${esc(p.fr)} = <span class="kn">${p.c}</span>. ${kjSay(p)}` }); } });
  },
  kword(q, { p }) {
    const f = uniqBy([...shuffle(unitById(p.u).items), ...shuffle(KANJI.flatMap(u => u.items))].filter(x => x.k !== p.k), x => x.k).slice(0, 2);
    choice(q, { ask: 'Comment se lit ce mot ?', prompt: `<span class="kn word">${p.jp}</span><span class="sub">${esc(p.wfr)}</span>`, cols: 1, opts: shuffle([p, ...f]).map(x => ({ h: `<span class="kn">${x.k}</span>${phOn(x.r, p)}`, ok: x === p })), done: ok => result(ok, { ph: p.id, voice: p.v, slow: true, msg: kjSay(p) }) });
  },
  kwrite(q, { p }) {
    q.innerHTML = `<p class="ask">Suivez le modèle : « ${esc(p.fr)} »</p><div class="padbox"></div><button class="link" id="help">${icon('bulb')}Montrer le trait</button>`;
    const pad = tracePad($('.padbox', q), p.c, { guide: true, onDone: ({ miss }) => { $('#help', q).style.visibility = 'hidden'; result(true, { ph: p.id, voice: p.v, slow: true, msg: `${miss === 0 ? 'Tracé sans faute : ' : ''}${kjSay(p)}` }); } });
    $('#help', q).onclick = () => pad.hint();
  },
});

/* ---------- Construire les séances ---------- */
// Par petits lots : on ne montre que ce qui est encore inconnu
const lot = (u, size, max) => { const un = u.items.filter(p => !S.ph[p.id]), it = un.length <= max ? un : un.slice(0, size); return { it, left: un.length - it.length, first: un.length === u.items.length }; };
const PLAN = {
  v: u => ({ steps: unitSteps(u) }),
  m(u) {
    const { it, left, first } = lot(u, 6, 8), steps = first && !THEMES.some(x => x !== u && x.memo[0] === u.memo[0] && S.done[x.id]) ? [{ t: 'rule', r: u.memo }] : []; // un conseil déjà lu ne revient pas
    if (!it.length) return { steps: [...sample(u.items, 12).map((p, i) => ({ t: ['pmean', 'spell', 'plisten', 'pjp'][i % 4], p })), ...sample(u.items.filter(p => p.ex), 2).map(p => ({ t: 'pex', p }))] };
    it.forEach((p, i) => { steps.push({ t: 'pcard', p }); if (i) steps.push({ t: i % 2 ? 'pmean' : 'pjp', p: it[i - 1] }); });
    steps.push({ t: 'pairs', ph: uniqBy(shuffle(it), p => p.k).slice(0, 5) });
    shuffle(it).forEach((p, i) => steps.push({ t: ['plisten', 'spell', 'pjp'][i % 3], p }));
    sample(it, 2).forEach((p, i) => steps.push({ t: 'speak', p, mode: i ? 'recall' : 'repeat' }));
    sample(it.filter(canWrite), 2).forEach(p => steps.push({ t: 'pwrite', p })); // deux mots à retrouver seul, depuis le français
    sample(it.filter(p => p.ex), 3).forEach(p => steps.push({ t: 'pex', p }));
    sample(u.items.filter(p => S.ph[p.id] && !it.includes(p)), 3).forEach(p => steps.push({ t: 'pmean', p }));
    return { steps, left, n: plural(it.length, 'nouveau mot', 'nouveaux mots') };
  },
  d: u => ({ steps: [{ t: 'scene', u }, ...u.items.flatMap((p, i) => p.who === 'a' ? [{ t: 'heard', u, p, i }] : [{ t: 'reply', u, p, i }, { t: 'speak', p, mode: 'repeat' }]), { t: 'yourturn' }, ...u.items.flatMap((p, i) => p.who === 'a' ? [] : [{ t: canWrite(p) ? 'rwrite' : 'rorder', u, p, i }]), { t: 'whole', u }] }), // puis on rejoue la scène sans choix proposé
  g(u) {
    const it = u.items, long = sample(it.filter(p => p.tk.length >= 4), 3);
    return { steps: [...u.rules.map(r => ({ t: 'rule', r })), ...it.map(p => ({ t: 'hole', p })), ...long.map(p => ({ t: 'order', p })), ...sample(it, 2).map(p => ({ t: 'plisten', p })), ...sample(it.filter(p => p.k.length < 30), 1).map(p => ({ t: 'speak', p, mode: 'repeat' })), ...sample(it, 2).map(p => ({ t: 'hole', p }))] };
  },
  j(u) {
    const { it, left, first } = lot(u, 4, 6), steps = first ? [{ t: 'rule', r: [u === KANJI[0] ? 'Les kanji, troisième écriture du Japon' : u.title, u.items.slice(0, 3).map(p => p.c).join(' · '), (u === KANJI[0] ? 'Un kanji porte un sens, pas seulement un son. Il se lit souvent de deux façons : une quand il est seul, une autre dans les mots composés. Pas d’inquiétude, on les apprend avec un mot entier. ' : '') + u.scene] }] : [];
    if (!it.length) return { steps: sample(u.items, 12).map((p, i) => ({ t: ['kmean', 'kword', 'kfind'][i % 3], p })) };
    it.forEach((p, i) => { steps.push({ t: 'kcard', p }); if ((STROKES[p.c] || []).length < 9) steps.push({ t: 'kwrite', p }); if (i) steps.push({ t: i % 2 ? 'kmean' : 'kfind', p: it[i - 1] }); });
    steps.push({ t: 'pairs', ph: it.slice(0, 5) });
    shuffle(it).forEach((p, i) => steps.push({ t: i % 2 ? 'kfind' : 'kword', p })); shuffle(it).forEach((p, i) => steps.push({ t: i % 2 ? 'kword' : 'kmean', p }));
    sample(u.items.filter(p => S.ph[p.id] && !it.includes(p)), 2).forEach(p => steps.push({ t: 'kmean', p }));
    return { steps, left, n: plural(it.length, 'nouveau kanji', 'nouveaux kanji') };
  },
};
const OUTRO = { v: 'Ces phrases vous attendent aussi dans Explorer, à montrer en grand écran.', m: 'Ces mots reviendront d’eux-mêmes dans vos révisions, juste avant que vous ne les oubliiez.', d: 'Rejouez la scène dans quelques jours : les réponses viendront plus vite.', g: 'Vous retrouverez cette règle dans presque toutes les phrases de l’application.', j: 'Vous les verrez partout dès la sortie de l’aéroport.' };
function startUnit(id) {
  const u = unitById(id), plan = PLAN[u.line](u); closeSheet();
  startSession({ line: u.line, steps: [...warmUp(u), ...plan.steps], onEnd: ({ acc }) => {
    if (plan.left) return { title: `${plan.n} !`, text: `Encore ${plan.left} dans « ${esc(u.title)} » avant le tampon.`, next: ['unit-go', id, 'Continuer'] };
    if (acc < STAMP_MIN && !S.done[id]) return notYet(u.title, 'unit-go', id);
    const L = LINES[u.line], first = stampDone(id, acc), nx = L[L.indexOf(u) + 1];
    return { stamp: u, title: stampTitle(id, u.title, first), text: OUTRO[u.line], note: stampNote(id), bonus: first ? 30 : 10, ...suite(nx) };
  } });
}
A['unit-go'] = startUnit;
A['play-all'] = (id, b) => { const L = $$('.bub', b.closest('#q, #sheet-body')); sayAll(unitById(id).items, i => L.forEach((x, j) => x.classList.toggle('now', j === i))); };

/* ---------- Fiche d'une étape ---------- */
A.unit = id => {
  const u = unitById(id), d = S.done[id], n = seenIn(u), lots = 'mj'.includes(u.line);
  const body = {
    d: () => `<p class="lead">${esc(u.scene)}</p>${hasVoice() ? `<button class="btn ghost" data-a="play-all" data-x="${id}">${icon('sound')}Tout écouter</button>` : ''}<div class="talk">${u.items.map(x => bubble(x)).join('')}</div>`,
    g: () => `<div class="rules-l">${u.rules.map(r => `<div><b>${esc(r[0])}</b><p class="kn">${esc(r[1])}</p>${exPh(r[1])}<p>${tx(r[2])}</p></div>`).join('')}</div><h3>Exemples</h3>${plist(u)}`,
    j: () => `<p class="lead">${esc(u.scene)}</p><div class="kgrid kjs">${u.items.map(p => `<button class="ktile lv${Math.max(-1, S.ph[p.id]?.l ?? -1)}" data-a="kj" data-x="${p.id}"><span class="kn">${p.c}</span><small>${esc(p.fr.split(',')[0])}</small></button>`).join('')}</div>`,
  }[u.line]?.() ?? plist(u);
  const go = d ? 'Refaire le trajet' : lots && n ? 'Continuer' : u.line === 'd' ? 'Jouer la scène' : 'Monter à bord';
  openSheet(`<div class="sh-st l-${u.line}"><div class="sh-top">${stampSVG(u, !!d)}<div><h2>${esc(u.title)} ${lvTag(u.lv)}</h2><p><span class="kn">${u.kana}</span> ${exPh(u.kana)}</p>${d ? stars(d.stars) + stampState(id) : lots && n ? `<p class="sub">${n} sur ${u.items.length} déjà vus</p>` : ''}</div></div>${body}<div class="sh-btns sticky">${canCheck(id) ? checkBtn(id) : ''}${d && u.line === 'd' ? earBtn(u) : ''}<button class="btn ${canCheck(id) ? 'ghost' : 'big'}" data-a="unit-go" data-x="${id}">${icon('play')}${go}</button></div></div>`);
};
const plist = u => `<ul class="plist">${u.items.map(p => `<li><div><span class="kn">${phraseHTML(p)}</span><small>${p.r}</small>${ph(p.r)}</div><span>${esc(p.fr)}</span>${sayBtn(p.v)}</li>`).join('')}</ul>`;
A.kj = id => { const p = ITEM.get(id); openSheet(`<div class="sh-st l-j">${kjCard(p)}<div class="sh-btns"><button class="btn ghost" data-a="unit" data-x="${p.u}">Revenir à la liste</button></div></div>`); say(p.v); };

/* ---------- Écran Parler ---------- */
const TALK = {
  mots: { l: 'm', h: 'Le vocabulaire, du A1 au B2', p: 'Des thèmes pour commencer, puis les mots classés par nature et par fréquence. Six mots à la fois, pas plus, souvent avec une vraie phrase japonaise.' },
  dialogues: { l: 'd', h: 'Douze scènes à jouer', p: 'On vous parle, vous répondez. Rejouez-les jusqu’à ce que la réponse vienne toute seule.' },
  grammaire: { l: 'g', h: 'La grammaire, sans jargon', p: 'Des règles courtes, à prendre dans l’ordre, du A1 au B2. Chacune se comprend en une minute, puis se pratique sur de vraies phrases japonaises.' },
  kanji: { l: 'j', h: 'Les kanji, du A1 au B2', p: 'La troisième écriture du japonais, après les hiragana et les katakana. D’abord les panneaux, les portes et les menus, puis les quelque mille kanji des listes du niveau B2. Chacun vient avec un mot utile.' },
};
// Niveau affiché dans chaque liste : celui où il reste des étapes, sauf choix contraire
const lvSel = {};
A.lvsel = x => { const [s, l] = x.split(':'); lvSel[s] = +l; render(); };
function vUnits(sub) {
  const t = TALK[sub], LL = LINES[t.l], ls = [...new Set(LL.map(u => u.lv))], cur = ls.includes(lvSel[sub]) ? lvSel[sub] : (LL.find(u => !S.done[u.id]) || LL[LL.length - 1]).lv, L = ls.length > 1 ? LL.filter(u => u.lv === cur) : LL, nx = LL.find(u => !S.done[u.id]), all = LL.flatMap(u => u.items), n = all.filter(p => S.ph[p.id]).length, big = 'mj'.includes(t.l), dn = LL.filter(u => S.done[u.id]).length;
  return `<div class="uhead l-${t.l}"><div><h2>${t.h}</h2><p>${t.p}</p></div><p class="ucount"><b>${big ? n : dn}</b> sur ${big ? all.length : LL.length}</p></div>
  ${ls.length > 1 ? `<div class="tog lvpick" role="group" aria-label="Choisir le niveau">${ls.map(l => `<button class="${l === cur ? 'on' : ''}" aria-pressed="${l === cur}" data-a="lvsel" data-x="${sub}:${l}">${lvTag(l)}<span>${NIV[l].t}</span></button>`).join('')}</div>` : ''}
  <div class="ucards l-${t.l}">${L.map(u => { const s = seenIn(u), d = S.done[u.id]; return `<button class="ucard ${d ? 'done' : u === nx ? 'next' : ''}" data-a="unit" data-x="${u.id}">${t.l === 'j' ? `<span class="kn uk">${u.items[0].c}</span>` : motif(u.motif)}<span><b>${esc(u.title)} ${lvTag(u.lv)}</b><small><span class="kn">${u.kana}</span> ${exPh(u.kana)}</small></span>${d ? doneTag(u.id) : big && s ? `<span class="pill">${s} sur ${u.items.length}</span>` : u === nx ? '<span class="pill">À suivre</span>' : ''}</button>`; }).join('')}</div>${sub === 'dialogues' ? vNf() + vTexts() : ''}`;
}

/* ---------- Petit dictionnaire ---------- */
const flat = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[’']/g, ' ').replace(/[^a-z0-9぀-鿿 ]/g, '').replace(/\s+/g, ' ').trim();
let DICO;
const dico = () => DICO ||= uniqBy([...ALL_ITEMS.map(p => ({ id: p.id, k: p.k, jp: p.jp, fr: p.kj ? p.wfr : p.fr, r: p.r, v: p.v })), ...WORDS.map((w, i) => ({ id: 'W' + i, k: w.k, jp: w.k, fr: w.fr, r: w.r, v: w.v }))], p => p.k.replace(/ /g, '') + '|' + flat(p.fr).replace(/^(le|la|les|l|un|une) /, '')).map(p => ({ ...p, f: ' ' + flat(p.fr) + ' ', q: flat(p.r).replace(/ /g, ''), j: p.k.replace(/ /g, '') + '|' + p.jp }));
function lookup(s) {
  const t = flat(s), z = t.replace(/ /g, '').replace(/ou|oo/g, 'o').replace(/uu/g, 'u'); // « kouban » trouve kōban if (!t) return [];
  const score = p => p.f.includes(` ${t} `) ? (p.f.trim().length < t.length + 5 ? 0 : 1) : p.j.includes(s.trim()) ? 1 : p.f.includes(' ' + t) ? 2 : z.length > 1 && p.q.startsWith(z) ? 3 : z.length > 2 && (p.q.includes(z) || p.f.includes(t)) ? 4 : 9;
  return dico().map(p => [score(p), p.k.length, p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 30).map(x => x[2]);
}
function dicoEvents() {
  const i = $('#dico'); if (!i) return;
  i.addEventListener('input', () => {
    const L = lookup(i.value), on = flat(i.value) || i.value.trim(); $('#phs').hidden = !!on;
    $('#dico-r').innerHTML = !on ? '' : L.length ? `<ul class="dres">${L.map(p => `<li><button data-a="show" data-x="${p.id}"><b>${esc(p.fr)}</b><span class="kn">${p.k.split(' ').map(t => `<span>${t}</span>`).join(' ')}</span><small>${p.r}</small>${ph(p.r)}</button>${sayBtn(p.v)}</li>`).join('')}</ul>` : '<p class="memo">Rien à ce nom. Essayez un mot plus simple, au singulier.</p>';
  });
}
