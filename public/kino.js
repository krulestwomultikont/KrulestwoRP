// Kino „Korona”: wspólny seans na ekranie w sali i duże okno filmu. Silnik filmu (katalog film) wczytuje się dopiero w sali.
import { FILMY } from './film/filmy.js';
export const SALA = 'kinosala';
export const dlugosc = c => FILMY[c].dl * 1000;
const $ = id => document.getElementById(id), KL = 'kino', opcje = (() => { try { return { glos: .8, napisy: true, ...JSON.parse(localStorage.getItem(KL)) }; } catch { return { glos: .8, napisy: true }; } })();
const zapisz = () => { try { localStorage.setItem(KL, JSON.stringify(opcje)); } catch { /* tryb prywatny */ } };
let F = null, laduje = null, seans = null, zegar = Date.now, sam = null, tuSala = false, ostKl = '', wynik = null, wyslij = () => {}, naCiszej = () => {}, prawo = () => false, stanK = '';
const zdjecia = [];
// Obraz ma trzykrotność punktów filmu, żeby ruch kamery był płynny. Całe okno filmu (640 na 268 punktów) liczy silnik trylogii.
const LICZ = ['pierwsza', 'druga', 'trzecia'], PLAKAT = [[14, .938], [4, .548], [20, .78]];
export const obraz = Object.assign(document.createElement('canvas'), { width: 1920, height: 804 });
const og = obraz.getContext('2d'), maly = Object.assign(document.createElement('canvas'), { width: 640, height: 268 }), mg = maly.getContext('2d'), znak = Object.assign(new Image(), { src: 'film/znak.png' });
function wczytaj() {
  return laduje ||= Promise.all([import('./film/film.js'), import('./film/plotno.js'), ...FILMY.map((_, i) => Promise.all([import(`./film/czesc${i + 1}.js`), fetch(`film/film${i + 1}.json`).then(r => { if (!r.ok) throw 0; return r.json(); })]))]).then(([{ film }, p, ...cz]) => {
    F = { dane: new ImageData(new Uint8ClampedArray(p.klatka.buffer), 640, 268), czesci: cz.map(([m, d]) => film(m, d.tx, d.gl)) };
    F.czesci.forEach((f, c) => { const q = f.sceny.find(x => x.nr === String(PLAKAT[c][0])), t = q.od + q.dl * PLAKAT[c][1], k = Object.assign(document.createElement('canvas'), { width: 640, height: 268 }); klatkaFilmu(f, t); k.getContext('2d').drawImage(obraz, 0, 0, 640, 268); zdjecia[c] = k; }); ostKl = ''; plakaty();
  }).catch(e => { console.error('Kino:', e); laduje = null; });
}
const ktore = (f, t) => { let a = 0, b = f.pl.length - 1; while (a < b) { const c = a + b + 1 >> 1; if (f.pl[c].od <= t + 1e-6) a = c; else b = c - 1; } return a; };
function kadr(f, nr, u) { f.rysuj(nr, u); mg.putImageData(F.dane, 0, 0); const [z, dx, dy] = f.kamera(nr, u), w = 640 / z, h = 268 / z, o = (x, max) => Math.max(0, Math.min(max, x)); og.imageSmoothingEnabled = false; og.drawImage(maly, o((640 - w) / 2 + dx, 640 - w), o((268 - h) / 2 + dy, 268 - h), w, h, 0, 0, 1920, 804); }
function klatkaFilmu(f, t) { const nr = ktore(f, t), p = f.pl[nr], u = Math.max(0, Math.floor((t - p.od) * f.FPS + 1e-3) / f.FPS), m = f.przenik(nr, u); og.globalAlpha = 1; if (m < 1 && nr) { kadr(f, nr - 1, f.pl[nr - 1].dl + u); og.globalAlpha = m; } kadr(f, nr, u); og.globalAlpha = 1; }

