# Dobór głosów: z dwóch głosów systemowych powstaje kilkanaście ról. Zapisuje kwestie do katalogu roboczego i czasy do public/film/czasy.js.
import json, os, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from xml.sax.saxutils import escape
import numpy as np
TU = os.path.dirname(os.path.abspath(__file__)); GL = os.path.join(TU, '..', '..'); ROB = sys.argv[1]; os.makedirs(ROB, exist_ok=True); SR = 44100
# rola: głos, tempo syntezy, zmiana wysokości razem z barwą (mniej = większa, niższa postać), filtry ffmpeg
ROLE = {
  'P': ('Adam', 1.12, .80, 'bass=g=5:f=140,equalizer=f=2600:t=q:w=1:g=3'),
  'T': ('Adam', 1.14, 1.05, 'equalizer=f=3000:t=q:w=1:g=3'),
  'A': ('Adam', 1.0, .92, 'equalizer=f=250:t=q:w=1:g=2,equalizer=f=4200:t=q:w=1:g=2'),
  'H': ('Adam', 1.12, .95, 'acrusher=bits=9:mix=0.35:mode=log,bass=g=3:f=180'),
  'N': ('Adam', .98, .72, 'bass=g=5:f=110,aecho=0.8:0.7:90|210|370:0.35|0.25|0.18'),
  'D': ('Adam', 1.12, .62, 'acrusher=bits=8:mix=0.5:mode=log,bass=g=7:f=110,tremolo=f=28:d=0.45'),
  'HA': ('Paulina', 1.04, 1.03, 'equalizer=f=3200:t=q:w=1:g=2'),
  'B': ('Adam', 1.1, 1.13, 'equalizer=f=900:t=q:w=1.2:g=5,bass=g=3:f=170'),
  'M': ('Adam', 1.04, .87, 'flanger=delay=4:depth=3:speed=0.4,aecho=0.8:0.6:45|95:0.3|0.2'),
  'M2': ('Adam', 1.08, .97, 'flanger=delay=4:depth=3:speed=0.4,aecho=0.8:0.6:160|330:0.3|0.2'),
  'K': ('Adam', 1.02, .84, 'vibrato=f=9:d=0.25,tremolo=f=62:d=0.85,aecho=0.8:0.6:18|37:0.5|0.35'),
  'S': ('Adam', .98, .74, 'bass=g=5:f=120,aecho=0.8:0.7:180|390|700:0.35|0.25|0.18'),
  'F': ('Adam', .98, 1.2, 'vibrato=f=6.5:d=0.16,highpass=f=150') }
def wymowa(t):
  for a, b in [('Zegurani', 'Zegurani'), ('Strix-aluco', 'Striks aluko'), ('Strix', 'Striks'), ('Krulestwo', 'Królestwo')]: t = t.replace(a, b)
  return t
cz = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {CZESCI} from './public/film/scenariusz.js'; console.log(JSON.stringify(CZESCI))"], cwd=GL, capture_output=True, encoding='utf-8', check=True).stdout)
lista = []
for i, c in enumerate(cz):
  for j, s in enumerate(c['sceny']):
    for k, (kto, tekst, *_) in enumerate(s.get('l', [])):
      g, tempo, *_ = ROLE[kto]; wyk = tekst.count('!') and '+12%' or '+0%'
      lista.append({'plik': os.path.join(ROB, f's_{i}_{j}_{k}.wav'), 'glos': g, 'kto': kto, 'id': (i, j, k), 'ssml': f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pl-PL"><prosody rate="{tempo / ROLE[kto][2] * (1.04 if wyk != "+0%" else 1):.3f}" pitch="{wyk}">{escape(wymowa(tekst))}</prosody></speak>'})
p = os.path.join(ROB, 'lista.json'); json.dump(lista, open(p, 'w', encoding='utf-8'), ensure_ascii=False)
subprocess.run(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', os.path.join(TU, 'glosy.ps1'), p], check=True)
def przerob(q):
  _, _, skala, f = ROLE[q['kto']]; wy = q['plik'].replace('s_', 'g_'); przyc = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse'
  subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', q['plik'], '-af', f'aresample={SR},{przyc},asetrate={SR * skala:.0f},aresample={SR},highpass=f=55,{f},apad=pad_dur=0.05', '-ac', '1', '-ar', str(SR), wy], check=True)
  w = wave.open(wy); d = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; g = np.nonzero(np.abs(d) > .02)[0]; ile = (g[-1] + 1) / SR
  o = np.sqrt(np.convolve(d * d, np.ones(1470) / 1470, 'same'))[::1470]; return q['id'], ile, [int(v) for v in np.clip(o / (o.max() or 1) * 9, 0, 9)][:int(ile * 30) + 1]
with ThreadPoolExecutor(4) as x: wyn = {tuple(a): (b, u) for a, b, u in x.map(przerob, lista)}
wyj = []
for i, c in enumerate(cz):
  t = 0; sc = []
  for j, s in enumerate(c['sceny']):
    x = s.get('w', 0); l = []; mapa = [[0, 0]]
    for a, b, ile in s.get('czas', []): r = mapa[-1][0] + a - mapa[-1][1]; mapa += [[round(r, 3), a], [round(r + ile, 3), b]]
    if len(mapa) > 1: mapa.append([round(mapa[-1][0] + 600, 3), mapa[-1][1] + 600])
    real = lambda c: float(np.interp(c, [m[1] for m in mapa], [m[0] for m in mapa])) if len(mapa) > 1 else c
    for k, (kto, tekst, *r) in enumerate(s.get('l', [])):
      dl, usta = wyn[(i, j, k)]; r = r[0] if r else 0; od = real(r['od']) if isinstance(r, dict) else x + r; l.append([round(float(od), 2), round(float(dl), 2), ''.join(map(str, usta))]); x = od + dl
    dl = max(real(s.get('dl', 0)), x + s.get('po', 0) if l else 0); sc.append({'od': round(t, 2), 'dl': round(float(dl), 2), 'l': l, **({'m': mapa} if len(mapa) > 1 else {})}); t += round(dl, 2)
  wyj.append({'dl': round(t, 2), 'sceny': sc}); print(c['tytul'], f'{t:.0f} s')
  for s, q in zip(c['sceny'], sc): print(f"  {s['id']:14} {q['od']:7.2f} {q['dl']:6.2f}", [a[:2] for a in q['l']])
open(os.path.join(GL, 'public', 'film', 'czasy.js'), 'w', encoding='utf-8', newline='\n').write('// Czasy scen i kwestii: [początek w scenie, długość, otwarcie ust 0-9 trzydzieści razy na sekundę]. m: [sekunda sceny, sekunda choreografii]. Plik tworzy narzedzia/film/glosy.py.\nexport const CZASY = ' + json.dumps(wyj, ensure_ascii=False, separators=(',', ':')) + ';\n')
