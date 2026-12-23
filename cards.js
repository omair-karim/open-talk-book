'use strict';
/* Picture finder: search, browse all, show one picture full screen. */
let cards = [], extra = [], list = [], at = -1, group = 'all', recent = [], auto = true, editingCard = null, formPic = '';

/* Other words people may type. Roman Urdu is included; add your own family's words here. */
const ALSO = {
  washroom: 'bathroom toilet pee poop potty', 'all done': 'finished finish khatam bas', more: 'again aur', water: 'pani paani', milk: 'doodh', roti: 'bread chapati',
  rice: 'chawal', egg: 'anda', eggs: 'anda', apple: 'saib seb', banana: 'kela', mango: 'aam', eat: 'khana food hungry', drink: 'peena', sleep: 'sona neend bed tired', home: 'ghar house',
  go: 'jana chalo', come: 'aao', stop: 'ruko bas', yes: 'haan', no: 'nahi', help: 'madad', shoes: 'jootay jootey', ball: 'gend', cat: 'billi', dog: 'kutta', car: 'gaari gari', book: 'kitab',
  hot: 'garam', cold: 'thanda', happy: 'khush', sad: 'udaas', hurt: 'dard pain ouch', 'it hurts': 'dard pain ouch', mosque: 'masjid', mom: 'mamma ammi mother', dad: 'baba abbu father', Mamma: 'mom ammi mother',
  Baba: 'dad babba abbu father', tablet: 'ipad', 'watch TV': 'television cartoon', pants: 'trousers', cookies: 'biscuit', chips: 'crisps', diaper: 'nappy', backpack: 'bag school bag', outside: 'bahar'
};
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function collect() {
  const seen = new Set(); cards = [];
  [{name: 'Core words', ...book.core}, ...book.tabs].forEach((g, gi) => g.cells.forEach((c, i) => {
    if (!c) return;
    const id = c.t.toLowerCase() + '|' + c.img;
    cards.push({t: c.t, say: c.say, img: c.img, c: c.c, g: gi, i, dup: seen.has(id), key: norm(c.t + ' ' + (c.say || '') + ' ' + (ALSO[c.t] || '')), name: norm(c.t)});
    seen.add(id);
  }));
}
function score(c, q) {
  const s = q.length > 3 && q.endsWith('s') ? q.slice(0, -1) : q;
  if (c.name === q || c.name === s) return 0;
  if (c.name.startsWith(s)) return 1;
  if ((' ' + c.name).includes(' ' + s)) return 2;
  if ((' ' + c.key).includes(' ' + s)) return 3;
  return s.length > 2 && c.name.includes(s) ? 4 : 9;
}
const search = (from, q) => from.map(c => [score(c, q), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length).map(x => x[1]);

/* ---------- pictures: extra symbols are unpacked only when seen ---------- */
async function picture(c) {
  if (c.img) return src(c.img);
  if (!c.url) {
    const bytes = Uint8Array.from(atob(c.z), x => x.charCodeAt(0));
    const svg = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
    c.url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
  }
  return c.url;
}
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; seen.unobserve(e.target);
  picture(e.target.card).then(u => { e.target.querySelector('img').src = u; }).catch(() => {});
}), {rootMargin: '500px'});

