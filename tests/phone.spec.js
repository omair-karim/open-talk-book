// Uses only books/starter.json. Never add a family's book, names or photos here: this repository is public.
const { test: base, expect } = require('playwright/test');
const fs = require('fs'), path = require('path');
const { start, ROOT } = require('./server');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const starter = () => JSON.parse(read('books/starter.json'));
const asFile = (book, name = 'book.json') => ({ name, mimeType: 'application/json', buffer: Buffer.from(typeof book === 'string' ? book : JSON.stringify(book)) });
const words = b => [b.core, ...b.tabs].map(g => g.cells.map(c => c && c.t));
const unusedSymbol = () => { const s = read('books/starter.json'); return fs.readdirSync(path.join(ROOT, 'symbols')).filter(f => f.endsWith('.svg')).map(f => 'symbols/' + f).find(f => !s.includes(f)); };

// Stands in for the phone's voice and records what the app asks it to do.
function fakeSpeech() {
  const V = (name, lang, localService = true) => ({ name, lang, voiceURI: name, localService, default: true });
  window.calls = []; window.fakeVoices = [V('Eddy', 'de-DE'), V('Eddy', 'en-GB'), V('Online', 'en-US', false)];
  const s = {
    speaking: false, pending: false, paused: false, getVoices: () => window.fakeVoices,
    cancel() { calls.push(['cancel']); s.speaking = false; }, resume() { calls.push(['resume']); s.paused = false; },
    speak(u) { calls.push(['speak', u.text, u.voice ? u.voice.name + ' ' + u.voice.lang : '', !!(window.event && window.event.isTrusted)]); },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: s, configurable: true });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
}

const test = base.extend({
  site: async ({}, use) => { const s = await start(); await use(s); await s.stop(); },
  page: async ({ page }, use) => {
    const errors = []; page.on('pageerror', e => errors.push(String(e)));
    await page.addInitScript(fakeSpeech); await use(page);
    expect(errors, 'errors on the page').toEqual([]);
  },
});

const ready = page => page.waitForSelector('html[data-ready]');
const finder = async (page, site) => { await page.goto(site.url + 'cards.html'); await ready(page); };
const board = async (page, site) => { await page.goto(site.url + 'index.html#board'); await ready(page); };
const heard = page => page.evaluate(() => calls.filter(c => c[0] === 'speak').map(c => c[1]));
async function openMenu(page) {
  if (await page.locator('#more').count()) return page.tap('#more');
  await page.dispatchEvent('#gear', 'pointerdown'); await expect(page.locator('#menu')).toBeVisible(); await page.dispatchEvent('#gear', 'pointerup');
}
async function openBook(page, file) {
  await openMenu(page);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#mImport')]);
  await chooser.setFiles(file);
}
const kept = page => page.evaluate(() => new Promise((ok, no) => {
  const r = indexedDB.open('open-talk-book', 1); r.onerror = () => no(r.error);
  r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('book'); q.onsuccess = () => { r.result.close(); ok(q.result); }; };
}));
const search = async (page, w) => { await page.fill('#q', w); await expect(page.locator('.tile b').first()).toHaveText(w); };
const onTop = (page, sel) => page.locator(sel).evaluate(e => {
  const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return r.top >= 0 && r.bottom <= innerHeight && hit === e;
});
const cached = (page, p) => page.evaluate(async p => !!(await caches.match(p)), p);

