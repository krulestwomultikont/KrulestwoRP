// Kino „Korona”: wspólny seans na ekranie w sali i duże okno filmu. Silnik filmu (katalog film) wczytuje się dopiero w sali.
import { CZASY } from './film/czasy.js';
import { CZESCI } from './film/scenariusz.js';
export const SALA = 'kinosala';
export const dlugosc = c => CZASY[c].dl * 1000;
const $ = id => document.getElementById(id), KL = 'kino', opcje = (() => { try { return { glos: .8, napisy: true, ...JSON.parse(localStorage.getItem(KL)) }; } catch { return { glos: .8, napisy: true }; } })();
const zapisz = () => { try { localStorage.setItem(KL, JSON.stringify(opcje)); } catch { /* tryb prywatny */ } };
let F = null, laduje = null, seans = null, zegar = Date.now, sam = null, tuSala = false, ostKl = '', wynik = null, wyslij = () => {}, naCiszej = () => {}, prawo = () => false, stanK = '';
const zdjecia = [];
export const obraz = Object.assign(document.createElement('canvas'), { width: 640, height: 268 });
const og = obraz.getContext('2d');
function wczytaj() { return laduje ||= Promise.all([import('./film/sceny.js'), import('./film/plotno.js')]).then(([s, p]) => { F = { rysuj: s.rysujFilm, dane: new ImageData(new Uint8ClampedArray(p.klatka.buffer), 640, 268) }; for (const [c, t] of [[0, 173.4], [1, 176.6]]) { s.rysujFilm(c, t); const z = Object.assign(document.createElement('canvas'), { width: 640, height: 268 }); z.getContext('2d').putImageData(F.dane, 0, 0); zdjecia[c] = z; } plakaty(); }).catch(() => { laduje = null; }); }

