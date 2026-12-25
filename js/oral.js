// Oral : on dit la phrase au micro, le navigateur la reconnaît et l'appli la compare à la bonne réponse.
// La reconnaissance de la voix est celle du navigateur (Chrome, Edge, Safari) ; l'application n'enregistre rien.
const recCls = () => window.SpeechRecognition || window.webkitSpeechRecognition;
const micOK = () => !!recCls() && S.cfg.mic !== false && !ses?.nomic;
// Sans reconnaissance de la voix (Firefox…), on dit la phrase de mémoire puis on se juge soi-même
const selfOK = () => !recCls() && S.cfg.mic !== false && !ses?.nomic;
// Suivi de l'oral, phrase par phrase : réussites, échecs, dernier résultat. L'atelier d'oral reprend d'abord les phrases ratées.
const oralMark = (id, ok) => { const o = S.oral[id] ||= { ok: 0, ko: 0 }; ok ? o.ok++ : o.ko++; o.last = ok ? 1 : 0; o.d = today(); };
const oralWeak = p => { const o = S.oral[p.id], e = S.ph[p.id]; return (o ? (o.ko + 1) / (o.ok + o.ko + 2) + (o.last ? 0 : 0.4) : 0.7) + (e ? (e.ko + 1) / (e.ok + e.ko + 2) * 0.5 : 0) + Math.random() * 0.15; };
const byWeakPh = a => [...a].map(p => [oralWeak(p), p]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
let rec = null;

// Comparaison : ponctuation et espaces retirés, katakana en hiragana, mots en kanji remplacés par leur lecture quand on la connaît
const oralNorm = s => toHira(String(s).normalize('NFKC')).replace(/[\s、。,.!?！？・「」『』〜~…ー\-]/g, '');
let READ;
const readings = () => READ ||= uniqBy(dico().filter(p => /[一-龯々]/.test(p.jp) && !/\s/.test(p.jp) && !/\s/.test(p.k)), p => p.jp).sort((a, b) => b.jp.length - a.jp.length).map(p => [p.jp, oralNorm(p.k)]);
const toKana = s => { for (const [j, k] of readings()) if (s.includes(j)) s = s.split(j).join(k); return s; };
const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
// Mots courts : une seule lettre de travers change souvent le mot (なんでも, なんとも), on demande alors le mot exact
const sim = (a, b) => { if (!a || !b) return 0; const m = Math.max(a.length, b.length), v = 1 - lev(a, b) / m; return m <= 4 && v < 1 ? v * 0.9 : v; };
function oralScore(heard, p) {
  const jp = oralNorm(p.jp || p.k), kana = oralNorm(p.k);
  return Math.max(0, ...heard.map(h => { const n = oralNorm(h); const nk = oralNorm(toKana(n)); return Math.max(sim(n, jp), sim(n, kana), sim(nk, kana), [[n, jp], [nk, kana]].some(([x, y]) => y.length > 2 && x.startsWith(y) && x.length - y.length <= 3) ? 0.9 : 0); })); // la bonne phrase suivie d’un petit mot (« です », « か ») compte
}
const OK_AT = 0.75;

const MIC_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
T.speak = (q, s) => {
  const { p, mode } = s;
  if (!micOK()) return selfOK() && mode === 'recall' ? selfSpeak(q, s) : T[mode === 'recall' ? 'pjp' : 'plisten'](q, s);
  s.tries = 0; s.self = 0;
  q.innerHTML = `<p class="ask">${mode === 'recall' ? 'Dites-le en japonais' : 'Écoutez, puis répétez à voix haute'}</p><div class="pcard oral">${mode === 'recall'
    ? `<h2>${esc(p.fr)}</h2><p class="sub">Dites la phrase en japonais.</p>`
    : `<div class="kn phrase">${phraseHTML(p)}</div><p class="sub">${p.r} ${sayBtn(p.v, 'lg')}</p>${ph(p.r)}<p class="sub">${esc(p.fr)}</p>`}
    <button class="mic" data-a="mic" aria-label="Parler au micro">${MIC_SVG}</button><p class="mic-st" aria-live="polite">Touchez le micro, puis parlez.</p></div>`;
  $('#foot').innerHTML = `<button class="link" data-a="nomic">Je ne peux pas parler maintenant</button>`;
  if (mode !== 'recall') setTimeout(() => say(p.v), 250);
};
function selfSpeak(q, s) {
  s.self = 1;
  q.innerHTML = `<p class="ask">Dites-le en japonais</p><div class="pcard oral"><h2>${esc(s.p.fr)}</h2><p class="sub">Dites la phrase à voix haute, de mémoire, puis vérifiez.</p><div class="oself"></div></div>`;
  $('#foot').innerHTML = `<button class="btn big" data-a="oshow">Voir la réponse</button><button class="link" data-a="nomic">Je ne peux pas parler maintenant</button>`; ses.enter = A.oshow;
}
const selfStep = () => { const s = ses && !ses.locked && ses.steps[ses.i]; return s?.t === 'speak' && s.self ? s : null; };
A.oshow = () => {
  const s = selfStep(); if (!s) return;
  $('#q .oself').innerHTML = `<div class="kn phrase">${phraseHTML(s.p)}</div><p class="sub">${s.p.r} ${sayBtn(s.p.v, 'lg')}</p>${ph(s.p.r)}`; say(s.p.v);
  $('#foot').innerHTML = `<p class="sub">L’avez-vous dite juste ?</p><button class="btn big" data-a="ogood">Oui, je l’ai dite</button><button class="btn ghost" data-a="obad">Pas encore</button>`; ses.enter = null;
};
const selfEnd = ok => { const s = selfStep(); if (!s) return; oralMark(s.p.id, ok); ses.given = ''; const good = `<span class="kn cut">${phraseHTML(s.p)}</span> ${ph(s.p.r)}`;
  ok ? result(true, { ph: s.p.id, voice: s.p.v, msg: good }) : result(false, { ph: s.p.id, voice: s.p.v, slow: true, msg: good, memo: 'Répétez-la plusieurs fois à voix haute, puis redites-la de mémoire.' }); };
// Bilan pour le carnet : phrases dont le dernier essai à l’oral était juste, et celles à retravailler
const oralSum = () => { const v = Object.values(S.oral || {}), ok = v.filter(o => o.last).length; return v.length ? ok + (v.length > ok ? ` (${v.length - ok} à retravailler)` : '') : '–'; };
A.ogood = () => selfEnd(true); A.obad = () => selfEnd(false);
const micSay = (t, on) => { const m = $('#q .mic'), st = $('#q .mic-st'); if (m) m.classList.toggle('on', !!on); if (st) st.innerHTML = t; };
function micStop() { if (rec) { rec.onresult = rec.onerror = rec.onend = null; try { rec.abort(); } catch (e) { } rec = null; } }
A.mic = () => {
  if (!ses || ses.locked) return;
  const s = ses.steps[ses.i], me = ses, at = ses.i; if (s.t !== 'speak') return;
  if (rec) { rec.stop(); return; } // deuxième appui : on arrête d'écouter
  const R = recCls(); if (!R) return;
  synth?.cancel(); rec = new R(); rec.lang = 'ja-JP'; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false;
  let got = false;
  rec.onresult = e => {
    got = true; micStop(); if (ses !== me || ses.i !== at) return;
    const heard = [...e.results[0]].map(a => a.transcript).filter(Boolean), sc = oralScore(heard, s.p), best = heard[0] || '';
    const good = `<span class="kn cut">${phraseHTML(s.p)}</span> ${ph(s.p.r)}`, saidIt = best ? `Entendu : <span class="kn" lang="ja">${esc(best)}</span>` : '';
    if (sc >= OK_AT) return oralMark(s.p.id, true), result(true, { ph: s.p.id, voice: s.p.v, msg: `${saidIt}<br>${good}` });
    if (++s.tries < 2) { micSay(`${saidIt ? saidIt + '. ' : ''}Pas tout à fait : écoutez et réessayez.`); say(s.p.v, 0.7); return; }
    ses.given = best ? `<span class="kn" lang="ja">${esc(best)}</span>` : ''; oralMark(s.p.id, false);
    result(false, { ph: s.p.id, voice: s.p.v, slow: true, msg: good, memo: 'Écoutez bien le modèle, puis répétez-le plusieurs fois à voix haute.' });
  };
  rec.onerror = e => {
    micStop(); if (ses !== me) return;
    const off = { 'not-allowed': 'Le micro est refusé. Autorisez-le dans votre navigateur, ou coupez les exercices au micro dans les Réglages.', 'service-not-allowed': 'Ce navigateur ne permet pas la reconnaissance de la voix ici.', 'audio-capture': 'Aucun micro n’a été trouvé sur cet appareil.', network: 'La reconnaissance de la voix a besoin d’Internet. Les exercices au micro reviendront une fois connecté.' }[e.error];
    if (off) { ses.nomic = true; micSay(off); contBtn(); return; }
    micSay(e.error === 'no-speech' ? 'Je n’ai rien entendu. Touchez le micro et parlez un peu plus fort.' : 'Je n’ai pas compris. Touchez le micro et réessayez.');
  };
  rec.onend = () => { if (!got) { const st = $('#q .mic-st'); $('#q .mic')?.classList.remove('on'); if (st && /J’écoute/.test(st.textContent)) st.textContent = 'Je n’ai rien entendu. Touchez le micro et réessayez.'; } rec = null; };
  try { rec.start(); micSay('J’écoute… parlez maintenant.', true); } catch (e) { rec = null; }
};
// Pas de micro sous la main : on passe, sans compter de faute, et les autres exercices au micro de la séance sont remplacés
A.nomic = () => { micStop(); if (!ses) return; ses.nomic = true; next(); };
const _close = closeStage; closeStage = function () { micStop(); return _close.apply(this, arguments); };

// Atelier d'oral : les phrases déjà vues, les plus fragiles d'abord, à dire au micro
A.oral = () => {
  if (S.cfg.mic === false) return toast('Les exercices au micro sont coupés dans les Réglages.');
  const seen = ALL_ITEMS.filter(p => S.ph[p.id] && !p.kj && p.k.length < 30);
  if (seen.length < 4) return toast('Faites d’abord une ou deux leçons de la ligne Voyage : l’atelier fait redire ce que vous avez appris.');
  const pool = byWeakPh(seen).slice(0, 30);
  const steps = (pool.length >= 8 ? pool.slice(0, 10) : sample(seen, 10)).map((p, i) => ({ t: 'speak', p, mode: i % 2 ? 'recall' : 'repeat' }));
  startSession({ line: 'v', steps, onEnd: () => ({ title: 'Atelier d’oral terminé', text: 'Parler à voix haute fixe les mots bien mieux que les lire. Revenez souvent, même cinq minutes.', bonus: 10 }) });
};
