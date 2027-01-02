// Kopia z narzedzia/trylogia, tworzy ją kino.mjs. Zmiany trzeba robić w oryginale.
// Nowe postacie trylogii: sowy ze Strigidaeronu i Reptylianie. Sylwetki i portrety z jednego wzoru, różnią się barwami i ubiorem.
import { wiel, pros, elip, czlon, linia, blask, push, pop, przes, skala, obrot, cien, mix, naWarstwe, nalozona, los, alfa, punkt, wzgl, ekranowo } from './plotno.js';
import { KTO, PORTRETY, BRON, skrzydlo } from './aktorzy.js';
const ZL = 0xd8a63c, ZJ = 0xffe08a, ZC = 0x8a5f1e;
// pi: pióra, br: twarz, pl: plamki, oko: [ciemny, jasny], zb: zbroja albo szata [ciemna, średnia, jasna], el: elementy ozdobne.
export const SOWY = {
  P: { pi: 0xf4f1ea, br: 0xfffdf6, pl: 0xa09a8c, oko: [0x2a78d8, 0x5ab8ff], zb: [0x9a6a1c, 0xd8a63c, 0xffe08a], el: 0xb02636, helm: 1, zbroja: 1 },
  IM: { pi: 0x4c505e, br: 0x767c8c, pl: 0x2c2f3a, oko: [0xc88a10, 0xffd84a], zb: [0x8a7448, 0xd8cba4, 0xf6eed4], el: ZL },
  // Imperius po przemianie, w części III: czarna szata z kapturem i czarne skrzydła.
  IMC: { pi: 0x3a3d49, br: 0x646a7a, pl: 0x20222b, oko: [0x10d060, 0x10d060], zb: [0x0d0d14, 0x191922, 0x262633], el: 0x1f8a60, kaptur: 1 },
  S: { pi: 0x3c3038, br: 0x6a5760, pl: 0x241c24, oko: [0x8a5010, 0xe8a030], zb: [0x17121f, 0x2c2238, 0x463854], el: 0x8a2030 },
  AT: { pi: 0xa85a36, br: 0xe0a878, pl: 0x6a3018, oko: [0xc05010, 0xffa030], zb: [0x4a5668, 0x8492a6, 0xc4d0de], el: 0xd06a20, zbroja: 1 },
  SO: { pi: 0x8c8c94, br: 0xbcbcc2, pl: 0x5a5a64, oko: [0x8a8a30, 0xe0e080], zb: [0x34363e, 0x50545e, 0x70757f], el: 0x24262c, kaptur: 1 },
  MI: { pi: 0xb09a7c, br: 0xe6dac4, pl: 0x8a7558, oko: [0x6a4a20, 0xb88a48], zb: [0x54463a, 0x7c6a56, 0xa08c72], el: 0x4a3a2c, stary: 1 },
  OS: { pi: 0xc8a884, br: 0xf0dcc0, pl: 0x8a6a4a, oko: [0x4a5a20, 0xa0b840], zb: [0x4a1a54, 0x74307e, 0xa050a8], el: ZL, lancuch: 1 },
  KO: { pi: 0xa08a6a, br: 0xdccaa8, pl: 0x6a5638, oko: [0x6a4a18, 0xd09a40], zb: [0x3c4658, 0x6a7a92, 0xa8b8cc], el: 0x2f5aa0, zbroja: 1, helm: 2 }
};
const PIORA = [0xa08a6a, 0xc8b898, 0x7a6450, 0x908c88, 0xb07a50], SZATY = [0x5a4a7a, 0x7a3a3a, 0x3a5a6a, 0x6a6030, 0x4a6a4a];
const wz = (k, o) => k === 'ZO' ? { ...SOWY.KO, pi: PIORA[o.nr % 5], br: cien(PIORA[o.nr % 5], 1.3), pl: cien(PIORA[o.nr % 5], .6), helm: 2 } : k === 'RA' ? { ...SOWY.OS, pi: PIORA[(o.nr + 2) % 5], br: cien(PIORA[(o.nr + 2) % 5], 1.35), pl: cien(PIORA[(o.nr + 2) % 5], .6), zb: [cien(SZATY[o.nr % 5], .65), SZATY[o.nr % 5], cien(SZATY[o.nr % 5], 1.4)], lancuch: o.nr % 2 } : SOWY[k];
const oczy = (k, c, o) => k === 'IM' && o.ziel ? [0x10d060, 0x10d060] : k === 'S' && o.zly ? [mix(c.oko[0], 0xa01020, +o.zly), mix(c.oko[1], 0xff4030, +o.zly)] : o.zgasle ? [0x30303a, 0x50505c] : c.oko;
// Szmaragdowe oczy Imperiusa: jednolite, bez źrenic. Poświatę dodaje się po nałożeniu postaci, żeby świeciły także w cieniu.
const SZM = 0x10d060, swiatla = [], swieci = (k, o) => k === 'IMC' || k === 'IM' && o.ziel && !o.zgasle;
const swiatlo = (x, y, r, s) => swiatla.push([...punkt(x, y), r * wzgl(), s]);
const poswiata = moc => { const l = swiatla.splice(0); ekranowo(() => { for (const [x, y, r, s] of l) { blask(x, y, r * 3, 0x08903c, .75 * s * moc); blask(x, y, r * 1.5, 0x106030, .6 * s * moc); } }); };
function glowaSowy(k, o) {
  const c = wz(k, o), [a, b] = oczy(k, c, o); elip(0, -12, 15.5, 14.5, c.pi);
  for (const q of [[-11, -20, -17, -37, -3, -25], [5, -25, 15, -38, 12, -18]]) wiel(q, c.pi); wiel([-10, -22, -14, -32, -5, -25], cien(c.pi, .78)); wiel([7, -25, 13, -33, 11, -21], cien(c.pi, .78));
  elip(4, -9, 10, 9, c.br); for (const [x, y] of [[-8, -18], [-3, -22], [2, -23], [-10, -11], [-7, -5]]) pros(x, y, 2, 1.4, c.pl);
  if (c.kaptur) { wiel([-17, 6, -17, -16, -7, -29, 7, -29, 13, -20, 4, -21, -4, -14, -5, 2], c.zb[1]); wiel([-17, 6, -17, -16, -8, -28, -8, 0], c.zb[0]); }
  if (c.helm) { const h = c.zb; wiel([-15, -7, -16, -19, -6, -28, 8, -28, 15, -18, 14.5, -15, 6, -14, -2, -18, -6, -14, -8, -4], h[1]); wiel([-14, -16, -6, -26, 2, -27, -2, -19, -8, -14], h[2]); linia(-2, -18, 6, -14, 1.6, h[0]); linia(6, -14, 15, -16, 1.6, h[0]); if (c.helm === 1) { wiel([-9, -26, 2, -36, 11, -27, 3, -29], h[2]); elip(6, -21, 2.2, 2.2, 0x3f8fe0); } else wiel([-12, -26, -16, -38, -4, -37, 5, -28], c.el); }
  else wiel([-1, -17, 6, -13, 15, -17, 14, -14, 6, -10, -1, -14], cien(c.pi, .7));
  if (swieci(k, o)) { elip(3, -11, 3.6, 2.9, SZM); elip(11.5, -11, 2.9, 2.7, SZM); swiatlo(3, -11, 3.6, 1); swiatlo(11.5, -11, 2.9, 1); } else { elip(3, -11, 3.6, 3.3, b); elip(11.5, -11, 2.8, 3, b); elip(4, -11, 1.5, 1.8, 0x0c1018); elip(12.2, -11, 1.3, 1.6, 0x0c1018); } wiel([5.6, -9, 11, -9, 9.4, -1.5], 0x22242c);
  if (c.stary) { linia(0, -16, 8, -14, 2, 0xffffff); wiel([5, -1, 11, -1, 8, 9], 0xf4eee2); }
  if (k === 'S' && o.korona) { wiel([-13, -22, -16, -38, -8, -30, -3, -42, 2, -31, 9, -42, 10, -30, 17, -37, 13, -21, 0, -26], 0x8a1420); linia(-13, -22, 0, -26, 2, 0xd03040); linia(0, -26, 13, -21, 2, 0xd03040); }
}
function strojSowy(k, o) {
  const c = wz(k, o), [a, b, j] = c.zb;
  if (k === 'IM' && o.sk2) for (const [x, y, r, m] of [[-3, -22, o.sk2 * .82, -1.1], [-4, -32, o.sk2, .25]]) { skrzydlo(x, y, r, m, c.pi, cien(c.pi, .8), 1); skrzydlo(x + 6, y, r * .8, m, cien(c.pi, .9), cien(c.pi, .7), -1); }
  if (c.zbroja) {
    wiel([-15, -38, 15, -38, 12, -14, 10, 2, -10, 2, -12, -14], b); wiel([-12, -36, 0, -38, 2, -16, -9, -12], j); linia(-11, -14, 11, -14, 1.6, a); linia(-10, -8, 10, -8, 1.4, a); elip(1, -24, 4.4, 4.4, k === 'P' ? 0xffffff : ZL); elip(1, -24, 2.6, 2.6, k === 'P' ? 0x3f8fe0 : c.el); pros(-11, -4, 22, 5, 0x6a3a20); wiel([-3, 0, 6, 0, 9, 25, 3, 30, -2, 22], c.el); wiel([-3, 0, 1, 0, 3, 24, -2, 22], cien(c.el, 1.3));
    for (let i = -2; i < 3; i++) if (i) wiel([i * 5 - 3, 0, i * 5 + 3, 0, i * 5 + 3, 11, i * 5, 15, i * 5 - 3, 11], i % 2 ? cien(b, .8) : b); for (let i = 0; i < 8; i++) elip(-14 + i * 4, -38 + (i % 2), 5, 4.4, i % 2 ? cien(c.pi, .9) : c.pi);
    if (k === 'P' && o.pekniety) { linia(-10, -36, -3, -26, 1.6, 0x2a1808); linia(-3, -26, -8, -16, 1.6, 0x2a1808); linia(-3, -26, 5, -20, 1.4, 0x2a1808); }
  } else {
    wiel([-13, -37, 13, -37, 12, -14, 9, 2, -9, 2, -13, -14], b); wiel([-15, -38, 14, -38, 17, -22, 1, -14, -17, -22], j); linia(-17, -22, 1, -14, 2, c.el); linia(1, -14, 17, -22, 2, c.el); linia(1, -14, 1, 2, 2.4, c.el); pros(-10, -3, 20, 3, c.el); for (let i = 0; i < 7; i++) elip(-12 + i * 4, -38 + (i % 2), 5, 4, i % 2 ? cien(c.pi, .9) : c.pi);
    if (c.lancuch) { for (let i = 0; i < 9; i++) { const q = (i - 4) / 4; elip(1 + q * 11, -22 - q * q * 13, 2.2, 2.2, i % 2 ? ZL : ZJ); } elip(1, -18, 4, 4, ZJ); elip(1, -18, 2, 2, 0xc02a38); }
    if (k === 'IMC') { linia(1, -30, 1, -18, 2.4, 0x8a90a0); linia(-4, -26, 6, -26, 2.4, 0x8a90a0); elip(1, -26, 2.2, 2.2, SZM); }
    if (k === 'IM') { elip(1, -26, 4, 4, ZJ); wiel([1, -33, 4, -25, 1, -21, -2, -25], 0xff8a2a); }
  }
}
// Broń: uchwyt w (0, 0), ostrze w prawo.
Object.assign(BRON, {
  mlotw(o) { linia(-34, 0, 46, 0, 4.6, 0x5a3a22); for (let i = -26; i < 34; i += 9) linia(i, -2.4, i + 3, 2.4, 1.6, 0x2e1c10); elip(-35, 0, 4, 4, ZL); pros(38, -24, 26, 48, 0x8e98a8); pros(38, -24, 26, 10, 0xc6d0dc); pros(42, -13, 18, 26, 0x6a7484); pros(35, -19, 4, 38, ZL); pros(63, -19, 4, 38, ZL); elip(51, 0, 6.4, 6.4, o.moc ? 0xe4fbff : 0x3f8fe0); if (o.moc) { linia(42, -18, 60, -18, 2, 0x9fe6ff); linia(42, 18, 60, 18, 2, 0x9fe6ff); } },
  miecz() { linia(-9, 0, 3, 0, 4, 0x4a2a18); elip(-10, 0, 3, 3, ZL); linia(3, -8, 3, 8, 3, ZL); wiel([4, -3, 48, -2.4, 56, 0, 48, 2.4, 4, 3], 0xd6dfe8); linia(5, 0, 50, 0, 1.2, 0x8f9cac); },
  ogniowy(o) { linia(-46, 0, 40, 0, 3.4, 0x7a5228); linia(-46, -1, 40, -1, 1, 0xb88a4c); wiel([38, -3, 46, -12, 58, -10, 52, -4, 52, 4, 58, 10, 46, 12, 38, 3], ZL); if (!o.zgasly) { wiel([46, -6, 58, -7, 76, 2, 60, 7, 46, 6], 0xff7a20); wiel([47, -3, 58, -4, 68, 1, 58, 4, 47, 3], 0xffe07a); } else elip(50, 0, 4, 4, 0x2a2430); },
  kaganek(o) { linia(0, 0, 0, 10, 1.4, 0x2a2018); push(); przes(0, 10); pros(-6, 0, 12, 14, 0x3a2c20); pros(-4, 2, 8, 10, o.zgasly ? 0x1a1410 : 0xffd870); pros(-7, -2, 14, 3, 0x6a5030); pop(); }, ostrze() { linia(-10, 0, 3, 0, 4, 0x1a101c); linia(3, -9, 3, 9, 3, 0x7a1828); wiel([4, -3.4, 30, -6, 60, 0, 30, 6, 4, 3.4], 0x140c18); linia(6, 0, 54, 0, 1.4, 0xd03048); }
});
const szata = k => { const c = SOWY[k] || SOWY.OS; return [c.zb[0], c.zb[1], c.el]; };
const dodaj = (k, sk, tors, x = {}) => { const c = SOWY[k] || SOWY.KO; KTO[k] = { sk, tors, ptak: 1, k: { noga: c.zbroja ? 0x5a5048 : c.zb[0], reka: c.zbroja ? c.pi : c.zb[1], tors: c.zb[1], dlon: 0xd8983a }, bron: null, glowa: o => glowaSowy(k, o), stroj: o => strojSowy(k, o), ...(c.zbroja ? { bark: c.zb[2], blacha: c.zb[1] } : { suknia: szata(k), blacha: c.zb[1] }), ...x }; };
dodaj('P', 1.34, [13.5, 10], { bron: 'mlotw', skrz: 1 }); dodaj('IM', 1.2, [11, 9], { bron: 'ogniowy' }); dodaj('IMC', 1.2, [11, 9], { bron: 'ogniowy',
  // Dwie pary skrzydeł rozłożone na obie strony i długa, postrzępiona szata, która wisi nad ziemią.
  tyl(o) { const r = o.sk2 ?? .62, t = o.t || 0, m = Math.sin(t * 1.7) * .13; if (r) for (const s of [1, -1]) for (const [y, q, a] of [[-72, .86, -.95 + m * .7], [-80, 1, .5 + m]]) skrzydlo(s * -4, y, r * q, a, 0x262833, 0x171821, s, 0x6a7082); },
  dol(o, hx, hy, tw) { const t = o.t || 0, n = 9, g = i => Math.sin(t * 1.5 + i * .8) * 2.4, A = [hx - tw * .85, hy - 6, hx + tw * .85, hy - 6], B = [hx - tw * .7, hy - 6, hx + 1, hy - 6]; for (let i = n; i >= 0; i--) A.push(hx - 21 + i * 4.6 + g(i), i % 2 ? 3 + los(i, 4) * 8 : -5); for (let i = 4; i >= 0; i--) B.push(hx - 18 + i * 4.2 + g(i), i % 2 ? 1 : -7); wiel(A, 0x0d0d14); wiel(B, 0x20202b); linia(hx + 1, hy, hx + 3 + g(4), -6, 1.8, 0x1f8a60); },
  po: moc => poswiata(moc) }); KTO.IM.po = moc => poswiata(moc); dodaj('S', 1.24, [11.5, 9]); dodaj('AT', 1.2, [12, 9], { bron: 'miecz' }); dodaj('SO', 1.06, [8.6, 7]); dodaj('MI', 1, [8.6, 8], { bron: 'kaganek' }); dodaj('OS', 1.1, [17, 16]); dodaj('KO', 1.16, [11.5, 9], { bron: 'wlocznia' }); dodaj('ZO', 1.1, [11, 9], { bron: 'wlocznia' }); KTO.RA = { ...KTO.OS, sk: 1.06, tors: [11, 10], glowa: o => glowaSowy('RA', o), stroj: o => strojSowy('RA', o) }; export const szataRady = nr => { const s = SZATY[nr % 5]; KTO.RA.suknia = [cien(s, .65), s, ZL]; KTO.RA.k = { ...KTO.OS.k, reka: s, tors: s }; };

