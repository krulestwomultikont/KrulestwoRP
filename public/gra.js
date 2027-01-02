import { POKOJE, RUCH, wolne, siedzenie, GATUNKI, NAKRYCIA, STROJE, SZCZEGOLY, KOLORY, GESTY, ORSZAKI } from './mapy.js';
import { NPC } from './npc.js';
import { SCENY } from './sceny.js';
import * as dzwiek from './dzwiek.js';
import { zgoda, ustawZgode } from './youtube.js';
import { odbierzTv, rysujTv, telebim, przyTelebimie, ustawEmisje, naZywo, czasSerwera, ustawGosci, gosc, ustawObsadeTv, maObsadeTv } from './tv.js';
import { WYDANIA, CO_ILE, chwila, dlugoscWydania, czesci } from './wiadomosci.js';
import { REKLAMY, WYWIADY } from './ramowka.js';
import { OBRADY } from './obrady.js';
import { SADY, rozprawa } from './sady.js';
import { PROWOKACJE, POKOJ_ZAJSCIA, zajscie } from './prowokacje.js';
import { wMarszu } from './aktorzy.js';
import { dodatek } from './wydanie.js';
import { BARWY, WLOSY, SKORY, los, wygladZBazy, DOMYSLNE } from './dobor.js';
import { podwyzszenie, radiowozObraz, limuzynaObraz, P, SZ, WY, scena, patrole, postac, gest, wczytajHerby, straznik, noc, rysujNoc, rysujNuty } from './grafika.js';
import { maszyna, rysujNiebo, podPokladem, nadGlowami, odjazd, rysujKonwoj, miejsceKonwoju, rysujLot } from './pojazdy.js';
import { WSIADANIE } from './kefo.js';
import { pozaKkop, bezBroni, ramiona, strzal, lufa, pozaGnoma, ramionaGnoma, rekwizyt, wybuch, lezacy } from './interwencje.js';
import { podlacz, ustawKino, otworz as otworzKino, klatkaKina, ekranWSali, wTrakcie as seansTrwa, trwa as filmTrwa, klawisz as klawiszFilmu, SALA } from './kino.js';
import { lektor, ustawLektora, glosy, naGlosy, czytaj, cisza } from './lektor.js';

const $ = id => document.getElementById(id);
const el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d.filter(x => x != null && x !== false)); return e; };
const guzik = (tekst, f, klasa = '', o = {}) => el('button', { type: 'button', textContent: tekst, className: klasa, onclick: f, ...o });
const cv = $('gra'), c = cv.getContext('2d');
const KROK = 145;

const S = { pokoj: 'plac', ja: null, admin: false, postacie: new Map(), sesja: {}, kolejki: { senat: [], tron: [] }, lista: [], goscie: true, w: null, dane: null, stawiam: null, otwarta: null, scena: null, zScena: null, npc: [], rozmowa: null };
let sciemnij = 0; let klawisze = [], czekamDo = 0, ostKrok = 0, kam = null, skala = 3, zoom = 0, mysz = null, ostT = 0, ostDzwiek = 0;
const ja = () => S.postacie.get(S.ja);

// --- Komunikaty ---------------------------------------------------------------
let dymekT; function powiedz(t, dobry) { const d = $('dymek'); d.textContent = t; d.className = dobry ? 'dobry' : ''; d.hidden = false; clearTimeout(dymekT); dymekT = setTimeout(() => d.hidden = true, 4500); }
let napisT; function ogloszenie(b, t) { const n = $('napis'); n.replaceChildren(el('b', { textContent: b }), t); n.hidden = false; clearTimeout(napisT); napisT = setTimeout(() => n.hidden = true, 9000); }
function zapytaj(naglowek, opis, przycisk, wartosc = '', pole = true) {
  const d = $('pytanie'); d.querySelector('h2').textContent = naglowek; d.querySelector('p').textContent = opis; d.querySelector('.mocny').textContent = przycisk;
  $('odp').hidden = !pole; $('odp').value = wartosc; d.returnValue = ''; d.showModal();
  return new Promise(r => d.addEventListener('close', () => r(d.returnValue === 'ok' ? (pole ? $('odp').value.trim() : true) : null), { once: true }));
}
document.querySelectorAll('dialog .anuluj').forEach(b => b.onclick = () => b.closest('dialog').close(''));

// --- Połączenie -----------------------------------------------------------------
const wyslij = o => { if (S.w?.readyState === 1) S.w.send(JSON.stringify(o)); };
const admin = (a, o = {}) => wyslij({ t: 'admin', a, ...o });
const prowadz = (a, o = {}) => wyslij({ t: 'prowadz', a, ...o });
let proba = 0, ponowT;
function polacz(dane) {
  S.dane = dane; if (S.w) { S.w.onclose = null; S.w.close(); }
  const w = S.w = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  w.onopen = () => wyslij({ t: 'wejdz', ...dane });
  w.onmessage = e => odbierz(JSON.parse(e.data));
  w.onclose = e => {
    if (e.code === 4001 || e.code === 4002) { sessionStorage.removeItem('kod'); return naWejscie(e.reason); }
    if (document.body.classList.contains('przed')) return $('bladW').textContent = 'Nie udało się połączyć z serwerem. Spróbuj ponownie.';
    powiedz('Utracono połączenie. Łączę ponownie…'); ponowT = setTimeout(() => polacz(dane), Math.min(15000, 1000 * 2 ** proba++));
  };
}
setInterval(() => wyslij({ t: 'ping' }), 45000);
function naWejscie(t) { if ($('garderoba').open) $('garderoba').close(''); document.body.className = 'przed'; $('wejscie').hidden = false; $('admin').hidden = true; S.ja = null; S.admin = false; S.postacie.clear(); S.pokoj = 'plac'; kam = null; S.srodek = null; $('wizytowka').hidden = $('napis').hidden = $('tv').hidden = true; rozmawiaj(null); S.npc = []; S.scena = null; ustawKino(''); stawiaj(null); $('bladW').textContent = t || ''; }
$('wyjdz').onclick = () => { clearTimeout(ponowT); sessionStorage.removeItem('kod'); if (S.w) { S.w.onclose = S.w.onmessage = null; S.w.close(); S.w = null; } S.dane = null; klawisze = []; $('tekst').value = ''; $('kod').value = ''; naWejscie(); };

function wstaw(p) {
  const s = S.postacie.get(p.id);
  if (s) { const skok = !!s.marsz || Math.abs(s.x - p.x) + Math.abs(s.y - p.y) > 1; s.marsz = null; s.prowadzona = false; Object.assign(s, p); if (skok) { s.ax = p.x; s.ay = p.y; s.t = 0; } if (skok || s.orszakJest !== p.orszak) { s.orszak = p.orszak; s.orszakJest = null; } }
  else S.postacie.set(p.id, { ...p, ax: p.x, ay: p.y, t: 0, kroki: 0 });
}
// Orszak staje na wolnych polach tuż za postacią, a potem idzie jej śladem.
function zbierzOrszak(s) {
  s.orszakJest = s.orszak; s.swita = []; s.slad = []; const [, rodzaj, ile] = ORSZAKI[s.orszak] || []; if (!ile) return;
  const p = POKOJE[S.pokoj], zajete = new Set([...S.postacie.values()].map(q => q.x + ',' + q.y)), [a, b] = RUCH[s.k], pola = [], kolej = [[s.x, s.y]], byly = new Set([s.x + ',' + s.y]);
  while (kolej.length && pola.length < 24) { const [x, y] = kolej.shift(); for (const [i, j] of RUCH) { const X = x + i, Y = y + j, k = X + ',' + Y; if (byly.has(k)) continue; byly.add(k); if (!wolne(p, X, Y) || Math.abs(X - s.x) > 3 || Math.abs(Y - s.y) > 3) continue; kolej.push([X, Y]); if (!zajete.has(k) && !p.przejscia[k] && siedzenie(p, X, Y) < 0) pola.push([X, Y]); } }
  // Najchętniej skosem za plecami, nie dokładnie w linii.
  const ocena = ([x, y]) => Math.hypot(x - s.x + a, y - s.y + b) + ((x - s.x) * b === (y - s.y) * a ? 2 : 0); pola.sort((q, r) => ocena(q) - ocena(r));
  s.swita = pola.slice(0, ile).map(([x, y], i) => ({ x, y, ax: x, ay: y, t: 0, k: s.k, kroki: 0, wyglad: straznik(rodzaj, i * 7 + 3, s.imie.length) }));
}
const gdzie = (s, t) => { const f = Math.min(1, (t - s.t) / KROK); return [s.ax + (s.x - s.ax) * f, s.ay + (s.y - s.ay) * f, f < 1]; };
function rusz(s, x, y, k) {
  if (s.swita?.length && (x !== s.x || y !== s.y)) {
    // Dwójkami po obu stronach śladu, a w wąskich przejściach gęsiego.
    s.slad = [[s.x, s.y], ...(s.slad || [])].slice(0, 5); const p = POKOJE[S.pokoj], [a, b] = RUCH[k], wolny = (X, Y) => wolne(p, X, Y) && !p.przejscia[X + ',' + Y] && siedzenie(p, X, Y) < 0, zajete = new Set([x + ',' + y]);
    s.swita.forEach((f, i) => { const w = i >> 1, z = i % 2 ? 1 : -1, [u, v] = s.slad[w] || s.slad.at(-1), pola = [[u + b * z, v + a * z], ...s.slad.slice(w), [f.x, f.y]], cel = pola.find(([X, Y], n) => !zajete.has(X + ',' + Y) && (n || wolny(X, Y))) || [f.x, f.y]; zajete.add(cel + ''); przesun(f, ...cel, k, 3.5); });
  }
  przesun(s, x, y, k, 1.5);
}
function przesun(s, x, y, k, skok) { const t = performance.now(), [a, b] = gdzie(s, t); s.ax = Math.abs(a - x) > skok ? x : a; s.ay = Math.abs(b - y) > skok ? y : b; if (x !== s.x || y !== s.y) { s.t = t; s.kroki++; } s.x = x; s.y = y; s.k = k; }

