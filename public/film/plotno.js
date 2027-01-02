// Płótno filmu: 640 × 268 punktów malowanych programowo, bez wygładzania, więc każda klatka jest ostra i taka sama w przeglądarce i w Node.
export const W = 640, H = 268, N = W * H;
export const klatka = new Uint32Array(N), warstwa = new Uint32Array(N);
let C = klatka, m = [1, 0, 0, 1, 0, 0], stos = [], al = 1, bx0 = W, by0 = H, bx1 = 0, by1 = 0;
// Kolory zapisujemy jako 0xRRGGBB, a w pamięci leżą jako ABGR.
const na = k => 0xff000000 | (k & 255) << 16 | (k & 0xff00) | k >> 16 & 255;
export const mix = (a, b, f) => { f = f < 0 ? 0 : f > 1 ? 1 : f; const r = (a >> 16) + ((b >> 16) - (a >> 16)) * f, g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * f, q = (a & 255) + ((b & 255) - (a & 255)) * f; return r << 16 | g << 8 | q; };
export const cien = (k, f) => { const p = v => Math.min(255, Math.max(0, v * f)) | 0; return p(k >> 16) << 16 | p(k >> 8 & 255) << 8 | p(k & 255); };
export const los = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
export const ogr = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lin = (a, b, f) => a + (b - a) * f;
export const gladko = f => { f = ogr(f); return f * f * (3 - 2 * f); };
export const odDo = (t, a, b) => ogr((t - a) / (b - a));
export const wej = f => ogr(f) ** 2.4, wyj = f => 1 - (1 - ogr(f)) ** 2.4;
export const fala1 = (x, s = 0) => { const i = Math.floor(x), f = gladko(x - i); return lin(los(i, s), los(i + 1, s), f); };
export const fbm = (x, s = 0) => fala1(x, s) * .55 + fala1(x * 2.1, s + 1) * .28 + fala1(x * 4.3, s + 2) * .17;

// --- Przekształcenia ------------------------------------------------------------
export function push() { stos.push(m, al); } export function pop() { al = stos.pop(); m = stos.pop(); }
export function przes(x, y) { m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
export function skala(a, b = a) { m = [m[0] * a, m[1] * a, m[2] * b, m[3] * b, m[4], m[5]]; }
export function obrot(st) { const a = st * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); m = [m[0] * c + m[2] * s, m[1] * c + m[3] * s, m[2] * c - m[0] * s, m[3] * c - m[1] * s, m[4], m[5]]; }
// Rysowanie wprost we współrzędnych ekranu, niezależnie od bieżącego przekształcenia.
export function ekranowo(f) { const k = m; m = [1, 0, 0, 1, 0, 0]; f(); m = k; }
export const alfa = a => { al = ogr(a); };
export const punkt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const wzgl = () => Math.hypot(m[0], m[1]);
export function czysto(k = 0) { klatka.fill(na(k)); m = [1, 0, 0, 1, 0, 0]; stos = []; al = 1; C = klatka; }

