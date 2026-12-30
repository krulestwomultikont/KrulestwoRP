// Mapy pomieszczeń. Z tego pliku korzysta i serwer (kolizje, przejścia), i przeglądarka (rysowanie).
// Kierunki: 0 dół, 1 lewo, 2 prawo, 3 góra.
export const RUCH = [[0, 1], [-1, 0], [1, 0], [0, -1]];

// Przedmioty, przez które nie da się przejść.
const LITE = new Set(['sciana', 'okno', 'kolumna', 'drzewo', 'krzak', 'fontanna', 'latarnia', 'stol', 'biurko', 'regal', 'mownica', 'prezydium', 'tablica', 'globus', 'kwiat', 'fasada', 'godlo', 'choragiew', 'obraz', 'swiecznik', 'mapa', 'bufet', 'kominek', 'pomnik', 'balustrada', 'pulpit', 'witraz', 'kostur', 'oltarz', 'znicze', 'barierka', 'temida', 'plomien', 'chrzcielnica', 'konsola', 'ekran', 'stolmapa', 'makieta', 'szafa', 'straz', 'limuzyna', 'radiowoz', 'loze', 'nocna', 'garderoba', 'drabina', 'zastawa']);

function pokoj(nazwa, opis, w, h, podloga) {
  const p = { nazwa, opis, w, h, podloga: new Array(w * h).fill(podloga), obiekty: new Array(w * h).fill(null), przejscia: {}, start: [w >> 1, h - 3], herby: [] };
  p.pod = (x, y, sz, wy, f) => { for (let j = y; j < y + wy; j++) for (let i = x; i < x + sz; i++) if (i >= 0 && j >= 0 && i < w && j < h) p.podloga[j * w + i] = f; return p; };
  p.ob = (x, y, o, k = 0) => { p.obiekty[y * w + x] = o && { o, k }; return p; };
  p.rzad = (x, y, sz, wy, o, k = 0) => { for (let j = y; j < y + wy; j++) for (let i = x; i < x + sz; i++) p.ob(i, j, o, k); return p; };
  p.sciany = () => p.rzad(0, 0, w, 2, 'sciana').rzad(0, h - 1, w, 1, 'sciana', 1).rzad(0, 0, 1, h, 'sciana', 1).rzad(w - 1, 0, 1, h, 'sciana', 1);
  p.drzwi = (x, y, cel, cx, cy, kier, napis) => { p.ob(x, y, 'drzwi'); p.przejscia[x + ',' + y] = { pokoj: cel, x: cx, y: cy, kier, napis }; return p; };
  return p;
}

export const POKOJE = {};

// --- Plac Krulewski ---------------------------------------------------------
{
  // Od lewej: katedra, Senat, Pałac, Wysoki Trybunał Koronny.
  const p = POKOJE.plac = pokoj('Plac Krulewski', 'Tarkwinogród, serce stolicy Korony', 74, 46, 'trawa');
  p.pod(3, 11, 68, 3, 'bruk').pod(35, 11, 4, 17, 'bruk').pod(31, 13, 12, 9, 'bruk').pod(3, 22, 68, 2, 'bruk');
  for (const x of [14, 35, 56]) p.pod(x, 8, 4, 4, 'bruk');
  // Pałac pośrodku, na lewo od niego Katedra, na prawo Senat. Przed nimi place ze zniczem i gryfem.
  p.pod(11, 13, 10, 9, 'bruk').pod(53, 13, 10, 9, 'bruk');
  for (const [x, k] of [[9, 'katedra'], [30, 'palac'], [51, 'senat']]) p.rzad(x, 3, 14, 6, 'fasada', k);
  p.drzwi(15, 8, 'katedra', 14, 31, 3, 'Katedra Światła Ignistrigona').drzwi(16, 8, 'katedra', 16, 31, 3);
  p.drzwi(36, 8, 'hol', 13, 13, 3, 'Pałac Krula Multikont').drzwi(37, 8, 'hol', 14, 13, 3).drzwi(57, 8, 'kuluary', 12, 11, 3, 'Senat Koronny').drzwi(58, 8, 'kuluary', 13, 11, 3);
  p.rzad(35, 16, 4, 3, 'fontanna').ob(16, 17, 'plomien').ob(57, 17, 'pomnik');
  for (const x of [1, 72]) for (let y = 5; y < 27; y += 3) if (y !== 11 && y !== 23) p.ob(x, y, 'drzewo');
  for (const [x, y] of [[23, 16], [27, 18], [23, 20], [28, 25], [47, 16], [51, 18], [45, 19], [48, 25], [24, 26], [52, 26], [5, 6], [26, 6], [47, 6], [68, 6], [7, 16], [4, 18], [8, 20], [66, 16], [69, 18], [65, 20], [8, 26], [16, 26], [58, 26], [66, 26]]) p.ob(x, y, 'drzewo');
  for (const [x, y] of [[30, 12], [43, 12], [30, 21], [43, 21], [34, 25], [39, 25], [13, 10], [18, 10], [34, 10], [39, 10], [55, 10], [60, 10], [10, 21], [21, 21], [52, 21], [63, 21]]) p.ob(x, y, 'latarnia');
  for (const [x, y] of [[11, 10], [12, 10], [19, 10], [20, 10], [32, 10], [33, 10], [40, 10], [41, 10], [53, 10], [54, 10], [61, 10], [62, 10], [26, 21], [47, 21], [5, 21], [68, 21]]) p.ob(x, y, 'krzak');
  for (const [x, y] of [[32, 14], [41, 14], [32, 20], [41, 20], [12, 15], [20, 15], [12, 19], [20, 19], [54, 15], [62, 15], [54, 19], [62, 19]]) p.ob(x, y, 'lawka', [12, 32, 54].includes(x) ? 2 : 1);
  // Droga na południe, do dzielnicy urzędów: Trybunał, Kancelaria, Sztab z ministerstwami i służby.
  p.pod(35, 28, 4, 18, 'bruk').pod(3, 39, 68, 3, 'bruk');
  for (const [x, k] of [[3, 'trybunal'], [20, 'kancelaria'], [40, 'armia'], [57, 'sluzby']]) p.rzad(x, 31, 14, 6, 'fasada', k).pod(x + 5, 36, 4, 3, 'bruk');
  p.drzwi(9, 36, 'trybunal', 16, 25, 3, 'Wysoki Trybunał Koronny').drzwi(10, 36, 'trybunal', 18, 25, 3);
  p.drzwi(26, 36, 'kancelaria', 13, 13, 3, 'Kancelaria Premiera Korony').drzwi(27, 36, 'kancelaria', 14, 13, 3);
  p.drzwi(46, 36, 'armia', 21, 13, 3, 'Sztab Generalny i ministerstwa wojskowe').drzwi(47, 36, 'armia', 22, 13, 3);
  p.drzwi(63, 36, 'sluzby', 13, 12, 3, 'BBK i KOW').drzwi(64, 36, 'sluzby', 14, 12, 3);
  p.ob(18, 37, 'temida');
  for (const x of [1, 72]) for (const y of [29, 32, 35, 38, 42, 45]) p.ob(x, y, 'drzewo');
  for (const [x, y] of [[17, 30], [17, 34], [55, 30], [55, 34], [4, 45], [12, 44], [20, 45], [28, 44], [45, 44], [53, 45], [61, 44], [68, 45]]) p.ob(x, y, 'drzewo');
  for (const [x, y] of [[34, 30], [39, 30], [34, 35], [39, 35], [24, 38], [29, 38], [44, 38], [49, 38], [61, 38], [66, 38], [7, 38], [12, 38], [34, 43], [39, 43]]) p.ob(x, y, 'latarnia');
  for (const [x, y] of [[21, 38], [22, 38], [31, 38], [32, 38], [41, 38], [42, 38], [51, 38], [52, 38], [58, 38], [59, 38], [68, 38], [69, 38], [4, 38], [5, 38], [14, 38], [15, 38]]) p.ob(x, y, 'krzak');
  p.start = [36, 23];
}

