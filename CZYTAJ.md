# Symulator Korony

Przeglądarkowa platforma do odgrywania ról: Plac Krulewski, Senat z kuluarami, Pałac Krula (hol, sala tronowa, strefa prywatna: biblioteka Krulowej, gabinet, sypialnia, jadalnia; część biurowa: Szef Pałacu, zastępca, Rada Bezpieczeństwa Korony, sala narad), katedra, Wysoki Trybunał Koronny, Kancelaria Premiera Korony, gmach Wielkiej Armii Koronnej (Sztab Generalny, sześć ministerstw, służby wojskowe) oraz siedziba BBK i KOW.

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
- **Test przejść pieszo:** `node narzedzia/test_przejsc.mjs [adres] [sale po przecinku]`.
- **Zmiana wymiarów sali:** zapisane miejsca trzeba przesunąć w `src/worker.js` (numer `stan.mapa`).
- **Testy bez ruszania rozmów:** `wrangler dev --port 8791 --persist-to <inny folder>` i `node narzedzia/test_serwera.mjs ws://127.0.0.1:8791/ws`.
- **Testy:** `npm test` przy działającym serwerze. Tylko lokalnie, bo czyści rozmowy.

| Plik | Zawartość |
|---|---|
| `src/worker.js` | serwer: połączenia, uprawnienia, czat, Senat, audiencje |
| `public/mapy.js` | pomieszczenia, przejścia, przeszkody |
| `public/grafika.js` | rysowanie postaci, podłóg i budynków |
| `public/gra.js` | sterowanie, czat, reżyserka administratora |
