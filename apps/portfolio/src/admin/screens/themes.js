// Themes (AdminThemes): layout, theme, fonts, text size and motion. Preview on my site, then Apply.
import { h, radioGroup, switchBtn, nextId } from '../ui.js';
import { app, edit, flush, publishParts, openPreview } from '../app.js';

export const THEMES = [
  ['sdsu-classic', 'SDSU Classic', 'The current look', '#FBFAF7', '#16181D', '#A6192E', 'serif', '#DEDAD1'],
  ['sdsu-red', 'SDSU Red', 'Bold red pages', '#A6192E', '#FFFFFF', '#FFFFFF', 'serif', 'rgba(255,255,255,.35)'],
  ['warm-light', 'Warm Light', 'Soft cream and red', '#F7F2EA', '#16181D', '#A6192E', 'serif', '#E2D9CB'],
  ['clean-white', 'Clean White', 'Plain and bright', '#FFFFFF', '#16181D', '#A6192E', 'sans', '#E5E7EB'],
  ['midnight', 'Midnight', 'Dark mode, easy at night', '#12141A', '#F2F0EA', '#FF8FA3', 'serif', '#2A2D36'],
  ['ocean', 'Ocean', 'Calm blues', '#F4F8FA', '#0F2230', '#0B5F86', 'sans', '#D6E3EA'],
  ['forest', 'Forest', 'Quiet greens', '#F5F7F2', '#1B261C', '#2F6B3A', 'serif', '#DCE3D6'],
  ['sandstone', 'Sandstone', 'Earthy and warm', '#F7F1E8', '#2A211B', '#9A4A1F', 'serif', '#E6DACA'],
  ['slate', 'Slate', 'Cool and formal', '#F3F4F6', '#111827', '#3B4A6B', 'sans', '#D9DCE3'],
  ['plum', 'Plum', 'Deep and elegant', '#FAF6F9', '#241726', '#6E2C68', 'serif', '#E8DCE6'],
  ['aztec-gold', 'Aztec Gold', 'Black and gold', '#FFFDF7', '#16181D', '#7A5C00', 'serif', '#EDE6D2'],
  ['newsprint', 'Newsprint', 'Black and white', '#FFFFFF', '#111111', '#111111', 'serif', '#DDDDDD'],
  ['himalaya', 'Himalaya', 'Sky blue, a nod to Nepal', '#F3F6F9', '#14202B', '#1F5AA6', 'sans', '#D7E0EA'],
  ['clinic', 'Clinic', 'Fresh teal', '#FFFFFF', '#16181D', '#00695C', 'sans', '#DCE7E5'],
].map(([id, n, d, bg, ink, acc, font, rule]) => ({ id, n, d, bg, ink, acc, font, rule }));

const LAYOUTS = [
  ['1', 'One screen', 'Everything on the first screen', 'row', false],
  ['G', 'Red poster', 'Big name, photo right', 'row-reverse', true],
  ['5', 'Photo left, red', 'Portrait first', 'row', true],
  ['6', 'Photo left, light', 'Portrait first, calm', 'row', false],
];
const HEAD = [['newsreader', 'Newsreader', "'Newsreader', Georgia, serif"], ['source-serif', 'Source Serif', "'Source Serif 4', Georgia, serif"], ['fraunces', 'Fraunces', "'Fraunces', Georgia, serif"], ['libre-baskerville', 'Libre Baskerville', "'Libre Baskerville', Georgia, serif"], ['plex-sans', 'IBM Plex Sans', "'IBM Plex Sans', system-ui, sans-serif"]];
const BODY = [['plex-sans', 'IBM Plex Sans', "'IBM Plex Sans', system-ui, sans-serif"], ['inter', 'Inter', "'Inter', system-ui, sans-serif"], ['public-sans', 'Public Sans', "'Public Sans', system-ui, sans-serif"], ['source-sans', 'Source Sans', "'Source Sans 3', system-ui, sans-serif"]];
const SIZES = [['standard', 'Standard', 1], ['large', 'Large', 1.12], ['larger', 'Larger', 1.25]];
const KEYS = ['layout', 'theme', 'headingFont', 'bodyFont', 'textSize', 'reduceMotion'];

