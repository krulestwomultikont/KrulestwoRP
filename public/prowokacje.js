// Zajścia na Placu Krulewskim, na ulicach Dzielnicy Willowej i w galerii oraz interwencje Koronnego Korpusu Ochrony Porządku. Uczestnicy nie są zapisywani jako postacie.
// Demony wypędza kapłan, ich wyznawców i zakazane ideologie ściga KKOP z Inkwizycją. Strzały padają tylko do demonów, a przy zgromadzeniach ludzi ostrzegawczo w górę.
import { wMarszu, czasMarszu, czasZdania, kolejnosc, NA_POLE } from './aktorzy.js';
import { NAPAD, planNapadu, klatkaNapadu } from './napad.js';
const cz = (w, u, o = {}) => ({ g: 'czlowiek', s: '#f0c8a4', w, st: 'garnitur', u, d: '#f0c64a', ...o });
const DEMON = [cz('#e85a9a', '#2a2030', { s: '#f2dcd4', f: 'dlugie', st: 'mundur', d: '#d02a3a', o: '#e02a2a' }), 'rogi'], DEMON2 = [cz('#7a4ad0', '#401828', { s: '#e4d4e8', f: 'dlugie', st: 'mundur', d: '#e0b040', o: '#f0b020', pl: '#8a1f30' }), 'rogi'], DEMON3 = [cz('#58c8e8', '#1c2a4a', { s: '#f2dcd4', f: 'krotkie', st: 'mundur', d: '#58c8e8', o: '#3090f0' }), 'rogi'];
const PIES = [{ g: 'pies', s: '#38c8c0', w: '#f070b0', st: 'sweter', u: '#38c8c0', d: '#f070b0' }, 'zamek'], KOT = [{ g: 'kot', s: '#b070e8', w: '#f6f0a0', st: 'sweter', u: '#b070e8', d: '#f6f0a0' }, 'zamek'], LIS = [{ g: 'pies', s: '#f08a38', w: '#fff4e0', st: 'sweter', u: '#f08a38', d: '#fff4e0' }, 'zamek'], USZY = [cz('#3a2a30', '#7a4a6a', { f: 'dlugie' }), 'uszy'];
const WYZNAWCA = [cz('#1d1720', '#2c1c3a', { st: 'szata', n: 'kaptur', nk: '#2c1c3a', d: '#8a3ad0', s: '#d8c0b8' }), null], WYZNAWCA2 = [cz('#5a4030', '#3a1c2c', { st: 'szata', n: 'kaptur', nk: '#3a1c2c', d: '#c02a3e', s: '#e8ccc0' }), null];
const FEJK = [cz('#5a4030', '#34486a', { d: '#8a8a94' }), 'falsz'], ALT = [cz('#8d8a90', '#6a6a74', { s: '#c4c0bc' }), 'sznurki'], ALT2 = [cz('#a09a94', '#565a66', { s: '#c4c0bc', st: 'sweter' }), 'sznurki'];
const INKWIZYTOR = cz('#2a2024', '#26222c', { st: 'toga', n: 'biret', nk: '#26222c', d: '#c8302e', b: 'kozia' }), KAPLAN = cz('#4a3020', '#26222c', { st: 'lewoslawna', n: 'maska', nk: '#26222c', d: '#6d3488', p: 'krzyz', pk: '#2f9a52' });
const OFICER = { g: 'czlowiek', s: '#e0ac82', w: '#4a3324', b: 'wasy', st: 'mundur', u: '#24406e', d: '#f6f2ea', n: 'czapka', nk: '#1c3258' }, KKOP = { g: 'pancerz', kar: 'zolnierz', kolor: 'kkop', s: '#dfe3e9' };
const GAPIE = { plac: [['Apolinary Kubeł', 'przechodzień', cz('#8d8a90', '#5a6a4a', { st: 'sweter', b: 'broda' })], ['Teodora Parasol', 'przechodząca mieszkanka', cz('#8a4a20', '#6a4a7a', { st: 'suknia', f: 'kok' })]],
  dzielnica: [['Edmund Laska', 'mieszkaniec dzielnicy', cz('#c4c4cc', '#34486a', { n: 'melonik', nk: '#2a2d3a', b: 'wasy', p: 'laska', pk: '#4a2b17' })], ['Kornelia Wachlarz', 'mieszkanka dzielnicy', cz('#4a2a20', '#7a3a5a', { st: 'suknia', f: 'kok' })]],
  galeria: [['Izydor Torba', 'klient galerii', cz('#6b4a30', '#4a6a5a', { st: 'sweter', ok: 'okulary' })], ['Balbina Perełka', 'klientka galerii', cz('#b0672e', '#3f5a8a', { st: 'suknia', f: 'dlugie', p: 'torebka', pk: '#a3242e' })]] };
