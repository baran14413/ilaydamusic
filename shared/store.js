// Supabase bağlantısı: kayıtlar "items" tablosunda, dosyalar "media" kovasında.
import { randomUUID } from 'node:crypto';
const { SUPABASE_URL = '', SUPABASE_SECRET_KEY: KEY } = process.env;
const BASE = SUPABASE_URL.replace(/\/+$/, '');
if (!BASE || !KEY) { console.error('SUPABASE_URL ve SUPABASE_SECRET_KEY tanımlı olmalı.'); process.exit(1); }
async function call(path, { headers, ...options } = {}) {
  const res = await fetch(BASE + path, { ...options, headers: { apikey: KEY, ...headers } });
  if (!res.ok) throw new Error(`Supabase hatası ${res.status}: ${await res.text()}`);
  return res;
}
const json = (method, body) => ({ method, body: JSON.stringify(body), headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' } });
export async function loadAll() {
  const rows = [];
  for (;;) { const page = await (await call(`/rest/v1/items?select=*&order=id&limit=500&offset=${rows.length}`)).json(); rows.push(...page); if (page.length < 500) return rows; }
}
export const insert = async (collection, data) => (await (await call('/rest/v1/items', json('POST', { collection, data }))).json())[0].id;
export const update = (id, data) => call(`/rest/v1/items?id=eq.${Number(id)}`, json('PATCH', { data }));
export const remove = id => call(`/rest/v1/items?id=eq.${Number(id)}`, { method: 'DELETE' });
const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a' };
export async function addMedia(buffer, type) {
  const name = `${randomUUID()}.${ext[type]}`;
  await call(`/storage/v1/object/media/${name}`, { method: 'POST', body: buffer, headers: { 'Content-Type': type } });
  return `${BASE}/storage/v1/object/public/media/${name}`;
}
