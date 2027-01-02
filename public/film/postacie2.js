// Kopia z narzedzia/trylogia, tworzy ją kino.mjs. Zmiany trzeba robić w oryginale.
// Postacie, które pojawiają się dopiero w części II: mieszkańcy Zegurani, anime-demony, posąg Naratusa i Vharok.
import { wiel, pros, elip, linia, push, pop, przes, skala, obrot, cien, mix, los } from './plotno.js';
import { KTO, PORTRETY, BRON, czlowiek } from './aktorzy.js';
import { portretGada, LU } from './postacie.js';
const ZL = 0xd8a63c, ZJ = 0xffe08a;

// --- Broń i przedmioty: uchwyt w (0, 0) ---
Object.assign(BRON, {
  kosa() { linia(-52, 0, 54, 0, 3.6, 0x1c1020); linia(-52, -1, 54, -1, 1, 0x5a3a6a); wiel([50, -3, 56, 3, 60, -12, 52, -34, 30, -54, 2, -62, 26, -44, 42, -26, 46, -8], 0x8a90a8); wiel([56, 3, 60, -12, 52, -34, 30, -54, 2, -62, 30, -50, 48, -32, 55, -12], 0xe8c8ff); },
  kosaz() { linia(-52, 0, 10, 0, 3.6, 0x1c1020); wiel([8, -3, 18, -1, 12, 3], 0x5a3a6a); },
  kusza() { pros(-14, -2.4, 40, 5, 0x5a3a22); linia(22, -18, 26, 0, 2.6, 0x8a5a30); linia(22, 18, 26, 0, 2.6, 0x8a5a30); linia(22, -18, 2, 0, .9, 0xe0d8c0); linia(22, 18, 2, 0, .9, 0xe0d8c0); linia(0, -3, 34, -3, 1.6, 0xd6dfe8); pros(-4, 2, 4, 6, 0x3a2418); },
  rekojesc() { linia(-7, 0, 3, 0, 4, 0x3a2418); linia(3, -6, 3, 6, 2.4, ZL); wiel([4, -2, 12, -4, 15, 0, 10, 2, 4, 2.4], 0xd6dfe8); },
  kubek() { wiel([-5, -11, 5, -11, 4, 2, -4, 2], 0xa86a3c); pros(-5, -12, 10, 2.4, 0xd89a60); elip(0, -11, 3.6, 1.2, 0x9ad8f0); },
  tarcza() { elip(10, 0, 9, 26, 0x6a1a24); elip(10, 0, 7, 23, 0xb08a3a); elip(10, 0, 3, 7, 0x8a2430); }
});

// --- Ludzie ---
const WLOS = [0x5a2c18, 0x2a1c18, 0x8a5a28, 0x4a3a34, 0xa88048], SUK = [0xb8443a, 0x3a6a7a, 0x7a7a3e, 0x8a5a6a, 0xb08a58], CERA = [0xe8b890, 0xc89468, 0xf0cca8];
// Dziecko: większa głowa, krótka sukienka albo koszula. nr 0 to Mira: rude warkocze i czerwona sukienka.
KTO.MR = { sk: .68, tors: [7.5, 7], k: { noga: 0x6a4a38, reka: 0xe8b890, tors: 0xb8443a, dlon: 0xe8b890 }, bron: null,
  glowa(o) { const n = o.nr || 0, w = WLOS[n % 5], s = CERA[n % 3]; push(); skala(1.42); if (n % 2 === 0) { wiel([-9, -8, -14, 4, -12, 16, -7, 6], w); elip(-11.5, 15, 2, 2, n ? 0x8ad0e0 : 0xffd060); } elip(1, -9, 8.4, 9.2, s); elip(-1, -14, 9.4, 6.8, w); elip(-6, -10, 4.4, 7, w); wiel([0, -16, 9, -15, 9, -11, 4, -12], w); elip(5.4, -8, 1.7, 2.2, 0x241410); pros(5.4, -9.6, 1, 1, 0xffffff); elip(3, -4.4, 1.8, 1.2, 0xe89a80); wiel([8.4, -8, 11, -5.6, 8.4, -4.6], s); pop(); },
  stroj(o) { const n = o.nr || 0, h = SUK[n % 5]; wiel([-8, -34, 8, -34, 8, -10, 14, 20, -14, 20, -8, -10], h); wiel([-7, -33, 0, -34, -2, 19, -13, 19], cien(h, 1.25)); pros(-8, -12, 16, 3, cien(h, .55)); if (!n) for (let i = 0; i < 4; i++) elip(-9 + i * 6, 15, 1.4, 1.4, 0xffd880); } };
