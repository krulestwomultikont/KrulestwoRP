// Cała grafika rysowana jest w kodzie. Pole ma 24 piksele, a otoczenie rysuje się w siatce 16 × 16 powiększonej półtora raza,
// dzięki czemu między postaciami jest więcej miejsca.
import { POKOJE, obiekt } from './mapy.js';
import { DUZE, NOWE, NA_SCIANIE, SMOK, smok, gmach, nowyPrzedmiot, instrument } from './rysunki.js';
import { WOJSKOWE, przedmiotWojskowy, podlogaWojskowa, GMACHY, gmachWojskowy, PODKLADY, pojazdBok, maszyna } from './pojazdy.js';
import { POJAZDY } from './kefo.js';
import { AUTA } from './dzielnica.js';
import { szyldKina, EKRAN_KINA, LUKSUS, przedmiotLuksus, podlogaLuksus, autoObraz } from './luksus.js';
export const P = 24;
const Q = P / 16;
const plotno = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cien = (h, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
const los = (x, y, n = 1) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
// Rysik: r(kolor, x, y, szer, wys) względem punktu ox, oy.
const rysik = (c, ox = 0, oy = 0) => (k, x, y, w = 1, h = 1) => { c.fillStyle = k; c.fillRect(ox + x, oy + y, w, h); };

// Rysik otoczenia: ta sama siatka 16 × 16, ale w skali pola.
const rysikP = (c, ox = 0, oy = 0) => (k, x, y, w = 1, h = 1) => { const a = Math.round(x * Q), b = Math.round(y * Q); c.fillStyle = k; c.fillRect(ox + a, oy + b, Math.max(1, Math.round((x + w) * Q) - a), Math.max(1, Math.round((y + h) * Q) - b)); };

export const herby = {};
export const wczytajHerby = () => Promise.all(['korona', 'binturong', 'kirin', 'kwiatosmok', 'sowa', 'sum', 'swinka', 'zaba', 'soplicowo'].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = `herby/${n}.png`; herby[n] = i; })));

// --- Postacie ---------------------------------------------------------------
const CZERN = '#1d1720', ZLOTO = '#f0c64a', TECZA = ['#d8434a', '#ec8f35', '#f0d048', '#58a85a', '#4a78c8', '#8a56b8'];
// Czarne kolory rozjaśniamy odrobinę, żeby cienie i szwy były widoczne.
const jasn = (h, n) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) + n)).toString(16).padStart(2, '0')).join('');
const OGON = new Set(['swinka', 'zaba', 'sum', 'binturong', 'kot', 'niedzwiedz', 'lew', 'pies', 'kret', 'bobr', 'kapibara', 'wieloryb']);

