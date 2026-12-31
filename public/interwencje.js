// Pozy funkcjonariuszy KKOP i zatrzymanych, wspólne dla placu i telewizji: celowanie, strzał, zakuwanie, prowadzenie.
// q(kolor, x, y, w, h) maluje w punktach siatki postaci, której początkiem jest głowa.
const M = '#2f333b', J = '#6d7683', CI = '#1d1720', ST = '#c3ccd6';
const bez = new WeakMap();
export const bezBroni = w => { if (!w.kar) return w; if (!bez.has(w)) { const { kar, ...o } = w; bez.set(w, o); } return bez.get(w); };
// Wylot lufy w tych samych punktach.
export function lufa(poza, k, mala) { const [x, y] = mala ? (poza === 'gora' ? [12, 0] : k === 0 ? [8, 18] : k === 3 ? [11, 6] : [20, 16]) : poza === 'tarcza' ? [21, 11] : poza === 'gora' ? [12, -11] : k === 0 ? [8, 14] : k === 3 ? [12, -4] : [22, 13]; return [k === 1 ? 16 - x : x, y]; }
// strona: po której stronie (1 lewa, 2 prawa) stoi zatrzymany.
export function pozaKkop(q, poza, k, strona = k, w = null) {
  // Agenci BBK mają te same pozy w ciemnych garniturach.
  const bbk = w?.kar === 'bbk' || w?.g === 'czlowiek', B = bbk ? w.u : '#2f5596', BC = bbk ? '#15141a' : '#1f3b70', R = bbk ? w.s : '#141b2b'; if (poza === 'opatruje') poza = 'lekarz';
  const lewo = (poza === 'skuwa' || poza === 'prowadzi' ? strona : k) === 1, m = lewo ? (c, x, y, w, h) => q(c, 16 - x - w, y, w, h) : q;
  if (poza === 'cel') {
    if (k === 0) { m(B, 2, 14, 4, 3); m(B, 10, 14, 4, 3); m(M, 6, 12, 4, 5); m(J, 6, 12, 4, 1); m('#000', 7, 13, 2, 2); m(R, 5, 16, 2, 2); m(R, 9, 16, 2, 2); return; }
    if (k === 3) { m(M, 11, -3, 2, 14); m(J, 11, 3, 1, 7); m(B, 10, 12, 4, 3); return; }
    m(M, 3, 13, 5, 4); m(M, 7, 13, 8, 3); m(J, 7, 13, 7, 1); m(M, 15, 13, 7, 1); m(M, 20, 12, 1, 1); m(M, 9, 12, 3, 1); m(M, 10, 16, 2, 3); m(B, 5, 15, 5, 3); m(BC, 5, 17, 5, 1); m(R, 9, 15, 2, 2); m(B, 10, 17, 4, 2); m(R, 13, 15, 2, 2);
  } else if (poza === 'tarcza') {
    // Tarcza balistyczna z wizjerem i napisem, znad niej pistolet.
    const t = k === 0 || k === 3 ? 3 : 11, sz = k === 0 || k === 3 ? 11 : 5; if (k === 3) return; m(M, 14, 10, 7, 2); m(J, 14, 10, 6, 1); m(R, 13, 11, 2, 2); m('#0e0d11', t, 3, sz, 19); m('#2f333b', t + 1, 4, sz - 2, 17); m('#6f8ca0', t + 1, 6, sz - 2, 3); m('#a8c4d4', t + 1, 6, 1, 1); m('#dfe6ee', t + 1, 12, sz - 2, 1); m('#dfe6ee', t + 1, 14, sz - 2, 1);
  } else if (poza === 'lekarz') { m(B, 8, 14, 6, 3); m(R, 14, 14, 2, 3); m('#f6f2ea', 1, 18, 7, 5); m('#c8302e', 4, 19, 1, 3); m('#c8302e', 3, 20, 3, 1); }
  else if (poza === 'gora') { m(M, 11, -10, 2, 10); m(M, 10, 0, 4, 9); m(J, 10, 1, 1, 7); m(M, 9, 8, 3, 4); m(B, 12, 7, 3, 7); m(R, 11, 5, 3, 2); m(B, 6, 11, 5, 3); m(R, 9, 9, 3, 2); }
  else if (poza === 'skuwa') { m(M, 1, 9, 2, 12); m(J, 1, 11, 1, 7); m(B, 9, 14, 6, 3); m(BC, 9, 16, 6, 1); m(R, 15, 14, 2, 3); m(B, 8, 18, 6, 2); m(R, 14, 18, 2, 2); }
  else if (poza === 'prowadzi') { m(M, 1, 9, 2, 12); m(J, 1, 11, 1, 7); m(B, 10, 14, 5, 3); m(BC, 10, 16, 5, 1); m(R, 15, 14, 3, 3); }
}
// Ręce zatrzymanego: uniesione albo skute z tyłu (z boku widać kajdanki, z przodu łokcie cofnięte za plecy).
export function ramiona(q, w, k, { rece, skuty }) {
  const u = w.u, s = w.s;
  if (rece) { for (const a of [-1, 14]) { q(CI, a - 1, 0, 5, 13); q(u, a, 5, 3, 7); q(s, a, 1, 3, 4); } return; }
  if (!skuty) return; const m = k === 1 ? (c, x, y, a, h) => q(c, 16 - x - a, y, a, h) : q;
  if (k === 0) { for (const x of [0, 13]) { q(CI, x, 13, 3, 6); q(u, x + (x ? 0 : 1), 14, 2, 4); } q(ST, 2, 18, 1, 2); q(ST, 13, 18, 1, 2); }
  else if (k === 3) { q(CI, 3, 15, 10, 5); q(u, 3, 14, 3, 3); q(u, 10, 14, 3, 3); q(s, 5, 17, 6, 2); q(ST, 5, 16, 2, 3); q(ST, 9, 16, 2, 3); q('#8a93a4', 7, 17, 2, 1); }
  else { m(CI, 0, 14, 6, 6); m(u, 2, 14, 4, 3); m(s, 1, 17, 3, 2); m(ST, 1, 16, 3, 1); m('#8a93a4', 0, 17, 1, 2); }
}
// Błysk, smuga i dym. X, Y to wylot lufy, cel to punkt trafienia, s skala, ms czas od strzału.
export function strzal(c, X, Y, cel, ms, s = 1, kier = 1, tynk = false) {
  const r = (k, x, y, w, h) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  if (ms < 90 && cel) { const [a, b] = cel, n = 14; for (let i = 0; i < n; i++) { const f = i / n; c.globalAlpha = .35 + .65 * f; r('#ffe9a0', X + (a - X) * f, Y + (b - Y) * f, 3 * s, s); } c.globalAlpha = 1; }
  if (ms < 100) { const g = !cel, d = g ? [0, -1] : [kier, 0]; r('#ff9a3a', X - 4 * s + d[0] * 4 * s, Y - 4 * s + d[1] * 4 * s, 8 * s, 8 * s); r('#ffe27a', X - 2 * s + d[0] * 5 * s, Y - 6 * s + d[1] * 5 * s, 4 * s, 12 * s); r('#ffe27a', X - 6 * s + d[0] * 5 * s, Y - 2 * s + d[1] * 5 * s, 12 * s, 4 * s); r('#fffbe6', X - 2 * s + d[0] * 4 * s, Y - 2 * s + d[1] * 4 * s, 4 * s, 4 * s); }
  if (cel && ms > 40 && ms < 260) { const [a, b] = cel, f = (ms - 40) / 220; for (let i = 0; i < 7; i++) { const q = i * .9 + 1; r(tynk ? (i % 3 ? '#cfc6b4' : '#ffd070') : i % 2 ? '#c88aff' : '#fff0b0', a + Math.cos(q) * f * 13 * s, b + Math.sin(q) * f * 11 * s, 2 * s, 2 * s); } }
  if (ms > 60 && ms < 800) { const f = (ms - 60) / 740; for (let i = 0; i < 4; i++) { c.globalAlpha = .5 * (1 - f); const w = Math.round((3 + f * 5) * s); r('#d8d4d0', X + (cel ? kier * 4 * s : 0) + Math.sin(i * 2 + f * 3) * 5 * s, Y - f * 18 * s - i * 3 * s, w, w); } c.globalAlpha = 1; }
}

