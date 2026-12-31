// Większe rysunki: smok, dinozaur Pimpuś, gmachy Pałacu, Gospody i Soplicowa oraz wyposażenie nowych sal.
const Z = '#d8ac4a', ZC = '#a47a26', CZ = '#1d1720', LIMA = '#a2cd12';
const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cien = (h, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
const los = (x, y, n = 1) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

// --- Pomoce -------------------------------------------------------------------
const ZNAKI = {
  A: ['010', '101', '111', '101', '101'], C: ['111', '100', '100', '100', '111'], D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'], G: ['111', '100', '101', '101', '111'], I: ['1', '1', '1', '1', '1'],
  K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'], M: ['10001', '11011', '10101', '10001', '10001'], N: ['1001', '1101', '1011', '1001', '1001'], O: ['111', '101', '101', '101', '111'], P: ['111', '101', '111', '100', '100'], R: ['110', '101', '110', '101', '101'],
  S: ['111', '100', '111', '001', '111'], T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], W: ['10101', '10101', '10101', '10101', '01010'], Z: ['111', '001', '010', '100', '111'],
  1: ['01', '11', '01', '01', '01'], 4: ['101', '101', '111', '001', '001'], 9: ['111', '101', '111', '001', '111'], ',': ['0', '0', '0', '1', '1'], ' ': ['00', '00', '00', '00', '00'], '-': ['000', '000', '111', '000', '000']
};
Object.assign(ZNAKI, { H: ['101', '101', '111', '101', '101'], Ę: ['111', '100', '110', '100', '111'], Ś: ZNAKI.S, B: ['110', '101', '110', '101', '110'], J: ['001', '001', '001', '101', '111'], Y: ['101', '101', '010', '010', '010'], Ł: ['100', '110', '100', '100', '111'], Ż: ['111', '001', '010', '100', '111'] });
const szerNapisu = (t, s = 1) => [...t].reduce((a, z) => a + (ZNAKI[z][0].length + 1) * s, -s);
export function napis(r, t, x, y, k, s = 1) {
  for (const z of t) { ZNAKI[z].forEach((l, b) => [...l].forEach((v, a) => { if (v === '1') r(k, x + a * s, y + b * s, s, s); })); if (z === 'Ś' || z === 'Ż') r(k, x + s, y - 2 * s, s, s); if (z === 'Ę') r(k, x + 2 * s, y + 5 * s, s, s); x += (ZNAKI[z][0].length + 1) * s; }
}
export const srodek = (r, t, x, y, k, s = 1) => napis(r, t, x - szerNapisu(t, s) / 2, y, k, s);
export const elipsa = (r, k, x, y, a, b) => { for (let i = -Math.ceil(b); i <= b; i++) { const d = Math.sqrt(Math.max(0, 1 - (i / b) ** 2)) * a; if (d >= .5) r(k, Math.round(x - d), Math.round(y + i), Math.round(d * 2), 1); } };
// Gruba linia przez kolejne punkty [x, y, promień].
const waz = (r, k, pkt) => { for (let i = 0; i < pkt.length - 1; i++) { const [a, b, c] = pkt[i], [d, e, f] = pkt[i + 1], n = Math.ceil(Math.hypot(d - a, e - b)) + 1; for (let j = 0; j <= n; j++) { const q = j / n; elipsa(r, k, a + (d - a) * q, b + (e - b) * q, c + (f - c) * q, c + (f - c) * q); } } };
export const wielokat = (g, k, l) => { g.fillStyle = k; const ys = l.map(p => p[1]); for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const xs = []; l.forEach(([x1, y1], i) => { const [x2, y2] = l[(i + 1) % l.length]; if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1)); }); xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) g.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1); } };
export function obrys(s, lustro) {
  const c = plotno(s.width, s.height), h = c.getContext('2d'), o = plotno(s.width, s.height), q = o.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = CZ; q.fillRect(0, 0, s.width, s.height);
  if (lustro) { h.translate(s.width, 0); h.scale(-1, 1); } for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) h.drawImage(o, x, y); h.drawImage(s, 0, 0); return c;
}
const rys = (g, ox = 0, oy = 0) => (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(ox + x, oy + y, w, h); };

