'use strict'; // Extra symbols (more.json) in the square editor. Uses only books/starter.json.
const {test, before, after, beforeEach, afterEach} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), http = require('node:http'), path = require('node:path');
const {chromium} = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const STARTER = JSON.parse(fs.readFileSync(path.join(ROOT, 'books/starter.json')));
const TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.png': 'image/png'};
const WORD = 'guitar', AT = 3; // an extra symbol that is not in the starter book, and the square it goes in
let browser, server, url, cx, pg, errors;

function serve() {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      const p = new URL(q.url, 'http://x').pathname, f = path.join(ROOT, p.endsWith('/') ? p + 'index.html' : p);
      fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, {'content-type': TYPES[path.extname(f)] || 'text/plain'}); r.end(e ? '' : b); });
    }).listen(0, '127.0.0.1', () => ok(s));
  });
}
const stop = s => new Promise(ok => { s.close(ok); s.closeAllConnections(); });
async function start(options) {
  cx = await browser.newContext({viewport: {width: 1180, height: 820}, serviceWorkers: 'block', ...options}); cx.setDefaultTimeout(8000);
  pg = await cx.newPage(); errors = []; pg.on('pageerror', e => errors.push(String(e)));
  await pg.goto(url); await ready();
}
const ready = () => pg.waitForSelector('html[data-ready]');
const square = i => pg.locator('#fringe .cell').nth(i);
const extras = () => pg.locator('#ePick p ~ button:not(.rest)');
const stored = () => pg.evaluate(() => store('readonly', s => s.get(KEY)));
async function edit(i) {
  if (!await pg.evaluate(() => editing)) await pg.evaluate(() => { editing = true; draw(); });
  await square(i).click();
}
async function choose(word) {
  await pg.fill('#eSearch', word);
  await extras().filter({hasText: new RegExp(`^${word}$`)}).first().click();
  await pg.waitForFunction(() => draftPic.startsWith('data:image/png') && !document.getElementById('eSave').disabled);
}
async function saveSquare() { 
  await pg.click('#eSave');
  await pg.waitForFunction(async () => !document.getElementById('editor').open && JSON.stringify(await store('readonly', s => s.get(KEY))) === JSON.stringify(book));
}
async function putSymbol() { await edit(AT); await pg.fill('#eText', ''); await choose(WORD); await saveSquare(); }
const shows = sel => pg.waitForFunction(s => { const i = document.querySelector(s); return i && i.complete && i.naturalWidth > 100; }, sel);
const IMG = `#fringe .cell:nth-child(${AT + 1}) img`;

before(async () => { server = await serve(); url = `http://127.0.0.1:${server.address().port}/`; browser = await chromium.launch(); });
after(async () => { await browser.close(); if (server.listening) await stop(server); });
beforeEach(async t => { if (!t.name.startsWith('offline')) await start(); });
afterEach(async () => { await cx.close(); assert.deepEqual(errors, []); });

test('more.json is loaded once, and only when somebody searches', async () => {
  let loads = 0; pg.on('request', r => { if (r.url().endsWith('more.json')) loads++; });
  await edit(AT); await pg.waitForTimeout(300); assert.equal(loads, 0);
  await pg.fill('#eSearch', WORD); await extras().first().waitFor();
  await pg.fill('#eSearch', 'piano'); await extras().filter({hasText: 'piano'}).first().waitFor();
  assert.equal(loads, 1);
});

test('a chosen symbol fills the word, saves as a PNG, is no photo, and moves nothing', async () => {
  await putSymbol(); await shows(IMG);
  const b = await stored(), c = b.tabs[0].cells[AT];
  assert.equal(c.t, WORD); assert.match(c.img, /^data:image\/png;base64,/); assert.ok(!('photo' in c));
  assert.equal(await pg.locator('#fringe .photo').count(), 0);
  const names = x => [x.core, ...x.tabs].map(g => g.cells.map(c => c && c.t)), want = names(STARTER);
  want[1][AT] = WORD; assert.deepEqual(names(b), want);
});

test('the saved PNG is the same drawing as the symbol', async () => {
  await edit(AT); await choose(WORD);
  const diff = await pg.evaluate(async word => {
    const c = (await loadExtra()).find(x => x.t === word);
    const read = async s => {
      const i = new Image(); i.src = s; await i.decode();
      const v = document.createElement('canvas'); v.width = v.height = 64; const x = v.getContext('2d'); x.drawImage(i, 0, 0, 64, 64);
      return x.getImageData(0, 0, 64, 64).data;
    };
    const a = await read(await picture(c)), b = await read(draftPic);
    return {ink: b.filter((v, i) => i % 4 === 3 && v).length, off: a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length};
  }, WORD);
  assert.ok(diff.ink > 400, 'not blank'); assert.ok(diff.off < 12, 'average difference ' + diff.off);
});

test('survives reload, and editing the word again keeps it a symbol', async () => {
  await putSymbol(); await pg.reload(); await ready(); await shows(IMG);
  await edit(AT); await pg.fill('#eText', 'squeeze box'); await saveSquare();
  const c = (await stored()).tabs[0].cells[AT];
  assert.equal(c.t, 'squeeze box'); assert.match(c.img, /^data:image\/png/); assert.ok(!c.photo);
});

