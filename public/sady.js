// Przebieg rozpraw z rozprawy.js: kto kiedy wchodzi, mówi i wychodzi. Rozprawy idą jedna po drugiej w losowej kolejności, według zegara.
import { SADY } from './rozprawy.js';
import { wMarszu, czasMarszu, czasZdania, kolejnosc } from './aktorzy.js';
export { SADY };
// Miejsca przy stołach stron: pole krzesła i droga od drzwi. Świadek podchodzi potem do barierki.
const MIEJSCA = { A: [10, 16], C: [8, 16], S: [12, 16], B: [24, 18], D: [22, 18] }, BARIERKA = [17, 10], WYJSCIE = 26, PRZERWA = 6000;
// Skład: przewodniczący pośrodku stołu, pozostali po jego bokach. Wchodzą i wychodzą drzwiami pokoju narad, za krzesłami.
// Gdy fotel zajmuje sędzia prowadzony przez gracza, wybierany jest następny wolny z listy.
const FOTELE = { P: [17, 15, 19, 13, 21], 1: [15, 13, 11, 9], 2: [19, 21, 23, 25] }, DRZWI = [7, 1], POWAGA = 190, ODSTEP = 700;
const doStolu = x => [DRZWI, [7, 2], [x, 2], [x, 3]], WEJSCIE = czasMarszu(doStolu(19), POWAGA) + 2 * ODSTEP;
const droga = m => { const [x, a] = MIEJSCA[m]; return [[a, WYJSCIE], [a, 16], [x, 16], [x, 15]]; };
export function przebieg(sad, r) {
  const l = []; let od = 1200; const mow = (kto, tekst) => { const dl = czasZdania(tekst); l.push({ od, dl, kto, tekst }); od += dl; };
  mow('K', `Wywołuję sprawę ${r.syg}, ${r.izba}. Przewodniczy ${r.sklad[0]}, w składzie zasiadają także ${r.sklad[1]} i ${r.sklad[2]}.`);
  const wstan1 = od; mow('K', 'Proszę wstać. Sąd wchodzi na salę.'); const wej1 = wstan1 + 700; od = Math.max(od, wej1 + WEJSCIE) + 400; const siad = od;
  mow('P', `Proszę usiąść. Otwieram rozprawę ${r.sprawa}. Proszę o krótkie stanowiska.`); for (const [k, t] of r.kw) mow(k, t);
  const zamyka = od; mow('P', 'Zamykam rozprawę. Skład udaje się na naradę.');
  const wstan2 = od; mow('K', 'Proszę wstać.'); const wyj1 = wstan2 + 500; od = Math.max(od, wyj1 + WEJSCIE); const narada = od; od += 7000;
  const wstac = od; mow('K', 'Proszę wstać. Sąd ogłosi orzeczenie.'); const wej2 = wstac + 700; od = Math.max(od, wej2 + WEJSCIE) + 400;
  mow('P', `W imieniu Krula Multikont. ${r.sent}`); mow('P', r.motyw); mow('P', 'Orzeczenie ogłoszono. Dziękuję stronom i zamykam posiedzenie.');
  const sklad = ['P', '1', '2'].map(k => ({ klucz: k, odc: x => (i => [[wej1, 0], [wyj1, 1], [wej2, 0], [od + 300, 1]].map(([o, wyjscie]) => ({ od: o + i * ODSTEP, v: POWAGA, k: 0, pkt: wyjscie ? doStolu(x).reverse() : doStolu(x) })))('P12'.indexOf(k)) }));
  const koniec = od, strony = ['A', 'C', 'S', 'B', 'D'].filter(k => r[k]).map((k, i) => {
    const d = droga(k), odc = [{ od: 2500 + i * 700, pkt: d, k: 3 }], [imie, tytul, wyglad] = r[k];
    if (k === 'S') { const p = l.find(q => q.kto === 'S').od, tam = [[12, 15], [12, 16], [16, 16], [16, 10], BARIERKA]; odc.push({ od: p - 900, pkt: tam, k: 3 }, { od: zamyka, pkt: [...tam].reverse(), k: 3 }); }
    const wyjscie = koniec + 2500 + i * 600; odc.push({ od: wyjscie, pkt: [...d].reverse(), k: 0 }); return { klucz: k, imie, tytul, wyglad, odc, znika: wyjscie + czasMarszu(d) };
  });
  return { l, strony, sklad, siad, wyj1, narada, wstac, koniec, stoja: [[wstan1, siad], [wstan2, narada], [wstac, Infinity]], dl: Math.max(koniec + 300 + WEJSCIE, ...strony.map(s => s.znika)) + PRZERWA, sad, r };
}
const PLANY = Object.fromEntries(Object.entries(SADY).map(([n, s]) => [n, s.rozprawy.map(r => przebieg(s, r))])), OBIEG = Object.fromEntries(Object.entries(PLANY).map(([n, l]) => [n, l.reduce((s, p) => s + p.dl, 0)]));
export const plan = (sala, nr) => PLANY[sala][nr];
// Która rozprawa trwa: { nr, od }. Sprawa wywołana przez administratora ma pierwszeństwo; po niej czeka się na początek następnej.
export function ktoraRozprawa(sala, czas, reczna) {
  const L = PLANY[sala]; if (reczna && L[reczna.nr] && czas >= reczna.od && czas < reczna.od + L[reczna.nr].dl) return reczna;
  const obieg = Math.floor(czas / OBIEG[sala]); let od = obieg * OBIEG[sala];
  for (const nr of kolejnosc(L.length, obieg, sala.length)) { if (czas < od + L[nr].dl) return reczna && L[reczna.nr] && od < reczna.od + L[reczna.nr].dl && od + L[nr].dl > reczna.od ? null : { nr, od }; od += L[nr].dl; }
}
// Obsada dostaje nazwiska składu i zwraca osoby, które naprawdę zasiądą: { imie, wyglad, tytuly } albo nic, gdy sędziego brakuje.
export function rozprawa(sala, czas, reczna, obsada = l => l.map(() => null), zajete = []) {
  const w = ktoraRozprawa(sala, czas, reczna); if (!w) return null; const p = PLANY[sala][w.nr], ms = czas - w.od, r = p.r, s = SADY[sala];
  const osoby = obsada(r.sklad), imiona = r.sklad.map((n, i) => osoby[i]?.imie || n), podmien = t => r.sklad.reduce((q, n, i) => q.replaceAll(n, imiona[i]), t);
  const osoba = { K: [s.protokolant, 'protokolant'], P: [imiona[0], 'przewodniczy rozprawie'], 1: [imiona[1], 'sędzia'], 2: [imiona[2], 'sędzia'], ...Object.fromEntries(p.strony.map(o => [o.klucz, [o.imie, o.tytul]])) };
  const mowi = p.l.find(q => ms >= q.od && ms < q.od + q.dl)?.kto, wszyscyStoja = p.stoja.some(([a, b]) => ms >= a && ms < b);
  const wziete = [...zajete], fotel = p.sklad.map(o => { const x = FOTELE[o.klucz].find(x => !wziete.includes(x)) ?? FOTELE[o.klucz][0]; wziete.push(x); return x; });
  const sedziowie = p.sklad.flatMap((o, i) => { const m = osoby[i] && wMarszu(o.odc(fotel[i]), ms); return m && (m.idzie || m.y !== DRZWI[1]) ? [{ ...m, id: 'akt:' + o.klucz, imie: imiona[i], tytul: osoba[o.klucz][1], wyglad: osoby[i].wyglad, osoba: osoby[i], siedzi: !m.idzie, wstal: ms < p.siad || ms >= p.wyj1 }] : []; });
  return { klucz: `${sala}:${w.od}`, ms, opis: `${r.syg}, ${r.izba}`, linie: p.l.map(q => ({ ...q, tekst: podmien(q.tekst), imie: osoba[q.kto][0], tytul: osoba[q.kto][1] })), narada: ms >= p.narada && ms < p.wstac,
    // Widok osoby bez postaci: skład w drodze, przy stole albo strony.
    srodek: sedziowie.some(m => m.idzie) ? [13, 6] : 'P12'.includes(mowi || '-') ? [17, 7] : mowi === 'K' ? [17, 9] : [17, 12],
    drzwi: sedziowie.some(m => m.idzie && m.x === DRZWI[0]) ? DRZWI : null,
    aktorzy: [...sedziowie, ...p.strony.flatMap(o => { const m = ms < o.znika && wMarszu(o.odc, ms); return m ? [{ ...m, id: 'akt:' + o.klucz, imie: o.imie, tytul: o.tytul, wyglad: o.wyglad, siedzi: !m.idzie && m.y === 15, wstal: mowi === o.klucz || wszyscyStoja }] : []; })] };
}
