// Rysunki Dzielnicy Willowej: gmachy posiadłości i usług, wyposażenie salonów, samochody i oznaczenia ulic.
import { GMACHY, PODKLADY } from './pojazdy.js';
import { DUZE, elipsa, obrys, srodek } from './rysunki.js';
const P = 24, Z = '#d8ac4a', ZJ = '#f4d98a';
const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cien = (h, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
const los = (x, y, n = 1) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
const rys = g => (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

// --- Gmachy posiadłości. Wysokość i szerokość w punktach ------------------------------
function okno(r, x, y, w, h, m, luk) {
  r(cien(m, 1.12), x - 3, y - 3, w + 6, h + 7); r(cien(m, .7), x - 3, y + h + 3, w + 6, 2); if (luk) { r(cien(m, 1.12), x + 1, y - 7, w - 2, 5); r('#2c4a5e', x + 3, y - 4, w - 6, 5); }
  r('#2c4a5e', x, y, w, h); r('#6fa3bf', x + 1, y + 1, w - 2, h - 2); r('#a8d2e4', x + 2, y + 2, 4, h - 6); r('#f6f2ea', x + (w >> 1) - 1, y, 2, h); r('#f6f2ea', x, y + (h >> 1) - 1, w, 2);
}
function drzwi(r, x, y, h, kol) { r('#f6f2ea', x - 28, y - 4, 56, h + 4); r(cien(kol, .55), x - 23, y, 46, h); for (const a of [-21, 1]) { r(kol, x + a, y + 2, 20, h - 2); r(cien(kol, 1.3), x + a + 4, y + 6, 12, h * .32); r(cien(kol, .8), x + a + 4, y + h * .5, 12, h * .4); } r(Z, x - 4, y + h * .5, 2, 6); r(Z, x + 2, y + h * .5, 2, 6); }
// Czterospadowy dach z dachówką.
function dach(r, x, y, w, h, skos, k) { for (let i = 0; i < h; i++) { const s = skos * (1 - i / h); r(i % 6 === 5 ? cien(k, .72) : k, x + s, y + i, w - 2 * s, 1); } for (let j = 0; j < h / 6; j++) for (let i = 0; i < w / 14; i++) { const s = skos * (1 - j * 6 / h), a = x + i * 14 + (j % 2) * 7; if (a > x + s && a < x + w - s - 2) r(cien(k, .82), a, y + j * 6, 1, 5); } r(cien(k, 1.3), x + skos, y, w - 2 * skos, 3); r(cien(k, .6), x, y + h, w, 3); }
function willa(r, W, H, { mur, dachK, drz, typ }) {
  const s = W / 2; r('rgba(20,30,15,.3)', 2, H - 4, W, 9);
  if (typ === 'nowoczesna') {
    r(cien(mur, .8), 8, 34, W - 16, H - 34); r(mur, 8, 34, W - 16, 60); r('#3a424d', 0, 26, W, 9); r('#59636f', 0, 26, W, 3); r('#59636f', 90, 2, W - 180, 8); r(mur, 98, 10, W - 196, 18);
    for (const a of [20, W - 134]) { r('#2b3a46', a, 44, 114, 42); for (let i = 0; i < 4; i++) { r('#7fb4cc', a + 3 + i * 28, 47, 25, 36); r('#c4e4f0', a + 5 + i * 28, 49, 5, 28); } }
    r('#3a424d', 0, 92, W, 7); for (const a of [20, W - 134]) { r('#2b3a46', a, 108, 114, H - 116); for (let i = 0; i < 4; i++) { r(los(i, a) > .5 ? '#ffe2a0' : '#7fb4cc', a + 3 + i * 28, 111, 25, H - 122); r('rgba(255,255,255,.4)', a + 5 + i * 28, 113, 4, H - 130); } }
    for (let i = 0; i < 9; i++) r('#8d5a33', 146 + i * 11, 40, 7, 48); r('#8d5a33', s - 50, 104, 100, H - 104); for (let i = 0; i < 9; i++) r('#6b4024', s - 50 + i * 12, 104, 1, H - 104); drzwi(r, s, H - 54, 54, drz); return;
  }
  r(mur, 12, 58, W - 24, H - 58); r(cien(mur, 1.1), 12, 58, W - 24, 4); r(cien(mur, .82), 12, H - 14, W - 24, 14); r(cien(mur, .9), 12, H * .62, W - 24, 3);
  dach(r, 2, 12, W - 4, 46, 46, dachK); for (const a of [70, W - 86]) { r(cien(mur, .7), a, -8, 16, 34); r(cien(mur, .9), a, -8, 13, 34); r('#5a4038', a - 2, -11, 20, 5); }
  if (typ === 'wieze') for (const a of [6, W - 62]) { r(cien(mur, .94), a, 26, 56, H - 26); r(cien(mur, 1.12), a, 26, 5, H - 26); r(cien(mur, .7), a + 51, 26, 5, H - 26); for (let i = 0; i < 46; i++) r(i % 6 === 5 ? cien(dachK, .7) : dachK, a + 28 - i * .7, -20 + i, i * 1.4, 1); r(Z, a + 27, -32, 2, 13); okno(r, a + 18, 44, 20, 30, mur, 1); okno(r, a + 18, H - 58, 20, 34, mur, 1); }
  const bok = typ === 'wieze' ? 70 : 28, ile = Math.max(2, Math.floor((s - 62 - bok) / 40)), krok = (s - 62 - bok) / ile;
  for (const z of [0, 1]) for (let i = 0; i < ile; i++) { const a = bok + i * krok + (krok - 24) / 2, x = z ? W - a - 24 : a; okno(r, x, 70, 24, 28, mur, typ !== 'dwor'); okno(r, x, H - 58, 24, 36, mur, typ !== 'dwor'); if (typ === 'dwor') for (const b of [x - 11, x + 27]) { r(cien(dachK, .9), b, 68, 8, 32); r(cien(dachK, .9), b, H - 60, 8, 40); } r('#4f8743', x - 1, 99, 26, 4); r('#d9607a', x + 3, 98, 3, 3); r('#f3e6a0', x + 11, 98, 3, 3); r('#d9607a', x + 19, 98, 3, 3); }
  // Portyk z kolumnami, frontonem i balkonem.
  for (let i = 0; i < 30; i++) r(i > 26 ? cien(mur, .85) : i % 2 ? '#fffaf0' : '#f8f2e4', s - 62 * i / 30, 28 + i, 124 * i / 30, 1); elipsa(r, Z, s, 49, 6, 6); elipsa(r, drz, s, 49, 4, 4);
  r('#fffaf0', s - 62, 58, 124, 8); r(Z, s - 62, 65, 124, 1); r(cien(mur, .88), s - 56, 66, 112, H - 66); okno(r, s - 12, 74, 24, 28, mur, 1);
  r('#fffaf0', s - 60, 104, 120, 4); for (let i = 0; i < 20; i++) r('#fffaf0', s - 59 + i * 6, 94, 2, 10); r('#fffaf0', s - 60, 92, 120, 3); r(cien(mur, .7), s - 60, 108, 120, 2);
  drzwi(r, s, H - 52, 52, drz); for (const a of [-60, -40, 33, 53]) { r('#fffaf0', s + a, 66, 8, H - 68); r('#cfc5b0', s + a + 6, 66, 2, H - 68); r('#e6dcc6', s + a - 2, H - 6, 12, 6); } r('#d6cebd', s - 66, H - 3, 132, 5); for (const a of [-32, 28]) { r('#2c2a33', s + a, H - 44, 5, 9); r('#ffe08a', s + a + 1, H - 42, 3, 5); }
}
const w16 = o => (c, r0) => willa(rys(c), 384, 168, o);
Object.assign(GMACHY, {
  cisy: w16({ mur: '#d9d2bd', dachK: '#4a5a4c', drz: '#2f5a4c', typ: 'dwor' }), bursztyn: w16({ mur: '#e6c98e', dachK: '#8a4a2e', drz: '#6b3a24', typ: 'wieze' }), staw: w16({ mur: '#e4e8ea', dachK: '#3a424d', drz: '#4a5560', typ: 'nowoczesna' }), rozana: w16({ mur: '#e8c4bc', dachK: '#7a3a4a', drz: '#7a2436', typ: 'palac' }),
  lipowa(c) {
    // Największa posiadłość: korpus z portykiem i dwa skrzydła z kopułami.
    const r = rys(c); willa(r, 528, 192, { mur: '#f0e6d2', dachK: '#4a6a7c', drz: '#34608a', typ: 'wieze' }); for (const a of [34, 494]) { elipsa(r, '#3f7a8c', a, 8, 24, 20); elipsa(r, '#5fa0b0', a - 5, 3, 13, 12); r('#f0e6d2', a - 30, 14, 60, 13); r(Z, a - 30, 25, 60, 2); r(Z, a - 1, -24, 2, 14); elipsa(r, ZJ, a, -24, 3, 3); }
  },
  galeria(c, r0, herb) {
    // Galeria: szklany front, złote pasy i miejsce na telebim nad wejściem. 672 × 216 punktów.
    const r = rys(c); r('rgba(20,10,25,.3)', 0, 212, 672, 9); r('#cfc6b4', 0, 22, 672, 194); r('#e6dece', 0, 22, 672, 6); r('#b3a994', 0, 204, 672, 12);
    for (let i = 0; i < 40; i++) { const w = Math.sqrt(1 - ((40 - i) / 40) ** 2) * 210; r(i % 8 === 7 ? '#dfeef4' : '#7fb4cc', 336 - w, -18 + i, 2 * w, 1); } for (let i = -5; i < 6; i++) r('#dfeef4', 335 + i * 36, -14 + Math.abs(i) ** 2, 2, 36 - Math.abs(i) ** 2); r(Z, 120, 22, 432, 3);
    for (const a of [14, 460]) { r('#2b3a46', a, 40, 198, 62); r('#2b3a46', a, 120, 198, 84); for (let i = 0; i < 6; i++) for (const [y, h] of [[43, 56], [123, 78]]) { r(los(i, y, a) > .55 ? '#ffe9b8' : '#8fc0d4', a + 3 + i * 32.5, y, 30, h); r('rgba(255,255,255,.4)', a + 6 + i * 32.5, y + 3, 5, h - 8); }
      for (const [i, k] of [[0, '#7a2436'], [2, '#34608a'], [4, '#2f5a4c']]) { r('#1d1720', a + 14 + i * 32.5, 150, 6, 6); r(k, a + 10 + i * 32.5, 156, 14, 26); r('#1d1720', a + 16 + i * 32.5, 182, 2, 16); } for (let i = 0; i < 25; i++) r(i % 2 ? '#fffaf0' : '#a3242e', a + i * 8, 110, 8, 10); }
    for (const a of [2, 218, 440, 658]) { r('#e6dece', a, 28, 12, 176); r('#b3a994', a + 9, 28, 3, 176); r(Z, a, 28, 12, 4); }
    r('#1c222c', 232, 26, 208, 190); r('#241a26', 236, 28, 200, 18); r(Z, 236, 45, 200, 1); srodek(r, 'ZŁOTA ALEJA', 336, 31, ZJ, 2);
    r('#2b3a46', 284, 164, 104, 52); for (let i = 0; i < 4; i++) { r('#ffe9b8', 287 + i * 25, 167, 23, 49); r('rgba(255,255,255,.55)', 290 + i * 25, 170, 4, 40); } r(Z, 334, 190, 2, 10); r(Z, 338, 190, 2, 10); for (const a of [244, 396]) { r('#34404c', a, 166, 32, 50); r('#e0b44c', a + 4, 172, 24, 32); r('#7a2436', a + 8, 178, 16, 20); }
  },
  restauracja(c) {
    // Restauracja: ceglany pałacyk z markizami. 384 × 192.
    const r = rys(c); r('rgba(20,10,25,.3)', 2, 188, 384, 9); r('#7a3a30', 10, 60, 364, 132); for (let j = 0; j < 22; j++) for (let i = 0; i < 26; i++) if (los(i, j) > .5) r(los(j, i) > .5 ? '#8a4438' : '#6b3028', 12 + i * 14 + (j % 2) * 6, 62 + j * 6, 11, 4); dach(r, 0, 12, 384, 48, 34, '#2c3a34'); for (const a of [60, 180, 300]) { r('#fffaf0', a - 2, 22, 28, 32); okno(r, a + 2, 28, 20, 22, '#e6dcc6', 1); }
    r('#fffaf0', 10, 58, 364, 5); r('#241a26', 82, 70, 220, 26); r(Z, 82, 70, 220, 2); r(Z, 82, 94, 220, 2); srodek(r, 'ZŁOTY BAŻANT', 192, 78, ZJ, 2);
    for (const a of [26, 92, 244, 310]) { r('#fffaf0', a - 4, 112, 56, 66); r('#2b2024', a, 116, 48, 58); r('#ffd890', a + 2, 118, 21, 54); r('#ffd890', a + 25, 118, 21, 54); r('#8a4438', a + 2, 156, 44, 16); r('#fffaf0', a + 8, 150, 8, 6); r('#fffaf0', a + 30, 150, 8, 6); for (let i = 0; i < 8; i++) { r(i % 2 ? '#fffaf0' : '#2f5a4c', a - 6 + i * 7.5, 104, 8, 14); r(i % 2 ? '#e6dcc6' : '#24463a', a - 6 + i * 7.5, 118, 8, 4); } }
    drzwi(r, 192, 134, 58, '#2f5a4c'); for (let i = 0; i < 10; i++) r(i % 2 ? '#fffaf0' : '#a3242e', 157 + i * 7, 112, 7, 14); for (const a of [150, 226]) { r('#a5532f', a, 178, 12, 14); r('#3a6a35', a - 2, 154, 16, 26); r('#4f8743', a, 150, 10, 26); }
  },
  perla(c) {
    // Salon urody i spa: jasny marmur, turkusowe szkło i perła nad wejściem. 384 × 192.
    const r = rys(c); r('rgba(20,10,25,.3)', 2, 188, 384, 9); r('#f0ece6', 8, 34, 368, 158); r('#ffffff', 8, 34, 368, 5); r('#d2cac0', 8, 180, 368, 12); r('#c8b89a', 0, 24, 384, 11); r('#e6d8bc', 0, 24, 384, 3);
    for (const a of [24, 250]) { r('#2f7a84', a, 56, 110, 118); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { r(j ? '#a8e0e0' : '#7cc8cc', a + 4 + i * 35.5, 60 + j * 57, 32, 53); r('rgba(255,255,255,.5)', a + 8 + i * 35.5, 64 + j * 57, 5, 40); } for (const b of [a + 10, a + 88]) { r('#3a6a35', b, 140, 12, 32); r('#6ba556', b + 2, 134, 6, 34); } }
    r('#ffffff', 144, 40, 96, 152); r('#e0d8cc', 144, 40, 3, 152); r('#e0d8cc', 237, 40, 3, 152); elipsa(r, '#c8b89a', 192, 72, 22, 22); elipsa(r, '#f8f4f0', 192, 72, 19, 19); elipsa(r, '#e4dce4', 195, 76, 14, 13); elipsa(r, '#ffffff', 186, 65, 5, 5); srodek(r, 'PERŁA', 192, 106, '#2f7a84', 3); drzwi(r, 192, 138, 54, '#2f7a84');
  },
  kino(c, r0, herb) {
    // Kino: ciemna czerwień ze złotem, świecący daszek i pionowy neon. 672 × 240 punktów.
    const r = rys(c), C = '#6a1c28', CJ = '#8a2836'; r('rgba(20,10,25,.3)', 0, 236, 672, 9); r(C, 0, 40, 672, 200); r(CJ, 0, 40, 672, 5); r(cien(C, .7), 0, 226, 672, 14); for (let i = 0; i < 6; i++) { r(cien(C, 1 + i * .06), 196 + i * 12, 34 - i * 11, 280 - i * 24, 214); r(Z, 196 + i * 12, 34 - i * 11, 280 - i * 24, 2); }
    for (const a of [24, 508]) for (let i = 0; i < 3; i++) { const x = a + i * 48; r(cien(C, .72), x, 58, 34, 74); r(Z, x, 58, 34, 1); for (let j = 0; j < 5; j++) r(j % 2 ? '#ffe2a0' : '#d8a23c', x + 5, 64 + j * 13, 24, 9); }
    for (const [a, k] of [[30, 0], [100, 1], [506, 1], [576, 0]]) { r(Z, a, 146, 60, 80); afisz(r, a + 3, 149, 54, 74, k); r('#ffe2a0', a + 6, 141, 48, 3); }
    szyldKina(r, 0); r('rgba(255,226,150,.25)', 176, 142, 320, 98);
    r('#2b2024', 212, 154, 248, 86); for (let i = 0; i < 6; i++) if (i < 2 || i > 3) { const x = 218 + i * 40; r(Z, x, 160, 36, 80); r('#ffe9b8', x + 2, 162, 32, 78); r('rgba(255,255,255,.5)', x + 6, 166, 5, 66); r(Z, x + (i % 2 ? 6 : 28), 196, 2, 14); } r('#3a1218', 296, 156, 80, 84); r('#ffe9b8', 302, 162, 32, 78); r('#ffe9b8', 338, 162, 32, 78); r(Z, 335, 156, 2, 84); r(Z, 328, 196, 2, 14); r(Z, 342, 196, 2, 14); if (herb?.width) c.drawImage(herb, 226, 48, 38, 40), c.drawImage(herb, 408, 48, 38, 40);
  }
});
// Neon i daszek kina. W nocy rysowane drugi raz ponad ciemnością, z migającymi żarówkami.
export function szyldKina(r, faza) {
  r('#1d1720', 306, -52, 60, 122); r(Z, 306, -52, 60, 2); r(Z, 306, -52, 2, 122); r(Z, 364, -52, 2, 122); 'KINO'.split('').forEach((l, i) => srodek(r, l, 336, -44 + i * 28, i % 2 ? '#ffd890' : '#ff8a7a', 4));
  r('#1d1720', 168, 96, 336, 46); r('#fff4d8', 174, 102, 324, 34); r('#e8d4a0', 174, 134, 324, 2); srodek(r, 'PUCHACZ POTĘŻNY', 336, 106, '#7a1c28', 3); for (let i = 0; i < 28; i++) { r((i + faza) % 2 ? '#fff2b0' : '#e0a43a', 170 + i * 12, 97, 6, 3); r((i + faza) % 2 ? '#e0a43a' : '#fff2b0', 170 + i * 12, 138, 6, 3); }
}
// Plakat filmu: sylwetka Puchacza na tle zachodu albo pustynnej nocy.
function afisz(r, x, y, w, h, k) {
  for (let i = 0; i < h; i++) { const f = i / h; r(k ? `rgb(${18 + 60 * f | 0},${24 + 40 * f | 0},${70 + 50 * f | 0})` : `rgb(${70 + 160 * f | 0},${20 + 90 * f | 0},${60 - 10 * f | 0})`, x, y + i, w, 1); } const s = w / 14, a = x + w / 2, K = '#0e0a14'; r(k ? '#9af0ff' : '#ffd070', a - s * 3, y + h * .2, s * 6, s * 6);
  for (let i = 0; i < 6; i++) { r(K, a - s * (6 - i * .5), y + h * .42 + i * s * .8, s * 4, s * .8 + 1); r(K, a + s * (2 - i * .5), y + h * .42 + i * s * .8, s * 4, s * .8 + 1); } r(K, a - s * 2.4, y + h * .3, s * 4.8, h * .48); r(K, a - s * 2.4, y + h * .24, s, s * 1.6); r(K, a + s * 1.4, y + h * .24, s, s * 1.6); r('#5ac8ff', a - s * 1.4, y + h * .35, s * .9, s * .7); r('#5ac8ff', a + s * .5, y + h * .35, s * .9, s * .7); r(ZJ, x + s, y + h * .82, w - 2 * s, s); r('#ffffff', x + s * 2.5, y + h * .91, w - 5 * s, Math.max(1, s * .5));
}

// --- Duże przedmioty ----------------------------------------------------------------
DUZE.basen = { w: 6, h: 4, gora: 4, maluj: r => { r('#e6dece', 0, 0, 144, 96); r('#fffaf0', 0, 0, 144, 3); r('#b9ae98', 0, 92, 144, 4); r('#2f8fb8', 9, 9, 126, 78); r('#58b8d8', 9, 13, 126, 74); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) r('#a8e4f0', 16 + i * 24 + (j % 2) * 10, 22 + j * 17, 12, 2); for (const y of [0, 14]) r('#dfe6ea', 118, y, 14, 2); r('#dfe6ea', 116, -4, 3, 26); r('#dfe6ea', 130, -4, 3, 26); elipsa(r, '#e0483c', 34, 62, 10, 7); elipsa(r, '#fffaf0', 34, 62, 5, 3); } };
DUZE.lezak = { w: 1, h: 2, gora: 6, maluj: r => { r('rgba(20,30,15,.3)', 2, 44, 22, 4); r('#8d5a33', 2, 2, 20, 42); r('#fffaf0', 4, 0, 16, 42); r('#9fd0dc', 4, 14, 16, 4); r('#9fd0dc', 4, 28, 16, 4); r('#e6dcc6', 5, 2, 14, 9); } };
// Ekran kinowy między kotarami. Film dorysowuje kino.js w miejscu EKRAN_KINA (punkty względem lewego górnego pola).
export const EKRAN_KINA = [96, -8, 576, 241];
DUZE.ekrankino = { w: 32, h: 10, gora: 24, maluj: r => { r('#1a0c12', 0, -24, 768, 264); for (let i = 0; i < 96; i++) { const b = i < 12 || i > 83; if (b) for (const [d, k] of [[0, '#5a1420'], [2, '#8a2030'], [5, '#6e1826']]) r(k, i * 8 + d, -24, d === 5 ? 3 : d ? 3 : 2, 260); } r('#0a0608', 90, -14, 588, 252); r(Z, 88, -16, 592, 2); r(Z, 88, -16, 2, 254); r(Z, 678, -16, 2, 254); for (let i = 0; i < 64; i++) { r('#7a1c2a', i * 12, -24, 11, 8 + (i % 2) * 3); r(Z, i * 12, -16 + (i % 2) * 3, 11, 1); } r('#3a2418', 0, 236, 768, 4); r(Z, 88, 237, 592, 1); } };
DUZE.popcorn = { w: 1, h: 1, gora: 26, maluj: r => { r('rgba(20,10,25,.3)', 1, 20, 23, 4); r('#a3242e', 2, 4, 20, 18); for (let i = 0; i < 3; i++) r('#fffaf0', 5 + i * 6, 4, 3, 18); r('rgba(190,226,240,.45)', 3, -16, 18, 20); r('#ffe9b0', 4, -4, 16, 8); for (let i = 0; i < 12; i++) r(i % 2 ? '#fff6d8' : '#f0c878', 4 + los(i, 1) * 14, -9 + los(i, 2) * 10, 3, 3); r(Z, 2, -18, 20, 3); r('#a3242e', 4, -23, 16, 5); r(Z, 2, 3, 20, 1); } };
DUZE.parasol = { w: 1, h: 1, gora: 48, maluj: r => { r('rgba(20,30,15,.3)', -8, 17, 40, 6); r('#8d5a33', 11, -30, 3, 50); for (let i = 0; i < 18; i++) { const w = 4 + i * 1.9; r(cien('#a3242e', i > 14 ? .8 : 1), 12 - w, -46 + i, 2 * w, 1); r('#fffaf0', 12 - w * .62, -46 + i, w * .4, 1); r('#fffaf0', 12 + w * .25, -46 + i, w * .4, 1); } r(Z, 11, -48, 3, 3); } };

// --- Wyposażenie, siatka 16 × 16 --------------------------------------------------------
export const LUKSUS = new Set(['witryna', 'gablota', 'manekin', 'wieszak', 'polka', 'filar', 'afisz']);
export function przedmiotLuksus(r, o, k, s) {
  switch (o) {
    case 'witryna': r('rgba(20,10,25,.2)', 0, 13, 16, 3); r('#8a7a62', 0, 9, 16, 6); r('rgba(168,216,230,.45)', 0, -15, 16, 24); r('rgba(255,255,255,.5)', 3, -13, 2, 18); r('rgba(255,255,255,.35)', 7, -13, 1, 18); r(Z, 0, -17, 16, 2); if (s.lewy) r(Z, 0, -17, 1, 30); if (s.prawy) r(Z, 15, -17, 1, 30); break;
    case 'gablota': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#5a3a24', 0, 4, 16, 11); r('#7a5232', 1, 5, 14, 3); r('#1c2438', 0, -4, 16, 8); r('rgba(190,226,240,.35)', 0, -7, 16, 11); r(Z, 0, -8, 16, 1); for (const [x, y, c] of [[3, -2, ZJ], [7, 0, '#bfeaf4'], [11, -2, k ? '#e0708a' : '#8ae0b0']]) { r(c, x, y, 3, 2); r('#ffffff', x, y, 1, 1); } break;
    case 'afisz': r('#7a2432', 0, -16, 16, 22); r(Z, 0, 4, 16, 1); r('#3a1a20', 0, 5, 16, 11); r(Z, 0, -15, 16, 19); afisz(r, 1, -14, 14, 17, k); break;
    case 'manekin': { const c = ['#a3242e', '#34608a', '#2f5a4c', '#c9a24a'][k]; r('rgba(20,10,25,.25)', 3, 13, 10, 3); r('#3a3440', 7, 6, 2, 8); r('#3a3440', 4, 13, 8, 2); r(c, 4, -8, 8, 9); r(c, 3, 0, 10, 8); r(cien(c, 1.3), 5, -7, 2, 13); r(cien(c, .7), 11, -6, 1, 13); r(ZJ, 4, -1, 8, 1); r('#e6dcc6', 6, -14, 4, 6); break; }
    case 'wieszak': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#8b97a4', 0, -11, 16, 1); if (s.lewy) r('#8b97a4', 0, -11, 1, 25); if (s.prawy) r('#8b97a4', 15, -11, 1, 25); for (let i = 0; i < 5; i++) { const c = ['#a3242e', '#34608a', '#e6dcc6', '#2f5a4c', '#6a3a6e', '#c9a24a'][Math.floor(los(s.x, i) * 6)]; r(c, 1 + i * 3, -9, 3, 19); r(cien(c, .75), 3 + i * 3, -9, 1, 19); } break;
    case 'polka': r('#6a5a48', 0, -18, 16, 33); r('#f4ecdc', 1, -17, 14, 30); for (let j = 0; j < 4; j++) { r('#c9b896', 1, -11 + j * 8, 14, 2); for (let i = 0; i < 4; i++) { const c = ['#e08aa4', '#8ab8e0', '#e0c060', '#a88ad0', '#7ac0a0'][Math.floor(los(s.x * 4 + i, j) * 5)]; r(c, 2 + i * 3.4, -15 + j * 8, 2, 4); r('#fffaf0', 2 + i * 3.4, -16 + j * 8, 2, 1); } } break;
    case 'filar': r('rgba(20,30,15,.3)', -1, 12, 18, 4); r('#cfc5b0', 2, -10, 12, 24); r('#fffaf0', 2, -10, 4, 24); r('#e6dcc6', 0, -13, 16, 4); r('#e6dcc6', 0, 11, 16, 4); r('#2c2a33', 5, -20, 6, 7); r('#ffe08a', 6, -19, 4, 5); break;
  }
}

// --- Nawierzchnie i samochody ------------------------------------------------------------
export function podlogaLuksus(r, f, x, y) {
  const l = los(x, y); if (f === 'chodnik') { r(l > .5 ? '#c2bcb0' : '#bdb7ab', 0, 0, 16, 16); r('#a59f94', 0, 0, 16, 1); r('#a59f94', 0, 0, 1, 16); r('#a59f94', 8, 0, 1, 8); r('#a59f94', 0, 8, 16, 1); return true; }
  if (f === 'jasny') { r((x + y) % 2 ? '#e2d8c4' : '#dcd1bb', 0, 0, 16, 16); r('#efe7d6', 0, 0, 16, 1); r('#c9bda4', 15, 0, 1, 16); r('#c9bda4', 0, 15, 16, 1); if (l > .85) r('#cfc3aa', 5, 6, 4, 2); return true; }
}
const auta = {};
export function autoObraz(co, kier, x) {
  const kol = ['#a3242e', '#e6e2d8', '#24406e', '#2f5a4c', '#1d1c24'][Math.floor(los(x, 3) * 5)], id = co + kier + kol; if (auta[id]) return auta[id]; const q = plotno(96, 45), g = q.getContext('2d'); if (kier === 1) { g.translate(96, 0); g.scale(-1, 1); } const r = rys(g), J = cien(kol, 1.35), C = cien(kol, .65);
  if (co === 'kabriolet') { r('#4a2b17', 30, 13, 11, 9); r('#6b4024', 48, 13, 11, 9); r('#9fc4d4', 62, 8, 3, 13); r('#dfe6ea', 60, 7, 6, 2); r(kol, 4, 20, 88, 15); r(J, 6, 20, 84, 2); r(kol, 2, 24, 92, 9); r(C, 2, 32, 92, 3); r(C, 45, 22, 1, 11); r('#e6e9ee', 34, 25, 6, 2); }
  else { r(kol, 24, 6, 44, 16); r(kol, 18, 11, 56, 11); r(J, 25, 6, 42, 2); r('#2b3a4a', 27, 9, 18, 10); r('#2b3a4a', 48, 9, 18, 10); r('#7fa4b8', 28, 9, 5, 2); r('#7fa4b8', 49, 9, 5, 2); r(kol, 3, 20, 90, 15); r(J, 5, 20, 86, 1); r(kol, 2, 23, 92, 10); r(C, 2, 32, 92, 3); r(C, 46, 20, 1, 13); r('#e6e9ee', 36, 24, 6, 2); r('#e6e9ee', 56, 24, 6, 2); r('#c9ced6', 2, 29, 92, 1); }
  r('#fff2b0', 90, 23, 4, 4); r('#e0483c', 2, 23, 3, 4); r('#c9ced6', 90, 30, 5, 3); for (const a of [20, 75]) { elipsa(r, '#0c0b0f', a, 34, 8, 8); elipsa(r, '#c9ced6', a, 34, 5, 5); elipsa(r, '#6a7280', a, 34, 2, 2); } const w = obrys(q); return auta[id] = w;
}
// Linie na jezdniach i przejścia dla pieszych.
PODKLADY.dzielnica = c => {
  const r = rys(c), B = '#dfe3e8'; for (const y of [24, 45, 63, 81]) for (let x = 3; x < (y > 60 ? 84 : 87); x += 3) if (![22, 23, 24, 25, 26, 61, 62, 63, 64, 65].includes(x)) r(B, x * P, y * P + 11, 34, 3); for (const x of [24, 63]) for (let y = 28; y < 78; y += 3) if (y < 41 || y > 48 && y < 59 || y > 66) r(B, x * P + 11, y * P, 3, 34);
  for (const y of [23, 44]) for (let i = 0; i < 6; i++) r(B, 42 * P + 8, y * P + 4 + i * 12, 80, 6);
};
