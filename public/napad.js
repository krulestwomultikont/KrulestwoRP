// Zamach w galerii „Złota Aleja”: gnomy-terroryści, wymiana ognia z KKOP, ucieczka klientów i szturm BBK.
// Operacją kontrterrorystyczną kieruje BBK, a KKOP ją wspiera. Przebieg wynika tylko z zegara, więc wszyscy widzą to samo.
import { wMarszu, czasMarszu, czasZdania } from './aktorzy.js';
const cz = (w, u, o = {}) => ({ g: 'czlowiek', s: '#f0c8a4', w, st: 'garnitur', u, d: '#f0c64a', ...o });
const KKOP = { g: 'pancerz', kar: 'zolnierz', kolor: 'kkop', s: '#dfe3e9' }, bbk = (w, o = {}) => cz(w, '#26252d', { d: '#0e0d11', ok: 'ciemne', kar: 'bbk', f: 'krotkie', ...o });
const gnom = (nk, u, w, o = {}) => ({ g: 'gnom', s: '#d9a07a', nk, u, w, d: '#2a2024', ...o });
const OFICER = { g: 'czlowiek', s: '#e0ac82', w: '#4a3324', b: 'wasy', st: 'mundur', u: '#24406e', d: '#f6f2ea', n: 'czapka', nk: '#1c3258' }, RATOWNIK = cz('#6b3a24', '#c8302e', { st: 'mundur', d: '#f6f2ea', f: 'krotkie' });
export const NAPAD = { nazwa: 'Zamach gnomów na galerię', gdzie: 'pasaz', napad: true, haslo: '', zarzut: 'zamach', kto: [], kw: [] };

