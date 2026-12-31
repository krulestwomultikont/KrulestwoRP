// Naczelne Dowództwo KEFO, helicarrier „Duma Krula Multikont” oraz podróże: konwój rządowy i samolot transportowy.
// Z tego pliku korzysta i serwer, i przeglądarka. Rysunki maszyn są w pojazdy.js.
export const WSIADANIE = 5000; // Tyle czasu mają kolejne osoby, żeby zdążyć na ten sam kurs.
// Obrys maszyny widzianej z góry, dziobem w górę: # to pole zajęte.
export const MASZYNY = {
  mysliwiec: ['..#..', '..#..', '.###.', '#####', '#####', '.###.'],
  bombowiec: ['.....#.....', '....###....', '..#######..', '###########', '##..###..##'],
  smiglowiec: ['..#..', '.###.', '.###.', '.###.', '..#..', '..#..', '.###.'],
  transportowiec: ['......#......', '.....###.....', '.....###.....', '.....###.....', '#############', '#############', '#############', '.....###.....', '.....###.....', '...#######...', '...#######...', '.....#.#.....', '.....#.#.....']
};
// Pojazdy widziane z boku: długość w polach.
export const POJAZDY = { transporter: 5, mrap: 4, czolg: 5, cysterna: 5 };
// Helicarrier z dziobem w lewo: smukły dziób z długim pasem, szeroki kadłub, skośny pas od rufy, nadbudówka i cztery gondole z wirnikami.
export const POKLAD = [[4, 30.5], [22, 27.5], [28, 23.5], [63, 22.5], [70, 20.5], [104, 18.5], [110, 29.5], [96, 41.8], [92, 52], [85, 55], [70, 54], [57, 53], [53.5, 47.5], [28, 47.5], [22, 45.5], [4, 42.5]];
export const PAS2 = { x: 80.5, y: 35, dl: 58, sz: 9, kat: -.372 };
// Gondole: środek wirnika, strona (-1 górna, 1 dolna) i rząd, w którym wysięgnik styka się z kadłubem.
export const WIRNIKI = [[36, 14.5, -1, 25], [77, 11.5, -1, 22], [36, 56, 1, 46], [77, 62.5, 1, 52]];
const wPolu = (x, y) => { let w = false; for (let i = 0, j = POKLAD.length - 1; i < POKLAD.length; j = i++) { const [a, b] = POKLAD[i], [c, d] = POKLAD[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) w = !w; } return w; };
export const naPokladzie = (x, y) => [[.2, .3], [.8, .3], [.2, .9], [.8, .9]].every(([a, b]) => wPolu(x + a, y + b));