test('Add to Home Screen: manifest, icons and start page', async ({ page, site, request }) => {
  await page.goto(site.url); await page.waitForURL('**/cards.html'); await ready(page); // upright phones start in the finder
  const m = await (await request.get(site.url + 'manifest.webmanifest')).json();
  expect(m).toMatchObject({ start_url: './', display: 'standalone' }); expect(m.short_name).toBeTruthy();
  const size = async src => { const b = await (await request.get(site.url + src)).body(); expect(b.toString('latin1', 1, 4)).toBe('PNG'); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
  const png = m.icons.filter(i => i.type === 'image/png');
  for (const i of png) expect(await size(i.src)).toBe(i.sizes);
  expect(png.filter(i => i.purpose === 'any').map(i => i.sizes).sort()).toEqual(['192x192', '512x512']);
  expect(png.some(i => i.purpose === 'maskable')).toBe(true);
  for (const p of ['cards.html', 'index.html#board']) {
    await page.goto(site.url + p); await ready(page);
    expect(await size(await page.getAttribute('link[rel=apple-touch-icon]', 'href'))).toBe('180x180'); // iPhones ignore SVG icons
    await expect(page.locator('meta[name=apple-mobile-web-app-title]')).toHaveCount(1);
  }
});

for (const [name, go] of [['finder', finder], ['board', board]]) {
  test(`${name}: opens a book file, keeps it after reload, refuses other files`, async ({ page, site }) => {
    const b = starter(); b.name = 'Test book'; b.core.cells[0].t = 'testword';
    await go(page, site); await openBook(page, asFile(b));
    await expect(page.locator('#note')).toHaveText('Opened Test book.');
    await expect(page.locator('b', { hasText: 'testword' }).first()).toBeVisible();
    await page.reload(); await ready(page);
    await expect(page.locator('b', { hasText: 'testword' }).first()).toBeVisible();
    await openBook(page, asFile('{"not":"a book"}'));
    await expect(page.locator('#note')).toContainText('not a talk book');
    expect(words(await kept(page))).toEqual(words(b));
  });

  test(`${name}: saves a backup by download when the phone cannot share the file`, async ({ page, site }) => {
    await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true }); }); // Android Chrome does not share .json
    await go(page, site); await openMenu(page);
    const [d] = await Promise.all([page.waitForEvent('download'), page.tap('#mExport')]);
    expect(d.suggestedFilename()).toBe('starter-book.json');
    expect(words(JSON.parse(fs.readFileSync(await d.path(), 'utf8')))).toEqual(words(starter()));
  });

  test(`${name}: saves a backup through the share sheet when the phone has one`, async ({ page, site }) => {
    await page.addInitScript(() => {
      window.shared = [];
      Object.defineProperty(navigator, 'canShare', { value: d => !!d.files, configurable: true });
      Object.defineProperty(navigator, 'share', { value: async d => { shared.push([d.files[0].name, await d.files[0].text()]); throw new DOMException('closed', 'AbortError'); }, configurable: true });
    });
    let downloads = 0; page.on('download', () => downloads++);
    await go(page, site); await openMenu(page); await page.tap('#mExport');
    await expect.poll(() => page.evaluate(() => shared.length)).toBe(1);
    const [file, text] = await page.evaluate(() => shared[0]);
    expect(file).toBe('starter-book.json'); expect(words(JSON.parse(text))).toEqual(words(starter()));
    await page.waitForTimeout(300); expect(downloads, 'closing the share sheet must not download').toBe(0);
  });

  test(`${name}: works offline after the first visit, with pictures from an opened book`, async ({ page, site }) => {
    const b = starter(), pic = unusedSymbol(), i = b.tabs[0].cells.indexOf(null);
    b.tabs[0].cells[i] = { t: 'zebrafish', img: pic, c: 'thing' };
    await go(page, site); await openBook(page, asFile(b)); await expect(page.locator('#note')).toContainText('Opened');
    const all = [...new Set([b.core, ...b.tabs].flatMap(g => g.cells).filter(Boolean).map(c => c.img))];
    await expect.poll(() => page.evaluate(async l => { let n = 0; for (const p of l) if (!await caches.match(p)) n++; return n; }, all), { timeout: 30000, message: 'pictures not saved for offline' }).toBe(0);
    await site.stop();
    await page.reload(); await ready(page);
    if (name === 'finder') { await page.waitForSelector('html[data-more]'); expect(+await page.getAttribute('html', 'data-more')).toBeGreaterThan(2000); await search(page, 'zebrafish'); }
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.tile img, .cell img')].filter(i => !(i.complete && i.naturalWidth)).length)).toBe(0);
    await page.goto(site.url + (name === 'finder' ? 'index.html#board' : 'cards.html')); await ready(page); // the page not opened yet
  });
}