PORTRETY.MR = p => {
  const s = 0xe8b890, c = cien(s, .8), w = 0x6a3018, u = p.u * 9; wiel([-62, 130, -50, 72, -18, 54, 30, 54, 54, 74, 64, 130], 0xb8443a); wiel([-62, 130, -50, 72, -18, 54, -8, 70, -24, 130], 0xd05a48); linia(-18, 56, 8, 78, 4, 0xffd880); linia(8, 78, 31, 56, 4, 0xffd880);
  for (const [x, z] of [[-50, -1], [50, 1]]) { for (let i = 0; i < 6; i++) elip(x + z * i * 2.4, 12 + i * 12, 11 - i * .8, 9, i % 2 ? w : cien(w, 1.35)); elip(x + z * 15, 80, 7, 6, 0xffd060); wiel([x + z * 11, 84, x + z * 20, 84, x + z * 17, 104], w); }
  wiel([-14, 36, 26, 36, 26, 62, -14, 62], c); elip(0, -14, 52, 48, cien(w, .8)); elip(6, 2, 45, 45, s); elip(-18, 8, 20, 32, c); elip(8, 6, 40, 39, s); elip(-10, 18, 9, 6, 0xf09a84); elip(36, 18, 8, 6, 0xf09a84);
  for (const [x, r] of [[-6, 11], [30, 10]]) { if (p.m < .7) { elip(x, -1, r, r * 1.12 * (1 - p.m), 0xffffff); elip(x + 1.6, 0, r * .72, r * .92 * (1 - p.m), 0x5a3820); elip(x + 2, 0, r * .4, r * .54 * (1 - p.m), 0x160c08); pros(x - 3, -6, 4, 4, 0xffffff); } else linia(x - r, 1, x + r, 1, 3, 0x5a3020); linia(x - r, -14, x + r, -15, 3, w); }
  wiel([14, 8, 21, 15, 13, 17], c); wiel([4, 28, 14, 27, 25, 28, 21, 31 + u, 14, 33 + u, 8, 31 + u], 0x6a1c20); if (u > 2) pros(9, 28, 12, 2.4, 0xfff4ea); linia(4, 28, 25, 28, 2, 0xb05a4a);
  wiel([-46, 2, -48, -30, -24, -60, 12, -64, 44, -50, 54, -20, 50, 4, 40, -26, 20, -38, 16, -26, 2, -38, -18, -28, -32, -14], w); wiel([-34, -38, -8, -58, 16, -58, -4, -46, -24, -30], cien(w, 1.5));
};
// Ilven: elegancki doradca. roz: uśmiech rozciąga się, a oczy pustoszeją, peka: twarz pęka.
KTO.IL = { sk: 1.1, tors: [9, 8], suknia: [0x173c3a, 0x2a6a62, 0xe0c878], k: { noga: 0x102a28, reka: 0x2a6a62, tors: 0x2a6a62, dlon: 0xecc8a4 }, bron: null,
  glowa() { elip(1, -9, 8, 10, 0xecc8a4); wiel([8, -11, 12, -6, 8, -4], 0xecc8a4); elip(-1, -15, 9, 6.6, 0x241c24); elip(-5, -10, 4.6, 7, 0x241c24); linia(-8, -16, 8, -18, 1.4, 0x5a4a58); pros(5.6, -10, 2.2, 2, 0x140c10); linia(4, -3, 9, -3.6, 1.2, 0x8a3a38); },
  stroj() { wiel([-11, -37, 11, -37, 10, -14, 9, 2, -9, 2, -10, -14], 0x2a6a62); wiel([-13, -38, 13, -38, 14, -28, 0, -22, -14, -28], 0x3c8a7e); linia(-14, -28, 0, -22, 2, 0xe0c878); linia(0, -22, 14, -28, 2, 0xe0c878); linia(0, -22, 0, 2, 2, 0xe0c878); pros(-9, -6, 18, 3.4, 0xe0c878); } };
