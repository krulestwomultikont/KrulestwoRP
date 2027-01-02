// Podgląd filmu na żywo: node podglad.mjs [--otworz]. Działa tylko na tym komputerze, pod adresem http://127.0.0.1:8791.
import { createServer } from 'node:http'; import { execFile } from 'node:child_process'; import { closeSync, existsSync, openSync, readSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const PORT = 8791, TU = fileURLToPath(new URL('.', import.meta.url)), GL = fileURLToPath(new URL('../../', import.meta.url)), DOCX = [' - nowy'].map(n => `${GL}Scenariusz trylogii Puchacz Potężny${n}.docx`).filter(existsSync), ADRES = `http://127.0.0.1:${PORT}/`;
const kat = cz => { const k = `${GL}Filmy/robocze/${cz}/`; mkdirSync(k, { recursive: true }); return k; }, TYP = { js: 'text/javascript', png: 'image/png', html: 'text/html', json: 'application/json', wav: 'audio/wav' };
const zrodla = () => [TU, GL + 'public/film/'].flatMap(k => readdirSync(k).filter(n => /\.(js|png|html)$/.test(n)).map(n => k + n)).concat(DOCX, [1, 2, 3].flatMap(n => ['glosy.json', 'plan_dzwieku.json'].map(p => `${GL}Filmy/robocze/${n}/${p}`)).filter(existsSync));
const wyslij = (o, kod, typ, tresc) => { o.writeHead(kod, { 'content-type': `${TYP[typ]}; charset=utf-8`, 'cache-control': 'no-store' }); o.end(tresc); };
const teksty = (cz, o) => { const p = kat(cz) + 'podglad_teksty.json'; execFile('python', [TU + 'tekst.py', cz, p], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }, blad => { if (!existsSync(p)) return wyslij(o, 500, 'json', '{}'); wyslij(o, 200, 'json', JSON.stringify({ stare: !!blad, sceny: JSON.parse(readFileSync(p, 'utf8')) })); }); };
// Plik jest czytany porcjami i od razu zamykany. Otwartego pliku Windows nie pozwoliłby podmienić przy wstawianiu nowych głosów.
function plik(z, o, p, typ) {
  if (!existsSync(p)) return wyslij(o, 404, 'json', '{}'); const dl = statSync(p).size, r = /^bytes=(\d+)-(\d*)$/.exec(z.headers.range || ''), g = { 'content-type': TYP[typ] + (typ === 'js' || typ === 'html' ? '; charset=utf-8' : ''), 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
  const a = r ? +r[1] : 0, b = r ? Math.min(r[2] ? +r[2] : dl - 1, dl - 1, a + 2 ** 21 - 1) : dl - 1; if (a > b) { o.writeHead(416, { 'content-range': `bytes */${dl}` }); return o.end(); }
  const d = Buffer.alloc(b - a + 1), f = openSync(p, 'r'); try { readSync(f, d, 0, d.length, a); } finally { closeSync(f); }
  o.writeHead(r ? 206 : 200, { ...g, 'content-length': b - a + 1, ...(r ? { 'content-range': `bytes ${a}-${b}/${dl}` } : {}) }); o.end(d);
}
const serwer = createServer((z, o) => {
  if (z.headers.host !== `127.0.0.1:${PORT}` && z.headers.host !== `localhost:${PORT}`) return wyslij(o, 403, 'json', '{}');
  const u = new URL(z.url, ADRES), cz = /^[123]$/.test(u.searchParams.get('cz')) ? u.searchParams.get('cz') : '1', m = /^\/(narzedzia\/trylogia|public\/film)\/([\w-]+\.(js|png))$/.exec(u.pathname);
  if (u.pathname === '/') return plik(z, o, TU + 'podglad.html', 'html'); if (m) return plik(z, o, `${GL}${m[1]}/${m[2]}`, m[3]);
  if (u.pathname === '/teksty') return teksty(cz, o); if (u.pathname === '/dzwiek') return plik(z, o, kat(cz) + (existsSync(kat(cz) + 'calosc.wav') ? 'calosc.wav' : 'dzwiek.wav'), 'wav'); if (u.pathname === '/plan') return plik(z, o, kat(cz) + 'plan_dzwieku.json', 'json');
  if (u.pathname === '/glosy') return existsSync(kat(cz) + 'glosy.json') ? plik(z, o, kat(cz) + 'glosy.json', 'json') : wyslij(o, 200, 'json', '[]');
  if (u.pathname === '/wersja') return wyslij(o, 200, 'json', JSON.stringify({ w: Math.max(...zrodla().map(p => statSync(p).mtimeMs)), czesci: [1, 2, 3].filter(n => existsSync(`${TU}czesc${n}.js`)) }));
  wyslij(o, 404, 'json', '{}');
});
const otworz = () => process.argv.includes('--otworz') && execFile('cmd', ['/c', 'start', '', ADRES]);
serwer.on('error', e => { if (e.code === 'EADDRINUSE') { console.log('Podgląd już działa:', ADRES); otworz(); } else throw e; });
serwer.listen(PORT, '127.0.0.1', () => { console.log(`Podgląd filmu: ${ADRES}\nŻeby go wyłączyć, wystarczy zamknąć to okno.`); otworz(); });