// --- Kształty --------------------------------------------------------------------
function rzad(y, a, b, k) {
  if (y < 0 || y >= H) return; a = a < 0 ? 0 : a; b = b > W ? W : b; if (b <= a) return; const i = y * W;
  if (C === warstwa) { if (a < bx0) bx0 = a; if (b > bx1) bx1 = b; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  if (al >= .996) { C.fill(k, i + a, i + b); return; } const r = (k & 255) * al, g = (k >> 8 & 255) * al, q = (k >> 16 & 255) * al, n = 1 - al;
  for (let j = i + a; j < i + b; j++) { const v = C[j]; if (C === warstwa && !v) continue; C[j] = 0xff000000 | ((v >> 16 & 255) * n + q) << 16 | ((v >> 8 & 255) * n + g) << 8 | (v & 255) * n + r; }
}
const X = [];
export function wiel(p, kol) {
  const k = na(kol), n = p.length / 2, q = new Float32Array(n * 2); let a = 1e9, b = -1e9;
  for (let i = 0; i < n; i++) { const x = p[2 * i], y = p[2 * i + 1]; q[2 * i] = m[0] * x + m[2] * y + m[4]; const Y = q[2 * i + 1] = m[1] * x + m[3] * y + m[5]; if (Y < a) a = Y; if (Y > b) b = Y; }
  a = Math.max(0, Math.ceil(a - .5)); b = Math.min(H - 1, Math.floor(b + .5));
  for (let y = a; y <= b; y++) {
    const s = y + .5; X.length = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const y0 = q[2 * i + 1], y1 = q[2 * j + 1]; if (y0 <= s !== y1 <= s) X.push(q[2 * i] + (s - y0) / (y1 - y0) * (q[2 * j] - q[2 * i])); }
    if (X.length > 2) X.sort((c, d) => c - d); else if (X.length === 2 && X[0] > X[1]) { const c = X[0]; X[0] = X[1]; X[1] = c; } for (let i = 0; i + 1 < X.length; i += 2) rzad(y, Math.round(X[i]), Math.round(X[i + 1]), k);
  }
}
export const pros = (x, y, w, h, k) => wiel([x, y, x + w, y, x + w, y + h, x, y + h], k);
export function elip(x, y, rx, ry, k, od = 0, dod = 360) { const p = []; const n = Math.max(10, Math.min(36, Math.ceil((rx + ry) * wzgl() / 3) + 8)); if (dod - od < 360) p.push(x, y); for (let i = 0; i <= n; i++) { const a = (od + (dod - od) * i / n) * Math.PI / 180; p.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); } wiel(p, k); }
// Kończyna: zwężający się odcinek z okrągłymi końcami.
export function czlon(x1, y1, x2, y2, a, b, k) { const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d; wiel([x1 + nx * a, y1 + ny * a, x2 + nx * b, y2 + ny * b, x2 - nx * b, y2 - ny * b, x1 - nx * a, y1 - ny * a], k); elip(x1, y1, a, a, k); elip(x2, y2, b, b, k); }
export function linia(x1, y1, x2, y2, g, k) { const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d * g / 2, ny = (x2 - x1) / d * g / 2; wiel([x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny], k); }
export function kropka(x, y, k, s = 1) { const [a, b] = punkt(x, y), q = na(k), X0 = Math.round(a - s / 2), Y0 = Math.round(b - s / 2); for (let i = 0; i < s; i++) rzad(Y0 + i, X0, X0 + s, q); }
// Pionowe przejście barw z ditheringiem. l: [położenie 0-1, kolor]...
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function niebo(l, y0 = 0, y1 = H) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) { const f = (y - y0) / (y1 - y0); let i = 0; while (i < l.length - 2 && f > l[i + 1][0]) i++; const g = ogr((f - l[i][0]) / (l[i + 1][0] - l[i][0])) * 14, d = Math.floor(g), a = na(mix(l[i][1], l[i + 1][1], d / 14)), b = na(mix(l[i][1], l[i + 1][1], Math.min(14, d + 1) / 14)), r = (g - d) * 16; for (let x = 0; x < W; x++) C[y * W + x] = BAYER[(y & 3) * 4 + (x & 3)] < r ? b : a; }
}
// Dolna część kadru wypełniona pod krzywą y(x).
export function teren(f, k, k2) { const a = na(k), b = k2 === undefined ? a : na(k2); for (let x = 0; x < W; x++) { const y = Math.max(0, Math.round(f(x))); for (let j = y; j < H; j++) C[j * W + x] = j < y + 2 ? b : a; } }

