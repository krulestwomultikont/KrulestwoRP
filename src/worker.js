import { DurableObject } from 'cloudflare:workers';
import { POKOJE, RUCH, wolne, najblizsze, GATUNKI, NAKRYCIA, STROJE, SZCZEGOLY, KOLORY, GESTY } from '../public/mapy.js';

const NA_POKOJ = 80, MAKS_POSTACI = 400, MAKS_GRACZY = 80, MAKS_GOSCI = 30;
const WYBORY = ['za', 'przeciw', 'wstrzymuje'];

export default {
  fetch(req, env) {
    if (new URL(req.url).pathname !== '/ws') return new Response('Nie znaleziono', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Oczekiwano WebSocket', { status: 426 });
    const zrodlo = req.headers.get('Origin');
    if (zrodlo && new URL(zrodlo).host !== new URL(req.url).host) return new Response('Niedozwolone źródło', { status: 403 });
    return env.SWIAT.get(env.SWIAT.idFromName('korona')).fetch(req);
  }
};

const tekst = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
// Wszystkie tytuły postaci; pierwszy, bez dopisku w nawiasie, stoi też przy wypowiedziach.
const tytuly = l => l.slice(0, 20).map(t => tekst(t, 120)).filter(Boolean), glowny = l => (l[0] || '').replace(/\s*\(.*?\)/g, '') || l[0] || '';
const klucz = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/ł/g, 'l').replace(/[^\p{L}\p{N}]/gu, '');
const kolor = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d;
const nowyId = () => crypto.randomUUID().slice(0, 8);
function nowyKod() {
  const z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(10));
  return [...b].map((v, i) => (i === 5 ? '-' : '') + z[v & 31]).join('');
}
function wyglad(w = {}) {
  return {
    g: Object.hasOwn(GATUNKI, w.g) ? w.g : 'czlowiek', n: Object.hasOwn(NAKRYCIA, w.n) ? w.n : 'brak', st: Object.hasOwn(STROJE, w.st) ? w.st : 'szata',
    s: kolor(w.s, '#e8b98f'), w: kolor(w.w, '#4a3020'), u: kolor(w.u, '#7a2436'), d: kolor(w.d, '#d9b24c'),
    ...Object.fromEntries(Object.entries(SZCZEGOLY).map(([k, [, z]]) => [k, k === 'b' && w.b === true ? 'broda' : w[k]]).filter(([k, v]) => typeof v === 'string' && Object.hasOwn(SZCZEGOLY[k][1], v) && v !== Object.keys(SZCZEGOLY[k][1])[0])),
    ...Object.fromEntries(Object.keys(KOLORY).map(k => [k, kolor(w[k], '')]).filter(([, v]) => v)),
    ...(w.t && { t: true }), ...(w.lc && { lc: true })
  };
}
async function rowne(a, b) {
  const e = new TextEncoder(), [x, y] = await Promise.all([a, b].map(v => crypto.subtle.digest('SHA-256', e.encode(v))));
  const p = new Uint8Array(x), q = new Uint8Array(y); let r = 0;
  for (let i = 0; i < p.length; i++) r |= p[i] ^ q[i];
  return r === 0;
}

