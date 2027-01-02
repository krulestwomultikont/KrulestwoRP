# Symulator Korony

Przeglądarkowa platforma do odgrywania ról: Plac Krulewski, Senat z kuluarami, Pałac Krula (hol, sala tronowa, sala balowa, ogrody, strefa prywatna: biblioteka Krulowej, gabinet, sypialnia, jadalnia; część biurowa: Szef Pałacu, zastępca, Rada Bezpieczeństwa Korony, sala narad), katedra, Wysoki Trybunał Koronny, Kancelaria Premiera Korony, gmach Wielkiej Armii Koronnej (Sztab Generalny, sześć ministerstw, służby wojskowe) siedziba BBK i KOW, Gospoda Dinozaur Pimpuś oraz Soplicowo Media Company (redakcja, studio telewizji Aurora, Radio Soplicowo).

- **Uruchomienie lokalne:** `npm run dev`, potem http://127.0.0.1:8790/. Korzysta z programu wrangler z folderu KoronaLegal.
- **Wersja w sieci:** https://symulator-korony.krulestwomultikont.workers.dev (Cloudflare Worker, repozytorium KrulestwoRP). Publikacja zmian: `wrangler deploy`, zapisane postacie i rozmowy zostają. Serwer lokalny i sieciowy mają osobne postacie.
- **Przeniesienie postaci do sieci:** `node narzedzia/przenies.mjs wss://symulator-korony.krulestwomultikont.workers.dev/ws` dodaje brakujące, a z `--porownaj` tylko pokazuje różnice.
- **Hasło administratora:** plik `.dev.vars` (nie wolno go publikować). W sieci hasło ustawia się osobno jako sekret `HASLO_ADMINA`.
- **Obsada z Bazy Postaci:** `node narzedzia/baza.mjs` odświeża listę, `node narzedzia/obsada.mjs` ustawia brakujące postacie na scenie. Z opcją `--rozsadz` sadza też na nowo senatorów (zmienia ich ustawienie!).
- **Ustawienie postaci** zapisuje serwer: miejsce, kierunek i wygląd zostają po wyjściu i po restarcie. Goście znikają po wyjściu.
- **Zmiana wyglądu:** gość i gracz z kodem zmieniają wygląd swojej postaci przyciskiem Wygląd. Koronę może założyć tylko postać z uprawnieniem Krula.
- **Rasy i cechy:** opisy są w arkuszu `Postacie - rasy i cechy.xlsx` (tylko na komputerze administratora), a wygląd według nich w `narzedzia/wyglady.mjs`. Po zmianie: `node narzedzia/baza.mjs`, potem `node narzedzia/obsada.mjs "--wyglad=Imię,Imię"` (miejsc nie zmienia; bez listy imion nadpisuje wygląd wszystkich opisanych postaci).
- **Dodanie obsady do wybranej sali:** `node narzedzia/obsada.mjs --tylko=trybunal,katedra` (bez tej opcji dodaje wszystkie brakujące postacie, także usunięte).
- **Właściwe miejsca postaci:** urzędy są w `narzedzia/miejsca.mjs`, Senat ma najmniejszą wagę. `node narzedzia/obsada.mjs --ustaw` przestawia tam wszystkie postacie, których nikt nie odgrywa (zmienia ich ustawienie!).
- **Tytuły postaci:** `node narzedzia/baza.mjs`, potem `node narzedzia/obsada.mjs --tytuly` wpisuje wszystkie tytuły z Bazy Postaci (nadpisuje tytuły zmienione ręcznie). Pierwszy tytuł stoi też przy wypowiedziach.
- **Ochrona i pojazdy** to dekoracja: miejsca są w `STRAZ` pod koniec `public/mapy.js`, rysunki w `public/grafika.js`. Zajmują pole, więc nie wolno ich stawiać tam, gdzie stoi postać.
- **Ulic pilnuje KKOP** (granatowe pancerze). Żołnierze w białych pancerzach stoją tylko przy wejściu do gmachu Wielkiej Armii Koronnej i wewnątrz budynków.
- **Patrole** chodzą po trasach `patrole` z `public/mapy.js` według zegara. Są tylko rysowane: nie zajmują pola i serwer o nich nie wie.
- **Gotowe sceny** (posiedzenie Senatu, obrady Rządu, bal): `public/sceny.js`, kto gdzie staje i co mówi. Uruchamia je administrator przyciskiem w reżyserce. Po zakończeniu postacie wracają na swoje miejsca. Bez widzów w sali scena czeka. Postaci prowadzonych przez gracza lub administratora nie rusza.
- **Rozmówcy sterowani przez symulator** (NPC): `public/npc.js`, miejsce, wygląd, powitanie, pytania i odpowiedzi. Nie są postaciami: nie głosują i nie ma ich na liście. Klawisz E albo kliknięcie zaczyna rozmowę, a administrator może tam wpisać własną kwestię.
- **Orszak:** wybór w edycji postaci, rodzaje w `ORSZAKI` w `public/mapy.js`. Idzie śladem postaci, nie zajmuje pól.
- **Dzień i noc** zmieniają się co 5 minut według zegara, u wszystkich jednocześnie (`noc()` w `public/grafika.js`).
  W budynkach palą się światła: nocą ciemne są tylko okna.
