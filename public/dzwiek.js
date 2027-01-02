// Muzyka i odgłosy otoczenia. Odgłosy powstają w przeglądarce, bez plików. Muzyka: plik wskazany przez gracza, potem plik z folderu muzyka/, potem YouTube, a bez nich własna melodia.
import { UTWORY, pokazYt, slychacYt, dostrojYt } from './youtube.js';
const SR = 22050, KLUCZ = 'dzwiek';
const los = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wyb = l => l[Math.floor(Math.random() * l.length)];
const hz = n => 440 * 2 ** ((n - 69) / 12);

// --- Klocki dźwiękowe -----------------------------------------------------------
function szum(o, dl) { const b = o.createBuffer(1, Math.ceil(dl * SR), SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return Object.assign(o.createBufferSource(), { buffer: b }); }
const filtr = (o, type, f, q = 1) => { const n = o.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
const glos = (o, v) => { const n = o.createGain(); n.gain.value = v; return n; };
const tor = (...n) => { n.reduce((a, b) => (a.connect(b), b)); return n[0]; };
// Krótki ton: narastanie i wybrzmienie.
function ton(o, cel, { f, t, dl, v, typ = 'sine', a = .01, do: koniec }) { const s = o.createOscillator(), g = glos(o, 0); s.type = typ; s.frequency.setValueAtTime(f, t); if (koniec) s.frequency.exponentialRampToValueAtTime(koniec, t + dl); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + dl); tor(s, g, cel); s.start(t); s.stop(t + dl + .02); }
function trzask(o, cel, t, v, f, dl = .03, q = 2) { const s = szum(o, dl + .02), g = glos(o, 0); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + dl); tor(s, filtr(o, 'bandpass', f, q), g, cel); s.start(t); }