function glowa(r, w, k) {
  const s = w.s, sc = cien(s, .8), h = w.w, hc = cien(h, .8), bok = k === 2, tyl = k === 3;
  const oko = (x, y) => { r(CZERN, x, y, 1, 2); if (w.o) { r(w.o, x, y, 1, 2); r(CZERN, x, y - 1, 1, 1); } };
  const oczy = (a, b, y) => { if (tyl) return; if (bok) oko(b + 1, y); else { oko(a, y); oko(b, y); } };
  const baza = () => { r(s, 4, 3, 8, 9); r(s, 3, 4, 10, 7); r(sc, 4, 11, 8, 1); };
  const uszy = (kol, x, y, sz, wy, sr) => { r(kol, x, y, sz, wy); r(kol, 16 - x - sz, y, sz, wy); if (sr && !tyl) { r(sr, x + 1, y + 1, 1, wy - 2); r(sr, 14 - x, y + 1, 1, wy - 2); } };
  const pysk = (kol, y, wy, nos = CZERN) => { if (tyl) return; r(kol, bok ? 9 : 5, y, bok ? 5 : 6, wy); r(nos, bok ? 12 : 7, y, 2, 1); };
  switch (w.g) {
    case 'swinka':
      r(s, 3, 1, 3, 3); r(s, 10, 1, 3, 3); r(sc, 4, 2, 1, 1); r(sc, 11, 2, 1, 1); baza();
      if (!tyl) { const o = bok ? 4 : 0; r(h, 6 + o, 7, 4, 3); r(CZERN, 6 + o + (bok ? 2 : 0), 8, 1, 1); if (!bok) r(CZERN, 9, 8, 1, 1); } oczy(5, 10, 5); break;
    case 'sowa': {
      const o = w.o || '#e8a020'; r(s, 3, 1, 2, 3); r(s, 11, 1, 2, 3); baza(); r(sc, 4, 3, 8, 1);
      if (tyl) { for (let i = 0; i < 4; i++) r(sc, 4 + i * 2, 5 + i % 2 * 2, 1, 2); break; }
      if (bok) { r(h, 8, 4, 5, 5); r(o, 10, 5, 3, 3); r(CZERN, 11, 6, 1, 1); r('#d98a1c', 13, 8, 2, 2); }
      else { r(h, 3, 4, 5, 5); r(h, 8, 4, 5, 5); r(o, 4, 5, 3, 3); r(o, 9, 5, 3, 3); r(CZERN, 5, 6, 1, 1); r(CZERN, 10, 6, 1, 1); r('#d98a1c', 7, 8, 2, 3); } break;
    }
    case 'zaba':
      r(s, 3, 1, 4, 4); r(s, 9, 1, 4, 4); baza(); r(s, 2, 6, 12, 5); r(sc, 3, 11, 10, 1);
      if (!tyl) { if (!bok) { r('#f6f0c4', 4, 2, 2, 2); r(CZERN, 5, 2, 1, 2); } r('#f6f0c4', 10, 2, 2, 2); r(CZERN, 11, 2, 1, 2); r(h, bok ? 8 : 4, 9, bok ? 6 : 8, 1); } break;
    case 'sum':
      baza(); r(s, 2, 6, 12, 5); r(sc, 3, 11, 10, 1); r(h, 7, 1, 2, 3);
      if (!tyl) { r(h, bok ? 8 : 4, 9, bok ? 6 : 8, 1); oczy(4, 11, 5); if (!bok) { r(h, 1, 9, 1, 5); r(h, 0, 13, 1, 2); } r(h, 14, 9, 1, 5); r(h, 15, 13, 1, 2); } break;
    case 'binturong':
      r(s, 2, 2, 3, 3); r(s, 11, 2, 3, 3); r(h, 2, 1, 2, 2); r(h, 12, 1, 2, 2); baza();
      if (!tyl) { r(h, bok ? 9 : 6, 7, bok ? 5 : 4, 4); r(CZERN, bok ? 12 : 7, 7, 2, 1); oczy(5, 10, 5); if (!bok) r(h, 2, 9, 2, 1); r(h, 12, 10, 2, 1); } break;
    case 'kirin':
      r('#f4ead0', 7, -2, 2, 5); r('#d8b04a', 7, 0, 2, 1); r(s, 2, 4, 2, 2); r(s, 12, 4, 2, 2); baza(); r(h, 4, 2, 8, 2); r(h, 3, 3, 2, 6); if (!bok) r(h, 11, 3, 2, 6);
      if (tyl) r(h, 4, 3, 8, 8); else { oczy(5, 10, 6); r(sc, bok ? 10 : 6, 9, 4, 2); r(CZERN, bok ? 12 : 7, 9, 1, 1); } break;
    case 'kwiatosmok':
      for (const [x, y] of [[1, 2], [4, 0], [9, 0], [12, 2], [0, 6], [13, 6], [1, 10], [12, 10]]) { r(h, x, y, 3, 3); r(hc, x + 1, y + 1, 1, 1); } baza();
      if (tyl) { r(h, 6, 5, 4, 4); r('#f3d060', 7, 6, 2, 2); } else { oczy(5, 10, 5); r(cien(s, 1.15), bok ? 9 : 5, 8, bok ? 5 : 6, 3); r(CZERN, bok ? 12 : 6, 8, 1, 1); if (!bok) r(CZERN, 9, 8, 1, 1); } break;
    case 'smok':
      r(h, 3, -2, 1, 3); r(h, 3, 0, 2, 4); r(h, 12, -2, 1, 3); r(h, 11, 0, 2, 4); r(h, 7, -1, 2, 5); r(h, 5, 1, 1, 3); r(h, 10, 1, 1, 3); r(h, 1, 5, 2, 2); r(h, 13, 5, 2, 2); r(h, 2, 8, 1, 2); r(h, 13, 8, 1, 2); baza();
      if (tyl) { for (let i = 0; i < 4; i++) r(h, 7, 3 + i * 2, 2, 1); break; }
      r(cien(s, 1.2), bok ? 9 : 5, 8, bok ? 6 : 6, 3); r(CZERN, bok ? 13 : 6, 8, 1, 1); if (!bok) r(CZERN, 9, 8, 1, 1); r(sc, bok ? 10 : 5, 10, bok ? 5 : 6, 1); r(sc, 4, 4, 3, 1); r(sc, 9, 4, 3, 1); oczy(5, 10, 5); break;
    case 'pingwin':
      baza(); r(h, 5, 0, 1, 3); r(h, 7, -1, 2, 4); r(h, 10, 0, 1, 3); if (tyl) break;
      if (bok) { r('#f6f2ea', 7, 5, 6, 6); r('#e89a2c', 13, 7, 3, 2); } else { r('#f6f2ea', 4, 5, 8, 6); r(s, 7, 5, 2, 2); r('#e89a2c', 7, 7, 2, 3); } oczy(5, 10, 5); break;
    case 'kapibara': uszy(sc, 3, 1, 2, 3); baza(); r(sc, 5, 3, 6, 1); pysk(h, 6, 6); if (!tyl && !bok) { r(h, 5, 6, 6, 6); r(CZERN, 6, 7, 1, 1); r(CZERN, 9, 7, 1, 1); r(hc, 5, 10, 6, 1); } oczy(4, 11, 5); break;
    case 'bobr': uszy(sc, 2, 2, 3, 3); baza(); pysk(h, 7, 4); if (!tyl) r('#fffaf0', bok ? 11 : 7, 10, 2, 3); oczy(5, 10, 5); break;
    case 'niedzwiedz': uszy(s, 2, 1, 4, 3, h); baza(); pysk(h, 7, 4); if (!tyl) r(CZERN, bok ? 10 : 6, 9, bok ? 3 : 4, 1); if (!tyl && !bok) { r(h, 7, 9, 2, 1); r(CZERN, 6, 9, 1, 1); r(CZERN, 9, 9, 1, 1); r(CZERN, 7, 10, 2, 1); } oczy(5, 10, 5); break;
    case 'lew': r(h, 2, 0, 12, 13); r(h, 1, 2, 14, 9); r(hc, 1, 9, 14, 2); if (tyl) { r(hc, 5, 4, 1, 6); r(hc, 10, 3, 1, 7); break; } uszy(s, 3, 1, 2, 2); r(s, 4, 3, 8, 8); pysk('#f4e4c4', 7, 3); oczy(5, 10, 5); break;
    case 'pies': baza(); r(sc, 4, 2, 8, 2); r(sc, 1, 3, 3, 6); r(sc, 12, 3, 3, 6); pysk(h, 7, 4); if (!tyl) r('#d9707c', bok ? 11 : 7, 10, 2, 2); oczy(5, 10, 5); if (bok) r(sc, 4, 4, 4, 6); break;
    case 'kret': baza(); r(cien(s, 1.4), 5, 3, 6, 1); if (tyl) break; if (bok) { r(s, 11, 7, 3, 3); r(h, 13, 7, 3, 3); r(CZERN, 9, 5, 1, 1); } else { r(jasn(s, 25), 5, 7, 6, 4); r(h, 6, 7, 4, 3); r(CZERN, 7, 8, 1, 1); r(CZERN, 8, 8, 1, 1); r(CZERN, 5, 5, 1, 1); r(CZERN, 10, 5, 1, 1); } break;
    case 'wieloryb': r('#cfeaf5', 7, -3, 2, 5); r('#cfeaf5', 5, -4, 2, 2); r('#cfeaf5', 9, -4, 2, 2); r(s, 2, 2, 12, 10); r(s, 1, 4, 14, 7); r(sc, 2, 11, 12, 1); if (tyl) break; r(h, bok ? 6 : 2, 9, bok ? 9 : 12, 2); r(sc, bok ? 6 : 2, 8, bok ? 9 : 12, 1); oczy(3, 12, 5); break;
    case 'kasztan': r(s, 3, 1, 10, 11); r(s, 2, 2, 12, 9); r(jasn(s, 60), 4, 2, 3, 1); r(jasn(s, 40), 3, 3, 2, 3); r(sc, 3, 11, 10, 1); r(h, 4, 9, 8, 2); if (!tyl) oczy(5, 10, 5); break;
    case 'papuga': r(h, 6, -1, 2, 4); r(h, 8, -2, 2, 5); r(h, 10, 0, 1, 3); baza(); if (tyl) { r(sc, 5, 8, 6, 1); break; } if (bok) { r('#f6f2ea', 8, 4, 5, 4); r('#e8c14a', 12, 6, 3, 3); r(CZERN, 13, 9, 2, 1); } else { r('#f6f2ea', 4, 4, 3, 4); r('#f6f2ea', 9, 4, 3, 4); r('#e8c14a', 6, 7, 4, 3); r(CZERN, 7, 10, 2, 1); } oczy(5, 10, 5); break;
    case 'orzel': r(s, 5, 0, 6, 4); baza(); r(s, 2, 8, 2, 4); r(s, 12, 8, 2, 4); r(sc, 3, 12, 2, 1); r(sc, 11, 12, 2, 1); if (tyl) { for (let i = 0; i < 4; i++) r(sc, 4 + i * 2, 5 + i % 2 * 2, 1, 2); break; } oczy(5, 10, 5); if (bok) { r(CZERN, 10, 4, 3, 1); r(h, 12, 6, 4, 3); r(h, 14, 9, 2, 1); } else { r(CZERN, 4, 4, 3, 1); r(CZERN, 9, 4, 3, 1); r(h, 6, 6, 4, 4); r(cien(h, .7), 7, 9, 2, 2); } break;
    case 'kruk': baza(); r(jasn(s, 30), 4, 3, 5, 1); if (tyl) break; oczy(5, 10, 5); if (!w.o) { if (!bok) r('#e6e0d6', 5, 5, 1, 1); r('#e6e0d6', bok ? 11 : 10, 5, 1, 1); } if (bok) { r(h, 12, 6, 4, 2); r(h, 12, 8, 2, 1); } else { r(h, 6, 7, 4, 2); r(h, 7, 9, 2, 3); } break;
    case 'zolw': r(s, 5, 2, 6, 10); baza(); if (tyl) break; r(jasn(s, 30), bok ? 8 : 4, 9, bok ? 6 : 8, 2); r(CZERN, bok ? 9 : 5, 9, bok ? 5 : 6, 1); oczy(5, 10, 5); break;
    case 'balwan': r(s, 3, 1, 10, 11); r(s, 2, 3, 12, 7); r(sc, 3, 11, 10, 1); if (tyl) break; oczy(5, 10, 4); if (bok) { r('#e8822c', 12, 7, 4, 1); r('#e8822c', 12, 6, 2, 1); } else { r('#e8822c', 7, 6, 2, 2); r('#e8822c', 8, 7, 3, 1); } for (const [x, y] of bok ? [[9, 9], [11, 9]] : [[5, 9], [7, 10], [8, 10], [10, 9]]) r(CZERN, x, y, 1, 1); break;
    case 'drzewiec': baza(); r(sc, 5, 4, 1, 7); r(sc, 10, 6, 1, 5); r(h, 2, 0, 12, 4); r(h, 1, 2, 3, 4); r(h, 12, 2, 3, 4); r(jasn(h, 25), 4, -1, 5, 3); if (tyl) r(h, 3, 3, 10, 6); oczy(5, 10, 6); break;
    case 'bot':
      r('#6a7480', 7, 0, 1, 3); r(h, 6, -1, 3, 2); r(s, 3, 3, 10, 8); r(sc, 3, 10, 10, 1); r(sc, 2, 5, 1, 3); r(sc, 13, 5, 1, 3); r('#6a7480', 6, 11, 4, 1);
      if (!tyl) { r(CZERN, bok ? 7 : 4, 5, bok ? 6 : 8, 3); if (!bok) r(h, 5, 6, 2, 1); r(h, 9, 6, 2, 1); } break;
    case 'kot':
      r(s, 3, 1, 2, 3); r(s, 11, 1, 2, 3); r('#e8a0a0', 4, 2, 1, 1); r('#e8a0a0', 11, 2, 1, 1); baza(); r(sc, 7, 3, 2, 2);
      if (!tyl) { r(h, bok ? 9 : 6, 8, 4, 3); r('#c95f6a', bok ? 11 : 7, 8, bok ? 1 : 2, 1); oczy(5, 10, 5); } break;
    default: {
      const f = w.f || 'krotkie', dl = f === 'dlugie';
      if (dl) { r(h, 2, 4, bok ? 6 : 12, 11); r(hc, 2, 14, bok ? 6 : 12, 1); }
      baza(); if (w.g === 'elf' && !tyl) { if (bok) { r(s, 5, 5, 2, 3); r(s, 4, 3, 1, 3); } else { r(s, 1, 5, 2, 2); r(s, 0, 4, 1, 2); r(s, 13, 5, 2, 2); r(s, 15, 4, 1, 2); } }
      if (f === 'lysy') { r(jasn(s, 25), 5, 3, 3, 1); if (!tyl) { oczy(5, 10, 6); r(sc, bok ? 12 : 7, 8, bok ? 1 : 2, 1); } else r(sc, 4, 10, 8, 1); break; }
      if (f === 'kok') { r(h, 6, -1, 5, 4); r(hc, 6, 1, 5, 1); }
      if (tyl) { r(h, 3, 3, 10, dl ? 11 : 7); r(hc, 4, dl ? 13 : 9, 8, 1); if (!dl) r(h, 4, 2, 8, 1); }
      else { r(h, 4, 2, 8, 2); r(h, 3, 3, 10, 2); r(h, 3, 5, bok ? 4 : 1, dl ? 9 : 3); if (!bok) r(h, 12, 5, 1, dl ? 9 : 3); oczy(5, 10, 6); r(sc, bok ? 12 : 7, 8, bok ? 1 : 2, 1); }
    }
  }
  if (tyl && OGON.has(w.g)) { r(sc, 7, 4, 2, 5); r(sc, 5, 9, 6, 1); }
  if (!tyl) { zarost(r, w, bok); szkla(r, w, bok); }
}
function zarost(r, w, bok) {
  const b = w.b === true ? 'broda' : w.b || 'brak', h = w.bk || w.w, c = cien(h, .7); if (b === 'brak') return;
  const wasy = () => bok ? (r(h, 9, 10, 5, 1), r(h, 14, 9, 1, 1)) : (r(h, 4, 10, 8, 1), r(h, 3, 9, 1, 1), r(h, 12, 9, 1, 1), r(h, 5, 9, 1, 1), r(h, 10, 9, 1, 1));
  if (b === 'wasy' || b === 'kozia') wasy();
  if (b === 'kozia') r(h, bok ? 11 : 6, 11, bok ? 2 : 4, 3);
  if (b === 'zarost') for (const [x, y] of bok ? [[9, 10], [11, 11], [8, 9]] : [[4, 9], [5, 11], [7, 11], [9, 11], [11, 10]]) r(h, x, y, 1, 1);
  if (b === 'broda' || b === 'pejsy' || b === 'dluga') { r(h, bok ? 8 : 4, 9, bok ? 5 : 8, 3); r(h, bok ? 9 : 5, 12, bok ? 4 : 6, b === 'dluga' ? 6 : 2); if (!bok) { r(c, 7, 10, 2, 1); if (b === 'dluga') { r(h, 6, 17, 4, 2); r(c, 7, 13, 1, 4); } } }
  if (b === 'pejsy') { r(h, bok ? 5 : 2, 5, 1, 8); if (!bok) r(h, 13, 5, 1, 8); }
}
function szkla(r, w, bok) {
  if (w.ok === 'okulary') { if (bok) { r('#3a3440', 10, 4, 4, 1); r('#3a3440', 10, 7, 4, 1); r('#3a3440', 6, 5, 4, 1); } else { for (const x of [3, 9]) { r('#3a3440', x, 4, 4, 1); r('#3a3440', x, 7, 4, 1); r('#3a3440', x, 5, 1, 2); r('#3a3440', x + 3, 5, 1, 2); } r('#3a3440', 7, 5, 2, 1); } }
  if (w.ok === 'ciemne') { if (bok) { r('#17131b', 9, 5, 5, 3); r('#17131b', 5, 5, 4, 1); r('#6a7f94', 10, 5, 2, 1); } else { r('#17131b', 3, 5, 5, 3); r('#17131b', 8, 5, 5, 3); r('#6a7f94', 4, 5, 2, 1); r('#6a7f94', 9, 5, 2, 1); r('#17131b', 3, 5, 10, 1); } }
  if (w.ok === 'monokl') { const x = bok ? 10 : 9; r(ZLOTO, x, 4, 3, 1); r(ZLOTO, x, 7, 3, 1); r(ZLOTO, x - 1, 5, 1, 2); r(ZLOTO, x + 3, 5, 1, 2); r(ZLOTO, x + 3, 8, 1, 4); }
}
function nakrycie(r, w, k) {
  const z = ZLOTO, zc = '#b98a24', d = w.d, nk = w.nk || d, nc = cien(nk, .75), tyl = k === 3, bok = k === 2, y = ['zaba', 'sowa', 'kot', 'swinka', 'smok', 'niedzwiedz', 'orzel', 'balwan', 'kasztan', 'wieloryb'].includes(w.g) ? -1 : 0;
  const mitra = () => { const j = jasn(d, 60); r(nk, 2, -3, 12, 5); r(d, 4, -4, 8, 7); r(d, 5, -6, 6, 2); r(d, 7, -7, 2, 1); r(cien(d, .7), 4, 2, 8, 1); if (!tyl) { r(j, bok ? 9 : 7, -4, bok ? 1 : 2, 5); r(j, bok ? 8 : 6, -3, bok ? 3 : 4, 1); } r(j, 4, 1, 8, 1); if (!bok) for (const x of [2, 13]) { r(nk, x, 1, 1, 1); r(d, x, 2, 1, 2); } };
  switch (w.n) {
    case 'korona': r(z, 3, 1 + y, 10, 3); r(zc, 3, 3 + y, 10, 1); for (const x of [3, 6, 9, 12]) r(z, x, -2 + y, 1, 3); r('#c02a3e', 4, 0 + y, 2, 1); r('#c02a3e', 10, 0 + y, 2, 1); r('#c02a3e', 7, -1 + y, 2, 2); r('#7fd0e8', 7, 2 + y, 2, 1); break;
    case 'diadem': r(z, 3, 3 + y, 10, 1); r(z, 7, 1 + y, 2, 2); r('#7fd0e8', 7, 2 + y, 2, 1); break;
    case 'kapelusz': r(nk, 1, 3 + y, 14, 2); r(nk, 4, -1 + y, 8, 4); r(nc, 4, 2 + y, 8, 1); if (!tyl) r('#f4ead0', 12, -2 + y, 2, 4); break;
    case 'melonik': r(nk, 2, 3 + y, 12, 1); r(nk, 4, -1 + y, 8, 4); r(nk, 5, -2 + y, 6, 1); r(jasn(nk, 45), 5, -1 + y, 2, 1); r(nc, 4, 2 + y, 8, 1); break;
    case 'cylinder': r(CZERN, 2, 3 + y, 12, 1); r(CZERN, 4, -4 + y, 8, 7); r(d, 4, 1 + y, 8, 2); break;
    case 'beret': r(nk, 3, 1 + y, 11, 3); r(nk, 2, 2 + y, 2, 2); r(nk, 5, 0 + y, 8, 1); r(nk, 9, -1 + y, 1, 1); r(jasn(nk, 40), 5, 1 + y, 3, 1); break;
    case 'biret': r(nk, 3, 2 + y, 10, 2); r(nk, 4, 0 + y, 8, 2); r(nk, 2, -2 + y, 12, 2); r(jasn(nk, 45), 2, -2 + y, 12, 1); r(d, 7, -3 + y, 2, 1); break;
    case 'mitra': r('#f4ead0', 4, -1 + y, 8, 5); r('#f4ead0', 5, -3 + y, 6, 2); r('#f4ead0', 7, -5 + y, 2, 2); r(d, 7, -4 + y, 2, 8); r(d, 4, 2 + y, 8, 1); if (tyl) { r(d, 5, 5, 1, 6); r(d, 10, 5, 1, 6); } break;
    case 'admiral': r(nk, 0, 2 + y, 16, 2); r(nk, 1, 1 + y, 14, 1); r(nk, 3, -1 + y, 10, 2); r(nk, 5, -3 + y, 6, 2); r(z, 0, 3 + y, 16, 1); r(z, 7, 0 + y, 2, 2); r(w.pk || '#f4f0e8', bok ? 5 : 10, -5 + y, 3, 5); r(w.pk || '#f4f0e8', bok ? 4 : 12, -4 + y, 2, 5); break;
    case 'helm': case 'skrzydlaty': r('#aeb7c2', 3, 1 + y, 10, 4); r('#d3dae2', 4, 1 + y, 8, 1); r('#818b97', 3, 4 + y, 10, 1); if (!tyl) r('#aeb7c2', bok ? 11 : 7, 5, bok ? 1 : 2, 3);
      if (w.n === 'helm') { r(d, 7, -3 + y, 2, 4); r(d, 5, -2 + y, 2, 2); } else { r('#aeb7c2', 5, 0 + y, 6, 1); r('#e6ebf0', bok ? 5 : 1, -3 + y, 2, 6); r('#e6ebf0', bok ? 4 : 0, -5 + y, 2, 4); if (!bok) { r('#e6ebf0', 13, -3 + y, 2, 6); r('#e6ebf0', 14, -5 + y, 2, 4); } } break;
    case 'kask': r(nk, 3, -1, 10, 5); r(nk, 4, -2, 8, 1); r(jasn(nk, 30), 4, -2, 5, 2); r(cien(nk, .75), 3, 4, 10, 1); if (!bok) { r('#2a2d34', 2, 4, 2, 5); r('#2a2d34', 12, 4, 2, 5); } else r('#2a2d34', 5, 4, 3, 5); if (!tyl) r('#7fc4e0', bok ? 9 : 4, 1, bok ? 5 : 8, 2); break;
    case 'czapka': r(nk, 3, 1, 10, 3); r(nk, 2, -1, 12, 3); r(jasn(nk, 20), 3, -1, 10, 1); r('#f6f2ea', 3, 3, 10, 1); if (!tyl) { r('#17121d', bok ? 8 : 3, 4, bok ? 7 : 10, 1); r(ZLOTO, bok ? 10 : 7, 0, 2, 2); } break;
    case 'poroze': r(nk, 2, 3, 12, 2); r(nk, 4, 0, 8, 3); r(nk, 6, -2, 4, 2); for (const [x, b, sz, h] of [[3, -4, 1, 5], [1, -4, 1, 3], [2, -2, 1, 1], [0, -5, 1, 2], [5, -5, 1, 2], [4, -4, 1, 1], [12, -4, 1, 5], [14, -4, 1, 3], [13, -2, 1, 1], [15, -5, 1, 2], [10, -5, 1, 2], [11, -4, 1, 1]]) r('#c9a878', x, b, sz, h); break;
    case 'spiczasty': r(nk, 1, 3, 14, 2); r(nk, 4, 0, 8, 3); r(nk, 5, -2, 5, 2); r(nk, 6, -4, 3, 2); r(nk, 8, -6, 2, 2); r(nc, 4, 2, 8, 1); break;
    case 'kaptur': case 'maska': case 'mitramaska': r(nk, 3, 0, 10, 3); r(nk, 2, 2, 12, 2); r(jasn(nk, 18), 4, 0, 6, 1); if (tyl) { r(nk, 2, 3, 12, 11); if (w.n === 'mitramaska') mitra(); break; } r(nk, 2, 3, bok ? 6 : 2, 11); if (!bok) r(nk, 12, 3, 2, 11); r(nk, 3, 12, 10, 2);
      if (w.n !== 'kaptur') { r('#cfd3d8', bok ? 8 : 4, 4, bok ? 5 : 8, 8); r('#9aa0a8', bok ? 8 : 4, 11, bok ? 5 : 8, 1); r(CZERN, bok ? 11 : 5, 6, 2, 1); if (!bok) r(CZERN, 9, 6, 2, 1); r('#2f8f4a', bok ? 12 : 7, 4, bok ? 1 : 2, 8); if (!bok) r('#2f8f4a', 6, 8, 4, 1); if (w.st === 'lewoslawna') { r(d, 3, 2, 10, 1); r(d, bok ? 7 : 3, 3, 1, 9); if (!bok) r(d, 12, 3, 1, 9); } } if (w.n === 'mitramaska') mitra(); break;
  }
}
function skrzydla(r, w, k) {
  if (!w.sk || w.sk === 'brak') return; const s = w.s, c = cien(s, .8), j = jasn(s, 20);
  const para = (y, d) => {
    if (k !== 2) for (const l of [0, 1]) { const x = (a, sz) => l ? 16 - a - sz : a; r(s, x(-1 - d, 4), y, 4, 8); r(s, x(-3 - d, 3), y + 2, 3, 9); r(c, x(-4 - d, 1), y + 4, 1, 7); r(c, x(-2 - d, 1), y + 6, 1, 6); r(j, x(-1 - d, 3), y, 3, 1); }
    else { r(s, 1 - d, y, 6, 8); r(s, -1 - d, y + 3, 5, 8); r(c, 0 - d, y + 5, 1, 6); r(c, 2 - d, y + 7, 1, 4); r(j, 2 - d, y, 4, 1); }
  };
  if (w.sk === 'podwojne') para(14, -1); para(w.sk === 'podwojne' ? 6 : 10, w.sk === 'podwojne' ? 1 : 0);
}
function peleryna(r, w, k) { if (!w.pl) return; const p = w.pl, c = cien(p, .75); if (k === 3) { r(p, 3, 12, 10, 10); r(p, 2, 14, 12, 8); r(c, 5, 14, 1, 8); r(c, 10, 14, 1, 8); r(c, 2, 21, 12, 1); } else if (k === 2) { r(p, 2, 12, 5, 10); r(c, 2, 14, 1, 8); } else { r(p, 1, 13, 14, 9); r(c, 1, 21, 14, 1); } }
function wzor(r, w, k) {
  const bok = k === 2, tyl = k === 3, d = w.d; if (!w.z || w.z === 'brak') return;
  if (w.z === 'tecza') return TECZA.forEach((t, i) => r(t, 4, 13 + i, 8, 1));
  if (w.z === 'prazki') { for (const x of [4, 6, 9, 11]) r(jasn(w.u, 38), x, 13, 1, 6); return; }
  if (w.z === 'moro') { for (const [x, y] of [[4, 13], [9, 15], [5, 17], [10, 18], [7, 13]]) r(cien(w.u, .7), x, y, 2, 1); for (const [x, y] of [[8, 14], [4, 15], [10, 13]]) r(jasn(w.u, 35), x, y, 2, 1); return; }
  if (tyl) return; const o = bok ? 2 : 0;
  if (w.z === 'gwiazdy') for (const [x, y] of [[7, 13], [9, 14], [10, 16], [9, 18], [7, 19], [5, 18], [4, 16], [5, 14]]) r(ZLOTO, Math.min(11, x + o), y, 1, 1);
  if (w.z === 'medale') { for (const [x, y, c] of [[9, 14, '#c02a3e'], [10, 14, ZLOTO], [11, 14, '#4a78c8']]) { r(c, x, y, 1, 1); r(ZLOTO, x, y + 1, 1, 1); } if (!bok) r(ZLOTO, 4, 14, 2, 1); }
  if (w.z === 'krzyz') { r(d, 7 + o, 13, 2, 6); r(d, 5 + o, 15, 6 - o, 1); }
  if (w.z === 'anarchia') { r(CZERN, 5 + o, 13, 6 - o, 6); r(d, 7 + o, 14, 2, 1); r(d, 6 + o, 15, 1, 3); r(d, 9 + (o ? 1 : 0), 15, 1, 3); r(d, 6 + o, 16, 4 - o / 2, 1); }
  if (w.z === 'partia') { r('#f6f2ea', 5 + o, 14, 5, 3); r('#3a5fa8', 5 + o, 14, 5, 1); r('#c02a3e', 5 + o, 15, 5, 1); r('#c02a3e', 5 + o, 17, 1, 1); r('#c02a3e', 8 + o, 17, 1, 1); }
  if (w.z === 'barwy') { r('#d4252f', 4, 12, 4, 8); r('#eda22e', 8, 12, 4, 8); r(CZERN, 6, 15, 4, 2); for (const x of [6, 8, 9]) r(CZERN, x, 14, 1, 1); }
  if (w.z === 'szarfa') for (let i = 0; i < 7; i++) r('#c02a3e', 4 + i, 12 + i, 2, 1);
}
function cialo(r, w, k, f) {
  const u = w.u, uc = cien(u, .75), uj = jasn(u, 24), d = w.d, bok = k === 2, tyl = k === 3, m = f ? 1 : 0, sk = w.st === 'lewoslawna' ? '#4a4452' : w.s, g = w.t ? 1 : 0;
  const nogi = kol => { r(kol, 5, 20, 2, 3 - (f === 1 ? 1 : 0)); r(kol, 9, 20, 2, 3 - (f === 2 ? 1 : 0)); r(CZERN, 5, 22 - (f === 1 ? 1 : 0), 2, 1); r(CZERN, 9, 22 - (f === 2 ? 1 : 0), 2, 1); };
  if (['szata', 'plaszcz', 'toga'].includes(w.st)) {
    r(u, 4, 12, 8, 8); r(u, 3 - g, 14, 10 + 2 * g, 8); r(uc, 3 - g, 21, 10 + 2 * g, 2); r(uc, 3 + m, 16, 1, 6); r(uc, 12 - m, 16, 1, 6);
    if (w.st === 'plaszcz') {
      const gr = '#f6efe2'; r(gr, 3, 12, 10, 3); for (const x of [4, 7, 10]) r(CZERN, x, 13, 1, 1); r(gr, 3, 21, 10, 2); for (const x of [4, 8, 11]) r(CZERN, x, 22, 1, 1);
      if (!tyl) { r(gr, bok ? 10 : 7, 15, 2, 6); r(d, bok ? 10 : 7, 14, 2, 2); }
    } else if (w.st === 'toga') { if (!tyl) { if (!bok) { r(d, 5, 12, 1, 9); r(d, 10, 12, 1, 9); } if (bok) { r('#f6f2ea', 9, 12, 3, 1); r(ZLOTO, 9, 13, 1, 2); r(ZLOTO, 10, 15, 2, 4); r(ZLOTO, 9, 16, 3, 2); r('#a02838', 10, 16, 1, 2); } else { r('#f6f2ea', 6, 12, 4, 1); r(ZLOTO, 6, 13, 1, 2); r(ZLOTO, 9, 13, 1, 2); r(ZLOTO, 7, 15, 2, 4); r(ZLOTO, 6, 16, 4, 2); r('#a02838', 7, 16, 2, 2); } } r(d, 3, 20, 10, 1); }
    else if (!tyl) { r(d, bok ? 10 : 7, 12, 2, 10); r(d, 4, 12, 8, 1); } else r(d, 4, 12, 8, 1);
    r(uj, 4, 15, 1, 5);
  } else if (w.st === 'lewoslawna') {
    // Czarna szata z peleryną, stuła i lamówki w barwie stopnia, na piersi mały krzyż.
    const dc = cien(d, .7); r(u, 4, 12, 8, 10); r(u, 2 - g, 15, 12 + 2 * g, 8); r(uc, 2 - g, 21, 12 + 2 * g, 1); r(d, 2 - g, 22, 12 + 2 * g, 1);
    if (tyl) { r(uj, 5, 13, 1, 8); r(uj, 10, 13, 1, 8); r(d, 2, 17, 12, 1); }
    else if (bok) { r(d, 9, 12, 2, 9); r(dc, 9, 20, 2, 1); r(dc, 11, 12, 1, 10); }
    else { r(d, 4, 14, 2, 7); r(d, 10, 14, 2, 7); r(dc, 4, 20, 2, 1); r(dc, 10, 20, 2, 1); r('#c9ced6', 7, 15, 2, 5); r('#c9ced6', 6, 16, 4, 1); r(d, 2, 17, 1, 5); r(d, 13, 17, 1, 5); }
  } else if (w.st === 'suknia') {
    nogi(sk); r(u, 4, 12, 8, 5); r(uc, 5, 16, 6, 1); r(d, 5, 16, 6, 1); r(u, 4, 17, 8, 2); r(u, 3, 18, 10, 3); r(u, 2, 20, 12, 1); r(uc, 2, 21, 12, 1); r(uc, 6, 18, 1, 3); r(uc, 10, 18, 1, 3); r(uj, 4, 18, 1, 2); if (!tyl) r(sk, bok ? 10 : 6, 12, bok ? 2 : 4, 1);
  } else if (w.st === 'zbroja') {
    nogi(cien(u, .85)); r(u, 4, 12, 8, 8); r(uj, 5, 13, 6, 1); r(uc, 7, 14, 2, 5); r(uc, 4, 19, 8, 1); r(d, 4, 18, 8, 1); r(uj, 2, 12, 3, 2); r(uj, 11, 12, 3, 2);
  } else {
    nogi(w.st === 'mundur' ? cien(u, .55) : w.st === 'sweter' ? '#4a4452' : cien(u, .8)); r(u, 4, 12, 8, 8); r(uc, 4, 19, 8, 1); if (g) { r(u, 3, 14, 10, 5); r(uc, 3, 19, 10, 1); }
    if (w.st === 'garnitur') { if (!tyl) { r('#f6f2ea', bok ? 9 : 6, 12, bok ? 3 : 4, 4); r(d, bok ? 10 : 7, 12, 2, 5); } }
    else if (w.st === 'sweter') { for (let i = 0; i < 4; i++) r(uc, 4 + i * 2, 14 + i % 2 * 2, 1, 1); r(uc, 5, 12, 6, 1); }
    else { r(d, 4, 17, 8, 1); r(d, 3, 12, 2, 1); r(d, 11, 12, 2, 1); if (!tyl) { r(d, bok ? 10 : 8, 14, 1, 1); r(d, bok ? 10 : 8, 16, 1, 1); if (!bok) r('#c02a3e', 5, 14, 2, 1); } }
  }
  wzor(r, w, k);
  if (w.g === 'zolw' && tyl) { r(w.w, 4, 12, 8, 8); r(w.w, 3, 13, 10, 6); r(cien(w.w, .7), 6, 14, 4, 4); r(cien(w.w, .7), 3, 16, 10, 1); }
  if (w.g === 'pingwin' && !tyl && w.st !== 'zbroja') r('#f6f2ea', 6, 17, 4, 3);
  const a = f === 1 ? 1 : f === 2 ? -1 : 0, rk = w.st === 'lewoslawna' ? u : uc, sz = ['toga', 'lewoslawna'].includes(w.st) || w.n === 'maska' ? 3 : 2;
  if (bok) { r(rk, 6 + a, 14, 3, 5); r(sk, 6 + a, 19, 3, 1); } else { r(rk, 4 - sz - g, 13 + Math.max(0, a), sz, 5); r(rk, 12 + g, 13 + Math.max(0, -a), sz, 5); r(sk, 2 - g, 18 + Math.max(0, a), 2, 1); r(sk, 12 + g, 18 + Math.max(0, -a), 2, 1); }
  if (w.st === 'lewoslawna') { if (bok) r(d, 6 + a, 18, 3, 1); else { r(d, 1 - g, 17 + Math.max(0, a), 3, 1); r(d, 12 + g, 17 + Math.max(0, -a), 3, 1); if (!tyl && w.p === 'krzyz') { r('#24563a', 0, 18, 4, 4); r('#9fd0ae', 1, 19, 1, 2); r('#f6f2ea', 0, 21, 4, 1); } } }
  if (w.lc && !tyl && w.st !== 'toga') { r(ZLOTO, 5, 13, 1, 2); r(ZLOTO, 10, 13, 1, 2); r(ZLOTO, 6, 15, 1, 1); r(ZLOTO, 9, 15, 1, 1); r(ZLOTO, 7, 16, 2, 2); }
}
// Przedmiot w ręku; z tyłu widać go po przeciwnej stronie.
function trzyma(rr, w, k) {
  if (!w.p || w.p === 'brak') return; const l = k === 3, x0 = k === 2 ? -3 : 0, D = '#6b4a2c', M = '#c3ccd6', MC = '#7f8a97', pk = w.pk || '#7fd0e8';
  const r = (c, x, y, sz = 1, wy = 1) => rr(c, l ? 16 - x - sz : x + x0, y, sz, wy);
  const kostur = () => { r(D, 15, 2, 1, 21); r(cien(D, .7), 15, 12, 1, 1); r(D, 14, 1, 1, 2); r(D, 16, 1, 1, 2); r(pk, 14, -2, 3, 3); r('#ffffff', 14, -2, 1, 1); };
  const mlot = () => { r(D, 15, 8, 1, 14); r(M, 12, 4, 7, 5); r(MC, 12, 8, 7, 1); r('#eef3f8', 13, 5, 2, 1); };
  switch (w.p) {
    case 'kostur': kostur(); break;
    case 'krzyz': { const o = w.st === 'lewoslawna' ? 1 : 0; r(o ? '#5a5464' : D, 15 + o, 3, 1, 20); r(pk, 15 + o, -4, 1, 7); r(pk, 13 + o, -2, 5, 1); break; }
    case 'mlot': mlot(); break;
    case 'mlottopor': mlot(); r(D, 0, 8, 1, 14); r(M, -3, 5, 3, 6); r(MC, -4, 6, 1, 4); r(M, 1, 6, 2, 3); for (const [x, y] of [[18, 1], [17, 2], [18, 3], [-4, 2], [-3, 3], [-4, 4], [11, 2]]) r('#ffe45e', x, y, 1, 1); break;
    case 'miecz': r(w.pk || '#e6edf4', 15, 3, 2, 13); r('#ffffff', 15, 4, 1, 10); r(ZLOTO, 13, 16, 6, 1); r(D, 15, 17, 2, 3); break;
    case 'regalia': r(ZLOTO, 15, 7, 1, 14); r(ZLOTO, 14, 5, 3, 3); r('#c02a3e', 15, 6, 1, 1); r('#e6edf4', 0, 4, 1, 13); r(ZLOTO, -2, 17, 5, 1); r(D, 0, 18, 1, 3); break;
    case 'laska': r(CZERN, 15, 10, 1, 13); r(pk, 14, 8, 3, 3); break;
    case 'widly': r(CZERN, 15, 4, 1, 19); r(CZERN, 13, 3, 5, 1); for (const x of [13, 15, 17]) r(CZERN, x, -1, 1, 4); break;
    case 'flaga': r(CZERN, 15, -3, 1, 26); r('#d4252f', 16, -2, 3, 8); r('#eda22e', 19, -2, 3, 8); r(CZERN, 18, 1, 2, 2); break;
    case 'berloz': r(pk, 15, 9, 1, 13); r(pk, 14, 3, 3, 1); r(pk, 14, 7, 3, 1); r(pk, 13, 4, 1, 3); r(pk, 17, 4, 1, 3); r(pk, 13, 10, 5, 1); break;
    case 'torebka': r(pk, 14, 17, 1, 3); r(pk, 17, 17, 1, 3); r(pk, 14, 16, 4, 1); r(pk, 13, 19, 6, 4); r(ZLOTO, 15, 20, 2, 1); break;
    case 'bulawa': r(ZLOTO, 15, 11, 1, 10); r(ZLOTO, 14, 8, 3, 4); r('#c02a3e', 15, 9, 1, 1); break;
    case 'szabla': r('#e6edf4', 15, 10, 1, 9); r('#e6edf4', 16, 7, 1, 5); r(ZLOTO, 14, 18, 3, 1); break;
    case 'ksiega': r(pk, 12, 16, 5, 6); r('#f6f2ea', 13, 21, 4, 1); r(ZLOTO, 14, 18, 1, 2); break;
  }
}
// Gwardzista Krula: szkarłatna szata do ziemi, gładki hełm z wąskim wizjerem i pika.
function gwardzista(r, k) {
  const R = '#b3202f', C = '#7f1420', J = '#d8404c', bok = k === 2, tyl = k === 3;
  r(R, 3, 11, 10, 12); r(R, 2, 13, 12, 10); r(R, 1, 17, 14, 6); r(C, 1, 22, 14, 1); r(J, 3, 13, 1, 8);
  if (bok) { r(C, 7, 13, 1, 9); r(C, 11, 15, 1, 7); } else { r(C, 5, 14, 1, 8); r(C, 10, 14, 1, 8); if (!tyl) { r(C, 7, 12, 2, 11); r(ZLOTO, 6, 12, 4, 1); r(ZLOTO, 7, 13, 2, 1); } }
  r(R, 5, -2, 6, 2); r(R, 4, -1, 8, 12); r(R, 3, 1, 10, 9); r(R, 2, 8, 12, 4); r(C, 2, 11, 12, 1); r(J, 5, -1, 2, 5); r(J, 4, 1, 1, 3);
  if (tyl) r(C, 7, 0, 2, 11); else if (bok) { r('#17131b', 8, 5, 5, 2); r('#17131b', 11, 7, 2, 3); r('#5a1a24', 9, 5, 2, 1); } else { r('#17131b', 4, 5, 8, 2); r('#17131b', 7, 7, 2, 3); r('#5a1a24', 5, 5, 2, 1); }
  const x = bok ? 13 : 15; r('#3a3440', x, -7, 1, 30); r('#dfe6ee', x, -11, 1, 4); r('#dfe6ee', x - 1, -9, 3, 2); r(ZLOTO, x - 1, -7, 3, 1); r(C, x - 2, 15, 3, 2);
}
// Żołnierz w białej zbroi: pełny hełm z ciemną osłoną oczu, płyty na piersi, ramionach i nogach.
// Biały pancerz noszą żołnierze, granatowy funkcjonariusze KKOP.
function pancerz(r, k, f, kolor) {
  const [W, S, L, D] = kolor === 'kkop' ? ['#2f5596', '#1f3b70', '#c9d6ea', '#141b2b'] : ['#f5f6f8', '#c3c9d2', '#8b94a1', '#2a2e37'], bok = k === 2, tyl = k === 3, a = f === 1 ? 1 : f === 2 ? -1 : 0;
  for (const [x, u] of bok ? [[5 - a, f === 2], [8 + a, f === 1]] : [[4, f === 1], [9, f === 2]]) { const g = u ? 1 : 0; r(D, x, 19, 3, 1); r(W, x, 20 - g, 3, 3); r(S, x, 21 - g, 3, 1); r(L, x, 22 - g, 3, 1); }
  r(W, 4, 12, 8, 7); r(S, 4, 16, 8, 1); r(D, 4, 18, 8, 1); r(S, bok ? 6 : 5, 18, 2, 1); r(S, 9, 18, 2, 1);
  if (tyl) { r(S, 5, 13, 6, 3); r(L, 7, 13, 2, 3); } else if (!bok) { r(L, 7, 13, 2, 3); r('#c02a3e', 9, 13, 1, 2); r(ZLOTO, 10, 13, 1, 2); }
  if (bok) { r(W, 5, 12, 5, 3); r(L, 5, 14, 5, 1); r(D, 6 + a, 15, 3, 1); r(W, 6 + a, 16, 3, 3); r(S, 6 + a, 18, 3, 1); }
  else for (const [x, y] of [[1, Math.max(0, a)], [12, Math.max(0, -a)]]) { r(W, x, 12, 3, 3); r(L, x, 14, 3, 1); r(D, x + (x < 5 ? 1 : 0), 15 + y, 2, 1); r(W, x + (x < 5 ? 1 : 0), 16 + y, 2, 3); }
  r(D, 5, 11, 6, 1); r(W, 5, -2, 6, 1); r(W, 4, -1, 8, 12); r(W, 3, 1, 10, 9); r(S, 3, 9, 10, 1); r(S, 4, 10, 8, 1); r('#ffffff', 5, -1, 2, 3);
  if (tyl) { r(S, 7, -1, 2, 9); r(L, 4, 8, 8, 1); }
  else if (bok) { r('#141a26', 7, 3, 7, 4); r('#5f83a6', 9, 3, 3, 1); r(L, 5, 4, 1, 4); r(D, 11, 8, 2, 1); }
  else { r('#141a26', 3, 3, 10, 4); r('#5f83a6', 4, 3, 3, 1); r('#33465e', 4, 4, 2, 1); r(L, 2, 4, 1, 4); r(L, 13, 4, 1, 4); r(D, 6, 8, 4, 1); r(L, 7, 9, 2, 1); }
}
// Straż Świątynna: uduchowieni paladyni. Czarna szata z kapturem i zielonymi lamówkami, maska z krzyżem, półpancerz i halabarda.
function paladyn(r, k, f) {
  const C = '#29272f', J = '#413e4a', G = '#2f8f4a', M = '#cfd3d8', S = '#8f96a1', bok = k === 2, tyl = k === 3, a = f === 1 ? 1 : f === 2 ? -1 : 0, x = 15;
  r(C, 4, 12, 8, 10); r(C, 2, 16, 12, 6); r(G, 2, 22, 12, 1); r(J, 4 + Math.max(0, a), 18, 1, 4); r(J, 11 + Math.min(0, a), 18, 1, 4);
  if (tyl) { r(S, 4, 12, 8, 5); r(M, 5, 12, 6, 4); r(G, 7, 12, 2, 5); }
  else if (bok) { r(S, 5, 12, 7, 6); r(M, 7, 12, 5, 5); r(G, 10, 13, 1, 4); r(G, 8, 19, 2, 3); }
  else { r(S, 4, 12, 8, 6); r(M, 5, 12, 6, 5); r(G, 7, 12, 2, 5); r(G, 5, 14, 6, 1); r(G, 5, 19, 2, 3); r(G, 9, 19, 2, 3); }
  r(ZLOTO, 4, 18, 8, 1);
  if (bok) { r(M, 5, 12, 4, 3); r(S, 5, 14, 4, 1); r(J, 7, 15, 4, 3); r(C, 11, 16, 3, 2); } else for (const o of [1, 12]) { r(M, o, 12, 3, 3); r(S, o, 14, 3, 1); r(J, o, 15, 3, 3); r(G, o, 18, 3, 1); }
  r(C, 4, -1, 8, 2); r(C, 3, 0, 10, 3); r(C, 2, 2, 12, 10); r(J, 5, -1, 4, 1); r(J, 3, 2, 1, 6);
  if (!tyl) { const o = bok ? 8 : 4, w = bok ? 6 : 8; r(G, o - 1, 3, w + 1, 1); r(G, o - 1, 4, 1, 8); if (!bok) r(G, 12, 4, 1, 8); r(M, o, 4, w, 7); r(S, o, 10, w, 1); r(G, bok ? 11 : 7, 4, bok ? 1 : 2, 2); r(G, bok ? 11 : 7, 9, bok ? 1 : 2, 2); r(CZERN, bok ? 9 : 5, 6, 2, 1); r(CZERN, bok ? 12 : 9, 6, bok ? 1 : 2, 1); } else r(G, 3, 11, 10, 1);
  r('#5a4030', x, -6, 1, 29); r('#e6ebf0', x, -11, 1, 6); r('#aeb7c2', x + 1, -4, 1, 3); r('#dfe6ee', x + 2, -5, 1, 5); r('#ffffff', x + 3, -7, 1, 9); r('#aeb7c2', x - 1, -3, 1, 1); r('#aeb7c2', x - 2, -4, 1, 1); r(G, x - 1, 3, 3, 1); r(C, x - 1, 15, 3, 2);
}
const bron = { bbk: ['#5b6472', '#8c97a6'], zolnierz: ['#2f333b', '#6d7683'] };
function karabin(r, k, b, reka) {
  if (!b) return; const [m, j] = b;
  if (k === 3) { r(m, 13, 5, 2, 8); r(m, 14, 2, 1, 3); r(j, 13, 5, 1, 6); return; }
  // Z boku lufa skierowana w górę, nie w przechodniów.
  if (k === 2) { for (let i = 0; i < 13; i++) { const y = 20 - Math.round(i * .85); r(m, 4 + i, y, 1, i < 3 ? 4 : i > 9 ? 1 : 3); if (i > 2 && i < 10) r(j, 4 + i, y, 1, 1); } r(m, 9, 18, 2, 3); r(reka, 7, 18, 2, 2); r(reka, 11, 14, 2, 2); return; }
  // Trzymany skośnie na piersi, kolbą w dół.
  for (let i = 0; i < 18; i++) { const y = 20 - Math.round(i * .62); r(m, i - 1, y, 1, i < 4 ? 4 : i > 12 ? 1 : 3); if (i > 3 && i < 13) r(j, i - 1, y, 1, 1); }
  r(m, 6, 18, 3, 4); r(m, 5, 14, 3, 1); r(m, 13, 10, 1, 1); r(reka, 3, 19, 2, 2); r(reka, 10, 15, 2, 2);
}
const pamiec = new Map();
// Płótno postaci: stopy na dole, z boków miejsce na skrzydła i przedmioty, u góry na nakrycia głowy.
export const SZ = 34, WY = 36;
// Mały gremlin: o połowę niższy od człowieka, z długimi uszami na boki, w za dużej szacie i z laską.
function gremlin(r, w, k, f) {
  const s = w.s, sc = cien(s, .78), sj = jasn(s, 26), u = w.u, uc = cien(u, .72), uj = jasn(u, 22), d = w.d, dc = cien(d, .8), h = w.w, bok = k === 2, tyl = k === 3, a = f === 1 ? 1 : 0, b = f === 2 ? 1 : 0;
  r(sc, bok ? 6 : 5, 22 - a, 2, 1); r(sc, 9, 22 - b, 2, 1);
  r(u, 5, 15, 6, 2); r(u, 4, 16, 8, 5); r(u, 3, 19, 10, 3); r(uc, 3, 21, 10, 1); r(uj, 4, 17, 1, 3);
  if (bok) { r(d, 10, 16, 2, 5); r(uc, 6 + a - b, 16, 4, 3); r(s, 8 + a - b, 19, 2, 1); }
  else { r(uc, 2, 16, 2, 3); r(uc, 12, 16, 2, 3); r(s, 2, 19, 2, 1); r(s, 12, 19, 2, 1); if (!tyl) { r(d, 6, 16, 4, 5); r(dc, 7, 16, 2, 5); r(cien(u, .5), 5, 18, 6, 1); } else r(uc, 7, 17, 2, 4); }
  if (bok) { r(s, 4, 7, 8, 8); r(s, 12, 9, 1, 4); r(sc, 5, 14, 7, 1); r(s, 0, 8, 6, 3); r(s, -3, 8, 4, 2); r(sc, 0, 10, 5, 1); r('#d79a8c', -1, 9, 5, 1); }
  else {
    r(s, 4, 7, 8, 8); r(s, 3, 8, 10, 6); r(sc, 4, 14, 8, 1);
    for (const m of [0, 1]) { const e = (c, x, y, sz, wy) => r(c, m ? 16 - x - sz : x, y, sz, wy); e(s, 0, 9, 4, 3); e(s, -3, 8, 4, 3); e(s, -5, 7, 3, 2); e(sc, -1, 11, 4, 1); if (!tyl) { e('#d79a8c', -2, 9, 4, 1); e('#d79a8c', 1, 10, 2, 1); } }
  }
  r(sj, 6, 7, 4, 1); if (tyl) for (const y of [11, 13]) r(h, 4, y, 8, 1); else if (bok) { r(h, 4, 11, 1, 3); r(h, 5, 13, 1, 1); } else for (const x of [3, 12]) r(h, x, 12, 1, 2); for (const x of [5, 8, 10]) r(h, x, 6, 1, 1);
  if (bok) { r(sc, 9, 8, 3, 1); r('#f1ecc4', 9, 9, 3, 2); r(w.o || CZERN, 11, 9, 1, 2); r(sc, 11, 12, 2, 1); }
  else if (!tyl) { r(sc, 5, 8, 2, 1); r(sc, 9, 8, 2, 1); r('#f1ecc4', 4, 9, 3, 2); r('#f1ecc4', 9, 9, 3, 2); r(w.o || CZERN, 5, 9, 2, 2); r(w.o || CZERN, 9, 9, 2, 2); r(sj, 7, 11, 2, 1); r(sc, 6, 13, 4, 1); }
  if (w.p === 'laska') { const x = tyl ? 1 : 14, c = w.pk || '#8a5a30'; r(c, x, 15, 1, 8); r(jasn(c, 30), x, 15, 1, 1); r(c, x - 1, 16, 1, 1); if (bok) { r(uc, 10, 17, 3, 2); r(s, 13, 18, 1, 1); } }
}
// Gnom: wzrostem dorównuje gremlinowi, ma spiczastą czapkę, wielki nos i brodę do pasa. Zakrywa twarz chustą, gdy ma pole m.
function gnom(r, w, k, f) {
  const s = w.s, sc = cien(s, .8), u = w.u, uc = cien(u, .7), uj = jasn(u, 20), b = w.w, bc = cien(b, .8), n = w.nk, nc = cien(n, .72), nj = jasn(n, 26), bok = k === 2, tyl = k === 3, a = f === 1 ? 1 : 0, e = f === 2 ? 1 : 0;
  r('#1c1a1e', bok ? 5 + a : 4, 21 - a, 4, 2); r('#1c1a1e', bok ? 8 - a : 8, 21 - e, 4, 2);
  r(u, 4, 14, 8, 7); r(u, 3, 15, 10, 5); r(uc, 3, 19, 10, 1); r(uj, 4, 14, 1, 4); r('#3a2a1c', 3, 18, 10, 1); r('#c9a24a', bok ? 10 : 7, 18, 2, 1);
  if (bok) { r(uc, 6 + a - e, 15, 4, 3); r(s, 8 + a - e, 17, 2, 2); } else { r(uc, 1, 15, 3, 3); r(uc, 12, 15, 3, 3); r(s, 1, 18, 2, 1); r(s, 13, 18, 2, 1); for (let i = 0; i < 6; i++) r('#8a6a2a', 4 + i * 1.4 | 0, 14 + (i >> 1), 1, 2); }
  r(s, 4, 7, 8, 6); r(s, 3, 8, 10, 4); if (!bok) { r(s, 1, 8, 2, 3); r(s, 13, 8, 2, 3); r(sc, 1, 10, 2, 1); r(sc, 13, 10, 2, 1); } else r(sc, 4, 8, 2, 3);
  if (tyl) { r(b, 4, 8, 8, 5); r(bc, 5, 12, 6, 1); }
  else if (bok) { r(b, 6, 11, 7, 4); r(b, 7, 15, 5, 2); r(bc, 7, 14, 5, 1); r('#1d1720', 10, 8, 1, 2); r(sc, 12, 9, 3, 2); r(jasn(s, 16), 12, 9, 2, 1); r(b, 9, 7, 3, 1); }
  else { r(b, 3, 11, 10, 3); r(b, 4, 14, 8, 2); r(b, 6, 16, 4, 2); r(bc, 5, 13, 6, 1); r(bc, 7, 15, 2, 2); r('#1d1720', 5, 8, 2, 2); r('#1d1720', 9, 8, 2, 2); r(b, 4, 7, 3, 1); r(b, 9, 7, 3, 1); r(sc, 7, 9, 2, 3); r(jasn(s, 16), 7, 9, 2, 1); }
  // Czapka z opadającym czubkiem.
  r(n, 3, 5, 10, 2); r(nc, 3, 6, 10, 1); r(n, 4, 2, 8, 3); r(n, 5, 0, 6, 2); r(n, 6, -2, 5, 2); r(n, 8, -4, 4, 2); r(nc, 11, -3, 2, 2); r(nj, 5, 2, 1, 3); r(nj, 6, 0, 1, 2);
}
// Mała istota siada na poduszce, a przy mównicy staje na podeście, żeby było ją widać zza blatu.
export const podwyzszenie = (w, n, x, y, siedzi) => w.g !== 'gremlin' ? 0 : siedzi ? 5 : n === 'senat' && x === POKOJE.senat.mownica[0] && y === POKOJE.senat.mownica[1] ? 7 : 0;
export function postac(w, k, f) {
  const id = JSON.stringify(w) + k + f; let c = pamiec.get(id); if (c) return c;
  if (pamiec.size > 1500) pamiec.clear();
  const s = plotno(SZ, WY), g = s.getContext('2d'), r = rysik(g, 9, 12), kk = k === 1 ? 2 : k;
  if (w.g === 'gremlin') gremlin(r, w, kk, f); else if (w.g === 'gnom') gnom(r, w, kk, f); else if (w.g === 'gwardzista') gwardzista(r, kk); else if (w.g === 'paladyn') paladyn(r, kk, f); else if (w.g === 'pancerz') { if (kk === 3) karabin(r, kk, bron[w.kar], w.s); pancerz(r, kk, f, w.kolor); if (kk !== 3) karabin(r, kk, bron[w.kar], w.s); } else {
  if (kk === 3 && w.kar) karabin(r, kk, bron[w.kar], w.s);
  if (kk !== 3) { skrzydla(r, w, kk); peleryna(r, w, kk); } else trzyma(r, w, kk);
  cialo(r, w, kk, f); if (kk === 3) { peleryna(r, w, kk); skrzydla(r, w, kk); } glowa(r, w, kk); nakrycie(r, w, kk); if (kk !== 3) trzyma(r, w, kk); if (kk !== 3 && w.kar) karabin(r, kk, bron[w.kar], w.s);
  if (w.kar === 'bbk' && kk !== 3) r('#dfe6ee', kk === 2 ? 6 : 12, 7, 1, 4);
  }
  c = plotno(SZ, WY); const h = c.getContext('2d');
  // Ciemny obrys odcina postać od tła.
  const o = plotno(SZ, WY), q = o.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1d1720'; q.fillRect(0, 0, SZ, WY);
  if (k === 1) { h.translate(SZ, 0); h.scale(-1, 1); }
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) h.drawImage(o, x, y);
  h.drawImage(s, 0, 0); pamiec.set(id, c); return c;
}