// --- Dźwięk: jedno nagranie na część, muzyka razem z dialogami --------------------------------------------------
const nagrania = [], dz = new Audio(); dz.preload = 'auto'; let dzC = -1, dzBlad = false, dzBrak = false, ponow = 0, ostProba = 0;
const pobierz = n => fetch(`film/film${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); });
const nagranie = c => nagrania[c] ||= pobierz(c + 1).then(b => URL.createObjectURL(b)).catch(() => { nagrania[c] = null; return null; });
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
const wspolny = () => { if (!seans) return null; const t = (zegar() - seans.od) / 1000; return t < FILMY[seans.czesc].dl ? { c: seans.czesc, t: Math.max(0, t), gra: t > 0, kto: seans.kto } : null; };
const prywatny = () => { if (!sam) return null; const t = sam.pauza ? sam.t : sam.t + (performance.now() - sam.od) / 1000; if (t >= FILMY[sam.c].dl) { sam = null; stanK = ''; return null; } return { c: sam.c, t, gra: !sam.pauza }; };
export const trwa = () => !!(wspolny() || sam);
export function otworz() { if (!tuSala) return; $('film').hidden = false; wczytaj(); naCiszej(true); stanK = ''; $('filmZamknij').focus({ preventScroll: true }); }
export function zamknij() { sam = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('film').hidden = true; naCiszej(false); stanK = ''; $('gra').focus(); }
function pusc(c) { sam = { c, t: 0, od: performance.now(), pauza: false }; stanK = ''; }
function przestaw(t) { if (!sam) return; sam.t = Math.max(0, Math.min(FILMY[sam.c].dl - .5, t)); sam.od = performance.now(); }
function pauza() { const p = prywatny(); if (!p) return; sam.t = p.t; sam.od = performance.now(); sam.pauza = !sam.pauza; stanK = ''; }

// --- Obraz ----------------------------------------------------------------------------------------------------------
// Film ma 24 klatki na sekundę; ta sama klatka trafia na ekran w sali i do okna.
function maluj(s) { if (!F) return; const f = F.czesci[s.c], k = s.c + ':' + Math.floor(s.t * f.FPS); if (k !== ostKl) { ostKl = k; klatkaFilmu(f, s.t); } wynik = { f, t: s.t }; }
function powieksz(g, x, y, w, h) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(obraz, x, y, w, h); }
// Napisy tytułowe i znak wytwórni w pełnej rozdzielczości: x, y to róg obrazu, w jego szerokość.
function zloty(g, tekst, X, Y, f, a, kursywa) { g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${kursywa ? 'italic 700' : 700} ${f}px ${kursywa ? 'Georgia' : '"Palatino Linotype", Georgia'}, serif`; try { g.letterSpacing = f * .03 + 'px'; } catch { /* starsza przeglądarka */ } g.shadowColor = '#181008'; g.shadowBlur = f * .14; g.shadowOffsetY = f * .04; g.fillStyle = kursywa ? '#c8d8e8' : '#ffe7a8'; g.fillText(tekst, X, Y); }
function napisy(g, x, y, w, h) {
  if (!wynik) return; const { f, t } = wynik, L = f.logo; g.save();
  if (L && t >= L.od && t < L.do && znak.naturalWidth) { const a = Math.min(1, (t - L.od) / L.wej, (L.do - .1 - t) / (L.wyj - .1)); if (a > 0) { const s = h * 480 / 804, q = s * znak.naturalWidth / znak.naturalHeight; g.globalAlpha = a; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(znak, x + (w - q) / 2, y + h * 110 / 804, q, s); } }
  for (const n of f.napisy) { if (!n.tytul || t < n.od || t >= n.do) continue; const a = Math.max(0, Math.min(1, (t - n.od) / .5, (n.do - t) / .5));
    if (!n.kres) { g.save(); zloty(g, n.tytul, x + n.x * w, y + n.y * h, n.r / 1.3 / 1920 * w, a, n.kursywa); g.restore(); continue; }
    // Cięcie przekreślające tytuł: wąski romb rosnący od lewej.
    const [x1, y1, x2, y2, gr, kol] = n.kres, r = Math.min(1, (t - n.od) / .1), X = x + x1 * w, Y = y + y1 * h, dx = (x2 - x1) * w * r, dy = (y2 - y1) * h * r, l = Math.hypot(dx, dy) || 1, q = gr / 960 * w / 2, nx = -dy / l * q, ny = dx / l * q; g.globalAlpha = Math.min(1, (n.do - t) / .5); g.fillStyle = '#' + kol; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + dx / 2 + nx, Y + dy / 2 + ny); g.lineTo(X + dx, Y + dy); g.lineTo(X + dx / 2 - nx, Y + dy / 2 - ny); g.fill(); }
  g.restore();
}
function lam(g, t, max) { const l = []; let w = ''; for (const s of t.split(' ')) { if (w && g.measureText(w + ' ' + s).width > max) { l.push(w); w = s; } else w = w ? w + ' ' + s : s; } return [...l, w]; }

