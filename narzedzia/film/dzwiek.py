# Ścieżka dźwiękowa filmu: własna muzyka i odgłosy liczone od zera, do tego nagrane kwestie. Wynik: public/film/czesc1.mp3 i czesc2.mp3.
import json, os, re, subprocess, sys, wave
from functools import lru_cache
import numpy as np
TU = os.path.dirname(os.path.abspath(__file__)); GL = os.path.join(TU, '..', '..'); ROB = sys.argv[1]; SR = 44100; KTORE = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else [0, 1]
R = np.random.default_rng(7); f32 = np.float32
czas = lambda dl: np.arange(int(dl * SR), dtype=f32) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def pasmo(x, lo=0, hi=1e9, zb=.35):
  X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
  if lo: g *= 1 / (1 + (lo / np.maximum(f, 1)) ** (2 / zb))
  if hi < 1e8: g *= 1 / (1 + (f / hi) ** (2 / zb))
  return np.fft.irfft(X * g, len(x)).astype(f32)
szum = lambda dl: R.standard_normal(int(dl * SR)).astype(f32)
def obw(n, a, r, dl=None):
  # Narastanie a, wybrzmienie r na końcu.
  e = np.ones(n, f32); i = min(int(a * SR), n); j = min(int(r * SR), n); e[:i] *= np.linspace(0, 1, i) ** .7; e[n - j:] *= np.linspace(1, 0, j) ** 1.4; return e

# --- Instrumenty ------------------------------------------------------------------
@lru_cache(4000)
def tabela(n, cut, ksz):
  f = hz(n); k = np.arange(1, 513); a = np.where(k * f < 15000, 1. / k, 0) / (1 + (k * f / cut) ** 4) ** .5
  if ksz == 'chor': a *= .15 + np.exp(-((k * f - 700) / 170) ** 2) * 2.2 + np.exp(-((k * f - 1150) / 200) ** 2) * 1.3 + np.exp(-((k * f - 2700) / 350) ** 2) * .5
  if ksz == 'nieparz': a *= np.where(k % 2, 1, .25)
  s = np.zeros(2049, complex); s[k] = a * np.exp(1j * (k * 1.7 % 6.28 if ksz == 'chor' else -np.pi / 2)); t = np.fft.irfft(s, 4096); return (t / (np.abs(t).max() + 1e-9)).astype(f32)
def fala(tab, f, n, wib=0, wt=5.2, faza=None):
  t = np.arange(n) / SR; p = f * t + (wib * f / (2 * np.pi * wt) * np.sin(2 * np.pi * wt * t + (faza or 0)) * np.minimum(1, t * 3) if wib else 0) + (R.random() if faza is None else faza); return tab[(p * 4096).astype(np.int64) & 4095]
def st(*w): return np.stack(w)
def zespol(n, dl, cut, ksz='saw', glosy=5, roz=9, wib=.004, a=.12, r=.25):
  N = int((dl + r) * SR); L = np.zeros((2, N), f32); T = tabela(n, cut, ksz)
  for i in range(glosy):
    d = (i / (glosy - 1) * 2 - 1) if glosy > 1 else 0; x = fala(T, hz(n + d * roz / 100), N, wib, 5 + i * .23, i * 1.3); p = .5 + d * .38; L[0] += x * np.cos(p * np.pi / 2); L[1] += x * np.sin(p * np.pi / 2)
  return L * obw(N, a, r) / glosy ** .6
@lru_cache(1500)
def nutak(co, n, dl): return graj(co, n, dl)
def nuta(co, n, dl): return nutak(co, n, dl) if dl < .7 or co == 'harfa' else graj(co, n, dl)
def graj(co, n, dl):
  if co == 'smyczki': return zespol(n, dl, 2600, a=min(.22, dl * .3), r=.35)
  if co == 'smyczkigora': return zespol(n, dl, 5200, wib=.006, a=min(.15, dl * .3), r=.4)
  if co == 'trem': x = zespol(n, dl, 3400, a=.1, r=.2); return x * (.62 + .38 * np.sign(np.sin(2 * np.pi * 11 * np.arange(x.shape[1]) / SR + 1))).astype(f32)
  if co == 'spic': x = zespol(n, .26, 4200, glosy=4, a=.006, r=.12); return x * np.exp(-np.arange(x.shape[1]) / SR * 9).astype(f32) * 1.5
  if co in ('blacha', 'rog'):
    N = int((dl + .22) * SR); j = 1 if co == 'blacha' else 0; a = zespol(n, dl, 900 if j else 700, glosy=4, roz=7, wib=.002, a=.04, r=.22); b = zespol(n, dl, 4600 if j else 1900, glosy=4, roz=7, wib=.002, a=.05, r=.22); t = np.arange(a.shape[1]) / SR; m = (np.minimum(1, t / .09) * (.55 + .45 * np.exp(-t * 1.6))).astype(f32); return a * (1 - m * .6) + b * m
  if co == 'chor': return zespol(n, dl, 6000, 'chor', 6, 14, .007, min(.5, dl * .35), .6) * 1.3
  if co == 'flet': x = zespol(n, dl, 2600, 'nieparz', 2, 4, .012, .09, .2); return x + st(*[pasmo(szum(x.shape[1] / SR + .001)[:x.shape[1]], 1500, 5000) * .015] * 2) * obw(x.shape[1], .05, .2)
  if co == 'harfa': N = int(1.8 * SR); t = np.arange(N) / SR; x = sum(np.sin(2 * np.pi * hz(n) * k * t) * np.exp(-t * (2.2 + k * 1.3)) / k ** 1.3 for k in range(1, 7)).astype(f32); return st(x * .8, x * .6) * .8
  if co == 'bas': x = zespol(n, dl, 420, glosy=3, roz=6, wib=0, a=.02, r=.2); N = x.shape[1]; s = np.sin(2 * np.pi * hz(n) * np.arange(N) / SR).astype(f32) * obw(N, .01, .2); return x * .8 + s * .7
  if co == 'synt': N = int((dl + .15) * SR); t = np.arange(N) / SR; f = hz(n); x = np.sin(2 * np.pi * f * t + 2.6 * np.exp(-t * 7) * np.sin(2 * np.pi * f * 3.01 * t)).astype(f32) * np.exp(-t * 4).astype(f32); return st(x, np.roll(x, 260)) * .8
  if co == 'braam': x = sum(zespol(n + d, dl, c, glosy=5, roz=16, wib=0, a=.03, r=.9) * v for d, c, v in [(0, 1500, 1), (12, 2200, .6), (7, 1500, .5), (-12, 500, .9)]); t = np.arange(x.shape[1]) / SR; return np.tanh(x * 1.7 * np.exp(-t * .55).astype(f32)) * .9
