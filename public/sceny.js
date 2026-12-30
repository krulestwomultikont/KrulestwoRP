// Zapisane sceny: kto gdzie staje i co mówi. Kwestie wolno zmieniać i dopisywać: [imię, wypowiedź].
// Obsada: [imię, x, y, kierunek, numer pary w tańcu]. Kto jest w tym czasie sterowany przez gracza albo administratora, tego scena nie rusza.
// W Senacie punkty dotyczą prawa, które jest właśnie wprowadzane. „wizyta" to Krul i ministrowie: wchodzą w trakcie punktu, mówią i wychodzą. „danusia" to komentarze ze studia TVKorona.
export const SCENY = {
  senat: {
    nazwa: "Posiedzenie Senatu",
    pokoj: "senat",
    prowadzi: "Nacjonalistyczny Tata Świnka",
    otwarcie: "Otwieram posiedzenie. Proszę o zajęcie miejsc i o uwagę.",
    wstep: "Przechodzimy do punktu: {t}. Otwieram dyskusję.",
    koniec: "Dziękuję. Na tym zamykamy dyskusję w tym punkcie.",
    obsada: [
      ["Decimus",20,3,0],
      ["Ivor",22,3,0],
      ["Nacjonalistyczny Tata Świnka",24,3,0],
      ["Thor Gruby",26,3,0],
      ["Brodagast Bury",28,3,0],
      ["Hektor Radosławski",14,8,2],
      ["Lubomił",34,8,1],
      ["Propssuj Sandro",14,10,2],
      ["Gwiazdka",34,10,1],
      ["Herpon Podły",14,12,2],
      ["Raolin",34,12,1],
      ["Miau Miau",14,14,2],
      ["Paprotkatotka",34,14,1],
      ["Pani co jej Ryszard ukradł Rower",14,16,2],
      ["Ahelissa",34,16,1],
      ["Mściwój",14,19,2],
      ["Mistrz Yoda",34,19,1],
      ["Brat Mateusz",14,21,2],
      ["Brat Janusz",34,21,1],
      ["Arniel Artrupovic",14,23,2],
      ["Lavaszu",34,23,1],
      ["Margarita",14,25,2],
      ["Kalozoross III Strażnik Lasu",34,25,1],
      ["Tyvurea",14,27,2],
      ["Drothellan",34,27,1],
      ["Stanisław Świnka",16,29,3],
      ["Pani Bolszewicka",17,29,3],
      ["Pragmatyczno-pozytywistyczny Stryj Śwink",18,29,3],
      ["Obywatelsko-Postępowy Wujek Świnka",19,29,3],
      ["Lokalno-Samorządowy Wujek Świnka",20,29,3],
      ["Tęczowy Tata Świnka",21,29,3],
      ["Ekologiczny Tata Świnka",22,29,3],
      ["Militarno-Radziecki Wujek Świnka",26,29,3],
      ["Republikański Tata Świnka",27,29,3],
      ["Ponadnarodowo-Eurokratyczny Wujek Świnka",28,29,3],
      ["Paramilitarno-Zielony Wujek Świnka",29,29,0],
      ["Feministyczny Tata Świnka",30,29,0],
      ["Stefan Świnka",31,29,3],
      ["Galbrannor",32,29,0],
      ["Wojciech",14,31,3],
      ["Franklin de Żółw",15,31,3],
      ["Tadeusz Kurwoń Kiblowy",16,31,3],
      ["Kleofas Kidzicki",17,31,3],
      ["Ludwik Hardy",18,31,3],
      ["Adominus Minus",19,31,3],
      ["Aleksander Andrzejowski",20,31,3],
      ["Egzegar",21,31,3],
      ["Bartłomieja Zawadzka",22,31,3],
      ["Abrahaham",26,31,3],
      ["Niko Zdzich",27,31,3],
      ["Mekrotyka",28,31,3],
      ["Felork Kozibroda",29,31,3],
      ["Oswald Pędzel",30,31,3],
      ["Jeremi Goździcki",31,31,3],
      ["Towarzysz Edzio",32,31,3],
      ["Maria",33,31,3]
    ],
    punkty: [
      { temat: "Zmiana Konstytucji: urząd Premiera Korony", kwestie: [
        ["Hektor Radosławski","Wysoki Senacie, dekret konstytucyjny tworzy urząd Premiera Korony, który odpowiada przed tą izbą. To największa zmiana w ustroju Rządu od lat i musimy ją dobrze zrozumieć."],
        ["Obywatelsko-Postępowy Wujek Świnka","Premier ma siedem dni na przedstawienie programu i składu Rządu. Oczekuję programu z terminami i kosztami, a nie zbioru ogólnych deklaracji."],
        ["Republikański Tata Świnka","Zwracam uwagę na skutek dwukrotnej odmowy zaufania. Krul rozwiązuje wtedy Senat, więc każda decyzja w tej sprawie będzie miała swoją wagę."],
        ["Franklin de Żółw","Wniosek o wotum nieufności wymaga dziesięciu senatorów, a głosowanie może się odbyć najwcześniej po siedmiu dniach. To dobry czas na namysł."],
        ["Tyvurea","Pytam, jak Premier będzie nadzorował rządy regionalne. Regiony przyjmą współpracę, lecz oczekują jasnych granic tego nadzoru."],
        ["Mistrz Yoda","Odpowiedzialność przed Senatem Rząd ponosi. Pytać mamy prawo, lecz słuchać odpowiedzi również potrafić musimy."]
      ], wizyta: [
        ["Artur I Gryfion","Wysoki Senacie, powołam Premiera, ale to wy udzielicie mu wotum zaufania. Korona jest silna wtedy, gdy Rząd ma oparcie i w Tronie, i w tej izbie."],
        ["Demokratyczny Tata Świnka","Wielki Diuk nie może zostać Premierem i uważam to za rozwiązanie słuszne. Do dnia powołania Premiera Rząd zapewni ciągłość wszystkich spraw państwa."]
      ], danusia: [
        "Szanowni Państwo, tak wygląda dojrzałe państwo. Rząd sam prosi o kontrolę, bo nie ma nic do ukrycia.",
        "Eksperci TVKorony są zgodni: urząd Premiera to najlepsza reforma od czasu poprzedniej reformy.",
        "Padły pytania z ław senatorskich. Rząd odpowiedział na wszystkie, zanim je zadano."
      ] },
      { temat: "Zmiana Konstytucji: jednoizbowy Senat Koronny", kwestie: [
        ["Pragmatyczno-pozytywistyczny Stryj Śwink","Senat będzie jedną izbą, złożoną wyłącznie ze stu sześćdziesięciu wybranych senatorów. Uprości to drogę ustawy i jasno wskaże, kto za nią odpowiada."],
        ["Galbrannor","Możni przez pokolenia współtworzyli prawo w tej sali. Proszę pamiętać, że doświadczenia nie zastąpi się samą liczbą głosów."],
        ["Pani Bolszewicka","Popieram zasadę, że o prawie decydują przedstawiciele wybrani przez obywateli. Mandat powinien pochodzić od wyborców, a nie z urodzenia."],
        ["Lavaszu","Kadencja trwa dwa lata. To niewiele czasu, dlatego proszę Prezydium o realny plan prac już od pierwszego posiedzenia nowej kadencji."],
        ["Ludwik Hardy","Krul ogłasza wybory najpóźniej dziewięćdziesiąt dni przed końcem kadencji. Komitety muszą mieć w tym czasie równe warunki działania."],
        ["Margarita","Oczekuję, że podczas zmiany nie zostanie przerwana żadna sprawa, którą obywatele już skierowali do Senatu."]
      ], wizyta: [
        ["Demokratyczny Tata Świnka","Izba Arystokratów przekaże swój dorobek Krulewskiej Radzie Arystokratów. Możni zachowują głos doradczy, a ustawy będą stanowić wybrani przez obywateli."],
        ["Baron Benedykt Artrupovic","Jedna izba oznacza prostszą obsługę i mniejsze koszty postępowania. Ministerstwo Finansów przygotuje porównanie wydatków i przekaże je właściwej komisji."]
      ], danusia: [
        "Jedna izba, jeden cel. Obywatele piszą do nas, że od dawna na to czekali.",
        "Widzimy na sali skupienie. Tak pracuje Senat, który ufa swojemu Rządowi, a Rząd ufa obywatelom.",
        "Zapytaliśmy przechodnia o reformę. Odpowiedział „tak”, zanim skończyliśmy pytanie."
      ] },
      { temat: "Krulewska Rada Arystokratów", kwestie: [
        ["Arniel Artrupovic","Rada będzie doradzać Krulowi i Senatowi, ale jej opinie nie wiążą. Możni wnoszą do niej doświadczenie, nie roszczenia do władzy."],
        ["Towarzysz Edzio","Proszę o wyjaśnienie, dlaczego członkostwo w Radzie jest dożywotnie. Obywatele mają prawo znać powody takiego przywileju."],
        ["Kalozoross III Strażnik Lasu","Tradycja, której nikt nie strzeże, szybko staje się dekoracją. Rada nada jej stałe miejsce w życiu państwa."],
        ["Bartłomieja Zawadzka","Do Rady mogą wejść także osoby z tytułem profesora. To szansa, by projekty ustaw oceniali również ludzie nauki."],
        ["Kleofas Kidzicki","Opinie Rady mają być ogłaszane w Monitorze Krulewskim. Jawność pozwoli ocenić, czyich racji Rada broni."],
        ["Drothellan","Dekret nie pozwala łączyć miejsca w Radzie z mandatem senatora. To czytelny podział i proszę go konsekwentnie przestrzegać."]
      ], wizyta: [
        ["Artur I Gryfion","Rada będzie pamięcią Korony. Chcę słyszeć jej głos przed wydaniem najważniejszych dekretów, lecz odpowiedzialność za decyzję pozostanie po mojej stronie."],
        ["Demokratyczny Tata Świnka","Rada ma czternaście dni na opinię, a jej brak nie wstrzymuje prac. Tradycja będzie miała głos, ale nie zablokuje pracy Senatu."]
      ], danusia: [
        "Tradycja i nowoczesność siedzą dziś przy jednym stole. Ten stół ustawił Rząd Koronny.",
        "Są głosy, że członkostwo dożywotnie to długo. Nasi analitycy uspokajają: mądrość nie ma terminu ważności.",
        "Krul słucha rady, choć nie musi. To rzadka cecha i w naszym państwie ma ją właśnie Krul."
      ] },
      { temat: "Prawo wyborcze i okręgi jednomandatowe", kwestie: [
        ["Lokalno-Samorządowy Wujek Świnka","Dekret przewiduje osiemdziesiąt okręgów jednomandatowych. Każda gmina powinna wiedzieć, kto ją reprezentuje, i mieć do niego blisko."],
        ["Miau Miau","Okręg ma być obszarem zwartym i leżeć w jednym regionie. Proszę o czytelną mapę, zanim obywatele zaczną zgłaszać uwagi."],
        ["Wojciech","Rada Wyborcza nie może kierować się przewidywanym wynikiem. Ten jeden przepis decyduje o zaufaniu do całego podziału."],
        ["Egzegar","Na uchwałę o okręgach przysługuje skarga do Koronnego Trybunału Administracyjnego w ciągu pięciu dni. To krótko, więc uzasadnienie musi być gotowe od razu."],
        ["Niko Zdzich","Głosować można tylko osobiście. Apeluję, by lokale wyborcze powstały także w najdalszych gminach."],
        ["Feministyczny Tata Świnka","Druga połowa Senatu pochodzi z list ogólnokrajowych. Dzięki temu mniejsze środowiska także zachowają swoją reprezentację."]
      ], wizyta: [
        ["Demokratyczny Tata Świnka","Projekt podziału zostanie ogłoszony w Monitorze Krulewskim, a każdy będzie miał siedem dni na uwagi. Dane o liczbie wyborców przekażemy w terminie."],
        ["Kunegunda Piastowska","Każdy region otrzyma co najmniej jeden okręg. Zadbamy, aby granice uwzględniały więzi mieszkańców, a nie tylko linie na mapie."]
      ], danusia: [
        "Osiemdziesiąt okręgów, osiemdziesiąt powodów do dumy. Rząd policzył każdy z nich.",
        "Siedem dni na uwagi to dowód, że władza słucha. TVKorona nie ma uwag.",
        "Granice okręgów będą zwarte, tak jak zwarte jest poparcie dla tej reformy."
      ] },
      { temat: "III Traktat Tarkwinogrodzki o DWZZM", kwestie: [
        ["Raolin","Traktat porządkuje ustrój DWZZM i zastępuje wcześniejsze umowy. Jeden tekst zamiast wielu to korzyść dla każdego, kto dochodzi swoich praw."],
        ["Militarno-Radziecki Wujek Świnka","Siły Obronne DWZZM kończą służbę, a ich mienie przejmuje Korona. Proszę o rzetelny spis sprzętu i godne traktowanie żołnierzy."],
        ["Ahelissa","Szczególnie ważna jest niezależność Trybunału. Korona nie może obniżyć jego dotacji bez zgody Forum i tak powinno zostać."],
        ["Ponadnarodowo-Eurokratyczny Wujek Świnka","Forum zbiera przedstawicieli państw-stron w randze ministrów. Popieram współpracę, która opiera się na stałych instytucjach i jasnych większościach."],
        ["Mściwój","Orzeczenia Trybunału wiążą organy Stron. Oczekuję, że nasze urzędy będą je wykonywać bez zwłoki i bez wyjątków."],
        ["Gwiazdka","Obywatele DWZZM zachowują obywatelstwo. Proszę o prostą informację dla nich, co się zmienia, a co pozostaje takie samo."]
      ], wizyta: [
        ["Artur I Gryfion","Tarkwinogród pozostaje domem wspólnoty Multikont. Korona daje jej siedzibę i ochronę, a nie rozkazy."],
        ["Baron Archadius Błękitny Smok","Koronę w Forum będzie reprezentować minister spraw zagranicznych. Zadbamy o to, by nasz głos był przewidywalny i zgodny ze stanowiskiem Senatu."]
      ], danusia: [
        "Świat patrzy na Tarkwinogród. Tarkwinogród patrzy na Rząd. Rząd patrzy w przyszłość.",
        "Trzeci traktat zastępuje poprzednie, bo Rząd umie poprawić nawet to, co już było bardzo dobre.",
        "Nasz korespondent donosi, że Strony są zadowolone. Pozostałe opinie sprawdzamy."
      ] },
      { temat: "Konwencja o prawach Multikont", kwestie: [
        ["Tęczowy Tata Świnka","Konwencja zakazuje dyskryminacji i chroni godność każdego Multikonta. Proszę, by te zasady stały się codzienną praktyką naszych urzędów."],
        ["Brat Janusz","Godność jest nienaruszalna, a zakazu tortur nie można ograniczyć w żadnych okolicznościach. To fundament, którego nie wolno osłabiać."],
        ["Oswald Pędzel","Konwencja gwarantuje wolność i pluralizm mediów. Będę pilnować, by rzetelność obowiązywała także media sprzyjające Rządowi."],
        ["Mekrotyka","Klonowanie bez zgody jest zakazane, a sklonowane Multikonto ma pełnię praw. To rozwiązanie trudne, lecz uczciwe wobec każdego istnienia."],
        ["Abrahaham","Każdy może złożyć skargę do Rzecznika. Pytam, czy jego biura terenowe będą miały dość pracowników, by odpowiadać w rozsądnym czasie."],
        ["Stanisław Świnka","Środki wobec fejk kont muszą być proporcjonalne do szkody. Ochrona wspólnoty nie może prowadzić do krzywdzenia niewinnych."]
      ], wizyta: [
        ["Loki 3.2","Prawo do nauki zapisano w Konwencji wprost. Ministerstwo przygotuje lekcje o prawach Multikont dla wszystkich szkół Korony."],
        ["Baron Archadius Błękitny Smok","Konwencja obowiązuje Stronę po ratyfikacji. Będziemy zabiegać, by przyjęły ją także państwa, które dotąd stały z boku."]
      ], danusia: [
        "Prawa Multikont są w Koronie bezpieczne. Potwierdzają to Multikonta, Rząd i nasza redakcja.",
        "Padło zdanie o mediach sprzyjających Rządowi. Nie wiemy, o które media chodzi, ale je pozdrawiamy.",
        "Konwencja chroni wolność słowa, dlatego swobodnie mówimy Państwu, jak dobrze rządzi Rząd."
      ] },
      { temat: "Konkordat ze Świętym Kościołem Lewosławia", kwestie: [
        ["Brat Mateusz","Konkordat potwierdza, że Kościół rządzi się własnym prawem. Korona nie rozstrzyga o wierze, a Kościół szanuje porządek państwa."],
        ["Adominus Minus","Proszę o jasność co do granicy między prawem Kościoła a prawem Korony. Obywatel musi wiedzieć, który przepis go dotyczy."],
        ["Aleksander Andrzejowski","Krul ma sześćdziesiąt dni na przedstawienie kandydata na Arcybiskupa, a mianuje Patriarcha. Żadna ze stron nie decyduje sama."],
        ["Jeremi Goździcki","Sprzeciw wobec kandydata na biskupa może mieć tylko przyczyny polityczne. Wnoszę, by zawsze towarzyszyło mu pisemne uzasadnienie."],
        ["Stefan Świnka","Świątynie to także opieka i jałmużna. Proszę, by współpraca przy pomocy potrzebującym znalazła się wśród pierwszych wspólnych prac."],
        ["Maria","Umowa z Kościołem nie odbiera praw obywatelom innych przekonań. Proszę Rząd, aby mówił o tym głośno i wyraźnie."]
      ], wizyta: [
        ["Artur I Gryfion","Tytuł Obrońcy Wiary przyjmuję jako zobowiązanie. Będę strzec Kościoła, nie naruszając jego wolności ani wolności sumienia moich poddanych."],
        ["Anarchistyczny Tata Świnka","Ministerstwo Spraw Religijnych przygotuje jednolity tryb zawiadomień między Kościołem a Koroną. Terminy będą krótkie, a odpowiedzialność za nie wyraźna."]
      ], danusia: [
        "Ołtarz i Tron podają sobie ręce, a Rząd czuwa, żeby uścisk był zgodny z procedurą.",
        "Konkordat podpisano w Tarkwinogrodzie. Pogoda tego dnia była znakomita, co również odnotowujemy.",
        "W Katedrze zapalono dziś znicze. Naszym zdaniem to najcieplejsze przyjęcie reformy."
      ] },
      { temat: "Ustawa o Koronnym Kościele Ignistrigona", kwestie: [
        ["Paprotkatotka","Ustawa nadaje osobowość prawną Kościołowi, biskupstwom i świątyniom. Ułatwi to codzienne sprawy, od umów po utrzymanie zabytków."],
        ["Kleofas Kidzicki","Kontrola państwowa obejmuje wydatki kurii ze środków pochodzących z budżetu. Publiczny grosz wymaga rozliczenia także w murach świątyni."],
        ["Thor Gruby","Kostur Wiecznego Ognia jest klejnotem Korony i pozostaje w Katedrze. Jego wywiezienie wymaga zgody Krula i popieram tę ochronę."],
        ["Lubomił","Stopnie profesji nadane w Domach Profesji będą uznawane na równi z państwowymi. Proszę o przejrzystą listę odpowiadających sobie kwalifikacji."],
        ["Felork Kozibroda","Zdaniem mojego środowiska państwo powinno zachować odpowiedni dystans. Ustawa na to pozwala, jeśli będzie stosowana rozważnie."],
        ["Lavaszu","Akty prawa Kościoła działają w porządku Korony tylko wtedy, gdy nie są sprzeczne z Konstytucją. To zabezpieczenie jest niezbędne."]
      ], wizyta: [
        ["Anarchistyczny Tata Świnka","Uduchowieni pozostają obywatelami Korony i mogą sprawować urzędy. Pełniąc je, stosują prawo Korony, tak jak każdy funkcjonariusz."],
        ["Loki 3.2","Uznawanie kwalifikacji uzgodnimy z Domami Profesji i uczelniami. Poziom wymagań będzie taki sam dla wszystkich, bez wyjątków."]
      ], danusia: [
        "Wieczny Ogień płonie, reforma trwa, a Rząd nie gasi ani jednego, ani drugiego.",
        "Każda świątynia będzie miała osobowość prawną. Osobowość duchową miała już wcześniej.",
        "Ustawa liczy wiele artykułów. Wszystkie są potrzebne, a niektóre wręcz wzruszające."
      ] },
      { temat: "Ustawa o DWZZM: Urząd i Prezydent DWZZM", kwestie: [
        ["Hektor Radosławski","Urząd DWZZM podlega bezpośrednio Krulowi i nie wchodzi w skład Rządu. Trzeba dopilnować, by nie powstał urząd bez kontroli."],
        ["Decimus","Prezydent DWZZM składa sprawozdanie do trzydziestego pierwszego marca, a Senat otrzymuje je do wiadomości. Proponuję omawiać je w komisji co roku."],
        ["Ekologiczny Tata Świnka","Wniosek o obywatelstwo ma być rozpatrzony w trzydzieści dni. Prosty formularz i jasna decyzja to najlepsza wizytówka urzędu."],
        ["Republikański Tata Świnka","Odebrać obywatelstwo można tylko na podstawie orzeczenia Trybunału. To ważna gwarancja, która chroni przed decyzją polityczną."],
        ["Pani Bolszewicka","Kadencja trwa dwa lata, a odwołanie wymaga konkretnych przesłanek. Stabilność urzędu służy obywatelom bardziej niż częste zmiany."],
        ["Tadeusz Kurwoń Kiblowy","Proszę zadbać także o siedziby i sprawną obsługę techniczną. Najlepsza ustawa nie pomoże urzędowi, w którym nic nie działa."]
      ], wizyta: [
        ["Artur I Gryfion","Prezydent DWZZM będzie wykonywał prawo Multikont, a nie politykę. Moje wytyczne nie mogą dotyczyć wyroków ani spraw pojedynczych osób."],
        ["Baron Archadius Błękitny Smok","Prezydent DWZZM nie prowadzi polityki zagranicznej Korony. Podział zadań między urzędem a ministerstwem jest dzięki temu jednoznaczny."]
      ], danusia: [
        "Nowy urząd to nowe możliwości. Rząd nie ma nad nim władzy i jest z tego powodu bardzo zadowolony.",
        "Trzydzieści dni na decyzję. Nasza redakcja sprawdziła: miesiąc nigdy nie mijał tak szybko.",
        "Senatorowie chcą kontroli, Krul chce porządku, Rząd chce dobrze. Wszyscy dostaną to, czego chcą."
      ] },
      { temat: "Ustawa o postępowaniu Senatu Koronnego", kwestie: [
        ["Brodagast Bury","Ustawa określa piętnaście komisji stałych i jasny porządek prac. Prezydium będzie rozliczane z dotrzymywania terminów."],
        ["Obywatelsko-Postępowy Wujek Świnka","Obrady są jawne, a głosowania imienne. Wyborca zobaczy, jak głosował jego senator, i będzie mógł wyciągnąć wnioski."],
        ["Ivor","Porządek obrad senatorowie otrzymują co najmniej trzy dni wcześniej. Oczekuję, że projekty będą gotowe na czas i kompletne."],
        ["Paramilitarno-Zielony Wujek Świnka","Klub może utworzyć ośmiu senatorów. Mniejsze grupy proszą, aby Prezydium wysłuchiwało także ich stanowisk."],
        ["Mistrz Yoda","Głosuje się osobiście. Kto na posiedzenie nie przychodzi, ten o losach Korony nie decyduje."],
        ["Franklin de Żółw","Interpelacja ma sens wtedy, gdy odpowiedź jest rzeczowa. Będę prosić o konkrety, nawet jeśli potrwa to dłużej."]
      ], wizyta: [
        ["Demokratyczny Tata Świnka","Członkowie Rządu mają prawo zabierać tu głos, ale nie głosują. Będziemy przychodzić z odpowiedziami, nie tylko z zapowiedziami."],
        ["Kunegunda Piastowska","Regiony będą korzystać z Komisji ds. Samorządu i Demokracji. Proszę, aby jej posiedzenia planować z wyprzedzeniem, bo dojazd zajmuje czas."]
      ], danusia: [
        "Obrady są jawne, więc widzą Państwo wszystko. Resztę opowiemy my.",
        "Piętnaście komisji pracuje, żeby Rząd mógł pracować jeszcze lepiej. To się nazywa współpraca.",
        "Przypominamy: przed ekranem nie trzeba klaskać, ale nikt nie zabrania."
      ] },
      { temat: "Podział terytorialny Korony", kwestie: [
        ["Drothellan","Ustawa po raz pierwszy zbiera prowincje, miasta i gminy w jednym wykazie. Obywatel wreszcie sprawdzi, pod jaki urząd podlega."],
        ["Tyvurea","Granice prowincji określi przewodniczący regionu. Proszę, by przed każdą decyzją zapytano mieszkańców, a nie tylko urzędy."],
        ["Arniel Artrupovic","Zniesienie prowincji związanej z tytułem szlacheckim wymaga zgody Krula. Rody ziemskie przyjmują tę gwarancję z uznaniem."],
        ["Lokalno-Samorządowy Wujek Świnka","Gminy zachowują osobowość prawną, ale otrzymają nowe dokumenty i tablice. Kto pokryje te koszty?"],
        ["Herpon Podły","Granic nie wolno zmieniać tuż przed wyborami. Ten zakaz chroni nas wszystkich przed pokusą poprawiania wyniku ołówkiem."],
        ["Brat Mateusz","Wyspy Bagienne są jedną wspólnotą, choć dzieli je woda. Ustawa to uwzględnia i za to dziękuję."]
      ], wizyta: [
        ["Kunegunda Piastowska","Przed zmianą granic trzeba zasięgnąć opinii samorządów, których ona dotyczy. Ministerstwo dopilnuje, aby nie była to formalność."],
        ["Demokratyczny Tata Świnka","Wykaz jednostek będzie jawny, bezpłatny i dostępny w internecie. Udostępnimy go w siedem dni od wejścia ustawy w życie."]
      ], danusia: [
        "Każdy dowie się, gdzie mieszka. Rząd wiedział to już wcześniej, teraz dzieli się wiedzą.",
        "Wykaz będzie bezpłatny. Drugiego tak hojnego wykazu nie znajdą Państwo w całym Feloroście.",
        "Mapa Korony nigdy nie była tak wyraźna. Prosimy poprawić ostrość odbiorników i samemu się przekonać."
      ] },
      { temat: "Ustrój Domeny Krulewskiej", kwestie: [
        ["Ludwik Hardy","Domena obejmuje Ziemię Tarkwinogrodzką i ma czterdziestu pięciu radnych. Stolica otrzymuje własny samorząd z prawdziwymi zadaniami."],
        ["Pragmatyczno-pozytywistyczny Stryj Śwink","Zadania stołeczne finansuje budżet Korony. Proszę o osobną pozycję w budżecie, by nikt nie mylił ich z wydatkami miejskimi."],
        ["Bartłomieja Zawadzka","Rada Stołeczna obraduje jawnie co najmniej raz na dwa miesiące. To minimum, które przy tylu zadaniach może okazać się skromne."],
        ["Niko Zdzich","Dzielnice będą miały swoich burmistrzów. Oczekuję, że dostaną także środki, a nie same obowiązki."],
        ["Gwiazdka","Ustawa chroni dziedzictwo stolicy, w tym otoczenie Katedry. Proszę, by zadbać również o zwykłe ulice i oświetlenie."],
        ["Margarita","Stolica nie może rozwijać się kosztem reszty Korony. Proszę Rząd o równe traktowanie wszystkich regionów."]
      ], wizyta: [
        ["Artur I Gryfion","Jako przewodniczący Domeny odpowiadam za stolicę osobiście. Tarkwinogród ma być miastem dla mieszkańców, a nie tylko siedzibą urzędów."],
        ["Kunegunda Piastowska","Prezydent Tarkwinogrodu będzie co roku rozliczany przez Radę z wykonania budżetu. Pozostałe regiony mogą potraktować to jako dobry wzór."]
      ], danusia: [
        "Stolica pięknieje z dnia na dzień. Kto twierdzi inaczej, ten dawno nie wychodził na plac.",
        "Krul osobiście odpowiada za Tarkwinogród. Latarnie to czują i świecą jaśniej.",
        "Czterdziestu pięciu radnych i jedna wspólna myśl: dobrze, że mamy taki Rząd."
      ] }
    ]
  },
  rzad: {
    nazwa: "Obrady Rządu",
    pokoj: "rzad",
    prowadzi: "Demokratyczny Tata Świnka",
    otwarcie: "Otwieram posiedzenie Rządu Koronnego. Do czasu powołania Premiera obradom przewodniczę ja.",
    wstep: "Kolejny punkt: {t}. Proszę o głosy.",
    koniec: "Dziękuję. Wnioski trafią do protokołu.",
    obsada: [
      ["Anarchistyczny Tata Świnka",6,5,0],
      ["Baron Archadius Błękitny Smok",8,5,0],
      ["Demokratyczny Tata Świnka",10,5,0],
      ["Baron Benedykt Artrupovic",14,5,0],
      ["Żydowski Tata Świnka",16,5,0],
      ["Loki 3.2",18,5,0],
      ["Jogobol",4,7,2],
      ["Kunegunda Piastowska",20,7,1],
      ["Zbysław Garncarski",4,9,2],
      ["Ludowo-Socjalistyczny Wujek Świnka",20,9,1],
      ["gen. Kretor",6,11,3],
      ["Młotek Gryfion",8,11,3],
      ["Athaurion",10,11,3],
      ["adm. Kasztanov",14,11,3],
      ["gen. Papirz",16,11,3],
      ["Kapibariusz Gryfion",18,11,3]
    ],
    punkty: [
      { temat: "Sytuacja gospodarcza i finanse", kwestie: [
        ["Baron Benedykt Artrupovic","Dochody skarbu wymagają ostrożnego planowania. Proszę resorty, by nowe wydatki zgłaszały wraz ze źródłem finansowania."],
        ["Żydowski Tata Świnka","Przedsiębiorcy oczekują stałych i zrozumiałych przepisów. Proponuję przegląd obowiązków, które można uprościć."],
        ["Ludowo-Socjalistyczny Wujek Świnka","Wzrost gospodarczy musi przekładać się na płace. Przygotowujemy analizę sytuacji rodzin o najniższych dochodach."],
        ["Kunegunda Piastowska","Regiony zgłaszają nadmiar sprawozdań. Proponuję jeden wspólny wzór, składany w ustalonym terminie."],
        ["Kapibariusz Gryfion","Zapasy w magazynach utrzymujemy na bezpiecznym poziomie. Przygotuję plan ich odnawiania na kolejne kwartały."],
        ["Baron Benedykt Artrupovic","Do następnego posiedzenia przedstawię zestawienie rezerw. Do tego czasu proszę wstrzymać wydatki nieujęte w planie."]
      ] },
      { temat: "Zdrowie, praca i edukacja", kwestie: [
        ["Jogobol","Najpilniejszą potrzebą jest personel medyczny. Samo zwiększenie liczby łóżek nie skróci kolejek do leczenia."],
        ["Loki 3.2","Szkoły potrzebują nowych pracowni i podręczników. Przedstawię harmonogram zakupów oraz zasady ich podziału."],
        ["Ludowo-Socjalistyczny Wujek Świnka","Wsparcie rodzin powinno trafiać tam, gdzie jest najbardziej potrzebne. Uprościmy składanie wniosków."],
        ["Zbysław Garncarski","Rolnictwo dostarczy szkołom zdrowej żywności od miejscowych gospodarzy. Potrzebujemy wspólnych umów z Ministrem Edukacji."],
        ["Jogobol","Popieram tę propozycję. Profilaktyka od najmłodszych lat jest skuteczniejsza i tańsza niż późniejsze leczenie."],
        ["Loki 3.2","Proszę o utrzymanie nakładów na badania. Przerwanych projektów nie da się wznowić bez poważnych strat."]
      ] },
      { temat: "Obrona i sprawy zagraniczne", kwestie: [
        ["Baron Archadius Błękitny Smok","Rozmowy z partnerami przebiegają rzeczowo. Proszę o upoważnienie do kontynuowania negocjacji w uzgodnionym zakresie."],
        ["gen. Kretor","Wojska Lądowe utrzymują pełną gotowość. Zwracam uwagę na potrzebę remontu umocnień i dróg dojazdowych."],
        ["Młotek Gryfion","Armada prowadzi planowe patrole. Dwie jednostki wymagają przeglądu, zanim skierujemy je do dalszej służby."],
        ["Athaurion","Przestrzeń powietrzna jest stale obserwowana. Wnoszę o wzmocnienie łączności między posterunkami."],
        ["adm. Kasztanov","Misje stabilizacyjne przynoszą trwały skutek tylko przy udziale miejscowej ludności. Prosimy o wsparcie cywilne."],
        ["gen. Papirz","Szczegóły dotyczące wojsk specjalnych przedstawię w trybie niejawnym. Mogę potwierdzić, że zadania są realizowane."],
        ["Baron Archadius Błękitny Smok","Proszę resorty obronne o uzgadnianie komunikatów. Za granicą Korona powinna mówić jednym głosem."]
      ] },
      { temat: "Sprawy bieżące", kwestie: [
        ["Anarchistyczny Tata Świnka","Przypominam o potrzebie ograniczania zbędnych przepisów. Każda nowa regulacja powinna mieć wykazaną konieczność."],
        ["Kunegunda Piastowska","Zgadzam się co do zasady. Proszę jednak, by regiony miały czas zaopiniować zmiany przed ich przyjęciem."],
        ["Zbysław Garncarski","Zgłaszam potrzebę szybkiej wypłaty pomocy po stratach w uprawach. Wnioski są już zweryfikowane."],
        ["Żydowski Tata Świnka","Popieram ten wniosek. Opóźnienia w rolnictwie wkrótce odczuwają przetwórcy, handel i wszyscy kupujący."],
        ["Demokratyczny Tata Świnka","Dziękuję za stanowiska. Ustalenia przekażę resortom na piśmie, wraz z terminami i osobami odpowiedzialnymi."]
      ] }
    ]
  },
  bal: {
    nazwa: "Bal w Pałacu",
    pokoj: "balowa",
    obsada: [
      ["Artur I Gryfion",17,4,0],
      ["Małgorzata Gryfion",19,4,0],
      ["Gromosław",23,6,0],
      ["Kazimierz Gryfion",10,12,2,0],
      ["Kunegunda Piastowska",11,12,1,0],
      ["Baron Archadius Błękitny Smok",15,12,2,1],
      ["Margarita",16,12,1,1],
      ["Baron Benedykt Artrupovic",20,12,2,2],
      ["Maria",21,12,1,2],
      ["Lavaszu",25,12,2,3],
      ["Tyvurea",26,12,1,3],
      ["Arniel Artrupovic",10,16,2,4],
      ["Bartłomieja Zawadzka",11,16,1,4],
      ["Wojciech",15,16,2,5],
      ["Ahelissa",16,16,1,5],
      ["Stanisław Świnka",20,16,2,6],
      ["Pani Bolszewicka",21,16,1,6],
      ["Miau Miau",25,16,2,7],
      ["Felork Kozibroda",26,16,1,7],
      ["Hektor Radosławski",10,20,2,8],
      ["Gwiazdka",11,20,1,8],
      ["Tęczowy Tata Świnka",15,20,2,9],
      ["Feministyczny Tata Świnka",16,20,1,9],
      ["Oswald Pędzel",20,20,2,10],
      ["Paprotkatotka",21,20,1,10],
      ["Loki 3.2",25,20,2,11],
      ["Pani co jej Ryszard ukradł Rower",26,20,1,11],
      ["Thor Gruby",28,6,3],
      ["Brodagast Bury",31,6,3],
      ["Demokratyczny Tata Świnka",33,6,1],
      ["Mistrz Yoda",9,9,0],
      ["Franklin de Żółw",27,9,0],
      ["Kapibariusz Gryfion",2,11,2],
      ["Kalozoross III Strażnik Lasu",4,11,1],
      ["Puchacz Potężny",2,15,2],
      ["Athaurion",4,15,1],
      ["gen. Kretor",2,19,2],
      ["Galbrannor",4,19,1],
      ["Jogobol",32,11,2],
      ["adm. Kasztanov",34,11,1],
      ["Młotek Gryfion",32,15,2],
      ["Drothellan",34,15,1],
      ["Zbysław Garncarski",32,19,2],
      ["Żydowski Tata Świnka",34,19,1],
      ["Ludowo-Socjalistyczny Wujek Świnka",14,24,3],
      ["Ivor",22,24,3]
    ],
    punkty: [
      { temat: "Otwarcie balu", kwestie: [
        ["Ksawery Menuet","Szanowni Państwo, w imieniu Pałacu witam na Balu Krulewskim. Proszę o zajęcie miejsc przed pierwszym tańcem."],
        ["Kazimierz Gryfion","Pałac jest zaszczycony obecnością gości z wszystkich regionów. Życzę Państwu pięknego wieczoru."],
        ["Margarita","To wspaniała sala. Dziękuję za zaproszenie w imieniu mieszkańców mojego księstwa."],
        ["Baron Archadius Błękitny Smok","Takie spotkania służą dyplomacji równie dobrze jak oficjalne rozmowy. Cieszę się, że tradycja powraca."],
        ["Thor Gruby","Składam wyrazy uznania dla orkiestry i służby pałacowej. Przygotowali ten wieczór z wielką starannością."]
      ] },
      { temat: "Walc przy świecach", kwestie: [
        ["Ksawery Menuet","Proszę pary na parkiet. Rozpoczynamy walca."],
        ["Franklin de Żółw","Pamiętam bale sprzed wielu lat. Dobrze widzieć, że zachowano ich uroczysty charakter."],
        ["Mistrz Yoda","Harmonii taniec uczy. Dwoje, jeden krok, wspólny rytm."],
        ["Tyvurea","Na Wyżynach tańczymy przy pieśniach starszyzny. Chętnie pokażę kiedyś te kroki tutaj, w stolicy."],
        ["Kapibariusz Gryfion","Miło na chwilę odłożyć obowiązki i porozmawiać spokojnie z tymi, których zwykle spotyka się tylko na naradach."],
        ["Loki 3.2","Orkiestra gra dziś znakomicie. Proszę przekazać muzykom moje podziękowania."],
        ["Miau Miau","Dziękuję za ten taniec. Rzadko mamy okazję spotkać się w tak licznym gronie."]
      ] },
      { temat: "Toasty i rozmowy", kwestie: [
        ["Kunegunda Piastowska","Wznoszę toast za regiony Korony i za tych, którzy przebyli długą drogę, aby być tu dziś z nami."],
        ["Jogobol","Zdrowie wszystkich obecnych, a zwłaszcza tych, którzy tej nocy pełnią dyżur."],
        ["Demokratyczny Tata Świnka","Piję za zgodę. Dzielą nas poglądy, łączy troska o wspólne państwo."],
        ["adm. Kasztanov","Za tych, którzy służą z dala od domu. Pamiętajmy o nich także w taką noc."],
        ["Gwiazdka","Światło świec i muzyka mają w sobie coś, co skłania do dobrych słów. Obyśmy zachowali je na jutro."],
        ["Lavaszu","Za przyjaźń narodów i za pomyślność Krula oraz całej rodziny krulewskiej."],
        ["Oswald Pędzel","Chciałbym utrwalić ten widok na płótnie. Kolejne pokolenia powinny wiedzieć, jak wyglądał ten wieczór."],
        ["Ksawery Menuet","Szanowni Państwo, zapraszam do następnego tańca. Orkiestra jest gotowa."]
      ] }
    ]
  },
};

