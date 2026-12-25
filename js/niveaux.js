// Niveaux du Cadre européen de référence pour les langues (CECR), avec l’équivalent approximatif
// au test officiel de japonais (JLPT), d’après la correspondance publiée par le JLPT.
const NIV = [null, { n: 'A1', t: 'Découverte', j: 'N5' }, { n: 'A2', t: 'Survie', j: 'N4' }, { n: 'B1', t: 'Seuil', j: 'N3' }, { n: 'B2', t: 'Avancé', j: 'N2' }];
// Niveau des étapes d’origine (A1 si absent) : d’après le niveau de leur vocabulaire et de leurs kanji
const LV_OLD = {"M04":2,"M05":2,"M07":2,"M09":2,"M17":2,"M18":2,"M20":2,"M22":3,"J04":2,"J05":2,"J07":2,"J08":2,"V11":2,"V12":2,"V13":2,"V14":2,"V15":2,"V16":2,"V17":2,"V18":2,"V19":2,"V20":2,"D01":2,"D02":2,"D03":2,"D04":2,"D05":2,"D06":2,"D07":2,"D08":2,"D09":2,"D10":2,"D11":2,"D12":2};
// Chaque ligne est rangée du plus facile au plus difficile, dans l’ordre d’origine à niveau égal
[UNITS, THEMES, DIALOGUES, GRAMMAR, KANJI].forEach(L => { L.forEach((u, i) => { u.lv = u.lv || LV_OLD[u.id] || 1; u.o = i; }); L.sort((a, b) => a.lv - b.lv || a.o - b.o); });

// « Noms 12 » ne dit rien : le titre reprend deux mots de la leçon
const clear = fr => fr.replace(/\([^)]*\)/g, '').split(/[;,:]/)[0].replace(/\s+/g, ' ').trim();
[THEMES, KANJI].forEach(L => L.forEach(u => {
  if (!/ \d+$/.test(u.title)) return;
  const w = [...new Set(u.items.map(p => clear(p.fr)))].filter(x => x.length > 2 && x.length <= 18 && !/[!?…/]/.test(x)), a = [...w].find(x => x.length <= 14) || w[0], b = w.find(x => x !== a && x.length <= 14 && a.length + x.length <= 22) || w.find(x => x !== a);
  if (a && b) { const t = `${a}, ${b}`; u.title = t[0].toUpperCase() + t.slice(1); }
}));

// Toutes les lignes réunies : sert à la recherche par identifiant et aux révisions
const LINES = { v: UNITS, m: THEMES, d: DIALOGUES, g: GRAMMAR, j: KANJI };
const ALL_UNITS = Object.values(LINES).flat();
const ALL_ITEMS = ALL_UNITS.flatMap(u => u.items);
const ITEM = new Map(ALL_ITEMS.map(x => [x.id, x]));
ALL_UNITS.forEach(u => u.items.forEach(p => { p.u = u.id; })); // leçon de chaque mot : son identifiant ne la donne plus depuis le rangement par thème
const lvTag = (lv = 1) => `<span class="lvt" data-l="${lv}" title="Niveau ${NIV[lv].n} · ${NIV[lv].t} (≈ JLPT ${NIV[lv].j})">${NIV[lv].n}</span>`;