def beb(dl, f0, f1, v=1, szumv=.35, k=7): t = czas(dl); f = f1 + (f0 - f1) * np.exp(-t * 22); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * k) + pasmo(szum(dl), 80, 1800) * np.exp(-t * 34) * szumv).astype(f32) * v
@lru_cache(64)
def perk(co, i=0):
  if co == 'taiko': return np.tanh(beb(1.3, 150, 52, 1.5, .8, 4.6))
  if co == 'tom': return np.tanh(beb(.6, 240, 105, 1.1, .5, 8))
  if co == 'stopa': return np.tanh(beb(.45, 190, 46, 1.6, .4, 9))
  if co == 'werbel': t = czas(.3); return (pasmo(szum(.3), 900, 9000) * np.exp(-t * 19) * .8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 24) * .4).astype(f32)
  if co == 'klik': t = czas(.12); return (pasmo(szum(.12), 2500, 8000) * np.exp(-t * 60)).astype(f32) * .9
  if co == 'talerz': t = czas(3.4); return (pasmo(szum(3.4), 3200, 14000) * np.exp(-t * 1.5) * np.minimum(1, t * 400)).astype(f32) * .55
  if co == 'rosnie': t = czas(2.4); return (pasmo(szum(2.4), 1800, 12000) * (t / 2.4) ** 3).astype(f32) * .8
  if co == 'bebenek': return beb(.4, 420, 260, .7, .25, 13)
  if co == 'imp': return np.tanh(beb(3.2, 110, 30, 2, 1.4, 1.6))

# --- Kompozycja ------------------------------------------------------------------
AK = {}
for nazwa, pr in {'C': 0, 'Cs': 1, 'D': 2, 'Es': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'As': 8, 'A': 9, 'B': 10, 'H': 11}.items():
  for rodz, inter in {'': (0, 4, 7), 'm': (0, 3, 7), 's': (0, 5, 7), 'z': (0, 3, 6)}.items(): AK[nazwa + rodz] = [36 + pr + (12 if pr < 0 else 0)] + sorted(48 + (pr + q - 0) % 12 + (12 if (pr + q) % 12 < 2 else 0) for q in inter)
# Tematy: [nuta, ile ćwierćnut]. Bohater: Puchacz. Dom: tęsknota i powrót.
BOHATER = [(62, 1.5), (69, .5), (70, 1), (69, 1), (67, 1.5), (65, .5), (69, 2), (62, 1.5), (69, .5), (74, 1), (72, 1), (70, 1), (67, 1), (69, 2), (74, 1.5), (76, .5), (77, 1), (76, 1), (74, 1.5), (72, .5), (74, 2), (70, 1.5), (69, .5), (67, 1), (70, 1), (69, 1), (64, 1), (62, 2)]
DOM = [(69, 3), (67, 1), (65, 2), (69, 2), (67, 3), (65, 1), (64, 4), (65, 3), (67, 1), (69, 2), (74, 2), (72, 3), (70, 1), (69, 4)]
PUSTYNIA = [(62, 2), (63, 1), (66, 1), (67, 3), (66, .5), (63, .5), (62, 4), (69, 2), (70, .5), (69, .5), (67, 1), (66, 2), (63, 1), (66, 1), (62, 4)]
class Bus:
  def __init__(s, dl): s.b = np.zeros((2, int((dl + 8) * SR)), f32)
  def dodaj(s, x, t, v=1, p=0):
    if x.ndim == 1: x = st(x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)) * 1.2
    elif p: x = st(x[0] * min(1, 1 - p), x[1] * min(1, 1 + p))
    i = int(t * SR); j = max(0, -i); i = max(0, i); n = min(x.shape[1] - j, s.b.shape[1] - i)
    if n > 0: s.b[:, i:i + n] += x[:, j:j + n] * v
def uderz(M, t, v=1, n=26, dl=3, talerz=True):
  M.dodaj(nuta('braam', n, dl), t, .34 * v); M.dodaj(perk('imp'), t, .5 * v)
  if talerz: M.dodaj(perk('talerz'), t, .5 * v)

# --- Partytura ---------------------------------------------------------------------
# Cały film to jeden utwór w d-moll z jednym pulsem (ok. 66 albo dwa razy szybciej). Odcinki stykają się na mocnej części taktu:
# tempo każdego jest dobrane tak, żeby mieścił całkowitą liczbę ćwierćnut, akordy łączą się najbliższymi dźwiękami, a instrumenty wchodzą i cichną płynnie.
F_BOH = [(BOHATER[a:b], ak) for a, b, ak in [(0, 7, 'Dm B Gm Dm'), (7, 14, 'B C Gm A'), (14, 21, 'Dm F C Gm'), (21, 28, 'Gm C A Dm')]]
F_DOM = [(DOM[a:b], ak) for a, b, ak in [(0, 4, 'F F Dm Dm'), (4, 7, 'C C Am Am'), (7, 11, 'B B Dm Dm'), (11, 14, 'F Gm A A')]]
F_PUS = [(PUSTYNIA[a:b], ak) for a, b, ak in [(0, 6, 'D D Gm D'), (6, 11, 'D D D Es'), (11, 15, 'D D D D')]]
F_FAN = [([(74, 1), (69, .5), (74, .5), (78, 4), (81, 2)], 'D D D D')]
# „Międzynarodówka” (muz. Pierre De Geyter, domena publiczna) we własnym opracowaniu: początek zwrotki i cały refren. Nuta 0 to pauza, trzeci element to przedtakt.
F_MIE = [([(70, 1.5), (69, .5), (72, .5), (70, .5), (65, .5), (62, .5), (67, 2), (63, 1), (0, .5), (67, .5)], 'B B Es Es', (65, .5)),
         ([(72, 1.5), (70, .5), (69, .5), (67, .5), (65, .5), (63, .5), (62, 3), (74, .5), (72, .5)], 'F F B B'),
         ([(70, 2), (65, 1.5), (62, .5), (67, 2), (63, 1), (72, .5), (70, .5)], 'B B Es Es'), ([(69, 2), (67, 1.5), (65, .5), (74, 3), (74, 1)], 'F F B B'),
         ([(77, 2), (75, 1), (74, 1), (72, 1.5), (74, .5), (75, 1), (0, .5), (75, .5)], 'B B F F'), ([(74, 2), (72, 2), (70, 4)], 'B F B B')]
class Odc:
  # t: początek w filmie, bpm: tempo w przybliżeniu, ak: akordy po 4 ćwierćnuty, w: warstwy, g: głośność w dB (liczba albo [od, do]), tem: (frazy, które, instrumenty), u: uderzenie na początku, n: narastanie przed nim, d: akord prowadzący dalej.
  def __init__(s, t, bpm, ak, w, g, tem=None, u=0, n=0, d=None): s.t, s.bpm, s.ak, s.w, s.g, s.tem, s.u, s.nar, s.d = t, bpm, ak.split(), w, g if isinstance(g, list) else [g, g], tem, u, n, d
