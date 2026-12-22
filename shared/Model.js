import * as store from './store.js';
// Okuma bellekten, yazma önce Supabase'e sonra belleğe.
export class Model {
  rows = [];
  constructor(title, fields) { this.title = title; this.fields = fields; }
  all(filter = () => true) { return this.rows.filter(filter).sort((a, b) => String(b.date ?? '').localeCompare(a.date ?? '') || b.id - a.id); }
  find(id) { return this.rows.find(r => r.id === Number(id)); }
  async save(data, id) {
    const row = id && this.find(id);
    if (row) { const { id: _, ...old } = row; await store.update(row.id, { ...old, ...data }); return Object.assign(row, data); }
    const created = { ...data, id: await store.insert(this.key, data) }; this.rows.push(created); return created;
  }
  async delete(id) { if (!this.find(id)) return; await store.remove(id); this.rows = this.rows.filter(r => r.id !== Number(id)); }
}