const PALADYN = { g: 'paladyn' }, ZOLNIERZ = { g: 'pancerz', kar: 'zolnierz', s: '#dfe3e9' }, KKOP = { ...ZOLNIERZ, kolor: 'kkop' };
// Strażnicy są częścią wystroju; twarze i włosy różnią się zależnie od miejsca.
export function straznik(rodzaj, x, y) {
  if (rodzaj === 'kkop') return KKOP;
  const wyb = (l, n) => l[Math.floor(los(x, y, n) * l.length)], s = wyb(['#f0c8a4', '#e0ac82', '#b87c54', '#8a5a3c'], 3), w = wyb(['#2a2024', '#4a3324', '#7a5a38', '#8d8a90'], 5);
  if (rodzaj === 'gwardia') return { g: 'gwardzista' }; if (rodzaj === 'swiatynna') return PALADYN;
  if (rodzaj === 'bbk') return { g: 'czlowiek', s, w, f: wyb(['krotkie', 'krotkie', 'lysy'], 7), st: 'garnitur', u: '#26252d', d: '#0e0d11', ok: 'ciemne', kar: 'bbk' };
  if (ZALOGA[rodzaj]) return { g: 'czlowiek', s, w, f: wyb(['krotkie', 'krotkie', 'krotkie', 'kok'], 7), ...ZALOGA[rodzaj](wyb) };
  return ZOLNIERZ;
}
// Załoga KEFO: oficerowie w granacie, piloci, obsługa techniczna w żółci i agenci Koronnego Wywiadu Wojskowego.
const ZALOGA = {
  oficer: w => ({ st: 'mundur', u: '#22365e', d: '#f0c64a', n: w(['czapka', 'czapka', 'czapka', 'brak'], 9), nk: '#182848', z: w(['brak', 'medale', 'medale'], 11), b: w(['brak', 'brak', 'wasy', 'zarost'], 13) }),
  pilot: w => ({ st: 'mundur', u: '#5c6a4a', d: '#c02a3e', n: w(['kask', 'kask', 'brak'], 9), nk: '#e4e8ec' }), mechanik: () => ({ st: 'mundur', u: '#d8a81e', d: '#2a2d34', n: 'kask', nk: '#e0b438' }), agent: () => ({ st: 'garnitur', u: '#1f222a', d: '#0e0d11', ok: 'ciemne' })
};
// Pojazdy widziane z boku, przodem w prawo; y = 0 to dach, koła kończą się na 33.
function kolo(r, x) { r('#0c0b0f', x - 5, 22, 10, 12); r('#0c0b0f', x - 6, 23, 12, 10); r('#aeb7c2', x - 3, 25, 6, 6); r('#5b6472', x - 1, 27, 2, 2); }
function limuzyna(r) {
  const K = '#1b1a22', J = '#3d3c4a', G = '#2b3a4a'; r('rgba(20,10,25,.3)', 1, 31, 116, 4);
  r(K, 24, 1, 66, 14); r(K, 20, 4, 75, 11); r(K, 16, 8, 84, 7); r(K, 1, 14, 116, 14); r(K, 0, 16, 118, 10); r(J, 25, 1, 64, 1); r(J, 2, 14, 114, 1);
  for (const [x, w] of [[23, 13], [38, 16], [56, 16], [74, 13]]) { r(G, x, 4, w, 9); r('#6f8ca0', x + 1, 4, 4, 1); r('#48607a', x + 1, 5, 2, 7); } r(G, 88, 6, 4, 7); r(G, 92, 9, 4, 4);
  for (const x of [37, 55, 73]) r('#0e0d13', x, 14, 1, 13); for (const x of [40, 58, 76]) r('#c9ced6', x, 17, 4, 1); r('#c9ced6', 1, 21, 116, 1); r('#0e0d13', 2, 27, 114, 1);
  r(ZLOTO, 62, 16, 5, 1); r(ZLOTO, 63, 17, 3, 3); r('#c02a3e', 64, 18, 1, 1);
  r('#fff2b0', 115, 16, 3, 4); r('#c9ced6', 114, 23, 4, 3); r('#e0483c', 0, 16, 3, 4); r('#c9ced6', 0, 23, 4, 3); kolo(r, 20); kolo(r, 98);
  r(ZLOTO, 108, 3, 1, 11); r('#d4252f', 102, 4, 6, 3); r('#eda22e', 102, 7, 6, 3);
}
const LITERY = { K: ['101', '101', '110', '101', '101'], O: ['111', '101', '101', '101', '111'], P: ['111', '101', '111', '100', '100'] };
function radiowoz(r, odbicie) {
  const B = '#f1f3f6', N = '#24539c', G = '#2b3a4a'; r('rgba(20,10,25,.3)', 1, 31, 70, 4);
  r(B, 19, 3, 31, 12); r(B, 15, 7, 40, 8); r(B, 1, 14, 70, 14); r(B, 0, 16, 72, 10); r('#ffffff', 20, 3, 29, 1); r(N, 0, 17, 72, 7); r('#c3ccd6', 1, 27, 70, 1);
  r(G, 20, 6, 13, 7); r(G, 36, 6, 12, 7); r(G, 48, 8, 4, 5); r(G, 17, 9, 3, 4); r('#6f8ca0', 21, 6, 4, 1); r('#6f8ca0', 37, 6, 4, 1);
  r('#aeb7c2', 34, 14, 1, 3); r('#aeb7c2', 34, 24, 1, 3); r('#8a93a4', 26, 1, 16, 2); r('#2f7fe8', 27, -2, 6, 3); r('#e0483c', 35, -2, 6, 3); r('#a8d4ff', 28, -2, 2, 1); r('#ffc0b8', 36, -2, 2, 1);
  r('#fff2b0', 69, 16, 3, 3); r('#e0483c', 0, 16, 2, 3); r('#8a93a4', 68, 25, 4, 2); r('#8a93a4', 0, 25, 4, 2);
  let x = 28; for (const z of 'KKOP') { LITERY[z].forEach((l, b) => [...l].forEach((v, a) => { if (v === '1') r('#ffffff', odbicie ? 71 - x - a : x + a, 18 + b, 1, 1); })); x += LITERY[z][0].length + 1; }
  kolo(r, 14); kolo(r, 57);
}

