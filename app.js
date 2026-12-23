'use strict';
const $ = id => document.getElementById(id);
const KINDS = {person:'People', action:'Actions', describe:'Describing', thing:'Things', social:'Social', place:'Places'};
const SINGLE = window.OTB_SINGLE;            // set only in one-file builds
const src = p => !p ? '' : (SINGLE && SINGLE.symbols[p]) || p;
let book, tab = 0, sentence = [], editing = false, target = null, draftPic = '';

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

/* ---------- drawing ---------- */
const dark = hex => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150; };
function cellEl(c, tag = 'button') {
  const e = document.createElement(tag);
  e.className = 'cell ' + (c ? c.c + (c.photo ? ' photo' : '') + (c.hide ? ' masked' : '') + (/\S{11}/.test(c.t) ? ' long' : '') : 'empty');
  if (c) {
    const b = document.createElement('b'); b.textContent = c.t; e.append(b);
    if (c.img) { const i = new Image(); i.src = src(c.img); i.alt = ''; e.append(i); }
  }
  return e;
}
function drawGrid(el, g, live = true) {
  el.style.setProperty('--cols', g.cols); el.style.setProperty('--rows', g.rows);
  el.replaceChildren(...g.cells.map((c, i) => {
    const e = cellEl(c, live ? 'button' : 'div');
    if (live) {
      if (!c || c.hide) { e.tabIndex = editing ? 0 : -1; if (!editing) e.setAttribute('aria-hidden', 'true'); }
      if (!c && editing) e.setAttribute('aria-label', 'Empty square');
      e.onclick = () => tap(g, i, e);
    }
    return e;
  }));
}
function draw() {
  document.body.classList.toggle('editing', editing);
  const t = book.tabs[tab];
  $('tabs').replaceChildren(...book.tabs.map((x, i) => {
    const b = document.createElement('button');
    b.textContent = x.name; b.style.setProperty('--c', x.color); b.className = dark(x.color) ? 'dark' : '';
    b.setAttribute('aria-current', i === tab);
    b.onclick = () => { tab = i; draw(); };
    return b;
  }));
  $('fringe').style.setProperty('--tab', t.color);
  drawGrid($('fringe'), t); drawGrid($('core'), book.core); drawStrip();
}
function drawStrip() {
  if (editing) { $('strip').textContent = 'Editing: tap a square to change it. Tap here when finished.'; return; }
  $('strip').replaceChildren(...sentence.map(c => {
    const f = document.createElement('figure');
    if (c.img) { const i = new Image(); i.src = src(c.img); i.alt = ''; f.append(i); }
    f.append(c.t); return f;
  }));
  $('strip').scrollLeft = 1e6;
}
function tap(g, i, el) {
  const c = g.cells[i];
  if (editing) return openEditor(g, i);
  if (!c || c.hide) return;
  sentence.push(c); drawStrip(); speak(said(c));
  el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 350);
}

/* ---------- sentence bar ---------- */
$('strip').onclick = () => { if (editing) { editing = false; draw(); } else speak(sentence.map(said).join(' ')); };
$('strip').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('strip').click(); } };
$('back').onclick = () => { sentence.pop(); drawStrip(); };
$('clear').onclick = () => { sentence = []; drawStrip(); };

/* ---------- grown-up menu: press and hold so small hands don't open it ---------- */
let holdT;
const gear = $('gear');
const startHold = () => { if (holdT) return; gear.classList.add('hold'); holdT = setTimeout(() => { endHold(); openMenu(); }, 1200); };
const endHold = () => { clearTimeout(holdT); holdT = 0; gear.classList.remove('hold'); };
gear.onpointerdown = startHold; gear.onpointerup = gear.onpointerleave = gear.onpointercancel = endHold;
gear.onkeydown = e => { if (e.key === 'Enter') startHold(); }; gear.onkeyup = endHold;
gear.oncontextmenu = e => e.preventDefault();
gear.onclick = () => { if (!$('menu').open) note('Hold the button to open settings.'); };
function openMenu() {
  note(''); $('mRate').value = book.rate;
  const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
  $('mVoice').replaceChildren(new Option('Device default', ''), ...vs.map(v => new Option(`${v.name} (${v.lang})`, v.name)));
  $('mVoice').value = book.voice || '';
  $('menu').showModal();
}
$('mClose').onclick = () => $('menu').close();
$('mRate').onchange = e => { book.rate = +e.target.value; save(); speak('Hello'); };
$('mVoice').onchange = e => { book.voice = e.target.value; save(); speak('Hello'); };
$('mEdit').onclick = () => { $('menu').close(); editing = true; draw(); };
$('mPrint').onclick = async () => { $('menu').close(); await buildPrint(); print(); };
$('mExport').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(book)], {type: 'application/json'}));
  a.download = book.name.replace(/[^\w]+/g, '-').toLowerCase() + '.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$('mImport').onclick = () => $('fileBook').click();
$('fileBook').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { book = clean(JSON.parse(await f.text())); tab = 0; sentence = []; await save(); $('menu').close(); draw(); note('Opened ' + book.name + '.'); }
  catch { $('menu').close(); note('That file is not a talk book. Choose a .json file saved from this app.'); }
};
$('mReset').onclick = async () => {
  if (!confirm('Replace this book with the starter book? Save a backup file first if you want to keep it.')) return;
  book = clean(await starter()); tab = 0; sentence = []; await save(); $('menu').close(); draw();
};

