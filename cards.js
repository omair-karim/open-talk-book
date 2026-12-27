'use strict';
/* Picture finder: search, browse all, show one picture full screen. */
let cards = [], extra = [], list = [], at = -1, group = 'all', recent = [], auto = true, wide = true, mode = '', sentence = [], stale = false, editingCard = null, formPic = '';

/* Other words people may type. Roman Urdu is included; add your own family's words here. */
const ALSO = {
  washroom: 'bathroom toilet pee poop potty', 'all done': 'finished finish khatam bas', more: 'again aur', water: 'pani paani', milk: 'doodh', roti: 'bread chapati',
  rice: 'chawal', egg: 'anda', eggs: 'anda', apple: 'saib seb', banana: 'kela', mango: 'aam', eat: 'khana food hungry', drink: 'peena', sleep: 'sona neend bed tired', home: 'ghar house',
  go: 'jana chalo', come: 'aao', stop: 'ruko bas', yes: 'haan', no: 'nahi', help: 'madad', shoes: 'jootay jootey', ball: 'gend', cat: 'billi', dog: 'kutta', car: 'gaari gari', book: 'kitab',
  hot: 'garam', cold: 'thanda', happy: 'khush', sad: 'udaas', hurt: 'dard pain ouch', 'it hurts': 'dard pain ouch', mosque: 'masjid', mom: 'mamma ammi mother', dad: 'baba abbu father', Mamma: 'mom ammi mother',
  Baba: 'dad babba abbu father', tablet: 'ipad', 'watch TV': 'television cartoon', pants: 'trousers', cookies: 'biscuit', chips: 'crisps', diaper: 'nappy', backpack: 'bag school bag', outside: 'bahar'
};

function collect() {
  cards = [];
  [{name: 'Core words', ...book.core}, ...book.tabs].forEach((g, gi) => g.cells.forEach((c, i) => {
    if (!c) return;
    cards.push({t: c.t, say: c.say, tr: c.tr, names: otherNames(c), img: c.img, c: c.c, g: gi, i, off: !!c.hide, key: norm(c.t + ' ' + (c.say || '') + ' ' + (ALSO[c.t] || '')), name: norm(c.t)});
  }));
  markDups();
}
const same = c => c.t.toLowerCase() + '|' + c.img;
function markDups() {                        // a word kept in two places is listed once
  const met = new Set();
  cards.forEach(c => { const id = same(c) + '|' + c.off; c.dup = met.has(id); met.add(id); });
}

/* ---------- turning pictures off and on ---------- */
// The book's own pictures use the talk board's `hide`, so squares keep their place. Extra symbols are listed in book.off.
const offId = c => c.t + '|' + c.z.slice(-12);
function markExtra() { const off = new Set(book.off); extra.forEach(c => { c.off = off.size > 0 && off.has(offId(c)); }); }
function turn(c) {
  const off = !c.off;
  if (c.z) {
    c.off = off; book.off = (book.off || []).filter(x => x !== offId(c)); if (off) book.off.push(offId(c));
  } else {
    cards.filter(x => same(x) === same(c)).forEach(x => {
      const cell = (x.g ? book.tabs[x.g - 1] : book.core).cells[x.i];
      x.off = off; if (off) cell.hide = true; else delete cell.hide;
    });
    markDups();
  }
  return save();
}
const isOff = c => c.off && !c.dup;

