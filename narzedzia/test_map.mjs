import { POKOJE, wolne, RUCH, siedzenie } from '../public/mapy.js';
const seen = new Set(), q = [['plac', ...POKOJE.plac.start]]; let siedzen = {};
while (q.length) { const [n, x, y] = q.pop(), k = n + x + ',' + y; if (seen.has(k)) continue; seen.add(k); const p = POKOJE[n], d = p.przejscia[x + ',' + y];
  const o = p.odjazdy?.find(o => x >= o.strefa[0] && y >= o.strefa[1] && x < o.strefa[0] + o.strefa[2] && y < o.strefa[1] + o.strefa[3]); if (o) q.push(POKOJE[o.trasa].podroz.cel.slice(0, 3));
  if (!wolne(p, x, y)) throw new Error('zablokowane ' + k);
  if (d) { if (POKOJE[d.pokoj].przejscia[d.x + ',' + d.y]) throw new Error('drzwi w drzwi ' + k); q.push([d.pokoj, d.x, d.y]); continue; }
  for (const [a, b] of RUCH) if (wolne(p, x + a, y + b)) q.push([n, x + a, y + b]); }
for (const [n, p] of Object.entries(POKOJE)) { let s = 0, brak = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (siedzenie(p, x, y) >= 0) { s++; if (!seen.has(n + x + ',' + y)) brak++; }
  if (p.podroz) continue; if (!wolne(p, ...p.start) || !seen.has(n + p.start)) throw new Error('start ' + n); console.log(n, 'siedzeń', s, 'niedostępnych', brak); }

for (const [n, p] of Object.entries(POKOJE)) for (const { trasa } of p.patrole || []) trasa.forEach(([x, y], i) => { const [a, b] = trasa[(i + 1) % trasa.length]; if (a !== x && b !== y) throw new Error('Patrol na ukos: ' + n); for (let X = x, Y = y; X !== a || Y !== b; X += Math.sign(a - x), Y += Math.sign(b - y)) if (!wolne(p, X, Y)) throw new Error(`Patrol wchodzi na przeszkodę: ${n} ${X},${Y}`); });
console.log('Trasy patroli wolne');
const lawy = POKOJE.senat.obiekty.filter(o => o?.o === 'lawa'); if (lawy.length !== 160 || lawy.filter(o => o.k === 1).length !== lawy.filter(o => o.k === 2).length) throw new Error('Senat: ' + lawy.length + ' miejsc'); console.log('Senat: 160 miejsc, układ symetryczny');
const goscie = POKOJE.senat.obiekty.filter((o, i) => o?.o === 'krzeslo' && (i % 49 < 5 || i % 49 > 43)).length; console.log('Balkony:', goscie, 'miejsc');
const T = POKOJE.trybunal, sedz = T.obiekty.filter((o, i) => Math.floor(i / T.w) < 12 && ['krzeslo', 'tron', 'lawa'].includes(o?.o)).length; if (sedz !== 15) throw new Error('Trybunał: ' + sedz + ' miejsc sędziowskich'); console.log('Trybunał: 15 miejsc sędziowskich');
const Kt = POKOJE.katedra, st = Kt.obiekty.filter((o, i) => Math.floor(i / Kt.w) < 12 && o?.o === 'krzeslo').length; if (st !== 12) throw new Error('Katedra: ' + st + ' stalli'); console.log('Katedra: 12 stalli i tron Arcybiskupa');
for (const [n, ile] of [['sadnajwyzszy', 25], ['trybadm', 29]]) { const p = POKOJE[n], l = p.obiekty.filter((o, i) => Math.floor(i / p.w) < 15 && ['krzeslo', 'tron', 'lawa'].includes(o?.o)).length; if (l !== ile) throw new Error(n + ': ' + l + ' miejsc sędziowskich'); console.log(p.nazwa + ':', l, 'miejsc sędziowskich'); }