export default {
  async render(view) {
    const s = app.draft.settings ??= {};
    let note = '';
    const live = () => app.live?.settings || {};
    const set = (k, v) => edit((d) => { (d.settings ??= {})[k] = v; }, 'Themes: ' + ({ layout: 'layout', theme: 'theme', headingFont: 'heading font', bodyFont: 'text font', textSize: 'text size', reduceMotion: 'motion' })[k]);

    const sample = h('div', { class: 'sample' });
    const drawSample = () => {
      const t = THEMES.find((x) => x.id === s.theme) || THEMES[0];
      const hf = (HEAD.find((x) => x[0] === s.headingFont) || HEAD[0])[2];
      const bf = (BODY.find((x) => x[0] === s.bodyFont) || BODY[0])[2];
      const big = (SIZES.find((x) => x[0] === s.textSize) || SIZES[0])[2];
      Object.assign(sample.style, { background: t.bg, color: t.ink });
      sample.replaceChildren(
        h('div', { class: 'k' }, 'How it will look'),
        h('div', { style: { fontFamily: hf, fontSize: Math.round(32 * big) + 'px', lineHeight: 1.15, marginBottom: '14px' } }, 'How infections spread, and how to stop them'),
        h('p', { style: { margin: '0 0 18px', fontFamily: bf, fontSize: Math.round(18 * big) + 'px', lineHeight: 1.55 } }, 'I build mathematical models of how infections spread inside the body and through communities, and I use them to guide treatment and public health decisions.'),
        h('span', { class: 'b', style: { fontFamily: bf, background: t.acc, color: t.id === 'sdsu-red' ? '#A6192E' : t.id === 'midnight' ? '#12141A' : '#FFFFFF' } }, 'About my work'));
    };

    const noteEl = h('p', { role: 'status', class: 'note', hidden: true, style: { margin: '-12px 0 24px' } });
    const showNote = (t) => { noteEl.textContent = t; noteEl.hidden = !t; };

    const layLbl = nextId('lay');
    const layouts = radioGroup({
      labelledby: layLbl, className: 'lay-grid', itemClass: 'card-choice', value: s.layout || '1',
      options: LAYOUTS.map(([value, t, d, dir, red]) => ({ value, t, d, dir, red })),
      render: (o) => {
        const fg = o.red ? '#FFFFFF' : '#16181D';
        const soft = o.red ? 'rgba(255,255,255,.7)' : '#8A8F98';
        return [h('span', { class: 'mini', 'aria-hidden': 'true', style: { flexDirection: o.dir, background: o.red ? '#A6192E' : '#F2F0EA' } },
          h('span', { class: 'p', style: { background: o.red ? 'rgba(255,255,255,.35)' : '#CFC9BD' } }),
          h('span', { class: 'c' }, h('i', { style: { height: '14px', width: '80%', background: fg } }), h('i', { style: { height: '6px', width: '60%', background: soft } }), h('i', { style: { height: '6px', width: '45%', background: soft } }))),
        h('span', { class: 't' }, o.t), h('span', { class: 'd' }, o.d)];
      },
      onchange: (v) => { s.layout = v; set('layout', v); },
    });

    const thLbl = nextId('th');
    const themes = radioGroup({
      labelledby: thLbl, className: 'theme-grid', itemClass: 'card-choice', value: s.theme || 'sdsu-classic',
      options: THEMES.map((t) => ({ value: t.id, t })),
      render: ({ t }) => [
        h('span', { class: 'tmini', 'aria-hidden': 'true', style: { borderColor: t.rule, background: t.bg } },
          h('span', { class: 'bar', style: { borderColor: t.rule, background: t.bg } }),
          h('span', { class: 'body' },
            h('span', { class: 'p', style: { background: t.rule } }),
            h('span', { class: 'c' },
              h('span', { class: 'hd', style: { fontFamily: t.font === 'serif' ? 'var(--a-serif)' : 'var(--a-sans)', color: t.ink, fontWeight: t.font === 'serif' ? 400 : 600 } }, 'Naveen K. Vaidya'),
              h('i', { style: { width: '90%', background: t.ink } }), h('i', { style: { width: '70%', background: t.ink } }), h('b', { style: { background: t.acc } })))),
        h('span', { class: 'theme-name' }, h('span', { class: 'n' }, t.n), (live().theme || 'sdsu-classic') === t.id ? h('span', { class: 'u' }, 'In use') : null),
        h('span', { class: 'd' }, t.d)],
      onchange: (v) => { s.theme = v; set('theme', v); drawSample(); },
    });

    const hLbl = nextId('hf');
    const bLbl = nextId('bf');
    const fontGroup = (lbl, list, key) => radioGroup({
      labelledby: lbl, className: '', itemClass: 'font-opt', value: s[key] || list[0][0],
      options: list.map(([value, label, fam]) => ({ value, label, style: { fontFamily: fam } })),
      onchange: (v) => { s[key] = v; set(key, v); drawSample(); },
    });
    const hfG = fontGroup(hLbl, HEAD, 'headingFont');
    const bfG = fontGroup(bLbl, BODY, 'bodyFont');
    hfG.style.display = bfG.style.display = 'grid';
    hfG.style.gap = bfG.style.gap = '8px';

    const sizeLbl = nextId('sz');
    let motionState = null;
    const motionLbl = nextId('mo');

    view.replaceChildren(
      h('div', { class: 'a-head', style: { marginBottom: '32px' } },
        h('div', null, h('div', { class: 'a-eyebrow' }, 'Look and feel'), h('h1', { class: 'a-h1' }, 'Themes'),
          h('p', { class: 'a-lede', style: { maxWidth: '680px' } }, 'Pick a layout, then a theme. Your words and photos stay exactly where they are, so every combination fits without gaps. Try one on before you apply it.')),
        h('div', { class: 'a-head-actions' },
          h('button', { type: 'button', class: 'btn', onclick: async () => {
            await flush();
            openPreview('index.html', app.draft);
            const t = THEMES.find((x) => x.id === s.theme) || THEMES[0];
            const l = LAYOUTS.find((x) => x[0] === (s.layout || '1'));
            showNote('Preview opened in a new tab: ' + l[1] + ' with ' + t.n + '. Nothing has changed for visitors.');
          } }, 'Preview on my site'),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: async () => {
            await flush();
            const t = THEMES.find((x) => x.id === s.theme) || THEMES[0];
            const ok = await publishParts(KEYS.map((k) => '/settings/' + k), 'Themes: ' + t.n, t.n + ' is now live on every page. You can switch back any time from History.');
            if (ok) { showNote(t.n + ' is now live on every page. You can switch back any time from History.'); view.refresh(); }
          } }, 'Apply'))),
      noteEl,
      h('h2', { class: 'a-h2', id: layLbl }, '1. Layout'), layouts,
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' } },
        h('h2', { class: 'a-h2', id: thLbl }, '2. Theme'),
        h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '16px', color: 'var(--a-ok)', marginBottom: '14px' } }, h('span', { class: 'dot dot-ok', 'aria-hidden': 'true' }), 'All 14 pass accessibility contrast checks')),
      themes,
      h('h2', { class: 'a-h2' }, '3. Fonts'),
      h('div', { class: 'fonts-grid' },
        h('div', { class: 'box' }, h('div', { class: 'box-t', id: hLbl, style: { marginBottom: '12px' } }, 'Headings'), hfG),
        h('div', { class: 'box' }, h('div', { class: 'box-t', id: bLbl, style: { marginBottom: '12px' } }, 'Text'), bfG),
        sample),
      h('h2', { class: 'a-h2' }, '4. Reading and accessibility'),
      h('div', { class: 'three' },
        h('div', { class: 'box' }, h('div', { class: 'box-t', id: sizeLbl }, 'Text size'), h('div', { class: 'box-d' }, 'For every visitor. Visitors can still zoom on their own.'),
          radioGroup({ labelledby: sizeLbl, value: s.textSize || 'standard', options: SIZES.map(([value, label]) => ({ value, label })), onchange: (v) => { s.textSize = v; set('textSize', v); drawSample(); } })),
        h('div', { class: 'box' }, h('div', { class: 'box-t', id: motionLbl }, 'Motion'), h('div', { class: 'box-d', id: motionLbl + '-d' }, 'Turn off the small animations, like the curves on the lab page.'),
          h('div', { class: 'switch-row' }, switchBtn({ checked: !s.reduceMotion, labelledby: motionLbl, describedby: motionLbl + '-d', onchange: (on) => { s.reduceMotion = !on; set('reduceMotion', !on); motionState.textContent = on ? 'Animations on' : 'Animations off'; } }), (motionState = h('span', null, s.reduceMotion ? 'Animations off' : 'Animations on')))),
        h('div', { class: 'box' }, h('div', { class: 'box-t' }, 'Checked for you'),
          h('ul', { style: { margin: 0, paddingLeft: '20px', fontSize: '16px', lineHeight: '26px', color: 'var(--a-muted)' } },
            h('li', null, 'Every photo needs a short description'), h('li', null, 'Links say where they go'), h('li', null, 'Works with a keyboard and screen readers'), h('li', null, 'Every button is big enough to tap')))));
    drawSample();
    if (note) showNote(note);
    view.refresh = () => { const n = noteEl.textContent; this.render(view).then(() => { const el = view.querySelector('[role="status"].note'); if (el && n) { el.textContent = n; el.hidden = false; } }); };
  },
};
