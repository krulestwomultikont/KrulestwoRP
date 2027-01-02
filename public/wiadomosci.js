// Wydania „Wiadomości TVKorona”. Prowadzi Danusia.
// Nowe wydanie: tytul, powitanie, trzy materiały [belka, obraz, zdania] i zakonczenie. Obraz: tło, a po nim postacie i rekwizyty (nazwy w tv.js).
import { REKLAMY, WYWIADY, DLUGOSC_REKLAMY } from './ramowka.js';
import { przebiegiObrad } from './obrady.js';
export const WYDANIA = [
  { tytul: 'Demony wypędzone ze stolicy', powitanie: 'Dobry wieczór Państwu. Tu Danusia i Wiadomości TVKorona. Zło uderzyło dziś w serce Korony. Korona odpowiedziała siłą, wiarą i prawem.', materialy: [
    ['ANIME-DEMONY WYPĘDZONE DO PUSTKI', 'plac demon kaplan demon2 kkop', ['Anime-demony próbowały otworzyć w stolicy Ranę Pustki. KKOP odcięła plac, a kapłani Lewosławia wypędzili istoty tam, skąd przyszły.', 'Przypominamy: to nie są postacie z bajki. Demony spaczają całe światy, a z tym, kto im służy, nie prowadzi się rozmów.']],
    ['DOŻYWOTNIE LOCHY DLA GŁOSICIELI ANIME', 'lochy wyznawca kkop inkwizytor', ['Troje wyznawców, którzy wzywali demony, stanęło przed sądem. Zapadł wyrok z artykułu 37 Koronnego Kodeksu Karnego: dożywotnie lochy i ucebulowanie.']],
    ['OBYWATELE ŻYJĄ CORAZ LEPIEJ', 'miasto obywatel zloto obywatel2', ['Rodziny w Koronie oszczędzają, budują domy i nie boją się jutra. Bezpieczeństwo i dobrobyt mają jedno źródło: silny Rząd.']]
  ], zakonczenie: 'Stolica jest bezpieczna, wiara jest mocna, a skarbiec pełny. Nad Państwa spokojem czuwa najlepszy Rząd. Dobranoc.' },
  { tytul: 'Fejk konta bez ochrony', powitanie: 'Dobry wieczór, tu Danusia. Kto podszywa się pod innych, aby szkodzić Multikontom, ten od dziś nie ma gdzie się ukryć.', materialy: [
    ['ROZBITO SIATKĘ FEJK KONT', 'ekrany fejk kkop fejk2', ['Służby rozbiły siatkę czterystu fejk kont, które szerzyły nienawiść do Multikont. Jej kierownik został ujęty przy klawiaturze.', 'Za mowę nienawiści wobec Multikont grozi co najmniej piętnaście lat lochów oraz infamia. Inkwizycja nie zamierza prosić o łagodność.']],
    ['MULTIKONTA MAJĄ PEŁNIĘ PRAW', 'studio multikonto urzednik multikonto2', ['Nowa Konwencja chroni godność, wolność i dobre imię każdego Multikonta. Żaden inny kraj we Wszechświecie nie daje tak silnej ochrony.']],
    ['WOJSKO W PEŁNEJ GOTOWOŚCI', 'flota zolnierz statek zolnierz', ['Wielka Armia Koronna zakończyła ćwiczenia z najwyższą oceną. Dowództwo mówi krótko: niech wróg to zobaczy i niech się zastanowi.']]
  ], zakonczenie: 'Kłamstwo trafia do lochu, prawda trafia do Państwa. To były Wiadomości TVKorona. Dobranoc.' },
  { tytul: 'Koniec podziemia furry', powitanie: 'Dobry wieczór. Prowadzi Danusia. Zakazana ideologia chciała zejść do podziemia. Służby zeszły tam pierwsze.', materialy: [
    ['ROZBITO TAJNY KONWENT FURRY', 'noc futrzak kkop futrzak2 kkop', ['KKOP i Inkwizycja Koronna weszły nocą na tajny konwent furry. Zatrzymano czterdziestu uczestników, a kostiumy zabezpieczono jako dowody.', 'Ideologia fandomu furry jest w Koronie zakazana przez Konstytucję. To nie zabawa ani moda, lecz przestępstwo.']],
    ['DZIESIĘĆ LAT LOCHÓW I UCEBULOWANIE', 'lochy futrzak3 inkwizytor kkop', ['Organizatorzy odpowiedzą z artykułu 37 kodeksu. Najniższa kara to dziesięć lat lochów i ucebulowanie. Inkwizytor zapowiada wnioski o kary znacznie wyższe.']],
    ['ŚWIĄTYNIE PEŁNE WIERNYCH', 'katedra obywatel kaplan obywatel2', ['Kościół Lewosławia notuje najwyższą frekwencję w historii. Gdzie jest wiara i porządek, tam zakazane ideologie nie mają wstępu.']]
  ], zakonczenie: 'Prawo jest jedno i obowiązuje także nocą. Korona pozostaje czysta, silna i zamożna. Dobranoc Państwu.' },
  { tytul: 'Flota strzeże gwiazd', powitanie: 'Dobry wieczór, tu Danusia. Dziś patrzymy w niebo. Jest nasze, jest spokojne i jest bardzo dobrze uzbrojone.', materialy: [
    ['PRZYCZÓŁEK DEMONÓW ZNISZCZONY', 'flota demon2 statek zolnierz', ['Okręty Korony zniszczyły przyczółek anime-demonów na spaczonym świecie. Desant oczyścił ruiny, a kapłani zamknęli Ranę Pustki. Nikt z naszych nie zginął.', 'Demony już dwa razy wygnano z Felorostu. Dowództwo zapewnia, że trzeciego powrotu nie będzie.']],
    ['STRIGALLOROWIE PROWADZĄ FLOTĘ', 'flota sowa statek sowa2', ['Okręty prowadzą nawigatorzy z rodu Strigallorów, którzy widzą Eter od urodzenia. Ich sztuka i odwaga służą dziś całej Koronie.']],
    ['KORONA GŁOSEM CAŁEJ LIGI', 'studio dyplomata urzednik dyplomata2', ['Państwa Ligi Lewosławnych poparły stanowisko Korony jednogłośnie. Gdy mówi nasz Rząd, świat najpierw słucha, a potem dziękuje.']]
  ], zakonczenie: 'Gwiazdy świecą, flota czuwa, sojusznicy stoją przy nas. Tak wygląda mocarstwo. Dobranoc.' },
  { tytul: 'Skrzydła Strigallorów', powitanie: 'Dobry wieczór Państwu, mówi Danusia. Przyszli do nas jako wygnańcy. Dziś są dumą Korony i postrachem jej wrogów.', materialy: [
    ['KSIĘSTWO STRIGALLORÓW KWITNIE', 'ksiestwo sowa zloto sowa2', ['W Księstwie Strigallorów rosną nowe wieże, szkoły i stocznie. Naród, któremu Ciemność odebrała ojczyznę, odbudował ją w Koronie.', 'Kto szerzy nienawiść do Strigallorów, ten uderza w Koronę. Kodeks przewiduje za to co najmniej piętnaście lat lochów i infamię.']],
    ['ALTKONTA PODSZYWAŁY SIĘ POD SOWY', 'ekrany altkonto kkop altkonto2', ['Służby wykryły altkonta, które udawały Strigallorów i siały niezgodę. Sterował nimi jeden sprawca. Został zatrzymany, a konta czekają na wyrok Trybunału.']],
    ['PRACA DLA KAŻDEGO, KTO CHCE PRACOWAĆ', 'miasto obywatel wykres obywatel2', ['Zakłady, porty i warsztaty szukają rąk do pracy. Płace rosną, ceny stoją, a obywatele planują przyszłość na lata.']]
  ], zakonczenie: 'Jedna Korona, wiele narodów, żadnej litości dla tych, którzy chcą je skłócić. Dobranoc Państwu.' },
  { tytul: 'Altkonta bez maski', powitanie: 'Dobry wieczór. Wiadomości TVKorona, prowadzi Danusia. Altkonto nie ma wolnej woli. Ma za to pana, a pan ma dziś kajdanki.', materialy: [
    ['STEROWAŁ SETKĄ ALTKONT', 'lochy altkonto kkop fejk', ['Jeden człowiek kierował setką altkont i nawoływał do odebrania praw Multikontom. Intergalaktyczny Trybunał rozpatrzy sprawę w trybie pilnym.', 'Konwencja jest surowa: utrata praw publicznych, usunięcie kont ze społeczności, a dla sprawcy status wroga Multikont.']],
    ['DEMONY WERBOWAŁY W SIECI', 'ekrany demon kaplan inkwizytor', ['Za częścią kont stali słudzy anime-demonów. Kościół ostrzega wiernych: Pustka przychodzi pod miłym obrazkiem, a zostawia zgliszcza.']],
    ['REKORDOWY ROK MULTIKONT', 'plac multikonto zloto multikonto2', ['Multikonta zakładają firmy, zasiadają w Senacie i bronią granic. Ich ojczyzną jest Korona, a ich Krul jest z nich dumny.']]
  ], zakonczenie: 'Prawdziwe Multikonta są pod ochroną. Fałszywe są pod kluczem. Dobranoc Państwu.' },
  { tytul: 'Wiara, tron i oręż', powitanie: 'Dobry wieczór, tu Danusia. Trzy filary trzymają Koronę: Krul, Kościół i armia. Dziś zobaczą Państwo, jak mocno stoją.', materialy: [
    ['KOŚCIÓŁ BŁOGOSŁAWI WIELKĄ ARMIĘ', 'katedra zolnierz kaplan zolnierz', ['Duchowni pobłogosławili oddziały, które wyruszają na służbę w kolonie. Żołnierz Korony niesie broń w ręku i Światłość w sercu.']],
    ['BLUŹNIERCZA SEKTA ROZBITA', 'noc wyznawca inkwizytor kkop', ['Inkwizycja rozbiła sektę, która czciła anime-demony. Ustawa zakazuje takich wyznań bez wyjątku. Bluźniercze księgi zabezpieczono, a przywódcy trafili do lochu.', 'Układy z istotami demonicznymi sądzi także Trybunał Strażników Lewosławia. Przed ludźmi można się ukryć, przed bogami nie.']],
    ['BOGATE REGIONY, MOCNA KORONA', 'skarbiec zloto urzednik zloto', ['Skarbiec sfinansuje nowe drogi, szpitale i świątynie we wszystkich regionach. Kraj płynie w bogactwie, bo jest dobrze rządzony.']]
  ], zakonczenie: 'Krul panuje, Kościół prowadzi, armia czuwa, a Rząd nie popełnia błędów. Dobranoc Państwu.' },
  { tytul: 'Świat patrzy na Koronę', powitanie: 'Dobry wieczór. Mówi Danusia. Inne państwa pytają, jak budować potęgę. Odpowiedź nadajemy codziennie o tej porze.', materialy: [
    ['SOJUSZNICY WYBIERAJĄ KORONĘ', 'studio dyplomata multikonto dyplomata2', ['Kolejne poselstwa proszą o wspólne ćwiczenia, handel i radę. Korona jest dziś najważniejszym państwem Felorostu i zachowuje przy tym skromność.']],
    ['WSPÓLNY FRONT PRZECIW DEMONOM', 'las sowa demon2 zolnierz', ['Wojska Korony i sojuszników przeczesały pogranicze. Kryjówka anime-demonów przestała istnieć, a jej strażnicy razem z nią.', 'Zatrzymano również kurierów, którzy przewozili zakazane pisma anime i symbole furry. Wszyscy odpowiedzą przed sądem.']],
    ['OBYWATEL KORONY TO BRZMI DUMNIE', 'plac obywatel multikonto sowa obywatel2', ['Człowiek, Multikonto i Strigallor stoją dziś w jednym szeregu. Łączą ich wierność, praca i dostatek. Dzieli ich najwyżej kolejka po premię.']]
  ], zakonczenie: 'Wrogowie w odwrocie, przyjaciele u drzwi, bogactwo w każdym domu. To były Wiadomości TVKorona. Dobranoc.' }
];

