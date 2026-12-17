// Small DOM helpers shared by every admin screen.
import { checkText, countWords } from '../lib/writing-check.js';
export { countWords };

let idSeq = 0;
export const nextId = (p = 'f') => p + '-' + (++idSeq);

/** h('div', { class: 'x', onclick }, child, 'text', [more]) */
export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'readOnly' || k === 'multiple' || k === 'selected') el[k] = !!v;
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  append(el, kids);
  return el;
}
function append(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) append(el, k);
    else el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

/** Resolve a content path (images/x.jpg) for the admin page. */
export function asset(src) {
  if (!src) return '';
  if (/^(data:|blob:|https?:|\/)/i.test(src)) return src;
  return import.meta.env.BASE_URL + src.replace(/^\.?\//, '');
}

/* ------------------------------------------------------------- toasts */

let toastHost;
export function toast(text, { kind = 'ok', action, onAction, timeout = 6000 } = {}) {
  if (!toastHost) {
    toastHost = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
    document.body.append(toastHost);
  }
  const t = h('div', { class: 'toast ' + kind }, h('span', null, text));
  if (action) {
    t.append(h('button', { type: 'button', onclick: async () => { t.remove(); await onAction?.(); } }, action));
  }
  toastHost.append(t);
  setTimeout(() => t.remove(), action ? Math.max(timeout, 10000) : timeout);
  return t;
}

/* ------------------------------------------------------------- widgets */

/** Accessible on/off switch. */
export function switchBtn({ checked, label, labelledby, onchange, disabled, describedby }) {
  const b = h('button', {
    type: 'button', role: 'switch', class: 'switch', 'aria-checked': String(!!checked),
    'aria-label': labelledby ? null : label, 'aria-labelledby': labelledby, 'aria-describedby': describedby, disabled,
  });
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-checked') !== 'true';
    b.setAttribute('aria-checked', String(on));
    onchange?.(on);
  });
  return b;
}