test('finder: "Say it as" changes speech, survives reload and moves no word', async ({ page, site }) => {
  await finder(page, site); await search(page, 'milk'); await page.tap('.tile >> nth=0');
  await expect(page.locator('#word')).toHaveText('milk'); expect(await heard(page)).toEqual(['milk']);
  await page.tap('#edit'); await page.fill('#fSay', 'mill k'); await page.tap('#fSave');
  await expect(page.locator('#form')).toBeHidden(); await page.tap('#say');
  await expect.poll(async () => (await heard(page)).at(-1)).toBe('mill k');
  await page.reload(); await ready(page); await search(page, 'milk'); await page.tap('.tile >> nth=0');
  expect(await heard(page)).toEqual(['mill k']);
  expect(words(await kept(page))).toEqual(words(starter()));
});

test('board: "Say it as" changes speech, survives reload and moves no word', async ({ page, site }) => {
  await board(page, site); await openMenu(page); await page.tap('#mEdit'); await page.tap('#core .cell >> nth=2');
  await page.tap('#eSay'); await page.keyboard.type('wee'); await page.tap('#eSave'); await expect(page.locator('#editor')).toBeHidden();
  await expect.poll(async () => (await kept(page))?.core.cells[2].say).toBe('wee');
  await page.reload(); await ready(page); await page.tap('#core .cell >> nth=2'); await page.tap('#core .cell >> nth=1'); await page.tap('#strip');
  expect(await heard(page)).toEqual(['wee', 'my', 'wee my']);
  expect(words(await kept(page))).toEqual(words(starter()));
});

test('finder: a word without a picture can still get a "Say it as"', async ({ page, site }) => {
  const b = starter(); b.core.cells[0] = { t: 'plainword', img: '', c: 'person' };
  await finder(page, site); await openBook(page, asFile(b)); await search(page, 'plainword'); await page.tap('.tile >> nth=0');
  await page.tap('#edit'); await page.fill('#fSay', 'plane word'); await page.tap('#fSave');
  await expect(page.locator('#form')).toBeHidden(); expect((await kept(page)).core.cells[0].say).toBe('plane word');
});

test('finder: a new word fills an empty square and moves no other', async ({ page, site }) => {
  await finder(page, site); await page.tap('#add'); await page.fill('#fText', 'newword');
  await page.tap('#fSave'); await expect(page.locator('#note')).toHaveText('Choose a photo first.');
  expect(await onTop(page, '#note'), 'message hidden behind the form').toBe(true);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.tap('#fPhoto')]);
  await chooser.setFiles(path.join(ROOT, 'icon-512.png')); await expect(page.locator('#fPic')).toBeVisible(); await page.tap('#fSave');
  await expect(page.locator('#note')).toHaveText('Added newword.');
  const was = words(starter()), now = words(await kept(page)), diff = [];
  was.forEach((g, a) => g.forEach((w, i) => { if (w !== now[a][i]) diff.push([w, now[a][i]]); }));
  expect(diff).toEqual([[null, 'newword']]);
});

test('board: a symbol from the full search is saved, shown after reload and moves no other word', async ({ page, site }) => {
  await board(page, site); await openMenu(page); await page.tap('#mEdit');
  const at = starter().tabs[0].cells.indexOf(null); await page.tap(`#fringe .cell >> nth=${at}`);
  await page.fill('#eSearch', 'guitar'); await page.locator('#ePick button', { hasText: /^guitar$/ }).first().tap();
  await expect(page.locator('#ePic')).toHaveAttribute('src', /^data:image\/png/); await page.tap('#eSave');
  await expect.poll(async () => (await kept(page))?.tabs[0].cells[at]?.t).toBe('guitar');
  await page.reload(); await ready(page);
  await expect.poll(() => page.locator(`#fringe .cell >> nth=${at}`).locator('img').evaluate(i => i.naturalWidth)).toBeGreaterThan(100);
  const was = words(starter()); was[1][at] = 'guitar'; expect(words(await kept(page))).toEqual(was);
});

