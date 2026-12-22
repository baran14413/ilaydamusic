import { esc, each } from '../shared/html.js';
import { models } from '../shared/models.js';
export const adminLayout = (content, csrf) => `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Yönetim</title><link rel="stylesheet" href="/assets/app.css"><body class="admin">
${csrf ? `<aside>${each(Object.entries(models), ([k, m]) => `<a href="/admin/list/${k}">${m.title}</a>`)}<a href="/" target="_blank">Siteyi aç</a><small>Değişiklikler kalıcı olarak kaydedilir.</small><form method="post" action="/admin/logout"><input type="hidden" name="csrf" value="${csrf}"><button>Çıkış</button></form></aside>` : ''}<main>${content}</main>`;
export const login = error => `<form method="post" class="form"><h1>Giriş</h1><p>${esc(error)}</p><label>E-posta<input name="email" type="email" required></label><label>Şifre<input name="password" type="password" required></label><button>Giriş yap</button></form>`;
export const list = (key, csrf) => `<h1>${models[key].title}</h1><a class="btn" href="/admin/edit/${key}">Yeni ekle</a><table>${each(models[key].all(), r => `<tr><td>${esc(r.title)}</td><td>${esc(r.date)}</td><td><a href="/admin/edit/${key}/${r.id}">Düzenle</a></td><td><form method="post" action="/admin/delete/${key}/${r.id}" onsubmit="return confirm('Silinsin mi?')"><input type="hidden" name="csrf" value="${csrf}"><button>Sil</button></form></td></tr>`)}</table>`;
function input(k, type, v) {
  if (type === 'area') return `<textarea name="${k}" rows="5">${esc(v)}</textarea>`;
  if (type === 'check') return `<input type="checkbox" name="${k}" ${v ? 'checked' : ''}>`;
  if (type === 'type' || type === 'release') { const options = type === 'type' ? ['Albüm', 'Tekli', 'Kısaçalar'].map(x => [x, x]) : models.releases.all().map(r => [r.id, r.title]);
    return `<select name="${k}">${each(options, ([id, n]) => `<option value="${esc(id)}" ${id == v ? 'selected' : ''}>${esc(n)}</option>`)}</select>`; }
  if (type === 'image' || type === 'audio') return `<input type="file" name="${k}" accept="${type}/*"><small>${v ? 'Dosya yüklü' : ''}</small>`;
  return `<input type="${type}" name="${k}" value="${esc(v)}" ${['title', 'name', 'date'].includes(k) ? 'required' : ''}>`;
}
export const form = (key, row, csrf, message = '') => `<form method="post" enctype="multipart/form-data" class="form"><h1>${models[key].title}</h1><p>${esc(message)}</p><input type="hidden" name="csrf" value="${csrf}">${each(Object.entries(models[key].fields), ([k, [l, type]]) => `<label>${l}${input(k, type, row[k])}</label>`)}<button>Kaydet</button></form>`;