function tile(c, k) {
  const b = document.createElement('button'), i = new Image(), w = document.createElement('b');
  b.className = 'tile ' + (c.c || ''); b.card = c; i.alt = ''; w.textContent = c.t; b.append(i, w);
  b.onclick = () => open(k); seen.observe(b); return b;
}
function section(title, items) {
  if (!items.length) return;
  if (title) { const h = document.createElement('h2'); h.textContent = title; $('list').append(h); }
  const g = document.createElement('div'); g.className = 'grid';
  items.forEach(c => { g.append(tile(c, list.length)); list.push(c); });
  $('list').append(g);
}
function draw() {
  const q = norm($('q').value);
  seen.disconnect(); $('list').replaceChildren(); list = [];
  const groups = [['all', 'All'], ['recent', 'Recent'], ['0', 'Core words'], ...book.tabs.map((t, i) => [String(i + 1), t.name]), ['extra', 'More symbols']];
  $('chips').replaceChildren(...groups.map(([k, n]) => {
    const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', !q && group === k);
    b.onclick = () => { group = k; $('q').value = ''; scrollTo(0, 0); draw(); }; return b;
  }));
  const on = $('chips').querySelector('[aria-pressed=true]');
  if (on) $('chips').scrollLeft = on.offsetLeft - innerWidth / 2 + on.offsetWidth / 2;
  if (q) {
    const mine = search(cards.filter(c => !c.dup), q), others = q.length > 1 ? search(extra, q).filter(o => !mine.some(m => m.name === o.name)).slice(0, 90) : [];
    section(mine.length && others.length ? 'In the book' : '', mine); section(others.length ? 'More symbols' : '', others);
    if (!list.length) empty(`No picture for “${$('q').value.trim()}”. Try a shorter word, or add a photo of it.`);
  } else if (group === 'recent') {
    section('', recent.map(id => cards.find(c => idOf(c) === id) || extra.find(c => idOf(c) === id)).filter(Boolean));
    if (!list.length) empty('Pictures you open will show here.');
  } else if (group === 'extra') section('', extra);
  else if (group === 'all') section('', cards.filter(c => !c.dup));
  else section('', cards.filter(c => c.g === +group));
}
function empty(t) { const p = document.createElement('p'); p.className = 'none'; p.textContent = t; $('list').append(p); }
const idOf = c => c.img ? c.g + ':' + c.t : 'x:' + c.n;

/* ---------- one picture, full screen ---------- */
let awake = null;
async function open(k, fresh = true) {
  at = (k + list.length) % list.length;
  const c = list[at], img = $('pic').querySelector('img');
  if (document.activeElement) document.activeElement.blur();
  $('word').textContent = c.t; $('word').className = c.t.length > 11 || /\S{9}/.test(c.t) ? 'long' : '';
  $('edit').hidden = !c.img && !!c.z;
  if ($('big').hidden) { $('big').hidden = false; document.body.style.overflow = 'hidden'; if (fresh) history.pushState({big: 1}, ''); }
  if (auto) speak(said(c));
  img.removeAttribute('src');
  try { const u = await picture(c); if (list[at] === c) img.src = u; } catch {}
  recent = [idOf(c), ...recent.filter(x => x !== idOf(c))].slice(0, 24);
  store('readwrite', s => s.put(recent, 'recent')).catch(() => {});
  try { awake = awake || await navigator.wakeLock.request('screen'); } catch {}
}
function hide() {
  if ($('big').hidden) return;
  $('big').hidden = true; document.body.style.overflow = '';
  if (awake) { awake.release().catch(() => {}); awake = null; }
  if (group === 'recent' && !$('q').value) draw();
}
addEventListener('popstate', hide);              // the phone's back button closes the picture
$('shut').onclick = () => history.back();
$('pic').onclick = $('say').onclick = () => speak(said(list[at]));
$('prev').onclick = () => open(at - 1); $('next').onclick = () => open(at + 1);
let x0 = null, y0 = 0;
$('big').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true});
$('big').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) { e.preventDefault(); open(at + (dx < 0 ? 1 : -1)); }
});
addEventListener('keydown', e => {
  if ($('big').hidden || $('form').open) return;
  if (e.key === 'Escape') history.back(); if (e.key === 'ArrowRight') open(at + 1); if (e.key === 'ArrowLeft') open(at - 1);
});

/* ---------- search box ---------- */
let qT; $('q').oninput = () => { clearTimeout(qT); qT = setTimeout(() => { scrollTo(0, 0); draw(); }, 90); };
$('q').onkeydown = e => { if (e.key === 'Enter') { clearTimeout(qT); draw(); $('q').blur(); if (list.length && $('q').value.trim()) open(0); } };

