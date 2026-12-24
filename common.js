'use strict'; // shared by the board (app.js) and the picture finder (cards.js)
const $ = id => document.getElementById(id);
const KINDS = {person:'People', action:'Actions', describe:'Describing', thing:'Things', social:'Social', place:'Places'};
const SINGLE = window.OTB_SINGLE;            // set only in one-file builds
const src = p => !p ? '' : (SINGLE && SINGLE.symbols[p]) || p;
let book;

/* ---------- storage: everything stays on this device ---------- */
const db = () => new Promise((ok, no) => {
  const r = indexedDB.open('open-talk-book', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
async function store(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction('kv', mode), q = fn(t.objectStore('kv'));
    t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error);
  });
}
const KEY = SINGLE ? 'book:' + SINGLE.book.name : 'book';
async function save() {
  try { await store('readwrite', s => s.put(book, KEY)); }
  catch { note('This browser would not save the change. Save a backup file to keep it.'); }
}
async function starter() {
  return SINGLE ? structuredClone(SINGLE.book) : (await fetch('books/starter.json')).json();
}

/* ---------- validation of opened files ---------- */
const safePic = p => typeof p === 'string' && (/^symbols\/[\w.\-]+\.svg$/.test(p) || /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p)) ? p : '';
function clean(b) {
  if (!b || b.format !== 'open-talk-book' || !b.core || !Array.isArray(b.tabs)) throw Error('not a book');
  const grid = g => {
    const cols = Math.min(20, Math.max(1, g.cols | 0)), rows = Math.min(12, Math.max(1, g.rows | 0));
    return {cols, rows, cells: Array.from({length: cols * rows}, (_, i) => {
      const c = g.cells[i]; if (!c || !c.t) return null;
      const o = {t: String(c.t).slice(0, 60), img: safePic(c.img), c: KINDS[c.c] ? c.c : 'thing'};
      if (c.say) o.say = String(c.say).slice(0, 200);
      if (c.photo) o.photo = true;
      if (c.hide) o.hide = true;
      return o;
    })};
  };
  return {format: 'open-talk-book', version: 1, name: String(b.name || 'Talk book').slice(0, 80),
    lang: String(b.lang || 'en-CA'), rate: +b.rate || 0.85, voice: String(b.voice || ''), core: grid(b.core),
    tabs: b.tabs.slice(0, 20).map(t => ({name: String(t.name).slice(0, 24), color: /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : '#495057', ...grid(t)}))};
}

/* ---------- speech ---------- */
function speak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = book.lang; u.rate = book.rate;
  const v = speechSynthesis.getVoices().find(v => v.name === book.voice);
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
const said = c => c.say || c.t;

/* ---------- search and the extra symbols in more.json ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function score(c, q) {
  const s = q.length > 3 && q.endsWith('s') ? q.slice(0, -1) : q;
  if (c.name === q || c.name === s) return 0;
  if (c.name.startsWith(s)) return 1;
  if ((' ' + c.name).includes(' ' + s)) return 2;
  if ((' ' + c.key).includes(' ' + s)) return 3;
  return s.length > 2 && c.name.includes(s) ? 4 : 9;
}
const search = (from, q) => from.map(c => [score(c, q), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length).map(x => x[1]);

let extraJob = null;
function loadExtra() {                       // fetched once, on first use; a failed try can be repeated
  return extraJob = extraJob || (async () => {
    if (!('DecompressionStream' in window)) throw Error('browser too old');
    let m;
    if (SINGLE) m = SINGLE.more || [];
    else { const r = await fetch('more.json'); if (!r.ok) throw Error('more.json: ' + r.status); m = await r.json(); }
    return m.map(([t, k, z], n) => ({t, z, n, name: norm(t), key: norm(t + ' ' + k)}));
  })().catch(e => { extraJob = null; throw e; });
}
function unpack(c) {
  const bytes = Uint8Array.from(atob(c.z), x => x.charCodeAt(0));
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
}
async function picture(c) {
  if (c.img) return src(c.img);
  if (!c.url) c.url = URL.createObjectURL(new Blob([await unpack(c)], {type: 'image/svg+xml'}));
  return c.url;
}
// A book keeps an extra symbol as a PNG: it needs no other file, and opened books never have to be trusted with SVG.
async function symbolPng(c, size = 512) {
  const doc = new DOMParser().parseFromString(await unpack(c), 'image/svg+xml'), svg = doc.documentElement;
  const [w, h] = svg.getAttribute('viewBox').trim().split(/[\s,]+/).slice(2).map(Number), k = size / Math.max(w, h);
  const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  svg.setAttribute('width', cv.width); svg.setAttribute('height', cv.height);
  const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(doc));
  await i.decode(); cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/png');
}

/* ---------- photos ---------- */
async function squarePhoto(f, size = 640) {
  const im = await createImageBitmap(f, {imageOrientation: 'from-image'});
  const s = Math.min(im.width, im.height), cv = document.createElement('canvas'); cv.width = cv.height = size;
  // centre square, taken from the upper part of tall photos where faces usually are
  cv.getContext('2d').drawImage(im, (im.width - s) / 2, im.height > im.width ? (im.height - s) * .2 : 0, s, s, 0, 0, size, size);
  return cv.toDataURL('image/jpeg', .86);
}
function backup() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(book)], {type: 'application/json'}));
  a.download = book.name.replace(/[^\w]+/g, '-').toLowerCase() + '.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
let noteT; function note(m) { $('note').textContent = m; clearTimeout(noteT); if (m) noteT = setTimeout(() => $('note').textContent = '', 5000); }
async function loadBook() {
  let kept; try { kept = await store('readonly', s => s.get(KEY)); } catch {}
  try { book = clean(kept); } catch { book = clean(await starter()); }
  if (!SINGLE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
