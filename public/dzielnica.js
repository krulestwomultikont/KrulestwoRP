// Dzielnica Willowa na zachód od Placu Krulewskiego: rezydencje, galeria handlowa, restauracja, spa i kino.
// Z tego pliku korzysta i serwer, i przeglądarka. Rysunki są w luksus.js.
export const AUTA = { kabriolet: 4, sedan: 4 }; // Samochody widziane z boku: długość w polach.

export function budujDzielnice(POKOJE, pokoj) {
  {
    // Od północy: trzy posiadłości, Aleja Lipowa, usługi z galerią pośrodku, druga ulica, niżej park między dwiema posiadłościami, a na samym południu kino.
    const p = POKOJE.dzielnica = pokoj('Dzielnica Willowa', 'Luksusowe rezydencje, galeria i usługi na zachód od Placu Krulewskiego', 88, 85, 'trawa'); p.dwor = p.ulica = true;
    for (const y of [22, 43, 61, 79]) p.pod(1, y, y > 60 ? 85 : 87, 5, 'chodnik'); for (const x of [22, 61]) p.pod(x, 22, 5, 62, 'chodnik');
    for (const y of [23, 44, 62, 80]) p.pod(2, y, y > 60 ? 83 : 86, 3, 'asfalt'); for (const x of [23, 62]) p.pod(x, 23, 3, 60, 'asfalt');
    for (const [y, cy] of [[23, 25], [24, 25], [25, 26], [44, 42], [45, 43], [46, 44]]) p.drzwi(87, y, 'plac', 1, cy, 2, y === 23 || y === 44 ? 'Plac Krulewski' : '');
    // Posiadłość: żywopłot z bramą, podjazd i gmach.
    const dom = (x1, x2, y1, y2, brama, f, x, y, sz, wy) => {
      p.rzad(x1, y1, x2 - x1 + 1, 1, 'zywoplot').rzad(x1, y1, 1, y2 - y1 + 1, 'zywoplot').rzad(x2, y1, 1, y2 - y1 + 1, 'zywoplot');
      for (let i = x1; i <= x2; i++) if (i < brama || i > brama + 3) p.ob(i, y2, i === brama - 1 || i === brama + 4 ? 'filar' : 'zywoplot');
      p.pod(brama, y + wy - 1, 4, y2 - y - wy + 2, 'jasny').rzad(x, y, sz, wy, 'fasada', f);
    };
    dom(1, 20, 2, 21, 9, 'cisy', 3, 4, 16, 7); dom(28, 59, 1, 21, 42, 'lipowa', 33, 3, 22, 8); dom(67, 86, 2, 21, 74, 'bursztyn', 68, 4, 16, 7); dom(1, 20, 48, 60, 9, 'staw', 3, 50, 16, 7); dom(67, 86, 48, 60, 74, 'rozana', 68, 50, 16, 7);
    p.drzwi(10, 10, 'willacisy', 11, 13, 3, 'Willa Pod Cisami').drzwi(11, 10, 'willacisy', 12, 13, 3).drzwi(43, 10, 'zosia', 15, 16, 3, 'Rezydencja Lipowa').drzwi(44, 10, 'zosia', 16, 16, 3).drzwi(75, 10, 'willabursztyn', 11, 13, 3, 'Dwór Bursztynowy').drzwi(76, 10, 'willabursztyn', 12, 13, 3);
    p.drzwi(10, 56, 'willastaw', 11, 13, 3, 'Willa Srebrny Staw').drzwi(11, 56, 'willastaw', 12, 13, 3).drzwi(75, 56, 'willarozana', 11, 13, 3, 'Posiadłość Różana').drzwi(76, 56, 'willarozana', 12, 13, 3);
    // Ogrody posiadłości.
    p.rzad(3, 13, 6, 4, 'basen').rzad(4, 18, 1, 2, 'lezak').rzad(6, 18, 1, 2, 'lezak').ob(5, 18, 'parasol').rzad(15, 13, 4, 3, 'altana').rzad(14, 19, 4, 1, 'kabriolet', 1).rzad(4, 11, 4, 1, 'kwietnik', 0).rzad(14, 11, 4, 1, 'kwietnik', 2);
    p.pod(38, 13, 12, 5, 'jasny').rzad(42, 14, 4, 3, 'fontanna').rzad(30, 13, 6, 4, 'basen').rzad(31, 18, 1, 2, 'lezak').rzad(33, 18, 1, 2, 'lezak').ob(32, 18, 'parasol').rzad(53, 13, 4, 3, 'altana').rzad(52, 18, 6, 2, 'kwietnik', 3).rzad(47, 19, 4, 1, 'sedan', 1);
    p.rzad(34, 11, 6, 1, 'kwietnik', 0).rzad(48, 11, 6, 1, 'kwietnik', 1); for (const [x, y] of [[41, 11], [46, 11], [37, 13], [50, 13], [37, 17], [50, 17], [41, 19], [46, 18]]) p.ob(x, y, 'topiary', y === 11 ? 1 : 0);
    p.rzad(69, 13, 4, 3, 'altana').rzad(79, 13, 6, 4, 'basen').rzad(80, 18, 1, 2, 'lezak').rzad(82, 18, 1, 2, 'lezak').ob(81, 18, 'parasol').rzad(69, 19, 4, 1, 'sedan', 2).rzad(69, 11, 4, 1, 'kwietnik', 1).rzad(79, 11, 4, 1, 'kwietnik', 3);
    p.rzad(4, 58, 4, 1, 'kabriolet', 2).rzad(14, 57, 5, 2, 'kwietnik', 2).rzad(69, 57, 4, 2, 'kwietnik', 0).rzad(80, 58, 4, 1, 'kabriolet', 1);
    for (const [x, y] of [[8, 11], [13, 11], [8, 19], [13, 19], [73, 11], [78, 11], [73, 19], [78, 19], [8, 58], [13, 58], [73, 58], [78, 58]]) if (!p.obiekty[y * p.w + x]) p.ob(x, y, 'topiary');
    // Usługi przy placyku.
    p.pod(28, 39, 32, 4, 'jasny').pod(2, 39, 20, 4, 'jasny').pod(66, 39, 21, 4, 'jasny');
    p.rzad(30, 30, 28, 9, 'fasada', 'galeria').drzwi(43, 38, 'galeria', 23, 28, 3, 'Galeria „Złota Aleja”').drzwi(44, 38, 'galeria', 24, 28, 3).rzad(40, 36, 8, 1, 'telebim');
    p.rzad(4, 31, 16, 8, 'fasada', 'restauracja').drzwi(11, 38, 'restauracja', 13, 16, 3, 'Restauracja „Złoty Bażant”').drzwi(12, 38, 'restauracja', 14, 16, 3);
    p.rzad(68, 31, 16, 8, 'fasada', 'perla').drzwi(75, 38, 'spa', 12, 15, 3, 'Salon urody i spa „Perła”').drzwi(76, 38, 'spa', 13, 15, 3);
    for (const x of [5, 16]) p.ob(x, 40, 'stol', 1).ob(x - 1, 40, 'krzeslo', 2).ob(x + 1, 40, 'krzeslo', 1).ob(x + 2, 41, 'parasol'); p.rzad(80, 41, 4, 1, 'sedan', 1);
    for (const [x, y, k] of [[34, 40, 0], [53, 40, 0], [70, 40, 0]]) p.ob(x, y, 'lawka', k); for (const x of [30, 40, 47, 57]) p.ob(x, 39, 'topiary', 1); for (const x of [32, 36, 51, 55]) p.ob(x, 39, 'kwietnik', 1);
    // Duży telebim na końcu ulicy, między posiadłościami.
    p.pod(60, 19, 7, 3, 'chodnik').rzad(60, 19, 7, 1, 'telebim');
    // Park ze stawem.
    p.pod(42, 47, 4, 15, 'jasny').pod(28, 56, 32, 2, 'jasny');
    ['..~~~~~..', '.~~~~~~~.', '~~~~~~~~~', '.~~~~~~~.', '..~~~~...'].forEach((l, j) => [...l].forEach((z, i) => z === '~' && p.ob(30 + i, 50 + j, 'woda', { '3,1': 1, '6,2': 2, '2,3': 2, '5,3': 1 }[i + ',' + j] || 0)));
    p.rzad(50, 51, 4, 3, 'altana').rzad(47, 58, 5, 2, 'kwietnik', 3).rzad(36, 58, 5, 2, 'kwietnik', 0).ob(43, 52, 'pomnik');
    for (const [x, y, k] of [[41, 50, 1], [46, 50, 2], [41, 54, 1], [46, 54, 2], [33, 55, 3], [55, 55, 3]]) p.ob(x, y, 'lawka', k);
    for (const [x, y] of [[29, 49], [39, 49], [48, 49], [57, 50], [58, 54], [29, 59], [33, 59], [55, 59], [58, 59], [2, 29], [21, 29], [28, 28], [34, 28], [53, 28], [59, 28], [66, 29], [86, 29], [2, 34], [21, 34], [28, 34], [59, 34], [66, 34], [86, 34], [23, 4], [25, 8], [23, 12], [25, 16], [61, 5], [65, 8], [62, 12], [30, 4], [57, 4], [30, 9], [57, 9], [2, 67], [12, 67], [58, 67], [75, 67], [2, 73], [2, 77], [20, 67], [20, 73], [28, 74], [59, 74], [67, 67], [86, 67], [86, 72], [86, 77], [84, 67], [2, 84], [12, 84], [34, 84], [44, 84], [54, 84], [70, 84], [82, 84]]) p.ob(x, y, 'drzewo');
    for (const [x, y] of [[4, 27], [14, 27], [21, 20], [27, 20], [27, 28], [36, 27], [51, 27], [60, 28], [70, 27], [80, 27], [27, 38], [60, 38], [21, 42], [66, 42], [31, 48], [40, 48], [47, 48], [56, 48], [27, 58], [60, 58], [21, 59], [66, 59], [36, 66], [52, 66], [8, 66], [20, 66], [68, 66], [80, 66], [40, 18], [47, 17], [27, 78], [36, 78], [51, 78], [60, 78], [21, 78], [66, 78], [8, 78], [80, 78], [27, 70], [60, 70]]) p.ob(x, y, 'latarnia');
    // Kino „Korona” z placykiem i parkingiem, po drugiej stronie skwer.
    p.pod(29, 77, 30, 2, 'jasny').rzad(30, 67, 28, 10, 'fasada', 'kino').drzwi(43, 76, 'kino', 14, 13, 3, 'Kino „Korona”').drzwi(44, 76, 'kino', 15, 13, 3);
    p.pod(68, 69, 17, 9, 'asfalt').rzad(69, 71, 4, 1, 'sedan', 1).rzad(75, 71, 4, 1, 'kabriolet', 1).rzad(80, 71, 4, 1, 'sedan', 1).rzad(69, 75, 4, 1, 'kabriolet', 2).rzad(80, 75, 4, 1, 'sedan', 2).pod(75, 78, 4, 1, 'asfalt');
    p.pod(9, 68, 4, 11, 'jasny').pod(4, 72, 14, 3, 'jasny').rzad(9, 71, 4, 3, 'fontanna').rzad(4, 69, 4, 2, 'kwietnik', 1).rzad(14, 69, 4, 2, 'kwietnik', 3).rzad(4, 76, 4, 2, 'kwietnik', 2).rzad(14, 76, 4, 2, 'kwietnik', 0); for (const [x, k] of [[5, 2], [16, 1]]) p.ob(x, 73, 'lawka', k); for (const x of [31, 39, 48, 56]) p.ob(x, 77, 'topiary', 1);
    p.start = [84, 24]; p.napisy = [[63.5, 21.6, 'TVKorona']];
  }
  {
    // Galeria: u góry cztery salony i telebim, pośrodku pasaż z fontanną, na dole kawiarnia i delikatesy.
    const p = POKOJE.galeria = pokoj('Galeria „Złota Aleja”', 'Salony, kawiarnia i delikatesy w Dzielnicy Willowej', 48, 30, 'marmur').sciany(); p.styl = 'galeria';
    for (const [a, b, o] of [[1, 9, 4], [11, 18, 13], [29, 36, 31], [38, 46, 41]]) { p.pod(a, 2, b - a + 1, 8, 'parkiet'); for (let x = a; x <= b; x++) if (x < o || x > o + 2) p.ob(x, 9, 'witryna'); }
    for (const x of [10, 19, 28, 37]) p.rzad(x, 2, 1, 8, 'sciana', 1);
    p.pod(20, 2, 8, 9, 'szachownica').rzad(20, 1, 8, 1, 'telebim'); p.rzad(22, 12, 4, 3, 'fontanna');
    p.rzad(4, 4, 3, 1, 'gablota').rzad(2, 6, 1, 2, 'gablota', 1).rzad(8, 6, 1, 2, 'gablota', 2).ob(2, 1, 'lustro').ob(8, 1, 'lustro').ob(5, 1, 'obraz', 1);
    for (const [x, y, k] of [[11, 3, 0], [18, 3, 1], [11, 6, 2], [18, 6, 3]]) p.ob(x, y, 'manekin', k); p.rzad(13, 6, 3, 1, 'wieszak').ob(12, 1, 'lustro').ob(16, 1, 'lustro');
    p.rzad(29, 2, 8, 1, 'polka').rzad(30, 6, 1, 2, 'gablota', 1).rzad(35, 6, 1, 2, 'gablota', 2); p.rzad(38, 2, 9, 1, 'regal').rzad(39, 5, 2, 1, 'regal').rzad(44, 5, 2, 1, 'regal').ob(42, 7, 'kanapa', 3);
    p.pod(1, 23, 15, 6, 'parkiet').rzad(2, 25, 4, 1, 'bufet'); for (const [x, y] of [[9, 24], [13, 24], [9, 27], [13, 27]]) p.ob(x, y, 'stol', 1).ob(x - 1, y, 'krzeslo', 2).ob(x + 1, y, 'krzeslo', 1);
    p.pod(32, 23, 15, 6, 'szachownica').rzad(35, 28, 11, 1, 'polka').rzad(41, 25, 5, 1, 'bufet').rzad(34, 25, 2, 1, 'skrzynia', 1);
    for (const x of [3, 14, 33, 44]) p.ob(x, 11, 'lawka', 0); for (const [x, y] of [[20, 9], [27, 9], [17, 23], [30, 23], [1, 28], [20, 28], [27, 28], [21, 12], [26, 12], [31, 28]]) p.ob(x, y, 'kwiat'); for (const x of [20, 27]) p.ob(x, 11, 'swiecznik');
    p.drzwi(23, 29, 'dzielnica', 43, 39, 0, 'Wyjście').drzwi(24, 29, 'dzielnica', 44, 39, 0).drzwi(0, 21, 'dzielnica', 31, 41, 0).drzwi(47, 21, 'dzielnica', 56, 41, 0);
    p.napisy = [[5.5, 8.7, 'Jubiler „Brylant”'], [14.5, 8.7, 'Dom Mody „Aksamit”'], [32.5, 8.7, 'Perfumeria „Irys”'], [42.5, 8.7, 'Księgarnia „Foliant”'], [4, 23.2, 'Kawiarnia „Promenada”'], [43.5, 23.2, 'Delikatesy „Smakosz”'], [2.6, 19.9, 'Wyjście boczne'], [45.4, 19.9, 'Wyjście boczne']];
    p.start = [23, 26];
  }
  {
    // Foyer kina: kasa i bufet po lewej, plakaty na ścianie, pośrodku wejście na salę.
    const p = POKOJE.kino = pokoj('Kino „Korona”', 'Foyer z kasą i bufetem w Dzielnicy Willowej', 30, 16, 'szachownica').sciany(); p.styl = 'kino';
    p.pod(13, 2, 4, 14, 'dywan').pod(20, 6, 8, 6, 'granat').rzad(2, 5, 7, 1, 'bufet').rzad(1, 2, 3, 1, 'polka').ob(9, 3, 'popcorn').ob(9, 5, 'popcorn'); for (const [x, k] of [[5, 0], [8, 1], [11, 0], [18, 1], [21, 0], [24, 1]]) p.ob(x, 1, 'afisz', k);
    for (const [x, y, k] of [[21, 7, 2], [21, 9, 2], [26, 7, 1], [26, 9, 1], [23, 11, 3], [24, 11, 3], [3, 11, 3], [4, 11, 3], [7, 11, 3], [8, 11, 3]]) p.ob(x, y, 'kanapa', k); p.rzad(23, 8, 2, 1, 'stol', 1); for (const [x, y] of [[12, 2], [17, 2], [1, 14], [28, 14], [28, 2], [11, 14], [18, 14]]) p.ob(x, y, 'kwiat'); for (const [x, y] of [[12, 5], [17, 5], [12, 8], [17, 8]]) p.ob(x, y, 'swiecznik');
    p.drzwi(14, 1, 'kinosala', 16, 22, 3, 'Sala kinowa').drzwi(15, 1, 'kinosala', 17, 22, 3).drzwi(14, 15, 'dzielnica', 43, 77, 0, 'Wyjście').drzwi(15, 15, 'dzielnica', 44, 77, 0); p.start = [14, 11];
    // Sala: ekran zajmuje całą ścianę, fotele stoją co drugi rząd przy środkowym przejściu.
    const q = POKOJE.kinosala = pokoj('Sala kinowa', 'Kliknij ekran albo naciśnij E, aby włączyć film', 34, 24, 'granat').sciany(); q.styl = 'kino'; q.caly = true;
    q.pod(16, 10, 2, 14, 'dywan').rzad(1, 1, 32, 10, 'ekrankino'); for (let y = 12; y <= 20; y += 2) for (let x = 4; x <= 29; x++) if (x < 15 || x > 18) q.ob(x, y, 'kanapa', 3); for (const y of [11, 15, 19]) q.ob(1, y, 'swiecznik').ob(32, y, 'swiecznik');
    q.drzwi(16, 23, 'kino', 14, 2, 0, 'Foyer').drzwi(17, 23, 'kino', 15, 2, 0); q.start = [16, 21];
  }
  {
    const p = POKOJE.restauracja = pokoj('Restauracja „Złoty Bażant”', 'Kuchnia koronna w Dzielnicy Willowej', 28, 18, 'parkiet').sciany(); p.styl = 'restauracja';
    p.pod(12, 6, 4, 12, 'dywan2').pod(1, 2, 7, 4, 'podest').rzad(3, 3, 3, 2, 'fortepian').rzad(11, 3, 7, 1, 'bufet').rzad(21, 2, 5, 1, 'polka');
    for (const y of [7, 10, 13]) for (const x of [3, 8, 19, 24]) p.ob(x, y, 'stol', 1).ob(x - 1, y, 'krzeslo', 2).ob(x + 1, y, 'krzeslo', 1);
    for (const x of [9, 19]) p.ob(x, 1, 'okno'); for (const x of [2, 7, 12, 16]) p.ob(x, 1, 'obraz', x); p.ob(14, 1, 'kominek'); for (const x of [10, 18]) p.ob(x, 2, 'swiecznik'); for (const [x, y] of [[1, 16], [26, 16], [11, 16], [16, 16], [26, 5]]) p.ob(x, y, 'kwiat'); for (const [x, y] of [[8, 9], [19, 9]]) p.ob(x, y, 'zyrandol');
    p.drzwi(13, 17, 'dzielnica', 11, 39, 0, 'Wyjście').drzwi(14, 17, 'dzielnica', 12, 39, 0); p.start = [13, 14];
  }
  {
    const p = POKOJE.spa = pokoj('Salon urody i spa „Perła”', 'Fryzjer, zabiegi i strefa basenowa', 26, 17, 'marmur').sciany(); p.styl = 'spa';
    p.rzad(16, 4, 6, 4, 'basen').rzad(16, 9, 1, 2, 'lezak').rzad(18, 9, 1, 2, 'lezak').rzad(20, 9, 1, 2, 'lezak').rzad(14, 2, 1, 9, 'witryna').rzad(23, 2, 2, 1, 'polka');
    for (const x of [2, 5, 8]) p.ob(x, 1, 'lustro').ob(x, 3, 'krzeslo', 3); for (const x of [11, 17, 20]) p.ob(x, 1, x === 11 ? 'obraz' : 'okno', 2); p.pod(11, 11, 4, 6, 'dywan2').rzad(3, 9, 4, 1, 'biurko').rzad(1, 5, 1, 2, 'polka');
    for (const x of [7, 9]) p.ob(x, 13, 'kanapa', 3); for (const [x, y] of [[1, 15], [24, 15], [10, 15], [15, 15], [24, 4], [12, 2], [24, 11]]) p.ob(x, y, 'kwiat');
    p.drzwi(12, 16, 'dzielnica', 75, 39, 0, 'Wyjście').drzwi(13, 16, 'dzielnica', 76, 39, 0); p.start = [12, 13];
  }
  // Salony pozostałych posiadłości: ten sam układ, inne wyposażenie i kolory. Właścicieli może tam wprowadzić administrator.
  for (const [id, nazwa, styl, podl, dyw, [dx, dy], w] of [['willacisy', 'Willa Pod Cisami', 'willa1', 'parkiet', 'dywan2', [10, 11], 0], ['willabursztyn', 'Dwór Bursztynowy', 'willa2', 'parkiet', 'dywan', [75, 11], 1], ['willastaw', 'Willa Srebrny Staw', 'willa3', 'marmur', 'granat', [10, 57], 2], ['willarozana', 'Posiadłość Różana', 'willa4', 'szachownica', 'dywan', [75, 57], 3]]) {
    const p = POKOJE[id] = pokoj(nazwa, 'Salon prywatnej posiadłości w Dzielnicy Willowej', 24, 15, podl).sciany(), l = w % 2, X = (x, sz = 1) => l ? 24 - x - sz : x; p.styl = styl;
    p.pod(X(2, 9), 4, 9, 6, dyw).pod(11, 10, 2, 5, dyw).ob(X(6), 1, 'kominek').ob(X(3), 6, 'kanapa', l ? 1 : 2).ob(X(3), 7, 'kanapa', l ? 1 : 2).ob(X(9), 6, 'kanapa', l ? 2 : 1).ob(X(9), 7, 'kanapa', l ? 2 : 1).rzad(X(5, 3), 7, 3, 1, 'stol', 1);
    p.rzad(X(15, 5), 7, 5, 1, 'stol', 1); for (const x of [15, 17, 19]) p.ob(X(x), 6, 'krzeslo', 0).ob(X(x), 8, 'krzeslo', 3); p.ob(X(17), 5, 'zyrandol');
    if (w === 0) p.rzad(18, 2, 5, 1, 'regal').ob(20, 11, 'globus'); if (w === 1) p.rzad(2, 11, 3, 2, 'fortepian').rzad(1, 2, 3, 1, 'regal'); if (w === 2) p.rzad(16, 11, 4, 1, 'bufet').rzad(17, 1, 4, 1, 'ekran'); if (w === 3) p.rzad(2, 11, 3, 1, 'bufet').rzad(3, 1, 1, 1, 'lustro');
    for (const x of [4, 8, 14, 21]) if (!p.obiekty[24 + X(x)] || p.obiekty[24 + X(x)].o === 'sciana') p.ob(X(x), 1, 'okno'); for (const x of [2, 10, 12, 16]) if (p.obiekty[24 + X(x)].o === 'sciana') p.ob(X(x), 1, 'obraz', x + w);
    for (const [x, y] of [[1, 13], [22, 13], [9, 13], [14, 13]]) p.ob(x, y, 'kwiat'); for (const x of [5, 7]) if (!p.obiekty[48 + X(x)]) p.ob(X(x), 2, 'swiecznik');
    p.drzwi(11, 14, 'dzielnica', dx, dy, 0, 'Ogród').drzwi(12, 14, 'dzielnica', dx + 1, dy, 0); p.start = [11, 11];
  }
  {
    // Rezydencja Zosi: duży salon, za nim jej pokój.
    const p = POKOJE.zosia = pokoj('Rezydencja Lipowa', 'Salon w posiadłości Zosi', 32, 18, 'marmur').sciany(); p.styl = 'zosia';
    p.pod(3, 5, 11, 7, 'granat').pod(15, 2, 2, 16, 'dywan').ob(8, 1, 'kominek'); for (const y of [7, 9]) p.ob(4, y, 'kanapa', 2).ob(12, y, 'kanapa', 1); p.rzad(7, 8, 3, 1, 'stol', 1).ob(8, 10, 'kanapa', 3);
    p.rzad(20, 7, 7, 1, 'stol', 1); for (const x of [20, 22, 24, 26]) p.ob(x, 6, 'krzeslo', 0).ob(x, 8, 'krzeslo', 3); p.rzad(24, 12, 3, 2, 'fortepian').ob(23, 13, 'krzeslo', 2).rzad(26, 2, 5, 1, 'regal').rzad(2, 14, 4, 1, 'bufet');
    p.rzad(20, 1, 4, 1, 'telebim'); for (const x of [2, 5, 11, 29]) p.ob(x, 1, x === 29 ? 'obraz' : 'okno'); for (const x of [13, 18]) p.ob(x, 1, 'obraz', x); for (const x of [7, 9]) p.ob(x, 2, 'swiecznik'); for (const [x, y] of [[8, 6], [23, 5]]) p.ob(x, y, 'zyrandol');
    for (const [x, y] of [[13, 4], [18, 4], [13, 13], [18, 13]]) p.ob(x, y, 'kolumna'); for (const [x, y] of [[1, 2], [1, 16], [30, 16], [14, 16], [17, 16], [30, 10]]) p.ob(x, y, 'kwiat');
    p.drzwi(15, 1, 'zosiapokoj', 9, 12, 3, 'Pokój Zosi').drzwi(16, 1, 'zosiapokoj', 10, 12, 3).drzwi(15, 17, 'dzielnica', 43, 11, 0, 'Ogród').drzwi(16, 17, 'dzielnica', 44, 11, 0); p.start = [15, 13];
    const q = POKOJE.zosiapokoj = pokoj('Pokój Zosi', 'Rezydencja Lipowa', 20, 14, 'parkiet').sciany(); q.styl = 'zosia';
    q.pod(5, 5, 9, 6, 'dywan').rzad(8, 3, 3, 3, 'loze').ob(7, 5, 'nocna').ob(11, 5, 'nocna').rzad(14, 2, 5, 1, 'garderoba').rzad(1, 2, 3, 1, 'regal').rzad(2, 6, 3, 1, 'biurko').ob(3, 5, 'krzeslo', 0).ob(5, 1, 'lustro').ob(12, 1, 'lustro').ob(7, 1, 'okno').ob(10, 1, 'okno').ob(16, 7, 'kanapa', 1).ob(16, 8, 'kanapa', 1).ob(14, 8, 'stol').ob(17, 11, 'manekin', 0);
    for (const [x, y] of [[1, 12], [18, 12], [6, 2], [12, 2]]) q.ob(x, y, 'kwiat'); q.drzwi(9, 13, 'zosia', 15, 2, 0, 'Salon').drzwi(10, 13, 'zosia', 16, 2, 0); q.start = [9, 10];
  }
}

