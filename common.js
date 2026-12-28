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
      const tr = {}; for (const l of ['ur', 'fr']) { // the family's own words for this square in other languages
        const x = c.tr && c.tr[l], t = x && String(x.t || '').slice(0, 60), ro = x && l === 'ur' && String(x.ro || '').slice(0, 60);
        if (t || ro) tr[l] = {t, ...(ro ? {ro} : {})};
      }
      if (Object.keys(tr).length) o.tr = tr;
      return o;
    })};
  };
  // off: extra symbols (more.json) turned off in the picture finder; the book's own pictures use `hide`
  const off = Array.isArray(b.off) ? {off: [...new Set(b.off.filter(x => typeof x === 'string' && x.length < 120))].slice(0, 5000)} : {};
  return {format: 'open-talk-book', version: 1, name: String(b.name || 'Talk book').slice(0, 80),
    lang: String(b.lang || 'en-CA'), rate: +b.rate || 0.85, voice: String(b.voice || ''), langs: cleanLangs(b.langs), core: grid(b.core),
    tabs: b.tabs.slice(0, 20).map(t => ({name: String(t.name).slice(0, 24), color: /^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : '#495057', ...grid(t)})), ...off};
}

/* ---------- languages: words.js holds the French and Urdu for the pictures ---------- */
const LANGS = {en: {name: 'English', short: 'EN'}, ur: {name: 'Urdu', short: 'اردو'}, fr: {name: 'French', short: 'FR'}};
const DICT = new Map((typeof WORDS === 'undefined' ? '' : WORDS).trim().split('\n').map(l => { const r = l.split('|'); return [r[0], r]; }));
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;
function cleanLangs(x) {
  x = x || {};
  const known = Object.keys(LANGS), on = known.filter(l => !Array.isArray(x.on) || x.on.includes(l)), voices = {};
  for (const l of ['ur', 'fr']) if (x.voices && typeof x.voices[l] === 'string') voices[l] = x.voices[l].slice(0, 200);
  const plan = Array.isArray(x.plan) ? x.plan.filter(p => p && CLOCK.test(p.at) && LANGS[p.lang]).slice(0, 12).map(p => ({at: p.at, lang: p.lang})) : [{at: '07:00', lang: 'en'}, {at: '17:00', lang: 'ur'}];
  return {on: on.length ? on : ['en'], timed: !!x.timed, plan, urdu: ['nastaliq', 'roman'].includes(x.urdu) ? x.urdu : 'both', voices};
}
let lang = 'en', picked = null;              // picked: {lang, at}, a language chosen by hand; it lasts until the schedule's next change
const minutes = at => at.slice(0, 2) * 60 + +at.slice(3);
const slots = () => book.langs.timed ? book.langs.plan.filter(p => book.langs.on.includes(p.lang)).sort((a, b) => minutes(a.at) - minutes(b.at)) : [];
function langNow(d = new Date()) {
  const on = book.langs.on, all = slots(), now = d.getHours() * 60 + d.getMinutes();
  const today = all.filter(p => minutes(p.at) <= now).pop(), slot = today || all[all.length - 1]; // before the first time of the day, last night's still holds
  const began = slot ? new Date(d.getFullYear(), d.getMonth(), d.getDate() - (today ? 0 : 1), 0, minutes(slot.at)).getTime() : 0;
  if (picked && on.includes(picked.lang) && picked.at >= began) return picked.lang;
  return slot ? slot.lang : on[0];
}
function syncLang(force) {                   // each page supplies relang(), which redraws its words
  const l = langNow(), changed = l !== lang; lang = l;
  document.documentElement.dataset.lang = l; document.documentElement.dataset.urdu = book.langs.urdu;
  if (changed || force) relang();
}
function pickLang(l) { picked = l ? {lang: l, at: Date.now()} : null; store('readwrite', s => s.put(picked, 'lang')).catch(() => {}); }
const tick = () => { if (book && document.documentElement.dataset.ready && !document.hidden && !document.querySelector('dialog[open]')) syncLang(); }; // never while a form is being filled in
setInterval(tick, 10000); document.addEventListener('visibilitychange', tick);