CICHO = dict(pad=.8, harfa=.45, bas=.45); BITWA = dict(ostn=1, basost=.9, taiko=1, akcent=.55, werbel=.4, pad=.6); HEROS = dict(ost=.8, ostn=.7, basost=.9, taiko=1, blacha=.7, chor=.7, pad=.7); GROZA = dict(trem=.7, chor=.6, bas=.6, pad=.5)
BLACHA = [('blacha', 0, 1.1), ('rog', 0, .8), ('smyczkigora', 12, .5)]; WIELKI = [('blacha', 0, .95), ('rog', -12, .8), ('smyczkigora', 12, .6)]
def partytura(m, z, lokalna):
  t, k, L = z['od'], z['od'] + z['dl'], [z['od'] + q[0] for q in z['l']]; kon = L[-1] + z['l'][-1][1] if L else k; O = Odc
  r = lambda c: t + float(np.interp(c, [a[1] for a in z['m']], [a[0] for a in z['m']])) if 'm' in z else t + c
  if m == 'wytwornia': return [O(t, 66, 'Dm A', dict(trem=.6, marsz=.7, bas=.6, pad=.6), [-14, -5]), O(t + 5.2, 100, 'D', dict(blacha=.9, gora=.9, chor=.8, pad=.8, bas=.7), [-1, -7], (F_FAN, [0], [('blacha', 0, .9)]), .8, 1)]
  if m == 'wspomnienie': return [O(t, 72, 'F', dict(pad=.8, harfa=.7, chor=.35, bas=.3), -9, (F_DOM, [0, 1, 2, 3], [('flet', 0, .9)])), O(L[2] - .3, 66, 'Dm B Gm A', dict(GROZA, marsz=.4), [-6, -9], u=.45, n=.5)]
  if m == 'napiecie': return [O(t, 66, 'Dm Gm Dm Es Dm B Gm A', dict(pad=.7, bas=.5, ostn=.3, klik=.35), [-12, -9], d='A')]
  if m == 'walka': return [O(t, 132, 'Dm Dm F C Dm A', BITWA, -1, u=.45, n=.9), O(t + 10.4, 132, 'Dm', HEROS, 0, (F_BOH, [0, 3], BLACHA), 1, .9), O(t + 17.8, 66, 'Dm', dict(pad=.8, bas=.5), -15), O(t + 20.9, 66, 'Dm A', dict(pad=.9, trem=.5, bas=.5), [-5, -10], u=.6, n=.5)]
  if m == 'napiecie2': return [O(t, 66, 'Dm B Gm A Dm F Gm A' if t < 150 else 'B F Gm Dm Es B C A', CICHO, -10, d='C' if t < 150 else 'A')]
  if m == 'tytul': return [O(t, 66, 'B C Dm C', dict(pad=.9, gora=.6, ost=.5, bas=.6, chor=.4, marsz=.4), [-10, -4]), O(t + 9.2, 88, 'Dm', dict(blacha=.9, chor=.9, taiko=.8, gora=.7, ost=.6, bas=.8, pad=.8), [0, -4], (F_BOH, [0], WIELKI), .9, 1, 'A')]
  if m == 'palac': return [O(t, 66, 'Dm Gm B A', dict(CICHO, gora=.2), -10), O(L[2] - .3, 66, 'Dm Es Gm A', dict(GROZA, marsz=.6), -7, u=.25), O(L[3] - .2, 66, 'Gm B F C Gm A', dict(CICHO, gora=.35), -10, d='A'), O(L[6] - 2, 132, 'Dm Es A', dict(GROZA, marsz=.9, ostn=.6), [-10, -3])]
  if m == 'oblezenie': return [O(t, 132, 'Dm Dm Es Dm', dict(ostn=.8, marsz=1, trem=.6, basost=.6, pad=.5), -3, u=.8, n=.9), O(t + 6.9, 132, 'Dm B Es A', dict(BITWA, chor=.5), -1, u=.5), O(t + 12.3, 66, 'B C A', dict(pad=.9, chor=.7, gora=.5, bas=.7, marsz=.7, trem=.5), [-8, -3]), O(t + 18.6, 138, 'Dm', HEROS, 0, (F_BOH, [0, 2, 3], BLACHA), 1.1, 1), O(t + 28.6, 126, 'Dm Es', dict(BITWA, trem=.8, chor=.5), [-3, 0], u=.5), O(t + 32.4, 132, 'Dm Es Gm A Dm', dict(ostn=.8, trem=.7, taiko=.7, basost=.7, pad=.6), [-2, -7], u=1, n=.6, d='C')]
  if m == 'pozegnanie': return [O(t, 66, 'F', dict(pad=.9, gora=.35, harfa=.35, bas=.4), -9, (F_DOM, [0, 1, 2], [('smyczkigora', 0, .8), ('flet', 0, .3)]))]
  if m == 'bostwo': return [O(t, 66, 'Dm B A', dict(trem=.4, pad=.7, chor=.35, bas=.4), -11), O(L[1] - 2.5, 62, 'Dm B Gm Dm F C Gm', dict(chor=.9, pad=.6, bas=.5), -9, u=.3, n=.4, d='C'), O(L[6] - .6, 66, 'F', dict(chor=.8, pad=.8, gora=.5, harfa=.5, bas=.6), -8, (F_DOM, [0, 1], [('rog', 0, .9)])), O(L[8] - .4, 66, 'B C D', dict(chor=1.2, blacha=.7, gora=.8, marsz=.7, pad=.9, bas=.7), [-9, 0])]
  if m == 'arka': return [O(t + 1, 132, 'Dm B Gm C Dm A', dict(HEROS, akcent=.4), [-2, 0], u=.8, n=.8), O(t + 10, 66, 'Dm Es Dm Es', dict(GROZA, marsz=1, ostn=.5), -5, u=1.1, d='A'), O(L[1] - .3, 66, 'B C', dict(pad=.9, chor=.5, trem=.6, bas=.6, gora=.4), [-8, -4]), O(r(22.4), 134, 'Dm', dict(HEROS, akcent=.5), 0, (F_BOH, [0, 1], BLACHA), .6, .8), O(r(29.4), 66, 'Dm', dict(pad=.9, bas=.5), -14, u=.8), O(L[2] - .3, 66, 'B', dict(pad=.9, chor=.8, gora=.6, bas=.6, trem=.4), [-9, -2], (F_DOM, [2], [('rog', 0, .9)]), d='A'), O(r(39.2), 88, 'Dm', dict(chor=1.4, blacha=1, gora=1, taiko=.9, ost=.7, bas=1, pad=1), [1, -4], (F_BOH, [2, 3], WIELKI), 1.3, 1.2)]
  if m == 'swit': return [O(t, 66 if len(L) < 5 else 70, 'F', dict(pad=.9, harfa=.6, gora=.35, chor=.3, bas=.4), -9, (F_DOM, [0, 1, 2, 3], [('rog', 0, .7), ('flet', 0, .5)]), d='A')]
  if m == 'napisy': return [O(t, 96 if z['dl'] < 14 else 112, 'Dm', dict(blacha=.8, chor=.9, taiko=.9, ost=.7, bas=.8, gora=.7, pad=.8), [-2, 0], (F_BOH, [0, 3] if z['dl'] < 14 else [0, 1, 3], WIELKI), .5, .8), O(k - 2.8, 60, 'D', dict(blacha=.9, chor=1.1, gora=1, pad=1, bas=.8), [0, -7], u=.8, n=.7)]
  if m == 'pustynia': return [O(t, 88, 'D', dict(pad=.7, darb=.6, harfa=.3, bas=.35), -9, (F_PUS, [0, 1, 2, 0, 1, 2], [('flet', 0, 1.1)]), d='A')]
  if m == 'noc': return [O(t, 66, 'F', dict(harfa=.7, pad=.8, bas=.3), -11, (F_DOM, [0], [('flet', 0, .9)]), d='C'), O(L[3] - .8, 66, 'Dm', dict(GROZA, marsz=.4), [-10, -3])]
  if m == 'porwanie': return [O(t + 1, 132, 'Dm Es Dm A', dict(synt=.8, ostn=.9, stopa=.7, trem=.6, akcent=.5, basost=.7, pad=.5), -2, u=.9, n=.8), O(t + 10, 132, 'Es Dm Gm A', dict(synt=.6, ostn=.6, stopa=.5, trem=.8, chor=.8, pad=.7, bas=.7), [-2, -5]), O(t + 16, 66, 'Dm A', dict(trem=.7, pad=.8, bas=.6, chor=.3), [-9, -6]), O(t + 20.4, 134, 'Dm', HEROS, 0, (F_BOH, [0, 1], BLACHA), .6, .9), O(t + 27.6, 66, 'Dm Gm C', dict(pad=1, chor=.5, bas=.6, trem=.3), [-4, -9], u=.7)]
  if m == 'tytul2': return [O(t, 100, 'B', dict(pad=.9, taiko=.7, ost=.6, bas=.7, gora=.4), [-8, -2], d='C'), O(t + 2.2, 88, 'Dm', dict(blacha=.9, chor=.9, taiko=.8, ost=.6, bas=.8, darb=.4, gora=.7, pad=.8), [0, -5], (F_BOH, [0], WIELKI), .9, 1, 'A')]
  if m == 'oaza': return [O(t, 78, 'D', dict(darb=.4, pad=.8, harfa=.3, bas=.35), -10, (F_PUS, [0, 1, 0, 2], [('flet', 0, .9)]))]
  if m == 'magowie': return [O(t, 66, 'Dm Es Gm A Dm Es', dict(trem=.5, chor=.7, klik=.25, pad=.6, bas=.6), [-12, -7], d='A')]
  if m == 'walka2':
    a = [O(t + .2, 132, 'Dm Dm Es F Gm A', BITWA, -1, u=1, n=.9), O(t + 11, 66, 'B', dict(pad=.9, trem=.5, bas=.6, marsz=.6, chor=.3), [-10, -4], d='F')]
    if lokalna: return a + [O(t + 17.35, 66, 'B', {}, -60), O(t + 38.4, 66, 'B', dict(pad=.9, bas=.4), -11)]
    return a + [O(t + 17.35, 122, 'B', dict(blacha=.2, basost=.6, marsz=.7, werbel=.45, pad=.35), 1.5, (F_MIE, [0, 1, 2, 3, 4, 5], [('blacha', 0, 2.6), ('rog', -12, 1), ('smyczkigora', 12, 1.3), ('chor', 0, 1.6)]), .5, .8)]
  if m == 'kosmici': return [O(t, 88, 'Dm Es Dm Es Gm Es', dict(synt=.4, trem=.3, stopa=.25, pad=.8, bas=.5), -10, d='A'), O(kon + .2, 132, 'Gm', dict(trem=.7, ostn=.7, taiko=.6, pad=.7, bas=.7), [-8, -3], d='A')]
  if m == 'szturm': return [O(t, 126, 'Dm', dict(ost=.8, basost=.7, taiko=.7, gora=.6, chor=.4, pad=.7), -4, (F_BOH, [0, 1, 3], [('rog', 0, 1), ('smyczkigora', 12, .6)]), .3, .6), O(r(13.2), 120, 'A', dict(trem=.8, taiko=.8, ostn=.8, pad=.8, bas=.8), [-5, 0]), O(r(15.4), 138, 'Dm Dm B C Dm F Gm Es A', dict(BITWA, synt=.6, stopa=.5), -1, u=1.1, n=1), O(r(31.2), 66, 'Es A', dict(GROZA, marsz=.7), [-4, -9], u=.9)]
  if m == 'final': return [O(t, 66, 'Dm Es', dict(GROZA), [-10, -6], d='A'), O(t + 7.6, 134, 'Dm Es Dm A Gm Es A', dict(BITWA, synt=.5, chor=.5), -1, u=1, n=.8), O(t + 20.2, 134, 'Dm', dict(HEROS, gora=.5), 0, (F_BOH, [0, 1, 2], BLACHA)), O(t + 30.9, 66, 'Gm', dict(pad=.9, bas=.5), -14, d='A'), O(t + 34, 66, 'D', dict(pad=1, chor=1, gora=.8, bas=.8, blacha=.5), [0, -6], u=1.4, n=1.2), O(t + 36.7, 138, 'Dm B C A', dict(ostn=.9, taiko=.9, trem=.7, basost=.9, pad=.6), [-4, -1])]
  if m == 'ucieczka': return [O(t, 134, 'B C', dict(ost=.9, basost=.9, taiko=.9, blacha=.8, chor=.7, pad=.7), 0, u=.3, d='A'), O(t + 4.4, 88, 'Dm', dict(chor=1.2, gora=.9, pad=1, blacha=.6, bas=.8, harfa=.4), [0, -8], (F_BOH, [2, 3], [('rog', 0, 1), ('smyczkigora', 12, .7)]), 1.1, 1)]
  if m == 'epilog': return [O(t, 78, 'F', dict(pad=1, gora=.7, chor=.8, harfa=.6, bas=.6), [-8, -4], (F_DOM, [0, 1, 2], [('smyczkigora', 0, .9), ('rog', -12, .7)]), d='A')]
  if m == 'strix': return [O(t, 66, 'Dm Es Dm A Dm Es Gm', dict(chor=.8, marsz=.45, trem=.35, pad=.6, bas=.7), -9, d='A'), O(kon + 1.8, 84, 'Dm', dict(chor=1, blacha=.8, pad=.8, taiko=.8, bas=.9, gora=.6, ost=.5), [-7, 2], (F_BOH, [0, 1], WIELKI), .5, .6)]
