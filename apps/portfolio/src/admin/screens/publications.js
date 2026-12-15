// Publications: list, Paste a DOI (Crossref), edit fields and theme.
import { h, textField, selectField, toast, nextId } from '../ui.js';
import { app, edit, publishParts } from '../app.js';

const PLACEHOLDER = /\b(to add|to confirm)\b/i;

export function normalizeDoi(s) {
  return String(s || '').trim().replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '').trim();
}

function initials(given) {
  return String(given || '').trim().split(/\s+/).filter(Boolean)
    .map((part) => part.split('-').map((p) => (p.endsWith('.') && p.length <= 3 ? p : p.charAt(0).toUpperCase() + '.')).join('-'))
    .join(' ');
}

const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** Fetch a paper from Crossref. Throws a plain message when it cannot. */
export async function fetchDoi(doi) {
  const clean = normalizeDoi(doi);
  if (!/^10\.\d{4,9}\/\S+$/.test(clean)) throw new Error('That does not look like a DOI. A DOI starts with 10. and has a slash, for example 10.1007/s00285-026-02382-6.');
  let res;
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 10000);
    res = await fetch('https://api.crossref.org/works/' + encodeURIComponent(clean), { signal: ctl.signal, headers: { Accept: 'application/json' } });
    clearTimeout(t);
  } catch {
    throw new Error('Could not reach Crossref, so nothing was filled in. Check your connection, or type the details below yourself.');
  }
  if (res.status === 404) throw new Error('Crossref does not know this DOI. Check it, or type the details below yourself.');
  if (!res.ok) throw new Error('Crossref did not answer (error ' + res.status + '). Try again later, or type the details below yourself.');
  const m = (await res.json()).message || {};
  const parts = m.issued?.['date-parts']?.[0] || m['published-print']?.['date-parts']?.[0] || m['published-online']?.['date-parts']?.[0] || [];
  const journal = strip(m['container-title']?.[0] || m.publisher || '');
  const where = [m.volume, m['article-number'] || m.page].filter(Boolean);
  return {
    year: Number(parts[0]) || new Date().getFullYear(),
    authors: (m.author || []).map((a) => (a.given ? initials(a.given) + ' ' : '') + (a.family || a.name || '')).filter(Boolean).join(', '),
    title: strip(m.title?.[0] || ''),
    venue: journal + (where.length ? ' ' + where.join(', ') : ''),
    doi: clean,
  };
}

function themeOptions(c) {
  const opts = (c.lab?.themes || []).map((t) => ({ value: t.id, label: t.name || t.id }));
  const used = new Set((c.publications || []).map((p) => p.theme).filter(Boolean));
  for (const u of used) if (!opts.some((o) => o.value === u)) opts.push({ value: u, label: u === 'more' ? 'More topics' : u });
  if (!opts.some((o) => o.value === 'more')) opts.push({ value: 'more', label: 'More topics' });
  return opts;
}

