// Tygrys: duży kot na czterech łapach. Patrzy w prawo, ziemia na y = 0, jednostki jak w innych sylwetkach.
import { wiel, pros, elip, czlon, linia, push, pop, przes, skala, obrot, cien, naWarstwe, nalozona, lin, gladko } from './plotno.js';
const RUDY = 0xe8821e, JASNY = 0xf6a23c, BIEL = 0xf8efe0, CZARNY = 0x1c1410, ZLOTO = 0xd8a63c;
// h biodra, b barki, p1/p2 łapy przednie, t1/t2 tylne, g głowa (wszystko [x, wysokość]), gk pochylenie głowy, u pysk 0-1, og ogon, ob obrót całości.
const ST = { h: [-30, 47], b: [30, 50], p1: [35, 0], p2: [25, 0], t1: [-32, 0], t2: [-43, 0], g: [55, 69], gk: 0, u: 0, og: 0, ob: 0 };
export const KOT = {
  stoi: ST, siedzi: { ...ST, h: [-20, 19], b: [12, 55], p1: [23, 0], p2: [14, 0], t1: [-2, 0], t2: [-10, 0], g: [28, 80], og: -1 },
  czai: { ...ST, h: [-34, 42], b: [26, 29], p1: [50, 0], p2: [36, 0], t1: [-28, 0], t2: [-42, 0], g: [53, 38], gk: 4, u: .35, og: 1 },
  skok: { ...ST, h: [-34, 50], b: [28, 62], p1: [66, 62], p2: [58, 48], t1: [-68, 30], t2: [-58, 20], g: [53, 80], gk: -6, u: 1, og: 1 },
  ryk: { ...ST, h: [-32, 43], b: [27, 53], p1: [40, 0], p2: [26, 0], g: [48, 78], gk: -26, u: 1, og: 1 },
  zamach: { ...ST, h: [-26, 38], b: [12, 74], p1: [30, 112], p2: [36, 60], t1: [-18, 0], t2: [-38, 0], g: [32, 100], gk: -4, u: .8, og: .6 },
  cios: { ...ST, h: [-30, 40], b: [25, 48], p1: [68, 30], p2: [34, 0], t1: [-26, 0], t2: [-46, 0], g: [52, 60], gk: 10, u: 1, og: 1 },
  lapa: { ...ST, p1: [62, 38], g: [54, 72], gk: -6 }
};
const lp = (a, b, f) => Array.isArray(a) ? [lin(a[0], b[0], f), lin(a[1], b[1], f)] : lin(a, b, f);
const miedzy = (a, b, f) => Object.fromEntries(Object.keys(ST).map(k => [k, lp(a[k], b[k], f)]));
export const ruchKota = (t, l) => { if (typeof l === 'string') return KOT[l]; if (!Array.isArray(l)) return l; let i = 0; while (i < l.length - 1 && t >= l[i + 1][0]) i++; const a = l[i], b = l[i + 1], A = KOT[a[1]] || a[1]; return b ? miedzy(A, KOT[b[1]] || b[1], gladko((t - a[0]) / (b[0] - a[0]))) : A; };
// Galop: przednie i tylne łapy na zmianę zbierają się pod tułowiem i wyciągają.
export function galop(f) { const a = f * 6.2832, c = Math.cos(a), s = Math.sin(a), l = (x, d, p) => [x + Math.cos(a + p) * d, Math.max(0, -Math.sin(a + p)) * 24]; return { ...ST, h: [-30 - c * 3, 47 + s * 5], b: [30 + c * 3, 49 - s * 5], p1: l(34, 32, 0), p2: l(28, 32, -.6), t1: l(-32, 28, Math.PI), t2: l(-38, 28, Math.PI - .6), g: [57 + c * 3, 63 - s * 3], gk: 4, u: .3, og: 1 }; }
// Dawne pozy ludzkie (czołówka, napisy końcowe) na pozy kota.
export const POZA_KOTA = { stoi: 'stoi', gotow: 'czai', cios: 'cios', zamach: 'zamach', hak: 'ryk', skok: 'skok', szarza: 'skok' };
function kolano(ax, ay, bx, by, l1, l2, z) { let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const m = l1 + l2 - .1; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))) * z, b = Math.atan2(dy, dx) + a; return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1, ax + dx, ay + dy]; }
export function tygrys(x, y, s, p, o = {}) {
  const q = s / 100 * 1.12, kier = o.kier || 1, t = o.t || 0, [hx, hw] = p.h, [bx, bw] = p.b, hy = -hw, by = -bw + Math.sin(t * 2.2) * .7; naWarstwe(); push(); przes(x, y); skala(q * kier, q); if (p.ob) { przes(0, -45); obrot(p.ob); przes(0, 45); }
  const lapa = (ax, ay, c, tyl, daleka) => { const k = daleka ? cien(RUDY, .62) : RUDY, w = daleka ? cien(BIEL, .62) : BIEL, [kx, ky, X, Y] = kolano(ax, ay, c[0], -c[1] - 4, tyl ? 25 : 26, tyl ? 25 : 26, tyl ? -1 : 1), gora = c[1] > 24;
    czlon(ax, ay, kx, ky, tyl ? 12.5 : 9.6, 6.4, k); czlon(kx, ky, X, Y, 6.2, 5, k); for (const f of [.3, .62]) linia(lin(ax, kx, f) - 5, lin(ay, ky, f) - 1, lin(ax, kx, f) + 4, lin(ay, ky, f) + 1, 2.2, CZARNY); linia(lin(kx, X, .4) - 4, lin(ky, Y, .4), lin(kx, X, .4) + 4, lin(ky, Y, .4), 2, CZARNY); elip(X + 2.5, Y + 1, 7.6, 4.8, w); if (gora || p.u > .6) for (const i of [-3, 0, 3]) linia(X + 7, Y + i * .8, X + 13, Y + i + 2.4, 1.5, 0xfffdf4); };
  // Ogon: wygięty, z pręgami i czarnym końcem.
  { let a = hx - 13, b = hy - 3; for (let i = 0; i < 9; i++) { const kt = (p.og < 0 ? 168 - i * 9 : 150 + p.og * 26 + i * (p.og > .5 ? 7 : 1)) * Math.PI / 180 + Math.sin(t * 2.6 - i * .5) * .16, c = a + Math.cos(kt) * 7.4, d = b + Math.sin(kt) * 7.4 * (p.og < 0 ? 1 : i < 5 ? 1 : -1.1); czlon(a, b, c, Math.min(d, -4), 4.2, 4, i > 7 || i % 2 ? CZARNY : RUDY); a = c; b = Math.min(d, -4); } }
  lapa(hx - 1, hy + 4, p.t2, true, true); lapa(bx - 1, by + 7, p.p2, false, true);
  // Tułów: zad, grzbiet, pierś, jasny brzuch i pręgi.
  const dx = bx - hx, dy = by - hy, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; czlon(hx, hy, bx, by, 16.5, 19, RUDY); elip(hx - 1, hy + 1, 17, 17.5, RUDY); elip(bx + 1, by + 1, 18.5, 20, RUDY); czlon(hx + nx * -8, hy + ny * -8, bx + nx * -9, by + ny * -9, 7, 8, JASNY); czlon(hx + 5 + nx * 11.5, hy + ny * 11.5, bx + nx * 14, by + ny * 14, 4, 5, BIEL);
  for (let i = 0; i < 8; i++) { const f = -.12 + i * .155, X = hx + dx * f, Y = hy + dy * f, g = 15.8 + f * 2.4, dl = i % 2 ? 20 : 26; wiel([X - nx * g - dx / d * 2.4, Y - ny * g - dy / d * 2.4, X - nx * g + dx / d * 2.4, Y - ny * g + dy / d * 2.4, X + nx * (dl - g) + dx / d * (i % 2 ? 3 : -1), Y + ny * (dl - g) + dy / d * (i % 2 ? 3 : -1)], CZARNY); }
  lapa(hx + 3, hy + 4, p.t1, true, false);
  // Szyja z obrożą Zegurani i głowa.
  const [gx, gw] = p.g, gy = -gw; czlon(bx + 4, by - 5, gx - 4, gy + 2, 16, 12, RUDY); czlon(bx + 12, by + 6, gx + 2, gy + 9, 8, 6, BIEL); { const mx = lin(bx + 4, gx - 4, .55), my = lin(by - 5, gy + 2, .55), a = Math.atan2(gy - by + 7, gx - bx - 8), c = -Math.sin(a), e = Math.cos(a); linia(mx - c * 14, my - e * 14, mx + c * 14, my + e * 14, 5, 0x8e1f2c); linia(mx - c * 14, my - e * 14, mx + c * 14, my + e * 14, 1.4, ZLOTO); elip(mx + c * 13, my + e * 13, 4, 4, ZLOTO); elip(mx + c * 13, my + e * 13, 2, 2, 0x8adcff); }
  lapa(bx + 2, by + 8, p.p1, false, false);
  push(); przes(gx, gy); obrot(p.gk); const u = p.u * 8; elip(-8, -12, 5, 5.4, RUDY); elip(-8, -12, 2.8, 3, CZARNY); wiel([-6, 4, 14, 4, 19, 7 + u, 14, 11 + u, 2, 11 + u * .7], BIEL); if (u > 1) { wiel([4, 4, 19, 4, 17, 6 + u, 6, 6 + u], 0x7a1420); wiel([14, 4 + u, 17, 7 + u, 12.6, 7.6 + u], BIEL); }
  elip(0, 0, 14, 13, RUDY); wiel([-12, 2, -15, 13, -2, 15, 4, 6], BIEL); elip(4, -5, 8, 6, JASNY); elip(3, -11.4, 5.4, 5.6, RUDY); elip(3, -12, 3, 3.2, 0xe8b0a0); wiel([6, -6, 18, -2, 21, 1, 20, 6, 6, 7], BIEL); wiel([8, -7, 18, -3.4, 18, 0, 8, -1], RUDY); wiel([17, -3.6, 21.6, -1.6, 20, 2, 17.4, 1], 0x3a1c1c); if (u > 1) wiel([16, 5, 18.6, 5, 17, 11], 0xfffdf4);
  elip(7.6, -4.6, 3, 2.4, 0xfff0b0); elip(8.4, -4.6, 1.3, 2.1, 0x140c08); linia(4, -8, 11, -6.4, 1.8, CZARNY); for (const [a, b, c, e] of [[-3, -13, -1, -6], [-8, -8, -3, -4], [-13, 0, -6, 1], [-12, 6, -6, 5], [0, -13, 2, -8]]) linia(a, b, c, e, 2.2, CZARNY); for (const i of [0, 1, 2]) linia(15, 2 + i * 1.4, 7 - i, 5 + i * 3, .6, 0xffffff); pop();
  pop(); nalozona({ z: o.zSw || 1, ...o.sw });
}
// Portret do dialogów: głowa trzy czwarte, szczęka rusza się razem z głosem.
export function portretTygrysa(p) {
  const u = p.u * 15, pasy = (l, g = 6) => { for (const [a, b, c, d] of l) wiel([a - g / 2, b, a + g / 2, b, c, d], CZARNY); };
  wiel([-112, 130, -98, 50, -52, 12, 40, 34, 70, 74, 78, 130], RUDY); wiel([-98, 50, -52, 12, -30, 30, -72, 130, -112, 130], JASNY); wiel([4, 58, 50, 50, 70, 78, 74, 130, 14, 130], BIEL); for (let i = 0; i < 5; i++) wiel([-104 + i * 17, 48 - i * 7, -92 + i * 17, 42 - i * 7, -66 + i * 14, 104], CZARNY);
  wiel([-66, 82, -58, 70, 8, 98, 66, 80, 70, 92, 10, 113], 0x8e1f2c); linia(-64, 77, 8, 105, 3, ZLOTO); linia(8, 105, 69, 86, 3, ZLOTO); elip(12, 108, 11, 11, ZLOTO); elip(12, 108, 6, 6, 0x8adcff);
  elip(-36, -52, 21, 22, RUDY); elip(-36, -51, 12, 14, 0xe8b0a0); elip(43, -53, 16, 19, RUDY); elip(43, -52, 9, 12, 0xe8b0a0);
  for (let i = 0; i < 7; i++) wiel([-46 - (i % 2) * 5, 2 + i * 9, -30, -4 + i * 9, -22, 14 + i * 7], i % 2 ? BIEL : RUDY); wiel([-46, 8, -66, 34, -46, 38, -54, 58, -30, 56, -18, 70, 6, 58, 20, 20], BIEL); wiel([52, 10, 64, 30, 52, 36, 54, 50, 38, 52, 30, 20], BIEL);
  elip(4, -14, 52, 47, RUDY); elip(-14, -8, 34, 38, 0xd8741a); elip(12, -26, 32, 26, JASNY);
  // Żuchwa, potem pysk.
  wiel([-6, 34, 46, 34, 42, 52 + u, 28, 62 + u, 10, 61 + u, -2, 50 + u], BIEL); if (u > 1.5) { wiel([0, 30, 43, 30, 39, 46 + u, 26, 53 + u, 10, 52 + u], 0x6a1018); elip(22, 47 + u, 11, 5, 0xe07a80); wiel([5, 49 + u, 11, 51 + u, 8, 40 + u], 0xfffdf4); wiel([33, 51 + u, 39, 48 + u, 37, 39 + u], 0xfffdf4); }
  elip(8, 24, 22, 17, BIEL); elip(36, 24, 17, 16, BIEL); if (u > 1.5) { wiel([2, 34, 11, 35, 7, 48], 0xfffdf4); wiel([34, 36, 42, 34, 39, 47], 0xfffdf4); } else linia(-4, 38, 46, 37, 2, 0x5a3a30);
  wiel([10, -22, 34, -22, 36, 6, 24, 14, 8, 6], JASNY); wiel([10, 4, 38, 4, 33, 15, 24, 19, 15, 15], 0xc86a6a); wiel([12, 5, 36, 5, 30, 9, 17, 9], 0xe89a96); linia(24, 18, 24, 32, 2.4, 0x5a3a30);
  wiel([-28, -8, -14, -24, 6, -14, 4, -2, -10, 2], BIEL); wiel([32, -14, 48, -22, 55, -8, 46, 1, 36, -2], BIEL); for (const [x, r] of [[-9, 11], [42, 8.6]]) { if (p.m < .75) { elip(x, -9, r, r * .8 * (1 - p.m), 0xffc838); elip(x + 1.6, -9, r * .4, r * .66 * (1 - p.m), 0x100a06); pros(x - 3, -14, 3, 3, 0xffffff); } else linia(x - r, -8, x + r, -8, 3, CZARNY); } wiel([-26, -16, -12, -25, 7, -14, 5, -10, -11, -19], CZARNY); wiel([31, -13, 46, -24, 56, -12, 47, -18], CZARNY);
  pasy([[4, -61, 8, -30], [20, -60, 18, -34], [-12, -58, -4, -38], [34, -56, 29, -36]], 8); for (const [a, b, c, d] of [[-48, -18, -26, -12], [-49, -4, -28, 2], [-47, 12, -28, 14], [58, -12, 46, -4], [57, 4, 46, 8]]) wiel([a, b - 4, a, b + 4, c, d], CZARNY); for (const i of [0, 1, 2]) { linia(0, 24 + i * 5, -42, 20 + i * 11, 1.1, 0xffffff); linia(44, 24 + i * 5, 76, 20 + i * 10, 1.1, 0xffffff); elip(4 + i * 5, 25 + (i % 2) * 5, 1.3, 1.3, 0x5a3a30); elip(36 + i * 4, 25 + (i % 2) * 5, 1.1, 1.1, 0x5a3a30); }
}
