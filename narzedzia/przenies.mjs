// Przenosi postacie z serwera lokalnego na inny: miejsca, wygląd, tytuły i uprawnienia.
// node narzedzia/przenies.mjs wss://adres/ws   Postaci, które już tam są, nie zmienia; z opcją --porownaj tylko sprawdza różnice.
import { readFileSync } from 'node:fs';
const H = process.env.HASLO || readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8').match(/HASLO_ADMINA=(.*)/)[1].trim(), cel = process.argv[2], sl = ms => new Promise(r => setTimeout(r, ms));
if (!/^wss?:/.test(cel || '')) throw new Error('Podaj adres docelowy, np. wss://adres/ws');
async function wejdz(adres) {
  const w = new WebSocket(adres), m = []; w.onmessage = e => m.push(JSON.parse(e.data)); await new Promise((r, x) => { w.onopen = r; w.onerror = () => x(new Error('Brak połączenia: ' + adres)); });
  const s = o => w.send(JSON.stringify(o)), czekaj = async (od, f) => { for (let i = 0; i < 250; i++) { const x = m.slice(od).find(f); if (x) return x; await sl(40); } throw new Error('Serwer nie odpowiedział: ' + adres); };
  s({ t: 'wejdz', haslo: H }); const l = await czekaj(0, x => x.t === 'lista' || x.t === 'blad'); if (l.t === 'blad') throw new Error(l.tresc);
  return { w, m, s, czekaj, postacie: l.postacie.filter(p => !p.gosc) };
}
const A = await wejdz('ws://127.0.0.1:8790/ws'); A.w.close(); let B = await wejdz(cel), n = 0;
if (!process.argv.includes('--porownaj')) for (const p of A.postacie) {
  if (B.postacie.some(q => q.imie === p.imie)) continue;
  const od = B.m.length; B.s({ t: 'admin', a: 'zapisz', imie: p.imie, tytuly: p.tytuly, wyglad: p.wyglad, role: p.role });
  const z = await B.czekaj(od, v => v.t === 'zapisano' || v.t === 'blad'); if (z.t === 'blad') { console.log(p.imie + ': ' + z.tresc); continue; }
  B.s({ t: 'admin', a: 'postaw', id: z.id, pokoj: p.pokoj, x: p.x, y: p.y, k: p.k }); if (!p.wystawiona) B.s({ t: 'admin', a: 'wystaw', id: z.id }); n++; await sl(150);
}
await sl(600); B.w.close(); B = await wejdz(cel);
const POLA = ['tytul', 'tytuly', 'wyglad', 'role', 'pokoj', 'x', 'y', 'k', 'wystawiona'], por = v => JSON.stringify(v && typeof v === 'object' && !Array.isArray(v) ? Object.entries(v).sort() : v), roznice = A.postacie.flatMap(p => { const q = B.postacie.find(q => q.imie === p.imie); return q ? POLA.filter(k => por(p[k]) !== por(q[k])).map(k => `${p.imie}: ${k}`) : [p.imie + ': brak']; });
console.log(`Dodano ${n}. Tu ${A.postacie.length}, tam ${B.postacie.length} postaci. Różnice: ${roznice.length}`, roznice.slice(0, 10)); process.exit(0);