// --- Smok przechadzający się po placu --------------------------------------------
export const SMOK = { w: 190, h: 112 };
const smoki = new Map();
// k: 0 dół, 1 lewo, 2 prawo, 3 góra; f: krok 0 albo 1; ogien: zionięcie.
export function smok(k, f, ogien) {
  const id = `${k}${f}${ogien}`; if (smoki.has(id)) return smoki.get(id);
  const s = plotno(SMOK.w, SMOK.h), g = s.getContext('2d'), r = rys(g), C = '#3c8a55', J = '#5cae70', D = '#2a6440', B = '#e9d68e', S = '#c2512f', SJ = '#dd7a45', R = '#f2e6c4', a = f ? 3 : 0, m = f ? 5 : 0;
  if (k === 1 || k === 2) {
    waz(r, C, [[66, 78, 13], [46, 88, 8], [28, 93, 5], [12, 88, 3], [5, 80, 1.5]]); wielokat(g, S, [[2, 82], [0, 70], [11, 78]]);
    // Dalsze skrzydło i nogi.
    wielokat(g, cien(S, .75), [[92, 60], [70, 20 + m], [52, 34 + m], [58, 48], [66, 62]]);
    for (const [x, d] of [[62, -a], [104, a]]) { waz(r, D, [[x, 82, 7], [x + d, 97, 5], [x + 2 + d, 106, 4]]); r(D, x - 2 + d, 104, 11, 6); }
    elipsa(r, C, 84, 76, 32, 19); elipsa(r, J, 82, 68, 24, 8); elipsa(r, B, 88, 87, 24, 8);
    waz(r, C, [[104, 70, 12], [118, 56, 8], [124, 42, 7], [130, 33, 7]]); waz(r, B, [[113, 74, 6], [124, 58, 4], [130, 44, 3]]);
    // Głowa z rogami.
    waz(r, C, [[130, 30, 9], [144, 34, 6], [152, 36, 5]]); r(J, 126, 22, 14, 4); r(D, 140, 40, 16, 1); r(CZ, 153, 32, 2, 2); r('#f6e27a', 134, 27, 5, 4); r(CZ, 137, 27, 2, 4);
    waz(r, R, [[126, 24, 3], [117, 17, 2], [112, 9, 1]]); waz(r, R, [[131, 22, 3], [124, 13, 2], [121, 4, 1]]); for (const x of [143, 147, 151]) r('#ffffff', x, 41, 2, 3);
    // Grzebień wzdłuż grzbietu.
    for (const [x, y] of [[121, 32], [115, 43], [107, 54], [96, 55], [84, 54], [72, 57], [60, 65], [48, 76], [36, 84]]) wielokat(g, S, [[x - 4, y + 4], [x - 1, y - 6], [x + 5, y + 4]]);
    for (const [x, d] of [[70, a], [112, -a]]) { waz(r, C, [[x, 82, 9], [x + d, 96, 6], [x + 3 + d, 105, 4]]); r(C, x - 2 + d, 104, 14, 6); for (const q of [0, 5, 10]) r(R, x + 1 + q + d, 108, 2, 3); }
    // Bliższe skrzydło porusza się z krokiem.
    wielokat(g, S, [[96, 66], [80, 14 + m], [48, 10 + m], [34, 32 + m], [44, 36 + m], [46, 50 + m], [58, 50], [64, 64], [78, 64]]); wielokat(g, SJ, [[94, 62], [80, 20 + m], [56, 17 + m], [62, 42]]);
    for (const [x, y] of [[48, 11 + m], [36, 32 + m], [48, 49 + m], [66, 62]]) waz(r, C, [[80, 16 + m, 2], [x, y, 1]]); waz(r, C, [[96, 66, 4], [80, 15 + m, 3]]);
    if (ogien) { waz(r, '#e8742c', [[160, 40, 3], [172, 42, 6], [180, 41, 8]]); waz(r, '#f6c84a', [[160, 40, 2], [172, 42, 4], [177, 41, 5]]); r('#fff6cf', 162, 39, 12, 3); }
  } else {
    const x = 95, tyl = k === 3;
    if (!tyl) waz(r, C, [[x, 70, 12], [x + 24, 82, 7], [x + 40, 74, 4], [x + 46, 62, 2]]);
    for (const z of [-1, 1]) { const p = (i, j) => [x + z * i, j]; wielokat(g, S, [p(14, 62), p(30, 16 + m), p(62, 20 + m), p(72, 42 + m), p(58, 44 + m), p(50, 56 + m), p(38, 54 + m), p(24, 68)]); wielokat(g, SJ, [p(18, 58), p(32, 22 + m), p(54, 25 + m), p(40, 46 + m)]); waz(r, C, [[...p(14, 62), 4], [...p(30, 17 + m), 3]]); for (const [i, j] of [[62, 21 + m], [58, 44 + m], [38, 54 + m]]) waz(r, C, [[...p(30, 18 + m), 2], [...p(i, j), 1]]); }
    for (const [d, u] of [[-17, a], [17, -a]]) { waz(r, D, [[x + d, 82, 9], [x + d, 98 + Math.min(0, u), 6]]); r(D, x + d - 8, 100 + Math.min(0, u), 16, 7); for (const q of [-6, -1, 4]) r(R, x + d + q, 105 + Math.min(0, u), 3, 3); }
    elipsa(r, C, x, 76, 25, 22); if (tyl) { for (let i = 0; i < 5; i++) wielokat(g, S, [[x - 5, 58 + i * 9], [x, 48 + i * 9], [x + 5, 58 + i * 9]]); waz(r, C, [[x, 88, 11], [x + 10, 100, 6], [x + 24, 103, 3], [x + 34, 98, 1]]); elipsa(r, J, x - 12, 66, 5, 9); }
    else { elipsa(r, B, x, 80, 15, 18); for (let i = 0; i < 4; i++) r('#cdb870', x - 12, 70 + i * 7, 24, 1); }
    waz(r, C, [[x, 62, 13], [x, 46, 9], [x, 34, 10]]); if (!tyl) waz(r, B, [[x, 62, 7], [x, 50, 4]]);
    for (const z of [-1, 1]) waz(r, R, [[x + z * 7, 26, 3], [x + z * 13, 17, 2], [x + z * 13, 7, 1]]); elipsa(r, C, x, 32, 12, 10);
    if (tyl) for (const y of [26, 35, 44]) wielokat(g, S, [[x - 4, y + 6], [x, y - 4], [x + 4, y + 6]]);
    else { elipsa(r, J, x, 40, 9, 7); for (const z of [-1, 1]) { r('#f6e27a', x + z * 7 - 2, 29, 5, 4); r(CZ, x + z * 7, 29, 1, 4); r(CZ, x + z * 4 - 1, 39, 2, 2); r('#ffffff', x + z * 5 - 1, 44, 2, 3); } r(D, x - 8, 44, 16, 1); }
  }
  const c = obrys(s, k === 1); smoki.set(id, c); return c;
}
// Czerwony długoszyi dinozaur z szyldu Gospody, przodem w lewo.
export function dino() {
  const s = plotno(104, 96), g = s.getContext('2d'), r = rys(g), C = '#a3291f', J = '#c9473a', D = '#7a1a14', B = '#e2a07a';
  waz(r, C, [[76, 58, 12], [90, 66, 7], [98, 76, 4], [100, 86, 2]]); for (const x of [46, 74]) { waz(r, D, [[x, 66, 7], [x + 1, 86, 6]]); r(D, x - 6, 84, 14, 7); }
  elipsa(r, C, 58, 58, 28, 17); elipsa(r, J, 56, 50, 20, 6); elipsa(r, B, 56, 70, 20, 5); waz(r, C, [[36, 54, 11], [24, 42, 8], [20, 26, 6], [22, 14, 5]]); waz(r, B, [[30, 62, 5], [19, 46, 3], [15, 30, 2]]);
  waz(r, C, [[22, 12, 6], [12, 13, 5], [7, 14, 4]]); r(J, 12, 7, 12, 3); r(D, 4, 17, 13, 1); r('#ffffff', 15, 9, 4, 4); r(CZ, 15, 10, 2, 3); r(CZ, 4, 12, 1, 2);
  for (const x of [38, 66]) { waz(r, C, [[x, 66, 8], [x, 86, 6]]); r(C, x - 7, 84, 15, 8); for (const q of [-6, -1, 4]) r(B, x + q, 89, 3, 3); }
  for (const [x, y] of [[48, 54], [58, 60], [68, 52], [78, 60], [40, 48], [25, 34], [22, 22]]) elipsa(r, D, x, y, 3, 2); return obrys(s);
}