export class Swiat extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.limity = new Map(); this.proby = new Map();
    ctx.blockConcurrencyWhile(async () => {
      const m = await ctx.storage.list({ prefix: 'p:' });
      this.postacie = new Map([...m.values()].map(p => [p.id, p]));
      this.stan = await ctx.storage.get('stan') || { goscie: true, sesja: { otwarta: false, temat: '', glos: null, glosowanie: null }, kolejki: { senat: [], tron: [] } };
      // Sala Senatu poszerzona o balkon z lewej strony: zapisane miejsca przesuwają się razem z nią.
      const przesun = f => { for (const p of this.postacie.values()) if (f(p)) ctx.storage.put('p:' + p.id, p); };
      if (!(this.stan.mapa >= 2)) przesun(p => p.pokoj === 'senat' && (p.x += 5));
      // Miejsca po bokach sali Senatu i stołu Rządu stoją co drugie pole.
      if (!(this.stan.mapa >= 3)) {
        przesun(p => p.pokoj === 'senat' && p.y > 8 && (p.y = p.y > 19 ? p.y + 9 : p.y > 13 ? 2 * p.y - 9 : 2 * p.y - 8));
        przesun(p => p.pokoj === 'rada' && p.y > 6 && (p.y = p.y > 8 ? p.y + 2 : p.x === 5 || p.x === 14 ? 2 * p.y - 6 : p.y));
      }
      // Plac poszerzony o katedrę i Trybunał.
      if (!(this.stan.mapa >= 4)) {
        przesun(p => p.pokoj === 'plac' && (p.x += 17, p.y += 2));
        this.stan.mapa = 4; ctx.storage.put('stan', this.stan);
      }
      // Po przebudowie mapy nikt nie może zostać w ścianie.
      for (const p of this.postacie.values()) if (!POKOJE[p.pokoj] || !wolne(POKOJE[p.pokoj], p.x, p.y)) { p.pokoj = POKOJE[p.pokoj] ? p.pokoj : 'plac'; [p.x, p.y] = najblizsze(POKOJE[p.pokoj], p.x, p.y); ctx.storage.put('p:' + p.id, p); }
      this.log = await ctx.storage.get('log') || {};
      // Goście istnieją tylko tak długo, jak ich połączenie.
      const ids = new Set(this.gniazda().map(([, s]) => s.id));
      for (const p of [...this.postacie.values()]) if (p.gosc && !ids.has(p.id)) { this.postacie.delete(p.id); ctx.storage.delete('p:' + p.id); }
    });
  }

  // --- połączenia -----------------------------------------------------------
  fetch(req) {
    if (this.ctx.getWebSockets().length >= MAKS_GRACZY + 20) return new Response('Brak miejsc', { status: 503 });
    const [k, s] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(s);
    s.serializeAttachment({ ip: req.headers.get('CF-Connecting-IP') || '?' });
    return new Response(null, { status: 101, webSocket: k });
  }
  gniazda() { return this.ctx.getWebSockets().filter(w => w.readyState === 1).map(w => [w, w.deserializeAttachment() || {}]).filter(([, s]) => s.id || s.admin); }
  wyslij(w, o) { try { w.send(JSON.stringify(o)); } catch { /* połączenie właśnie się zamyka */ } }
  gdzie(s) { return s.id && this.postacie.has(s.id) ? this.postacie.get(s.id).pokoj : s.pokoj; }
  doPokoju(pokoj, o) { const t = JSON.stringify(o); for (const [w, s] of this.gniazda()) if (this.gdzie(s) === pokoj) try { w.send(t); } catch { /* jw. */ } }
  doWszystkich(o) { for (const [w] of this.gniazda()) this.wyslij(w, o); }
  online(id) { return this.gniazda().some(([, s]) => !s.admin && s.id === id); }
  obecna(p) { return p.wystawiona || this.online(p.id); }
  publiczna(p) { return { id: p.id, imie: p.imie, tytul: p.tytul, tytuly: p.tytuly || (p.tytul ? [p.tytul] : []), wyglad: p.wyglad, x: p.x, y: p.y, k: p.k, role: p.role, gosc: !!p.gosc, gracz: this.online(p.id) }; }
  zapisz(p) { this.ctx.storage.put('p:' + p.id, p); }
  zapiszStan() { this.ctx.storage.put('stan', this.stan); }

  widok(w, s) {
    const n = this.gdzie(s);
    this.wyslij(w, { t: 'pokoj', pokoj: n, ja: s.id || null, admin: !!s.admin, postacie: [...this.postacie.values()].filter(p => p.pokoj === n && this.obecna(p)).map(p => this.publiczna(p)), log: this.log[n] || [], sesja: this.sesja(), kolejki: this.kolejki() });
  }
  widokPokoju(n) { for (const [w, s] of this.gniazda()) if (this.gdzie(s) === n) this.widok(w, s); }
  pokazPostac(p) { this.doPokoju(p.pokoj, this.obecna(p) ? { t: 'postac', p: this.publiczna(p) } : { t: 'znika', id: p.id }); }
  listaAdmina() {
    const l = [...this.postacie.values()].map(p => ({ ...this.publiczna(p), pokoj: p.pokoj, kod: p.kod || null, wystawiona: !!p.wystawiona, wyciszona: !!p.wyciszona }));
    for (const [w, s] of this.gniazda()) if (s.admin) this.wyslij(w, { t: 'lista', postacie: l, goscie: this.stan.goscie });
  }
  sesja() {
    const { glosowanie: g, ...r } = this.stan.sesja;
    if (!g) return { ...r, glosowanie: null };
    const licz = v => Object.values(g.glosy).filter(x => x === v).length;
    return { ...r, glosowanie: { id: g.id, temat: g.temat, trwa: g.trwa, za: licz('za'), przeciw: licz('przeciw'), wstrzymuje: licz('wstrzymuje'), glosy: g.glosy, imiona: g.imiona } };
  }
  kolejki() { return Object.fromEntries(Object.entries(this.stan.kolejki).map(([k, l]) => [k, l.filter(id => this.postacie.has(id)).map(id => ({ id, imie: this.postacie.get(id).imie }))])); }
  rozeslijSesje() { this.zapiszStan(); this.doWszystkich({ t: 'sesja', sesja: this.sesja(), kolejki: this.kolejki() }); }

  wiadomosc(pokoj, m) {
    m = { ...m, czas: Date.now() };
    const l = this.log[pokoj] ||= []; l.push(m); if (l.length > NA_POKOJ) l.splice(0, l.length - NA_POKOJ);
    this.ctx.storage.put('log', this.log);
    this.doPokoju(pokoj, { t: 'wiad', m });
  }
  blad(w, tresc) { this.wyslij(w, { t: 'blad', tresc }); }

  // Wiadro żetonów: pozwala na krótkie serie, ale nie na zalewanie serwera.
  limit(w, nazwa, pojemnosc, naSekunde) {
    const m = this.limity.get(w) || {}; this.limity.set(w, m);
    const t = Date.now(), b = m[nazwa] ||= { n: pojemnosc, t };
    b.n = Math.min(pojemnosc, b.n + (t - b.t) / 1000 * naSekunde); b.t = t;
    if (b.n < 1) return false;
    b.n--; return true;
  }

  // --- wejście --------------------------------------------------------------
  async wejscie(w, s, d) {
    const t = Date.now(), pr = (this.proby.get(s.ip) || []).filter(x => t - x < 600000);
    if ((d.haslo || d.kod) && pr.length >= 8) return this.blad(w, 'Za dużo błędnych prób. Spróbuj ponownie za 10 minut.');
    const zle = m => { pr.push(t); this.proby.set(s.ip, pr); this.blad(w, m); };
    if (d.haslo) {
      if (!this.env.HASLO_ADMINA) return this.blad(w, 'Na serwerze nie ustawiono hasła administratora.');
      if (!await rowne(String(d.haslo).slice(0, 200), this.env.HASLO_ADMINA)) return zle('Nieprawidłowe hasło.');
      s = { ip: s.ip, admin: true, pokoj: 'plac', id: null };
    } else if (d.kod) {
      const kod = String(d.kod).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const p = kod.length === 10 && [...this.postacie.values()].find(p => p.kod && p.kod.replace('-', '') === kod);
      if (!p) return zle('Nie ma postaci z takim kodem. Sprawdź go z administratorem.');
      for (const [g, x] of this.gniazda()) if (!x.admin && x.id === p.id && g !== w) { g.serializeAttachment({ ip: x.ip }); g.close(4001, 'Zalogowano w innym oknie'); }
      s = { ip: s.ip, id: p.id };
    } else {
      if (!this.stan.goscie) return this.blad(w, 'Wejście dla gości jest wyłączone. Poproś administratora o kod postaci.');
      if ([...this.postacie.values()].filter(p => p.gosc).length >= MAKS_GOSCI) return this.blad(w, 'Nie ma już miejsc dla gości.');
      const imie = tekst(d.imie, 30);
      if (klucz(imie).length < 2) return this.blad(w, 'Podaj imię postaci, co najmniej 2 litery.');
      if ([...this.postacie.values()].some(p => klucz(p.imie) === klucz(imie))) return this.blad(w, 'To imię jest już zajęte. Wybierz inne.');
      const p = { id: nowyId(), imie, tytul: 'gość', wyglad: wyglad(d.wyglad), pokoj: 'plac', k: 0, role: {}, gosc: true };
      if (p.wyglad.n === 'korona') p.wyglad.n = 'brak';
      this.postaw(p, 'plac', ...POKOJE.plac.start);
      this.postacie.set(p.id, p); this.zapisz(p); s = { ip: s.ip, id: p.id };
    }
    w.serializeAttachment(s);
    this.widok(w, s);
    if (s.id) { this.pokazPostac(this.postacie.get(s.id)); this.wiadomosc(this.gdzie(s), { r: 'system', tekst: `${this.postacie.get(s.id).imie} wchodzi.` }); }
    this.listaAdmina();
  }
  postaw(p, pokoj, x, y, k = p.k) {
    const zaj = (i, j) => [...this.postacie.values()].some(q => q.id !== p.id && q.pokoj === pokoj && q.x === i && q.y === j && this.obecna(q));
    [p.x, p.y] = najblizsze(POKOJE[pokoj], x, y, zaj); p.pokoj = pokoj; p.k = k;
  }
  // Zmiana miejsca z odświeżeniem obu pokojów.
  przenies(p, pokoj, x, y, k) {
    const stary = p.pokoj;
    this.postaw(p, pokoj, x, y, k); this.zapisz(p);
    if (stary === pokoj) return this.pokazPostac(p);
    this.doPokoju(stary, { t: 'znika', id: p.id });
    for (const [w, s] of this.gniazda()) if (s.id === p.id) { if (s.admin) { s.pokoj = pokoj; w.serializeAttachment(s); } this.widok(w, s); }
    this.pokazPostac(p); this.listaAdmina();
  }

  // --- wiadomości od przeglądarki --------------------------------------------
  async webSocketMessage(w, dane) {
    if (typeof dane !== 'string' || dane.length > 4000) return;
    let d; try { d = JSON.parse(dane); } catch { return; }
    if (!d || typeof d !== 'object') return;
    const s = w.deserializeAttachment() || {};
    if (d.t === 'ping') return this.wyslij(w, { t: 'pong' });
    if (!s.id && !s.admin) { if (d.t === 'wejdz' && this.limit(w, 'wejscie', 5, .5)) await this.wejscie(w, s, d); return; }
    const p = s.id && this.postacie.get(s.id);
    if (d.t === 'krok') { if (p) this.krok(w, p, d.k); return; }
    if (!this.limit(w, 'akcja', s.admin ? 30 : 6, s.admin ? 15 : 1.2)) return this.blad(w, 'Za szybko. Odczekaj chwilę.');
    if (s.admin && d.t === 'admin') return this.administracja(w, s, d);
    if (d.t === 'mow') return this.mow(w, s, p, d);
    if (d.t === 'gest' && p && Object.hasOwn(GESTY, d.g)) return this.doPokoju(p.pokoj, { t: 'gest', id: p.id, g: d.g });
    if (d.t === 'wyglad' && p && !s.admin) { const n = p.wyglad.n; p.wyglad = wyglad(d.wyglad); if (p.wyglad.n === 'korona' && n !== 'korona') p.wyglad.n = n; this.zapisz(p); return this.pokazPostac(p); }
    if (d.t === 'kolejka' && p) {
      const q = this.stan.kolejki[p.pokoj]; if (!q) return;
      const i = q.indexOf(p.id); if (i >= 0) q.splice(i, 1); else if (!this.wCiszy(w, p)) q.push(p.id);
      return this.rozeslijSesje();
    }
    if (d.t === 'glos' && p) return this.glosuj(w, p, d.g);
    if (d.t === 'prowadz') return this.prowadz(w, s, p, d);
  }

  krok(w, p, k) {
    if (![0, 1, 2, 3].includes(k)) return;
    const r = POKOJE[p.pokoj], x = p.x + RUCH[k][0], y = p.y + RUCH[k][1];
    if (!this.limit(w, 'krok', 8, 9)) return this.wyslij(w, { t: 'ruch', id: p.id, x: p.x, y: p.y, k: p.k, cofnij: true });
    p.k = k;
    if (wolne(r, x, y)) {
      const d = r.przejscia[x + ',' + y];
      if (d) return this.przenies(p, d.pokoj, d.x, d.y, d.kier);
      p.x = x; p.y = y;
    }
    // Pozycja trafia do pamięci trwałej rzadziej niż co krok.
    if (!p.czeka) { Object.defineProperty(p, 'czeka', { value: true, configurable: true, enumerable: false }); this.ctx.storage.getAlarm().then(a => a || this.ctx.storage.setAlarm(Date.now() + 5000)); }
    this.doPokoju(p.pokoj, { t: 'ruch', id: p.id, x: p.x, y: p.y, k: p.k });
  }
  alarm() { for (const p of this.postacie.values()) if (p.czeka) { delete p.czeka; this.zapisz(p); } }

  wCiszy(w, p) { if (p.wyciszona) this.blad(w, 'Administrator wyciszył tę postać.'); return !!p.wyciszona; }
  mow(w, s, p, d) {
    const t = tekst(d.tekst, 400); if (!t) return;
    if (!p) { if (s.admin) this.wiadomosc(s.pokoj, { r: 'narrator', tekst: t }); return; }
    if (!s.admin && this.wCiszy(w, p)) return;
    const m = { id: p.id, imie: p.imie, tytul: p.gosc ? 'gość' : p.tytul, tekst: t };
    if (d.r === 'szept') {
      const blisko = q => q.pokoj === p.pokoj && Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 2;
      // Szeptów nie zapisuje się w historii pokoju.
      for (const [g, x] of this.gniazda()) { const q = x.id && this.postacie.get(x.id); if ((x.admin && this.gdzie(x) === p.pokoj) || (q && blisko(q))) this.wyslij(g, { t: 'wiad', m: { ...m, r: 'szept', czas: Date.now() } }); }
      return;
    }
    this.wiadomosc(p.pokoj, { ...m, r: ['akcja', 'ooc'].includes(d.r) ? d.r : 'mowa' });
  }

  // --- Senat i audiencje ------------------------------------------------------
  glosuj(w, p, g) {
    const v = this.stan.sesja.glosowanie;
    if (!v?.trwa) return this.blad(w, 'Nie trwa teraz żadne głosowanie.');
    if (!p.role.senator) return this.blad(w, 'Głosować mogą tylko senatorowie.');
    if (p.pokoj !== 'senat') return this.blad(w, 'Głosuje się w sali obrad.');
    if (!WYBORY.includes(g)) return;
    v.glosy[p.id] = g; v.imiona[p.id] = p.imie; this.rozeslijSesje();
  }
  prowadz(w, s, p, d) {
    const S = this.stan.sesja, Q = this.stan.kolejki, kto = p ? p.imie : 'Administrator';
    const senat = s.admin || (p?.role.marszalek && p.pokoj === 'senat'), krul = s.admin || p?.role.krul;
    const oglos = t => this.wiadomosc('senat', { r: 'laska', tekst: t });
    if (d.a === 'edykt') {
      if (!krul) return; const t = tekst(d.tekst, 400); if (!t) return;
      const m = { r: 'edykt', imie: p ? p.imie : 'Pałac Krula Multikont', tekst: t };
      for (const n of Object.keys(POKOJE)) this.wiadomosc(n, m); return;
    }
    if (d.a === 'przyjmij' || d.a === 'odpraw') {
      const n = d.pokoj === 'tron' ? 'tron' : 'senat'; if (!(n === 'tron' ? krul : senat)) return;
      const q = this.postacie.get(d.id); Q[n] = Q[n].filter(i => i !== d.id);
      if (q && d.a === 'przyjmij') {
        if (n === 'tron') { this.wiadomosc('tron', { r: 'laska', tekst: `Na audiencję staje ${q.imie}${q.gosc ? '' : (q.tytuly || [q.tytul]).filter(Boolean).map(t => ', ' + t).join('')}.` }); if (q.pokoj === 'tron') this.przenies(q, 'tron', ...POKOJE.tron.audiencja, 3); }
        else { S.glos = { id: q.id, imie: q.imie }; oglos(`Głos ma ${q.imie}.`); if (q.pokoj === 'senat') this.przenies(q, 'senat', ...POKOJE.senat.mownica, 0); }
      }
      return this.rozeslijSesje();
    }
    if (!senat) return;
    if (d.a === 'otworz') { S.otwarta = true; S.temat = tekst(d.temat, 120); oglos(`${kto} otwiera posiedzenie Senatu Koronnego.${S.temat ? ' Porządek obrad: ' + S.temat + '.' : ''}`); }
    else if (d.a === 'zamknij') { if (S.glosowanie?.trwa) return this.blad(w, 'Najpierw zakończ głosowanie.'); Object.assign(S, { otwarta: false, temat: '', glos: null, glosowanie: null }); Q.senat = []; oglos(`${kto} zamyka posiedzenie Senatu Koronnego.`); }
    else if (d.a === 'odbierz') { S.glos = null; oglos('Dziękuję. Głos wraca do prowadzącego.'); }
    else if (d.a === 'cisza') oglos('Proszę o ciszę na sali!');
    else if (d.a === 'glosowanie') {
      if (!S.otwarta) return this.blad(w, 'Najpierw otwórz posiedzenie.'); if (S.glosowanie?.trwa) return this.blad(w, 'Głosowanie już trwa.');
      const t = tekst(d.temat, 160); if (!t) return this.blad(w, 'Podaj, nad czym głosuje Senat.');
      S.glosowanie = { id: nowyId(), temat: t, trwa: true, glosy: {}, imiona: {} }; oglos(`Głosowanie: ${t}. Kto jest za, kto przeciw, kto się wstrzymał?`);
    } else if (d.a === 'koniec') {
      const g = S.glosowanie; if (!g?.trwa) return; g.trwa = false; const v = this.sesja().glosowanie;
      oglos(`Wynik głosowania „${g.temat}": za ${v.za}, przeciw ${v.przeciw}, wstrzymało się ${v.wstrzymuje}. ${v.za > v.przeciw ? 'Wniosek przyjęty.' : 'Wniosek odrzucony.'}`);
    } else return;
    this.rozeslijSesje();
  }

  // --- administrator ----------------------------------------------------------
  administracja(w, s, d) {
    const p = this.postacie.get(d.id);
    switch (d.a) {
      case 'steruj': {
        s.pokoj = this.gdzie(s); s.id = p ? p.id : null;
        if (p) { s.pokoj = p.pokoj; if (!this.obecna(p)) { p.wystawiona = true; this.zapisz(p); this.pokazPostac(p); } }
        w.serializeAttachment(s); this.widok(w, s); return this.listaAdmina();
      }
      case 'pokoj': if (!Object.hasOwn(POKOJE, d.pokoj)) return; s.id = null; s.pokoj = d.pokoj; w.serializeAttachment(s); return this.widok(w, s);
      case 'zapisz': {
        const imie = tekst(d.imie, 40); if (klucz(imie).length < 2) return this.blad(w, 'Podaj imię postaci.');
        if ([...this.postacie.values()].some(q => q.id !== p?.id && klucz(q.imie) === klucz(imie))) return this.blad(w, 'Postać o tym imieniu już istnieje.');
        if (!p && this.postacie.size >= MAKS_POSTACI) return this.blad(w, 'Osiągnięto limit postaci.');
        const r = d.role || {}, q = p || { id: nowyId(), pokoj: s.pokoj, k: 0, wystawiona: true };
        const l = Array.isArray(d.tytuly) ? tytuly(d.tytuly) : p?.tytuly && d.tytul === p.tytul ? p.tytuly : tytuly([d.tytul]);
        Object.assign(q, { imie, tytul: glowny(l), tytuly: l, wyglad: wyglad(d.wyglad), role: { senator: !!r.senator, marszalek: !!r.marszalek, krul: !!r.krul } });
        if (!p) { const c = this.gdzie(s), z = POKOJE[c]; this.postaw(q, c, ...(Number.isInteger(d.x) && Number.isInteger(d.y) ? [d.x, d.y] : z.start)); this.postacie.set(q.id, q); }
        this.zapisz(q); this.pokazPostac(q); this.wyslij(w, { t: 'zapisano', id: q.id, nowa: !p }); return this.listaAdmina();
      }
      case 'usun': {
        if (!p) return;
        for (const [g, x] of this.gniazda()) if (x.id === p.id) { if (x.admin) { x.pokoj = p.pokoj; x.id = null; g.serializeAttachment(x); this.widok(g, x); } else { g.serializeAttachment({ ip: x.ip }); g.close(4002, 'Administrator usunął postać'); } }
        this.usunPostac(p); return this.listaAdmina();
      }
      case 'kod': if (!p || p.gosc) return; p.kod = nowyKod(); this.rozlacz(p, 'Kod postaci został zmieniony'); this.zapisz(p); return this.listaAdmina();
      case 'bezkodu': if (!p) return; delete p.kod; this.rozlacz(p, 'Kod postaci został wycofany'); this.zapisz(p); return this.listaAdmina();
      case 'wystaw': if (!p) return; p.wystawiona = !p.wystawiona; this.zapisz(p); this.pokazPostac(p); return this.listaAdmina();
      case 'wycisz': if (!p) return; p.wyciszona = !p.wyciszona; this.zapisz(p); return this.listaAdmina();
      case 'wyrzuc': if (!p) return; this.rozlacz(p, 'Administrator zakończył Twoją wizytę'); return this.listaAdmina();
      case 'postaw': {
        if (!p || !Object.hasOwn(POKOJE, d.pokoj)) return; const [x, y] = Number.isInteger(d.x) && Number.isInteger(d.y) ? [d.x, d.y] : POKOJE[d.pokoj].start;
        p.wystawiona ||= !this.online(p.id); this.przenies(p, d.pokoj, x, y, [0, 1, 2, 3].includes(d.k) ? d.k : p.k); return this.listaAdmina();
      }
      case 'goscie': this.stan.goscie = !this.stan.goscie; this.zapiszStan(); return this.listaAdmina();
      case 'czysc': { const n = this.gdzie(s); this.log[n] = []; this.ctx.storage.put('log', this.log); return this.widokPokoju(n); }
      case 'glosy': {
        // Głosy senatorów, których nikt nie odgrywa.
        const v = this.stan.sesja.glosowanie; if (!v?.trwa || !WYBORY.includes(d.g)) return this.blad(w, 'Nie trwa teraz żadne głosowanie.');
        for (const q of this.postacie.values()) if (q.role.senator && q.pokoj === 'senat' && q.wystawiona && !this.online(q.id) && !v.glosy[q.id]) { v.glosy[q.id] = d.g; v.imiona[q.id] = q.imie; }
        return this.rozeslijSesje();
      }
    }
  }
  rozlacz(p, powod) { for (const [g, x] of this.gniazda()) if (!x.admin && x.id === p.id) g.close(4002, powod); }
  usunPostac(p) {
    this.postacie.delete(p.id); this.ctx.storage.delete('p:' + p.id); this.doPokoju(p.pokoj, { t: 'znika', id: p.id });
    let zm = false; for (const n in this.stan.kolejki) { const l = this.stan.kolejki[n].length; this.stan.kolejki[n] = this.stan.kolejki[n].filter(i => i !== p.id); zm ||= l !== this.stan.kolejki[n].length; }
    if (this.stan.sesja.glos?.id === p.id) { this.stan.sesja.glos = null; zm = true; }
    if (zm) this.rozeslijSesje();
  }
  webSocketClose(w) {
    this.limity.delete(w);
    const s = w.deserializeAttachment() || {}; w.serializeAttachment({});
    const p = !s.admin && s.id && this.postacie.get(s.id);
    if (p && !this.online(p.id)) {
      this.wiadomosc(p.pokoj, { r: 'system', tekst: `${p.imie} wychodzi.` });
      if (p.gosc) this.usunPostac(p); else { this.zapisz(p); this.pokazPostac(p); }
    }
    this.listaAdmina();
  }
  webSocketError(w) { this.webSocketClose(w); }
}