test('survives backup, starter reset and reopening the backup', async () => {
  await putSymbol(); const img = (await stored()).tabs[0].cells[AT].img;
  const [file] = await Promise.all([pg.waitForEvent('download'), pg.evaluate(() => backup())]);
  const saved = fs.readFileSync(await file.path());
  pg.on('dialog', d => d.accept());
  await pg.evaluate(() => document.getElementById('mReset').click());
  await pg.waitForFunction(([i, t]) => book.tabs[0].cells[i].t === t, [AT, STARTER.tabs[0].cells[AT].t]);
  await pg.setInputFiles('#fileBook', {name: 'book.json', mimeType: 'application/json', buffer: saved});
  await pg.waitForFunction(([i, t]) => book.tabs[0].cells[i].t === t, [AT, WORD]);
  const c = (await stored()).tabs[0].cells[AT]; assert.equal(c.img, img); assert.ok(!c.photo); await shows(IMG);
});

test('SVG data and outside addresses in an opened file are still refused', async () => {
  const b = structuredClone(STARTER), bad = ['data:image/svg+xml;base64,PHN2Zy8+', 'https://example.com/a.png', 'data:text/html;base64,AAAA'];
  bad.forEach((img, i) => { b.tabs[0].cells[i] = {t: 'bad' + i, img, c: 'thing'}; });
  await pg.setInputFiles('#fileBook', {name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(b))});
  await pg.waitForFunction(() => book.tabs[0].cells[0].t === 'bad0');
  assert.deepEqual((await stored()).tabs[0].cells.slice(0, 3).map(c => c.img), ['', '', '']);
});

test('prints', async () => {
  await putSymbol();
  await pg.evaluate(() => { window.print = () => { window.printed = true; }; document.getElementById('mPrint').click(); });
  await pg.waitForFunction(() => window.printed); await pg.emulateMedia({media: 'print'});
  const r = await pg.evaluate(i => {
    const e = document.querySelectorAll('#printout .sheet')[0].querySelectorAll('.cell')[i], m = e.querySelector('img'), b = m.getBoundingClientRect();
    return {word: e.textContent, natural: m.naturalWidth, w: b.width, h: b.height, photo: e.classList.contains('photo')};
  }, AT);
  assert.equal(r.word, WORD); assert.ok(r.natural >= 300 && r.w > 10 && r.h > 10); assert.equal(r.photo, false);
});

test('a photo is still marked as a photo, and a symbol chosen after it is not', async () => {
  await edit(AT); await pg.setInputFiles('#filePic', path.join(ROOT, 'icon-512.png'));
  await pg.waitForFunction(() => draftPic.startsWith('data:image/jpeg')); await saveSquare();
  assert.equal((await stored()).tabs[0].cells[AT].photo, true);
  await putSymbol(); assert.ok(!(await stored()).tabs[0].cells[AT].photo);
});

test('a slow symbol cannot land in another square', async () => {
  await edit(AT); await pg.fill('#eSearch', WORD); await extras().first().waitFor();
  await pg.evaluate(() => { const real = unpack; unpack = async c => { await new Promise(r => setTimeout(r, 400)); return real(c); }; });
  await extras().first().click(); assert.ok(await pg.isDisabled('#eSave'));
  await pg.click('#eCancel'); await edit(AT + 1); await pg.waitForTimeout(700);
  assert.equal(await pg.evaluate(() => draftPic), STARTER.tabs[0].cells[AT + 1].img); assert.ok(await pg.isEnabled('#eSave'));
});

test('a failed load says so and the next search tries again', async () => {
  await pg.route('**/more.json', r => r.abort());
  await edit(AT); await pg.fill('#eSearch', WORD); await pg.getByText('could not be loaded').waitFor();
  await pg.unroute('**/more.json'); await pg.fill('#eSearch', ''); await pg.fill('#eSearch', WORD); await extras().first().waitFor();
});

test('long results come in parts, and an unknown word says so', async () => {
  await edit(AT); await pg.fill('#eSearch', 'food'); await pg.locator('#ePick .rest').waitFor();
  assert.equal(await extras().count(), 90); await pg.click('#ePick .rest'); assert.ok(await extras().count() > 90);
  await pg.fill('#eSearch', 'zzqx'); await pg.getByText('No symbol for').waitFor();
});

test('the picture finder shows it, and editing its word there does not make it a photo', async () => {
  await putSymbol(); await pg.goto(url + 'cards.html'); await ready();
  await pg.fill('#q', WORD); await pg.waitForFunction(w => list.length && list.length < 20 && list[0].t === w, WORD);
  await pg.locator('.tile').first().click(); await shows('#pic img');
  await pg.click('#edit'); await pg.fill('#fText', 'squeeze box'); await pg.click('#fSave');
  await pg.waitForFunction(() => !document.getElementById('form').open);
  const c = (await stored()).tabs[0].cells[AT]; assert.equal(c.t, 'squeeze box'); assert.ok(!c.photo);
});

test('offline: search, choose, save and reload with the server gone', async () => { // last: it stops the server
  await start({serviceWorkers: 'allow'});
  await pg.evaluate(() => navigator.serviceWorker.ready); await pg.waitForFunction(() => navigator.serviceWorker.controller);
  await stop(server); await pg.reload(); await ready();
  await putSymbol(); await shows(IMG); await pg.reload(); await ready(); await shows(IMG);
});