// --- Senat ------------------------------------------------------------------
{
  const p = POKOJE.kuluary = pokoj('Kuluary Senatu', 'Miejsce rozmów przed obradami', 26, 13, 'parkiet').sciany();
  p.pod(12, 2, 2, 11, 'dywan');
  p.drzwi(12, 12, 'plac', 57, 9, 0, 'Wyjście na plac').drzwi(13, 12, 'plac', 58, 9, 0).drzwi(12, 1, 'senat', 23, 37, 3, 'Sala obrad').drzwi(13, 1, 'senat', 25, 37, 3);
  p.drzwi(8, 1, 'senat', 3, 37, 3, 'Balkon dla gości').drzwi(17, 1, 'senat', 45, 37, 3, 'Balkon dla gości');
  p.rzad(3, 3, 4, 1, 'bufet');
  for (const [x, y] of [[4, 7], [20, 4], [20, 8]]) p.ob(x, y, 'stol').ob(x - 1, y, 'krzeslo', 2).ob(x + 1, y, 'krzeslo', 1).ob(x, y + 1, 'krzeslo', 3);
  for (const x of [3, 5, 10, 15, 20, 22]) p.ob(x, 1, 'obraz', x);
  for (const [x, y] of [[1, 2], [24, 2], [1, 11], [24, 11]]) p.ob(x, y, 'kwiat');
  for (const y of [4, 8]) p.ob(10, y, 'kolumna').ob(15, y, 'kolumna');
  p.start = [12, 10];
}
{
  // Sala Senatu po reformie: jedna izba, 160 miejsc w czterech rzędach w kształcie litery U.
  // Po obu stronach sali są balkony dla gości: osobne wejścia z kuluarów, a od sali oddziela je balustrada.
  const w = 49, h = 39, s = 24, p = POKOJE.senat = pokoj('Sala obrad Senatu', 'Posiedzenia Senatu Koronnego', w, h, 'marmur').sciany();
  p.typ = 'senat';
  p.pod(8, 8, 33, 28, 'dywan2').pod(16, 8, 17, 20, 'marmur').pod(23, 8, 3, 30, 'dywan').pod(18, 2, 13, 5, 'podest').pod(1, 2, 5, 36, 'parkiet').pod(43, 2, 5, 36, 'parkiet');
  for (let i = 0; i < 4; i++) {
    // Po bokach co drugie pole, żeby nikt nikogo nie zasłaniał; między miejscami biegnie sam pulpit.
    for (let j = 0; j < 10; j++) { const y = 8 + 2 * j + (j > 4); p.ob(14 - 2 * i, y, 'lawa', 2).ob(34 + 2 * i, y, 'lawa', 1); if (j % 5 < 4) p.ob(14 - 2 * i, y + 1, 'pulpit', 2).ob(34 + 2 * i, y + 1, 'pulpit', 1); }
    for (let j = 0; j < 7 + 2 * i; j++) p.ob(22 - j, 29 + 2 * i, 'lawa', 3).ob(26 + j, 29 + 2 * i, 'lawa', 3);
  }
  // Stół prezydialny: Marszałek pośrodku, wicemarszałkowie po bokach.
  p.rzad(20, 3, 9, 1, 'krzeslo', 0).ob(s, 3, 'tron', 1).rzad(20, 4, 9, 1, 'prezydium').ob(s, 6, 'mownica');
  // Po bokach ławy Rządu Koronnego i zaproszonych gości.
  for (const x of [8, 33]) p.rzad(x, 4, 8, 1, 'krzeslo', 0).rzad(x, 5, 8, 1, 'stol', 1);
  // Balkony: po dwa rzędy krzeseł zwróconych ku sali.
  p.rzad(5, 2, 1, 36, 'balustrada').rzad(43, 2, 1, 36, 'balustrada', 1);
  for (let y = 4; y < 36; y += 2) for (const x of [2, 4]) p.ob(x, y, 'krzeslo', 2).ob(48 - x, y, 'krzeslo', 1);
  p.rzad(10, 1, 4, 1, 'tablica').rzad(35, 1, 4, 1, 'tablica');
  for (const x of [18, 30]) p.ob(x, 3, 'choragiew');
  for (const x of [2, 7, 16, 32, 41, 46]) p.ob(x, 1, 'okno');
  for (const [x, y] of [[6, 2], [42, 2], [6, 37], [42, 37]]) p.ob(x, y, 'kwiat');
  p.herby.push(['korona', 24.5, 0]); p.godlo = [24.5, 18];
  for (const [i, x] of [23, 24, 25].entries()) p.drzwi(x, 38, 'kuluary', i ? 13 : 12, 2, 0, i ? '' : 'Kuluary');
  p.drzwi(3, 38, 'kuluary', 8, 2, 0, 'Kuluary').drzwi(45, 38, 'kuluary', 17, 2, 0, 'Kuluary');
  p.start = [24, 36]; p.mownica = [24, 5];
}