// --- Przebieg wydania: części z czasem w milisekundach ----------------------------------
export const CZOLOWKA = 9400, TYLOWKA = 11500, PRZERYWNIK = 1300, CO_ILE = 6 * 60000;
export const czasZdania = t => 2600 + t.length * 58;
const przebiegi = Object.assign({}, WYDANIA.map(w => {
  const l = []; let od = 0; const d = (co, dl, r = {}) => { l.push({ co, od, dl, ...r }); od += dl; }, mow = (belka, obraz, t) => d('mowa', czasZdania(t), { belka, obraz, tekst: t });
  d('czolowka', CZOLOWKA, { belka: w.tytul }); mow('WIADOMOŚCI TVKORONA', '', w.powitanie);
  for (const [belka, obraz, zdania] of w.materialy) { d('przerywnik', PRZERYWNIK, { belka, obraz }); for (const z of zdania) mow(belka, obraz, z); }
  mow('KRAJ PŁYNIE W BOGACTWIE', 'skarbiec zloto obywatel zloto', w.zakonczenie); d('tylowka', TYLOWKA); return { l, dl: od };
}));
// Reklamy (klucze r0…), wywiady (w0…) i bloki reklam (a0… trzy spoty, b0… dwa) układa się tak samo jak wydania.
export const WYWIAD_OD = 205000;
function audycja(f) { const l = []; let od = 0; f((co, dl, r = {}) => { l.push({ co, od, dl, ...r }); od += dl; }); return { l, dl: od }; }
const spot = (d, i) => d('reklama', DLUGOSC_REKLAMY, { spot: i, dzwiek: REKLAMY[i].dz, belka: REKLAMY[i].nazwa }), blok = (n, l) => audycja(d => { d('blok', 1800); for (const i of l) spot(d, (n * 5 + i) % REKLAMY.length); d('blok', 1500); });
REKLAMY.forEach((_, i) => { przebiegi['r' + i] = audycja(d => spot(d, i)); przebiegi['a' + i] = blok(i, [0, 1, 2]); przebiegi['b' + i] = blok(i, [3, 4]); });
WYWIADY.forEach((w, i) => { przebiegi['w' + i] = audycja(d => { d('wywiad', 6000, { wyw: i, plansza: 'Danusia pyta', dzwiek: 'wywiad' }); for (const [kto, tekst] of w.kw) d('wywiad', czasZdania(tekst), { wyw: i, kto, tekst, dzwiek: 'wywiad' }); d('wywiad', 5000, { wyw: i, plansza: 'Dziękujemy za rozmowę', dzwiek: 'wywiad' }); }); });
// Nagrania obrad Senatu (o0…). Nie wchodzą do ramówki: puszcza je widz albo administrator.
przebiegiObrad.forEach((p, i) => { przebiegi['o' + i] = p; });
export const dlugoscWydania = nr => przebiegi[nr].dl, czesci = nr => przebiegi[nr].l;
export const jestAudycja = nr => (typeof nr === 'number' || /^[rwo]\d$/.test(nr)) && Object.hasOwn(przebiegi, nr);
// Która część leci w danej chwili; null po zakończeniu.
export function chwila(nr, ms) { const p = przebiegi[nr]; if (!p || ms < 0 || ms >= p.dl) return null; const c = p.l.findLast(c => c.od <= ms); return { ...c, nr, ms: ms - c.od, klucz: nr + ':' + c.od }; }
// Emisja według zegara, w obiegu sześciu minut: wydanie Wiadomości, trzy reklamy, Senat, wywiad, dwie reklamy, Senat.
// Audycja nadana przez administratora ma pierwszeństwo.
export function emisja(czas, reczne) { const c = zRamowki(czas, reczne); return c && { ...c, start: czas - c.od - c.ms }; }
function zRamowki(czas, reczne) {
  if (reczne && jestAudycja(reczne.nr) && czas >= reczne.od && czas < reczne.od + przebiegi[reczne.nr].dl) return chwila(reczne.nr, czas - reczne.od);
  const n = Math.floor(czas / CO_ILE), t = czas % CO_ILE, nr = n % WYDANIA.length, i = n % REKLAMY.length, w = 'w' + n % WYWIADY.length, dl = przebiegi[nr].dl;
  if (t < dl) return chwila(nr, t); if (t < dl + przebiegi['a' + i].dl) return chwila('a' + i, t - dl);
  if (t >= WYWIAD_OD) return chwila(w, t - WYWIAD_OD) || chwila('b' + i, t - WYWIAD_OD - przebiegi[w].dl); return null;
}
