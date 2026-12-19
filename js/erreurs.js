// Les erreurs : le quai de correction en fin de séance, et le carnet d'erreurs.
// Repère d'une erreur : « k:シ » un kana, « w:すし » un mot des gares, « p:M01.3 » un mot, une phrase ou un kanji.

const errKnown = id => id[0] === 'k' ? !!KANA[id.slice(2)] : id[0] === 'w' ? WORDS.some(w => w.k === id.slice(2)) : ITEM.has(id.slice(2));
const errIds = () => Object.keys(S.err).filter(errKnown);
const twinText = (a, b) => TWINS.find(x => x[0].includes(a) && x[0].includes(b))?.[1] || '';

// Les erreurs en clair : les kana en pastilles, le reste en liste, toujours avec la prononciation et le sens
function errHTML(ids, act = 'say', max = 40) {
  const ks = ids.filter(id => id[0] === 'k').map(id => id.slice(2)), L = ids.filter(id => id[0] !== 'k').map(id => id[0] === 'w' ? WORDS.find(w => w.k === id.slice(2)) : ITEM.get(id.slice(2)));
  const row = p => `<li><div><span class="kn">${p.kj ? p.jp : p.tk ? phraseHTML(p) : p.k}</span><small>${p.r}</small>${ph(p.r)}</div><span>${p.kj ? `${esc(p.wfr)}<small><span class="kn">${p.c}</span> ${esc(p.fr)}</small>` : esc(p.fr)}</span>${sayBtn(p.v)}</li>`;
  return (ks.length ? `<div class="errk">${ks.map(k => `<button class="chip" data-a="${act}" data-x="${k}"><span class="kn">${k}</span><small>${KANA[k].r} ${phK(k)}</small></button>`).join('')}</div>` : '')
    + (L.length ? `<ul class="plist">${L.slice(0, max).map(row).join('')}</ul>${L.length > max ? `<p class="sub">… et ${L.length - max} de plus.</p>` : ''}` : '');
}

/* ---------- Le quai de correction ---------- */
// Tous les exercices possibles sur un élément ; on choisit d'abord un autre genre que celui qui a été raté
function drills(id) {
  const x = id.slice(2), v = hasVoice(), on = L => L.filter(Boolean);
  if (id[0] === 'k') return on(['read', 'find', v && 'listen', STROKES[x] && 'trace']).map(t => t === 'trace' ? { t, k: x, free: 1 } : { t, k: x });
  if (id[0] === 'w') { const w = WORDS.find(y => y.k === x); return on(['build', 'wread', fine() && 'wtype']).map(t => ({ t, w })); }
  const p = ITEM.get(x), n = splitKana(p.k).length;
  return on(p.kj ? ['kmean', 'kfind', 'kword'] : p.hole >= 0 ? ['hole', p.tk.length >= 4 && 'order', v ? 'plisten' : 'pmean']
    : ['pmean', 'pjp', v && 'plisten', p.id[0] === 'M' && !p.k.includes(' ') && n > 1 && n < 9 && 'spell', p.tk.length >= 3 && 'order']).map(t => ({ t, p }));
}
const drillsFor = e => { const L = shuffle(drills(e.id).filter(s => s.t !== e.t)); if (e.x && e.t !== 'twin' && twinText(e.id.slice(2), e.x)) L.unshift({ t: 'twin', k: e.id.slice(2), o: e.x }); return L; };
// Peu d'éléments : deux exercices différents pour chacun
const rounds = (E, few) => { const plans = E.map(drillsFor); return [0, ...(E.length <= few ? [1] : [])].flatMap(r => shuffle(plans).map(L => L[r]).filter(Boolean)); };
function openQuai() {
  if (ses.test || ses.quai || !ses.errs.size) return false;
  const E = [...ses.errs.values()].sort((a, b) => b.n - a.n).slice(0, 10);
  ses.quai = ses.steps.length;
  ses.steps.push({ t: 'quai', E }, ...rounds(E, 4).map(s => ({ ...s, redo: 1, quai: 1 })));
  return true;
}
T.quai = (q, { E }) => {
  q.innerHTML = `<div class="rule quai"><p class="ask">Quai de correction</p>${pon('ok')}<h2>${E.length > 1 ? `${E.length} erreurs à reprendre` : 'Une erreur à reprendre'} avant l’arrivée</h2><p class="lead">On y revient autrement, avec un autre exercice. Regardez bien, puis c’est à vous.</p>${errHTML(E.map(e => e.id))}</div>`;
  contBtn('Corriger mes erreurs');
};

