import { POKOJE, RUCH, wolne, siedzenie, GATUNKI, NAKRYCIA, STROJE, SZCZEGOLY, KOLORY, GESTY } from './mapy.js';
import { BARWY, WLOSY, SKORY, los, wygladZBazy, DOMYSLNE } from './dobor.js';
import { P, SZ, WY, scena, patrole, postac, gest, wczytajHerby } from './grafika.js';

const $ = id => document.getElementById(id);
const el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d.filter(x => x != null && x !== false)); return e; };
const guzik = (tekst, f, klasa = '', o = {}) => el('button', { type: 'button', textContent: tekst, className: klasa, onclick: f, ...o });
const cv = $('gra'), c = cv.getContext('2d');
const KROK = 145;

const S = { pokoj: 'plac', ja: null, admin: false, postacie: new Map(), sesja: {}, kolejki: { senat: [], tron: [] }, lista: [], goscie: true, w: null, dane: null, stawiam: null, otwarta: null };
let klawisze = [], czekamDo = 0, ostKrok = 0, kam = null, skala = 3, zoom = 0, mysz = null, ostT = 0;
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
function naWejscie(t) { document.body.className = 'przed'; $('wejscie').hidden = false; $('admin').hidden = true; S.ja = null; S.admin = false; S.postacie.clear(); S.pokoj = 'plac'; kam = null; S.srodek = null; $('wizytowka').hidden = $('napis').hidden = true; stawiaj(null); $('bladW').textContent = t || ''; }
$('wyjdz').onclick = () => { clearTimeout(ponowT); sessionStorage.removeItem('kod'); if (S.w) { S.w.onclose = S.w.onmessage = null; S.w.close(); S.w = null; } S.dane = null; klawisze = []; $('tekst').value = ''; $('kod').value = ''; naWejscie(); };

function wstaw(p) {
  const s = S.postacie.get(p.id);
  if (s) { const skok = Math.abs(s.x - p.x) + Math.abs(s.y - p.y) > 1; Object.assign(s, p); if (skok) { s.ax = p.x; s.ay = p.y; s.t = 0; } }
  else S.postacie.set(p.id, { ...p, ax: p.x, ay: p.y, t: 0, kroki: 0 });
}
const gdzie = (s, t) => { const f = Math.min(1, (t - s.t) / KROK); return [s.ax + (s.x - s.ax) * f, s.ay + (s.y - s.ay) * f, f < 1]; };
function rusz(s, x, y, k) { const t = performance.now(), [a, b] = gdzie(s, t); s.ax = Math.abs(a - x) > 1.5 ? x : a; s.ay = Math.abs(b - y) > 1.5 ? y : b; if (x !== s.x || y !== s.y) { s.t = t; s.kroki++; } s.x = x; s.y = y; s.k = k; }