/* ---------- add or edit ---------- */
function setForm(p) { formPic = p; $('fPic').hidden = !p; if (p) $('fPic').src = src(p); }
$('add').onclick = () => {
  editingCard = null; $('fTitle').textContent = 'Add a picture'; $('fText').value = $('q').value.trim(); $('fSay').value = ''; setForm('');
  $('fTab').replaceChildren(...book.tabs.map((t, i) => { const n = t.cells.filter(c => !c).length, o = new Option(`${t.name} (${n} free)`, i); o.disabled = !n; return o; }));
  const free = book.tabs.findIndex((t, i) => t.cells.includes(null) && (!(+group > 0) || i === group - 1));
  $('fTab').value = free < 0 ? book.tabs.findIndex(t => t.cells.includes(null)) : free;
  $('fWhere').hidden = false; $('form').showModal();
};
$('edit').onclick = () => {
  editingCard = list[at]; $('fTitle').textContent = 'Edit picture'; $('fText').value = editingCard.t; $('fSay').value = editingCard.say || '';
  setForm(editingCard.img); $('fWhere').hidden = true; $('form').showModal();
};
$('fPhoto').onclick = () => $('filePic').click();
$('filePic').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { setForm(await squarePhoto(f)); } catch { note('That picture could not be opened. Try a JPG or PNG.'); }
};
$('fSave').onclick = async () => {
  const t = $('fText').value.trim(), s = $('fSay').value.trim();
  if (!t) { $('fText').focus(); return; }
  if (!formPic) { $('fPhoto').focus(); note('Choose a photo first.'); return; }
  let g, i;
  if (editingCard) { g = editingCard.g ? book.tabs[editingCard.g - 1] : book.core; i = editingCard.i; }
  else { g = book.tabs[+$('fTab').value]; i = g ? g.cells.indexOf(null) : -1; if (i < 0) { note('That tab is full. Choose another.'); return; } }
  const kinds = {People: 'person', Places: 'place'};
  const c = {...(g.cells[i] || {c: kinds[g.name] || 'thing'}), t, img: formPic};
  if (s) c.say = s; else delete c.say;
  if (formPic.startsWith('data:')) c.photo = true;
  g.cells[i] = c; await save(); collect(); $('form').close();
  if (editingCard) {
    const now = cards.find(x => x.g === editingCard.g && x.i === editingCard.i); draw();
    let k = list.findIndex(x => x.g === now.g && x.i === now.i); if (k < 0) { list = [now]; k = 0; } open(k);
  } else { $('q').value = ''; group = String(book.tabs.indexOf(g) + 1); draw(); note(`Added ${t}.`); }
};
$('fCancel').onclick = () => $('form').close();

/* ---------- settings ---------- */
$('more').onclick = () => {
  const vs = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
  $('mVoice').replaceChildren(new Option('Device default', ''), ...vs.map(v => new Option(`${v.name} (${v.lang})`, v.name)));
  $('mVoice').value = book.voice || ''; $('mAuto').checked = auto; $('menu').showModal();
};
$('mBoard').hidden = !!SINGLE; $('mBoard').onclick = () => { location.href = 'index.html#board'; };
$('mClose').onclick = () => $('menu').close();
$('mVoice').onchange = e => { book.voice = e.target.value; save(); speak('Hello'); };
$('mAuto').onchange = e => { auto = e.target.checked; store('readwrite', s => s.put(auto, 'auto')).catch(() => {}); };
$('mExport').onclick = backup;
$('mImport').onclick = () => $('fileBook').click();
$('fileBook').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('menu').close();
  try { book = clean(JSON.parse(await f.text())); await save(); group = 'all'; $('q').value = ''; collect(); draw(); note('Opened ' + book.name + '.'); }
  catch { note('That file is not a talk book. Choose a .json file saved from this app.'); }
};

/* ---------- start ---------- */
(async () => {
  await loadBook(); collect();
  try { recent = await store('readonly', s => s.get('recent')) || []; auto = await store('readonly', s => s.get('auto')) !== false; } catch {}
  draw(); document.documentElement.dataset.ready = '1';
  try {
    if (!('DecompressionStream' in window)) throw 0;
    const m = SINGLE ? SINGLE.more : await (await fetch('more.json')).json();
    extra = m.map(([t, k, z], n) => ({t, z, n, name: norm(t), key: norm(t + ' ' + k)}));
    if ($('q').value || group === 'extra' || group === 'recent') draw();
  } catch {}
  document.documentElement.dataset.more = extra.length;
})();