export function limuzynaObraz(k) { if (wozy['l' + k]) return wozy['l' + k]; const q = plotno(120, 42), g = q.getContext('2d'); if (k === 1) { g.translate(120, 0); g.scale(-1, 1); } limuzyna(rysik(g, 1, 5)); return wozy['l' + k] = q; }
// Radiowóz w ruchu, z migającymi światłami.
const wozy = {};
export function radiowozObraz(k, ms) {
  const f = Math.floor(ms / 160) % 2, id = k + ':' + f; if (wozy[id]) return wozy[id]; const q = plotno(72, 42), g = q.getContext('2d'); if (k === 1) { g.translate(72, 0); g.scale(-1, 1); } const r = rysik(g, 0, 5); radiowoz(r, k === 1);
  r(f ? '#7fc4ff' : '#16406e', 26, -3, 7, 4); r(f ? '#6e1a14' : '#ff7a6a', 35, -3, 7, 4); r(f ? '#e6f6ff' : '#ffe6e0', f ? 28 : 37, -3, 3, 2); r(f ? 'rgba(90,170,255,.35)' : 'rgba(255,90,70,.35)', f ? 22 : 31, -5, 15, 8); return wozy[id] = q;
}

// --- Podłogi ----------------------------------------------------------------
function podloga(r, f, x, y, p) {
  const l = los(x, y), inna = (i, j) => { const a = x + i, b = y + j; return a < 0 || b < 0 || a >= p.w || b >= p.h || p.podloga[b * p.w + a] !== f; };
  const dywan = (a, b, z) => { r(a, 0, 0, 16, 16); r(b, 4, 4, 2, 2); r(b, 12, 12, 2, 2); if (inna(-1, 0)) r(z, 1, 0, 1, 16); if (inna(1, 0)) r(z, 14, 0, 1, 16); if (inna(0, -1)) r(z, 0, 1, 16, 1); if (inna(0, 1)) r(z, 0, 14, 16, 1); };
  switch (f) {
    case 'trawa': r(l > .5 ? '#5d8f4a' : '#619450', 0, 0, 16, 16); for (let i = 0; i < 4; i++) { const a = Math.floor(los(x, y, i) * 14), b = Math.floor(los(y, x, i + 9) * 13); r('#4c7a3e', a, b, 1, 2); r('#79ab5f', a + 1, b, 1, 1); } if (l > .93) { r('#f3e6a0', 6, 7, 2, 2); r('#d9607a', 11, 3, 2, 2); } break;
    case 'bruk': r('#8d8578', 0, 0, 16, 16); for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++) { const v = los(x * 3 + i, y * 5 + j); r(v > .6 ? '#b8ae9c' : v > .3 ? '#aba190' : '#a09684', Math.max(0, i * 8 + (j % 2) * 4 + 1), j * 4, i < 0 ? (j % 2 ? 3 : 0) : Math.min(7, 16 - (i * 8 + (j % 2) * 4 + 1)), 3); } break;
    case 'parkiet': r('#9a6a3d', 0, 0, 16, 16); for (let j = 0; j < 4; j++) { r(los(x, y, j) > .5 ? '#a87646' : '#a17041', 0, j * 4, 16, 3); r('#84582f', Math.floor(los(x, y, j + 5) * 15), j * 4, 1, 3); } break;
    case 'marmur': r((x + y) % 2 ? '#d6cfc3' : '#cbc3b5', 0, 0, 16, 16); r('#e6e0d6', 0, 0, 16, 1); if (l > .6) { r('#b8af9f', 4, 6, 4, 1); r('#b8af9f', 8, 7, 3, 1); } break;
    case 'szachownica': r((x + y) % 2 ? '#e4dccb' : '#4d4556', 0, 0, 16, 16); r((x + y) % 2 ? '#f2ecdf' : '#5b5265', 0, 0, 16, 1); r((x + y) % 2 ? '#cfc6b3' : '#403948', 0, 15, 16, 1); break;
    case 'podest': r('#a87646', 0, 0, 16, 16); for (let j = 0; j < 4; j++) r('#b9854f', 0, j * 4, 16, 3); if (inna(0, 1)) { r('#6d4524', 0, 11, 16, 5); r('#d8ac4a', 0, 10, 16, 1); } break;
    case 'plyty': r((x + y) % 2 ? '#7f838a' : '#777b83', 0, 0, 16, 16); r('#8f939a', 0, 0, 16, 1); r('#666a72', 0, 15, 16, 1); r('#666a72', 15, 0, 1, 16); break;
    case 'prezbiterium': r((x + y) % 2 ? '#efe9dc' : '#e2dac8', 0, 0, 16, 16); r('#faf6ec', 0, 0, 16, 1); if (inna(0, 1)) { r('#b9ae98', 0, 12, 16, 4); r('#d8ac4a', 0, 11, 16, 1); } if (inna(-1, 0)) r('#d8ac4a', 0, 0, 1, 16); if (inna(1, 0)) r('#d8ac4a', 15, 0, 1, 16); break;
    case 'taniec': r((x + y) % 2 ? '#c89a5e' : '#b5854a', 0, 0, 16, 16); r((x + y) % 2 ? '#d6ab70' : '#c4935a', 2, 2, 12, 12); r((x + y) % 2 ? '#c89a5e' : '#b5854a', 5, 5, 6, 6); for (const [i, j, a, b, w, h] of [[-1, 0, 0, 0, 2, 16], [1, 0, 14, 0, 2, 16], [0, -1, 0, 0, 16, 2], [0, 1, 0, 14, 16, 2]]) if (inna(i, j)) r('#7a2436', a, b, w, h); break;
    case 'dywan': dywan('#9e2338', '#b8384a', '#e0b44c'); break;
    case 'dywan2': dywan('#2f5a4c', '#3b6c5b', '#c9a24a'); break;
    default: podlogaLuksus(r, f, x, y) || podlogaWojskowa(r, f, x, y, inna);
  }
}

