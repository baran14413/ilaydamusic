import { models as m } from '../shared/models.js';
import * as views from './views/site.js';
import { layout } from './views/layout.js';
export function site(page, id) {
  const s = m.settings.all()[0], tracks = m.tracks.all().map(t => ({ ...t, cover: m.releases.find(t.releaseId)?.cover }));
  const data = { s, tracks, releases: m.releases.all(), episodes: m.podcasts.all(), articles: m.posts.all(), p: m.posts.find(id) };
  let name = page || 'home';
  if (name === 'journal' && id) name = 'post';
  if (!Object.hasOwn(views, name) || (name === 'post' && !data.p)) return null;
  if (name === 'home') Object.assign(data, { featured: tracks.filter(t => t.featured).slice(0, 4), latest: tracks.slice(0, 4), articles: m.posts.all(p => p.featured).slice(0, 3), episodes: data.episodes.slice(0, 1) });
  const title = { home: '', music: 'Müzik', podcast: 'Podcast', journal: 'Günlük', about: 'Hakkımda', post: data.p?.title }[name];
  return layout(s, title ? `${title} — ${s.name}` : s.name, views[name](data));
}
