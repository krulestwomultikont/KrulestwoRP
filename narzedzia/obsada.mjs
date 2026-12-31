// Ustawia na scenie obsadę z Bazy Postaci. Istniejących postaci nie zmienia.
// Z opcją --rozsadz sadza na nowo senatorów, którzy są w sali obrad i których nikt nie odgrywa.
// Z opcją --wyglad nadaje postaciom wygląd z arkusza (narzedzia/wyglady.mjs).
// Opcja --wyglad=Imię,Imię zmienia tylko wymienione postacie.
// Lokalnie: node narzedzia/obsada.mjs   W sieci: HASLO=... node narzedzia/obsada.mjs wss://adres/ws
import { readFileSync } from 'node:fs';
import { POKOJE, siedzenie } from '../public/mapy.js';
import { MIEJSCA } from './miejsca.mjs';
import { wygladZBazy } from '../public/dobor.js';
const H = process.env.HASLO || readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8').match(/HASLO_ADMINA=(.*)/)[1].trim(), sl = ms => new Promise(r => setTimeout(r, ms));
const baza = JSON.parse(readFileSync(new URL('../public/baza.json', import.meta.url))), w = new WebSocket(process.argv.slice(2).find(a => a.startsWith('ws')) || 'ws://127.0.0.1:8790/ws'), m = [];
w.onmessage = e => m.push(JSON.parse(e.data)); await new Promise((r, x) => { w.onopen = r; w.onerror = () => x(new Error('Brak połączenia z serwerem')); });
const s = o => w.send(JSON.stringify(o)), czekaj = async (od, f) => { for (let i = 0; i < 80; i++) { const x = m.slice(od).find(f); if (x) return x; await sl(40); } throw new Error('Serwer nie odpowiedział'); };
s({ t: 'wejdz', haslo: H }); const start = await czekaj(0, x => x.t === 'lista' || x.t === 'blad'); if (start.t === 'blad') throw new Error(start.tresc);
const sa = new Set(start.postacie.map(p => p.imie)), pola = [];
const sala = POKOJE.senat;
for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (sala.obiekty[y * sala.w + x]?.o === 'lawa') pola.push([x, y, sala.obiekty[y * sala.w + x].k]);
// Od wewnętrznego rzędu, na przemian po obu stronach.
const rzad = ([x, y, k]) => k === 3 ? (y - 29) / 2 : k === 2 ? (14 - x) / 2 : (x - 34) / 2, odSrodka = ([x, y, k]) => k === 3 ? Math.abs(x - 24) : 40 - y;
pola.sort((a, b) => rzad(a) - rzad(b) || odSrodka(a) - odSrodka(b) || a[0] - b[0]);
const rada = []; for (let y = 5; y < 12; y++) for (let x = 5; x < 15; x++) if (siedzenie(POKOJE.rada, x, y) >= 0) rada.push([x, y]);
const uklad = [], prezydium = [22, 26, 20, 28];
// Trybunał: Prezes pośrodku, Wiceprezes obok, dalej na przemian. Katedra: biskupi w stallach.
const sedziowie = [19, 15, 21, 13, 23, 11, 25, 9].map(x => [x, 3, 0]).concat([6, 8, 10].flatMap(y => [[6, y, 2], [28, y, 1]])), stalle = [5, 7, 9].flatMap(y => [[8, y, 2], [22, y, 1]]).concat([5, 7, 9].flatMap(y => [[6, y, 2], [24, y, 1]]));
for (const b of baza) {
  // Najpierw urzędy i sądy; miejsce w Senacie ma najmniejszą wagę.
  if (MIEJSCA[b.imie]) uklad.push([b, ...MIEJSCA[b.imie]]); else if (b.sedzia === 1) uklad.push([b, 'trybunal', 17, 3, 0]); else if (b.biskup && stalle.length) uklad.push([b, 'katedra', ...(b.biskup === 1 ? [11, 4, 0] : stalle.shift())]);
  else if (b.krul) uklad.push([b, 'tron', 12, 3, 0]); else if (b.palac) uklad.push([b, 'tron', 10, 6, 0]);
  else if (b.marszalek) uklad.push([b, 'senat', ...(uklad.some(u => u[0].marszalek && u[1] === 'senat') ? [23, 3] : [24, 3]), 0]);
  else if (b.senator && /wicemarszałek/i.test(b.tytul) && prezydium.length) uklad.push([b, 'senat', prezydium.shift(), 3, 0]);
  else if (b.senator && pola.length) uklad.push([b, 'senat', ...pola.shift()]); else if (b.rzad && rada.length) uklad.push([b, 'rada', ...rada.shift(), 0]);
}
for (const b of baza.filter(b => b.sedzia > 1).sort((a, b) => a.sedzia - b.sedzia)) if (!uklad.some(u => u[0] === b) && sedziowie.length) uklad.push([b, 'trybunal', ...sedziowie.shift()]);
// Koronny Sąd Najwyższy i Koronny Trybunał Administracyjny: za stołem składy z rozpraw, pozostali w ławach z boków.
const SADY = {
  sadnajwyzszy: [/Koronnego Sądu Najwyższego/, 4, { 'Archont Imperius': 17, 'Śmieszny Kot': 15, 'Elara Valerius': 13, 'Sędziwoj Nałęcz': 11, 'Bogusz Czarny': 9, 'Pyrokar': 19, 'Julian Borzecki': 21, 'Warcisław Szron': 23, 'Kalina Ruta': 25 }, ['Żelisław Krucz', 'Maciej Pierdzikowski', 'Ludmiła Zmora']],
  trybadm: [/Sędzia KTA|Izby Rozpoznawczej/, 5, { 'Anduril Gondorski': 15, 'Yara z Prastarego Gaju': 13, 'Fingolfin Sprawiedliwy': 11, 'Eldrin Liściasty-Werdykt': 9, 'Aureliusz Veritax': 19, 'Kastor Żelazny-Młot': 21, 'Thalric von Valerius': 23, 'Eleonora Praksis': 25 }, ['Drogon Miedziana-Waga']]
};
for (const [n, [wzor, rzedy, stol, pierwsi]] of Object.entries(SADY)) {
  const l = baza.filter(b => wzor.test(b.tytuly.join('\n')) && !uklad.some(u => u[0] === b)), lawy = xs => Array.from({ length: rzedy }, (_, i) => xs.map(x => [x, 6 + 2 * i, x < 17 ? 2 : 1])).flat(), lewe = lawy([7, 4]), prawe = lawy([27, 30]);
  l.sort((a, b) => (pierwsi.includes(b.imie) - pierwsi.includes(a.imie)));
  let i = 0; for (const b of l) { if (stol[b.imie]) { uklad.push([b, n, stol[b.imie], 3, 0]); continue; } const kapitula = /Kapituła/.test(b.tytul), m = n === 'trybadm' ? (kapitula ? prawe : lewe).shift() : pierwsi.includes(b.imie) || i++ % 2 ? lewe.shift() || prawe.shift() : prawe.shift() || lewe.shift(); if (m) uklad.push([b, n, ...m]); }
}
// Opcja --tylko=pokój,pokój dodaje postacie tylko do wymienionych pomieszczeń.
const pokoje = process.argv.find(a => a.startsWith('--tylko='))?.slice(8).split(',');
if (pokoje) uklad.splice(0, uklad.length, ...uklad.filter(u => pokoje.includes(u[1])));
let n = 0;
// Opcja --wyglad: postaciom opisanym w arkuszu nadaje wygląd z arkusza. Miejsc, tytułów i uprawnień nie zmienia.
const wyglad = process.argv.find(a => a.startsWith('--wyglad')), tylko = wyglad?.split('=')[1]?.split(',');
if (wyglad) {
  let ile = 0;
  for (const p of start.postacie) {
    const b = baza.find(b => b.imie === p.imie && b.wyglad); if (!b || p.gosc || (tylko && !tylko.includes(p.imie))) continue;
    s({ t: 'admin', a: 'zapisz', id: p.id, imie: p.imie, tytul: p.tytul, role: p.role, wyglad: wygladZBazy(b) }); ile++; await sl(110);
  }
  console.log(`Zmieniono wygląd ${ile} postaci.`);
}
// Opcja --tytuly wpisuje postaciom z Bazy wszystkie ich tytuły. Miejsc, wyglądu i uprawnień nie zmienia.
if (process.argv.includes('--tytuly')) {
  let ile = 0; const glowne = [];
  for (const p of start.postacie) { const b = !p.gosc && baza.find(b => b.imie === p.imie); if (!b || JSON.stringify(p.tytuly) === JSON.stringify(b.tytuly)) continue; if (p.tytul !== b.tytul) glowne.push(`${p.imie}: ${p.tytul} → ${b.tytul}`); s({ t: 'admin', a: 'zapisz', id: p.id, imie: p.imie, tytuly: b.tytuly, role: p.role, wyglad: p.wyglad }); ile++; await sl(80); }
  console.log(`Wpisano tytuły ${ile} postaciom. Zmieniony główny tytuł:\n${glowne.join('\n')}`);
}
// Opcja --ustaw przestawia wszystkie postacie, których nikt nie odgrywa, na miejsca według ważności urzędów.
if (process.argv.includes('--ustaw')) {
  const cele = uklad.map(u => [start.postacie.find(p => p.imie === u[0].imie && !p.gracz && !p.gosc), u]).filter(([p, u]) => p && !(p.pokoj === u[1] && p.x === u[2] && p.y === u[3] && p.k === u[4]));
  for (const [p] of cele) { s({ t: 'admin', a: 'postaw', id: p.id, pokoj: 'plac' }); await sl(80); }
  for (const [p, [, pokoj, x, y, k]] of cele) { s({ t: 'admin', a: 'postaw', id: p.id, pokoj, x, y, k }); await sl(80); }
  console.log(`Przestawiono ${cele.length} postaci.`);
  const reszta = start.postacie.filter(p => !p.gosc && !uklad.some(u => u[0].imie === p.imie)); if (reszta.length) console.log('Bez miejsca w układzie:', reszta.map(p => `${p.imie} (${p.pokoj})`).join(', '));
}
if (process.argv.includes('--rozsadz')) {
  const wSali = start.postacie.filter(p => p.pokoj === 'senat' && !p.gracz && !p.gosc);
  // Najpierw wszyscy wychodzą, żeby nikt nie zajmował cudzego miejsca.
  const cele = uklad.filter(u => u[1] === 'senat').map(u => [wSali.find(p => p.imie === u[0].imie), u]).filter(([p]) => p);
  for (const [p] of cele) { s({ t: 'admin', a: 'postaw', id: p.id, pokoj: 'plac' }); await sl(130); }
  for (const [p, [, pokoj, x, y, k]] of cele) { s({ t: 'admin', a: 'postaw', id: p.id, pokoj, x, y, k }); await sl(130); }
  console.log(`Rozsadzono ${cele.length} osób.`);
}
if (!wyglad && !process.argv.some(a => ['--ustaw', '--tytuly'].includes(a))) for (const [b, pokoj, x, y, k] of uklad) if (!sa.has(b.imie)) {
  let od = m.length; s({ t: 'admin', a: 'zapisz', imie: b.imie, tytuly: b.tytuly, wyglad: wygladZBazy(b), role: { krul: !!b.krul, senator: !!b.senator, marszalek: !!b.marszalek } });
  const z = await czekaj(od, v => v.t === 'zapisano' || v.t === 'blad'); if (z.t === 'blad') { console.log(b.imie, z.tresc); continue; }
  s({ t: 'admin', a: 'postaw', id: z.id, pokoj, x, y, k }); n++; await sl(140);
}
await sl(300); console.log(`Dodano ${n} z ${uklad.length} postaci.`); process.exit(0);