// What a square shows and says in language l: {lang, t, say}, for Urdu also ro (Roman Urdu) and hi (Devanagari). No word there: English.
function word(c, l = lang) {
  const k = c.t.toLowerCase().trim(), [ar, latin] = !c.say && typeof ARABIC !== 'undefined' && Object.hasOwn(ARABIC, k) ? ARABIC[k] : []; // a family's own "say" wins
  const en = c.say || latin || c.t, said = {lang: 'en', t: c.t, say: en, en, ar}; if (l === 'en') return said;
  const row = DICT.get(k + '@' + (c.kind || c.c)) || DICT.get(k), own = c.tr && c.tr[l];
  const [t, say] = row ? [row[l === 'fr' ? 1 : 2]].flatMap(x => x.includes('=') ? x.split('=') : [x, x.split(' / ')[0]]) : ['', ''];
  const ro = row && l === 'ur' ? row[4].split(',')[0] : '';
  if (own) return {lang: l, t: own.t || '', say: own.t === t ? say : own.t || '', ro: own.ro || '', hi: own.t === t && row && l === 'ur' ? row[3] : '', en};
  return row ? {lang: l, t, say, ro, hi: l === 'ur' ? row[3] : '', en, ar} : said;
}
const main = w => w.lang === 'ur' && w.ro && (book.langs.urdu === 'roman' || !w.t) ? w.ro : w.t; // the one word to show where there is room for one
function wordEls(w) {
  const b = document.createElement('b'); b.textContent = main(w);
  if (w.lang !== 'ur') { if (w.lang !== 'en') b.lang = w.lang; return [b]; }
  if (b.textContent !== w.t) { b.lang = 'ur-Latn'; return [b]; }
  b.lang = 'ur'; b.dir = 'rtl'; if (!w.ro || book.langs.urdu !== 'both') return [b];
  const r = document.createElement('small'); r.lang = 'ur-Latn'; r.textContent = w.ro; return [b, r];
}
const tabWord = t => word({t, c: 'tab'});
function otherNames(c) {                     // for search: the word in each other language, and every Roman Urdu spelling
  const o = {};
  for (const l of ['ur', 'fr']) {
    const w = word(c, l); if (w.lang !== l) continue;
    const row = DICT.get(c.t.toLowerCase().trim() + '@' + (c.kind || c.c)) || DICT.get(c.t.toLowerCase().trim());
    o[l] = [w.t, w.ro, ...(l === 'ur' && row ? row[4].split(',') : [])].map(x => norm(x || '')).filter(Boolean);
  }
  return o;
}

/* fields for a square's words in other languages, shared by both editors; returns a function that reads them */
function langFields(box, c) {
  const read = {}, rows = book.langs.on.filter(l => l !== 'en').flatMap(l => {
    const w = word({...c, t: c.t || ''}, l), has = w.lang === l, own = c.tr && c.tr[l];
    const field = (name, v, id) => { const e = document.createElement('label'), i = document.createElement('input'); i.id = id; i.value = v; i.dir = 'auto'; if (id === 'trUr') i.lang = 'ur'; e.append(name, i); return [e, i]; };
    const [e, i] = field(l === 'ur' ? 'Urdu word' : `${LANGS[l].name} word`, has ? w.t : '', l === 'ur' ? 'trUr' : 'trFr'), [e2, i2] = l === 'ur' ? field('Roman Urdu', has ? w.ro : '', 'trRo') : [];
    const was = [i.value, i2 ? i2.value : ''];
    read[l] = () => {
      const now = [i.value.trim(), i2 ? i2.value.trim() : ''];
      if (!own && now[0] === was[0] && now[1] === was[1] || !now[0] && !now[1]) return null; // untouched or emptied: use the list in words.js
      return {t: now[0], ...(now[1] ? {ro: now[1]} : {})};
    };
    return e2 ? [e, e2] : [e];
  });
  box.hidden = !rows.length; box.open = false; box.querySelector('div').replaceChildren(...rows);
  return () => { const tr = {...(c.tr || {})}; for (const l in read) { const x = read[l](); if (x) tr[l] = x; else delete tr[l]; } return Object.keys(tr).length ? tr : null; };
}

