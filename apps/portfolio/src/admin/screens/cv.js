// CV (AdminCV): built from the site content. Pick a length, adjust each section, download Word or PDF.
import { h, nextId, radioGroup, switchBtn, toast } from '../ui.js';
import { app, edit } from '../app.js';
import { CV_SECTIONS, PRESETS, MODES, cvSettings, estimate, printCv, downloadWord } from '../cv-build.js';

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
      view.replaceChildren(
        h('div', { class: 'a-head' },
          h('div', null, h('div', { class: 'a-eyebrow' }, 'Library'), h('h1', { class: 'a-h1' }, 'CV'),
            h('p', { class: 'a-lede', style: { maxWidth: '720px' } }, 'Built from everything already on your site, so it is always up to date. Pick a length, adjust what goes in, and download.')),
          h('div', { class: 'a-head-actions' },
            h('button', { type: 'button', class: 'btn', onclick: () => { downloadWord(app.draft, cvSettings(app.draft)); say('Your ' + filePages + ' CV is ready as a Word file you can edit.'); } }, 'Download Word'),
            h('button', { type: 'button', class: 'btn btn-primary', onclick: () => {
              if (printCv(app.draft, cvSettings(app.draft))) say('Your ' + filePages + ' CV is open in a new tab. Choose Save as PDF in the print window.');
              else toast('Your browser blocked the new tab. Allow pop ups for this site and try again.', { kind: 'err' });
            } }, 'Download PDF'))),
        noteEl,
        h('h2', { id: presetLbl, class: 'sr-only' }, 'Length'),
        presets,
        h('div', { class: 'cv-layout' },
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
              siteRow))));
      if (focusSel) view.querySelector(focusSel)?.focus();
    };
    draw();
    view.refresh = () => draw();
  },
};
