// Tworzy public/baza.json z Bazy Postaci: node Symulator/narzedzia/baza.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { WYGLADY } from './wyglady.mjs';
const katalog = new URL('../', import.meta.url);
const okno = {};
vm.runInNewContext(readFileSync(new URL('../Baza_Postaci/public/data.js', katalog), 'utf8'), { window: okno });
const K = okno.KORONA, lista = K.characters || K.list || K;
const G = [['kwiatosmo', 'kwiatosmok'], ['świn', 'swinka'], ['strigal', 'sowa'], ['sow', 'sowa'], ['sum', 'sum'], ['binturong', 'binturong'], ['żab', 'zaba'], ['kirin', 'kirin'], ['bot', 'bot'], ['ai', 'bot'], ['gryf', 'gryf'], ['felor', 'kot'], ['kot', 'kot']];
const gatunek = t => (G.find(([w]) => t.toLowerCase().split(/[^\p{L}]+/u).some(s => w === 'ai' ? s === w : s.startsWith(w))) || [0, 'czlowiek'])[1];
const wynik = lista.map(p => {
  const f = p.functions.filter(x => x.k !== 'hist' && !/zniesion/i.test(x.o)).map(x => x.o), ma = w => f.some(o => w.test(o));
  // Wszystkie tytuły po kolei: urzędy, miejsce w Senacie (kadencje razem), potem tytuły osobiste.
  const waga = o => /^Senator Izby/.test(o) ? 2 : /^Członek Parlamentu/.test(o) ? 3 : /^Członek/.test(o) ? 1 : 0, kad = f.map(o => o.match(/^Senator Izby Multikont — (\w+) kadencja/)?.[1]).filter(Boolean);
  const urzedy = f.filter(o => !/^Senator Izby Multikont — /.test(o)).map(o => o.replace(' (monarcha)', '')); if (kad.length) urzedy.push(`Senator Izby Multikont (${kad.length > 1 ? 'kadencje ' + kad.slice(0, -1).join(', ') + ' i ' + kad.at(-1) : 'kadencja ' + kad[0]})`);
  urzedy.sort((a, b) => waga(a) - waga(b)); const osobiste = p.titles.filter(t => !urzedy.some(o => o !== t && o.startsWith(t + ' ')));
  const tytuly = [...new Set(ma(/^Krul Multikont/) ? [...osobiste, ...urzedy] : [...urzedy, ...osobiste])], urzad = (tytuly[0] || '').replace(/\s*\(.*?\)/g, '');
  const wyg = p.name.startsWith('Pani co jej') ? { g: 'czlowiek', s: '#f0c8a4', w: '#c4c4cc', f: 'kok', st: 'sweter', u: '#c02a34', d: '#8a1f2a', t: true } : WYGLADY[p.id];
  return { imie: p.name.slice(0, 40), tytul: urzad, tytuly, gatunek: wyg?.g || gatunek(p.type), ...(wyg && { wyglad: wyg }), ...(ma(/^Krul Multikont/) && { krul: 1 }), ...(ma(/^Senator Izby Arystokratów|IV kadencja \(2026\)/) && { senator: 1 }), ...(ma(/^(Wice)?marszałek Izby/i) && { senator: 1 }), ...(ma(/^Marszałek Izby/) && { marszalek: 1 }), ...(ma(/^(Wiceprzewodniczący Rządu|Minister )(?!.*DWZZM)/) && { rzad: 1 }), ...(ma(/^Sędzia Wysokiego Trybunału Koronnego/) && { sedzia: ma(/^Prezes Wysokiego/) ? 1 : ma(/^Wiceprezes Wysokiego/) ? 2 : 3 }), ...(ma(/^(Arcyb|B)iskup /) && { biskup: ma(/^Arcybiskup/) ? 1 : 2 }), ...(/Szef Pałacu Krula/.test(f.join()) && { palac: 1 }) };
});
const nieznane = Object.keys(WYGLADY).filter(i => !lista.some(p => p.id === i)); if (nieznane.length) throw new Error('Nieznane identyfikatory: ' + nieznane);
writeFileSync(new URL('public/baza.json', katalog), JSON.stringify(wynik));
const typy = {}; lista.forEach(p => { const k = p.type + ' → ' + gatunek(p.type); typy[k] = (typy[k] || 0) + 1; });
console.log(lista.length, typy);
