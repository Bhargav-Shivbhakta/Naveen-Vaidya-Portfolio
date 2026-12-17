// The places on the DiMoLab map, worked out from the content so the map keeps itself up to date:
// talks he gave, collaborators, where students come from, where alumni work now, partners, and any
// place he adds by name. Positions come from src/lib/places.js, so nobody types coordinates.
import { findPlace, countryPoint } from '../lib/places.js';
import { people } from './lab-common.js';

const SOURCES = {
  talks: { one: 'talk', many: 'talks' },
  collaborators: { one: 'collaborator', many: 'collaborators' },
  students: { one: 'student from here', many: 'students from here' },
  alumni: { one: 'alumnus working here', many: 'alumni working here' },
  partners: { one: 'partner', many: 'partners' },
};
export const REACH_SOURCES = Object.keys(SOURCES);

const has = (v) => v !== '' && v != null && Number.isFinite(Number(v));

/**
 * { home, places: [{ name, country, lat, lon, detail, count: { talks: 2, ... }, manual }], totals: { talks: 3, ... } }
 * totals count countries. Places the professor hid are left out.
 */
export function reachPlaces(c, now = new Date()) {
  const R = c.lab?.home?.reach || {};
  const auto = { talks: true, collaborators: true, students: true, alumni: true, partners: false, ...(R.auto || {}) };
  const hidden = new Set((R.hide || []).map((x) => String(x).trim().toLowerCase()).filter(Boolean));
  const homeFound = R.home?.name ? findPlace(R.home.name + ' ' + (R.home.detail || '')) : null;
  const home = R.home ? { ...R.home, lat: has(R.home.lat) ? Number(R.home.lat) : homeFound?.lat, lon: has(R.home.lon) ? Number(R.home.lon) : homeFound?.lon } : null;
  const homeKey = (homeFound?.name || R.home?.name || '').toLowerCase();

  const byKey = new Map();
  const countries = Object.fromEntries(REACH_SOURCES.map((s) => [s, new Set()]));
  const add = (text, source) => {
    const p = findPlace(text);
    if (!p) return;
    countries[source]?.add(p.country);
    if (p.name.toLowerCase() === homeKey) return; // the lab's own city is the red dot
    const key = p.name.toLowerCase();
    const e = byKey.get(key) || { name: p.name, country: p.country, lat: p.lat, lon: p.lon, count: {}, manual: false, detail: '' };
    e.count[source] = (e.count[source] || 0) + 1;
    byKey.set(key, e);
  };

  if (auto.talks) for (const t of c.news?.talks || []) if (t?.venue) add(t.venue, 'talks');
  if (auto.collaborators) for (const x of c.lab?.people?.collab?.items || []) if (x?.role) add(x.role, 'collaborators');
  if (auto.partners) for (const x of R.partners || []) if (x?.name) add(x.name + ' ' + (x.text || ''), 'partners');
  const P = people(c, now);
  if (auto.students) for (const r of [...P.current, ...P.alumni]) if (String(r.country || '').trim()) add(r.country, 'students');
  if (auto.alumni) for (const r of P.alumni) if (String(r.now || '').trim()) add(r.now, 'alumni');

  // Places he added by hand: a name is enough. A typed position, if any, wins.
  for (const m of R.places || []) {
    if (!m?.name) continue;
    const found = findPlace(m.name + ' ' + (m.detail || ''));
    const lat = has(m.lat) ? Number(m.lat) : found?.lat;
    const lon = has(m.lon) ? Number(m.lon) : found?.lon;
    if (lat == null || lon == null) continue;
    const key = (found && !has(m.lat) ? found.name : m.name).toLowerCase();
    const e = byKey.get(key) || { name: m.name, country: found?.country || '', lat, lon, count: {}, manual: true, detail: '' };
    e.name = m.name; e.manual = true; e.lat = lat; e.lon = lon;
    if (String(m.detail || '').trim()) e.detail = m.detail;
    byKey.set(key, e);
  }

  const places = [...byKey.values()].filter((p) => !hidden.has(p.name.toLowerCase()) && !hidden.has(String(p.country).toLowerCase()));
  for (const p of places) {
    if (!p.detail) p.detail = REACH_SOURCES.filter((s) => p.count[s]).map((s) => p.count[s] + ' ' + (p.count[s] === 1 ? SOURCES[s].one : SOURCES[s].many)).join(', ');
    p.weight = (p.manual ? 100 : 0) + Object.values(p.count).reduce((a, b) => a + b, 0);
  }
  places.sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name));
  const totals = Object.fromEntries(REACH_SOURCES.map((s) => [s, countries[s].size]));
  return { home, places, totals, countries: byCountry(places, home, homeFound) };
}

/** "Talks in 6 countries", with "1 country" for one. Templates come from the content. */
export function reachSummary(c, totals) {
  const S = c.lab?.home?.reach?.summary || {};
  return REACH_SOURCES.filter((s) => totals[s] && S[s]).map((s) => String(S[s]).replace('{n}', totals[s]).replace(/countries/, totals[s] === 1 ? 'country' : 'countries'));
}

/**
 * The same places grouped by country, busiest first: [{ name, lat, lon, count, detail, cities, home }].
 * The lab's own country is listed too (marked home), so talks elsewhere in it still count.
 */
function byCountry(places, home, homeFound) {
  const map = new Map();
  for (const p of places) {
    const key = String(p.country || p.name);
    const pt = countryPoint(key);
    const e = map.get(key) || { name: key, lat: pt?.lat ?? p.lat, lon: pt?.lon ?? p.lon, count: {}, notes: [], cities: [], home: false, manual: false };
    for (const [k, v] of Object.entries(p.count)) e.count[k] = (e.count[k] || 0) + v;
    if (p.manual) { e.manual = true; if (String(p.detail || '').trim()) e.notes.push(p.detail); }
    if (p.name !== key) e.cities.push(p.name);
    map.set(key, e);
  }
  const homeCountry = homeFound?.country;
  if (homeCountry && map.has(homeCountry)) map.get(homeCountry).home = true;
  const list = [...map.values()];
  for (const e of list) {
    const counted = REACH_SOURCES.filter((s) => e.count[s]).map((s) => e.count[s] + ' ' + (e.count[s] === 1 ? SOURCES[s].one : SOURCES[s].many));
    // His own notes are sentences; the counts are a list. Keep them apart so they read well.
    const notes = e.notes.map((n) => String(n).trim().replace(/[.;,]+$/, '')).filter(Boolean);
    const tally = counted.join(', ');
    e.detail = [...notes, tally ? tally.charAt(0).toUpperCase() + tally.slice(1) : ''].filter(Boolean).join('. ');
    e.weight = (e.manual ? 100 : 0) + Object.values(e.count).reduce((a, b) => a + b, 0);
  }
  return list.sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name));
}