PORTRETY.IL = p => {
  wiel([-88, 130, -72, 64, -26, 46, 36, 48, 72, 66, 86, 130], 0x2a6a62); wiel([-78, 74, -28, 46, 6, 82, 38, 48, 76, 74, 80, 92, 6, 112, -84, 92], 0x3c8a7e); linia(-84, 92, 6, 112, 4, 0xe0c878); linia(6, 112, 80, 92, 4, 0xe0c878); elip(6, 100, 7, 7, 0xe0c878); elip(6, 100, 4, 4, 0x3a8ad0);
  const q = p.roz || 0; czlowiek({ s: mix(0xecc8a4, 0xe0d4e0, q), ko: 0x4a6a5a, br: 0x2a2028, przod(z, u) {
    wiel([-44, 6, -47, -26, -28, -60, 10, -68, 40, -52, 41, -34, 26, -46, 4, -50, -18, -40, -30, -16, -36, 8], 0x241c24); linia(-34, -44, 20, -60, 2.4, 0x5a4a58); linia(-30, -36, 8, -54, 1.6, 0x4a3a48);
    if (!q) { linia(8, 30, 14, 33, 1.6, 0x8a4a40); linia(30, 32, 36, 28, 1.6, 0x8a4a40); return; }
    // Uśmiech i oczy rosną ponad ludzką miarę.
    for (const [x, r] of [[10, 1], [32, .86]]) { elip(x, -9, (6 + q * 9) * r, (5 + q * 13) * r, 0xf8f0ff); elip(x, -9, (4 + q * 9) * r, (4 + q * 11.5) * r, 0x0a0410); if (q > .6) elip(x + 1, -8, 2.4, 2.4, mix(0x0a0410, 0xff50b0, (q - .6) * 2.5)); }
    const a = lin2(12, -18, q), b = lin2(33, 46, q), h = 3 + q * 15 + u; wiel([a, 30 - q * 16, 22, 32, b, 28 - q * 16, lin2(30, 38, q), 30 + h * .7, 22, 33 + h, lin2(14, 0, q), 30 + h * .7], 0x2a0410); const n = 9; for (let i = 0; i < n * q; i++) { const f = (i + .5) / n, x = a + (b - a) * f, y = 30 - q * 16 + Math.sin(f * 3.14) * (2 + q * 14); wiel([x - 3.4, y, x + 3.4, y, x, y + 4 + q * 6], 0xffffff); }
    if (p.peka) { const l = [[-10, -60, -2, -34, -14, -12, 2, 12, -8, 40], [26, -62, 22, -36, 34, -20, 24, 4, 30, 22]]; for (const d of l) for (let i = 0; i < 4; i++) { linia(d[i * 2], d[i * 2 + 1], d[i * 2 + 2], d[i * 2 + 3], 7 * p.peka, 0x12041a); linia(d[i * 2], d[i * 2 + 1], d[i * 2 + 2], d[i * 2 + 3], 3 * p.peka, 0xff50c0); } }
  } }, { ...p, m: q ? 0 : p.m });
};
const lin2 = (a, b, f) => a + (b - a) * f;
// Herszt po powrocie na mury: hełm i pancerz strażnika miasta.
PORTRETY.HZ = p => { wiel([-90, 130, -78, 62, -26, 46, 40, 48, 78, 66, 90, 130], 0xb08a3a); elip(-66, 78, 32, 24, 0xe0b860); elip(-70, 72, 22, 13, 0xf4d88a); elip(74, 80, 26, 21, 0xc89a48); wiel([-30, 78, 38, 80, 32, 130, -26, 130], 0x8a6a2c); push(); wiel([-16, 30, 22, 32, 28, 66, -28, 66], 0x8a6040); czlowiek({ s: 0xc48e62, ko: 0x4a3a20, br: 0x241812, przod(q, u) { wiel([-10, 24, 36, 26, 34, 42 + u * .7, 18, 56 + u * .7, -8, 46, -24, 22], 0x3a261a); wiel([9, 30, 34, 30, 30, 33 + u, 14, 33 + u], 0x4a1018); linia(24, -34, 38, 10, 3, 0xe0b494); } }, p); wiel([-44, 24, -50, -24, -34, -64, 8, -80, 44, -60, 50, -26, 42, -26, 8, -32, -24, -26, -26, 14, -34, 30], 0xb08a3a); wiel([-42, -26, -30, -60, 6, -74, 10, -38, -22, -32], 0xe0b860); linia(-46, -24, 8, -34, 5, 0x7a5a20); linia(8, -34, 48, -26, 5, 0x7a5a20); wiel([-8, -74, 2, -112, 34, -116, 20, -70], 0xa3242e); wiel([-4, -76, 4, -106, 14, -108, 6, -74], 0xd04048); pop(); };
// Ranny Tygrys: jedno oko zalane krwią.
PORTRETY.TR = p => { PORTRETY.T(p); wiel([-22, -30, 2, -26, 8, -6, 0, 18, -6, 40, -12, 20, -22, 8, -26, -10], 0x8a1418); wiel([-14, -24, -2, -20, 2, -4, -8, 10, -16, -4], 0xb82428); linia(-20, -8, 2, -8, 3.4, 0x3a080c); linia(-26, -36, 6, 14, 2.4, 0x5a0c10); };