// --- Pałac Krula ------------------------------------------------------------
{
  const p = POKOJE.hol = pokoj('Hol pałacowy', 'Pałac Krula Multikont', 28, 15, 'szachownica').sciany();
  p.pod(13, 2, 2, 13, 'dywan').pod(1, 8, 26, 1, 'dywan');
  p.drzwi(13, 14, 'plac', 36, 9, 0, 'Wyjście na plac').drzwi(14, 14, 'plac', 37, 9, 0).drzwi(13, 1, 'tron', 12, 22, 3, 'Sala tronowa').drzwi(14, 1, 'tron', 12, 22, 3);
  p.drzwi(0, 8, 'prywatna', 28, 7, 1, 'Strefa prywatna Krula').drzwi(27, 8, 'biura', 1, 7, 2, 'Część biurowa');
  for (const x of [4, 9, 18, 23]) for (const y of [4, 11]) p.ob(x, y, 'kolumna');
  for (const x of [3, 6, 21, 24]) p.ob(x, 1, 'okno');
  for (const x of [9, 18]) p.ob(x, 1, 'obraz', x);
  for (const [x, y] of [[1, 2], [26, 2], [1, 13], [26, 13]]) p.ob(x, y, 'kwiat');
  for (const x of [11, 16]) p.ob(x, 2, 'swiecznik');
  for (const [x, y, k] of [[6, 13, 3], [7, 13, 3], [20, 13, 3], [21, 13, 3]]) p.ob(x, y, 'lawka', k);
  p.start = [13, 12];
}
{
  const p = POKOJE.tron = pokoj('Sala tronowa', 'Audiencje i uroczystości', 25, 24, 'szachownica').sciany();
  p.typ = 'tron';
  p.pod(8, 2, 9, 4, 'podest').pod(11, 3, 3, 21, 'dywan');
  p.ob(12, 3, 'tron').ob(14, 4, 'tron', 1).ob(10, 4, 'tron', 1);
  for (const y of [7, 11, 15, 19]) for (const x of [5, 19]) p.ob(x, y, 'kolumna');
  for (const x of [3, 6, 18, 21]) p.ob(x, 1, 'okno');
  for (const x of [8, 16]) p.ob(x, 2, 'choragiew');
  for (const y of [6, 13, 20]) for (const x of [8, 16]) p.ob(x, y, 'swiecznik');
  for (let y = 7; y < 20; y += 2) p.ob(2, y, 'lawka', 2).ob(22, y, 'lawka', 1);
  p.herby.push(['korona', 12.5, 0]);
  p.drzwi(12, 23, 'hol', 13, 2, 0, 'Hol pałacowy');
  p.start = [12, 20]; p.audiencja = [12, 7];
}
{
  const p = POKOJE.gabinet = pokoj('Gabinet Krula', 'Rozmowy na osobności', 15, 12, 'parkiet').sciany();
  p.pod(4, 4, 7, 5, 'dywan2');
  p.rzad(6, 5, 3, 1, 'biurko').ob(7, 4, 'tron').ob(6, 7, 'krzeslo', 3).ob(8, 7, 'krzeslo', 3);
  p.rzad(1, 2, 3, 1, 'regal').rzad(11, 2, 2, 1, 'regal').ob(12, 5, 'globus').ob(2, 9, 'kwiat').ob(7, 1, 'kominek').ob(5, 1, 'okno').ob(9, 1, 'okno').ob(2, 6, 'kanapa', 2).ob(2, 7, 'kanapa', 2);
  p.drzwi(7, 11, 'prywatna', 11, 2, 0, 'Strefa prywatna');
  p.start = [7, 9];
}
// Strefa prywatna Krula: korytarz z salonikiem, a z niego biblioteka Krulowej, gabinet, sypialnia i jadalnia rodziny.
{
  const p = POKOJE.prywatna = pokoj('Strefa prywatna Krula', 'Komnaty rodziny krulewskiej', 30, 13, 'parkiet').sciany();
  p.pod(4, 7, 25, 1, 'dywan'); for (const x of [5, 11, 18, 24]) p.pod(x, 2, 1, 6, 'dywan');
  p.drzwi(29, 7, 'hol', 1, 8, 2, 'Hol pałacowy').drzwi(5, 1, 'biblioteka', 13, 16, 3, 'Biblioteka Krulowej').drzwi(11, 1, 'gabinet', 7, 10, 3, 'Gabinet Krula');
  p.drzwi(18, 1, 'sypialnia', 9, 12, 3, 'Sypialnia Krula').drzwi(24, 1, 'jadalnia', 12, 14, 3, 'Jadalnia');
  for (const x of [3, 8, 21, 27]) p.ob(x, 1, 'obraz', x); for (const x of [14, 15]) p.ob(x, 1, 'okno'); for (const x of [13, 16]) p.ob(x, 2, 'swiecznik');
  for (const x of [7, 18]) p.ob(x, 10, 'kanapa', 2).ob(x + 2, 10, 'stol').ob(x + 4, 10, 'kanapa', 1);
  for (const [x, y] of [[1, 2], [28, 2], [1, 11], [28, 11], [14, 11], [15, 11]]) p.ob(x, y, 'kwiat');
  p.start = [26, 7];
}
{
  const p = POKOJE.biblioteka = pokoj('Biblioteka Krulowej', 'Pokój Krulowej Małgorzaty', 27, 18, 'parkiet').sciany();
  p.pod(9, 4, 9, 9, 'dywan2').pod(13, 13, 1, 5, 'dywan2');
  p.rzad(1, 2, 11, 1, 'regal').rzad(15, 2, 11, 1, 'regal').ob(13, 1, 'kominek');
  for (const y of [6, 9, 12]) p.rzad(2, y, 6, 1, 'regal').rzad(19, y, 6, 1, 'regal');
  p.ob(4, 3, 'drabina').ob(22, 3, 'drabina').ob(9, 3, 'swiecznik').ob(17, 3, 'swiecznik');
  p.rzad(12, 6, 3, 1, 'biurko').ob(13, 5, 'tron', 1).ob(10, 5, 'globus').ob(16, 5, 'kwiat');
  for (const y of [9, 10]) p.ob(10, y, 'kanapa', 2).ob(16, y, 'kanapa', 1); p.rzad(12, 10, 3, 1, 'stol', 1).ob(13, 11, 'krzeslo', 3);
  for (const [x, y] of [[1, 16], [25, 16]]) p.ob(x, y, 'kwiat'); for (const x of [4, 22]) p.ob(x, 15, 'kanapa', 3).ob(x + 1, 15, 'kanapa', 3);
  p.drzwi(13, 17, 'prywatna', 5, 2, 0, 'Strefa prywatna'); p.start = [13, 14];
}
{
  const p = POKOJE.sypialnia = pokoj('Sypialnia Krula', 'Strefa prywatna Krula', 19, 14, 'parkiet').sciany();
  p.pod(5, 5, 9, 6, 'dywan');
  p.rzad(8, 3, 3, 3, 'loze').ob(7, 3, 'nocna').ob(11, 3, 'nocna').rzad(2, 2, 3, 1, 'garderoba').rzad(16, 2, 2, 1, 'regal').ob(14, 1, 'kominek');
  p.ob(6, 1, 'okno').ob(12, 1, 'okno').ob(1, 6, 'globus').ob(16, 6, 'kanapa', 1).ob(16, 7, 'kanapa', 1).ob(14, 6, 'stol').ob(13, 6, 'krzeslo', 2).ob(2, 9, 'kanapa', 2);
  for (const [x, y] of [[1, 12], [17, 12]]) p.ob(x, y, 'kwiat');
  p.drzwi(9, 13, 'prywatna', 18, 2, 0, 'Strefa prywatna'); p.start = [9, 10];
}
{
  // Wspólny stół całej rodziny: Krul i Krulowa pośrodku.
  const p = POKOJE.jadalnia = pokoj('Jadalnia', 'Wspólny stół rodziny krulewskiej', 25, 16, 'marmur').sciany();
  p.pod(3, 4, 19, 8, 'dywan2').rzad(6, 6, 13, 3, 'zastawa').ob(11, 5, 'tron', 1).ob(13, 5, 'tron', 1);
  for (const x of [7, 9, 15, 17]) p.ob(x, 5, 'krzeslo', 0); for (const x of [7, 9, 11, 13, 15, 17]) p.ob(x, 9, 'krzeslo', 3); p.ob(5, 7, 'krzeslo', 2).ob(19, 7, 'krzeslo', 1);
  p.ob(12, 1, 'kominek').rzad(2, 2, 3, 1, 'bufet').rzad(20, 2, 3, 1, 'bufet'); for (const x of [6, 18]) p.ob(x, 1, 'okno'); for (const x of [9, 15]) p.ob(x, 1, 'obraz', x); for (const x of [10, 14]) p.ob(x, 2, 'swiecznik');
  for (const [x, y] of [[1, 14], [23, 14], [1, 5], [23, 5]]) p.ob(x, y, 'kwiat');
  p.drzwi(12, 15, 'prywatna', 24, 2, 0, 'Strefa prywatna'); p.start = [12, 13];
}
{
  const p = POKOJE.rada = pokoj('Sala narad', 'Narady pod przewodnictwem Krula', 20, 16, 'parkiet').sciany();
  p.pod(4, 4, 12, 9, 'dywan2').rzad(6, 6, 8, 5, 'stol', 1);
  for (let x = 6; x < 14; x++) p.ob(x, 5, 'krzeslo', 0).ob(x, 11, 'krzeslo', 3);
  for (const y of [6, 8, 10]) p.ob(5, y, 'krzeslo', 2).ob(14, y, 'krzeslo', 1);
  p.ob(14, 8, 'tron', 1).rzad(8, 1, 4, 1, 'mapa');
  for (const x of [3, 5, 14, 16]) p.ob(x, 1, 'okno');
  for (const [x, y] of [[1, 2], [18, 2], [1, 14], [18, 14]]) p.ob(x, y, 'kwiat');
  p.drzwi(9, 15, 'biura', 25, 2, 0, 'Część biurowa');
  p.start = [9, 13];
}

