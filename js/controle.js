/* ---------- Tampon en deux temps ---------- */
// La leçon donne un tampon provisoire. Un court contrôle, réussi au moins trois jours plus tard, le rend définitif.
// S.done[id] = { stars, d : jour du tampon, c : jour où le contrôle s'ouvre, v : jour où il est devenu définitif }
const CHECK_WAIT = 3, CHECK_PASS = 0.8, CHECK_N = 8;
const checkDay = d => d.c || (d.d || 0) + CHECK_WAIT;
const sealed = id => !!S.done[id]?.v;
const canCheck = id => { const d = S.done[id]; return !!d && !d.v && checkDay(d) <= today(); };
const toCheck = () => [...STATIONS, ...ALL_UNITS].filter(u => canCheck(u.id)).sort((a, b) => checkDay(S.done[a.id]) - checkDay(S.done[b.id]));
const dayText = n => new Date(n * 864e5).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');

// Fin d'une leçon : garde ce qui est déjà gagné. Refaire la leçon repousse le contrôle au lendemain au plus tôt.
// direct : contrôle passé sans avoir fait la leçon, donc acquis avant de venir
function stampDone(id, acc, direct) {
  const old = S.done[id], d = S.done[id] = { ...old, stars: Math.max(old?.stars || 0, acc >= 0.95 ? 3 : acc >= 0.8 ? 2 : 1), d: old?.d || today() };
  if (!old) bump('st');
  if (!old && direct) d.v = today();
  if (!d.v) d.c = old ? Math.max(checkDay(d), today() + 1) : today() + CHECK_WAIT;
  return !old;
}
// Le tampon provisoire se mérite : au moins 80 % de bonnes réponses du premier coup, le même seuil qu'au contrôle
const STAMP_MIN = 0.8;
const notYet = (name, go, id) => ({ title: 'Presque', text: `Il faut 80 % de bonnes réponses du premier coup pour le tampon de « ${esc(name)} ». Refaites la leçon : ce qui a résisté reviendra en premier.`, bonus: 0, next: [go, id, 'Refaire la leçon'] });
const stampTitle = (id, name, first) => `${esc(name)}, ${!first ? 'c’est révisé' : sealed(id) ? 'tampon définitif !' : 'tampon provisoire !'}`;
const stampNote = id => sealed(id) ? '' : `Un court contrôle le rendra définitif, à partir du ${dayText(checkDay(S.done[id]))}.`;
// Sur la fiche d'une leçon, et dans les listes
const stampState = id => `<p class="sub">${sealed(id) ? `Tampon définitif, confirmé le ${dayText(S.done[id].v)}` : canCheck(id) ? 'Tampon provisoire : le contrôle est ouvert' : `Tampon provisoire : contrôle à partir du ${dayText(checkDay(S.done[id]))}`}</p>`;
const doneTag = id => canCheck(id) ? '<span class="pill due">À confirmer</span>' : stars(S.done[id].stars);

const checkBtn = id => `<button class="btn big" data-a="check" data-x="${id}">${icon('check')}Passer le contrôle</button>`;

// Huit questions mêlées, dont la majorité à écrire ou construire sans aide : à chaque tour, un même élément change d'exercice
function checkSteps(u) {
  const mix = (L, types) => { const q = shuffle(L); return Array.from({ length: CHECK_N }, (_, i) => [q[i % q.length], types[(i % q.length + Math.floor(i / q.length)) % types.length]]); };
  if (u.kana && 'hk'.includes(u.line)) {
    if (!u.kana.length) return sample(WORDS.filter(w => w.s === u.line && w.n === 14), CHECK_N).map((w, i) => ({ t: ['wtype', 'wread', 'build', 'wread'][i % 4], w }));
    return mix(u.kana, ['type', 'trace', 'listen', 'type', 'trace', 'find']).map(([k, t]) => t !== 'trace' ? { t, k } : STROKES[k] ? { t, k, free: 1 } : { t: 'read', k });
  }
  if (u.line === 'd') { // vos répliques courtes s'écrivent, deux au plus
    const mine = sample(u.items.filter(p => p.who === 'b' && canWrite(p)), 2);
    return sample(u.items.map((p, i) => ({ t: mine.includes(p) ? 'pwrite' : p.who === 'a' ? 'heard' : 'reply', u: mine.includes(p) ? undefined : u, p, i })), CHECK_N).sort((a, b) => a.i - b.i);
  }
  return mix(u.items, { v: ['pwrite', 'order', 'plisten', 'pwrite', 'order', 'pmean'], m: ['pwrite', 'spell', 'plisten', 'pwrite', 'spell', 'pmean'], g: ['hole', 'order', 'hole', 'plisten'], j: ['pread', 'kfind', 'kmean', 'kword'] }[u.line])
    .map(([p, t]) => ({ t: (t === 'order' && p.tk.length < 3) || (t === 'pwrite' && !canWrite(p)) ? 'pjp' : t, p }));
}
function startCheck(id) {
  const st = stationById(id), u = st || unitById(id); if (!canCheck(id)) return; closeSheet();
  S.done[id].c = today() + 1; save(); // un seul essai par jour, même abandonné
  startSession({ line: u.line, test: true, check: true, steps: checkSteps(u), onEnd: ({ acc }) => {
    const d = S.done[id], name = u.city || u.title;
    if (acc < CHECK_PASS) return { title: 'Pas encore', text: `« ${esc(name)} » garde son tampon provisoire. Refaites la leçon : le contrôle rouvre demain.`, bonus: 0, next: [st ? 'station-go' : 'unit-go', id, 'Refaire la leçon'] };
    d.v = today(); delete d.c; bump('v'); const nx = toCheck()[0];
    return { stamp: u, title: `${esc(name)}, tampon définitif !`, text: 'Vous le saviez encore plusieurs jours après : il est bien gagné.', bonus: 20, next: nx ? ['check', nx.id, `Contrôle suivant : ${esc(nx.city || nx.title)}`] : undefined };
  } });
}
A.check = startCheck;