/* ---------- drawing: pictures are unpacked only when seen ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; seen.unobserve(e.target);
  picture(e.target.card).then(u => { e.target.querySelector('img').src = u; }).catch(() => {});
}), {rootMargin: '500px'});

function tile(c, k) {
  const b = document.createElement('button'), i = new Image();
  b.className = 'tile ' + (c.c || ''); b.card = c; i.alt = ''; b.append(i, ...wordEls(word(c)));
  b.classList.toggle('off', !!c.off);
  if (mode === 'pick') b.setAttribute('aria-pressed', !c.off);
  b.onclick = () => {
    if (mode === 'pick') {
      turn(c); $('list').querySelectorAll('.tile').forEach(x => { x.classList.toggle('off', !!x.card.off); x.setAttribute('aria-pressed', !x.card.off); }); drawChips();
    } else if (mode === 'make') addWord(c);
    else open(k);
  };
  seen.observe(b); return b;
}
function section(title, items) {
  if (!items.length) return;
  if (title) { const h = document.createElement('h2'); h.textContent = title; $('list').append(h); }
  const g = document.createElement('div'); g.className = 'grid';
  items.forEach(c => { g.append(tile(c, list.length)); list.push(c); });
  $('list').append(g);
}
const tabLabel = t => wordEls(tabWord(t))[0];
function drawChips() {
  const q = norm($('q').value), off = cards.filter(isOff).length + extra.filter(isOff).length;
  if (group === 'off' && !off && mode !== 'pick' || group === 'extra' && !wide) group = 'all';
  const groups = [['all', 'All'], ['recent', 'Recent'], ['0', tabLabel('Core words')], ...book.tabs.map((t, i) => [String(i + 1), tabLabel(t.name)]), ...(wide ? [['extra', 'More symbols']] : []), ...(off || group === 'off' ? [['off', `Turned off (${off})`]] : [])];
  $('chips').replaceChildren(...groups.map(([k, n]) => {
    const b = document.createElement('button'); b.append(n); b.setAttribute('aria-pressed', !q && group === k);
    b.onclick = () => { group = k; $('q').value = ''; scrollTo(0, 0); draw(); }; return b;
  }));
  const on = $('chips').querySelector('[aria-pressed=true]');
  if (on) $('chips').scrollLeft = on.offsetLeft - innerWidth / 2 + on.offsetWidth / 2;
}
function draw(showOff = false) {
  const q = norm($('q').value), shown = c => mode === 'pick' || !c.off, more = wide ? extra : [];
  stale = false; seen.disconnect(); $('list').replaceChildren(); list = []; drawChips();
  if (q) {
    const found = search(cards.filter(c => !c.dup), q), mine = found.filter(shown);
    const all = q.length > 1 ? search(more, q).filter(o => !found.some(m => m.name === o.name)) : [];
    const others = all.filter(shown).slice(0, 90), off = [...found, ...all].filter(c => !shown(c));
    section(mine.length && others.length ? 'In the book' : '', mine); section(others.length ? 'More symbols' : '', others);
    if (off.length && showOff) section('Turned off', off);
    else if (off.length) {
      const b = document.createElement('button'); b.className = 'rest'; b.textContent = `Show ${off.length} turned off`;
      b.onclick = () => draw(true); $('list').append(b);
    }
    if (!list.length && !off.length) empty(`No picture for “${$('q').value.trim()}”. Try a shorter word, or add a photo of it.`);
  } else if (group === 'recent') {
    section('', recent.map(id => cards.find(c => idOf(c) === id) || extra.find(c => idOf(c) === id)).filter(c => c && shown(c)));
    if (!list.length) empty('Pictures you open will show here.');
  } else if (group === 'extra') section('', extra.filter(shown));
  else if (group === 'off') section('', [...cards, ...extra].filter(isOff));
  else if (group === 'all') section('', cards.filter(c => !c.dup && shown(c)));
  else section('', cards.filter(c => c.g === +group && shown(c)));
}
function empty(t) { const p = document.createElement('p'); p.className = 'none'; p.textContent = t; $('list').append(p); }
const idOf = c => c.img ? c.g + ':' + c.t : 'x:' + c.n;

/* ---------- one picture, full screen ---------- */
let awake = null;
function bigWord(c) { const w = word(c), t = main(w); $('word').replaceChildren(...wordEls(w)); $('word').className = t.length > 11 || /\S{9}/.test(t) ? 'long' : ''; }
async function open(k, fresh = true) {
  at = (k + list.length) % list.length;
  const c = list[at], img = $('pic').querySelector('img');
  if (document.activeElement) document.activeElement.blur();
  bigWord(c);
  $('edit').hidden = !c.img && !!c.z; offLabel(c);
  if ($('big').hidden) { $('big').hidden = false; document.body.style.overflow = 'hidden'; if (fresh) history.pushState({big: 1}, ''); }
  if (auto) speak(word(c));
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
  if (stale || group === 'recent' && !$('q').value) { const y = scrollY; draw(); scrollTo(0, y); }
}
const offLabel = c => { $('off').textContent = c.off ? 'Turn on' : 'Turn off'; };
$('off').onclick = async () => {               // stays open, so a wrong tap can be undone with the same button
  const c = list[at], ok = turn(c); stale = true; offLabel(c);
  if (await ok) note(c.off ? `${main(word(c))} is off. Find it under “Turned off”.` : `${main(word(c))} is on.`);
};
addEventListener('popstate', hide);              // the phone's back button closes the picture
$('shut').onclick = () => history.back();
$('pic').onclick = $('say').onclick = () => speak(word(list[at]));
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
$('q').onkeydown = e => { if (e.key === 'Enter') { clearTimeout(qT); draw(); if (mode === 'pick') { $('q').blur(); return; }
  if (!list.length || !$('q').value.trim()) return;
  if (mode === 'make') addWord(list[0]); else { $('q').blur(); open(0); } // the keyboard stays up for the next word
} };