// --- Katedra ----------------------------------------------------------------
{
  // Siedziba Arcybiskupa. Za ołtarzem spoczywa Kostur Wiecznego Ognia.
  const s = 15, p = POKOJE.katedra = pokoj('Katedra Światła Ignistrigona', 'Siedziba Arcybiskupa', 31, 34, 'szachownica').sciany();
  p.pod(5, 13, 21, 20, 'marmur').pod(5, 2, 21, 10, 'prezbiterium').pod(14, 7, 3, 27, 'dywan');
  p.ob(s, 4, 'kostur').rzad(13, 6, 5, 1, 'oltarz');
  // Tron Arcybiskupa i miejsce Krula, Obrońcy Wiary, a po bokach stalle dwunastu biskupów.
  p.ob(11, 4, 'tron', 1).ob(19, 4, 'tron', 1);
  for (const y of [5, 7, 9]) for (const x of [6, 8]) p.ob(x, y, 'krzeslo', 2).ob(30 - x, y, 'krzeslo', 1);
  p.ob(11, 12, 'mownica').ob(19, 12, 'chrzcielnica');
  // Ławy wiernych co drugi rząd.
  for (let y = 16; y < 30; y += 2) p.rzad(7, y, 6, 1, 'lawka', 3).rzad(18, y, 6, 1, 'lawka', 3);
  for (const y of [13, 18, 23, 28]) for (const x of [4, 26]) p.ob(x, y, 'kolumna');
  for (const [i, x] of [2, 5, 8, 11, 13, 15, 17, 19, 22, 25, 28].entries()) p.ob(x, 1, 'witraz', x === s ? 9 : i % 5);
  for (const y of [15, 20, 25]) p.ob(1, y, 'znicze').ob(29, y, 'znicze');
  for (const [x, y] of [[13, 3], [17, 3], [13, 13], [17, 13], [1, 3], [29, 3]]) p.ob(x, y, 'swiecznik');
  for (const [x, y] of [[1, 32], [29, 32]]) p.ob(x, y, 'kwiat');
  for (const [i, x] of [14, 15, 16].entries()) p.drzwi(x, 33, 'plac', i ? 16 : 15, 9, 0, i ? '' : 'Wyjście na plac');
  p.start = [s, 30];
}

// --- Wysoki Trybunał Koronny ------------------------------------------------
{
  // Piętnaście miejsc sędziowskich w podkowie: Prezes pośrodku, po czterech sędziów obok i po trzech z boków.
  const s = 17, p = POKOJE.trybunal = pokoj('Wysoki Trybunał Koronny', 'Sala rozpraw', 35, 28, 'marmur').sciany();
  p.pod(4, 2, 27, 11, 'podest').pod(9, 6, 17, 7, 'marmur').pod(16, 6, 3, 22, 'dywan').pod(5, 19, 25, 8, 'dywan2').pod(16, 19, 3, 9, 'dywan');
  for (let x = 9; x < 26; x += 2) p.ob(x, 3, 'krzeslo', 0);
  p.ob(s, 3, 'tron', 1).rzad(8, 4, 19, 1, 'prezydium');
  for (const y of [6, 8, 10]) { p.ob(6, y, 'lawa', 2).ob(28, y, 'lawa', 1); if (y < 10) p.ob(6, y + 1, 'pulpit', 2).ob(28, y + 1, 'pulpit', 1); }
  // Barierka dla zabierających głos, a za nią stoły wnioskodawcy i drugiej strony.
  p.rzad(16, 9, 3, 1, 'barierka', 1);
  for (const x of [8, 21]) { p.rzad(x, 14, 6, 1, 'stol', 1); for (const i of [0, 2, 4]) p.ob(x + i + (x > s ? 1 : 0), 15, 'krzeslo', 3); }
  // Publiczność.
  p.rzad(5, 18, 11, 1, 'barierka').rzad(19, 18, 11, 1, 'barierka');
  for (const y of [20, 22, 24]) p.rzad(7, y, 8, 1, 'lawka', 3).rzad(20, y, 8, 1, 'lawka', 3);
  for (const y of [5, 11, 17, 23]) p.ob(2, y, 'kolumna').ob(32, y, 'kolumna');
  p.ob(6, 3, 'temida').ob(28, 3, 'temida').ob(14, 2, 'choragiew').ob(20, 2, 'choragiew');
  for (const x of [2, 9, 12, 22, 25, 32]) p.ob(x, 1, 'okno');
  p.ob(5, 1, 'obraz', 1).ob(29, 1, 'obraz', 2);
  for (const x of [1, 33]) p.rzad(x, 13, 1, 1, 'regal').ob(x, 8, 'regal').ob(x, 26, 'kwiat').ob(x, 2, 'kwiat');
  p.herby.push(['korona', 17.5, 0]);
  for (const [i, x] of [16, 17, 18].entries()) p.drzwi(x, 27, 'plac', i ? 10 : 9, 37, 0, i ? '' : 'Wyjście na plac');
  p.start = [s, 24]; p.mownica = [s, 10];
}

