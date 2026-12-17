// Pages screen: the professor's own pages on either site. Add one, open it to fill it with blocks,
// change its order in the menu, or delete it. Each page lives in content.pages and is drawn by
// page.html (personal site) or dimolab/page.html (DiMoLab).
import { h, textField, radioGroup, nextId, toast } from '../ui.js';
import { app, edit, publishAll } from '../app.js';
import { MY } from '../pages-def.js';

// Names already used by built-in pages, so his page addresses never collide with them.
const TAKEN = new Set(['index', 'about', 'teaching', 'news', 'contact', 'admin', 'page', 'research', 'publications', 'people', 'join', 'lab', 'dimolab', '404']);

/** A short web address part from a title: "Outreach and schools" becomes "outreach-and-schools". */
export function slug(title, used) {
  let base = String(title).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'page';
  if (TAKEN.has(base)) base += '-page';
  let id = base;
  let n = 2;
  while (used.includes(id)) id = base + '-' + n++;
  return id;
}

const SITES = [['personal', 'My site'], ['lab', 'DiMoLab']];

export default {
  async render(view, { navigate }) {
    const pages = () => app.draft.pages || [];
    let title = '';
    let site = 'personal';

    const list = h('section', { class: 'a-card a-pad', 'aria-labelledby': 'pg-list-h' });
    const drawList = () => {
      list.replaceChildren(h('h2', { id: 'pg-list-h', class: 'a-h2-serif', style: { marginTop: 0 } }, 'Your pages'));
      const all = pages();
      if (!all.length) {
        list.append(h('p', { class: 'empty' }, 'No pages yet. Add one on the right. It starts empty, and you fill it with blocks.'));
        return;
      }
      const ul = h('ul', { class: 'rows' });
      all.forEach((p, i) => {
        const same = all.filter((x) => x.site === p.site);
        const j = same.indexOf(p);
        const move = (d) => {
          const other = same[j + d];
          if (!other) return;
          edit((dr) => {
            const a = dr.pages.findIndex((x) => x.id === p.id);
            const b = dr.pages.findIndex((x) => x.id === other.id);
            [dr.pages[a], dr.pages[b]] = [dr.pages[b], dr.pages[a]];
          }, 'Pages: order in the menu');
          drawList();
        };
        let armed = false;
        const del = h('button', { type: 'button', class: 'btn btn-danger btn-sm', onclick: () => {
          if (!armed) { armed = true; del.textContent = 'Press again to delete'; setTimeout(() => { armed = false; del.textContent = 'Delete'; }, 4000); return; }
          edit((dr) => {
            dr.pages = (dr.pages || []).filter((x) => x.id !== p.id);
          }, 'Pages: deleted ' + (p.title || 'a page'));
          drawList();
          toast('Page deleted. History can bring it back.');
        } }, 'Delete');
        ul.append(h('li', { class: 'pg-row' },
          h('div', { class: 'pg-main' },
            h('a', { class: 'pg-name', href: '#/page/' + MY + p.id }, p.title || 'Untitled page'),
            h('span', { class: 'a-small a-muted' }, (p.site === 'lab' ? 'DiMoLab' : 'My site') + (p.inMenu === false ? ', not in the menu' : ', in the menu') + ', ' + (p.blocks || []).length + ' blocks')),
          h('div', { class: 'pg-acts' },
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + (p.title || 'page') + ' earlier in the menu', disabled: j === 0, onclick: () => move(-1) }, '↑'),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Move ' + (p.title || 'page') + ' later in the menu', disabled: j === same.length - 1, onclick: () => move(1) }, '↓'),
            h('a', { class: 'btn btn-sm', href: '#/page/' + MY + p.id }, 'Edit'),
            del)));
      });
      list.append(ul);
    };

    const titleField = textField({ label: 'Page title', value: '', placeholder: 'For example Outreach', oninput: (v) => { title = v; } });
    const siteLbl = nextId('site');
    const add = h('form', { class: 'a-card a-pad fields', 'aria-labelledby': 'pg-add-h', novalidate: true },
      h('h2', { id: 'pg-add-h', class: 'a-h2-serif', style: { marginTop: 0 } }, 'Add a page'),
      titleField,
      h('div', { class: 'f' }, h('span', { class: 'f-label', id: siteLbl }, 'Which site'),
        radioGroup({ labelledby: siteLbl, value: site, options: SITES.map(([value, label]) => ({ value, label })), onchange: (v) => { site = v; } })),
      h('button', { type: 'submit', class: 'btn btn-primary' }, 'Add the page'));
    add.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = (title || titleField.control?.value || '').trim();
      if (!t) { toast('Give the page a title first.', { kind: 'err' }); titleField.control?.focus(); return; }
      const id = slug(t, pages().map((p) => p.id));
      edit((d) => {
        (d.pages ??= []).push({ id, site, title: t, intro: '', menuLabel: '', inMenu: true, description: '', sectionOrder: [], hidden: [], blocks: [] });
      }, 'Pages: added ' + t);
      toast('Page added. Now add blocks to it.');
      navigate('#/page/' + MY + id);
    });

    view.replaceChildren(
      h('div', { class: 'a-head' },
        h('div', null, h('div', { class: 'a-eyebrow' }, 'Your pages'), h('h1', { class: 'a-h1' }, 'Pages'),
          h('p', { class: 'a-lede' }, 'Make a new page on your site or on DiMoLab. It shows in that site’s menu, and you build it from blocks.')),
        h('div', { class: 'a-head-actions' },
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => publishAll('Pages: published changes') }, 'Publish changes'))),
      h('div', { class: 'a-grid-2 pg-grid' }, list, add));
    drawList();
    view.refresh = drawList;
  },
};

