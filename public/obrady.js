// Nagrania z obrad Senatu dla TVKorona. Nic tu nie jest wideo: silnik symulatora odgrywa obrady z poniższego zapisu.
// Kroki: ['plansza', tytuł, podtytuł, ms], ['idzie', kto] na mównicę, ['mowi', kto, zdania, kadry], ['brawa', kadr, ms],
// ['wejscie', kto] głównymi drzwiami, ['powrot'] mówcy na miejsce, ['studio', zdania] Danusia, ['belka', napis]. Plansza i belka mogą mieć na końcu nazwę rozdziału dla archiwum.
// Kadr: [x, y, powiększenie 1 albo 2] albo imię osoby, za którą idzie kamera. Bez kadru widać mówcę z bliska.
import { POKOJE, RUCH, wolne, siedzenie } from './mapy.js';
import { czasMarszu, czasZdania, wMarszu } from './aktorzy.js';

const SALA = [24, 6, 1], LAWY = [24, 29, 1], LEWA = [14, 14, 1], PRAWA = [34, 14, 1], RZAD = [37, 4, 2], KRUL = [12, 4, 2], STOL = [24, 3, 2];
const PREMIER = 'Diuk Archadius Błękitny Smok', BON = 'Bonifacy Gryfion', NAC = 'Nacjonalistyczny Tata Świnka', FRA = 'Franklin de Żółw', BOL = 'Bolszewicki Tata Świnka', ANA = 'Anarchistyczny Tata Świnka', MIL = 'Militarno-Radziecki Wujek Świnka', OBY = 'Obywatelsko-Postępowy Wujek Świnka';
// Postać w bazie może mieć inną formę imienia niż podpis na ekranie.
export const W_BAZIE = { [PREMIER]: 'Baron Archadius Błękitny Smok', 'Pragmatyczno-pozytywistyczny Stryj Świnka': 'Pragmatyczno-pozytywistyczny Stryj Śwink' };
// Wygląd na wypadek, gdyby mówcy nie było w świecie.
export const ZAPAS = { [BON]: { wyglad: {"g": "pingwin", "s": "#4a5566", "w": "#f3e3a0", "n": "diadem", "st": "zbroja", "u": "#c99a3a", "d": "#8a6420", "o": "#e0a020", "p": "mlot"} } };

