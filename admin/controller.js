import { randomUUID, createHash, timingSafeEqual } from 'node:crypto';
import { models } from '../shared/models.js';
import { addMedia } from '../shared/store.js';
import * as view from './views.js';
const sessions = new Map();
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || (ADMIN_PASSWORD ?? '').length < 10) { console.error('ADMIN_EMAIL ve en az 10 karakterli ADMIN_PASSWORD tanımlayın.'); process.exit(1); }
const hash = v => createHash('sha256').update(String(v)).digest();
const same = (a, b) => timingSafeEqual(hash(a), hash(b));
let fails = 0; setInterval(() => { fails = 0; }, 15 * 60e3).unref();
const allowed = { image: ['image/jpeg', 'image/png', 'image/webp'], audio: ['audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'] };
export async function admin(req, res, [action, key, id], body) {
  const sid = req.headers.cookie?.match(/sid=([\w-]+)/)?.[1], csrf = sessions.get(sid);
  const send = (html, code = 200) => res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8' }).end(view.adminLayout(html, sessions.get(sid)));
  const go = (to, headers = {}) => res.writeHead(303, { Location: to, ...headers }).end();
  const data = req.method === 'POST' ? await new Request('http://x', { method: 'POST', headers: { 'content-type': req.headers['content-type'] ?? '' }, body }).formData() : null;
  if (action === 'login') {
    if (!data) return send(view.login(''));
    if (fails >= 20) return send(view.login('Çok fazla deneme. 15 dakika sonra tekrar deneyin.'), 429);
    await new Promise(r => setTimeout(r, 800));
    if (!same(data.get('email'), ADMIN_EMAIL) || !same(data.get('password'), ADMIN_PASSWORD)) { fails++; return send(view.login('E-posta veya şifre hatalı.'), 401); }
    const s = randomUUID(); sessions.set(s, randomUUID());
    return go('/admin', { 'Set-Cookie': `sid=${s}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}` });
  }
  if (!csrf) return go('/admin/login');
  if (data && data.get('csrf') !== csrf) return send('Oturum doğrulanamadı.', 403);
  if (action === 'logout' && data) { sessions.delete(sid); return go('/admin/login'); }
  if (!Object.hasOwn(models, key ?? '')) return go('/admin/list/tracks');
  const model = models[key], single = key === 'settings';
  if (single) id = model.all()[0]?.id;
  if (action === 'delete' && data && !single) { await model.delete(id); return go(`/admin/list/${key}`); }
  if (action !== 'edit' && !single) return send(view.list(key, csrf));
  const row = model.find(id) ?? {};
  if (!data) return send(view.form(key, row, csrf));
  try {
    const next = {};
    for (const [k, [label, type]] of Object.entries(model.fields)) {
      if (allowed[type]) {
        const file = data.get(k); next[k] = row[k] ?? '';
        if (file?.size) { if (!allowed[type].includes(file.type)) throw new Error(`${label}: desteklenmeyen dosya türü`); next[k] = await addMedia(Buffer.from(await file.arrayBuffer()), file.type); }
      } else if (type === 'check') next[k] = data.has(k);
      else { next[k] = String(data.get(k) ?? '').trim(); if (type === 'url' && next[k] && !/^https?:\/\//i.test(next[k])) throw new Error(`${label} http(s):// ile başlamalı`); }
    }
    await model.save(next, id); go(single ? '/admin/list/settings' : `/admin/list/${key}`);
  } catch (err) { send(view.form(key, row, csrf, err.message), 400); }
}