// --- Anime-demony ---
const BARWY = [[0x6a2a8a, 0xff4fa8, 0xfff04a], [0x3a2a7a, 0x4ae0ff, 0xff5a3a], [0x7a1f4a, 0xc8ff4a, 0xff3aa0], [0x2f2f5e, 0xff8a3a, 0x7affea]];
PORTRETY.DE = p => {
  const [w, w2, e] = BARWY[(p.nr || 0) % 4], u = p.u * 15, s = 0xd8cede, c = 0xa694b8; for (let i = 0; i < 13; i++) { const a = (-204 + i * 19) * Math.PI / 180, r = 92 + (i % 2) * 26 + los(i) * 14; wiel([Math.cos(a - .26) * 44, -14 + Math.sin(a - .26) * 44, Math.cos(a) * r, -18 + Math.sin(a) * r, Math.cos(a + .26) * 44, -14 + Math.sin(a + .26) * 44], i % 2 ? w2 : w); }
  wiel([-88, 130, -74, 66, -24, 48, 34, 50, 72, 68, 84, 130], 0x1c1226); wiel([-88, 130, -74, 66, -24, 48, -6, 72, -30, 130], 0x36244a); for (const x of [-70, -48, 62]) wiel([x - 9, 72, x - 4, 36, x + 9, 66], w); linia(-20, 84, 10, 112, 4, e); linia(10, 112, 40, 84, 4, e); wiel([-14, 30, 22, 32, 22, 62, -16, 62], cien(c, .8));
  wiel([-46, -28, -30, -56, 10, -62, 42, -44, 48, -8, 40, 20, 14, 56, 2, 52, -32, 24, -46, 0], s); wiel([-46, -28, -30, -56, -16, -30, -24, 16, -6, 46, -32, 24, -46, 0], c);
  for (const [x, r] of [[-10, 1], [30, .88]]) { elip(x, -8, 15 * r, 21 * r * (1 - p.m * .9), 0x0c0414); elip(x, -6, 11.5 * r, 17 * r * (1 - p.m * .9), e); elip(x + 1, -4, 4 * r, 13 * r * (1 - p.m * .9), 0x100018); if (p.m < .6) { pros(x - 7 * r, -18 * r, 5, 6, 0xffffff); } } wiel([-30, -38, 4, -22, 4, -17, -30, -30], 0x12061c); wiel([46, -38, 18, -22, 18, -17, 46, -30], 0x12061c);
  wiel([-20, 20, 10, 28, 42, 16, 34, 32 + u, 12, 40 + u, -10, 30 + u], 0x30000c); for (let i = 0; i < 8; i++) { const x = -15 + i * 7.2, y = 21 + Math.sin(i / 7 * 3.14) * 6; wiel([x - 3.6, y, x + 3.6, y, x, y + 9], 0xffffff); } if (u > 4) for (let i = 0; i < 5; i++) wiel([-4 + i * 7, 36 + u, 2 + i * 7, 36 + u, -1 + i * 7, 27 + u], 0xffffff);
  wiel([-54, 4, -56, -38, -34, -72, 8, -82, 48, -64, 58, -26, 50, -2, 42, -34, 30, -20, 22, -44, 8, -24, -6, -48, -20, -26, -32, -42, -40, -14], w2); wiel([-46, -36, -28, -66, 6, -74, -12, -52, -32, -40], mix(w2, 0xffffff, .45));
};
// Maska Władcy i olbrzyma. pek: 0-1, dwie połówki rozsuwają się, wgn: wgniecenie.
function maska(s, pek = 0, wgn = 0, u = 0) {
  push(); skala(s); if (pek) { elip(0, 0, 9 + pek * 5, 11.4, 0x08020c); elip(-3, -2, 2, 2.6, 0xff3070); elip(4, -2, 2, 2.6, 0xff3070); }
  for (const z of [-1, 1]) { push(); if (pek) { przes(z * pek * 8, pek * 5); obrot(z * pek * 34); } wiel([0, -12, z * 7, -11, z * 9.4, -3, z * 8, 5, 0, 12], 0xf2ecf4); if (z > 0) wiel([4, -11.6, 7, -11, 9.4, -3, 8, 5, 3, 9.6], 0xc8bcd4); wiel([z * 2, -4, z * 7, -6.4, z * 6.6, -1.6, z * 2.6, -1], 0x180820); elip(z * 4.6, -3.2, 1.1, 1.1, 0xff3070); wiel([0, 5.4, z * 5.6, 2.6, z * 4.6, 5.4 + u, 0, 7.6 + u * 1.4], 0x180820); linia(z * 5, .6, z * 4.4, 9, 1, 0xd02a6a); pop(); }
  if (wgn) { wiel([1, -9, 10, -9, 10, 4, 5, 5, 0, -1], 0x2a1830); for (const [a, b] of [[-7, -8], [-6, 6], [3, 11], [0, -12]]) linia(3, -2, a, b, 1, 0x2a1830); } pop();
}
KTO.OD = { ...KTO.DE, sk: 1.1, tors: [16, 13], k: { noga: 0x1c1226, reka: 0x36224a, tors: 0x2a1a38, dlon: 0x120a18 }, glowa(o) { for (let i = 0; i < 7; i++) { const a = (-196 + i * 32) * Math.PI / 180; wiel([Math.cos(a - .4) * 9, -10 + Math.sin(a - .4) * 9, Math.cos(a) * 24, -10 + Math.sin(a) * 22, Math.cos(a + .4) * 9, -10 + Math.sin(a + .4) * 9], i % 2 ? 0xff4fa8 : 0x5a1a6a); } push(); przes(2, -9); maska(.95, 0, o.wgn || 0); pop(); }, stroj(o) { wiel([-17, -38, 17, -38, 14, -10, 11, 3, -11, 3, -14, -10], 0x2a1a38); wiel([-15, -36, 0, -37, -2, -6, -11, -6], 0x4a325e); for (let i = 0; i < 4; i++) wiel([-16, -34 + i * 9, -27, -42 + i * 9, -15, -27 + i * 9], 0xff4fa8); linia(-8, -30, 8, -12, 2.4, 0xff4fa8); linia(8, -30, -8, -12, 2.4, 0xff4fa8); } };
KTO.WD = { sk: 1.34, tors: [11, 8], suknia: [0x120818, 0x26102e, 0xd02a6a], k: { noga: 0x0c0610, reka: 0x26102e, tors: 0x26102e, dlon: 0xd8cede }, bron: 'kosa', bark: 0x5a1a4a,
  glowa(o) { for (let i = 0; i < 6; i++) wiel([-8 + i * 1.4, -16, -24 - i * 2, -2 + i * 9, -10 + i * 2, 4], i % 2 ? 0x8a1a6a : 0x4a1050); for (const q of [[-9, -18, -18, -42, -3, -21], [-2, -21, 0, -48, 5, -21], [6, -19, 18, -40, 11, -15]]) wiel(q, 0x2a0a30); elip(0, -11, 11, 12, 0x1a0820); push(); przes(3, -9); maska(.9, o.pek || 0); pop(); },
  stroj() { wiel([-13, -38, 13, -38, 11, -14, 9, 2, -9, 2, -11, -14], 0x26102e); wiel([-18, -40, 0, -30, 18, -40, 14, -24, 0, -16, -14, -24], 0x5a1a4a); linia(-14, -24, 0, -16, 2, 0xd02a6a); linia(0, -16, 14, -24, 2, 0xd02a6a); wiel([-4, -12, 4, -12, 0, 0], 0xd02a6a); } };