// --- Światło ---------------------------------------------------------------------
export function blask(x, y, r, k, s = 1) {
  const [cx, cy] = punkt(x, y); r *= wzgl(); if (r < 1 || s <= 0) return; const R = (k >> 16) * s, G = (k >> 8 & 255) * s, B = (k & 255) * s, x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r)), rr = 1 / (r * r);
  for (let j = y0; j <= y1; j++) { const dy = (j - cy) ** 2; for (let i = x0; i <= x1; i++) { let f = 1 - ((i - cx) ** 2 + dy) * rr; if (f <= 0) continue; f *= f; f = Math.floor(f * 12 + BAYER[(j & 3) * 4 + (i & 3)] / 16) / 12; if (!f) continue; const v = C[j * W + i]; let a = (v & 255) + R * f, b = (v >> 8 & 255) + G * f, c = (v >> 16 & 255) + B * f; C[j * W + i] = 0xff000000 | (c > 255 ? 255 : c) << 16 | (b > 255 ? 255 : b) << 8 | (a > 255 ? 255 : a); } }
}
// Snop światła: czworokąt dodający jasności.
export function snop(p, k, s) { const [a0, a1, a2, a3, a4, a5, a6, a7] = p, ys = [a1, a3, a5, a7], lo = Math.max(0, Math.floor(Math.min(...ys))), hi = Math.min(H - 1, Math.ceil(Math.max(...ys))), R = (k >> 16) * s, G = (k >> 8 & 255) * s, B = (k & 255) * s, q = [a0, a1, a2, a3, a4, a5, a6, a7];
  for (let y = lo; y <= hi; y++) { X.length = 0; for (let i = 0, j = 3; i < 4; j = i++) { const y0 = q[2 * i + 1], y1 = q[2 * j + 1]; if (y0 <= y !== y1 <= y) X.push(q[2 * i] + (y - y0) / (y1 - y0) * (q[2 * j] - q[2 * i])); } if (X.length < 2) continue; const a = Math.max(0, Math.round(Math.min(X[0], X[1]))), b = Math.min(W, Math.round(Math.max(X[0], X[1]))); for (let i = a; i < b; i++) { const e = Math.min(1, Math.min(i - a, b - i) / ((b - a) * .3 + 1)), v = C[y * W + i]; C[y * W + i] = 0xff000000 | Math.min(255, (v >> 16 & 255) + B * e) << 16 | Math.min(255, (v >> 8 & 255) + G * e) << 8 | Math.min(255, (v & 255) + R * e); } } }
// Pierścień fali uderzeniowej.
export function fala(x, y, r, g, k, s, spl = 1) { const [cx, cy] = punkt(x, y); r *= wzgl(); const n = Math.min(900, Math.ceil(r * 7)); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; for (let j = 0; j < g; j++) { const X0 = Math.round(cx + Math.cos(a) * (r - j)), Y0 = Math.round(cy + Math.sin(a) * (r - j) * spl); if (X0 < 0 || Y0 < 0 || X0 >= W || Y0 >= H) continue; const v = C[Y0 * W + X0], f = s * (1 - j / g); C[Y0 * W + X0] = 0xff000000 | Math.min(255, (v >> 16 & 255) + (k & 255) * f) << 16 | Math.min(255, (v >> 8 & 255) + (k >> 8 & 255) * f) << 8 | Math.min(255, (v & 255) + (k >> 16) * f); } } }

// --- Postacie na osobnej warstwie: ciemny obrys, światło krawędziowe i zabarwienie otoczeniem ---
export function naWarstwe() { C = warstwa; bx0 = W; by0 = H; bx1 = 0; by1 = 0; }
export function nalozona({ obrys = 0x0a0810, kont = 0, sila = .8, z = 1, barwa = 0xffffff, moc = 1, sylw = null } = {}) {
  C = klatka; const a = Math.max(0, bx0 - 1), b = Math.min(W - 1, bx1), c = Math.max(0, by0 - 1), d = Math.min(H - 1, by1 + 1), O = na(obrys), R = (barwa >> 16) / 255 * moc, G = (barwa >> 8 & 255) / 255 * moc, B = (barwa & 255) / 255 * moc, kr = kont >> 16, kg = kont >> 8 & 255, kb = kont & 255, gr = wzgl() >= 0 ? 1 : 1;
  for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) {
    const i = y * W + x, v = warstwa[i];
    if (!v) { if (obrys >= 0 && ((x && warstwa[i - 1]) || (x < W - 1 && warstwa[i + 1]) || (y && warstwa[i - W]) || (y < H - 1 && warstwa[i + W]))) klatka[i] = O; continue; }
    if (sylw !== null) { klatka[i] = na(sylw); if (kont && (!warstwa[i - z] || !warstwa[i - W])) klatka[i] = na(kont); continue; }
    let r = (v & 255) * R, g = (v >> 8 & 255) * G, q = (v >> 16 & 255) * B;
    if (kont) { const e1 = !warstwa[i - z] || y && !warstwa[i - W], e2 = e1 || !warstwa[i - 2 * z] || (y > 1 && !warstwa[i - 2 * W]); if (e2) { const f = e1 ? sila : sila * .45; r += (kr - r * .3) * f; g += (kg - g * .3) * f; q += (kb - q * .3) * f; } }
    klatka[i] = 0xff000000 | (q > 255 ? 255 : q < 0 ? 0 : q) << 16 | (g > 255 ? 255 : g < 0 ? 0 : g) << 8 | (r > 255 ? 255 : r < 0 ? 0 : r);
  }
  for (let y = c; y <= d; y++) warstwa.fill(0, y * W + a, y * W + b + 1);
}