def krzywa(n, pkt):
  # Płynna krzywa poziomu: [(sekunda, poziom przed, poziom po, czas przejścia)].
  x, y = [0.], [pkt[0][2]]
  for t, a, b, w in pkt: x += [t - w * .6, t + w * .4]; y += [a, b]
  x = np.maximum.accumulate(np.array(x)); return np.interp(np.arange(n) / SR, x, y).astype(f32)
def orkiestra(odc, dl):
  # Rozkłada odcinki na ćwierćnuty, akordy i nuty, warstwa po warstwie. Zwraca gotową muzykę.
  AKS, MEL = [], []; gl = [50, 57, 65]
  for i, o in enumerate(odc):
    o.k = odc[i + 1].t if i + 1 < len(odc) else dl + 1; c = (o.k - o.t) * o.bpm / 60; n8 = max(8, round(c / 8) * 8); o.n = n8 if o.tem and abs(n8 / c - 1) < .14 else max(2, round(c / 2) * 2); o.b = (o.k - o.t) / o.n; kol = []
    if o.tem:
      fr, kt, ins = o.tem; b = 0
      for q in kt:
        if b + 8 > o.n: break
        MEL.append((o, o.t + b * o.b, fr[q][0], ins)); MEL += [(o, o.t + (b - f[1]) * o.b, [f], ins) for f in fr[q][2:]]; kol += [(b + 2 * j, 2, a) for j, a in enumerate(fr[q][1].split())]; b += 8
    else: b = 0
    j = 0
    while b < o.n: x = min(4, o.n - b); kol.append((b, x, o.d if o.d and b + x >= o.n else o.ak[j % len(o.ak)] if not o.tem else 'Gm' if (o.n - b) > 4 else o.d or 'A')); b += x; j += 1
    for b, x, a in kol:
      if AKS and AKS[-1][3] == a and AKS[-1][5] is o and AKS[-1][1] + x * o.b < 6: AKS[-1][1] += x * o.b; continue
      # Najbliższe położenie akordu względem poprzedniego: głosy ruszają się jak najmniej.
      pc = [p % 12 for p in AK[a][1:]]; from itertools import permutations
      gl = min((list(q) for u in permutations(pc) for q in [[min((48 + v + 12 * e for e in range(3) if 47 <= 48 + v + 12 * e <= 71), key=lambda y: abs(y - g)) for v, g in zip(u, gl)]]), key=lambda q: sum(abs(x - y) for x, y in zip(q, gl)) + (12 if len(set(q)) < 3 else 0) + sum(abs(x - y) for x, y in zip(sorted(q), [52, 58, 65])) * .3); gl = sorted(gl)
      AKS.append([o.t + b * o.b, x * o.b, AK[a][0], a, list(gl), o])
  print('  tempo', ' '.join(f'{o.t:.0f}:{60 / o.b:.0f}/{o.n}' for o in odc))
  N = int((dl + 8) * SR); M = np.zeros((2, N), f32); WAR = sorted({w for o in odc for w in o.w})
  def ciagle(B, co, wybor, v):
    # Głosy trzymane: wspólny dźwięk sąsiednich akordów brzmi dalej bez nowego ataku.
    for g in range(3):
      r = None
      for t, d, bas, a, gl, o in AKS + [[1e9, 0, 0, '', [0] * 3, Odc(0, 1, 'D', {}, 0)]]:
        p = wybor(gl, g) if co in o.w else None
        if r and p == r[2] and abs(r[0] + r[1] - t) < .01 and r[1] + d < 9: r[1] += d; continue
        if r: B.dodaj(nuta(NAZ.get(co, co), r[2], round(r[1] + .18, 2)), r[0] - .05, v)
        r = [t, d, p] if p else None
  NAZ = dict(pad='smyczki', gora='smyczkigora')
  for w in WAR:
    B = Bus(dl)
    if w == 'pad': ciagle(B, w, lambda g, i: g[i], .11)
    elif w == 'gora': ciagle(B, w, lambda g, i: g[i] + 24 if i else None, .05)
    elif w == 'trem': ciagle(B, w, lambda g, i: g[i] + 12, .07)
    elif w == 'chor': ciagle(B, w, lambda g, i: g[i] + 12, .10)
    for t, d, bas, a, gl, o in AKS:
      if w not in o.w: continue
      u = o.b; q = round(d / u); s = (t - o.t) / u; e = lambda z: z < q - .01; szyb = 1 if u < .68 else 2; g = gl
      if w == 'bas': B.dodaj(nuta('bas', bas, round(d, 2)), t, .3)
      if w == 'blacha': [B.dodaj(nuta('blacha', n, round(d * .96, 2)), t, .085) for n in [bas + 12] + g]
      # Figury w szesnastkach grają w wolnym pulsie ósemkami szybszego, więc ruch nie zrywa się między odcinkami.
      z4 = [z / (4 * szyb) for z in range(int(q * 4 * szyb))]; z2 = [z / (2 * szyb) for z in range(int(q * 2 * szyb))]
      for i, z in enumerate(z4):
        x = t + z * u; j = i + int(round(s * 4 * szyb)); mc = j % 4 == 0
        if w == 'ost': B.dodaj(nuta('spic', [g[0], g[1], g[2], g[1], g[0] + 12, g[2], g[1], g[2]][j % 8] + 12, .2), x, .15 * (1.3 if mc else .85), .25)
        if w == 'ostn': B.dodaj(nuta('spic', [bas + 12, bas + 12, g[1], bas + 12][j % 4], .2), x, .19 * (1.35 if mc else .85), -.25)
        if w == 'synt': B.dodaj(nuta('synt', [bas + 24, g[1] + 12, bas + 36, g[2] + 12, g[0] + 24, bas + 24][j % 6], .2), x, .12, .5 * np.sin(j))
        if w == 'tomy': B.dodaj(perk('tom'), x, .28 * (1 if j % 3 == 0 else .45), .4 * np.sin(j * 2.2))
        if w == 'werbel': B.dodaj(perk('werbel'), x, .16 * (1 if j % 4 == 2 or j % 16 == 0 else .3))
      for i, z in enumerate(z2):
        x = t + z * u; j = i + int(round(s * 2 * szyb))
        if w == 'basost': B.dodaj(nuta('bas', bas + (12 if j % 4 == 3 else 0), round(u / szyb * .42, 2)), x, .28)
        if w == 'harfa' and (szyb == 1 or 1): B.dodaj(nuta('harfa', [g[0], g[1], g[2], g[0] + 12, g[2], g[1]][j % 6] + 12, 1), x, .13 * (1 if j % 2 == 0 else .75), .3 * (-1) ** j)
        if w == 'klik': B.dodaj(perk('klik'), x, .18, .3)
      for z in range(int(q)):
        x = t + z * u; j = int(round(s)) + z
        if w == 'stopa': B.dodaj(perk('stopa'), x, .5)
        if w == 'marsz' and (j % 2 == 0 or szyb == 2): B.dodaj(perk('taiko'), x, .5 if j % 2 == 0 else .3)
        if j % 2 == 0 and w == 'taiko': [B.dodaj(perk('taiko'), x + c * u, .52 * p, s2) for c, p, s2 in [(0, 1, -.2), (.75, .55, .2), (1, .7, -.1), (1.5, .8, .15), (1.75, .5, .3)] if z + c < q - .01]
        if j % 2 == 0 and w == 'darb': [B.dodaj(perk('bebenek' if p else 'tom'), x + c * u, .3 if p else .34, .2 if p else -.2) for c, p in [(0, 0), (.5, 1), (.75, 1), (1, 0), (1.25, 1), (1.5, 1)] if z + c < q - .01]
        if j % 4 == 0 and w == 'akcent': [B.dodaj(nuta('blacha', n, round(u * .3, 2)), x + c * u, .10) for c in (0, .75, 1.5) if z + c < q for n in [bas + 12] + g]
    poz = [o.w.get(w, 0) for o in odc]; M += B.b * krzywa(N, [(o.t, poz[i - 1] if i else 0, poz[i], .12 if o.u else 1.8) for i, o in enumerate(odc)])
  B = Bus(dl)
  for o, t, mel, ins in MEL:
    for n, d in mel:
      for co, okt, v in ins if n else []: B.dodaj(nuta(co, n + okt, round(d * o.b * 1.02, 2)), t, .17 * v)
      t += d * o.b
  M += B.b
  # Wyrównanie: każdy odcinek dostaje zaplanowaną głośność, a przejścia między nimi są łagodne.
  e = np.sqrt(np.maximum(1e-9, (M ** 2).mean(0))); pk = []; pop = None
  for o in odc:
    a, b = int(max(0, o.t) * SR), int(min(dl, o.k) * SR); rms = np.sqrt((e[a:b] ** 2).mean()) if b > a else 1e-3; z = [.17 * 10 ** (g * .75 / 20) / max(rms, .004) if o.w else 0 for g in o.g]; pk.append((o.t, pop if pop is not None else z[0], z[0], .12 if o.u else 1.8)); pop = z[1]
  M *= krzywa(N, pk); U = Bus(dl)
  for o in odc:
    if o.nar: U.dodaj(perk('rosnie'), o.t - 2.4, .42 * o.nar)
    if o.u: uderz(U, o.t, .75 * o.u, 26, 2.6, o.u > .4)
  return M + U.b

