// Renders the design files (pages/*.dc.html) as live pages, so the hosted
// preview always matches the design. Supports the parts of the format the
// designs use: {{ }} holes, <sc-if>, <sc-for>, <dc-import>, <helmet>, and a
// Component class with renderVals, state, setState and componentDidMount.
(function () {
  const cache = {};
  const headDone = new Set();

  class DCLogic {
    constructor(props, host) { this.props = props; this.state = undefined; this._host = host; }
    setState(patch) {
      this.state = Object.assign({}, this.state || {}, typeof patch === 'function' ? patch(this.state || {}) : patch);
      this._host && this._host.rerender();
    }
    forceUpdate() { this._host && this._host.rerender(); }
  }

  const asset = (v) => typeof v === 'string' ? v.replace(/\/_blob\//g, 'assets/') : v;

  async function load(name) {
    if (cache[name]) return cache[name];
    let text = await (await fetch('pages/' + name + '.dc.html', { cache: 'no-cache' })).text();
    // <template> may sit anywhere (even inside tables), so the parser keeps conditionals in place.
    text = text.replace(/<sc-(if|for)\b/g, '<template data-k="$1"').replace(/<\/sc-(if|for)>/g, '</template>');
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const xdc = doc.querySelector('x-dc');
    const helmet = xdc.querySelector('helmet');
    const script = doc.querySelector('script[data-dc-script]');
    let defaults = {};
    let Cls = class extends DCLogic { renderVals() { return {}; } };
    if (script) {
      try {
        const meta = JSON.parse(script.getAttribute('data-props') || '{}');
        for (const k in meta) if (k[0] !== '$' && meta[k] && 'default' in meta[k]) defaults[k] = meta[k].default;
      } catch (e) { /* no defaults */ }
      Cls = new Function('DCLogic', script.textContent + '\nreturn Component;')(DCLogic);
    }
    if (helmet) helmet.remove();
    const tpl = document.createElement('template');
    tpl.innerHTML = xdc.innerHTML;
    cache[name] = { name, tpl, helmet: helmet ? helmet.innerHTML : '', defaults, Cls };
    return cache[name];
  }

  function addHead(c) {
    if (headDone.has(c.name) || !c.helmet) return;
    headDone.add(c.name);
    const t = document.createElement('template');
    t.innerHTML = c.helmet;
    document.head.appendChild(t.content);
  }

  const evalCache = {};
  function ev(expr, scope) {
    let f = evalCache[expr];
    if (!f) f = evalCache[expr] = new Function('s', 'with (s) { return (' + expr + '); }');
    try { return f(scope); } catch (e) { return undefined; }
  }
  const HOLE = /\{\{([\s\S]*?)\}\}/g;
  const single = (v) => { const m = /^\s*\{\{([\s\S]*?)\}\}\s*$/.exec(v); return m ? m[1].trim() : null; };
  const fill = (v, scope) => v.replace(HOLE, (_, e) => { const r = ev(e.trim(), scope); return r == null ? '' : String(r); });
  const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

  // Build DOM for a template node list; returns array of nodes. Imports are queued.
  const SVGNS = 'http://www.w3.org/2000/svg';
  function build(nodes, scope, out, imports, inSvg) {
    for (const n of nodes) {
      if (n.nodeType === 3) {
        out.push(document.createTextNode(n.nodeValue.includes('{{') ? fill(n.nodeValue, scope) : n.nodeValue));
        continue;
      }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toLowerCase();
      const k = tag === 'template' && n.getAttribute('data-k');
      if (k === 'if') {
        const e = single(n.getAttribute('value') || '');
        if (e && ev(e, scope)) build(n.content.childNodes, scope, out, imports, inSvg);
        continue;
      }
      if (k === 'for') {
        const list = ev(single(n.getAttribute('list') || '') || '[]', scope) || [];
        const as = n.getAttribute('as') || 'item';
        list.forEach((item, i) => build(n.content.childNodes, Object.assign(Object.create(scope), { [as]: item, index: i }), out, imports, inSvg));
        continue;
      }
      if (tag === 'dc-import') {
        const props = {};
        for (const a of n.attributes) {
          if (a.name === 'name' || a.name.startsWith('hint-')) continue;
          const e = single(a.value);
          props[camel(a.name)] = e ? ev(e, scope) : (a.value.includes('{{') ? fill(a.value, scope) : a.value);
        }
        const slot = document.createElement('div');
        slot.style.display = 'contents';
        imports.push([slot, n.getAttribute('name'), props]);
        out.push(slot);
        continue;
      }
      const svgMode = inSvg || tag === 'svg';
      const el = svgMode ? document.createElementNS(SVGNS, n.tagName === n.tagName.toUpperCase() ? tag : n.localName) : document.createElement(tag);
      for (const a of n.attributes) {
        const e = single(a.value);
        let v = e ? ev(e, scope) : (a.value.includes('{{') ? fill(a.value, scope) : a.value);
        if (/^on[a-z]+$/.test(a.name)) {
          if (typeof v === 'function') el.addEventListener(a.name.slice(2).toLowerCase(), v);
          continue;
        }
        if (v === false || v == null) continue;
        if (v === true) v = '';
        if (a.name === 'src' || a.name === 'href' || a.name === 'style') v = asset(String(v));
        try { el.setAttribute(a.name, v); } catch (err) { /* skip invalid */ }
      }
      if (tag === 'input' || tag === 'textarea') {
        const val = n.getAttribute('value');
        if (val != null) el.value = single(val) ? (ev(single(val), scope) ?? '') : val;
      }
      const kids = [];
      build((n.content || n).childNodes, scope, kids, imports, svgMode);
      kids.forEach((k) => el.appendChild(k));
      out.push(el);
    }
    return out;
  }

  function pathOf(node, root) {
    const p = [];
    while (node && node !== root) { const par = node.parentNode; if (!par) return null; p.unshift([...par.childNodes].indexOf(node)); node = par; }
    return node === root ? p : null;
  }
  function nodeAt(root, p) { let n = root; for (const i of p) { n = n && n.childNodes[i]; } return n; }

  async function mount(slot, name, props) {
    const c = await load(name);
    addHead(c);
    const host = { slot, inst: null, rerender: null };
    const inst = new c.Cls(Object.assign({}, c.defaults, props), host);
    host.inst = inst;
    let scheduled = false;
    host.rerender = () => {
      if (scheduled) return; scheduled = true;
      queueMicrotask(() => { scheduled = false; render(); });
    };
    async function render() {
      const active = document.activeElement;
      const ap = active && slot.contains(active) ? pathOf(active, slot) : null;
      const sel = ap && 'selectionStart' in active ? [active.selectionStart, active.selectionEnd] : null;
      let vals = {};
      try { vals = inst.renderVals() || {}; } catch (e) { console.error(name, e); }
      const imports = [];
      const nodes = build(c.tpl.content.childNodes, vals, [], imports);
      slot.replaceChildren(...nodes);
      await Promise.all(imports.map(([s, n, p]) => mount(s, n, p)));
      if (ap) {
        const el = nodeAt(slot, ap);
        if (el && el.focus) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
      }
    }
    await render();
    if (inst.componentDidMount) try { inst.componentDidMount(); } catch (e) { console.error(e); }
  }

  // Links between design files become ?p=Name.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const m = /^([\w-]+)\.dc\.html(#.*)?$/.exec(a.getAttribute('href'));
    if (m) { e.preventDefault(); location.href = '?p=' + m[1] + (m[2] || ''); }
  });

  function fit() {
    const w = document.documentElement.clientWidth;
    document.getElementById('root').style.zoom = w < 1440 ? String(w / 1440) : '';
  }

  const page = new URLSearchParams(location.search).get('p');
  if (page && /^[\w-]+$/.test(page)) {
    document.title = 'Naveen K. Vaidya';
    const root = document.getElementById('root');
    fit(); addEventListener('resize', fit);
    mount(root, page, {}).then(() => { if (location.hash) { const t = document.getElementById(location.hash.slice(1)); t && t.scrollIntoView(); } });
  }
})();