// Ulic i galerii pilnuje KKOP.
export const STRAZ_DZIELNICA = {
  dzielnica: { kkop: [[85, 22, 0], [85, 26, 0], [85, 43, 0], [42, 39, 0], [45, 39, 0], [2, 22, 0], [2, 43, 0], [42, 77, 0], [45, 77, 0]] },
  kino: { kkop: [[13, 13, 0], [16, 13, 0]] },
  galeria: { kkop: [[22, 28, 0], [25, 28, 0], [21, 9, 0], [26, 9, 0]] }
};
const para = (dl, ...l) => l.flatMap(m => [m, m + 1.4 / dl]);
export const PATROLE_DZIELNICA = {
  dzielnica: [{ kto: 'kkop', trasa: [[24, 23], [63, 23], [63, 46], [24, 46]], miejsca: para(124, 0, .5) }, { kto: 'kkop', trasa: [[4, 24], [84, 24], [84, 25], [4, 25]], miejsca: para(162, .2, .7) }, { kto: 'kkop', trasa: [[4, 63], [83, 63], [83, 64], [4, 64]], miejsca: para(160, .1, .6) }, { kto: 'kkop', trasa: [[31, 41], [56, 41], [56, 42], [31, 42]], miejsca: para(52, 0) }, { kto: 'kkop', trasa: [[4, 81], [83, 81], [83, 82], [4, 82]], miejsca: para(160, .3, .8) }],
  galeria: [{ kto: 'kkop', trasa: [[2, 10], [45, 10], [45, 16], [2, 16]], miejsca: para(98, 0, .5) }]
};
// Postać grywalna: serwer tworzy ją raz, przy pierwszym uruchomieniu z tą dzielnicą.
export const ZOSIA = { imie: 'Zosia', tytul: 'właścicielka Rezydencji Lipowej', pokoj: 'zosia', x: 15, y: 9, k: 0, wyglad: { g: 'czlowiek', s: '#f0c8a4', w: '#e0b860', f: 'dlugie', st: 'suknia', u: '#4a6fa8', d: '#f0c64a', p: 'torebka', pk: '#c46a86' } };
