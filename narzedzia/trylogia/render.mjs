// Film ze statycznych ujęć, liczony scena po scenie. Gotowe sceny zostają w Filmy/robocze/<część>, więc ponownie liczą się tylko zmienione.
// node render.mjs film <część>                     wszystko naraz: teksty, zmienione sceny, dźwięk, gotowy plik
// node render.mjs film <część> --probnie           tylko mówi, co trzeba policzyć
// node render.mjs dzwiek <część>                   sam dźwięk do podglądu, bez renderowania obrazu
// node render.mjs scena <część> <nr>               liczy jedną scenę do osobnego pliku bez dźwięku
// node render.mjs arkusz <część> [sceny]           po jednej klatce z ujęcia, np. arkusz 1 3,7
import { spawn, spawnSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import { readFileSync, writeFileSync, copyFileSync, existsSync, mkdirSync, statSync, renameSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { availableParallelism } from 'node:os';
import { W, H, klatka } from '../../public/film/plotno.js'; import { film } from './film.js';
const TU = fileURLToPath(new URL('.', import.meta.url)), [, , co, CZ = '1', co1, co2] = process.argv, KAT = fileURLToPath(new URL(`../../Filmy/robocze/${CZ}/`, import.meta.url)), TX = KAT + 'teksty.json'; mkdirSync(KAT, { recursive: true });
const NAZWY = { 1: 'Puchacz Potężny 1 - Upadek Strigidaeronu', 2: 'Puchacz Potężny 2 - Nadzieja Zegurani', 3: 'Puchacz Potężny 3 - Sojusz Półbogów' }, CEL = fileURLToPath(new URL('../../Filmy/', import.meta.url)) + NAZWY[CZ] + '.mp4', ILE = Math.max(1, Math.min(6, availableParallelism() - 2));
const uruchom = (prog, arg, o = {}) => new Promise(r => { const p = spawn(prog, arg, { stdio: ['ignore', 'pipe', 'inherit'], env: { ...process.env, PYTHONIOENCODING: 'utf-8' }, ...o }); let w = ''; p.stdout?.on('data', d => { w += d; }); p.on('close', k => r({ k, w })); });
if (['film', 'dzwiek', 'arkusz'].includes(co) || !existsSync(TX)) { const r = await uruchom('python', [TU + 'tekst.py', CZ, TX]); if (r.k) { console.error('Nie udało się odczytać scenariusza.'); process.exit(1); } }
const F = film(await import(`./czesc${CZ}.js`), JSON.parse(readFileSync(TX, 'utf8')), existsSync(KAT + 'glosy.json') ? JSON.parse(readFileSync(KAT + 'glosy.json', 'utf8')) : []), { pl, FPS } = F, bajty = Buffer.from(klatka.buffer), n2 = i => String(i + 1).padStart(2, '0'), ujecia = i => pl.filter(p => p.i === i), czas = s => `${Math.round(s) / 60 | 0}:${String(Math.round(s) % 60).padStart(2, 0)}`;

// Napisy jednej sceny w formacie ASS, z czasem liczonym od jej początku.
function ass(i) {
  const od = F.sceny[i].od, bgr = h => `&H${h.slice(4)}${h.slice(2, 4)}${h.slice(0, 2)}&`, cz = s => { const c = Math.round((s - od) * 100 + 1e-4); return `${c / 360000 | 0}:${String((c / 6000 | 0) % 60).padStart(2, 0)}:${String((c / 100 | 0) % 60).padStart(2, 0)}.${String(c % 100).padStart(2, 0)}`; };
  const E = F.napisy.filter(n => n.i === i).map(n => n.kres ? (([a, b, c, d, g, k]) => { const X1 = 1920 * a, Y1 = 40 + 804 * b, X2 = 1920 * c, Y2 = 40 + 804 * d, l = Math.hypot(X2 - X1, Y2 - Y1), nx = -(Y2 - Y1) / l * g, ny = (X2 - X1) / l * g, r = Math.round; return `Dialogue: 2,${cz(n.od)},${cz(n.do)},Tytul,,0,0,0,,{\\an7\\pos(0,0)\\bord2\\shad0\\c${bgr(k)}\\fad(0,500)\\p1}m ${r(X1)} ${r(Y1)} l ${r((X1 + X2) / 2 + nx)} ${r((Y1 + Y2) / 2 + ny)} ${r(X2)} ${r(Y2)} ${r((X1 + X2) / 2 - nx)} ${r((Y1 + Y2) / 2 - ny)}`; })(n.kres) : n.tytul ? `Dialogue: 1,${cz(n.od)},${cz(n.do)},Tytul,,0,0,0,,{\\an5\\pos(${1920 * n.x | 0},${40 + 804 * n.y | 0})\\fs${n.r}\\fad(500,500)${n.kursywa ? '\\fnGeorgia\\i1\\c&HE8D8C8&' : ''}}${n.tytul}` : `Dialogue: 0,${cz(n.od)},${cz(n.do)},Napis,,0,0,0,,{\\b1\\c${bgr(n.kol)}}${n.kto}:{\\r}${n.narr ? '{\\i1\\c&HC8E4F0&}' : ''} ${n.t}`);
  return `[Script Info]\nScriptType: v4.00+\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Napis,Georgia,46,&H00F4F4F4,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,0,8,150,150,872,238\nStyle: Tytul,Palatino Linotype,60,&H00A8E7FF,&H00FFFFFF,&H00081018,&H80000000,1,0,0,0,100,100,4,0,1,4,3,5,0,0,0,238\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${E.join('\n')}\n`;
}
// Odcisk sceny: układ ujęć, napisy oraz obraz co cztery klatki. Wychwytuje też zmiany w tłach i postaciach wspólnych dla wielu scen.
const WERSJA = 1;
function odcisk(i) {
  const h = createHash('sha1').update(WERSJA + ass(i)); for (const p of ujecia(i)) { h.update(JSON.stringify([p.dl, p.mix])); if (p.czarne) continue; for (let k = p.lok % 4; k < Math.round(p.dl * FPS); k += 4) { F.rysuj(p.nr, k / FPS); h.update(bajty); h.update(F.kamera(p.nr, k / FPS).map(x => x.toFixed(4)).join()); } }
  if (F.logo?.i === i) h.update(readFileSync(TU + 'znak.png')).update(JSON.stringify([F.logo.od, F.logo.do])); return h.digest('hex');
}
async function scena(i, plik) {
  const a = `napisy_${n2(i)}.ass`, lg = F.logo?.i === i ? F.logo : null, od = F.sceny[i].od; writeFileSync(KAT + a, ass(i)); if (lg) copyFileSync(TU + 'znak.png', KAT + 'znak.png');
  const f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1920x804', '-r', FPS, '-i', '-', ...(lg ? ['-loop', '1', '-framerate', FPS, '-t', lg.do - od, '-i', 'znak.png'] : []), '-filter_complex', `[0:v]format=yuv420p,pad=1920:1080:0:40:black[a];${lg ? `[1:v]scale=-1:480:flags=lanczos,format=rgba,fade=t=in:st=${lg.od - od}:d=${lg.wej}:alpha=1,fade=t=out:st=${lg.do - od - lg.wyj}:d=${lg.wyj - .1}:alpha=1[z];[a][z]overlay=(W-w)/2:150:eof_action=pass[b]` : '[a]null[b]'};[b]ass=${a},format=yuv420p[v]`, '-map', '[v]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-tune', 'animation', '-threads', '2', '-f', 'mp4', plik + '.czesc'], { cwd: KAT, stdio: ['pipe', 1, 2] }), kon = new Promise(r => f.on('close', r));
  for (const p of ujecia(i)) for (let k = 0; k < Math.round(p.dl * FPS); k++) { const w = F.pelny(p.nr, k / FPS); if (!f.stdin.write(Buffer.from(w.buffer, w.byteOffset, w.byteLength))) await new Promise(r => f.stdin.once('drain', r)); }
  f.stdin.end(); const k = await kon; if (!k) renameSync(KAT + plik + '.czesc', KAT + plik); return k;
}
// Kolejka: najwyżej ILE procesów naraz, najdłuższe sceny najpierw.
async function kolejka(l, f) { const q = [...l].sort((a, b) => F.sceny[b].dl - F.sceny[a].dl); await Promise.all(Array.from({ length: ILE }, async () => { while (q.length) await f(q.shift()); })); }
const ja = (...a) => uruchom(process.execPath, [fileURLToPath(import.meta.url), ...a.map(String)]);

// Dźwięk zależy tylko od układu ujęć, więc do podglądu można go policzyć bez renderowania obrazu.
const plan = JSON.stringify({ dl: F.dl, sceny: F.sceny.map((s, i) => ({ muz: s.muz, od: s.od, dl: s.dl, petla: s.petla || [], kroki: ujecia(i).filter(p => !p.czarne).map(p => ({ od: p.od, dl: p.dl, kto: p.w && !p.w.narr ? p.w.kto : null, ...(p.cisza ? { cisza: p.cisza } : {}), dz: p.dz || [], petla: p.petla || [] })) })) });
const hd = createHash('sha1').update(plan); for (const f of ['dzwiek.py', '../film/dzwiek.py']) hd.update(readFileSync(TU + f)); const dz = hd.digest('hex'), nowaMuz = spis => spis.dzwiek !== dz || !existsSync(KAT + 'dzwiek.wav');
const mk = createHash('sha1').update(dz + JSON.stringify(F.mowa)).update(readFileSync(TU + 'miks.py')).digest('hex'), nowyDz = spis => nowaMuz(spis) || spis.miks !== mk || !existsSync(KAT + 'calosc.wav');
const SP = KAT + 'spis.json', spis = existsSync(SP) ? JSON.parse(readFileSync(SP, 'utf8')) : { sceny: {} }, zapisz = () => writeFileSync(SP, JSON.stringify(spis));
// Muzyka liczy się długo, ale tylko po zmianie długości ujęć. Samo dołożenie głosów trwa parę sekund.
async function dzwiek() {
  if (nowaMuz(spis)) { writeFileSync(KAT + 'plan.json', plan); const r = await uruchom('python', [TU + 'dzwiek.py', KAT.slice(0, -1)]); if (r.k) return r.k; console.log(r.w.trim()); spis.dzwiek = dz; zapisz(); }
  writeFileSync(KAT + 'miks.json', JSON.stringify(F.mowa)); const r = await uruchom('python', [TU + 'miks.py', KAT.slice(0, -1)]); if (!r.k) { console.log(r.w.trim()); spis.miks = mk; writeFileSync(KAT + 'plan_dzwieku.json', JSON.stringify({ ...JSON.parse(plan), mowa: F.mowa })); zapisz(); } return r.k;
}

if (co === 'odcisk') console.log(odcisk(+co1));
else if (co === 'scena') { const i = +co1 - 1, t0 = Date.now(), k = await scena(i, co2 || `scena_${n2(i)}_proba.mp4`); if (!co2) console.log(`scena ${co1}, ${czas(F.sceny[i].dl)}, policzona w ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(k); }
else if (co === 'dzwiek') { const t0 = Date.now(), k = nowyDz(spis) ? await dzwiek() : 0; console.log(k ? 'Nie udało się policzyć dźwięku.' : `dźwięk gotowy, ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(k); }
else if (co === 'film') {
  const t0 = Date.now(), mija = () => Math.round((Date.now() - t0) / 1000) + ' s', nr = F.sceny.map((_, i) => i), nowe = {};
  await kolejka(nr, async i => { const r = await ja('odcisk', CZ, i); if (r.k) process.exit(1); nowe[i] = r.w.trim(); });
  const zm = nr.filter(i => spis.sceny[i] !== nowe[i] || !existsSync(`${KAT}scena_${n2(i)}.mp4`));
  console.log(`${czas(F.dl)}, ujęć ${pl.length}. Zmienione sceny: ${zm.map(i => i + 1).join(', ') || 'żadna'}. Dźwięk: ${nowyDz(spis) ? 'do przeliczenia' : 'bez zmian'}. Sprawdzone w ${mija()}`); if (co1 === '--probnie') process.exit();
  const liczDz = nowyDz(spis); let zle = 0;
  await Promise.all([(async () => { if (!liczDz) return; if (await dzwiek()) { zle = 1; return; } console.log('dźwięk gotowy,', mija()); })(),
    kolejka(zm, async i => { const r = await ja('scena', CZ, i + 1, `scena_${n2(i)}.mp4`); if (r.k) { zle = 1; return; } spis.sceny[i] = nowe[i]; zapisz(); console.log(`scena ${i + 1} gotowa, ${mija()}`); })]);
  if (zle) { console.error('Część prac się nie udała, film nie został złożony.'); process.exit(1); }
  if (!zm.length && !liczDz && existsSync(CEL) && co1 !== '--zloz') { console.log('Film jest aktualny.'); process.exit(); }
  writeFileSync(KAT + 'lista.txt', nr.map(i => `file 'scena_${n2(i)}.mp4'`).join('\n')); const g = spawnSync('bash', [TU + 'zloz.sh', KAT, KAT + 'film.mp4'], { stdio: 'inherit' }); if (g.status) process.exit(1); copyFileSync(KAT + 'film.mp4', CEL); console.log(`Film złożony: ${statSync(CEL).size / 1e6 | 0} MB, razem ${mija()}`);
} else if (co === 'arkusz') {
  const wyb = pl.flatMap((p, i) => p.czarne || (co1 && !co1.split(',').includes(String(F.sceny[p.i].nr || p.i + 1))) ? [] : (p.stoi || p.zf || p.px?.call || p.dl > 5 && !p.w ? [.15, .4, .65, .88] : [.6]).map(f => [i, f])), K = 4, w = wyb.length, R = Math.ceil(w / K), out = Buffer.alloc(K * W * R * H * 4);
  wyb.forEach(([nr, fr], j) => { F.rysuj(nr, Math.min(pl[nr].dl * fr, pl[nr].dl - .1)); for (let y = 0; y < H; y++) bajty.copy(out, ((Math.floor(j / K) * H + y) * K * W + (j % K) * W) * 4, y * W * 4, (y + 1) * W * 4); });
  const f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${K * W}x${R * H}`, '-i', '-', '-vf', 'scale=iw*0.75:-1', '-frames:v', '1', `${KAT}${co2 || 'arkusz'}.png`], { stdio: ['pipe', 1, 2] }); f.stdin.end(out); f.on('close', () => console.log(w, 'klatek:', KAT + (co2 || 'arkusz') + '.png'));
} else console.log('Użycie: node render.mjs film|dzwiek|scena|arkusz <część> [..]');
