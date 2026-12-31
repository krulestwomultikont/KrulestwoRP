// Rysunki wojskowe: maszyny widziane z góry, pojazdy z boku, gmachy bazy, pokład helicarriera, niebo oraz obraz podróży.
import { POKOJE } from './mapy.js';
import { POJAZDY, MASZYNY, WIRNIKI, WSIADANIE, POKLAD, PAS2 } from './kefo.js';
import { elipsa, wielokat, obrys, srodek } from './rysunki.js';
const P = 24, Z = '#d8ac4a', CZ = '#1d1720', CZER = '#c02a3e';
const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const los = (x, y, n = 1) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
const rys = (g, ox = 0, oy = 0) => (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(ox + x, oy + y, w, h); };
const elip = (g, k, x, y, a, b = a) => elipsa(rys(g), k, x, y, a, b);
const wygladz = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);

// --- Maszyny widziane z góry, dziobem w górę --------------------------------------
// Połowa obrysu wystarcza: druga jest lustrzanym odbiciem względem osi s.
const sym = (g, k, s, l) => wielokat(g, k, [...l.map(([a, b]) => [s + a, b]), ...[...l].reverse().map(([a, b]) => [s - a, b])]);
const oba = (r, k, s, a, y, w, h) => { r(k, s + a, y, w, h); r(k, s - a - w, y, w, h); };
const znak = (r, x, y) => { r('#c02a3e', x - 4, y - 4, 4, 8); r('#e0b44c', x, y - 4, 4, 8); r('#f6f2ea', x - 1, y - 1, 2, 2); };
const RYSUNKI = {
  mysliwiec(g) {
    const r = rys(g), s = 60, B = '#66717e', J = '#7d8996', C = '#525c68';
    sym(g, C, s, [[0, 4], [3, 14], [7, 34], [12, 46], [52, 92], [53, 104], [24, 108], [26, 114], [42, 128], [42, 135], [18, 138], [10, 131], [0, 134]]);
    sym(g, B, s, [[0, 5], [3, 16], [6, 36], [11, 50], [48, 92], [48, 98], [20, 102], [18, 126], [0, 130]]); sym(g, J, s, [[0, 8], [2, 18], [5, 38], [8, 52], [8, 118], [0, 124]]);
    for (const m of [1, -1]) { wielokat(g, C, [[s + 14 * m, 70], [s + 44 * m, 95], [s + 14 * m, 97]].map(([a, b]) => [a, b])); wielokat(g, '#8b97a4', [[s + 13 * m, 108], [s + 20 * m, 112], [s + 22 * m, 128], [s + 16 * m, 124]]); }
    sym(g, '#11202e', s, [[0, 24], [3, 30], [4, 42], [2, 50], [0, 52]]); r('#5f8fb0', 58, 29, 2, 12); oba(r, '#2a3038', s, 10, 52, 4, 9); oba(r, '#2a3038', s, 2, 126, 8, 9); oba(r, '#e08a3a', s, 4, 131, 4, 2); oba(r, '#48525e', s, 26, 78, 2, 18); oba(r, '#dfe6ee', s, 42, 86, 2, 8);
    znak(r, 28, 96); znak(r, 92, 96); r('#e0483c', 7, 99, 2, 2); r('#5fd08a', 111, 99, 2, 2);
  },
  bombowiec(g) {
    const r = rys(g), s = 132, B = '#434b57', J = '#535d6a', C = '#333a44';
    sym(g, C, s, [[0, 3], [10, 14], [126, 88], [128, 96], [100, 108], [72, 92], [46, 116], [24, 98], [0, 118]]); sym(g, B, s, [[0, 5], [9, 16], [120, 88], [98, 102], [72, 86], [46, 109], [23, 92], [0, 111]]); sym(g, J, s, [[0, 8], [8, 20], [18, 60], [14, 84], [0, 98]]);
    sym(g, '#11202e', s, [[0, 16], [6, 22], [8, 30], [3, 28], [0, 27]]); r('#5f8fb0', 129, 20, 2, 4); for (const a of [24, 40]) { oba(r, '#252b33', s, a, 38 + (a - 24) / 2, 10, 7); oba(r, '#5d6875', s, a, 37 + (a - 24) / 2, 10, 1); oba(r, C, s, a + 1, 46 + (a - 24) / 2, 8, 26); }
    for (let i = 0; i < 5; i++) oba(r, C, s, 52 + i * 13, 52 + i * 8, 1, 30 - i * 3); znak(r, 60, 74); znak(r, 204, 74); r('#e0483c', 6, 93, 3, 2); r('#5fd08a', 255, 93, 3, 2);
  },
  smiglowiec(g) {
    const r = rys(g), s = 60, B = '#4f5d4c', J = '#63735e', C = '#3b463a';
    oba(r, C, s, 6, 52, 26, 8); oba(r, '#2a3038', s, 22, 40, 6, 26); oba(r, '#7d8996', s, 23, 38, 4, 4); sym(g, C, s, [[0, 10], [9, 20], [14, 40], [13, 82], [6, 96], [4, 150], [0, 156]]); sym(g, B, s, [[0, 12], [8, 22], [12, 42], [11, 80], [5, 92], [3, 148], [0, 152]]); sym(g, J, s, [[0, 44], [6, 48], [6, 84], [0, 92]]);
    sym(g, '#11202e', s, [[0, 15], [6, 23], [8, 36], [0, 40]]); r('#5f8fb0', 55, 24, 3, 9); r(B, 59, 14, 2, 26); oba(r, '#2a3038', s, 7, 60, 5, 16); oba(r, C, s, 3, 138, 17, 6); r('#8b97a4', 66, 146, 2, 18); r(CZ, 57, 3, 6, 9); r('#7d8996', 58, 0, 4, 5); znak(r, 60, 106);
  },
  transportowiecLot(g) { RYSUNKI.transportowiec(g, true); },
  transportowiec(g, wLocie) {
    const r = rys(g), s = 156, B = '#7b8794', J = '#929eab', C = '#5f6a76';
    sym(g, C, s, [[0, 4], [12, 12], [20, 32], [22, 88], [152, 112], [154, 130], [148, 134], [24, 150], [23, 210], [64, 226], [66, 240], [22, 244], [20, 262], [0, 264]]); sym(g, B, s, [[0, 6], [10, 14], [18, 34], [20, 92], [148, 115], [148, 127], [21, 143], [20, 214], [60, 229], [60, 236], [18, 239], [0, 262]]);
    sym(g, J, s, [[0, 10], [8, 18], [12, 40], [12, 236], [0, 250]]); sym(g, '#11202e', s, [[0, 14], [9, 20], [12, 29], [0, 25]]); r('#5f8fb0', 148, 19, 5, 3);
    for (const a of [48, 92]) { oba(r, CZ, s, a - 1, 84 + (a - 48) / 5, 18, 38); oba(r, '#aeb7c2', s, a, 85 + (a - 48) / 5, 16, 34); oba(r, '#cfd6e0', s, a + 2, 85 + (a - 48) / 5, 4, 34); oba(r, '#2a3038', s, a + 1, 85 + (a - 48) / 5, 14, 5); }
    r(C, 154, 196, 4, 60); r('#aeb7c2', 155, 196, 2, 58); oba(r, C, s, 30, 132, 90, 1); znak(r, 60, 122); znak(r, 252, 122); r('#e0483c', 5, 122, 3, 3); r('#5fd08a', 304, 122, 3, 3);
    // Opuszczona rampa z tyłu, tylko na postoju.
    if (wLocie) return;
    r(CZ, 143, 256, 26, 52); r('#3a414b', 145, 256, 22, 50); for (let i = 0; i < 7; i++) r('#59636f', 145, 260 + i * 7, 22, 2); r(Z, 143, 256, 2, 52); r(Z, 167, 256, 2, 52);
  }
};
const sprajty = {};
export function maszyna(co) { if (sprajty[co]) return sprajty[co]; const u = MASZYNY[co.replace('Lot', '')], [w, h] = [u[0].length * P, u.length * P], q = plotno(w, h); RYSUNKI[co](q.getContext('2d')); return sprajty[co] = obrys(q); }
const cienie = {};
function cienMaszyny(co) { if (cienie[co]) return cienie[co]; const s = maszyna(co), q = plotno(s.width, s.height), g = q.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(12,10,24,.34)'; g.fillRect(0, 0, q.width, q.height); return cienie[co] = q; }
// Wirnik helikoptera: stojący na postoju, wirujący w locie.
function smiglo(g, x, y, R, kat, szybki) {
  if (szybki) { g.save(); g.globalAlpha = .2; elip(g, '#dfe6ee', x, y, R); g.restore(); } g.fillStyle = '#23272e'; for (let i = 0; i < 4; i++) { const a = kat + i * Math.PI / 2; for (let d = 4; d < R; d++) g.fillRect(Math.round(x + Math.cos(a) * d) - 1, Math.round(y + Math.sin(a) * d) - 1, 3, 3); } elip(g, '#8b97a4', x, y, 4);
}

// --- Pojazdy widziane z boku, przodem w prawo ------------------------------------------
const kolo = (r, x, y, obrot) => { r('#0c0b0f', x - 6, y - 5, 13, 11); r('#0c0b0f', x - 5, y - 6, 11, 13); r('#4a5140', x - 3, y - 3, 7, 7); r('#8b937a', x - (obrot ? 1 : 3), y - (obrot ? 3 : 1), obrot ? 3 : 7, obrot ? 7 : 3); r('#23262a', x, y, 1, 1); };
const WOZY = {
  transporter(r, f) {
    const B = '#5f6b4c', J = '#74815d', C = '#474f39'; r('rgba(20,10,25,.3)', 4, 42, 112, 5);
    r(C, 8, 20, 104, 16); r(B, 6, 14, 100, 16); r(J, 8, 14, 96, 2); r(B, 104, 18, 8, 10); r(B, 110, 21, 6, 8); r(C, 6, 28, 110, 3); r('#1f2a30', 92, 16, 9, 5); r('#6f9cb8', 93, 16, 4, 2); r('#1f2a30', 78, 17, 7, 4);
    r(C, 40, 6, 28, 9); r(B, 42, 5, 24, 8); r(J, 42, 5, 24, 2); r('#2f333b', 66, 7, 26, 3); r('#2f333b', 90, 6, 5, 5); r('#8b937a', 48, 2, 6, 3); r('#3a4030', 18, 4, 1, 11); r(CZER, 19, 4, 7, 3); r('#e0b44c', 19, 7, 7, 3);
    for (const x of [14, 30, 54]) r(C, x, 18, 12, 7); r('#f0e4b8', 50, 20, 1, 1); r('#fff2b0', 113, 23, 3, 3); r('#e0483c', 5, 20, 2, 4); srodek(r, 'KEFO', 48, 19, '#e8e2cc', 1); for (const x of [18, 42, 74, 98]) kolo(r, x, 36, f);
  },
  mrap(r, f) {
    const B = '#66715a', J = '#7c886c', C = '#4a523f'; r('rgba(20,10,25,.3)', 3, 42, 90, 5);
    r(C, 4, 26, 88, 8); r(B, 4, 8, 58, 22); r(J, 5, 8, 56, 2); r(B, 60, 12, 12, 18); r(B, 70, 20, 22, 11); r(J, 70, 20, 21, 2); for (const x of [10, 24, 38]) { r('#1f2a30', x, 12, 10, 7); r('#6f9cb8', x + 1, 12, 4, 2); } r('#1f2a30', 54, 12, 14, 8); r('#6f9cb8', 58, 13, 5, 2);
    r(C, 26, 3, 14, 5); r('#2f333b', 38, 4, 18, 2); r('#2f333b', 29, 0, 6, 4); r('#fff2b0', 90, 23, 3, 4); r('#e0483c', 3, 20, 2, 4); r('#2f333b', 88, 30, 6, 3); srodek(r, 'KEFO', 24, 22, '#e8e2cc', 1); r('#3a8fe0', 12, 5, 5, 3); r('#a8d4ff', 13, 5, 2, 1); for (const x of [19, 75]) kolo(r, x, 36, f);
  },
  czolg(r) {
    const B = '#5c6549', J = '#727d5b', C = '#434a36'; r('rgba(20,10,25,.3)', 4, 42, 110, 5); r('#23262a', 6, 28, 104, 14); r('#0c0b0f', 9, 26, 98, 2); for (let i = 0; i < 7; i++) { const x = 16 + i * 14; r('#4a5140', x - 5, 31, 10, 9); r('#8b937a', x - 2, 34, 4, 3); }
    r(B, 8, 18, 100, 11); r(J, 10, 18, 94, 2); r(C, 8, 26, 100, 2); r(C, 32, 7, 48, 12); r(B, 34, 6, 44, 11); r(J, 34, 6, 44, 2); r('#2f333b', 78, 9, 40, 4); r('#4a5140', 94, 8, 8, 6); r(C, 44, 2, 12, 5); srodek(r, 'KEFO', 56, 10, '#e8e2cc', 1);
  },
  cysterna(r, f) {
    r('rgba(20,10,25,.3)', 4, 42, 112, 5); r('#3a4030', 6, 28, 106, 6); r('#8b937a', 6, 10, 74, 18); r('#a5ad92', 8, 10, 70, 4); r('#6f7760', 8, 24, 70, 4); for (const x of [24, 44, 62]) r('#6f7760', x, 10, 1, 18); r(CZER, 34, 16, 18, 5); srodek(r, 'KEFO', 43, 16, '#ffffff', 1);
    r('#5f6b4c', 84, 12, 24, 18); r('#74815d', 84, 12, 24, 2); r('#1f2a30', 94, 15, 13, 7); r('#6f9cb8', 98, 15, 5, 2); r('#5f6b4c', 106, 20, 7, 11); r('#fff2b0', 111, 24, 3, 3); for (const x of [18, 34, 72, 98]) kolo(r, x, 36, f);
  }
};
const bok = {};
// Obraz ma 48 punktów wysokości, koła kończą się na 42. Napisy na odbitych pojazdach mają zostać czytelne.
export function pojazdBok(co, k, f = 0) {
  const id = co + k + f; if (bok[id]) return bok[id]; const w = POJAZDY[co] * P, q = plotno(w, 48), g = q.getContext('2d'), G = ['transporter', 'mrap', 'czolg', 'cysterna'].includes(co) && k === 1;
  if (k === 1) { g.translate(w, 0); g.scale(-1, 1); } const r0 = rys(g); let r = r0; if (G) r = (kol, x, y, a, b) => { if (kol !== '#e8e2cc' && kol !== '#ffffff') r0(kol, x, y, a, b); };
  WOZY[co](r, f); if (G) { g.setTransform(1, 0, 0, 1, 0, 0); const [x, y, kol] = { transporter: [48, 19, '#e8e2cc'], mrap: [24, 22, '#e8e2cc'], czolg: [56, 10, '#e8e2cc'], cysterna: [43, 16, '#ffffff'] }[co]; srodek(rys(g), 'KEFO', w - x, y, kol, 1); } return bok[id] = q;
}

// --- Przedmioty -------------------------------------------------------------------
export const WOJSKOWE = new Set(['plot', 'lampa', 'skrzynia', 'szlaban', 'holo', 'iluminator', 'blok']);
export function przedmiotWojskowy(r, o, k, s, sciana) {
  switch (o) {
    case 'plot': if (k === 1) { r('rgba(20,10,25,.2)', 6, 12, 8, 4); r('#5b6472', 7, -16, 2, 32); r('#8b97a4', 7, -16, 1, 32); if (s.y % 2) r('#aeb7c2', 5, -18, 6, 2); } else { r('rgba(20,10,25,.2)', 0, 13, 16, 3); for (let i = 0; i < 4; i++) { r('#8b97a4', i * 4, -10, 1, 22); r('rgba(139,151,164,.55)', 0, -8 + i * 5, 16, 1); } r('#5b6472', 0, -12, 16, 2); if (s.x % 4 === 0) r('#5b6472', 0, -16, 2, 30); r('#aeb7c2', 1, -15, 14, 1); } break;
    case 'lampa': r('rgba(20,10,25,.25)', 3, 12, 10, 3); r('#4a5362', 7, -20, 2, 33); r('#6a7586', 7, -20, 1, 33); r('#2c313c', 5, 11, 6, 3); r('#2c313c', 1, -27, 14, 6); r('#f4f8ff', 2, -26, 5, 4); r('#f4f8ff', 9, -26, 5, 4); break;
    case 'skrzynia': { const [a, b, d] = [['#5f6b4c', '#74815d', '#474f39'], ['#6b7480', '#8b97a4', '#4a5362'], ['#8a6a3c', '#a8854e', '#5f4726']][k]; r('rgba(20,10,25,.25)', 0, 13, 16, 3); r(d, 0, -5, 16, 19); r(a, 1, 1, 14, 12); r(b, 1, -4, 14, 5); r(d, 1, 6, 14, 1); r(Z, 6, 4, 4, 3); break; }
    case 'szlaban': r('#4a5362', 6, 4, 4, 10); r('#f6f2ea', 6, -4, 4, 8); break;
    case 'holo': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#232936', 0, 0, 16, 14); r('#39435a', 0, -2, 16, 12); r('#0f2a3c', 1, -1, 14, 10); for (let i = 0; i < 3; i++) { r('#2f86a8', 0, 1 + i * 3, 16, 1); r('#2f86a8', 3 + i * 5, -1, 1, 10); } { const h = Math.floor(los(s.x, s.y) * 9); r('rgba(120,225,255,.75)', 4, 4 - h, 3, h + 2); r('rgba(120,225,255,.5)', 9, 6 - h / 2, 3, h / 2 + 1); if ((s.x + s.y) % 3 === 0) r('#ff7a6a', 12, -3, 2, 2); } break;
    case 'iluminator': sciana(); r('#232936', 0, -15, 16, 19); r('#4f9ccc', 0, -13, 16, 14); r('#7fbfe2', 0, -13, 16, 5); r('#e8f3f8', (s.x * 7) % 11, -3, 7, 3); r('#d3e6ef', (s.x * 5 + 3) % 10, -7, 5, 2); r('#e8f3f8', 0, -1, 16, 2); if (s.x % 3 === 0) r('#39435a', 0, -15, 2, 19); r('#8b97a4', 0, -15, 16, 1); r('#8b97a4', 0, 3, 16, 1); break;
  }
}
export function podlogaWojskowa(r, f, x, y, inna) {
  const l = los(x, y);
  switch (f) {
    case 'asfalt': r(l > .5 ? '#4b4e56' : '#4e5159', 0, 0, 16, 16); r('#5a5d66', Math.floor(l * 13), Math.floor(los(y, x) * 14), 2, 1); r('#41444b', Math.floor(los(x, y, 4) * 13), Math.floor(l * 14), 2, 1); if (inna(0, -1)) r('#c9ccd2', 0, 1, 16, 1); if (inna(0, 1)) r('#c9ccd2', 0, 14, 16, 1); return true;
    case 'beton': r(l > .5 ? '#9a9da0' : '#9da0a3', 0, 0, 16, 16); if (x % 3 === 0) r('#888b8f', 0, 0, 1, 16); if (y % 3 === 0) r('#888b8f', 0, 0, 16, 1); if (l > .9) r('#85888c', 4, 6, 6, 3); return true;
    case 'pas': r(l > .5 ? '#3b3e45' : '#3e4148', 0, 0, 16, 16); if (inna(0, -1)) r('#eef1f4', 0, 1, 16, 1); if (inna(0, 1)) r('#eef1f4', 0, 14, 16, 1); if (l > .86) r('#33363c', 0, 5, 16, 1); return true;
    case 'poklad': r((x + y) % 2 ? '#5a626d' : '#5d6570', 0, 0, 16, 16); r('#505862', 0, 0, 16, 1); r('#505862', 0, 0, 1, 16); r('#6b7480', 3, 3, 1, 1); r('#6b7480', 12, 12, 1, 1); return true;
    case 'pokladpas': r(l > .5 ? '#43484f' : '#454a52', 0, 0, 16, 16); if (inna(0, -1)) r('#f0c64a', 0, 0, 16, 1); if (inna(0, 1)) r('#f0c64a', 0, 15, 16, 1); return true;
    case 'stal': r((x + y) % 2 ? '#6d7583' : '#69717f', 0, 0, 16, 16); r('#7f8896', 0, 0, 16, 1); r('#565e6b', 0, 15, 16, 1); r('#565e6b', 15, 0, 1, 16); r('#8b94a2', 2, 2, 1, 1); r('#8b94a2', 12, 12, 1, 1); return true;
    case 'granat': r('#24365c', 0, 0, 16, 16); r('#2c416e', 4, 4, 2, 2); r('#2c416e', 12, 12, 2, 2); if (inna(-1, 0)) r('#c9a24a', 1, 0, 1, 16); if (inna(1, 0)) r('#c9a24a', 14, 0, 1, 16); if (inna(0, -1)) r('#c9a24a', 0, 1, 16, 1); if (inna(0, 1)) r('#c9a24a', 0, 14, 16, 1); return true;
    case 'rzeka': r(l > .5 ? '#3f7fa8' : '#437fae', 0, 0, 16, 16); r('#6db0cf', (x * 5) % 9, 3, 6, 1); r('#6db0cf', (x * 7 + 3) % 10, 10, 5, 1); if (inna(-1, 0)) r('#a89a78', 0, 0, 3, 16); if (inna(1, 0)) r('#a89a78', 13, 0, 3, 16); return true;
    case 'niebo': return true;
  }
}

// --- Gmachy. x, y to lewy górny róg w punktach ---------------------------------------
export const GMACHY = {
  kefo(c, r, herb) {
    // Dowództwo: betonowe skrzydła, szklany trzon i znak KEFO. 624 × 216 punktów.
    r('rgba(20,10,25,.3)', 0, 210, 624, 10); r('#7d8590', 8, 64, 608, 148); r('#949ca7', 8, 64, 608, 5); r('#5f6671', 8, 200, 608, 12); for (const a of [0, 196 + 232]) { r('#69717d', a, 52, 196, 14); r('#858e9a', a, 52, 196, 3); }
    for (const a of [24, 446]) for (let j = 0; j < 3; j++) { r('#5f6671', a - 4, 80 + j * 40, 164, 30); for (let i = 0; i < 8; i++) { r('#1b2836', a + i * 20, 84 + j * 40, 16, 22); r(los(i, j, a) > .6 ? '#ffe2a0' : '#3f6784', a + 1 + i * 20, 85 + j * 40, 14, 20); r('rgba(255,255,255,.3)', a + 2 + i * 20, 86 + j * 40, 4, 12); } }
    r('#4a525e', 190, 8, 244, 204); r('#5f6875', 190, 8, 244, 5); r('#1b2836', 204, 24, 216, 122); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { r(los(i, j, 5) > .7 ? '#7fb0cc' : '#48779a', 206 + i * 24, 26 + j * 24, 21, 21); r('rgba(255,255,255,.25)', 208 + i * 24, 28 + j * 24, 5, 14); }
    r('#1c2c50', 240, 34, 144, 62); r(Z, 240, 34, 144, 3); r(Z, 240, 93, 144, 3); srodek(r, 'KEFO', 341, 52, '#f4ecd2', 5); if (herb?.width) c.drawImage(herb, 252, 42, 42, 44);
    r('#858e9a', 210, 150, 204, 10); r('#69717d', 210, 158, 204, 3); for (const a of [222, 266, 350, 394]) { r('#aab3bf', a, 160, 10, 50); r('#7d8590', a + 8, 160, 2, 50); }
    r('#1b2836', 282, 162, 60, 50); r('#3f5a72', 284, 164, 27, 46); r('#3f5a72', 313, 164, 27, 46); r('rgba(255,255,255,.28)', 288, 168, 6, 36); r('rgba(255,255,255,.28)', 317, 168, 6, 36); r(Z, 307, 186, 2, 8); r(Z, 315, 186, 2, 8);
    for (const a of [214, 402]) { r('#8b97a4', a, -30, 2, 40); r(CZER, a + 2, -29, 20, 7); r('#e0b44c', a + 2, -22, 20, 7); } r('#aab3bf', 560, 22, 3, 30); elip(c, '#cfd6e0', c._x + 561, c._y + 18, 16, 10); elip(c, '#8b97a4', c._x + 561, c._y + 17, 10, 6); r('#8b97a4', 60, 10, 2, 42); for (let i = 0; i < 4; i++) r('#8b97a4', 52, 14 + i * 8, 18, 1); r('#e0483c', 59, 6, 4, 4);
  },
  hangar(c, r, herb, nr) {
    // Hangar z łukowym dachem: 384 × 192 punkty.
    r('rgba(20,10,25,.3)', 0, 186, 384, 10); for (let i = 0; i < 60; i++) { const w = Math.round(Math.sqrt(1 - ((60 - i) / 60) ** 2) * 192); r(i % 8 < 4 ? '#7a8490' : '#747e8a', 192 - w, 10 + i, 2 * w, 1); } r('#69717d', 0, 70, 384, 118); r('#858e9a', 0, 70, 384, 4); r('#4a525e', 22, 84, 340, 104);
    // Zamknięte wrota z segmentów.
    for (let i = 0; i < 6; i++) { const a = 28 + i * 55; r(i % 2 ? '#8b97a4' : '#929eab', a, 90, 53, 98); for (let j = 0; j < 12; j++) r('#7a8490', a, 96 + j * 8, 53, 2); r('#5f6a76', a + 53, 90, 2, 98); r('#1b2836', a + 14, 104, 25, 12); r('#6f9cb8', a + 16, 106, 8, 8); r('#4f7a96', a + 26, 106, 11, 8); } r('#4a525e', 28, 90, 328, 3); r('#f0c64a', 188, 146, 3, 10); r('#f0c64a', 195, 146, 3, 10);
    r('#f0c64a', 28, 184, 328, 4); for (let i = 0; i < 21; i++) r('#23262a', 30 + i * 16, 184, 8, 4); r('#1c2c50', 152, 30, 80, 32); r(Z, 152, 30, 80, 2); srodek(r, nr === 1 ? '1' : 'KEFO', 192, 38, '#f4ecd2', 3);
  },
  hangar1(c, r, h) { GMACHY.hangar(c, r, h, 0); }, hangar2(c, r, h) { GMACHY.hangar(c, r, h, 0); },
  wieza(c, r) {
    // Wieża kontroli lotów: 120 × 216 punktów.
    r('rgba(20,10,25,.3)', 10, 210, 100, 8); r('#69717d', 16, 150, 88, 62); r('#858e9a', 16, 150, 88, 4); r('#8b939e', 38, 40, 44, 172); r('#a5adb8', 38, 40, 10, 172); r('#5f6671', 76, 40, 6, 172); for (let i = 0; i < 4; i++) { r('#1b2836', 54, 74 + i * 26, 12, 14); r('#6f9cb8', 55, 75 + i * 26, 5, 6); }
    r('#5f6671', 14, 32, 92, 12); r('#1b2836', 8, 2, 104, 30); for (let i = 0; i < 6; i++) { r('#5fa0c0', 11 + i * 17, 5, 14, 23); r('rgba(255,255,255,.35)', 13 + i * 17, 7, 4, 16); } r('#4a525e', 4, -6, 112, 9); r('#69717d', 4, -6, 112, 2); r('#8b97a4', 58, -34, 3, 28); r('#e0483c', 57, -37, 5, 4); r('#8b97a4', 30, -20, 2, 14); r('#8b97a4', 86, -22, 2, 16); r('#1b2836', 50, 180, 20, 32); r('#3f5a72', 52, 182, 16, 30);
  },
  nadbudowka(c, r, herb) {
    // Wieża okrętu: 336 × 192 punkty, wyższe piętra wznoszą się nad kadłub.
    r('rgba(10,12,24,.35)', 0, 186, 336, 10); r('#5d6672', 0, 70, 336, 118); r('#7b8794', 0, 70, 336, 4); r('#48505b', 0, 176, 336, 12); r('#66707c', 34, 6, 250, 66); r('#8b97a4', 34, 6, 250, 4); r('#5d6672', 84, -52, 150, 60); r('#8b97a4', 84, -52, 150, 4);
    r('#121d28', 78, -40, 162, 24); for (let i = 0; i < 9; i++) { r('#5fb0d6', 81 + i * 18, -37, 15, 18); r('rgba(255,255,255,.4)', 83 + i * 18, -35, 4, 11); } r('#121d28', 28, 18, 262, 18); for (let i = 0; i < 14; i++) { r(los(i, 3) > .5 ? '#ffe2a0' : '#4f8fb4', 32 + i * 18, 21, 14, 12); }
    for (let j = 0; j < 2; j++) for (let i = 0; i < 15; i++) if (Math.abs(i - 7) > 2) { r('#121d28', 12 + i * 21, 92 + j * 32, 12, 14); r(los(i, j, 8) > .55 ? '#ffe2a0' : '#3f6784', 13 + i * 21, 93 + j * 32, 10, 12); }
    r('#1c2c50', 70, 42, 196, 24); r(Z, 70, 42, 196, 2); r(Z, 70, 64, 196, 2); srodek(r, 'DUMA KRULA MULTIKONT', 168, 49, '#f4ecd2', 2); if (herb?.width) c.drawImage(herb, 147, 76, 42, 44); r('#121d28', 138, 134, 60, 54); r('#4a5a6a', 141, 137, 26, 51); r('#4a5a6a', 169, 137, 26, 51); r('#f0c64a', 138, 131, 60, 3); r('#e8b04a', 162, 160, 3, 7); r('#e8b04a', 171, 160, 3, 7);
    r('#7b8794', 150, -112, 6, 60); r('#7b8794', 166, -98, 4, 46); for (let i = 0; i < 4; i++) r('#7b8794', 138, -106 + i * 11, 30, 2); r('#e0483c', 150, -118, 6, 6); elip(c, '#cfd6e0', c._x + 208, c._y - 66, 18, 12); elip(c, '#8b97a4', c._x + 208, c._y - 67, 11, 7); r('#8b97a4', 206, -58, 5, 8); r('#8b97a4', 98, -84, 3, 32); r(CZER, 101, -84, 26, 8); r('#e0b44c', 101, -76, 26, 8);
    for (const a of [8, 292]) { r('#48505b', a, 48, 32, 24); r('#7b8794', a, 48, 32, 3); r('#2a3038', a + 6, 38, 20, 12); r('#2a3038', a + 9, 26, 4, 14); r('#2a3038', a + 19, 26, 4, 14); }
  }
};
// Rysuje gmach w polu x, y; herb i napisy w współrzędnych gmachu.
export function gmachWojskowy(c, k, x, y, herb) { c.save(); c._x = 0; c._y = 0; c.translate(x, y); GMACHY[k](c, rys(c), herb); c.restore(); }

// --- Oznaczenia na posadzce i kadłub -----------------------------------------------------
export const PODKLADY = {
  kefo(c) {
    const r = rys(c), B = '#eef1f4', Y = '#f0c64a'; for (let x = 8; x < 90; x += 5) r(B, x * P, 51.5 * P - 2, 62, 5); for (let i = 0; i < 6; i++) { r(B, 4 * P, 48.6 * P + i * 25, 60, 12); r(B, 89 * P, 48.6 * P + i * 25, 60, 12); } for (let x = 1; x < 93; x += 3) r(Y, x * P, 16 * P - 1, 34, 3);
    for (const x of [5, 13, 21, 29]) { const a = (x + 2.5) * P, b = 40.5 * P; elip(c, B, a, b, 76); elip(c, '#8f9296', a, b, 72); r(B, a - 26, b - 30, 9, 60); r(B, a + 17, b - 30, 9, 60); r(B, a - 26, b - 4, 52, 8); }
    for (const m of POKOJE.kefo.maszyny) if (m.co === 'mysliwiec' || m.co === 'bombowiec') { const w = MASZYNY[m.co][0].length * P, h = MASZYNY[m.co].length * P, x = m.x * P, y = m.y * P; for (const [a, b] of [[x - 6, y - 4], [x + w - 12, y - 4]]) r(Y, a, b, 18, 2); r(Y, x - 6, y - 4, 2, 18); r(Y, x + w + 4, y - 4, 2, 18); r(Y, x + w / 2 - 1, y + h, 2, 26); }
    r(Y, 78 * P, 33.2 * P, 2, 40); r(Y, 92 * P, 33.2 * P, 2, 40);
  },
  duma(c) {
    const Y = '#f0c64a', B = '#e8edf2', wiel = (l, k, dx = 0, dy = 0) => { c.fillStyle = k; c.beginPath(); l.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](Math.round(x * P + dx), Math.round(y * P + dy))); c.closePath(); c.fill(); }, r = rys(c);
    // Gondole: wysięgnik, ośmiokątna obudowa i otwór, przez który widać wirnik.
    for (const [x, y, s, kd] of WIRNIKI) {
      const gon = [[x - 9, kd], [x - 7.6, y + 4 * s], [x - 8.6, y + 5 * s], [x - 7.4, y + 8.4 * s], [x - 5, y + 8.4 * s], [x - 4.4, y + 7.8 * s], [x + 4.8, y + 7.8 * s], [x + 5.4, y + 8.4 * s], [x + 8, y + 8.4 * s], [x + 8.8, y + 5 * s], [x + 8, y + 4 * s], [x + 12, kd]], sr = f => gon.map(([a, b]) => [x + (a - x) * f, y + (b - y) * f]);
      for (let i = 5; i >= 0; i--) wiel(gon, i > 2 ? '#20262f' : '#323a45', 0, 10 + i * 9); wiel(gon, '#aab3bf'); c.save(); c.beginPath(); gon.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a * P, b * P)); c.clip(); for (let i = -10; i < 14; i++) r('rgba(60,70,84,.25)', (x + i) * P, (y - 14) * P, 1, 28 * P); for (let j = -14; j < 14; j++) r('rgba(60,70,84,.25)', (x - 10) * P, (y + j) * P, 24 * P, 1); c.restore(); wiel(sr(.9), '#262c35');
      const osm = (R, k) => wiel(Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [x + .5 + Math.cos(a) * R, y + .5 + Math.sin(a) * R]; }), k);
      osm(7.7, '#1c222a'); osm(7.5, '#6b7581'); osm(7.3, '#8b95a2'); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4, X = (x + .5 + Math.cos(a) * 6.9) * P, Z1 = (y + .5 + Math.sin(a) * 6.9) * P; r('#2b323c', X - 9, Z1 - 9, 18, 18); r('#3fc4d8', X - 5, Z1 - 5, 10, 10); r('#b8f2fa', X - 5, Z1 - 5, 4, 4); } osm(6.45, '#3a424d');
      c.save(); c.globalCompositeOperation = 'destination-out'; elip(c, '#000', x * P + 12, y * P + 12, 150); c.restore();
    }
    // Burta i pokład.
    for (let i = 7; i >= 0; i--) wiel(POKLAD, i > 4 ? '#20262f' : i > 1 ? '#2f3742' : '#46505c', 0, 6 + i * 9);
    wiel(POKLAD, '#a3acb8'); c.save(); c.beginPath(); POKLAD.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * P, y * P)); c.closePath(); c.clip();
    // Jasny kadłub z przodu, ciemny pokład lotniczy przy skośnym pasie.
    wiel([[55, 44], [66, 30], [79, 29], [84, 18], [112, 16], [112, 58], [50, 58], [50, 44]], '#3b424c'); for (let y = 16; y < 58; y++) for (let x = 3; x < 111; x++) { const l = los(x, y); r('rgba(30,38,50,.16)', x * P, y * P, P, 1); r('rgba(30,38,50,.16)', x * P, y * P, 1, P); if (l > .86) r('rgba(255,255,255,.09)', x * P + 1, y * P + 1, P - 1, P - 1); r('rgba(20,26,36,.28)', x * P + 4, y * P + 4, 2, 2); r('rgba(20,26,36,.28)', x * P + 18, y * P + 18, 2, 2); }
    // Pas z obrzeżem, przerywanymi liniami i osią; początek układu w środku pasa.
    const pas = (dl, sz) => { const a = -dl / 2, b = -sz / 2; r('#6b7581', a, b - 12, dl, sz + 24); r('#4a525e', a, b - 3, dl, sz + 6); r('#23272e', a, b, dl, sz); for (const y of [b + 8, b + 16, -b - 10, -b - 18]) r(B, a, y, dl, 2); for (let x = a; x < -a; x += 36) for (const y of [b + 8, -b - 18]) r(B, x, y, 2, 10); r(B, a, -2, dl, 3); for (let x = a + 10; x < -a - 20; x += 44) for (const y of [b * .42, -b * .42]) r(Y, x, y - 1, 24, 3); };
    c.save(); c.translate(35 * P, 37 * P); pas(62 * P, 6 * P); c.restore();
    c.save(); c.translate(PAS2.x * P, PAS2.y * P); c.rotate(PAS2.kat); r('rgba(10,12,20,.35)', -PAS2.dl * 12 - 14, -PAS2.sz * 12 + 6, PAS2.dl * P + 28, PAS2.sz * P + 14); pas(PAS2.dl * P, PAS2.sz * P); r('#23272e', -30, -34, 230, 68); srodek(r, 'KEFO', 84, -22, B, 9); c.restore();
    r('#23272e', 14 * P, 37 * P - 26, 21 * P, 52); srodek(r, 'DUMA KRULA MULTIKONT', 24.5 * P, 37 * P - 14, B, 6); c.restore();
    // Krawędź: ciemny próg i żółte znaki.
    POKLAD.forEach(([x, y], i) => { const [a, b] = POKLAD[(i + 1) % POKLAD.length], n = Math.round(Math.hypot(a - x, b - y) * P / 3); for (let j = 0; j < n; j++) { const f = j / n, X = Math.round((x + (a - x) * f) * P), Z1 = Math.round((y + (b - y) * f) * P); r(j % 10 < 5 ? Y : '#23282f', X - 2, Z1 - 2, 5, 5); } });
    // Anteny na dziobie.
    for (const y of [32.5, 40]) { r('#8b97a4', 1.2 * P, y * P, 3 * P, 3); r('#dfe6ee', 1.2 * P, y * P, 3 * P, 1); r('#e0483c', 1.2 * P - 4, y * P - 2, 6, 6); }
    for (const m of POKOJE.duma.maszyny) if (m.co === 'smiglowiec') { const a = (m.x + 2.5) * P, b = m.y * P + 78; elip(c, B, a, b, 76); elip(c, '#363c46', a, b, 72); }
    // Podłużna nadbudówka przed wieżą, widziana z góry.
    r('rgba(10,12,24,.35)', 45 * P + 8, 24 * P + 8, 16 * P, 5 * P); wiel([[45, 26], [47, 24], [61, 24], [61, 29], [47, 29], [45, 27.6]], '#5d6672'); wiel([[45.6, 26.2], [47.3, 24.4], [61, 24.4], [61, 27.6], [47.3, 27.6]], '#8b95a2'); r('#3a424d', 48 * P, 25.3 * P, 9 * P, 34); for (let i = 0; i < 14; i++) r('#222831', 48 * P + 6 + i * 15, 25.3 * P + 5, 8, 24); r('#6b7581', 58 * P, 25 * P, 50, 44); r('#3fc4d8', 58 * P + 8, 25 * P + 8, 34, 6); r('#e0483c', 46.6 * P, 26 * P, 6, 6);
  }
};
// --- Niebo pod okrętem ----------------------------------------------------------------
const chmury = {};
function chmura(i) { if (chmury[i]) return chmury[i]; const q = plotno(300, 130), g = q.getContext('2d'); for (const [kol, dy] of [['#b9d3e4', 9], ['#dcebf4', 3], ['#f7fbfd', -4]]) for (let j = 0; j < 9; j++) elip(g, kol, 40 + j * 27 + los(i, j) * 14, 72 + dy + los(j, i) * 16 - Math.sin(j / 8 * Math.PI) * 22, 24 + los(i, j, 3) * 22, 15 + los(i, j, 6) * 14); return chmury[i] = q; }
// v: przesunięcie poziome w punktach. Pole widzenia od x0, y0 o rozmiarze w × h.
export function rysujNiebo(c, x0, y0, w, h, v, noc) {
  c.fillStyle = '#4b93c4'; c.fillRect(x0, y0, w, h);
  for (const [glebia, skala, alfa, ile] of [[.35, .6, .5, 170], [.7, 1, .8, 330], [1, 1.5, .95, 560]]) { c.globalAlpha = alfa; const ow = ile, oh = ile * .62, dx = v * glebia; for (let j = Math.floor(y0 / oh) - 1; j <= (y0 + h) / oh + 1; j++) for (let i = Math.floor((x0 + dx) / ow) - 1; i <= (x0 + dx + w) / ow + 1; i++) { const l = los(i, j, ile); if (l > .62) continue; c.drawImage(chmura(Math.floor(l * 12)), Math.round(i * ow - dx + los(j, i, 2) * ow * .5), Math.round(j * oh + los(i, j, 4) * oh * .5), 300 * skala, 130 * skala); } } c.globalAlpha = 1;
  if (noc) { c.fillStyle = `rgba(10,14,48,${.66 * noc})`; c.fillRect(x0, y0, w, h); }
}
// --- Rzeczy ruchome: wirniki okrętu i maszyn, przelot myśliwców -------------------------------
const lopaty = plotnoLeniwe(() => { const R = 148, q = plotno(R * 2, R * 2), g = q.getContext('2d'); for (let i = 0; i < 8; i++) { g.save(); g.translate(R, R); g.rotate(i * Math.PI / 4); g.fillStyle = '#2b323c'; g.beginPath(); g.moveTo(12, -8); g.lineTo(R - 10, -22); g.lineTo(R - 6, 8); g.lineTo(12, 8); g.fill(); g.fillStyle = '#46505d'; g.beginPath(); g.moveTo(12, -8); g.lineTo(R - 10, -22); g.lineTo(R - 10, -14); g.lineTo(12, -3); g.fill(); g.fillStyle = '#3fc4d8'; g.beginPath(); g.moveTo(R - 46, -19); g.lineTo(R - 10, -22); g.lineTo(R - 7, 4); g.lineTo(R - 46, 6); g.fill(); g.restore(); } return q; });
function plotnoLeniwe(f) { let q; return () => q ||= f(); }
// Rysowane pod pokładem: wirniki widać przez otwory gondoli.
export function podPokladem(c, t) {
  for (const [x, y] of WIRNIKI) { const a = x * P + 12, b = y * P + 12, r = rys(c); c.fillStyle = 'rgba(18,30,46,.45)'; c.beginPath(); c.arc(a, b, 158, 0, 7); c.fill();
    r('#39424e', a - 158, b - 5, 316, 10); r('#39424e', a - 5, b - 158, 10, 316); c.save(); c.translate(a, b); c.rotate(t / 260 * (y < 36 ? 1 : -1)); c.drawImage(lopaty(), -148, -148); c.restore(); c.save(); c.globalAlpha = .14; elip(c, '#c8f4ff', a, b, 148); c.restore(); elip(c, '#23282f', a, b, 30); elip(c, '#aab3bf', a, b, 24); elip(c, '#262c35', a, b, 17); elip(c, '#3fc4d8', a, b, 9); elip(c, '#d8fbff', a - 2, b - 2, 4); }
}
const obrot = new Map();
export function maszynaPoziomo(co, lewo) { const id = co + lewo; if (obrot.has(id)) return obrot.get(id); const [s, z] = [maszyna(co), cienMaszyny(co)].map(o => { const q = plotno(o.height, o.width), g = q.getContext('2d'); g.translate(q.width / 2, q.height / 2); g.rotate(lewo ? -Math.PI / 2 : Math.PI / 2); g.drawImage(o, -o.width / 2, -o.height / 2); return q; }); obrot.set(id, [s, z]); return [s, z]; }
export function leci(c, co, x, y, wys, lewo, skala = 1, t = 0) {
  const [s, z] = maszynaPoziomo(co, lewo), k = skala * (1 + wys * .12), w = s.width * k, h = s.height * k; if (wys < 7) { c.globalAlpha = Math.max(0, 1 - wys / 7); c.drawImage(z, Math.round(x - w / 2 + wys * 14), Math.round(y - h / 2 + wys * 22 + 4), w, h); c.globalAlpha = 1; } c.drawImage(s, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  if (co === 'mysliwiec' && wys > .2) for (const d of [-6, 6]) { const L = 16 + Math.sin(t / 40) * 6, a = x - (w / 2 - 4) * (lewo ? -1 : 1); c.fillStyle = 'rgba(255,170,80,.85)'; c.fillRect(lewo ? a : a - L, y + d * k - 2, L, 4); c.fillStyle = 'rgba(255,240,200,.95)'; c.fillRect(lewo ? a : a - L * .5, y + d * k - 1, L * .5, 2); }
}
// Co trzy kwadranse minuty nad bazą i okrętem przelatuje klucz myśliwców.
export function nadGlowami(c, n, czas) {
  const p = POKOJE[n]; if (p.maszyny) for (const m of p.maszyny) if (m.co === 'smiglowiec') smiglo(c, (m.x + 2.5) * P, m.y * P + 62, 78, .5 + m.x, false);
  if (n !== 'kefo' && n !== 'duma') return; const f = czas % 45000; if (f > 6500) return; const lewo = Math.floor(czas / 45000) % 2 === 1, d = f / 6500 * (p.w * P + 700) - 350, x = lewo ? p.w * P - d : d, y = (n === 'kefo' ? 32 : 30) * P; for (const [a, b] of [[0, 0], [-130, -95], [-130, 95]]) leci(c, 'mysliwiec', x + a * (lewo ? -1 : 1), y + b, 5, lewo, 1, czas);
}
export const wiekPrzelotu = czas => czas % 45000;

// --- Odjazd: zaparkowany konwój i samolot naprawdę ruszają, a po chwili wracają na miejsce ------------
// Wynik: przesunięcie w punktach i wysokość; nic, gdy maszyna jest w drodze.
export function odjazd(o, ms) {
  const d = ms - WSIADANIE; if (d < 0 || d > 24000) return { dx: 0, wys: 0 }; const f = d < 7000 ? d / 7000 : d > 17000 ? (24000 - d) / 7000 : 2; if (f > 1) return null;
  return o === 'konwoj' ? { dx: -Math.round(f * f * 46 * P), wys: 0, jedzie: true } : { dx: 0, wys: f * f * 26, jedzie: true };
}

// --- Podróż -------------------------------------------------------------------------
const calaSala = (c, S) => { c.drawImage(S.tlo, 0, 0); for (const o of S.rzeczy) if (!o.ruchome) c.drawImage(o.c, o.x, o.y); };
const DROGA = { a: 31, b: 180 };
// Konwój: zwraca środek limuzyny i rysuje świat w jego współrzędnych (kamera ustawiona wcześniej).
export function miejsceKonwoju(o, ms) { const f = wygladz((ms - WSIADANIE) / (o.ms - WSIADANIE - 1200)), plynnie = f * .75 + .25 * Math.max(0, Math.min(1, (ms - WSIADANIE) / (o.ms - WSIADANIE - 1200))), d = DROGA.a + (DROGA.b - DROGA.a) * plynnie; return o.kier > 0 ? d : DROGA.a + DROGA.b - d; }
export function rysujKonwoj(c, S, o, ms, limuzyna, noc, rysujNoc) {
  const x = miejsceKonwoju(o, ms) * P, jedzie = ms > WSIADANIE && ms < o.ms - 1200, k = o.kier > 0 ? 2 : 1, f = jedzie ? Math.floor(ms / 70) % 2 : 0, y = 16 * P, lista = [['transporter', -148], [null, 0], ['transporter', 148], ['mrap', 284]];
  c.drawImage(S.tlo, 0, 0); const wozy = () => { for (const [i, [co, d]] of lista.entries()) { const w = co ? POJAZDY[co] * P : 120, X = Math.round(x + d * o.kier - w / 2), dy = jedzie ? Math.round(Math.sin(ms / 90 + i * 1.7) * .8) : 0; if (co) c.drawImage(pojazdBok(co, k, f), X, y - 42 + dy); else { c.drawImage(limuzyna(k), X, y - 36 + dy); if (jedzie) for (const a of [21, 99]) { const b = k === 1 ? 119 - a : a; c.fillStyle = '#5b6472'; c.fillRect(X + b - (f ? 1 : 3), y - 36 + dy + 33 - (f ? 3 : 1), f ? 2 : 6, f ? 6 : 2); } }
    if (jedzie) for (let j = 0; j < 4; j++) { const q = (ms / 420 + j * .25 + i * .3) % 1; c.fillStyle = `rgba(190,180,160,${.4 * (1 - q)})`; const e = 3 + q * 7; c.fillRect(Math.round(X + (k === 2 ? -q * 40 : w + q * 40)), Math.round(y - 4 - q * 9), e, e); } } };
  let juz = false; for (const e of S.rzeczy) { if (!juz && e.z >= y + 6) { wozy(); juz = true; } c.drawImage(e.c, e.x, e.y); } if (!juz) wozy(); 
  // Eskorta z powietrza.
  const hx = x - 170 * o.kier + Math.sin(ms / 1900) * 60, hy = 5 * P + Math.sin(ms / 1300) * 12; if (jedzie) { const [s, z] = maszynaPoziomo('smiglowiec', k === 1); c.drawImage(z, hx - 84 + 50, hy - 60 + 100); c.drawImage(s, hx - 84, hy - 60); smiglo(c, hx + 22 * o.kier, hy, 78, ms / 45, true); }
  rysujNoc(); if (noc) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [co, d] of lista) { const w = co ? POJAZDY[co] * P : 120, a = x + (d + w / 2) * o.kier, g = c.createLinearGradient(a, 0, a + 130 * o.kier, 0); g.addColorStop(0, `rgba(255,236,170,${.5 * noc})`); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(a, y - 18); c.lineTo(a + 130 * o.kier, y - 34); c.lineTo(a + 130 * o.kier, y + 6); c.lineTo(a, y - 12); c.fill(); } c.restore(); }
}
// Lot: start z jednego pasa, przelot nad chmurami z eskortą, lądowanie na drugim. Zawsze w lewo, zgodnie z dziobem okrętu. W układzie widoku o środku 0, 0.
const PAS = { kefo: { y: 51.5, start: [80, -10], cel: [98, 40] }, duma: { y: 37, start: [66, -26], cel: [112, 47] } };
export function rysujLot(c, o, ms, w, h, sala, noc, rysujNoc) {
  const s = (ms - WSIADANIE) / 1000, KONIEC = (o.ms - WSIADANIE) / 1000, chmuryOd = 7, chmuryDo = KONIEC - 9;
  const ziemia = (n, x, wys) => { const y = PAS[n].y * P, X = x * P; c.save(); const k = 1 / (1 + wys * .4), d = wys / 6.5 * w * .28, samolot = s < 0 ? 'transportowiec' : 'transportowiecLot'; if (n === 'duma') { rysujNiebo(c, -w / 2, -h / 2, w, h, (X - d / k) * .4 - ms * .06 + 1e5, 0); } else { c.fillStyle = '#47703a'; c.fillRect(-w / 2, -h / 2, w, h); if (noc) { c.fillStyle = `rgba(12,16,52,${.68 * noc})`; c.fillRect(-w / 2, -h / 2, w, h); } } c.scale(k, k); c.translate(-X + d / k, -y); if (n === 'duma') podPokladem(c, ms); calaSala(c, sala(n)); nadGlowami(c, n, 20000); rysujNoc(n); c.restore(); leci(c, samolot, d, 0, wys, true, k, ms); };
  if (s < chmuryOd) { const f = Math.max(0, s) / chmuryOd, [a, b] = PAS[o.z].start; ziemia(o.z, a + (b - a) * f ** 2.1, Math.max(0, f - .5) * 2 * 6.5); }
  else if (s < chmuryDo) { rysujNiebo(c, -w / 2, -h / 2, w, h, 1e5 - s * 520, noc); const b = Math.sin(s * 1.3) * 6, wej = wygladz((s - chmuryOd) / 3), wyj = wygladz((s - chmuryDo + 2) / 2); leci(c, 'transportowiecLot', 0, b, 7, true, .75, ms); for (const [i, m] of [-1, 1].entries()) leci(c, 'mysliwiec', 110 + (1 - wej) * w * .7 - wyj * w * .8 - Math.sin(s + i) * 10, m * 215 + b * m, 7, true, .75, ms); }
  else { const f = Math.min(1, (s - chmuryDo) / (KONIEC - chmuryDo - 1)), [a, b] = PAS[o.na].cel; ziemia(o.na, a + (b - a) * (1 - (1 - f) ** 1.9), Math.max(0, 1 - f * 1.7) * 6.5); }
  // Przejście przez chmury zasłania zmianę widoku.
  for (const m of [chmuryOd, chmuryDo]) { const d = Math.abs(s - m); if (d < 1.1) { c.globalAlpha = Math.min(1, (1.1 - d) * 1.6); c.fillStyle = noc > .5 ? '#56648a' : '#eef5f9'; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = 1; } }
}
