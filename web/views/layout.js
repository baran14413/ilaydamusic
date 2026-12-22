import { esc, each } from '../../shared/html.js';
const links = [['instagram', 'Instagram'], ['youtube', 'YouTube'], ['spotify', 'Spotify'], ['soundcloud', 'SoundCloud'], ['apple', 'Apple Music'], ['other', 'Diğer']];
const player = k => `<div class="player" data-kind="${k}" hidden><img alt=""><div class="meta"><b></b><small></small></div>
<div class="ctl"><button data-a="prev" aria-label="Önceki">⏮</button><button data-a="back" aria-label="10 saniye geri">−10</button><button data-a="toggle" aria-label="Oynat veya duraklat">▶</button><button data-a="fwd" aria-label="10 saniye ileri">+10</button><button data-a="next" aria-label="Sonraki">⏭</button></div>
<input class="seek" type="range" min="0" max="1000" value="0" aria-label="İlerleme"><span class="time">0:00</span><input class="vol" type="range" min="0" max="1" step=".05" value=".8" aria-label="Ses"><audio preload="metadata"></audio></div>`;
export const layout = (s, title, content) => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(s.bio)}"><meta property="og:title" content="${esc(title)}">
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,500&family=Manrope:wght@300;400;600&display=swap" rel="stylesheet"><link rel="stylesheet" href="/assets/app.css"></head><body>
<div id="intro" hidden><button class="skip">Geç</button><div class="deck"><div class="disc"><div class="vinyl"><span>${esc(s.name)}</span></div><i class="sheen"></i></div><div class="arm"></div>
<button class="sleeve" aria-label="Plağı aç">${esc(s.name)}</button></div><p>DOKUN</p></div>
<header><a href="/">${esc(s.name)}</a><nav><a href="/">ANA SAYFA</a><a href="/music">MÜZİK</a><a href="/podcast">PODCAST</a><a href="/journal">GÜNLÜK</a><a href="/about">HAKKIMDA</a></nav></header>
<main>${content}</main>
<footer><nav class="social">${each(links.filter(([k]) => s[k]), ([k, l]) => `<a href="${esc(s[k])}" target="_blank" rel="noopener">${l}</a>`)}</nav><button id="replay">Plağı yeniden dinle</button><p>© ${new Date().getFullYear()} ${esc(s.name)}</p></footer>
<div id="players">${each(['music', 'pod'], player)}</div><script src="/assets/app.js"></script></body></html>`;