// --- Duże przedmioty na kilku polach: [szerokość w polach, wysokość, rysunek] ---------
// Rysunek dostaje rysik, w którym y = 0 to górna krawędź pól; zwraca się też zapas u góry.
export const DUZE = {
  dino: { w: 4, h: 2, gora: 48, maluj: (r, g) => { r('rgba(20,10,25,.3)', 4, 40, 90, 8); g.drawImage(dino(), 0, -46); } },
  altana: { w: 4, h: 3, gora: 60, maluj: r => {
    r('rgba(20,30,15,.3)', -2, 62, 100, 10); r('#b9ae98', 0, 40, 96, 28); r('#d6cebd', 2, 38, 92, 26); for (const x of [6, 30, 60, 84]) { r('#fffaf0', x, -8, 6, 66); r('#cfc5b0', x + 4, -8, 2, 66); }
    for (const x of [12, 66]) { r('#fffaf0', x, 30, 18, 3); for (let i = 0; i < 5; i++) r('#e6dcc6', x + 1 + i * 4, 33, 1, 14); r('#fffaf0', x, 47, 18, 2); } r('#6b4024', 38, 36, 20, 6); r('#8d5a33', 38, 34, 20, 4);
    for (let i = 0; i < 30; i++) r(i % 6 === 5 ? '#24523a' : '#3f7a58', 48 - Math.round(54 - i * 1.75), -8 - i, Math.round(108 - i * 3.5), 1); r(Z, -6, -8, 108, 2); r(Z, 46, -48, 4, 12); r(Z, 44, -44, 8, 3);
    for (const [x, y] of [[4, 2], [32, 6], [58, 0], [86, 8], [30, 20], [62, 24]]) { r('#4f8743', x, y, 9, 6); r('#d9607a', x + 2, y + 1, 3, 3); r('#f0a0b4', x + 6, y + 3, 2, 2); } } },
  fortepian: { w: 3, h: 2, gora: 40, maluj: r => {
    r('rgba(20,10,25,.3)', 0, 42, 72, 6); for (const x of [8, 34, 60]) r('#0c0b0f', x, 28, 4, 17); r('#0c0b0f', 0, 6, 70, 24); r('#2b2933', 2, 6, 66, 16); r('#3f3c4a', 4, 7, 40, 2); for (let i = 0; i < 26; i++) r('#0c0b0f', 14 + i * 2, -26 + Math.round(i * .5), 2, 32 - Math.round(i * .5)); for (let i = 0; i < 22; i++) r('#2b2933', 16 + i * 2, -23 + Math.round(i * .5), 2, 26 - Math.round(i * .5)); r(Z, 18, 1, 40, 2);
    r('#fffaf0', 58, 10, 9, 18); for (let i = 0; i < 6; i++) { r('#0c0b0f', 58, 12 + i * 3, 5, 1); } } }
};

