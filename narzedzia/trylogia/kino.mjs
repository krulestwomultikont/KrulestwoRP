// Wstawia trylogię do kina „Korona”: node kino.mjs. Kopiuje silnik, sceny, teksty i dźwięk do public/film. Kino rysuje film na żywo, więc renderowanie wideo nie jest potrzebne.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { film } from './film.js';
const TU = fileURLToPath(new URL('.', import.meta.url)), GL = fileURLToPath(new URL('../../', import.meta.url)), CEL = GL + 'public/film/', json = p => JSON.parse(readFileSync(p, 'utf8'));
const uruchom = (prog, arg) => new Promise((r, z) => { const p = spawn(prog, arg, { stdio: ['ignore', 'pipe', 'pipe'] }); let w = ''; for (const s of [p.stdout, p.stderr]) s.on('data', d => { w += d; }); p.on('close', k => k ? z(Error(w.slice(-400))) : r(w)); });
const NAG = '// Kopia z narzedzia/trylogia, tworzy ją kino.mjs. Zmiany trzeba robić w oryginale.\n';
for (const n of ['film', 'czesc1', 'czesc2', 'czesc3', 'postacie', 'postacie2', 'postacie3', 'tla1', 'tla2', 'tla3']) writeFileSync(`${CEL}${n}.js`, NAG + readFileSync(`${TU}${n}.js`, 'utf8').replaceAll('../../public/film/', './'));
copyFileSync(TU + 'znak.png', CEL + 'znak.png');
const FILMY = await Promise.all([1, 2, 3].map(async cz => {
  const K = `${GL}Filmy/robocze/${cz}/`, m = await import(`./czesc${cz}.js`), tx = json(K + 'teksty.json'), gl = json(K + 'glosy.json').map(({ kto, narr, t, dl, mowa, e }) => ({ kto, narr, t, dl, mowa, e })), F = film(m, tx, gl), plan = json(K + 'plan_dzwieku.json');
  if (Math.abs(plan.dl - F.dl) > .05 || F.pl.some(p => p.w && !p.w.g && !p.w.niemy)) throw Error(`część ${cz}: dźwięk albo głosy są nieaktualne, najpierw trzeba je złożyć w Studiu głosów`);
  writeFileSync(`${CEL}film${cz}.json`, JSON.stringify({ tx, gl }));
  const glos = +/I:\s+(-?[\d.]+) LUFS\s+Threshold/.exec((await uruchom('ffmpeg', ['-nostats', '-i', K + 'calosc.wav', '-af', 'ebur128', '-f', 'null', '-'])).split('Summary')[1])[1];
  await uruchom('ffmpeg', ['-y', '-v', 'error', '-i', K + 'calosc.wav', '-af', `volume=${(-16 - glos).toFixed(2)}dB,alimiter=limit=0.87:level=false`, '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', `${CEL}film${cz}.mp3`]);
  return { tytul: m.PODTYTUL[0] + m.PODTYTUL.slice(1).toLowerCase(), dl: F.dl };
}));
const tyt = ['Upadek Strigidaeronu', 'Nadzieja Zegurani', 'Sojusz Półbogów']; FILMY.forEach((f, i) => { if (f.tytul.toLowerCase() !== tyt[i].toLowerCase()) throw Error('inny podtytuł: ' + f.tytul); f.tytul = tyt[i]; });
writeFileSync(CEL + 'filmy.js', `// Repertuar kina „Korona”: tytuły i długości w sekundach. Plik tworzy narzedzia/trylogia/kino.mjs.\nexport const FILMY = ${JSON.stringify(FILMY)};\n`); console.log(FILMY);