export default {
  async render(view, { params }) {
    let q = '';
    let theme = 'all';
    let current = null; // index in publications, or 'new'
    let draftPaper = null;

    const listBox = h('div', { class: 'a-card' });
    const side = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'pub-ed-h' });
    const countEl = h('span');

    const pubs = () => app.draft.publications || (app.draft.publications = []);

    const drawList = () => {
      const opts = themeOptions(app.draft);
      const needle = q.toLowerCase();
      const rows = pubs().map((p, i) => ({ p, i })).filter(({ p }) =>
        (theme === 'all' || p.theme === theme) && (!needle || [p.title, p.authors, p.venue, p.year, p.doi].join(' ').toLowerCase().includes(needle)));
      countEl.textContent = rows.length + ' of ' + pubs().length + ' papers';
      listBox.replaceChildren(h('ul', { class: 'rows', 'aria-label': 'Papers' }, rows.map(({ p, i }) => h('li', null, h('button', {
        type: 'button', class: 'row-btn', 'aria-current': current === i ? 'true' : null,
        onclick: () => { current = i; draftPaper = null; drawList(); drawSide(true); },
      }, h('span', { class: 'pub-row' },
        h('span', { class: 'y' }, String(p.year || '')),
        h('span', null, h('span', { class: 't' }, p.title || '(no title)'), h('span', { class: 'v' }, [p.venue, p.authors].filter(Boolean).join('. '))),
        PLACEHOLDER.test([p.title, p.authors, p.venue].join(' ')) ? h('span', { class: 'pill pill-draft' }, 'To check') : h('span', { class: 'a-small a-muted' }, opts.find((o) => o.value === p.theme)?.label || '')))))));
      if (!rows.length) listBox.append(h('p', { class: 'empty' }, 'No papers match.'));
    };

    const paperForm = (paper, onField) => {
      const opts = themeOptions(app.draft);
      return h('div', { class: 'fields' },
        textField({ label: 'Title', value: paper.title, multiline: true, rows: 2, hint: 'Paper titles keep their own spelling and hyphens.', oninput: (v) => onField('title', v) }),
        textField({ label: 'Authors', value: paper.authors, multiline: true, rows: 2, hint: 'As they appear in the paper, for example A. Busalacchi, N. K. Vaidya', oninput: (v) => onField('authors', v) }),
        textField({ label: 'Journal, volume and pages', value: paper.venue, oninput: (v) => onField('venue', v) }),
        h('div', { class: 'f-row' },
          textField({ label: 'Year', value: String(paper.year ?? ''), type: 'number', inputmode: 'numeric', oninput: (v) => onField('year', v ? Number(v) : '') }),
          selectField({ label: 'Theme', value: paper.theme, options: opts, onchange: (v) => onField('theme', v) })),
        textField({ label: 'DOI', value: paper.doi || '', hint: 'For example 10.1007/s00285-026-02382-6. It links the paper to its journal page.', spellcheck: 'false', oninput: (v) => onField('doi', normalizeDoi(v)) }));
    };

    const doiBox = (onFilled) => {
      const msg = h('p', { role: 'status', class: 'a-small', style: { margin: '10px 0 0' } });
      const input = textField({ label: 'Paste a DOI', value: '', placeholder: '10.1007/…', spellcheck: 'false' });
      const btn = h('button', { type: 'submit', class: 'btn btn-primary', style: { minHeight: '48px' } }, 'Fill in');
      const form = h('form', { class: 'doi-box' }, input, btn);
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const doi = normalizeDoi(input.control.value);
        if (!doi) { input.control.focus(); return; }
        const dup = pubs().findIndex((p) => normalizeDoi(p.doi).toLowerCase() === doi.toLowerCase());
        if (dup >= 0) { msg.style.color = 'var(--a-warn-ink)'; msg.textContent = 'This paper is already in your list: ' + pubs()[dup].title; return; }
        btn.disabled = true;
        msg.style.color = 'var(--a-muted)';
        msg.textContent = 'Asking Crossref…';
        try {
          const paper = await fetchDoi(doi);
          msg.style.color = 'var(--a-ok)';
          msg.textContent = 'Filled in from Crossref. Check the details, pick a theme and press Add paper.';
          onFilled(paper, true);
        } catch (err) {
          msg.style.color = 'var(--a-warn-ink)';
          msg.textContent = err.message;
          onFilled({ doi: /^10\./.test(doi) ? doi : '' }, false, err.message);
        } finally { btn.disabled = false; }
      });
      return h('div', null, form, msg);
    };

    const drawSide = (focus) => {
      side.replaceChildren();
      if (current === 'new') {
        const p = draftPaper;
        side.append(h('h2', { id: 'pub-ed-h', class: 'a-h2-serif', tabindex: '-1' }, 'Add a paper'),
          h('p', { class: 'a-help' }, 'Paste a DOI and the details fill in by themselves. You can also type them.'),
          doiBox((paper, ok, err) => { draftPaper = { ...p, ...paper }; drawSide(); side.querySelector(ok ? '#pub-add' : 'textarea')?.focus(); if (err) side.querySelector('.doi-note').textContent = err; }),
          h('p', { class: 'doi-note a-small a-muted', role: 'status', style: { margin: '8px 0 0' } }),
          h('hr', { style: { border: 0, borderTop: '1px solid var(--a-rule)', margin: '20px 0' } }),
          paperForm(p, (k, v) => { p[k] = v; }),
          h('div', { class: 'form-actions', style: { marginTop: '20px' } },
            h('button', { type: 'button', id: 'pub-add', class: 'btn btn-primary', onclick: () => {
              if (!String(p.title || '').trim()) { toast('Add the title first.', { kind: 'err' }); side.querySelector('textarea')?.focus(); return; }
              const paper = { year: Number(p.year) || new Date().getFullYear(), authors: p.authors || '', title: p.title, venue: p.venue || '', theme: p.theme || 'more', doi: p.doi || '' };
              let idx = 0;
              edit((d) => {
                d.publications ??= [];
                idx = d.publications.findIndex((x) => Number(x.year) <= paper.year);
                if (idx < 0) idx = d.publications.length;
                d.publications.splice(idx, 0, paper);
              }, 'Publications: added a paper' + (paper.venue ? ' in ' + paper.venue.split(/\s\d/)[0] : ''), { immediate: true });
              current = idx; draftPaper = null;
              drawList(); drawSide(true);
              toast('Paper added to your draft. Press Publish papers to make it live.');
            } }, 'Add paper'),
            h('button', { type: 'button', class: 'btn', onclick: () => { current = null; draftPaper = null; drawSide(); } }, 'Cancel')));
      } else if (typeof current === 'number' && pubs()[current]) {
        const i = current;
        const p = pubs()[i];
        const note = 'Publications: edited “' + String(p.title).slice(0, 50) + '”';
        side.append(h('h2', { id: 'pub-ed-h', class: 'a-h2-serif', tabindex: '-1' }, 'Edit paper'),
          paperForm(p, (k, v) => edit((d) => { d.publications[i][k] = v; }, note)),
          h('div', { class: 'form-actions', style: { marginTop: '20px' } },
            p.doi ? h('button', { type: 'button', class: 'btn btn-sm', onclick: async (e) => {
              e.target.disabled = true;
              try {
                const got = await fetchDoi(p.doi);
                edit((d) => { const x = d.publications[i]; for (const k of ['title', 'authors', 'venue', 'year']) if (got[k]) x[k] = got[k]; }, note, { immediate: true });
                drawSide(); drawList();
                toast('Updated from Crossref.');
              } catch (err) { toast(err.message, { kind: 'err' }); e.target.disabled = false; }
            } }, 'Fill in again from the DOI') : null,
            p.doi ? h('a', { class: 'btn btn-sm', href: 'https://doi.org/' + p.doi, target: '_blank', rel: 'noopener' }, 'Open the journal page') : null,
            h('button', { type: 'button', class: 'btn btn-sm btn-danger', onclick: () => {
              const old = JSON.parse(JSON.stringify(p));
              edit((d) => d.publications.splice(i, 1), 'Publications: removed “' + String(old.title).slice(0, 50) + '”', { immediate: true });
              current = null; drawList(); drawSide();
              toast('Paper removed from your draft.', { action: 'Undo', onAction: () => { edit((d) => d.publications.splice(i, 0, old), 'Publications: put back “' + String(old.title).slice(0, 50) + '”', { immediate: true }); current = i; drawList(); drawSide(); } });
            } }, 'Remove this paper')));
        side.querySelectorAll('textarea, input').forEach((el) => el.addEventListener('input', () => drawListSoon()));
      } else {
        side.append(h('h2', { id: 'pub-ed-h', class: 'a-h2-serif' }, 'Add or edit a paper'),
          h('p', { class: 'a-help' }, 'Pick a paper to edit it, or add a new one from its DOI.'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => { current = 'new'; draftPaper = { theme: 'more' }; drawSide(true); } }, 'Add a paper'));
      }
      if (focus) side.querySelector('h2')?.focus();
    };
    let t;
    const drawListSoon = () => { clearTimeout(t); t = setTimeout(drawList, 600); };

    const searchId = nextId('q');
    const search = h('input', { id: searchId, class: 'input', type: 'search', placeholder: 'Search titles, authors or journals' });
    search.addEventListener('input', () => { q = search.value; drawList(); });
    const filt = selectField({ label: 'Theme', value: 'all', options: [{ value: 'all', label: 'All themes' }, ...themeOptions(app.draft)], onchange: (v) => { theme = v; drawList(); } });

    view.replaceChildren(
      h('div', { class: 'a-head' },
        h('div', null, h('div', { class: 'a-eyebrow' }, 'Library'), h('h1', { class: 'a-h1' }, 'Publications'),
          h('p', { class: 'a-lede' }, 'Your refereed papers, as they show on the DiMoLab research page. Paste a DOI to add one.')),
        h('div', { class: 'a-head-actions' },
          h('button', { type: 'button', class: 'btn', onclick: () => { current = 'new'; draftPaper = { theme: 'more' }; drawSide(true); } }, 'Paste a DOI'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => publishParts(['/publications', '/home/stats', '/lab/hero/stats'], 'Publications: published papers') }, 'Publish papers'))),
      h('div', { class: 'msg-layout' },
        h('div', null,
          h('div', { class: 'pub-tools' }, h('label', { class: 'f', for: searchId }, h('span', { class: 'f-label' }, 'Search'), search), filt),
          h('p', { class: 'a-small a-muted', style: { margin: '0 0 10px' } }, countEl),
          listBox),
        side));
    if (params.doi === '1') { current = 'new'; draftPaper = { theme: 'more' }; }
    drawList();
    drawSide(params.doi === '1');
    if (params.doi === '1') side.querySelector('input')?.focus();
    view.refresh = () => { if (typeof current === 'number' && !pubs()[current]) current = null; drawList(); drawSide(); };
  },
};