// Wołane w każdej klatce gry. Zwraca true, gdy okno filmu zasłania widok i pomieszczenia nie trzeba rysować.
export function klatkaKina(pokojWidoczny) {
  if (!tuSala || !pokojWidoczny) { if (!dz.paused) dz.pause(); return false; }
  const okno = otwarte(), s = okno && prywatny() || wspolny();
  if (s) { const a = graj(s.c, s.t, s.gra, opcje.glos * (okno ? 1 : .55)); if (a !== null && Math.abs(a - s.t) < .3) s.t = a; maluj(s); } else { if (!dz.paused) dz.pause(); ostKl = ''; wynik = null; }
  if (!okno) return false; const k = [s ? (sam ? 's' : 'w') + s.c : '', sam?.pauza, seans?.od, prawo(seans)].join(); if (k !== stanK) { stanK = k; panel(s); }
  if (s) { const cv = $('filmObraz'), dpr = devicePixelRatio || 1, W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d'), w = Math.min(W, H * 640 / 268), h = w * 268 / 640, x = (W - w) / 2, wolne = H - h, y = Math.max(0, Math.min(wolne / 2, wolne - Math.min(110 * dpr, wolne))); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); powieksz(g, x, y, w, h); if (!F) { g.fillStyle = '#d9c8a8'; g.textAlign = 'center'; g.font = `${16 * dpr}px "Trebuchet MS", sans-serif`; g.fillText('Wczytywanie filmu…', W / 2, H / 2); } napisy(g, x, y, w, h);
    const q = opcje.napisy && wynik?.f.napisy.find(n => !n.tytul && s.t >= n.od && s.t < n.do); if (q) { const im = q.kto, kol = '#' + q.kol, kur = q.narr ? 'italic ' : '', f = Math.max(14 * dpr, Math.min(30 * dpr, w * .024)); g.textBaseline = 'middle'; g.font = `${kur}600 ${f}px "Trebuchet MS", sans-serif`; const l = lam(g, `${im}: ${q.t}`, Math.min(W * .94, w * .86)), wys = l.length * f * 1.3, pod = H - y - h, b = pod > wys + f * .6 ? y + h + (pod - wys) / 2 : H - wys - f * .5; g.lineWidth = f * .28; g.strokeStyle = 'rgba(0,0,0,.92)'; g.lineJoin = 'round'; g.textAlign = 'left';
      l.forEach((v, i) => { const Y = b + f * 1.3 * (i + .5); let X = (W - g.measureText(v).width) / 2; g.strokeText(v, X, Y); if (!i) { g.fillStyle = kol; g.fillText(im + ':', X, Y); const p = g.measureText(im + ':').width; g.fillStyle = '#fff'; g.fillText(v.slice(im.length + 1), X + p, Y); } else { g.fillStyle = '#fff'; g.fillText(v, X, Y); } }); }
    if (dzBlad || dzBrak) { const f = 14 * dpr; g.font = `600 ${f}px "Trebuchet MS", sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ffe7a8'; g.fillText(dzBrak ? 'Nie udało się wczytać dźwięku, ponawiam próbę' : 'Kliknij obraz, aby włączyć dźwięk', W / 2, 20 * dpr); }
    const cz = $('filmCzas'); if (!cz.matches(':active')) cz.value = s.t; $('filmMin').textContent = `${min(s.t)} / ${min(FILMY[s.c].dl)}`; }
  return true;
}
const min = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
// Ekran na ścianie sali. Między seansami wisi na nim zapowiedź.
export function ekranWSali(c, [x, y, w, h], t) {
  const s = wspolny(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (s || sam) c.drawImage(obraz, x, y, w, h); else { const n = Math.floor(t / 6000) % FILMY.length, z = zdjecia[n]; c.fillStyle = '#0a0810'; c.fillRect(x, y, w, h); if (z) c.drawImage(z, x, y, w, h); c.fillStyle = 'rgba(8,4,14,.45)'; c.fillRect(x, y, w, h); c.save(); zloty(c, 'PUCHACZ POTĘŻNY', x + w / 2, y + h * .4, h * .17, 1); c.restore(); c.save(); zloty(c, `Część ${LICZ[n]}: ${FILMY[n].tytul}`, x + w / 2, y + h * .64, h * .085, 1); c.restore(); }
  if (s || sam) napisy(c, x, y, w, h); c.imageSmoothingEnabled = false;
}
export const wTrakcie = () => !!wspolny();

// --- Okno ---------------------------------------------------------------------------------------------------------------
const el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d.filter(Boolean)); return e; };
function plakaty() { document.querySelectorAll('#filmWybor canvas').forEach((k, i) => { if (zdjecia[i]) k.getContext('2d').drawImage(zdjecia[i], 0, 0); }); }
function panel(s) {
  $('filmWybor').hidden = !!s; $('filmObraz').hidden = !s; $('filmPauza').hidden = $('filmCzas').hidden = !sam; $('filmMin').hidden = !s; $('filmPauza').textContent = sam?.pauza ? 'Wznów' : 'Pauza'; $('filmWroc').hidden = !sam; $('filmWroc').textContent = wspolny() ? 'Wróć do seansu' : 'Wybór filmu'; $('filmPoczatek').hidden = !s || !!sam; $('filmStop').hidden = !s || !!sam || !prawo(seans);
  if (s) { $('filmCzas').max = FILMY[s.c].dl; $('filmNazwa').textContent = `Część ${LICZ[s.c]}: ${FILMY[s.c].tytul}`; return; }
  $('filmNazwa').textContent = 'Kino „Korona”: repertuar';
  if (!$('filmWybor').childElementCount) { $('filmWybor').append(...FILMY.map((c, i) => el('section', {}, el('canvas', { width: 640, height: 268 }), el('h3', { textContent: `Puchacz Potężny, część ${LICZ[i]}` }), el('p', { textContent: `„${c.tytul}”, ${Math.round(FILMY[i].dl / 60)} min` }), el('div', { className: 'wiersz' }, el('button', { type: 'button', className: 'mocny', textContent: 'Rozpocznij seans', title: 'Film zobaczą wszyscy na sali', onclick: () => wyslij({ t: 'kino', czesc: i }) }), el('button', { type: 'button', textContent: 'Oglądaj tylko u siebie', title: 'Z pauzą i przewijaniem', onclick: () => pusc(i) }))))); plakaty(); }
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