test('photos taken sideways are turned upright', async ({ page, site }) => {
  await finder(page, site);
  const jpg = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 80; c.height = 40; const x = c.getContext('2d'); x.fillStyle = '#f00'; x.fillRect(0, 0, 40, 40); x.fillStyle = '#00f'; x.fillRect(40, 0, 40, 40); return c.toDataURL('image/jpeg', 1).split(',')[1]; }), 'base64');
  const exif = Buffer.from('ffe1002245786966000049492a00080000000100120103000100000006000000' + '00000000', 'hex'); // orientation 6: turn 90° clockwise
  const buffer = Buffer.concat([jpg.subarray(0, 2), exif, jpg.subarray(2)]);
  const colours = await page.evaluate(async b64 => {
    const f = new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], 'p.jpg', { type: 'image/jpeg' }), i = new Image(); i.src = await squarePhoto(f, 40); await i.decode();
    const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    const at = (a, b) => { const d = x.getImageData(a, b, 1, 1).data; return d[0] > d[2] ? 'red' : 'blue'; }; return [at(5, 3), at(35, 3), at(5, 37), at(35, 37)];
  }, buffer.toString('base64'));
  expect(colours).toEqual(['red', 'red', 'blue', 'blue']);
});

test('speech: starts inside the tap, wakes a stuck voice, and only cancels when talking', async ({ page, site }) => {
  await board(page, site); await page.tap('#core .cell >> nth=1');
  expect(await page.evaluate(() => calls)).toEqual([['speak', 'my', '', true]]); // iPhones only allow speech started by a tap
  await page.evaluate(() => { calls.length = 0; speechSynthesis.speaking = speechSynthesis.paused = true; });
  await page.tap('#core .cell >> nth=2');
  expect((await page.evaluate(() => calls)).map(c => c[0])).toEqual(['cancel', 'resume', 'speak']);
});

test('speech: keeps the chosen voice when two share a name, and lists voices that load late', async ({ page, site }) => {
  await finder(page, site); await page.evaluate(() => { window.later = fakeVoices; window.fakeVoices = []; });
  await openMenu(page); await expect(page.locator('#mVoice option')).toHaveCount(1);
  await page.evaluate(() => { window.fakeVoices = later; speechSynthesis.onvoiceschanged(); });
  await expect(page.locator('#mVoice option')).toHaveText(['Device default', 'Eddy (de-DE)', 'Eddy (en-GB)', 'Online (en-US, needs internet)']);
  await page.selectOption('#mVoice', { label: 'Eddy (en-GB)' });
  expect((await page.evaluate(() => calls)).at(-1).slice(1, 3)).toEqual(['Hello', 'Eddy en-GB']);
  await page.reload(); await ready(page); await openMenu(page);
  expect(await page.locator('#mVoice').evaluate(e => e.selectedOptions[0].text)).toBe('Eddy (en-GB)');
});

test('going back to a page the phone kept in memory shows the latest book', async ({ page, site, context }) => {
  await finder(page, site);
  const other = await context.newPage(), b = starter(); b.core.cells[0].t = 'changedword';
  await finder(other, site); await openBook(other, asFile(b)); await expect(other.locator('#note')).toContainText('Opened');
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await expect(page.locator('.tile b').first()).toHaveText('changedword');
});

