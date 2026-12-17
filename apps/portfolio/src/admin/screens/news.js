// News (AdminNews): list with tabs, and the Add a news item form with a live writing check.
import { h, textField, tabs, radioGroup, toast, asset, slug, nextId, countWords } from '../ui.js';
import { app, edit, flush, publishParts, openPreview } from '../app.js';
import { uploadPhotoSet } from '../../lib/store.js';
import { checkText } from '../../lib/writing-check.js';

const TYPES = [['award', 'Award'], ['talk', 'Talk'], ['press', 'Press'], ['visit', 'Visit'], ['honor', 'Honor'], ['other', 'Other']];
const KIND_TO_TYPE = (k) => {
  const s = String(k || '').toLowerCase();
  if (/keynote|talk|seminar|lecture|colloquium|plenary/.test(s)) return 'talk';
  if (/press|story|newsletter/.test(s)) return 'press';
  if (/award|prize/.test(s)) return 'award';
  if (/visit/.test(s)) return 'visit';
  if (/honor|promot|professor/.test(s)) return 'honor';
  return 'other';
};
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const shortDate = (d) => {
  const m = String(d || '').match(/([A-Za-z]+)\s+(\d{4})/);
  if (!m) return String(d || '');
  const i = LONG.findIndex((x) => x.toLowerCase().startsWith(m[1].toLowerCase().slice(0, 3)));
  return (i >= 0 ? SHORT[i] : m[1]) + ' ' + m[2];
};
const yearOf = (d) => (String(d || '').match(/(\d{4})/) || [, ''])[1];
const nowLabel = () => { const d = new Date(); return LONG[d.getMonth()] + ' ' + d.getFullYear(); };

function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