// --- Przedmioty ---------------------------------------------------------------
const SC = { palac: ['#e3d3b0', '#7a2436'], senat: ['#e9dfc8', '#7a4a2a'], kuluary: ['#e3d3b0', '#7a4a2a'], hol: ['#7d2536', '#5a3a24'], tron: ['#6c1e33', '#5a3a24'], gabinet: ['#2f5345', '#6a4024'], prywatna: ['#7a3044', '#5a3a24'], biblioteka: ['#3f4a3a', '#4a2b17'], sypialnia: ['#4a3560', '#5a3a24'], jadalnia: ['#8a5a3a', '#4a2b17'], rada: ['#34486a', '#6a4024'], katedra: ['#d6cebd', '#8f8674'], trybunal: ['#4a2f3a', '#5f3a22'], sadnajwyzszy: ['#2f3a5c', '#5a3a24'], trybadm: ['#2c5148', '#5f3a22'], premier: ['#e6dcc6', '#6a4024'], wojsko: ['#6f7a5c', '#3f4636'], sluzby: ['#3a4352', '#262c38'], plac: ['#ccc', '#555'], ogrody: ['#ccc', '#555'], balowa: ['#efe3c8', '#8a2a3c'], gospoda: ['#e8d8b4', '#6b4024'], soplicowo: ['#3a404c', '#20242c'], kefo: ['#8b95a4', '#24365c'], duma: ['#5c6675', '#2b3340'], galeria: ['#e9e2d4', '#8a7a62'], restauracja: ['#2f4038', '#5a3a24'], spa: ['#dcecea', '#4a8088'], zosia: ['#e8d4d0', '#8a5a60'], willa1: ['#cdd6c4', '#4a5a4c'], willa2: ['#eed9a8', '#7a4a2a'], willa3: ['#d8dde2', '#4a5560'], willa4: ['#e6c0c0', '#7a3a4a'], kino: ['#7a2432', '#3a1a20'] };
function przedmiot(r, o, k, n, c, ox, oy, s = {}) {
  const [sc, boaz] = SC[POKOJE[n].styl || n] || SC.plac, T = '#6b4024', TJ = '#8d5a33', TC = '#4a2b17', Z = '#d8ac4a', ZC = '#a47a26';
  const sciana = () => { r(sc, 0, -16, 16, 22); r(cien(sc, .9), 0, -16, 1, 22); r(cien(sc, .8), 0, -16, 16, 2); r(Z, 0, 4, 16, 1); r(boaz, 0, 5, 16, 11); r(cien(boaz, 1.2), 2, 7, 12, 6); r(cien(boaz, .7), 0, 14, 16, 2); };
  if (WOJSKOWE.has(o)) return przedmiotWojskowy(r, o, k, s, sciana);
  if (LUKSUS.has(o)) return przedmiotLuksus(r, o, k, s);
  if (NOWE.has(o)) return nowyPrzedmiot(r, o, k, s, sciana);
  switch (o) {
    case 'sciana': if (k) { r('#2c2230', 0, 0, 16, 16); r('#3d3042', 1, 1, 14, 14); } else if (s.y) sciana(); break;
    case 'okno': sciana(); r(boaz, 2, -14, 12, 18); r('#8fc3dc', 3, -13, 10, 16); r('#c4e4f0', 4, -12, 3, 6); r(boaz, 7, -13, 2, 16); r(boaz, 3, -6, 10, 1); if (n === 'tron' || n === 'senat') { r('#c94a4a', 3, -13, 4, 3); r('#e0b44c', 9, -13, 4, 3); r('#4a78b8', 3, 0, 4, 3); r('#5aa06a', 9, 0, 4, 3); } break;
    case 'obraz': sciana(); r(Z, 1, -13, 14, 15); r('#33414a', 2, -12, 12, 13); r(['#7a2436', '#2f5a4c', '#34486a'][k % 3], 5, -4, 6, 5); r('#e8b98f', 6, -9, 4, 5); r(['#ddd', '#4a3020', '#b0752f'][k % 3], 6, -10, 4, 2); break;
    case 'tablica': { sciana(); r('#1a2320', 0, -13, 16, 16); r(Z, 0, -14, 16, 1); r(Z, 0, 3, 16, 1); for (let i = 0; i < 3; i++) r(['#6fcf7a', '#e0685f', '#e0c060'][i], 3, -10 + i * 4, 4 + (s.x * 3 + i * 5) % 9, 2); break; }
    case 'mapa': sciana(); r('#e3cf9c', 0, -13, 16, 15); r('#86a86a', (s.x * 5) % 7, -10, 8, 5); r('#6f9cb8', 6 - s.x % 4, -4, 7, 4); r(TC, 0, -14, 16, 1); r(TC, 0, 2, 16, 1); break;
    case 'kominek': sciana(); r('#b9b0a2', 0, -4, 16, 20); r('#d2cabd', -1, -5, 18, 2); r('#1d1720', 3, 2, 10, 14); r('#e8742c', 5, 9, 6, 6); r('#f6c84a', 7, 11, 2, 4); break;
    case 'drzwi': if (POKOJE[n].ulica) break; if (n === 'ogrody') { r('#8d8578', 0, 0, 16, 16); r('#b8ae9c', 1, 1, 14, 6); r('#a09684', 1, 9, 14, 6); r(Z, 0, 0, 16, 1); break; } if (s.y <= 1) { sciana(); r(TC, 0, -13, 16, 29); r(T, 1, -11, 14, 27); r(TJ, 3, -9, 4, 10); r(TJ, 9, -9, 4, 10); r(TJ, 3, 4, 10, 9); r(Z, s.x % 2 ? 2 : 12, 3, 2, 2); } else { r('#9e2338', 0, 0, 16, 16); r(Z, 0, 0, 16, 1); r(Z, 0, 15, 16, 1); r('#b8384a', 4, 5, 8, 6); } break;
    case 'narady': sciana(); r(TC, -1, -15, 18, 31); r(T, 1, -13, 14, 29); r(TJ, 3, -11, 10, 10); r(TJ, 3, 2, 10, 12); r(TC, 5, -9, 6, 6); r(TC, 5, 4, 6, 8); r(Z, 12, 0, 2, 3); r(Z, -1, -16, 18, 1); break;
    case 'kolumna': r('rgba(20,10,25,.25)', -1, 11, 18, 5); r('#b9b0a2', 0, 9, 16, 6); r('#e6e0d6', 3, -22, 10, 32); r('#f6f2ea', 4, -22, 3, 32); r('#c2b9aa', 11, -22, 2, 32); r('#d2cabd', 1, -27, 14, 5); r(Z, 1, -23, 14, 1); r('#d2cabd', 1, 8, 14, 3); break;
    case 'drzewo': r('rgba(20,30,15,.3)', -2, 11, 20, 5); r('#5c3b22', 6, 2, 4, 12); r('#3a6a35', -2, -16, 20, 16); r('#3a6a35', 1, -21, 14, 24); r('#4f8743', 0, -16, 13, 11); r('#4f8743', 3, -20, 9, 5); r('#6ba556', 3, -15, 5, 4); r('#2e562b', 10, -4, 6, 4); break;
    case 'krzak': r('#3a6a35', 1, 3, 14, 11); r('#4f8743', 2, 2, 10, 7); r('#d9607a', 4, 5, 2, 2); r('#f3e6a0', 10, 8, 2, 2); r('#d9607a', 7, 10, 2, 2); break;
    case 'latarnia': r('rgba(20,10,25,.25)', 3, 12, 10, 3); r('#2c2a33', 7, -14, 2, 27); r('#2c2a33', 5, 11, 6, 3); r('#2c2a33', 4, -22, 8, 9); r('#ffe08a', 5, -20, 6, 6); r('#fff6cf', 7, -19, 2, 4); break;
    case 'fontanna': if (s.pierwszy) { r('#8f877a', 0, 10, 64, 38); r('#c9c1b2', 2, 8, 60, 38); r('#5a9dc0', 6, 12, 52, 28); r('#7cbcd8', 10, 15, 20, 2); r('#7cbcd8', 36, 32, 16, 2); r('#7cbcd8', 14, 34, 9, 2); r('#c9c1b2', 26, 0, 12, 26); r('#e6e0d6', 27, 0, 4, 26); r('#c9c1b2', 20, -2, 24, 5); r('#9b5a2a', 27, -18, 10, 16); r('#c98a3c', 28, -18, 4, 14); r('#c98a3c', 22, -14, 6, 5); r('#c98a3c', 36, -16, 7, 4); r(Z, 29, -22, 6, 4); r('#d8f0f8', 21, 3, 2, 16); r('#d8f0f8', 41, 3, 2, 16); } break;
    case 'stol': if (!s.dol) { r(TJ, 0, -2, 16, 19); if (s.lewy) r(TC, 0, -2, 1, 19); if (s.gora && s.x % 2) { r('#f6f2ea', 4, 1, 5, 6); r('#9a9184', 5, 3, 3, 1); } break; } r('rgba(20,10,25,.25)', 0, 12, 16, 4); r(T, 0, -2, 16, 14); r(TJ, 0, -2, 16, 11); if (k) { if (s.lewy) r(TC, 0, -2, 1, 14); if (s.x % 2) { r('#f6f2ea', 4, 1, 5, 6); r('#9a9184', 5, 3, 3, 1); } } else { r(TC, 0, 9, 16, 3); r('#f6f2ea', 3, 1, 4, 4); r('#c02a3e', 10, 1, 3, 4); } break;
    case 'bufet': r(T, 0, -2, 16, 17); r('#efe6d3', 0, -4, 16, 5); r(TC, 2, 4, 12, 9); r(['#c02a3e', '#5aa06a', '#e0b44c', '#7fb8d0'][s.x % 4], 4, -9, 3, 6); r('#e6e0d6', 9, -6, 5, 3); break;
    case 'biurko': r(T, 0, -3, 16, 18); r(TJ, 0, -3, 16, 9); r(TC, 2, 8, 12, 5); if (s.nr === 0) { r('#f6f2ea', 4, -1, 7, 6); r('#f6f2ea', 6, -2, 7, 6); } if (s.nr === 1) { r('#c02a3e', 4, 0, 5, 3); r('#1d1720', 11, -4, 2, 5); r('#f4ead0', 12, -9, 1, 6); } if (s.nr === 2) { r(Z, 5, -8, 5, 2); r('#5aa06a', 3, -11, 9, 4); r(Z, 7, -7, 1, 7); } break;
    case 'regal': r(TC, 0, -18, 16, 33); r(T, 1, -17, 14, 31); for (let j = 0; j < 4; j++) { for (let i = 0; i < 6; i++) r(['#7a2436', '#2f5a4c', '#34486a', '#c9a24a', '#8d5a33'][Math.floor(los(s.x + i, j, 3) * 5)], 2 + i * 2, -15 + j * 7, 2, 5); r(TC, 1, -10 + j * 7, 14, 1); } break;
    case 'globus': r(T, 6, 6, 4, 8); r(T, 3, 13, 10, 2); r('#5a9dc0', 3, -4, 10, 10); r('#86a86a', 5, -2, 5, 4); r('#86a86a', 8, 3, 3, 2); r(Z, 2, 0, 1, 4); r(Z, 13, 0, 1, 4); break;
    case 'kwiat': r('#a5532f', 4, 6, 8, 8); r('#c46a3e', 4, 6, 8, 2); r('#3a6a35', 2, -6, 12, 12); r('#4f8743', 4, -10, 7, 12); r('#6ba556', 5, -8, 2, 5); r('#3a6a35', 0, -3, 3, 4); break;
    case 'swiecznik': r('rgba(20,10,25,.25)', 3, 12, 10, 3); r(ZC, 7, -8, 2, 20); r(Z, 5, 11, 6, 2); r(Z, 2, -9, 12, 2); for (const x of [2, 7, 12]) { r('#f6f2ea', x, -14, 2, 5); r('#ffb84a', x, -17, 2, 3); r('#fff6cf', x, -16, 1, 1); } break;
    case 'choragiew': r(ZC, 7, -30, 2, 44); r(Z, 6, -32, 4, 3); r('#9e2338', 1, -28, 14, 27); r(Z, 1, -28, 14, 1); r('#e0b44c', 8, -27, 6, 25); r('#9e2338', 1, -1, 4, 3); r('#e0b44c', 11, -1, 4, 3); r('#2c2a33', 5, -19, 6, 7); r('#2c2a33', 4, -21, 3, 3); break;
    case 'mownica': r('rgba(20,10,25,.25)', -1, 12, 18, 4); r(T, 1, -6, 14, 20); r(TJ, 0, -9, 16, 5); r(TC, 3, -1, 10, 12); r(Z, 6, 2, 4, 5); r('#1d1720', 12, -15, 1, 7); r('#1d1720', 11, -16, 3, 2); r('#f6f2ea', 4, -9, 6, 3); break;
    case 'prezydium': r(T, 0, -4, 16, 19); r(TJ, 0, -5, 16, 6); r(TC, 2, 4, 12, 8); r(Z, 0, 1, 16, 1); if (s.x % 2) { r('#f6f2ea', 4, -4, 6, 4); } if (s.x === (n === 'trybunal' || POKOJE[n].sad ? 18 : 25)) { r(TC, 5, -8, 6, 4); r(Z, 7, -8, 1, 4); r(TC, 10, -6, 5, 1); } break;
    case 'tron': { const b = n === 'tron' && !k, h = b ? 34 : 24; r('rgba(20,10,25,.25)', -1, 12, 18, 4); r(Z, 0, 12 - h, 16, h); r('#9e2338', 2, 15 - h, 12, h - 10); r('#b8384a', 4, 17 - h, 4, h - 16); r(ZC, 0, 11, 16, 4); r('#b8384a', 2, 4, 12, 7); if (b) { r(Z, 3, 9 - h, 2, 3); r(Z, 11, 9 - h, 2, 3); r(Z, 6, 6 - h, 4, 6); r('#7fd0e8', 7, 8 - h, 2, 2); } break; }
    case 'krzeslo': if (k === 0) { r(T, 3, -8, 10, 22); r('#9e2338', 4, -6, 8, 9); } else if (k === 3) { r(T, 3, 3, 10, 9); } else { r(T, k === 2 ? 2 : 12, -7, 2, 20); r(T, 3, 4, 10, 9); } r('#9e2338', 4, 5, 8, 5); break;
    case 'lawka': case 'kanapa': { const m = o === 'kanapa' ? ['#7a2436', '#9e3a4c'] : [T, TJ]; if (k === 3) { r(m[1], 0, 3, 16, 8); r(m[0], 0, 10, 16, 3); if (n === 'kinosala') { r('#4a1420', 0, 1, 2, 13); r('#4a1420', 14, 1, 2, 13); r('#b84a5c', 3, 3, 10, 1); r(Z, 7, 11, 2, 1); } } else { r(m[0], k === 2 ? 1 : 12, -5, 3, 21); r(m[1], k === 2 ? 4 : 2, 0, 10, 15); r(m[0], 2, 14, 12, 2); } break; }
    case 'pulpit': { const l = k === 1, b = l ? 0 : 11; r(TC, l ? 13 : 0, -5, 3, 20); r(T, l ? 13 : 1, -5, 2, 19); r(TC, b, -4, 5, 20); r(TJ, b, -4, 5, 17); r(Z, l ? 4 : 11, -4, 1, 17); break; }
    case 'lawa':
      if (k !== 3) { const l = k === 1, b = l ? 0 : 11; r('#2f5a4c', 2, 3, 12, 11); r(TC, l ? 13 : 0, -5, 3, 20); r(T, l ? 13 : 1, -5, 2, 19); r(TC, b, -4, 5, 20); r(TJ, b, -4, 5, 17); r(Z, l ? 4 : 11, -4, 1, 17); r('#f6f2ea', b + 1, 1 + s.y % 3, 3, 5); break; }
      r(T, 0, -3, 16, 6); r(TJ, 0, -4, 16, 4); r('#f6f2ea', 13, -3, 3, 2); r('#2f5a4c', 2, 5, 12, 7); break;
    case 'ekran': sciana(); r('#11161f', 0, -13, 16, 16); r('#3c4656', 0, -14, 16, 1); r('#3c4656', 0, 3, 16, 1); r('#16324a', 0, -12, 16, 14); for (let i = 0; i < 4; i++) r('#24506e', 0, -10 + i * 3, 16, 1); r('#24506e', 5 + s.x % 3 * 3, -12, 1, 14);
      if (s.x % 3 === 0) { r('#5fd08a', 2, -8, 4, 1); r('#5fd08a', 5, -7, 4, 1); r('#5fd08a', 8, -9, 5, 1); } else if (s.x % 3 === 1) { r('#e0685f', 6, -8, 3, 3); r('#ffd0c8', 7, -7, 1, 1); r('#e0b44c', 11, -3, 2, 2); } else for (let i = 0; i < 5; i++) r('#6fc4e8', 2 + i * 3, -2 - (s.x * 3 + i * 5) % 7, 2, 2 + (s.x * 3 + i * 5) % 7); break;
    case 'konsola': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#262c38', 0, -1, 16, 15); r('#4a5466', 0, -2, 16, 8); r('#5c6880', 0, -2, 16, 1); r('#11161f', 3, -9, 10, 8); r('#2f6f94', 4, -8, 8, 6); r('#8fe0f0', 5, -7, 4, 1); r('#5fd08a', 5, -5, 6, 1); r('#11161f', 7, -1, 2, 1); r('#cfd6e0', 3, 2, 8, 2); r(['#e0685f', '#5fd08a', '#e0b44c'][s.x % 3], 13, 2, 2, 2); break;
    case 'garderoba': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r(TC, 0, -21, 16, 35); r(T, 1, -18, 14, 31); r(TJ, 2, -16, 12, 12); r(TJ, 2, -2, 12, 13); r(T, 4, -14, 8, 8); r(Z, 0, -22, 16, 2); r(Z, s.nr % 2 ? 2 : 13, -4, 1, 4); break;
    case 'nocna': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r(T, 1, 0, 14, 14); r(TJ, 1, 0, 14, 5); r(TC, 3, 7, 10, 5); r(Z, 7, 9, 2, 1); r(Z, 7, -6, 2, 7); r('#ffe08a', 3, -13, 10, 7); r('#fff6cf', 5, -11, 4, 4); break;
    case 'drabina': r('rgba(20,10,25,.25)', 2, 12, 13, 3); r(TJ, 3, -26, 2, 40); r(TJ, 11, -26, 2, 40); for (let i = 0; i < 7; i++) r(T, 3, -23 + i * 5, 10, 1); break;
    // Nakryty stół: talerze przy krzesłach, pośrodku półmiski, owoce i świeczniki.
    case 'zastawa': if (s.dol) { r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#d8d2c4', 0, 0, 16, 13); for (let i = 0; i < 4; i++) r('#c3bcab', 1 + i * 4, 6, 1, 7); } r('#f8f5ec', 0, -2, 16, s.dol ? 9 : 19); if (s.lewy) r('#d8d2c4', 0, -2, 1, s.dol ? 15 : 19); if (s.dol) r(Z, 0, 6, 16, 1);
      if ((s.gora || s.dol) && s.x % 2) { r('#c3ccd6', 3, 0, 9, 5); r('#ffffff', 4, 0, 7, 4); r('#b0603a', 6, 1, 3, 2); r('#9aa4b0', 1, 0, 1, 5); r('#9aa4b0', 14, 0, 1, 5); } else if (s.gora || s.dol) { r('#9ecbe0', 6, -3, 4, 5); r('#8a2436', 7, -2, 2, 2); r('#9ecbe0', 7, 2, 2, 2); }
      else if (s.x % 4 === 0) { r(Z, 7, -9, 2, 14); r(Z, 3, -6, 10, 1); r(ZC, 5, 5, 6, 2); for (const x of [3, 7, 11]) { r('#fffaf0', x, -12, 2, 6); r('#f6a23c', x, -14, 2, 2); } } else if (s.x % 4 === 2) { r('#c3ccd6', 1, 1, 14, 6); r('#b0602c', 3, -3, 10, 7); r('#d08a48', 4, -3, 5, 2); r('#5aa06a', 2, 3, 2, 2); r('#5aa06a', 12, 3, 2, 2); } else { r(ZC, 3, 3, 10, 3); r('#c0392b', 4, -1, 4, 4); r('#e8a83c', 8, -1, 4, 4); r('#7a4a9a', 6, -3, 4, 3); } break;
    case 'szafa': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#434c5a', 0, -16, 16, 30); r('#6a7586', 1, -15, 14, 28); for (let i = 0; i < 4; i++) { r('#7d899b', 2, -14 + i * 7, 12, 5); r('#434c5a', 6, -12 + i * 7, 4, 1); r('#f0ead8', 3, -13 + i * 7, 2, 2); } break;
    // Stół z mapą Korony.
    case 'stolmapa': if (s.dol) { r('rgba(20,10,25,.25)', 0, 12, 16, 4); r(TC, 0, -2, 16, 15); } for (let b = 0; b < (s.dol ? 6 : 8); b++) for (let a = 0; a < 8; a++) { const x = s.x + a / 8, y = s.y + b / 8, v = Math.sin(x * .9) + Math.cos(y * 1.3 + x * .35) + Math.sin(x * 2.3 + y * 1.7) * .45; r(v > .95 ? '#a08c64' : v > .55 ? '#9dbb7c' : v > .05 ? '#86a86a' : v > -.12 ? '#e3cf9c' : '#6f9cb8', a * 2, -2 + b * 2, 2, 2); }
      { const u = los(s.x, s.y, 9); if (u > .8) { r('#1d1720', 5, -3, 1, 7); r(u > .9 ? '#c0392b' : '#2f5fb0', 6, -3, 4, 3); } } break;
    // Makiety w gablotach ministerstw.
    case 'makieta': r('rgba(20,10,25,.25)', -1, 12, 18, 4); r(TC, 0, 4, 16, 11); r(T, 1, 5, 14, 9); r(Z, 5, 9, 6, 2); r(TJ, -1, 2, 18, 3); r('rgba(190,225,240,.28)', 0, -12, 16, 14); r('#dff0f8', 0, -12, 16, 1); r('#dff0f8', 0, -12, 1, 14); r('#a8c4d0', 15, -12, 1, 14);
      if (k === 'ladowe') { r('#4a5a36', 2, -3, 12, 3); r('#2c3422', 2, 0, 12, 2); r('#5f7346', 5, -6, 6, 3); r('#2c3422', 11, -5, 4, 1); }
      else if (k === 'armada') { r('#5a3a24', 2, -1, 12, 2); r('#7a4c2c', 1, -2, 14, 1); r('#3f7fd6', 0, 1, 16, 1); r('#5a3a24', 7, -11, 1, 9); r('#f6f2ea', 3, -9, 4, 6); r('#f6f2ea', 8, -10, 5, 7); r('#c02a3e', 8, -11, 3, 1); }
      else if (k === 'powietrzne') { r('#c3ccd6', 7, -11, 2, 12); r('#aab4bf', 2, -5, 12, 2); r('#aab4bf', 5, -1, 6, 1); r('#c02a3e', 3, -5, 2, 1); r('#3f7fd6', 7, -9, 2, 2); }
      else if (k === 'specjalne') { r('#2c2a33', 4, -9, 8, 7); r('#2c2a33', 3, -6, 10, 2); r('#5fd08a', 5, -6, 2, 2); r('#5fd08a', 9, -6, 2, 2); r('#434050', 5, -2, 6, 3); }
      else if (k === 'stabilizacja') { r('#e8b98f', 1, -5, 6, 3); r('#8d5a3a', 9, -5, 6, 3); r('#e8b98f', 6, -6, 3, 3); r('#8d5a3a', 7, -4, 3, 3); r('#34486a', 1, -5, 2, 3); r('#7a2436', 13, -5, 2, 3); r(Z, 5, -10, 6, 1); r(Z, 7, -11, 2, 3); }
      else { r('#8d5a33', 1, -4, 6, 6); r('#6b4024', 1, -2, 6, 1); r('#8d5a33', 8, -4, 6, 6); r('#6b4024', 8, -2, 6, 1); r('#5f7346', 4, -9, 7, 5); r('#4a5a36', 4, -7, 7, 1); } break;
    // Pomnik gryfa.
    case 'pomnik': r('rgba(20,10,25,.3)', -3, 11, 22, 5); r('#8f877a', -2, 6, 20, 9); r('#c9c1b2', -1, 1, 18, 7); r('#e6e0d6', 0, 1, 4, 6); r(Z, 4, 3, 8, 2); r('#9b6a2c', 3, -12, 9, 13); r('#c98a3c', 3, -12, 3, 12); r('#9b6a2c', 1, -6, 3, 7); r('#c98a3c', 9, -21, 6, 8); r('#9b6a2c', 8, -15, 5, 4); r('#f0c64a', 14, -18, 3, 2); r('#1d1720', 12, -19, 1, 1); r('#c98a3c', 9, -23, 2, 3); r('#c98a3c', -4, -20, 8, 4); r('#c98a3c', -6, -24, 6, 5); r('#9b6a2c', -3, -16, 7, 4); r('#9b6a2c', 12, -8, 4, 2); break;
    // Barierka w sali rozpraw; k = 1 ma pulpit z mikrofonem dla zabierającego głos.
    case 'barierka': r('rgba(20,10,25,.25)', 0, 13, 16, 3); r(TC, 0, 2, 16, 12); r(T, 0, 3, 16, 10); for (const i of [2, 6, 10, 14]) r(TC, i, 4, 1, 8); r(TJ, 0, 0, 16, 3); r(Z, 0, 3, 16, 1);
      if (k && s.x === 17) { r(TJ, 2, -5, 12, 6); r(T, 2, 0, 12, 1); r('#f6f2ea', 4, -4, 6, 3); r('#1d1720', 12, -11, 1, 7); r('#1d1720', 11, -12, 3, 2); } break;
    // Witraż; k wybiera kolory, a 9 to sowa Ignistrigona nad ołtarzem.
    case 'witraz': { sciana(); const K = ['#c0392b', '#e08a2c', '#3f7fd6', '#2f9a52', '#7a3a9a']; r(cien(boaz, .8), 1, -13, 14, 18); r(cien(boaz, .8), 3, -15, 10, 2); r(cien(boaz, .8), 5, -16, 6, 1);
      if (k === 9) { r('#e08a2c', 2, -12, 12, 16); r('#f6c84a', 4, -14, 8, 17); r('#8a4a20', 4, -11, 8, 11); r('#8a4a20', 4, -13, 2, 2); r('#8a4a20', 10, -13, 2, 2); r('#fff6cf', 5, -10, 3, 3); r('#fff6cf', 8, -10, 3, 3); r('#1d1720', 6, -9, 1, 1); r('#1d1720', 9, -9, 1, 1); r('#e8742c', 7, -7, 2, 2); for (const i of [0, 1, 2]) r('#c98a3c', 5 + i % 2, -4 + i, 5, 1); break; }
      r('#f3dfa0', 2, -12, 12, 16); r('#f3dfa0', 4, -14, 8, 2); const a = K[k % 5], b = K[(k + 2) % 5];
      r(a, 3, -11, 4, 6); r(b, 9, -11, 4, 6); r(b, 3, -3, 4, 6); r(a, 9, -3, 4, 6); r('#fff6cf', 6, -7, 4, 5); r(a, 7, -6, 2, 3); r('#3a3440', 7, -14, 1, 5); r('#3a3440', 2, -4, 4, 1); r('#3a3440', 10, -4, 4, 1); r('#3a3440', 7, -1, 1, 5); break; }
    // Kostur Wiecznego Ognia na złotym postumencie.
    case 'kostur': r('rgba(255,200,90,.16)', -4, -36, 24, 40); r('rgba(255,200,90,.22)', 0, -34, 16, 26); r('#8a8072', 0, 8, 16, 7); r('#c9c1b2', 1, 5, 14, 5); r(Z, 1, 4, 14, 1); r(Z, 5, 0, 6, 4); r(ZC, 5, 3, 6, 1); r('#5a4632', 7, -20, 2, 21); r(Z, 6, -13, 4, 1); r(Z, 6, -5, 4, 1);
      r('#2f9a52', 7, -30, 2, 11); r('#2f9a52', 3, -27, 10, 2); r('#8ff0a8', 7, -27, 2, 2); r('#e8742c', 2, -31, 2, 4); r('#e8742c', 12, -31, 2, 4); r('#e8742c', 6, -35, 4, 5); r('#f6c84a', 7, -34, 2, 4); r('#f6c84a', 2, -29, 1, 2); r('#f6c84a', 13, -29, 1, 2); r('#fff6cf', 7, -32, 1, 2); break;
    case 'oltarz': { r('rgba(20,10,25,.25)', 0, 13, 16, 3); r('#b9ae98', 0, 2, 16, 12); r('#f6f2ea', 0, -5, 16, 9); r('#fffaf0', 0, -5, 16, 5); r(Z, 0, 3, 16, 1); for (let i = 1; i < 16; i += 3) r('#e0d8c8', i, 1, 1, 2); const m = s.x - 13;
      if (m === 2) { r(Z, 5, 5, 6, 7); r('#e8742c', 6, 7, 4, 4); r('#f6c84a', 7, 6, 2, 4); r('#7a2436', 3, -4, 10, 4); r('#f6f2ea', 4, -4, 4, 3); r('#f6f2ea', 9, -4, 3, 3); } else if (m === 1 || m === 3) { r(Z, 7, -9, 2, 5); r(Z, 5, -11, 6, 3); r('#c02a3e', 7, -10, 2, 1); } else { for (const x of [4, 10]) { r(Z, x - 1, -6, 4, 2); r('#fffaf0', x, -12, 2, 6); r('#ffb84a', x, -15, 2, 3); r('#fff6cf', x, -14, 1, 1); } } break; }
    case 'znicze': r('rgba(20,10,25,.25)', 0, 12, 16, 4); r(ZC, 1, 3, 14, 2); r(TC, 2, 5, 2, 10); r(TC, 12, 5, 2, 10); r(ZC, 2, 9, 12, 1); for (const [x, y] of [[1, -1], [5, -1], [9, -1], [13, -1], [3, -5], [7, -5], [11, -5]]) { r('#c02a3e', x, y, 2, 4); r('#ffb84a', x, y - 2, 2, 2); r('#fff6cf', x, y - 1, 1, 1); } break;
    case 'chrzcielnica': r('rgba(20,10,25,.25)', 0, 12, 16, 4); r('#b9ae98', 4, 11, 8, 4); r('#d6cebd', 6, 3, 4, 9); r('#efe9dc', 1, -3, 14, 6); r('#b9ae98', 2, 3, 12, 1); r('#7cbcd8', 3, -2, 10, 2); r('#d8f0f8', 4, -2, 4, 1); r(Z, 1, -4, 14, 1); break;
    // Posąg Sprawiedliwości z wagą i mieczem.
    case 'temida': r('rgba(20,10,25,.3)', -1, 12, 18, 4); r('#8f877a', 0, 7, 16, 8); r('#c9c1b2', 1, 4, 14, 5); r(Z, 4, 9, 8, 2); r('#cfc7b8', 5, -14, 6, 18); r('#efe9dc', 5, -14, 2, 17); r('#cfc7b8', 4, -3, 8, 7); r('#efe9dc', 6, -20, 4, 5); r('#7a2436', 6, -18, 4, 1); r('#cfc7b8', 2, -13, 4, 2); r('#cfc7b8', 11, -13, 3, 2);
      r(Z, 1, -17, 1, 5); r(Z, -3, -17, 9, 1); r(Z, -3, -16, 1, 3); r(Z, 5, -16, 1, 3); r(Z, -4, -13, 3, 1); r(Z, 4, -13, 3, 1); r('#c3ccd6', 14, -12, 1, 14); r(Z, 12, -12, 5, 1); break;
    // Wieczny ogień na placu przed katedrą.
    case 'plomien': r('rgba(20,10,25,.3)', -1, 12, 18, 4); r('#8f877a', 0, 8, 16, 7); r('#c9c1b2', 2, 1, 12, 8); r('#e6e0d6', 3, 1, 3, 8); r(ZC, 0, -3, 16, 4); r(Z, 0, -4, 16, 2); r('#c0392b', 3, -11, 10, 8); r('#e8742c', 4, -16, 8, 12); r('#e8742c', 6, -20, 3, 5); r('#f6c84a', 5, -11, 6, 7); r('#f6c84a', 7, -15, 2, 5); r('#fff6cf', 7, -9, 2, 4); break;
    case 'balustrada': r('rgba(20,10,25,.28)', k ? -7 : 16, 0, 7, 16); r('#efe8d8', 3, -9, 10, 25); r('#cfc5b0', k ? 3 : 11, -9, 2, 25); r('#fffaf0', 2, -11, 12, 4); r(Z, 2, -7, 12, 1); if (s.y % 3 === 0) { r('#9e2338', 5, -3, 6, 13); r(Z, 5, 10, 6, 1); r(Z, 7, 1, 2, 4); } else { r('#cfc5b0', 6, -4, 1, 18); r('#cfc5b0', 9, -4, 1, 18); } break;
  }
}
// Oparcia rysowane przed siedzącą postacią.
function przod(r, o, k) {
  if (o === 'lawa' && k !== 3) { const b = k === 1 ? 0 : 11; r('#6b4024', b, 5, 5, 11); r('#8d5a33', b, 5, 5, 9); r('#d8ac4a', k === 1 ? 4 : 11, 5, 1, 9); }
  if (o === 'lawa' && k === 3) { r('#4a2b17', 1, 9, 14, 6); r('#6b4024', 1, 8, 14, 5); r('#d8ac4a', 1, 8, 14, 1); }
  if (o === 'krzeslo' && k === 3) { r('#4a2b17', 3, 5, 10, 10); r('#8d5a33', 4, 6, 8, 5); }
  if (o === 'lawka' && k === 3) { r('#4a2b17', 0, 7, 16, 8); r('#8d5a33', 0, 7, 16, 3); }
}
function fasada(c, k, x, y) {
  const Z = '#d8ac4a'; let r = rysikP(c, x, y);
  if (['palac', 'gospoda', 'soplicowo'].includes(k)) {
    const [a, b] = gmach(r, k, herby, (o, i, j, w, h) => c.drawImage(o, x + i * Q, y + j * Q, w * Q, h * Q), (kk, i, j, w, h) => { c.fillStyle = kk; c.fillRect(Math.round(x + i), Math.round(y + j), Math.round(w), Math.round(h)); }); r = rysikP(c, x + a * Q, y + b * Q);
  }
  if (k === 'senat') {
    r('#8f877a', 0, 90, 224, 6); r('#d9d0bd', 4, 32, 216, 58); r('#e9e1d0', 4, 32, 216, 4); r('#c2b9a5', 4, 84, 216, 6); r('#8d3b32', 0, 26, 224, 7);
    for (let i = 0; i < 5; i++) for (const a of [12, 148]) { r('#5b7486', a + i * 13, 44, 8, 13); r('#8fb0c2', a + i * 13, 44, 3, 6); r('#5b7486', a + i * 13, 65, 8, 13); r('#8fb0c2', a + i * 13, 65, 3, 6); }
    r('#efe8d8', 76, 20, 72, 70); r('#fffaf0', 73, 18, 78, 3); r(Z, 73, 21, 78, 1); r('#cfc5b0', 76, 34, 72, 2);
    for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) { const a = 80 + i * 11 + (i > 2 ? 2 : 0); r('#fffaf0', a, 37, 6, 53); r('#cfc5b0', a + 5, 37, 1, 53); }
    // Kopuła wsparta wprost na portyku, na niskim bębnie z oknami.
    r('#c9bfa9', 80, 8, 64, 10); r('#e9e1d0', 78, 6, 68, 3); for (let i = 0; i < 7; i++) { r('#5b7486', 84 + i * 8.5, 10, 5, 7); r('#8fb0c2', 84 + i * 8.5, 10, 2, 3); }
    for (let i = 0; i < 28; i++) { const s = Math.round(Math.sqrt(1 - (i / 28) ** 2) * 32), g = i % 9 === 8; r(g ? Z : '#a8283c', 112 - s, 5 - i, s, 1); r(g ? Z : '#e0a02c', 112, 5 - i, s, 1); if (!g) { r('#c2465a', 112 - Math.round(s * .72), 5 - i, 3, 1); r('#b87c1c', 112 + Math.round(s * .72), 5 - i, 3, 1); } }
    r(Z, 107, -24, 10, 3); r('#12301c', 109, -41, 6, 18); r('#12301c', 104, -37, 16, 6); r('#1fae54', 110, -40, 4, 16); r('#1fae54', 105, -36, 14, 4); r('#7fe6a2', 110, -40, 1, 16); r('#7fe6a2', 105, -36, 14, 1);
  } else if (k === 'katedra') {
    // Dwie wieże, rozeta i ostrołukowe okna.
    r('#8a8274', 0, 90, 224, 6); r('#cdc4b1', 40, 30, 144, 60); r('#ddd5c4', 40, 30, 144, 3); r('#aca38f', 40, 84, 144, 6);
    for (const a of [8, 168]) { r('#bdb4a0', a, -8, 48, 98); r('#d9d1bf', a + 2, -8, 9, 98); r('#9d9480', a + 44, -8, 4, 98); for (const b of [-8, 26, 58]) r('#efe8d8', a - 1, b, 50, 3); for (let i = 0; i < 19; i++) r(i % 4 ? '#3f4a66' : '#55638a', a - 2 + i * 1.4, -9 - i * 1.9, 52 - i * 2.8, 2.2); r(Z, a + 23, -51, 2, 9); r(Z, a + 20, -48, 8, 2);
      for (const [b, h] of [[4, 18], [36, 18], [66, 16]]) for (const o of [11, 27]) { r('#39324a', a + o, b, 10, h); r('#39324a', a + o + 2, b - 3, 6, 3); r('#e08a2c', a + o + 2, b + 1, 6, h - 3); r('#f6c84a', a + o + 2, b + 1, 3, 6); r('#c0392b', a + o + 5, b + 9, 3, 5); r('#39324a', a + o + 4, b, 1, h); } }
    for (let i = 0; i < 28; i++) r('#cdc4b1', 58 + i * 1.95, 30 - i, 108 - i * 3.9, 1.2); for (let i = 0; i < 28; i++) { r('#8d3b32', 56 + i * 1.95, 30 - i, 3, 1.5); r('#8d3b32', 165 - i * 1.95, 30 - i, 3, 1.5); } r(Z, 111, -8, 2, 11); r(Z, 108, -5, 8, 2);
    const kolo = (kk, R) => { for (let i = -R; i <= R; i++) { const d = Math.round(Math.sqrt(R * R - i * i)); r(kk, 112 - d, 34 + i, d * 2, 1); } }; kolo('#efe8d8', 20); kolo('#39324a', 18); kolo('#c0392b', 16); kolo('#e08a2c', 12); kolo('#f6c84a', 8); kolo('#fff6cf', 4); for (const [a, b, w, h] of [[111, 18, 2, 32], [96, 33, 32, 2]]) r('#39324a', a, b, w, h);
    for (const a of [66, 148]) { r('#39324a', a, 52, 10, 26); r('#39324a', a + 2, 49, 6, 3); r('#3f7fd6', a + 2, 53, 6, 23); r('#2f9a52', a + 2, 60, 6, 6); r('#fff6cf', a + 4, 55, 2, 4); r('#39324a', a + 4, 52, 1, 26); }
    r('#efe8d8', 88, 58, 48, 38); for (let i = 0; i < 8; i++) r('#efe8d8', 88 + i * 3, 57 - i, 48 - i * 6, 1); r(Z, 88, 58, 48, 1);
  } else if (k === 'kancelaria') {
    // Jasny pałacyk z zielonym dachem, balkonem i flagami.
    r('#8f877a', 0, 90, 224, 6); r('#e8dfcb', 8, 36, 208, 54); r('#f6efdf', 8, 36, 208, 3); r('#c9bfa9', 8, 85, 208, 5); r('#3f6a58', 4, 22, 216, 14); r('#56866f', 4, 22, 216, 2); r('#2f5446', 4, 34, 216, 2);
    for (const a of [26, 54, 158, 186]) { r('#e8dfcb', a, 18, 12, 15); r('#3f6a58', a - 2, 15, 16, 4); r('#4a5a6a', a + 3, 22, 6, 8); }
    for (let i = 0; i < 5; i++) for (const a of [14, 145]) for (const b of [43, 65]) { r('#fffaf0', a + i * 14 - 1, b - 1, 11, 17); r('#4a6478', a + i * 14, b, 9, 15); r('#9fc4d6', a + i * 14, b, 4, 6); r('#fffaf0', a + i * 14 + 4, b, 1, 15); }
    r('#f6efdf', 84, 16, 56, 74); for (let i = 0; i < 11; i++) r('#f6efdf', 84 + i * 2.5, 15 - i, 56 - i * 5, 1.2); r(Z, 84, 16, 56, 1); for (const a of [86, 130]) { r('#fffaf0', a, 26, 8, 64); r('#cfc5b0', a + 6, 26, 2, 64); }
    r('#4a6478', 100, 32, 24, 20); r('#9fc4d6', 100, 32, 11, 9); r('#fffaf0', 111, 32, 2, 20); r('#fffaf0', 92, 52, 40, 5); for (let i = 0; i < 10; i++) r('#cfc5b0', 93 + i * 4, 53, 1, 4);
    for (const a of [78, 144]) { r(Z, a, 24, 2, 34); r('#9e2338', a + (a < 100 ? -12 : 2), 26, 6, 13); r('#e0b44c', a + (a < 100 ? -6 : 8), 26, 6, 13); } r(Z, 111, -8, 2, 13); r('#9e2338', 113, -8, 7, 6); r('#e0b44c', 120, -8, 7, 6);
  } else if (k === 'armia') {
    // Masywny gmach z basztami, proporcami i skrzyżowanymi mieczami.
    r('#5a5e55', 0, 90, 224, 6); r('#8b907c', 6, 28, 212, 62); r('#9ea38e', 6, 28, 212, 3); r('#6f7463', 6, 82, 212, 8); for (let i = 0; i < 18; i++) r('#8b907c', 6 + i * 12, 22, 8, 7);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) r('#7f8471', 12 + i * 24 + j % 2 * 12, 36 + j * 11, 12, 1);
    for (const a of [2, 190]) { r('#7a7f6c', a, 6, 32, 84); r('#949985', a + 2, 6, 6, 84); for (let i = 0; i < 3; i++) r('#7a7f6c', a + i * 12, -1, 8, 8); for (const b of [16, 40, 64]) { r('#23262a', a + 11, b, 10, 13); r('#e0b44c', a + 13, b + 2, 3, 9); } }
    for (let i = 0; i < 4; i++) for (const a of [42, 144]) for (const b of [40, 62]) { r('#23262a', a + i * 11, b, 7, 14); r('#5b7486', a + i * 11 + 1, b + 1, 3, 6); }
    r('#7a7f6c', 88, 6, 48, 84); r('#949985', 88, 6, 48, 3); for (let i = 0; i < 4; i++) r('#7a7f6c', 88 + i * 13, -1, 9, 8);
    for (let i = 0; i < 22; i++) { r('#dfe6ee', 101 + i, 16 + i, 2, 2); r('#dfe6ee', 121 - i, 16 + i, 2, 2); } r(Z, 100, 33, 7, 2); r(Z, 117, 33, 7, 2); r('#9e2338', 106, 20, 12, 13); r('#e0b44c', 112, 20, 6, 13); r('#23262a', 109, 24, 6, 4);
    for (const a of [78, 138]) { r(Z, a, 26, 8, 1); r('#9e2338', a, 27, 4, 38); r('#e0b44c', a + 4, 27, 4, 38); r('#23262a', a + 2, 38, 4, 5); }
  } else if (k === 'sluzby') {
    // Ciemny gmach z wąskimi oknami, antenami i skromną tablicą.
    r('#3a3e48', 0, 90, 224, 6); r('#4b5262', 8, 24, 208, 66); r('#5d6577', 8, 24, 208, 2); r('#39404e', 8, 84, 208, 6); r('#2f3542', 4, 18, 216, 7); r('#444c5c', 4, 18, 216, 1);
    for (let i = 0; i < 9; i++) for (const a of [15, 141]) for (const b of [33, 52, 70]) { r('#1b2029', a + i * 8, b, 4, 12); if (los(i, b, a) > .72) r('#ffd98a', a + i * 8 + 1, b + 1, 2, 10); else r('#33506a', a + i * 8 + 1, b + 1, 1, 5); }
    r('#3f4655', 88, 10, 48, 80); r('#5d6577', 88, 10, 48, 2); r('#1b2029', 94, 18, 36, 14); r('#33506a', 95, 19, 34, 12); r('#6f9cb8', 95, 19, 12, 3);
    r('#8a93a4', 40, -8, 2, 26); for (const b of [-6, 0, 6]) r('#8a93a4', 36, b, 10, 1); r('#e0483c', 40, -10, 2, 2); r('#8a93a4', 178, 6, 3, 12); r('#c3ccd6', 168, -6, 5, 13); r('#dfe6ee', 173, -4, 4, 9); r('#8a93a4', 177, 0, 6, 1);
    r('#1b2029', 94, 38, 36, 17); r(Z, 94, 38, 36, 1); r(Z, 94, 54, 36, 1);
    const L = { B: ['110', '101', '110', '101', '110'], K: ['101', '101', '110', '101', '101'], O: ['111', '101', '101', '101', '111'], W: ['101', '101', '101', '111', '101'] };
    ['BBK', 'KOW'].forEach((t, j) => [...t].forEach((z, i) => L[z].forEach((l, b) => [...l].forEach((v, a) => { if (v === '1') r('#f0dca0', 105 + i * 5 + a, 41 + j * 7 + b, 1, 1); }))));
    for (const a of [84, 137]) { r('#1b2029', a, 60, 3, 3); r('#e0483c', a + 1, 61, 1, 1); }
  } else if (k === 'trybunal') {
    // Gmach z kolumnadą, trójkątnym frontonem i wagą na szczycie.
    r('#7d7568', 0, 90, 224, 6); r('#a9a08f', 6, 86, 212, 5); r('#d2c9b8', 10, 34, 204, 52); r('#c0b6a3', 10, 34, 204, 2); r('#5a4a52', 6, 27, 212, 7); r('#6d5b64', 6, 27, 212, 2);
    for (let i = 0; i < 4; i++) for (const a of [18, 156]) { r('#efe8d8', a + i * 13 - 1, 42, 11, 1); r('#4a5a6a', a + i * 13, 43, 9, 14); r('#8fb0c2', a + i * 13, 43, 4, 6); r('#4a5a6a', a + i * 13, 65, 9, 14); r('#8fb0c2', a + i * 13, 65, 4, 6); }
    r('#efe8d8', 70, 22, 84, 64); r('#cfc5b0', 70, 34, 84, 2); r(Z, 70, 22, 84, 1); for (let i = 0; i < 17; i++) r(i > 2 && i < 13 ? '#b8ad98' : '#efe8d8', 70 + i * 2.5, 21 - i, 84 - i * 5, 1.2); for (let i = 0; i < 17; i++) { r('#fffaf0', 68 + i * 2.5, 21 - i, 5, 1.5); r('#fffaf0', 151 - i * 2.5, 21 - i, 5, 1.5); }
    for (const a of [73, 84, 133, 144]) { r('#fffaf0', a, 38, 7, 50); r('#cfc5b0', a + 5, 38, 2, 50); r('#efe8d8', a - 1, 36, 9, 2); r('#efe8d8', a - 1, 86, 9, 2); }
    r(Z, 111, -14, 2, 18); r(Z, 98, -11, 28, 2); for (const a of [98, 124]) { r(Z, a, -9, 1, 6); r(Z, a - 5, -3, 12, 1); r(ZLOTO, a - 4, -2, 10, 2); } r(Z, 109, -16, 6, 2); r('#7a2436', 92, 42, 40, 9); r(Z, 92, 42, 40, 1); r(Z, 92, 50, 40, 1); for (let i = 0; i < 7; i++) r('#f0dca0', 97 + i * 4.5, 45, 3, 3);
  } else if (k === 'ksn' || k === 'kta') {
    // Sąd Najwyższy: biały gmach z niebieską kopułą. Trybunał Administracyjny: piaskowiec, zielony dach i wieża z zegarem.
    const N = k === 'ksn', M = N ? '#e4e2dc' : '#d8c39a', MJ = N ? '#f7f5ef' : '#ead9b4', MC = N ? '#bdb9b0' : '#b39c70', D = N ? '#34507f' : '#3f6a58', DJ = N ? '#4c6ca3' : '#56866f', F = N ? '#24406e' : '#7a2436';
    r('#7d7568', 0, 90, 224, 6); r(MC, 6, 86, 212, 5); r(M, 10, 36, 204, 50); r(MJ, 10, 36, 204, 2); r(D, 6, 28, 212, 8); r(DJ, 6, 28, 212, 2);
    for (let i = 0; i < 4; i++) for (const a of [17, 157]) for (const b of [43, 65]) { r(MJ, a + i * 13 - 1, b - 2, 11, 18); r('#3f5068', a + i * 13, b, 9, 15); r('#8fb0c2', a + i * 13, b, 4, 6); r(MJ, a + i * 13 + 4, b, 1, 15); }
    for (const a of [12, 66, 150, 206]) { r(MJ, a, 36, 4, 50); r(MC, a + 3, 36, 1, 50); }
    r(MJ, 72, 22, 80, 64); r(MC, 72, 35, 80, 2); for (const a of [75, 86, 131, 142]) { r('#fffaf0', a, 40, 7, 46); r(MC, a + 5, 40, 2, 46); r(MJ, a - 1, 37, 9, 3); r(MJ, a - 1, 86, 9, 2); }
    if (N) {
      r(MJ, 84, 12, 56, 11); for (let i = 0; i < 7; i++) { r('#3f5068', 88 + i * 7.2, 14, 4, 7); r('#8fb0c2', 88 + i * 7.2, 14, 2, 3); }
      for (let i = 0; i < 24; i++) { const s = Math.round(Math.sqrt(1 - (i / 24) ** 2) * 29); r(i % 8 === 7 ? Z : D, 112 - s, 11 - i, s * 2, 1); r(DJ, 112 - Math.round(s * .7), 11 - i, 4, 1); } r(Z, 84, 11, 56, 1); r(Z, 109, -17, 6, 4); r(Z, 111, -24, 2, 8);
    } else {
      for (let i = 0; i < 12; i++) r(i > 1 && i < 9 ? M : MJ, 72 + i * 3, 21 - i, 80 - i * 6, 1.2); r(M, 98, -10, 28, 30); r(MJ, 98, -10, 3, 30); r(MC, 123, -10, 3, 30); for (let i = 0; i < 11; i++) r(i % 5 === 4 ? DJ : D, 95 + i * 1.6, -11 - i, 34 - i * 3.2, 1.2); r(Z, 111, -28, 2, 7);
      r(Z, 104, -6, 16, 16); r('#fffaf0', 105, -5, 14, 14); r('#2a2030', 111, -3, 2, 6); r('#2a2030', 112, 2, 5, 1); for (const [a, b] of [[111, -5], [111, 8], [105, 2], [118, 2]]) r('#7a2436', a, b, 1, 1);
    }
    r(F, 90, 44, 44, 11); r(Z, 90, 44, 44, 1); r(Z, 90, 54, 44, 1); const L = { K: ['101', '101', '110', '101', '101'], S: ['111', '100', '111', '001', '111'], N: ['101', '111', '111', '111', '101'], T: ['111', '010', '010', '010', '010'], A: ['010', '101', '111', '101', '101'] };
    [...(N ? 'KSN' : 'KTA')].forEach((z, i) => L[z].forEach((l, b) => [...l].forEach((v, a) => { if (v === '1') r('#ffe9b0', 104 + i * 6 + a, 47 + b, 1, 1); })));
    for (const a of [60, 162]) { r(Z, a, 20, 1.5, 36); r('#d4252f', a + 1.5, 21, 7, 11); r('#eda22e', a + 8.5, 21, 7, 11); }
  }
  r('#2c1a10', 94, 62, 36, 34); r('#5a3a24', 96, 64, 32, 32); r('#2c1a10', 111, 64, 2, 32); for (const a of [98, 115]) { r('#8d5a33', a, 67, 11, 11); r('#8d5a33', a, 81, 11, 12); } r(Z, 108, 80, 2, 2); r(Z, 114, 80, 2, 2);
  if (k === 'senat' && herby.korona?.width) c.drawImage(herby.korona, x + 152, y + 56, 33, 34);
}

