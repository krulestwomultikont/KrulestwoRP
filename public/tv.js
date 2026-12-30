// Transmisja TVKorona: obraz z sali Senatu i ze studia, pokazywany na telebimach i w dużym oknie.
import { P, SZ, WY, scena, postac, podwyzszenie, herby } from './grafika.js';
import { siedzenie } from './mapy.js';
import { NPC } from './npc.js';
import { DANUSIA } from './sceny.js';
import { emisja, chwila } from './wiadomosci.js';
import { ilustracja, czolowka, tylowka, przerywnik } from './wydanie.js';

const W = 480, H = 270, CZ = '#a3242e', CC = '#6e1520', ZL = '#f0c64a', CI = '#17121d';
const plotno = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const ekran = plotno(W, H);
const powtorka = plotno(W, H), sala = plotno(W, H), studio = plotno(W, H);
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
export const naZywo = () => emisja(Date.now() + roznica, reczne);
// Rysuje transmisję albo, gdy podano powtórkę { nr, od }, wskazane wydanie Wiadomości.
export function rysujTv(t, p) {
  const cel = p ? powtorka : ekran, w = p ? chwila(p.nr, Date.now() - p.od) : naZywo(); if (t - (ost.get(cel) ?? -999) < (w && w.co !== 'mowa' ? 30 : 90)) return cel; ost.set(cel, t);
  const g = cel.getContext('2d'); let d = p ? null : tv;
  if (w) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (w.co === 'czolowka') { czolowka(g, w.ms, w.belka); return cel; } if (w.co === 'tylowka') { tylowka(g, w.ms); return cel; } if (w.co === 'przerywnik') { przerywnik(g, w.ms, w.belka); return cel; }
    d = { co: 'studio', tekst: w.tekst, belka: w.belka, wiad: true }; malujStudio(w.obraz ? ilustracja(w.obraz, w.ms) : null); wStudiu = 'w';
  } else if (d?.co === 'studio' && wStudiu !== 's') { malujStudio(); wStudiu = 's'; }
  rama(g, t, d, !!p); return cel;
}
// Napisy i pasek są ruchome, reszta obrazu zmienia się tylko z wypowiedzią.
function rama(g, t, tv, powt) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.textBaseline = 'middle'; g.textAlign = 'left';
  if (!tv) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, CC); q.addColorStop(1, CI); g.fillStyle = q; g.fillRect(0, 0, W, H); if (herby.korona?.width) g.drawImage(herby.korona, 192, 34, 96, 102); g.textAlign = 'center'; g.fillStyle = ZL; g.font = `700 34px ${FONT}`; g.fillText('TVKorona', W / 2, 168); g.fillStyle = '#fff'; g.font = `17px ${FONT}`; g.fillText('Za chwilę łączymy się z Senatem Koronnym', W / 2, 200); }
  else {
    g.drawImage(tv.co === 'senat' ? sala : studio, 0, 0); const kto = tv.wiad ? [tv.belka, 'mówi Danusia'] : tv.co === 'studio' ? ['Danusia', 'TVKorona, studio'] : tv.kto ? [tv.kto.imie, tv.kto.tytul] : null;
    if (kto) {
      g.font = `15px ${FONT}`; const l = tv.tekst ? lam(g, tv.tekst, W - 28, 3) : [], h = l.length ? l.length * 18 + 8 : 0, y = H - 24 - h - 24;
      r(g, CZ, 0, y, W, 24); r(g, ZL, 0, y, 5, 24); g.fillStyle = '#fff'; g.font = `700 15px ${FONT}`; const imie = skroc(g, kto[0], tv.wiad ? 372 : 330); g.fillText(imie, 14, y + 12.5); const x = 24 + g.measureText(imie).width; g.fillStyle = '#ffe3a0'; g.font = `13px ${FONT}`; g.fillText(skroc(g, tv.tekst ? kto[1] : 'zabierze głos', W - x - 10), x, y + 13);
      if (h) { r(g, 'rgba(23,18,29,.9)', 0, y + 24, W, h); g.fillStyle = '#fff'; g.font = `15px ${FONT}`; l.forEach((v, i) => g.fillText(v, 14, y + 24 + 13 + i * 18)); }
    }
    if (!powt && Math.floor(t / 700) % 2) r(g, '#ff5a4a', 12, 14, 8, 8); r(g, CZ, 24, 8, powt ? 82 : 70, 20); g.fillStyle = '#fff'; g.font = `700 12px ${FONT}`; g.fillText(powt ? 'POWTÓRKA' : 'NA ŻYWO', 32, 18.5);
  }
  r(g, CI, W - 104, 6, 98, 24); g.fillStyle = ZL; g.font = `700 16px ${FONT}`; g.textAlign = 'center'; g.fillText('TVKorona', W - 55, 18.5); g.textAlign = 'left';
  // Pasek na dole.
  r(g, ZL, 0, H - 24, W, 24); const s = [tv?.temat && `SENAT: ${tv.temat.toUpperCase()}`, ...DANUSIA.pasek].filter(Boolean).join('   ◆   ') + '   ◆   '; g.font = `700 14px ${FONT}`; g.fillStyle = CI; const w = g.measureText(s).width; for (let x = -(t / 1000 * 38 % w); x < W; x += w) g.fillText(s, x, H - 11.5);
}
export const telebim = (n, x, y) => scena(n).telebimy.some(([a, b, w, h]) => x * P >= a && x * P <= a + w && y * P >= b && y * P <= b + h);
export const przyTelebimie = (n, s) => scena(n).telebimy.some(([a, b, w, h]) => Math.abs((s.x + .5) * P - a - w / 2) < w / 2 + 2 * P && Math.abs((s.y + .5) * P - b - h) < 7 * P);
