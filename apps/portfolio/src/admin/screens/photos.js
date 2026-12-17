// Photos (AdminPhoto): focus point, zoom, fixes, alt text and previews of what visitors see.
import { h, textField, asset, toast, getPath, fileButton, nextId, slug } from '../ui.js';
import { app, edit, flush } from '../app.js';
import { uploadPhotoSet } from '../../lib/store.js';
import { replacePhoto } from '../fields.js';

const IMG_KEYS = ['src', 'img', 'cover'];
const isImg = (v) => typeof v === 'string' && v && (/\.(jpe?g|png|webp|gif)(\?|$)/i.test(v) || v.startsWith('data:image') || v.startsWith('blob:') || /\/storage\/v1\/object\//.test(v));

/** Every photo used in the content. */
export function findPhotos(content) {
  const out = [];
  const walk = (v, path) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, path ? path + '.' + i : String(i)));
    if (!v || typeof v !== 'object') return;
    for (const k of IMG_KEYS) {
      if (isImg(v[k]) && !/logo/i.test(path)) out.push({ objPath: path, srcKey: k, obj: v });
    }
    for (const [k, x] of Object.entries(v)) if (x && typeof x === 'object') walk(x, path ? path + '.' + k : k);
  };
  walk(content, '');
  return out;
}

const WHERE = [
  [/^person\.portrait/, 'Home portrait'], [/^about\.photo/, 'About page'], [/^about\.outside/, 'About, outside work'],
  [/^news\.lead/, 'News, lead story'], [/^news\.highlights/, 'News highlight'], [/^news\.press/, 'News, press'],
  [/^photoLibrary/, 'Not on a page yet'], [/^lab\.people/, 'DiMoLab, People page'], [/^lab\.news/, 'DiMoLab, News page'], [/^lab\.home/, 'DiMoLab, Lab page'], [/^lab/, 'DiMoLab, other pages'],
];
const whereOf = (p) => (WHERE.find(([re]) => re.test(p)) || [0, 'On your site'])[1];
const titleOf = (ref) => String(ref.obj.title || ref.obj.alt || ref.obj.name || whereOf(ref.objPath)).replace(/\n/g, ' ');

const parseFocus = (f) => {
  const m = String(f || '').match(/(-?\d+(?:\.\d+)?)%\s+(-?\d+(?:\.\d+)?)%/);
  return m ? [Number(m[1]), Number(m[2])] : [50, 50];
};
const filterOf = (fix = {}) => [fix.brightness ? 'brightness(1.06) contrast(1.04)' : '', fix.richer ? 'saturate(1.08)' : ''].filter(Boolean).join(' ') || 'none';

