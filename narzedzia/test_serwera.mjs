// Tylko do pracy lokalnej: czyści rozmowę na placu i w Senacie. Wymaga działającego "npm run dev". Tworzy postacie testowe i na końcu je usuwa.
import { readFileSync } from 'node:fs';
const H = readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8').match(/HASLO_ADMINA=(.*)/)[1].trim();
const U = process.argv[2] || 'ws://127.0.0.1:8790/ws', sl = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const ok = (w, o) => { if (!w) { console.error('BŁĄD', o); process.exit(1); } n++; };
async function klient() {
  const w = new WebSocket(U), m = []; let zam = null; w.onmessage = e => m.push(JSON.parse(e.data)); w.onclose = e => zam = e.code;
  await new Promise((r, x) => { w.onopen = r; w.onerror = x; });
  return { w, m, s: o => w.send(JSON.stringify(o)), get zam() { return zam; }, ost: t => m.filter(x => x.t === t).at(-1), async czekaj(f) { for (let i = 0; i < 60; i++) { const x = m.findLast(f); if (x) return x; await sl(50); } throw new Error('brak odpowiedzi ' + f); } };
}
const tag = 'Test' + Date.now().toString(36);
const A = await klient(), G = await klient(), B = await klient(), X = await klient();
X.s({ t: 'admin', a: 'zapisz', imie: 'Włamywacz' }); X.s({ t: 'wejdz', haslo: 'zle' }); ok((await X.czekaj(x => x.t === 'blad')).tresc.includes('hasło'), 'złe hasło odrzucone');
A.s({ t: 'wejdz', haslo: H }); ok((await A.czekaj(x => x.t === 'pokoj')).admin, 'wejście administratora');
// Pozostałości po przerwanym teście.
for (const p of (await A.czekaj(x => x.t === 'lista')).postacie.filter(p => /^Test\w+ (Marszalek|Senator)$/.test(p.imie))) A.s({ t: 'admin', a: 'usun', id: p.id });
// Obrady ciągłe na czas testu są wyłączone.
await sl(300); A.s({ t: 'admin', a: 'scena', id: null }); await sl(300); A.s({ t: 'admin', a: 'pokoj', pokoj: 'plac' }); await sl(200);
if (A.ost('pokoj').sesja.otwarta) { A.s({ t: 'prowadz', a: 'koniec' }); A.s({ t: 'prowadz', a: 'zamknij' }); }
await sl(200);
G.s({ t: 'wejdz', imie: tag + ' Gosc', wyglad: { n: 'korona' } }); const g = await G.czekaj(x => x.t === 'pokoj'), gp = g.postacie.find(p => p.id === g.ja);
ok(gp.wyglad.n === 'brak' && gp.gosc, 'gość bez korony');
await A.czekaj(x => x.t === 'postac' && x.p.id === g.ja); ok(true, 'administrator widzi gościa');
G.s({ t: 'admin', a: 'zapisz', imie: 'Fałszywy' }); G.s({ t: 'prowadz', a: 'edykt', tekst: 'fałsz' }); await sl(300);
ok(!A.m.some(x => x.t === 'wiad' && x.m.r === 'edykt') && !A.ost('lista').postacie.some(p => p.imie === 'Fałszywy'), 'gość nie ma uprawnień');
// ruch
const k0 = [gp.x, gp.y]; G.s({ t: 'krok', k: 3 }); const r = await A.czekaj(x => x.t === 'ruch' && x.id === g.ja); ok(r.y === k0[1] - 1, 'ruch widoczny dla innych');
for (let i = 0; i < 60; i++) G.s({ t: 'krok', k: i % 2 ? 0 : 3 }); ok((await G.czekaj(x => x.cofnij)).cofnij, 'zbyt szybki ruch cofnięty');
// postacie administratora
const dodaj = async (imie, o = {}) => { const l = A.m.length; A.s({ t: 'admin', a: 'zapisz', imie, tytul: 'próba', wyglad: {}, ...o }); for (let i = 0; i < 60; i++) { const z = A.m.slice(l).find(x => x.t === 'zapisano'); if (z) return z.id; await sl(50); } throw new Error('nie zapisano ' + (A.ost('blad')?.tresc)); };
const m = await dodaj(tag + ' Marszalek', { role: { marszalek: true, senator: true } }), s1 = await dodaj(tag + ' Senator', { role: { senator: true } });
A.s({ t: 'admin', a: 'steruj', id: m }); await sl(150); A.s({ t: 'mow', tekst: 'Dzień dobry' });
ok((await G.czekaj(x => x.t === 'wiad' && x.m.tekst === 'Dzień dobry')).m.imie === tag + ' Marszalek', 'mowa w imieniu postaci');
A.s({ t: 'admin', a: 'steruj', id: s1 }); await sl(100); A.s({ t: 'mow', tekst: 'Witam', r: 'akcja' }); ok((await G.czekaj(x => x.t === 'wiad' && x.m.tekst === 'Witam')).m.id === s1, 'przełączenie postaci');
// kod gracza
A.s({ t: 'admin', a: 'kod', id: s1 }); const kod = (await A.czekaj(x => x.t === 'lista' && x.postacie.find(p => p.id === s1)?.kod)).postacie.find(p => p.id === s1).kod;
B.s({ t: 'wejdz', kod: kod.toLowerCase() }); ok((await B.czekaj(x => x.t === 'pokoj')).ja === s1, 'wejście kodem');
ok(!JSON.stringify([...G.m, ...B.m]).includes(kod), 'kod nie wycieka do graczy');
// Senat
for (const id of [m, s1, g.ja]) A.s({ t: 'admin', a: 'postaw', id, pokoj: 'senat' }); await B.czekaj(x => x.t === 'pokoj' && x.pokoj === 'senat'); ok(true, 'przeniesienie do Senatu');
A.s({ t: 'admin', a: 'steruj', id: m }); await sl(100); A.s({ t: 'prowadz', a: 'otworz', temat: 'próba' }); A.s({ t: 'prowadz', a: 'glosowanie', temat: 'Ustawa próbna' });
await B.czekaj(x => x.t === 'sesja' && x.sesja.glosowanie?.trwa);
B.s({ t: 'glos', g: 'za' }); G.s({ t: 'glos', g: 'przeciw' }); ok((await G.czekaj(x => x.t === 'blad' && x.tresc.includes('senatorowie'))), 'gość nie głosuje');
A.s({ t: 'admin', a: 'glosy', g: 'wstrzymuje' }); await sl(200); A.s({ t: 'prowadz', a: 'koniec' });
ok((await G.czekaj(x => x.t === 'wiad' && x.m.tekst.startsWith('Wynik'))).m.tekst.match(/za 1, przeciw 0, wstrzymało się [1-9]/), 'wynik głosowania');
G.s({ t: 'kolejka' }); await A.czekaj(x => x.t === 'sesja' && x.kolejki.senat.some(q => q.id === g.ja)); A.s({ t: 'prowadz', a: 'przyjmij', pokoj: 'senat', id: g.ja }); ok((await G.czekaj(x => x.t === 'sesja' && x.sesja.glos?.id === g.ja)), 'udzielenie głosu');
A.s({ t: 'admin', a: 'wycisz', id: g.ja }); await sl(1200); G.s({ t: 'mow', tekst: 'zakazane' }); await G.czekaj(x => x.t === 'blad' && x.tresc.includes('wyciszył')); ok(!B.m.some(x => x.m?.tekst === 'zakazane'), 'wyciszenie');
await sl(700); G.s('x'); G.w.send('{zły json'); G.w.send('null'); G.w.send('[]');
// sprzątanie
A.s({ t: 'prowadz', a: 'zamknij' }); A.s({ t: 'admin', a: 'usun', id: s1 }); A.s({ t: 'admin', a: 'usun', id: m }); G.w.close(); await sl(500);
ok(B.zam === 4002, 'usunięcie rozłącza gracza'); ok(!A.ost('lista').postacie.some(p => p.imie.startsWith(tag)), 'sprzątanie');
for (const pokoj of ['senat', 'tron', 'plac']) { A.s({ t: 'admin', a: 'pokoj', pokoj }); A.s({ t: 'admin', a: 'czysc' }); } await sl(200); A.w.close(); X.w.close(); console.log('OK: ' + n + ' sprawdzeń serwera'); process.exit(0);
