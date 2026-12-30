// Obraz „Wiadomości TVKorona”: czołówka, tyłówka, plansze i ilustracje materiałów. Obraz ma 480 × 270 punktów.
import { SZ, WY, postac, herby } from './grafika.js';
const W = 480, H = 270, CZ = '#a3242e', CC = '#6e1520', ZL = '#f0c64a', CI = '#17121d', FONT = '"Trebuchet MS", sans-serif';
const r = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const los = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, od01 = v => Math.max(0, Math.min(1, v)), wyh = v => 1 - (1 - od01(v)) ** 3;
function napis(c, t, x, y, px, kol = '#fff', wyr = 'center') { c.font = `700 ${px}px ${FONT}`; c.textAlign = wyr; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, px / 6); c.strokeStyle = CI; c.strokeText(t, x, y); c.fillStyle = kol; c.fillText(t, x, y); }

// --- Bohaterowie materiałów --------------------------------------------------------
const L = '#f0c8a4', cz = (w, u, o = {}) => ({ g: 'czlowiek', s: L, w, st: 'garnitur', u, d: ZL, ...o });
const KTO = {
  demon: [cz('#e85a9a', '#2a2030', { s: '#f2dcd4', f: 'dlugie', st: 'mundur', d: '#d02a3a', o: '#e02a2a', p: 'miecz' }), 'rogi'], demon2: [cz('#7a4ad0', '#401828', { s: '#e4d4e8', f: 'dlugie', st: 'mundur', d: '#e0b040', o: '#f0b020', pl: '#8a1f30' }), 'rogi'],
  futrzak: [{ g: 'pies', s: '#38c8c0', w: '#f070b0', st: 'sweter', u: '#38c8c0', d: '#f070b0' }, 'zamek'], futrzak2: [{ g: 'kot', s: '#b070e8', w: '#f6f0a0', st: 'sweter', u: '#b070e8', d: '#f6f0a0' }, 'zamek'], futrzak3: [{ g: 'pies', s: '#f08a38', w: '#fff4e0', st: 'sweter', u: '#f08a38', d: '#fff4e0' }, 'zamek'],
  zolnierz: [{ g: 'pancerz', kar: 'zolnierz', s: '#dfe3e9' }], bbk: [cz('#2a2024', '#26252d', { ok: 'ciemne', d: '#0e0d11', f: 'krotkie' })], urzednik: [cz('#5a4030', '#34486a', { ok: 'okulary', d: '#a3242e', p: 'ksiega' })],
  obywatel: [cz('#8a5a30', '#4a7a4a', { st: 'sweter' })], obywatel2: [cz('#d8b85a', '#a3485a', { st: 'suknia', f: 'dlugie' })], streamer: [cz('#4ab0e0', '#26222c', { st: 'sweter', b: 'zarost', f: 'krotkie' }), 'sluchawki'],
  wybraniec: [cz('#e8d860', '#3a5a9a', { st: 'zbroja', p: 'miecz', pl: '#a3242e' })], wybraniec2: [cz('#e0e0ea', '#4a4452', { st: 'zbroja', p: 'miecz', pl: '#2a4a8a' })], kocieuszy: [cz('#3a2a30', '#7a4a6a'), 'uszy'], kocieuszy2: [cz('#c8783a', '#3a6a5a', { f: 'dlugie' }), 'uszy'],
  bot: [{ g: 'bot', s: '#9aa8b8', w: '#58d8f0', st: 'garnitur', u: '#3a4a5a', d: '#58d8f0' }], bot2: [{ g: 'bot', s: '#c89a5a', w: '#f05a4a', st: 'garnitur', u: '#5a3a3a', d: '#f05a4a' }]
};
// Dodatek rysowany na postaci w punktach siatki postaci (początek 9, 12), powiększonej dwa razy.
function dodatek(c, co, x, y) {
  const q = (k, a, b, w, h) => r(c, k, x + (9 + a) * 2, y + (12 + b) * 2, w * 2, h * 2);
  if (co === 'rogi') for (const m of [0, 1]) { const e = (k, a, b, w, h) => q(k, m ? 16 - a - w : a, b, w, h); e(CI, 1, -3, 4, 6); e(CI, 0, -5, 3, 4); e('#c02a3e', 2, -2, 2, 4); e('#e85a5a', 1, -4, 1, 3); }
  if (co === 'zamek') { q('#d8dde4', 7, 13, 1, 7); q('#7d8794', 8, 13, 1, 7); q(ZL, 7, 14, 2, 1); }
  if (co === 'sluchawki') { q('#e0302c', 1, 5, 2, 4); q('#e0302c', 13, 5, 2, 4); q('#26222c', 3, 1, 10, 1); q('#26222c', 2, 2, 1, 3); q('#26222c', 13, 2, 1, 3); }
  if (co === 'uszy') for (const a of [3, 10]) { q(CI, a - 1, -2, 5, 5); q('#3a2a30', a, -1, 3, 4); q('#f0a0b0', a + 1, 0, 1, 2); }
}
const TLA = {
  plac(c) { r(c, '#8fc0e0', 0, 0, 202, 70); r(c, '#d8d0c0', 24, 34, 154, 36); for (let i = 0; i < 11; i++) r(c, '#8a8070', 30 + i * 14, 40, 5, 24); r(c, '#4f9a86', 78, 14, 46, 20); r(c, '#4f9a86', 86, 8, 30, 8); r(c, ZL, 100, 0, 2, 8); r(c, '#9a9184', 0, 70, 202, 44); for (let i = 0; i < 40; i++) r(c, '#857c70', i * 37 % 200, 74 + i * 11 % 38, 8, 2); },
  miasto(c) { r(c, '#c8a8b8', 0, 0, 202, 74); for (let i = 0; i < 8; i++) { const h = 30 + los(i) * 32; r(c, ['#5a5468', '#6e5a60', '#4e6070'][i % 3], i * 26, 74 - h, 25, h); for (let j = 0; j < h / 10 - 1; j++) for (const a of [5, 15]) r(c, los(i * 9 + j + a) > .4 ? '#ffe08a' : '#3a3444', i * 26 + a, 78 - h + j * 10, 5, 5); } r(c, '#4a4650', 0, 74, 202, 40); r(c, '#e8e0c0', 0, 94, 202, 2); },
  las(c) { r(c, '#a8d0c0', 0, 0, 202, 70); for (let i = 0; i < 12; i++) { const x = i * 18 - 4; r(c, '#4a3524', x + 8, 44, 5, 30); r(c, i % 2 ? '#2f6a3a' : '#3f7f45', x, 14 + los(i) * 14, 21, 38); r(c, '#5a9a55', x + 3, 18 + los(i) * 14, 6, 4); } r(c, '#5a8a48', 0, 70, 202, 44); },
  noc(c) { r(c, '#1a1636', 0, 0, 202, 114); for (let i = 0; i < 40; i++) r(c, '#e8e4ff', los(i) * 200, los(i + 50) * 60, 1, 1); r(c, '#f0ead0', 160, 10, 18, 18); r(c, '#2c2650', 0, 72, 202, 42); r(c, '#3a3266', 0, 72, 202, 2); },
  studio(c) { r(c, '#d8d0b8', 0, 0, 202, 78); for (let i = 0; i < 9; i++) { r(c, '#6b4024', i * 23, 8, 21, 56); for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) r(c, ['#a3242e', '#34608a', '#4a7a4a', '#c89a3a'][(i + j + k) % 4], i * 23 + 2 + k * 3, 11 + j * 13, 2, 10); } r(c, '#8a5f38', 0, 78, 202, 36); },
  skarbiec(c) { r(c, '#3a3444', 0, 0, 202, 78); r(c, '#6c7484', 70, 6, 62, 62); r(c, '#8d96a6', 74, 10, 54, 54); r(c, '#565e6c', 94, 30, 14, 14); r(c, '#565e6c', 99, 18, 4, 38); r(c, '#565e6c', 82, 35, 38, 4); r(c, '#544c60', 0, 78, 202, 36); }
};
function rekwizyt(c, co, x, t) {
  if (co === 'zloto') { for (let j = 0; j < 7; j++) for (let i = 0; i < 7 - j; i++) { const a = x + 6 + j * 4 + i * 8, b = 100 - j * 6; r(c, '#a87820', a, b, 9, 7); r(c, ZL, a, b, 8, 5); r(c, '#fff0b0', a + 1, b + 1, 3, 1); } const s = Math.floor(t / 250) % 5; r(c, '#fff', x + 14 + s * 7, 66 + s * 17 % 30, 2, 6); r(c, '#fff', x + 12 + s * 7, 68 + s * 17 % 30, 6, 2); }
  if (co === 'portal') for (let i = 6; i > 0; i--) { c.fillStyle = ['#fff', '#f0b0ff', '#c060f0', '#8a3ad0', '#5a2090', '#2c1050'][i - 1]; c.beginPath(); c.ellipse(x + 32, 60, i * 5 + Math.sin(t / 200 + i) * 2, i * 8 + Math.cos(t / 230 + i) * 2, 0, 0, 7); c.fill(); }
  if (co === 'wykres') { r(c, '#f6f2e4', x, 24, 64, 60); r(c, '#6b4024', x + 6, 84, 4, 22); r(c, '#6b4024', x + 54, 84, 4, 22); const n = 1 + Math.floor(t / 260) % 9; for (let i = 0; i < Math.min(6, n); i++) r(c, ['#c89a3a', '#d8a83a', '#e8b83a', '#f0c64a', '#4a9a4a', '#2f8a3a'][i], x + 5 + i * 9, 80 - i * i * 2.6 - 6, 7, i * i * 2.6 + 6); }
}
// Ilustracja materiału w ramce 202 × 114.
const obraz = Object.assign(document.createElement('canvas'), { width: 202, height: 114 });
export function ilustracja(opis, t) {
  const c = obraz.getContext('2d'); c.imageSmoothingEnabled = false; const [tlo, ...l] = opis.split(' '); (TLA[tlo] || TLA.plac)(c); const kr = 202 / l.length;
  l.forEach((n, i) => {
    const m = KTO[n], x = Math.round(kr * (i + .5)); if (!m) return rekwizyt(c, n, x - 32, t);
    const y = 38 - (Math.floor(t / 330 + i * 1.7) % 3 ? 0 : 2), k = i === 0 && l.length > 1 ? 2 : i === l.length - 1 && l.length > 1 ? 1 : 0, a = x - SZ; r(c, 'rgba(20,10,25,.3)', x - 14, 104, 28, 5); c.drawImage(postac(m[0], m[1] ? 0 : k, 0), a, y, SZ * 2, WY * 2); if (m[1]) dodatek(c, m[1], a, y);
  });
  return obraz;
}