PORTRETY.WD = p => { for (let i = 0; i < 9; i++) wiel([-40 + i * 5, -50, -92 + i * 8, 20 + i * 12, -30 + i * 7, 40], i % 2 ? 0x8a1a6a : 0x4a1050); wiel([-98, 130, -86, 56, -30, 42, 38, 44, 86, 60, 98, 130], 0x26102e); wiel([-104, 76, -88, 40, -30, 66, 6, 92, 40, 66, 90, 42, 104, 80, 8, 118], 0x5a1a4a); linia(-104, 76, 8, 118, 4, 0xd02a6a); linia(8, 118, 104, 80, 4, 0xd02a6a); for (const q of [[-40, -48, -78, -122, -16, -70], [-12, -66, 2, -132, 24, -66], [28, -62, 82, -118, 50, -38]]) { wiel(q, 0x2a0a30); linia(q[0], q[1], q[2], q[3], 3, 0x8a2a7a); } elip(4, -8, 54, 62, 0x1a0820); push(); przes(8, -4); maska(4.7, p.pek || 0, 0, p.u * 3); pop(); };

// --- Posąg Naratusa: kamienna twarz, światło w oczach i w pęknięciach ---
PORTRETY.NA = p => {
  const k = 0x8a8272, j = 0xb4aa94, c = 0x5c564c, s = p.moc ?? 1, sw = mix(0x3a362e, 0xffe8a0, s), u = p.u * 9; wiel([-110, 130, -96, 62, -40, 40, 46, 40, 100, 64, 112, 130], c); wiel([-110, 130, -96, 62, -40, 40, 0, 60, -20, 130], k);
  wiel([-58, -10, -48, -62, 0, -76, 52, -62, 62, -10, 50, 40, 4, 62, -46, 40], k); wiel([-58, -10, -48, -62, -14, -72, -26, -10, -18, 50, -46, 40], c); wiel([4, -66, 48, -54, 54, -20, 12, -26], j);
  for (const [x, z] of [[-22, -1], [26, 1]]) { wiel([x - 19, -16, x - 4 * z, -24, x + 19, -16, x + 12, -3, x - 12, -3], 0x2e2a24); wiel([x - 14, -14, x, -19, x + 14, -14, x + 8, -6, x - 8, -6], sw); } wiel([-46, -24, -8, -26, -4, -18, -44, -14], j); wiel([50, -24, 12, -26, 8, -18, 48, -14], j); wiel([-6, -22, 10, -22, 16, 14, 2, 22, -12, 14], j); wiel([2, -22, 10, -22, 16, 14, 4, 20], k);
  wiel([-22, 30, 2, 26, 28, 30, 22, 36 + u, 2, 40 + u, -16, 36 + u], mix(0x2a2620, 0xffd880, s * (.3 + p.u * .7))); wiel([-34, 22, 2, 18, 38, 22, 34, 31, 2, 27, -28, 31], j);
  wiel([-50, 22, -28, 36 + u, 2, 43 + u, 32, 36 + u, 54, 22, 46, 78 + u, 24, 112 + u, 2, 126 + u, -22, 112 + u, -44, 78 + u], k); for (let i = -4; i <= 4; i++) { linia(i * 10 + 2, 46 + u - Math.abs(i) * 2, i * 6 + 2, 112 + u - Math.abs(i) * 11, 3, i % 2 ? c : j); }
  wiel([-62, -44, -66, -92, -38, -74, -22, -112, 2, -84, 26, -112, 42, -74, 70, -92, 66, -44, 2, -62], j); wiel([-62, -44, -66, -92, -38, -74, -22, -112, -8, -94, -18, -58], k); linia(-62, -45, 2, -62, 5, c); linia(2, -62, 66, -45, 5, c); elip(2, -80, 7, 8, sw);
  const r = [[-40, -8, -30, 14, -42, 30], [40, -40, 48, -22, 40, -8], [18, 66, 8, 84, 16, 100]]; for (const a of r) { linia(a[0], a[1], a[2], a[3], 2.6, mix(c, 0xffe090, s)); linia(a[2], a[3], a[4], a[5], 2.6, mix(c, 0xffe090, s)); } for (let i = 0; i < 24; i++) pros(-50 + los(i, 1) * 104, -56 + los(i, 2) * 150, 3, 2, i % 2 ? c : j);
};