// --- Odgłosy: [długość pętli w sekundach, przepis] ----------------------------------
const ODGLOSY = {
  wiatr: [17, (o, c, dl) => { const f = filtr(o, 'bandpass', 300, .7), g = glos(o, .3); for (let t = 0; t < dl; t += 2.2) { f.frequency.linearRampToValueAtTime(los(180, 520), t); g.gain.linearRampToValueAtTime(los(.12, .5), t); } const s = szum(o, dl); tor(s, f, g, c); s.start(); }],
  // Niewyraźne rozmowy: kilka głosów, sylaby bez słów.
  rozmowy: [15, (o, c, dl) => { const dach = filtr(o, 'lowpass', 1300); dach.connect(c); for (let i = 0; i < 7; i++) { const s = o.createOscillator(), a = filtr(o, 'bandpass', 500, 5), b = filtr(o, 'bandpass', 1100, 7), g = glos(o, 0), f0 = i % 2 ? los(165, 215) : los(95, 135); s.type = 'sawtooth'; s.connect(a).connect(g); s.connect(b).connect(g); g.connect(dach); let t = los(2); while (t < dl - .4) { for (let n = Math.floor(los(5, 16)); n > 0 && t < dl - .4; n--) { const d = los(.11, .24); s.frequency.linearRampToValueAtTime(f0 * los(.86, 1.18), t); a.frequency.linearRampToValueAtTime(los(300, 760), t); b.frequency.linearRampToValueAtTime(los(850, 1900), t); g.gain.setValueAtTime(.005, t); g.gain.linearRampToValueAtTime(los(.1, .22), t + d * .35); g.gain.linearRampToValueAtTime(.005, t + d); t += d; } g.gain.linearRampToValueAtTime(0, t + .05); t += los(.7, 3); } s.start(); } }],
  ptaki: [23, (o, c, dl) => { for (let t = .5; t < dl - 1.5; t += los(.6, 2.6)) { const f = los(2300, 4300), v = los(.03, .11), n = Math.floor(los(2, 6)); for (let i = 0; i < n; i++) ton(o, c, { f: f * los(.92, 1.08), do: f * los(.8, 1.3), t: t + i * los(.09, .15), dl: .08, v }); } }],
  swierszcze: [7, (o, c, dl) => { for (const [f, p, v] of [[4300, .62, .035], [3900, .83, .025]]) for (let t = los(.3); t < dl; t += p) for (let i = 0; i < 4; i++) ton(o, c, { f, t: t + i * .045, dl: .035, v, a: .006 }); }],
  woda: [9, (o, c, dl) => { const s = szum(o, dl); tor(s, filtr(o, 'highpass', 500), filtr(o, 'lowpass', 2600), glos(o, .22), c); s.start(); for (let t = 0; t < dl - .2; t += los(.03, .12)) { const f = los(500, 1500); ton(o, c, { f, do: f * 1.5, t, dl: .06, v: los(.01, .05) }); } }],
  ogien: [11, (o, c, dl) => { const s = szum(o, dl); tor(s, filtr(o, 'lowpass', 260), glos(o, .5), c); s.start(); for (let t = 0; t < dl - .1; t += los(.03, .35)) trzask(o, c, t, los(.05, .4), los(900, 3600), los(.01, .04)); }],
  naczynia: [21, (o, c, dl) => { for (let t = .8; t < dl - 1; t += los(1, 3.5)) for (let i = Math.floor(los(1, 4)); i > 0; i--) { const f = los(1900, 3600), k = t + los(.25); for (const [m, v] of [[1, .06], [2.7, .025]]) ton(o, c, { f: f * m, t: k, dl: los(.12, .35), v, a: .002 }); } }],
  klawisze: [13, (o, c, dl) => { for (let t = .3; t < dl - .5;) { for (let n = Math.floor(los(4, 18)); n > 0 && t < dl - .2; n--) { trzask(o, c, t, los(.08, .2), los(1800, 3200), .018, 1.5); t += los(.07, .2); } t += los(.5, 2.4); } }],
  urzadzenia: [6, (o, c, dl) => { const s = szum(o, dl); tor(s, filtr(o, 'lowpass', 420), glos(o, .22), c); s.start(); for (const [f, v] of [[100, .05], [200, .02]]) { const q = o.createOscillator(); q.frequency.value = f; tor(q, glos(o, v), c); q.start(); } }],
  // Silnik konwoju, odrzutowiec i wielkie wirniki okrętu.
  silnik: [6, (o, c, dl) => { const s = szum(o, dl); tor(s, filtr(o, 'lowpass', 520), glos(o, .35), c); s.start(); for (const [f, v] of [[46, .3], [69, .16], [92, .1]]) { const q = o.createOscillator(), w = o.createOscillator(), wg = glos(o, 2.4); q.type = 'sawtooth'; q.frequency.value = f; w.frequency.value = .5; w.connect(wg).connect(q.frequency); tor(q, filtr(o, 'lowpass', 260), glos(o, v), c); q.start(); w.start(); } }],
  odrzut: [9, (o, c, dl) => { const s = szum(o, dl), z = szum(o, dl); tor(s, filtr(o, 'lowpass', 700), glos(o, .5), c); tor(z, filtr(o, 'bandpass', 2300, 3), glos(o, .12), c); s.start(); z.start(); for (const [f, v] of [[880, .012], [1320, .008]]) { const q = o.createOscillator(); q.frequency.value = f; tor(q, glos(o, v), c); q.start(); } }],
  wirniki: [8, (o, c, dl) => { const s = szum(o, dl), g = glos(o, .3), w = o.createOscillator(), wg = glos(o, .16); w.frequency.value = 5.5; w.connect(wg).connect(g.gain); tor(s, filtr(o, 'lowpass', 300), g, c); s.start(); w.start(); for (const [f, v] of [[55, .16], [82.5, .08]]) { const q = o.createOscillator(); q.frequency.value = f; tor(q, glos(o, v), c); q.start(); } }],
  zegar: [8, (o, c, dl) => { for (let t = 0; t < dl - .1; t++) trzask(o, c, t + .02, t % 2 ? .22 : .3, t % 2 ? 1500 : 2000, .025, 4); }],
  poglos: [14, (o, c, dl) => { const s = szum(o, dl), f = filtr(o, 'lowpass', 220); tor(s, f, glos(o, .5), c); s.start(); for (let t = 1; t < dl - 2; t += los(2.5, 6)) trzask(o, c, t, .06, los(300, 700), .25, 1); }],
  dzwon: [41, (o, c) => { for (const t of [3, 6.2, 9.4]) for (const [m, v, dl] of [[.5, .12, 6], [1, .16, 5], [1.2, .07, 4], [2, .06, 3], [2.76, .04, 2]]) ton(o, c, { f: 262 * m, t, dl, v, a: .004 }); }],
  smok: [6.4, (o, c, dl) => { const s = szum(o, dl), f = filtr(o, 'lowpass', 180), g = glos(o, 0); for (const t of [0, 3.2]) { g.gain.setValueAtTime(.02, t); f.frequency.setValueAtTime(140, t); g.gain.linearRampToValueAtTime(.7, t + 1); f.frequency.linearRampToValueAtTime(330, t + 1); g.gain.linearRampToValueAtTime(.05, t + 1.6); g.gain.linearRampToValueAtTime(.45, t + 2.4); g.gain.linearRampToValueAtTime(.02, t + 3.15); } tor(s, f, g, c); s.start(); for (const t of [.2, 1, 1.8, 2.6, 3.4, 4.2, 5, 5.8]) ton(o, c, { f: 62, do: 34, t, dl: .22, v: .5, a: .006 }); }]
};
// Własne melodie symulatora: [ton, ile uderzeń]; 0 to pauza.
const MELODIE = {
  balowa: { bpm: 152, metrum: 3, akordy: 'Dm Dm Gm Dm A7 A7 Dm A7 Dm Dm Gm Dm A7 A7 Dm Dm F C Bb F Gm Dm A7 A7 F C Bb F Gm A7 Dm Dm', smyczki: true,
    nuty: [[69, 1], [74, 1], [77, 1], [76, 2], [74, 1], [74, 1], [70, 1], [67, 1], [69, 3], [73, 1], [76, 1], [79, 1], [77, 2], [76, 1], [74, 1], [76, 1], [77, 1], [76, 3], [69, 1], [74, 1], [77, 1], [81, 2], [79, 1], [79, 1], [77, 1], [74, 1], [77, 3], [76, 1], [73, 1], [69, 1], [79, 2], [76, 1], [74, 3], [74, 2], [69, 1], [72, 1], [77, 1], [81, 1], [79, 2], [76, 1], [74, 1], [77, 1], [82, 1], [81, 3], [79, 1], [82, 1], [81, 1], [77, 2], [74, 1], [73, 1], [74, 1], [76, 1], [73, 3], [72, 1], [77, 1], [81, 1], [84, 2], [82, 1], [82, 1], [81, 1], [79, 1], [77, 3], [79, 1], [77, 1], [76, 1], [73, 2], [76, 1], [74, 3], [74, 3]] },
  gospoda: { bpm: 208, metrum: 4, akordy: 'G G C G Em Am D D G G C G C D G G Em Em C G Am Am D D Em Em C G C D G G', smyczki: false,
    nuty: [[67, 1], [71, 1], [74, 1], [71, 1], [79, 2], [78, 1], [74, 1], [76, 1], [72, 1], [76, 1], [79, 1], [74, 3], [0, 1], [76, 1], [79, 1], [78, 1], [76, 1], [72, 1], [76, 1], [74, 1], [72, 1], [69, 1], [74, 1], [78, 1], [81, 1], [74, 3], [0, 1], [67, 1], [71, 1], [74, 1], [71, 1], [79, 2], [83, 1], [79, 1], [76, 1], [79, 1], [84, 1], [79, 1], [83, 2], [79, 2], [76, 1], [84, 1], [79, 1], [76, 1], [74, 1], [78, 1], [81, 1], [78, 1], [79, 2], [74, 1], [71, 1], [67, 3], [0, 1], [76, 1], [83, 1], [79, 1], [83, 1], [76, 2], [79, 2], [84, 1], [83, 1], [81, 1], [79, 1], [74, 3], [0, 1], [72, 1], [81, 1], [76, 1], [81, 1], [72, 2], [76, 2], [74, 1], [76, 1], [78, 1], [79, 1], [81, 3], [0, 1], [76, 1], [83, 1], [79, 1], [83, 1], [76, 2], [79, 2], [84, 1], [83, 1], [81, 1], [79, 1], [83, 2], [74, 2], [72, 1], [76, 1], [79, 1], [84, 1], [81, 1], [78, 1], [74, 1], [78, 1], [79, 2], [83, 2], [79, 3], [0, 1]] }
};
const AKORDY = { Dm: [50, 57, 62, 65], Gm: [43, 58, 62, 67], A7: [45, 55, 61, 64], F: [41, 57, 60, 65], C: [48, 55, 60, 64], Bb: [46, 58, 62, 65], G: [43, 59, 62, 67], Em: [40, 59, 64, 67], Am: [45, 57, 60, 64], D: [50, 57, 62, 66] };
function zagraj(o, c, m) {
  const u = 60 / m.bpm, dach = filtr(o, 'lowpass', m.smyczki ? 2600 : 3400); dach.connect(c); let t = 0;
  for (const [n, d] of m.nuty) { if (n) { const dl = d * u;
    if (m.smyczki) for (const roz of [-4, 5]) { const s = o.createOscillator(), g = glos(o, 0), w = o.createOscillator(), wg = glos(o, hz(n) * .006); s.type = 'sawtooth'; s.frequency.value = hz(n); s.detune.value = roz; w.frequency.value = 5.4; w.connect(wg).connect(s.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .06); g.gain.setValueAtTime(.08, t + dl * .8); g.gain.linearRampToValueAtTime(0, t + dl + .05); tor(s, g, dach); for (const q of [s, w]) { q.start(t); q.stop(t + dl + .08); } }
    else { ton(o, dach, { f: hz(n), t, dl: Math.min(.9, dl + .25), v: .16, typ: 'triangle', a: .004 }); ton(o, dach, { f: hz(n) * 2, t, dl: .16, v: .05, typ: 'sawtooth', a: .003 }); } } t += d * u; }
  m.akordy.split(' ').forEach((a, i) => { const [b, ...g] = AKORDY[a], s = i * m.metrum * u; ton(o, dach, { f: hz(b), t: s, dl: .6, v: .2, typ: 'triangle' }); if (m.metrum === 4) ton(o, dach, { f: hz(g[0] - 12), t: s + 2 * u, dl: .4, v: .15, typ: 'triangle' }); for (const j of m.metrum === 3 ? [1, 2] : [1, 3]) for (const n of g) ton(o, dach, { f: hz(n), t: s + j * u, dl: m.metrum === 3 ? .32 : .2, v: .045, typ: 'triangle', a: .005 }); });
}
const dlugosc = m => m.akordy.split(' ').length * m.metrum * 60 / m.bpm;