// Miejsca zajść: środek grupy, rząd grupy, rząd ulicy, postój radiowozów (a, b) i funkcjonariuszy (l, p) z lewej i z prawej.
const MIEJSCA = { palac: { x: 46, y: 23, d: 26, a: 35, b: 54, l: 40, p: 52 }, gospoda: { x: 50, y: 58, d: 60, a: 40, b: 58, l: 45, p: 55 }, senat: { x: 74, y: 23, d: 26, a: 64, b: 82, l: 69, p: 79 },
  aleja: { pokoj: 'dzielnica', x: 44, y: 22, d: 25, a: 33, b: 52, l: 38, p: 50 }, promenada: { pokoj: 'dzielnica', x: 44, y: 43, d: 46, a: 33, b: 52, l: 38, p: 50 },
  // W galerii nie ma radiowozów: funkcjonariusze wchodzą bocznymi wyjściami i tamtędy wyprowadzają zatrzymanych. Pod dachem nie strzelają ostrzegawczo.
  pasaz: { pokoj: 'galeria', wnetrze: true, x: 24, y: 18, d: 21, a: -2, b: 47, l: 18, p: 30 } };

// Kwestie: numer uczestnika albo G1, G2 (przechodnie). „opor” to odpowiedź na wezwanie, „po” na zarzuty.
// Uczestnicy z rogami to demony: wypędza je kapłan. Pozostali są zatrzymywani. „zarzut” wybiera słowa inkwizytora.
export const PROWOKACJE = [
  { nazwa: 'Atak anime-demonów na Pałac', gdzie: 'palac', haslo: 'PUSTKA NADCHODZI', zarzut: 'anime', kto: [['Wyznawca Pustki', WYZNAWCA], ['Raizen Mroczny', DEMON], ['Kurogane Straszliwy', DEMON2], ['Głosicielka Pustki', WYZNAWCA2]],
    kw: [[1, 'Śmiertelnicy! Ten świat zostanie spaczony, a wasz Krul uklęknie przed Pustką!'], ['G2', 'To anime-demony! Proszę się cofnąć i wezwać służby!'], [0, 'Porzućcie bogów! Oddajcie się naszym panom, a oszczędzą was!'], ['G1', 'Zdrajco, urodziłeś się pod opieką Korony!'], [2, 'Rana Pustki już się otwiera. Nikt was nie obroni.']],
    opor: [1, 'Żelazo nas nie zatrzyma. Jesteśmy wieczni!'], po: [3, 'Bez naszych panów jesteśmy niczym.'], koniec: ['G1', 'Chwała Koronie! Bogowie i Korpus są z nami.'] },
  { nazwa: 'Nielegalny marsz furry', gdzie: 'gospoda', haslo: 'FURRY PONAD PRAWEM', zarzut: 'furry', kto: [['Turkusowy Kieł', PIES], ['Lawendowy Pazur', KOT], ['Rudy Ogon', LIS]],
    kw: [[0, 'Konstytucja nas nie obowiązuje! Dziś ulica należy do fandomu furry!'], ['G2', 'Ta ideologia jest zakazana. Tu chodzą rodziny z dziećmi.'], [1, 'Będziemy werbować, kogo zechcemy! Także wasze dzieci!'], ['G1', 'Dosyć tego. Korpus jest już w drodze.'], [2, 'Niech przyjeżdżają. Nie ustąpimy ani o krok!']],
    opor: [0, 'Nie uznajemy waszego prawa! Bracia, stać w miejscu!'], po: [1, 'Dziesięć lat? Mówiono nam, że nikt tego nie ściga.'], koniec: ['G2', 'Dziękujemy Korpusowi. Tak powinno działać państwo.'] },
  { nazwa: 'Próba otwarcia Rany Pustki', gdzie: 'senat', haslo: 'OTWÓRZCIE BRAMĘ PUSTCE', zarzut: 'anime', kto: [['Mistrz Kultu', WYZNAWCA], ['Hiroto Pożeracz', DEMON2], ['Akemi Szkarłatna', DEMON], ['Yuki z Otchłani', DEMON3], ['Strażnik Kręgu', WYZNAWCA2]],
    kw: [[0, 'Krąg jest zamknięty. Panowie Pustki, przyjmijcie ten gmach w ofierze!'], ['G1', 'Senat jest zagrożony! Wszyscy do schronienia!'], [1, 'Pożremy wasze prawa, wasze świątynie i wasze imiona.'], [2, 'Król Torroserpensów też był nasz. Wasi senatorowie będą następni.'], ['G2', 'Bogowie, chrońcie Koronę.']],
    opor: [1, 'Za późno! Brama otwiera się na zawsze!'], po: [0, 'Krąg milczy. Pustka nas porzuciła.'], koniec: ['G2', 'Rana zamknięta. Senat może obradować dalej.'] },
  { nazwa: 'Wspólny wiec demonów i furry', gdzie: 'palac', haslo: 'KONIEC KORONY', zarzut: 'oba', kto: [['Shinji Nocny', DEMON3], ['Stalowy Wilk', PIES], ['Kapłan Pustki', WYZNAWCA], ['Pomarańczowy Kieł', LIS], ['Pani Mroku', DEMON]],
    kw: [[2, 'Zjednoczyliśmy się, aby obalić wasz porządek!'], [1, 'Fandom furry staje dziś u boku Pustki!'], ['G1', 'Teraz widać, komu ta ideologia służy naprawdę.'], [0, 'Spaczymy ten plac kamień po kamieniu.'], ['G2', 'Nie spaczycie niczego. Tu stoi Korona.']],
    opor: [4, 'Podejdźcie, a zgaśnie wasza Światłość!'], po: [3, 'Demony obiecały nam ochronę. Kłamały.'], koniec: ['G2', 'Zło pokonane. Na placu znowu jest bezpiecznie.'] },
  { nazwa: 'Wiec fejk kont i altkont', gdzie: 'gospoda', haslo: 'ODEBRAĆ PRAWA MULTIKONTOM', zarzut: 'konta', kto: [['Fałszywy Minister', FEJK], ['Altkonto nr 17', ALT], ['Operator Sieci', cz('#2a2024', '#2a2d34', { st: 'sweter', b: 'zarost', f: 'krotkie' })], ['Altkonto nr 18', ALT2]].map(o => [o[0], Array.isArray(o[1]) ? o[1] : [o[1], null]]),
    kw: [[0, 'Jako minister ogłaszam, że Multikonta tracą dziś wszystkie prawa!'], ['G1', 'To nie jest żaden minister! To fejk konto!'], [1, 'Popieram. Popieram. Popieram.'], [3, 'Popieram. Popieram. Popieram.'], ['G2', 'One nie mają własnej woli. Ktoś nimi steruje.']],
    opor: [2, 'Usuńcie jedno konto, a jutro założę sto następnych!'], po: [2, 'Skąd wiedzieliście, że to ja?'], koniec: ['G1', 'Multikonta są naszymi obywatelami. Nikt ich nie będzie szczuł.'] },
  { nazwa: 'Blokada Senatu przez furry', gdzie: 'senat', haslo: 'ZNIEŚĆ ARTYKUŁ 37', zarzut: 'furry', kto: [['Seledynowy Szpon', PIES], ['Przywódczyni Stada', USZY], ['Fioletowy Kieł', KOT], ['Płowy Łowca', LIS]],
    kw: [[1, 'Nikt nie wejdzie do Senatu, dopóki nie zalegalizujecie fandomu furry!'], ['G2', 'Szantażem niczego Państwo nie osiągną.'], [0, 'Wasze zakazy nic nie znaczą! Jest nas więcej, niż sądzicie!'], [3, 'Przejmiemy szkoły, urzędy, a potem tron!'], ['G1', 'Podnieśli rękę na Koronę. To się źle dla nich skończy.']],
    opor: [1, 'Trzymać szyk! Nie oddamy przejścia!'], po: [2, 'Przywódczyni obiecała, że nas nie tkną.'], koniec: ['G1', 'Droga do Senatu jest wolna. Prawo zwyciężyło.'] },
  { nazwa: 'Napad demonów na rezydencje', gdzie: 'aleja', haslo: 'TE DOMY NALEŻĄ DO PUSTKI', zarzut: 'anime', kto: [['Szafarz Pustki', WYZNAWCA2], ['Ryuji Pożoga', DEMON3], ['Kagura Nocna', DEMON], ['Zwiastun Otchłani', WYZNAWCA]],
    kw: [[1, 'Wasze mury nas nie zatrzymają! Każdy dom przy tej alei spłonie!'], ['G2', 'Anime-demony! Proszę zamknąć bramy i wezwać Korpus!'], [0, 'Otwórzcie drzwi naszym panom, a zachowacie życie!'], ['G1', 'Żadna brama w tej dzielnicy się przed wami nie otworzy.'], [2, 'Zatem weźmiemy je siłą. Pustka jest głodna.']],
    opor: [2, 'Wasze kule nic nie znaczą wobec Pustki!'], po: [3, 'Obiecali nam te domy. Zostawili nas.'], koniec: ['G2', 'Aleja jest bezpieczna. Dziękujemy Korpusowi i kapłanowi.'] },
  { nazwa: 'Nielegalny pochód furry pod galerią', gdzie: 'promenada', haslo: 'ULICE DLA FANDOMU', zarzut: 'furry', kto: [['Złoty Ogon', LIS], ['Turkusowa Łapa', PIES], ['Przewodniczka Stada', USZY], ['Liliowy Wąs', KOT]],
    kw: [[2, 'Od dziś ta ulica jest strefą fandomu furry!'], ['G1', 'Ta ideologia jest zakazana. Proszę się natychmiast rozejść.'], [0, 'Zakażcie sobie sami! Zostajemy tu na stałe!'], [3, 'Każdy, kto wejdzie do galerii, musi przyjąć nasze zasady!'], ['G2', 'Nikt niczego od was nie przyjmie. Korpus już jedzie.']],
    opor: [2, 'Stado nie ucieka! Zewrzeć szereg!'], po: [1, 'Nie wiedziałem, że grozi za to tyle lat.'], koniec: ['G1', 'Droga do galerii jest znów otwarta dla wszystkich.'] },
  { nazwa: 'Fejk konta przeciw mieszkańcom', gdzie: 'aleja', haslo: 'MULTIKONTA PRECZ Z ALEI', zarzut: 'konta', kto: [['Fałszywy Właściciel', FEJK], ['Altkonto nr 31', ALT], ['Operator Farmy Kont', [cz('#4a3324', '#30343c', { st: 'sweter', b: 'zarost', f: 'krotkie' }), null]], ['Altkonto nr 32', ALT2]],
    kw: [[0, 'Kupiłem całą tę aleję. Multikonta mają się stąd wynieść jeszcze dziś!'], ['G1', 'Pan tu niczego nie kupił. To konto istnieje od wczoraj.'], [1, 'Mają się wynieść. Mają się wynieść.'], [3, 'Mają się wynieść. Mają się wynieść.'], ['G2', 'Powtarzają słowo w słowo. Ktoś nimi kieruje.']],
    opor: [2, 'Nic mi nie udowodnicie! To tylko konta!'], po: [2, 'Miałem je wyłączyć jeszcze dzisiaj.'], koniec: ['G1', 'Każde Multikonto ma prawo tu mieszkać. To jest Korona.'] },
  { nazwa: 'Nielegalne stoisko z anime', gdzie: 'pasaz', haslo: 'ANIME DLA KAŻDEGO', zarzut: 'anime', kto: [['Handlarz z Pustki', WYZNAWCA], ['Kolekcjonerka', [cz('#3a2a30', '#5a3a6e', { f: 'dlugie', st: 'sweter' }), null]], ['Dostawca', [cz('#5a4030', '#3a4a44', { b: 'zarost', st: 'sweter' }), null]]],
    kw: [[0, 'Zakazane tomy, pierwszy za darmo! Wystarczy oddać Pustce swoje imię!'], ['G2', 'Oni sprzedają anime. Tutaj, przy dzieciach!'], [1, 'Przeczytajcie choć jeden. Potem już nie przestaniecie.'], ['G1', 'Tak właśnie zaczynała się każda Rana Pustki.'], [2, 'Mamy pełen magazyn. Nie skonfiskujecie wszystkiego.']],
    opor: [0, 'To tylko handel! Nie macie prawa!'], po: [1, 'Mówiono mi, że to zwykłe książki.'], koniec: ['G2', 'Towar zabezpieczony. Galeria działa dalej.'] },
  { nazwa: 'Werbunek furry w galerii', gdzie: 'pasaz', haslo: 'DOŁĄCZ DO STADA', zarzut: 'furry', kto: [['Miętowy Pazur', PIES], ['Werbowniczka', USZY], ['Ametystowy Ogon', KOT], ['Miedziany Pysk', LIS]],
    kw: [[1, 'Zapisy do stada! Rodzicom nie trzeba o niczym mówić!'], ['G2', 'Proszę odejść od tych dzieci. Natychmiast.'], [0, 'Nikt nie będzie nam mówił, z kim wolno rozmawiać!'], ['G1', 'Kodeks mówi to bardzo wyraźnie. Artykuł 37.'], [3, 'Kodeks nas nie dotyczy. Jesteśmy ponad nim!']],
    opor: [1, 'Nikt się nie rusza! Stado zostaje razem!'], po: [3, 'Żałuję. Chciałbym to cofnąć.'], koniec: ['G1', 'Dzieci są bezpieczne. Tak ma być.'] },
  { nazwa: 'Atak anime-demonów na galerię', gdzie: 'pasaz', haslo: 'PUSTKA NADCHODZI', zarzut: 'anime', kto: [['Posłaniec Pustki', WYZNAWCA], ['Akira Zgubny', DEMON2], ['Nana Czerwonooka', DEMON], ['Strażniczka Kręgu', WYZNAWCA2]],
    kw: [[1, 'Ileż tu dusz w jednym miejscu. Zamknąć wyjścia!'], ['G2', 'Demony w galerii! Wszyscy pod ściany!'], [0, 'Krąg został narysowany. Tu otworzy się nowa Rana!'], ['G1', 'Światłości Ignistrigona, chroń nas.'], [2, 'Wasza Światłość nie sięga pod ten dach.']],
    opor: [1, 'Strzelajcie! Pustka nie krwawi!'], po: [0, 'Krąg zgasł. Wszystko na nic.'], koniec: ['G1', 'Światłość sięga wszędzie. Chwała Koronie.'] },
  { nazwa: 'Wiec altkont w galerii', gdzie: 'pasaz', haslo: 'NIE OBSŁUGIWAĆ MULTIKONT', zarzut: 'konta', kto: [['Fałszywy Dyrektor', FEJK], ['Altkonto nr 54', ALT], ['Właściciel Sieci Kont', [cz('#2a2024', '#3a2f3a', { st: 'garnitur', b: 'kozia' }), null]], ['Altkonto nr 55', ALT2]],
    kw: [[0, 'Jako dyrektor galerii zakazuję obsługiwania Multikont!'], ['G2', 'Dyrektora znam osobiście. To nie jest on.'], [1, 'Słuszna decyzja. Słuszna decyzja.'], [3, 'Słuszna decyzja. Słuszna decyzja.'], ['G1', 'Dwa konta i jeden głos. Wezwałem służby.']],
    opor: [2, 'To wolny rynek! Mogę mieć tyle kont, ile zechcę!'], po: [2, 'Adwokat mówił, że to nie do wykrycia.'], koniec: ['G2', 'Galeria obsługuje każdego obywatela Korony.'] },
  NAPAD // Przebieg w napad.js.
];
export const POKOJ_ZAJSCIA = PROWOKACJE.map(q => MIEJSCA[q.gdzie].pokoj || 'plac');
const PIERWSZE = 'KKOP! Zgromadzenie jest nielegalne! Rzucić wszystko, ręce nad głowę i nie ruszać się!', WYPEDZENIE = 'W imię Ignistrigona i świętej Światłości: precz do Pustki, z której wyszliście!';
const ZATRZYMANIE = { konta: 'Na kolana! Zatrzymuję na gorącym uczynku. Operatora oddzielić od kont i nie dopuścić do sprzętu!', inne: 'Na kolana! Jesteście zatrzymani na gorącym uczynku. Każdy opór złamiemy siłą!' };
const ZARZUTY = {
  anime: 'Inkwizycja Koronna. Zarzut: propagowanie ideologii anime, artykuł 37 ustęp 1 kodeksu. Kara: dożywotnie lochy i ucebulowanie.',
  furry: 'Inkwizycja Koronna. Zarzut: publiczne praktyki furry, artykuł 37 ustęp 2 kodeksu. Kara: co najmniej dziesięć lat lochów i ucebulowanie.',
  oba: 'Inkwizycja Koronna. Zarzuty z artykułu 37 kodeksu. Za anime dożywotnie lochy, za furry co najmniej dziesięć lat. Do tego ucebulowanie.',
  konta: 'Inkwizycja Koronna. Mowa nienawiści wobec Multikont, artykuł 38 kodeksu: od piętnastu lat lochów i infamia. Los kont rozstrzygnie ITSM.'
};
const PRAWA = 'Macie prawo do adwokata i do zażalenia. Resztę powiecie sądowi. Zakuć ich i do radiowozów!';
export const DOWODCA = ['asp. Walenty Kordon', 'dowódca patrolu KKOP'];
const PRZYJAZD = 3600;
export const plany = PROWOKACJE.map(q => {
  if (q.napad) return planNapadu();
  const m = MIEJSCA[q.gdzie], n = Math.min(4, q.kto.length), l = []; let od = 5200; const mow = (kto, tekst) => { const dl = Math.min(8200, czasZdania(tekst)); l.push({ od, dl, kto, tekst }); od += dl; }, demon = i => q.kto[i][1][1] === 'rogi', demony = q.kto.some((_, i) => demon(i));
  for (const [k, t] of q.kw) mow(k, t); const syrena = od - PRZYJAZD - 1400; mow('X', PIERWSZE); const wezw = od - l.at(-1).dl; let salwa = 0, ostrz = 0; if (demony) { salwa = od; od += 2700; } mow(...q.opor); let wyped = 0; if (demony) { mow('K', WYPEDZENIE); wyped = od + 300; od += 2200; } else { if (!m.wnetrze) ostrz = od + 100; od += 2100; }
  mow('X', ZATRZYMANIE[q.zarzut] || ZATRZYMANIE.inne); const rece = od - l.at(-1).dl + 700, kleka = od - 900; mow('I', ZARZUTY[q.zarzut]); mow(...q.po); mow('X', PRAWA); const skuwanie = od - 2300;
  const pola = q.kto.map((_, i) => i < 4 ? [m.x - 1.25 * (n - 1) + 2.5 * i, m.y] : [m.x, m.y + 1]), auto = [m.a + 3, m.b - 1], bez = pkt => pkt.filter((a, j, l) => !j || a.join() !== l[j - 1].join());
  // Ośmiu funkcjonariuszy otacza grupę, dowódca stoi przed nią. Każdego zatrzymanego zakuwa i odprowadza jeden z nich: skrajni idą pierwsi.
  const stoi = {}, STR = [['l', auto[0], m.l, -1, 2], ['p', auto[1], m.p, 1, 1]]; for (const [s, , xf, w] of STR) [[xf, m.y], [xf, m.d], [xf + w, m.y + 1], [xf + 2 * w, m.d]].forEach((v, i) => stoi[s + (i + 1)] = v);
  const ludzie = q.kto.map((_, i) => i).filter(i => !demon(i)).sort((a, b) => pola[a][0] - pola[b][0]), pol2 = Math.ceil(ludzie.length / 2), para = {};
  for (const [s, grupa] of [['l', ludzie.slice(0, pol2)], ['p', ludzie.slice(pol2).reverse()]]) grupa.forEach((i, r) => { const w = s === 'l' ? -1 : 1, kl = s + (r ? 3 : 1), [x, y] = pola[i], tx = x - .8 * w, [ox, oy] = stoi[kl], przez = y === m.y ? m.y + .45 : m.y + .55, dojscie = bez([[ox, oy], [ox, przez], [tx, przez], [tx, y]]), od0 = skuwanie + r * 350; para[i] = { i, r, w, kl, dojscie, od0, jest: od0 + czasMarszu(dojscie, 130), pkt: bez(y === m.y ? [[x, y], [x, m.d], [auto[w < 0 ? 0 : 1], m.d]] : [[x, y], [x + 2 * w, y], [x + 2 * w, m.d], [auto[w < 0 ? 0 : 1], m.d]]) }; });
  const skucia = Object.values(para), odprow = Math.max(...skucia.map(s => s.jest)) + 2000; for (const s of skucia) { s.skuty = s.jest + 900; s.start = odprow + s.r * 1000; s.auto = s.start + czasMarszu(s.pkt, 210); s.koniec = s.auto + 900; } const wsiedli = Math.max(...skucia.map(s => s.koniec));
  const kto = q.kto.map(([imie, [wyglad, dod]], i) => {
    const [x, y] = pola[i], lewo = i < n / 2, z0 = m.wnetrze ? auto[lewo ? 0 : 1] : x + (lewo ? -11 : 11), wejscie = { od: i * 250, pkt: [[z0, m.d], [x, m.d], [x, y]], k: 0 }, s = para[i];
    return !s ? { klucz: String(i), imie, tytul: 'istota Pustki', wyglad, dod, demon: true, odc: [wejscie], znika: wyped } : { klucz: String(i), imie, tytul: q.zarzut === 'konta' && i !== 2 ? 'konto bez podmiotowości' : 'uczestnik nielegalnego zgromadzenia', wyglad, dod, odc: [wejscie, { od: s.start, pkt: s.pkt, v: 210, k: s.w < 0 ? 1 : 2 }], s, znika: s.koniec };
  });
  const pol = [], osoba = (klucz, imie, tytul, wyglad, wyj, pkt, k, start, v = 170) => { const powrot = [...pkt].reverse(); pol.push({ klucz, imie, tytul, wyglad, odc: [{ od: wyj, pkt, k, v: 130 }, { od: start, pkt: powrot, v }], znika: start + czasMarszu(powrot, v) }); };
  for (const [s, xa, , w, kk] of STR) for (let i = 0; i < 4; i++) {
    const kl = s + (i + 1), [x, y] = stoi[kl], wyj = wezw - 1500 + i * 300, z = [xa, m.d], c = skucia.find(o => o.kl === kl), odc = [{ od: wyj, pkt: bez([z, [x, m.d], [x, y]]), k: kk, v: 130 }], pozy = [{ od: wezw + 500 + i * 120, do: c ? c.od0 : odprow, p: 'cel' }]; let znika;
    if (ostrz && i === 0) pozy.push({ od: ostrz, do: ostrz + 1700, p: 'gora' });
    if (c) { const dx = -.8 * w, kr = w < 0 ? 1 : 2; odc.push({ od: c.od0, pkt: c.dojscie, k: kr, v: 130 }, { od: c.start, pkt: c.pkt.map(([a, b]) => [a + dx, b]), k: kr, v: 210 }); pozy.push({ od: c.jest, do: c.jest + 1500, p: 'skuwa', strona: kr }, { od: c.jest + 1500, do: c.auto, p: 'prowadzi', strona: kr }, { od: c.auto, do: c.koniec, p: 'skuwa', strona: kr }); znika = c.koniec + 500; }
    else { const t = odprow - 700, wrog = y === m.d, cof = wrog ? [x, m.d + 1] : [x, y], pow = bez(wrog ? [cof, [xa, cof[1]], z] : [cof, [x, m.d], z]), st = wsiedli - 500 + i * 250; if (wrog) odc.push({ od: t, pkt: [[x, y], cof], k: kk, v: 170 }); odc.push({ od: st, pkt: pow, v: 170 }); znika = st + czasMarszu(pow, 170); }
    pol.push({ klucz: kl, imie: '', tytul: '', wyglad: KKOP, odc, pozy, znika });
  }
  // Strzelają dwaj stojący niżej, każdy do najbliższego demona, więc nikt nie stoi na linii strzału.
  // Salwa do demonów albo dwa strzały ostrzegawcze w górę.
  const demy = kto.filter(o => o.demon).map(o => o.odc[0].pkt.at(-1)), strzaly = salwa ? Array.from({ length: 9 }, (_, i) => { const kl = i % 2 ? 'p2' : 'l2', [x, y] = stoi[kl], cel = [...demy].sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0]; return { od: salwa + 250 + i * 230, x, y, kl, k: kl[0] === 'l' ? 2 : 1, poza: 'cel', cel }; }) : (ostrz ? ['l1', 'p1', 'l1'] : []).map((kl, i) => ({ od: ostrz + 350 + i * 420, x: stoi[kl][0], y: stoi[kl][1], kl, k: kl[0] === 'l' ? 2 : 1, poza: 'gora', cel: null }));
  const dzwieki = [...strzaly.map(s => ({ od: s.od, co: 'strzal' })), ...skucia.flatMap(s => [{ od: s.skuty - 150, co: 'kajdanki' }, { od: s.koniec - 100, co: 'drzwi' }])].sort((a, b) => a.od - b.od);
  osoba('X', ...DOWODCA, OFICER, wezw - 1700, [[auto[0], m.d], [m.x, m.d]], 3, wsiedli - 300);
  const zarz = l.find(o => o.kto === 'I'), kap = l.find(o => o.kto === 'K'); osoba('I', 'inkw. Zygfryd Ostrowidz', 'inkwizytor powszechny', INKWIZYTOR, zarz.od - 3200, [[auto[0], m.d], [m.x - 2, m.d]], 3, zarz.od + zarz.dl + 600);
  if (kap) osoba('K', 'o. Teofil Świetlisty', 'kapłan Kościoła Lewosławia', KAPLAN, kap.od - 2200, [[auto[1], m.d], [m.x + 2, m.d]], 3, wyped + 2600);
  const odjazd = Math.max(...pol.map(p => p.znika)) + 500; od = odjazd + 800; mow(...q.koniec); const dl = od + 3000;
  const gapie = GAPIE[m.pokoj || 'plac'].map(([imie, tytul, wyglad], i) => { const x = m.x + (i ? 1 : -4), y = m.d + 1, bok = x + (i ? -13 : -8); return { klucz: 'G' + (i + 1), imie, tytul, wyglad, odc: [{ od: 3000 + i * 600, pkt: [[bok, y], [x, y]], k: 3 }, { od: od, pkt: [[x, y], [bok, y]] }], znika: od + 13 * NA_POLE }; });
  return { q, m, l, osoby: [...kto, ...pol, ...gapie], strzaly, dzwieki, salwa, wezw, rece, kleka, wyped, syrena, odjazd, dl: Math.max(dl, od + 13 * NA_POLE) };
});
// Każde miejsce ma własny rytm, przesunięty tak, żeby ten sam patrol nie był w dwóch miejscach naraz.
export const CO_ILE_ZAJSC = 8 * 60000, OPOZNIENIE = { plac: 3 * 60000, dzielnica: 340000, galeria: 20000 };
export function ktoreZajscie(czas, reczne, pokoj = 'plac') {
  if (POKOJ_ZAJSCIA[reczne?.nr] !== pokoj) reczne = null; const lista = plany.map((_, i) => i).filter(i => POKOJ_ZAJSCIA[i] === pokoj), op = OPOZNIENIE[pokoj];
  if (reczne && plany[reczne.nr] && czas >= reczne.od && czas < reczne.od + plany[reczne.nr].dl) return reczne;
  const i = Math.floor((czas - op) / CO_ILE_ZAJSC), od = i * CO_ILE_ZAJSC + op, n = lista.length, nr = lista[kolejnosc(n, Math.floor(i / n), 5)[(i % n + n) % n]];
  if (czas >= od + plany[nr].dl || (reczne && plany[reczne.nr] && od < reczne.od + plany[reczne.nr].dl && od + plany[nr].dl > reczne.od)) return null; return { nr, od };
}
// Położenie radiowozu: dojazd z hamowaniem, postój, odjazd w tę samą stronę.
const lagodnie = f => 1 - (1 - f) ** 2.4;
export function zajscie(czas, reczne, pokoj) {
  const w = ktoreZajscie(czas, reczne, pokoj); if (!w) return null; const p = plany[w.nr], ms = czas - w.od; if (p.napad) return klatkaNapadu(p, ms, w.od); const { q, m } = p, osoba = k => { const o = p.osoby.find(o => o.klucz === String(k)); return [o.imie, o.tytul]; };
  const pojazdy = m.wnetrze || ms < p.syrena || ms > p.odjazd + 4200 ? [] : [[m.a, -34, 2], [m.b, 34, 1]].map(([x, z, k]) => { const f = Math.min(1, (ms - p.syrena) / PRZYJAZD), g = Math.max(0, (ms - p.odjazd) / 4200); return { x: g ? x - z * g * g : x + z * (1 - lagodnie(f)), y: m.d, k: g ? k : k, swiatla: true }; });
  return { klucz: 'zajscie:' + w.od, ms, opis: q.nazwa, syrena: (m.wnetrze ? .35 : 1) * (ms >= p.syrena && ms < p.wezw ? 1 : ms >= p.wezw && ms < p.wezw + 900 ? .4 : ms >= p.odjazd && ms < p.odjazd + 3600 ? .5 : 0), linie: p.l.map(l => { const [imie, tytul] = osoba(l.kto); return { ...l, imie, tytul }; }), pojazdy, srodek: [m.x, m.y],
    transparent: ms > 5000 && ms < p.wezw + 1500 ? { x: m.x + .5, y: m.y, tekst: q.haslo } : null,
    // Światłość kapłana: narasta, uderza, a demony znikają.
    swiatlo: p.wyped && ms > p.wyped - 2600 && ms < p.wyped + 2200 ? { ms: ms - p.wyped, v: ms < p.wyped ? (ms - p.wyped + 2600) / 2600 : 1 - (ms - p.wyped) / 2200, demony: p.osoby.filter(o => o.demon).map(o => o.odc[0].pkt.at(-1)) } : null, graj: p.wyped ? ms - p.wyped + 2600 : -1,
    strzaly: p.strzaly.filter(s => ms >= s.od && ms < s.od + 800).map(s => ({ ...s, ms: ms - s.od })), dzwieki: p.dzwieki,
    aktorzy: p.osoby.flatMap(o => {
      const s = ms < o.znika && wMarszu(o.odc, ms), z = o.s; if (!s) return []; const poza = o.pozy?.findLast(q => q.od <= ms && ms < q.do), strz = p.strzaly.findLast(q => q.kl === o.klucz && q.od <= ms && ms < q.od + 110), traf = o.demon && p.salwa && p.strzaly.some(q => ms >= q.od && ms < q.od + 160 && q.cel.join() === o.odc[0].pkt.at(-1).join());
      // Zatrzymany szarpie się przy zakuwaniu, a demon drga od trafień.
      const drga = z && ms > z.jest && ms < z.skuty ? Math.sin(ms / 45) * .05 : traf ? Math.sin(ms / 20) * .08 : strz ? (s.k === 2 ? -.06 : .06) : 0;
      return [{ ...s, x: s.x + drga, id: 'akt:' + o.klucz, imie: o.imie, tytul: o.tytul, wyglad: o.wyglad, dod: o.dod, bezNazwy: !o.imie, poza: poza && (poza.p !== 'cel' || !s.idzie) ? poza.p : null, strona: poza?.strona, kleczy: z && ms > p.kleka && ms < z.start - 600, rece: z && ms > p.rece && ms < z.skuty, skuty: z && ms >= z.skuty, wsiada: z && ms > z.auto ? (ms - z.auto) / 900 : 0 }];
    }) };
}