function odbierz(d) {
  switch (d.t) {
    case 'pokoj': {
      proba = 0; const zmiana = d.pokoj !== S.pokoj || document.body.classList.contains('przed');
      if (document.body.classList.contains('przed')) { document.body.classList.remove('przed'); $('wejscie').hidden = true; $('bladW').textContent = ''; $('haslo').value = ''; if (S.dane.kod) sessionStorage.setItem('kod', S.dane.kod); cv.focus(); if (innerWidth < 820 && d.admin) zwin(true); }
      Object.assign(S, { pokoj: d.pokoj, ja: d.ja, admin: d.admin, sesja: d.sesja, kolejki: d.kolejki }); S.postacie.clear(); d.postacie.forEach(wstaw);
      if (zmiana) { kam = null; S.srodek = null; $('napis').hidden = true; const n = $('tytul'); n.style.animation = 'none'; n.offsetWidth; n.style.animation = ''; if (S.stawiam?.pokoj !== d.pokoj) stawiaj(null); }
      czekamDo = 0; $('wizytowka').hidden = true; $('admin').hidden = !S.admin; document.body.classList.toggle('rez', S.admin);
      $('nazwaPokoju').textContent = POKOJE[d.pokoj].nazwa; $('opisPokoju').textContent = POKOJE[d.pokoj].opis; $('idzDo').value = d.pokoj;
      $('log').replaceChildren(); d.log.forEach(m => wiad(m, true)); $('log').scrollTop = 1e9; sprawy(); jako(); lista(); break;
    }
    case 'postac': wstaw(d.p); if (d.p.id === S.ja) { jako(); sprawy(); } break;
    case 'znika': S.postacie.delete(d.id); break;
    case 'ruch': { const s = S.postacie.get(d.id); if (!s) break; if (d.id === S.ja) { s.serwer = d; if (d.cofnij) { s.x = s.ax = d.x; s.y = s.ay = d.y; czekamDo = performance.now() + 250; } } else rusz(s, d.x, d.y, d.k); break; }
    case 'wiad': wiad(d.m); break;
    case 'gest': { const s = S.postacie.get(d.id); if (s) s.gest = { g: d.g, do: performance.now() + 3500 }; break; }
    case 'sesja': S.sesja = d.sesja; S.kolejki = d.kolejki; sprawy(); break;
    case 'lista': S.lista = d.postacie.sort((a, b) => a.imie.localeCompare(b.imie, 'pl')); S.goscie = d.goscie; lista(); break;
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
  const s = S.postacie.get(m.id); if (s && m.r !== 'ooc') s.dymek = { t: m.r === 'akcja' ? `* ${m.tekst} *` : m.tekst, r: m.r, do: performance.now() + Math.min(12000, 3500 + m.tekst.length * 60) };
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
$('idzDo').onchange = e => { admin('pokoj', { pokoj: e.target.value }); cv.focus(); };
function zwin(z) { $('admin').classList.toggle('zwiniety', z); $('zwin').textContent = z ? 'Rozwiń' : 'Zwiń'; $('zwin').ariaExpanded = !z; }
$('zwin').onclick = () => zwin(!$('admin').classList.contains('zwiniety'));
$('edykt').onclick = edykt; $('nowa').onclick = () => edytuj(); $('szukajP').oninput = () => lista();
$('goscie').onclick = () => admin('goscie');
$('czysc').onclick = async () => { if (await zapytaj('Wyczyścić rozmowę?', `Historia rozmowy w miejscu „${POKOJE[S.pokoj].nazwa}" zniknie u wszystkich. Nie da się tego cofnąć.`, 'Wyczyść', '', false)) admin('czysc'); };
const tuObecni = () => S.lista.filter(p => p.pokoj === S.pokoj && (p.wystawiona || p.gracz));
function lista() {
  if (!S.admin) return; $('goscie').textContent = S.goscie ? 'Goście: wpuszczani' : 'Goście: zablokowani';
  const q = $('szukajP').value.trim().toLocaleLowerCase('pl'), l = S.lista.filter(p => !q || `${p.imie} ${(p.tytuly || []).join(' ')}`.toLocaleLowerCase('pl').includes(q)), gora = $('listaP').scrollTop, d = [], tu = tuObecni();
  const grupy = [['Tutaj', l.filter(p => tu.includes(p))], ...Object.entries(POKOJE).filter(([n]) => n !== S.pokoj).map(([n, p]) => [p.nazwa, l.filter(x => x.pokoj === n && (x.wystawiona || x.gracz))]), ['Poza sceną', l.filter(p => !p.wystawiona && !p.gracz)]];
  for (const [n, os] of grupy) if (os.length) d.push(el('h3', { textContent: n }), ...os.map(p => osoba(p, tu.indexOf(p))));
  if (!d.length) d.push(el('p', { className: 'cichy', textContent: S.lista.length ? 'Brak postaci o takiej nazwie.' : 'Nie ma jeszcze żadnych postaci. Dodaj pierwszą, na przykład z Bazy Postaci.' }));
  $('listaP').replaceChildren(...d); $('listaP').scrollTop = gora;
}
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
  $('rS').checked = !!p?.role?.senator; $('rM').checked = !!p?.role?.marszalek; $('rK').checked = !!p?.role?.krul;
  kP.ustaw(p ? p.wyglad : { g: 'czlowiek', n: 'brak', st: 'szata', s: los(SKORY), w: los(WLOSY), u: los(BARWY), d: '#d9b24c' }, true); $('edytor').returnValue = ''; $('edytor').showModal();
  if (!baza) try { baza = await (await fetch('baza.json')).json(); $('baza').append(...baza.map(b => el('option', { value: b.imie, label: b.tytul }))); } catch { powiedz('Nie udało się wczytać Bazy Postaci.'); }
}
$('zBazy').oninput = e => {
  const b = baza?.find(x => x.imie === e.target.value); if (!b) return; $('imieP').value = b.imie; $('tytulP').value = b.tytuly.join('\n');
  $('rS').checked = !!b.senator; $('rM').checked = !!b.marszalek; $('rK').checked = !!b.krul; kP.ustaw(wygladZBazy(b), true);
};
$('edytor').addEventListener('close', () => { if ($('edytor').returnValue === 'ok') admin('zapisz', { id: edytowana?.id, imie: $('imieP').value, tytuly: $('tytulP').value.split('\n'), wyglad: kP.daj(), role: { senator: $('rS').checked, marszalek: $('rM').checked, krul: $('rK').checked } }); cv.focus(); });

// --- Chodzenie --------------------------------------------------------------------------------
const KIER = { ArrowDown: 0, KeyS: 0, ArrowLeft: 1, KeyA: 1, ArrowRight: 2, KeyD: 2, ArrowUp: 3, KeyW: 3 };
const pisze = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector('dialog[open]');
addEventListener('keydown', e => {
  if (document.body.classList.contains('przed') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') { stawiaj(null); $('wizytowka').hidden = true; if (document.activeElement === $('tekst')) cv.focus(); return; }
  if (pisze()) return;
  if (e.code in KIER) { e.preventDefault(); const k = KIER[e.code]; if (!klawisze.includes(k)) klawisze.unshift(k); }
  else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); $('tekst').focus(); }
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
function chodz(t) {
  const s = ja(), dt = Math.min(50, t - ostT); ostT = t;
  // Bez wybranej postaci klawisze przesuwają widok.
  if (!s) { if (S.admin && klawisze.length) { const r = POKOJE[S.pokoj], q = S.srodek ||= [r.w * P / 2, r.h * P / 2]; for (const k of klawisze) { q[0] = Math.max(0, Math.min(r.w * P, q[0] + RUCH[k][0] * dt * .2)); q[1] = Math.max(0, Math.min(r.h * P, q[1] + RUCH[k][1] * dt * .2)); } } return; }
  if (t < czekamDo) return;
  if (s.serwer && t - ostKrok > 700) { if (s.serwer.x !== s.x || s.serwer.y !== s.y) { s.x = s.ax = s.serwer.x; s.y = s.ay = s.serwer.y; } s.serwer = null; }
  if (t - ostKrok < KROK) return; const k = klawisze[0]; if (k === undefined) return;
  const p = POKOJE[S.pokoj], x = s.x + RUCH[k][0], y = s.y + RUCH[k][1], ok = wolne(p, x, y); if (!ok && s.k === k) return;
  ostKrok = t; rusz(s, ok ? x : s.x, ok ? y : s.y, k); wyslij({ t: 'krok', k }); if (ok && p.przejscia[x + ',' + y]) { czekamDo = t + 1500; }
}
cv.addEventListener('pointerdown', e => {
  if (document.body.classList.contains('przed') || !kam) return; cv.focus(); $('wizytowka').hidden = true;
  const b = cv.getBoundingClientRect(), d = cv.width / b.width, wx = ((e.clientX - b.left) * d / skala + kam[0]) / P, wy = ((e.clientY - b.top) * d / skala + kam[1]) / P, x = Math.floor(wx), y = Math.floor(wy);
  if (S.stawiam) { admin('postaw', { id: S.stawiam.id, pokoj: S.pokoj, x, y }); return stawiaj(null); }
  const q = [...S.postacie.values()].filter(p => p.id !== S.ja && Math.abs(p.x + .5 - wx) < .6 && wy > p.y - .45 && wy < p.y + 1).sort((a, b) => b.y - a.y)[0];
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
  chodz(t); const { p, tlo, rzeczy } = scena(S.pokoj); skala = Math.max(1, Math.min(Math.round(5 * dpr), Math.max(Math.round(Math.min(W / ((innerWidth < 820 ? 11 : 17) * P), H / (12 * P))), Math.floor(Math.min((W - (S.admin && innerWidth > 820 ? 310 * dpr : 0)) / ((p.w + 1) * P), H / ((p.h + 2) * P)))) + zoom)); const vw = W / skala, vh = H / skala, s = ja();
  // Panel reżyserki zasłania lewą część obrazu, więc środek widoku jest przesunięty.
  const lewa = S.admin && !$('admin').classList.contains('zwiniety') && innerWidth > 820 ? 310 * dpr / skala : 0;
  let cx = p.w * P / 2, cy = p.h * P / 2; if (s) { const [a, b] = gdzie(s, t); cx = a * P + P / 2; cy = b * P + 4; } else if (S.srodek) [cx, cy] = S.srodek;
  const os = (sr, wid, roz, m) => roz + 2 * 8 <= wid - m ? roz / 2 - (wid + m) / 2 : Math.max(-8 - m, Math.min(roz + 8 - wid, sr - (wid + m) / 2)), cel = [os(cx, vw, p.w * P, lewa), os(cy, vh, p.h * P, 0)];
  if (!kam) kam = cel; else kam = kam.map((v, i) => Math.abs(cel[i] - v) < .3 ? cel[i] : v + (cel[i] - v) * .18);
  const ox = -Math.round(kam[0] * skala), oy = -Math.round(kam[1] * skala);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = S.pokoj === 'plac' ? '#47703a' : '#17121d'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = false; c.setTransform(skala, 0, 0, skala, ox, oy); c.drawImage(tlo, 0, 0);
  const os2 = [...S.postacie.values()].map(q => { const [x, y, idzie] = gdzie(q, t), sied = idzie ? -1 : siedzenie(p, q.x, q.y); return { q, x: x * P, y: y * P, z: (y + 1) * P, idzie, sied }; }).sort((a, b) => a.z - b.z); let i = 0;
  const osoba = o => {
    if (o.obraz) { const px = Math.round(o.x * skala) / skala + (P - SZ) / 2; c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 9, o.z - 4, 16, 3); return c.drawImage(o.obraz, px, Math.round(o.y * skala) / skala + P - WY - 2 - o.krok); }
    const k = o.sied >= 0 ? o.sied : o.q.k, f = o.idzie ? 1 + o.q.kroki % 2 : 0, g = postac(o.q.wyglad, k, f), px = Math.round(o.x * skala) / skala + (P - SZ) / 2;
    if (o.sied < 0) { c.fillStyle = 'rgba(20,10,25,.28)'; c.fillRect(px + 11, o.z - 4, 12, 3); c.drawImage(g, px, Math.round(o.y * skala) / skala + P - WY - 2 - (o.idzie && f === 1 ? 1 : 0)); } else c.drawImage(g, 0, 0, SZ, WY - 4, px, o.y - (o.sied === 3 ? 15 : 14), SZ, WY - 4);
    if (o.q.id === S.ja) { c.fillStyle = '#ffd866'; const b = Math.round(Math.sin(t / 250)); c.fillRect(px + 15, o.y - 20 + b, 4, 1); c.fillRect(px + 16, o.y - 19 + b, 2, 1); }
  };
  const ruch = [...os2, ...patrole(S.pokoj)].sort((a, b) => a.z - b.z);
  for (const r of rzeczy) { while (i < ruch.length && ruch[i].z < r.z) osoba(ruch[i++]); c.drawImage(r.c, r.x, r.y); } while (i < ruch.length) osoba(ruch[i++]);
  // Napisy rysowane są w pełnej rozdzielczości ekranu, żeby były czytelne.
  c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.textBaseline = 'middle'; const fs = Math.round(12 * dpr);
  if (!document.body.classList.contains('przed')) {
    c.font = `${fs}px "Trebuchet MS", sans-serif`; const tabl = []; for (const [k, d] of Object.entries(p.przejscia)) if (d.napis) { const [x, y] = k.split(',').map(Number), w = c.measureText(d.napis).width + 12 * dpr, dwa = p.przejscia[(x + 1) + ',' + y] ? 1 : .5; let a = (x + dwa) * P * skala + ox, b = (y + (y < 3 || S.pokoj === 'plac' ? -.1 : .5)) * P * skala + oy; a = Math.max(w / 2 + lewa * skala + 4, Math.min(W - w / 2 - 4, a)); while (tabl.some(([e, f, g]) => Math.abs(a - e) < (w + g) / 2 + 2 && Math.abs(b - f) < fs * 1.5)) b += fs * 1.6; tabl.push([a, b, w]); c.fillStyle = 'rgba(23,18,29,.82)'; c.fillRect(a - w / 2, b - fs * .75, w, fs * 1.5); c.fillStyle = '#f0cf85'; c.fillText(d.napis, a, b); }
    // Gdy jest ciasno, zostają tylko imiona najważniejsze: własne, mówcy, wskazane myszą, potem gracze.
    const waga = o => o.q.id === S.ja ? 9 : mysz && Math.abs(o.x / P + .5 - mysz[0]) < .6 && mysz[1] > o.y / P - .45 && mysz[1] < o.y / P + 1 ? 10 : o.q.dymek ? 8 : S.sesja.glos?.id === o.q.id ? 7 : o.q.gracz ? 6 : 1, zajete = []; let wskazana = null;
    for (const o of [...os2].sort((q, r) => waga(r) - waga(q))) {
      const x = (o.x + P / 2) * skala + ox, y = (o.z + (o.sied === 3 ? 4 : 3)) * skala + oy; c.font = `${o.q.id === S.ja ? '700 ' : ''}${fs}px "Trebuchet MS", sans-serif`; const w = c.measureText(o.q.imie).width / 2 + 3 * dpr;
      if (waga(o) === 10) { wskazana = [o, x, y]; zajete.push([x, y, w]); continue; }
      if (zajete.some(z => Math.abs(z[1] - y) < fs * 1.1 && Math.abs(z[0] - x) < z[2] + w)) continue; zajete.push([x, y, w]);
      c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(23,18,29,.9)'; c.lineJoin = 'round'; c.strokeText(o.q.imie, x, y); c.fillStyle = o.q.id === S.ja ? '#ffd866' : S.sesja.glos?.id === o.q.id && S.pokoj === 'senat' ? '#8fe39a' : o.q.gosc ? '#d5c8d8' : '#fff'; c.fillText(o.q.imie, x, y);
    }
    // Wskazana myszą postać: od razu widać, kto to i jakie nosi tytuły.
    cv.style.cursor = S.stawiam ? 'crosshair' : wskazana ? 'pointer' : 'default';
    if (wskazana && $('wizytowka').hidden) {
      const [o, x, y] = wskazana, g = Math.round(14 * dpr), ms = Math.round(11 * dpr), mala = `${ms}px "Trebuchet MS", sans-serif`; c.font = mala; const u = (o.q.gosc ? ['gość'] : o.q.tytuly || []).flatMap(v => lamDymek(v, 330 * dpr)); c.font = `700 ${g}px "Trebuchet MS", sans-serif`; let w = c.measureText(o.q.imie).width; c.font = mala; w = Math.max(w, ...u.map(v => c.measureText(v).width)); w += 16 * dpr;
      const h = (u.length ? 28 : 24) * dpr + u.length * ms * 1.35, a = Math.max(lewa * skala + 4, Math.min(W - w - 4, x - w / 2)), b = Math.max(4, Math.min(H - h - 4, y - fs * .8)); c.fillStyle = '#f0cf85'; c.fillRect(a - dpr, b - dpr, w + 2 * dpr, h + 2 * dpr); c.fillStyle = '#231a2b'; c.fillRect(a, b, w, h);
      c.font = `700 ${g}px "Trebuchet MS", sans-serif`; c.fillStyle = '#fff'; c.fillText(o.q.imie, a + w / 2, b + 13 * dpr); c.font = mala; c.fillStyle = '#d5c8d8'; u.forEach((v, n) => c.fillText(v, a + w / 2, b + 24 * dpr + ms * 1.35 * (n + .5)));
    }
    for (const o of os2) {
      const x = (o.x + P / 2) * skala + ox; let y = (o.y - 14) * skala + oy; const g = o.q.gest; if (g) { if (t < g.do) { gest(c, g.g, x, y, Math.max(1, Math.round(skala * .8))); y -= 16 * skala * .8; } else o.q.gest = null; }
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