// --- Reptylianin -------------------------------------------------------------------------------
export const LU = [0x5a8a4a, 0x6a7a3a, 0x3f7a62, 0x7a8a50];
KTO.RE = { sk: 1.2, tors: [13, 9], k: { noga: 0x3a4a34, reka: 0x5a8a4a, tors: 0x6a4a34, dlon: 0x4a7040 }, bron: 'topor', ogon: 0x4a7040, bark: 0x8a6a48,
  glowa(o) { const k = LU[o.nr % 4]; for (let i = 0; i < 4; i++) wiel([-12 + i * 4, -18 - i * 1.4, -19 + i * 4, -27 - i * 2.4, -6 + i * 4, -21 - i], 0xc06a30); elip(-1, -11, 11, 10.5, k); wiel([2, -18, 18, -13, 22, -7, 18, -2, 2, 0], k); wiel([3, -4, 20, -5, 17, 0, 4, 2], cien(k, 1.35)); linia(6, -4.6, 20, -5.4, 1.2, 0x1c2414); for (let i = 0; i < 4; i++) wiel([9 + i * 3, -5, 11 + i * 3, -5, 10 + i * 3, -2], 0xf4f0dc); elip(6, -13, 3, 3, 0xf0c030); pros(5.6, -15.6, 1.3, 5, 0x100c04); pros(19, -10, 1.6, 1.6, 0x1c2414); },
  stroj(o) { const k = o.ofic ? 0x8a2a2a : 0x6a4a34; wiel([-14, -37, 14, -37, 11, -14, 8, 2, -8, 2, -11, -14], k); wiel([-12, -35, 0, -36, 0, -14, -8, -12], cien(k, 1.35)); for (const y of [-26, -18, -10]) linia(-11, y, 11, y, 1.4, cien(k, .6)); pros(-9, -4, 18, 4, 0x2c2018); wiel([-9, 0, 9, 0, 7, 13, 0, 17, -7, 13], cien(k, .8)); if (o.ofic) elip(0, -24, 4, 4, ZL); } };