// Przygotowuje pokój: tło na jednym płótnie i lista przedmiotów do sortowania z postaciami.
const gotowe = {};
export function scena(n) {
  if (gotowe[n]) return gotowe[n];
  const p = POKOJE[n], tlo = plotno(p.w * P, p.h * P), c = tlo.getContext('2d'), rzeczy = [], telebimy = [], NISKIE = new Set(['sciana', 'okno', 'obraz', 'tablica', 'mapa', 'kominek', 'drzwi', 'narady', 'fasada', 'witraz', 'ekran', 'iluminator', 'afisz', ...NA_SCIANIE]), tablice = [];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) podloga(rysikP(c, x * P, y * P), p.podloga[y * p.w + x], x, y, p);
  PODKLADY[n]?.(c);
  // Maszyny leżą płasko na płycie, więc postacie zawsze są przed nimi. Samolot transportowy odlatuje, dlatego ma znacznik.
  for (const m of p.maszyny || []) { const s = maszyna(m.co), x = m.x * P, y = m.y * P; if (m.co !== 'transportowiec') { c.save(); c.globalAlpha = .3; c.filter = 'brightness(0)'; c.drawImage(s, x + 6, y + 8); c.restore(); } rzeczy.push({ c: s, x, y, z: y, ...(m.co === 'transportowiec' && { ruchome: 'samolot' }) }); }
  const konwoj = (x, y) => p.konwoj && y === p.konwoj[2] && x >= p.konwoj[0] && x <= p.konwoj[1] ? { ruchome: 'konwoj' } : {};
  if (p.godlo && herby.korona?.width) { const [x, y] = p.godlo.map(v => Math.round(v * P)); c.fillStyle = '#c9a24a'; c.beginPath(); c.arc(x, y, 38, 0, 7); c.fill(); c.fillStyle = '#7d1c2e'; c.beginPath(); c.arc(x, y, 36, 0, 7); c.fill(); c.drawImage(herby.korona, x - 21, y - 22); }
  // Kolorowe światło witraży na posadzce katedry.
  if (n === 'katedra') for (const [i, x] of [2, 8, 22, 28].entries()) { c.fillStyle = ['rgba(224,138,44,.13)', 'rgba(63,127,214,.11)', 'rgba(192,57,43,.11)', 'rgba(47,154,82,.12)'][i]; for (let j = 0; j < 60; j++) c.fillRect(Math.round(x * P + (x < 15 ? j : -j) * 1.4), 2 * P + j * 4, P, 4); }
  const widziane = new Set();
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const o = obiekt(p, x, y); if (!o) continue;
    const s = { x, y, lewy: obiekt(p, x - 1, y)?.o !== o.o, prawy: obiekt(p, x + 1, y)?.o !== o.o, gora: obiekt(p, x, y - 1)?.o !== o.o, dol: obiekt(p, x, y + 1)?.o !== o.o, pierwszy: !widziane.has(o.o), nr: 0 }; while (obiekt(p, x - 1 - s.nr, y)?.o === o.o) s.nr++;
    if (o.o === 'fasada') { if (!widziane.has(o.k)) { widziane.add(o.k); GMACHY[o.k] ? gmachWojskowy(c, o.k, x * P, y * P, herby.korona) : fasada(c, o.k, x * P, y * P); } continue; }
    if (o.o === 'npc' || o.o === 'blok') continue;
    if (AUTA[o.o]) { if (s.lewy) rzeczy.push({ c: autoObraz(o.o, o.k, x), x: x * P, y: (y + 1) * P - 45, z: (y + 1) * P }); continue; }
    if (POJAZDY[o.o]) { if (s.lewy) rzeczy.push({ c: pojazdBok(o.o, o.k), x: x * P, y: (y + 1) * P - 45, z: (y + 1) * P, ...konwoj(x, y) }); continue; }
    if (o.o === 'telebim') {
      // Obraz dorysowuje tv.js. W sali telebim wisi na ścianie, na placu stoi na nogach.
      const wisi = y === 1 || obiekt(p, x, y + 1)?.o === 'fasada'; if (y === 1) przedmiot(rysikP(c, x * P, y * P), 'sciana', 0, n, c, 0, 0, s); if (!s.lewy) continue; let w = 1; while (obiekt(p, x + w, y)?.o === 'telebim') w++; const sz = w * P, wys = Math.round((sz - 6) * 9 / 16), a = x * P, b = y === 1 ? 2 : (y + 1) * P - (wisi ? 6 : 14) - wys, q = plotno(sz, wys + 6 + (wisi ? 0 : 14)), h = q.getContext('2d');
      const k = (kk, i, j, sw, sh) => { h.fillStyle = kk; h.fillRect(i, j, sw, sh); }; if (!wisi) for (const i of [sz * .2, sz * .8 - 8]) { k('#1d1720', i - 1, wys, 10, 20); k('#5c6880', i, wys, 8, 18); k('#3a4456', i + 5, wys, 3, 18); } k('#1d1720', 0, 0, sz, wys + 6); k('#d8ac4a', 1, 1, sz - 2, 1); k('#0c0f16', 3, 3, sz - 6, wys);
      if (!wisi) { c.fillStyle = 'rgba(20,10,25,.25)'; c.fillRect(a + 8, (y + 1) * P - 5, sz - 16, 6); } telebimy.push([a + 3, b + 3, sz - 6, wys]); rzeczy.push({ c: q, x: a, y: b, z: wisi ? 0 : (y + 1) * P, ekran: telebimy.length - 1 }); continue;
    }
    widziane.add(o.o); if ((o.o === 'logo' || o.o === 'szyld') && s.lewy) tablice.push([o.o, x, y]);
    if (NISKIE.has(o.o)) { przedmiot(rysikP(c, x * P, y * P), o.o, o.k, n, c, 0, 0, s); continue; }
    if (o.o === 'straz') { const g = postac(straznik(o.k.slice(0, -1), x, y), +o.k.slice(-1), 0), sx = x * P + (P - SZ) / 2; const cs = plotno(18, 3), cg = cs.getContext('2d'); cg.fillStyle = 'rgba(20,10,25,.28)'; cg.fillRect(0, 0, 18, 3); rzeczy.push({ straz: true, c: cs, x: sx + 8, y: (y + 1) * P - 4, z: (y + 1) * P }, { straz: true, c: g, x: sx, y: (y + 1) * P - WY - 2, z: (y + 1) * P }); continue; }
    if (o.o === 'muzyk') {
      const q = plotno(SZ, WY), h = q.getContext('2d'), sx = x * P + (P - SZ) / 2; h.drawImage(postac({ g: ['czlowiek', 'sowa', 'zaba', 'elf', 'kot'][o.k], s: ['#e8b98f', '#b08a5e', '#6fae5a', '#f0c8a4', '#4a4650'][o.k], w: ['#4a3020', '#f0e4cc', '#e6efb0', '#d8b04a', '#f6f2ea'][o.k], st: 'garnitur', u: '#2a2434', d: '#c02a3e' }, o.k === 4 ? 1 : 0, 0), 0, 0); instrument(h, o.k);
      c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(sx + 8, (y + 1) * P - 4, 18, 3); rzeczy.push({ c: q, x: sx, y: (y + 1) * P - WY - 2, z: (y + 1) * P }); continue;
    }
    if (DUZE[o.o]) {
      if (!s.lewy || !s.gora) continue; const { w, h, gora, maluj } = DUZE[o.o], q = plotno(w * P + 24, h * P + gora + 14), k = q.getContext('2d'); k.translate(12, gora);
      maluj((kk, a, b, sz = 1, wy = 1) => { k.fillStyle = kk; k.fillRect(a, b, sz, wy); }, k); rzeczy.push({ c: q, x: x * P - 12, y: y * P - gora, z: (y + h) * P, ...(o.o === 'ekrankino' && { kino: [x * P + EKRAN_KINA[0], y * P + EKRAN_KINA[1], EKRAN_KINA[2], EKRAN_KINA[3]] }) }); continue;
    }
    if (o.o === 'limuzyna' || o.o === 'radiowoz') {
      if (!s.lewy) continue; const dl = o.o === 'limuzyna' ? 120 : 72, q = plotno(dl, 42), g = q.getContext('2d'); if (o.k === 1) { g.translate(dl, 0); g.scale(-1, 1); }
      (o.o === 'limuzyna' ? limuzyna : radiowoz)(rysik(g, o.o === 'limuzyna' ? 1 : 0, 5), o.k === 1); rzeczy.push({ c: q, x: x * P, y: (y + 1) * P - 42, z: (y + 1) * P, ...konwoj(x, y) }); continue;
    }
    if (o.o === 'loze') {
      // Łoże z baldachimem: trzy pola na trzy.
      if (!s.lewy || !s.gora) continue; const q = plotno(84, 124), r = rysik(q.getContext('2d'), 6, 46), T = '#6b4024', C = '#4a2b17', R = '#8f1f33', J = '#b8384a', B = '#f8f5ec';
      r('rgba(20,10,25,.3)', -2, 68, 76, 6); r(C, 0, -34, 72, 44); r(R, 4, -30, 64, 34); for (let i = 0; i < 8; i++) r('#741828', 6 + i * 8, -28, 2, 32); r(ZLOTO, 4, -6, 64, 2);
      r(B, 4, 0, 64, 66); r('#d8d2c4', 4, 0, 64, 3); for (const x of [8, 38]) { r('#d8d2c4', x, 4, 26, 15); r('#ffffff', x, 3, 26, 13); r(ZLOTO, x, 14, 26, 1); }
      r(R, 2, 24, 68, 42); r(J, 2, 24, 68, 3); r(B, 2, 20, 68, 5); r(ZLOTO, 2, 60, 68, 2); for (const [x, y] of [[12, 32], [54, 32], [12, 48], [54, 48]]) { r(ZLOTO, x + 2, y, 2, 6); r(ZLOTO, x, y + 2, 6, 2); } r(ZLOTO, 28, 36, 16, 3); r(ZLOTO, 28, 39, 16, 10); r(R, 31, 42, 10, 4); for (const x of [28, 35, 42]) r(ZLOTO, x, 32, 2, 5); r('#741828', 2, 62, 68, 4);
      r(C, 0, 62, 72, 8); r(T, 0, 62, 72, 3); for (const x of [-1, 69]) { r(C, x, -38, 4, 108); r(T, x + 1, -38, 1, 108); } r(R, -3, -42, 78, 12); r(J, -3, -42, 78, 2); for (let i = 0; i < 13; i++) r(ZLOTO, -3 + i * 6, -31, 4, 3); r(ZLOTO, 30, -46, 12, 4); r(ZLOTO, 32, -40, 8, 7);
      rzeczy.push({ c: q, x: x * P - 6, y: y * P - 46, z: (y + 3) * P }); continue;
    }
    if (o.o === 'fontanna' && !s.pierwszy) continue;
    const duza = o.o === 'fontanna', q = plotno(duza ? 108 : 36, duza ? 120 : 84);
    przedmiot(rysikP(q.getContext('2d'), 6, duza ? 45 : 57), o.o, o.k, n, null, 0, 0, s);
    const siedzisko = ['lawa', 'krzeslo', 'lawka', 'kanapa', 'tron'].includes(o.o);
    rzeczy.push({ c: q, x: x * P - 6, y: y * P - (duza ? 45 : 57), z: siedzisko ? y * P + 1 : (y + (duza ? 3 : 1)) * P });
    const f = plotno(36, 36); przod(rysikP(f.getContext('2d'), 6, 6), o.o, o.k);
    if (o.o === 'lawa' || (o.k === 3 && siedzisko)) rzeczy.push({ c: f, x: x * P - 6, y: y * P - 6, z: (y + 1) * P + 1 });
  }
  for (const [h, x, y] of p.herby) if (herby[h]?.width) c.drawImage(herby[h], x * P - 21, y * P + 3, 42, 44);
  if (n === 'senat') ['swinka', 'sowa', 'sum', 'binturong', 'zaba', 'kirin', 'kwiatosmok'].forEach((h, i) => { const x = [3.4, 9.5, 14.2, 16.2, 21.8, 23.8, 28.5][i] * P + 5 * P; if (herby[h]?.width) c.drawImage(herby[h], x, 4, 24, 33); });
  // Loga na ścianach: prawdziwe logo Soplicowa i szyld Gospody.
  for (const [o, x, y] of tablice) {
    let w = 1; while (obiekt(p, x + w, y)?.o === o) w++; const a = x * P + 3, b = (y - 1) * P + 3, sz = w * P - 6;
    if (o === 'logo') { c.fillStyle = '#212121'; c.fillRect(a, b, sz, 26); c.fillStyle = '#a2cd12'; c.fillRect(a, b + 26, sz, 1); const h = herby.soplicowo, q = 23 / (h?.height || 1); if (h?.width) c.drawImage(h, Math.round(a + (sz - h.width * q) / 2), b + 1, Math.round(h.width * q), 23); }
    else { gmach(() => {}, 'gospoda', herby, () => {}, (kk, i, j, w2, h2) => { c.fillStyle = kk; c.fillRect(Math.round(a + (sz - 176) / 2 + i - 128), b + j + 26, w2, h2); }); }
  }
  rzeczy.sort((a, b) => a.z - b.z);
  return gotowe[n] = { p, tlo, rzeczy, telebimy };
}