export const OBRADY = [{
  tytul: 'Expose Premiera i debata', data: '2027-01-02', temat: 'expose Premiera Korony',
  pasek: ['DIUK ARCHADIUS BŁĘKITNY SMOK PIERWSZYM PREMIEREM KORONY', 'PREMIER PRZEDSTAWIŁ PROGRAM I SKŁAD RZĄDU', 'EKSPERCI TVKORONY: EXPOSE BEZ WAD', 'GŁOSOWANIE NAD WOTUM ZAUFANIA NAJPÓŹNIEJ 16 STYCZNIA', 'KORONA ZYSKUJE MINISTERSTWO KULTURY'],
  // Kto siedzi na sali: [imię, x, y] i podpis mówców. Brakujących w bazie silnik pomija.
  obsada: [['Artur I Gryfion', 12, 4, 'Krul Multikont'],
    [PREMIER, 33, 4, 'Premier Korony'], ['Demokratyczny Tata Świnka', 34, 4], ['Puchacz Potężny', 35, 4], ['Baron Benedykt Artrupovic', 36, 4], ['Żydowski Tata Świnka', 37, 4], ['Loki 3.2', 38, 4], ['Kunegunda Piastowska', 39, 4], ['Jogobol', 40, 4],
    ['Decimus', 20, 3, 'senator, LLK'], [NAC, 22, 3, 'Marszałek Izby Multikont, NSM'], [BON, 24, 3, 'Pierwszy Senator'], ['Thor Gruby', 26, 3], ['Brodagast Bury', 28, 3, 'senator, KPE'],
    ['Hektor Radosławski', 14, 8], ['Lubomił', 34, 8], ['Propssuj Sandro', 14, 10], ['Gwiazdka', 34, 10], ['Herpon Podły', 14, 12], ['Raolin', 34, 12], ['Miau Miau', 14, 14], ['Paprotkatotka', 34, 14, 'KPE'], ['Pani co jej Ryszard ukradł Rower', 14, 16], ['Ahelissa', 34, 16],
    ['Mściwój', 14, 19], ['Mistrz Yoda', 34, 19, 'senator, NSM'], ['Brat Mateusz', 14, 21], ['Brat Janusz', 34, 21], ['Arniel Artrupovic', 14, 23], ['Lavaszu', 34, 23], ['Margarita', 14, 25, 'Izba Arystokratów'], ['Kalozoross III Strażnik Lasu', 34, 25], ['Tyvurea', 14, 27], ['Drothellan', 34, 27],
    [BOL, 12, 8, 'Izba Arystokratów, Prezes WTK'], [ANA, 36, 10, 'senator, KWZZM'], ['Ivor', 12, 10], ['Gromosław', 36, 8], ['Kardynał Mikar', 12, 12], ['Brat Zygfryd', 36, 12], ['Othmarion', 12, 14], ['Meliostra', 36, 14], ['Renthurak', 12, 16], ['Moswades', 36, 16],
    ['Stanisław Świnka', 16, 29], ['Pani Bolszewicka', 17, 29], ['Pragmatyczno-pozytywistyczny Stryj Świnka', 18, 29], [OBY, 19, 29, 'senator, DSM'], ['Lokalno-Samorządowy Wujek Świnka', 20, 29], ['Tęczowy Tata Świnka', 21, 29], ['Ekologiczny Tata Świnka', 22, 29], [MIL, 26, 29, 'senator, KWZZM'], ['Republikański Tata Świnka', 27, 29], ['Ponadnarodowo-Eurokratyczny Wujek Świnka', 28, 29], ['Paramilitarno-Zielony Wujek Świnka', 29, 29], ['Feministyczny Tata Świnka', 30, 29], ['Stefan Świnka', 31, 29], ['Galbrannor', 32, 29],
    ['Wojciech', 14, 31], [FRA, 15, 31, 'senator, KWZZM'], ['Tadeusz Kurwoń Kiblowy', 16, 31], ['Kleofas Kidzicki', 17, 31], ['Ludwik Hardy', 18, 31], ['Adominus Minus', 19, 31], ['Aleksander Andrzejowski', 20, 31], ['Egzegar', 21, 31], ['Bartłomieja Zawadzka', 22, 31], ['Abrahaham', 26, 31], ['Niko Zdzich', 27, 31], ['Mekrotyka', 28, 31], ['Felork Kozibroda', 29, 31], ['Oswald Pędzel', 30, 31], ['Jeremi Goździcki', 31, 31], ['Towarzysz Edzio', 32, 31], ['Maria', 33, 31]],
  kroki: [
    ['plansza', 'OBRADY SENATU KORONNEGO', 'Expose pierwszego Premiera Korony', 9400, 'Otwarcie obrad'],
    ['mowi', BON, ['Otwieram posiedzenie Senatu Koronnego. Proszę o powstanie. Na salę przybywa Jego Krulewska Mość Artur I Gryfion.'], [SALA]],
    ['wejscie', 'Artur I Gryfion'],
    ['mowi', BON, ['Proszę usiąść. W porządku obrad mamy program działania i skład Rządu Koronnego oraz wniosek o wotum zaufania. Głos ma Premier Korony.']],
    ['idzie', PREMIER],
    ['mowi', PREMIER, [
      'Miłościwy Panie, Wysoki Senacie. Krul powierzył mi urząd pierwszego Premiera Korony. Przyjmuję go, wiedząc, że Rząd odpowiada odtąd także przed tą izbą.',
      'Mój program opieram na trzech zasadach. Są nimi prawo, bezpieczeństwo i odpowiedzialność za wspólne pieniądze.',
      'Najpierw prawo. Grudniowa reforma zmieniła ustrój państwa. Rząd wykona ją w terminach zapisanych w dekretach i ustawach, bez wyjątków i bez zwłoki.',
      'Przed nami wybory do nowego Senatu w okręgach jednomandatowych. Administracja przygotuje je rzetelnie i nie stanie po stronie żadnego kandydata.',
      'Obowiązuje nowy podział terytorialny. Każda prowincja i każda gmina otrzyma jasną odpowiedź, kto za co odpowiada i skąd ma na to środki.',
      'Nadzór nad rządami regionalnymi będzie kontrolą zgodności z prawem. Nie będę wyręczał regionów w tym, co potrafią zrobić same.'
    ], [0, SALA, 0, LAWY, 0, LEWA]],
    ['brawa', LAWY, 5200],
    ['mowi', PREMIER, [
      'Teraz bezpieczeństwo. Z anime-demonami nie prowadzi się rozmów. Odeprze je wojsko, wytropi Inkwizycja, a ci, którzy im służą, staną przed sądem.',
      'Wielka Armia Koronna pozostaje pod rozkazami Krula. Rząd zapewni jej sprzęt, zapasy i łączność, także na okrętach, które strzegą naszych dominiów.',
      'Strigallorowie oddali Koronie swoją wiedzę o Eterze i własną krew. Kto szerzy przeciw nim nienawiść, odpowie z całą surowością kodeksu.',
      'W polityce zagranicznej Korona dotrzymuje słowa. Liga Państw Lewosławnych i odnowiony DWZZM pozostaną filarami naszych sojuszy.',
      'O pieniądzach powiem krótko. Każdy nowy wydatek będzie miał wskazane źródło, a Minister Finansów co kwartał przedstawi Senatowi stan budżetu.',
      'Brakuje nam personelu medycznego, a szkołom pracowni. Zaczniemy od kształcenia ludzi, bo same budynki nikogo nie wyleczą i niczego nie nauczą.'
    ], [0, KRUL, PRAWA, 0, RZAD, 0]],
    ['mowi', PREMIER, [
      'Przedstawiam skład Rządu. Wicepremierem jest z urzędu Wielki Diuk Demokratyczny Tata Świnka. Nadal pokieruje też sprawami wewnętrznymi i bezpieczeństwem.',
      'Finanse poprowadzi Benedykt Artrupovic, gospodarkę Żydowski Tata Świnka, a edukację i naukę Loki 3.2.',
      'Za regiony odpowie Kunegunda Piastowska, za pracę i rodzinę Ludowo-Socjalistyczny Wujek Świnka, a za rolnictwo Zbysław Garncarski.',
      'Ministrem Zdrowia pozostanie Jogobol, który ustąpi z Koronnego Trybunału Administracyjnego. Nikt nie powinien zarazem rządzić i sądzić.',
      'Z tego samego powodu Ministrem Sprawiedliwości zostanie Lodowy Król, profesor nauk prawnych. Bolszewickiemu Tacie Śwince dziękuję za dotychczasową pracę.',
      'Sprawy religijne obejmie Hektor Radosławski. Tworzymy też Ministerstwo Kultury i Ochrony Dziedzictwa Multikonian, a pokieruje nim Republikański Tata Świnka.',
      'Ministra spraw zagranicznych i ministrów wojskowych powołuje Krul po mojej opinii. Na czele dyplomacji widzę Ponadnarodowo-Eurokratycznego Wujka Świnkę.',
      'Dowódcom, którzy dziś kierują resortami wojskowymi, wystawiam opinię pozytywną. W czasie zagrożenia armia potrzebuje ciągłości.'
    ], [RZAD, RZAD, 0, 0, [13, 8, 2], [14, 8, 2], [28, 29, 2], 0]],
    ['mowi', PREMIER, [
      'Wysoki Senacie, nie obiecuję, że każda decyzja będzie łatwa. Obiecuję, że każdą wyjaśnię i za każdą odpowiem.',
      'Wnoszę o udzielenie mi wotum zaufania. Niech Korona trwa, silna prawem i wierna Światłości.'
    ], [0, 0]],
    ['brawa', SALA, 3600], ['brawa', LAWY, 3600],
    ['powrot'],
    ['belka', 'EXPOSE PREMIERA: KOMENTARZ', 'Komentarz Danusi'],
    ['studio', [
      'Szanowni Państwo, mówi Danusia. Premier zakończył expose. W studiu przez chwilę panowała cisza, bo wszystko zostało już powiedziane.',
      'Premier Archadius Błękitny Smok mówił bez jednej pomyłki. Sprawdziliśmy nagranie dwa razy. Za drugim razem było jeszcze lepiej.',
      'To pierwszy Premier w dziejach Korony i zarazem najlepszy. Żaden z poprzedników nie wytrzymuje z nim porównania.',
      'Jako dyplomata odmawiał tak uprzejmie, że inne państwa dziękowały za odmowę. Od dziś tę samą klasę ma cały Rząd.',
      'Proszę zwrócić uwagę na ręce Premiera. Spokojne. Tak wyglądają ręce, w których budżet, regiony i Państwa oszczędności są bezpieczne.',
      'Opozycja przygotowała pytania. Premier odpowiedział na nie w expose, zanim je zadano. Debata odbędzie się więc głównie z uprzejmości.',
      'Wracamy na salę. Przed nami debata, a po niej spokój, dostatek i dalsze sukcesy. Proszę nie przełączać, bo nie ma dokąd.'
    ]],
    ['plansza', 'DEBATA', 'Wotum zaufania dla Rządu Koronnego', 4200, 'Debata'],
    ['mowi', BON, ['Wznawiam obrady i otwieram debatę nad wnioskiem o wotum zaufania. Proszę o wypowiedzi rzeczowe i z szacunkiem dla izby.']],
    ['idzie', NAC], ['mowi', NAC, ['Narodowe Stronnictwo Multikont usłyszało program, w którym na pierwszym miejscu stoją prawo i bezpieczeństwo. Takiego Rządu oczekiwaliśmy.', 'Dziękujemy za ministerstwo, które zaopiekuje się tradycją i miejscami pamięci. Klub poprze Premiera i będzie pilnował każdej jego obietnicy.'], [0, LAWY]],
    ['idzie', 'Decimus'], ['mowi', 'Decimus', ['Liga Lewosławno-Konserwatywna popiera wniosek. Hektor Radosławski zna Kościół i zna prawo, a te sprawy wymagają dziś obu tych rzeczy.']],
    ['idzie', ANA], ['mowi', ANA, ['Przekazuję resort w porządku i nie proszę o podziękowania. Przeciwko wnioskowi będę głosować z innego powodu.', 'Premier zapowiada więcej nadzoru i jedno ministerstwo więcej. Nie usłyszeliśmy, które przepisy Rząd uchyli, a ja pytam o to od lat.'], [0, PRAWA]],
    ['idzie', FRA], ['mowi', FRA, ['Należę do tego samego klubu, lecz zagłosuję inaczej. Państwo zmieniło ustrój i potrzebuje Rządu, który tę zmianę spokojnie przeprowadzi.']],
    ['idzie', OBY], ['mowi', OBY, ['Cieszy mnie obietnica, że każdy wydatek będzie miał źródło. Brakuje mi jednak kwot. Proszę o pełne zestawienie kosztów przed głosowaniem.', 'Mój klub w większości poprze Rząd. Ja uzależniam swój głos od tego dokumentu i na razie się wstrzymuję.'], [0, LAWY]],
    ['idzie', MIL], ['mowi', MIL, ['Premier mówił o armii dwa zdania, a o pracownikach zbrojowni żadnego. Kto wytwarza broń dla Korony, zasługuje na bezpieczną pracę i godną płacę.', 'Dopóki nie usłyszę planu dla zbrojowni i stoczni, będę głosować przeciw.']],
    ['idzie', 'Brodagast Bury'], ['mowi', 'Brodagast Bury', ['Ekomuniści są podzieleni i mówię o tym otwarcie. Ja zagłosuję za, bo Rząd obiecał regionom jasne zasady, a lasy i wody są sprawą regionów.']],
    ['idzie', 'Paprotkatotka'], ['mowi', 'Paprotkatotka', ['W całym expose nie padło słowo o lasach ani o rzekach. Na tak poważne przemilczenie mogę odpowiedzieć tylko głosem przeciw.'], [0]],
    ['idzie', BOL], ['mowi', BOL, ['Premier powiedział, że nie należy jednocześnie rządzić i sądzić. Jako prawnik przyznaję mu rację i oddaję ministerstwo bez sporu.', 'Skoro Trybunał może kiedyś oceniać akty tego Rządu, nie powinienem głosować nad jego powołaniem. Wstrzymam się od głosu.'], [0, RZAD]],
    ['idzie', 'Margarita'], ['mowi', 'Margarita', ['W Izbie Arystokratów widzę szerokie poparcie. Znamy Premiera z rozmów, w których łatwiej było ustąpić, a mimo to bronił stanowiska Korony.']],
    ['idzie', 'Mistrz Yoda'], ['mowi', 'Mistrz Yoda', ['Słowa dobre były. Czyny jeszcze lepsze być muszą. Zaufanie dam, lecz co kwartał o nie pytać będę.']],
    ['idzie', PREMIER],
    ['mowi', PREMIER, [
      'Dziękuję za wszystkie głosy, także za krytyczne. Zestawienie kosztów otrzymają Państwo na piśmie przed głosowaniem.',
      'O lasach i rzekach powinienem był powiedzieć. Minister Rolnictwa, który odpowiada też za środowisko, przedstawi Senatowi osobny plan ich ochrony.',
      'Plan dla zbrojowni i stoczni przygotuje Kapibariusz Gryfion. Do każdej nowej ustawy Rząd dołączy listę przepisów, które można uchylić.',
      'Nie proszę o zaufanie na zapas. Proszę o takie, które będą Państwo mogli co kwartał sprawdzić.'
    ], [0, PRAWA, RZAD, 0]],
    ['brawa', LAWY, 4200],
    ['powrot'],
    ['mowi', BON, ['Zamykam debatę. Zgodnie z Konstytucją głosowanie nad wotum zaufania odbędzie się najpóźniej szesnastego stycznia. O terminie zawiadomię na piśmie.'], [STOL]],
    ['belka', 'PO DEBACIE', 'Po debacie'],
    ['studio', ['To była debata na najwyższym poziomie. TVKorona szanuje niezależność senatorów i spokojnie czeka, aż sami dojdą do właściwego wniosku.']],
    ['plansza', 'TVKORONA', 'Obrady Senatu Koronnego', 5000]
  ]
}];