// Gotowa pętla: końcówka przechodzi w początek, więc nie słychać szwu.
const petle = new Map();
export function petla(n) {
  if (!petle.has(n)) petle.set(n, (async () => {
    const m = MELODIE[n], [dl, przepis] = m ? [dlugosc(m), (o, c) => zagraj(o, c, m)] : ODGLOSY[n], z = 1, o = new OfflineAudioContext(1, Math.ceil((dl + z) * SR), SR); przepis(o, o.destination, dl + (m ? 0 : z));
    const d = (await o.startRendering()).getChannelData(0), w = new AudioBuffer({ length: Math.floor(dl * SR), numberOfChannels: 1, sampleRate: SR }), q = w.getChannelData(0); q.set(d.subarray(0, q.length)); let szczyt = 0;
    for (let i = 0; i < z * SR && q.length + i < d.length; i++) q[i] = m ? q[i] + d[q.length + i] : q[i] * Math.sqrt(i / SR) + d[q.length + i] * Math.sqrt(1 - i / SR);
    for (const v of q) szczyt = Math.max(szczyt, Math.abs(v)); if (szczyt) for (let i = 0; i < q.length; i++) q[i] *= .8 / szczyt; return w;
  })()); return petle.get(n);
}

// --- Oprawa „Wiadomości”: czołówka, tyłówka, przerywnik i podkład ----------------------------
const CHORY = { Dm: [50, 57, 62, 65], B: [46, 58, 62, 65], C: [48, 55, 60, 64], D: [50, 57, 62, 66], Gm: [43, 55, 58, 62], A: [45, 57, 61, 64] };
function blacha(o, c, n, t, dl, v) { const f = filtr(o, 'lowpass', 500, .8), g = glos(o, 0); f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(3200, t + .09); f.frequency.linearRampToValueAtTime(1500, t + dl); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .04); g.gain.setValueAtTime(v * .85, t + dl * .75); g.gain.linearRampToValueAtTime(0, t + dl); f.connect(g).connect(c); for (const r of [-7, 0, 6]) { const s = o.createOscillator(); s.type = 'sawtooth'; s.frequency.value = hz(n); s.detune.value = r; s.connect(f); s.start(t); s.stop(t + dl + .02); } }
function kociol(o, c, t, v = .9) { ton(o, c, { f: 98, do: 55, t, dl: 1.1, v }); trzask(o, c, t, v * .5, 240, .12, .8); }
const talerz = (o, c, t, v = .4, dl = 2.4) => trzask(o, c, t, v, 6200, dl, .4);
function werbel(o, c, t, dl) { for (let i = 0; i < dl / .06; i++) trzask(o, c, t + i * .06, .1 + .35 * i * .06 / dl, 1900, .06, .7); }
// Takt trwa 1,8 s. Każdy takt: akord blachy, smyczki w szesnastkach i kotły.
function takt(o, c, t, a, v = 1) { const n = CHORY[a]; n.forEach(x => blacha(o, c, x, t, 1.7, .05 * v)); for (let i = 0; i < 16; i++) blacha(o, c, n[[0, 1, 2, 1, 3, 1, 2, 1][i % 8]] + 12, t + i * .1125, .1, .045 * v); for (const b of [0, .9, 1.35]) kociol(o, c, t + b, .55 * v); }
const spiew = (o, c, t, l) => { let x = t; for (const [n, d] of l) { if (n) { blacha(o, c, n, x, d * .45 * .96, .16); blacha(o, c, n - 12, x, d * .45 * .96, .1); } x += d * .45; } };
function final(o, c, t, dl) { for (const n of [38, 50, 57, 62, 66, 69, 74]) blacha(o, c, n, t, dl, .075); for (let i = 0; i < 6; i++) ton(o, c, { f: hz([74, 78, 81, 86, 81, 90][i]), t: t + i * .15, dl: 2.2, v: .1, typ: 'triangle' }); kociol(o, c, t, 1); talerz(o, c, t, .6, 3); for (let i = 0; i < 14; i++) kociol(o, c, t + .5 + i * .1, .12 + i * .02); }
const wygas = (o, c, a, b) => { const g = glos(o, 1); g.gain.setValueAtTime(1, a); g.gain.linearRampToValueAtTime(0, b); g.connect(c); return g; }, PODKLAD = new Set(['mowa', 'wywiad', 'syrena']);
const OPRAWA = {
  czolowka: [9.6, (o, c) => { ['Dm', 'B', 'C'].forEach((a, i) => { takt(o, c, i * 1.8, a, .7 + i * .15); talerz(o, c, i * 1.8, .3 + i * .1); }); spiew(o, c, 0, [[69, 1.5], [69, .5], [74, 2], [77, 1.5], [76, .25], [77, .25], [74, 2], [79, 1.5], [77, .5], [76, 1], [81, 1]]); werbel(o, c, 3.6, 1.8); final(o, c, 5.4, 3.7); }],
  tylowka: [11.6, (o, c) => { ['B', 'C', 'Dm', 'Gm'].forEach((a, i) => { takt(o, c, i * 1.8, a, .95); talerz(o, c, i * 1.8, .3); }); spiew(o, c, 0, [[74, 1.5], [77, .5], [82, 2], [79, 1.5], [76, .5], [84, 2], [81, 1.5], [79, .5], [77, 1], [76, 1], [79, 1], [81, 1], [82, 1], [84, 1]]); werbel(o, c, 5.4, 1.8); final(o, c, 7.2, 4); }],
  przerywnik: [1.5, (o, c) => { trzask(o, c, 0, .4, 1400, .5, .5); for (const n of [50, 62, 69]) blacha(o, c, n, .05, .22, .1); for (const n of [50, 62, 66, 74]) blacha(o, c, n, .32, .9, .1); kociol(o, c, .05, .6); kociol(o, c, .32, .9); }],
  // Reklamy, plansza, podkład wywiadu i syrena radiowozu.
  // Oklaski na sali: wiele krótkich klaśnięć, które narastają i cichną.
  brawa: [5.2, (o, c) => { for (let i = 0; i < 620; i++) { const t = i / 620 * 4.7, s = Math.min(1, t / .8) * Math.min(1, (4.9 - t) / 1.8); trzask(o, c, t + Math.random() * .06, (.12 + Math.random() * .2) * s, 900 + Math.random() * 1500, .035, 1.1); } }],
  blok: [1.9, (o, c) => { [62, 66, 69, 74, 78, 81, 86].forEach((n, i) => ton(o, c, { f: hz(n), t: i * .08, dl: 1.1, v: .2, typ: 'triangle' })); talerz(o, c, .5, .15, 1); }],
  rGospoda: [13, (o, c) => { const g = wygas(o, c, 12.4, 13); zagraj(o, g, MELODIE.gospoda); }], rBal: [13, (o, c) => { const g = wygas(o, c, 12.2, 13); zagraj(o, g, MELODIE.balowa); }],
  rMedia: [13, (o, c) => { const g = wygas(o, c, 12.4, 13), A = ['Dm', 'B', 'C', 'Dm']; for (let i = 0; i < 100; i++) { const n = CHORY[A[Math.floor(i / 16) % 4]], t = i * .125; ton(o, g, { f: hz(n[[1, 2, 3, 2][i % 4]] + (i % 8 > 3 ? 24 : 12)), t, dl: .16, v: .12, typ: 'square' }); if (i % 4 === 0) { ton(o, g, { f: 130, do: 42, t, dl: .22, v: .5 }); ton(o, g, { f: hz(n[0] - 12), t, dl: .4, v: .2, typ: 'sawtooth' }); } if (i % 4 === 2) trzask(o, g, t, .2, 6000, .05, .7); } }],
  rMarsz: [13, (o, c) => { const g = wygas(o, c, 12.4, 13); for (let i = 0; i < 27; i++) { const t = i * .48; kociol(o, g, t, i % 2 ? .3 : .6); for (const s of [.24, .36]) trzask(o, g, t + s, .22, 1900, .06, .7); } spiew(o, g, 0, [[62, 1.07], [62, .53], [65, 1.07], [69, 2.13], [67, 1.07], [65, 1.07], [64, 1.07], [62, 2.13], [69, 1.07], [69, .53], [72, 1.07], [74, 2.13], [72, 1.07], [69, 1.07], [67, 1.07], [69, 2.13], [74, 2.13], [73, 1.07], [74, 3.2]]); }],
  // Hymn: powolny chór z dzwonami. Wypędzenie: narastający akord, uderzenie i dzwon.
  rKosciol: [13, (o, c) => { const g = wygas(o, c, 12, 13); ['Dm', 'B', 'C', 'Dm'].forEach((a, i) => { const n = CHORY[a], t = i * 3; for (const q of n) for (const d of [0, 12]) ton(o, g, { f: hz(q + d), t, dl: 3.4, v: .13, typ: 'triangle', a: .5 }); ton(o, g, { f: hz(n[1] + 24), t, dl: 2.8, v: .16, typ: 'sine' }); ton(o, g, { f: hz(n[2] + 24) * 1.003, t: t + 1.5, dl: 2.4, v: .1, typ: 'sine' }); kociol(o, g, t, .35); }); }],
  wypedzenie: [5.6, (o, c) => { CHORY.Dm.forEach((n, i) => { for (const d of [0, 12, 24]) ton(o, c, { f: hz(n + d), t: i * .3, dl: 4.6 - i * .3, v: .12, typ: 'triangle', a: 1.4 }); }); ton(o, c, { f: 1100, do: 60, t: 2.6, dl: 2.2, v: .22, typ: 'sawtooth' }); kociol(o, c, 2.6, 1); kociol(o, c, 2.75, .7); talerz(o, c, 2.6, .3, 2.6); ton(o, c, { f: hz(74), t: 2.7, dl: 2.8, v: .3, typ: 'sine' }); }],
  rPortal: [13, (o, c) => { const g = wygas(o, c, 12, 13); for (const [f, v] of [[55, .3], [58.3, .2], [82, .14]]) { const s = o.createOscillator(), h = glos(o, v); s.type = 'sawtooth'; s.frequency.value = f; tor(s, filtr(o, 'lowpass', 300), h, g); s.start(); } for (let i = 0; i < 16; i++) ton(o, g, { f: hz([74, 80, 75, 81, 73, 79][i % 6]), t: .4 + i * .75, dl: 1.8, v: .12, typ: 'triangle', a: .02 }); for (const t of [2.4, 8.1]) { kociol(o, g, t, .8); ton(o, g, { f: 900, do: 180, t, dl: 1.4, v: .12, typ: 'sawtooth' }); } }],
  wywiad: [14.4, (o, c) => { ['Dm', 'B', 'Gm', 'C'].forEach((a, i) => { const n = CHORY[a], t = i * 3.6; ton(o, c, { f: hz(n[0]), t, dl: 3, v: .3, typ: 'triangle' }); for (const [j, b] of [[1, .45], [2, .9], [3, 1.35], [2, 2.25], [3, 2.7]]) ton(o, c, { f: hz(n[j] + 12), t: t + b, dl: 1.1, v: .13, typ: 'triangle' }); for (let k = 0; k < 8; k++) trzask(o, c, t + k * .45, k % 2 ? .05 : .025, 6400, .03); }); }],
  syrena: [1.6, (o, c) => { const s = o.createOscillator(), f = filtr(o, 'lowpass', 1900); s.type = 'square'; s.frequency.setValueAtTime(660, 0); s.frequency.linearRampToValueAtTime(980, .4); s.frequency.linearRampToValueAtTime(660, .8); s.frequency.linearRampToValueAtTime(980, 1.2); s.frequency.linearRampToValueAtTime(660, 1.6); tor(s, f, glos(o, .4), c); s.start(); }],
  mowa: [14.4, (o, c) => { for (let i = 0; i < 64; i++) { const a = ['Dm', 'B', 'Gm', 'A'][Math.floor(i / 16)]; ton(o, c, { f: hz(CHORY[a][0] - (i % 4 === 2 ? 0 : 12) + 12), t: i * .225, dl: .2, v: .22, typ: 'triangle' }); trzask(o, c, i * .225, i % 4 ? .025 : .07, 5200, .03); } }]
};
const nagrania = new Map(), nagraj = n => { if (!nagrania.has(n)) nagrania.set(n, (async () => { const [dl, przepis] = OPRAWA[n], o = new OfflineAudioContext(1, dl * SR, SR); przepis(o, o.destination); const b = await o.startRendering(), d = b.getChannelData(0); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= .85 / m; return b; })()); return nagrania.get(n); };
// Osobny tor dla telewizji i osobny dla odgłosów zajść, każdy gra jedną rzecz naraz.
function kanal(cel, glosnosc, tlumi) {
  let o = null; const f = (w, v) => {
    const klucz = w && v > .01 ? w.klucz + w.zrodlo : null, co = w && (w.dzwiek || w.co); if (!ctx || ctx.state !== 'running') return;
    if (klucz !== (o?.klucz ?? null) && !(klucz && o?.co === co && PODKLAD.has(co))) {
      if (o) { const s = o; s.stop = true; if (s.g) { s.g.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => { try { s.z.stop(); s.g.disconnect(); } catch { /* już cicho */ } }, 700); } }
      o = klucz && OPRAWA[co] ? { klucz, co } : null;
      if (o) { const s = o, t0 = performance.now() - w.ms, p = PODKLAD.has(co); nagraj(co).then(b => { if (s.stop) return; const od = (performance.now() - t0) / 1000; if (!p && od >= b.duration) return; s.z = ctx.createBufferSource(); s.z.buffer = b; s.z.loop = p; s.g = glos(ctx, 0); s.z.connect(s.g).connect(cel()); s.z.start(0, od % b.duration); }).catch(e => console.warn('Dźwięk wydania:', e?.message)); }
    } else if (o && klucz) o.klucz = klucz;
    if (o?.g) o.g.gain.setTargetAtTime(v * glosnosc(o.co), ctx.currentTime, .05); if (tlumi) scisz = klucz ? 1 - .8 * v : 1;
  }; f.stan = () => o && [o.klucz, o.co, o.g?.gain.value]; return f;
}
// Wołane co klatkę: w to część programu z wiadomosci.js (albo nic), v głośność od 0 do 1.
export const graWydanie = kanal(() => glM, co => PODKLAD.has(co) ? .22 : co === 'brawa' ? .6 : co[0] === 'r' ? .8 : 1.3, true), graZajscie = kanal(() => glO, co => co === 'syrena' ? .5 : 1.4, false);
// Krótkie odgłosy interwencji: strzał, zatrzaśnięcie kajdanek, drzwi radiowozu.
export function efekt(co, v) {
  if (!ctx || ctx.state !== 'running' || v < .02) return; const g = glos(ctx, v), t = ctx.currentTime + .01; g.connect(glO); setTimeout(() => g.disconnect(), 3000);
  if (co === 'strzal') { trzask(ctx, g, t, 2.2, 1900, .09, .5); trzask(ctx, g, t, 1.6, 420, .32, .6); trzask(ctx, g, t + .13, .25, 700, .6, .5); ton(ctx, g, { f: 170, do: 42, t, dl: .2, v: .9 }); }
  if (co === 'strzal2') { trzask(ctx, g, t, 1.7, 2500, .06, .6); trzask(ctx, g, t, 1, 620, .2, .6); ton(ctx, g, { f: 240, do: 70, t, dl: .12, v: .5 }); }
  if (co === 'stolik') { trzask(ctx, g, t, 1.5, 340, .14, .7); trzask(ctx, g, t + .09, .8, 900, .08, 1); }
  if (co === 'wybuch') { trzask(ctx, g, t, 3.4, 160, 1.1, .4); trzask(ctx, g, t, 2, 900, .35, .4); ton(ctx, g, { f: 95, do: 28, t, dl: .9, v: 1.2 }); trzask(ctx, g, t + .5, .5, 2600, .7, .6); }
  if (co === 'huk') { trzask(ctx, g, t, 2.6, 2200, .25, .4); ton(ctx, g, { f: 130, do: 40, t, dl: .4, v: .9 }); ton(ctx, g, { f: 3100, t: t + .1, dl: 1.2, v: .05 }); }
  // Krzyk tłumu: kilkanaście krótkich głosów o różnej wysokości.
  if (co === 'panika') for (let i = 0; i < 14; i++) { const f = 420 + (i * 137) % 520, s = t + i * .085; ton(ctx, g, { f, do: f * (i % 3 ? .72 : 1.25), t: s, dl: .35 + (i % 4) * .1, v: .09, typ: 'sawtooth', a: .05 }); trzask(ctx, g, s, .16, f * 3, .3, 3); }
  if (co === 'kajdanki') for (const [a, f] of [[0, 4300], [.07, 5200], [.13, 4600], [.42, 4300], [.49, 5400]]) trzask(ctx, g, t + a, 1.1, f, .035, 5);
  if (co === 'drzwi') { trzask(ctx, g, t, 1.2, 260, .16, .8); ton(ctx, g, { f: 110, do: 55, t, dl: .14, v: .5 }); }
}
let scisz = 1;