/* ---------- Le carnet d'erreurs ---------- */
const mixList = () => Object.entries(S.mix).map(([p, n]) => [...p.split('|'), n]).filter(([a, b]) => KANA[a] && KANA[b] && (S.err['k:' + a] || S.err['k:' + b])).sort((x, y) => y[2] - x[2]);
const errKind = id => { if (id[0] === 'k') return 'Kana'; if (id[0] === 'w') return 'Mots'; const p = ITEM.get(id.slice(2)); return p.kj ? 'Kanji' : p.hole >= 0 ? 'Grammaire' : p.id[0] === 'M' ? 'Mots' : 'Phrases'; };
function vErrors() {
  const ids = errIds().sort((a, b) => S.err[b].n - S.err[a].n), half = ids.filter(id => S.err[id].c).length, mx = mixList().slice(0, 6);
  const stat = (b, t) => `<div><dt>${t}</dt><dd>${b}</dd></div>`;
  const head = `<section class="me errs-h">${pon(ids.length ? 'ok' : 'joy')}<div><h2>${ids.length ? `${plural(ids.length, 'erreur')} à corriger` : 'Aucune erreur en attente'}</h2><p class="sub">${ids.length ? 'Une erreur sort du carnet après deux réussites, deux jours différents.' : 'Ce que vous raterez dans les leçons viendra se ranger ici, pour être retravaillé.'}</p></div><dl>${stat(ids.length - half, 'À reprendre')}${stat(half, 'Réussies une fois')}${stat(S.fixed, 'Sorties du carnet')}</dl></section>`;
  if (!ids.length) return head;
  return `${head}<button class="btn big errs-go" data-a="errs">${icon('redo')}Corriger mes erreurs</button>
  ${mx.length ? `<section class="errs"><h2>Vos confusions</h2><div class="mixes">${mx.map(([a, b, n]) => `<div class="mixc"><p class="mixk">${[a, b].map(k => `<span><b class="kn">${k}</b>${KANA[k].r} ${phK(k)}</span>`).join('')}</p><p>${twinText(a, b) ? esc(twinText(a, b)) : `Confondus ${n} fois.`}</p><button class="link" data-a="duel" data-x="${a}|${b}">${icon('play')}Les départager</button></div>`).join('')}</div></section>` : ''}
  ${['Kana', 'Mots', 'Phrases', 'Grammaire', 'Kanji'].map(g => [g, ids.filter(id => errKind(id) === g)]).filter(x => x[1].length).map(([g, L]) => `<section class="errs"><h2>${g} <small>${L.length}</small></h2>${errHTML(L, 'kana')}</section>`).join('')}`;
}
// Une séance tirée du carnet : d'abord ce qui n'a pas encore été réussi aujourd'hui, puis le plus souvent raté
A.errs = () => {
  const t = today(), E = errIds().sort((a, b) => (S.err[a].u === t) - (S.err[b].u === t) || S.err[b].n - S.err[a].n).slice(0, 12).map(id => ({ id }));
  if (!E.length) return toast('Votre carnet d’erreurs est vide.');
  const was = S.fixed;
  startSession({ line: KANA[E[0].id.slice(2)]?.s || 'v', steps: rounds(E, 5), onEnd: () => ({ title: 'Carnet mis à jour', text: S.fixed > was ? `${plural(S.fixed - was, 'erreur sortie', 'erreurs sorties')} du carnet.` : 'Ce que vous venez de réussir sortira du carnet après une autre réussite, un autre jour.', bonus: 10 }) });
};
A.duel = x => {
  const [a, b] = x.split('|'), txt = twinText(a, b) || [a, b].map(k => `${k} : ${(MEMO[k] || label(k)).replace(/\*\*/g, '')}`).join(' ');
  startSession({ line: KANA[a].s, steps: [{ t: 'rule', r: ['Ne plus les confondre', `${a} · ${b}`, txt] }, { t: 'twin', k: a, o: b }, { t: 'read', k: b }, { t: 'twin', k: b, o: a }, { t: 'listen', k: a }, { t: 'find', k: b }, ...[a, b].filter(k => STROKES[k]).map(k => ({ t: 'trace', k, free: 1 })), { t: 'listen', k: b }, { t: 'read', k: a }], onEnd: () => ({ title: `${a} et ${b}, départagés`, bonus: 10 }) });
};
A['errs-open'] = () => { closeStage(); go('carnet/erreurs'); };
