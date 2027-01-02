// Transmisja TVKorona: obraz z sali Senatu i ze studia, pokazywany na telebimach i w dużym oknie.
import { P, SZ, WY, scena, postac, podwyzszenie, herby, gest } from './grafika.js';
import { siedzenie } from './mapy.js';
import { NPC } from './npc.js';
import { DANUSIA } from './sceny.js';
import { emisja, chwila } from './wiadomosci.js';
import { ilustracja, czolowka, tylowka, przerywnik, napis } from './wydanie.js';
import { reklama, planszaReklam } from './reklamy.js';
import { WYWIADY } from './ramowka.js';
import { OBRADY, przebiegiObrad, W_BAZIE, ZAPAS } from './obrady.js';

const W = 480, H = 270, CZ = '#a3242e', CC = '#6e1520', ZL = '#f0c64a', CI = '#17121d';
const plotno = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const ekran = plotno(W, H);
const powtorka = plotno(W, H), sala = plotno(W, H), senat = plotno(W, H), studio = plotno(W, H);
let tv = null, ostSala = false, wStudiu = '', reczne = null, roznica = 0; const ost = new Map();
const FONT = '"Trebuchet MS", sans-serif', r = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
function lam(c, t, max, ile) { const l = []; let w = ''; for (const s of t.split(' ')) { if (w && c.measureText(w + ' ' + s).width > max) { l.push(w); w = s; } else w = w ? w + ' ' + s : s; } l.push(w); if (l.length > ile) { l.length = ile; l[ile - 1] += '…'; } return l; }
const skroc = (c, t, max) => { if (c.measureText(t).width <= max) return t; while (t && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t.trimEnd() + '…'; };

// Kadr z sali: wycinek prawdziwego pomieszczenia z osobami, powiększony dwa razy.
function malujSale(d) {
  const c = sala.getContext('2d'), { p, tlo, rzeczy } = scena('senat'), sx = (d.x + .5) * P - W / 4, sy = Math.max(0, (d.y + .5) * P - 80); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; r(c, CI, 0, 0, W, H); c.setTransform(2, 0, 0, 2, Math.round(-sx * 2), Math.round(-sy * 2)); c.drawImage(tlo, 0, 0);
  const osoby = d.osoby.map(o => { const mowi = d.tekst && o.id === d.kto?.id, s = siedzenie(p, o.x, o.y); return { ...o, z: (o.y + 1) * P, s: mowi ? -1 : s, k: s >= 0 ? s : o.k, w: mowi && s >= 0 ? 10 : 0 }; }).sort((a, b) => a.z - b.z); let i = 0;
  const osoba = o => { const h = postac(o.wyglad, o.k, 0), a = o.x * P + (P - SZ) / 2, b = o.y * P - podwyzszenie(o.wyglad, 'senat', o.x, o.y, o.s >= 0); if (o.s >= 0) c.drawImage(h, 0, 0, SZ, WY - 4, a, b - (o.s === 3 ? 15 : 14), SZ, WY - 4); else c.drawImage(h, 0, 0, SZ, WY - 2, a, b + P - WY - 2 - o.w, SZ, WY - 2); };
  for (const q of rzeczy) { while (i < osoby.length && osoby[i].z < q.z) osoba(osoby[i++]); if (q.x < sx + W / 2 && q.x + 200 > sx && q.y < sy + H / 2 && q.y + 200 > sy) c.drawImage(q.c, q.x, q.y); } while (i < osoby.length) osoba(osoby[i++]);
}
// Nagranie obrad: cała obsada siedzi, chodzi i mówi według zapisu z obrady.js, niezależnie od tego, kto jest teraz w Senacie.
let wygladyObrad = null; export const ustawObsadeTv = o => { wygladyObrad = o || {}; ost.clear(); }; export const maObsadeTv = () => !!wygladyObrad;
function malujObrady(w) {
  const c = senat.getContext('2d'), nr = +w.nr.slice(1), { p, tlo, rzeczy } = scena('senat'), ms = w.od + w.ms, l = przebiegiObrad[nr].osoby(ms);
  const za = typeof w.kadr === 'string' && l.find(o => o.imie === w.kadr), [kx, ky, sk] = za ? [za.x, za.y, 2] : Array.isArray(w.kadr) ? w.kadr : [24, 6, 1];
  // Szeroki kadr powoli jedzie w bok; bliski stoi albo idzie za mówcą.
  const sw = W / sk, sh = H / sk, ogr = (v, m) => Math.max(0, Math.min(m, v)), jazda = sk === 1 ? Math.sin(ms / 9000) * 14 : 0, sx = Math.round(ogr((kx + .5) * P - sw / 2 + jazda, p.w * P - sw) * sk) / sk, sy = Math.round(ogr((ky + .5) * P - (sk === 1 ? 92 : 62), p.h * P - sh) * sk) / sk;
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; r(c, CI, 0, 0, W, H); c.setTransform(sk, 0, 0, sk, -sx * sk, -sy * sk); c.drawImage(tlo, 0, 0);
  const [mx, my] = p.mownica, osoby = l.flatMap(o => { const a = wygladyObrad?.[W_BAZIE[o.imie] || o.imie] || ZAPAS[o.imie]; if (!a || o.x * P < sx - 40 || o.x * P > sx + sw + 20 || o.y * P < sy - 40 || o.y * P > sy + sh + 50) return []; const s = o.idzie ? -1 : siedzenie(p, o.x, o.y), wstal = s >= 0 && (w.stoja || w.wstal === o.imie); return [{ ...o, wyglad: a.wyglad, z: (o.y + 1) * P, s: wstal ? -1 : s, w: wstal ? 10 : 0 }]; }).sort((a, b) => a.z - b.z); let i = 0;
  const osoba = o => { const h = postac(o.wyglad, o.k, o.krok), a = Math.round(o.x * P + (P - SZ) / 2), b = Math.round(o.y * P) - podwyzszenie(o.wyglad, 'senat', o.x, o.y, o.s >= 0); if (o.s >= 0) c.drawImage(h, 0, 0, SZ, WY - 4, a, b - (o.s === 3 ? 15 : 14), SZ, WY - 4); else c.drawImage(h, 0, 0, SZ, WY - 2, a, b + P - WY - 2 - o.w, SZ, WY - 2); };
  for (const q of rzeczy) { while (i < osoby.length && osoby[i].z < q.z) osoba(osoby[i++]); if (q.x < sx + sw && q.x + 200 > sx && q.y < sy + sh && q.y + 200 > sy) c.drawImage(q.c, q.x, q.y); } while (i < osoby.length) osoba(osoby[i++]);
  // Oklaski nie wybuchają wszędzie naraz i nie klaszcze każdy.
  if (w.brawa) osoby.forEach(o => { const n = (o.x * 7 + o.y * 13) % 10; if (o.s >= 0 && n < 7 && w.ms > n * 130 && w.ms < w.dl - n * 110) gest(c, 'brawa', (o.x + .5) * P, o.y * P - 15 - (Math.floor(w.ms / 170 + n) % 2), 1); });
}
const obrady = w => OBRADY[+w.nr.slice(1)];
// Plansza tytułowa na tle sali.
function planszaObrad(g, w) {
  malujObrady({ ...w, kadr: [24, 6, 1] }); g.drawImage(senat, 0, 0); r(g, `rgba(23,18,29,${Math.min(.62, w.ms / 1200)})`, 0, 0, W, H); const a = 1 - (1 - Math.min(1, w.ms / 900)) ** 3, b = 210 * a;
  r(g, CZ, W / 2 - b, 104, 2 * b, 46); r(g, ZL, W / 2 - b, 101, 2 * b, 3); r(g, ZL, W / 2 - b, 150, 2 * b, 3); if (herby.korona?.width) g.drawImage(herby.korona, W / 2 - 33, 22, 66, 72);
  if (w.ms > 500) { napis(g, w.plansza[0], W / 2, 128, 25); napis(g, w.plansza[1], W / 2, 176, 17, '#ffe3a0'); } const k = (w.dl - w.ms) / 350; if (k < 1) r(g, `rgba(23,18,29,${1 - k})`, 0, 0, W, H);
}
// Studio: Danusia przy stole, za nią mapa barw Korony i podgląd sali.
function malujStudio(prawy) {
  const c = studio.getContext('2d'); c.imageSmoothingEnabled = false; const q = c.createLinearGradient(0, 0, W, H); q.addColorStop(0, CC); q.addColorStop(1, '#2a1230'); c.fillStyle = q; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? 'rgba(240,198,74,.07)' : 'rgba(255,255,255,.04)'; c.beginPath(); c.moveTo(i * 60 - 200, H); c.lineTo(i * 60 - 60, 0); c.lineTo(i * 60 - 30, 0); c.lineTo(i * 60 - 170, H); c.fill(); }
  r(c, ZL, 248, 38, 208, 120); r(c, CI, 251, 41, 202, 114); if (prawy) c.drawImage(prawy, 251, 41, 202, 114); else if (ostSala) c.drawImage(sala, 251, 41, 202, 114); else if (herby.korona?.width) c.drawImage(herby.korona, 312, 50, 80, 92);
  const n = NPC.find(n => n.imie === 'Danusia'); c.drawImage(postac(n.wyglad, 0, 0), 40, -14, SZ * 5, WY * 5);
  r(c, '#3a1420', 20, 118, 214, 100); r(c, ZL, 16, 114, 222, 5); r(c, '#5a1f30', 26, 126, 202, 40); c.fillStyle = ZL; c.font = `700 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TVKorona', 127, 147);
}
export function odbierzTv(d) { tv = d || null; if (tv?.co === 'senat') { malujSale(tv); ostSala = true; } wStudiu = ''; ost.clear(); }
export const naAntenie = () => tv;
// Wiadomości lecą według zegara serwera, więc wszyscy oglądają to samo. r: { nr, od } nadane przez administratora.
export function ustawEmisje(r, czas) { reczne = r || null; if (czas) roznica = czas - Date.now(); ost.clear(); }
export const czasSerwera = () => Date.now() + roznica;
export const naZywo = () => emisja(czasSerwera(), reczne);
// Goście wywiadów: wygląd i urząd postaci podaje serwer.
let goscie = {}; export const ustawGosci = g => { goscie = g || {}; };
export const gosc = i => { const imie = WYWIADY[i].gosc; return { imie, tytul: 'gość TVKorona', wyglad: { g: 'czlowiek', s: '#f0c8a4', w: '#4a3020', st: 'garnitur', u: '#34486a', d: '#d9b24c' }, ...WYWIADY[i].osoba, ...goscie[imie] }; };
// Kanapa: Danusia po lewej, gość po prawej, za nimi regał i herb.
function malujWywiad(w) {
  const c = studio.getContext('2d'), G = gosc(w.wyw), skok = k => w.kto === k && Math.floor(w.ms / 220) % 2 ? -3 : 0; c.imageSmoothingEnabled = false; r(c, '#3a1a28', 0, 0, W, H); for (let i = 0; i < 12; i++) r(c, i % 2 ? '#46202f' : '#401c2b', i * 40, 0, 40, 176);
  for (const a of [18, 350]) { r(c, '#4a2b17', a, 20, 112, 128); for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) r(c, ['#a3242e', '#34608a', '#4a7a4a', '#c89a3a', '#6d3488'][(i * 3 + j) % 5], a + 5 + i * 8, 26 + j * 31 + i % 3 * 2, 6, 24 - i % 3 * 2); }
  if (herby.korona?.width) c.drawImage(herby.korona, 204, 22, 72, 78); r(c, '#6b4024', 0, 176, W, 94); r(c, '#7d4d2c', 0, 176, W, 4); r(c, '#2f5a4c', 40, 200, 400, 50); r(c, '#c9a24a', 40, 200, 400, 3);
  for (const a of [66, 270]) { r(c, '#7a1a26', a, 112, 144, 84); r(c, '#a3242e', a + 6, 116, 132, 46); r(c, '#8c1f2a', a + 6, 160, 132, 30); r(c, '#5a121c', a, 192, 144, 6); r(c, '#b8384a', a - 8, 130, 18, 64); r(c, '#b8384a', a + 134, 130, 18, 64); }
  const d = NPC.find(n => n.imie === 'Danusia'); c.drawImage(postac(d.wyglad, 2, 0), 0, 0, SZ, WY - 5, 70, 42 + skok('D'), SZ * 4, (WY - 5) * 4); c.drawImage(postac(G.wyglad, 1, 0), 0, 0, SZ, WY - 5, 274, 42 + skok('G'), SZ * 4, (WY - 5) * 4);
  r(c, '#4a2b17', 204, 178, 72, 8); r(c, '#8d5a33', 204, 174, 72, 6); r(c, '#4a2b17', 212, 186, 6, 26); r(c, '#4a2b17', 262, 186, 6, 26); for (const a of [216, 250]) { r(c, '#f6f2ea', a, 164, 12, 11); r(c, '#a3242e', a, 168, 12, 2); }
}
// Rysuje transmisję albo, gdy podano powtórkę { nr, od }, wskazane wydanie Wiadomości.
export function rysujTv(t, p) {
  const cel = p ? powtorka : ekran, w = p ? chwila(p.nr, Date.now() - p.od) : naZywo(); if (t - (ost.get(cel) ?? -999) < (w && w.co !== 'mowa' ? 30 : 90)) return cel; ost.set(cel, t);
  const g = cel.getContext('2d'); let d = p ? null : tv;
  if (w) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (w.co === 'czolowka') { czolowka(g, w.ms, w.belka); return cel; } if (w.co === 'tylowka') { tylowka(g, w.ms); return cel; } if (w.co === 'przerywnik') { przerywnik(g, w.ms, w.belka); return cel; } if (w.co === 'reklama') { reklama(g, w.spot, w.ms); return cel; } if (w.co === 'blok') { planszaReklam(g, w.ms); return cel; }
    if (w.co === 'obrady') {
      if (w.plansza) { planszaObrad(g, w); return cel; } if (w.przerywnik) { przerywnik(g, w.ms, w.przerywnik); return cel; }
      if (w.studio) { malujObrady({ nr: w.nr, od: w.od, ms: w.ms, kadr: [24, 6, 1] }); malujStudio(senat); d = { co: 'studio', tekst: w.tekst, belka: w.belka, wiad: true }; } else { malujObrady(w); d = { plotno: senat, tekst: w.tekst, podpis: w.podpis, podtytul: w.podtytul }; }
      d.temat = obrady(w).temat; d.pasek = obrady(w).pasek;
    } else if (w.co === 'wywiad') { const G = gosc(w.wyw); malujWywiad(w); d = { co: 'studio', tekst: w.tekst || WYWIADY[w.wyw].tytul, podpis: w.plansza ? [w.plansza, `${G.imie}, ${G.tytul}`] : w.kto === 'D' ? ['Danusia', 'TVKorona, studio'] : [G.imie, G.tytul] }; }
    else { d = { co: 'studio', tekst: w.tekst, belka: w.belka, wiad: true }; malujStudio(w.obraz ? ilustracja(w.obraz, w.ms) : null); } wStudiu = 'w';
  } else if (d?.co === 'studio' && wStudiu !== 's') { malujStudio(); wStudiu = 's'; }
  rama(g, t, d, !!p); return cel;
}
// Napisy i pasek są ruchome, reszta obrazu zmienia się tylko z wypowiedzią.
function rama(g, t, tv, powt) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.textBaseline = 'middle'; g.textAlign = 'left';
  if (!tv) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, CC); q.addColorStop(1, CI); g.fillStyle = q; g.fillRect(0, 0, W, H); if (herby.korona?.width) g.drawImage(herby.korona, 192, 34, 96, 102); g.textAlign = 'center'; g.fillStyle = ZL; g.font = `700 34px ${FONT}`; g.fillText('TVKorona', W / 2, 168); g.fillStyle = '#fff'; g.font = `17px ${FONT}`; g.fillText('Za chwilę łączymy się z Senatem Koronnym', W / 2, 200); }
  else {
    g.drawImage(tv.plotno || (tv.co === 'senat' ? sala : studio), 0, 0); const kto = tv.podpis || (tv.wiad ? [tv.belka, 'mówi Danusia'] : tv.co === 'studio' ? ['Danusia', 'TVKorona, studio'] : tv.kto ? [tv.kto.imie, tv.kto.tytul] : null);
    if (kto) {
      g.font = `15px ${FONT}`; const l = tv.tekst ? lam(g, tv.tekst, W - 28, 3) : [], h = l.length ? l.length * 18 + 8 : 0, y = H - 24 - h - 24;
      r(g, CZ, 0, y, W, 24); r(g, ZL, 0, y, 5, 24); g.fillStyle = '#fff'; g.font = `700 15px ${FONT}`; const imie = skroc(g, kto[0], tv.wiad ? 372 : 330); g.fillText(imie, 14, y + 12.5); const x = 24 + g.measureText(imie).width; g.fillStyle = '#ffe3a0'; g.font = `13px ${FONT}`; g.fillText(skroc(g, tv.tekst ? kto[1] : tv.podtytul || 'zabierze głos', W - x - 10), x, y + 13);
      if (h) { r(g, 'rgba(23,18,29,.9)', 0, y + 24, W, h); g.fillStyle = '#fff'; g.font = `15px ${FONT}`; l.forEach((v, i) => g.fillText(v, 14, y + 24 + 13 + i * 18)); }
    }
    if (!powt && Math.floor(t / 700) % 2) r(g, '#ff5a4a', 12, 14, 8, 8); r(g, CZ, 24, 8, powt ? 82 : 70, 20); g.fillStyle = '#fff'; g.font = `700 12px ${FONT}`; g.fillText(powt ? 'POWTÓRKA' : 'NA ŻYWO', 32, 18.5);
  }
  r(g, CI, W - 104, 6, 98, 24); g.fillStyle = ZL; g.font = `700 16px ${FONT}`; g.textAlign = 'center'; g.fillText('TVKorona', W - 55, 18.5); g.textAlign = 'left';
  // Pasek na dole.
  r(g, ZL, 0, H - 24, W, 24); const s = [tv?.temat && `SENAT: ${tv.temat.toUpperCase()}`, ...(tv?.pasek || DANUSIA.pasek)].filter(Boolean).join('   ◆   ') + '   ◆   '; g.font = `700 14px ${FONT}`; g.fillStyle = CI; const w = g.measureText(s).width; for (let x = -(t / 1000 * 38 % w); x < W; x += w) g.fillText(s, x, H - 11.5);
}
export const telebim = (n, x, y) => scena(n).telebimy.some(([a, b, w, h]) => x * P >= a && x * P <= a + w && y * P >= b && y * P <= b + h);
export const przyTelebimie = (n, s) => scena(n).telebimy.some(([a, b, w, h]) => Math.abs((s.x + .5) * P - a - w / 2) < w / 2 + 2 * P && Math.abs((s.y + .5) * P - b - h) < 7 * P);