// --- Wyposażenie nowych sal -----------------------------------------------------------
export const NA_SCIANIE = ['lustro', 'greenscreen', 'plakat', 'onair', 'logo', 'szyld', 'woda', 'kwietnik'];
export const NOWE = new Set(['lustro', 'greenscreen', 'plakat', 'onair', 'logo', 'szyld', 'woda', 'kwietnik', 'zywoplot', 'topiary', 'beczka', 'kamera', 'reflektor', 'stoltv', 'stolradio', 'zyrandol']);
export function nowyPrzedmiot(r, o, k, s, sciana) {
  switch (o) {
    case 'lustro': sciana(); r(Z, 0, -14, 16, 18); r('#9fc0cc', 1, -13, 14, 16); r('#d4e8ee', 3, -12, 3, 14); r('#d4e8ee', 8, -12, 1, 14); r(ZC, 5, -16, 6, 2); break;
    case 'greenscreen': sciana(); r('#3fc24a', 0, -15, 16, 31); r('#35ad40', 0, 10, 16, 6); if (s.lewy) r('#2a2d34', 0, -15, 1, 31); r('#2a2d34', 0, -16, 16, 1); break;
    case 'plakat': sciana(); r('#0f1a2c', 1, -13, 14, 17); if (k === 1) { elipsa(r, '#c9473a', 9, -3, 4, 3); r('#c9473a', 4, -10, 2, 8); r('#c9473a', 3, -11, 4, 2); r('#e0b44c', 3, 1, 10, 1); } else { for (let i = 0; i < 5; i++) r(['#a2cd12', '#c8e25a', '#e0b44c', '#e8742c', '#c0392b'][i], 2 + i, -3 - i * 2, 12 - i * 2, 1); r('#fffaf0', 3, 0, 10, 1); r('#fffaf0', 5, 2, 6, 1); } break;
    case 'onair': sciana(); r('#1b1d24', -1, -12, 18, 10); r('#e0302c', 0, -11, 16, 8); r('#ff8a80', 0, -11, 16, 1); napis(r, k === 1 ? 'AIR' : 'ON', k === 1 ? 2 : 4, -9, '#ffffff'); break;
    case 'logo': case 'szyld': sciana(); break;
    case 'woda': r('#4f93b8', 0, 0, 16, 16); r('#6db0cf', (s.x * 5) % 9, 4, 6, 1); r('#6db0cf', (s.x * 7 + 3) % 10, 11, 5, 1); if (s.gora) { r('#8d8578', 0, 0, 16, 3); r('#3f7a9c', 0, 3, 16, 1); } if (s.dol) r('#8d8578', 0, 14, 16, 2); if (s.lewy) r('#8d8578', 0, 0, 2, 16); if (s.prawy) r('#8d8578', 14, 0, 2, 16);
      if (k === 1) { r('#fffaf0', 4, 6, 8, 4); r('#fffaf0', 10, 2, 3, 5); r('#e8a02c', 13, 4, 2, 1); r(CZ, 11, 3, 1, 1); r('#d8d2c4', 5, 7, 5, 1); } if (k === 2) { elipsa(r, '#4f8743', 6, 8, 5, 3); r('#4f93b8', 6, 8, 5, 1); r('#f0a0b4', 5, 5, 3, 3); r('#ffffff', 6, 5, 1, 1); } break;
    case 'kwietnik': r('#5a3d28', 0, 1, 16, 14); if (s.gora) r('#b9ae98', 0, 0, 16, 2); if (s.dol) r('#b9ae98', 0, 14, 16, 2); if (s.lewy) r('#b9ae98', 0, 0, 2, 16); if (s.prawy) r('#b9ae98', 14, 0, 2, 16);
      for (let i = 0; i < 6; i++) { const x = 2 + (i % 3) * 5, y = 3 + Math.floor(i / 3) * 6, z = [['#d43a4c', '#f07a88'], ['#eda22e', '#f8d070'], ['#f6f2ea', '#ffffff'], ['#8a56b8', '#b48adc']][k % 4]; r('#4f8743', x - 1, y + 1, 4, 3); r(z[0], x, y, 3, 3); r(z[1], x, y, 1, 1); } break;
    case 'zywoplot': r('rgba(20,30,15,.3)', 0, 13, 16, 3); r('#2e562b', 0, -8, 16, 22); r('#3a6a35', 0, -10, 16, 18); r('#4f8743', 0, -10, 16, 8); for (let i = 0; i < 5; i++) r('#6ba556', Math.floor(los(s.x, s.y, i) * 14), -9 + Math.floor(los(s.y, s.x, i) * 6), 2, 1); for (let i = 0; i < 4; i++) r('#2e562b', Math.floor(los(s.x, s.y, i + 9) * 14), Math.floor(los(s.y, s.x, i + 9) * 10), 2, 1); break;
    case 'topiary': r('rgba(20,30,15,.3)', 1, 12, 14, 4); r('#b9ae98', 3, 8, 10, 7); r('#d6cebd', 3, 8, 10, 2); r('#5c3b22', 7, 0, 2, 9); if (k === 1) { for (let i = 0; i < 24; i++) { const d = Math.round(1 + i * .28); r('#3a6a35', 8 - d, -22 + i, d * 2, 1); r('#4f8743', 8 - d, -22 + i, d, 1); } } else for (const [y, a] of [[-1, 6], [-10, 5], [-18, 3]]) { elipsa(r, '#3a6a35', 8, y, a, a - 1); elipsa(r, '#4f8743', 7, y - 1, a - 2, a - 2); } break;
    case 'beczka': r('rgba(20,10,25,.25)', 0, 12, 16, 4); r('#6b4024', 1, -6, 14, 20); r('#8d5a33', 2, -7, 12, 21); for (const x of [5, 9]) r('#6b4024', x, -7, 1, 21); r('#5b6472', 1, -3, 14, 2); r('#5b6472', 1, 8, 14, 2); r('#a87646', 3, -8, 10, 2); r(Z, 7, 3, 2, 3); break;
    case 'kamera': r('rgba(20,10,25,.25)', 1, 12, 14, 4); r('#2a2d34', 7, -2, 2, 13); r('#2a2d34', 3, 11, 10, 2); r('#2a2d34', 2, 13, 2, 2); r('#2a2d34', 12, 13, 2, 2); r('#3f4450', 2, -12, 12, 10); r('#5c6880', 2, -12, 12, 2); r('#16181d', 5, -17, 6, 5); r('#6f9cb8', 6, -17, 4, 1); r('#e0302c', 3, -9, 2, 2); r(LIMA, 6, -7, 6, 2); break;
    case 'reflektor': r('rgba(20,10,25,.25)', 2, 12, 12, 4); r('#2a2d34', 7, -20, 2, 32); r('#2a2d34', 3, 12, 10, 2); r('#2a2d34', 2, -30, 12, 11); r('#fff6cf', 3, -28, 10, 7); r('#ffffff', 5, -27, 5, 3); break;
    case 'stoltv': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#1f222a', 0, 0, 16, 14); r('#323743', 0, -4, 16, 6); r('#4a5162', 0, -4, 16, 1); r(LIMA, 0, 3, 16, 2); r('#2c313c', 2, 7, 12, 5); if (s.x % 2) r('#fffaf0', 5, -3, 6, 3); else { r('#9ecbe0', 11, -7, 2, 4); } break;
    case 'stolradio': if (!s.dol) { r('#323743', 0, -2, 16, 19); break; } r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#1f222a', 0, 0, 16, 14); r('#323743', 0, -2, 16, 11); r(LIMA, 0, 9, 16, 1); if (s.x % 2 === 0) { r(CZ, 7, -10, 2, 10); r('#5c6880', 5, -16, 6, 7); r('#8a93a4', 5, -14, 6, 1); r('#8a93a4', 5, -12, 6, 1); r('#e0302c', 7, -9, 2, 1); } else r('#fffaf0', 4, 0, 7, 5); break;
    case 'zyrandol': r(ZC, 7, -38, 2, 14); r(Z, 0, -20, 16, 3); r(Z, 3, -25, 10, 2); r(ZC, 6, -26, 4, 12); for (const x of [0, 4, 10, 14]) { r('#fffaf0', x, -25, 2, 5); r('#ffb84a', x, -28, 2, 3); } for (const x of [2, 7, 12]) { r('#cfeaf5', x, -17, 2, 3); r('#ffffff', x, -17, 1, 1); } break;
  }
}
// Muzyk orkiestry: instrument rysowany na gotowej postaci (płótno postaci, stopy na dole).
export function instrument(g, k) {
  const r = rys(g, 9, 12), D = '#8d4a24', J = '#c47a3c';
  if (k === 0) { elipsa(r, D, 11, 15, 4, 3); elipsa(r, J, 11, 14, 3, 2); r(D, 1, 13, 7, 1); r('#fffaf0', 7, 9, 1, 10); }
  if (k === 1) { elipsa(r, D, 8, 17, 5, 6); elipsa(r, J, 7, 16, 3, 4); r('#4a2b17', 7, 2, 2, 11); r('#fffaf0', 2, 17, 13, 1); }
  if (k === 2) { r('#f0c64a', 6, 11, 11, 2); r('#f0c64a', 16, 9, 3, 6); r('#d8ac4a', 8, 13, 5, 2); }
  if (k === 3) { elipsa(r, D, 7, 16, 5, 4); elipsa(r, J, 7, 16, 4, 3); r(CZ, 6, 15, 2, 2); r('#4a2b17', 11, 11, 7, 2); }
}