// Gnomy: miejsce, przewrócony stolik, za którym się kryje, chwila śmierci albo nic (przeżył).
const GNOMY = [
  ['H', 7, 17, null, 0, gnom('#7a1420', '#2f2a26', '#d8d4cc'), 'Herszt Zadra', 'przywódca terrorystów'],
  ['g1', 11, 12, [12, 12], 57300, gnom('#a3242e', '#3a4030', '#8a4420')], ['g2', 12, 14, [13, 14], 0, gnom('#b0342a', '#3a3442', '#6b4a30'), 'Gnom Popiół', 'terrorysta'],
  ['g3', 10, 17, [11, 17], 58500, gnom('#8a1f2a', '#40382c', '#b8b0a4')], ['g4', 13, 19, [14, 19], 56200, gnom('#a3242e', '#2e3a3a', '#4a3324')],
  ['g5', 11, 21, [12, 21], 0, gnom('#b0342a', '#3a4030', '#c47a3a')], ['g6', 9, 14, [10, 14], 0, gnom('#8a1f2a', '#33303c', '#e0dcd4')], ['g7', 14, 16, [15, 16], 30200, gnom('#a3242e', '#40382c', '#5a4030')]
];
const WEJSCIE = 14000, SALWA = 15000, OGIEN = 19500, STOP = 52800, HUK = 54000, WYBUCH = 43600;
export function planNapadu() {
  const osoby = [], l = [], strzaly = [], rek = [], dzw = [], O = {}; let z = 20261231; const los = () => { z = (z * 1103515245 + 12345) % 2147483648; return z / 2147483648; };
  const nowy = (klucz, wyglad, x, y, k = 0, od = 0, imie = '', tytul = '') => { const o = O[klucz] = { klucz, wyglad, imie, tytul, x, y, odc: [{ od, pkt: [[x, y]], k }], pozy: [], st: [], ogien: [], znika: Infinity }; osoby.push(o); return o; };
  const idz = (o, od, pkt, k = 0, v = 145) => { const p = [[o.x, o.y], ...pkt].filter((a, i, t) => !i || a.join() !== t[i - 1].join()); o.odc.push({ od, pkt: p, k, v }); [o.x, o.y] = p.at(-1); return od + czasMarszu(p, v); };
  const zwrot = (o, od, k) => o.odc.push({ od, pkt: [[o.x, o.y]], k }), stan = (o, od, d, p) => o.st.push({ od, do: d, ...p }), poza = (o, od, d, p, strona) => o.pozy.push({ od, do: d, p, strona });
  const mow = (od, kto, tekst, imie, tytul) => l.push({ od, dl: Math.min(8200, czasZdania(tekst)), kto, tekst, imie, tytul }), rzecz = (co, x, y, od, d, o = {}) => rek.push({ co, x, y, od, do: d, ...o });

  // --- Klienci i obsługa. Uciekają głównym albo prawym wyjściem, część kryje się za ladami.
  const wchodzi = (kl, wyglad, od, wej, pkt, k, imie, tytul) => { const o = nowy(kl, wyglad, ...wej, 0, od, imie, tytul); idz(o, od, pkt, k); return o; }, GL = [23, 29], GP = [24, 29], PR = [47, 21];
  const ucieka = (o, od, pkt, v = 78) => { rzecz('zakupy', o.x + .1, o.y + .15, od + 150, 96000 + los() * 3000); stan(o, od, od + 60000, { panika: true }); o.znika = idz(o, od, pkt, 0, v); };
  const kryje = (o, od, pkt, wstaje) => { const t = idz(o, od, pkt, 0, 80); stan(o, od, t, { panika: true }); stan(o, t, wstaje, { kleczy: true, rece: true }); };
  const c = [
    wchodzi('G1', cz('#6b4a30', '#4a6a5a', { st: 'sweter', ok: 'okulary' }), 0, GL, [[23, 16], [18, 16], [18, 14]], 2, 'Izydor Torba', 'klient galerii'), wchodzi('G2', cz('#b0672e', '#3f5a8a', { st: 'suknia', f: 'dlugie', p: 'torebka', pk: '#a3242e' }), 300, GP, [[24, 15], [19, 15], [19, 14]], 1, 'Balbina Perełka', 'klientka galerii'),
    wchodzi('c1', cz('#2a2024', '#5a4a6a', { b: 'broda', st: 'sweter' }), 100, GL, [[23, 20], [8, 20], [8, 11], [6, 11]], 3), wchodzi('c2', cz('#8a4a20', '#7a5a2a', { st: 'suknia', f: 'kok' }), 700, GP, [[24, 17], [13, 17], [13, 12]], 3),
    wchodzi('c3', cz('#c4c4cc', '#4a4438', { n: 'melonik', nk: '#2a2d3a', b: 'wasy' }), 1300, GL, [[23, 18], [16, 18], [16, 17]], 0), wchodzi('c4', cz('#4a2a20', '#8a4a5a', { st: 'suknia', f: 'dlugie' }), 1000, GL, [[23, 21], [11, 21], [11, 25]], 1),
    wchodzi('c5', cz('#5a4030', '#3a5a6a', { st: 'sweter', b: 'zarost' }), 1700, GP, [[24, 22], [10, 22], [10, 25]], 2), wchodzi('c6', cz('#d8b070', '#6a7a4a', { st: 'suknia', f: 'dlugie' }), 0, PR, [[33, 21], [33, 13]], 3),
    wchodzi('c7', cz('#3a2a24', '#34486a', { st: 'garnitur', b: 'kozia' }), 600, PR, [[40, 21], [40, 12]], 3), wchodzi('c8', cz('#7a5a38', '#7a3a3a', { st: 'sweter' }), 1200, PR, [[36, 21], [36, 18]], 1),
    wchodzi('c9', cz('#8d8a90', '#5a3a6e', { st: 'suknia', f: 'kok', ok: 'okulary' }), 1900, PR, [[42, 21], [42, 12], [41, 12], [41, 10]], 3), wchodzi('c10', cz('#4a3324', '#2f5a4a', { st: 'sweter' }), 2400, GP, [[24, 24], [29, 24], [29, 20]], 3)
  ], P = 15300;
  ucieka(c[0], P + 700, [[18, 16], [20, 16], [20, 24], [23, 24], GL]); ucieka(c[1], P + 350, [[19, 15], [20, 15], [20, 25], [24, 25], GP]);
  ucieka(c[2], P, [[6, 10], [29, 10], [29, 21], [24, 21], GP], 72); ucieka(c[3], P + 200, [[13, 15], [20, 15], [20, 22], [23, 22], GL], 74);
  // Jeden z uciekających przewraca się, wstaje i biegnie dalej.
  { const o = c[4]; rzecz('zakupy', 16, 17.1, P + 400, 97500); const t = idz(o, P + 300, [[19, 17]], 2, 80); stan(o, t, t + 1300, { lezy: true, zywy: true }); o.znika = idz(o, t + 1500, [[19, 23], [23, 23], GL], 0, 85); }
  kryje(c[5], P + 150, [[11, 26], [5, 26]], 84500); kryje(c[6], P + 450, [[10, 26], [4, 26]], 84800);
  ucieka(c[7], P + 500, [[33, 21], PR]); ucieka(c[8], P + 250, [[40, 21], PR]); ucieka(c[9], P + 650, [[36, 21], PR]); kryje(c[10], P + 500, [[41, 7], [39, 7]], 86500); ucieka(c[11], P + 100, [[29, 21], [25, 21], [25, 27], [24, 27], GP]);
  c[5].znika = idz(c[5], 85500, [[7, 26], [7, 22], [23, 22], GL]); c[6].znika = idz(c[6], 86600, [[7, 26], [7, 22], [24, 22], GP]); c[10].znika = idz(c[10], 87500, [[41, 7], [41, 21], PR]);
  // Obsługa: te same osoby, z którymi zwykle można porozmawiać.
  const S = nowy('N:Salomon Karat', null, 5, 3), A = nowy('N:Adelajda Jedwabna', null, 15, 4), T = nowy('N:Tola Filiżanka', null, 3, 24), M = nowy('N:Matylda Wstążka', null, 28, 14);
  stan(S, P + 300, 83000, { kleczy: true, rece: true }); kryje(A, P + 400, [[17, 4]], 83500); idz(A, 84500, [[15, 4]]); kryje(T, P + 100, [[1, 24], [1, 26], [2, 26]], 84000); idz(T, 85000, [[1, 26], [1, 24], [3, 24]]);
  idz(M, P + 200, [[28, 21], [26, 21], [26, 26]], 0, 80); M.odc.push({ od: 25200, pkt: [[26, 26], [24, 26], GP], v: 85 }); stan(M, 25900, 88000, { brak: true }); [M.x, M.y] = GP; idz(M, 88000, [[24, 21], [28, 21], [28, 14]]);

  // --- Gnomy wbiegają lewym wyjściem, dwa strzelają w sufit, potem przewracają stoliki i kryją się za nimi.
  GNOMY.forEach(([kl, x, y, os, smierc, wyglad, imie, tytul], i) => {
    const o = nowy(kl, wyglad, -1, 21, 2, WEJSCIE + i * 170, imie, tytul); o.mala = true; o.osl = os; o.smierc = smierc; const xx = os ? x : x; const t = idz(o, WEJSCIE + i * 170, y < 17 ? [[Math.min(xx, 6 + i % 3), 21], [Math.min(xx, 6 + i % 3), y], [x, y]] : [[x, 21], [x, y]], 2, 92); o.jest = t;
    poza(o, 0, smierc || 59800, 'niesie'); if (os) rzecz('stolik', os[0], os[1], t + 250, 0, { kl }); if (smierc) { stan(o, smierc, Infinity, { lezy: true }); rzecz('bron', x + .7, y + .3, smierc + 150, 79000); } });
  for (const [kl, n] of [['H', 3], ['g3', 2]]) for (let i = 0; i < n; i++) { const o = O[kl], od = Math.max(SALWA, o.jest + 150) + i * 330 + (kl === 'H' ? 0 : 160); strzaly.push({ od, x: o.x, y: o.y, kl, k: 2, poza: 'gora', cel: null, mala: true }); poza(o, od - 200, od + 500, 'gora'); }
  // --- KKOP: czterech przy wejściach, dwóch z patrolu i dowódca. Kryją się za fontanną, donicą i przewróconymi ławami.
  const K = (kl, x, y, od, pkt, os, meb) => { const o = nowy(kl, KKOP, x, y, 0); o.osl = os; o.jest = idz(o, od, pkt, 1, 95); if (meb) rzecz('lawa', os[0], os[1], o.jest + 200, 0, { kl }); return o; };
  const K1 = K('K1', 21, 9, 15500, [[21, 10], [26, 10]], [25, 10], true), K2 = K('K2', 26, 9, 15700, [[26, 10], [29, 10], [29, 13], [26, 13]], [22, 13]), K3 = K('K3', 22, 28, 16600, [[22, 23], [18, 23]], [17, 23]), K4 = K('K4', 25, 28, 18600, [[25, 20], [24, 20]], [23, 20], true);
  const P1 = K('P1', 30, 15, 15600, [[30, 16], [24, 16], [24, 17]], [23, 17], true), P2 = K('P2', 31.4, 15, 15800, [[26, 15], [26, 14]], [22, 14]); P1.patrol = 0; P2.patrol = 1;
  poza(K4, 16200, 18500, 'gora');
  const X = nowy('X', OFICER, ...GP, 3, 23500, 'asp. Walenty Kordon', 'dowódca patrolu KKOP'); idz(X, 23500, [[24, 22], [28, 22], [28, 18]], 1, 110);

  // --- BBK: grupa A głównym wejściem, grupa B prawym, dwóch agentów odcina lewe wyjście.
  const B = (kl, wyglad, od, wej, pkt, k, v, imie, tytul) => { const o = nowy(kl, wyglad, ...wej, k, od, imie, tytul); idz(o, od, pkt, k, v); return o; };
  const A1 = B('A1', bbk('#6b6570', { f: 'lysy' }), 45600, GL, [[23, 23], [25, 23]], 1, 95, 'Agent Zaręba', 'dowódca grupy szturmowej BBK'), A2 = B('A2', bbk('#2a2024'), 46000, GP, [[24, 23]], 1, 95), A3 = B('A3', bbk('#4a3324', { s: '#b87c54' }), 46500, GL, [[23, 24]], 1, 95), A4 = B('A4', bbk('#7a5a38'), 46900, GP, [[24, 25], [25, 25]], 1, 95);
  const B1 = B('B1', bbk('#2a2024', { s: '#e0ac82' }), 45800, PR, [[29, 21], [29, 16]], 1, 85), B2 = B('B2', bbk('#4a3324'), 46200, PR, [[30, 21], [30, 16]], 1, 85), B3 = B('B3', bbk('#8d8a90'), 46600, PR, [[31, 21], [31, 17]], 1, 85), B4 = B('B4', bbk('#2a2024', { s: '#8a5a3c' }), 47000, PR, [[32, 21], [32, 17]], 1, 85);
  const szturm = (o, od, pkt, p) => { o.jest = idz(o, od, pkt, 1, 82); poza(o, od, 63500, p || 'cel'); };
  szturm(A2, 54250, [[24, 22], [17, 22], [17, 19]], 'tarcza'); szturm(A1, 54500, [[25, 22], [18, 22], [18, 17]]); szturm(A3, 54900, [[23, 22], [17, 22], [17, 21]]); szturm(A4, 55200, [[25, 22], [19, 22]]);
  szturm(B1, 54250, [[29, 15], [19, 15], [19, 12], [16, 12]], 'tarcza'); szturm(B2, 54550, [[30, 15], [17, 15], [17, 14]]); szturm(B3, 54800, [[31, 15], [18, 15], [18, 10]]); szturm(B4, 55100, [[32, 15], [19, 15], [19, 13], [18, 13]]);
  const W1 = B('W1', bbk('#5a4030'), 57600, [0, 21], [[2, 21], [2, 20]], 2, 90), W2 = B('W2', bbk('#2a2024'), 57900, [0, 21], [[1, 21], [1, 22], [2, 22]], 2, 90); for (const w of [W1, W2]) poza(w, 57700, 64000, 'cel');
  // Herszt próbuje uciec i wpada na agentów przy lewym wyjściu.
  const H = O.H; idz(H, 57300, [[7, 21], [5, 21]], 1, 120); for (const kl of ['H', 'g2', 'g5', 'g6']) { const o = O[kl], t = kl === 'H' ? 59000 : 59700 + (kl.charCodeAt(1) % 3) * 250; o.pozy = o.pozy.filter(p => p.p !== 'niesie'); poza(o, 0, t, 'niesie'); if (kl !== 'H') zwrot(o, t, 2); o.poddaje = t; stan(o, t + 200, Infinity, { rece: true }); stan(o, t + 1700, 74000, { kleczy: true }); rzecz('bron', o.x + (kl === 'H' ? -.7 : .1), o.y + .55, t + 200, 79500); }

  // --- Wymiana ognia. Strzelający wychyla się zza osłony, a strzał pada tylko wtedy, gdy na linii nie ma nikogo.
  const gdzie = (o, ms) => o.st.some(s => s.brak && s.od <= ms && ms < s.do) || ms >= o.znika ? null : wMarszu(o.odc, ms);
  const czysto = (s, x, y, cel, ms) => osoby.every(a => { if (a === s) return true; const q = gdzie(a, ms); if (!q) return true; const dx = cel[0] - x, dy = cel[1] - y, f = ((q.x - x) * dx + (q.y - y) * dy) / (dx * dx + dy * dy); return f <= 0 || f >= 1 || Math.hypot(q.x - x - dx * f, q.y - y - dy * f) >= .75; });
  const kier = (x, y, c) => Math.abs(c[0] - x) >= Math.abs(c[1] - y) * .7 ? (c[0] < x ? 1 : 2) : c[1] < y ? 3 : 0;
  const seria = (o, od, cele, ile, co, poz = 'cel') => { const q = gdzie(o, od), wolne = cele.map(t => { const [a, b] = t.osl; return [a + (los() - .5) * .5, b + (los() - .5) * .8]; }).filter(c => czysto(o, q.x, q.y, c, od) && czysto(o, q.x, q.y, c, od + ile * co)); if (!wolne.length) return false; const cel = wolne[Math.floor(los() * wolne.length)], k = kier(q.x, q.y, cel); for (let i = 0; i < ile; i++) strzaly.push({ od: od + i * co, x: q.x, y: q.y, kl: o.klucz, k, poza: poz, cel: [cel[0] + (los() - .5) * .2, cel[1] + (los() - .5) * .3], mala: !!o.mala, tynk: true }); o.ogien.push({ od: od - 260, do: od + ile * co + 260, k, p: poz }); return true; };
  const trafia = (o, od, t) => { const q = gdzie(o, od), w = gdzie(t, od), k = kier(q.x, q.y, [w.x, w.y]); strzaly.push({ od, x: q.x, y: q.y, kl: o.klucz, k, poza: o.pozy.findLast(p => p.od <= od && od < p.do)?.p || 'cel', cel: [w.x, w.y], mala: !!o.mala, tynk: true, trafiony: t.klucz }); o.ogien.push({ od: od - 260, do: od + 260, k, p: o.pozy.findLast(p => p.od <= od && od < p.do)?.p || 'cel' }); };
  const kkop = [K1, K2, K3, K4, P1, P2], gn = osoby.filter(o => o.mala && o.osl), RANA = 36200;
  // Trafienia wyznaczone z góry: jeden gnom w wymianie z KKOP, trzech w szturmie BBK, jeden ranny funkcjonariusz.
  trafia(P1, 30100, O.g7); trafia(A2, 56100, O.g4); trafia(B1, 57200, O.g1); trafia(A1, 58400, O.g3);
  for (const o of [...kkop, ...gn]) for (let t = Math.max(OGIEN, o.jest + 700) + los() * 2200; t < STOP - 900; t += 2300 + los() * 2300) {
    if (o.smierc && t > o.smierc - 900 || o === K3 && t > RANA - 900 || o === P1 && Math.abs(t - 30100) < 1500 || Math.abs(t - WYBUCH) < 1500 || o === O.g4 && Math.abs(t - WYBUCH) < 2600) continue;
    seria(o, t, o.mala ? kkop.filter(k => k.jest < t && !(k === K3 && t > RANA - 300)) : gn.filter(g => !(g.smierc && t > g.smierc - 300)), o.mala ? 3 : 2, o.mala ? 130 : 220);
  }
  for (const [o, t] of [[A3, 57000], [B2, 56700], [B3, 57700], [A4, 58100]]) seria(o, t, gn.filter(g => !(g.smierc && t > g.smierc - 300)), 2, 200);
  // Ranny funkcjonariusz wycofuje się i czeka na ratowników.
  stan(K3, RANA, RANA + 1300, { kleczy: true, drga: true }); { const t = idz(K3, RANA + 1500, [[18, 22], [29, 22], [29, 25]], 0, 190); stan(K3, t, 71000, { kleczy: true }); stan(K3, RANA, Infinity, { ranny: true }); }
  const R1 = B('R1', RATOWNIK, 61500, GP, [[24, 26], [28, 26], [28, 25]], 2, 110, 'Ratownik', 'pogotowie koronne'); poza(R1, 64200, 70500, 'opatruje', 2); K3.znika = idz(K3, 72000, [[29, 26], [24, 26], GP], 0, 230); R1.znika = idz(R1, 71800, [[28, 26], [23, 26], GL], 0, 230);
  // Granat gnomów i granat hukowy agentów.
  const loty = [{ od: WYBUCH - 1700, z: [13, 19], do: [19, 18.6], t: 900 }, { od: HUK - 900, z: [24, 23], do: [11.5, 18.6], t: 800 }]; poza(O.g4, WYBUCH - 2000, WYBUCH - 1200, 'rzut'); O.g4.ogien.push({ od: WYBUCH - 2000, do: WYBUCH - 1200, k: 2, p: 'rzut' }); poza(A2, HUK - 1200, HUK - 500, 'gora');
  const wybuchy = [{ od: WYBUCH, x: 19, y: 18.6, co: 'wybuch', dl: 2600 }, { od: HUK, x: 11.5, y: 18.6, co: 'huk', dl: 5200 }]; for (const kl of ['H', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6']) stan(O[kl], HUK, HUK + 2200, { drga: true }); rzecz('osmalenie', 19, 18.6, WYBUCH, 100000);

  // --- Zakucie i wyprowadzenie. Agent odsuwa stolik, zakuwa i wyprowadza lewym wyjściem.
  const wyprow = (a, g, pkt, od0, start, droga) => { const t = idz(a, od0, pkt, 1, 130); a.pozy.push({ od: od0, do: t, p: 'cel' }); poza(a, t, t + 1500, 'skuwa', 1); g.skutyOd = t + 900; for (const s of g.st) if (s.rece) s.do = g.skutyOd; stan(g, g.skutyOd, Infinity, { skuty: true }); zwrot(g, t - 200, 1); dzw.push({ od: t + 750, co: 'kajdanki' }); const r = rek.find(q => q.kl === g.klucz); if (r) r.do = t - 250; g.znika = idz(g, start, droga, 1, 200); poza(a, t + 1500, Infinity, 'prowadzi', 1); a.znika = idz(a, start, droga.map(([x, y]) => [x + .8, y]), 1, 200); };
  wyprow(W1, H, [[5.8, 20], [5.8, 21]], 63800, 76000, [[-1, 21]]); wyprow(A3, O.g5, [[11.8, 21]], 63600, 77400, [[-1, 21]]); wyprow(B4, O.g6, [[18, 13], [9.8, 13], [9.8, 14]], 63700, 77000, [[5, 14], [5, 21], [-1, 21]]); wyprow(B2, O.g2, [[12.8, 14]], 64000, 78200, [[12, 15], [6, 15], [6, 21], [-1, 21]]);
  // Funkcjonariusze sprzątają osłony i wracają na posterunki.
  const zwolnij = (kl, t) => { const r = rek.find(q => q.kl === kl); if (r) r.do = t; };
  { let t = idz(P1, 74500, [[24, 16], [16, 16]], 1); zwolnij('P1', 74500); zwolnij('g7', t + 300); t = idz(P1, t + 700, [[16, 18], [15, 18], [15, 19]], 1); zwolnij('g4', t + 300); t = idz(P1, t + 700, [[15, 18], [12, 18], [12, 17]], 1); zwolnij('g3', t + 300); idz(P1, t + 900, [[12, 18], [16, 18], [16, 15], [30, 15]], 0);
    t = idz(P2, 74800, [[26, 15], [20, 15], [20, 13], [13, 13]], 1); zwolnij('g1', t + 300); idz(P2, t + 900, [[20, 13], [20, 15], [31.4, 15]], 0); }
  zwolnij('K1', 79500); idz(K1, 79500, [[21, 10], [21, 9]], 0); idz(K2, 79800, [[29, 13], [29, 10], [26, 10], [26, 9]], 0); zwolnij('K4', 80200); idz(K4, 80200, [[25, 20], [25, 28]], 0);
  const Z = nowy('Z', KKOP, ...GL, 0, 90000); idz(Z, 90000, [[23, 28], [22, 28]], 0);
  // Służby medyczne zabierają zabitych.
  for (const [n, od, trasy] of [['s1', 82500, ['g4', 'g7']], ['s2', 84300, ['g3', 'g1']]]) { const a = nowy(n + 'a', RATOWNIK, -2.1, 21, 2, od), b = nowy(n + 'b', { ...RATOWNIK, w: '#2a2024' }, .1, 21, 2, od); let t = od; for (const kl of trasy) { const g = O[kl], tam = [[g.x, 21], [g.x, g.y]], w = [[g.x, 21], [-1, 21]], d = p => p.map(([x, y]) => [x + (d.s), y]); d.s = -1.1; const j = idz(a, t, d(tam), 2, 150); d.s = 1.1; idz(b, t, d(tam), 1, 150); stan(g, j + 400, Infinity, { calun: true }); const s = j + 1300; d.s = -1.1; idz(a, s, d(w), 1, 170); d.s = 1.1; idz(b, s, d(w), 1, 170); g.znika = idz(g, s, w, 1, 170); stan(g, s - 200, Infinity, { nosze: true }); t = g.znika + 500; } a.znika = b.znika = t; }
  // Agenci składają meldunek i wychodzą, wracają pierwsi klienci.
  idz(A1, 80500, [[18, 16], [26, 16], [26, 18]], 2); zwrot(X, 81500, 1); const wyj = 94500; [[A2, [[17, 22], [23, 22], GL]], [A4, [[24, 22], GP]], [B1, [[19, 12], [19, 22], [23, 22], GL]], [B3, [[18, 22], [24, 22], GP]], [W2, [[23, 22], GL]], [A1, [[26, 22], [24, 22], GP]]].forEach(([o, p], i) => o.znika = idz(o, wyj + i * 500, p, 0));
  const w1 = c[0], w2 = c[1]; for (const [o, d, x, i] of [[w1, GL, 22, 0], [w2, GP, 24, 1]]) { stan(o, o.znika, 90500 + i * 400, { brak: true }); o.znika = Infinity; idz(o, 90500 + i * 400, [[d[0], 24], [x, 24]], 3); }

  // --- Kwestie. Funkcjonariusz bez nazwiska mówi jako KKOP.
  const F = ['Funkcjonariusz', 'KKOP'];
  mow(5200, 'G2', 'Zdążymy jeszcze do księgarni?'); mow(9300, 'G1', 'Spokojnie, mamy cały wieczór.');
  mow(15500, 'H', 'Na ziemię! Galeria jest nasza! Nikt stąd nie wyjdzie!'); mow(16300, 'G2', 'Mają broń! Uciekajcie!'); mow(17400, 'N:Matylda Wstążka', 'Do głównego wyjścia! Proszę biec do wyjścia!', 'Matylda Wstążka', 'informacja galerii „Złota Aleja”'); mow(19300, 'K4', 'KKOP! Rzucić broń! Cywile na ziemię!', ...F);
  mow(26200, 'X', 'Tu Kordon. Strzelanina w galerii, ośmiu napastników z bronią długą. Wzywam BBK!'); mow(32500, 'H', 'Krul wypuści naszych braci z lochów albo zostaną tu gruzy!'); mow(RANA + 300, 'K3', 'Dostałem! Ramię!', ...F); mow(39300, 'X', 'Ranny do tyłu! Utrzymać fontannę!');
  mow(WYBUCH - 1300, 'P1', 'Granat! Kryć się!', ...F); mow(47600, 'A1', 'BBK przejmuje dowodzenie. KKOP, na mój znak wstrzymać ogień.'); mow(52700, 'X', 'Wstrzymać ogień!'); mow(55600, 'A1', 'BBK! Rzucić broń! Ręce nad głowę!'); mow(60000, 'g2', 'Nie strzelajcie! Poddajemy się!'); mow(61800, 'W1', 'Koniec drogi. Na kolana.', 'Agent', 'Biuro Bezpieczeństwa Krulestwa');
  mow(64700, 'R1', 'Kula przeszła na wylot. Będzie Pan żył.'); mow(67300, 'A1', 'Zarzut: usiłowanie zabójstwa, artykuł 30 kodeksu. Kara śmierci albo co najmniej 25 lat lochów.'); mow(74200, 'H', 'Po nas przyjdą następni.'); mow(77200, 'A1', 'Będziemy na nich czekać. Wyprowadzić.');
  mow(82800, 'A1', 'Czterech zabitych, czterech zatrzymanych. Lokal czysty.'); mow(88200, 'X', 'Po naszej stronie jeden ranny. Klienci cali.'); mow(93800, 'G1', 'Myślałem, że już stąd nie wyjdziemy.'); mow(98400, 'G2', 'Dziękujemy Korpusowi i BBK. Stanęli między nami a kulami.');
  const G = 104500; idz(w1, G, [[23, 24], GL]); idz(w2, G + 200, [[24, 24], GP]); X.znika = idz(X, 97500, [[28, 22], [24, 22], GP]); w1.znika = w2.znika = G + 1300;
  const dl = G + 7500; for (const o of osoby) if (o.znika === Infinity && /^[cs]/.test(o.klucz)) o.znika = dl; l.sort((a, b) => a.od - b.od); strzaly.sort((a, b) => a.od - b.od); for (const o of osoby) o.odc.sort((a, b) => a.od - b.od);
  dzw.push(...strzaly.map(s => ({ od: s.od, co: s.mala ? 'strzal2' : 'strzal' })), { od: SALWA + 500, co: 'panika' }, { od: SALWA + 2600, co: 'panika' }, { od: WYBUCH, co: 'wybuch' }, { od: HUK, co: 'huk' }, ...rek.filter(r => r.co === 'stolik' || r.co === 'lawa').map(r => ({ od: r.od, co: 'stolik' }))); dzw.sort((a, b) => a.od - b.od);
  return { q: NAPAD, napad: true, l, osoby, strzaly, dzwieki: dzw, rek, loty, wybuchy, dl, salwa: SALWA };
}
// Patrol schodzi z prawdziwej trasy na miejsce zbiórki, a na końcu wraca dokładnie tam, gdzie powinien wtedy być.
const TRASA = [[2, 10], [45, 10], [45, 16], [2, 16]], DLG = 98;
function naTrasie(czas, i) { let d = (czas / 1000 * 1.7 + (i ? 1.4 : 0)) % DLG; for (let j = 0; ; j = (j + 1) % 4) { const [x, y] = TRASA[j], [a, b] = TRASA[(j + 1) % 4], n = Math.abs(a - x) + Math.abs(b - y); if (d < n) return [x + Math.sign(a - x) * d, y + Math.sign(b - y) * d]; d -= n; } }
const zejscie = ([x, y], cel) => { const p = [[x, y]]; if (y < 16) { if (x > 2.01 && x < 44.99) { const k = x < 24 ? 18 : 29; p.push([k, y], [k, 15]); } else p.push([x, 15]); } else p.push([x, 15]); return [...p, cel].filter((a, i, l) => !i || a.join() !== l[i - 1].join()); };
export function klatkaNapadu(p, ms, od) {
  const akt = p.osoby.flatMap(o => {
    if (ms >= o.znika) return []; let s = wMarszu(o.odc, ms); const st = {}; for (const q of o.st) if (q.od <= ms && ms < q.do) Object.assign(st, q); if (!s || st.brak) return [];
    if (o.patrol >= 0) { const cel = [o.patrol ? 31.4 : 30, 15], start = zejscie(naTrasie(od, o.patrol), cel), t1 = czasMarszu(start, 145); if (ms < t1) s = wMarszu([{ od: 0, pkt: start }], ms); else { const kon = zejscie(naTrasie(od + p.dl, o.patrol), cel).reverse(), t2 = p.dl - czasMarszu(kon, 145); if (ms >= t2 && ms > 60000) s = wMarszu([{ od: t2, pkt: kon }], ms); } }
    if (s.x < -.4 || s.x > 47.4) return [];
    const og = o.ogien.find(q => q.od <= ms && ms < q.do), pz = o.pozy.findLast(q => q.od <= ms && ms < q.do), strz = p.strzaly.findLast(q => q.kl === o.klucz && q.od <= ms && ms < q.od + 100), wOslonie = o.osl && !s.idzie && ms > o.jest && ms < (o.mala ? o.smierc || o.poddaje : o.klucz === 'K3' ? 36200 : 61000);
    const drga = st.drga ? Math.sin(ms / 40) * .06 : strz ? (strz.k === 2 ? -.05 : strz.k === 1 ? .05 : 0) : 0, npc = o.klucz.startsWith('N:');
    return [{ ...s, x: s.x + drga, k: og && !s.idzie ? og.k : s.k, id: 'akt:' + o.klucz, imie: npc ? o.klucz.slice(2) : o.imie, tytul: o.tytul, npc, wyglad: o.wyglad, bezNazwy: !npc && (!o.imie || st.lezy), mala: o.mala, poza: st.lezy || st.rece || st.skuty ? null : og?.p || (o.mala && pz?.p === 'niesie' && !s.idzie && wOslonie ? null : pz?.p) || null, strona: pz?.strona, kleczy: !s.idzie && (st.kleczy || wOslonie && !og), rece: st.rece && !s.idzie || st.panika && s.idzie, skuty: st.skuty, lezy: st.lezy, calun: st.calun, nosze: st.nosze, ranny: st.ranny }];
  });
  return { klucz: 'zajscie:' + od, ms, opis: p.q.nazwa, srodek: [19, 17], bezStrazy: true, ukryj: true, linie: p.l.map(l => { const o = p.osoby.find(q => q.klucz === l.kto); return { ...l, imie: l.imie || o.imie, tytul: l.tytul || o.tytul }; }), pojazdy: [], transparent: null, swiatlo: null, graj: -1,
    syrena: ms > 17500 && ms < 53000 ? .22 : 0, strzaly: p.strzaly.filter(s => ms >= s.od && ms < s.od + 800).map(s => ({ ...s, ms: ms - s.od })), dzwieki: p.dzwieki,
    rekwizyty: p.rek.filter(r => ms >= r.od && ms < (r.do || Infinity)).map(r => ({ ...r, ms: ms - r.od })), wybuchy: p.wybuchy.filter(w => ms >= w.od && ms < w.od + w.dl).map(w => ({ ...w, ms: ms - w.od })),
    loty: p.loty.filter(q => ms >= q.od && ms < q.od + 1700).map(q => { const f = Math.min(1, (ms - q.od) / q.t); return { x: q.z[0] + (q.do[0] - q.z[0]) * f, y: q.z[1] + (q.do[1] - q.z[1]) * f, h: Math.sin(Math.PI * f) * 34 + (f < 1 ? 12 * (1 - f) : 0) }; }), aktorzy: akt };
}
