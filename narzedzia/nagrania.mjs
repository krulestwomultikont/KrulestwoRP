// Wkłada nagrania z public/muzyka/ oraz lokalne wersje dźwięku filmu do lokalnej pamięci serwera. Nic nie trafia do sieci.
// Użycie: npm run nagrania [folder stanu]
import { readdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const stan = process.argv[2] ? ['--persist-to', process.argv[2]] : [];
const pliki = ['public/muzyka', 'public/film'].flatMap(k => readdirSync(k).filter(f => k.endsWith('muzyka') ? /\.(mp3|ogg|m4a|wav)$/.test(f) : /-lokalna\.mp3$/.test(f)).map(f => `${k}/${f}`));
for (const p of pliki) { execFileSync(process.execPath, ['../KoronaLegal/node_modules/wrangler/bin/wrangler.js', 'kv', 'key', 'put', p.slice('public/'.length), '--path', p, '--binding', 'NAGRANIA', '--local', '--config', 'wrangler.lokalny.jsonc', ...stan], { stdio: ['ignore', 'ignore', 'inherit'] }); console.log('wstawiono', p); }