function odbierz(d) {
  switch (d.t) {
    case 'pokoj': {
      proba = 0; const zmiana = d.pokoj !== S.pokoj || document.body.classList.contains('przed');
      if (document.body.classList.contains('przed')) { document.body.classList.remove('przed'); $('wejscie').hidden = true; $('bladW').textContent = ''; $('haslo').value = ''; if (S.dane.kod) sessionStorage.setItem('kod', S.dane.kod); cv.focus(); if (innerWidth < 820 && d.admin) zwin(true); }
      Object.assign(S, { pokoj: d.pokoj, ja: d.ja, admin: d.admin, sesja: d.sesja, kolejki: d.kolejki, scena: d.scena || null }); ustawEmisje(d.wydanie, d.czas); ustawGosci(d.goscieTv); programuj(d.program); ustawKino(d.pokoj, d.kino ?? null); wyd = null; S.maTv = d.tv !== undefined; if (S.maTv) odbierzTv(d.tv); if (zmiana) { rozmawiaj(null); if (!S.maTv && !powt) ogladaj(false); wyborTv(); }
      if (zmiana || !S.npc.length) S.npc = NPC.flatMap((n, i) => n.pokoj === d.pokoj ? [{ id: 'npc:' + i, npc: true, nr: i, imie: n.imie, tytuly: [n.tytul], wyglad: n.wyglad, x: n.x, y: n.y, ax: n.x, ay: n.y, k: n.k, t: 0, kroki: 0 }] : []); S.postacie.clear(); d.postacie.forEach(wstaw);
      S.podroz = d.podroz ? performance.now() - (d.czas - d.podroz) : null; $('podroz').hidden = !d.podroz; if (zmiana) { S.odjazd = null; cisza(); }
      if (zmiana) { kam = null; S.srodek = null; $('napis').hidden = true; const n = $('tytul'); n.style.animation = 'none'; n.offsetWidth; n.style.animation = ''; if (S.stawiam?.pokoj !== d.pokoj) stawiaj(null); }
      czekamDo = 0; $('wizytowka').hidden = true; $('admin').hidden = !S.admin; document.body.classList.toggle('rez', S.admin);
      $('nazwaPokoju').textContent = POKOJE[d.pokoj].nazwa; $('opisPokoju').textContent = POKOJE[d.pokoj].opis; $('idzDo').value = d.pokoj;
      $('log').replaceChildren(); d.log.forEach(m => wiad(m, true)); $('log').scrollTop = 1e9; sprawy(); jako(); lista(); break;
    }
    case 'postac': wstaw(d.p); if (d.p.id === S.ja) { jako(); sprawy(); } break;
    case 'znika': S.postacie.delete(d.id); break;
    case 'ruch': { const s = S.postacie.get(d.id); if (!s) break; s.marsz = null; if (d.id === S.ja) { s.serwer = d; if (d.cofnij) { s.x = s.ax = d.x; s.y = s.ay = d.y; czekamDo = performance.now() + 250; } } else rusz(s, d.x, d.y, d.k); break; }
    case 'wiad': wiad(d.m); break;
    case 'odjazd': S.odjazd = { rodzaj: d.rodzaj === 'lot' ? 'samolot' : 'konwoj', od: performance.now() }; break;
    case 'gest': { const s = S.postacie.get(d.id); if (s) s.gest = { g: d.g, do: performance.now() + 3500 }; break; }
    case 'sesja': S.sesja = d.sesja; S.kolejki = d.kolejki; sprawy(); break;
    case 'marsz': { const s = S.postacie.get(d.id); if (!s) break; s.serwer = null; s.marsz = { droga: d.droga, k: d.k, od: performance.now(), i: 0 }; if (S.scena) S.mowca = d.id; break; }
    case 'tv': odbierzTv(d.tv); break;
    case 'obsadaTv': ustawObsadeTv(d.obsada); break;
    case 'wydanie': ustawEmisje(d.wydanie, d.czas); break;
    case 'program': programuj(d.program); break;
    case 'kino': ustawKino(S.pokoj, d.kino); break;
    case 'scena': S.scena = d.scena; break;
    case 'lista': S.zScena = d.scena; S.lista = d.postacie.sort((a, b) => a.imie.localeCompare(b.imie, 'pl')); S.goscie = d.goscie; lista(); break;
    case 'zapisano': if (d.nowa) admin('steruj', { id: d.id }); powiedz('Zapisano postać.', true); break;
    case 'blad': document.body.classList.contains('przed') ? $('bladW').textContent = d.tresc : powiedz(d.tresc); break;
  }
}

// --- Rozmowa ----------------------------------------------------------------------
function wiad(m, stara) {
  const p = el('p', { className: m.r, title: new Date(m.czas).toLocaleString('pl') }), kto = () => el('b', { textContent: m.imie });
  if (m.r === 'mowa') p.append(kto(), m.tytul ? el('small', { textContent: ` ${m.tytul}` }) : '', el('br'), m.tekst);
  else if (m.r === 'akcja') p.append(kto(), ' ' + m.tekst);
  else if (m.r === 'szept') p.append(kto(), ' szepcze: ' + m.tekst);
  else if (m.r === 'ooc') p.append(`${m.imie} (poza rolą): ${m.tekst}`);
  else if (m.r === 'edykt') p.append(kto(), el('br'), m.tekst);
  else p.append(m.tekst);
  const l = $('log'), dol = l.scrollHeight - l.scrollTop - l.clientHeight < 60; l.append(p); while (l.children.length > 200) l.firstChild.remove(); if (dol) l.scrollTop = 1e9;
  if (stara) return;
  if (['mowa', 'szept', 'edykt', 'laska'].includes(m.r) && !(S.pokoj === SALA && filmTrwa())) czytaj({ imie: m.imie, tekst: m.tekst, dl: m.dl, v: m.r === 'szept' ? .5 : 1 });
  if (m.r === 'edykt') ogloszenie(m.imie, m.tekst);
  if (m.r === 'laska') ogloszenie(POKOJE[S.pokoj].nazwa, m.tekst);
  const s = S.postacie.get(m.id) || S.npc.find(n => n.id === m.id); if (s && m.r !== 'ooc') s.dymek = { t: m.r === 'akcja' ? `* ${m.tekst} *` : m.tekst, r: m.r, do: performance.now() + Math.min(12000, 3500 + m.tekst.length * 60) };
}
function jako() {
  const p = ja(), j = $('jako');
  $('wygladB').hidden = S.admin || !p; if (!p && $('garderoba').open) $('garderoba').close('');
  if (p) j.replaceChildren(S.admin ? 'Mówisz jako ' : 'Grasz jako ', el('b', { textContent: p.imie }), p.tytul && !p.gosc ? `, ${p.tytul}` : '');
  else j.replaceChildren(S.admin ? 'Mówisz jako narrator. Wybierz postać, aby mówić w jej imieniu.' : '');
  $('tryb').disabled = !p; $('gesty').hidden = !p;
}
$('czat').onsubmit = e => {
  e.preventDefault(); let t = $('tekst').value.trim(), r = $('tryb').value; if (!t) return cv.focus();
  const k = t.match(/^\/(me|s|szept|ooc)\s+(.*)/i); if (k) { r = { me: 'akcja', s: 'szept', szept: 'szept', ooc: 'ooc' }[k[1].toLowerCase()]; t = k[2]; }
  if (S.w?.readyState !== 1) return powiedz('Brak połączenia. Wiadomość nie została wysłana.');
  wyslij({ t: 'mow', tekst: t, r }); $('tekst').value = '';
};
for (const [g, nazwa] of Object.entries(GESTY)) { const m = el('canvas', { width: 16, height: 16 }); gest(m.getContext('2d'), g, 8, 16, 1); $('gesty').append(el('button', { type: 'button', title: nazwa, ariaLabel: nazwa, onclick: () => { wyslij({ t: 'gest', g }); cv.focus(); } }, m)); }

// --- Dźwięk ---------------------------------------------------------------------------
for (const z of ['pointerdown', 'keydown']) addEventListener(z, dzwiek.obudz, true);
$('dzwiek').onclick = () => { const o = $('suwaki'); o.hidden = !o.hidden; $('dzwiek').ariaExpanded = !o.hidden; };
for (const [id, co] of [['glMuzyka', 'muzyka'], ['glOtoczenie', 'otoczenie']]) { $(id).value = dzwiek.poziom[co] * 100; $(id).oninput = () => dzwiek.ustawPoziom(co, $(id).value / 100); $(id).onchange = () => cv.focus(); }
// Lektor: zgoda, głośność i głos. Głosy internetowe są podpisane, bo ich dostawca otrzymuje czytany tekst.
const poGlosach = () => { const l = glosy(), s = $('lekGlos'), m = l.some(v => v.localService); s.replaceChildren(el('option', { value: '', textContent: 'Automatyczny (z tego komputera)' }), ...l.map(v => el('option', { value: v.voiceURI, textContent: v.name + (v.localService ? '' : ', internetowy') }))); s.value = l.some(v => v.voiceURI === lektor.glos) ? lektor.glos : ''; $('lekInfo').textContent = !lektor.wl ? '' : !globalThis.speechSynthesis ? 'Ta przeglądarka nie obsługuje czytania.' : !l.length ? 'Brak polskiego głosu. W Windows dodaje się go w Ustawieniach: Czas i język, Mowa.' : s.value && !l.find(v => v.voiceURI === s.value).localService ? 'Czytany tekst jest wysyłany do dostawcy tego głosu.' : !m && !s.value ? 'Na tym komputerze nie ma polskiego głosu. Można wybrać głos internetowy.' : ''; };
$('zLektor').checked = lektor.wl; $('glLektor').value = lektor.v * 100; poGlosach(); naGlosy(poGlosach); $('zLektor').onchange = () => { ustawLektora({ wl: $('zLektor').checked }); poGlosach(); czytaj({ imie: 'Danusia', tekst: 'Lektor jest włączony.' }); }; $('glLektor').oninput = () => ustawLektora({ v: $('glLektor').value / 100 }); $('lekGlos').onchange = () => { ustawLektora({ glos: $('lekGlos').value }); poGlosach(); czytaj({ imie: 'Danusia', tekst: 'Tak brzmi wybrany głos.' }); };
const poYt = () => $('zYoutube').checked = zgoda() !== 'nie'; poYt(); addEventListener('youtube', poYt); $('zYoutube').onchange = () => ustawZgode($('zYoutube').checked);
for (const [n, id] of [['balowa', 'plBalowa'], ['gospoda', 'plGospoda']]) {
  const pole = $(id), usun = pole.nextElementSibling, stan = async () => usun.hidden = !await dzwiek.wlasnyPlik(n); stan();
  pole.onchange = async () => { const p = pole.files[0]; if (!p) return; if (!p.type.startsWith('audio/')) { pole.value = ''; return powiedz('To nie jest plik dźwiękowy.'); } try { await dzwiek.ustawPlik(n, p); powiedz('Zapisano. Ten utwór słychać tylko w tej przeglądarce.', true); } catch { powiedz('Nie udało się zapisać pliku w przeglądarce.'); } stan(); };
  usun.onclick = async () => { pole.value = ''; await dzwiek.ustawPlik(n, null); stan(); };
}

// --- Senat i audiencje ----------------------------------------------------------------
function sprawy() {
  const s = $('sprawy'), p = ja(), typ = POKOJE[S.pokoj].typ, d = []; s.hidden = !typ; if (!typ) return;
  const wKolejce = p && S.kolejki[typ].some(q => q.id === p.id), prow = S.admin || (typ === 'senat' ? p?.role?.marszalek : p?.role?.krul);
  const kolejka = (nazwa, przyc) => { const k = S.kolejki[typ]; if (k.length) d.push(el('p', { textContent: nazwa }), el('ol', {}, ...k.map(q => el('li', {}, q.imie, prow && guzik(przyc, () => prowadz('przyjmij', { pokoj: typ, id: q.id })), prow && guzik('Odmów', () => prowadz('odpraw', { pokoj: typ, id: q.id })))))); };
  if (typ === 'senat') {
    const o = S.sesja, g = o.glosowanie;
    d.push(el('h2', { textContent: o.otwarta ? 'Posiedzenie trwa' : 'Senat nie obraduje' }));
    if (o.temat) d.push(el('p', { textContent: `Porządek obrad: ${o.temat}` }));
    if (o.glos) d.push(el('p', {}, 'Głos ma ', el('b', { textContent: o.glos.imie })));
    if (g) {
      d.push(el('p', {}, g.trwa ? 'Głosowanie: ' : 'Ostatnie głosowanie: ', el('b', { textContent: g.temat })), el('div', { className: 'wynik' }, ...[['za', 'Za'], ['przeciw', 'Przeciw'], ['wstrzymuje', 'Wstrzymało się']].map(([k, n]) => el('div', { className: k, title: Object.keys(g.glosy).filter(i => g.glosy[i] === k).map(i => g.imiona[i]).join(', ') }, el('b', { textContent: g[k] }), n))));
      if (g.trwa && p?.role?.senator) d.push(el('div', { className: 'wiersz' }, ...[['za', 'Za'], ['przeciw', 'Przeciw'], ['wstrzymuje', 'Wstrzymuję się']].map(([k, n]) => guzik(n, () => wyslij({ t: 'glos', g: k }), g.glosy[p.id] === k ? 'wybrany' : ''))));
      if (g.trwa && S.admin) d.push(el('p', { className: 'cichy', textContent: 'Pozostali senatorowie, których nikt nie odgrywa:' }), el('div', { className: 'wiersz' }, ...[['za', 'Za'], ['przeciw', 'Przeciw'], ['wstrzymuje', 'Wstrzymani']].map(([k, n]) => guzik(n, () => admin('glosy', { g: k })))));
    }
    kolejka('Zgłoszeni do głosu:', 'Udziel');
    const w = el('div', { className: 'wiersz' });
    if (p && o.otwarta) w.append(guzik(wKolejce ? 'Wycofaj zgłoszenie' : 'Zgłoś się do głosu', () => wyslij({ t: 'kolejka' })));
    if (prow) {
      if (!o.otwarta) w.append(guzik('Otwórz posiedzenie', async () => { const t = await zapytaj('Otwarcie posiedzenia', 'Porządek obrad. Możesz zostawić puste pole.', 'Otwórz'); if (t !== null) prowadz('otworz', { temat: t }); }, 'mocny'));
      else { if (g?.trwa) w.append(guzik('Zakończ głosowanie', () => prowadz('koniec'), 'mocny')); else w.append(guzik('Zarządź głosowanie', async () => { const t = await zapytaj('Nowe głosowanie', 'Nad czym głosuje Senat?', 'Rozpocznij'); if (t) prowadz('glosowanie', { temat: t }); })); if (o.glos) w.append(guzik('Odbierz głos', () => prowadz('odbierz'))); w.append(guzik('Proszę o ciszę', () => prowadz('cisza'))); if (!g?.trwa) w.append(guzik('Zamknij posiedzenie', () => prowadz('zamknij'))); }
    }
    if (w.children.length) d.push(w);
  } else {
    d.push(el('h2', { textContent: 'Audiencje' })); if (!S.kolejki.tron.length) d.push(el('p', { textContent: 'Nikt nie czeka na audiencję.' }));
    kolejka('Czekają na audiencję:', 'Przyjmij'); const w = el('div', { className: 'wiersz' });
    if (p && !p.role?.krul) w.append(guzik(wKolejce ? 'Wycofaj prośbę' : 'Poproś o audiencję', () => wyslij({ t: 'kolejka' })));
    if (prow) w.append(guzik('Ogłoś wolę Krula', edykt)); if (w.children.length) d.push(w);
  }
  s.replaceChildren(...d);
}
async function edykt() { const t = await zapytaj('Ogłoszenie Krula', 'Zobaczą je wszyscy, we wszystkich pomieszczeniach.', 'Ogłoś'); if (t) prowadz('edykt', { tekst: t }); }

