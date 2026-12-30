// Oficjalne nagrania puszczane z YouTube w widocznym odtwarzaczu. Symulator nie przechowuje ich kopii.
// Nic nie łączy się z YouTube, dopóki gracz się na to nie zgodzi.
// Ostatnia liczba to długość pętli w sekundach. Musi być stała, bo YouTube podaje ją raz tak, raz inaczej, a z niej wynika wspólny moment utworu.
export const UTWORY = { balowa: ['XHeU1IHINFQ', 'Potter Waltz', 'Patrick Doyle', 138], gospoda: ['4OxkbdEk_G8', 'Cantina Band', 'John Williams', 164] };
const ADRES = 'https://www.youtube-nocookie.com', KLUCZ = 'youtube', okno = () => document.getElementById('yt');
let ramka = null, sala = null, gra = false, dl = 0, poz = 0, kiedy = 0, ostSkok = 0, glosnosc = -1, blad = '';
export const zgoda = () => { try { return localStorage.getItem(KLUCZ); } catch { return null; } };
const zapisz = v => { try { localStorage.setItem(KLUCZ, v); } catch { /* tryb prywatny */ } };
const powiedz = (func, ...args) => ramka?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), ADRES);
export const slychacYt = n => gra && sala === n;
export const stanYt = () => ({ sala, gra, dl, poz, blad, glosnosc });
const el = (t, a = {}, ...d) => { const e = Object.assign(document.createElement(t), a); e.append(...d); return e; };

export function pokazYt(n) {
  sala = n; gra = false; dl = poz = ostSkok = 0; glosnosc = -1; blad = ''; ramka = null; const o = okno(); o.replaceChildren(); o.hidden = true;
  if (!n || !UTWORY[n] || zgoda() === 'nie') return; const [id, tytul, autor] = UTWORY[n]; o.hidden = false;
  if (zgoda() !== 'tak') return o.append(el('b', { textContent: `${tytul}, ${autor}` }), el('p', { textContent: 'Muzykę w tej sali można odtworzyć z YouTube. Serwis otrzyma wtedy dane o Twoim połączeniu i może pokazać reklamy.' }), el('div', { className: 'wiersz' }, el('button', { type: 'button', className: 'mocny', textContent: 'Odtwórz', onclick: () => ustawZgode(true) }), el('button', { type: 'button', textContent: 'Nie, dziękuję', onclick: () => ustawZgode(false) })));
  const q = new URLSearchParams({ autoplay: 1, enablejsapi: 1, playsinline: 1, rel: 0, loop: 1, playlist: id, origin: location.origin });
  ramka = el('iframe', { title: `${tytul}, ${autor} (YouTube)`, allow: 'autoplay; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin', src: `${ADRES}/embed/${id}?${q}` });
  const r = ramka; r.onload = () => { if (r === ramka) for (const m of [{ event: 'listening', id: 1 }, ...['onStateChange', 'onError'].map(f => ({ event: 'command', func: 'addEventListener', args: [f] }))]) r.contentWindow.postMessage(JSON.stringify(m), ADRES); };
  o.append(el('div', { className: 'wiersz' }, el('b', { textContent: tytul }), el('button', { type: 'button', textContent: '×', ariaLabel: 'Wyłącz odtwarzacz YouTube', title: 'Wyłącz odtwarzacz YouTube', onclick: () => ustawZgode(false) })), r);
}
export function ustawZgode(v) { zapisz(v ? 'tak' : 'nie'); const n = sala; pokazYt(n); dispatchEvent(new Event('youtube')); }
addEventListener('message', e => {
  if (!ramka || e.source !== ramka.contentWindow || e.origin !== ADRES) return; let d; try { d = JSON.parse(e.data); } catch { return; }
  if (d.event === 'onError') { blad = String(d.info); gra = false; ramka.replaceWith(el('p', { textContent: 'YouTube nie udostępnia tego nagrania pod tym adresem. Gra melodia symulatora.' })); ramka = null; return; }
  if (d.event === 'onStateChange') gra = d.info === 1 || (gra && d.info === 3);
  const i = d.info; if (d.event === 'infoDelivery' || d.event === 'initialDelivery') { if (i?.duration) dl = i.duration; if (typeof i?.currentTime === 'number') { poz = i.currentTime; kiedy = Date.now(); } if (typeof i?.playerState === 'number') gra = i.playerState === 1 || (gra && i.playerState === 3); }
});
// Głośność od 0 do 1. Wszyscy mają słyszeć ten sam moment utworu, więc co jakiś czas wyrównujemy do zegara.
export function dostrojYt(v) {
  if (!gra) return; const g = Math.round(Math.max(0, Math.min(1, v)) * 100); if (g !== glosnosc) { glosnosc = g; powiedz('setVolume', g); if (g) powiedz('unMute'); }
  const t = Date.now(); if (dl > 10 && t - ostSkok > (ostSkok ? 20000 : 0)) { const pt = UTWORY[sala][3], cel = t / 1000 % pt, r = Math.abs(cel - (poz + (t - kiedy) / 1000)); ostSkok = t; if (Math.min(r, pt - r) > 2) powiedz('seekTo', cel, true); }
}
