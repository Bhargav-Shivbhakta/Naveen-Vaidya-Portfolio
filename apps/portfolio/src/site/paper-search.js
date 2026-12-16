// Smart paper search shared by the Publications page and the Research areas counts,
// so an area's count always matches what its link shows.

export const nz = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function edits(x, y) {
  if (Math.abs(x.length - y.length) > 2) return 9;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
  return d[x.length][y.length];
}

/** Search papers. Returns { rows: [{p, score, hits}], extra: [...synonyms used], fuzzy, searching }. */
export function search(list, q, syn, areaNames) {
  let rest = ' ' + nz(q).trim() + ' ';
  const needs = []; const extra = new Set(); let fuzzy = false;
  const SYN = {}; for (const [k, v] of Object.entries(syn || {})) SYN[nz(k)] = (v || []).map(nz);
  Object.keys(SYN).filter((k) => k.includes(' ')).forEach((k) => { if (rest.includes(' ' + k + ' ')) { needs.push([k, ...SYN[k]]); rest = rest.replace(' ' + k + ' ', ' '); } });
  rest.split(/[\s,]+/).filter(Boolean).forEach((w) => {
    const alts = [w];
    if (w.length > 4 && w.endsWith('s')) alts.push(w.slice(0, -1));
    (SYN[w] || SYN[w.replace(/s$/, '')] || []).forEach((x) => alts.push(x));
    needs.push(alts);
  });
  const rows = [];
  for (const p of list) {
    if (!needs.length) { rows.push({ p, score: 0, hits: [] }); continue; }
    const F = { t: nz(p.title), a: nz(p.authors), v: nz(p.venue), y: String(p.year), g: nz((p.tags || '') + ' ' + (p.theme === 'more' ? '' : areaNames[p.theme] || '')) };
    const toks = (F.t + ' ' + F.a + ' ' + F.v).split(/[^a-z0-9]+/).filter((x) => x.length > 3);
    let score = 0; const hits = []; let ok = true;
    for (const alts of needs) {
      let best = 0;
      alts.forEach((w, i) => {
        const isSyn = i > 0 && !alts[0].startsWith(w);
        const clean = w.replace(/[^a-z0-9 -]/g, '');
        if (!clean) return;
        const has = clean.length <= 3 ? (x) => new RegExp('(^|[^a-z0-9])' + reEsc(clean) + '([^a-z0-9]|$)').test(x) : (x) => x.includes(clean);
        let sc = 0;
        if (F.y === clean) sc = 4;
        if (has(F.t)) { sc = Math.max(sc, 3); hits.push(clean); }
        if (has(F.a)) sc = Math.max(sc, 3);
        if (has(F.g)) sc = Math.max(sc, 2);
        if (has(F.v)) sc = Math.max(sc, 1);
        if (sc && isSyn) { sc -= 0.5; extra.add(w); }
        best = Math.max(best, sc);
      });
      if (!best && alts[0].length >= 5) {
        const w = alts[0]; const lim = w.length >= 10 ? 2 : 1;
        const t = toks.find((x) => edits(w, x) <= lim);
        if (t) { best = 1.5; hits.push(t); fuzzy = true; }
      }
      if (!best) { ok = false; break; }
      score += best;
    }
    if (ok) rows.push({ p, score, hits });
  }
  return { rows, extra: [...extra], fuzzy, searching: needs.length > 0 };
}