/* ---------- square editor ---------- */
Object.entries(KINDS).forEach(([k, v]) => $('eCat').append(new Option(v, k)));
let library = [];
function buildLibrary() {
  const m = new Map();
  const add = b => [b.core, ...b.tabs].forEach(g => g.cells.forEach(c => c && c.img.startsWith('symbols/') && !m.has(c.img) && m.set(c.img, c.t)));
  add(book); return starter().then(s => { add(clean(s)); library = [...m]; });
}
function openEditor(g, i) {
  target = [g, i];
  const c = g.cells[i] || {t: '', img: '', c: 'thing'};
  $('eText').value = c.t; $('eSay').value = c.say || ''; $('eCat').value = c.c; $('eHide').checked = !!c.hide;
  setPic(c.img); $('eSearch').value = ''; pick(''); $('editor').showModal();
}
function setPic(p) { draftPic = p; $('ePic').src = src(p) || 'data:,'; $('ePic').style.visibility = p ? '' : 'hidden'; }
function pick(q) {
  q = q.trim().toLowerCase();
  $('ePick').replaceChildren(...library.filter(([p, t]) => !q || t.toLowerCase().includes(q) || p.toLowerCase().includes(q)).map(([p, t]) => {
    const b = document.createElement('button'), i = new Image();
    i.src = src(p); i.alt = ''; i.loading = 'lazy'; b.append(i, t);
    b.onclick = () => { setPic(p); if (!$('eText').value) $('eText').value = t; };
    return b;
  }));
}
$('eSearch').oninput = e => pick(e.target.value);
$('ePhoto').onclick = () => $('filePic').click();
$('filePic').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const im = await createImageBitmap(f, {imageOrientation: 'from-image'});
    const s = Math.min(im.width, im.height), cv = document.createElement('canvas'); cv.width = cv.height = 420;
    // centre square, taken from the upper part of tall photos where faces usually are
    cv.getContext('2d').drawImage(im, (im.width - s) / 2, im.height > im.width ? (im.height - s) * .2 : 0, s, s, 0, 0, 420, 420);
    setPic(cv.toDataURL('image/jpeg', .86));
  } catch { note('That picture could not be opened. Try a JPG or PNG.'); }
};
$('eSave').onclick = async () => {
  const t = $('eText').value.trim(); if (!t) { $('eText').focus(); return; }
  const c = {t, img: draftPic, c: $('eCat').value}, s = $('eSay').value.trim();
  if (s) c.say = s; if (draftPic.startsWith('data:')) c.photo = true; if ($('eHide').checked) c.hide = true;
  target[0].cells[target[1]] = c; $('editor').close(); draw(); await save();
};
$('eEmpty').onclick = async () => { target[0].cells[target[1]] = null; $('editor').close(); draw(); await save(); };
$('eCancel').onclick = () => $('editor').close();

/* ---------- print layout: letter landscape ---------- */
async function buildPrint() {
  const out = $('printout'); out.replaceChildren();
  const sheet = (html, color) => { const s = document.createElement('section'); s.className = 'sheet'; if (color) s.style.setProperty('--tab', color); s.innerHTML = html; out.append(s); return s; };
  const put = (s, g, h) => { const d = document.createElement('div'); d.className = 'grid'; d.style.setProperty('--h', h + 'in'); drawGrid(d, g, false); s.querySelector('.slot').replaceWith(d); };
  const n = book.tabs.length;
  book.tabs.forEach((t, i) => {
    const k = dark(t.color) ? ' dark' : '';
    const s = sheet(`<div class="band${k}"></div><div class="slot"></div><div class="flap${k}" style="top:${.32 + i * (5.75 - .56) / Math.max(1, n - 1)}in"></div><div class="cut" style="top:6.3in"></div>`, t.color);
    s.querySelector('.band').textContent = t.name; s.querySelector('.flap').textContent = t.name;
    put(s, t, 5.25);
  });
  const c = sheet('<div class="slot"></div><div class="cut" style="top:6.75in"></div>'); put(c, book.core, 6.2);
  const g = sheet(`<h1></h1><div class="cols"><div><h2>Put it together</h2><ol>
    <li>Print in colour, one-sided, at 100% size on letter paper or card.</li>
    <li>Cut each tab page along the dashed line. On the right side, trim around the coloured flap.</li>
    <li>Laminate every page and leave a small clear edge.</li>
    <li>Fix the core page to the lower half of a stiff board, at least 11 × 14 inches.</li>
    <li>Punch the tab pages along the top and ring them to the top of the board. The core page stays in view while the tabs flip over.</li></ol></div>
    <div><h2>Use it</h2><ul><li>Point to pictures as you talk. Your child does not have to copy you.</li><li>Keep every picture in the same place, even when pages are reprinted.</li><li>Keep it within reach at meals, play and outings.</li><li>Agree on words with your speech-language pathologist.</li></ul>
    <h2>Colour key</h2><div class="key">${Object.entries(KINDS).map(([k, v]) => `<span class="${k}">${v}</span>`).join('')}</div></div></div>
    <footer>Made with Open Talk Book. Symbols: Mulberry Symbols © Steve Lee and OpenMoji, both CC BY-SA 4.0, plus original drawings from this project (CC BY-SA 4.0). Photos belong to the family.</footer>`);
  g.classList.add('guide'); g.querySelector('h1').textContent = book.name;
  await Promise.all([...out.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
}

/* ---------- start ---------- */
let noteT; function note(m) { $('note').textContent = m; clearTimeout(noteT); if (m) noteT = setTimeout(() => $('note').textContent = '', 5000); }
(async () => {
  let kept; try { kept = await store('readonly', s => s.get(KEY)); } catch {}
  try { book = clean(kept); } catch { book = clean(await starter()); }
  draw(); buildLibrary();
  if (!SINGLE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  document.documentElement.dataset.ready = '1';
})();
