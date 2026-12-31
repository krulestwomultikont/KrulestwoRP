// Scenariusz filmu „Puchacz Potężny” w dwóch częściach.
// Scena: id obrazu, w: cisza przed pierwszą kwestią, po: cisza po ostatniej, dl: najkrótszy czas trwania w sekundach, muz: nastrój muzyki.
// Kwestia: [kto, tekst, przerwa przed nią albo { od: sekunda sceny }]. Kwestie z „od” są wpisane w choreografię akcji.
// czas: [od, do, ile] rozciąga albo skraca fragment choreografii (sekundy z „od”, „dz” i animacji) do podanej długości.
// nagranie: utwór z pliku administratora zamiast własnej muzyki, od sekundy sceny, z: miejsce w nagraniu, dl: jak długo. Trafia tylko do wersji lokalnej dźwięku.
// cisza: ile sekund po ostatniej kwestii muzyka i tło urywają się nagle; pocisz: odgłosy w tej ciszy, liczone od końca kwestii.
// dz: odgłosy [sekunda sceny, nazwa, głośność, strona od -1 do 1].
export const ROLE = { P: 'Puchacz Potężny', T: 'Tygrys', A: 'Lord Artrup', H: 'Herszt bandytów', N: 'Naratus', D: 'Władca demonów', HA: 'Hanna', B: 'Bolszewicki Tata Świnka', M: 'Arcymag', K: 'Dowódca kosmitów', S: 'Strix-aluco', M2: 'Czarny Mag', F: 'Stary felork' };

