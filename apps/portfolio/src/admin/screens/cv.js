// CV (AdminCV): built from the site content. Pick a length, adjust each section, download Word or PDF.
import { h, nextId, radioGroup, switchBtn, toast, asset } from '../ui.js';
import { app, edit } from '../app.js';
import { CV_SECTIONS, PRESETS, MODES, cvSettings, estimate, printCv, downloadWord, printHtml, downloadHtmlAsWord } from '../cv-build.js';
import { buildFullCvHtml, estimateFull } from '../cv-full.js';
import { itemList, renderObjectInto } from '../fields.js';

const FULL = 3;
const isFull = (s) => s.preset === FULL && !s.custom;
const logoUrl = (c) => { const src = c.person?.logo; return src ? new URL(asset(src), location.href).href : ''; };
const fullHtml = (c, s, word) => buildFullCvHtml(c, s, { forWord: word, logoUrl: logoUrl(c) });

/** Show a document in a new tab without printing, so he can read it first. */
function openHtml(html) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.open(); w.document.write(html); w.document.close(); w.focus();
  return true;
}

/** The full CV, section by section: the top of the page, then every section with its parts and lines. */
function fullEditor(c, filePages) {
  const ctx = { note: 'CV' };
  const top = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'cv-top-h', style: { marginBottom: '24px' } },
    h('h2', { id: 'cv-top-h', class: 'a-h2', style: { marginTop: 0 } }, 'Top of the CV'),
    h('p', { class: 'a-help' }, 'Leave a box empty to use what the website already has. To change the department, college or university everywhere, use Contact, University and logo.'),
    renderObjectInto(h('div', { class: 'fields' }), 'cv.header', ctx));
  const guide = h('details', { class: 'guide-box', open: true },
    h('summary', null, 'How to fill in your CV'),
    h('ol', null,
      h('li', null, 'Open a section. Its heading is printed in capitals in the CV.'),
      h('li', null, 'If the section can fill in by itself from the website, choose where from. Papers, talks, students, classes, grants and awards then stay up to date with no typing.'),
      h('li', null, 'Under Lines you add yourself, press Add line and type the line exactly as it should read. Each line is numbered for you.'),
      h('li', null, 'Use Parts of this section for A, B, C parts, such as Invited Talks, Other Talks and Posters.'),
      h('li', null, 'Move sections and lines with Move to or the arrows. Press Read it in a new tab to see the result, then Download PDF or Download Word.')),
    h('p', { class: 'a-small a-muted', style: { margin: '10px 0 0' } }, 'Sections with nothing in them are left out of the CV by themselves. Your CV is now about ', h('span', { 'data-testid': 'cv-pages' }, filePages), '.'));
  const secs = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'cv-secs-h' },
    h('h2', { id: 'cv-secs-h', class: 'a-h2', style: { marginTop: 0 } }, 'Sections of your full CV'),
    guide,
    itemList('cv.sections', 'sections', 'Sections, in the order they appear in your CV', ctx));
  return h('div', { class: 'cv-full' }, top, secs);
}