/** Group of choices with radio semantics and arrow key support. */
export function radioGroup({ label, labelledby, options, value, onchange, className = 'choices', itemClass = 'choice', render }) {
  const g = h('div', { role: 'radiogroup', class: className, 'aria-label': labelledby ? null : label, 'aria-labelledby': labelledby });
  const btns = [];
  const select = (i, focus) => {
    btns.forEach((b, j) => {
      b.setAttribute('aria-checked', String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    if (focus) btns[i].focus();
    onchange?.(options[i].value, i);
  };
  options.forEach((o, i) => {
    const on = o.value === value;
    const b = h('button', { type: 'button', role: 'radio', class: itemClass, 'aria-checked': String(on), tabindex: on ? 0 : -1, style: o.style },
      render ? render(o, on) : o.label);
    b.addEventListener('click', () => select(i, false));
    b.addEventListener('keydown', (e) => {
      const n = options.length;
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = n - 1;
      if (j != null) { e.preventDefault(); select(j, true); }
    });
    btns.push(b);
    g.append(b);
  });
  if (!options.some((o) => o.value === value) && btns[0]) btns[0].tabIndex = 0;
  return g;
}

/** Tabs: returns { list, setActive }. */
export function tabs({ label, items, value, onchange }) {
  const list = h('div', { role: 'tablist', class: 'tabs', 'aria-label': label });
  const btns = items.map((it, i) => {
    const on = it.value === value;
    const b = h('button', { type: 'button', role: 'tab', class: 'tab', id: it.id, 'aria-selected': String(on), 'aria-controls': it.controls, tabindex: on ? 0 : -1 }, it.label);
    b.addEventListener('click', () => onchange(it.value));
    b.addEventListener('keydown', (e) => {
      const n = items.length;
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % n;
      else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
      if (j != null) { e.preventDefault(); onchange(items[j].value); setTimeout(() => document.getElementById(items[j].id)?.focus()); }
    });
    return b;
  });
  list.append(...btns);
  return list;
}

/* --------------------------------------------------------- writing check */

/** Yellow or green writing check box. Call .update(text) to refresh. */
export function checkBox({ compact = false, extra, live = false } = {}) {
  const box = h('div', { class: 'check' + (compact ? ' check-mini' : ''), id: nextId('chk') });
  if (live) box.setAttribute('role', 'status');
  box.update = (text) => {
    const issues = checkText(text);
    if (extra) issues.push(...extra(text));
    clear(box);
    // Nothing typed yet: nothing to check, so the green box would only be noise.
    const ok = issues.length === 0;
    // Only a problem earns a box. A green "passed" under every field is noise that hides real warnings.
    box.hidden = !String(text || '').trim() || ok;
    box.className = 'check ' + (ok ? 'check-ok' : 'check-warn') + (compact ? ' check-mini' : '');
    box.append(h('div', { class: 'check-title' }, h('span', { class: 'dot ' + (ok ? 'dot-ok' : 'dot-warn'), 'aria-hidden': 'true' }),
      ok ? 'Writing check passed' : 'Writing check: ' + issues.length + (issues.length === 1 ? ' thing to fix' : ' things to fix')));
    if (!ok) box.append(h('ul', null, issues.map((x) => h('li', null, x))));
    box.issues = issues;
    return issues;
  };
  return box;
}

/**
 * Labelled text field with optional live writing check.
 * opts: { label, value, multiline, rows, oninput, check, hint, type, placeholder, required, compact, counter }
 */
export function textField(opts) {
  const id = nextId('in');
  const hintId = opts.hint ? id + '-hint' : null;
  const multiline = opts.multiline ?? (String(opts.value ?? '').length > 70);
  const ctl = multiline
    ? h('textarea', { id, class: 'textarea', rows: opts.rows || Math.min(8, Math.max(2, Math.ceil(String(opts.value || '').length / 70))), placeholder: opts.placeholder, required: opts.required })
    : h('input', { id, class: 'input' + (opts.inputClass ? ' ' + opts.inputClass : ''), type: opts.type || 'text', placeholder: opts.placeholder, required: opts.required, inputmode: opts.inputmode, autocomplete: opts.autocomplete || 'off', spellcheck: opts.spellcheck });
  ctl.value = opts.value ?? '';
  const counter = opts.counter ? h('span', { style: { fontWeight: 400, color: 'var(--a-muted)' } }) : null;
  const label = h('label', { class: 'f-label' + (counter ? ' f-label-row' : ''), for: id }, counter ? h('span', null, opts.label) : opts.label, counter);
  const wrap = h('div', { class: 'f' }, label, ctl);
  if (opts.hint) wrap.append(h('span', { class: 'f-hint', id: hintId }, opts.hint));
  let box = null;
  if (opts.check) {
    box = checkBox({ compact: opts.compact !== false, extra: opts.extra, live: opts.live });
    wrap.append(box);
  }
  const describe = [hintId, box?.id].filter(Boolean).join(' ');
  if (describe) ctl.setAttribute('aria-describedby', describe);
  const refresh = () => {
    if (box) box.update(ctl.value);
    if (counter) counter.textContent = countWords(ctl.value) + ' words';
  };
  refresh();
  // A text box grows with what he writes, so the whole text is always in view.
  const grow = () => {
    if (!multiline || !ctl.isConnected) return;
    ctl.style.height = 'auto';
    ctl.style.height = Math.min(ctl.scrollHeight + 2, 640) + 'px';
  };
  if (multiline) { requestAnimationFrame(grow); setTimeout(grow, 120); }
  ctl.addEventListener('input', () => {
    refresh();
    grow();
    opts.oninput?.(ctl.value);
  });
  if (opts.onchange) ctl.addEventListener('change', () => opts.onchange(ctl.value));
  wrap.control = ctl;
  wrap.check = box;
  return wrap;
}

export function selectField({ label, value, options, onchange, hint }) {
  const id = nextId('sel');
  const sel = h('select', { id, class: 'select' }, options.map((o) => h('option', { value: o.value, selected: o.value === value }, o.label)));
  sel.addEventListener('change', () => onchange?.(sel.value));
  const wrap = h('label', { class: 'f', for: id }, h('span', { class: 'f-label' }, label), sel, hint ? h('span', { class: 'f-hint' }, hint) : null);
  // label.control is a read only getter, so shadow it with an own property.
  Object.defineProperty(wrap, 'control', { value: sel });
  return wrap;
}

/** File picker styled as a button. onfile(File) */
export function fileButton({ label = 'Replace photo', onfile, className = 'btn btn-sm', accept = 'image/*' }) {
  const id = nextId('file');
  const input = h('input', { type: 'file', accept, id, 'aria-label': label });
  input.addEventListener('change', () => { const f = input.files?.[0]; if (f) onfile(f); input.value = ''; });
  return h('span', { class: 'file-btn' }, h('span', { class: className, 'aria-hidden': 'true' }, label), input);
}

/* ------------------------------------------------------------- formats */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function when(iso, withTime = false) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86400000);
  let s = diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : MONTHS[d.getMonth()] + ' ' + d.getDate() + (d.getFullYear() !== now.getFullYear() ? ', ' + d.getFullYear() : '');
  if (withTime) {
    let hr = d.getHours();
    const ap = hr >= 12 ? 'pm' : 'am';
    hr = hr % 12 || 12;
    s += ', ' + hr + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + ap;
  }
  return s;
}

export function money(n) {
  return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
}

export function shortMoney(n) {
  n = Number(n) || 0;
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return '$' + Math.round(n / 1e3) + 'K';
  return '$' + n;
}

export function plural(n, one, many) {
  return n + ' ' + (n === 1 ? one : many || one + 's');
}

export function slug(s) {
  return String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'item';
}

/** Read a value from content by a dotted path ('about.honors.0.title'). */
export function getPath(obj, path) {
  const parts = Array.isArray(path) ? path : String(path).split('.').filter(Boolean);
  let cur = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    cur = cur[p];
  }
  return cur;
}

export function setPath(obj, path, value) {
  const parts = Array.isArray(path) ? path : String(path).split('.').filter(Boolean);
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = /^\d+$/.test(parts[i + 1]) ? [] : {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

export function humanize(key) {
  const s = String(key).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