/* ---------- short sentences: tap or search each word ---------- */
function setMode(m) {
  mode = m; $('making').hidden = m !== 'make'; $('picking').hidden = m !== 'pick'; $('foot').hidden = !!m;
  if (m === 'pick') $('q').value = '';
  drawStrip(); draw();
}
function addWord(c) {
  sentence.push(c); speak(word(c)); drawStrip();
  if ($('q').value) { $('q').value = ''; scrollTo(0, 0); draw(); }
}
function drawStrip() {
  $('strip').replaceChildren(...Array.from({length: Math.max(3, sentence.length)}, (_, n) => {
    const s = document.createElement('span'), c = sentence[n]; if (!c) return s;
    const i = new Image(); i.alt = ''; picture(c).then(u => { if (u) i.src = u; }).catch(() => {});
    s.className = 'word ' + (c.c || ''); s.append(i, ...wordEls(word(c))); return s;
  }));
  $('strip').dir = lang === 'ur' ? 'rtl' : 'ltr';
  $('strip').scrollLeft = sentence.length > 3 ? lang === 'ur' ? -1e6 : 1e6 : 0;
}
$('make').onclick = () => { sentence = []; setMode('make'); };
$('strip').onclick = () => speak(...sentence.map(c => word(c)));
$('undo').onclick = () => { sentence.pop(); drawStrip(); };
$('made').onclick = $('picked').onclick = () => setMode('');