// --- Tworzenie wyglądu ------------------------------------------------------------------
function kreator(gdzie, bezKorony) {
  const PUSTY = { g: 'czlowiek', n: 'brak', st: 'szata', s: '#e8b98f', w: '#4a3020', u: '#7a2436', d: '#d9b24c' }; let w = { ...PUSTY }, k = 0;
  const m = el('canvas', { width: SZ, height: WY, title: 'Kliknij, aby obrócić' }), g = m.getContext('2d'), odswiez = [], o = el('div', { className: 'opcje' }), wiecej = el('div', { className: 'opcje' });
  const rysuj = () => { g.clearRect(0, 0, SZ, WY); g.drawImage(postac(w, k, 0), 0, 0); }, pokaz = () => { odswiez.forEach(f => f()); rysuj(); }; m.onclick = () => { k = [2, 0, 3, 1][k]; rysuj(); };
  const wybor = (cel, klucz, nazwa, z, po) => { const s = el('select', { onchange: () => { w[klucz] = s.value; po?.(); pokaz(); } }, ...Object.entries(z).filter(([v]) => !(bezKorony && v === 'korona')).map(([v, t]) => el('option', { value: v, textContent: t }))); odswiez.push(() => s.value = (klucz === 'b' && w.b === true ? 'broda' : w[klucz]) || Object.keys(z)[0]); cel.append(el('label', {}, nazwa, s)); };
  const barwa = (cel, klucz, nazwa) => { const s = el('input', { type: 'color', oninput: () => { w[klucz] = s.value; rysuj(); } }); odswiez.push(() => s.value = w[klucz]); cel.append(el('label', {}, nazwa, s)); };
  // Kolor nieobowiązkowy: bez zaznaczenia obowiązuje domyślny.
  const barwaX = (klucz, nazwa) => { const c = el('input', { type: 'checkbox', ariaLabel: `Własny kolor: ${nazwa}`, onchange: () => { if (c.checked) w[klucz] = s.value; else delete w[klucz]; rysuj(); } }), s = el('input', { type: 'color', ariaLabel: `Kolor: ${nazwa}`, oninput: () => { w[klucz] = s.value; c.checked = true; rysuj(); } }); odswiez.push(() => { c.checked = !!w[klucz]; s.value = w[klucz] || '#4a78c8'; }); wiecej.append(el('div', { className: 'barwaX' }, el('label', {}, c, ' ' + nazwa), s)); };
  wybor(o, 'g', 'Istota', GATUNKI, () => { [w.s, w.w] = DOMYSLNE[w.g]; for (const i of ['f', 'b', 'bk', 'o']) delete w[i]; }); wybor(o, 'n', 'Nakrycie głowy', NAKRYCIA); wybor(o, 'st', 'Strój', STROJE); wybor(o, 'f', ...SZCZEGOLY.f);
  barwa(o, 's', 'Skóra lub futro'); barwa(o, 'w', 'Włosy lub znaczenia'); barwa(o, 'u', 'Kolor stroju'); barwa(o, 'd', 'Dodatki');
  for (const i of ['b', 'ok', 'p', 'z', 'sk']) wybor(wiecej, i, ...SZCZEGOLY[i]); for (const [i, n] of Object.entries(KOLORY)) barwaX(i, n);
  gdzie.append(el('div', { className: 'kreator' }, m, o), el('details', { className: 'szczegoly' }, el('summary', { textContent: 'Więcej szczegółów' }), wiecej)); pokaz();
  return { korona: tak => { const s = o.querySelectorAll('select')[1], q = s.querySelector('[value=korona]'); if (tak && !q) s.append(el('option', { value: 'korona', textContent: NAKRYCIA.korona })); else if (!tak) q?.remove(); }, daj: () => ({ ...w }), ustaw: (n, od0) => { w = od0 ? { ...PUSTY, ...n } : { ...w, ...n }; pokaz(); } };
}
const kG = kreator($('kreatorG'), true), kP = kreator($('kreatorP')), kW = kreator($('kreatorW'), true);
// Gość i gracz z kodem zmieniają wygląd własnej postaci. Imię, tytuły i uprawnienia ustala administrator.
$('wygladB').onclick = () => { const p = ja(); if (!p || S.admin) return; klawisze = []; kW.korona(p.wyglad.n === 'korona' || !!p.role?.krul); kW.ustaw(p.wyglad, true); $('garderoba').returnValue = ''; $('garderoba').showModal(); };
$('garderoba').addEventListener('close', () => { if ($('garderoba').returnValue === 'ok' && ja() && !S.admin) { const w = kW.daj(); wyslij({ t: 'wyglad', wyglad: w }); if (S.dane?.wyglad) S.dane.wyglad = w; } cv.focus(); });
kG.ustaw({ u: los(BARWY), w: los(WLOSY), s: los(SKORY) });

