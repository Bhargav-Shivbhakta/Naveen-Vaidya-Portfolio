// Admin state: the draft being edited, autosave, publish with undo.
import * as store from '../lib/store.js';
import { toast } from './ui.js';
import { syncAuto } from './auto.js';

export const app = {
  draft: null,
  live: null,
  user: null,
  messages: [],
  saving: false,
  lastSaved: null,
};

const subs = new Set();
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
function notify(kind) { for (const fn of subs) { try { fn(kind); } catch (e) { console.warn(e); } } }

const clone = (v) => JSON.parse(JSON.stringify(v));

export async function loadContent() {
  [app.draft, app.live] = await Promise.all([store.loadDraft(), store.loadPublished()]);
  notify('content');
}

export async function loadMessages() {
  try { app.messages = await store.listMessages(); } catch (e) { app.messages = []; console.warn(e); }
  notify('messages');
}

export const unreadCount = () => app.messages.filter((m) => !m.read).length;

/** Number of separate changes in the draft that are not live yet. */
export function pendingChanges() {
  if (!app.draft || !app.live) return 0;
  return store.diff(app.live, app.draft).length;
}

let timer = null;
let pendingNote = null;
let pendingQuiet = false;
let flushing = Promise.resolve();
let undoToast = null;

/** Change the draft. mutator(draft) edits it in place. Saved automatically shortly after.
 *  After each save a message offers Undo for 10 seconds. quiet: the caller shows its own Undo. */
export function edit(mutator, note = 'Edited the draft', { immediate = false, quiet = false } = {}) {
  if (pendingNote && pendingNote !== note) flush();
  pendingQuiet = quiet;
  mutator(app.draft);
  syncAuto(app.draft);
  pendingNote = note;
  app.saving = true;
  clearTimeout(timer);
  timer = setTimeout(flush, immediate ? 0 : 700);
  notify('draft');
}

/** Save any waiting change now. */
export function flush() {
  clearTimeout(timer);
  if (!pendingNote) return flushing;
  const note = pendingNote;
  const quiet = pendingQuiet;
  pendingNote = null;
  pendingQuiet = false;
  const snapshot = clone(app.draft);
  flushing = flushing.then(async () => {
    try {
      await store.saveDraft(snapshot, note);
      app.lastSaved = new Date();
      if (!quiet) offerUndo();
    } catch (e) {
      toast(e.message || 'Could not save the draft.', { kind: 'err' });
    } finally {
      app.saving = !!pendingNote;
      notify('saved');
    }
  });
  return flushing;
}

/** One message at a time: Saved, with Undo for the change just saved (it groups a run of typing). */
async function offerUndo() {
  let top;
  try { top = (await store.listHistory())[0]; } catch { return; }
  if (!top || top.state !== 'Draft') return;
  undoToast?.remove();
  undoToast = toast('Saved as a draft.', {
    action: 'Undo',
    timeout: 10000,
    onAction: async () => {
      await undoEntry(top.id);
      toast('Undone.');
    },
  });
}

async function trackPublish(run, okText) {
  await flush();
  const beforeIds = new Map((await store.listHistory()).map((e) => [e.id, e.state]));
  try {
    await run();
  } catch (e) {
    toast(e.message || 'Could not publish.', { kind: 'err' });
    return false;
  }
  const after = await store.listHistory();
  const touched = after.filter((e) => e.state === 'Live' && beforeIds.get(e.id) !== 'Live').map((e) => e.id);
  [app.draft, app.live] = await Promise.all([store.loadDraft(), store.loadPublished()]);
  notify('publish');
  toast(okText, {
    action: touched.length ? 'Undo' : null,
    onAction: async () => {
      for (const id of touched) await store.undo(id);
      [app.draft, app.live] = await Promise.all([store.loadDraft(), store.loadPublished()]);
      notify('undo');
      toast('Undone. The site is back to how it was.');
    },
  });
  return true;
}

/** Publish the whole draft. */
export function publishAll(note = 'Published changes', okText = 'Published. Your changes are live, and you can undo them from History.') {
  return trackPublish(() => store.publish(clone(app.draft), note), okText);
}

/** Publish only some parts of the draft (JSON pointers). */
export function publishParts(pointers, note, okText = 'Published. It is now live, and you can undo it from History.') {
  return trackPublish(() => store.publishPaths(pointers, note), okText);
}

/** Throw away every change that is not published yet. The live site stays as it is. */
export async function discardAll() {
  await flush();
  try {
    await store.discardDraft();
  } catch (e) {
    toast(e.message || 'Could not discard the changes.', { kind: 'err' });
    return false;
  }
  [app.draft, app.live] = await Promise.all([store.loadDraft(), store.loadPublished()]);
  notify('undo');
  toast('Your unpublished changes are gone. The editor shows the live site again.');
  return true;
}

export async function undoEntry(id) {
  await flush();
  try {
    await store.undo(id);
  } catch (e) {
    toast(e.message, { kind: 'err' });
    return;
  }
  [app.draft, app.live] = await Promise.all([store.loadDraft(), store.loadPublished()]);
  notify('undo');
}

/** Save the draft so the public site can show it with ?preview=1, then open the page. */
export function openPreview(page = 'index.html', content = app.draft) {
  const ok = store.setPreview(content);
  if (!ok) toast('This browser has no room for a preview. Publish, or remove some photos.', { kind: 'err' });
  const url = new URL('../' + page, location.href);
  url.searchParams.set('preview', '1');
  // Open the preview in a new tab. Where new tabs are blocked, open it here instead.
  const w = window.open(url.toString(), '_blank');
  if (w) w.opener = null;
  else location.assign(url.toString());
}

store.onChange((kind) => {
  if (kind === 'messages') loadMessages();
});

window.addEventListener('beforeunload', (e) => {
  if (pendingNote) {
    flush();
    e.preventDefault();
  }
});