/* ---------- add or edit ---------- */
let readTr;
function setForm(p) { formPic = p; $('fPic').hidden = !p; if (p) $('fPic').src = src(p); }
$('add').onclick = () => {
  editingCard = null; $('fTitle').textContent = 'Add a picture'; $('fText').value = $('q').value.trim(); $('fSay').value = ''; readTr = langFields($('fTr'), {t: ''}); setForm('');
  $('fTab').replaceChildren(...book.tabs.map((t, i) => { const n = t.cells.filter(c => !c).length, o = new Option(`${t.name} (${n} free)`, i); o.disabled = !n; return o; }));
  const free = book.tabs.findIndex((t, i) => t.cells.includes(null) && (!(+group > 0) || i === group - 1));
  $('fTab').value = free < 0 ? book.tabs.findIndex(t => t.cells.includes(null)) : free;
  $('fWhere').hidden = false; $('form').showModal();
};
$('edit').onclick = () => {
  editingCard = list[at]; $('fTitle').textContent = 'Edit picture'; $('fText').value = editingCard.t; $('fSay').value = editingCard.say || ''; readTr = langFields($('fTr'), editingCard);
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
  if (!formPic && !(editingCard && !editingCard.img)) { $('fPhoto').focus(); note('Choose a photo first.'); return; }
  let g, i;
  if (editingCard) { g = editingCard.g ? book.tabs[editingCard.g - 1] : book.core; i = editingCard.i; }
  else { g = book.tabs[+$('fTab').value]; i = g ? g.cells.indexOf(null) : -1; if (i < 0) { note('That tab is full. Choose another.'); return; } }
  const kinds = {People: 'person', Places: 'place'};
  const c = {...(g.cells[i] || {c: kinds[g.name] || 'thing'}), t, img: formPic};
  if (s) c.say = s; else delete c.say;
  const tr = readTr(); if (tr) c.tr = tr; else delete c.tr;
  if (formPic.startsWith('data:') && !(editingCard && editingCard.img === formPic)) c.photo = true; // a kept picture keeps its own flag
  g.cells[i] = c; $('form').close(); const ok = await save(); collect();
  if (editingCard) {
    const now = cards.find(x => x.g === editingCard.g && x.i === editingCard.i); draw();
    let k = list.findIndex(x => x.g === now.g && x.i === now.i); if (k < 0) { list = [now]; k = 0; } open(k);
  } else { $('q').value = ''; group = String(book.tabs.indexOf(g) + 1); draw(); if (ok) note(`Added ${t}.`); }
};
$('fCancel').onclick = () => $('form').close();

/* ---------- language ---------- */
function relang() {                          // keeps an open picture, a sentence and the place in the list
  const on = book.langs.on, y = scrollY;
  $('lang').hidden = on.length < 2; $('lang').textContent = LANGS[lang].short; $('lang').setAttribute('aria-label', `Language: ${LANGS[lang].name}. Tap to change`);
  if (!cards.length) return;                 // still starting
  drawStrip(); if ($('big').hidden) { draw(); scrollTo(0, y); } else { stale = true; bigWord(list[at]); }
}
$('lang').onclick = () => { const on = book.langs.on; pickLang(on[(on.indexOf(lang) + 1) % on.length]); syncLang(); };

/* ---------- settings ---------- */
$('more').onclick = () => {
  listVoices(); $('mAuto').checked = auto; $('mWide').checked = wide; $('menu').showModal();
};
$('mBoard').hidden = !!SINGLE; $('mBoard').onclick = () => { location.href = 'index.html#board'; };
$('mClose').onclick = () => $('menu').close();
$('mVoice').onchange = e => { book.voice = e.target.value; save(); hello('en'); };
$('mAuto').onchange = e => { auto = e.target.checked; store('readwrite', s => s.put(auto, 'auto')).catch(() => {}); };
$('mWide').onchange = e => { wide = e.target.checked; draw(); store('readwrite', s => s.put(wide, 'wide')).catch(() => {}); };
$('mPick').onclick = () => { $('menu').close(); setMode('pick'); };
$('mExport').onclick = backup;
$('mImport').onclick = () => $('fileBook').click();
$('fileBook').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; $('menu').close();
  try { book = clean(JSON.parse(await f.text())); group = 'all'; $('q').value = ''; syncLang(); collect(); markExtra(); sentence = []; setMode(''); if (await save(true)) note('Opened ' + book.name + '.'); }
  catch { note('That file is not a talk book. Choose a .json file saved from this app.'); }
};

/* ---------- start ---------- */
(async () => {
  await loadBook(); relang(); collect();
  try { recent = await store('readonly', s => s.get('recent')) || []; auto = await store('readonly', s => s.get('auto')) !== false; wide = await store('readonly', s => s.get('wide')) !== false; } catch {}
  draw(); document.documentElement.dataset.ready = '1';
  try {
    extra = await loadExtra(); markExtra();
    if ($('q').value || group === 'extra' || group === 'recent') draw(); else drawChips();
  } catch {}
  document.documentElement.dataset.more = extra.length;
})();