test('a book that cannot be read is never replaced by the starter book', async ({ page, site }) => {
  const b = starter(); b.core.cells[0].t = 'familyword';
  await board(page, site); await openBook(page, asFile(b)); await expect(page.locator('#note')).toContainText('Opened');
  await page.addInitScript(() => {
    const t = IDBDatabase.prototype.transaction; window.failRead = true;
    IDBDatabase.prototype.transaction = function (s, mode) { if (window.failRead && mode === 'readonly') throw new DOMException('lost', 'UnknownError'); return t.apply(this, arguments); };
  });
  await page.reload(); await ready(page); await expect(page.locator('#note')).toContainText('could not be read');
  await openMenu(page); await page.tap('#mEdit'); await page.tap('#core .cell >> nth=1'); await page.fill('#eText', 'oops'); await page.tap('#eSave');
  await expect(page.locator('#note')).toContainText('Not saved');
  await page.waitForTimeout(300); await page.evaluate(() => { window.failRead = false; });
  expect(words(await kept(page))).toEqual(words(b));
});

test('an update brings fresh files, keeps offline pictures and leaves other sites alone', async ({ page, site }) => {
  const now = read('sw.js').match(/VERSION = '([^']+)'/)[1], pic = unusedSymbol();
  site.replaced['sw.js'] = read('sw.js').replace(now, 'otb-0'); site.replaced['common.js'] = read('common.js') + '\n// old release';
  await finder(page, site); await expect.poll(() => cached(page, 'books/starter.json')).toBe(true);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await page.evaluate(async p => { await (await caches.open('someone-elses-app')).put('x', new Response('x')); await (await caches.open('otb-0')).add(p); }, pic);
  delete site.replaced['sw.js']; delete site.replaced['common.js'];
  await page.reload(); await ready(page);
  await expect.poll(() => page.evaluate(() => caches.keys()), { timeout: 30000 }).not.toContain('otb-0');
  const names = await page.evaluate(() => caches.keys()); expect(names).toContain(now); expect(names).toContain('someone-elses-app');
  expect(await page.evaluate(async v => (await (await (await caches.open(v)).match('common.js')).text()).includes('old release'), now), 'old file saved again').toBe(false);
  expect(await page.evaluate(async ([v, p]) => !!(await (await caches.open(v)).match(p)), [now, pic])).toBe(true);
});

const tileNames = page => page.locator('.tile b').allTextContents();
const chip = (page, name) => page.locator('#chips button', { hasText: name });
const squares = b => [b.core, ...b.tabs].flatMap(g => g.cells);

test('finder: a picture turned off leaves search, keeps its square on the board and can be turned back on', async ({ page, site }) => {
  await finder(page, site); await search(page, 'milk'); await page.tap('.tile >> nth=0'); await page.tap('#off');
  await expect(page.locator('#note')).toContainText('milk is off'); await expect(page.locator('#off')).toHaveText('Turn on');
  await page.tap('#shut'); await expect(page.locator('#big')).toBeHidden(); expect(await tileNames(page)).not.toContain('milk');
  await page.reload(); await ready(page); await page.waitForSelector('html[data-more]'); expect(await tileNames(page)).not.toContain('milk');
  await page.fill('#q', 'milk'); await expect(page.locator('.rest')).toHaveText(/^Show \d+ turned off$/); expect(await tileNames(page)).not.toContain('milk');
  const now = await kept(page); expect(words(now)).toEqual(words(starter()));
  expect(squares(now).filter(c => c && c.hide).map(c => c.t)).toEqual(['milk']);
  await page.tap('.rest'); await page.locator('.tile', { hasText: /^milk$/ }).tap(); await page.tap('#off');
  await expect(page.locator('#note')).toHaveText('milk is on.'); await page.tap('#shut');
  await expect(page.locator('.tile b').first()).toHaveText('milk'); expect(squares(await kept(page)).some(c => c && c.hide)).toBe(false);
  await expect(chip(page, 'Turned off')).toHaveCount(0);
});