// --- Urzędy -----------------------------------------------------------------
// Gabinet z biurkiem; drzwi prowadzą do holu na pole pod wejściem (hx, 2).
function gabinet(id, nazwa, opis, hol, hx, napis, styl, w = 15) {
  const p = POKOJE[id] = pokoj(nazwa, opis, w, 12, ['premier', 'palac'].includes(styl) ? 'parkiet' : 'plyty').sciany(); p.styl = styl;
  p.pod(4, 4, 7, 5, styl === 'premier' ? 'dywan' : 'dywan2').rzad(6, 5, 3, 1, 'biurko').ob(7, 4, 'krzeslo', 0).ob(6, 7, 'krzeslo', 3).ob(8, 7, 'krzeslo', 3);
  p.ob(5, 2, 'choragiew').ob(9, 2, 'choragiew').ob(1, 10, 'kwiat').ob(w - 2, 10, 'kwiat').drzwi(7, 11, hol, hx, 2, 0, napis);
  p.start = [7, 9]; return p;
}
{
  const p = POKOJE.kancelaria = pokoj('Kancelaria Premiera Korony', 'Hol i recepcja', 28, 15, 'marmur').sciany(); p.styl = 'premier';
  p.pod(13, 2, 2, 13, 'dywan').pod(3, 3, 22, 1, 'dywan');
  p.drzwi(13, 14, 'plac', 26, 37, 0, 'Wyjście').drzwi(14, 14, 'plac', 27, 37, 0).drzwi(13, 1, 'rzad', 12, 15, 3, 'Sala posiedzeń Rządu').drzwi(14, 1, 'rzad', 12, 15, 3);
  p.drzwi(3, 1, 'premier', 7, 10, 3, 'Premier Korony').drzwi(8, 1, 'wicepremier', 7, 10, 3, 'Wicepremier').drzwi(21, 1, 'szefkancelarii', 7, 10, 3, 'Szef Kancelarii');
  p.rzad(18, 7, 4, 1, 'stol', 1).ob(19, 6, 'krzeslo', 0).ob(21, 6, 'krzeslo', 0);
  for (const y of [6, 8, 10]) p.ob(3, y, 'kanapa', 2);
  for (const y of [5, 11]) for (const x of [10, 17]) p.ob(x, y, 'kolumna');
  for (const x of [5, 10, 18, 25]) p.ob(x, 1, 'okno'); for (const x of [6, 23]) p.ob(x, 1, 'obraz', x);
  for (const [x, y] of [[1, 2], [26, 2], [1, 13], [26, 13]]) p.ob(x, y, 'kwiat');
  for (const x of [12, 15]) p.ob(x, 2, 'choragiew');
  p.start = [13, 12];
  let g = gabinet('premier', 'Gabinet Premiera Korony', 'Kancelaria Premiera Korony', 'kancelaria', 3, 'Hol', 'premier');
  g.rzad(1, 2, 3, 1, 'regal').rzad(11, 2, 3, 1, 'regal').ob(7, 1, 'kominek').ob(12, 5, 'globus').ob(2, 6, 'kanapa', 2).ob(2, 7, 'kanapa', 2);
  g = gabinet('wicepremier', 'Gabinet Wicepremiera', 'Kancelaria Premiera Korony', 'kancelaria', 8, 'Hol', 'premier');
  g.rzad(1, 2, 3, 1, 'regal').ob(7, 1, 'okno').ob(12, 1, 'okno').ob(12, 6, 'kanapa', 1).ob(12, 7, 'kanapa', 1);
  g = gabinet('szefkancelarii', 'Gabinet Szefa Kancelarii', 'Kancelaria Premiera Korony', 'kancelaria', 21, 'Hol', 'premier');
  g.rzad(11, 2, 3, 1, 'regal').rzad(1, 2, 2, 1, 'szafa').ob(7, 1, 'okno').ob(2, 6, 'globus');
}
{
  // Siedemnastu ministrów i Premier u szczytu stołu.
  const p = POKOJE.rzad = pokoj('Sala posiedzeń Rządu Koronnego', 'Kancelaria Premiera Korony', 25, 17, 'parkiet').sciany(); p.styl = 'premier';
  p.pod(3, 4, 19, 9, 'dywan2').rzad(5, 6, 15, 5, 'stol', 1).ob(12, 5, 'tron', 1);
  for (const x of [6, 8, 10, 14, 16, 18]) p.ob(x, 5, 'krzeslo', 0).ob(x, 11, 'krzeslo', 3);
  p.ob(12, 11, 'krzeslo', 3); for (const y of [7, 9]) p.ob(4, y, 'krzeslo', 2).ob(20, y, 'krzeslo', 1);
  for (const x of [2, 5, 19, 22]) p.ob(x, 1, 'okno'); p.rzad(7, 1, 3, 1, 'mapa').rzad(15, 1, 3, 1, 'ekran');
  for (const x of [10, 14]) p.ob(x, 2, 'choragiew'); for (const [x, y] of [[1, 2], [23, 2], [1, 15], [23, 15]]) p.ob(x, y, 'kwiat');
  p.herby.push(['korona', 12.5, 0]); p.drzwi(12, 16, 'kancelaria', 13, 2, 0, 'Hol'); p.start = [12, 14];
}
{
  const p = POKOJE.armia = pokoj('Gmach Wielkiej Armii Koronnej', 'Sztab Generalny i ministerstwa wojskowe', 44, 15, 'plyty').sciany(); p.styl = 'wojsko';
  p.pod(21, 2, 2, 13, 'dywan').pod(2, 3, 40, 1, 'dywan').pod(22, 8, 21, 1, 'dywan');
  p.drzwi(21, 14, 'plac', 46, 37, 0, 'Wyjście').drzwi(22, 14, 'plac', 47, 37, 0).drzwi(21, 1, 'sztab', 13, 16, 3, 'Sztab Generalny').drzwi(22, 1, 'sztab', 13, 16, 3);
  const M = [['ladowe', 'Ministerstwo Wojsk Lądowych', 3, 'Wojska Lądowe'], ['armada', 'Ministerstwo Krulewskiej Armady', 9, 'Krulewska Armada'], ['powietrzne', 'Ministerstwo Sił Powietrznych i Obrony Przestrzeni', 15, 'Siły Powietrzne'],
    ['specjalne', 'Ministerstwo Koronnych Wojsk Specjalnych', 28, 'Wojska Specjalne'], ['stabilizacja', 'Ministerstwo Współpracy Wojskowej i Stabilizacji', 34, 'Współpraca Wojskowa'], ['logistyka', 'Ministerstwo Logistyki i Uzbrojenia Korony', 40, 'Logistyka i Uzbrojenie']];
  for (const [id, nazwa, x, napis] of M) {
    p.drzwi(x, 1, id, 7, 10, 3, napis);
    const g = gabinet(id, nazwa, 'Gabinet ministra-dowódcy', 'armia', x, 'Hol', 'wojsko');
    g.rzad(1, 2, 2, 1, 'szafa').rzad(12, 2, 2, 1, 'regal').rzad(6, 1, 3, 1, 'mapa').ob(2, 6, 'makieta', id).ob(12, 6, 'makieta', id);
  }
  p.drzwi(43, 8, 'wojskowe', 1, 7, 2, 'Służby wojskowe');
  for (const x of [6, 12, 18, 25, 31, 37]) p.ob(x, 5, 'kolumna').ob(x, 11, 'kolumna'); for (const x of [20, 23]) p.ob(x, 2, 'choragiew');
  for (const [x, k] of [[9, 'armada'], [15, 'powietrzne'], [28, 'ladowe'], [34, 'logistyka']]) p.ob(x, 11, 'makieta', k);
  for (const y of [7, 9]) p.ob(2, y, 'lawka', 2); for (const [x, y] of [[1, 2], [42, 2], [1, 13], [42, 13]]) p.ob(x, y, 'kwiat');
  p.start = [21, 12];
}
{
  // Sztab Generalny: przewodniczy Krul, obok Kanclerz Wojskowy; w składzie ministrowie-dowódcy i szefowie sztabów.
  const p = POKOJE.sztab = pokoj('Sala Sztabu Generalnego', 'Sztab Generalny Wielkiej Armii Koronnej', 27, 18, 'plyty').sciany(); p.styl = 'wojsko';
  p.pod(4, 3, 19, 11, 'dywan2').rzad(6, 6, 15, 5, 'stolmapa').ob(13, 5, 'tron', 1);
  for (const x of [7, 9, 11, 15, 17, 19]) p.ob(x, 5, 'krzeslo', 0); for (const x of [7, 9, 11, 13, 15, 17, 19]) p.ob(x, 11, 'krzeslo', 3); for (const y of [7, 9]) p.ob(5, y, 'krzeslo', 2).ob(21, y, 'krzeslo', 1);
  p.rzad(3, 1, 5, 1, 'ekran').rzad(19, 1, 5, 1, 'ekran').rzad(9, 1, 2, 1, 'mapa').rzad(16, 1, 2, 1, 'mapa'); for (const x of [11, 15]) p.ob(x, 2, 'choragiew');
  for (const y of [5, 9]) p.ob(1, y, 'szafa').ob(25, y, 'szafa'); for (const [x, y] of [[1, 2], [25, 2], [1, 16], [25, 16]]) p.ob(x, y, 'kwiat');
  p.herby.push(['korona', 13.5, 0]); p.drzwi(13, 17, 'armia', 21, 2, 0, 'Hol'); p.start = [13, 15];
}
{
  const p = POKOJE.wojskowe = pokoj('Służby wojskowe', 'Stanowiska szefów wojskowych służb i biur', 25, 14, 'plyty').sciany(); p.styl = 'sluzby';
  for (const x of [4, 8, 12, 16, 20]) p.ob(x, 4, 'krzeslo', 0).rzad(x - 1, 5, 3, 1, 'konsola').ob(x, 7, 'krzeslo', 3);
  p.rzad(3, 1, 6, 1, 'ekran').rzad(16, 1, 6, 1, 'ekran').rzad(11, 1, 3, 1, 'mapa').rzad(3, 11, 4, 1, 'szafa').rzad(18, 11, 4, 1, 'szafa').rzad(10, 11, 5, 1, 'stolmapa');
  p.drzwi(0, 7, 'armia', 42, 8, 1, 'Hol'); p.start = [2, 8];
}
{
  const p = POKOJE.sluzby = pokoj('Siedziba BBK i KOW', 'Biuro Bezpieczeństwa Krulestwa i Krulewska Organizacja Wywiadu', 28, 14, 'plyty').sciany(); p.styl = 'sluzby';
  p.pod(3, 3, 22, 1, 'dywan2').pod(13, 3, 2, 11, 'dywan2');
  p.drzwi(13, 13, 'plac', 63, 37, 0, 'Wyjście').drzwi(14, 13, 'plac', 64, 37, 0).drzwi(4, 1, 'bbk', 7, 10, 3, 'BBK').drzwi(10, 1, 'operacyjna', 11, 12, 3, 'Sala operacyjna').drzwi(17, 1, 'przesluchania', 5, 8, 3, 'Pokój przesłuchań').drzwi(23, 1, 'kow', 7, 10, 3, 'KOW');
  // Kontrola wejścia: przejść można tylko środkiem.
  p.rzad(1, 8, 12, 1, 'barierka').rzad(15, 8, 12, 1, 'barierka').ob(11, 6, 'krzeslo', 2).ob(16, 6, 'krzeslo', 1).rzad(20, 6, 3, 1, 'konsola').ob(21, 5, 'krzeslo', 0);
  for (const x of [3, 6]) p.ob(x, 11, 'lawka', 3); for (const x of [13, 14]) p.ob(x, 1, 'ekran'); for (const [x, y] of [[1, 2], [26, 2], [1, 12], [26, 12]]) p.ob(x, y, 'kwiat');
  p.start = [13, 11];
  let g = gabinet('bbk', 'Biuro Bezpieczeństwa Krulestwa', 'Gabinet Szefa BBK i stanowiska funkcjonariuszy', 'sluzby', 4, 'Hol', 'sluzby', 23);
  g.rzad(1, 2, 3, 1, 'szafa').rzad(6, 1, 3, 1, 'ekran').rzad(13, 1, 7, 1, 'ekran'); for (const x of [14, 18]) g.ob(x, 4, 'krzeslo', 0).rzad(x - 1, 5, 3, 1, 'konsola').ob(x, 8, 'krzeslo', 0).rzad(x - 1, 9, 3, 1, 'konsola');
  g = gabinet('kow', 'Krulewska Organizacja Wywiadu', 'Gabinet Szefa KOW i stanowiska funkcjonariuszy', 'sluzby', 23, 'Hol', 'sluzby', 23);
  g.rzad(1, 2, 3, 1, 'regal').rzad(6, 1, 3, 1, 'mapa').rzad(13, 1, 7, 1, 'mapa').ob(2, 6, 'globus'); for (const x of [14, 18]) g.ob(x, 4, 'krzeslo', 0).rzad(x - 1, 5, 3, 1, 'konsola').ob(x, 8, 'krzeslo', 0).rzad(x - 1, 9, 3, 1, 'konsola');
  const o = POKOJE.operacyjna = pokoj('Sala operacyjna', 'Wspólne działania BBK i KOW', 23, 14, 'plyty').sciany(); o.styl = 'sluzby';
  o.rzad(3, 1, 17, 1, 'ekran'); for (const y of [4, 8]) for (const x of [4, 8, 14, 18]) o.rzad(x - 1, y, 3, 1, 'konsola').ob(x, y + 1, 'krzeslo', 3);
  o.rzad(1, 6, 1, 1, 'szafa').ob(21, 6, 'szafa').drzwi(11, 13, 'sluzby', 10, 2, 0, 'Hol'); o.start = [11, 11];
  const q = POKOJE.przesluchania = pokoj('Pokój przesłuchań', 'Siedziba BBK i KOW', 11, 10, 'plyty').sciany(); q.styl = 'sluzby';
  q.rzad(4, 5, 3, 1, 'stol').ob(5, 4, 'krzeslo', 0).ob(4, 6, 'krzeslo', 3).ob(6, 6, 'krzeslo', 3).rzad(3, 1, 5, 1, 'okno').ob(1, 2, 'szafa').drzwi(5, 9, 'sluzby', 17, 2, 0, 'Hol'); q.start = [5, 7];
}

