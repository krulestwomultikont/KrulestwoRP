import { POKOJE, RUCH, wolne, siedzenie, GATUNKI, NAKRYCIA, STROJE, SZCZEGOLY, KOLORY, GESTY, ORSZAKI } from './mapy.js';
import { NPC } from './npc.js';
import { SCENY } from './sceny.js';
import * as dzwiek from './dzwiek.js';
import { zgoda, ustawZgode } from './youtube.js';
import { odbierzTv, rysujTv, telebim, przyTelebimie, ustawEmisje, naZywo } from './tv.js';
import { WYDANIA, CO_ILE, chwila, dlugoscWydania } from './wiadomosci.js';
import { BARWY, WLOSY, SKORY, los, wygladZBazy, DOMYSLNE } from './dobor.js';
import { podwyzszenie, P, SZ, WY, scena, patrole, postac, gest, wczytajHerby, straznik, noc, rysujNoc, rysujNuty } from './grafika.js';

const $ = id => document.getElementById(id);
const el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d.filter(x => x != null && x !== false)); return e; };
const guzik = (tekst, f, klasa = '', o = {}) => el('button', { type: 'button', textContent: tekst, className: klasa, onclick: f, ...o });
const cv = $('gra'), c = cv.getContext('2d');
const KROK = 145;

const S = { pokoj: 'plac', ja: null, admin: false, postacie: new Map(), sesja: {}, kolejki: { senat: [], tron: [] }, lista: [], goscie: true, w: null, dane: null, stawiam: null, otwarta: null, scena: null, zScena: null, npc: [], rozmowa: null };
let klawisze = [], czekamDo = 0, ostKrok = 0, kam = null, skala = 3, zoom = 0, mysz = null, ostT = 0, ostDzwiek = 0;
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
function naWejscie(t) { document.body.className = 'przed'; $('wejscie').hidden = false; $('admin').hidden = true; S.ja = null; S.admin = false; S.postacie.clear(); S.pokoj = 'plac'; kam = null; S.srodek = null; $('wizytowka').hidden = $('napis').hidden = $('tv').hidden = true; rozmawiaj(null); S.npc = []; S.scena = null; stawiaj(null); $('bladW').textContent = t || ''; }
$('wyjdz').onclick = () => { clearTimeout(ponowT); sessionStorage.removeItem('kod'); if (S.w) { S.w.onclose = S.w.onmessage = null; S.w.close(); S.w = null; } S.dane = null; klawisze = []; $('tekst').value = ''; $('kod').value = ''; naWejscie(); };