// The library: every photo, grouped by the page it is on, sorted by name, with a search box.
const GROUP_ORDER = ['Home portrait', 'About page', 'About, outside work', 'News, lead story', 'News highlight', 'News, press', 'DiMoLab, Lab page', 'DiMoLab, People page', 'DiMoLab, News page', 'DiMoLab, other pages', 'On your site', 'Not on a page yet'];
let libFilter = '';
function libraryEl(photos, key, sel, pick) {
  const wrap = h('section', { 'aria-labelledby': 'ph-all', style: { marginTop: '40px' } });
  const body = h('div');
  const findId = nextId('phf');
  const find = h('input', { id: findId, class: 'input list-find', type: 'search', placeholder: 'Type a name or word', value: libFilter, autocomplete: 'off' });
  const drawBody = () => {
    const q = libFilter.trim().toLowerCase();
    const shown = photos.filter((r) => !q || (titleOf(r) + ' ' + whereOf(r.objPath) + ' ' + (r.obj.alt || '')).toLowerCase().includes(q));
    const groups = [...new Set(shown.map((r) => whereOf(r.objPath)))].sort((a, b) => (GROUP_ORDER.indexOf(a) + 99) % 99 - (GROUP_ORDER.indexOf(b) + 99) % 99);
    body.replaceChildren(...(shown.length ? groups.flatMap((g) => {
      const list = shown.filter((r) => whereOf(r.objPath) === g).sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
      return [h('h3', { class: 'ph-group' }, g, h('span', { class: 'a-muted' }, ' (' + list.length + ')')),
        h('div', { class: 'ph-lib' }, list.map((r) => {
          const o = r.obj;
          const needs = !String(o.alt || '').trim();
          return h('button', { type: 'button', title: titleOf(r), 'aria-current': key(r) === sel ? 'true' : null, onclick: () => pick(key(r)) },
            h('span', { class: 'thumb' }, h('img', { src: asset(o[r.srcKey]), alt: '', loading: 'lazy', style: { objectPosition: o.focus || '50% 50%' } })),
            h('span', { class: 'cap' }, titleOf(r)),
            h('span', { class: 'cap a-muted' }, needs ? h('span', { class: 'warn' }, 'Needs a description') : 'Ready'));
        }))];
    }) : [h('p', { class: 'a-muted' }, 'No photo matches “' + libFilter + '”.')]));
  };
  find.addEventListener('input', () => { libFilter = find.value; drawBody(); });
  wrap.append(h('h2', { id: 'ph-all', class: 'a-h2' }, 'All your photos (' + photos.length + ')'),
    h('div', { class: 'list-find-row' }, h('label', { for: findId, class: 'a-small' }, 'Find a photo'), find), body);
  drawBody();
  return wrap;
}

