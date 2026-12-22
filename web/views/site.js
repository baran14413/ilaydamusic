import { esc, each, img, meta, paragraphs, trackList, pods, posts } from '../../shared/html.js';
export const home = ({ s, featured, latest, articles, episodes }) => `<section class="hero">${s.hero ? `<img src="${esc(s.hero)}" alt="">` : ''}<h1>${esc(s.name)}</h1><p>${esc(s.bio)}</p></section>
${featured.length ? `<section><h2>Öne çıkanlar</h2>${trackList(featured, s)}</section>` : ''}${latest.length ? `<section><h2>Son yayınlananlar</h2>${trackList(latest, s)}</section>` : ''}
${articles.length ? `<section><h2>Günlük</h2>${posts(articles)}</section>` : ''}${episodes.length ? `<section><h2>Son bölüm</h2>${pods(episodes, s)}</section>` : ''}`;
export const music = ({ s, releases, tracks }) => `<section><h1>Müzik</h1>${each(releases, r => `<article class="row">${img(r.cover, r.title)}<div><small>${esc(r.type)}, ${esc(r.date)}</small><h2>${esc(r.title)}</h2><p>${esc(r.body)}</p>${trackList(tracks.filter(t => t.releaseId == r.id), s)}</div></article>`)}</section>`;
export const podcast = ({ s, episodes }) => `<section><h1>Podcast</h1>${pods(episodes, s)}</section>`;
export const journal = ({ articles }) => `<section><h1>Günlük</h1>${posts(articles)}</section>`;
export const post = ({ p }) => `<article class="read"><small>${meta(p)}</small><h1>${esc(p.title)}</h1>${img(p.cover, p.title)}${paragraphs(p.body)}</article>`;
export const about = ({ s }) => `<section class="about"><h1>Hakkımda</h1>${img(s.photo, s.name)}${each([['story', 'Hikâye'], ['career', 'Kariyer'], ['approach', 'Yaklaşım'], ['process', 'Üretim süreci'], ['note', 'Kişisel not']], ([k, l]) => `<div class="row"><h2>${l}</h2><div>${paragraphs(s[k])}</div></div>`)}${img(s.photo2, s.name)}</section>`;
