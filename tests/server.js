// A small static server that caches like GitHub Pages does and can be "unplugged" to test offline use.
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json' };
exports.ROOT = ROOT;
exports.start = async () => {
  const replaced = {}; // path -> text to serve instead of the file
  const server = http.createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html';
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    r.end(replaced[p] ?? fs.readFileSync(file));
  });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  return {
    url: `http://localhost:${server.address().port}/`, replaced,
    stop: () => new Promise(ok => { if (!server.listening) return ok(); server.close(ok); server.closeAllConnections(); }),
  };
};