/** Every news item with where it lives. */
function allItems() {
  const n = app.draft.news || {};
  const live = app.live?.news || {};
  const out = [];
  const state = (list, item, i) => {
    const l = list === 'lead' ? live.lead : (live[list] || []).find((x) => (item.id && x.id === item.id) || same(x, item)) ?? (live[list] || [])[i];
    return l && same(l, item) ? 'Live' : 'Draft';
  };
  if (n.lead && typeof n.lead === 'object') out.push({ list: 'lead', index: -1, item: n.lead, date: shortDate(n.lead.date), title: n.lead.title, kind: 'Press, lead story', type: 'press', state: state('lead', n.lead) });
  (n.highlights || []).forEach((it, i) => out.push({ list: 'highlights', index: i, item: it, date: shortDate(it.date), title: it.title, kind: (it.kind || 'News') + ', highlight', type: KIND_TO_TYPE(it.kind), state: state('highlights', it, i) }));
  (n.press || []).forEach((it, i) => out.push({ list: 'press', index: i, item: it, date: it.year || shortDate(it.date), title: it.title || it.outlet, sub: it.text, kind: 'Press', type: 'press', state: state('press', it, i) }));
  (n.talks || []).forEach((it, i) => out.push({ list: 'talks', index: i, item: it, date: shortDate(it.date), title: it.venue || it.title, kind: 'Talk' + (it.kind ? ', ' + it.kind : ''), type: 'talk', state: state('talks', it, i) }));
  // Newest first, as on the News page. Items with no date keep their place at the end.
  const key = (d) => {
    const t = String(d || '');
    const y = Number((t.match(/\b(19|20)\d{2}\b/) || [])[0]) || 0;
    const num = t.match(/\b(?:19|20)\d{2}-(\d{1,2})\b/);
    const m = num ? Number(num[1]) : MONTHS.findIndex((x) => new RegExp('\\b' + x, 'i').test(t)) + 1;
    return y * 100 + m;
  };
  return out.map((x, i) => ({ x, i, k: key(x.item?.date || x.item?.year || x.date) })).sort((a, b) => b.k - a.k || a.i - b.i).map((o) => o.x);
}
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export default {
  async render(view, { params }) {
    let tab = 'All';
    let editing = params.new === '1' ? { list: null } : null; // { list, index } or { list: null } for new
    let form = null;
    let previewing = false;
    let note = '';
    let publishWarned = false;

    const listCol = h('section', { class: 'news-list', 'aria-labelledby': 'news-h' });
    const aside = h('aside', { class: 'news-aside', 'aria-labelledby': 'news-form-h' });

    const blankForm = () => ({ type: 'talk', title: '', date: nowLabel(), text: '', img: '', img800: '', img400: '', alt: '', focus: '50% 50%', href: '', alsoTalk: true, outlet: '', kindText: '' });
    const loadForm = (ref) => {
      if (!ref || ref.list == null) return blankForm();
      const it = ref.list === 'lead' ? app.draft.news.lead : app.draft.news[ref.list][ref.index];
      if (ref.list === 'press') return { ...blankForm(), type: 'press', title: it.outlet || '', outlet: it.outlet || '', date: it.year || '', text: it.text || '', href: it.href || '', img: it.img || '', alt: it.alt || '', focus: it.focus || '50% 50%' };
      if (ref.list === 'talks') return { ...blankForm(), type: 'talk', title: it.venue || '', date: it.date || '', kindText: it.kind || '', text: it.text || '', href: it.href || '' };
      return { ...blankForm(), type: ref.list === 'lead' ? 'press' : KIND_TO_TYPE(it.kind), kindText: it.kind || '', title: it.title || '', date: it.date || '', text: it.text || '', img: it.img || '', img800: it.img800 || '', img400: it.img400 || '', alt: it.alt || '', focus: it.focus || '50% 50%', href: it.href || '' };
    };

    const drawList = () => {
      const items = allItems().filter((i) => tab === 'All' || (tab === 'Talks' && i.type === 'talk') || (tab === 'Press' && i.type === 'press') || (tab === 'Drafts' && i.state === 'Draft'));
      listCol.replaceChildren(
        h('div', { class: 'a-eyebrow' }, 'Your pages'),
        h('h1', { class: 'a-h1', id: 'news-h' }, 'News'),
        h('p', { class: 'a-lede', style: { fontSize: '17px', lineHeight: '26px', marginBottom: '20px' } }, 'Items show on the News page newest first. Use the arrows on the News page editor to reorder highlights.'),
        h('div', { style: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' } },
          h('button', { type: 'button', class: 'btn btn-primary btn-sm', onclick: () => { editing = { list: null }; form = blankForm(); previewing = false; note = ''; drawForm(true); } }, '+ Add a news item'),
          h('a', { class: 'btn btn-sm', href: '#/page/news' }, 'Edit headings and order')),
        tabs({ label: 'Filter news', value: tab, items: ['All', 'Talks', 'Press', 'Drafts'].map((l) => ({ value: l, label: l, id: 'nt-' + l, controls: 'news-items' })), onchange: (v) => { tab = v; drawList(); document.getElementById('nt-' + v)?.focus(); } }),
        h('div', { id: 'news-items', role: 'tabpanel', 'aria-labelledby': 'nt-' + tab }, h('ul', { class: 'rows a-card' },
          items.length ? items.map((i) => h('li', null, h('button', {
            type: 'button', class: 'row-btn', style: { padding: 0 },
            'aria-current': editing && editing.list === i.list && editing.index === i.index ? 'true' : null,
            onclick: () => { editing = { list: i.list, index: i.index }; form = loadForm(editing); previewing = false; note = ''; drawList(); drawForm(true); },
          }, h('span', { class: 'news-row' },
            h('span', { class: 'd' }, i.date),
            h('span', null, h('span', { class: 't' }, i.title || '(no title)'), h('span', { class: 'k' }, i.kind)),
            h('span', { class: 'pill ' + (i.state === 'Live' ? 'pill-live' : 'pill-draft') }, i.state)))))
            : h('li', { class: 'empty' }, tab === 'Drafts' ? 'No drafts. Everything is live.' : 'Nothing here yet.'))));
    };

    const save = () => {
      const f = form;
      const isNew = !editing || editing.list == null;
      const typeLabel = TYPES.find((t) => t[0] === f.type)?.[1] || 'News';
      let target = isNew ? (f.type === 'press' ? 'press' : 'highlights') : editing.list;
      const noteText = 'News: ' + (isNew ? 'added' : 'edited') + ' “' + (f.title || 'a news item').slice(0, 60) + '”';
      edit((d) => {
        d.news ??= {};
        if (target === 'press') {
          d.news.press ??= [];
          const base = isNew ? { id: slug(f.title) + '-' + (yearOf(f.date) || Date.now().toString(36)), tone: 'beige' } : d.news.press[editing.index];
          const it = { ...base, year: yearOf(f.date) || f.date, outlet: f.title, text: f.text, href: f.href };
          if (f.img) Object.assign(it, { img: f.img, img800: f.img800, img400: f.img400, alt: f.alt, focus: f.focus });
          if (isNew) d.news.press.unshift(it); else d.news.press[editing.index] = it;
          if (isNew) editing = { list: 'press', index: 0 };
        } else if (target === 'talks') {
          const it = { ...d.news.talks[editing.index], date: f.date, kind: f.kindText, venue: f.title };
          if (f.href) it.href = f.href;
          d.news.talks[editing.index] = it;
        } else {
          const base = isNew ? { id: slug(f.title).slice(0, 36) + '-' + Date.now().toString(36), tile: '', pinned: false } : (target === 'lead' ? d.news.lead : d.news.highlights[editing.index]);
          const kind = f.kindText && KIND_TO_TYPE(f.kindText) === f.type ? f.kindText : typeLabel;
          const it = { ...base, kind, date: f.date, title: f.title, text: f.text, img: f.img, alt: f.alt, focus: f.focus, href: f.href };
          if (f.img800) { it.img800 = f.img800; it.img400 = f.img400; }
          if (target === 'lead') { delete it.kind; it.source = base.source; d.news.lead = it; }
          else {
            d.news.highlights ??= [];
            if (isNew) d.news.highlights.unshift(it); else d.news.highlights[editing.index] = it;
          }
          if (isNew && f.type === 'talk' && f.alsoTalk) {
            d.news.talks ??= [];
            d.news.talks.unshift({ date: shortDate(f.date), kind: 'Talk', venue: f.title });
          }
          if (isNew) editing = { list: 'highlights', index: 0 };
        }
      }, noteText, { immediate: true });
      return noteText;
    };

    const issuesFor = () => {
      const all = [...checkText(form.title), ...checkText(form.text)];
      if (countWords(form.text) > 45) all.push('Keep it to one or two sentences, under 45 words.');
      if (form.img && !form.alt.trim()) all.push('Add a short description of the photo, for people who cannot see it.');
      return [...new Set(all)];
    };

    const drawForm = (focus) => {
      aside.replaceChildren();
      aside.parentElement?.classList.toggle('is-editing', !!editing);
      if (!editing) {
        aside.append(h('h2', { id: 'news-form-h', class: 'a-h2-serif', tabindex: '-1' }, 'Add or edit'),
          h('p', { class: 'a-help' }, (matchMedia('(max-width: 1100px)').matches ? 'Pick an item in the list to edit it, or add a new one.' : 'Pick an item on the left to edit it, or add a new one.')),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => { editing = { list: null }; form = blankForm(); drawForm(true); } }, 'Add a news item'));
        return;
      }
      form ??= loadForm(editing);
      const f = form;
      const isNew = editing.list == null;
      const mode = editing.list === 'talks' ? 'talk' : f.type === 'press' || editing.list === 'press' ? 'press' : 'highlight';

      if (previewing) {
        const typeLabel = TYPES.find((t) => t[0] === f.type)?.[1] || 'News';
        aside.append(
          h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' } },
            h('h2', { id: 'news-form-h', tabindex: '-1', style: { margin: 0, fontSize: '18px', fontWeight: 600 } }, 'Preview on your News page'),
            h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { previewing = false; drawForm(true); } }, 'Back to editing')),
          h('div', { class: 'news-preview' },
            h('div', { class: 'img' }, f.img ? h('img', { src: asset(f.img), alt: f.alt, style: { objectPosition: f.focus } }) : 'Your photo'),
            h('div', { style: { fontSize: '16px', color: 'var(--a-faint)', marginBottom: '8px' } }, (f.kindText || typeLabel) + ', ' + f.date),
            h('div', { style: { fontFamily: 'var(--a-serif)', fontSize: '28px', lineHeight: 1.2, marginBottom: '10px' } }, f.title || 'Your title'),
            h('p', { style: { margin: 0, fontSize: '18px', lineHeight: '27px', color: 'var(--a-muted)' } }, f.text)),
          h('button', { type: 'button', class: 'btn', style: { marginTop: '20px' }, onclick: () => { save(); flush().then(() => openPreview('news.html')); } }, 'Preview on my site'));
        if (focus) aside.querySelector('h2').focus?.();
        return;
      }

      const title = isNew ? 'Add a news item' : 'Edit this item';
      aside.append(h('h2', { id: 'news-form-h', class: 'a-h2-serif', tabindex: '-1' }, title),
        h('p', { class: 'a-help' }, isNew ? 'Fill in what you know. You can save a draft and finish later.' : 'Change what you need, then save a draft or publish.'));

      const photoZone = () => {
        const id = nextId('np');
        const input = h('input', { type: 'file', accept: 'image/*', id, 'aria-label': f.img ? 'Replace the photo' : 'Add a photo, resized for you' });
        const zone = h('div', { class: 'drop' + (f.img ? ' has-img' : '') },
          f.img ? h('img', { src: asset(f.img), alt: '', style: { objectPosition: f.focus } }) : null,
          h('span', { class: 'plus', 'aria-hidden': 'true' }, f.img ? '' : '+'),
          h('span', { class: 'lbl', 'aria-hidden': 'true' }, f.img ? 'Replace photo' : (matchMedia('(max-width: 899px)').matches ? 'Take or choose a photo' : 'Add a photo')),
          f.img ? null : h('span', { 'aria-hidden': 'true', style: { color: 'var(--a-faint)' } }, 'Resized for you'),
          input);
        input.addEventListener('change', async () => {
          const file = input.files?.[0];
          if (!file) return;
          const t = toast('Resizing your photo…', { timeout: 30000 });
          try {
            const set = await uploadPhotoSet(file);
            Object.assign(f, { img: set.src, img800: set.src800, img400: set.src400 });
            t.remove();
            if (set.small) toast('This photo is ' + set.originalWidth + ' pixels wide, so it may look blurry. A photo at least 1000 pixels wide looks sharp.', { kind: 'err', timeout: 10000 });
            drawForm();
            aside.querySelector('.drop input')?.focus();
          } catch (e) { t.remove(); toast(e.message, { kind: 'err' }); }
        });
        return zone;
      };

      if (mode !== 'talk' || isNew) {
        if (isNew || editing.list === 'highlights') {
          const typeLbl = nextId('tl');
          aside.append(h('div', { id: typeLbl, class: 'f-label', style: { marginBottom: '10px' } }, 'Type'),
            radioGroup({ labelledby: typeLbl, className: 'types', itemClass: 'choice choice-red', value: f.type,
              options: TYPES.filter(([k]) => isNew || k !== 'press').map(([value, label]) => ({ value, label })),
              onchange: (v) => { const was = f.type; f.type = v; if ((was === 'press') !== (v === 'press') || (was === 'talk') !== (v === 'talk')) { drawForm(); aside.querySelector('[role="radio"][aria-checked="true"]')?.focus(); } } }));
        }
      }

      const fields = h('div', { class: 'fields' });
      const titleF = textField({ label: mode === 'press' && editing.list !== 'lead' ? 'Outlet' : mode === 'talk' && !isNew ? 'Venue' : 'Title', value: f.title, oninput: (v) => { f.title = v; refresh(); } });
      fields.append(titleF);
      if (mode === 'talk' && !isNew) fields.append(textField({ label: 'Kind of talk', value: f.kindText, placeholder: 'Keynote, Seminar, Plenary', oninput: (v) => { f.kindText = v; } }));
      fields.append(textField({ label: mode === 'press' ? 'Year, or month and year' : 'Date', value: f.date, hint: mode === 'talk' && !isNew ? 'Short month and year, for example Mar 2025' : 'For example August 2023', oninput: (v) => { f.date = v; } }));
      let textF = null;
      if (!(mode === 'talk' && !isNew)) {
        textF = textField({ label: 'One or two sentences', value: f.text, multiline: true, rows: 4, counter: true, oninput: (v) => { f.text = v; refresh(); } });
        textF.control.style.minHeight = '120px';
        fields.append(textF);
      }
      const checkHost = h('div', { role: 'status', 'aria-live': 'polite' });
      fields.append(checkHost);
      aside.append(fields);

      const refresh = () => {
        const issues = issuesFor();
        const ok = !issues.length;
        checkHost.replaceChildren(h('div', { class: 'check ' + (ok ? 'check-ok' : 'check-warn'), style: { marginTop: '-6px' } },
          h('div', { class: 'check-title' }, h('span', { class: 'dot ' + (ok ? 'dot-ok' : 'dot-warn'), 'aria-hidden': 'true' }),
            ok ? 'Writing check passed' : 'Writing check: ' + issues.length + (issues.length === 1 ? ' thing to fix' : ' things to fix')),
          ok ? null : h('ul', null, issues.map((x) => h('li', null, x)))));
        publishWarned = false;
      };
      refresh();

      const extras = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', margin: '20px 0 20px' } });
      if (!(mode === 'talk' && !isNew)) extras.append(photoZone());
      extras.append(textField({ label: 'Link (optional)', value: f.href, type: 'url', placeholder: 'https://', inputmode: 'url', oninput: (v) => { f.href = v.trim(); } }));
      aside.append(extras);
      if (f.img) {
        aside.append(textField({ label: 'Short description, for people who cannot see the photo', value: f.alt, multiline: true, rows: 2, oninput: (v) => { f.alt = v; refresh(); } }));
        aside.lastChild.style.marginBottom = '20px';
      }
      if (isNew && f.type === 'talk') {
        const id = nextId('ct');
        const cb = h('input', { type: 'checkbox', id, checked: f.alsoTalk, style: { width: '22px', height: '22px', accentColor: 'var(--a-red)' } });
        cb.addEventListener('change', () => { f.alsoTalk = cb.checked; });
        aside.append(h('label', { for: id, class: 'switch-row', style: { marginBottom: '16px', color: 'var(--a-ink)' } }, cb, 'Also add it to your list of talks'));
      }

      const status = h('p', { role: 'status', style: { margin: '14px 0 0', fontSize: '16px', lineHeight: '24px', color: 'var(--a-ok)' } }, note);
      aside.append(h('div', { class: 'form-actions' },
        h('button', { type: 'button', class: 'btn', onclick: async () => {
          if (!f.title.trim()) { toast('Add a title first.', { kind: 'err' }); titleF.control.focus(); return; }
          save(); await flush(); note = 'Draft saved. Only you can see it.'; drawList(); drawForm(); aside.querySelector('[role="status"]:last-of-type')?.focus?.();
        } }, 'Save draft'),
        h('button', { type: 'button', class: 'btn', onclick: () => { previewing = true; drawForm(true); } }, 'Preview'),
        h('button', { type: 'button', class: 'btn btn-primary grow', onclick: async () => {
          if (!f.title.trim()) { toast('Add a title first.', { kind: 'err' }); titleF.control.focus(); return; }
          const issues = issuesFor();
          if (issues.length && !publishWarned) {
            publishWarned = true;
            status.style.color = 'var(--a-warn-ink)';
            status.textContent = 'Fix the writing check first, or press Publish again to publish anyway.';
            return;
          }
          const noteText = save();
          await flush();
          const ok = await publishParts(['/news'], noteText, 'Published. It is now live on your News page, and you can undo it from History.');
          if (ok) { note = 'Published. It is now live on your News page, and you can undo it from History.'; drawList(); drawForm(); }
        } }, 'Publish')),
        status);
      if (!isNew) {
        aside.append(h('button', { type: 'button', class: 'btn btn-sm btn-danger', style: { marginTop: '24px' }, onclick: () => {
          const ref = editing;
          const old = JSON.parse(JSON.stringify(ref.list === 'lead' ? app.draft.news.lead : app.draft.news[ref.list][ref.index]));
          if (ref.list === 'lead') { toast('The lead story cannot be deleted. Change it instead, or hide it on the News page editor.', { kind: 'err' }); return; }
          edit((d) => d.news[ref.list].splice(ref.index, 1), 'News: deleted “' + (f.title || 'an item').slice(0, 60) + '”', { immediate: true, quiet: true });
          editing = null; form = null; drawList(); drawForm();
          toast('Deleted. It stays on your website until you publish.', { action: 'Undo', onAction: () => { edit((d) => d.news[ref.list].splice(ref.index, 0, old), 'News: put back “' + (f.title || 'an item').slice(0, 60) + '”', { immediate: true, quiet: true }); drawList(); } });
        } }, 'Delete this item'));
      }
      if (focus) (aside.querySelector('h2'))?.focus();
    };

    if (editing) form = blankForm();
    view.replaceChildren(h('div', { class: 'news-grid' + (editing ? ' is-editing' : '') }, listCol, aside));
    drawList();
    drawForm(params.new === '1');
    view.refresh = () => {
      try { form = editing && editing.list != null ? loadForm(editing) : form; } catch { editing = null; form = null; }
      drawList();
      drawForm();
    };
  },
};
