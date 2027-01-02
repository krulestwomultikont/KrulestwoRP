# Wyjmuje kwestie jednej części ze scenariusza w Wordzie. Użycie: python tekst.py <nr> <plik.json>
import sys, re, json, docx, os
TU = os.path.dirname(os.path.abspath(__file__)); nr = int(sys.argv[1])
# Części przerobione według nowego scenariusza czytają nowy plik, pozostałe jeszcze poprzedni.
PLIK = 'Scenariusz trylogii Puchacz Potężny - nowy.docx'
T = [q.text.strip() for q in docx.Document(os.path.join(TU, '..', '..', PLIK)).paragraphs]
POPR = [('stracili na wojnie bara,', 'stracili na wojnie brata,'), ('Striginsillium', 'Striginsilium'), ('do domu Korvanie', 'do domu, Korvanie'), ('zwykłych obywateli podstępny', 'zwykłych obywateli, podstępny'), ('Jesteś nikim Puchaczu', 'Jesteś nikim, Puchaczu')]
S = []
for x in T:
  m = re.match(r'Scena (\d)\.(\d+[a-z]?)\. (.+)', x)
  if m: S.append(dict(cz=int(m[1]), nr=m[2], tytul=m[3], k=[])); continue
  m = re.match(r'([A-ZĄĆĘŁŃÓŚŹŻ ]+)( \(narracja\))?: (.+)$', x)
  if m and S:
    jak = re.match(r'\[([^\]]*)\]', m[3]) # określenie na początku kwestii, np. [gniewnie], mówi, jak ją przeczytać
    t = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', m[3])).strip()
    for a, b in POPR: t = t.replace(a, b)
    if t[-1:].isalnum(): t += '.'
    S[-1]['k'].append(dict(kto=m[1], narr=bool(m[2]), t=t, jak=jak[1].strip().lower() if jak else '', **(dict(niemy=1) if jak and 'bez głosu' in jak[1] else {})))
json.dump([s for s in S if s['cz'] == nr], open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