// --- Co gdzie słychać: [odgłos, głośność, x, y, zasięg], z miejscem głośność zależy od odległości ----------
const URZAD = [['klawisze', .1], ['rozmowy', .05]], CICHO = [['zegar', .12], ['ogien', .05]];
export const OTOCZENIE = {
  plac: [['wiatr', .3], ['ptaki', .2, 'dzien'], ['swierszcze', .3, 'noc'], ['rozmowy', .07], ['woda', .4, 46, 20, 13], ['ogien', .4, 16, 20, 7], ['rozmowy', .25, 33, 55, 10], ['dzwon', .16, 16, 9, 26]],
  ogrody: [['wiatr', .26], ['ptaki', .3, 'dzien'], ['swierszcze', .4, 'noc'], ['woda', .4, 23, 15, 10], ['woda', .18, 10, 24, 9], ['smok', .6, 'smok', 0, 11]],
  kuluary: [['rozmowy', .3], ['naczynia', .12]], senat: [['rozmowy', .11], ['poglos', .2]], hol: [['poglos', .25], ['rozmowy', .06]], tron: [['poglos', .28]], balowa: [['rozmowy', .16], ['naczynia', .12]],
  gospoda: [['rozmowy', .24], ['naczynia', .2], ['ogien', .4, 13, 1, 9]], katedra: [['poglos', .4], ['dzwon', .07], ['ogien', .06]], trybunal: [['poglos', .25], ['rozmowy', .05]], sadnajwyzszy: [['poglos', .22], ['klawisze', .05], ['rozmowy', .04]], trybadm: [['poglos', .22], ['klawisze', .06], ['rozmowy', .04]],
  biblioteka: CICHO, gabinet: CICHO, sypialnia: CICHO, jadalnia: [['naczynia', .1], ['ogien', .08]], prywatna: [['zegar', .1]],
  rada: [['rozmowy', .08], ['zegar', .06]], radabezp: [['rozmowy', .08], ['urzadzenia', .1]], rzad: [['rozmowy', .1], ['zegar', .06]],
  armia: [['poglos', .2], ['rozmowy', .1]], sztab: [['urzadzenia', .25], ['klawisze', .12], ['rozmowy', .08]], operacyjna: [['urzadzenia', .3], ['klawisze', .2], ['rozmowy', .06]], przesluchania: [['urzadzenia', .16], ['zegar', .14]],
  soplicowo: [['klawisze', .22], ['rozmowy', .16]], kefo: [['wiatr', .26], ['ptaki', .08, 'dzien'], ['swierszcze', .14, 'noc'], ['odrzut', .3, 85, 32, 30], ['silnik', .22, 14, 16, 14], ['rozmowy', .1]], kefodow: [['poglos', .2], ['rozmowy', .1], ['klawisze', .06]], kefoco: [['urzadzenia', .28], ['klawisze', .16], ['rozmowy', .1]], kefoodprawa: [['urzadzenia', .12], ['rozmowy', .08]],
  duma: [['wiatr', .5], ['wirniki', .4], ['odrzut', .22, 83, 44, 26]], dumakor: [['wirniki', .2], ['poglos', .12]], dumamostek: [['wirniki', .14], ['urzadzenia', .24], ['klawisze', .12], ['rozmowy', .06]], dumakww: [['urzadzenia', .26], ['klawisze', .16]], dumahangar: [['wirniki', .22], ['naczynia', .08], ['poglos', .22], ['urzadzenia', .1]], dumamesa: [['wirniki', .12], ['naczynia', .2], ['rozmowy', .2]],
  konwojdo: [['silnik', .5]], konwojz: [['silnik', .5]], lotdo: [['odrzut', .5], ['wiatr', .15]], lotz: [['odrzut', .5], ['wiatr', .15]],
  dzielnica: [['wiatr', .24], ['ptaki', .26, 'dzien'], ['swierszcze', .32, 'noc'], ['woda', .4, 44, 15, 11], ['woda', .16, 34, 52, 8], ['rozmowy', .2, 44, 40, 12], ['naczynia', .14, 11, 40, 8]], galeria: [['rozmowy', .28], ['poglos', .16], ['woda', .4, 24, 13, 12], ['naczynia', .22, 8, 26, 10]],
  kino: [['rozmowy', .2], ['naczynia', .1]], kinosala: [['poglos', .06]],
  restauracja: [['rozmowy', .2], ['naczynia', .24], ['ogien', .3, 14, 1, 8]], spa: [['woda', .3, 19, 6, 12], ['rozmowy', .06]], zosia: [['ogien', .3, 8, 1, 8], ['zegar', .1]], zosiapokoj: CICHO, willacisy: CICHO, willabursztyn: CICHO, willastaw: CICHO, willarozana: CICHO,
  telewizja: [['urzadzenia', .25], ['rozmowy', .04]], radio: [['urzadzenia', .14]]
};
const MUZYKA = { balowa: [6, 5, 26], gospoda: [22, 13, 18] };