function wstaw(p) {
  const s = S.postacie.get(p.id);
  if (s) { const skok = !!s.marsz || Math.abs(s.x - p.x) + Math.abs(s.y - p.y) > 1; s.marsz = null; Object.assign(s, p); if (skok) { s.ax = p.x; s.ay = p.y; s.t = 0; } if (skok || s.orszakJest !== p.orszak) { s.orszak = p.orszak; s.orszakJest = null; } }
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
      Object.assign(S, { pokoj: d.pokoj, ja: d.ja, admin: d.admin, sesja: d.sesja, kolejki: d.kolejki, scena: d.scena || null }); ustawEmisje(d.wydanie, d.czas); S.maTv = d.tv !== undefined; if (S.maTv) odbierzTv(d.tv); if (zmiana) { rozmawiaj(null); if (!S.maTv && !powt) ogladaj(false); wyborTv(); }
      if (zmiana || !S.npc.length) S.npc = NPC.flatMap((n, i) => n.pokoj === d.pokoj ? [{ id: 'npc:' + i, npc: true, nr: i, imie: n.imie, tytuly: [n.tytul], wyglad: n.wyglad, x: n.x, y: n.y, ax: n.x, ay: n.y, k: n.k, t: 0, kroki: 0 }] : []); S.postacie.clear(); d.postacie.forEach(wstaw);
      if (zmiana) { kam = null; S.srodek = null; $('napis').hidden = true; const n = $('tytul'); n.style.animation = 'none'; n.offsetWidth; n.style.animation = ''; if (S.stawiam?.pokoj !== d.pokoj) stawiaj(null); }
      czekamDo = 0; $('wizytowka').hidden = true; $('admin').hidden = !S.admin; document.body.classList.toggle('rez', S.admin);
      $('nazwaPokoju').textContent = POKOJE[d.pokoj].nazwa; $('opisPokoju').textContent = POKOJE[d.pokoj].opis; $('idzDo').value = d.pokoj;
      $('log').replaceChildren(); d.log.forEach(m => wiad(m, true)); $('log').scrollTop = 1e9; sprawy(); jako(); lista(); break;
    }
    case 'postac': wstaw(d.p); if (d.p.id === S.ja) { jako(); sprawy(); } break;
    case 'znika': S.postacie.delete(d.id); break;
    case 'ruch': { const s = S.postacie.get(d.id); if (!s) break; s.marsz = null; if (d.id === S.ja) { s.serwer = d; if (d.cofnij) { s.x = s.ax = d.x; s.y = s.ay = d.y; czekamDo = performance.now() + 250; } } else rusz(s, d.x, d.y, d.k); break; }
    case 'wiad': wiad(d.m); break;
    case 'gest': { const s = S.postacie.get(d.id); if (s) s.gest = { g: d.g, do: performance.now() + 3500 }; break; }
    case 'sesja': S.sesja = d.sesja; S.kolejki = d.kolejki; sprawy(); break;
    case 'marsz': { const s = S.postacie.get(d.id); if (!s) break; s.serwer = null; s.marsz = { droga: d.droga, k: d.k, od: performance.now(), i: 0 }; if (S.scena) S.mowca = d.id; break; }
    case 'tv': odbierzTv(d.tv); break;
    case 'wydanie': ustawEmisje(d.wydanie, d.czas); break;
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
  if (m.r === 'edykt') ogloszenie(m.imie, m.tekst);
  if (m.r === 'laska') ogloszenie(POKOJE[S.pokoj].nazwa, m.tekst);
  const s = S.postacie.get(m.id) || S.npc.find(n => n.id === m.id); if (s && m.r !== 'ooc') s.dymek = { t: m.r === 'akcja' ? `* ${m.tekst} *` : m.tekst, r: m.r, do: performance.now() + Math.min(12000, 3500 + m.tekst.length * 60) };
}
function jako() {
  const p = ja(), j = $('jako');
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
  return { daj: () => ({ ...w }), ustaw: (n, od0) => { w = od0 ? { ...PUSTY, ...n } : { ...w, ...n }; pokaz(); } };
}
const kG = kreator($('kreatorG'), true), kP = kreator($('kreatorP'));
kG.ustaw({ u: los(BARWY), w: los(WLOSY), s: los(SKORY) });