// Komentarze Danusi, które pasują do każdego punktu, oraz napisy na pasku TVKorony.
export const DANUSIA = {
  krul: [
    "Szanowni Państwo, przerywamy komentarz. Do sali wchodzi Krul Multikont. Proszę spojrzeć na ten spokój.",
    "Jest Krul. Sala wstaje, a my w studiu razem z nią. To wielka chwila tego dnia.",
    "Krul przybył osobiście. Inni przysyłają listy, nasz Krul przychodzi sam."
  ],
  rzad: [
    "Do loży wchodzi przedstawiciel Rządu. Punktualnie, z dokumentami i z planem.",
    "Rząd jest dziś w Senacie, bo Rząd jest zawsze tam, gdzie obywatele.",
    "Widzimy już członka Rządu. Zaraz usłyszymy odpowiedzi, na które czeka cała Korona."
  ],
  wyjscie: [
    "Goście opuszczają salę. Wracają do pracy, bo praca nie czeka, a Rząd tym bardziej.",
    "Loża pustoszeje, lecz dobre wrażenie zostaje. Pozostajemy przy obradach."
  ],
  ogolne: [
    "Jesteśmy na żywo z Senatu Koronnego. Mówi Danusia, TVKorona, prawda w barwach czerwieni i złota.",
    "Dla widzów, którzy właśnie włączyli odbiorniki: reforma przebiega znakomicie.",
    "Opozycja pyta, Rząd odpowiada, TVKorona wyjaśnia. Dlatego wszystko jest jasne.",
    "Zadowolenie z reform rośnie. Podajemy tę liczbę bez liczby, żeby nikogo nie zawstydzać."
  ],
  pasek: [
    "REFORMY PRZEBIEGAJĄ ZGODNIE Z PLANEM",
    "RZĄD KORONNY: KAŻDY REGION JEST WAŻNY",
    "KRUL MULTIKONT OSOBIŚCIE ODWIEDZA SENAT",
    "EKSPERCI TVKORONY: LEPIEJ BYĆ NIE MOGŁO, A BĘDZIE",
    "W 2027 ROKU PIERWSZY PREMIER KORONY",
    "SMOK W OGRODACH PAŁACOWYCH TAKŻE SPOKOJNY O PRZYSZŁOŚĆ"
  ]
};