# --- Odgłosy ------------------------------------------------------------------------
def wy(dl, k): return np.exp(-czas(dl) * k)
@lru_cache(None)
def odglos(n):
  if n == 'cios': return np.tanh(beb(.5, 260, 60, 2.2, 1.4, 11) + pasmo(szum(.5), 200, 3500) * wy(.5, 26) * 1.2)
  if n == 'mlot':
    t = czas(3); r = np.tanh(beb(3, 170, 34, 2.4, 2, 2.4) * 1.4) + pasmo(szum(3), 60, 900) * wy(3, 2.2) * .8; r += sum(np.sin(2 * np.pi * f * t) * np.exp(-t * q) * .12 for f, q in [(620, 5), (1370, 7), (2210, 9)]); return r.astype(f32)
  if n == 'stal': t = czas(1.4); return (sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * q) * v for i, (f, q, v) in enumerate([(1870, 5, .3), (2790, 6, .28), (4130, 8, .24), (5480, 9, .2), (7310, 12, .15)])) + pasmo(szum(1.4), 2500, 9000) * np.exp(-t * 40) * .8).astype(f32)
  if n in ('swist', 'skrzydla'):
    ile = 1 if n == 'swist' else 3; dl = .55 if ile == 1 else .5; o = np.zeros(int((dl * ile + .2) * SR), f32)
    for i in range(ile): t = czas(dl); x = pasmo(szum(dl), 300 if ile == 1 else 90, 2600 if ile == 1 else 700) * np.sin(np.pi * np.minimum(1, t / dl)) ** 2.2 * (.9 if ile == 1 else 1.5); a = int(i * dl * SR); o[a:a + len(x)] += x
    return o
  if n == 'wybuch': t = czas(3.5); return np.tanh((beb(3.5, 95, 26, 2, 1.2, 1.5) + pasmo(szum(3.5), 30, 700) * np.exp(-t * 1.7) * 2.6 + pasmo(szum(3.5), 700, 6000) * np.exp(-t * 6) * 1.1) * 1.2)
  if n == 'uderzenie': return np.tanh(beb(2.6, 120, 28, 2.4, 1, 1.7))
  if n == 'trzesienie': t = czas(5); return (pasmo(szum(5), 22, 160) * np.sin(np.pi * t / 5) ** .7 * 4.4 * (.7 + .3 * np.sin(t * 23)) + pasmo(szum(5), 500, 3000) * np.maximum(0, np.sin(t * 7) * np.sin(t * 17)) ** 3 * np.sin(np.pi * t / 5) * .8).astype(f32)
  if n == 'ryk':
    dl = 2.4; t = czas(dl); f = 85 + 40 * np.sin(np.pi * t / dl) + 14 * pasmo(szum(dl), 1, 18) * 20; x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .4 + pasmo(szum(dl), 150, 1500) * .9; x = x * (1 + .6 * np.sin(2 * np.pi * 31 * t)); return (np.tanh(pasmo(x.astype(f32), 90, 1700) * 2.4) * np.sin(np.pi * t / dl) ** .6 + pasmo(szum(dl), 1800, 4200) * np.sin(np.pi * t / dl) ** 3 * .5).astype(f32)
  if n == 'cringe':
    # Smętny, lekko fałszujący puzon z tłumikiem: trzy krótkie „ua” w dół i długie, rozchwiane czwarte.
    o = np.zeros(int(3.6 * SR), f32)
    for i, (od, dl, m) in enumerate([(0, .36, 58), (.42, .36, 56.9), (.84, .36, 55.9), (1.26, 1.9, 54.7)]):
      t = czas(dl); w = i == 3; f = hz(m) * 2 ** ((-1.6 * np.maximum(0, t - .5) * w + (.45 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t * 2) if w else 0) - .5 * np.exp(-t * 26)) / 12); g = 2 * np.pi * np.cumsum(f) / SR
      ua = np.sin(np.pi * np.minimum(1, t / dl)) ** .6 if not w else .55 + .45 * np.sin(2 * np.pi * 2.8 * t - .6); x = sum(np.sin(g * k) / k ** .75 * np.exp(-((k * f - 450 - 900 * ua) / (420 + 500 * ua)) ** 2 * .8) for k in range(1, 15)); a = int(od * SR); o[a:a + len(t)] += (np.tanh(x * 1.3) * np.minimum(1, t * 40) * np.minimum(1, (dl - t) * (3 if w else 14)) * .8).astype(f32)
    return o
  if n == 'tygrys':
    # Ryk kota: niski, chropawy, otwiera się i opada.
    dl = 1.9; t = czas(dl); o = np.minimum(1, t / .16) * np.exp(-np.maximum(0, t - .5) * 1.9) * np.minimum(1, (dl - t) * 5); f = 62 + 58 * np.exp(-((t - .35) / .4) ** 2) + 9 * pasmo(szum(dl), 1, 22) * 14; x = ((np.cumsum(f) / SR) % 1 * 2 - 1) * (.7 + .3 * np.sin(2 * np.pi * 27 * t)) + pasmo(szum(dl), 120, 1100) * .7
    return (np.tanh((pasmo(x.astype(f32), 60, 700) * 1.6 + pasmo(x.astype(f32), 850, 1500) * 1.3) * 1.8) * o).astype(f32)
  if n == 'rog': t = czas(3.6); x = zespol(38, 3.2, 1600, glosy=4, roz=10, wib=.003, a=.35, r=.4) + zespol(45, 3.2, 1300, glosy=3, roz=10, a=.5, r=.4) * .7; return x.mean(0) * 1.4
  if n == 'strzaly': o = np.zeros(int(2 * SR), f32); [o.__setitem__(slice(a, a + 9000), o[a:a + 9000] + pasmo(szum(9000 / SR + .001)[:9000], 900, 6000) * wy(9001 / SR, 18)[:9000] * .8) for a in (R.random(26) ** 2 * SR * 1.3).astype(int)]; return o
  if n == 'serce': return np.concatenate([beb(.24, 85, 42, 1.5, .1, 15), beb(.7, 75, 38, 1.1, .1, 13)])
  if n == 'upadek': return np.tanh(beb(1.1, 120, 40, 2, 1.8, 6) + pasmo(szum(1.1), 200, 2500) * wy(1.1, 7) * .9)
  if n == 'kroki': return np.tanh(beb(1.6, 80, 28, 2.6, .8, 3) + pasmo(szum(1.6), 40, 400) * wy(1.6, 4) * 1.5)
  if n == 'brama': t = czas(3); return np.concatenate([(pasmo(szum(2), 60, 500) * (.6 + .4 * np.sin(czas(2) * 60)) * 1.8 * np.minimum(1, czas(2) * 3)).astype(f32), np.tanh(beb(2.2, 90, 32, 3, 2, 2.2))])
  if n == 'grom': t = czas(4); return (pasmo(szum(4), 25, 260) * np.exp(-t * .9) * (1 + np.sin(t * 9) * .5) * np.minimum(1, t * 8) * 2.6).astype(f32)
  if n in ('zjawa', 'blask'): dl = 4.5; t = czas(dl); x = sum(np.sin(2 * np.pi * f * (1 + .002 * np.sin(t * (3 + i))) * t + i) for i, f in enumerate([294, 440, 587, 880, 1175, 1760])) * .11 * np.sin(np.pi * t / dl); return (x + pasmo(szum(dl), 1500, 9000) * np.sin(np.pi * t / dl) ** 3 * (.5 if n == 'blask' else .25) + pasmo(szum(dl), 25, 140) * np.sin(np.pi * t / dl) * 1.5).astype(f32)
  if n == 'laser': t = czas(.5); f = 260 + 2600 * np.exp(-t * 11); return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 8) * .45 + np.sin(2 * np.pi * np.cumsum(f / 2) / SR) * np.exp(-t * 7) * .6).astype(f32)
  if n == 'promien': t = czas(6); return (sum(np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 6.5 * t)) for f in (110, 165, 221, 331)) * .22 * np.minimum(1, t) * np.minimum(1, 6 - t) + pasmo(szum(6), 2500, 7000) * .12 * np.sin(np.pi * t / 6)).astype(f32)
  if n == 'statekprzelot': dl = 4.5; t = czas(dl); f = 95 - 38 * t / dl; return (np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 2 + np.sin(2 * np.pi * np.cumsum(f * 1.51) / SR)) * .5 * np.sin(np.pi * t / dl) ** 1.4 + pasmo(szum(dl), 60, 900) * np.sin(np.pi * t / dl) ** 2 * 1.5).astype(f32)
  if n == 'alarm': t = czas(2.2); return (np.sign(np.sin(2 * np.pi * np.cumsum(np.where(t * 2.7 % 1 < .5, 520, 390)) / SR)) * .22 * np.minimum(1, (2.2 - t) * 4)).astype(f32)
  if n == 'magia': t = czas(1); f = 900 * np.exp(-t * 2.6) + 120 + 90 * np.sin(t * 70); return (np.sin(2 * np.pi * np.cumsum(f) / SR + 4 * np.sin(2 * np.pi * 47 * t)) * np.exp(-t * 4) * .7 + pasmo(szum(1), 800, 5000) * np.exp(-t * 6) * .5).astype(f32)
  if n == 'pozoga': t = czas(2.6); return np.tanh(pasmo(szum(2.6), 70, 1500) * np.minimum(1, t * 6) * np.exp(-t * 1.3) * 3 + beb(2.6, 140, 45, 1.4, .3, 2.5))