/* the language part of the settings, shared by both pages */
function el(tag, props, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
const clock = at => new Date(2000, 0, 1, 0, minutes(at)).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
function langStatus() {
  const all = slots(), now = new Date().getHours() * 60 + new Date().getMinutes(), next = all.find(p => minutes(p.at) > now) || all[0];
  $('lNow').textContent = `Now ${LANGS[lang].name}` + (next && all.length > 1 ? ` until ${clock(next.at)}, then ${LANGS[next.lang].name}.` : '.');
}
function langPanel() {
  const L = book.langs, name = l => LANGS[l].name;
  const done = (again = true) => { save(); syncLang(true); if (again) langPanel(); else langStatus(); };
  const options = (sel, keys, v) => { sel.append(...keys.map(l => new Option(name(l) + (L.on.includes(l) ? '' : ' (off)'), l))); sel.value = v; return sel; };
  const check = (id, text, on, change, off = false) => el('label', {className: 'chk'}, el('input', {id, type: 'checkbox', checked: on, disabled: off, onchange: change}), ' ' + text);
  const kids = [el('h3', {textContent: 'Languages'}), ...Object.keys(LANGS).map(l => check('l_' + l, name(l), L.on.includes(l), e => {
    L.on = Object.keys(LANGS).filter(x => x === l ? e.target.checked : L.on.includes(x)); done();
  }, L.on.length === 1 && L.on[0] === l))]; // one language always stays on
  if (L.on.length > 1) {
    kids.push(el('label', {}, 'Show and say words in ', options(el('select', {id: 'lPick', onchange: e => { pickLang(e.target.value); done(false); }}), L.on, lang)));
    kids.push(check('lTimed', 'Change language by time of day', L.timed, e => { L.timed = e.target.checked; pickLang(null); done(); }));
  }
  if (L.on.length > 1 && L.timed) {
    L.plan.sort((a, b) => minutes(a.at) - minutes(b.at));
    kids.push(...L.plan.map((p, n) => el('div', {className: 'slot'}, 'From ',
      el('input', {type: 'time', value: p.at, ariaLabel: 'Start time', onchange: e => { if (CLOCK.test(e.target.value)) { p.at = e.target.value; pickLang(null); done(false); $('lPick').value = lang; } }}), // no redraw: it would close the phone's time wheel
      options(el('select', {ariaLabel: 'Language', onchange: e => { p.lang = e.target.value; pickLang(null); done(); }}), Object.keys(LANGS).filter(l => L.on.includes(l) || l === p.lang), p.lang),
      el('button', {type: 'button', className: 'quiet', textContent: '✕', ariaLabel: 'Remove this time', disabled: L.plan.length < 2, onclick: () => { L.plan.splice(n, 1); pickLang(null); done(); }}))));
    if (L.plan.length < 12) kids.push(el('button', {type: 'button', id: 'lAdd', className: 'quiet', textContent: '+ Add a time', onclick: () => {
      const free = ['12:00', '15:00', '20:00', '09:00', '18:00', '06:00', '21:00', '10:00', '13:00', '14:00', '16:00', '19:00', '22:00'].find(t => !L.plan.some(p => p.at === t));
      L.plan.push({at: free, lang: lang}); pickLang(null); done();
    }}));
  }
  kids.push(el('p', {id: 'lNow', className: 'lnow'}));
  if (L.on.includes('ur')) {
    const s = el('select', {id: 'lUrdu', onchange: e => { L.urdu = e.target.value; done(false); }}, new Option('Nastaliq and Roman Urdu', 'both'), new Option('Nastaliq only', 'nastaliq'), new Option('Roman Urdu only', 'roman'));
    s.value = L.urdu; kids.push(el('label', {}, 'Urdu writing ', s));
  }
  for (const l of L.on) if (l !== 'en') {
    const fit = voices().filter(v => fits(v, l)), hindi = l === 'ur' && fit.length && !fit.some(v => /^ur/i.test(v.lang)), own = ownVoice(l);
    const s = el('select', {id: 'v_' + l, onchange: e => { L.voices[l] = e.target.value; save(); hello(l); }},
      new Option(fit.length || !voices().length ? 'Device default' + (hindi ? ' (Hindi voice)' : '') : `No ${name(l)} voice on this device`, ''), ...[...new Map(fit.map(v => [voiceKey(v), v]))].map(([k, v]) => new Option(voiceName(v), k)));
    s.value = own ? voiceKey(own) : ''; kids.push(el('label', {}, name(l) + ' voice ', s));
  }
  $('mLangs').replaceChildren(...kids); langStatus();
}

/* ---------- speech ---------- */
let saying;                                  // held here so the phone does not drop it before it finishes
const fits = (v, l) => (l === 'ur' ? /^(ur|hi)([-_]|$)/i : /^fr([-_]|$)/i).test(v.lang); // a Hindi voice can say everyday Urdu when it is given Devanagari
const ownVoice = l => { const k = book.langs.voices[l]; return k ? voices().find(v => voiceKey(v) === k && fits(v, l)) : undefined; };
const warned = new Set();
function voiced(w) {                         // the text, language and voice for one word
  const arabic = w.ar && voices().find(x => /^ar([-_]|$)/i.test(x.lang)); if (arabic) return {text: w.ar, lang: arabic.lang};
  if (w.lang === 'en') { const v = chosenVoice(); return {text: w.en, lang: v ? v.lang : book.lang, v}; }
  const all = voices(), v = ownVoice(w.lang), first = re => all.find(x => re.test(x.lang));
  const has = v || (w.lang === 'fr' ? first(/^fr[-_]ca/i) || first(/^fr([-_]|$)/i) : first(/^ur([-_]|$)/i) || first(/^hi([-_]|$)/i));
  const l = has ? has.lang : all.length ? '' : w.lang === 'fr' ? 'fr-CA' : 'ur-PK'; // some phones list no voices until later
  const text = /^hi/i.test(l) ? w.hi || w.ro : w.say || w.ro;
  if (l && text) return {text, lang: l, v};
  if (!l && !warned.has(w.lang)) { warned.add(w.lang); note(`This device has no ${LANGS[w.lang].name} voice, so words are said in English.`); }
  return voiced({lang: 'en', en: w.en});
}
function speak(...words) {                   // must run inside the tap: iPhones ignore speech started later
  if (!('speechSynthesis' in window) || !words.length) return;
  const s = speechSynthesis, runs = [];
  for (const x of words.map(voiced)) {       // neighbours in one language are said in one breath
    const last = runs[runs.length - 1];
    if (last && last.lang === x.lang && last.v === x.v) last.text += ' ' + x.text; else runs.push(x);
  }
  if (s.speaking || s.pending) s.cancel();   // cancelling an idle voice can swallow the next word
  if (s.paused) s.resume();                  // can be left paused after the app was in the background
  saying = runs.map(x => {
    const u = new SpeechSynthesisUtterance(x.text); u.lang = x.lang.replace('_', '-'); u.rate = book.rate; if (x.v) u.voice = x.v; return u;
  });
  saying.forEach(u => s.speak(u));
}
const hello = l => speak(word({t: l === 'en' ? 'Hello' : 'hello'}, l));
// phones list several voices with one name, so a voice is remembered as name|language (older books hold the name only)
const voiceKey = v => v.name + '|' + v.lang;
const voiceName = v => `${v.name} (${v.lang}${v.localService === false ? ', needs internet' : ''})`;
const voices = () => 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
const chosenVoice = () => book.voice ? voices().find(v => voiceKey(v) === book.voice) || voices().find(v => v.name === book.voice) : undefined;
function listVoices() {
  const m = new Map(voices().map(v => [voiceKey(v), v])), v = chosenVoice();
  $('mVoice').replaceChildren(new Option('Device default', ''), ...[...m].map(([k, v]) => new Option(voiceName(v), k)));
  $('mVoice').value = v ? voiceKey(v) : ''; langPanel();
}
if ('speechSynthesis' in window) { voices(); speechSynthesis.onvoiceschanged = () => { if ($('menu').open) listVoices(); }; } // phones load voices late

/* ---------- search and the extra symbols in more.json ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function score(c, q) {
  const s = q.length > 3 && q.endsWith('s') ? q.slice(0, -1) : q;
  if (c.name === q || c.name === s) return 0;
  if ((' ' + c.name + ' ').includes(' ' + s + ' ')) return .5; // a whole word, so "I" finds "I / me" before "in"
  if (c.name.startsWith(s)) return 1;
  if ((' ' + c.name).includes(' ' + s)) return 2;
  if ((' ' + c.key).includes(' ' + s)) return 3;
  return s.length > 2 && c.name.includes(s) ? 4 : 9;
}
// words in other languages count too: the one in use like English, the others only when clearly meant, below English matches
function best(c, q) {
  let n = score(c, q);
  for (const l of book.langs.on) for (const name of (c.names && c.names[l]) || []) {
    const s = score({name, key: ''}, q);
    if (s === 9) continue; if (l === lang) n = Math.min(n, s - .1); else if (s < 1 || s < 2 && q.length > 2) n = Math.min(n, s + 3.5);
  }
  return n;
}
const search = (from, q) => from.map(c => [best(c, q), c]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length).map(x => x[1]);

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
    return m.map(([t, k, z], n) => { const c = {t, z, n, kind: k.split(' ')[0].toLowerCase(), name: norm(t), key: norm(t + ' ' + k)}; c.names = otherNames(c); return c; });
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
  try { const p = await store('readonly', s => s.get('lang')); if (p && LANGS[p.lang] && p.at > 0) picked = p; } catch {}
  syncLang();
  if (unread) note('Your saved book could not be read, so this is the starter book. Close the app fully and open it again.');
  if (!SINGLE && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  keepPictures();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
// "Back" can show a page the phone kept in memory with an older copy of the book; saving from it would undo newer edits
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