// --- Portrety --------------------------------------------------------------------------------------
function portretSowy(k, p) {
  const c = wz(k, { nr: p.nr || 0 }), [A, B, J] = c.zb, [o1, o2] = oczy(k, c, p), ci = cien(c.pi, .78), ja = cien(c.pi, 1.12), szer = k === 'OS' ? 1.14 : k === 'SO' ? .9 : 1;
  if (k === 'IMC' && !p.cien) for (const s of [-1, 1]) for (const [y, r, a] of [[78, 1, -.75], [52, 1.15, .7]]) { push(); przes(4 + s * 34, y); skala(1.75); skrzydlo(0, 0, r, a, 0x2a2c38, 0x181922, s < 0 ? 1 : -1, 0x6a7082); pop(); }
  if (k === 'IM') for (const s of [-1, 1]) for (const [y, r] of [[96, .8], [60, 1.1]]) { push(); przes(s * 46, y); skala(1.9); skrzydlo(0, 0, r, .5, cien(c.pi, .8), cien(c.pi, .6), s < 0 ? 1 : -1); pop(); }
  push(); skala(szer, 1); wiel([-92, 130, -84, 62, -40, 40, 44, 40, 86, 64, 96, 130], B);
  if (c.zbroja) { for (const [x, y, s] of [[-72, 76, 1], [76, 80, .86]]) { elip(x, y, 35 * s, 28 * s, A); elip(x, y - 2, 32 * s, 24 * s, B); elip(x - 4, y - 8, 22 * s, 13 * s, J); elip(x, y + 3, 7 * s, 7 * s, A); } wiel([-34, 76, 40, 76, 32, 130, -26, 130], A); wiel([-30, 78, 36, 78, 28, 130, -22, 130], B); wiel([-28, 80, 2, 80, 2, 130, -20, 130], J); elip(3, 102, 11, 11, k === 'P' ? 0xffffff : ZL); elip(3, 102, 7, 7, k === 'P' ? 0x3f8fe0 : c.el); if (p.pekniety) { linia(-90, 60, -66, 78, 3, 0x1a0c04); linia(-66, 78, -78, 100, 3, 0x1a0c04); linia(-66, 78, -48, 88, 2.4, 0x1a0c04); } }
  else { wiel([-88, 80, -40, 42, 6, 84, 48, 42, 92, 78, 96, 100, 6, 122, -94, 100], J); linia(-94, 100, 6, 122, 5, c.el); linia(6, 122, 96, 100, 5, c.el); wiel([-10, 92, 22, 92, 18, 130, -6, 130], c.el); if (c.lancuch) { for (let i = 0; i < 13; i++) { const q = (i - 6) / 6; elip(6 + q * 60, 112 - q * q * 50, 6, 6, i % 2 ? ZL : ZJ); } elip(6, 118, 10, 10, ZJ); elip(6, 118, 5, 5, 0xc02a38); } if (k === 'IM') { elip(6, 104, 12, 12, ZL); wiel([6, 88, 13, 104, 6, 113, -1, 104], 0xff8a2a); } }
  for (let i = 0; i < 17; i++) { const a = -76 + i * 9.6; wiel([a - 9, 42 + Math.abs(i - 8) * 2.2, a + 9, 42 + Math.abs(i - 8) * 2.2, a + 2, 74 + (i % 3) * 7 + Math.abs(i - 8)], i % 2 ? ci : c.pi); }
  wiel([-46, -36, -66, -112, -12, -66], c.pi); wiel([20, -66, 72, -110, 50, -34], c.pi); wiel([-42, -44, -56, -94, -20, -64], ci); wiel([28, -64, 62, -94, 46, -42], ci); for (let i = 0; i < 5; i++) { linia(-58 + i * 6, -92 + i * 6, -40 + i * 7, -52, 3, ja); linia(64 - i * 7, -92 + i * 6, 46 - i * 4, -50, 3, ja); }
  elip(0, -14, 57, 56, c.pi); elip(-22, -8, 32, 40, cien(c.pi, .9)); for (let i = 0; i < 15; i++) { const a = -50 + i * 7.4; wiel([a - 7, 24 - Math.abs(a) * .2, a + 7, 24 - Math.abs(a) * .2, a + 1, 56 + los(i) * 14 - Math.abs(a) * .3], i % 2 ? ja : c.pi); }
  elip(-17, -8, 27, 28, c.br); elip(31, -8, 24, 27, c.br); const pr = cien(c.br, .8); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; linia(-17 + Math.cos(a) * 17, -8 + Math.sin(a) * 17, -17 + Math.cos(a) * 26, -8 + Math.sin(a) * 27, 1.4, pr); linia(31 + Math.cos(a) * 15, -8 + Math.sin(a) * 17, 31 + Math.cos(a) * 23, -8 + Math.sin(a) * 26, 1.4, pr); }
  for (let i = 0; i < 26; i++) { const a = los(i, 1) * 80 - 38, b = -66 + los(i, 2) * 26 + Math.abs(a) * .2; pros(a, b, 3.6, 2.4, c.pl); }
  for (const [x, r] of [[-14, 14], [30, 12.5]]) { if (p.m < .8) elip(x, -9, r + 2, r + 2, 0x1c1c28); else elip(x, -9, r + 2, r + 1, cien(c.br, .82)); if (p.m < .8 && swieci(k, p)) { elip(x, -9, r, r * .9 * (1 - p.m), SZM); swiatlo(x, -9, r, 1 - p.m); } else if (p.m < .8) { elip(x, -9, r, r * (1 - p.m), o1); elip(x + 1, -7, r * .8, r * .8 * (1 - p.m), o2); elip(x + 2, -9, r * .46, r * .52 * (1 - p.m), 0x060a10); pros(x - r * .5, -9 - r * .5, r * .34, r * .34, 0xffffff); } else linia(x - r, -7, x + r, -7, 3, cien(c.pi, .45)); }
  if (c.helm) {
    wiel([-58, 14, -62, -24, -48, -58, -18, -78, 10, -82, 40, -76, 62, -52, 66, -22, 62, 8, 54, -24, 36, -31, 9, -17, -18, -32, -44, -26, -50, 16], A); wiel([-55, 6, -58, -26, -45, -55, -16, -74, 10, -78, 38, -72, 58, -50, 62, -24, 54, -30, 36, -36, 9, -22, -18, -37, -46, -32, -50, 8], B); wiel([-52, -28, -42, -52, -16, -70, 4, -74, 2, -28, -18, -40, -44, -34], J); wiel([2, -80, 18, -80, 14, -22, 9, -17, 4, -22], J); linia(4, -78, 5, -22, 1.6, A); linia(16, -78, 13, -22, 1.6, A);
    if (c.helm === 1) { wiel([10, -84, -14, -108, 10, -120, 34, -108], J); wiel([10, -84, -6, -106, 10, -114], B); elip(10, -58, 7, 8, 0xffffff); elip(10, -58, 5, 6, 0x3f8fe0); } else for (let i = 0; i < 9; i++) wiel([-34 + i * 8, -72 - i * .6, -52 + i * 8, -112 + (i % 3) * 6, -24 + i * 8, -74], i % 2 ? c.el : cien(c.el, 1.35));
  } else if (!c.stary) { wiel([-44, -36, -18, -30, 9, -13, 34, -29, 60, -38, 56, -28, 34, -18, 9, 0, -16, -18, -42, -26], ja); wiel([-42, -28, -16, -20, 7, -3, 7, 0, -18, -15, -42, -24], cien(c.pi, .6)); wiel([56, -30, 34, -20, 11, -3, 11, 0, 36, -15, 56, -26], cien(c.pi, .6)); } else { wiel([-44, -22, -16, -34, 4, -24, -16, -26, -40, -12], 0xffffff); wiel([56, -22, 34, -34, 16, -24, 34, -26, 54, -12], 0xffffff); }
  const u = p.u * 11; wiel([4, 14, 16, 14, 13, 28 + u, 9, 33 + u, 6, 26 + u], 0x14151b); if (u > 1.5) wiel([5, 18, 15, 18, 11, 24 + u * .7], 0x7a2430); wiel([-1, -2, 10, -6, 21, -2, 19, 12, 11, 27, 5, 13], 0x23262f); wiel([2, -2, 10, -4, 9, 14, 6, 11], 0x59606f); if (c.stary) wiel([-6, 30 + u, 26, 30 + u, 18, 64 + u, 10, 84 + u, 0, 60 + u], 0xf4eee2);
  if (c.kaptur) { wiel([-70, 84, -72, -20, -52, -72, -4, -98, 44, -84, 70, -40, 72, 20, 62, 70, 54, 20, 50, -34, 24, -62, -12, -62, -42, -36, -50, 20, -44, 78], A); wiel([-70, 84, -72, -20, -52, -72, -4, -98, 6, -74, -34, -56, -56, -10, -56, 76], B); }
  if (k === 'IMC') { linia(6, 92, 6, 128, 7, 0x8a90a0); linia(-8, 104, 20, 104, 7, 0x8a90a0); elip(6, 104, 5.5, 5.5, SZM); }
  if (p.lancuchy) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { elip(s * (118 - i * 13), 14 + i * 15, 9, 9, i % 2 ? 0x54486e : 0x8c7eac); elip(s * (118 - i * 13), 14 + i * 15, 4.4, 4.4, 0x1a1426); };
  if (k === 'S' && p.korona) { wiel([-44, -56, -56, -104, -28, -80, -14, -122, 6, -84, 26, -122, 36, -80, 62, -102, 50, -54, 6, -70], 0x7a1420); wiel([-44, -56, -56, -104, -28, -80, -20, -64], 0xa82030); linia(-44, -57, 6, -70, 5, 0xd03040); linia(6, -70, 50, -55, 5, 0xd03040); elip(6, -78, 6, 6, 0xff5040); } pop();
}
for (const k of ['P', 'IM', 'IMC', 'S', 'AT', 'SO', 'MI', 'OS', 'KO', 'RA', 'ZO']) PORTRETY[k] = p => portretSowy(k, p);
PORTRETY.IM.po = PORTRETY.IMC.po = poswiata;
export const portretGada = (p, { k = 0x5a8a4a, j = 0x86b06a, c = 0x3c5e34, m1 = 0x8a2a2a, m2 = 0xb04a3a, g1 = 0xc06a30, g2 = 0xe08a3a, oko = 0xf0c030, pysk = 0x9ac07a, blizna = 1 } = {}) => { const u = p.u * 10; wiel([-92, 130, -84, 66, -36, 44, 30, 46, 80, 66, 92, 130], m1); elip(-70, 78, 32, 24, m2); for (let i = 0; i < 3; i++) wiel([-92 + i * 18, 62, -92 + i * 17, 34, -78 + i * 18, 58], 0xd8cca0); elip(4, 104, 11, 11, ZL); wiel([-34, 60, -40, -10, 20, 0, 34, 60, 6, 84], c);
  for (let i = 0; i < 6; i++) wiel([-46 + i * 9, -48 - i * 5, -72 + i * 11, -84 - i * 6, -30 + i * 9, -60 - i * 4], i % 2 ? g1 : g2); wiel([-52, 20, -56, -28, -34, -62, 4, -72, 34, -58, 48, -34, 78, -14, 88, 6, 80, 18, 40, 24, 6, 34, -28, 40], k); wiel([-52, 20, -56, -28, -34, -62, -20, -66, -30, -20, -26, 30, -28, 40], c); wiel([4, -66, 32, -54, 46, -32, 74, -13, 40, -18, 10, -36], j); wiel([2, 30, 40, 20, 82, 16, 74, 30 + u, 38, 40 + u, 4, 48 + u], pysk); if (u > 1.5) wiel([12, 30, 80, 18, 72, 26 + u * .8, 30, 36 + u * .8], 0x4a1018); linia(8, 31, 40, 21, 2, 0x22301c); linia(40, 21, 82, 16, 2, 0x22301c); for (let i = 0; i < 8; i++) wiel([22 + i * 7.4, 26 - i * 1.3, 28 + i * 7.4, 25 - i * 1.3, 25 + i * 7.4, 34 - i * 1.3], 0xf6f2e0); elip(78, -2, 3, 2.4, 0x1c2414);
  for (let i = 0; i < 22; i++) elip(-46 + los(i, 1) * 50, -50 + los(i, 2) * 74, 3, 2.4, i % 2 ? c : cien(k, 1.2)); elip(14, -26, 15, 13, 0x22301c); elip(14, -26, 13, 11 * (1 - p.m) + .5, oko); if (p.m < .7) { elip(16, -26, 3, 10 * (1 - p.m), 0x100c04); pros(7, -33, 4, 4, 0xffffff); } wiel([-6, -42, 34, -34, 34, -28, -4, -36], c); if (blizna) linia(-12, -56, 6, 4, 3, 0xa8d08a); }; PORTRETY.RE = p => portretGada(p);
