import { DurableObject } from 'cloudflare:workers';
import { POKOJE, RUCH, wolne, najblizsze, GATUNKI, NAKRYCIA, STROJE, SZCZEGOLY, KOLORY, GESTY, ORSZAKI, staryPlac } from '../public/mapy.js';
import { NPC } from '../public/npc.js';
import { SCENY, DANUSIA } from '../public/sceny.js';
import { emisja, jestAudycja } from '../public/wiadomosci.js';
import { WYWIADY } from '../public/ramowka.js';
import { imionaObrad } from '../public/obrady.js';
import { SADY } from '../public/sady.js';
import { WSIADANIE } from '../public/kefo.js';
import { PROWOKACJE } from '../public/prowokacje.js';
import { ZOSIA } from '../public/dzielnica.js';
import { FILMY } from '../public/film/filmy.js';

const TELEWIZORY = Object.keys(POKOJE).filter(n => n === 'telewizja' || POKOJE[n].obiekty.some(o => o?.o === 'telebim')); // Tu widać transmisję TVKorona z Senatu.
const NA_POKOJ = 80, MAKS_POSTACI = 400, MAKS_GRACZY = 80, MAKS_GOSCI = 30;
const WYBORY = ['za', 'przeciw', 'wstrzymuje'];

export default {
  async fetch(req, env) {
    const sciezka = new URL(req.url).pathname;
    // Tylko lokalnie: nagrania administratora z pamięci na jego komputerze. W sieci wiązania NAGRANIA nie ma.
    if (env.NAGRANIA && /^\/muzyka\/[\w-]+\.(mp3|ogg|m4a|wav)$/.test(sciezka)) { const d = await env.NAGRANIA.get(sciezka.slice(1), 'stream'); if (d) return new Response(req.method === 'HEAD' ? null : d, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } }); }
    if (sciezka !== '/ws') return new Response('Nie znaleziono', { status: 404 });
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
      }
      // Pałac i plac powiększone, na południu Gospoda i Soplicowo.
      if (!(this.stan.mapa >= 5)) {
        przesun(p => p.pokoj === 'plac' && ([p.x, p.y] = staryPlac(p.x, p.y)));
        this.stan.mapa = 5; ctx.storage.put('stan', this.stan);
      }
      // Za Krulem chodzi dwóch gwardzistów.
      if (!(this.stan.mapa >= 6)) {
        for (const p of this.postacie.values()) if (p.role?.krul && !p.orszak) { p.orszak = 'gwardia2'; this.zapisz(p); }
        this.stan.mapa = 6; ctx.storage.put('stan', this.stan);
      }
      // Dzielnica Willowa: w Rezydencji Lipowej mieszka Zosia, postać do odgrywania. Usunięta przez administratora już nie wraca.
      if (!(this.stan.mapa >= 7)) {
        if (![...this.postacie.values()].some(p => klucz(p.imie) === klucz(ZOSIA.imie))) { const { wyglad: w, tytul, ...z } = ZOSIA, p = { id: nowyId(), ...z, tytul, tytuly: [tytul], wyglad: wyglad(w), role: {}, wystawiona: true }; this.postacie.set(p.id, p); this.zapisz(p); }
        this.stan.mapa = 7; ctx.storage.put('stan', this.stan);
      }
      // Podróż przerwana ponownym uruchomieniem serwera kończy się u celu.
      for (const p of this.postacie.values()) { const t = POKOJE[p.pokoj]?.podroz; if (t) { [p.pokoj, p.x, p.y, p.k] = t.cel; delete p.podroz; ctx.storage.put('p:' + p.id, p); } }
      // Po przebudowie mapy nikt nie może zostać w ścianie.
      for (const p of this.postacie.values()) if (!POKOJE[p.pokoj] || !wolne(POKOJE[p.pokoj], p.x, p.y)) { p.pokoj = POKOJE[p.pokoj] ? p.pokoj : 'plac'; [p.x, p.y] = najblizsze(POKOJE[p.pokoj], p.x, p.y); ctx.storage.put('p:' + p.id, p); }
      // Rozmowa każdego pomieszczenia ma osobny wpis; dawniej był jeden wspólny.
      this.log = {}; for (const [k, l] of await ctx.storage.list({ prefix: 'log:' })) this.log[k.slice(4)] = l;
      const dawny = await ctx.storage.get('log'); if (dawny) { for (const n in dawny) { this.log[n] ||= dawny[n]; await ctx.storage.put('log:' + n, this.log[n]); } await ctx.storage.delete('log'); }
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
  // Wygląd i urząd osób zapraszanych do wywiadów TVKorona.
  // Wygląd osób z nagrań obrad; klient pyta o niego dopiero wtedy, gdy takie nagranie leci.
  obsadaTv() { const o = {}, chce = new Set(imionaObrad); for (const p of this.postacie.values()) if (!p.gosc && chce.has(p.imie)) o[p.imie] = { wyglad: p.wyglad }; return o; }
  goscieTv() { const o = {}; for (const { gosc } of WYWIADY) { const p = [...this.postacie.values()].find(p => p.imie === gosc && !p.gosc); if (p) o[gosc] = { wyglad: p.wyglad, tytul: p.tytul }; } return o; }
  publiczna(p) { return { id: p.id, imie: p.imie, tytul: p.tytul, tytuly: p.tytuly || (p.tytul ? [p.tytul] : []), wyglad: p.wyglad, x: p.x, y: p.y, k: p.k, role: p.role, orszak: p.orszak, gosc: !!p.gosc, gracz: this.online(p.id), ...(POKOJE[p.pokoj]?.sad && this.prowadzona(p.id) && { prowadzona: true }) }; }
  // W sądach wszyscy muszą wiedzieć, którego sędziego odgrywa administrator, bo tylko taki zostaje na sali poza składem.
  prowadzona(id) { return this.gniazda().some(([, s]) => s.admin && s.id === id); }
  odswiezSad(...idy) { for (const id of new Set(idy)) { const p = this.postacie.get(id); if (p && POKOJE[p.pokoj]?.sad) this.pokazPostac(p); } }
  zapisz(p) { this.ctx.storage.put('p:' + p.id, p); }
  zapiszStan() { this.ctx.storage.put('stan', this.stan); }

  widok(w, s) {
    const n = this.gdzie(s), z = this.stan.scena;
    // Scena bez widzów czeka i rusza dalej, gdy ktoś wejdzie do sali.
    if (z?.pauza && this.widza(z.id).includes(n)) { z.pauza = false; z.nast = Date.now() + 2500; this.zapiszStan(); this.ctx.storage.setAlarm(z.nast); }
    this.wyslij(w, { t: 'pokoj', czas: Date.now(), podroz: s.id && this.postacie.get(s.id)?.podroz?.od || undefined, wydanie: this.stan.wydanie || null, program: this.stan.program || null, goscieTv: this.goscieTv(), tv: TELEWIZORY.includes(n) ? this.tv || null : undefined, kino: n === 'kinosala' ? this.seans() : undefined, scena: this.scena(n), pokoj: n, ja: s.id || null, admin: !!s.admin, postacie: [...this.postacie.values()].filter(p => p.pokoj === n && this.obecna(p)).map(p => this.publiczna(p)), log: this.log[n] || [], sesja: this.sesja(), kolejki: this.kolejki() });
  }
  widokPokoju(n) { for (const [w, s] of this.gniazda()) if (this.gdzie(s) === n) this.widok(w, s); }
  pokazPostac(p) { this.doPokoju(p.pokoj, this.obecna(p) ? { t: 'postac', p: this.publiczna(p) } : { t: 'znika', id: p.id }); }
  listaAdmina() {
    const l = [...this.postacie.values()].map(p => ({ ...this.publiczna(p), pokoj: p.pokoj, kod: p.kod || null, wystawiona: !!p.wystawiona, wyciszona: !!p.wyciszona }));
    for (const [w, s] of this.gniazda()) if (s.admin) this.wyslij(w, { t: 'lista', postacie: l, goscie: this.stan.goscie, scena: this.stan.scena ? { id: this.stan.scena.id, punkt: this.stan.scena.punkt } : null });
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
    this.ctx.storage.put('log:' + pokoj, l);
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
      if ([...this.postacie.values(), ...NPC].some(p => klucz(p.imie) === klucz(imie))) return this.blad(w, 'To imię jest już zajęte. Wybierz inne.');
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
  // --- podróże: konwój rządowy i samolot transportowy KEFO ----------------------------
  // Kto wsiądzie, zanim pojazd ruszy, jedzie tym samym kursem. Do wnętrza pojazdu trafia się tylko w ten sposób.
  wsiadz(w, p) {
    const o = p && (POKOJE[p.pokoj].odjazdy || []).find(({ strefa: [x, y, a, b] }) => p.x >= x && p.y >= y && p.x < x + a && p.y < y + b); if (!o) return this.blad(w, 'Podejdź do pojazdu, aby wsiąść.');
    const t = POKOJE[o.trasa].podroz, teraz = Date.now(), kurs = [...this.postacie.values()].find(q => q.pokoj === o.trasa && q.podroz && teraz - q.podroz.od < WSIADANIE - 300), od = kurs ? kurs.podroz.od : teraz, skad = p.pokoj;
    p.podroz = { od }; this.przenies(p, o.trasa, ...POKOJE[o.trasa].start, 0); if (!kurs) this.doPokoju(skad, { t: 'odjazd', rodzaj: t.rodzaj });
    this.doPokoju(skad, { t: 'wiad', m: { r: 'system', tekst: `${p.imie} ${t.rodzaj === 'lot' ? 'wchodzi na pokład samolotu transportowego.' : 'wsiada do limuzyny rządowej.'}`, czas: teraz } });
    setTimeout(() => this.dojazd(p.id, od), od + t.ms - teraz);
  }
  dojazd(id, od) { const p = this.postacie.get(id), t = p && POKOJE[p.pokoj]?.podroz; if (!t || p.podroz?.od !== od) return; delete p.podroz; this.przenies(p, ...t.cel); }
  postaw(p, pokoj, x, y, k = p.k) {
    if (POKOJE[pokoj]?.podroz && !p.podroz) [pokoj, x, y, k] = POKOJE[pokoj].podroz.cel;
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
  async webSocketMessage(w, dane) { await this.odbierz(w, dane); this.pilnujObrad(); }
  async odbierz(w, dane) {
    if (typeof dane !== 'string' || dane.length > 4000) return;
    let d; try { d = JSON.parse(dane); } catch { return; }
    if (!d || typeof d !== 'object') return;
    const s = w.deserializeAttachment() || {};
    if (d.t === 'ping') return this.wyslij(w, { t: 'pong' });
    if (!s.id && !s.admin) { if (d.t === 'wejdz' && this.limit(w, 'wejscie', 5, .5)) await this.wejscie(w, s, d); return; }
    const p = s.id && this.postacie.get(s.id);
    if (d.t === 'krok') { if (p && !POKOJE[p.pokoj].podroz) this.krok(w, p, d.k); return; }
    if (!this.limit(w, 'akcja', s.admin ? 30 : 6, s.admin ? 15 : 1.2)) return this.blad(w, 'Za szybko. Odczekaj chwilę.');
    if (s.admin && d.t === 'admin') return this.administracja(w, s, d);
    if (d.t === 'obsadaTv') return this.limit(w, 'obsadaTv', 3, .2) && this.wyslij(w, { t: 'obsadaTv', obsada: this.obsadaTv() });
    if (d.t === 'mow') return this.mow(w, s, p, d);
    if (d.t === 'wsiadz') return this.wsiadz(w, p);
    if (d.t === 'wysiadz') return p?.podroz && this.dojazd(p.id, p.podroz.od);
    if (d.t === 'npc') return this.zapytajNpc(w, s, p, d);
    if (d.t === 'gest' && p && Object.hasOwn(GESTY, d.g)) return this.doPokoju(p.pokoj, { t: 'gest', id: p.id, g: d.g });
    if (d.t === 'wyglad' && p && !s.admin) { const n = p.wyglad.n; p.wyglad = wyglad(d.wyglad); if (p.wyglad.n === 'korona' && n !== 'korona' && !p.role?.krul) p.wyglad.n = n; this.zapisz(p); this.pokazPostac(p); return this.listaAdmina(); }
    if (d.t === 'kolejka' && p) {
      const q = this.stan.kolejki[p.pokoj]; if (!q) return;
      const i = q.indexOf(p.id); if (i >= 0) q.splice(i, 1); else if (!this.wCiszy(w, p)) q.push(p.id);
      return this.rozeslijSesje();
    }
    if (d.t === 'glos' && p) return this.glosuj(w, p, d.g);
    if (d.t === 'kino') return this.kino(w, s, p, d);
    if (d.t === 'prowadz') return this.prowadz(w, s, p, d);
  }

  // Wspólny seans w kinie: zaczyna go każdy, kto jest na sali, a przerywa osoba, która go włączyła, albo administrator.
  seans() { const k = this.stan.kino; return k && Date.now() - k.od < FILMY[k.czesc]?.dl * 1000 ? k : null; }
  kino(w, s, p, d) {
    if (this.gdzie(s) !== 'kinosala') return; const k = this.seans(), kto = p?.id || 'administrator';
    if (d.czesc === null) { if (!k) return; if (!s.admin && k.kto !== kto) return this.blad(w, 'Seans może przerwać osoba, która go włączyła, albo administrator.'); this.stan.kino = null; }
    else { if (!Number.isInteger(d.czesc) || !FILMY[d.czesc]) return; if (k) return this.blad(w, 'Seans już trwa.'); this.stan.kino = { czesc: d.czesc, od: Date.now() + 1500, kto }; this.wiadomosc('kinosala', { r: 'narrator', tekst: `Światła gasną. Na ekranie „Puchacz Potężny”, część ${['pierwsza', 'druga', 'trzecia'][d.czesc]}: ${FILMY[d.czesc].tytul}.` }); }
    this.zapiszStan(); this.doPokoju('kinosala', { t: 'kino', kino: this.stan.kino, czas: Date.now() });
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
  async alarm() {
    for (const p of this.postacie.values()) if (p.czeka) { delete p.czeka; this.zapisz(p); }
    const z = this.stan.scena; if (!z || z.pauza) return;
    if (Date.now() >= z.nast - 60) this.krokSceny();
    if (this.stan.scena && !this.stan.scena.pauza) await this.ctx.storage.setAlarm(this.stan.scena.nast);
  }

  // --- rozmówcy sterowani przez symulator ---------------------------------------
  // Odpowiedź słyszy cała sala. Do historii rozmowy nie trafia, żeby jej nie zasypać.
  mowiNpc(n, tekst) { this.doPokoju(n.pokoj, { t: 'wiad', m: { r: 'mowa', id: 'npc:' + NPC.indexOf(n), imie: n.imie, tytul: n.tytul, tekst, czas: Date.now() } }); }
  zapytajNpc(w, s, p, d) {
    const n = Number.isInteger(d.nr) && NPC[d.nr], q = n && Number.isInteger(d.q) && n.pytania[d.q]; if (!q || this.gdzie(s) !== n.pokoj) return;
    if (p) {
      if (Math.max(Math.abs(p.x - n.x), Math.abs(p.y - n.y)) > 3) return this.blad(w, `Podejdź bliżej. ${n.imie} Cię nie słyszy.`);
      if (!s.admin && this.wCiszy(w, p)) return;
      this.doPokoju(p.pokoj, { t: 'wiad', m: { r: 'mowa', id: p.id, imie: p.imie, tytul: p.gosc ? 'gość' : p.tytul, tekst: q[0], czas: Date.now() } });
    } else if (!s.admin) return;
    this.mowiNpc(n, q[1]);
  }

  // --- zapisane sceny -------------------------------------------------------------
  // Obrady Senatu trwają same, dopóki ktoś je ogląda. Wyłącza je „Zakończ scenę" albo zamknięcie posiedzenia, a włącza przycisk „Posiedzenie Senatu".
  widza(id) { return id === 'senat' ? ['senat', ...TELEWIZORY] : [SCENY[id].pokoj]; }
  widownia(id) { const l = this.widza(id); return this.gniazda().some(([, s]) => l.includes(this.gdzie(s))); }
  pilnujObrad() { if (this.stan.obrady !== false && !this.stan.scena && !this.stan.sesja.otwarta && this.widownia('senat')) this.zacznijScene('senat', true); }
  scena(n) { const z = this.stan.scena; return z && SCENY[z.id].pokoj === n ? { id: z.id, stoi: z.stoi || null, temat: SCENY[z.id].punkty[z.punkt].temat } : null; }
  sterowane() { return new Set(this.gniazda().map(([, s]) => s.id).filter(Boolean)); }
  // Przestawia wiele postaci naraz: najpierw wszyscy schodzą, potem zajmują miejsca, a sale odświeżają się raz.
  przestaw(ruchy) {
    const sale = new Set(); for (const r of ruchy) { sale.add(r.p.pokoj); sale.add(r.pokoj); r.p.pokoj = ''; }
    for (const r of ruchy) { this.postaw(r.p, r.pokoj, r.x, r.y, r.k); r.p.wystawiona = r.wystawiona; this.zapisz(r.p); }
    for (const n of sale) this.widokPokoju(n);
  }
  // Obrady włączone samoczynnie nikogo nie zwołują: przemawiają ci, którzy są na sali.
  zacznijScene(id, sama) {
    this.zakonczScene(); const d = SCENY[id], zajete = this.sterowane(), powrot = [], ruchy = [], S = this.stan.sesja;
    if (!sama) for (const [imie, x, y, k] of d.obsada) {
      const p = [...this.postacie.values()].find(p => !p.gosc && p.imie === imie); if (!p || zajete.has(p.id) || (p.pokoj === d.pokoj && p.x === x && p.y === y && p.wystawiona)) continue;
      powrot.push({ id: p.id, pokoj: p.pokoj, x: p.x, y: p.y, k: p.k, wystawiona: !!p.wystawiona }); ruchy.push({ p, pokoj: d.pokoj, x, y, k, wystawiona: true });
    }
    this.przestaw(ruchy); for (const r of powrot) { const p = this.postacie.get(r.id); r.nx = p.x; r.ny = p.y; }
    const z = this.stan.scena = { id, punkt: 0, kw: 0, wstep: !!d.otwarcie, nast: Date.now() + 3000, stoi: null, powrot, sesja: false };
    if (d.pokoj === 'senat' && !S.otwarta) { z.sesja = true; S.otwarta = true; S.temat = d.punkty[0].temat; this.rozeslijSesje(); }
    this.zapiszStan(); this.ctx.storage.setAlarm(z.nast); this.widokPokoju(d.pokoj); this.listaAdmina();
  }
  // Przejście pieszo: serwer od razu zapisuje cel, a przeglądarki pokazują całą drogę. Zwraca czas marszu, 0 gdy nie ma przejścia.
  marsz(p, x, y, k) {
    const r = POKOJE[p.pokoj], ludzie = new Set([...this.postacie.values()].filter(q => q !== p && q.pokoj === p.pokoj && this.obecna(q)).map(q => q.x + ',' + q.y)); if (ludzie.has(x + ',' + y) || (p.x === x && p.y === y)) return 0;
    for (const zajete of [ludzie, new Set()]) {
      const q = [[p.x, p.y]], skad = new Map([[p.x + ',' + p.y, null]]);
      while (q.length && !skad.has(x + ',' + y)) { const c = q.shift(); for (const [a, b] of RUCH) { const X = c[0] + a, Y = c[1] + b, i = X + ',' + Y; if (skad.has(i) || !wolne(r, X, Y) || zajete.has(i) || r.przejscia[i]) continue; skad.set(i, c); q.push([X, Y]); } }
      if (!skad.has(x + ',' + y)) continue; const droga = []; for (let c = [x, y]; c; c = skad.get(c + '')) droga.unshift(c);
      p.x = x; p.y = y; p.k = k; delete p.czeka; this.zapisz(p); this.doPokoju(p.pokoj, { t: 'marsz', id: p.id, droga, k }); return droga.length * 150;
    }
    return 0;
  }
  // Wejście na mównicę; miejsce w ławie zostaje zapamiętane.
  naMownice(p, scena) {
    const [x, y] = POKOJE.senat.mownica, dom = { id: p.id, x: p.x, y: p.y, k: p.k, scena }, ms = this.marsz(p, x, y, 0);
    if (ms) { this.stan.zejscia = [...(this.stan.zejscia || []).filter(d => d.id !== p.id), dom]; this.zapiszStan(); } return ms;
  }
  // Mówcy, którzy skończyli, wracają do ławy. Kto odszedł sam albo gra nim gracz, tego nie ruszamy.
  zMownicy(poza, zaraz) {
    const [x, y] = POKOJE.senat.mownica, zajete = this.sterowane(), l = this.stan.zejscia || []; if (!l.length) return;
    this.stan.zejscia = l.filter(d => { const p = this.postacie.get(d.id); if (!p || p.pokoj !== 'senat' || p.x !== x || p.y !== y || this.online(p.id)) return false; if (d.id === poza || (d.scena && zajete.has(p.id) && !zaraz)) return true; if (d.scena && zajete.has(p.id)) return false; if (zaraz) { p.x = d.x; p.y = d.y; p.k = d.k; this.zapisz(p); } else if (!this.marsz(p, d.x, d.y, d.k)) this.przenies(p, 'senat', d.x, d.y, d.k); return false; }); this.zapiszStan();
  }
  // --- goście w loży i transmisja TVKorona -----------------------------------------
  // Krul i ministrowie wchodzą głównymi drzwiami i siadają w swojej loży. Kto gra swoją postacią, tego scena nie rusza.
  wejscieGosci(z, imiona) {
    this.odprowadz(z); const zajete = this.sterowane(), L = POKOJE.senat.loza, wolna = [...L.rzad], l = [];
    for (const imie of imiona) {
      const p = [...this.postacie.values()].find(p => p.imie === imie && !p.gosc); if (!p || zajete.has(p.id) || p.pokoj === 'senat' || !this.obecna(p)) continue;
      const m = p.role.krul ? L.krul : wolna.shift(); if (m) l.push({ p, m, id: p.id, pokoj: p.pokoj, x: p.x, y: p.y, k: p.k, wystawiona: !!p.wystawiona });
    }
    if (!l.length) return 0;
    this.przestaw(l.map(({ p }, i) => ({ p, pokoj: 'senat', x: 24, y: 36 - i, k: 3, wystawiona: true })));
    const ms = Math.max(...l.map(({ p, m }) => this.marsz(p, ...m, 0))); z.goscie = l.map(({ p, m, ...r }) => ({ ...r, nx: p.x, ny: p.y })); z.krul = l.some(({ p }) => p.role.krul); return ms;
  }
  wyjscieGosci(z) {
    this.zMownicy(); const zajete = this.sterowane(); let ms = 0;
    for (const g of z.goscie || []) { const p = this.postacie.get(g.id); if (!p || zajete.has(p.id) || p.pokoj !== 'senat' || p.x !== g.nx || p.y !== g.ny) continue; for (const x of [24, 23, 25]) { const t = this.marsz(p, x, 36, 0); if (t) { ms = Math.max(ms, t); g.nx = p.x; g.ny = p.y; break; } } }
    return ms;
  }
  // Powrót tam, skąd przyszli. Przestawionych w tym czasie przez kogoś innego nie ruszamy, a na tych, którymi ktoś gra, czekamy.
  odprowadz(z) {
    if (!z.goscie?.length) return; const zajete = this.sterowane(), tu = z.goscie.filter(g => { const p = this.postacie.get(g.id); return p && p.pokoj === 'senat' && p.x === g.nx && p.y === g.ny; });
    z.goscie = tu.filter(g => zajete.has(g.id)); this.przestaw(tu.filter(g => !zajete.has(g.id)).map(g => ({ ...g, p: this.postacie.get(g.id) })));
  }
  nadaj(o) { this.tv = o; const t = JSON.stringify({ t: 'tv', tv: o }); for (const [w, s] of this.gniazda()) if (TELEWIZORY.includes(this.gdzie(s))) try { w.send(t); } catch { /* połączenie się zamyka */ } }
  // Kadr z sali: mówca i osoby obok niego.
  kadr(p, x, y, temat, tekst) {
    this.nadaj({ co: 'senat', x, y, temat, tekst, kto: p && { id: p.id, imie: p.imie, tytul: p.tytul }, osoby: [...this.postacie.values()].filter(q => q.pokoj === 'senat' && this.obecna(q) && Math.abs(q.x - x) <= 6 && Math.abs(q.y - y) <= 4).map(q => ({ id: q.id, wyglad: q.wyglad, x: q.x, y: q.y, k: q.k })) });
  }
  // Danusia mówi ze studia, zwykle wtedy, gdy kolejny mówca idzie do mównicy. Zwraca czas wypowiedzi.
  // W czasie „Wiadomości” milczy, bo prowadzi wydanie.
  danusia(z, temat, lista) {
    if (emisja(Date.now(), this.stan.wydanie)) return 0;
    const n = NPC.find(n => n.imie === 'Danusia'); if (!n) return 0; const nr = (this.kolej ||= new Map()).get(lista) || 0; this.kolej.set(lista, nr + 1); const tekst = lista[nr % lista.length];
    this.mowiNpc(n, tekst); this.nadaj({ co: 'studio', temat, tekst }); return 2600 + tekst.length * 55;
  }
  // Porządek jednego punktu: dyskusja senatorów, w jej trakcie wizyta gości, na końcu zamknięcie.
  porzadek(d, z) {
    const pk = d.punkty[z.punkt], M = d.prowadzi, l = [...pk.kwestie], v = pk.wizyta;
    if (v?.length) { l.splice(2, 0, ['+', v.map(k => k[0])], [M, null], v[0]); if (v[1]) l.splice(7, 0, v[1]); l.push(['-']); }
    return M ? [...(z.wstep ? [[M, d.otwarcie]] : []), [M, d.wstep.replace('{t}', pk.temat)], ...l, [M, d.koniec]] : l;
  }
  powitanie(z) {
    const l = (z.goscie || []).map(g => this.postacie.get(g.id)).filter(p => p?.pokoj === 'senat'); if (!l.length) return null;
    const r = l.filter(p => !p.role.krul).map(p => `${p.tytul}, ${p.imie}`).join('; '), k = l.find(p => p.role.krul);
    return k ? `Proszę o powstanie. Na salę przybywa ${k.imie}, ${k.tytul}.${r ? ` W loży Rządu: ${r}.` : ''}` : `W loży Rządu zasiada: ${r}. Witam w imieniu Wysokiego Senatu.`;
  }
  zakonczScene() {
    const z = this.stan.scena; if (!z) return; const d = SCENY[z.id]; this.stan.scena = null; if (d.pokoj === 'senat') { this.zMownicy(null, true); this.odprowadz(z); this.nadaj(null); }
    // Wracają tylko ci, których w trakcie sceny nikt nie przestawił.
    this.przestaw(z.powrot.map(r => ({ ...r, p: this.postacie.get(r.id) })).filter(r => r.p && r.p.pokoj === d.pokoj && r.p.x === r.nx && r.p.y === r.ny));
    if (z.sesja) { Object.assign(this.stan.sesja, { otwarta: false, temat: '', glos: null, glosowanie: null }); this.stan.kolejki.senat = []; this.rozeslijSesje(); }
    this.zapiszStan(); this.widokPokoju(d.pokoj); this.listaAdmina();
  }
  krokSceny() {
    const z = this.stan.scena, d = SCENY[z.id], S = this.stan.sesja, zajete = this.sterowane(), t = Date.now();
    if (!this.widownia(z.id)) { if (z.id === 'senat') { this.zMownicy(null, true); this.odprowadz(z); this.tv = null; } z.pauza = true; z.stoi = null; return this.zapiszStan(); }
    // Głosowanie zarządzone przez prowadzącego ma pierwszeństwo przed debatą.
    if (d.pokoj === 'senat' && S.glosowanie?.trwa) { z.nast = t + 5000; return this.zapiszStan(); }
    for (let i = 0; i < 200; i++) {
      const pk = d.punkty[z.punkt], l = this.porzadek(d, z), oglos = () => { z.stoi = null; if (z.sesja) S.glos = null; this.doPokoju(d.pokoj, { t: 'scena', scena: this.scena(d.pokoj) }); if (z.sesja) this.rozeslijSesje(); else this.zapiszStan(); };
      if (z.kw >= l.length) {
        this.odprowadz(z); z.punkt = (z.punkt + 1) % d.punkty.length; z.kw = 0; z.wstep = false; if (z.sesja) S.temat = d.punkty[z.punkt].temat; this.listaAdmina();
        [...this.postacie.values()].filter(p => p.pokoj === d.pokoj && this.obecna(p) && !zajete.has(p.id)).sort(() => Math.random() - .5).slice(0, 7).forEach(p => this.doPokoju(d.pokoj, { t: 'gest', id: p.id, g: 'brawa' })); continue;
      }
      if (l[z.kw][0] === '+') {
        const ms = this.wejscieGosci(z, l[z.kw++][1]); if (!ms) { if (!z.goscie?.length) z.kw++; continue; }
        z.nast = t + Math.max(ms + 400, this.danusia(z, pk.temat, z.krul ? DANUSIA.krul : DANUSIA.rzad)); if (z.krul) [...this.postacie.values()].filter(p => p.pokoj === 'senat' && this.obecna(p) && p.y < 4 && !p.role.krul).forEach(p => this.doPokoju('senat', { t: 'gest', id: p.id, g: 'uklon' })); return oglos();
      }
      if (l[z.kw][0] === '-') { z.kw++; const ms = this.wyjscieGosci(z); if (!ms) continue; z.nast = t + Math.max(ms + 400, this.danusia(z, pk.temat, DANUSIA.wyjscie)); return oglos(); }
      const imie = l[z.kw][0], tekst = l[z.kw++][1] ?? this.powitanie(z); if (!tekst) continue;
      const npc = NPC.find(n => n.imie === imie && n.pokoj === d.pokoj), p = [...this.postacie.values()].find(p => p.imie === imie && p.pokoj === d.pokoj && this.obecna(p) && !zajete.has(p.id)); if (!npc && !p) continue;
      if (d.pokoj === 'senat') {
        this.zMownicy(p?.id); const [mx, my] = POKOJE.senat.mownica;
        if (p && imie !== d.prowadzi && !p.role.krul && (p.x !== mx || p.y !== my)) { const ms = this.naMownice(p, true); if (ms) { z.kw--; z.stoi = null; z.marsze = (z.marsze || 0) + 1; const mowi = pk.danusia && z.marsze % 2 === 0 ? this.danusia(z, pk.temat, z.marsze % 8 ? pk.danusia : DANUSIA.ogolne) : (this.kadr(p, mx, my, pk.temat, ''), 0); z.nast = t + Math.max(ms + 500, mowi); if (z.sesja) S.glos = { id: p.id, imie }; this.doPokoju(d.pokoj, { t: 'scena', scena: this.scena(d.pokoj) }); if (z.sesja) this.rozeslijSesje(); else this.zapiszStan(); return; } }
      }
      z.nast = t + Math.min(15000, 4200 + tekst.length * 62); z.stoi = p ? p.id : null; if (p && z.id === 'senat') this.kadr(p, p.x, p.y, pk.temat, tekst); if (z.sesja) S.glos = p ? { id: p.id, imie } : null;
      this.doPokoju(d.pokoj, { t: 'scena', scena: this.scena(d.pokoj) }); if (z.sesja) this.rozeslijSesje(); else this.zapiszStan();
      if (npc) this.mowiNpc(npc, tekst); else this.doPokoju(d.pokoj, { t: 'wiad', m: { r: 'mowa', id: p.id, imie, tytul: p.tytul, tekst, czas: t } }); return;
    }
    z.stoi = null; z.nast = t + 15000; this.zapiszStan();
  }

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
        else { S.glos = { id: q.id, imie: q.imie }; oglos(`Głos ma ${q.imie}.`); if (q.pokoj === 'senat') { this.zMownicy(q.id); if (!this.naMownice(q)) this.przenies(q, 'senat', ...POKOJE.senat.mownica, 0); } }
      }
      return this.rozeslijSesje();
    }
    if (!senat) return;
    if (d.a === 'otworz') { S.otwarta = true; S.temat = tekst(d.temat, 120); oglos(`${kto} otwiera posiedzenie Senatu Koronnego.${S.temat ? ' Porządek obrad: ' + S.temat + '.' : ''}`); }
    else if (d.a === 'zamknij') { if (S.glosowanie?.trwa) return this.blad(w, 'Najpierw zakończ głosowanie.'); if (this.stan.scena?.id === 'senat') { this.stan.obrady = false; this.zakonczScene(); } Object.assign(S, { otwarta: false, temat: '', glos: null, glosowanie: null }); Q.senat = []; this.zMownicy(); oglos(`${kto} zamyka posiedzenie Senatu Koronnego.`); }
    else if (d.a === 'odbierz') { S.glos = null; this.zMownicy(); oglos('Dziękuję. Głos wraca do prowadzącego.'); }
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
        const byl = s.id; s.pokoj = this.gdzie(s); s.id = p ? p.id : null;
        if (p) { s.pokoj = p.pokoj; if (!this.obecna(p)) { p.wystawiona = true; this.zapisz(p); this.pokazPostac(p); } }
        w.serializeAttachment(s); this.odswiezSad(byl, s.id); this.widok(w, s); return this.listaAdmina();
      }
      case 'pokoj': { if (!Object.hasOwn(POKOJE, d.pokoj) || POKOJE[d.pokoj].podroz) return; const byl = s.id; s.id = null; s.pokoj = d.pokoj; w.serializeAttachment(s); this.odswiezSad(byl); return this.widok(w, s); }
      case 'zapisz': {
        const imie = tekst(d.imie, 40); if (klucz(imie).length < 2) return this.blad(w, 'Podaj imię postaci.');
        if ([...this.postacie.values(), ...NPC].some(q => (!p || q.id !== p.id) && klucz(q.imie) === klucz(imie))) return this.blad(w, 'Postać o tym imieniu już istnieje.');
        if (!p && this.postacie.size >= MAKS_POSTACI) return this.blad(w, 'Osiągnięto limit postaci.');
        const r = d.role || {}, q = p || { id: nowyId(), pokoj: POKOJE[s.pokoj]?.podroz ? 'plac' : s.pokoj, k: 0, wystawiona: true };
        const l = Array.isArray(d.tytuly) ? tytuly(d.tytuly) : p?.tytuly && d.tytul === p.tytul ? p.tytuly : tytuly([d.tytul]);
        Object.assign(q, { imie, tytul: glowny(l), tytuly: l, wyglad: wyglad(d.wyglad), role: { senator: !!r.senator, marszalek: !!r.marszalek, krul: !!r.krul } });
        if (d.orszak !== undefined) { if (Object.hasOwn(ORSZAKI, d.orszak) && d.orszak !== 'brak') q.orszak = d.orszak; else delete q.orszak; }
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
      case 'scena':
        if (d.id === null) { if (this.stan.scena?.id === 'senat') this.stan.obrady = false; return this.zakonczScene(); } if (!Object.hasOwn(SCENY, d.id)) return;
        if (this.stan.sesja.glosowanie?.trwa) return this.blad(w, 'Najpierw zakończ głosowanie.');
        if (d.id === 'senat') this.stan.obrady = true; this.zacznijScene(d.id); if (!s.id) { s.pokoj = SCENY[d.id].pokoj; w.serializeAttachment(s); this.widok(w, s); } return;
      case 'dalej': { const z = this.stan.scena; if (!z) return; this.odprowadz(z); z.punkt = (z.punkt + 1) % SCENY[z.id].punkty.length; z.kw = 0; z.wstep = false; z.pauza = false; if (z.sesja) this.stan.sesja.temat = SCENY[z.id].punkty[z.punkt].temat; this.krokSceny(); if (!z.pauza) this.ctx.storage.setAlarm(z.nast); return this.listaAdmina(); }
      case 'wydanie': {
        const nr = d.nr; if (nr !== null && !jestAudycja(nr)) return; const czas = Date.now();
        this.stan.wydanie = nr === null ? null : { nr, od: czas }; this.zapiszStan(); for (const [g] of this.gniazda()) this.wyslij(g, { t: 'wydanie', wydanie: this.stan.wydanie, czas }); return;
      }
      // Rozprawy i zajścia biegną według zegara. Administrator może je wstrzymać albo zacząć wybraną pozycję od razu.
      case 'program': {
        const g = this.stan.program ||= { stop: {}, sady: {}, zajscie: null }, czas = Date.now(), sad = typeof d.sala === 'string' && Object.hasOwn(SADY, d.sala) && SADY[d.sala];
        if (d.co === 'stop' && ['sady', 'zajscia'].includes(d.czego)) g.stop[d.czego] = !!d.tak;
        else if (d.co === 'rozprawa' && sad && Number.isInteger(d.nr) && sad.rozprawy[d.nr]) { g.sady[d.sala] = { nr: d.nr, od: czas }; g.stop.sady = false; }
        else if (d.co === 'zajscie' && Number.isInteger(d.nr) && PROWOKACJE[d.nr]) { g.zajscie = { nr: d.nr, od: czas }; g.stop.zajscia = false; } else return;
        this.zapiszStan(); this.doWszystkich({ t: 'program', program: g, czas }); return;
      }
      case 'npcmow': { const n = Number.isInteger(d.nr) && NPC[d.nr], t = tekst(d.tekst, 400); if (n && t) this.mowiNpc(n, t); return; }
      case 'goscie': this.stan.goscie = !this.stan.goscie; this.zapiszStan(); return this.listaAdmina();
      case 'czysc': { const n = this.gdzie(s); delete this.log[n]; this.ctx.storage.delete('log:' + n); return this.widokPokoju(n); }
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
    if (s.admin) this.odswiezSad(s.id);
    this.listaAdmina();
  }
  webSocketError(w) { this.webSocketClose(w); }
}