// --- Czołówka i tyłówka ---------------------------------------------------------------
function promienie(c, t, sila, sy = 118) { c.save(); c.translate(W / 2, sy); c.rotate(t / 5200); for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? `rgba(240,198,74,${.2 * sila})` : `rgba(200,40,50,${.3 * sila})`; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 330, i * Math.PI / 9, (i + .55) * Math.PI / 9); c.fill(); } c.restore(); }
function niebo(c) { const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#12081c'); q.addColorStop(.6, CC); q.addColorStop(1, '#c0592e'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
// Sylwetka stolicy: pałac z kopułą, wieże i chorągwie.
function stolica(c, dy, t) {
  const K = '#1d0f1c', y = H - 24 + dy; r(c, K, 0, y - 22, W, 60); r(c, K, 130, y - 58, 220, 60); r(c, K, 196, y - 78, 88, 30); c.fillStyle = K; c.beginPath(); c.arc(240, y - 78, 34, Math.PI, 0); c.fill(); r(c, K, 237, y - 130, 6, 30);
  for (const x of [20, 70, 104, 366, 400, 446]) { r(c, K, x, y - 84, 18, 90); for (let i = 0; i < 9; i++) r(c, K, x + i, y - 84 - i * 2, 18 - i * 2, 2); r(c, K, x + 8, y - 122, 2, 24); for (let i = 0; i < 12; i++) r(c, i < 6 ? '#d4252f' : '#eda22e', x + 10 + i * 1.5, y - 121 + Math.sin(t / 170 + i * .6 + x) * 1.6, 2, 9); }
  for (let i = 0; i < 26; i++) if (los(i + 7) > .35) r(c, ZL, 138 + i * 8, y - 44 + (i % 2) * 14, 3, 6);
}
function iskry(c, t, n, kol) { for (let i = 0; i < n; i++) { const f = (t / (1500 + los(i) * 1600) + los(i + 3)) % 1; c.globalAlpha = 1 - f; r(c, kol, los(i + 9) * W + Math.sin(f * 6 + i) * 8, H - f * H, 2, 2); } c.globalAlpha = 1; }
function herb(c, x, y, sk) { if (!herby.korona?.width) return; const w = 124 * sk, h = 132 * sk; c.drawImage(herby.korona, x - w / 2, y - h / 2, w, h); }
const blysk = (c, v) => { if (v > 0) r(c, `rgba(255,246,214,${Math.min(1, v)})`, 0, 0, W, H); };
// Uderzenia obrazu trafiają w takty fanfary: 0, 1,8, 3,6 i 5,4 sekundy.
export function czolowka(c, ms, tytul) {
  const t = ms / 1000; niebo(c); promienie(c, ms, od01(t / 2)); stolica(c, 130 * (1 - wyh(t / 1.8)), ms); iskry(c, ms, 40, ZL);
  if (t < 1.8) napis(c, 'TVKorona przedstawia', W / 2, 74, 24, '#ffe3a0');
  else if (t < 5.4) { const f = (t - 1.8) % 1.8 / 1.8, d = t < 3.6; const s = d ? ['PRAWDA', 'SPOKÓJ'] : ['DOBROBYT', 'KORONA']; const n = f < .5 ? 0 : 1, g = f * 2 % 1; c.save(); c.translate(W / 2, 96); const sk = 1 + .9 * (1 - wyh(g * 4)); c.scale(sk, sk); napis(c, s[n], 0, 0, 58, ZL); c.restore(); }
  else {
    const f = t - 5.4, sk = 1 + 2.2 * (1 - wyh(f * 2.4)); herb(c, W / 2, 78, sk); const fala = f * 420; c.strokeStyle = `rgba(255,230,150,${Math.max(0, 1 - f * 1.1)})`; c.lineWidth = 8; c.beginPath(); c.arc(W / 2, 90, fala, 0, 7); c.stroke();
    const a = wyh((f - .45) * 2.2), b = 'WIADOMOŚCI'; if (f > .45) { r(c, CI, W / 2 - 200 * a, 146, 400 * a, 46); r(c, ZL, W / 2 - 200 * a, 144, 400 * a, 3); r(c, ZL, W / 2 - 200 * a, 191, 400 * a, 3); c.font = `700 36px ${FONT}`; const sz = [...b].map(l => c.measureText(l).width + 7); let x = W / 2 - sz.reduce((a, q) => a + q, 0) / 2; [...b].forEach((l, i) => { x += sz[i]; const p = wyh((f - .5 - i * .05) * 4); if (p > 0) { c.globalAlpha = p; napis(c, l, x - sz[i] / 2, 169 - 40 * (1 - p), 36); c.globalAlpha = 1; } }); }
    if (f > 1.2) r(c, `rgba(29,15,28,${od01((f - 1.2) * 3)})`, 100, 196, 280, 52); if (f > 1.5) { c.globalAlpha = od01((f - 1.5) * 2); napis(c, 'prowadzi Danusia', W / 2, 212, 17, '#ffe3a0'); c.globalAlpha = 1; } if (f > 2.1 && tytul) { c.globalAlpha = od01((f - 2.1) * 2); napis(c, 'Dziś: ' + tytul, W / 2, 236, 16); c.globalAlpha = 1; }
  }
  for (const u of [0, 1.8, 2.7, 3.6, 4.5, 5.4]) if (t >= u) blysk(c, (u === 5.4 ? 1 : .55) - (t - u) * 3); if (t > 9) r(c, `rgba(23,18,29,${od01((t - 9) / .4)})`, 0, 0, W, H);
}
const NAPISY = [['Prowadziła', 'Danusia'], ['Scenariusz', 'rzeczywistość, z niewielką pomocą'], ['Konsultacja merytoryczna', 'Rząd Koronny'], ['Efekty specjalne', 'anime-demony'], ['Kostiumy', 'furry, zwrócone po nagraniu'], ['Krytyka Rządu', 'nie zmieściła się w czasie antenowym']];
export function tylowka(c, ms) {
  const t = ms / 1000; niebo(c); promienie(c, ms, .8); stolica(c, 0, ms); for (let i = 0; i < 5; i++) { const f = (t / 1.6 + i * .2) % 1, x = 50 + los(i + Math.floor(t / 1.6 + i * .2) * 7) * 380, y = 34 + los(i + 20) * 60; c.globalAlpha = 1 - f; for (let k = 0; k < 14; k++) r(c, [ZL, '#ff6a5a', '#fff'][i % 3], x + Math.cos(k * .449) * f * 42, y + Math.sin(k * .449) * f * 42 + f * f * 14, 3, 3); c.globalAlpha = 1; }
  for (let i = 0; i < 34; i++) { const y = (t * (70 + los(i) * 70) + los(i + 5) * 300) % 300 - 14, w = 2 + Math.abs(Math.cos(t * 5 + i)) * 7, x = los(i + 11) * W; r(c, '#a87820', x - w / 2 - 1, y - 1, w + 2, 11); r(c, ZL, x - w / 2, y, w, 9); }
  if (t < 7.2) { r(c, 'rgba(23,18,29,.72)', 60, 0, 360, H); c.save(); c.beginPath(); c.rect(60, 34, 360, H - 58); c.clip(); NAPISY.forEach(([a, b], i) => { const y = H + 10 + i * 48 - t * 72; napis(c, a, W / 2, y, 13, '#ffe3a0'); napis(c, b, W / 2, y + 19, 17); }); c.restore(); }
  else { const f = t - 7.2; r(c, 'rgba(23,18,29,.35)', 0, 0, W, H); herb(c, W / 2, 76, 1 + 1.6 * (1 - wyh(f * 2.4))); napis(c, 'KRAJ PŁYNIE W BOGACTWIE', W / 2, 168, 29, ZL); if (f > .9) napis(c, 'TVKorona. Najlepszy Rząd, najlepsze wiadomości.', W / 2, 200, 16); blysk(c, 1 - f * 3); }
  if (t > 10.9) r(c, `rgba(23,18,29,${od01((t - 10.9) / .6)})`, 0, 0, W, H);
}
export function przerywnik(c, ms, belka) {
  const f = ms / 1300; r(c, CC, 0, 0, W, H); promienie(c, ms * 6, 1, H / 2); const x = f < .3 ? W * (1 - wyh(f / .3)) : f > .85 ? -W * od01((f - .85) / .15) : 0; r(c, CZ, x, 96, W, 72); r(c, ZL, x, 92, W, 4); r(c, ZL, x, 168, W, 4);
  let px = 25; c.font = `700 ${px}px ${FONT}`; while (c.measureText(belka).width > W - 30) c.font = `700 ${--px}px ${FONT}`; napis(c, belka, x + W / 2, 133, px); blysk(c, .7 - f * 5);
}