export const CZESCI = [
  { tytul: 'Upadek Zegurani', plik: 'czesc1', sceny: [
    { id: 'wytwornia', dl: 9, muz: 'wytwornia', dz: [[5.2, 'uderzenie', .7]] },
    { id: 'strigidaeron', w: 2.6, po: 2.6, muz: 'wspomnienie', l: [
      ['P', 'Strigidaeron. Imperium światła. Mój dom.'],
      ['P', 'Zasiadałem w radzie, która nim rządziła. A wraz ze mną Strix.', .8],
      ['P', 'Kiedy odwróciłem wzrok, spalił wszystko, co przysięgaliśmy chronić.', .8],
      ['P', 'Od tamtej nocy nie mam domu. Mam tylko mój lud i mój młot.', 1.2]], petla: [['ogien', .5]] },
    { id: 'dolina', w: 4, po: .8, muz: 'napiecie', petla: [['wiatr', .5]], l: [
      ['H', 'Stój, wędrowcze! Ta dolina należy do nas.'],
      ['P', 'Idę od trzech dni. Nie jadłem od dwóch. Znajdźcie sobie kogoś w lepszym humorze.', .5],
      ['H', 'Jest nas ośmiu. Ty jesteś sam.', .4],
      ['P', 'To prawda. Nieuczciwy układ. Możecie jeszcze uciec.', .7]] },
    { id: 'bandyci', dl: 25, muz: 'walka', petla: [['wiatr', .3]], dz: [[.6, 'swist', .8], [1.6, 'stal', .9], [2.3, 'cios', 1], [4, 'swist', .8], [4.5, 'cios', 1], [6, 'stal', .8], [6.6, 'cios', 1], [8.6, 'skrzydla', .9], [9.6, 'swist', 1], [10.4, 'mlot', 1.2], [13.4, 'swist', .8], [14, 'cios', 1], [15.2, 'stal', 1], [16, 'cios', 1.1], [18.2, 'serce', .9], [19.1, 'serce', .9], [20, 'swist', 1], [20.5, 'tygrys', 1.1], [20.9, 'cios', 1.3], [21.7, 'upadek', .9]] },
    { id: 'tygrys', w: 1, po: .8, muz: 'napiecie2', petla: [['wiatr', .4]], l: [
      ['T', 'Ośmiu policzyłeś dobrze. Dziewiąty siedział w krzakach.'],
      ['P', 'Słyszałem jego oddech.', .6],
      ['T', 'W takim razie uratowałem jego, a nie ciebie. Jestem Tygrys. Przysyła mnie Lord Artrup.', .5],
      ['P', 'Czego chce ode mnie władca miasta?', .4],
      ['T', 'Nasz świat umiera. On wierzy, że półbóg potrafi temu zaradzić.', .6]] },
    { id: 'miasto', w: 4.5, dl: 17, muz: 'tytul', dz: [[9.2, 'uderzenie', 1]], petla: [['wiatr', .3]], l: [['T', 'Zegurani. Ostatnie miasto, które jeszcze się broni.']] },
    { id: 'palac', w: 2, po: 1.6, muz: 'palac', petla: [['ogien', .15]], l: [
      ['A', 'Puchaczu Potężny. Mówią, że nigdy nie przegrałeś bitwy.'],
      ['P', 'Kiedyś tak było. Jednak ciemność pochłonęła również i mój dom.', .6],
      ['A', 'Nasz świat pogrąża się w pustce anime-demonów. Spaczają światy, jeden po drugim. Ratuj nas, o potężny.', .6],
      ['P', 'Ile miast wam zostało?', .7],
      ['A', 'To jedno. Tego świata nie da się już ocalić. Możesz jednak ocalić mój lud.', .7],
      ['A', 'Drogę do innego świata może otworzyć tylko nasz bóg, Naratus. Ostatni, który nas nie opuścił.', .5],
      ['P', 'Demony. Już tu są.', 2.2]], dzl: [[6, -1.9, 'rog', 1]] },
    { id: 'mury', dl: 41, muz: 'oblezenie', petla: [['tlum', .35], ['ogien', .3]], l: [
      ['T', 'Łucznicy!', { od: 4.5 }], ['T', 'Teraz!', { od: 6.6 }],
      ['P', 'Pożałujecie, że nie pozostałyście w Pustce!', { od: 12.4 }],
      ['P', 'Tygrysie! Prowadź ludzi do świątyni!', { od: 34.6 }], ['T', 'Idź z nimi! Ja utrzymam bramę!', { od: 37.6 }]],
      dz: [[.4, 'ryk', .8], [2, 'ryk', .7, -.5], [7.4, 'strzaly', 1], [9, 'ryk', .7, .5], [9.9, 'tygrys', .9], [10.5, 'cios', 1.1, .3], [11.45, 'cios', 1.1, -.3], [14.4, 'skrzydla', 1.2], [17.6, 'swist', 1], [18.6, 'mlot', 1.5], [21.4, 'cios', 1, -.4], [22.3, 'cios', 1, .4], [23.2, 'stal', .9], [24, 'cios', 1.1], [25.3, 'swist', 1], [25.9, 'wybuch', .9], [28.6, 'kroki', 1.2], [29.6, 'kroki', 1.3], [30.6, 'ryk', 1.3], [32.4, 'wybuch', 1.4]] },
    { id: 'brama', w: .8, po: 4.2, muz: 'pozegnanie', petla: [['tlum', .2], ['ogien', .3]], l: [
      ['P', 'Sam nie dasz rady.'],
      ['T', 'Wiem. Ale dam wam czas.', .5],
      ['T', 'W dolinie jeden schował się w krzakach. Tutaj przynajmniej widzę wszystkich.', .7],
      ['P', 'Brama się zamknęła. Nigdy się nie dowiedziałem, co spotkało Tygrysa.', 5]], dzl: [[3, -4, 'brama', 1.3], [3, -2.2, 'ryk', .5], [3, -3.6, 'tygrys', 1]] },
    { id: 'swiatynia', w: 2, po: 3.4, muz: 'bostwo', petla: [['grom', .35]], l: [
      ['A', 'Naratusie! Ostatni opiekunie Zegurani! Usłysz swój lud!'],
      ['N', 'Mój lud zapomniał moje imię. Inni bogowie odeszli. Ja zostałem, żeby umrzeć razem z wami.', 3],
      ['P', 'Skoro masz umrzeć, nie umieraj na próżno.', .8],
      ['P', 'Za tymi drzwiami są ludzie, którzy niosą na rękach cudze dzieci. Ocal ich, a naprawią błędy swoich przodków.', .5],
      ['N', 'Ręczysz za nich, synu Ignistrigona?', .7],
      ['P', 'Własnym życiem.', .9],
      ['N', 'Artrupie. Od dziś jesteś Patriarchą nowego ludu. Lewosławian.', 1.2],
      ['N', 'Trzymajcie się bogów i nie odwracajcie się od nich. Inaczej zginiecie tak, jak ginie ten świat.', .8],
      ['N', 'Oddaję wam wszystko, co mi zostało.', 1]], dzl: [[1, -2.6, 'zjawa', 1.1], [6, -.4, 'blask', .8], [8, 2.4, 'zjawa', 1.2]] },
    { id: 'arka', dl: 50, czas: [[12.2, 16.6, 5.8], [18.6, 22, 4.9], [35, 36.6, 3.6]], muz: 'arka', petla: [['grom', .5], ['ogien', .3]], l: [
      ['D', 'Wasz bóg już nie żyje! Ten świat jest nasz, jak wiele przed nim! Wy też będziecie nasi!', { od: 12 }],
      ['P', 'Portal już prawie otwarty. Powstrzymam ich jeszcze przez kilka sekund.', { od: 18.6 }],
      ['P', 'Nie tkniecie tego ludu! Za to mój młot posmakuje waszej krwi!', { od: 34.6 }]],
      dz: [[1, 'trzesienie', 1.4], [4.5, 'trzesienie', 1.2], [10, 'ryk', 1.5], [22.6, 'skrzydla', 1.2], [24, 'cios', 1.3], [25.6, 'swist', 1], [26.4, 'wybuch', 1], [28.2, 'cios', 1.4], [29.4, 'upadek', 1.3], [31.2, 'ryk', 1.3], [33, 'serce', 1], [33.8, 'serce', 1], [38.2, 'swist', 1.3], [39.2, 'mlot', 1.8], [39.4, 'wybuch', 1.6], [42, 'wybuch', 1.7], [45, 'blask', 1.2]] },
    { id: 'pustyniaswit', w: 4, po: 7, muz: 'swit', petla: [['wiatr', .5]], l: [
      ['A', 'Gdzie jesteśmy?'],
      ['P', 'Tam, gdzie Naratus chciał, żebyśmy byli.', .8],
      ['A', 'Tu nic nie ma. Tylko piasek.', .8],
      ['P', 'Jest niebo bez demonów. Na początek wystarczy.', .9]] },
    { id: 'napisy1', dl: 13, muz: 'napisy' }
  ] },
  { tytul: 'Ogień na pustyni', plik: 'czesc2', sceny: [
    { id: 'wytwornia', dl: 8, muz: 'wytwornia', dz: [[5.2, 'uderzenie', .7]] },
    { id: 'marsz', w: 3, po: 1.4, muz: 'pustynia', petla: [['wiatr', .6]], l: [
      ['P', 'Dwudziesty trzeci rok Trzeciej Ery. Szliśmy na wschód, zgodnie z wizją Patriarchy.'],
      ['P', 'Wielka Pustynia Vermindoru nie pyta, kim byłeś. Pyta, ile masz wody.', .8],
      ['HA', 'Patriarcho! Za wydmami krążą ptaki. Tam jest woda.', 1.4],
      ['A', 'Jesteś pewna, Hanno?', .5],
      ['HA', 'Nie. Ale ludzie muszą usłyszeć, że jestem.', .6],
      ['P', 'Zapamiętaj tę dziewczynę, Artrupie. Tak zaczynają królowe.', .8]] },
    { id: 'noc', w: 3, po: 1, muz: 'noc', petla: [['ogien', .3], ['wiatr', .25]], l: [
      ['HA', 'Tęsknisz za domem?'],
      ['P', 'Co noc.', .9],
      ['HA', 'Ja też. Dlatego patrzę w gwiazdy. Jedna z nich się rusza.', .8],
      ['P', 'To nie jest gwiazda.', 1.1]] },
    { id: 'porwanie', dl: 33, muz: 'porwanie', petla: [['statek', .5]], l: [
      ['HA', 'Dzieci pod wozy! Szybko!', { od: 5 }], ['K', 'Naczynie światła zabezpieczone.', { od: 16.4 }], ['P', 'Hanno!', { od: 20 }]],
      dz: [[1, 'statekprzelot', 1.2], [4, 'laser', .8, -.4], [4.6, 'wybuch', .8, -.4], [7.8, 'laser', .8, .4], [8.3, 'wybuch', .8, .4], [10, 'promien', 1.1], [20.8, 'skrzydla', 1.2], [22, 'laser', .9], [22.8, 'laser', .9], [23.8, 'laser', .9], [25.4, 'wybuch', 1.2], [27.6, 'upadek', 1.2], [29.4, 'statekprzelot', .8]] },
    { id: 'przysiega', w: 1.6, po: 1, muz: 'pozegnanie', petla: [['ogien', .3]], l: [
      ['A', 'Kim oni byli?'],
      ['P', 'Nie wiem. Ale taki pancerz już widziałem. Na wojnie, przez którą straciłem dom.', .7],
      ['A', 'Hanna dotknęła serca Arki. Nosi w sobie iskrę Naratusa. Po nią przylecieli.', .7],
      ['P', 'Prowadź ludzi na wschód. Ja przyprowadzę Hannę.', 1]] },
    { id: 'tytul2', dl: 9, muz: 'tytul2', dz: [[2.2, 'uderzenie', 1]] },
    { id: 'oaza', w: 4, po: 1.2, muz: 'oaza', petla: [['wiatr', .4]], l: [
      ['F', 'Nie wchodź tam, skrzydlaty. Miasteczko zajęli Czarni Magowie.'],
      ['P', 'Szukam statku z gwiazd.', .6],
      ['F', 'Widział go tylko więzień. Trzymają go w wieży od trzech dni. Ani razu nie poprosił o litość.', .6],
      ['P', 'A o co prosił?', .5],
      ['F', 'O ich nazwiska. Powiedział, że przydadzą się na nagrobki.', .7]] },
    { id: 'wieza', w: 2, po: 1.4, muz: 'magowie', petla: [['prad', .3]], l: [
      ['M', 'Oddaj esencję, półbogu. Będzie mniej bolało.'],
      ['B', 'W Warszawie też mi tak grożono. Tamten nie dożył rana.', .8],
      ['M', 'Nikt nie wie, że tu jesteś.', .6],
      ['B', 'Ktoś jednak wie.', 1],
      ['M', 'Skąd ta pewność?', .5],
      ['B', 'Sufit się sypie.', 1.4]], dzl: [[3, -.7, 'trzesienie', .6], [5, -1, 'trzesienie', .9]] },
    { id: 'odbicie', dl: 41, muz: 'walka2', nagranie: { plik: 'Międzynarodówka', od: 17.35, z: .38, dl: 23.6 }, petla: [['ogien', .3]], l: [
      ['P', 'Możesz stać?', { od: 12.6 }], ['B', 'Mogę. Podaj mi moje narzędzia.', { od: 14 }],
      ['M', 'Strix was znajdzie! W każdym świecie!', { od: 30.6 }]],
      dz: [[.2, 'wybuch', 1.4], [1.4, 'mlot', 1.4], [3.4, 'magia', .9, -.5], [4.4, 'cios', 1], [5.6, 'magia', .9, .5], [6.4, 'swist', 1], [7, 'cios', 1.1], [8.6, 'magia', 1], [9.6, 'wybuch', .8], [11, 'stal', 1.3], [11.3, 'stal', 1], [17.4, 'pozoga', 1.4], [19.6, 'swist', 1], [20.2, 'cios', 1.1, .3], [21.4, 'cios', 1.1, -.3], [22.6, 'stal', 1], [23.4, 'magia', 1], [24.4, 'pozoga', 1], [26, 'mlot', 1.4], [34.4, 'magia', 1.2], [36.2, 'swist', 1], [36.9, 'mlot', 1.6], [38, 'upadek', 1]] },
    { id: 'strix', w: .8, po: 1, muz: 'napiecie2', petla: [['ogien', .2]], l: [
      ['P', 'Strix. Więc dosięgnął nawet tutaj.'],
      ['B', 'Znasz go?', .6],
      ['P', 'Siedział obok mnie w radzie. Potem spalił mój świat.', .6],
      ['B', 'Jego magowie polują na każdego półboga. Na mnie od samej Ziemi. Jestem Bolszewicki Tata Świnka.', .6],
      ['P', 'Puchacz Potężny. Szukam statku i porwanej dziewczyny.', .5],
      ['B', 'Statek stoi za trzecią wydmą. Widziałem go z okna.', .5],
      ['P', 'Nie musisz iść ze mną.', .6],
      ['B', 'Uwolniłeś mnie, zanim spytałeś o imię. Mam dług. A długi spłacam od ręki.', .5]] },
    { id: 'cela', w: 2, po: 2.6, muz: 'kosmici', petla: [['statek', .35], ['prad', .2]], l: [
      ['K', 'Nosisz światło martwego boga. Zasili całą naszą flotę.'],
      ['HA', 'Nasz bóg umarł, żebyśmy byli wolni. Jego moc nie należy do was.', .7],
      ['K', 'Nikt po ciebie nie przyjdzie.', .6],
      ['HA', 'Widać, że nie poznaliście jeszcze Puchacza.', .8]], dzl: [[3, 2.3, 'alarm', .8]] },
    { id: 'szturm', dl: 36, czas: [[5, 6.8, .5]], muz: 'szturm', petla: [['wiatr', .3]], l: [
      ['B', 'Marksie i Engelsie, ja latam!', { od: 3.1 }],
      ['P', 'Gotowy?', { od: 11 }], ['B', 'Za Polskę. I za Bieruta!', { od: 12 }]],
      dz: [[.4, 'skrzydla', 1.2], [2.2, 'skrzydla', .8], [7.4, 'laser', .9, -.4], [8, 'laser', .9, .4], [8.7, 'laser', .9], [9.4, 'wybuch', .8, .5], [13.2, 'swist', 1.2], [14.6, 'pozoga', 1.3], [15.4, 'wybuch', 1.6], [18.2, 'laser', .8, .6], [18.8, 'cios', 1], [20, 'laser', .8, .6], [20.6, 'cios', 1], [21.8, 'stal', 1], [22.8, 'laser', .9, -.6], [23.6, 'cios', 1.1], [25, 'mlot', 1.3], [27, 'stal', 1.1], [28.2, 'pozoga', 1.1], [30.4, 'swist', 1], [31.2, 'wybuch', 1.3]] },
    { id: 'rdzen', dl: 43, muz: 'final', petla: [['statek', .4], ['prad', .3]], l: [
      ['K', 'Nie wiecie, komu wypowiadacie wojnę.', { od: 2.4 }], ['P', 'Wy też nie wiecie.', { od: 5.6 }],
      ['HA', 'Kark! Nie ma pancerza na karku!', { od: 20.4 }],
      ['P', 'Bolszewicki! Młot!', { od: 26.8 }], ['B', 'Który?', { od: 28.6 }], ['P', 'Oba!', { od: 29.8 }]],
      dz: [[7.6, 'kroki', 1.3], [8.6, 'kroki', 1.4], [9.4, 'laser', 1.2], [10.2, 'wybuch', 1.1], [11.8, 'cios', 1.2], [13, 'pozoga', 1.1], [14.6, 'upadek', 1.3], [16, 'laser', 1.2], [16.8, 'wybuch', 1.2], [18.4, 'stal', 1.2], [23, 'laser', 1, .5], [24, 'cios', 1.2], [31.4, 'serce', 1], [32.2, 'serce', 1.1], [33, 'swist', 1.4], [34, 'mlot', 2], [34.2, 'wybuch', 1.7], [36.6, 'alarm', .9], [38.6, 'wybuch', 1.2], [40.6, 'wybuch', 1.4]] },
    { id: 'ucieczka', dl: 15, muz: 'ucieczka', dz: [[.4, 'skrzydla', 1.3], [2, 'wybuch', 1], [4.4, 'wybuch', 1.8], [5, 'trzesienie', 1.4], [9.6, 'skrzydla', 1], [11.6, 'upadek', .7]] },
    { id: 'swit2', w: 2, po: 2, muz: 'swit', petla: [['wiatr', .4]], l: [
      ['HA', 'Przyszedłeś.'],
      ['P', 'Obiecałem.', .8],
      ['B', 'Ten świat ma w sobie ogromną moc. Właśnie takiego szukałem.', 1],
      ['P', 'Po co?', .4],
      ['B', 'Dla państwa, którego jeszcze nie ma. Krulestwo Multikont. Zapamiętaj tę nazwę.', .5],
      ['P', 'Muszę wracać. Jeśli Strix sięga tak daleko, Święte Sowy nie są bezpieczne.', 1],
      ['A', 'Dokądkolwiek polecisz, wśród nas masz dom.', .8]] },
    { id: 'dolinaazurii', w: 3, po: 6, muz: 'epilog', petla: [['wiatr', .3]], dz: [[.5, 'skrzydla', 1]], l: [
      ['P', 'Cztery lata później w Azurowej Dolinie powstało ich państwo.'],
      ['P', 'Myślałem kiedyś, że dom to miejsce. Dziś wiem, że dom to ludzie.', 1.4]] },
    { id: 'napisy2', dl: 15, muz: 'napisy' },
    { id: 'tron', w: 4, po: 13.4, muz: 'strix', petla: [['ogien', .2], ['grom', .2]], l: [
      ['M2', 'Panie. Puchacz żyje. I nie jest już sam.'],
      ['S', 'Dobrze. Widać słabi bogowie zesłali nam dobrą rozrywkę.', 1.8]], dzl: [[1, -.6, 'grom', .6]], cisza: 7.1, pocisz: [[8.6, 'swist', 1.2], [8.72, 'stal', 1.1], [9.2, 'swist', 1.2], [9.32, 'stal', 1], [8.95, 'cringe', 1.5]] }
  ] }
];
