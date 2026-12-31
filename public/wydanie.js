// Obraz „Wiadomości TVKorona”: czołówka, tyłówka, plansze i ilustracje materiałów. Obraz ma 480 × 270 punktów.
import { SZ, WY, postac, herby } from './grafika.js';
import { pozaKkop, bezBroni, ramiona, strzal, lufa } from './interwencje.js';
const W = 480, H = 270, CZ = '#a3242e', CC = '#6e1520', ZL = '#f0c64a', CI = '#17121d', FONT = '"Trebuchet MS", sans-serif';
const r = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const los = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, od01 = v => Math.max(0, Math.min(1, v)), wyh = v => 1 - (1 - od01(v)) ** 3;
export function napis(c, t, x, y, px, kol = '#fff', wyr = 'center') { c.font = `700 ${px}px ${FONT}`; c.textAlign = wyr; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, px / 6); c.strokeStyle = CI; c.strokeText(t, x, y); c.fillStyle = kol; c.fillText(t, x, y); }

// --- Bohaterowie materiałów --------------------------------------------------------
const L = '#f0c8a4', cz = (w, u, o = {}) => ({ g: 'czlowiek', s: L, w, st: 'garnitur', u, d: ZL, ...o });
export const KTO = {
  demon: [cz('#e85a9a', '#2a2030', { s: '#f2dcd4', f: 'dlugie', st: 'mundur', d: '#d02a3a', o: '#e02a2a', p: 'miecz' }), 'rogi'], demon2: [cz('#7a4ad0', '#401828', { s: '#e4d4e8', f: 'dlugie', st: 'mundur', d: '#e0b040', o: '#f0b020', pl: '#8a1f30' }), 'rogi'],
  futrzak: [{ g: 'pies', s: '#38c8c0', w: '#f070b0', st: 'sweter', u: '#38c8c0', d: '#f070b0' }, 'zamek'], futrzak2: [{ g: 'kot', s: '#b070e8', w: '#f6f0a0', st: 'sweter', u: '#b070e8', d: '#f6f0a0' }, 'zamek'], futrzak3: [{ g: 'pies', s: '#f08a38', w: '#fff4e0', st: 'sweter', u: '#f08a38', d: '#fff4e0' }, 'zamek'],
  zolnierz: [{ g: 'pancerz', kar: 'zolnierz', s: '#dfe3e9' }], bbk: [cz('#2a2024', '#26252d', { ok: 'ciemne', d: '#0e0d11', f: 'krotkie' })], urzednik: [cz('#5a4030', '#34486a', { ok: 'okulary', d: '#a3242e', p: 'ksiega' })],
  obywatel: [cz('#8a5a30', '#4a7a4a', { st: 'sweter' })], obywatel2: [cz('#d8b85a', '#a3485a', { st: 'suknia', f: 'dlugie' })], streamer: [cz('#4ab0e0', '#26222c', { st: 'sweter', b: 'zarost', f: 'krotkie' }), 'sluchawki'],
  wybraniec: [cz('#e8d860', '#3a5a9a', { st: 'zbroja', p: 'miecz', pl: '#a3242e' })], wybraniec2: [cz('#e0e0ea', '#4a4452', { st: 'zbroja', p: 'miecz', pl: '#2a4a8a' })], kocieuszy: [cz('#3a2a30', '#7a4a6a'), 'uszy'], kocieuszy2: [cz('#c8783a', '#3a6a5a', { f: 'dlugie' }), 'uszy'],
  // Służby, Kościół, narody Korony i przeciwnicy.
  kkop: [{ g: 'pancerz', kar: 'zolnierz', kolor: 'kkop', s: '#dfe3e9' }], kaplan: [cz('#4a3020', '#26222c', { st: 'lewoslawna', n: 'maska', nk: '#26222c', d: '#6d3488', p: 'krzyz', pk: '#2f9a52' })], inkwizytor: [cz('#2a2024', '#26222c', { st: 'toga', n: 'biret', nk: '#26222c', d: '#c8302e', b: 'kozia' })],
  sowa: [{ g: 'sowa', s: '#e8e4da', w: '#ffffff', st: 'zbroja', u: '#aab2be', d: '#a8283c', o: '#3f8fe0' }], sowa2: [{ g: 'sowa', s: '#b08458', w: '#f0dcb8', st: 'mundur', u: '#26305a', d: ZL, o: '#e8a020' }], multikonto: [{ g: 'swinka', s: '#f2a7ad', w: '#c9707c', st: 'garnitur', u: '#26305a', d: ZL }], multikonto2: [{ g: 'smok', s: '#4aa8e0', w: '#2468a8', st: 'plaszcz', u: '#7a2436', d: ZL }],
  dyplomata: [cz('#c8c8d0', '#2a5a8a', { st: 'plaszcz', b: 'broda' })], dyplomata2: [{ g: 'niedzwiedz', s: '#7a4c2a', w: '#c89a68', st: 'szata', u: '#3f6a3f', d: '#c9a24a' }],
  wyznawca: [cz('#1d1720', '#2c1c3a', { st: 'szata', n: 'kaptur', nk: '#2c1c3a', d: '#8a3ad0', s: '#d8c0b8' })], fejk: [cz('#5a4030', '#4a4a52', { d: '#8a8a94' }), 'falsz'], fejk2: [cz('#8a7a60', '#5a3a3a', { st: 'sweter' }), 'falsz'], altkonto: [cz('#8d8a90', '#6a6a74', { s: '#c4c0bc' }), 'sznurki'], altkonto2: [cz('#a09a94', '#565a66', { s: '#c4c0bc', st: 'sweter' }), 'sznurki'],
  bot: [{ g: 'bot', s: '#9aa8b8', w: '#58d8f0', st: 'garnitur', u: '#3a4a5a', d: '#58d8f0' }], bot2: [{ g: 'bot', s: '#c89a5a', w: '#f05a4a', st: 'garnitur', u: '#5a3a3a', d: '#f05a4a' }]
};
// Dodatek rysowany na postaci w punktach siatki postaci (początek 9, 12), powiększonej dwa razy.
export function dodatek(c, co, x, y, s = 2) {
  const q = (k, a, b, w, h) => r(c, k, x + (9 + a) * s, y + (12 + b) * s, w * s, h * s);
  if (co === 'rogi') for (const m of [0, 1]) { const e = (k, a, b, w, h) => q(k, m ? 16 - a - w : a, b, w, h); e(CI, 1, -3, 4, 6); e(CI, 0, -5, 3, 4); e('#c02a3e', 2, -2, 2, 4); e('#e85a5a', 1, -4, 1, 3); }
  if (co === 'zamek') { q('#d8dde4', 7, 13, 1, 7); q('#7d8794', 8, 13, 1, 7); q(ZL, 7, 14, 2, 1); }
  if (co === 'sluchawki') { q('#e0302c', 1, 5, 2, 4); q('#e0302c', 13, 5, 2, 4); q('#26222c', 3, 1, 10, 1); q('#26222c', 2, 2, 1, 3); q('#26222c', 13, 2, 1, 3); }
  // Fałszywa twarz fejk konta i sznurki altkonta, za które ciągnie ktoś inny.
  if (co === 'falsz') { q(CI, 3, 2, 10, 8); q('#f6f2ea', 4, 3, 8, 6); q(CI, 5, 5, 2, 1); q(CI, 9, 5, 2, 1); q('#c02a3e', 6, 7, 4, 1); q('#c02a3e', 5, 6, 1, 1); q('#c02a3e', 10, 6, 1, 1); }
  if (co === 'sznurki') { for (const a of [1, 7, 14]) q('#e8e4d8', a, -12, 1, a === 7 ? 11 : 27); q('#6b4024', 0, -12, 16, 2); q('#8d5a33', 0, -12, 16, 1); }
  if (co === 'uszy') for (const a of [3, 10]) { q(CI, a - 1, -2, 5, 5); q('#3a2a30', a, -1, 3, 4); q('#f0a0b0', a + 1, 0, 1, 2); }
}
const TLA = {
  plac(c) { r(c, '#8fc0e0', 0, 0, 202, 70); r(c, '#d8d0c0', 24, 34, 154, 36); for (let i = 0; i < 11; i++) r(c, '#8a8070', 30 + i * 14, 40, 5, 24); r(c, '#4f9a86', 78, 14, 46, 20); r(c, '#4f9a86', 86, 8, 30, 8); r(c, ZL, 100, 0, 2, 8); r(c, '#9a9184', 0, 70, 202, 44); for (let i = 0; i < 40; i++) r(c, '#857c70', i * 37 % 200, 74 + i * 11 % 38, 8, 2); },
  miasto(c) { r(c, '#c8a8b8', 0, 0, 202, 74); for (let i = 0; i < 8; i++) { const h = 30 + los(i) * 32; r(c, ['#5a5468', '#6e5a60', '#4e6070'][i % 3], i * 26, 74 - h, 25, h); for (let j = 0; j < h / 10 - 1; j++) for (const a of [5, 15]) r(c, los(i * 9 + j + a) > .4 ? '#ffe08a' : '#3a3444', i * 26 + a, 78 - h + j * 10, 5, 5); } r(c, '#4a4650', 0, 74, 202, 40); r(c, '#e8e0c0', 0, 94, 202, 2); },
  las(c) { r(c, '#a8d0c0', 0, 0, 202, 70); for (let i = 0; i < 12; i++) { const x = i * 18 - 4; r(c, '#4a3524', x + 8, 44, 5, 30); r(c, i % 2 ? '#2f6a3a' : '#3f7f45', x, 14 + los(i) * 14, 21, 38); r(c, '#5a9a55', x + 3, 18 + los(i) * 14, 6, 4); } r(c, '#5a8a48', 0, 70, 202, 44); },
  noc(c) { r(c, '#1a1636', 0, 0, 202, 114); for (let i = 0; i < 40; i++) r(c, '#e8e4ff', los(i) * 200, los(i + 50) * 60, 1, 1); r(c, '#f0ead0', 160, 10, 18, 18); r(c, '#2c2650', 0, 72, 202, 42); r(c, '#3a3266', 0, 72, 202, 2); },
  studio(c) { r(c, '#d8d0b8', 0, 0, 202, 78); for (let i = 0; i < 9; i++) { r(c, '#6b4024', i * 23, 8, 21, 56); for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) r(c, ['#a3242e', '#34608a', '#4a7a4a', '#c89a3a'][(i + j + k) % 4], i * 23 + 2 + k * 3, 11 + j * 13, 2, 10); } r(c, '#8a5f38', 0, 78, 202, 36); },
  katedra(c) { r(c, '#4a4458', 0, 0, 202, 80); for (let i = 0; i < 5; i++) { const x = 8 + i * 41; r(c, '#5e5870', x - 5, 0, 7, 80); r(c, '#1d1730', x + 7, 12, 22, 48); r(c, ['#c02a3e', '#2f8f4a', '#f0c64a', '#2f8f4a', '#c02a3e'][i], x + 9, 14, 18, 44); r(c, '#fff0b0', x + 16, 18, 4, 36); r(c, '#1d1730', x + 7, 32, 22, 2); } r(c, '#6e6880', 0, 80, 202, 34); r(c, '#7a2436', 76, 80, 50, 34); r(c, ZL, 76, 80, 2, 34); r(c, ZL, 124, 80, 2, 34); },
  flota(c, t) { r(c, '#0c0a20', 0, 0, 202, 114); for (let i = 0; i < 60; i++) r(c, i % 6 ? '#cfd6ff' : ZL, (los(i) * 202 + 2020 - t / (90 + los(i) * 90)) % 202, los(i + 40) * 84, 1, 1); c.fillStyle = '#7a3a6a'; c.beginPath(); c.arc(168, 22, 15, 0, 7); c.fill(); c.fillStyle = '#a05a80'; c.beginPath(); c.arc(164, 18, 7, 0, 7); c.fill(); for (const [x, y] of [[12, 16], [44, 30], [96, 12]]) { r(c, '#8b94a1', x, y, 26, 4); r(c, '#f5f6f8', x + 5, y - 3, 13, 3); r(c, '#f0a030', x - 4, y + 1, 4, 2); } r(c, '#3a3f50', 0, 86, 202, 28); r(c, '#5a6278', 0, 86, 202, 2); },
  lochy(c) { r(c, '#2a2630', 0, 0, 202, 114); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) r(c, '#38333f', i * 28 - (j % 2) * 14, j * 11, 26, 9); r(c, '#1d1a22', 0, 88, 202, 26); for (const x of [20, 178]) { r(c, '#6b4024', x, 28, 3, 14); r(c, '#f0a030', x - 2, 18, 7, 10); r(c, '#fff0a0', x, 21, 3, 6); } },
  ekrany(c, t) { r(c, '#101826', 0, 0, 202, 114); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = 4 + i * 33, y = 5 + j * 25, zle = (i * 3 + j) % 4 !== 1; r(c, '#26344a', x, y, 30, 21); r(c, '#c4ccd8', x + 3, y + 3, 9, 10); r(c, '#6a7890', x + 14, y + 4, 13, 2); r(c, '#6a7890', x + 14, y + 8, 9, 2); if (zle && Math.floor(t / 300 + i + j) % 5) { r(c, '#e0302c', x + 2, y + 14, 26, 5); r(c, '#fff', x + 5, y + 16, 20, 1); } else r(c, '#2f9a52', x + 2, y + 14, 26, 5); } r(c, '#1c2738', 0, 60, 202, 54); r(c, '#a2cd12', 0, 60, 202, 1); },
  ksiestwo(c) { r(c, '#2a2f5a', 0, 0, 202, 78); for (let i = 0; i < 34; i++) r(c, '#e8e4ff', los(i) * 200, los(i + 50) * 50, 1, 1); for (let i = 0; i < 7; i++) { const x = 6 + i * 29, h = 34 + los(i + 2) * 28; r(c, '#c4cad8', x, 78 - h, 16, h); r(c, '#a8b0c4', x + 11, 78 - h, 5, h); for (let k = 0; k < 8; k++) r(c, '#a8283c', x + k, 78 - h - k * 2, 16 - k * 2, 2); for (let k = 0; k < 3; k++) r(c, '#ffe9a0', x + 5, 84 - h + k * 12, 4, 6); } r(c, '#4a6a58', 0, 78, 202, 36); },
  skarbiec(c) { r(c, '#3a3444', 0, 0, 202, 78); r(c, '#6c7484', 70, 6, 62, 62); r(c, '#8d96a6', 74, 10, 54, 54); r(c, '#565e6c', 94, 30, 14, 14); r(c, '#565e6c', 99, 18, 4, 38); r(c, '#565e6c', 82, 35, 38, 4); r(c, '#544c60', 0, 78, 202, 36); }
};
function rekwizyt(c, co, x, t) {
  if (co === 'zloto') { for (let j = 0; j < 7; j++) for (let i = 0; i < 7 - j; i++) { const a = x + 6 + j * 4 + i * 8, b = 100 - j * 6; r(c, '#a87820', a, b, 9, 7); r(c, ZL, a, b, 8, 5); r(c, '#fff0b0', a + 1, b + 1, 3, 1); } const s = Math.floor(t / 250) % 5; r(c, '#fff', x + 14 + s * 7, 66 + s * 17 % 30, 2, 6); r(c, '#fff', x + 12 + s * 7, 68 + s * 17 % 30, 6, 2); }
  if (co === 'portal') for (let i = 6; i > 0; i--) { c.fillStyle = ['#fff', '#f0b0ff', '#c060f0', '#8a3ad0', '#5a2090', '#2c1050'][i - 1]; c.beginPath(); c.ellipse(x + 32, 60, i * 5 + Math.sin(t / 200 + i) * 2, i * 8 + Math.cos(t / 230 + i) * 2, 0, 0, 7); c.fill(); }
  if (co === 'statek') { const b = 40 + Math.sin(t / 500) * 3; r(c, '#6d7686', x + 4, b + 12, 56, 10); r(c, '#c3c9d2', x + 8, b + 6, 44, 8); r(c, '#f5f6f8', x + 18, b, 22, 7); r(c, '#5f83a6', x + 22, b + 2, 14, 3); r(c, '#a3242e', x + 12, b + 15, 34, 2); r(c, '#8b94a1', x + 26, b - 8, 4, 8); r(c, '#f0a030', x - 4 - t / 90 % 4, b + 13, 9, 5); r(c, '#fff0a0', x, b + 14, 5, 3); }
  if (co === 'wykres') { r(c, '#f6f2e4', x, 24, 64, 60); r(c, '#6b4024', x + 6, 84, 4, 22); r(c, '#6b4024', x + 54, 84, 4, 22); const n = 1 + Math.floor(t / 260) % 9; for (let i = 0; i < Math.min(6, n); i++) r(c, ['#c89a3a', '#d8a83a', '#e8b83a', '#f0c64a', '#4a9a4a', '#2f8a3a'][i], x + 5 + i * 9, 80 - i * i * 2.6 - 6, 7, i * i * 2.6 + 6); }
}
// Ilustracja materiału w ramce 202 × 114.
const obraz = Object.assign(document.createElement('canvas'), { width: 202, height: 114 });
export function ilustracja(opis, t) {
  const c = obraz.getContext('2d'); c.imageSmoothingEnabled = false; const [tlo, ...l] = opis.split(' '); (TLA[tlo] || TLA.plac)(c, t); const kr = 202 / l.length;
  const poz = l.map((_, i) => Math.round(kr * (i + .5))), SLUZBA = ['kkop', 'kaplan', 'inkwizytor'], gliny = l.flatMap((n, i) => n === 'kkop' ? [i] : []), akcja = {}, strz = [];
  // Interwencja KKOP: do demonów salwy, przy ludziach strzał ostrzegawczy, zakucie i odprowadzenie. Całość trwa dziewięć sekund.
  if (gliny.length) {
    const T = t % 9000, cele = l.flatMap((n, i) => KTO[n] && !SLUZBA.includes(n) ? [i] : []), wolne = cele.filter(i => !l[i].startsWith('demon')), demony = cele.filter(i => l[i].startsWith('demon'));
    for (const g of gliny) {
      const blisko = z => z.sort((a, b) => Math.abs(a - g) - Math.abs(b - g))[0], w = tlo === 'lochy';
      if (demony.length) { const d = blisko([...demony]), k = poz[d] < poz[g] ? 1 : 2, s = T % 3000, n = Math.floor(s / 300), ms = s % 300, ogien = s < 1800; akcja[g] = { poza: 'cel', k, dx: ogien && ms < 90 ? (k === 2 ? -2 : 2) : 0 }; if (ogien) { const e = d; strz.push({ i: g, k, poza: 'cel', cel: [poz[e], 66 + n % 3 * 6], ms }); akcja[e] = { dx: ms < 150 ? Math.sin(t / 15) * 2 : 0 }; } continue; }
      const i = wolne.shift(); if (i === undefined) continue; const k = poz[i] < poz[g] ? 1 : 2, zn = k === 1 ? 1 : -1, obok = poz[i] + 26 * zn - poz[g];
      if (w) { const f = Math.min(1, T / 2600), dx = (1 - f) * 90 * zn, idzie = f < 1; akcja[i] = { skuty: true, dx, k, idzie, drga: T > 5000 && T < 6200 }; akcja[g] = { poza: 'prowadzi', strona: k, k, dx: dx + obok, idzie }; continue; }
      if (T < 1200) { akcja[g] = { poza: 'cel', k }; akcja[i] = { rece: T > 800 }; } else if (T < 2400) { akcja[g] = { poza: 'gora', k }; akcja[i] = { rece: true }; for (const o of [1500, 1950]) if (T >= o && T < o + 700) strz.push({ i: g, k, poza: 'gora', cel: null, ms: T - o }); }
      else if (T < 3400) { const f = Math.max(0, T - 2700) / 700; akcja[g] = f ? { k, dx: obok * f, idzie: true } : { poza: 'cel', k }; akcja[i] = { rece: true, kleczy: true }; } else if (T < 5200) { akcja[g] = { poza: 'skuwa', strona: k, k, dx: obok }; akcja[i] = { rece: T < 4300, skuty: T >= 4300, kleczy: true, drga: T < 4300 }; }
      else { const dx = Math.max(0, T - 5600) / 1000 * 46 * zn, idzie = T > 5600, kk = idzie ? 3 - k : 0; akcja[i] = { skuty: true, dx, k: kk, idzie }; akcja[g] = { poza: 'prowadzi', strona: k, k: idzie ? kk : k, dx: obok + dx, idzie }; }
    }
    for (const i of wolne) if (tlo !== 'lochy') akcja[i] = { rece: T > 800, kleczy: T > 2400 }; else akcja[i] = { skuty: true };
  }
  const mala = (a, y) => (k, x, b, w, h) => r(c, k, a + (9 + x) * 2, y + (12 + b) * 2, w * 2, h * 2);
  l.forEach((n, i) => {
    const m = KTO[n], q = akcja[i] || {}, x = poz[i] + Math.round((q.dx || 0) + (q.drga ? Math.sin(t / 40) * 2 : 0)); if (!m) return rekwizyt(c, n, x - 32, t);
    const nis = q.kleczy ? 14 : q.poza === 'skuwa' ? 8 : 0, y = 38 + nis - (akcja[i] ? (q.idzie && Math.floor(t / 170) % 2 ? 2 : 0) : Math.floor(t / 330 + i * 1.7) % 3 ? 0 : 2), k = q.k ?? (i === 0 && l.length > 1 ? 2 : i === l.length - 1 && l.length > 1 ? 1 : 0), kd = m[1] && !q.idzie ? 0 : k, a = x - SZ, f = q.idzie ? 1 + Math.floor(t / 170) % 2 : 0;
    r(c, 'rgba(20,10,25,.3)', x - 14, 104, 28, 5); c.drawImage(postac(q.poza ? bezBroni(m[0]) : m[0], kd, f), 0, 0, SZ, WY - nis / 2, a, y, SZ * 2, WY * 2 - nis); if (m[1] && kd === 0) dodatek(c, m[1], a, y); if (q.rece || q.skuty) ramiona(mala(a, y), m[0], kd, q); if (q.poza) pozaKkop(mala(a, y), q.poza, kd, q.strona);
  });
  for (const s of strz) { const [a, b] = lufa(s.poza, s.k); strzal(c, poz[s.i] - SZ + (9 + a) * 2, 38 + (12 + b) * 2, s.cel, s.ms, 2, s.k === 2 ? 1 : -1); }
  if (tlo === 'lochy') for (let x = 0; x < 86; x += 13) { r(c, '#14121a', x, 0, 4, 114); r(c, '#6a6876', x, 0, 1, 114); }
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
const NAPISY = [['Prowadziła', 'Danusia'], ['Konsultacja merytoryczna', 'Rząd Koronny'], ['Opieka duchowa', 'Kościół Lewosławia'], ['Bezpieczeństwo', 'KKOP i Inkwizycja Koronna'], ['Obrona', 'Wielka Armia Koronna'], ['Krytyka Rządu', 'nie zmieściła się w czasie antenowym']];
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