- **Smok** chodzi po ogrodach pałacowych tak jak patrole (trasa `kto: 'smok'`).
- **Mównica:** senator, który dostaje głos (w scenie albo od Marszałka), idzie do niej z ławy, a potem wraca. Postaci prowadzonej przez gracza nic nie odsyła do ławy.
- **Obrady ciągłe:** gdy ktoś jest w Senacie, w studiu TVKorona, na placu albo w Gospodzie, Senat sam debatuje nad wprowadzanym prawem (`SCENY.senat.punkty` w `public/sceny.js`, jeden punkt na akt). Bez widzów obrady czekają. Wyłącza je „Zakończ scenę” albo „Zamknij posiedzenie”, a włącza przycisk „Posiedzenie Senatu”. Bal i obrady Rządu wstrzymują je na czas swojej sceny.
- **Loże:** z lewej strony stołu prezydialnego loża Krula, z prawej loża Rządu. Goście punktu (`wizyta`) wchodzą drzwiami, siadają, przemawiają (Krul z loży, ministrowie z mównicy) i wracają tam, skąd przyszli. Kogo prowadzi gracz albo administrator, tego scena pomija. Nikt nie głosuje sam.
- **TVKorona:** Danusia komentuje obrady ze studia (`danusia` przy punkcie i `DANUSIA` w `public/sceny.js`). Telebimy wiszą w studiu i w Gospodzie, jeden stoi na placu. Klawisz E albo kliknięcie otwiera duże okno.
- **Wiadomości TVKorona:** co sześć minut (według zegara serwera, u wszystkich to samo) leci kolejne z ośmiu wydań, około półtorej minuty, z czołówką i tyłówką. Na żywo widać je w studiu, w Gospodzie i na placu. Powtórki włącza przycisk „TVKorona” obok „Dźwięk”, w każdym pomieszczeniu. Administrator może nadać wybrane wydanie od razu („Nadaj teraz”). Teksty: `public/wiadomosci.js`, obraz: `public/wydanie.js`, muzyka: `OPRAWA` w `public/dzwiek.js`.
- **Koronny Sąd Najwyższy i Koronny Trybunał Administracyjny** stoją w południowej części placu. Rozprawy biegną same według zegara: po dziesięć spraw na sąd, w losowej kolejności, każda raz na obieg (około 19 minut). Sprawę rozpoznaje tylko wyznaczony trzyosobowy skład: przewodniczący siedzi pośrodku stołu, a pozostali po jego bokach. Skład wchodzi bocznymi drzwiami z pokoju narad, wychodzi nimi na naradę, wraca z orzeczeniem i na koniec wychodzi. Pozostałych sędziów nie widać, dopóki rozprawy trwają; po ich wstrzymaniu w reżyserce wszyscy są na swoich miejscach. Sędzia prowadzony przez gracza lub administratora zostaje widoczny, a w składzie zastępuje go inny. Treść: `public/rozprawy.js`.
- **Zajścia na placu:** co osiem minut (półtorej minuty) atak anime-demonów, nielegalne zgromadzenie furry albo wiec fejk kont i altkont. KKOP otacza grupę z bronią na piersi, kapłan wypędza demony do Pustki, inkwizytor przedstawia zarzuty (art. 37 i 38 Koronnego Kodeksu Karnego), a zatrzymani w kajdankach trafiają do radiowozów. Sześć wariantów w trzech miejscach: `public/prowokacje.js`. Nikt nie celuje do ludzi, uczestnicy nie zajmują pól.
- **Ton TVKorony i zajść:** anime-demony są złem, a ideologia furry jest zakazana, więc materiały o nich są surowe, bez żartów i pobłażania. Kary i podstawy muszą zgadzać się z prawem koronnym i Konwencją o prawach Multikont. Reszta materiałów to propaganda o obywatelach, Multikontach, Strigallorach, pozycji Korony, wojsku i Kościele.
- **Reklamy i wywiady TVKorona:** po Wiadomościach trzy reklamy, w połowie obiegu wywiad „Danusia pyta” i dwie reklamy. Teksty: `public/ramowka.js`. W czasie wywiadu Danusia i gość siedzą w studiu na kanapach, a sama postać gościa zostaje na swoim miejscu. Wygląd i tytuł gościa pochodzą z zapisanej postaci.
- **Sterowanie programem:** w reżyserce można nadać wybraną audycję, wywołać wybraną sprawę, zacząć wybrane zajście oraz wstrzymać rozprawy i zajścia.
- **Naczelne Dowództwo KEFO i helicarrier „Duma Krula Multikont”:** sale, ochrona, patrole i trasy są w `public/kefo.js`, rysunki maszyn, gmachów i podróży w `public/pojazdy.js`. Z placu jedzie się tam konwojem rządowym (zatoka na południe od katedry), a z bazy na okręt leci samolot transportowy. Wsiada się klawiszem E albo dotknięciem pojazdu.
- **Podróże:** pojazd rusza 5 sekund po pierwszym pasażerze (`WSIADANIE`), więc kilka osób może jechać razem i rozmawiać w drodze. „Pomiń podróż” przenosi od razu do celu. Administrator może też przenieść się tam bez podróży, wybierając miejsce z listy. Restart serwera w trakcie podróży wysadza pasażerów u celu.
- **Dzielnica Willowa:** plansza na zachód od placu, pięć posiadłości, galeria „Złota Aleja”, restauracja, spa, patrole KKOP i postać Zosi są w `public/dzielnica.js`, rysunki w `public/luksus.js`. Zosię serwer tworzy raz; kod gracza dla niej nadaje się w Reżyserce, tak jak każdej postaci.
- **Kino „Korona”:** gmach na południu Dzielnicy Willowej, foyer (`kino`) i sala (`kinosala`). Film włącza się kliknięciem ekranu albo klawiszem E. „Rozpocznij seans” puszcza go wszystkim na sali; przerwać może osoba, która zaczęła, albo administrator. „Oglądaj tylko u siebie” ma pauzę i przewijanie. Odtwarzacz: `public/kino.js`.
- **Filmy „Puchacz Potężny”:** trylogia: „Upadek Strigidaeronu”, „Nadzieja Zegurani” i „Sojusz Półbogów”. Kino rysuje je na żywo w przeglądarce, więc renderowanie wideo nie jest potrzebne. Źródła są w `narzedzia/trylogia/` (sceny, silnik, dźwięk), dialogi w scenariuszu docx, a gotowe głosy i dźwięk w `Filmy/robocze/`. Po każdej zmianie filmu trzeba uruchomić `node narzedzia/trylogia/kino.mjs`: skrypt wstawia do `public/film/` aktualne sceny, teksty (`film1.json` do `film3.json`), nagrania (`film1.mp3` do `film3.mp3`) i repertuar (`filmy.js`). Pliki `plotno.js`, `aktorzy.js`, `tla.js` i `tygrys.js` w tym folderze to oryginały, reszta to kopie. Instrumenty pochodzą z `narzedzia/film/dzwiek.py`. W walce z Czarnymi Magami gra „Międzynarodówka” (muz. Pierre De Geyter, domena publiczna) we własnym opracowaniu.
- **Interwencje KKOP:** zdarzają się na placu, na ulicach Dzielnicy Willowej i w galerii (`MIEJSCA` w `public/prowokacje.js`), w każdym z tych miejsc co osiem minut. Przebieg każdej liczy `plany` w `public/prowokacje.js` (celowanie, salwa do demonów albo strzały ostrzegawcze w górę, zakucie, odprowadzenie do radiowozu). Pozy i strzały są w `public/interwencje.js`, wspólne dla placu i Wiadomości.
- **Zamach w galerii:** cały przebieg (gnomy, ucieczka klientów, ostrzał, szturm BBK, zatrzymania) jest w `public/napad.js`. Na ten czas straż, patrol i obsługę galerii zastępują te same osoby biorące udział w akcji. Strzał pada tylko wtedy, gdy na jego linii nikt nie stoi.
- **Lektor** (`public/lektor.js`) czyta wypowiedzi głosem przeglądarki. Włącza się go przyciskiem Dźwięk, domyślnie milczy. Sam wybiera tylko głosy zainstalowane na komputerze; głos internetowy wybiera gracz, bo wtedy tekst trafia do dostawcy głosu.
- **Muzyka:** pliki `balowa.mp3` i `gospoda.mp3` w `public/muzyka/`. Pierwszeństwo ma plik wskazany przez gracza pod przyciskiem Dźwięk (zostaje w jego przeglądarce), potem ten folder, potem YouTube, na końcu własne melodie symulatora. Nagrania nie trafiają do repozytorium (`.gitignore`), a `public/.assetsignore` nie wpuszcza ich do sieci. Lokalnie podaje je pamięć serwera (`wrangler.lokalny.jsonc`): po podmianie pliku trzeba uruchomić `npm run nagrania`.
- **YouTube:** oficjalne nagrania są w `UTWORY` w `public/youtube.js`. Odtwarzacz musi być widoczny i włącza się dopiero za zgodą gracza. Pod adresem lokalnym YouTube odmawia odtwarzania tych utworów, w sieci działa.
- **Odgłosy otoczenia** powstają w przeglądarce: spis miejsc jest w `OTOCZENIE` w `public/dzwiek.js`. Głośność ustawia się przyciskiem Dźwięk.
- **Test przejść pieszo:** `node narzedzia/test_przejsc.mjs [adres] [sale po przecinku]`.
- **Zmiana wymiarów sali:** zapisane miejsca trzeba przesunąć w `src/worker.js` (numer `stan.mapa`).
- **Testy bez ruszania rozmów:** `wrangler dev --port 8791 --persist-to <inny folder>` i `node narzedzia/test_serwera.mjs ws://127.0.0.1:8791/ws`.
- **Testy:** `npm test` przy działającym serwerze. Tylko lokalnie, bo czyści rozmowy.

