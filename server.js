import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { init } from './shared/models.js';
import { site } from './web/controller.js';
import { admin } from './admin/controller.js';
await init();
const assets = { '/assets/app.css': 'text/css', '/assets/app.js': 'text/javascript' };
function file(req, res, buffer, type) {
  const m = req.headers.range?.match(/bytes=(\d+)-(\d*)/), head = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
  if (!m) return res.writeHead(200, { ...head, 'Content-Length': buffer.length }).end(buffer);
  const a = +m[1], b = Math.min(m[2] ? +m[2] : Infinity, buffer.length - 1);
  if (a > b) return res.writeHead(416).end();
  res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${buffer.length}`, 'Content-Length': b - a + 1 }).end(buffer.subarray(a, b + 1));
}
const port = process.env.PORT || 3000;
http.createServer(async (req, res) => {
  try {
    const path = req.url.split('?')[0], [first = '', ...rest] = path.split('/').filter(Boolean);
    if (Object.hasOwn(assets, path)) return file(req, res, await readFile(new URL(`./web/public${path}`, import.meta.url)), assets[path]);
    if (first === 'admin') {
      res.setHeader('X-Frame-Options', 'DENY');
      const chunks = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 40e6) return res.writeHead(413).end('Dosya en fazla 40 MB olabilir.'); chunks.push(c); }
      return await admin(req, res, rest, Buffer.concat(chunks));
    }
    const html = site(first, rest[0]);
    res.writeHead(html ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8' }).end(html ?? 'Sayfa bulunamadı');
  } catch (err) { console.error(err); if (!res.headersSent) res.writeHead(500); res.end('Sunucu hatası'); }
}).listen(port, () => console.log(`Site: http://localhost:${port}  Panel: /admin`));