// --- Część biurowa Pałacu Krula ---------------------------------------------
{
  const p = POKOJE.biura = pokoj('Część biurowa Pałacu', 'Biura Pałacu Krula', 30, 13, 'marmur').sciany(); p.styl = 'palac';
  p.pod(1, 7, 25, 1, 'dywan'); for (const x of [5, 11, 18, 25]) p.pod(x, 2, 1, 6, 'dywan');
  p.drzwi(0, 7, 'hol', 26, 8, 1, 'Hol pałacowy').drzwi(5, 1, 'szefpalacu', 7, 10, 3, 'Szef Pałacu Krula').drzwi(11, 1, 'zastepca', 7, 10, 3, 'Zastępca Szefa');
  p.drzwi(18, 1, 'radabezp', 11, 14, 3, 'Rada Bezpieczeństwa Korony').drzwi(25, 1, 'rada', 9, 14, 3, 'Sala narad');
  for (const x of [8, 21]) p.rzad(x, 2, 2, 1, 'szafa'); p.rzad(14, 2, 2, 1, 'regal'); for (const x of [3, 28]) p.ob(x, 1, 'obraz', x); for (const x of [7, 13, 16, 23]) p.ob(x, 1, 'okno');
  for (const x of [7, 14, 21]) p.rzad(x, 10, 3, 1, 'biurko').ob(x + 1, 9, 'krzeslo', 0); for (const x of [2, 3]) p.ob(x, 11, 'lawka', 3);
  for (const [x, y] of [[1, 2], [28, 2], [28, 11], [12, 11], [19, 11]]) p.ob(x, y, 'kwiat');
  p.start = [3, 7];
  let g = gabinet('szefpalacu', 'Gabinet Szefa Pałacu Krula', 'Część biurowa Pałacu', 'biura', 5, 'Korytarz', 'palac');
  g.rzad(1, 2, 3, 1, 'regal').rzad(11, 2, 3, 1, 'regal').ob(7, 1, 'kominek').ob(12, 5, 'globus').ob(2, 6, 'kanapa', 2).ob(2, 7, 'kanapa', 2);
  g = gabinet('zastepca', 'Gabinet Zastępcy Szefa Pałacu Krula', 'Część biurowa Pałacu', 'biura', 11, 'Korytarz', 'palac');
  g.rzad(1, 2, 2, 1, 'szafa').rzad(12, 2, 2, 1, 'regal').ob(7, 1, 'okno').ob(3, 1, 'okno').ob(11, 1, 'okno').ob(12, 6, 'kanapa', 1).ob(12, 7, 'kanapa', 1);
}
{
  // Rada Bezpieczeństwa Korony wspiera Krula jako zwierzchnika sił zbrojnych; Krul zasiada pośrodku.
  const p = POKOJE.radabezp = pokoj('Rada Bezpieczeństwa Korony', 'Sala obrad w Pałacu Krula', 23, 16, 'parkiet').sciany(); p.styl = 'palac';
  p.pod(3, 4, 17, 9, 'dywan2').rzad(5, 6, 13, 4, 'stolmapa').ob(11, 5, 'tron', 1);
  for (const x of [6, 8, 14, 16]) p.ob(x, 5, 'krzeslo', 0); for (const x of [6, 8, 10, 12, 14, 16]) p.ob(x, 10, 'krzeslo', 3); for (const y of [7, 8]) p.ob(4, y, 'krzeslo', 2).ob(18, y, 'krzeslo', 1);
  p.rzad(2, 1, 5, 1, 'ekran').rzad(16, 1, 5, 1, 'ekran').rzad(8, 1, 2, 1, 'mapa').rzad(13, 1, 2, 1, 'mapa'); for (const x of [10, 12]) p.ob(x, 2, 'choragiew');
  for (const [x, y] of [[1, 2], [21, 2], [1, 14], [21, 14]]) p.ob(x, y, 'kwiat');
  p.herby.push(['korona', 11.5, 0]); p.drzwi(11, 15, 'biura', 18, 2, 0, 'Korytarz'); p.start = [11, 12];
}