test('finder: several pictures, also extra symbols, are turned off in one go and stay off after a backup is opened', async ({ page, site }) => {
  await finder(page, site); await page.waitForSelector('html[data-more]'); await openMenu(page); await page.tap('#mPick');
  const [a, b] = await tileNames(page); await page.tap('.tile >> nth=0'); await page.tap('.tile >> nth=1');
  await expect(page.locator('.tile.off')).toHaveCount(2);
  await page.fill('#q', 'guitar'); await page.locator('.tile', { hasText: /^guitar$/ }).first().tap(); await expect(chip(page, 'Turned off (3)')).toHaveCount(1);
  await page.tap('#picked'); await expect.poll(() => tileNames(page)).not.toContain('guitar');
  await page.fill('#q', ''); await expect.poll(async () => (await tileNames(page)).length).toBeGreaterThan(300);
  const left = await tileNames(page); expect(left).not.toContain(a); expect(left).not.toContain(b);
  const saved = await kept(page); expect(words(saved)).toEqual(words(starter())); expect(saved.off).toHaveLength(1);
  await openBook(page, asFile(starter())); await expect(page.locator('#note')).toContainText('Opened'); await expect(chip(page, 'Turned off')).toHaveCount(0);
  await openBook(page, asFile(saved)); await expect(chip(page, 'Turned off (3)')).toHaveCount(1);
  await expect.poll(async () => (await kept(page)).off?.length).toBe(1); // saved, not only shown, before leaving the page
  await board(page, site); await expect(page.locator('.cell.masked')).toHaveCount(squares(saved).filter(c => c && c.hide).length);
});

test('finder: a word kept in two squares is turned off and on in both', async ({ page, site }) => {
  const b = starter(), i = b.tabs[0].cells.indexOf(null), milk = squares(b).find(c => c && c.t === 'milk'); b.tabs[0].cells[i] = { ...milk };
  await finder(page, site); await openBook(page, asFile(b)); await expect(page.locator('#note')).toContainText('Opened');
  const hidden = async () => squares(await kept(page)).filter(c => c && c.hide).length;
  await search(page, 'milk'); await page.tap('.tile >> nth=0'); await page.tap('#off'); await expect.poll(hidden).toBe(2);
  await page.tap('#off'); await expect.poll(hidden).toBe(0); await page.tap('#shut');
  expect((await tileNames(page)).filter(t => t === 'milk')).toHaveLength(1);
});

test('finder: extra symbols can be left out of search', async ({ page, site }) => {
  await finder(page, site); await page.waitForSelector('html[data-more]'); await openMenu(page); await page.uncheck('#mWide'); await page.tap('#mClose');
  await expect(chip(page, 'More symbols')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => store('readonly', s => s.get('wide')))).toBe(false);
  await page.reload(); await ready(page); await page.waitForSelector('html[data-more]');
  await page.fill('#q', 'guitar'); await expect(page.locator('.none')).toContainText('No picture for'); await search(page, 'milk');
});

test('finder: a three-word sentence is made by typing or tapping, spoken as a whole and cleared', async ({ page, site }) => {
  await finder(page, site); await page.tap('#make'); await expect(page.locator('#strip span')).toHaveCount(3);
  for (const w of ['I', 'want']) { await page.fill('#q', w); await page.press('#q', 'Enter'); await expect(page.locator('#q')).toHaveValue(''); await expect(page.locator('#q')).toBeFocused(); }
  await search(page, 'milk'); await page.tap('.tile >> nth=0');
  await expect(page.locator('#strip .word')).toHaveText(['I / me', 'want', 'milk']); await expect(page.locator('#big')).toBeHidden();
  await expect.poll(() => page.locator('#strip img').evaluateAll(l => l.every(i => i.naturalWidth > 0))).toBe(true);
  for (const s of ['#strip', '#undo', '#made']) expect(await page.locator(s).evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })).toBe(true);
  await page.tap('#strip'); expect(await heard(page)).toEqual(['I', 'want', 'milk', 'I want milk']);
  await page.tap('#undo'); await expect(page.locator('#strip .word')).toHaveCount(2);
  await page.tap('#made'); await page.tap('#make'); await expect(page.locator('#strip .word')).toHaveCount(0);
});