// --- Gmachy ---------------------------------------------------------------------------
// Rysik w siatce 16 × 16 na pole. px rysuje w pikselach obrazu (24 na pole), dla napisów.
export function gmach(r, k, herby, obraz, px) {
  if (k === 'palac') {
    // Pałac Krula: 28 × 9 pól. Dwa skrzydła, środkowy korpus z tarasem i osiem wież.
    const S = '#c9a48f', SJ = '#dbb9a5', SC = '#a9826f', D = '#3f4a66', DJ = '#55638a';
    const okno = (x, y, h, w = 9) => { r('#8a6654', x - 1, y - 1, w + 2, h + 2); r('#39324a', x, y, w, h); r('#ffe08a', x + 1, y + 1, 3, h - 2); r('#ffe08a', x + w - 4, y + 1, 3, h - 2); r(SJ, x - 2, y + h + 1, w + 4, 2); };
    const wieza = (x, y, w, d) => { r('#b98f7b', x, y, w, 138 - y); r('#d3ae9a', x + 2, y, 6, 138 - y); r(SC, x + w - 3, y, 3, 138 - y); r(SJ, x - 2, y, w + 4, 4); for (let i = 0; i < d; i++) { const q = (w + 8) * (1 - i / d); r(i % 5 === 4 ? DJ : D, x + w / 2 - q / 2, y - 1 - i, q, 1.3); } r(Z, x + w / 2 - 1, y - d - 8, 2, 9); r('#d4252f', x + w / 2 + 1, y - d - 8, 5, 3); r('#eda22e', x + w / 2 + 1, y - d - 5, 5, 3); for (let b = y + 14; b < 118; b += 30) { r('#39324a', x + w / 2 - 4, b, 8, 13); r('#39324a', x + w / 2 - 2, b - 2, 4, 2); r('#ffe08a', x + w / 2 - 3, b + 1, 6, 11); } };
    r('#6f6872', 0, 137, 448, 7); r('#8d8592', 0, 137, 448, 1); r(S, 10, 60, 428, 77); r(SJ, 10, 60, 428, 3); r(SC, 10, 128, 428, 9); for (const y of [84, 108]) r(SJ, 10, y, 428, 2);
    r(D, 4, 44, 440, 17); r(DJ, 4, 44, 440, 2); r(Z, 4, 60, 440, 1); for (const a of [40, 64, 118, 300, 356, 380]) { r(SJ, a, 40, 14, 16); r(D, a - 2, 36, 18, 5); r('#39324a', a + 4, 44, 6, 9); r('#ffe08a', a + 5, 45, 4, 7); }
    for (const a of [34, 52, 70, 108, 126, 304, 322, 360, 378, 396]) { okno(a, 66, 13); okno(a, 90, 13); okno(a, 113, 14); }
    for (const [x, y, w, d] of [[86, 34, 18, 26], [340, 34, 18, 26], [0, 26, 26, 34], [422, 26, 26, 34]]) wieza(x, y, w, d);
    // Korpus środkowy.
    r(SJ, 150, 26, 148, 111); r('#e8cbb8', 150, 26, 148, 3); r(SC, 150, 130, 148, 7); r(Z, 148, 24, 152, 2); for (let i = 0; i < 20; i++) r(i > 2 && i < 16 ? S : D, 150 + i * 3.7, 23 - i, 148 - i * 7.4, 1.2); for (let i = 0; i < 20; i++) { r(DJ, 147 + i * 3.7, 23 - i, 6, 1.4); r(DJ, 295 - i * 3.7, 23 - i, 6, 1.4); }
    wieza(138, 10, 22, 32); wieza(288, 10, 22, 32); for (const a of [168, 184, 254, 270]) { okno(a, 36, 16); okno(a, 64, 17); okno(a, 106, 18); }
    for (const a of [164, 182, 200, 240, 258, 276]) { r('#fffaf0', a, 92, 8, 45); r('#cfc5b0', a + 5, 92, 3, 45); r('#efe8d8', a - 2, 89, 12, 3); }
    // Taras z balustradą, a nad nim herb i chorągwie.
    r('#efe8d8', 158, 84, 132, 4); r('#cfc5b0', 158, 88, 132, 2); for (let i = 0; i < 26; i++) r('#fffaf0', 160 + i * 5, 77, 2, 7); r('#fffaf0', 158, 75, 132, 2);
    r('#39324a', 206, 52, 36, 24); r('#ffe08a', 208, 54, 15, 22); r('#ffe08a', 225, 54, 15, 22); r('#8a6654', 223, 52, 2, 24); r('#8a6654', 206, 62, 36, 1);
    for (const a of [198, 240]) { r('#9e2338', a, 28, 10, 34); r('#e0b44c', a + 5, 29, 5, 33); r(Z, a, 28, 10, 1); } if (herby.korona?.width) obraz(herby.korona, 209, 22, 30, 31);
    // Szerokie schody i brama.
    for (const [i, a] of [[0, 196], [1, 192], [2, 188]]) r(['#b9b0a2', '#cfc5b0', '#e0d8c8'][i], a, 138 + i * 2, 448 - a * 2, 2); r(Z, 200, 98, 48, 2);
    return [112, 48];
  }
  if (k === 'gospoda') {
    // Gospoda Dinozaur Pimpuś, 18 × 6 pól: z tyłu dwór z podcieniami i wieżyczką, z przodu dom z czerwonymi okiennicami i wiata.
    const T = '#c08a48', TJ = '#d9a660', G = '#4a4650', GJ = '#625d6a';
    r('#efe8d8', 20, 4, 262, 60); r(T, 14, -12, 274, 17); r(TJ, 14, -12, 274, 2); for (let i = 0; i < 34; i++) r('#a87436', 16 + i * 8, -10, 1, 14); for (let i = 0; i < 14; i++) { const x = 28 + i * 18; r('#d8c49a', x, 14, 12, 30); r('#8a5a3a', x + 2, 18, 8, 26); r('#5a3a2a', x + 2, 18, 8, 4); r('#efe8d8', x + 2, 16, 8, 2); }
    r('#efe8d8', 132, -34, 40, 24); r('#d8c49a', 132, -12, 40, 3); elipsa(r, '#5a4a4a', 152, -22, 5, 5); for (let i = 0; i < 24; i++) r(i % 6 === 5 ? TJ : T, 152 - (26 - i), -35 - i, 52 - i * 2, 1.2); r('#5a4a4a', 151, -66, 2, 8);
    r('#ddd6c8', 154, 60, 20, 30); r('#7d766a', 156, 88, 16, 8);
    // Dom.
    r('#7d766a', 4, 90, 160, 6); r('#f6f2ea', 8, 44, 148, 46); r('#ddd6c8', 8, 84, 148, 6); for (let i = 0; i < 40; i++) r(i % 7 === 6 ? GJ : G, 2 + i * .55, 47 - i, 162 - i * 1.1, 1.3); r(GJ, 24, 8, 118, 2); r('#5a4a4a', 118, -4, 9, 14); r('#7a6a6a', 117, -5, 11, 3);
    for (let i = 0; i < 36; i++) r('#f6f2ea', 44 + i * 1.02, 46 - i, 74 - i * 2.04, 1.3); for (let i = 0; i < 38; i++) { r(G, 39 + i, 48 - i, 5, 2.4); r(G, 118 - i, 48 - i, 5, 2.4); } r('#8a1f22', 60, 40, 42, 2); r('#8a1f22', 80, 14, 2, 26); r('#8a1f22', 71, 26, 20, 2);
    for (const [x, y] of [[14, 56], [32, 56], [110, 56], [130, 56], [72, 29], [84, 29]]) { r('#b3262a', x - 3, y, 3, 14); r('#b3262a', x + 9, y, 3, 14); r('#3a3440', x, y, 9, 14); r('#ffe08a', x + 1, y + 1, 3, 12); r('#ffe08a', x + 5, y + 1, 3, 12); r('#4f8743', x - 2, y + 14, 13, 3); r('#d43a4c', x, y + 13, 2, 2); r('#f07a88', x + 6, y + 13, 2, 2); }
    // Wiata z drewnianymi słupami.
    r('#8d8578', 168, 88, 112, 8); r('#a99e8c', 172, 50, 104, 38); r('#6b5a48', 172, 50, 104, 12); for (const x of [180, 206, 232, 258]) { r('#8d5a33', x, 72, 16, 3); r('#6b4024', x + 2, 75, 2, 10); r('#6b4024', x + 12, 75, 2, 10); r('#ffe08a', x + 6, 58, 4, 5); } for (const x of [170, 196, 222, 248, 272]) { r('#e8e0cc', x, 44, 6, 50); r('#c9bfa6', x + 4, 44, 2, 50); }
    for (let i = 0; i < 34; i++) r(i % 7 === 6 ? GJ : G, 162 + i * 1.75, 47 - i, 124 - i * 3.5, 1.4); r(GJ, 162, 46, 124, 2); for (let i = 0; i < 20; i++) r('#c9a478', 200 + i * 1.2, 44 - i, 48 - i * 2.4, 1.3); r('#8d5a33', 223, 24, 2, 21);
    // Szyld z czerwonymi literami.
    const p = (kk, x, y, w, h) => px(kk, x, y, w, h); p('#3a2a1e', 128, -28, 176, 42); p('#f6e9c8', 131, -25, 170, 36); p(Z, 131, -25, 170, 1); p(Z, 131, 10, 170, 1); srodek(p, 'GOSPODA', 216, -21, '#d11f1f', 2); srodek(p, 'DINOZAUR PIMPUŚ', 216, -3, '#d11f1f', 2);
    return [-32, 0];
  }
  // Soplicowo Media Company, 16 × 6 pól: ciemne szkło, limonkowe pasy, logo, ekran Aurory i maszt.
  r('#2a2d34', 0, 90, 256, 6); r('#22252d', 6, 14, 244, 76); r('#343945', 6, 14, 244, 3); r(LIMA, 6, 20, 244, 2);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) for (const a of [12, 162]) { if (j < 2 && a === 162) continue; const w = los(i, j, a) > .55; r(w ? '#e8eec0' : '#3a4a5c', a + i * 9, 27 + j * 15, 7, 11); r(w ? '#ffffff' : '#5b7486', a + i * 9, 27 + j * 15, 3, 4); }
  r('#1a1c22', 92, 4, 72, 86); r('#343945', 92, 4, 72, 2); r(LIMA, 92, 4, 2, 86); r(LIMA, 162, 4, 2, 86); r('#212121', 97, 12, 62, 34); if (herby.soplicowo?.width) obraz(herby.soplicowo, 99, 15, 58, 28);
  // Ekran w barwach Korony z napisem TVKORONA.
  r('#0c0f16', 166, 24, 80, 32); for (let i = 0; i < 9; i++) r(['#a3242e', '#b52b36', '#c0392b', '#c9473a', '#d8622e', '#e08a2c', '#e0a43a', '#e0b44c', '#f0c64a'][i], 168, 26 + i * 3, 76, 3); srodek((kk, x, y, w, h) => px(kk, x, y, w, h), 'TVKORONA', 309, 58, '#1d1720', 2); r('#e0302c', 170, 27, 3, 3);
  // Maszt, talerze i częstotliwość radia.
  r('#8a93a4', 40, -52, 3, 66); for (let i = 0; i < 6; i++) { const w = 4 + i * 3; r('#8a93a4', 41.5 - w / 2, -40 + i * 9, w, 1); } r('#8a93a4', 32, -4, 1, 18); r('#8a93a4', 50, -4, 1, 18); r('#e0302c', 39, -56, 5, 5); for (const x of [72, 206]) { r('#5c6880', x + 5, 4, 2, 10); elipsa(r, '#c3ccd6', x + 5, -1, 8, 6); elipsa(r, '#e6ebf0', x + 4, -2, 5, 4); r('#5c6880', x + 10, -6, 5, 1); }
  napis((kk, x, y, w, h) => px(kk, x, y, w, h), '91,4 FM', 167, 75, LIMA, 2);
  return [16, 0];
}