@lru_cache(None)
def petla(n):
  dl = 12; t = czas(dl)
  if n == 'wiatr': x = pasmo(szum(dl), 160, 750) * (.55 + .45 * np.sin(2 * np.pi * t / 6 + 1)) * .5
  if n == 'ogien': x = pasmo(szum(dl), 60, 420) * .7 + pasmo(np.where(R.random(len(t)) > .9994, R.standard_normal(len(t)) * 22, 0).astype(f32), 900, 5000)
  if n == 'tlum': x = pasmo(szum(dl), 280, 1100) * (.6 + .4 * np.sin(2 * np.pi * t / 1.5) * np.sin(2 * np.pi * t / 4)) * .55 + pasmo(szum(dl), 50, 200) * .7
  if n == 'grom': x = pasmo(szum(dl), 25, 130) * (.5 + .5 * np.sin(2 * np.pi * t / 4)) * 2
  if n == 'statek': x = (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 82.5 * t + np.sin(2 * np.pi * t / 3)) * .6 + np.sin(2 * np.pi * 110.25 * t) * .3) * .22 + pasmo(szum(dl), 60, 300) * .4
  if n == 'prad': x = np.sign(np.sin(2 * np.pi * 50 * t)) * .06 + pasmo(np.where(R.random(len(t)) > .9996, R.standard_normal(len(t)) * 25, 0).astype(f32), 1500, 8000)
  return x.astype(f32)