// --- Reżyserka -----------------------------------------------------------------------------
for (const [n, p] of Object.entries(POKOJE)) $('idzDo').append(el('option', { value: n, textContent: p.nazwa }));
for (const [n, [t]] of Object.entries(ORSZAKI)) $('orszakP').append(el('option', { value: n, textContent: t }));
$('idzDo').onchange = e => { admin('pokoj', { pokoj: e.target.value }); cv.focus(); };
function zwin(z) { $('admin').classList.toggle('zwiniety', z); $('zwin').textContent = z ? 'Rozwiń' : 'Zwiń'; $('zwin').ariaExpanded = !z; }
$('zwin').onclick = () => zwin(!$('admin').classList.contains('zwiniety'));
$('edykt').onclick = edykt; $('nowa').onclick = () => edytuj(); $('szukajP').oninput = () => lista();
$('goscie').onclick = () => admin('goscie');
$('nadajCo').append(...WYDANIA.map((w, i) => el('option', { value: i, textContent: w.tytul }))); $('nadajB').onclick = () => { admin('wydanie', { nr: +$('nadajCo').value }); $('nadajCo').selectedIndex = (+$('nadajCo').value + 1) % WYDANIA.length; powiedz('Wydanie jest na antenie. Leci w studiu, w Gospodzie i na placu.', true); cv.focus(); };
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
const odleglosc = n => { const s = ja(); return s ? Math.max(Math.abs(s.x - n.x), Math.abs(s.y - n.y)) : S.admin ? 0 : 99; };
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
$('tvCo').append(el('option', { value: 'zywo', textContent: 'Na żywo' }), ...WYDANIA.map((w, i) => el('option', { value: i, textContent: `Wiadomości: ${w.tytul}` })));
$('tvCo').onchange = () => { const v = $('tvCo').value; pusc(v === 'zywo' ? null : +v); $('tvCo').blur(); cv.focus(); }; $('tvZamknij').onclick = () => ogladaj(false); $('tvPrzycisk').onclick = () => { ogladaj($('tv').hidden); $('tvPrzycisk').blur(); };
// Dźwięk wydania: pełny w dużym oknie i w studiu, cichszy przy telebimach.
function sluchajTv(s, p) {
  const okno = !$('tv').hidden, t = powt && Date.now() - powt.od; if (powt && t >= dlugoscWydania(powt.nr)) { if (S.maTv) pusc(null); else ogladaj(false); }
  const w = powt ? chwila(powt.nr, Date.now() - powt.od) : S.maTv ? naZywo() : null; let v = okno || S.pokoj === 'telewizja' ? 1 : 0;
  if (!v && w && (s || kam)) { const [x, y] = s ? [s.x + .5, s.y + .5] : [(kam[0] + cv.width / skala / 2) / P, (kam[1] + cv.height / skala / 2) / P]; for (const [a, b, c, d] of p.telebimy) v = Math.max(v, .6 * Math.max(0, 1 - Math.hypot((a + c / 2) / P - x, (b + d) / P - y) / 13)); }
  dzwiek.graWydanie(w && { ...w, zrodlo: powt ? 'p' : 'z' }, document.body.classList.contains('przed') ? 0 : v);
  // W studiu Danusia czyta wydanie na głos.
  if (S.pokoj === 'telewizja' && !powt && w?.co === 'mowa') { const n = S.npc.find(n => n.imie === 'Danusia'); if (n && n.wyd !== w.klucz) { n.wyd = w.klucz; n.dymek = { t: w.tekst, r: 'mowa', do: performance.now() + w.dl - w.ms }; } }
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
  if (e.key === 'Escape') { stawiaj(null); rozmawiaj(null); $('wizytowka').hidden = true; if (document.activeElement === $('tekst')) cv.focus(); return; }
  if (pisze()) return;
  if (e.code in KIER) { e.preventDefault(); const k = KIER[e.code]; if (!klawisze.includes(k)) klawisze.unshift(k); }
  else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); $('tekst').focus(); }
  else if (e.code === 'KeyE') { const n = S.rozmowa ? null : najblizszy(); if (n || S.rozmowa) { e.preventDefault(); rozmawiaj(n); } else if (!$('tv').hidden) ogladaj(false); else if (obokTv()) { e.preventDefault(); ogladaj(true); } }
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
  const q = [...S.postacie.values(), ...S.npc].filter(p => p.id !== S.ja && Math.abs(p.x + .5 - wx) < .6 && wy > p.y - .45 && wy < p.y + 1).sort((a, b) => b.y - a.y)[0];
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
  chodz(t); const { p, tlo, rzeczy, telebimy } = scena(S.pokoj), obrazTv = (telebimy.length || !$('tv').hidden) && rysujTv(t); if (!$('tv').hidden) { const q = $('tvObraz').getContext('2d'); q.drawImage(powt ? rysujTv(t, powt) : obrazTv, 0, 0); } sluchajTv(ja(), scena(S.pokoj)); skala = Math.max(1, Math.min(Math.round(5 * dpr), Math.max(Math.round(Math.min(W / ((innerWidth < 820 ? 11 : 17) * P), H / (12 * P))), Math.floor(Math.min((W - (S.admin && innerWidth > 820 ? 310 * dpr : 0)) / ((p.w + 1) * P), H / ((p.h + 2) * P)))) + zoom)); const vw = W / skala, vh = H / skala, s = ja();
  // Panel reżyserki zasłania lewą część obrazu, więc środek widoku jest przesunięty.
  const lewa = S.admin && !$('admin').classList.contains('zwiniety') && innerWidth > 820 ? 310 * dpr / skala : 0;
  let cx = p.w * P / 2, cy = p.h * P / 2; if (s) { const [a, b] = gdzie(s, t); cx = a * P + P / 2; cy = b * P + 4; } else if (S.srodek) [cx, cy] = S.srodek; else if (S.scena) { const m = S.postacie.get(S.scena.stoi) || S.postacie.get(S.mowca); if (m) { S.mowca = m.id; cx = m.x * P + P / 2; cy = m.y * P + 4; } }
  const os = (sr, wid, roz, m) => roz + 2 * 8 <= wid - m ? roz / 2 - (wid + m) / 2 : Math.max(-8 - m, Math.min(roz + 8 - wid, sr - (wid + m) / 2)), cel = [os(cx, vw, p.w * P, lewa), os(cy, vh, p.h * P, 0)];
  if (!kam) kam = cel; else kam = kam.map((v, i) => Math.abs(cel[i] - v) < .3 ? cel[i] : v + (cel[i] - v) * .18);
  const ox = -Math.round(kam[0] * skala), oy = -Math.round(kam[1] * skala);
  c.setTransform(1, 0, 0, 1, 0, 0); const dwor = S.pokoj === 'plac' || p.dwor, ciemno = noc(); c.fillStyle = dwor ? '#47703a' : '#17121d'; c.fillRect(0, 0, W, H); if (dwor && ciemno) { c.fillStyle = `rgba(12,16,52,${.68 * ciemno})`; c.fillRect(0, 0, W, H); } c.imageSmoothingEnabled = false; c.setTransform(skala, 0, 0, skala, ox, oy); c.drawImage(tlo, 0, 0);
  // Pary z balu krążą w tańcu, dopóki nikt ich nie przejmie.
  const tance = new Map(); if (S.scena?.id === 'bal') for (const [imie, x, y, , para] of SCENY.bal.obsada) if (para !== undefined) tance.set(imie, [x, y, para]);
  const osobno = q => { const [x, y, idzie] = gdzie(q, t), d = tance.get(q.imie);
    if (d && !idzie && q.id !== S.ja && !q.gracz && q.x === d[0] && q.y === d[1]) { const sr = SCENY.bal.obsada.find(o => o[4] === d[2])[1] + .5, f = t / 900 + d[2] * .8 + (d[0] > sr ? 0 : Math.PI), a = Math.cos(f), b = Math.sin(f); return { q, taniec: true, x: (sr + a * .5) * P, y: (y + b * .28) * P, z: (y + b * .28 + 1) * P, sied: -1, k: Math.abs(a) > .5 ? (a > 0 ? 1 : 2) : b > 0 ? 3 : 0, f: 1 + Math.floor(t / 300 + d[2]) % 2 }; }
    const sied = idzie || S.scena?.stoi === q.id ? -1 : siedzenie(p, q.x, q.y); return { q, x: x * P, y: y * P, z: (y + 1) * P, idzie, sied, ...(S.scena?.stoi === q.id && !idzie && siedzenie(p, q.x, q.y) >= 0 && { k: siedzenie(p, q.x, q.y), wstal: 10 }) }; };
  const os2 = [...S.postacie.values(), ...S.npc].map(osobno).sort((a, b) => a.z - b.z); let i = 0;
  const swita = [...S.postacie.values()].flatMap(s => { if (s.orszak && s.orszakJest !== s.orszak || !s.orszak && s.swita?.length) zbierzOrszak(s); return (s.swita || []).map(f => { const [x, y, idzie] = gdzie(f, t), kr = idzie ? 1 + f.kroki % 2 : 0; return { obraz: postac(f.wyglad, f.k, kr), krok: kr === 1 ? 1 : 0, x: x * P, y: y * P, z: (y + 1) * P - .1 }; }); });
  const osoba = o => {
    if (o.duzy) { c.fillStyle = 'rgba(20,10,25,.3)'; c.fillRect(Math.round(o.x) - 26, o.z - 6, 78, 8); return c.drawImage(o.duzy, Math.round(o.x * skala) / skala + P / 2 - o.smok.w / 2, Math.round(o.y * skala) / skala + P - o.smok.h + 2); }
    if (o.obraz) { const px = Math.round(o.x * skala) / skala + (P - SZ) / 2; c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 9, o.z - 4, 16, 3); return c.drawImage(o.obraz, px, Math.round(o.y * skala) / skala + P - WY - 2 - o.krok); }
    const k = o.sied >= 0 ? o.sied : o.k ?? o.q.k, f = o.f ?? (o.idzie ? 1 + o.q.kroki % 2 : 0), g = postac(o.q.wyglad, k, f), px = Math.round(o.x * skala) / skala + (P - SZ) / 2, wyzej = podwyzszenie(o.q.wyglad, S.pokoj, o.x / P, o.y / P, o.sied >= 0);
    if (o.wstal) c.drawImage(g, 0, 0, SZ, WY - 2, px, o.y + P - WY - 2 - o.wstal, SZ, WY - 2); else if (o.sied < 0) { c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 11, o.z - 4, 12, 3); c.drawImage(g, px, Math.round(o.y * skala) / skala + P - WY - 2 - wyzej - ((o.idzie || o.taniec) && f === 1 ? 1 : 0)); } else c.drawImage(g, 0, 0, SZ, WY - 4, px, o.y - wyzej - (o.sied === 3 ? 15 : 14), SZ, WY - 4);
    if (o.q.id === S.ja) { c.fillStyle = '#ffd866'; const b = Math.round(Math.sin(t / 250)); c.fillRect(px + 15, o.y - 20 + b, 4, 1); c.fillRect(px + 16, o.y - 19 + b, 2, 1); }
  };
  const ruch = [...os2, ...swita, ...patrole(S.pokoj)].sort((a, b) => a.z - b.z);
  for (const r of rzeczy) { while (i < ruch.length && ruch[i].z < r.z) osoba(ruch[i++]); c.drawImage(r.c, r.x, r.y); if (r.ekran >= 0) { c.imageSmoothingEnabled = true; c.drawImage(obrazTv, ...telebimy[r.ekran]); c.imageSmoothingEnabled = false; } } while (i < ruch.length) osoba(ruch[i++]); rysujNoc(c, S.pokoj); rysujNuty(c, S.pokoj);
  if (t - ostDzwiek > 250) { ostDzwiek = t; const d = !document.body.classList.contains('przed'), sm = p.patrole?.some(q => q.kto === 'smok') && patrole(S.pokoj).find(q => q.duzy); dzwiek.wejdz(d ? S.pokoj : null); dzwiek.slychac(s ? s.x : (kam[0] + vw / 2) / P, s ? s.y : (kam[1] + vh / 2) / P, ciemno, sm && [sm.x / P, sm.y / P]); }
  // Osoby przy wejściu witają się same, najwyżej raz na minutę; zbyt daleka rozmowa się zamyka.
  if (s) { if (S.rozmowa && odleglosc(S.rozmowa) > 3) rozmawiaj(null); for (const n of S.npc) if (odleglosc(n) <= 2 && !n.dymek && !(t - n.powital < 60000)) { n.powital = t; const w = NPC[n.nr].powitanie; n.dymek = { t: w, r: 'mowa', do: t + 3500 + w.length * 50 }; } }
  // Napisy rysowane są w pełnej rozdzielczości ekranu, żeby były czytelne.
  c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = Math.round(12 * dpr);
  if (!document.body.classList.contains('przed')) {
    c.font = `${fs}px "Trebuchet MS", sans-serif`; const tabl = []; for (const [x, y, d] of p.napisy || []) { const a = x * P * skala + ox, b = y * P * skala + oy, w = c.measureText(d).width + 12 * dpr; c.fillStyle = 'rgba(23,18,29,.82)'; c.fillRect(a - w / 2, b - fs * .75, w, fs * 1.5); c.fillStyle = '#f0cf85'; c.fillText(d, a, b); } for (const [k, d] of Object.entries(p.przejscia)) if (d.napis) { const [x, y] = k.split(',').map(Number), w = c.measureText(d.napis).width + 12 * dpr, dwa = p.przejscia[(x + 1) + ',' + y] ? 1 : .5; let a = (x + dwa) * P * skala + ox, b = (y + (y < 3 || S.pokoj === 'plac' ? -.1 : .5)) * P * skala + oy; a = Math.max(w / 2 + lewa * skala + 4, Math.min(W - w / 2 - 4, a)); while (tabl.some(([e, f, g]) => Math.abs(a - e) < (w + g) / 2 + 2 && Math.abs(b - f) < fs * 1.5)) b += fs * 1.6; tabl.push([a, b, w]); c.fillStyle = 'rgba(23,18,29,.82)'; c.fillRect(a - w / 2, b - fs * .75, w, fs * 1.5); c.fillStyle = '#f0cf85'; c.fillText(d.napis, a, b); }
    // Gdy jest ciasno, zostają tylko imiona najważniejsze: własne, mówcy, wskazane myszą, potem gracze.
    const waga = o => o.q.id === S.ja ? 9 : mysz && Math.abs(o.x / P + .5 - mysz[0]) < .6 && mysz[1] > o.y / P - .45 && mysz[1] < o.y / P + 1 ? 10 : o.q.dymek ? 8 : S.sesja.glos?.id === o.q.id ? 7 : o.q.npc ? 5 : o.q.gracz ? 6 : 1, zajete = []; let wskazana = null;
    for (const o of [...os2].sort((q, r) => waga(r) - waga(q))) {
      const x = (o.x + P / 2) * skala + ox, y = (o.z + (o.sied === 3 ? 4 : 3)) * skala + oy; c.font = `${o.q.id === S.ja ? '700 ' : ''}${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(o.q.imie).width / 2 + 3 * dpr;
      if (waga(o) === 10) { wskazana = [o, x, y]; zajete.push([x, y, w]); continue; }
      if (zajete.some(z => Math.abs(z[1] - y) < fs * 1.1 && Math.abs(z[0] - x) < z[2] + w)) continue; zajete.push([x, y, w]);
      c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(23,18,29,.9)'; c.lineJoin = 'round'; c.strokeText(o.q.imie, x, y); c.fillStyle = o.q.id === S.ja ? '#ffd866' : S.sesja.glos?.id === o.q.id && S.pokoj === 'senat' ? '#8fe39a' : o.q.gosc ? '#d5c8d8' : o.q.npc ? '#a8dcc8' : '#fff'; c.fillText(o.q.imie, x, y);
    }
    // Wskazana myszą postać: od razu widać, kto to i jakie nosi tytuły.
    cv.style.cursor = S.stawiam ? 'crosshair' : wskazana ? 'pointer' : 'default';
    if (wskazana && $('wizytowka').hidden) {
      const [o, x, y] = wskazana, g = Math.round(14 * dpr), ms = Math.round(11 * dpr), mala = `${ms}px "Trebuchet MS", sans-serif`; c.font = mala; const u = (o.q.gosc ? ['gość'] : o.q.tytuly || []).flatMap(v => lamDymek(v, 330 * dpr)); c.font = `700 ${g}px "Trebuchet MS", sans-serif`; let w = c.measureText(o.q.imie).width; c.font = mala; w = Math.max(w, ...u.map(v => c.measureText(v).width)); w += 16 * dpr;
      const h = (u.length ? 28 : 24) * dpr + u.length * ms * 1.35, a = Math.max(lewa * skala + 4, Math.min(W - w - 4, x - w / 2)), b = Math.max(4, Math.min(H - h - 4, y - fs * .8)); c.fillStyle = '#f0cf85'; c.fillRect(a - dpr, b - dpr, w + 2 * dpr, h + 2 * dpr); c.fillStyle = '#231a2b'; c.fillRect(a, b, w, h);
      c.font = `700 ${g}px "Trebuchet MS", sans-serif`; c.fillStyle = '#fff'; c.fillText(o.q.imie, a + w / 2, b + 13 * dpr); c.font = mala; c.fillStyle = '#d5c8d8'; u.forEach((v, n) => c.fillText(v, a + w / 2, b + 24 * dpr + ms * 1.35 * (n + .5)));
    }
    if (obokTv()) { const [a, b, w0] = telebimy[0], x = Math.max(lewa * skala + 90 * dpr, Math.min(W - 90 * dpr, (a + w0 / 2) * skala + ox)), y = Math.max(fs, b * skala + oy - fs), tekst = 'E: oglądaj TVKorona'; c.font = `700 ${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(tekst).width + 12 * dpr; c.fillStyle = 'rgba(23,18,29,.88)'; c.fillRect(x - w / 2, y - fs * .8, w, fs * 1.6); c.fillStyle = '#f0c64a'; c.fillText(tekst, x, y); }
    const blisko = !S.rozmowa && najblizszy();
    for (const o of os2) {
      if (o.q === blisko && !o.q.dymek) { const x = (o.x + P / 2) * skala + ox, y = (o.y - 22) * skala + oy, tekst = 'E: porozmawiaj'; c.font = `700 ${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(tekst).width + 12 * dpr; c.fillStyle = 'rgba(23,18,29,.88)'; c.fillRect(x - w / 2, y - fs * .8, w, fs * 1.6); c.fillStyle = '#a8dcc8'; c.fillText(tekst, x, y); }
      const x = (o.x + P / 2) * skala + ox; let y = (o.y - 14 - (o.wstal || 0)) * skala + oy; const g = o.q.gest; if (g) { if (t < g.do) { gest(c, g.g, x, y, Math.max(1, Math.round(skala * .8))); y -= 16 * skala * .8; } else o.q.gest = null; }
      const d = o.q.dymek; if (!d) continue; if (t > d.do) { o.q.dymek = null; continue; }
      const f = Math.round(14 * dpr); c.font = `${d.r === 'akcja' ? 'italic ' : ''}${f}px "Trebuchet MS", sans-serif`; const l = lamDymek(d.t, 230 * dpr), w = Math.max(...l.map(v => c.measureText(v).width)) + 18 * dpr, h = l.length * f * 1.25 + 10 * dpr, u = Math.max(2, Math.round(dpr * 2)), a = Math.max(lewa * skala + 6, Math.min(W - w - 6, x - w / 2)), b = Math.max(6, y - h - 4 * u);
      c.fillStyle = '#1d1720'; c.fillRect(a - u, b, w + 2 * u, h); c.fillRect(a, b - u, w, h + 2 * u); c.fillStyle = d.r === 'szept' ? '#cfe4ee' : d.r === 'akcja' ? '#eadcf0' : '#fffaf0'; c.fillRect(a, b, w, h); c.fillStyle = '#1d1720'; c.fillRect(x - 2 * u, b + h, 4 * u, 2 * u); c.fillStyle = '#fffaf0'; c.fillRect(x - u, b + h - 1, 2 * u, 2 * u); c.fillStyle = '#241a28'; l.forEach((v, n) => c.fillText(v, a + w / 2, b + 5 * dpr + f * 1.25 * (n + .5)));
    }
  }
}

// --- Wejście ---------------------------------------------------------------------------------------
let sposob; function zakladka(z) { sposob = z; document.querySelectorAll('[data-z]').forEach(b => { b.classList.toggle('wybrany', b.dataset.z === z); b.ariaPressed = b.dataset.z === z; }); document.querySelectorAll('[data-s]').forEach(d => d.hidden = d.dataset.s !== z); $('bladW').textContent = ''; }
document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zakladka(b.dataset.z); document.querySelector(`[data-s=${b.dataset.z}] input`).focus(); });
$('fWejscie').onsubmit = e => { e.preventDefault(); $('bladW').textContent = ''; const v = $({ kod: 'kod', gosc: 'imieG', haslo: 'haslo' }[sposob]).value.trim(); if (!v) return $('bladW').textContent = { kod: 'Wpisz kod postaci.', gosc: 'Wpisz imię postaci.', haslo: 'Wpisz hasło.' }[sposob]; polacz(sposob === 'gosc' ? { imie: v, wyglad: kG.daj() } : { [sposob]: v }); };
wczytajHerby().then(() => {
  const z = location.hash.match(/^#kod=([\w-]+)/)?.[1]; if (z) history.replaceState(null, '', location.pathname); const kod = z || sessionStorage.getItem('kod');
  zakladka(kod ? 'kod' : 'gosc'); if (kod) { $('kod').value = kod; polacz({ kod }); } requestAnimationFrame(klatka);
});