export default {
  async render(view) {
    let note = '';
    const save = (patch, what) => edit((d) => {
      d.settings ??= {};
      d.settings.cv = { ...cvSettings(d), ...patch };
    }, 'CV: ' + what);

    const draw = (focusSel) => {
      const c = app.draft;
      const s = cvSettings(c);
      const est = estimate(c, s);
      if (isFull(s)) est.pages = estimateFull(c);
      const pageWord = est.pages === 1 ? 'page' : 'pages';

      const noteEl = h('p', { role: 'status', class: 'note', hidden: !note, style: { margin: '0 0 20px' } }, note);
      const say = (t) => { note = t; noteEl.textContent = t; noteEl.hidden = !t; };

      const presetLbl = nextId('pre');
      const presets = radioGroup({
        labelledby: presetLbl, className: 'presets', itemClass: 'card-choice', value: s.custom ? -1 : s.preset,
        options: PRESETS.map((p, i) => ({ value: i, p })),
        render: ({ p }) => [h('span', { class: 't' }, p.name), h('span', { class: 'd' }, p.d)],
        onchange: (i) => { save({ preset: i, modes: PRESETS[i].modes.slice(), custom: false }, PRESETS[i].name); draw('[role="radiogroup"].presets [aria-checked="true"]'); },
      });

      const table = h('section', { class: 'a-card', 'aria-labelledby': 'cv-sec-h' },
        h('h2', { id: 'cv-sec-h', class: 'sr-only' }, 'What goes in each section'),
        h('div', { class: 'cv-row lp-head', 'aria-hidden': 'true' }, h('span', null, 'Section'), h('span', null, 'Include')));
      CV_SECTIONS.forEach((sec, i) => {
        const n = sec.items(c).length;
        const nameId = nextId('cvs');
        table.append(h('div', { class: 'cv-row' },
          h('span', null, h('span', { id: nameId, style: { display: 'block', fontSize: '17px', fontWeight: 600 } }, sec.name), h('span', { class: 'a-small a-muted', style: { display: 'block' } }, sec.count(n, c))),
          radioGroup({
            labelledby: nameId, className: 'seg', itemClass: '', value: s.modes[i],
            options: MODES.map((label, j) => ({ value: j, label })),
            onchange: (j) => { const m = s.modes.slice(); m[i] = j; save({ modes: m, custom: true }, sec.name + ', ' + MODES[j].toLowerCase()); draw('[aria-labelledby="' + nameId + '"] [aria-checked="true"]'); },
          })));
      });

      const shown = est.plan.slice(0, 3);
      const thumbs = h('div', { class: 'thumbs', 'aria-hidden': 'true' }, shown.map((pg) => h('div', { class: 'thumb-page' + (s.paper === 'a4' ? ' a4' : '') },
        pg.first ? [h('div', { class: 'nm' }, c.person?.name || ''), h('div', { class: 'bar' })] : null,
        pg.blocks.map((n) => [h('div', { class: 'hd' }), Array.from({ length: Math.min(n, 14) }, (_, k) => h('div', { class: 'ln', style: { width: 60 + ((k * 37) % 38) + '%' } }))]))));

      const sel = (label, key, opts, what) => {
        const id = nextId('cvo');
        const el = h('select', { id, class: 'select' }, opts.map(([v, l]) => h('option', { value: v, selected: String(s[key]) === String(v) }, l)));
        el.addEventListener('change', () => { const v = el.value === 'true' ? true : el.value === 'false' ? false : el.value; save({ [key]: v }, what); draw('#' + id); });
        return h('label', { class: 'f', for: id }, h('span', { class: 'f-label' }, label), el);
      };
      const siteLbl = nextId('cvsite');
      const siteRow = h('div', { class: 'switch-row', style: { justifyContent: 'space-between' } },
        h('span', null, h('span', { id: siteLbl, style: { display: 'block', fontWeight: 600 } }, 'Use for Download CV on the website'), h('span', { class: 'a-small a-muted', id: siteLbl + '-d' }, 'Updates by itself when you add items')),
        switchBtn({ checked: s.useOnSite, labelledby: siteLbl, describedby: siteLbl + '-d', onchange: (on) => save({ useOnSite: on }, on ? 'used on the website' : 'not used on the website') }));

      const filePages = est.pages + ' ' + pageWord;
      view.replaceChildren(...[
        h('div', { class: 'a-head' },
          h('div', null, h('div', { class: 'a-eyebrow' }, 'Library'), h('h1', { class: 'a-h1' }, 'CV'),
            h('p', { class: 'a-lede', style: { maxWidth: '720px' } }, 'Built from everything already on your site, so it is always up to date. Pick a length, adjust what goes in, and download.')),
          h('div', { class: 'a-head-actions' },
            isFull(s) ? h('button', { type: 'button', class: 'btn', onclick: () => { if (!openHtml(fullHtml(app.draft, cvSettings(app.draft), false))) toast('Your browser blocked the new tab. Allow pop ups for this site and try again.', { kind: 'err' }); } }, 'Read it in a new tab') : null,
            h('button', { type: 'button', class: 'btn', onclick: () => {
              const st = cvSettings(app.draft);
              if (isFull(st)) downloadHtmlAsWord(fullHtml(app.draft, st, true), app.draft.person?.name); else downloadWord(app.draft, st);
              say('Your ' + filePages + ' CV is ready as a Word file you can edit.');
            } }, 'Download Word'),
            h('button', { type: 'button', class: 'btn btn-primary', onclick: () => {
              const st = cvSettings(app.draft);
              if (isFull(st) ? printHtml(fullHtml(app.draft, st, false)) : printCv(app.draft, st)) say('Your ' + filePages + ' CV is open in a new tab. Choose Save as PDF in the print window.');
              else toast('Your browser blocked the new tab. Allow pop ups for this site and try again.', { kind: 'err' });
            } }, 'Download PDF'))),
        noteEl,
        h('h2', { id: presetLbl, class: 'sr-only' }, 'Length'),
        presets,
        isFull(s) ? fullEditor(c, filePages) : null,
        isFull(s) ? null : h('div', { class: 'cv-layout' },
          table,
          h('section', { class: 'cv-side', 'aria-labelledby': 'cv-prev' },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' } },
              h('h2', { id: 'cv-prev', class: 'a-h2' }, 'Preview'),
              h('span', { class: 'a-muted', 'data-testid': 'cv-pages', 'aria-live': 'polite' }, filePages)),
            thumbs,
            est.plan.length > 3 ? h('p', { class: 'a-small a-muted', style: { margin: '-8px 0 16px' } }, 'and ' + (est.plan.length - 3) + ' more ' + (est.plan.length - 3 === 1 ? 'page' : 'pages')) : null,
            h('div', { class: 'opt-grid' },
              sel('Style', 'style', [['classic', 'Classic academic'], ['modern', 'Modern']], 'style'),
              sel('Paper', 'paper', [['letter', 'US Letter'], ['a4', 'A4']], 'paper'),
              sel('Your name in papers', 'boldName', [[true, 'In bold'], [false, 'Plain']], 'name in papers'),
              siteRow)))].filter(Boolean));
      if (focusSel) view.querySelector(focusSel)?.focus();
    };
    draw();
    view.refresh = () => draw();
  },
};