// --- Obróbka całej klatki -----------------------------------------------------------
const win = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) win[y * W + x] = 1 - .62 * Math.min(1, Math.hypot((x - W / 2) / (W * .62), (y - H / 2) / (H * .78))) ** 3;
export function obrobka({ barwa = 0xffffff, kontrast = 1, blysk = 0, kblysk = 0xffffff, ciemno = 0, szaro = 0, winieta = 1, t = 0 } = {}) {
  const R = (barwa >> 16) / 255, G = (barwa >> 8 & 255) / 255, B = (barwa & 255) / 255, br = (kblysk >> 16) * blysk, bg = (kblysk >> 8 & 255) * blysk, bb = (kblysk & 255) * blysk, n = 1 - blysk, j = 1 - ciemno, z = (t * 24 | 0) * 7919;
  for (let i = 0; i < N; i++) { const v = klatka[i]; let r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; if (szaro) { const l = r * .3 + g * .59 + b * .11; r += (l - r) * szaro; g += (l - g) * szaro; b += (l - b) * szaro; }
    const w = (winieta ? win[i] : 1) * j, s = ((i * 1103515245 + z >>> 8) & 7) - 3.5; r = (((r - 112) * kontrast + 112) * R + s) * w * n + br; g = (((g - 112) * kontrast + 112) * G + s) * w * n + bg; b = (((b - 112) * kontrast + 112) * B + s) * w * n + bb;
    klatka[i] = 0xff000000 | (b > 255 ? 255 : b < 0 ? 0 : b) << 16 | (g > 255 ? 255 : g < 0 ? 0 : g) << 8 | (r > 255 ? 255 : r < 0 ? 0 : r); }
}
// Kopia klatki: do przenikania ujęć.
const kopia = new Uint32Array(N); export const zapamietaj = () => kopia.set(klatka);
export function przenik(f) { for (let i = 0; i < N; i++) { const a = klatka[i], b = kopia[i]; klatka[i] = 0xff000000 | ((a >> 16 & 255) * f + (b >> 16 & 255) * (1 - f)) << 16 | ((a >> 8 & 255) * f + (b >> 8 & 255) * (1 - f)) << 8 | (a & 255) * f + (b & 255) * (1 - f); } }

// Rozmycie tła za rozmówcą i ruch kamery po gotowej klatce: zbliżenie, przesunięcie, przechył.
const rob = new Uint32Array(N);
export function rozmyj(r) {
  for (const [z, d, dl, ile, sk] of [[klatka, rob, W, H, 1], [rob, klatka, H, W, W]]) for (let j = 0; j < ile; j++) { const b = sk === 1 ? j * W : j; let R = 0, G = 0, B = 0; const n = 2 * r + 1, w = i => z[b + (i < 0 ? 0 : i >= dl ? dl - 1 : i) * sk]; for (let i = -r; i <= r; i++) { const v = w(i); R += v & 255; G += v >> 8 & 255; B += v >> 16 & 255; } for (let i = 0; i < dl; i++) { d[b + i * sk] = 0xff000000 | B / n << 16 | (G / n) << 8 | R / n; const p = w(i + r + 1), q = w(i - r); R += (p & 255) - (q & 255); G += (p >> 8 & 255) - (q >> 8 & 255); B += (p >> 16 & 255) - (q >> 16 & 255); } }
}
export function kamera(z = 1, dx = 0, dy = 0, kat = 0, cx = W / 2, cy = H / 2) {
  if (z === 1 && !dx && !dy && !kat) return; rob.set(klatka); const c = Math.cos(kat) / z, s = Math.sin(kat) / z;
  for (let y = 0; y < H; y++) { const Y = y - cy - dy; for (let x = 0; x < W; x++) { const X = x - cx - dx; let a = (cx + X * c - Y * s) | 0, b = (cy + X * s + Y * c) | 0; a = a < 0 ? 0 : a >= W ? W - 1 : a; b = b < 0 ? 0 : b >= H ? H - 1 : b; klatka[y * W + x] = rob[b * W + a]; } }
}