// --- Ochrona i pojazdy (dekoracja, nie postacie) -----------------------------
// Wpis: rodzaj straży, a po nim miejsca [x, y, kierunek]. Uzbrojeni w karabiny stoją zawsze przodem, żeby w nikogo nie celować.
const STRAZ = {
  plac: { gwardia: [[35, 9, 0], [38, 9, 0]], swiatynna: [[14, 9, 0], [17, 9, 0], [14, 17, 0], [18, 17, 0]], zolnierz: [[56, 9, 0], [59, 9, 0], [55, 17, 0], [59, 17, 0], [34, 27, 2], [39, 27, 1], [34, 32, 2], [39, 32, 1], [8, 37, 0], [11, 37, 0], [45, 37, 0], [48, 37, 0]],
    bbk: [[29, 11, 0], [44, 11, 0], [25, 37, 0], [28, 37, 0], [24, 41, 0], [29, 41, 0], [62, 37, 0], [65, 37, 0]] },
  hol: { gwardia: [[10, 2, 0], [17, 2, 0], [1, 7, 2], [1, 9, 2], [26, 7, 1], [26, 9, 1], [12, 12, 2], [15, 12, 1]], bbk: [[6, 6, 0], [21, 6, 0]] },
  tron: { gwardia: [[9, 5, 0], [15, 5, 0], [10, 9, 2], [14, 9, 1], [10, 13, 2], [14, 13, 1], [10, 17, 2], [14, 17, 1], [11, 22, 2], [13, 22, 1]] },
  gabinet: { gwardia: [[6, 10, 2], [8, 10, 1]], bbk: [[4, 3, 0], [10, 3, 0]] }, prywatna: { gwardia: [[28, 6, 1], [28, 8, 1], [17, 2, 0], [19, 2, 0]] }, jadalnia: { gwardia: [[11, 14, 2], [13, 14, 1]] }, biura: { gwardia: [[1, 6, 2], [1, 8, 2], [17, 2, 0], [19, 2, 0]] }, radabezp: { gwardia: [[10, 14, 2], [12, 14, 1]] }, rada: { gwardia: [[8, 14, 2], [10, 14, 1]], bbk: [[3, 3, 0], [16, 3, 0]] },
  kuluary: { zolnierz: [[11, 11, 2], [14, 11, 1], [11, 2, 0], [14, 2, 0]] }, senat: { zolnierz: [[22, 37, 2], [26, 37, 1]] },
  katedra: { gwardia: [[18, 4, 0], [20, 4, 0]], swiatynna: [[13, 32, 0], [17, 32, 0], [9, 11, 0], [21, 11, 0]] }, trybunal: { zolnierz: [[15, 26, 2], [19, 26, 1]] },
  kancelaria: { bbk: [[12, 13, 2], [15, 13, 1], [11, 2, 0], [16, 2, 0]] }, premier: { bbk: [[6, 10, 2], [8, 10, 1]] }, rzad: { bbk: [[11, 15, 2], [13, 15, 1], [3, 3, 0], [21, 3, 0]] },
  armia: { zolnierz: [[20, 13, 2], [23, 13, 1], [4, 2, 0], [10, 2, 0], [16, 2, 0], [27, 2, 0], [33, 2, 0], [39, 2, 0], [42, 7, 1], [42, 9, 1]] }, sztab: { zolnierz: [[12, 16, 2], [14, 16, 1], [3, 3, 0], [23, 3, 0]] }, wojskowe: { zolnierz: [[1, 6, 2], [1, 8, 2]] },
  sluzby: { bbk: [[12, 12, 2], [15, 12, 1], [12, 7, 0], [15, 7, 0], [5, 2, 0], [22, 2, 0]] }, bbk: { bbk: [[6, 10, 2], [8, 10, 1]] }, kow: { bbk: [[6, 10, 2], [8, 10, 1]] }, operacyjna: { bbk: [[10, 12, 2], [12, 12, 1]] }, przesluchania: { bbk: [[8, 4, 1]] },
  ...Object.fromEntries(['ladowe', 'armada', 'powietrzne', 'specjalne', 'stabilizacja', 'logistyka'].map(n => [n, { zolnierz: [[6, 10, 2], [8, 10, 1]] }]))
};
for (const [n, s] of Object.entries(STRAZ)) for (const [rodzaj, l] of Object.entries(s)) for (const [x, y, k] of l) { if (POKOJE[n].obiekty[y * POKOJE[n].w + x]) throw new Error(`Straż na zajętym polu: ${n} ${x},${y}`); POKOJE[n].ob(x, y, 'straz', rodzaj + (rodzaj === 'gwardia' ? k : 0)); }
// Patrole żołnierzy: zamknięte trasy z narożników i miejsca startu (ułamek trasy), po dwóch w parze.
const para = (dl, ...l) => l.flatMap(m => [m, m + 1.4 / dl]);
Object.assign(POKOJE.plac, { patrole: [
  { trasa: [[13, 13], [60, 13], [60, 22], [13, 22]], miejsca: para(112, 0, .5) },
  { trasa: [[5, 39], [68, 39], [68, 40], [5, 40]], miejsca: para(128, .1, .45) },
  { trasa: [[38, 24], [35, 24], [35, 37], [38, 37]], miejsca: para(32, 0) }] });
