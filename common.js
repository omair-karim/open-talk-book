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
    t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); };
  });
}
const KEY = SINGLE ? 'book:' + SINGLE.book.name : 'book';
let unread = false;                          // true when a saved book exists but could not be read: never write over it
async function save(replace = false) {       // replace: the whole book was swapped on purpose (opened file, starter book)
  if (unread && !replace) { note('Not saved: your saved book could not be read. Close the app fully and open it again.'); return false; }
  keepPictures();
  try { await store('readwrite', s => s.put(book, KEY)); unread = false; return true; }
  catch { note('This browser would not save the change. Save a backup file to keep it.'); return false; }
}
// ask the offline cache to hold every picture this book uses, seen or not
function keepPictures() {
  if (SINGLE || !('serviceWorker' in navigator)) return;
  const pics = [...new Set([book.core, ...book.tabs].flatMap(g => g.cells).map(c => c && c.img).filter(p => p && p.startsWith('symbols/')))];
  navigator.serviceWorker.ready.then(r => r.active.postMessage({pics})).catch(() => {});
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
  // off: extra symbols (more.json) turned off in the picture finder; the book's own pictures use `hide`
  const off = Array.isArray(b.off) ? {off: [...new Set(b.off.filter(x => typeof x === 'string' && x.length < 120))].slice(0, 5000)} : {};
  return {format: 'open-talk-book', version: 1, name: String(b.name || 'Talk book').slice(0, 80),
    lang: String(b.lang || 'en-CA'), rate: +b.rate || 0.85, voice: String(b.voice || ''), core: grid(b.core),
    tabs: b.tabs.slice(0, 20).map(t => ({name: String(t.name).slice(0, 24), color: /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : '#495057', ...grid(t)})), ...off};
}

/* ---------- speech ---------- */
let saying;                                  // held here so the phone does not drop it before it finishes
function speak(text) {                       // must run inside the tap: iPhones ignore speech started later
  if (!('speechSynthesis' in window) || !text) return;
  const s = speechSynthesis;
  if (s.speaking || s.pending) s.cancel();   // cancelling an idle voice can swallow the next word
  if (s.paused) s.resume();                  // can be left paused after the app was in the background
  const u = saying = new SpeechSynthesisUtterance(text), v = chosenVoice();
  u.lang = v ? v.lang.replace('_', '-') : book.lang; u.rate = book.rate;
  if (v) u.voice = v;
  s.speak(u);
}
// phones list several voices with one name, so a voice is remembered as name|language (older books hold the name only)
const voiceKey = v => v.name + '|' + v.lang;
const voices = () => 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
const chosenVoice = () => book.voice ? voices().find(v => voiceKey(v) === book.voice) || voices().find(v => v.name === book.voice) : undefined;
function listVoices() {
  const m = new Map(voices().map(v => [voiceKey(v), v])), v = chosenVoice();
  $('mVoice').replaceChildren(new Option('Device default', ''), ...[...m].map(([k, v]) => new Option(`${v.name} (${v.lang}${v.localService === false ? ', needs internet' : ''})`, k)));
  $('mVoice').value = v ? voiceKey(v) : '';
}
if ('speechSynthesis' in window) { voices(); speechSynthesis.onvoiceschanged = () => { if ($('menu').open) listVoices(); }; } // phones load voices late
const said = c => c.say || c.t;

/* ---------- search and the extra symbols in more.json ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function score(c, q) {
  const s = q.length > 3 && q.endsWith('s') ? q.slice(0, -1) : q;
  if (c.name === q || c.name === s) return 0;
  if ((' ' + c.name + ' ').includes(' ' + s + ' ')) return .5; // a whole word, so "I" finds "I / me" before "in"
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
    else for (let n = 1; !m; n++) {          // on a first visit this can collide with the offline cache saving the same file
      try { const r = await fetch('more.json', n > 1 ? {cache: 'no-store'} : {}); if (!r.ok) throw Error('more.json: ' + r.status); m = await r.json(); }
      catch (e) { if (n === 3) throw e; await new Promise(r => setTimeout(r, 300 * n)); }
    }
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
async function backup() {
  const name = (book.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'talk-book') + '.json';
  const f = new File([JSON.stringify(book)], name, {type: 'application/json'});
  // iPhone and iPad: the share sheet offers Save to Files. Android Chrome does not share .json, so it downloads.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({files: [f]})) {
    try { await navigator.share({files: [f]}); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(f); a.download = name; a.hidden = true; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 120000); // phones may ask before downloading
}
let noteT; function note(m) {
  (document.querySelector('dialog[open]') || document.body).append($('note')); // an open dialog covers everything outside it
  $('note').textContent = m; clearTimeout(noteT); if (m) noteT = setTimeout(() => $('note').textContent = '', 5000);
}
async function loadBook() {
  let kept;
  for (let n = 1; ; n++) {                   // phones sometimes refuse the first read after the app wakes
    try { kept = await store('readonly', s => s.get(KEY)); break; }
    catch { if (n === 4) { unread = true; break; } await new Promise(r => setTimeout(r, 200 * n)); }
  }
  try { book = clean(kept); } catch { unread = unread || kept !== undefined; book = clean(await starter()); }
  if (unread) note('Your saved book could not be read, so this is the starter book. Close the app fully and open it again.');
  if (!SINGLE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  keepPictures();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
// "Back" can show a page the phone kept in memory with an older copy of the book; saving from it would undo newer edits
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
