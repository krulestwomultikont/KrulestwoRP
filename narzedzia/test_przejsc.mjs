// Gość przechodzi pieszo z placu do katedry i Trybunału i wraca: node narzedzia/test_przejsc.mjs [adres]
import { POKOJE, wolne, RUCH } from '../public/mapy.js';
const w = new WebSocket(process.argv[2] || 'ws://127.0.0.1:8790/ws'), sl = ms => new Promise(r => setTimeout(r, ms)); let ja, n, poz;
w.onmessage = e => { const d = JSON.parse(e.data); if (d.t === 'pokoj') { ja = d.ja; n = d.pokoj; const p = d.postacie.find(p => p.id === ja); poz = [p.x, p.y]; } if (d.t === 'ruch' && d.id === ja) poz = [d.x, d.y]; if (d.t === 'blad') { console.error(d.tresc); process.exit(1); } };
await new Promise(r => w.onopen = r); w.send(JSON.stringify({ t: 'wejdz', imie: 'Gość Próbny' + Date.now() % 1000 })); await sl(500);
async function idz(cel) {
  const p = POKOJE[n], q = [poz], skad = new Map([[poz + '', null]]); let meta;
  while (q.length && !meta) { const [x, y] = q.shift(); RUCH.forEach(([a, b], k) => { const c = [x + a, y + b], d = p.przejscia[c + '']; if (meta || skad.has(c + '') || !wolne(p, ...c) || (d && d.pokoj !== cel)) return; skad.set(c + '', [[x, y], k]); if (d) meta = c; else q.push(c); }); }
  if (!meta) throw new Error(`Brak drogi ${n} → ${cel}`); const kroki = []; for (let c = meta; skad.get(c + ''); c = skad.get(c + '')[0]) kroki.unshift(skad.get(c + '')[1]);
  const z = n; for (const k of kroki) { w.send(JSON.stringify({ t: 'krok', k })); await sl(118); } await sl(300); if (n !== cel) throw new Error(`${z} → ${cel}: postać jest w ${n} ${poz}`); console.log(`OK ${z} → ${cel} (${kroki.length} kroków), stoi na ${poz}`);
}
for (const c of (process.argv[3] || 'katedra,plac,trybunal,plac').split(',')) await idz(c); w.close(); await sl(200); process.exit(0);
