# Symulator Korony

Przeglądarkowa platforma do odgrywania ról: Plac Krulewski, Senat z kuluarami, Pałac Krula (hol, sala tronowa, sala balowa, ogrody, strefa prywatna: biblioteka Krulowej, gabinet, sypialnia, jadalnia; część biurowa: Szef Pałacu, zastępca, Rada Bezpieczeństwa Korony, sala narad), katedra, Wysoki Trybunał Koronny, Kancelaria Premiera Korony, gmach Wielkiej Armii Koronnej (Sztab Generalny, sześć ministerstw, służby wojskowe) siedziba BBK i KOW, Gospoda Dinozaur Pimpuś oraz Soplicowo Media Company (redakcja, studio telewizji Aurora, Radio Soplicowo).

- **Uruchomienie lokalne:** `npm run dev`, potem http://127.0.0.1:8790/. Korzysta z programu wrangler z folderu KoronaLegal.
- **Wersja w sieci:** https://symulator-korony.krulestwomultikont.workers.dev (Cloudflare Worker, repozytorium KrulestwoRP). Publikacja zmian: `wrangler deploy`, zapisane postacie i rozmowy zostają. Serwer lokalny i sieciowy mają osobne postacie.
- **Przeniesienie postaci do sieci:** `node narzedzia/przenies.mjs wss://symulator-korony.krulestwomultikont.workers.dev/ws` dodaje brakujące, a z `--porownaj` tylko pokazuje różnice.
- **Hasło administratora:** plik `.dev.vars` (nie wolno go publikować). W sieci hasło ustawia się osobno jako sekret `HASLO_ADMINA`.
- **Obsada z Bazy Postaci:** `node narzedzia/baza.mjs` odświeża listę, `node narzedzia/obsada.mjs` ustawia brakujące postacie na scenie. Z opcją `--rozsadz` sadza też na nowo senatorów (zmienia ich ustawienie!).
- **Ustawienie postaci** zapisuje serwer: miejsce, kierunek i wygląd zostają po wyjściu i po restarcie. Goście znikają po wyjściu.
- **Rasy i cechy:** opisy są w arkuszu `Postacie - rasy i cechy.xlsx` (tylko na komputerze administratora), a wygląd według nich w `narzedzia/wyglady.mjs`. Po zmianie: `node narzedzia/baza.mjs`, potem `node narzedzia/obsada.mjs "--wyglad=Imię,Imię"` (miejsc nie zmienia; bez listy imion nadpisuje wygląd wszystkich opisanych postaci).
- **Dodanie obsady do wybranej sali:** `node narzedzia/obsada.mjs --tylko=trybunal,katedra` (bez tej opcji dodaje wszystkie brakujące postacie, także usunięte).
- **Właściwe miejsca postaci:** urzędy są w `narzedzia/miejsca.mjs`, Senat ma najmniejszą wagę. `node narzedzia/obsada.mjs --ustaw` przestawia tam wszystkie postacie, których nikt nie odgrywa (zmienia ich ustawienie!).
- **Tytuły postaci:** `node narzedzia/baza.mjs`, potem `node narzedzia/obsada.mjs --tytuly` wpisuje wszystkie tytuły z Bazy Postaci (nadpisuje tytuły zmienione ręcznie). Pierwszy tytuł stoi też przy wypowiedziach.
- **Ochrona i pojazdy** to dekoracja: miejsca są w `STRAZ` pod koniec `public/mapy.js`, rysunki w `public/grafika.js`. Zajmują pole, więc nie wolno ich stawiać tam, gdzie stoi postać.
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
- **Muzyka:** pliki `balowa.mp3` i `gospoda.mp3` w `public/muzyka/`. Pierwszeństwo ma plik wskazany przez gracza pod przyciskiem Dźwięk (zostaje w jego przeglądarce), potem ten folder, potem YouTube, na końcu własne melodie symulatora. Nagrania nie trafiają do repozytorium (`.gitignore`), ale `wrangler deploy` wysłałby je do sieci, więc przed publikacją trzeba je wyjąć, jeśli nie ma do nich praw.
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
| `public/npc.js` | rozmówcy i ich kwestie |
| `public/dzwiek.js` | muzyka i odgłosy otoczenia |
| `public/tv.js` | obraz transmisji TVKorona na telebimach i w dużym oknie |
| `public/wiadomosci.js`, `public/wydanie.js` | treść i obraz „Wiadomości TVKorona” |
| `public/youtube.js` | odtwarzacz YouTube w sali balowej i Gospodzie |
| `public/sceny.js` | gotowe sceny i kwestie |
| `public/gra.js` | sterowanie, czat, reżyserka administratora |