// --- Reptylianie na statku ---
PORTRETY.RO = p => portretGada(p, { k: 0x8a7a48, j: 0xb4a470, c: 0x5c4e2c, m1: 0x2c4a44, m2: 0x3f6a60, g1: 0x6a4a80, g2: 0x8a66a0, pysk: 0xc8b888, blizna: 0 });
PORTRETY.VH = p => { portretGada(p, { k: 0x3a7068, j: 0x6a9c8c, c: 0x244a46, m1: 0x1c2438, m2: 0x5a4a8a, g1: 0xb8b0a0, g2: 0xe0d8c4, oko: 0xff9a30, pysk: 0x86b0a0, blizna: 0 }); wiel([-98, 118, -92, 66, -40, 84, 4, 100, 46, 82, 84, 64, 96, 118, 4, 124], 0x5a2030); linia(-92, 68, 4, 101, 5, ZL); linia(4, 101, 84, 66, 5, ZL); elip(4, 104, 11, 11, ZL); elip(4, 104, 6, 6, 0x50ffb0); linia(20, -52, 30, 6, 3, 0xb8d8c8); };
KTO.VH = { ...KTO.RE, sk: 1.3, k: { ...KTO.RE.k, reka: 0x3a7068, dlon: 0x244a46, noga: 0x1c2438 }, bron: null, ogon: 0x3a7068, bark: 0x5a4a8a, suknia: [0x141a2c, 0x1c2438, ZL],
  glowa(o) { const n = LU[2]; push(); KTO.RE.glowa({ ...o, nr: 2 }); pop(); linia(2, -18, 9, -4, 1.4, cien(n, 1.9)); }, stroj() { wiel([-14, -37, 14, -37, 11, -14, 9, 2, -9, 2, -11, -14], 0x1c2438); wiel([-17, -39, 16, -39, 18, -24, 0, -15, -18, -24], 0x5a2030); linia(-18, -24, 0, -15, 2, ZL); linia(0, -15, 18, -24, 2, ZL); elip(0, -17, 3.6, 3.6, 0x50ffb0); } };
