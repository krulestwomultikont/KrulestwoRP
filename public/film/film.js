// Kopia z narzedzia/trylogia, tworzy ją kino.mjs. Zmiany trzeba robić w oryginale.
// Silnik filmu ze statycznych ujęć: oś czasu, rysowanie klatek, kamera i napisy. Działa tak samo w Node (render) i w przeglądarce (podgląd).
import { W, H, klatka, czysto, obrobka, rozmyj, gladko, los, linia, kropka, alfa } from './plotno.js'; import { portret } from './aktorzy.js'; import './postacie.js'; import { ustawZegar } from './tla1.js';
// czesc: moduł z listą scen, tx: kwestie ze scenariusza, glosy: nagrane kwestie (Filmy/robocze/<część>/glosy.json ze Studia głosów).
export function film({ SCENY, TYTUL, PODTYTUL }, tx, glosy = []) {
  const FPS = 24, GL = new Map(glosy.map(g => [`${g.kto}|${+g.narr}|${g.t}`, g]));
  // e: głośność głosu, 24 znaki na sekundę. Długą kwestię rozciętą na dwa obrazy dzieli najcichsze miejsce blisko granicy zdań.
  const sila = (g, s) => parseInt(g.e[Math.floor(s * 24)] || '0', 36) / 35, tnij = (g, a, b, f) => { const c = a + (b - a) * f, ok = Math.min(1.8, (b - a) * .3); let naj = c, wyn = 1e9; for (let s = Math.max(a + .5, c - ok); s < Math.min(b - .5, c + ok); s += 1 / 24) { let w = 0; for (let j = -4; j <= 4; j++) w += sila(g, s + j / 24); w += Math.abs(s - c) * .35; if (w < wyn) { wyn = w; naj = s; } } return naj; };
  // Oś czasu. Sceny dzieli łagodne ściemnienie, sekunda czerni i rozjaśnienie. Kolejne kwestie tej samej osoby to jedno ciągłe ujęcie.
  const kl = s => Math.round(s * FPS) / FPS, pl = [], ROZ = .8, OTW = 1; let t = 0;
  // zdania: ujęcie bierze tyle pierwszych zdań kwestii, a dalszy: resztę tej samej kwestii. przed: sekundy obrazu, zanim zaczną się słowa.
  const zdania = x => x.split(/(?<=[.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„])/); SCENY.forEach((s, i) => { let reszta = null;
    const k = [...tx[i].k]; s.od = t; s.nr = tx[i].nr; const kroki = [...(i ? [{ dl: 1, czarne: 1 }] : []), ...s.kroki];
    kroki.forEach((q, j) => {
      let w = q.kw ? q.dalszy ? reszta : { ...k[0], g: GL.get(`${k[0]?.kto}|${+!!k[0]?.narr}|${k[0]?.t}`) } : null; if (q.kw && !q.dalszy) { if (!k.length) throw Error('za mało kwestii w scenie ' + (i + 1)); k.shift(); if (w.g) { w.a = 0; w.b = w.g.mowa; } } if (q.dalszy) { reszta = null; if (!w) return; } if (w && q.zdania) { const z = zdania(w.t), pierw = z.slice(0, q.zdania).join(' '), c = w.g && z.length > q.zdania ? tnij(w.g, w.a, w.b, pierw.length / w.t.length) : w.b; reszta = z.length > q.zdania ? { ...w, t: z.slice(q.zdania).join(' '), a: c } : null; w = { ...w, t: pierw, b: c }; }
        // Z głosem ujęcie trwa tyle, ile mowa i krótki oddech, ale zawsze dość długo, żeby zdążyć przeczytać napis.
        const ost = j === kroki.length - 1, pop = pl.at(-1), wst = !w?.g ? 0 : q.przed ? .05 : !pop || pop.czarne ? .8 : w.narr ? .45 : .3, nap = !w ? 0 : w.g ? Math.max(1.8, wst + w.b - w.a + (w.narr ? .6 : .45), w.t.length / 20 + .5) : Math.max(2.3, w.t.length / 15.5 + 1.25), dl = Math.round(((w ? Math.max((q.przed || 0) + (w.g ? Math.max(q.dlk || 0, nap) : q.dlk || nap), q.min || 0) : q.dl) + (ost && w ? ROZ + .3 : 0)) * FPS) / FPS, p = { ...q, s, i, w, nap, od: t, dl, nr: pl.length, lok: j, gs: (q.przed || 0) + wst }; if (typeof p.dz === 'function') p.dz = p.dz(dl); if (w) p.dz = (p.dz || []).filter(([s]) => s < dl - .2);
      if (!q.czarne) { if (ost) p.wyjscie = p.wyjscie ?? ROZ; if (pop?.czarne || !pop) p.wejscie = p.wejscie ?? (pop ? q.cios || q.smuga ? .2 : OTW : 0); }
      p.mix = p.czarne || p.bezmix || !pop || pop.czarne || pop.i !== i || pop.wyjscie ? 0 : q.mix ?? (q.smuga ? (pop.smuga || pop.cios ? 0 : .25) : q.cios && pop.smuga ? 0 : .6);
      const twarz = z => z && z.w && !z.w.narr && !z.r; p.g = twarz(p) && twarz(pop) && pop.i === i && pop.w.kto === w.kto ? pop.g : q.ciag ? pop.g : p.nr; if (p.g !== p.nr) p.mix = 0; pl.push(p); t = kl(t + dl);
    }); s.dl = kl(t - s.od); if (k.length || reszta) throw Error(`scena ${i + 1}: nieużyte kwestie ${k.length}`);
  });
  for (const p of pl) { p.gu = kl(p.od - pl[p.g].od); p.gdl = kl(pl.filter(z => z.g === p.g).reduce((a, z) => a + z.dl, 0)); }
  const chw = p => kl(p.od - p.s.od), usta = (u, p) => p.w?.niemy ? 0 : p.w?.g && !p.w.narr ? (s => s < p.w.a || s >= p.w.b ? 0 : Math.max(0, Math.min(1, (sila(p.w.g, Math.floor(s * 12) / 12) - .22) * 1.9)))(u - p.gs + p.w.a) : p.w && !p.w.narr && u > .15 && u < (p.nap || p.dl) - .9 ? .12 + .88 * los(Math.floor(u * 8), chw(p)) : 0, mrug = (t, z) => { const f = (t * .3 + los(z)) % 1; return f > .96 ? 1 : 0; };
  const pam = new Map(), nieruch = (klucz, f) => { const z = pam.get(klucz); if (z) { czysto(); klatka.set(z); return; } czysto(); f(); pam.set(klucz, klatka.slice()); if (pam.size > 12) pam.delete(pam.keys().next().value); };
  // Tło za rozmówcą przesuwa się i zbliża niezależnie od postaci (przeliczane płynnie, z ułamkami piksela).
  function tloRuch(z, dx, dy = 0) {
    const s = klatka.slice(), B = 0xff00ff;
    for (let y = 0; y < H; y++) { const v = Math.max(0, Math.min(H - 1.01, H / 2 + (y - H / 2) / z + dy)), y0 = v | 0, fy = ((v - y0) * 256) | 0; for (let x = 0; x < W; x++) { const h = Math.max(0, Math.min(W - 1.01, W / 2 + (x - W / 2) / z + dx)), x0 = h | 0, fx = ((h - x0) * 256) | 0, i = y0 * W + x0, a = s[i], b = s[i + 1], c = s[i + W], d = s[i + W + 1], wa = ((256 - fx) * (256 - fy)) >> 8, wb = (fx * (256 - fy)) >> 8, wc = ((256 - fx) * fy) >> 8, wd = 256 - wa - wb - wc;
      const rb = (((a & B) * wa + (b & B) * wb + (c & B) * wc + (d & B) * wd) / 256) & B, g = (((a >> 8 & 255) * wa + (b >> 8 & 255) * wb + (c >> 8 & 255) * wc + (d >> 8 & 255) * wd) >> 8) & 255; klatka[y * W + x] = (0xff000000 | rb | g << 8) >>> 0; } }
  }
  // Kamera: powolne zbliżenie albo oddalenie z lekkim przesunięciem, przy uderzeniu krótki wstrząs. [zbliżenie, x, y]
  function kamera(nr, u) {
    const p = pl[nr], f = (u + p.gu) / p.gdl, e = f * f * (3 - 2 * f) * .35 + f * .65, sz = Math.min(.1, .028 + p.gdl * .006), kier = pl[p.g].lok % 2 ? 1 : -1, oddal = p.cios || (!p.w && p.lok % 3 === 0);
    if (p.czarne || p.logo || p.zf) return [1, 0, 0]; if (p.stoi) return [1.012 + .018 * f, 0, 0]; const z = 1.012 + sz * (oddal ? 1 - e : e), luz = W / 2 * (1 - 1 / z), ws = p.cios ? Math.max(0, 1 - u / .4) * 3.2 : 0, rozm = p.w && !p.r;
    return [z + ws * .006, (rozm ? 0 : kier * (e - .5) * luz * 1.1) + Math.sin(u * 71) * ws, Math.cos(u * 57) * ws * .6];
  }
  // Drobiny w powietrzu: iskry, deszcz albo pył, zależnie od miejsca.
  const DROB = { lista: 'pyl', upadek: 'iskry', ogien: 'iskry', forum: 'iskry', strix: 'iskry', wygnancy: 'deszcz', schody: 'deszcz', most: 'pyl', rada: 'pyl', wymarsz: 'pyl', noc: 'pyl', lampy: 'pyl', tortury: 'pyl', odbicie: 'pyl', zar: 'pyl', rozkaz: 'pyl', zerwany: 'iskry', swiatlo: 'pyl', napisy: 'pyl', wedrowiec: 0, dolina2: 'pyl', walkad: 'pyl', tygrys: 'pyl', ognisko: 'iskry', zegurani: 'pyl', artrup: 'pyl', doradca: 'pyl', mury: 'iskry', brama2: 'iskry', naratus: 'pyl', arka2: 'iskry', powrot: 'iskry', nowyswiat: 'pyl', napisy2: 'pyl', noc3: 'iskry', przysiega: 'pyl', oaza3: 'pyl', wiezien: 'pyl', walka3: 'iskry', imie: 'pyl', zar3: 'pyl', brat: 'pyl', planeta: 'pyl', danina: 'iskry', narada: 'pyl', przedszturm: 'pyl', szturm3: 'iskry', glosowanie: 'pyl', hala: 'pyl', cesarz: 'iskry', iskra: 'pyl', powrot3: 'pyl', dom: 'pyl', strix3: 'iskry' };
  function drobiny(co, t) {
    if (co === 'deszcz') for (let i = 0; i < 70; i++) { const v = 330 + los(i, 1) * 160, y = (los(i, 2) * 300 + t * v) % 300 - 20, x = (los(i, 3) * 700 - y * .2 + 60) % 700; linia(x, y, x - 2.4, y + 10, 1, 0x8a8cb4); }
    else for (let i = 0; i < (co === 'iskry' ? 30 : 26); i++) { const is = co === 'iskry', v = is ? 16 + los(i, 1) * 26 : 3 + los(i, 1) * 6, y = 268 - (los(i, 2) * 268 + t * v) % 268, x = (los(i, 3) * 640 + Math.sin(t * .7 + i) * 9 + t * (is ? 5 : 8)) % 640, j = .5 + .5 * Math.sin(t * 2 + i * 1.7); alfa(is ? j : j * .5); kropka(x, y, is ? (i % 3 ? 0xff9a40 : 0xffd880) : 0xd8ccb8, i % 5 ? 1 : 2); } alfa(1);
  }
  function rysuj(nr, u) {
    ustawZegar(chw(pl[nr]) + u);
    const p = pl[nr], s = p.s, f01 = Math.min(1, u / p.dl), px = typeof p.px === 'function' ? p.px(u, p.dl) : p.px; if (p.czarne) { czysto(); klatka.fill(0xff000000); return; } const m = usta(u, p), tlo = p.tlo || s.tlo;
    if (p.w && !p.w.narr && (!p.r)) {
      const os = p.os || s.os, [st, kto, px0] = os[p.w.kto]; nieruch(`r${p.i}${p.kl || ''}`, () => { tlo(); rozmyj(5); }); const fg = (u + p.gu) / p.gdl, fu = (fg - .5) * st; tloRuch(1.1 + fg * .05, fu * -22, 0);
      const inny = Object.entries(os).find(([n, o]) => n !== p.w.kto && o[0] !== st && pl.slice(Math.max(0, p.g - 4), p.g).some(z => z.i === p.i && z.w?.kto === n)) || null, x = st < 0 ? 246 : W - 246;
      if (inny) portret(inny[1][1], (inny[1][0] < 0 ? 40 : W - 40) - fu * 12, 184, 185, inny[1][2] || {}, { kier: inny[1][0] < 0 ? 1 : -1, sw: { sylw: 0x07060c, kont: 0x3a3440, obrys: -1 } });
      portret(kto, x, 127 + m * 1.4, 141, { u: m, m: mrug(chw(p) + u, pl[p.g].lok), ...px0, ...px }, { kier: st < 0 ? 1 : -1, zSw: st < 0 ? 1 : -1, sw: s.sw });
    } else { if (p.zywe) { czysto(); tlo(u); } else nieruch(`${p.i}:${p.roz ? 'r' : ''}${p.tlo || p.roz ? (p.roz ? p.kl || '' : 'u' + nr) : 't'}`, () => { tlo(); if (p.roz) rozmyj(5); }); if (p.roz) tloRuch(1.08 + u / p.dl * .05, (u / p.dl - .5) * 20); p.r?.(u, m, f01); }
    if (DROB[s.muz] && !p.zywe) drobiny(DROB[s.muz], chw(p) + u);
    const wyj = p.wyjscie ? gladko((u - p.dl + p.wyjscie) / (p.wyjscie - .08)) : 0, wej = p.wejscie ? 1 - gladko(u / p.wejscie) : 0, bl = (p.blyski || []).reduce((a, b) => u >= b - .06 && u < b + .6 ? Math.max(a, u < b ? .6 : .6 * (1 - (u - b) / .6)) : a, 0);
    obrobka({ t: 0, ...(p.ob || {}), ciemno: Math.min(1, Math.max(p.przyc || 0, p.ciemnoF?.(u) || 0, wyj, wej)), blysk: p.cios && nr && pl[nr - 1].smuga ? Math.max(0, (p.bl || .75) * (1 - u / .25)) : bl });
  }
  // Napisy jako lista. Z niej powstaje plik ASS do filmu i podgląd w przeglądarce. Czasy liczone od początku filmu.
  const KOL = { GONIEC: 'C8D0A0', IGNISTRIGON: 'FFB040', PUCHACZ: '9FE0FF', IMPERIUS: 'FFD76A', STRIX: 'FF8A80', ATHAURION: 'FFB070', 'OFICER REPTYLIAN': 'A8E08A', OSSIVAR: 'E0A0F0', KORVAN: 'A8C0F0', SOKRANELL: 'D0D0DC', MIREL: 'E8D0A0', 'CZARNY MAG': 'D0A0FF', TYGRYS: 'FFA94D', HERSZT: 'D8B088', MIRA: 'FFB0C0', ARTRUP: 'FF9A9A', ILVEN: '90D8C8', DEMON: 'FF80D0', 'WŁADCA DEMONÓW': 'FF70A0', NARATUS: 'FFE8A0', 'NAMIESTNIK VHAROK': '70E0B0', BOLSZEWICKI: 'FF7060', DEMOKRATYCZNY: '90B8FF', ARCYMAG: 'C890FF', 'STARY FELORK': 'D8C090', HANNA: 'FFE860', 'ŻOŁNIERZ': 'B8D890', 'DRUGI ŻOŁNIERZ': 'B8D890', 'TRZECI ŻOŁNIERZ': 'B8D890', 'STARA REPTYLIANKA': 'C0D090', POBORCA: 'FF90D0', 'CESARZ SSARKHAN': 'D8C880' }, im = s => s.split(' ').map(x => x[0] + x.slice(1).toLowerCase()).join(' '), napisy = [];
  for (const p of pl) {
    const tyt = (tekst, y, r, k = 0, x = .5, op = .3) => napisy.push({ i: p.i, od: p.od + op, do: p.od + p.dl - .1, tytul: tekst, x, y, r: r * 1.25, kursywa: k });
    if (p.w) napisy.push({ i: p.i, od: p.od + (p.przed || 0) + .05, do: p.od + Math.max((p.przed || 0) + p.nap, p.dlk ? 0 : p.dl - (p.wyjscie || 0)) - .05, kto: im(p.w.kto), kol: KOL[p.w.kto], narr: !!p.w.narr, t: p.napis || p.w.t });
    if (p.tytul) { tyt(TYTUL, .4, 96); tyt(PODTYTUL, .6, 54, 0, .5, .9); } for (const [a, y, r, k, x, op] of p.tyt || []) tyt(a, y, r, k, x, op);
    // Cięcia przekreślające tytuł: [sekunda, x1, y1, x2, y2, grubość, kolor].
    for (const [s, x1, y1, x2, y2, g, kol] of p.kres || []) napisy.push({ i: p.i, od: p.od + s, do: p.od + p.dl - .1, tytul: ' ', kres: [x1, y1, x2, y2, g, kol], x: 0, y: 0, r: 10 });
  }
  // Głosy do wmiksowania: kiedy zaczyna się kwestia i który kawałek pliku brzmi.
  const mowa = pl.filter(p => p.w?.g).map(p => ({ od: kl(p.od + p.gs), plik: p.w.g.plik, id: p.w.g.id, a: +p.w.a.toFixed(3), b: +(p.w.b === p.w.g.mowa ? p.w.g.dl : p.w.b).toFixed(3), mowa: +(p.w.b - p.w.a).toFixed(3), ...(p.glosn ? { glosn: p.glosn } : {}) }));
  const lg = pl.find(p => p.logo), logo = lg && { i: lg.i, nr: lg.nr, od: lg.od + lg.logo[0], do: lg.od + lg.logo[1], wej: 1.6, wyj: ROZ };
  // Obraz w pełnym rozmiarze: kamera działa na punktach powiększonych trzykrotnie, więc ruch jest płynny.
  const WW = 1920, HH = 804, mx = new Int32Array(WW);
  const kadr = (nr, u) => { const [z, dx, dy] = (rysuj(nr, u), kamera(nr, u)), w = new Uint32Array(WW * HH); let pop = -1;
    for (let x = 0; x < WW; x++) mx[x] = Math.max(0, Math.min(W - 1, Math.floor(W / 2 + ((x + .5) / 3 - W / 2) / z + dx)));
    for (let y = 0; y < HH; y++) { const s = Math.max(0, Math.min(H - 1, Math.floor(H / 2 + ((y + .5) / 3 - H / 2) / z + dy))); if (s === pop) w.copyWithin(y * WW, (y - 1) * WW, y * WW); else { const q = s * W, r = y * WW; for (let x = 0; x < WW; x++) w[r + x] = klatka[q + mx[x]]; pop = s; } } return w; };
  const przenik = (nr, u) => { const p = pl[nr]; return p.mix && u < p.mix ? gladko((u + 1 / FPS) / p.mix) : 1; };
  const pelny = (nr, u) => { const w = kadr(nr, u), f = przenik(nr, u); if (f < 1) { const q = kadr(nr - 1, pl[nr - 1].dl + u), A = Math.round(f * 256), B = 256 - A; for (let j = 0; j < w.length; j++) { const x = w[j], y = q[j]; if (x !== y) w[j] = ((((x & 0xff00ff) * A + (y & 0xff00ff) * B) >>> 8) & 0xff00ff | (((x >> 8 & 255) * A + (y >> 8 & 255) * B) & 0xff00) | 0xff000000) >>> 0; } } return w; };
  return { FPS, ROZ, pl, dl: t, sceny: SCENY, napisy, mowa, logo, rysuj, kamera, przenik, pelny, chw };
}