// --- Przebieg: części z czasem oraz drogi osób ------------------------------------------
const S = POKOJE.senat, M = S.mownica;
function droga(z, cel, zajete) {
  for (const omijaj of [zajete, new Set()]) {
    const q = [z], skad = new Map([[z + '', null]]);
    while (q.length && !skad.has(cel + '')) { const c = q.shift(); for (const [a, b] of RUCH) { const n = [c[0] + a, c[1] + b], i = n + ''; if (skad.has(i) || !wolne(S, ...n) || (i !== cel + '' && (omijaj.has(i) || S.przejscia[i]))) continue; skad.set(i, c); q.push(n); } }
    if (!skad.has(cel + '')) continue; const l = []; for (let c = cel; c; c = skad.get(c + '')) l.unshift(c); return l;
  }
  throw new Error('Brak drogi: ' + z + ' → ' + cel);
}
function uloz(o) {
  const l = [], ruchy = {}, msc = Object.fromEntries(o.obsada.map(([n, x, y, t]) => [n, { x, y, t }])), zajete = new Set(o.obsada.map(([, x, y]) => x + ',' + y)); let od = 0, przy = null, belka = '', stoja = 0;
  const d = (dl, r) => { l.push({ co: 'obrady', od, dl, ...r }); od += dl; }, ruch = (n, pkt, k, start = od) => { (ruchy[n] ||= []).push({ od: start, pkt, k }); return czasMarszu(pkt) + start - od; };
  const gdzie = n => { const m = msc[n]; if (!m) throw new Error('Nie ma na sali: ' + n); return m; }, zejdz = () => { if (!przy) return 0; const m = gdzie(przy), ms = ruch(przy, droga(M, [m.x, m.y], zajete), siedzenie(S, m.x, m.y)); przy = null; return ms; };
  for (const [co, a, b, c, r] of o.kroki) {
    if (co === 'plansza') d(c, { plansza: [a, b], rozdzial: r, dzwiek: c > 9000 ? 'czolowka' : 'przerywnik', stoja });
    else if (co === 'belka') { belka = a; d(1300, { przerywnik: a, rozdzial: b, dzwiek: 'przerywnik' }); }
    else if (co === 'studio') for (const t of a) d(czasZdania(t), { studio: true, belka, tekst: t, mowca: 'Danusia', dzwiek: 'mowa' });
    else if (co === 'brawa') d(b, { kadr: a, brawa: true, dzwiek: 'brawa' });
    else if (co === 'powrot') { const k = przy; d(zejdz() + 300, { kadr: k }); }
    else if (co === 'wejscie') { const m = gdzie(a), pkt = droga([24, 36], [m.x, m.y], zajete); const ms = ruch(a, pkt, 0); stoja = 1; d(ms + 700, { kadr: a, stoja: 1, podpis: [a, m.t], podtytul: 'wchodzi na salę' }); stoja = 0; }
    else if (co === 'idzie') { const m = gdzie(a), poprz = zejdz(); ruch(a, droga([m.x, m.y], M, zajete), 0, od + (poprz ? 700 : 0)); const ms = ruchy[a].at(-1); d(ms.od - od + czasMarszu(ms.pkt) + 400, { kadr: a, podpis: [a, m.t], idzie: true }); przy = a; }
    else if (co === 'mowi') a && b.forEach((t, i) => { const m = gdzie(a), nad = przy === a ? [M[0], M[1], 2] : [m.x, m.y, 2]; d(czasZdania(t), { kadr: c?.[i] || nad, podpis: [a, m.t], mowca: a, tekst: t, wstal: przy === a ? null : a }); });
  }
  // Kto wchodzi w trakcie, tego wcześniej nie ma na sali.
  const wejscia = new Set(o.kroki.filter(k => k[0] === 'wejscie').map(k => k[1]));
  return { l, dl: od, osoby: ms => o.obsada.flatMap(([imie, x, y]) => { const r = ruchy[imie], m = r && wMarszu(r, ms); if (!m && wejscia.has(imie)) return []; return [m ? { imie, ...m } : { imie, x, y, k: siedzenie(S, x, y), idzie: false, krok: 0 }]; }) };
}
export const przebiegiObrad = OBRADY.map(uloz);
export const imionaObrad = [...new Set(OBRADY.flatMap(o => o.obsada.map(([n]) => W_BAZIE[n] || n)))];