// Patrole krążą po stałych trasach według zegara, więc wszyscy widzą je w tym samym miejscu. Nikogo nie zatrzymują.
export function patrole(n) {
  const teraz = Date.now() / 1000 * 1.7;
  return (POKOJE[n].patrole || []).flatMap(({ trasa, miejsca, kto }) => {
    const odc = trasa.map(([x, y], i) => { const [a, b] = trasa[(i + 1) % trasa.length]; return [x, y, Math.sign(a - x), Math.sign(b - y), Math.abs(a - x) + Math.abs(b - y)]; }), dlugosc = odc.reduce((s, o) => s + o[4], 0);
    return miejsca.map(m => { let d = (teraz + m * dlugosc) % dlugosc; const krok = Math.floor(d * 2) % 2; let i = 0; while (d >= odc[i][4]) d -= odc[i++][4]; const [x, y, a, b] = odc[i];
      if (kto === 'smok') return { duzy: smok(a ? (a < 0 ? 1 : 2) : b < 0 ? 3 : 0, Math.floor(teraz * 1.2) % 2, !!a && teraz % 38 < 2.2), smok: SMOK, x: (x + a * d) * P, y: (y + b * d) * P, z: (y + b * d + 1) * P };
      return { obraz: postac(kto === 'swiatynna' ? PALADYN : kto === 'kkop' ? KKOP : ZALOGA[kto] ? straznik(kto, trasa[0][0] + Math.round(m * 90), trasa[0][1]) : ZOLNIERZ, a ? (a < 0 ? 1 : 2) : b < 0 ? 3 : 0, 1 + krok), krok, x: (x + a * d) * P, y: (y + b * d) * P, z: (y + b * d + 1) * P }; });
  });
}
export function gest(c, g, x, y, z) {
  const r = (k, a, b, w = 1, h = 1) => { c.fillStyle = k; c.fillRect(Math.round(x + a * z), Math.round(y + b * z), w * z, h * z); };
  r('#1d1720', -8, -15, 16, 14); r('#fffaf0', -7, -14, 14, 12); r('#1d1720', -2, -1, 4, 1); r('#fffaf0', -1, -2, 2, 2);
  const S = '#e8b98f', C = '#1d1720';
  if (g === 'brawa') { r(S, -4, -11, 3, 6); r(S, 1, -11, 3, 6); r('#d8ac4a', -6, -13, 1, 2); r('#d8ac4a', 5, -13, 1, 2); r('#d8ac4a', 0, -13, 1, 2); }
  if (g === 'reka') { r(S, -3, -10, 6, 6); r(S, -3, -13, 1, 4); r(S, -1, -13, 1, 4); r(S, 1, -13, 1, 4); r(S, 3, -9, 2, 2); }
  if (g === 'usmiech' || g === 'zlosc') { r(g === 'zlosc' ? '#e0685f' : '#f3c94c', -4, -13, 8, 10); r(g === 'zlosc' ? '#e0685f' : '#f3c94c', -5, -12, 10, 8); r(C, -3, -10, 1, 2); r(C, 2, -10, 1, 2); if (g === 'zlosc') { r(C, -4, -11, 2, 1); r(C, 2, -11, 2, 1); r(C, -2, -6, 4, 1); r(C, -3, -5, 1, 1); r(C, 2, -5, 1, 1); } else { r(C, -3, -7, 1, 1); r(C, 2, -7, 1, 1); r(C, -2, -6, 4, 1); } }
  if (g === 'pytanie') { r('#34486a', -2, -13, 4, 2); r('#34486a', 1, -12, 2, 3); r('#34486a', -1, -9, 2, 2); r('#34486a', -1, -5, 2, 2); }
  if (g === 'uklon') { r('#7a2436', -5, -8, 7, 3); r(S, 2, -9, 3, 4); r('#4a3020', -5, -5, 2, 3); r('#d8ac4a', 3, -4, 1, 2); }
}