// --- Reżyserka -----------------------------------------------------------------------------
for (const [n, p] of Object.entries(POKOJE)) if (!p.podroz) $('idzDo').append(el('option', { value: n, textContent: p.nazwa }));
for (const [n, [t]] of Object.entries(ORSZAKI)) $('orszakP').append(el('option', { value: n, textContent: t }));
$('idzDo').onchange = e => { admin('pokoj', { pokoj: e.target.value }); cv.focus(); };
function zwin(z) { $('admin').classList.toggle('zwiniety', z); $('zwin').textContent = z ? 'Rozwiń' : 'Zwiń'; $('zwin').ariaExpanded = !z; }
$('zwin').onclick = () => zwin(!$('admin').classList.contains('zwiniety'));
$('edykt').onclick = edykt; $('nowa').onclick = () => edytuj(); $('szukajP').oninput = () => lista();
$('goscie').onclick = () => admin('goscie');
// Spis audycji do nadania i do obejrzenia.
const audycje = () => [el('optgroup', { label: 'Obrady Senatu' }, ...OBRADY.map((o, i) => el('option', { value: 'o' + i, textContent: o.tytul }))), el('optgroup', { label: 'Wiadomości' }, ...WYDANIA.map((w, i) => el('option', { value: i, textContent: w.tytul }))), el('optgroup', { label: 'Danusia pyta' }, ...WYWIADY.map((w, i) => el('option', { value: 'w' + i, textContent: `${w.gosc}: ${w.tytul}` }))), el('optgroup', { label: 'Reklamy' }, ...REKLAMY.map((r, i) => el('option', { value: 'r' + i, textContent: r.nazwa })))], nrAudycji = v => /^\d+$/.test(v) ? +v : v;
$('nadajCo').append(...audycje()); $('nadajB').onclick = () => { const c = $('nadajCo'); admin('wydanie', { nr: nrAudycji(c.value) }); c.selectedIndex = (c.selectedIndex + 1) % c.options.length; powiedz('Audycja jest na antenie. Leci w studiu, w Gospodzie i na placu.', true); cv.focus(); };
$('sprawaCo').append(...Object.entries(SADY).map(([n, s]) => el('optgroup', { label: s.nazwa }, ...s.rozprawy.map((r, i) => el('option', { value: `${n}:${i}`, textContent: `${r.syg} ${r.sprawa}` })))));
$('sprawaB').onclick = () => { const [sala, nr] = $('sprawaCo').value.split(':'); admin('program', { co: 'rozprawa', sala, nr: +nr }); powiedz(`Sprawa wywołana. ${SADY[sala].nazwa} zaczyna rozprawę.`, true); cv.focus(); };
$('zajscieCo').append(...PROWOKACJE.map((q, i) => el('option', { value: i, textContent: ({ plac: 'Plac', dzielnica: 'Dzielnica', galeria: 'Galeria' })[POKOJ_ZAJSCIA[i]] + ': ' + q.nazwa }))); $('zajscieB').onclick = () => { const c = $('zajscieCo'), nr = +c.value; admin('program', { co: 'zajscie', nr }); c.selectedIndex = (c.selectedIndex + 1) % c.options.length; powiedz('Zaczyna się zajście: ' + POKOJE[POKOJ_ZAJSCIA[nr]].nazwa + '.', true); cv.focus(); };
$('stopSady').onclick = () => admin('program', { co: 'stop', czego: 'sady', tak: !S.program.stop.sady }); $('stopZajscia').onclick = () => admin('program', { co: 'stop', czego: 'zajscia', tak: !S.program.stop.zajscia });
$('czysc').onclick = async () => { if (await zapytaj('Wyczyścić rozmowę?', `Historia rozmowy w miejscu „${POKOJE[S.pokoj].nazwa}" zniknie u wszystkich. Nie da się tego cofnąć.`, 'Wyczyść', '', false)) admin('czysc'); };
const tuObecni = () => S.lista.filter(p => p.pokoj === S.pokoj && (p.wystawiona || p.gracz));
function lista() {
  if (!S.admin) return; $('goscie').textContent = S.goscie ? 'Goście: wpuszczani' : 'Goście: zablokowani';
  const q = $('szukajP').value.trim().toLocaleLowerCase('pl'), l = S.lista.filter(p => !q || `${p.imie} ${(p.tytuly || []).join(' ')}`.toLocaleLowerCase('pl').includes(q)), gora = $('listaP').scrollTop, d = [], tu = tuObecni();
  const grupy = [['Tutaj', l.filter(p => tu.includes(p))], ...Object.entries(POKOJE).filter(([n]) => n !== S.pokoj).map(([n, p]) => [p.nazwa, l.filter(x => x.pokoj === n && (x.wystawiona || x.gracz))]), ['Poza sceną', l.filter(p => !p.wystawiona && !p.gracz)]];
  for (const [n, os] of grupy) if (os.length) d.push(el('h3', { textContent: n }), ...os.map(p => osoba(p, tu.indexOf(p))));
  if (!d.length) d.push(el('p', { className: 'cichy', textContent: S.lista.length ? 'Brak postaci o takiej nazwie.' : 'Nie ma jeszcze żadnych postaci. Dodaj pierwszą, na przykład z Bazy Postaci.' }));
  $('listaP').replaceChildren(...d); $('listaP').scrollTop = gora; const z = S.zScena;
  $('nadaj').hidden = false; $('sceny').replaceChildren(...(z ? [el('p', { className: 'cichy' }, 'Trwa scena: ', el('b', { textContent: SCENY[z.id].nazwa }), `. ${SCENY[z.id].punkty[z.punkt].temat}`), el('div', { className: 'wiersz' }, guzik('Następny punkt', () => admin('dalej')), guzik('Zakończ scenę', () => admin('scena', { id: null }), 'mocny'))]
    : [el('label', { textContent: 'Gotowe sceny' }), el('div', { className: 'wiersz' }, ...Object.entries(SCENY).map(([id, s]) => guzik(s.nazwa, () => { admin('scena', { id }); cv.focus(); }, '', { title: `${s.obsada.length} postaci zajmie miejsca. Po zakończeniu wrócą tam, gdzie były.` })))]));
}
// --- Rozmowa z osobami sterowanymi przez symulator -------------------------------------------
const odleglosc = n => { if (n.zajeta) return 99; const s = ja(); return s ? Math.max(Math.abs(s.x - n.x), Math.abs(s.y - n.y)) : S.admin ? 0 : 99; };
const najblizszy = () => ja() && S.npc.filter(n => odleglosc(n) <= 2).sort((a, b) => Math.hypot(a.x - ja().x, a.y - ja().y) - Math.hypot(b.x - ja().x, b.y - ja().y))[0];
function rozmawiaj(n) {
  const w = $('rozmowa'); S.rozmowa = n || null; w.hidden = !n; if (!n) return; const d = NPC[n.nr]; n.powital = performance.now();
  const pole = el('input', { maxLength: 400, placeholder: `Powiedz jako ${d.imie}`, ariaLabel: `Powiedz jako ${d.imie}` });
  w.replaceChildren(el('header', {}, el('div', {}, el('strong', { textContent: d.imie }), el('small', { textContent: d.tytul })), guzik('Zamknij', () => { rozmawiaj(null); cv.focus(); })), el('p', { textContent: d.powitanie }),
    ...d.pytania.map((q, i) => guzik(`${i + 1}. ${q[0]}`, () => { wyslij({ t: 'npc', nr: n.nr, q: i }); cv.focus(); }, 'pyt')), S.admin && el('form', { className: 'wiersz', onsubmit: e => { e.preventDefault(); if (pole.value.trim()) admin('npcmow', { nr: n.nr, tekst: pole.value }); pole.value = ''; } }, pole, el('button', { textContent: 'Powiedz' })) || '');
}
// Duże okno z transmisją TVKorona.
// Na żywo tam, gdzie jest telebim, a powtórki Wiadomości wszędzie.
let powt = null;
const wyborTv = () => { $('tvCo').options[0].disabled = !S.maTv; $('tvCo').value = powt ? powt.nr : S.maTv ? 'zywo' : ''; };
function pusc(nr) { powt = nr === null ? null : { nr, od: Date.now() }; wyborTv(); }
function ogladaj(v, nr = null) { $('tv').hidden = !v; if (v) pusc(nr === null && !S.maTv ? (Math.floor(Date.now() / CO_ILE) + WYDANIA.length - 1) % WYDANIA.length : nr); else { powt = null; cv.focus(); } }
$('tvCo').append(el('option', { value: 'zywo', textContent: 'Na żywo' }), ...audycje());
$('tvCo').onchange = () => { const v = $('tvCo').value; pusc(v === 'zywo' ? null : nrAudycji(v)); $('tvCo').blur(); cv.focus(); }; $('tvZamknij').onclick = () => ogladaj(false); $('tvPrzycisk').onclick = () => { ogladaj($('tv').hidden); $('tvPrzycisk').blur(); };
// Dźwięk wydania: pełny w dużym oknie i w studiu, cichszy przy telebimach.
// --- Rozprawy, zajścia na placu i wywiady: osoby i kwestie według zegara -----------------------
let wyd = null; const aktQ = new Map();
function programuj(p) { S.program = p || { stop: {}, sady: {}, zajscie: null }; $('stopSady').textContent = S.program.stop.sady ? 'Wznów rozprawy' : 'Wstrzymaj rozprawy'; $('stopZajscia').textContent = S.program.stop.zajscia ? 'Wznów zajścia' : 'Wstrzymaj zajścia'; }
const DROGA_D = [[8, 4], [14, 4], [14, 7], [17, 7], [17, 6]], DROGA_G = [[13, 15], [13, 11], [22, 11], [22, 6], [23, 6]];
function wywiadWStudiu() {
  const w = naZywo(); if (w?.co !== 'wywiad') return null; const l = czesci(w.nr), ms = w.od + w.ms, koniec = l.at(-1).od, G = gosc(w.wyw), D = NPC.find(n => n.imie === 'Danusia'), os = { D: ['Danusia', D.tytul], G: [G.imie, G.tytul] };
  const osoba = (id, wyglad, odc) => { const m = wMarszu(odc, ms); return m && !(id === 'G' && ms > koniec + 3100) ? [{ ...m, id: 'akt:' + id, imie: os[id][0], tytul: os[id][1], wyglad, siedzi: !m.idzie && ms < koniec }] : []; };
  return { klucz: 'wywiad:' + w.start, ms, srodek: [20, 7], linie: l.filter(q => q.kto).map(q => ({ ...q, imie: os[q.kto][0], tytul: os[q.kto][1] })), aktorzy: [...osoba('D', D.wyglad, [{ od: 0, pkt: DROGA_D, k: 2 }, { od: koniec, pkt: [...DROGA_D].reverse(), k: 0 }]), ...osoba('G', G.wyglad, [{ od: 200, pkt: DROGA_G, k: 1 }, { od: koniec, pkt: [...DROGA_G].reverse(), k: 0 }])] };
}
// Gdy sąd rozpoznaje sprawy, na sali jest tylko wyznaczony skład. Pozostali sędziowie czekają poza salą, chyba że ktoś nimi gra.
const SEDZIA = { sadnajwyzszy: /Koronnego Sądu Najwyższego/, trybadm: /KTA|Koronnego Trybunału Administracyjnego/ };
const wolnySedzia = p => !p.gosc && !p.gracz && !p.prowadzona && p.id !== S.ja && !!SEDZIA[S.pokoj]?.test((p.tytuly || []).join('|'));
const obecni = () => { const l = [...S.postacie.values()]; return SEDZIA[S.pokoj] && !S.program?.stop.sady ? l.filter(p => !wolnySedzia(p)) : l; };
// Sędziego, którego ktoś odgrywa albo którego nie ma na sali, zastępuje inny z tego samego sądu.
function skladSedziowski(imiona) {
  const wolni = [...S.postacie.values()].filter(wolnySedzia).sort((a, b) => a.imie.localeCompare(b.imie)), rezerwa = wolni.filter(p => !imiona.includes(p.imie));
  return imiona.map(n => wolni.find(p => p.imie === n) || rezerwa.shift() || null);
}
// Osoby na sali, które można wskazać myszą, razem ze składem przy stole.
const wskazywalne = () => [...obecni(), ...(wyd?.akt || []).filter(o => o.osoba).map(o => ({ ...o.osoba, x: o.x / P, y: o.y / P })), ...S.npc];
// Zwraca to, co dzieje się teraz w tym pomieszczeniu, i raz wypowiada każdą kwestię.
function wydarzenia(t) {
  const n = S.pokoj, g = S.program || { stop: {}, sady: {} }, czas = czasSerwera(), z = document.body.classList.contains('przed') ? null : SADY[n] ? !g.stop.sady && rozprawa(n, czas, g.sady[n], skladSedziowski, obecni().filter(p => p.y === 3).map(p => p.x)) : POKOJ_ZAJSCIA.includes(n) ? !g.stop.zajscia && zajscie(czas, g.zajscie, n) : n === 'telewizja' ? wywiadWStudiu() : null;
  const D = S.npc.find(q => q.imie === 'Danusia'); if (D) D.zajeta = !!z && n === 'telewizja'; if (n === 'galeria') for (const q of S.npc) q.zajeta = !!z?.ukryj; if ((z?.klucz || null) !== (wyd?.klucz || null)) { wyd = z ? { klucz: z.klucz, n: 0 } : null; aktQ.clear(); $('opisPokoju').textContent = z?.opis || POKOJE[n].opis; }
  if (!z) return null;
  const akt = z.aktorzy.map(a => { let q = aktQ.get(a.id); if (q?.imie !== a.imie) aktQ.set(a.id, q = { id: a.id, imie: a.imie, tytuly: a.osoba?.tytuly || [a.tytul].filter(Boolean), wyglad: a.wyglad || S.npc.find(n => n.imie === a.imie)?.wyglad, akt: !a.osoba }); return { q, osoba: a.osoba, x: a.x * P, y: a.y * P, z: (a.y + 1) * P, k: a.k, idzie: a.idzie, f: a.krok, dod: a.dod, rece: a.rece, skuty: a.skuty, kleczy: a.kleczy, poza: a.poza, strona: a.strona, wsiada: a.wsiada, mala: a.mala, lezy: a.lezy, calun: a.calun, nosze: a.nosze, ranny: a.ranny, bezNazwy: a.bezNazwy, ...(a.siedzi ? a.wstal ? { sied: -1, wstal: 10 } : { sied: a.k } : { sied: -1 }) }; });
  wyd.akt = akt;
  for (; wyd.n < z.linie.length && z.linie[wyd.n].od <= z.ms; wyd.n++) {
    const l = z.linie[wyd.n]; const { imie, tytul } = l, kto = !z.pojazdy && obecni().find(p => p.imie === imie && !p.gosc);
    const minelo = z.ms - l.od, cel = aktQ.get('akt:' + l.kto) || kto || S.npc.find(q => q.imie === l.imie); wiad({ r: 'mowa', imie, tytul, tekst: l.tekst, dl: l.dl, czas: Date.now() - minelo }, minelo > 1500);
    if (minelo < l.dl && cel) { cel.dymek = { t: l.tekst, r: 'mowa', do: t + l.dl - minelo - 150 }; wyd.mowca = cel; }
  }
  // Strzały, kajdanki i drzwi radiowozu, tym cichsze, im dalej.
  wyd.d ??= 0; const j = ja(), [sx, sy] = z.srodek || [0, 0], bl = j ? Math.max(0, 1 - Math.hypot(j.x - sx, j.y - sy) / 34) : 1; for (; z.dzwieki && wyd.d < z.dzwieki.length && z.dzwieki[wyd.d].od <= z.ms; wyd.d++) if (z.ms - z.dzwieki[wyd.d].od < 400) dzwiek.efekt(z.dzwieki[wyd.d].co, bl);
  return { ...z, akt };
}
let lekTv = null, obsadaOd = 0;
function sluchajTv(s, p) {
  const okno = !$('tv').hidden, t = powt && Date.now() - powt.od; if (powt && t >= dlugoscWydania(powt.nr)) { if (S.maTv) pusc(null); else ogladaj(false); }
  const w = powt ? chwila(powt.nr, Date.now() - powt.od) : S.maTv ? naZywo() : null; let v = okno || S.pokoj === 'telewizja' ? 1 : 0;
  if (!v && w && (s || kam)) { const [x, y] = s ? [s.x + .5, s.y + .5] : [(kam[0] + cv.width / skala / 2) / P, (kam[1] + cv.height / skala / 2) / P]; for (const [a, b, c, d] of p.telebimy) v = Math.max(v, .6 * Math.max(0, 1 - Math.hypot((a + c / 2) / P - x, (b + d) / P - y) / 13)); }
  let sy = 0; if (S.syrena) { const [x, y] = s ? [s.x, s.y] : S.syrena.m; sy = S.syrena.v * Math.max(0, 1 - Math.hypot(x - S.syrena.m[0], y - S.syrena.m[1]) / 34); } dzwiek.graZajscie(sy ? { klucz: S.syrena.co, zrodlo: '', co: S.syrena.co, ms: S.syrena.ms } : null, sy);
  if (w?.co === 'obrady' && !maObsadeTv() && Date.now() - obsadaOd > 5000) { obsadaOd = Date.now(); wyslij({ t: 'obsadaTv' }); }
  dzwiek.graWydanie(w && { ...w, zrodlo: powt ? 'p' : 'z' }, document.body.classList.contains('przed') ? 0 : v);
  if (w?.tekst && v > .12 && lekTv !== w.klucz && !document.body.classList.contains('przed')) { lekTv = w.klucz; if (w.ms < 1500) czytaj({ imie: w.co === 'wywiad' && w.kto !== 'D' ? gosc(w.wyw).imie : w.mowca || 'Danusia', tekst: w.tekst, dl: w.dl ? w.dl - w.ms : 0, v, wTle: v < 1 }); }
  // W studiu Danusia czyta wydanie na głos.
  if (S.pokoj === 'telewizja' && !powt && w?.co === 'mowa') { const n = S.npc.find(n => n.imie === 'Danusia'); if (n && n.wyd !== w.klucz) { n.wyd = w.klucz; n.dymek = { t: w.tekst, r: 'mowa', do: performance.now() + w.dl - w.ms }; } }
}
// Limuzyna rządowa i samolot transportowy: wsiada się klawiszem E albo dotknięciem pojazdu.
const przyPojezdzie = () => { const s = ja(); return s && (POKOJE[S.pokoj].odjazdy || []).find(({ strefa: [x, y, a, b] }) => s.x >= x && s.y >= y && s.x < x + a && s.y < y + b); };
$('podroz').lastChild.onclick = () => { wyslij({ t: 'wysiadz' }); cv.focus(); };
// Obraz podróży zajmuje cały widok; wypowiedzi pasażerów pojawiają się nad pojazdem.
function podrozuj(t, W, H, dpr) {
  const p = POKOJE[S.pokoj], o = p.podroz, ms = Math.max(0, t - (S.podroz ?? t)), z = Math.max(1, Math.round(Math.min(W / (26 * P), H / (15 * P)) * 2) / 2 + Math.min(0, zoom * .25)), ciemno = noc(), lewa = S.admin && !$('admin').classList.contains('zwiniety') && innerWidth > 820 ? 310 * dpr : 0; let sx = (W + lewa) / 2, sy = H / 2;
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = ciemno > .5 ? '#1d2d2c' : '#47703a'; c.fillRect(0, 0, W, H);
  if (o.rodzaj === 'konwoj') { const x = miejsceKonwoju(o, ms) * P, y = 11 * P, w = W / z, a = Math.max((lewa ? 8 - lewa / z : 8), Math.min(p.w * P - w - 8, x - (sx / z))); c.setTransform(z, 0, 0, z, Math.round(-a * z), Math.round(sy - y * z)); rysujKonwoj(c, scena(S.pokoj), o, ms, limuzynaObraz, ciemno, () => rysujNoc(c, S.pokoj)); sx = (x - a) * z; sy += (16 * P - y - 44) * z; }
  else { c.setTransform(z, 0, 0, z, sx, sy); rysujLot(c, o, ms, W / z + lewa / z, H / z, scena, ciemno, n => rysujNoc(c, n)); sy -= 60 * z; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; const f = Math.round(14 * dpr); let dol = sy;
  for (const s of S.postacie.values()) { const d = s.dymek; if (!d) continue; if (t > d.do) { s.dymek = null; continue; } c.font = `${f}px "Trebuchet MS", sans-serif`; const l = lamDymek(`${s.imie}: ${d.t}`, 300 * dpr), w = Math.max(...l.map(v => c.measureText(v).width)) + 18 * dpr, h = l.length * f * 1.25 + 10 * dpr, a = Math.max(lewa + 6, Math.min(W - w - 6, sx - w / 2)), b = Math.max(6, dol - h); c.fillStyle = '#1d1720'; c.fillRect(a - 2, b - 2, w + 4, h + 4); c.fillStyle = '#fffaf0'; c.fillRect(a, b, w, h); c.fillStyle = '#241a28'; l.forEach((v, n) => c.fillText(v, a + w / 2, b + 5 * dpr + f * 1.25 * (n + .5))); dol = b - 8 * dpr; }
  const zostalo = Math.ceil((WSIADANIE - ms) / 1000), osoby = [...S.postacie.values()].map(s => s.imie).join(', '), opis = zostalo > 0 ? `${o.rodzaj === 'lot' ? 'Start' : 'Odjazd'} za ${zostalo} s. Na pokładzie: ${osoby}` : `${p.opis}. Na pokładzie: ${osoby}`; if ($('podroz').firstChild.textContent !== opis) $('podroz').firstChild.textContent = opis;
  if (t - ostDzwiek > 250) { ostDzwiek = t; dzwiek.wejdz(document.body.classList.contains('przed') ? null : S.pokoj); dzwiek.slychac(0, 0, ciemno, null); }
}
const obokTv = () => ja() && $('tv').hidden && !najblizszy() && przyTelebimie(S.pokoj, ja());
function zagadnij(n) { if (odleglosc(n) > 3) return powiedz(`Podejdź bliżej, aby porozmawiać. ${n.imie} czeka.`); $('wizytowka').hidden = true; rozmawiaj(n); }
function osoba(p, nr) {
  const m = el('canvas', { width: 24, height: 26 }); m.getContext('2d').drawImage(postac(p.wyglad, 0, 0), -5, -5);
  const wyb = p.id === S.ja, e = el('div', { className: `osoba${wyb ? ' wybrana' : ''}${!p.wystawiona && !p.gracz ? ' schowana' : ''}` });
  const stan = [nr >= 0 && nr < 9 && `klawisz ${nr + 1}`, p.gosc ? 'gość' : p.gracz ? 'gra gracz' : p.kod && 'czeka na gracza', p.wyciszona && 'wyciszona'].filter(Boolean).join(', ');
  e.append(el('div', { className: 'glowna' }, m, el('div', {}, el('span', { textContent: p.imie, title: p.imie }), el('small', { textContent: stan || p.tytul || 'bez tytułu', title: (p.tytuly || []).join('\n') })), el('span', {}, guzik(wyb ? 'Puść' : 'Steruj', () => { admin('steruj', { id: wyb ? null : p.id }); cv.focus(); }, wyb ? '' : 'mocny'), ' ', guzik('⋯', () => { S.otwarta = S.otwarta === p.id ? null : p.id; lista(); }, '', { ariaLabel: `Więcej: ${p.imie}`, ariaExpanded: S.otwarta === p.id }))));
  if (S.otwarta === p.id) {
    const w = el('div', { className: 'wiecej' }); if (!p.gosc) w.append(spisTytulow(p));
    if (p.kod) w.append(el('code', { textContent: p.kod }), guzik('Kopiuj link dla gracza', async () => { try { await navigator.clipboard.writeText(`${location.origin}/#kod=${p.kod}`); powiedz('Skopiowano link. Wyślij go tylko osobie, która ma grać tą postacią.', true); } catch { powiedz('Nie udało się skopiować. Zaznacz i skopiuj kod ręcznie.'); } }), guzik('Wycofaj kod', () => admin('bezkodu', { id: p.id })));
    else if (!p.gosc) w.append(guzik('Oddaj graczowi', () => admin('kod', { id: p.id })));
    w.append(guzik('Ustaw na mapie', () => stawiaj(p)), guzik('Edytuj', () => edytuj(p)));
    if (!p.gosc) w.append(guzik(p.wystawiona ? 'Schowaj' : 'Pokaż', () => admin('wystaw', { id: p.id })));
    if (p.gracz) w.append(guzik('Wyproś gracza', () => admin('wyrzuc', { id: p.id }))); if (p.gracz || p.kod) w.append(guzik(p.wyciszona ? 'Przywróć głos' : 'Wycisz', () => admin('wycisz', { id: p.id })));
    w.append(guzik('Usuń', async () => { if (await zapytaj('Usunąć postać?', `${p.imie} zniknie na stałe, razem z kodem i wyglądem.`, 'Usuń', '', false)) admin('usun', { id: p.id }); }, 'grozny')); e.append(w);
  }
  return e;
}
function stawiaj(p) { S.stawiam = p && { id: p.id, pokoj: S.pokoj }; $('stawianie').hidden = !p; if (p) { $('stawianie').firstChild.textContent = `Kliknij miejsce dla: ${p.imie}`; if (innerWidth < 820) zwin(true); } }
$('stawianie').lastChild.onclick = () => stawiaj(null);
let baza, edytowana;
async function edytuj(p) {
  edytowana = p; $('edytorT').textContent = p ? 'Edycja postaci' : 'Nowa postać'; $('zBazyP').hidden = !!p; $('zBazy').value = ''; $('imieP').value = p?.imie || ''; $('tytulP').value = (p?.tytuly || []).join('\n');
  $('rS').checked = !!p?.role?.senator; $('rM').checked = !!p?.role?.marszalek; $('rK').checked = !!p?.role?.krul; $('orszakP').value = p?.orszak || 'brak';
  kP.ustaw(p ? p.wyglad : { g: 'czlowiek', n: 'brak', st: 'szata', s: los(SKORY), w: los(WLOSY), u: los(BARWY), d: '#d9b24c' }, true); $('edytor').returnValue = ''; $('edytor').showModal();
  if (!baza) try { baza = await (await fetch('baza.json')).json(); $('baza').append(...baza.map(b => el('option', { value: b.imie, label: b.tytul }))); } catch { powiedz('Nie udało się wczytać Bazy Postaci.'); }
}
$('zBazy').oninput = e => {
  const b = baza?.find(x => x.imie === e.target.value); if (!b) return; $('imieP').value = b.imie; $('tytulP').value = b.tytuly.join('\n');
  $('rS').checked = !!b.senator; $('rM').checked = !!b.marszalek; $('rK').checked = !!b.krul; $('orszakP').value = b.krul ? 'gwardia2' : 'brak'; kP.ustaw(wygladZBazy(b), true);
};
$('edytor').addEventListener('close', () => { if ($('edytor').returnValue === 'ok') admin('zapisz', { id: edytowana?.id, imie: $('imieP').value, tytuly: $('tytulP').value.split('\n'), wyglad: kP.daj(), role: { senator: $('rS').checked, marszalek: $('rM').checked, krul: $('rK').checked }, orszak: $('orszakP').value }); cv.focus(); });

// --- Chodzenie --------------------------------------------------------------------------------
const KIER = { ArrowDown: 0, KeyS: 0, ArrowLeft: 1, KeyA: 1, ArrowRight: 2, KeyD: 2, ArrowUp: 3, KeyW: 3 };
const pisze = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector('dialog[open]');
addEventListener('keydown', e => {
  if (document.body.classList.contains('przed') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (klawiszFilmu(e)) return;
  if (e.key === 'Escape') { stawiaj(null); rozmawiaj(null); $('wizytowka').hidden = true; if (document.activeElement === $('tekst')) cv.focus(); return; }
  if (pisze()) return;
  if (e.code in KIER) { e.preventDefault(); const k = KIER[e.code]; if (!klawisze.includes(k)) klawisze.unshift(k); }
  else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); $('tekst').focus(); }
  else if (e.code === 'KeyE') { const n = S.rozmowa ? null : najblizszy(); if (n || S.rozmowa) { e.preventDefault(); rozmawiaj(n); } else if (przyPojezdzie()) { e.preventDefault(); wyslij({ t: 'wsiadz' }); } else if (!$('tv').hidden) ogladaj(false); else if (obokTv()) { e.preventDefault(); ogladaj(true); } else if (S.pokoj === SALA) { e.preventDefault(); ogladaj(false); otworzKino(); } }
  else if (S.rozmowa && /^[1-9]$/.test(e.key)) { const q = NPC[S.rozmowa.nr].pytania[e.key - 1]; if (q) wyslij({ t: 'npc', nr: S.rozmowa.nr, q: e.key - 1 }); }
  else if (S.admin && /^[1-9]$/.test(e.key)) { const p = tuObecni()[e.key - 1]; if (p) admin('steruj', { id: p.id }); }
});
cv.addEventListener('wheel', e => { e.preventDefault(); if (document.body.classList.contains('przed')) return; const z = Math.max(-3, Math.min(3, zoom - Math.sign(e.deltaY))); if (z !== zoom) { zoom = z; kam = null; } }, { passive: false });
cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(), d = cv.width / b.width; mysz = kam && [((e.clientX - b.left) * d / skala + kam[0]) / P, ((e.clientY - b.top) * d / skala + kam[1]) / P]; }); cv.addEventListener('pointerleave', () => mysz = null);
addEventListener('keyup', e => { if (e.code in KIER) klawisze = klawisze.filter(k => k !== KIER[e.code]); });
addEventListener('blur', () => klawisze = []); document.addEventListener('focusin', () => { if (pisze()) klawisze = []; });
for (const b of document.querySelectorAll('#krzyzak button')) {
  const k = +b.dataset.k, stop = () => klawisze = klawisze.filter(v => v !== k);
  b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* sztuczne zdarzenie */ } if (!klawisze.includes(k)) klawisze.unshift(k); };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = stop; b.oncontextmenu = e => e.preventDefault();
}
// Marsz do mównicy i z powrotem, według czasu, więc karta w tle nie zostaje w tyle.
function maszeruj(t) {
  for (const s of S.postacie.values()) { const m = s.marsz; if (!m) continue; const cel = Math.min(m.droga.length - 1, Math.floor((t - m.od) / KROK)); if (cel <= m.i) { if (m.i === m.droga.length - 1 && t - s.t >= KROK) { s.k = m.k; s.marsz = null; } continue; }
    const [a, b] = m.droga[cel], [e, f] = m.droga[cel - 1]; if (cel - m.i > 1) { s.x = s.ax = e; s.y = s.ay = f; } m.i = cel; rusz(s, a, b, a !== e ? (a < e ? 1 : 2) : b < f ? 3 : 0); }
}
function chodz(t) {
  maszeruj(t);
  const s = ja(), dt = Math.min(50, t - ostT); ostT = t;
  // Bez wybranej postaci klawisze przesuwają widok.
  if (!s) { if (S.admin && klawisze.length) { const r = POKOJE[S.pokoj], q = S.srodek ||= [r.w * P / 2, r.h * P / 2]; for (const k of klawisze) { q[0] = Math.max(0, Math.min(r.w * P, q[0] + RUCH[k][0] * dt * .2)); q[1] = Math.max(0, Math.min(r.h * P, q[1] + RUCH[k][1] * dt * .2)); } } return; }
  if (t < czekamDo || s.marsz) return;
  if (s.serwer && t - ostKrok > 700) { if (s.serwer.x !== s.x || s.serwer.y !== s.y) { s.x = s.ax = s.serwer.x; s.y = s.ay = s.serwer.y; } s.serwer = null; }
  if (t - ostKrok < KROK) return; const k = klawisze[0]; if (k === undefined) return;
  const p = POKOJE[S.pokoj], x = s.x + RUCH[k][0], y = s.y + RUCH[k][1], ok = wolne(p, x, y); if (!ok && s.k === k) return;
  ostKrok = t; rusz(s, ok ? x : s.x, ok ? y : s.y, k); wyslij({ t: 'krok', k }); if (ok && p.przejscia[x + ',' + y]) { czekamDo = t + 1500; }
}
cv.addEventListener('pointerdown', e => {
  if (document.body.classList.contains('przed') || !kam) return; cv.focus(); $('wizytowka').hidden = true;
  const b = cv.getBoundingClientRect(), d = cv.width / b.width, wx = ((e.clientX - b.left) * d / skala + kam[0]) / P, wy = ((e.clientY - b.top) * d / skala + kam[1]) / P, x = Math.floor(wx), y = Math.floor(wy);
  if (S.stawiam) { admin('postaw', { id: S.stawiam.id, pokoj: S.pokoj, x, y }); return stawiaj(null); }
  if (telebim(S.pokoj, wx, wy) && ![...S.postacie.values(), ...S.npc].some(p => Math.abs(p.x + .5 - wx) < .6 && wy > p.y - .45 && wy < p.y + 1)) return ogladaj(true);
  const ek = scena(S.pokoj).rzeczy.find(r => r.kino)?.kino; if (ek && wx * P >= ek[0] && wx * P <= ek[0] + ek[2] && wy * P >= ek[1] && wy * P <= ek[1] + ek[3]) { ogladaj(false); return otworzKino(); }
  const q = wskazywalne().filter(p => p.id !== S.ja && Math.abs(p.x + .5 - wx) < .6 && wy > p.y - .45 && wy < p.y + 1).sort((a, b) => b.y - a.y)[0];
  { const o = !q && przyPojezdzie(); if (o && wx >= o.pojazd[0] && wy >= o.pojazd[1] - .5 && wx < o.pojazd[0] + o.pojazd[2] && wy < o.pojazd[1] + o.pojazd[3] + 1) return wyslij({ t: 'wsiadz' }); }
  if (q?.npc) return zagadnij(q);
  if (q) return wizytowka(q, e.clientX - b.left, e.clientY - b.top, b);
});
function spisTytulow(p) { return el('ul', { className: 'tytuly' }, ...(p.gosc ? ['gość'] : p.tytuly || []).map(t => el('li', { textContent: t }))); }
function wizytowka(p, x, y, b) {
  const w = $('wizytowka'); w.replaceChildren(el('strong', { textContent: p.imie }), spisTytulow(p), S.admin && el('div', { className: 'wiersz' }, guzik('Steruj', () => { admin('steruj', { id: p.id }); cv.focus(); }, 'mocny'), guzik('Edytuj', () => { w.hidden = true; edytuj(S.lista.find(q => q.id === p.id)); }), guzik('Przestaw', () => { w.hidden = true; stawiaj(p); })) || '');
  w.hidden = false; w.style.left = Math.max(4, Math.min(x + 12, b.width - w.offsetWidth - 6)) + 'px'; w.style.top = Math.max(4, Math.min(y + 8, b.height - w.offsetHeight - 6)) + 'px';
}