// --- Zamach w galerii: gnomy, osłony, wybuchy ----------------------------------------------
export function pozaGnoma(q, poza, k, w) {
  const m = k === 1 ? (c, x, y, a, h) => q(c, 16 - x - a, y, a, h) : q, D = '#6b4024', u = w.u, s = w.s;
  if (poza === 'gora') { m(M, 11, 1, 2, 12); m(J, 11, 3, 1, 6); m(D, 10, 12, 3, 4); m(u, 11, 10, 3, 5); m(s, 11, 9, 3, 2); return; }
  if (poza === 'rzut') { m(u, 11, 7, 3, 8); m(s, 11, 5, 3, 3); m('#7a8a5a', 11, 2, 3, 3); return; }
  if (poza === 'cel') {
    if (k === 0) { m(u, 3, 15, 4, 3); m(u, 9, 15, 4, 3); m(M, 6, 15, 4, 5); m('#000', 7, 16, 2, 2); m(s, 5, 18, 2, 2); m(s, 9, 18, 2, 2); return; }
    if (k === 3) { m(M, 10, 6, 2, 10); m(u, 9, 13, 4, 3); return; }
    m(D, 3, 15, 4, 4); m(M, 6, 15, 8, 3); m(J, 6, 15, 7, 1); m(M, 14, 16, 6, 1); m(M, 9, 18, 2, 3); m(u, 5, 16, 4, 3); m(s, 8, 17, 2, 2); m(s, 12, 17, 2, 2); return;
  }
  // Niesie broń przed sobą.
  if (k === 3) return; if (k === 0) { m(M, 2, 17, 12, 2); m(J, 4, 17, 7, 1); m(D, 1, 17, 3, 4); m(s, 5, 18, 2, 2); m(s, 10, 17, 2, 2); } else { for (let i = 0; i < 11; i++) m(i < 3 ? D : M, 4 + i, 19 - (i >> 1), 1, i < 3 ? 3 : 2); m(s, 7, 18, 2, 2); m(s, 11, 16, 2, 2); }
}
export function ramionaGnoma(q, w, k, { rece, skuty }) {
  const u = w.u, s = w.s; if (rece) { for (const a of [-1, 14]) { q(CI, a - 1, 5, 5, 11); q(u, a, 9, 3, 6); q(s, a, 6, 3, 3); } return; }
  if (!skuty) return; if (k === 0) { for (const x of [1, 13]) q(u, x, 15, 2, 4); q(ST, 2, 18, 1, 1); q(ST, 13, 18, 1, 1); } else if (k === 3) { q(s, 6, 17, 4, 2); q(ST, 5, 16, 2, 3); q(ST, 9, 16, 2, 3); } else { const m = k === 1 ? (c, x, y, a, h) => q(c, 16 - x - a, y, a, h) : q; m(CI, 1, 14, 5, 6); m(u, 2, 15, 3, 3); m(s, 2, 18, 2, 1); m(ST, 1, 17, 3, 1); }
}
// Zabity leży na boku; później przykryty całunem i zabrany na noszach. Przewrócony uciekinier (zywy) leży tak samo.
export function lezacy(c, g, w, h, X, Y, o) {
  const r = (k, x, y, a, b) => { c.fillStyle = k; c.fillRect(X + x, Y + y, a, b); }, u = o.nosze ? 7 : 0;
  if (o.nosze) { r('rgba(20,10,25,.28)', -20, 0, 40, 4); r('#6b4024', -27, -6, 54, 2); r('#c9b68f', -19, -7, 38, 3); }
  if (o.calun) { r('#1d1720', -17, -9 - u, 34, 10); r('#e6e2d8', -16, -8 - u, 32, 8); r('#c4beb0', -16, -2 - u, 32, 2); r('#ffffff', -13, -8 - u, 20, 1); r('#b0a99a', -4, -6 - u, 1, 5); r('#b0a99a', 7, -6 - u, 1, 5); return; }
  r('rgba(20,10,25,.28)', -16, 0, 32, 4); c.save(); c.translate(X, Y - 5); c.rotate(-Math.PI / 2); c.drawImage(g, -w / 2, -h / 2 - 5); c.restore();
}
export function rekwizyt(c, { co, ms }, x, y) {
  x = Math.round(x); y = Math.round(y); const r = (k, a, b, w, h) => { c.fillStyle = k; c.fillRect(x + a, y + b, w, h); };
  // Blat stoi na krawędzi, nogi sterczą w stronę kryjącego się: gnomy są po lewej, KKOP po prawej.
  if (co === 'stolik' || co === 'lawa') { const d = co === 'lawa', s = ms < 120 ? 6 : 0, A = d ? '#7a4a26' : '#a8713f', B1 = d ? '#5a3418' : '#7d5230', noga = d ? 17 : 1, X0 = d ? 9 : 10; r('rgba(20,10,25,.3)', 0, 20, 24, 4);
    for (const y0 of [1, 15]) { r('#1d1720', noga - 1, y0 - 1 + s / 2, 9, 4); r('#5a3a24', noga, y0 + s / 2, 7, 2); }
    r('#1d1720', X0 - 1, -5 + s, 8, 28 - s); r(A, X0, -4 + s, 6, 26 - s); r(B1, X0 + 4, -4 + s, 2, 26 - s); r(d ? '#94602f' : '#c48a52', X0, -4 + s, 1, 26 - s); for (const [q, w] of [[1, 2], [3, 9], [2, 16]]) r('#2a1a10', X0 + q, w, 2, 2); }
  if (co === 'bron') { r('#1d1720', 3, 12, 18, 4); r('#2f333b', 7, 13, 13, 2); r('#6b4024', 4, 13, 4, 3); r('#6d7683', 9, 13, 6, 1); }
  if (co === 'zakupy') { r('rgba(20,10,25,.25)', 3, 18, 18, 3); r('#1d1720', 3, 8, 9, 11); r('#c46a86', 4, 9, 7, 9); r('#f0c64a', 6, 12, 3, 2); r('#1d1720', 13, 12, 9, 7); r('#e8dcc0', 14, 13, 7, 5); r('#a3242e', 14, 15, 7, 1); }
  if (co === 'osmalenie') { for (const [a, b, w, h] of [[-8, 12, 40, 6], [-2, 8, 28, 14], [4, 5, 14, 20]]) r('rgba(30,24,28,.28)', a, b, w, h); r('rgba(20,16,20,.5)', 6, 12, 11, 6); }
}
// Granat odłamkowy: ogień i dym. Granat hukowy: krótki, łagodny błysk i chmura dymu.
export function wybuch(c, X, Y, co, ms, dl) {
  const f = ms / dl, kolo = (k, r, a) => { c.globalAlpha = Math.max(0, a); c.fillStyle = k; const h = Math.round(r * .75), y0 = Math.round(Y - r * .3); for (let y = -h; y < h; y += 2) { const w = r * Math.sqrt(1 - (y / h) ** 2); c.fillRect(Math.round(X - w), y0 + y, Math.round(w * 2), 2); } c.globalAlpha = 1; };
  if (co === 'wybuch') { if (ms < 520) { const g = ms / 520; kolo('#ff8a2a', 12 + g * 34, 1 - g * .7); kolo('#ffd45a', 8 + g * 22, 1 - g * .8); kolo('#fff6d0', 10 * (1 - g) + 2, 1 - g); } for (let i = 0; i < 16; i++) { const q = i * 2.4, d = Math.min(1, ms / 700) * (26 + i % 5 * 9); if (ms < 1100) { c.fillStyle = i % 2 ? '#8a8276' : '#ffb04a'; c.fillRect(Math.round(X + Math.cos(q) * d), Math.round(Y + Math.sin(q) * d * .6 - Math.sin(Math.min(1, ms / 1100) * Math.PI) * 26), 3, 3); } } }
  else if (ms < 620) kolo('#fffdf2', 24 + ms / 620 * 60, .75 * (1 - ms / 620));
  const n = co === 'huk' ? 16 : 11, R = co === 'huk' ? 74 : 34; for (let i = 0; i < n; i++) { const q = i * 2.4, d = (.3 + .7 * Math.min(1, ms / 1600)) * R * ((i % 4 + 1) / 4), s = 10 + f * 14; c.globalAlpha = Math.max(0, (co === 'huk' ? .5 : .55) * (1 - f)) * Math.min(1, ms / 200); c.fillStyle = co === 'huk' ? (i % 2 ? '#d8d8d4' : '#c2c4c4') : i % 2 ? '#6a6468' : '#8a8488'; c.fillRect(Math.round(X + Math.cos(q) * d - s / 2), Math.round(Y + Math.sin(q) * d * .5 - f * 34 - s / 2), s, s); } c.globalAlpha = 1;
}