let ctx, glM, glO, pokoj, warstwy = [], numer = 0;
export const poziom = (() => { try { return { muzyka: .5, otoczenie: .5, ...JSON.parse(localStorage.getItem(KLUCZ)) }; } catch { return { muzyka: .5, otoczenie: .5 }; } })();
// W kinie przy otwartym filmie milknie cała reszta.
let cicho = false; export function sciszWszystko(v) { cicho = v; if (ctx) { glM.gain.setTargetAtTime(v ? 0 : poziom.muzyka ** 2, ctx.currentTime, .15); glO.gain.setTargetAtTime(v ? 0 : poziom.otoczenie ** 2, ctx.currentTime, .15); } }
export function ustawPoziom(co, v) { poziom[co] = v; try { localStorage.setItem(KLUCZ, JSON.stringify(poziom)); } catch { /* tryb prywatny */ } if (ctx) { glM.gain.setTargetAtTime(poziom.muzyka ** 2, ctx.currentTime, .05); glO.gain.setTargetAtTime(poziom.otoczenie ** 2 * 1.6, ctx.currentTime, .05); } }
// Przeglądarka pozwala na dźwięk dopiero po kliknięciu albo naciśnięciu klawisza.
export function obudz() { if (!ctx) { try { ctx = new AudioContext(); } catch { return; } glM = glos(ctx, 0); glO = glos(ctx, 0); const k = ctx.createDynamicsCompressor(); glM.connect(k); glO.connect(k); k.connect(ctx.destination); ustawPoziom('muzyka', poziom.muzyka); if (pokoj) { const n = pokoj; pokoj = null; wejdz(n); } } if (ctx.state === 'suspended') ctx.resume(); }
// Plik pobieramy w całości, bo serwer nie pozwala przewijać, a wszyscy mają słyszeć ten sam moment utworu.
const pliki = new Map(), WZMOCNIENIE = { balowa: 1.5 };
// Plik wskazany przez gracza zostaje w jego przeglądarce i nigdzie nie jest wysyłany.
const magazyn = (tryb, f) => new Promise((ok, zle) => { const q = indexedDB.open('symulator', 1); q.onupgradeneeded = () => q.result.createObjectStore('muzyka'); q.onerror = () => zle(q.error); q.onsuccess = () => { const t = q.result.transaction('muzyka', tryb), r = f(t.objectStore('muzyka')); t.oncomplete = () => { q.result.close(); ok(r.result); }; t.onerror = t.onabort = () => { q.result.close(); zle(t.error); }; }; });
export const wlasnyPlik = n => magazyn('readonly', s => s.get(n)).catch(() => null);
export async function ustawPlik(n, p) { await magazyn('readwrite', s => p ? s.put(p, n) : s.delete(n)); const u = await pliki.get(n); pliki.delete(n); odNowa(n); if (u) setTimeout(() => URL.revokeObjectURL(u), 3000); }
function odNowa(n) { if (pokoj === n) { pokoj = null; wejdz(n); } }
const plik = n => { if (!pliki.has(n)) pliki.set(n, (async () => { const moj = await wlasnyPlik(n); if (moj) return URL.createObjectURL(moj); for (const r of ['mp3', 'ogg', 'm4a', 'wav']) try { const u = `muzyka/${n}.${r}`, o = await fetch(u, { method: 'HEAD' }); if (o.ok && /audio|ogg|mp4/.test(o.headers.get('content-type') || '')) return URL.createObjectURL(await (await fetch(u)).blob()); } catch { /* brak sieci */ } return null; })()); return pliki.get(n); };
function dodaj(w, zrodlo, cel, stop) { w.g = glos(ctx, 0); zrodlo.connect(w.g).connect(cel); w.stop = stop; }
async function graj(w, cel, nr) {
  try {
    const u = w.muzyka && await plik(w.n);
    if (u) {
      w.v = WZMOCNIENIE[w.n] || 1; const a = new Audio(u); a.loop = true; await new Promise((r, z) => { a.onloadedmetadata = r; a.onerror = z; }); if (nr !== numer) return;
      if (isFinite(a.duration)) a.currentTime = Date.now() / 1000 % a.duration; dodaj(w, ctx.createMediaElementSource(a), cel, () => { a.pause(); a.removeAttribute('src'); a.load(); }); await a.play(); return;
    }
    if (w.muzyka && UTWORY[w.n] && nr === numer) { w.yt = true; pokazYt(w.n); }
    const b = await petla(w.n); if (nr !== numer) return; const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; dodaj(w, s, cel, () => s.stop()); s.start(0, w.muzyka ? Date.now() / 1000 % b.duration : los(b.duration));
  } catch (e) { console.warn('Dźwięk:', w.n, e?.message || 'plik nie działa'); }
}
export function wejdz(n) {
  if (n === pokoj) return; pokoj = n; if (!ctx) return; const nr = ++numer;
  for (const w of warstwy) if (w.g) { w.g.gain.setTargetAtTime(0, ctx.currentTime, .25); setTimeout(() => { try { w.stop(); w.g.disconnect(); } catch { /* już cicho */ } }, 1500); }
  warstwy = []; pokazYt(null); if (!n) return;
  for (const [o, v, a, b, r] of OTOCZENIE[n] || URZAD) warstwy.push({ n: o, v, pora: a === 'dzien' || a === 'noc' ? a : null, smok: a === 'smok', x: typeof a === 'number' ? a : null, y: b, r });
  if (MUZYKA[n]) { const [x, y, r] = MUZYKA[n]; warstwy.push({ n, v: 1, muzyka: true, x, y, r }); }
  for (const w of warstwy) graj(w, w.muzyka ? glM : glO, nr);
}
// Wołane co chwilę: sx, sy to miejsce słuchacza w polach, noc od 0 do 1, smok [x, y] albo nic.
export function slychac(sx, sy, noc, smok) {
  if (!ctx) return;
  for (const w of warstwy) { if (!w.g) continue; let v = w.v; if (w.pora) v *= w.pora === 'noc' ? noc : 1 - noc; const [x, y] = w.smok ? smok || [-999, 0] : [w.x, w.y];
    if (w.smok || w.x !== null) { const d = Math.hypot(x - sx, y - sy) / w.r; v *= w.muzyka ? Math.max(.4, 1 - d * .7) : Math.max(0, 1 - d) ** 1.5; } if (w.muzyka) v *= scisz; if (w.yt) { dostrojYt(v * poziom.muzyka ** 2 * 2.4); if (slychacYt(w.n)) v = 0; } w.g.gain.setTargetAtTime(v, ctx.currentTime, .3); }
}
export const stanDzwieku = () => ({ wydanie: graWydanie.stan(), zajscie: graZajscie.stan(), stan: ctx?.state, pokoj, graja: warstwy.filter(w => w.g).map(w => [w.n, +w.g.gain.value.toFixed(3)]), braki: warstwy.filter(w => !w.g).map(w => w.n) });