export function budujKefo(POKOJE, pokoj, gabinet) {
  const maszyna = (p, co, x, y) => { (p.maszyny ||= []).push({ co, x, y }); MASZYNY[co].forEach((w, j) => [...w].forEach((z, i) => { if (z === '#') p.ob(x + i, y + j, 'blok'); })); };
  {
    // Baza: na północy dowództwo, hangary i wieża, pośrodku płyta postojowa, na południu pas startowy.
    const p = POKOJE.kefo = pokoj('Naczelne Dowództwo KEFO', 'Baza wojskowa Koronnej Ekspansywnej Floty Obronnej', 96, 62, 'trawa'); p.dwor = true;
    p.pod(0, 14, 94, 4, 'asfalt').pod(3, 18, 90, 28, 'beton').pod(3, 46, 90, 2, 'asfalt').pod(3, 48, 90, 7, 'pas').pod(40, 12, 16, 7, 'plyty').pod(46, 18, 4, 28, 'plyty').pod(8, 12, 12, 2, 'beton').pod(76, 12, 12, 2, 'beton').pod(66, 12, 5, 2, 'plyty');
    p.rzad(35, 3, 26, 9, 'fasada', 'kefo').rzad(6, 4, 16, 8, 'fasada', 'hangar1').rzad(74, 4, 16, 8, 'fasada', 'hangar2').rzad(66, 3, 5, 9, 'fasada', 'wieza');
    p.drzwi(47, 11, 'kefodow', 16, 12, 3, 'Naczelne Dowództwo KEFO').drzwi(48, 11, 'kefodow', 17, 12, 3);
    // Ogrodzenie z bramą od zachodu.
    p.rzad(0, 1, 96, 1, 'plot').rzad(0, 59, 96, 1, 'plot'); for (let y = 2; y < 59; y++) { if (y < 13 || y > 18) p.ob(1, y, 'plot', 1); p.ob(94, y, 'plot', 1); }
    p.ob(1, 13, 'lampa').ob(1, 18, 'lampa').rzad(0, 14, 1, 4, 'szlaban');
    for (const x of [5, 12, 19, 26]) for (const y of [20, 28]) maszyna(p, 'mysliwiec', x, y);
    for (const x of [5, 13, 21, 29]) maszyna(p, 'smiglowiec', x, 37);
    maszyna(p, 'bombowiec', 52, 20); maszyna(p, 'bombowiec', 64, 20); maszyna(p, 'bombowiec', 58, 27); maszyna(p, 'transportowiec', 79, 20);
    for (const [x, y, o] of [[53, 37, 'czolg'], [60, 37, 'czolg'], [67, 37, 'czolg'], [53, 41, 'transporter'], [60, 41, 'transporter'], [67, 41, 'mrap'], [76, 41, 'cysterna'], [84, 41, 'cysterna']]) p.rzad(x, y, POJAZDY[o], 1, o, 2);
    // Konwój po przyjeździe stoi przodem do bramy.
    p.rzad(4, 16, 4, 1, 'mrap', 1).rzad(9, 16, 5, 1, 'transporter', 1).rzad(15, 16, 5, 1, 'limuzyna', 1).rzad(21, 16, 5, 1, 'transporter', 1); p.konwoj = [4, 25, 16];
    for (const x of [41, 54]) p.ob(x, 13, 'choragiew').ob(x, 19, 'choragiew'); for (const x of [43, 52]) p.ob(x, 13, 'topiary');
    for (const [x, y] of [[32, 13], [63, 13], [24, 13], [90, 13], [4, 35], [35, 19], [35, 27], [35, 35], [45, 35], [51, 19], [51, 34], [77, 19], [77, 35], [92, 35], [4, 45], [20, 45], [36, 45], [58, 45], [74, 45], [92, 45], [10, 56], [28, 56], [47, 56], [66, 56], [84, 56]]) p.ob(x, y, 'lampa');
    for (const [x, y] of [[33, 21], [34, 21], [33, 22], [33, 30], [34, 30], [74, 28], [75, 28], [75, 29], [73, 41], [73, 42], [38, 44], [39, 44]]) p.ob(x, y, 'skrzynia', (x + y) % 3);
    for (const [x, y] of [[4, 3], [26, 5], [29, 9], [32, 4], [63, 5], [72, 9], [92, 4], [24, 8], [4, 57], [18, 57], [36, 57], [55, 57], [75, 57], [91, 57]]) p.ob(x, y, 'drzewo');
    p.start = [47, 15];
    p.odjazdy = [{ strefa: [15, 15, 5, 1], pojazd: [15, 14, 5, 3], trasa: 'konwojz', napis: 'E: wsiądź do limuzyny, powrót do stolicy' }, { strefa: [84, 33, 3, 2], pojazd: [82, 22, 7, 11], trasa: 'lotdo', napis: 'E: wejdź na pokład, lot na Dumę Krula Multikont' }];
    p.napisy = [[17.5, 13.7, 'Konwój do stolicy'], [85.5, 35.4, 'Transport na „Dumę Krula Multikont”'], [14, 11.4, 'Hangar nr 1'], [82, 11.4, 'Hangar nr 2'], [68.5, 11.4, 'Wieża kontroli lotów']];
  }
  {
    const p = POKOJE.kefodow = pokoj('Gmach dowództwa KEFO', 'Hol Naczelnego Dowództwa', 34, 15, 'stal').sciany(); p.styl = 'kefo';
    p.pod(16, 2, 2, 13, 'granat').pod(2, 4, 30, 1, 'granat'); p.godlo = [17, 8.2];
    p.drzwi(16, 14, 'kefo', 47, 12, 0, 'Płyta bazy').drzwi(17, 14, 'kefo', 48, 12, 0).drzwi(16, 1, 'kefoco', 14, 16, 3, 'Centrum operacyjne').drzwi(17, 1, 'kefoco', 14, 16, 3).drzwi(27, 1, 'kefoodprawa', 11, 12, 3, 'Sala odpraw');
    gabinet('kefogab', 'Gabinet Naczelnego Dowódcy KEFO', 'Gmach dowództwa KEFO', 'kefodow', 6, 'Hol dowództwa', 'kefo'); p.drzwi(6, 1, 'kefogab', 7, 10, 3, 'Naczelny Dowódca');
    p.rzad(9, 1, 5, 1, 'ekran').rzad(20, 1, 5, 1, 'ekran').rzad(2, 1, 2, 1, 'mapa').rzad(30, 1, 2, 1, 'mapa');
    for (const x of [10, 23]) p.ob(x, 6, 'kolumna').ob(x, 11, 'kolumna'); for (const x of [15, 18]) p.ob(x, 2, 'choragiew');
    p.rzad(4, 8, 4, 1, 'biurko').ob(5, 7, 'krzeslo', 0).ob(28, 8, 'makieta', 'armada').ob(28, 11, 'makieta', 'powietrzne').ob(5, 11, 'makieta', 'stabilizacja');
    for (const y of [7, 9]) p.ob(32, y, 'lawka', 1); for (const [x, y] of [[1, 2], [32, 2], [1, 13], [32, 13]]) p.ob(x, y, 'kwiat'); p.start = [17, 12];
  }
  {
    const p = POKOJE.kefoco = pokoj('Centrum operacyjne KEFO', 'Dowodzenie misjami stabilizacyjnymi i flotą', 29, 18, 'stal').sciany(); p.styl = 'kefo';
    p.pod(9, 6, 11, 6, 'granat').rzad(10, 7, 9, 4, 'stolmapa').rzad(3, 1, 9, 1, 'ekran').rzad(17, 1, 9, 1, 'ekran').rzad(13, 1, 3, 1, 'mapa');
    for (const x of [3, 6, 9, 17, 20, 23]) p.rzad(x, 3, 2, 1, 'konsola').ob(x, 4, 'krzeslo', 3); for (const x of [11, 13, 15, 17]) p.ob(x, 6, 'krzeslo', 0).ob(x, 11, 'krzeslo', 3);
    for (const y of [7, 10, 13]) p.ob(2, y, 'konsola').ob(26, y, 'konsola').ob(3, y, 'krzeslo', 1).ob(25, y, 'krzeslo', 2);
    p.rzad(5, 15, 3, 1, 'szafa').rzad(21, 15, 3, 1, 'szafa'); p.drzwi(14, 17, 'kefodow', 16, 2, 0, 'Hol'); p.start = [14, 15];
  }
  {
    const p = POKOJE.kefoodprawa = pokoj('Sala odpraw', 'Odprawy załóg lotniczych KEFO', 23, 14, 'stal').sciany(); p.styl = 'kefo';
    p.rzad(6, 1, 11, 1, 'ekran').ob(11, 3, 'mownica').ob(5, 2, 'choragiew').ob(17, 2, 'choragiew').rzad(2, 1, 2, 1, 'mapa').rzad(19, 1, 2, 1, 'mapa');
    for (const y of [6, 8, 10]) p.rzad(4, y, 6, 1, 'lawka', 3).rzad(13, y, 6, 1, 'lawka', 3); p.ob(2, 4, 'makieta', 'powietrzne').ob(20, 4, 'makieta', 'armada'); p.drzwi(11, 13, 'kefodow', 27, 2, 0, 'Hol'); p.start = [11, 11];
  }
  {
    // Pokład startowy nad chmurami. Poza pokładem jest niebo, na które nie da się wejść.
    const p = POKOJE.duma = pokoj('Duma Krula Multikont', 'Helicarrier KEFO, pokład startowy', 114, 75, 'niebo'); p.dwor = p.niebo = true;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (!naPokladzie(x, y)) p.ob(x, y, 'blok');
    p.rzad(62, 21, 14, 8, 'fasada', 'nadbudowka').drzwi(68, 28, 'dumakor', 15, 10, 3, 'Wnętrze okrętu').drzwi(69, 28, 'dumakor', 16, 10, 3); p.rzad(45, 24, 16, 5, 'blok');
    maszyna(p, 'transportowiec', 77, 38); for (const x of [29, 36]) maszyna(p, 'mysliwiec', x, 26); for (const x of [28, 34, 40, 46]) maszyna(p, 'mysliwiec', x, 41); maszyna(p, 'mysliwiec', 60, 38); maszyna(p, 'mysliwiec', 97, 22); for (const [x, y] of [[79, 20], [87, 20], [69, 46]]) maszyna(p, 'smiglowiec', x, y);
    for (const [x, y] of [[6, 33], [6, 40], [15, 31], [15, 42], [24, 29], [24, 44], [43, 29], [54, 30], [61, 30], [76, 30], [57, 51], [66, 48], [76, 52], [88, 51], [91, 40], [94, 28], [104, 30], [34, 40], [45, 40]]) p.ob(x, y, 'lampa');
    for (const [x, y] of [[42, 25], [42, 26], [27, 33], [27, 32], [77, 28], [78, 28], [60, 50], [61, 50], [61, 51], [90, 46], [90, 47], [102, 21]]) p.ob(x, y, 'skrzynia', (x + y) % 3);
    p.godlo = [48, 37]; p.start = [68, 31];
    p.odjazdy = [{ strefa: [82, 51, 3, 2], pojazd: [80, 40, 7, 11], trasa: 'lotz', napis: 'E: wejdź na pokład, powrót do bazy KEFO' }]; p.napisy = [[83.5, 53.6, 'Transport do bazy KEFO']];
  }
  {
    const p = POKOJE.dumakor = pokoj('Duma Krula Multikont, śródokręcie', 'Główny korytarz helicarriera', 32, 13, 'stal').sciany(); p.styl = 'duma';
    p.pod(2, 5, 29, 2, 'granat').pod(15, 2, 2, 11, 'granat');
    p.drzwi(15, 12, 'duma', 68, 29, 0, 'Pokład startowy').drzwi(16, 12, 'duma', 69, 29, 0).drzwi(15, 1, 'dumamostek', 15, 16, 3, 'Mostek').drzwi(16, 1, 'dumamostek', 15, 16, 3).drzwi(6, 1, 'dumakww', 11, 12, 3, 'Koronny Wywiad Wojskowy').drzwi(31, 5, 'dumahangar', 1, 11, 2, 'Hangar').drzwi(31, 6, 'dumahangar', 1, 12, 2).drzwi(25, 1, 'dumamesa', 10, 11, 3, 'Mesa');
    p.rzad(9, 1, 4, 1, 'ekran').rzad(19, 1, 4, 1, 'ekran').rzad(2, 1, 2, 1, 'iluminator').rzad(28, 1, 2, 1, 'iluminator');
    for (const x of [3, 10, 21, 28]) p.ob(x, 9, 'szafa'); for (const [x, y] of [[4, 9], [22, 9], [23, 9]]) p.ob(x, y, 'skrzynia', x % 3); for (const x of [14, 17]) p.ob(x, 2, 'choragiew'); p.start = [15, 9];
  }
  {
    // Mostek: panoramiczne okna, stanowiska załogi, podest dowódcy i stół holograficzny.
    const p = POKOJE.dumamostek = pokoj('Mostek Dumy Krula Multikont', 'Dowodzenie helicarrierem', 31, 18, 'stal').sciany(); p.styl = 'duma';
    p.rzad(3, 1, 25, 1, 'iluminator').pod(11, 6, 9, 4, 'podest').pod(9, 11, 13, 5, 'granat');
    for (const x of [4, 7, 10, 13, 16, 19, 22, 25]) p.rzad(x, 3, 2, 1, 'konsola').ob(x, 4, 'krzeslo', 3); p.ob(15, 7, 'tron', 1).ob(13, 8, 'konsola').ob(17, 8, 'konsola');
    p.rzad(12, 12, 7, 2, 'holo'); for (const x of [13, 17]) p.ob(x, 11, 'krzeslo', 0);
    for (const y of [7, 10, 13]) p.ob(2, y, 'konsola').ob(28, y, 'konsola').ob(3, y, 'krzeslo', 1).ob(27, y, 'krzeslo', 2);
    p.drzwi(15, 17, 'dumakor', 15, 2, 0, 'Korytarz'); p.start = [15, 15];
  }
  {
    const p = POKOJE.dumakww = pokoj('Komórka Koronnego Wywiadu Wojskowego', 'Rozpoznanie i analiza zagrożeń', 23, 14, 'plyty').sciany(); p.styl = 'sluzby';
    p.rzad(3, 1, 6, 1, 'ekran').rzad(14, 1, 6, 1, 'ekran').rzad(10, 1, 3, 1, 'mapa').rzad(8, 5, 7, 3, 'holo'); for (const x of [9, 11, 13]) p.ob(x, 8, 'krzeslo', 3);
    for (const y of [4, 7, 10]) p.ob(2, y, 'konsola').ob(20, y, 'konsola').ob(3, y, 'krzeslo', 1).ob(19, y, 'krzeslo', 2); p.rzad(4, 12, 4, 1, 'szafa').rzad(15, 12, 4, 1, 'szafa');
    p.drzwi(11, 13, 'dumakor', 6, 2, 0, 'Korytarz'); p.start = [11, 11];
  }
  {
    const p = POKOJE.dumahangar = pokoj('Hangar Dumy Krula Multikont', 'Obsługa i uzbrojenie maszyn pokładowych', 42, 24, 'beton').sciany(); p.styl = 'duma';
    for (const x of [5, 13, 21]) maszyna(p, 'mysliwiec', x, 4); maszyna(p, 'smiglowiec', 30, 3); for (const x of [5, 13]) maszyna(p, 'mysliwiec', x, 15); maszyna(p, 'bombowiec', 23, 15);
    p.rzad(36, 3, 4, 1, 'szafa').rzad(36, 6, 3, 1, 'konsola').ob(37, 7, 'krzeslo', 3).rzad(9, 1, 5, 1, 'ekran').rzad(26, 1, 5, 1, 'ekran');
    for (const [x, y] of [[38, 18], [39, 18], [38, 19], [39, 20], [20, 21], [21, 21], [3, 21], [11, 9], [19, 9], [36, 14], [37, 14]]) p.ob(x, y, 'skrzynia', (x + y) % 3);
    p.drzwi(0, 11, 'dumakor', 30, 5, 1, 'Korytarz').drzwi(0, 12, 'dumakor', 30, 6, 1); p.start = [2, 12];
  }
  {
    const p = POKOJE.dumamesa = pokoj('Mesa załogi', 'Posiłki i odpoczynek między wachtami', 21, 13, 'plyty').sciany(); p.styl = 'duma';
    p.rzad(6, 1, 9, 1, 'iluminator'); for (const y of [4, 8]) for (const x of [3, 12]) { p.rzad(x, y, 6, 1, 'stol', 1); for (const i of [0, 2, 4]) p.ob(x + i, y - 1, 'krzeslo', 0).ob(x + i, y + 1, 'krzeslo', 3); }
    p.rzad(1, 2, 3, 1, 'bufet').ob(19, 2, 'kwiat').ob(19, 11, 'kwiat'); p.drzwi(10, 12, 'dumakor', 25, 2, 0, 'Korytarz'); p.start = [10, 10];
  }
  // --- Podróże -------------------------------------------------------------------
  // Pasażer przebywa w osobnym pomieszczeniu, więc rozmowa w drodze jest słyszana tylko przez współpasażerów. cel: gdzie wysiada.
  const trasa = (id, nazwa, opis, o) => { const p = POKOJE[id] ||= pokoj(nazwa, opis, 9, 5, 'granat'); Object.assign(p, { nazwa, opis }); p.podroz = o; p.start = [4, 2]; };
  for (const id of ['konwojdo', 'konwojz']) {
    // Droga ze stolicy do bazy: gmachy, latarnie, las, most i brama.
    const p = POKOJE[id] = pokoj('', '', 190, 22, 'trawa'); p.dwor = true; p.styl = 'kefo'; p.pod(0, 13, 190, 4, 'asfalt').pod(0, 11, 62, 2, 'bruk').pod(0, 17, 62, 1, 'bruk');
    p.rzad(2, 2, 14, 6, 'fasada', 'katedra').rzad(18, 0, 28, 9, 'fasada', 'palac').rzad(48, 2, 14, 6, 'fasada', 'senat').pod(7, 8, 4, 3, 'bruk').pod(28, 9, 8, 2, 'bruk').pod(53, 8, 4, 3, 'bruk').rzad(66, 3, 18, 6, 'fasada', 'gospoda');
    for (let x = 3; x < 62; x += 8) p.ob(x, 12, 'latarnia').ob(x + 4, 18, 'latarnia'); for (let x = 1; x < 62; x += 5) p.ob(x, 20, x % 2 ? 'drzewo' : 'krzak');
    // Rzeka z mostem.
    p.pod(112, 0, 9, 22, 'rzeka').pod(111, 13, 11, 4, 'asfalt').rzad(111, 12, 11, 1, 'barierka').rzad(111, 17, 11, 1, 'barierka');
    for (let x = 64; x < 168; x++) for (const y of [2, 4, 7, 10, 19, 21]) { const l = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1; if ((x < 110 || x > 122) && !(x < 86 && y < 11) && l < (x > 84 ? .34 : .14)) p.ob(x, y, l < .27 ? 'drzewo' : 'krzak'); }
    // Baza: ogrodzenie z bramą.
    p.pod(170, 0, 20, 13, 'beton').pod(170, 17, 20, 5, 'beton'); for (let y = 0; y < 22; y++) if (y < 12 || y > 17) p.ob(169, y, 'plot', 1); p.ob(169, 12, 'lampa').ob(169, 17, 'lampa').rzad(172, 4, 16, 8, 'fasada', 'hangar1').ob(171, 19, 'lampa').ob(182, 19, 'lampa').rzad(174, 19, 5, 1, 'transporter', 2);
    for (const x of [171, 184]) p.ob(x, 12, 'straz', 'zolnierz0');
  }
  trasa('konwojdo', 'Limuzyna rządowa', 'Konwój do Naczelnego Dowództwa KEFO', { rodzaj: 'konwoj', kier: 1, ms: 26000, cel: ['kefo', 17, 15, 0] });
  trasa('konwojz', 'Limuzyna rządowa', 'Konwój do Tarkwinogrodu', { rodzaj: 'konwoj', kier: -1, ms: 26000, cel: ['plac', 18, 27, 3] });
  trasa('lotdo', 'Samolot transportowy KEFO', 'Lot na Dumę Krula Multikont', { rodzaj: 'lot', z: 'kefo', na: 'duma', ms: 27000, cel: ['duma', 83, 52, 0] });
  trasa('lotz', 'Samolot transportowy KEFO', 'Lot do bazy KEFO', { rodzaj: 'lot', z: 'duma', na: 'kefo', ms: 27000, cel: ['kefo', 85, 35, 0] });
  // Postój konwoju w stolicy: zatoka na południe od placyku przed katedrą.
  const q = POKOJE.plac; q.pod(0, 27, 29, 2, 'bruk').rzad(5, 28, 4, 1, 'mrap', 1).rzad(10, 28, 5, 1, 'transporter', 1).rzad(16, 28, 5, 1, 'limuzyna', 1).rzad(22, 28, 5, 1, 'transporter', 1); q.konwoj = [5, 26, 28];
  q.odjazdy = [{ strefa: [16, 27, 5, 1], pojazd: [16, 26, 5, 3], trasa: 'konwojdo', napis: 'E: wsiądź do limuzyny, wyjazd do dowództwa KEFO' }]; q.napisy = [...(q.napisy || []), [18.5, 29.6, 'Konwój do Naczelnego Dowództwa KEFO']];
}
const front = (l, k = 0) => l.map(([x, y]) => [x, y, k]);
// Szyk żołnierzy na placu apelowym bazy.
const szyk = []; for (let y = 23; y <= 33; y += 2) for (let x = 37; x <= 43; x += 2) szyk.push([x, y, 0]);
export const STRAZ_KEFO = {
  kefo: { zolnierz: [...szyk, ...front([[45, 12], [50, 12], [2, 13], [2, 19], [82, 35], [89, 35], [11, 13], [17, 13], [79, 13], [85, 13], [66, 13], [70, 13]])],
    oficer: [[40, 21, 0], [44, 15, 2], [51, 15, 1], [52, 16, 1], [30, 19, 1], [57, 34, 2], [59, 34, 1], [72, 34, 0], [35, 24, 2], [35, 31, 2], [11, 27, 0], [25, 35, 0], [77, 25, 2], [88, 34, 0], [63, 16, 1], [28, 14, 2]], pilot: [[10, 26, 0], [24, 26, 2], [25, 26, 1], [17, 35, 0], [63, 33, 2], [64, 33, 1], [12, 41, 0], [36, 41, 1], [83, 38, 0]], mechanik: [[11, 22, 1], [18, 30, 2], [31, 33, 1], [51, 26, 2], [76, 27, 0], [78, 39, 0], [27, 41, 1]] },
  kefodow: { zolnierz: front([[14, 13], [19, 13], [14, 2], [19, 2]]), oficer: [[8, 3, 0], [12, 9, 2], [13, 9, 1], [21, 10, 0], [25, 6, 1], [30, 9, 0]] },
  kefoco: { zolnierz: front([[12, 16], [16, 16]]), oficer: [[8, 8, 2], [20, 9, 1], [5, 11, 0], [23, 12, 0], [13, 13, 3], [16, 13, 3]] }, kefogab: { zolnierz: front([[6, 10], [8, 10]]), oficer: [[4, 3, 0]] }, kefoodprawa: { oficer: [[9, 3, 0], [2, 11, 2]], pilot: [[20, 7, 1], [20, 9, 1], [2, 7, 2]] },
  duma: { zolnierz: front([[66, 30], [71, 30], [81, 52], [86, 52], [5, 32], [5, 41], [13, 32], [13, 41], [26, 31], [35, 32], [56, 49], [74, 51], [89, 49], [95, 36], [105, 27], [92, 22], [44, 30]]),
    oficer: [[64, 32, 2], [65, 32, 1], [73, 32, 0], [57, 30, 0], [20, 40, 0], [21, 32, 1], [39, 40, 0], [77, 34, 2], [94, 32, 0], [88, 36, 1], [63, 48, 0]], agent: [[74, 30, 1], [59, 32, 2], [52, 32, 0], [91, 44, 0]], pilot: [[34, 31, 1], [33, 45, 0], [45, 45, 0], [85, 26, 2], [96, 26, 0], [59, 43, 0]], mechanik: [[28, 31, 2], [41, 30, 1], [39, 45, 2], [66, 42, 1], [67, 50, 2], [75, 47, 1], [92, 27, 1], [76, 41, 2], [91, 42, 1]] },
  dumakor: { zolnierz: front([[13, 11], [18, 11], [4, 2], [8, 2]]), oficer: [[12, 8, 0], [20, 4, 2], [21, 4, 1], [27, 8, 0]], agent: [[7, 4, 0]] },
  dumamostek: { zolnierz: front([[13, 16], [17, 16]]), oficer: [[12, 7, 2], [18, 7, 1], [10, 13, 2], [20, 13, 1], [6, 6, 3], [23, 6, 3], [21, 9, 0], [8, 9, 0]], agent: [[11, 15, 3], [25, 12, 1]] },
  dumakww: { zolnierz: front([[9, 12], [13, 12]]), agent: [[6, 5, 2], [16, 6, 1], [5, 9, 0], [17, 10, 0], [10, 3, 0], [13, 3, 0]] },
  dumahangar: { zolnierz: front([[2, 9], [2, 14], [34, 21]]), pilot: [[11, 7, 1], [19, 6, 2], [28, 8, 0]], mechanik: [[4, 9, 2], [12, 13, 1], [18, 13, 0], [22, 13, 0], [35, 9, 0], [12, 19, 1], [30, 13, 2], [35, 18, 1]], oficer: [[26, 13, 0], [36, 9, 3]] },
  dumamesa: { oficer: [[9, 6, 0], [18, 6, 1]], pilot: [[2, 6, 2]] }
};
const para = (dl, ...l) => l.flatMap(m => [m, m + 1.4 / dl]);
export const PATROLE_KEFO = {
  kefo: [{ trasa: [[28, 17], [92, 17], [92, 18], [28, 18]], miejsca: para(130, 0, .5) }, { trasa: [[3, 47], [92, 47], [92, 46], [3, 46]], miejsca: para(180, .1, .6) }, { kto: 'oficer', trasa: [[46, 20], [49, 20], [49, 44], [46, 44]], miejsca: para(54, 0, .5) }, { kto: 'pilot', trasa: [[32, 36], [32, 19]], miejsca: [0] }],
  kefodow: [{ kto: 'oficer', trasa: [[3, 5], [30, 5], [30, 4], [3, 4]], miejsca: [0, .4] }],
  duma: [{ trasa: [[8, 34], [56, 34], [56, 39], [8, 39]], miejsca: para(106, 0, .5) }, { kto: 'oficer', trasa: [[46, 31], [79, 31], [79, 33], [46, 33]], miejsca: para(70, .2, .7) }, { kto: 'agent', trasa: [[80, 29], [91, 29], [91, 31], [80, 31]], miejsca: [0] }, { kto: 'mechanik', trasa: [[53, 41], [53, 46]], miejsca: [0] }],
  dumakor: [{ trasa: [[2, 5], [29, 5], [29, 6], [2, 6]], miejsca: para(56, 0) }, { kto: 'agent', trasa: [[2, 7], [29, 7]], miejsca: [.3] }],
  dumahangar: [{ kto: 'mechanik', trasa: [[2, 11], [38, 11], [38, 12], [2, 12]], miejsca: [0, .45] }]
};