// --- Rysowanie ----------------------------------------------------------------------------------
function lamDymek(t, max) { const l = []; let w = ''; for (const s of t.split(' ')) { if (w && c.measureText(w + ' ' + s).width > max) { l.push(w); w = s; } else w = w ? w + ' ' + s : s; } l.push(w); if (l.length > 5) { l.length = 5; l[4] += '…'; } return l; }
function klatka(t) {
  requestAnimationFrame(klatka); const dpr = devicePixelRatio || 1, W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr); if (!W || !H) return;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  if (klatkaKina(!document.body.classList.contains('przed'))) { ostT = t; return; }
  if (POKOJE[S.pokoj]?.podroz) return podrozuj(t, W, H, dpr);
  chodz(t); const { p, tlo, rzeczy, telebimy } = scena(S.pokoj), obrazTv = (telebimy.length || !$('tv').hidden) && rysujTv(t); if (!$('tv').hidden) { const q = $('tvObraz').getContext('2d'); q.drawImage(powt ? rysujTv(t, powt) : obrazTv, 0, 0); } sluchajTv(ja(), scena(S.pokoj)); const dz = wydarzenia(t); S.syrena = dz?.graj >= 0 && dz.graj < 5400 ? { v: 1, m: dz.srodek, co: 'wypedzenie', ms: dz.graj } : dz?.syrena ? { v: dz.syrena, m: dz.srodek, co: 'syrena', ms: 0 } : null; skala = p.caly ? Math.max(1, Math.floor(Math.min((W - (S.admin && innerWidth > 820 && !$('admin').classList.contains('zwiniety') ? 310 * dpr : 0)) / ((p.w + .5) * P), H / ((p.h + .5) * P)) * 2) / 2 + Math.max(0, zoom)) : Math.max(1, Math.min(Math.round(5 * dpr), Math.max(Math.round(Math.min(W / ((innerWidth < 820 ? 11 : 17) * P), H / (12 * P))), Math.floor(Math.min((W - (S.admin && innerWidth > 820 ? 310 * dpr : 0)) / ((p.w + 1) * P), H / ((p.h + 2) * P)))) + zoom)); const vw = W / skala, vh = H / skala, s = ja();
  // Panel reżyserki zasłania lewą część obrazu, więc środek widoku jest przesunięty.
  const lewa = S.admin && !$('admin').classList.contains('zwiniety') && innerWidth > 820 ? 310 * dpr / skala : 0;
  let cx = p.w * P / 2, cy = p.h * P / 2; if (s) { const [a, b] = gdzie(s, t); cx = a * P + P / 2; cy = b * P + 4; } else if (S.srodek) [cx, cy] = S.srodek; else if (S.scena) { const m = S.postacie.get(S.scena.stoi) || S.postacie.get(S.mowca); if (m) { S.mowca = m.id; cx = m.x * P + P / 2; cy = m.y * P + 4; } } else if (dz) { const m = dz.srodek || (wyd.mowca && [wyd.mowca.x, wyd.mowca.y]); if (m?.[0] >= 0) { cx = m[0] * P + P / 2; cy = m[1] * P + 4; } }
  const os = (sr, wid, roz, m) => roz + 2 * 8 <= wid - m ? roz / 2 - (wid + m) / 2 : Math.max(-8 - m, Math.min(roz + 8 - wid, sr - (wid + m) / 2)), cel = [os(cx, vw, p.w * P, lewa), os(cy, vh, p.h * P, 0)];
  if (!kam) kam = cel; else kam = kam.map((v, i) => Math.abs(cel[i] - v) < .3 ? cel[i] : v + (cel[i] - v) * .18);
  const ox = -Math.round(kam[0] * skala), oy = -Math.round(kam[1] * skala);
  c.setTransform(1, 0, 0, 1, 0, 0); const dwor = S.pokoj === 'plac' || p.dwor, ciemno = noc(); c.fillStyle = dwor ? '#47703a' : '#17121d'; c.fillRect(0, 0, W, H); if (dwor && ciemno) { c.fillStyle = `rgba(12,16,52,${.68 * ciemno})`; c.fillRect(0, 0, W, H); } c.imageSmoothingEnabled = false; c.setTransform(skala, 0, 0, skala, ox, oy); if (p.niebo) { rysujNiebo(c, -ox / skala - 1, -oy / skala - 1, vw + 2, vh + 2, czasSerwera() * .02 % 1e7, 0); podPokladem(c, t); } c.drawImage(tlo, 0, 0);
  // Uchylone drzwi pokoju narad, gdy przechodzi nimi skład.
  if (dz?.drzwi) { const [x, y] = dz.drzwi.map(v => v * P); c.fillStyle = '#120d16'; c.fillRect(x + 1, y - 13, 14, 29); c.fillStyle = '#6b4a2c'; c.fillRect(x + 1, y - 13, 3, 29); c.fillStyle = 'rgba(255,214,130,.28)'; c.fillRect(x + 4, y - 13, 11, 29); }
  // Pary z balu krążą w tańcu, dopóki nikt ich nie przejmie.
  const tance = new Map(); if (S.scena?.id === 'bal') for (const [imie, x, y, , para] of SCENY.bal.obsada) if (para !== undefined) tance.set(imie, [x, y, para]);
  const osobno = q => { const [x, y, idzie] = gdzie(q, t), d = tance.get(q.imie);
    if (d && !idzie && q.id !== S.ja && !q.gracz && q.x === d[0] && q.y === d[1]) { const sr = SCENY.bal.obsada.find(o => o[4] === d[2])[1] + .5, f = t / 900 + d[2] * .8 + (d[0] > sr ? 0 : Math.PI), a = Math.cos(f), b = Math.sin(f); return { q, taniec: true, x: (sr + a * .5) * P, y: (y + b * .28) * P, z: (y + b * .28 + 1) * P, sied: -1, k: Math.abs(a) > .5 ? (a > 0 ? 1 : 2) : b > 0 ? 3 : 0, f: 1 + Math.floor(t / 300 + d[2]) % 2 }; }
    const sied = idzie || S.scena?.stoi === q.id ? -1 : siedzenie(p, q.x, q.y); return { q, x: x * P, y: y * P, z: (y + 1) * P, idzie, sied, ...(S.scena?.stoi === q.id && !idzie && siedzenie(p, q.x, q.y) >= 0 && { k: siedzenie(p, q.x, q.y), wstal: 10 }) }; };
  const os2 = [...[...obecni(), ...S.npc.filter(q => !q.zajeta)].map(osobno), ...(dz?.akt || [])].sort((a, b) => a.z - b.z); let i = 0;
  const swita = obecni().flatMap(s => { if (s.orszak && s.orszakJest !== s.orszak || !s.orszak && s.swita?.length) zbierzOrszak(s); return (s.swita || []).map(f => { const [x, y, idzie] = gdzie(f, t), kr = idzie ? 1 + f.kroki % 2 : 0; return { obraz: postac(f.wyglad, f.k, kr), krok: kr === 1 ? 1 : 0, x: x * P, y: y * P, z: (y + 1) * P - .1 }; }); });
  const osoba = o => {
    if (o.rys) return o.rys();
    if (o.duzy) { c.fillStyle = 'rgba(20,10,25,.3)'; c.fillRect(Math.round(o.x) - 26, o.z - 6, 78, 8); return c.drawImage(o.duzy, Math.round(o.x * skala) / skala + P / 2 - o.smok.w / 2, Math.round(o.y * skala) / skala + P - o.smok.h + 2); }
    if (o.obraz) { const px = Math.round(o.x * skala) / skala + (P - SZ) / 2; c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 9, o.z - 4, 16, 3); return c.drawImage(o.obraz, px, Math.round(o.y * skala) / skala + P - WY - 2 - o.krok); }
    const k = o.sied >= 0 ? o.sied : o.k ?? o.q.k, f = o.f ?? (o.idzie ? 1 + o.q.kroki % 2 : 0), g = postac(o.poza ? bezBroni(o.q.wyglad) : o.q.wyglad, k, f), px = Math.round(o.x * skala) / skala + (P - SZ) / 2, wyzej = podwyzszenie(o.q.wyglad, S.pokoj, o.x / P, o.y / P, o.sied >= 0);
    if (o.lezy) return lezacy(c, g, SZ, WY, Math.round(o.x) + P / 2, Math.round(o.y) + P - 5, o);
    // Wsiadanie do radiowozu: zatrzymany pochyla się i znika w drzwiach.
    if (o.wsiada) { const n = Math.round(14 * Math.min(1, o.wsiada)); c.globalAlpha = Math.max(0, 1 - o.wsiada ** 3); c.drawImage(g, 0, 0, SZ, WY - n, px, Math.round(o.y) + P - WY - 2 + n, SZ, WY - n); c.globalAlpha = 1; return; }
    const kuca = o.poza === 'skuwa' || o.poza === 'opatruje' ? 4 : 0; if (kuca) { c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 9, o.z - 4, 16, 3); c.drawImage(g, 0, 0, SZ, WY - 4, px, Math.round(o.y) + P - WY + 2, SZ, WY - 4); } else if (o.kleczy) { c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 8, o.z - 4, 18, 3); const u = o.mala ? 3 : 7; c.drawImage(g, 0, 0, SZ, WY - u, px, o.y + P - WY - 2 + u, SZ, WY - u); } else if (o.wstal) c.drawImage(g, 0, 0, SZ, WY - 2, px, o.y + P - WY - 2 - o.wstal, SZ, WY - 2); else if (o.sied < 0) { c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 11, o.z - 4, 12, 3); c.drawImage(g, px, Math.round(o.y * skala) / skala + P - WY - 2 - wyzej - ((o.idzie || o.taniec) && f === 1 ? 1 : 0)); } else c.drawImage(g, 0, 0, SZ, WY - 4, px, o.y - wyzej - (o.sied === 3 ? 15 : 14), SZ, WY - 4);
    // Dodatki uczestników zajść: rogi, uszy, uniesione ręce i kajdanki.
    if (o.q.akt) { const y = Math.round(o.y * skala) / skala + P - WY - 2 - (o.idzie && f === 1 ? 1 : 0) + (o.kleczy ? o.mala ? 3 : 7 : 0); if (o.dod && k === 0) dodatek(c, o.dod, px, y, 1); const b = (kk, a, d, w, h) => { c.fillStyle = kk; c.fillRect(px + 9 + a, y + 12 + d + kuca, w, h); }; if (o.rece || o.skuty) (o.mala ? ramionaGnoma : ramiona)(b, o.q.wyglad, k, o); if (o.poza) o.mala ? pozaGnoma(b, o.poza, k, o.q.wyglad) : pozaKkop(b, o.poza, k, o.strona, o.q.wyglad); if (o.ranny && k !== 3) { b('#c02a2a', 11, 13, 3, 3); b('#f6f2ea', 11, 14, 3, 1); } }
    if (o.q.id === S.ja) { c.fillStyle = '#ffd866'; const b = Math.round(Math.sin(t / 250)); c.fillRect(px + 15, o.y - 20 + b, 4, 1); c.fillRect(px + 16, o.y - 19 + b, 2, 1); }
  };
  const wozy = (dz?.pojazdy || []).map(w => ({ rys: () => { c.drawImage(radiowozObraz(w.k, t), Math.round(w.x * P * skala) / skala, (w.y + 1) * P - 42); }, z: (w.y + 1) * P })), tr = dz?.transparent, baner = tr ? [{ z: tr.y * P, rys: () => { c.font = '700 11px "Trebuchet MS", sans-serif'; const w = c.measureText(tr.tekst).width + 16, x = tr.x * P - w / 2, y = tr.y * P - 38 + Math.round(Math.sin(t / 400)); for (const a of [x + 2, x + w - 5]) { c.fillStyle = '#5a3a24'; c.fillRect(a, y, 3, 56); } c.fillStyle = '#1d1720'; c.fillRect(x - 1, y - 1, w + 2, 18); c.fillStyle = '#fff4dc'; c.fillRect(x, y, w, 16); c.fillStyle = '#b0242e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tr.tekst, tr.x * P, y + 8.5); } }] : [];
  let blask = null; if (dz?.swiatlo) { const w = dz.swiatlo, [mx, my] = dz.srodek, v = Math.max(0, Math.min(1, w.v)); blask = () => { const X = mx * P + P / 2, Y = my * P + 6, g = c.createRadialGradient(X, Y, 4, X, Y, 60 + 150 * v); g.addColorStop(0, `rgba(255,250,215,${.9 * v})`); g.addColorStop(.45, `rgba(255,226,130,${.5 * v})`); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(X - 230, Y - 230, 460, 460);
    for (const [x, y] of w.demony) { const a = x * P + P / 2, b = y * P; c.fillStyle = `rgba(255,248,205,${.75 * v})`; c.fillRect(a - 9, b - 190, 18, 212); for (let i = 0; i < 16; i++) { const f = Math.max(0, w.ms) / 2200, q = i * 2.4; c.fillStyle = i % 3 ? `rgba(120,50,190,${1 - f})` : `rgba(30,16,46,${1 - f})`; if (w.ms > 0) c.fillRect(a + Math.cos(q) * (4 + f * 34) - 2, b + Math.sin(q) * (10 + f * 20) - f * 26, 4, 4); } } }; }
  const ruch = [...os2, ...swita, ...wozy, ...baner, ...(dz?.rekwizyty || []).map(r => ({ z: (r.y + (r.co === 'osmalenie' || r.co === 'zakupy' || r.co === 'bron' ? .05 : 1)) * P - .5, rys: () => rekwizyt(c, r, r.x * P, r.y * P) })), ...(dz?.bezStrazy ? [] : patrole(S.pokoj))].sort((a, b) => a.z - b.z);
  let ekranKina = null; const wLocie = []; for (const r of rzeczy) { if (r.straz && dz?.bezStrazy) continue; while (i < ruch.length && ruch[i].z < r.z) osoba(ruch[i++]); if (r.ruchome === S.odjazd?.rodzaj && r.ruchome) { const q = odjazd(r.ruchome, t - S.odjazd.od); if (q && !q.wys) c.drawImage(r.c, r.x + q.dx, r.y); else if (q) wLocie.push([r, q.wys]); continue; } c.drawImage(r.c, r.x, r.y); if (r.kino) { ekranKina = r.kino; ekranWSali(c, r.kino, t); } if (r.ekran >= 0) { c.imageSmoothingEnabled = true; c.drawImage(obrazTv, ...telebimy[r.ekran]); c.imageSmoothingEnabled = false; } } while (i < ruch.length) osoba(ruch[i++]);
  for (const [{ x, y }, wys] of wLocie) { const r = { x, y, c: maszyna('transportowiecLot') }, k = 1 + wys * .02, w = r.c.width * k, a = r.x - (w - r.c.width) / 2; c.globalAlpha = Math.max(0, .34 - wys * .014); c.filter = 'brightness(0)'; c.drawImage(r.c, a + wys * 6, r.y + wys * 5, w, r.c.height * k); c.filter = 'none'; c.globalAlpha = 1; c.drawImage(r.c, a, r.y - wys * wys * 2.2, w, r.c.height * k); }
  nadGlowami(c, S.pokoj, czasSerwera()); rysujNoc(c, S.pokoj); rysujNuty(c, S.pokoj);
  if (blask) blask();
  // Podczas seansu na sali jest ciemno, a poświata ekranu pada na pierwsze rzędy.
  if (ekranKina) { sciemnij += ((seansTrwa() ? 1 : 0) - sciemnij) * .04; const [x, y, w, h] = ekranKina; if (sciemnij > .01) { c.fillStyle = `rgba(6,4,14,${.62 * sciemnij})`; c.beginPath(); c.rect(0, 0, p.w * P, p.h * P); c.rect(x, y, w, h); c.fill('evenodd'); const g = c.createLinearGradient(0, y + h, 0, y + h + 190); g.addColorStop(0, `rgba(150,170,230,${.26 * sciemnij})`); g.addColorStop(1, 'rgba(150,170,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w + 60, y + h + 190); c.lineTo(x - 60, y + h + 190); c.fill(); } }
  for (const s of dz?.strzaly || []) { const [a, b] = lufa(s.poza, s.k, s.mala); strzal(c, s.x * P + (P - SZ) / 2 + 9 + a, s.y * P + P - WY + 10 + b, s.cel && [s.cel[0] * P + P / 2, s.cel[1] * P - 2], s.ms, 1, s.k === 2 ? 1 : -1, s.tynk); }
  for (const q of dz?.loty || []) { c.fillStyle = 'rgba(20,10,25,.3)'; c.fillRect(q.x * P + 9, q.y * P + P - 4, 6, 2); c.fillStyle = '#1d1720'; c.fillRect(Math.round(q.x * P + 9), Math.round(q.y * P + P - 9 - q.h), 6, 6); c.fillStyle = '#7a8a5a'; c.fillRect(Math.round(q.x * P + 10), Math.round(q.y * P + P - 8 - q.h), 4, 4); }
  for (const w of dz?.wybuchy || []) wybuch(c, w.x * P + P / 2, w.y * P + P - 6, w.co, w.ms, w.dl);
  if (t - ostDzwiek > 250) { ostDzwiek = t; const d = !document.body.classList.contains('przed'), sm = p.patrole?.some(q => q.kto === 'smok') && patrole(S.pokoj).find(q => q.duzy); dzwiek.wejdz(d ? S.pokoj : null); dzwiek.slychac(s ? s.x : (kam[0] + vw / 2) / P, s ? s.y : (kam[1] + vh / 2) / P, ciemno, sm && [sm.x / P, sm.y / P]); }
  // Osoby przy wejściu witają się same, najwyżej raz na minutę; zbyt daleka rozmowa się zamyka.
  if (s) { if (S.rozmowa && odleglosc(S.rozmowa) > 3) rozmawiaj(null); for (const n of S.npc) if (odleglosc(n) <= 2 && !n.dymek && !(t - n.powital < 60000)) { n.powital = t; const w = NPC[n.nr].powitanie; n.dymek = { t: w, r: 'mowa', do: t + 3500 + w.length * 50 }; czytaj({ imie: n.imie, tekst: w, wTle: true }); } }
  // Napisy rysowane są w pełnej rozdzielczości ekranu, żeby były czytelne.
  c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = Math.round(12 * dpr);
  if (!document.body.classList.contains('przed')) {
    c.font = `${fs}px "Trebuchet MS", sans-serif`; const tabl = []; for (const [x, y, d] of p.napisy || []) { const a = x * P * skala + ox, b = y * P * skala + oy, w = c.measureText(d).width + 12 * dpr; c.fillStyle = 'rgba(23,18,29,.82)'; c.fillRect(a - w / 2, b - fs * .75, w, fs * 1.5); c.fillStyle = '#f0cf85'; c.fillText(d, a, b); } for (const [k, d] of Object.entries(p.przejscia)) if (d.napis) { const [x, y] = k.split(',').map(Number), w = c.measureText(d.napis).width + 12 * dpr, dwa = p.przejscia[(x + 1) + ',' + y] ? 1 : .5; let a = (x + dwa) * P * skala + ox, b = (y + (y < 3 || p.ulica ? -.1 : .5)) * P * skala + oy; a = Math.max(w / 2 + lewa * skala + 4, Math.min(W - w / 2 - 4, a)); while (tabl.some(([e, f, g]) => Math.abs(a - e) < (w + g) / 2 + 2 && Math.abs(b - f) < fs * 1.5)) b += fs * 1.6; tabl.push([a, b, w]); c.fillStyle = 'rgba(23,18,29,.82)'; c.fillRect(a - w / 2, b - fs * .75, w, fs * 1.5); c.fillStyle = '#f0cf85'; c.fillText(d.napis, a, b); }
    // Gdy jest ciasno, zostają tylko imiona najważniejsze: własne, mówcy, wskazane myszą, potem gracze.
    const waga = o => o.q.id === S.ja ? 9 : mysz && Math.abs(o.x / P + .5 - mysz[0]) < .6 && mysz[1] > o.y / P - .45 && mysz[1] < o.y / P + 1 ? 10 : o.q.dymek ? 8 : S.sesja.glos?.id === o.q.id ? 7 : o.q.npc ? 5 : o.q.gracz ? 6 : 1, zajete = []; let wskazana = null;
    for (const o of [...os2].sort((q, r) => waga(r) - waga(q))) {
      if (o.bezNazwy) continue;
      const x = (o.x + P / 2) * skala + ox, y = (o.z + (o.sied === 3 ? 4 : 3)) * skala + oy; c.font = `${o.q.id === S.ja ? '700 ' : ''}${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(o.q.imie).width / 2 + 3 * dpr;
      if (waga(o) === 10) { wskazana = [o, x, y]; zajete.push([x, y, w]); continue; }
      if (zajete.some(z => Math.abs(z[1] - y) < fs * 1.1 && Math.abs(z[0] - x) < z[2] + w)) continue; zajete.push([x, y, w]);
      c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(23,18,29,.9)'; c.lineJoin = 'round'; c.strokeText(o.q.imie, x, y); c.fillStyle = o.q.id === S.ja ? '#ffd866' : S.sesja.glos?.id === o.q.id && S.pokoj === 'senat' ? '#8fe39a' : o.q.gosc ? '#d5c8d8' : o.q.npc ? '#a8dcc8' : o.q.akt ? '#f0d8a8' : '#fff'; c.fillText(o.q.imie, x, y);
    }
    // Wskazana myszą postać: od razu widać, kto to i jakie nosi tytuły.
    cv.style.cursor = S.stawiam ? 'crosshair' : wskazana ? 'pointer' : 'default';
    if (wskazana && $('wizytowka').hidden) {
      const [o, x, y] = wskazana, g = Math.round(14 * dpr), ms = Math.round(11 * dpr), mala = `${ms}px "Trebuchet MS", sans-serif`; c.font = mala; const u = (o.q.gosc ? ['gość'] : o.q.tytuly || []).flatMap(v => lamDymek(v, 330 * dpr)); c.font = `700 ${g}px "Trebuchet MS", sans-serif`; let w = c.measureText(o.q.imie).width; c.font = mala; w = Math.max(w, ...u.map(v => c.measureText(v).width)); w += 16 * dpr;
      const h = (u.length ? 28 : 24) * dpr + u.length * ms * 1.35, a = Math.max(lewa * skala + 4, Math.min(W - w - 4, x - w / 2)), b = Math.max(4, Math.min(H - h - 4, y - fs * .8)); c.fillStyle = '#f0cf85'; c.fillRect(a - dpr, b - dpr, w + 2 * dpr, h + 2 * dpr); c.fillStyle = '#231a2b'; c.fillRect(a, b, w, h);
      c.font = `700 ${g}px "Trebuchet MS", sans-serif`; c.fillStyle = '#fff'; c.fillText(o.q.imie, a + w / 2, b + 13 * dpr); c.font = mala; c.fillStyle = '#d5c8d8'; u.forEach((v, n) => c.fillText(v, a + w / 2, b + 24 * dpr + ms * 1.35 * (n + .5)));
    }
    if (obokTv()) { const j = ja(), dal = q => Math.hypot(q[0] + q[2] / 2 - j.x * P, q[1] + q[3] - j.y * P), [a, b, w0] = [...telebimy].sort((q, w) => dal(q) - dal(w))[0], x = Math.max(lewa * skala + 90 * dpr, Math.min(W - 90 * dpr, (a + w0 / 2) * skala + ox)), y = Math.max(fs, b * skala + oy - fs), tekst = 'E: oglądaj TVKorona'; c.font = `700 ${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(tekst).width + 12 * dpr; c.fillStyle = 'rgba(23,18,29,.88)'; c.fillRect(x - w / 2, y - fs * .8, w, fs * 1.6); c.fillStyle = '#f0c64a'; c.fillText(tekst, x, y); }
    if (ekranKina && !S.rozmowa) { const tekst = seansTrwa() ? 'E: oglądaj w dużym oknie' : 'E: wybierz film'; c.font = `700 ${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(tekst).width + 12 * dpr, x = Math.max(lewa * skala + w / 2 + 4, Math.min(W - w / 2 - 4, (ekranKina[0] + ekranKina[2] / 2) * skala + ox)), y = Math.min(H - fs * 2, Math.max(fs * 2, (ekranKina[1] + ekranKina[3] + 7) * skala + oy)); c.fillStyle = 'rgba(23,18,29,.88)'; c.fillRect(x - w / 2, y - fs * .8, w, fs * 1.6); c.fillStyle = '#f0c64a'; c.fillText(tekst, x, y); }
    const blisko = !S.rozmowa && najblizszy(), wsiad = !S.rozmowa && !blisko && przyPojezdzie();
    if (wsiad) { const s0 = os2.find(o => o.q.id === S.ja); if (s0) { c.font = `700 ${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(wsiad.napis).width + 12 * dpr, x = Math.max(lewa * skala + w / 2 + 4, Math.min(W - w / 2 - 4, (s0.x + P / 2) * skala + ox)), y = (s0.y - 26) * skala + oy; c.fillStyle = 'rgba(23,18,29,.88)'; c.fillRect(x - w / 2, y - fs * .8, w, fs * 1.6); c.fillStyle = '#f0cf85'; c.fillText(wsiad.napis, x, y); } }
    for (const o of os2) {
      if (o.q === blisko && !o.q.dymek) { const x = (o.x + P / 2) * skala + ox, y = (o.y - 22) * skala + oy, tekst = 'E: porozmawiaj'; c.font = `700 ${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(tekst).width + 12 * dpr; c.fillStyle = 'rgba(23,18,29,.88)'; c.fillRect(x - w / 2, y - fs * .8, w, fs * 1.6); c.fillStyle = '#a8dcc8'; c.fillText(tekst, x, y); }
      const x = (o.x + P / 2) * skala + ox; let y = (o.y - 14 - (o.wstal || 0)) * skala + oy; const g = o.q.gest; if (g) { if (t < g.do) { gest(c, g.g, x, y, Math.max(1, Math.round(skala * .8))); y -= 16 * skala * .8; } else o.q.gest = null; }
      const d = o.q.dymek; if (!d) continue; if (t > d.do) { o.q.dymek = null; continue; }
      const f = Math.round(14 * dpr); c.font = `${d.r === 'akcja' ? 'italic ' : ''}${f}px "Trebuchet MS", sans-serif`; const l = lamDymek(d.t, 230 * dpr), w = Math.max(...l.map(v => c.measureText(v).width)) + 18 * dpr, h = l.length * f * 1.25 + 10 * dpr, u = Math.max(2, Math.round(dpr * 2)), a = Math.max(lewa * skala + 6, Math.min(W - w - 6, x - w / 2)), b = Math.max(6, y - h - 4 * u);
      c.fillStyle = '#1d1720'; c.fillRect(a - u, b, w + 2 * u, h); c.fillRect(a, b - u, w, h + 2 * u); c.fillStyle = d.r === 'szept' ? '#cfe4ee' : d.r === 'akcja' ? '#eadcf0' : '#fffaf0'; c.fillRect(a, b, w, h); c.fillStyle = '#1d1720'; c.fillRect(x - 2 * u, b + h, 4 * u, 2 * u); c.fillStyle = '#fffaf0'; c.fillRect(x - u, b + h - 1, 2 * u, 2 * u); c.fillStyle = '#241a28'; l.forEach((v, n) => c.fillText(v, a + w / 2, b + 5 * dpr + f * 1.25 * (n + .5)));
    }
  }
}

podlacz({ zegar: czasSerwera, wyslij, naCiszej: v => { dzwiek.sciszWszystko(v); if (v) { cisza(); klawisze = []; } }, prawo: k => !!k && (S.admin || k.kto === S.ja) });

// --- Wejście ---------------------------------------------------------------------------------------
let sposob; function zakladka(z) { sposob = z; document.querySelectorAll('[data-z]').forEach(b => { b.classList.toggle('wybrany', b.dataset.z === z); b.ariaPressed = b.dataset.z === z; }); document.querySelectorAll('[data-s]').forEach(d => d.hidden = d.dataset.s !== z); $('bladW').textContent = ''; }
document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zakladka(b.dataset.z); document.querySelector(`[data-s=${b.dataset.z}] input`).focus(); });
$('fWejscie').onsubmit = e => { e.preventDefault(); $('bladW').textContent = ''; const v = $({ kod: 'kod', gosc: 'imieG', haslo: 'haslo' }[sposob]).value.trim(); if (!v) return $('bladW').textContent = { kod: 'Wpisz kod postaci.', gosc: 'Wpisz imię postaci.', haslo: 'Wpisz hasło.' }[sposob]; polacz(sposob === 'gosc' ? { imie: v, wyglad: kG.daj() } : { [sposob]: v }); };
wczytajHerby().then(() => {
  const z = location.hash.match(/^#kod=([\w-]+)/)?.[1]; if (z) history.replaceState(null, '', location.pathname); const kod = z || sessionStorage.getItem('kod');
  zakladka(kod ? 'kod' : 'gosc'); if (kod) { $('kod').value = kod; polacz({ kod }); } requestAnimationFrame(klatka);
});