export default {
  async render(view, { params, navigate }) {
    let sel = params.path ? decodeURIComponent(params.path) : null;

    const draw = (focusSel) => {
      const photos = findPhotos(app.draft);
      const key = (r) => r.objPath + (r.srcKey !== 'src' ? ':' + r.srcKey : '');
      let ref = photos.find((r) => key(r) === sel) || photos[0];
      if (ref) sel = key(ref);
      view.replaceChildren();

      const upload = fileButton({ label: 'Add a photo', className: 'btn btn-primary', onfile: async (file) => {
        const t = toast('Resizing your photo…', { timeout: 30000 });
        try {
          const set = await uploadPhotoSet(file);
          let idx = 0;
          edit((d) => {
            d.photoLibrary ??= [];
            d.photoLibrary.unshift({ id: slug(file.name) + '-' + Date.now().toString(36), title: file.name.replace(/\.[^.]+$/, ''), src: set.src, src800: set.src800, src400: set.src400, alt: '', focus: '50% 50%', zoom: 100, width: set.width, height: set.height });
          }, 'Photos: added a photo', { immediate: true });
          t.remove();
          sel = 'photoLibrary.' + idx;
          if (set.small) toast('This photo is ' + set.originalWidth + ' pixels wide, so it may look blurry. A photo at least 1000 pixels wide looks sharp.', { kind: 'err', timeout: 10000 });
          else toast('Saved in three sizes. Now add a short description.');
          draw('textarea');
        } catch (e) { t.remove(); toast(e.message, { kind: 'err' }); }
      } });

      if (!ref) {
        view.append(h('div', { class: 'a-head' }, h('div', null, h('div', { class: 'a-eyebrow' }, 'Library, Photos'), h('h1', { class: 'a-h1' }, 'Photos'),
          h('p', { class: 'a-lede' }, 'No photos yet.'))), upload);
        return;
      }

      const obj = getPath(app.draft, ref.objPath);
      const src = asset(obj[ref.srcKey]);
      const [fx, fy] = parseFocus(obj.focus);
      const zoom = Number(obj.zoom) || 100;
      const fix = obj.fix || {};
      const note = 'Photos: ' + titleOf(ref).slice(0, 50);
      const setObj = (fn, immediate) => edit((d) => fn(getPath(d, ref.objPath)), note, { immediate });

      const cropStyle = () => {
        const o = getPath(app.draft, ref.objPath);
        const [x, y] = parseFocus(o.focus);
        const z = (Number(o.zoom) || 100) / 100;
        return { objectPosition: x + '% ' + y + '%', transform: 'scale(' + z + ')', transformOrigin: x + '% ' + y + '%', filter: filterOf(o.fix) };
      };
      const crops = [];
      const cropImg = () => { const im = h('img', { src, alt: '' }); crops.push(im); Object.assign(im.style, cropStyle()); return im; };
      const updateCrops = () => crops.forEach((im) => Object.assign(im.style, cropStyle()));

      // main picker
      const mainImg = h('img', { src, alt: '', style: { filter: filterOf(fix) } });
      const dot = h('span', { class: 'ph-dot', 'aria-hidden': 'true', style: { left: fx + '%', top: fy + '%' } });
      const picker = h('div', { class: 'ph-main', role: 'button', tabindex: '0', 'aria-label': 'Click to choose the focus point. Arrow keys move it. Now at ' + fx + '% across, ' + fy + '% down.' }, mainImg, dot);
      const sizeWarn = h('p', { class: 'note note-warn', hidden: true, style: { margin: '16px 0 0' } });
      mainImg.addEventListener('load', () => {
        if (mainImg.naturalWidth && mainImg.naturalHeight) picker.style.aspectRatio = mainImg.naturalWidth + ' / ' + mainImg.naturalHeight;
        const w = Number(obj.width) || mainImg.naturalWidth;
        if (w && w < 1000) { sizeWarn.hidden = false; sizeWarn.textContent = 'This photo is ' + w + ' pixels wide, so it may look blurry on large screens. A photo at least 1000 pixels wide looks sharp.'; }
      });
      const setFocus = (x, y) => {
        x = Math.max(0, Math.min(100, Math.round(x)));
        y = Math.max(0, Math.min(100, Math.round(y)));
        dot.style.left = x + '%';
        dot.style.top = y + '%';
        picker.setAttribute('aria-label', 'Click to choose the focus point. Arrow keys move it. Now at ' + x + '% across, ' + y + '% down.');
        setObj((o) => { o.focus = x + '% ' + y + '%'; });
        updateCrops();
      };
      picker.addEventListener('click', (e) => {
        const r = picker.getBoundingClientRect();
        setFocus(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      });
      picker.addEventListener('keydown', (e) => {
        const [x, y] = parseFocus(getPath(app.draft, ref.objPath).focus);
        const step = e.shiftKey ? 10 : 2;
        const m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (m) { e.preventDefault(); setFocus(x + m[0], y + m[1]); }
      });

      const zoomId = nextId('z');
      const zoomOut = h('output', { for: zoomId, class: 'a-small a-muted' }, zoom + '%');
      const zoomIn = h('input', { type: 'range', id: zoomId, min: '100', max: '180', value: String(zoom) });
      zoomIn.addEventListener('input', () => { zoomOut.textContent = zoomIn.value + '%'; setObj((o) => { o.zoom = Number(zoomIn.value); }); updateCrops(); });

      const FIXES = [['brightness', 'Fix brightness'], ['straighten', 'Straighten'], ['richer', 'Richer colors']];
      const fixes = h('div', { class: 'fixes' }, FIXES.map(([k, label]) => {
        const b = h('button', { type: 'button', role: 'switch', class: 'fix', 'aria-checked': String(!!fix[k]) }, label);
        b.addEventListener('click', () => {
          const on = b.getAttribute('aria-checked') !== 'true';
          b.setAttribute('aria-checked', String(on));
          setObj((o) => { o.fix = { ...(o.fix || {}), [k]: on }; });
          mainImg.style.filter = filterOf(getPath(app.draft, ref.objPath).fix);
          updateCrops();
        });
        return b;
      }));

      const altErr = h('p', { class: 'f-error', hidden: !!String(obj.alt || '').trim() }, 'A short description is required. Visitors who use screen readers hear it instead of seeing the photo.');
      const alt = textField({ label: 'Short description, for people who cannot see the photo', value: obj.alt || '', multiline: true, rows: 2, check: true, required: true,
        oninput: (v) => { setObj((o) => { o.alt = v; }); altErr.hidden = !!v.trim(); } });
      alt.control.setAttribute('aria-required', 'true');

      const caption = obj.title || obj.alt || '';
      const kindLine = [obj.kind, obj.date].filter(Boolean).join(', ');

      view.append(
        h('div', { class: 'a-head' },
          h('div', null, h('div', { class: 'a-eyebrow' }, 'Library, Photos'), h('h1', { class: 'a-h1' }, titleOf(ref).slice(0, 80)),
            h('p', { class: 'a-lede', style: { maxWidth: '760px' } }, 'Click the most important part of the photo. Every place it appears keeps that part in view. On the right is exactly what visitors will see.')),
          h('div', { class: 'a-head-actions' }, upload)),
        h('div', { class: 'ph-layout' },
          h('section', { class: 'a-card', style: { padding: '24px' }, 'aria-label': 'Edit this photo' },
            picker, sizeWarn,
            h('div', { class: 'range-row' }, h('label', { for: zoomId, class: 'a-small', style: { fontWeight: 600 } }, 'Zoom'), zoomIn, zoomOut),
            fixes,
            h('div', { style: { marginTop: '20px' } }, alt, altErr),
            h('div', { class: 'form-actions', style: { marginTop: '20px' } },
              fileButton({ label: 'Replace photo', className: 'btn', onfile: (f) => replacePhoto(ref.objPath, ref.srcKey, f, { note }, () => draw()) }),
              h('button', { type: 'button', class: 'btn btn-primary', onclick: async () => {
                if (!String(getPath(app.draft, ref.objPath).alt || '').trim()) { altErr.hidden = false; alt.control.focus(); toast('Add a short description first.', { kind: 'err' }); return; }
                await flush();
                toast('Saved to your draft. Press Publish all to make it live.');
              } }, 'Save'))),
          h('section', { 'aria-labelledby': 'ph-see' },
            h('h2', { id: 'ph-see', class: 'a-h2' }, 'What visitors see'),
            h('div', { class: 'ph-previews', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '16px', marginBottom: '16px' } },
              h('figure', null, h('div', { class: 'crop r43' }, cropImg()), h('figcaption', null, 'News card, desktop')),
              h('figure', null, h('div', { class: 'crop r34' }, cropImg()), h('figcaption', null, 'About page photo'))),
            h('div', { class: 'ph-previews', style: { display: 'grid', gridTemplateColumns: 'minmax(0, 200px) minmax(0, 1fr)', gap: '16px', alignItems: 'start' } },
              h('figure', null, h('div', { class: 'phone-mock' }, h('div', { class: 'scr' }, h('div', { class: 'crop r11', style: { borderRadius: 0 } }, cropImg()),
                h('div', { class: 'cap' }, kindLine ? h('div', { class: 'k' }, kindLine) : null, h('div', { class: 'tt' }, String(caption).slice(0, 60))))), h('figcaption', null, 'On a phone')),
              h('div', { class: 'box', style: { fontSize: '16px', lineHeight: '25px', color: 'var(--a-muted)' } },
                h('div', { style: { fontSize: '17px', fontWeight: 600, color: 'var(--a-ink)', marginBottom: '6px' } }, 'Done for you'),
                'Saved in three sizes so pages load fast on phones. Very large photos are made smaller. If a photo is too small to look sharp, you get a warning before it goes live.')))),
        libraryEl(photos, key, sel, (k) => { sel = k; history.replaceState(null, '', '#/photos?path=' + encodeURIComponent(sel)); draw('h1'); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
      if (focusSel) { const el = view.querySelector(focusSel); if (el) { if (el.tagName === 'H1') el.tabIndex = -1; el.focus(); } }
    };
    draw();
    if (params.upload === '1') setTimeout(() => view.querySelector('.a-head-actions input[type="file"]')?.focus());
    view.refresh = () => draw();
  },
};