def poglos(x, dl, jas=5000, ost=0):
  n = int(dl * SR); ir = np.stack([pasmo(szum(dl), 120, jas) for _ in (0, 1)]) * np.exp(-czas(dl) * 6.2 / dl); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True)); w = np.zeros_like(x); B = 1 << 19; F = 1 << 20
  IR = np.fft.rfft(ir, F)
  for a in range(0, x.shape[1], B): y = np.fft.irfft(np.fft.rfft(x[:, a:a + B], F) * IR, F)[:, :min(B + n, x.shape[1] - a)]; w[:, a:a + y.shape[1]] += y.astype(f32)
  return w

cz = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import {CZESCI} from './public/film/scenariusz.js'; import {CZASY} from './public/film/czasy.js'; console.log(JSON.stringify([CZESCI,CZASY]))"], cwd=GL, capture_output=True, encoding='utf-8', check=True).stdout)
SALA = {'palac': .5, 'swiatynia': .8, 'wieza': .45, 'strix': .3, 'odbicie': .35, 'cela': .5, 'rdzen': .6, 'tron': .9, 'brama': .25, 'noc': .05, 'marsz': .05, 'arka': .3, 'strigidaeron': .25, 'dolinaazurii': .25}
for i in KTORE:
  C, T = cz[0][i], cz[1][i]; dl = T['dl']; O, G, GR = Bus(dl), Bus(dl), Bus(dl)
  for s, q in zip(C['sceny'], T['sceny']):
    real = lambda c: float(np.interp(c, [m[1] for m in q['m']], [m[0] for m in q['m']])) if 'm' in q else c
    # dzl: odgłosy liczone od początku kwestii [numer, przesunięcie, nazwa, głośność]
    for t, n, v, *p in s.get('dz', []): O.dodaj(odglos(n), q['od'] + real(t), .42 * v, p[0] if p else 0)
    for k, t, n, v in s.get('dzl', []): O.dodaj(odglos(n), q['od'] + q['l'][k][0] + t, .42 * v)
    for n, v in s.get('petla', []):
      x = petla(n); ile = int((q['dl'] + 1.2) * SR); y = np.tile(x, ile // len(x) + 1)[:ile] ; r = int(1.2 * SR); y[:r] *= np.linspace(0, 1, r) ** .5; y[-r:] *= np.linspace(1, 0, r) ** .5; O.dodaj(y, q['od'] - .6, .22 * v)
    for k in range(len(q['l'])):
      w = wave.open(os.path.join(ROB, f'g_{i}_{C["sceny"].index(s)}_{k}.wav')); d = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(f32) / 32768; d *= .115 / np.sqrt(np.mean(d[np.abs(d) > .01] ** 2)); d = np.tanh(d * 1.3) / 1.3 * (1.25 if 'od' in str(s['l'][k][2:]) else 1); G.dodaj(np.stack([d, d]), q['od'] + q['l'][k][0], 1.0); GR.dodaj(np.stack([d, d]), q['od'] + q['l'][k][0], SALA.get(s['id'], .08))
  # Muzyka cichnie pod dialogiem: łagodnie, bez podskakiwania w krótkich przerwach między kwestiami.
  e = np.zeros(int((dl + 8) * 100), f32)
  for q in T['sceny']:
    for od, d, _ in q['l']: e[int((q['od'] + od) * 100):int((q['od'] + od + d) * 100)] = 1
  g = np.nonzero(e)[0]
  for a, b in zip(g, g[1:]):
    if 1 < b - a < 230: e[a:b] = 1
  h = np.hanning(110); e = np.convolve(e, h / h.sum(), 'same'); duck = np.interp(np.arange(O.b.shape[1]), np.arange(len(e)) * 441, 1 - .46 * e).astype(f32)
  odg = O.b + poglos(O.b, 1.6, 5000) * .22; gl = G.b + poglos(GR.b, 3, 4500) * .8
  # „cisza”: muzyka i tło urywają się nagle, zostają tylko odgłosy z „pocisz”.
  brama = np.ones(O.b.shape[1], f32); P = Bus(dl)
  for s, q in zip(C['sceny'], T['sceny']):
    if 'cisza' in s:
      kon = q['od'] + q['l'][-1][0] + q['l'][-1][1]; a = int((kon + s['cisza']) * SR); brama[a:] = 0; brama[a - 700:a] = np.linspace(1, 0, 700)
      for t, n, v in s['pocisz']: P.dodaj(odglos(n), kon + t, .42 * v)
  def skomponuj(lokalna): M = orkiestra([o for s, q in zip(C['sceny'], T['sceny']) for o in partytura(s['muz'], q, lokalna)], dl); m = M + poglos(M, 3, 6500) * .45; print('poziomy', [round(float(np.sqrt((x ** 2).mean())), 3) for x in (m, odg, gl)]); return m
  def zapisz(muz, duck, nazwa):
    mix = (muz * duck * .95 + odg * (.55 + .45 * duck)) * brama + P.b + gl * 1.45;
    n = int(dl * SR); np.save(os.path.join(ROB, nazwa + '-muzyka.npy'), np.sqrt((muz[:, :n // 4410 * 4410] ** 2).mean(0).reshape(-1, 4410).mean(1))); mix = mix[:, :n]; mix[:, -int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR)); mix = np.tanh(mix * .95); wav = os.path.join(ROB, nazwa + '.wav')
    w = wave.open(wav, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1).T * 32000).astype('<i2').tobytes()); w.close()
    cel = os.path.join(GL, 'public', 'film', nazwa + '.mp3'); 
    # Jedno stałe wzmocnienie dla całego filmu i ogranicznik szczytów. Bez automatyki, która falowałaby głośnością.
    lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-nostats', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr)[-1])
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', f'volume={-15.5 - lufs:.2f}dB,alimiter=limit=0.87:attack=4:release=120:level=false', '-ar', '44100', '-map_metadata', '-1', '-b:a', '144k', cel], check=True); print(nazwa, round(os.path.getsize(cel) / 1e6, 1), 'MB')
  # Wersja lokalna: nagranie administratora zastępuje własną muzykę. Nie trafia do repozytorium ani do sieci (prawa autorskie).
  lok = [(s['nagranie'], q['od']) for s, q in zip(C['sceny'], T['sceny']) if 'nagranie' in s]; plik = {n['plik']: next((os.path.join(GL, f) for f in os.listdir(GL) if f.startswith(n['plik']) and f.endswith('.mp3')), None) for n, _ in lok}
  if '--bez-publicznej' not in sys.argv: zapisz(skomponuj(False), duck, C['plik'])
  if lok and all(plik.values()) and '--bez-lokalnej' not in sys.argv:
    m2, d2 = skomponuj(True), duck.copy()
    for n, od in lok:
      x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(n['z']), '-t', str(n['dl']), '-i', plik[n['plik']], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, f32).reshape(-1, 2).T.copy()
      a = int((od + n['od']) * SR); b = a + x.shape[1]; r = int(.35 * SR); x[:, :400] *= np.linspace(0, 1, 400); w = int(2.2 * SR); x[:, -w:] *= np.linspace(1, 0, w); x *= .2 / np.sqrt((x ** 2).mean())
      o = np.ones(m2.shape[1], f32); q = b - int(2.4 * SR); o[a:q] = 0; o[a - r:a] = np.linspace(1, 0, r); o[q:b] = np.linspace(0, 1, b - q); m2 *= o; m2[:, a:b] += x; d2[a:b] = 1 - (1 - d2[a:b]) * .8
      print('nagranie', n['plik'], round(a / SR, 2), round(b / SR, 2))
    zapisz(m2, d2, C['plik'] + '-lokalna')
