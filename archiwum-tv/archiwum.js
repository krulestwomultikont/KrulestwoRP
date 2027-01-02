// Archiwum transmisji TVKorona: osobna strona, która używa silnika symulatora, ale nie łączy się z jego serwerem.
// Nowe nagranie dopisane w obrady.js, wiadomosci.js albo ramowka.js pojawia się tu samo po zbudowaniu strony.
import { rysujTv, ustawObsadeTv, ustawGosci, gosc } from '../public/tv.js';
import { WYDANIA, czesci, chwila, dlugoscWydania } from '../public/wiadomosci.js';
import { WYWIADY } from '../public/ramowka.js';
import { OBRADY } from '../public/obrady.js';
import { wczytajHerby } from '../public/grafika.js';
import { obudz, graWydanie } from '../public/dzwiek.js';
import { lektor, ustawLektora, czytaj, cisza, glosy, naGlosy } from '../public/lektor.js';

const $ = id => document.getElementById(id), el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d); return e; };
const min = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`, dzien = d => new Date(d + 'T12:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });
const DZIALY = [
  ['Obrady Senatu', OBRADY.map((o, i) => ({ nr: 'o' + i, tytul: o.tytul, opis: `Senat Koronny, ${dzien(o.data)}` }))],
  ['Wiadomości', WYDANIA.map((w, i) => ({ nr: i, tytul: w.tytul, opis: 'Wiadomości TVKorona, prowadzi Danusia' }))],
  ['Danusia pyta', WYWIADY.map((w, i) => ({ nr: 'w' + i, tytul: w.tytul, opis: 'Gość: ' + w.gosc }))]
];
const WSZYSTKIE = DZIALY.flatMap(d => d[1]), ob = $('obraz').getContext('2d');
let nr = 'o0', poz = 0, gra = false, ost = 0, zegar = 1e6, odswiez = true, kwestia = null, czytane = null, glos = 1;
try { glos = +(localStorage.getItem('archiwum-glos') ?? 1); } catch { /* tryb prywatny */ }

// Kto mówi w danej części nagrania: [imię, podpis].
function mowca(c) { if (c.co === 'wywiad') { const g = gosc(c.wyw); return c.kto === 'D' ? ['Danusia', 'TVKorona'] : [g.imie, g.tytul]; } return c.mowca && c.podpis ? c.podpis : ['Danusia', 'TVKorona']; }
function rozdzialy() {
  const l = []; for (const c of czesci(nr)) {
    const t = c.rozdzial || (c.co === 'przerywnik' ? c.belka : c.idzie ? c.podpis[0] : null); if (t) l.push([t, c.od]);
  }
  return l.length > 1 ? l : [];
}
function stenogram() {
  let kto = ''; const l = [];
  for (const c of czesci(nr)) { if (!c.tekst) continue; const [i, p] = mowca(c); if (i !== kto) { kto = i; l.push(el('h4', {}, i + ' ', el('small', { textContent: p }))); } const b = el('button', { type: 'button', textContent: c.tekst, onclick: () => skocz(c.od) }); b.dataset.od = c.od; l.push(b); }
  $('stenogram').replaceChildren(...l);
}
function wybierz(n, od = 0, graj = false) {
  const w = WSZYSTKIE.find(w => w.nr + '' === n + '') || WSZYSTKIE[0]; nr = w.nr; kwestia = null; $('tytul').textContent = w.tytul; $('opis').textContent = `${w.opis} · ${min(dlugoscWydania(nr))}`; document.title = w.tytul + ' – Archiwum TVKorona'; $('czas').max = dlugoscWydania(nr) - 1;
  $('rozdzialy').replaceChildren(...rozdzialy().map(([t, o]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => skocz(o) }); b.dataset.od = o; return b; })); stenogram();
  document.querySelectorAll('#lista button').forEach(b => b.setAttribute('aria-current', b.dataset.nr === nr + '')); try { history.replaceState(null, '', '#' + nr); } catch { /* plik lokalny */ }
  skocz(od); ustawGranie(graj);
}
function skocz(ms) { poz = Math.max(0, Math.min(dlugoscWydania(nr) - 1, ms)); odswiez = true; czytane = null; cisza(); graWydanie(null, 0); $('start').hidden = gra || poz > 400; }
function ustawGranie(v) { gra = v; if (v) { obudz(); if (poz >= dlugoscWydania(nr) - 300) skocz(0); } else { cisza(); czytane = null; graWydanie(null, 0); } $('graj').textContent = v ? 'Pauza' : 'Odtwórz'; $('start').hidden = v || poz > 400; }
function klatka(t) {
  requestAnimationFrame(klatka); const dt = Math.min(1000, t - ost); ost = t;
  if (gra) { poz += dt; zegar += dt; if (poz >= dlugoscWydania(nr)) { poz = dlugoscWydania(nr) - 1; ustawGranie(false); } }
  if (gra || odswiez) {
    if (odswiez) { zegar += 200; odswiez = false; } ob.drawImage(rysujTv(zegar, { nr, od: Date.now() - poz }), 0, 0);
    if (document.activeElement !== $('czas') || gra) $('czas').value = poz; $('czas').setAttribute('aria-valuetext', min(poz)); $('zegar').textContent = `${min(poz)} / ${min(dlugoscWydania(nr))}`;
  }
  const c = chwila(nr, poz); if (!c) return;
  if (gra) { graWydanie({ ...c, zrodlo: 'a' }, glos); if (c.tekst && czytane !== c.klucz) { czytane = c.klucz; if (c.ms < 1500) czytaj({ imie: mowca(c)[0], tekst: c.tekst, dl: c.dl - c.ms, v: glos }); } }
  if (kwestia !== c.od) { kwestia = c.od; $('stenogram').querySelectorAll('button').forEach(b => b.setAttribute('aria-current', +b.dataset.od === c.od)); const r = [...$('rozdzialy').children], a = r.findLast(b => +b.dataset.od <= c.od); r.forEach(b => b.setAttribute('aria-current', b === a)); }
}
function lista() {
  $('lista').replaceChildren(...DZIALY.flatMap(([n, l]) => [el('h3', { textContent: n }), ...l.map(w => { const b = el('button', { type: 'button', onclick: () => { wybierz(w.nr, 0, true); $('ekran').scrollIntoView({ block: 'nearest' }); } }, el('canvas', { width: 240, height: 135 }), el('span', {}, w.tytul, el('small', { textContent: `${w.opis} · ${min(dlugoscWydania(w.nr))}` }))); b.dataset.nr = w.nr; return b; })]));
}
// Miniatury powstają po jednej, żeby nie opóźniać startu strony.
function miniatury(i = 0) {
  const w = WSZYSTKIE[i]; if (!w) { odswiez = true; return; } const l = czesci(w.nr), c = l.find(c => c.kadr && c.mowca && c.tekst && c.podpis?.[1].startsWith('Premier')) || l.filter(c => c.tekst)[1];
  zegar += 200; $('lista').querySelectorAll('canvas')[i].getContext('2d').drawImage(rysujTv(zegar, { nr: w.nr, od: Date.now() - c.od - 900 }), 0, 0, 240, 135); odswiez = true; setTimeout(miniatury, 30, i + 1);
}
const przelacz = () => ustawGranie(!gra);
$('graj').onclick = $('start').onclick = $('obraz').onclick = przelacz; $('czas').oninput = e => skocz(+e.target.value);
$('glosnosc').value = glos; $('glosnosc').oninput = e => { glos = +e.target.value; try { localStorage.setItem('archiwum-glos', glos); } catch { /* tryb prywatny */ } };
$('calosc').hidden = !document.fullscreenEnabled; $('calosc').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('ekran').requestFullscreen();
$('lektor').checked = lektor.wl; $('lektor').onchange = e => { ustawLektora({ wl: e.target.checked }); czytane = null; }; const maGlosy = () => { $('lektorL').hidden = !glosy().length; }; maGlosy(); naGlosy(maGlosy);
addEventListener('keydown', e => { if (e.target.closest?.('button, input, summary') || e.ctrlKey || e.altKey || e.metaKey) return; if (e.key === ' ') { e.preventDefault(); przelacz(); } if (e.key === 'ArrowLeft') skocz(poz - 10000); if (e.key === 'ArrowRight') skocz(poz + 10000); });
document.addEventListener('visibilitychange', () => { if (document.hidden && gra) ustawGranie(false); }); addEventListener('hashchange', () => wybierz(location.hash.slice(1)));

const osoby = await fetch('osoby.json').then(r => r.json()); ustawObsadeTv(osoby); ustawGosci(osoby); await wczytajHerby();
lista(); wybierz(location.hash.slice(1)); requestAnimationFrame(t => { ost = t; klatka(t); }); miniatury();