// --- Dzień i noc ----------------------------------------------------------------
// Pięć minut dnia i pięć minut nocy, według zegara, więc u wszystkich tak samo. Wynik: 0 dzień, 1 noc.
export function noc() { const t = Date.now() / 1000 % 600; return t < 10 ? .5 - t / 20 : t < 290 ? 0 : t < 310 ? (t - 290) / 20 : t < 590 ? 1 : 1 - (t - 590) / 20; }
const maski = {}, M = 8; // Maska światła ma 8 punktów na pole, żeby zachować pikselowy wygląd.
function maska(n) {
  if (maski[n]) return maski[n];
  // W budynkach palą się światła, więc nocą ciemno jest tylko za oknami.
  const p = POKOJE[n], dwor = n === 'plac' || p.dwor; if (!dwor) { const okna = []; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (obiekt(p, x, y)?.o === 'okno') okna.push([x, y]); return maski[n] = { okna, dwor }; }
  const ciemno = plotno(p.w * M, p.h * M), cieplo = plotno(p.w * M, p.h * M), a = ciemno.getContext('2d'), b = cieplo.getContext('2d'), okna = [];
  a.fillStyle = 'rgba(12,16,52,.68)'; a.fillRect(0, 0, ciemno.width, ciemno.height); a.globalCompositeOperation = 'destination-out';
  const swiatlo = (x, y, r, moc = 1, kol = '255,190,90') => { for (const [g, c, m] of [[a, '0,0,0', moc], [b, kol, moc * .2]]) { const q = g.createRadialGradient(x * M, y * M, 0, x * M, y * M, r * M); q.addColorStop(0, `rgba(${c},${m})`); q.addColorStop(.45, `rgba(${c},${m * .55})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect((x - r) * M, (y - r) * M, 2 * r * M, 2 * r * M); } };
  const S = { latarnia: [-.7, 3.6], lampa: [-.3, 7, 1, '225,235,255'], filar: [-.9, 2.6, .9], plomien: [-.5, 4.5, 1, '255,150,60'] };
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const o = obiekt(p, x, y); if (!o) continue; if (o.o === 'okno') okna.push([x, y]);
    if (S[o.o]) { const [dy, r, moc, kol] = S[o.o]; swiatlo(x + .5, y + .5 + dy, r, moc, kol); }
    if (o.o === 'fasada' && obiekt(p, x, y + 1)?.o !== 'fasada' && x % 3 === 0) { swiatlo(x + .5, y - .8, 2.6, .55); swiatlo(x + .5, y - 2.8, 2.2, .45); }
    if (o.k === 'gospoda' && obiekt(p, x - 1, y)?.o !== 'fasada' && obiekt(p, x, y - 1)?.o !== 'fasada') for (const i of [7.2, 9, 10.8]) swiatlo(x + i, y - .3, 2.6, .8);
    if (o.o === 'telebim') swiatlo(x + .5, y - 1.6, 3.4, .8, '0,0,0');
    if (o.o === 'drzwi' && dwor) swiatlo(x + .5, y + .6, 2.6, .8);
  }
  return maski[n] = { ciemno, cieplo, okna, dwor };
}
export function rysujNoc(c, n) {
  const q = noc(); if (!q) return; const p = POKOJE[n], { ciemno, cieplo, okna, dwor } = maska(n), t = Date.now() / 1000;
  c.save(); c.globalAlpha = q; for (const [x, y] of okna) { const r = rysikP(c, x * P, y * P); r('rgba(14,20,58,.82)', 3, -13, 10, 16); for (let i = 0; i < 3; i++) r('#f6f2d8', 4 + Math.floor(los(x, y, i) * 8), -12 + Math.floor(los(y, x, i) * 12), 1, 1); }
  if (!dwor) return c.restore();
  // Niebo wokół okrętu sięga poza mapę.
  if (p.niebo) { const w = p.w * P, h = p.h * P, z = 4000; c.fillStyle = 'rgba(12,16,52,.68)'; c.fillRect(-z, -z, w + 2 * z, z); c.fillRect(-z, h, w + 2 * z, z); c.fillRect(-z, 0, z, h); c.fillRect(w, 0, z, h); }
  c.drawImage(ciemno, 0, 0, p.w * P, p.h * P); c.globalCompositeOperation = 'lighter'; c.drawImage(cieplo, 0, 0, p.w * P, p.h * P); c.globalCompositeOperation = 'source-over';
  if (n === 'dzielnica') { c.save(); c.translate(30 * P, 67 * P); szyldKina((k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); }, Math.floor(t * 2) % 2); c.restore(); }
  // Świetliki w ogrodach.
  if (n === 'ogrody') for (let i = 0; i < 26; i++) { const b = Math.sin(t * 1.4 + i * 2.1); if (b < 0) continue; c.globalAlpha = q * b; c.fillStyle = '#e8ff8a'; c.fillRect((los(i, 3) * 42 + 2 + Math.sin(t * .3 + i) * 1.4) * P, (los(i, 7) * 29 + 2 + Math.cos(t * .37 + i * 1.3) * 1.1) * P, 2, 2); }
  c.restore();
}
// Nuty unoszące się nad muzykami.
const muzycy = {};
export function rysujNuty(c, n) {
  const p = POKOJE[n], l = muzycy[n] ||= Array.from({ length: p.w * p.h }, (_, i) => [i % p.w, Math.floor(i / p.w)]).filter(([x, y]) => obiekt(p, x, y)?.o === 'muzyk'), t = Date.now() / 1000;
  c.save(); for (const [i, [x, y]] of l.entries()) for (const f of [0, .5]) { const d = (t / 2.6 + i * .37 + f) % 1, a = Math.round((x + .5) * P + Math.sin(d * 6 + i) * 5 + (f ? 7 : -9)), b = Math.round(y * P - 12 - d * 22); c.globalAlpha = Math.min(1, (1 - d) * 1.6, d * 6); for (const [k, o] of [['#1d1720', 1], ['#f0cf85', 0]]) { c.fillStyle = k; c.fillRect(a - o, b + 5 - o, 4 + 2 * o, 3 + 2 * o); c.fillRect(a + 3 - o, b - 2 - o, 1 + 2 * o, 8 + 2 * o); c.fillRect(a + 4 - o, b - 2 - o, 3 + 2 * o, 2 + 2 * o); } } c.restore();
}