// --- Dźwięk: jedno nagranie na część, muzyka razem z dialogami --------------------------------------------------
const nagrania = [], dz = new Audio(); dz.preload = 'auto'; let dzC = -1, dzBlad = false, dzBrak = false, ponow = 0, ostProba = 0;
// Wersja „-lokalna” zawiera nagranie wstawione przez administratora i istnieje tylko na jego komputerze.
const pobierz = n => fetch(`film/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); });
const nagranie = c => nagrania[c] ||= pobierz(CZESCI[c].sceny.some(s => s.nagranie) ? CZESCI[c].plik + '-lokalna' : CZESCI[c].plik).catch(() => pobierz(CZESCI[c].plik)).then(b => URL.createObjectURL(b)).catch(() => { nagrania[c] = null; return null; });
async function ustawDzwiek(c) { if (dzC === c || performance.now() < ponow) return; dzC = c; dz.pause(); dz.removeAttribute('src'); const u = await nagranie(c); if (dzC !== c) return; dzBrak = !u; if (u) dz.src = u; else { dzC = -1; ponow = performance.now() + 5000; } }
function graj(c, t, gra, v) {
  ustawDzwiek(c); dz.volume = Math.max(0, Math.min(1, v)); if (!dz.src || dz.readyState < 1) return null;
  if (!gra) { if (!dz.paused) dz.pause(); if (Math.abs(dz.currentTime - t) > .05) dz.currentTime = t; return null; }
  if (Math.abs(dz.currentTime - t) > .35 && !dz.seeking) dz.currentTime = Math.min(t, (dz.duration || 1e9) - .05);
  if (dz.paused && !dz.ended && performance.now() - ostProba > 700) { ostProba = performance.now(); dz.play().then(() => dzBlad = false, () => dzBlad = true); }
  return dz.paused || dz.seeking ? null : dz.currentTime;
}

// --- Stan ---------------------------------------------------------------------------------------------------------
export function podlacz(o) { ({ zegar, wyslij, naCiszej, prawo } = { zegar, wyslij, naCiszej, prawo, ...o }); }
export function ustawKino(pokoj, k) { tuSala = pokoj === SALA; if (k !== undefined) seans = tuSala ? k : null; if (!tuSala) { seans = null; if (otwarte()) zamknij(); } else wczytaj(); stanK = ''; }
export const otwarte = () => !$('film').hidden;
const wspolny = () => { if (!seans) return null; const t = (zegar() - seans.od) / 1000; return t < CZASY[seans.czesc].dl ? { c: seans.czesc, t: Math.max(0, t), gra: t > 0, kto: seans.kto } : null; };
const prywatny = () => { if (!sam) return null; const t = sam.pauza ? sam.t : sam.t + (performance.now() - sam.od) / 1000; if (t >= CZASY[sam.c].dl) { sam = null; stanK = ''; return null; } return { c: sam.c, t, gra: !sam.pauza }; };
export const trwa = () => !!(wspolny() || sam);
export function otworz() { if (!tuSala) return; $('film').hidden = false; wczytaj(); naCiszej(true); stanK = ''; $('filmZamknij').focus({ preventScroll: true }); }
export function zamknij() { sam = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('film').hidden = true; naCiszej(false); stanK = ''; $('gra').focus(); }
function pusc(c) { sam = { c, t: 0, od: performance.now(), pauza: false }; stanK = ''; }
function przestaw(t) { if (!sam) return; sam.t = Math.max(0, Math.min(CZASY[sam.c].dl - .5, t)); sam.od = performance.now(); }
function pauza() { const p = prywatny(); if (!p) return; sam.t = p.t; sam.od = performance.now(); sam.pauza = !sam.pauza; stanK = ''; }

// --- Obraz ----------------------------------------------------------------------------------------------------------
// Klatki liczone są 30 razy na sekundę; ta sama klatka trafia na ekran w sali i do okna.
function maluj(s) { const k = s.c + ':' + Math.floor(s.t * 30); if (k === ostKl || !F) return; ostKl = k; wynik = F.rysuj(s.c, s.t); og.putImageData(F.dane, 0, 0); }
// Najpierw całkowita wielokrotność z ostrymi pikselami, potem wygładzenie do wielkości okna.
const duzy = document.createElement('canvas'), dg = duzy.getContext('2d');
function powieksz(g, x, y, w, h) {
  const n = Math.min(4, Math.ceil(w / 640 - .02)); if (Math.abs(w / 640 - n) < .02) { g.imageSmoothingEnabled = false; return g.drawImage(obraz, x, y, w, h); }
  if (duzy.width !== 640 * n) { duzy.width = 640 * n; duzy.height = 268 * n; } dg.imageSmoothingEnabled = false; dg.drawImage(obraz, 0, 0, duzy.width, duzy.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(duzy, x, y, w, h);
}
// Napisy w pełnej rozdzielczości: x, y to róg obrazu, w jego szerokość.
const LOGA = { artrup: Object.assign(new Image(), { src: 'film/artrup.png' }) };
function napisy(g, x, y, w, h) {
  if (!wynik) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const n of wynik.napisy) { if (!(n.a > 0)) continue; const lg = n.obraz && LOGA[n.obraz]; if (lg?.naturalWidth) { const s = n.szer * w, v = s * lg.naturalHeight / lg.naturalWidth; g.save(); g.globalAlpha = Math.min(1, n.a); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(lg, x + n.x * w - s / 2, y + n.y * h - v / 2, s, v); g.restore(); continue; } let f = n.roz * h; g.globalAlpha = Math.min(1, n.a); const ust = () => { g.font = `${n.tytul || n.rozstrzel ? 900 : 700} ${f}px "Trebuchet MS", sans-serif`; try { g.letterSpacing = (n.rozstrzel || 0) * f + 'px'; } catch { /* starsza przeglądarka */ } }; ust(); const sz = g.measureText(n.tekst).width; if (sz > w * .92) { f *= w * .92 / sz; ust(); }
    const X = x + (n.x + (n.dx || 0)) * w + (n.rozstrzel || 0) * f / 2, Y = y + n.y * h; g.lineWidth = f * .1; g.strokeStyle = 'rgba(8,4,12,.75)'; g.strokeText(n.tekst, X, Y + f * .04); if (n.tytul) { const q = g.createLinearGradient(0, Y - f / 2, 0, Y + f / 2); for (const [a, b] of [[0, '#fffbe0'], [.45, '#f0c64a'], [.5, '#a8701c'], [1, '#ffe7a8']]) q.addColorStop(a, b); g.fillStyle = q; } else g.fillStyle = n.kolor; g.fillText(n.tekst, X, Y);
    // Gwałtowne skreślenie części napisu dwoma pociągnięciami: [co, ile pierwszego, ile drugiego].
    if (n.skresl) { const [co, a, b] = n.skresl, cale = g.measureText(n.tekst).width, d = g.measureText(co).width, p = X + cale / 2 - d - f * .15, k = p + d + f * .2; g.lineCap = 'round'; g.lineWidth = f * .15; g.strokeStyle = '#e01c1c'; for (const [q, y0, y1] of [[a, .2, -.12], [b, -.22, .24]]) if (q > 0) { g.beginPath(); g.moveTo(p, Y + y0 * f); g.lineTo(p + (k - p) * q, Y + (y0 + (y1 - y0) * q) * f); g.stroke(); } } }
  g.globalAlpha = 1; try { g.letterSpacing = '0px'; } catch { /* jw. */ }
}
const IMIONA = { P: ['Puchacz', '#a8dcff'], T: ['Tygrys', '#ffb870'], A: ['Artrup', '#ffe08a'], H: ['Herszt', '#e0b090'], N: ['Naratus', '#9aeaff'], D: ['Władca demonów', '#ff8ac0'], HA: ['Hanna', '#a8f0d8'], B: ['Bolszewicki', '#ff9a8a'], M: ['Arcymag', '#d8a8ff'], K: ['Dowódca kosmitów', '#8affe8'], S: ['Strix-aluco', '#ff8070'], M2: ['Czarny Mag', '#d8a8ff'], F: ['Stary felork', '#e8c89a'] };
function lam(g, t, max) { const l = []; let w = ''; for (const s of t.split(' ')) { if (w && g.measureText(w + ' ' + s).width > max) { l.push(w); w = s; } else w = w ? w + ' ' + s : s; } return [...l, w]; }

// Wołane w każdej klatce gry. Zwraca true, gdy okno filmu zasłania widok i pomieszczenia nie trzeba rysować.
export function klatkaKina(pokojWidoczny) {
  if (!tuSala || !pokojWidoczny) { if (!dz.paused) dz.pause(); return false; }
  const okno = otwarte(), s = okno && prywatny() || wspolny();
  if (s) { const a = graj(s.c, s.t, s.gra, opcje.glos * (okno ? 1 : .55)); if (a !== null && Math.abs(a - s.t) < .3) s.t = a; maluj(s); } else { if (!dz.paused) dz.pause(); ostKl = ''; wynik = null; }
  if (!okno) return false; const k = [s ? (sam ? 's' : 'w') + s.c : '', sam?.pauza, seans?.od, prawo(seans)].join(); if (k !== stanK) { stanK = k; panel(s); }
  if (s) { const cv = $('filmObraz'), dpr = devicePixelRatio || 1, W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'), w = Math.min(W, H * 640 / 268), h = w * 268 / 640, x = (W - w) / 2, wolne = H - h, y = Math.max(0, Math.min(wolne / 2, wolne - Math.min(110 * dpr, wolne))); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); powieksz(g, x, y, w, h); if (!F) { g.fillStyle = '#d9c8a8'; g.textAlign = 'center'; g.font = `${16 * dpr}px "Trebuchet MS", sans-serif`; g.fillText('Wczytywanie filmu…', W / 2, H / 2); } napisy(g, x, y, w, h);
    const q = opcje.napisy && wynik?.kwestia; if (q) { const [im, kol] = IMIONA[q.kto], f = Math.max(14 * dpr, Math.min(30 * dpr, w * .024)); g.font = `600 ${f}px "Trebuchet MS", sans-serif`; const l = lam(g, `${im}: ${q.tekst}`, Math.min(W * .94, w * .86)), wys = l.length * f * 1.3, pod = H - y - h, b = pod > wys + f * .6 ? y + h + (pod - wys) / 2 : H - wys - f * .5; g.lineWidth = f * .28; g.strokeStyle = 'rgba(0,0,0,.92)'; g.lineJoin = 'round'; g.textAlign = 'left';
      l.forEach((v, i) => { const Y = b + f * 1.3 * (i + .5); let X = (W - g.measureText(v).width) / 2; g.strokeText(v, X, Y); if (!i) { g.fillStyle = kol; g.fillText(im + ':', X, Y); const p = g.measureText(im + ':').width; g.fillStyle = '#fff'; g.fillText(v.slice(im.length + 1), X + p, Y); } else { g.fillStyle = '#fff'; g.fillText(v, X, Y); } }); }
    if (dzBlad || dzBrak) { const f = 14 * dpr; g.font = `600 ${f}px "Trebuchet MS", sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ffe7a8'; g.fillText(dzBrak ? 'Nie udało się wczytać dźwięku, ponawiam próbę' : 'Kliknij obraz, aby włączyć dźwięk', W / 2, 20 * dpr); }
    const cz = $('filmCzas'); if (!cz.matches(':active')) cz.value = s.t; $('filmMin').textContent = `${min(s.t)} / ${min(CZASY[s.c].dl)}`; }
  return true;
}
const min = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
// Ekran na ścianie sali. Między seansami wisi na nim zapowiedź.
export function ekranWSali(c, [x, y, w, h], t) {
  const s = wspolny(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (s || sam) c.drawImage(obraz, x, y, w, h); else { const n = Math.floor(t / 6000) % 2, z = zdjecia[n]; c.fillStyle = '#0a0810'; c.fillRect(x, y, w, h); if (z) c.drawImage(z, x, y, w, h); c.fillStyle = 'rgba(8,4,14,.45)'; c.fillRect(x, y, w, h); wynik = { napisy: [{ tekst: 'PUCHACZ POTĘŻNY', x: .5, y: .4, roz: .17, a: 1, rozstrzel: .08, tytul: 1 }, { tekst: `Część ${n ? 'druga' : 'pierwsza'}: ${CZESCI[n].tytul}`, x: .5, y: .62, roz: .075, a: 1, kolor: '#ffe7a8' }] }; }
  c.save(); napisy(c, x, y, w, h); c.restore(); if (!s && !sam) wynik = null; c.imageSmoothingEnabled = false;
}
export const wTrakcie = () => !!wspolny();

// --- Okno ---------------------------------------------------------------------------------------------------------------
const el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d.filter(Boolean)); return e; };
function plakaty() { document.querySelectorAll('#filmWybor canvas').forEach((k, i) => { if (zdjecia[i]) k.getContext('2d').drawImage(zdjecia[i], 0, 0); }); }
function panel(s) {
  $('filmWybor').hidden = !!s; $('filmObraz').hidden = !s; $('filmPauza').hidden = $('filmCzas').hidden = !sam; $('filmMin').hidden = !s; $('filmPauza').textContent = sam?.pauza ? 'Wznów' : 'Pauza'; $('filmWroc').hidden = !sam; $('filmWroc').textContent = wspolny() ? 'Wróć do seansu' : 'Wybór filmu'; $('filmPoczatek').hidden = !s || !!sam; $('filmStop').hidden = !s || !!sam || !prawo(seans);
  if (s) { $('filmCzas').max = CZASY[s.c].dl; $('filmNazwa').textContent = `Część ${s.c ? 'druga' : 'pierwsza'}: ${CZESCI[s.c].tytul}`; return; }
  $('filmNazwa').textContent = 'Kino „Korona”: repertuar';
  if (!$('filmWybor').childElementCount) { $('filmWybor').append(...CZESCI.map((c, i) => el('section', {}, el('canvas', { width: 640, height: 268 }), el('h3', { textContent: `Puchacz Potężny, część ${i ? 'druga' : 'pierwsza'}` }), el('p', { textContent: `„${c.tytul}”, ${Math.round(CZASY[i].dl / 60)} min` }), el('div', { className: 'wiersz' }, el('button', { type: 'button', className: 'mocny', textContent: 'Rozpocznij seans', title: 'Film zobaczą wszyscy na sali', onclick: () => wyslij({ t: 'kino', czesc: i }) }), el('button', { type: 'button', textContent: 'Oglądaj tylko u siebie', title: 'Z pauzą i przewijaniem', onclick: () => pusc(i) }))))); plakaty(); }
}
$('filmZamknij').onclick = zamknij; $('filmPauza').onclick = pauza; $('filmWroc').onclick = () => { sam = null; stanK = ''; }; $('filmPoczatek').onclick = () => { const s = wspolny(); if (s) pusc(s.c); }; $('filmStop').onclick = () => wyslij({ t: 'kino', czesc: null });
$('filmCzas').oninput = () => przestaw(+$('filmCzas').value); $('filmGlos').value = opcje.glos * 100; $('filmGlos').oninput = () => { opcje.glos = $('filmGlos').value / 100; zapisz(); }; $('filmNapisy').checked = opcje.napisy; $('filmNapisy').onchange = () => { opcje.napisy = $('filmNapisy').checked; zapisz(); };
$('filmPelny').hidden = !document.documentElement.requestFullscreen; $('filmPelny').onclick = () => document.fullscreenElement ? document.exitFullscreen() : $('film').requestFullscreen().catch(() => {}); $('filmObraz').onclick = () => { if (dzBlad) dz.play().then(() => dzBlad = false, () => {}); else if (sam) pauza(); };
let bezruch; $('film').addEventListener('pointermove', () => { $('film').classList.remove('spokoj'); clearTimeout(bezruch); bezruch = setTimeout(() => $('film').classList.add('spokoj'), 2500); });
// Klawisze w oknie filmu. Zwraca true, gdy klawisz został obsłużony.
export function klawisz(e) {
  if (!otwarte()) return false; if (e.key === 'Escape' || e.code === 'KeyE') { if (!document.fullscreenElement) zamknij(); }
  else if (sam && e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); pauza(); } else if (sam && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.tagName !== 'INPUT') { e.preventDefault(); przestaw(prywatny().t + (e.key === 'ArrowLeft' ? -10 : 10)); } else if (e.code === 'KeyF' && e.target.tagName !== 'INPUT') $('filmPelny').click();
  return true;
}
