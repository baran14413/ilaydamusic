export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const each = (list, fn) => list.map(fn).join('');
export const paragraphs = v => each(String(v ?? '').split(/\r?\n\s*\r?\n/), p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`);
export const img = (src, alt) => `<div class="img">${src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : ''}</div>`;
export const meta = p => `${esc(p.category)}, ${esc(p.date)}, ${Math.max(1, Math.ceil(String(p.body).split(/\s+/).length / 200))} dk okuma`;
const play = (x, s, kind) => x.audio ? `<button class="play" data-play="${kind}" data-src="${esc(x.audio)}" data-title="${esc(x.title)}" data-artist="${esc(s.name)}" data-cover="${esc(x.cover)}" aria-label="${esc(x.title)} çal">▶</button>` : '<span></span>';
export const trackList = (list, s) => `<ul class="list">${each(list, t => `<li>${play(t, s, 'music')}<div><b>${esc(t.title)}</b><p>${esc(t.body)}</p></div><small>${esc(t.date)}<br>${esc(t.duration)}</small></li>`)}</ul>`;
export const pods = (list, s) => each(list, p => `<article class="row">${img(p.cover, p.title)}<div><small>Bölüm ${esc(p.number)}, ${esc(p.date)}, ${esc(p.duration)}</small><h3>${esc(p.title)}</h3><p>${esc(p.body)}</p>${play(p, s, 'pod')}</div></article>`);
export const posts = list => `<div class="grid mag">${each(list, p => `<a href="/journal/${p.id}">${img(p.cover, p.title)}<small>${meta(p)}</small><h3>${esc(p.title)}</h3></a>`)}</div>`;
