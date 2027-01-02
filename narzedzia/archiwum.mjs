// Archiwum transmisji TVKorona: osobna strona zbudowana z plików silnika. W sieci podaje ją worker z archiwum-tv/wrangler.jsonc.
//   node narzedzia/archiwum.mjs              buduje stronę w katalogu archiwum-tv/strona
//   node narzedzia/archiwum.mjs --podglad [--otworz]   buduje i pokazuje pod adresem http://127.0.0.1:8794, dopóki okno jest otwarte
//   node narzedzia/archiwum.mjs --osoby=ws://127.0.0.1:8790/ws   najpierw zapisuje aktualny wygląd osób z działającego symulatora
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'; import { createServer } from 'node:http'; import { execFile } from 'node:child_process'; import { dirname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const K = fileURLToPath(new URL('../', import.meta.url)), A = join(K, 'archiwum-tv'), D = join(A, 'strona'), P = join(K, 'public'), opcja = n => process.argv.find(a => a.startsWith('--' + n + '='))?.slice(n.length + 3);
const { imionaObrad, ZAPAS } = await import('../public/obrady.js'), { WYWIADY } = await import('../public/ramowka.js'), potrzebni = [...new Set([...imionaObrad, ...WYWIADY.map(w => w.gosc)])];
if (opcja('osoby')) {
  const w = new WebSocket(opcja('osoby')), o = { ...ZAPAS }; await new Promise((r, x) => { w.onerror = x; setTimeout(x, 15000, new Error('Symulator nie odpowiada')); w.onopen = () => w.send(JSON.stringify({ t: 'wejdz', imie: 'Archiwista', wyglad: {} }));
    w.onmessage = e => { const d = JSON.parse(e.data); if (d.t === 'blad') x(new Error(d.tresc)); if (d.t === 'pokoj') { Object.assign(o, d.goscieTv); w.send(JSON.stringify({ t: 'obsadaTv' })); } if (d.t === 'obsadaTv') { for (const [n, v] of Object.entries(d.obsada)) o[n] = { ...v, ...o[n], wyglad: v.wyglad }; r(); } }; });
  w.close(); writeFileSync(join(A, 'osoby.json'), JSON.stringify(Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b, 'pl'))), null, 1)); console.log('Zapisano wygląd osób:', Object.keys(o).length);
}
const osoby = JSON.parse(readFileSync(join(A, 'osoby.json'), 'utf8')), brak = potrzebni.filter(n => !osoby[n] && !WYWIADY.some(w => w.gosc === n && w.osoba)); if (brak.length) console.log('Bez wyglądu (nie będzie ich widać):', brak.join(', '));
// Do strony trafiają tylko moduły, których archiwum naprawdę używa.
rmSync(D, { recursive: true, force: true }); mkdirSync(join(D, 'silnik'), { recursive: true }); mkdirSync(join(D, 'herby'));
const pliki = new Set(), dodaj = p => { if (pliki.has(p)) return; pliki.add(p); const s = readFileSync(p, 'utf8'); for (const [, i] of s.matchAll(/(?:from\s*|import\s*\(?\s*)'(\.[^']+\.js)'/g)) dodaj(normalize(join(dirname(p), i))); };
dodaj(join(A, 'archiwum.js')); for (const p of pliki) if (p.startsWith(P)) { const c = join(D, 'silnik', p.slice(P.length)); mkdirSync(dirname(c), { recursive: true }); copyFileSync(p, c); }
writeFileSync(join(D, 'archiwum.js'), readFileSync(join(A, 'archiwum.js'), 'utf8').replaceAll("'../public/", "'./silnik/")); for (const n of ['index.html', 'start.js', 'archiwum.css', 'osoby.json', '_headers']) copyFileSync(join(A, n), join(D, n));
copyFileSync(join(P, 'favicon.png'), join(D, 'favicon.png')); for (const n of ['korona', 'binturong', 'kirin', 'kwiatosmok', 'sowa', 'sum', 'swinka', 'zaba', 'soplicowo']) copyFileSync(join(P, 'herby', n + '.png'), join(D, 'herby', n + '.png')); writeFileSync(join(D, '.nojekyll'), '');
console.log('Strona gotowa: archiwum-tv/strona, modułów silnika:', pliki.size - 1);
if (process.argv.includes('--podglad')) {
  const TYP = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', png: 'image/png' };
  const ADRES = 'http://127.0.0.1:8794/', otworz = () => process.argv.includes('--otworz') && execFile('cmd', ['/c', 'start', '', ADRES]);
  const serwer = createServer((z, o) => { const p = normalize(join(D, decodeURIComponent(new URL(z.url, 'http://x').pathname).replace(/\/$/, '/index.html'))); if (!p.startsWith(D) || !existsSync(p) || statSync(p).isDirectory()) { o.writeHead(404); return o.end(); } o.writeHead(200, { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); o.end(readFileSync(p)); });
  serwer.on('error', e => { if (e.code !== 'EADDRINUSE') throw e; console.log('Podgląd już działa:', ADRES); otworz(); }); serwer.listen(8794, '127.0.0.1', () => { console.log(`Podgląd: ${ADRES}\nZostaw to okno otwarte. Zamknięcie okna wyłącza podgląd.`); otworz(); });
}