// Płonąca sowa: Ignistrigon.
export function ignistrigon(x, y, s, sw = {}, wiezien = 0) {
  blask(x, y, s * 2.2, wiezien ? 0xa02010 : 0xff9a30, .55); naWarstwe(); push(); przes(x, y); skala(s / 100); const [a, b, c] = wiezien ? [0x6a1a14, 0xa83018, 0xe06a30] : [0xd85a18, 0xff9a30, 0xffe08a];
  for (const z of [-1, 1]) { push(); przes(z * 26, -10); skala(1.9); skrzydlo(0, 0, 1, .6, b, a, z < 0 ? 1 : -1); pop(); } wiel([-40, -30, 40, -30, 30, 60, 0, 110, -30, 60], a); wiel([-28, -24, 28, -24, 20, 50, 0, 84, -20, 50], b); wiel([-14, -18, 14, -18, 8, 40, 0, 58, -8, 40], c); for (let i = 0; i < 9; i++) wiel([-36 + i * 9 - 6, 20, -36 + i * 9 + 6, 20, -36 + i * 9, 60 + los(i) * 50], i % 2 ? b : a);
  wiel([-34, -60, -50, -124, -8, -84], b); wiel([34, -60, 50, -124, 8, -84], b); elip(0, -58, 42, 38, b); elip(-16, -54, 20, 21, c); elip(16, -54, 20, 21, c); for (const z of [-1, 1]) { elip(z * 15, -56, 10, 10, 0xffffff); elip(z * 15, -56, 5, 6, 0x7a2408); } wiel([-6, -48, 6, -48, 0, -26], 0x8a3410); pop(); nalozona({ obrys: 0x3a0c04, kont: 0xfff0b0, ...sw });
}
