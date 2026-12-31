// Lektor: czyta wypowiedzi głosem przeglądarki. Bez zgody gracza milczy, a głosów internetowych nie wybiera sam, bo wysyłają one tekst do dostawcy głosu.
const KLUCZ = 'lektor', sy = globalThis.speechSynthesis;
export const lektor = (() => { const d = { wl: false, v: .8, glos: '' }; try { return { ...d, ...JSON.parse(localStorage.getItem(KLUCZ)) }; } catch { return d; } })();
export function ustawLektora(o) { Object.assign(lektor, o); try { localStorage.setItem(KLUCZ, JSON.stringify(lektor)); } catch { /* tryb prywatny */ } if (!lektor.wl || o.glos !== undefined) cisza(); }
export const glosy = () => (sy?.getVoices() || []).filter(v => /^pl\b/i.test(v.lang)).sort((a, b) => b.localService - a.localService);
export const naGlosy = f => sy?.addEventListener?.('voiceschanged', f);
const MESKIE = /^(barnaba|kuba|bonawentura|kosma|jarema|yoda|sasza|zawisza)$/i, TYTUL = /^(asp\.|inkw\.|o\.|adm\.|gen\.|dr|prof\.|brat|siostra|legat|prefekt|centurion|starszy|agent|mistrz|sir|lord)$/i;
const zenskie = imie => { const s = (imie || '').split(/\s+/).find(v => v && !TYTUL.test(v)) || ''; return /a$/i.test(s) && !MESKIE.test(s); };
const skrot = s => [...(s || '')].reduce((a, z) => (a * 31 + z.charCodeAt(0)) >>> 0, 7) % 100 / 100;
function dobierz(k) {
  const l = glosy(), w = l.find(v => v.voiceURI === lektor.glos); if (w) return w; const m = l.filter(v => v.localService), zn = k ? /paulina|zofia|ewa|maja|agnieszka|zosia|female/i : /adam|marek|jacek|jan\b|krzysztof|male/i;
  return m.find(v => zn.test(v.name) && !(!k && /female/i.test(v.name))) || m[0] || null;
}
// Skróty, które syntezator przeczytałby jak słowa.
const WYMOWA = [[/TVKoron(\p{L}*)/gu, 'te fał Koron$1'], [/\bKKOP\b/g, 'ka ka o pe'], [/\bBBK\b/g, 'be be ka'], [/\bKWW\b/g, 'ka wu wu'], [/\bITSM\b/g, 'i te es em'], [/\bKEFO\b/g, 'Kefo'], [/\bDWZZM\b/g, 'de wu zet zet em'], [/\bart\. /g, 'artykuł '], [/\bust\. /g, 'ustęp '], [/\*/g, '']];
let kolejka = [], teraz = null, straz;
export function cisza() { kolejka = []; teraz = null; clearTimeout(straz); sy?.cancel(); }
// dl: ile trwa kwestia w scenie; dłuższy tekst jest wtedy czytany szybciej. wTle: tylko gdy nikt inny nie mówi.
export function czytaj({ imie = '', tekst, dl = 0, v = 1, wTle = false }) {
  if (!lektor.wl || !sy || !tekst || !/[\p{L}\d]/u.test(tekst) || (wTle && (teraz || kolejka.length))) return; kolejka.push({ imie, tekst, dl, v, od: Date.now() }); if (kolejka.length > 3) kolejka.shift(); if (!teraz) nastepny();
}
function nastepny() {
  clearTimeout(straz); teraz = null; kolejka = kolejka.filter(o => Date.now() - o.od < 12000); const o = kolejka.shift(); if (!o) return; const k = zenskie(o.imie), g = dobierz(k); if (!g) return void (kolejka = []);
  const u = new SpeechSynthesisUtterance(WYMOWA.reduce((s, [a, b]) => s.replace(a, b), o.tekst)), h = skrot(o.imie), koniec = () => { if (teraz === u) nastepny(); }, czas = o.dl - (Date.now() - o.od) - 300;
  u.voice = g; u.lang = g.lang; u.volume = Math.max(0, Math.min(1, lektor.v * o.v)); u.pitch = k ? 1.05 + h * .3 : .7 + h * .35; u.rate = Math.max(1, Math.min(1.45, czas > 0 ? o.tekst.length / 14 / (czas / 1000) : 1.05)); u.onend = u.onerror = koniec;
  teraz = u; straz = setTimeout(() => { if (teraz === u) { sy.cancel(); koniec(); } }, 5000 + o.tekst.length * 130); sy.speak(u);
}