| Plik | Zawartość |
|---|---|
| `src/worker.js` | serwer: połączenia, uprawnienia, czat, Senat, audiencje |
| `public/mapy.js` | pomieszczenia, przejścia, przeszkody |
| `public/grafika.js` | rysowanie postaci, podłóg i budynków |
| `public/rysunki.js` | smok, dinozaur, Pałac, Gospoda, Soplicowo i wyposażenie nowych sal |
| `public/kefo.js`, `public/pojazdy.js` | baza KEFO, helicarrier, konwój i lot |
| `public/npc.js` | rozmówcy i ich kwestie |
| `public/dzwiek.js` | muzyka i odgłosy otoczenia |
| `public/tv.js` | obraz transmisji TVKorona na telebimach i w dużym oknie |
| `public/wiadomosci.js`, `public/wydanie.js` | treść i obraz „Wiadomości TVKorona” |
| `public/ramowka.js`, `public/reklamy.js` | reklamy i wywiady: teksty i obraz |
| `public/rozprawy.js`, `public/sady.js` | sprawy sądowe i ich przebieg |
| `public/prowokacje.js`, `public/interwencje.js` | zajścia na placu, w dzielnicy i w galerii, interwencje KKOP |
| `public/dzielnica.js`, `public/luksus.js` | Dzielnica Willowa: sale i rysunki |
| `public/aktorzy.js` | chodzenie osób występujących według zegara, losowa kolejność |
| `public/youtube.js` | odtwarzacz YouTube w sali balowej i Gospodzie |
| `public/sceny.js` | gotowe sceny i kwestie |
| `public/gra.js` | sterowanie, czat, reżyserka administratora |

## Archiwum TVKorona

Osobna strona z nagraniami TVKorona (`archiwum-tv/`). Używa silnika z `public/`, ale nie łączy się z serwerem symulatora, więc może stać na dowolnym hostingu plików.

- **Podgląd:** dwuklik w `Podgląd archiwum TVKorona.cmd`. Strona powstaje w `archiwum-tv/strona` i działa pod adresem http://127.0.0.1:8794, dopóki okno jest otwarte.
- **Worker:** `archiwum-tv/wrangler.jsonc` (`archiwum-tvkorona`). Przy połączeniu z GitHubem w Cloudflare: katalog główny `archiwum-tv`, budowanie `node ../narzedzia/archiwum.mjs`, wdrożenie `npx wrangler deploy`. Katalog główny musi być ustawiony, bo `wrangler.jsonc` w głównym katalogu repozytorium należy do symulatora.
- `node narzedzia/archiwum.mjs --osoby=ws://127.0.0.1:8790/ws` zapisuje najpierw aktualny wygląd osób z działającego lokalnie symulatora (`archiwum-tv/osoby.json`).
- Scenariusze obrad są w `public/obrady.js`. Nowe nagranie pojawia się i w symulatorze, i w archiwum.
