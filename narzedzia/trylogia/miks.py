# Dokłada głosy do muzyki i odgłosów filmu. Użycie: python miks.py <katalog>. Czyta dzwiek.wav i miks.json, zapisuje calosc.wav.
import sys, json, wave, os, time
import numpy as np
K = sys.argv[1]; GL = os.path.join(K, '..', '..', 'Głosy'); SR = 44100
def czytaj(p):
  w = wave.open(p, 'rb'); assert w.getframerate() == SR and w.getsampwidth() == 2, p; x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32).reshape(-1, w.getnchannels()).T / 32768; w.close(); return x
m = czytaj(K + '/dzwiek.wav').copy(); n = m.shape[1]; gl = np.zeros(n, np.float32); L = json.load(open(K + '/miks.json', encoding='utf-8')); mowa = []
for q in L:
  x = czytaj(os.path.join(GL, q['plik']))[0]; x = x[int(q['a'] * SR):int(q['b'] * SR)].copy(); r = min(len(x) // 2, int(.012 * SR)); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
  if q.get('glosn'): x *= np.linspace(*q['glosn'], len(x)) ** 1.5 # kwestia powoli cichnie
  i = int(q['od'] * SR); x = x[:max(0, n - i)]; gl[i:i + len(x)] += x; mowa.append([q['od'], q['od'] + q['mowa']])
# Muzyka cichnie pod mową o 9 dB. Zjazd i powrót trwają po około sekundzie, a w krótkich przerwach między kwestiami muzyka nie podskakuje.
if mowa:
  o = [mowa[0]]
  for a, b in mowa[1:]:
    if a - o[-1][1] < 2.6: o[-1][1] = max(b, o[-1][1])
    else: o.append([a, b])
  t, v = [0.], [0.]
  for a, b in o:
    for q, d in ((a - .8, 0), (a + .1, 1), (b, 1), (b + 1.3, 0)): t.append(max(q, t[-1] + 1e-3)); v.append(d)
  f = np.interp(np.arange(n) / SR, t, v).astype(np.float32); f = f * f * (3 - 2 * f); m *= 10 ** (-9 * f / 20); print('odcinków z mową:', len(o))
y = m + gl * .9; d = np.abs(y); g = d > .8; y[g] = np.sign(y[g]) * (.8 + .17 * np.tanh((d[g] - .8) / .17))
# Gdyby ktoś akurat czytał stary plik, podmiana czeka do dziesięciu sekund.
def podmien():
  for i in range(40):
    try: return os.replace(K + '/calosc.nowa', K + '/calosc.wav')
    except PermissionError:
      if i == 39: raise SystemExit('plik dźwięku jest otwarty w innym programie, proszę go tam zamknąć i spróbować jeszcze raz')
      time.sleep(.25)
w = wave.open(K + '/calosc.nowa', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T * 32767).astype('<i2').tobytes()); w.close(); podmien(); print('kwestii:', len(L), 'przycięte próbki: %.4f%%' % (g.mean() * 100))
