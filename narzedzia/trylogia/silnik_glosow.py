# Silnik głosów Chatterbox (model ResembleAI, licencja MIT). Uruchamia go glosy.mjs i przez cały czas trzyma model w karcie graficznej.
# Wejście: wiersze JSON { id, plik, tekst, wzor, emocja, ziarno }, opcjonalnie cfg (jak ściśle trzymać się próbki i tekstu) i temp (swoboda). Wyjście: wiersze JSON { id, dl } albo { id, blad }.
import os, sys, json, re, io, wave, contextlib
TU = os.path.dirname(os.path.abspath(__file__)); KAT = os.path.join(TU, '..', 'chatterbox'); MODEL = os.path.join(KAT, 'model'); os.environ.update(HF_HOME=MODEL, HF_HUB_DISABLE_TELEMETRY='1', HF_HUB_DISABLE_SYMLINKS_WARNING='1', GRADIO_ANALYTICS_ENABLED='False', DO_NOT_TRACK='1')
os.environ.update(HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1')
wyj = os.fdopen(os.dup(1), 'w', encoding='utf-8', buffering=1); os.dup2(2, 1); sys.stdin.reconfigure(encoding='utf-8')
def mow(**d): wyj.write(json.dumps(d, ensure_ascii=False) + '\n'); wyj.flush()
import numpy as np, torch
sys.modules['spacy_pkuseg'] = None # chiński podział na słowa; przy starcie pobierałby własne pliki z internetu
from pathlib import Path
from safetensors.torch import load_file
from chatterbox import mtl_tts as Q
# Wydanie 0.1.7 ma kontrolę powtórzeń, która przy modelu v3 ucina zdania w połowie. Autorzy usunęli ją w nowszym kodzie, tutaj jest wyłączona.
from chatterbox.models.t3 import t3 as T3M
class BezKontroli:
  def __init__(self, *a, eos_idx=0, **k): self.eos_idx = eos_idx
  def step(self, logits, next_token=None): return logits
T3M.AlignmentStreamAnalyzer = BezKontroli
# Wersja trzecia modelu, wczytana z plików safetensors, które nie mogą zawierać kodu.
def wczytaj(d):
  k = Path(MODEL) / open(os.path.join(MODEL, 'gotowy'), encoding='utf-8').read().strip(); ve = Q.VoiceEncoder(); ve.load_state_dict(load_file(k / 've.safetensors')); t3 = Q.T3(Q.T3Config.multilingual()); t3.load_state_dict(load_file(k / 't3_mtl23ls_v3.safetensors')); g = Q.S3Gen(); g.load_state_dict(load_file(k / 's3gen.safetensors'), strict=False)
  return Q.ChatterboxMultilingualTTS(t3.to(d).eval(), g.to(d).eval(), ve.to(d).eval(), Q.MTLTokenizer(str(k / 'grapheme_mtl_merged_expanded_v1.json')), d, conds=Q.Conditionals.load(k / 'conds.pt', map_location=d).to(d))
M = wczytaj('cuda' if torch.cuda.is_available() else 'cpu'); DOMYSLNY = M.conds; SR = M.sr; pam = {}
def warunki(wzor, em):
  if not wzor: M.conds = DOMYSLNY; return
  k = (wzor, os.path.getmtime(wzor))
  if k not in pam: M.prepare_conditionals(wzor, exaggeration=em); pam[k] = M.conds
  M.conds = pam[k]
# Długie kwestie dzielone są na zdania, bo krótsze fragmenty model czyta pewniej.
def czesci(t):
  w = []
  for z in re.split(r'(?<=[.!?])\s+', t):
    if w and len(w[-1]) + len(z) < 150: w[-1] += ' ' + z
    else: w.append(z)
  return w
def przytnij(x):
  n = int(SR * .02); e = np.sqrt(np.array([np.mean(x[i:i + n] ** 2) for i in range(0, max(1, len(x) - n), n)])); g = np.nonzero(e > max(.006, e.max() * .03))[0]; return x[max(0, g[0] * n - n):(g[-1] + 3) * n] if len(g) else x[:0]
# Model losuje wykonanie. Gdy fragment wyszedł podejrzanie długi albo krótki, powtarza go z innym ziarnem i bierze najbliższy oczekiwanemu.
def czytaj(t, em, z, cfg=None, temp=.75):
  ocz = len(t) / 14 + .35; naj = None
  for p in range(4):
    torch.manual_seed(z * 1000 + p); x = przytnij(M.generate(t, language_id='pl', exaggeration=em, cfg_weight=max(.3, .5 - max(0, em - .5) * .3) if cfg is None else cfg, temperature=temp, repetition_penalty=1.2).squeeze().cpu().numpy()[:-960]); b = abs(np.log(max(.1, len(x) / SR) / ocz))
    if naj is None or b < naj[0]: naj = (b, x)
    if b < .45: break
  return naj[1]
mow(gotowy=1, sr=SR, urzadzenie=str(M.device))
for w in sys.stdin:
  try:
    q = json.loads(w); em = .25 + q.get('emocja', 5) * .05 if q.get('emocja', 5) <= 5 else .5 + (q['emocja'] - 5) * .1; wy = []
    with torch.inference_mode():
      warunki(q.get('wzor'), em)
      for c in czesci(q['tekst']): wy += [czytaj(c, em, q.get('ziarno', 1), q.get('cfg'), q.get('temp', .75)), np.zeros(int(SR * .28), np.float32)]
    x = np.concatenate(wy[:-1]); f = wave.open(q['plik'], 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x / max(1e-4, np.abs(x).max()) * .9, -1, 1) * 32767).astype('<i2').tobytes()); f.close(); mow(id=q['id'], dl=round(len(x) / SR, 2))
  except Exception as e: mow(id=q.get('id') if 'q' in dir() else None, blad=f'{type(e).__name__}: {e}'[:300])