POKOJE.armia.patrole = [{ trasa: [[3, 4], [40, 4], [40, 9], [3, 9]], miejsca: para(84, 0, .5) }];
POKOJE.katedra.patrole = [{ kto: 'swiatynna', trasa: [[3, 14], [27, 14], [27, 31], [3, 31]], miejsca: [0, .5] }];
// Pojazdy stoją przy krawędzi drogi; kierunek 1 w lewo, 2 w prawo.
for (const [o, sz, l] of [['limuzyna', 5, [[24, 11, 2], [45, 11, 1], [19, 41, 2], [30, 41, 1], [50, 41, 1]]], ['radiowoz', 3, [[7, 11, 2], [64, 11, 1], [13, 41, 2], [58, 41, 2], [66, 41, 1]]]]) for (const [x, y, k] of l) POKOJE.plac.rzad(x, y, sz, 1, o, k);

export const obiekt = (p, x, y) => p.obiekty[y * p.w + x];
export function wolne(p, x, y) {
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return false;
  const o = obiekt(p, x, y);
  return !o || !LITE.has(o.o);
}
// Na tych polach postać siada; wynik to kierunek, w którym patrzy.
export function siedzenie(p, x, y) {
  const o = obiekt(p, x, y);
  if (!o) return -1;
  if (o.o === 'tron') return p === POKOJE.rada ? 1 : 0;
  return ['lawa', 'krzeslo', 'lawka', 'kanapa'].includes(o.o) ? o.k : -1;
}
// Najbliższe wolne pole, żeby postacie nie stały jedna na drugiej.
export function najblizsze(p, x, y, zajete = () => false) {
  for (let r = 0; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const i = x + dx, j = y + dy;
    if (wolne(p, i, j) && !p.przejscia[i + ',' + j] && !zajete(i, j)) return [i, j];
  }
  return p.start;
}
export const GATUNKI = { czlowiek: 'Człowiek', swinka: 'Świnka', sowa: 'Strigallor', zaba: 'Żaba', sum: 'Sum', binturong: 'Binturong', kirin: 'Kirin', kwiatosmok: 'Kwiatosmok', kot: 'Kot', smok: 'Smok', elf: 'Elf', krasnolud: 'Krasnolud', drzewiec: 'Drzewiec', niedzwiedz: 'Niedźwiedź', lew: 'Lew', pies: 'Pies', kapibara: 'Kapibara', bobr: 'Bóbr', kret: 'Kret', wieloryb: 'Wieloryb', zolw: 'Żółw', pingwin: 'Pingwin', papuga: 'Papuga', orzel: 'Orzeł', kruk: 'Kruk', kasztan: 'Kasztan', balwan: 'Bałwan', bot: 'Bot' };
export const NAKRYCIA = { brak: 'Bez nakrycia', korona: 'Korona', diadem: 'Diadem', kapelusz: 'Kapelusz', melonik: 'Melonik', cylinder: 'Cylinder', beret: 'Beret', biret: 'Biret', mitra: 'Mitra', kaptur: 'Kaptur', maska: 'Kaptur i maska', mitramaska: 'Mitra, kaptur i maska', admiral: 'Kapelusz admiralski', helm: 'Hełm', skrzydlaty: 'Hełm skrzydlaty', poroze: 'Kapelusz z porożem', spiczasty: 'Kapelusz maga' };
export const STROJE = { szata: 'Szata', plaszcz: 'Płaszcz z gronostajem', garnitur: 'Garnitur', mundur: 'Mundur', suknia: 'Suknia', toga: 'Toga', lewoslawna: 'Szata lewosławna', zbroja: 'Zbroja', sweter: 'Sweter' };
// Szczegóły wyglądu: klucz w zapisie postaci, nazwa i możliwe wartości.
export const SZCZEGOLY = {
  f: ['Włosy', { krotkie: 'Krótkie', dlugie: 'Długie', kok: 'Kok', lysy: 'Bez włosów' }],
  b: ['Zarost', { brak: 'Brak', broda: 'Broda', dluga: 'Długa broda', pejsy: 'Broda i pejsy', wasy: 'Wąsy', kozia: 'Wąsy i kozia bródka', zarost: 'Lekki zarost' }],
  ok: ['Okulary', { brak: 'Brak', okulary: 'Okulary', ciemne: 'Ciemne okulary', monokl: 'Monokl' }],
  p: ['W ręku', { brak: 'Nic', kostur: 'Kostur z kamieniem', krzyz: 'Kostur z krzyżem', laska: 'Laska', regalia: 'Berło i miecz', bulawa: 'Buława', miecz: 'Miecz', szabla: 'Szabla', mlot: 'Młot', mlottopor: 'Młot i topór', widly: 'Widły', flaga: 'Flaga Korony', berloz: 'Berło ze znakiem kobiety', torebka: 'Torebka', ksiega: 'Księga' }],
  z: ['Wzór stroju', { brak: 'Gładki', prazki: 'Prążki', tecza: 'Tęcza', gwiazdy: 'Krąg gwiazd', barwy: 'Barwy Korony', medale: 'Odznaczenia', szarfa: 'Szarfa', krzyz: 'Krzyż', anarchia: 'Znak anarchii', partia: 'Znak republikanów', moro: 'Kamuflaż' }],
  sk: ['Skrzydła', { brak: 'Brak', skrzydla: 'Jedna para', podwojne: 'Dwie pary' }]
};
// Kolory dodatkowe; puste pole oznacza kolor domyślny (albo brak peleryny).
export const KOLORY = { o: 'Oczy', bk: 'Zarost', nk: 'Nakrycie', pk: 'Przedmiot', pl: 'Peleryna' };
export const GESTY = { uklon: 'Ukłon', brawa: 'Brawa', reka: 'Ręka w górę', usmiech: 'Uśmiech', zlosc: 'Oburzenie', pytanie: 'Zdziwienie' };
