// Dobór wyglądu; używa go edytor postaci i skrypt obsady.
export const BARWY = ['#7a2436', '#2f5a4c', '#34486a', '#5b3f73', '#7d5a2a', '#3a3a46', '#8a3f2a', '#2f6673'], WLOSY = ['#4a3020', '#1f1a1a', '#b0752f', '#d9c07a', '#8b8b90', '#7a3a22'], SKORY = ['#e8b98f', '#f3cfae', '#c98f62', '#8d5a3a'];
export const DOMYSLNE = { czlowiek: ['#e8b98f', '#4a3020'], swinka: ['#f2a7ad', '#c9707c'], gremlin: ['#86b04a', '#e6e6dc'], sowa: ['#a5815a', '#f0dcb4'], zaba: ['#6fae4a', '#3f7a34'], sum: ['#6d7f92', '#3e4c5e'], binturong: ['#4b4146', '#d9cfc4'], kirin: ['#e6c48a', '#3fa39a'], kwiatosmok: ['#5f9c5a', '#e58aa8'], kot: ['#d99a55', '#fff1dc'], bot: ['#aab4bf', '#5ad1e6'], smok: ['#5a9a4c', '#2f6a34'], elf: ['#f3cfae', '#d9c07a'], krasnolud: ['#e8b98f', '#8a4420'], drzewiec: ['#8a6440', '#4f8a3f'], niedzwiedz: ['#7a4c2a', '#c89a68'], lew: ['#dca850', '#8a4a20'], pies: ['#a8784a', '#f0e0c8'], kapibara: ['#a8743f', '#c08a52'], bobr: ['#7a4c2c', '#a8764a'], kret: ['#4a4248', '#f0a0a8'], wieloryb: ['#6fb4dc', '#dff0f8'], zolw: ['#8ab85a', '#5a7a34'], pingwin: ['#3a4456', '#f3e3a0'], papuga: ['#d0303a', '#f0a030'], orzel: ['#8a6034', '#f0be28'], kruk: ['#34303c', '#5a5660'], kasztan: ['#8a3f1c', '#dcb888'], balwan: ['#f2f7fb', '#cfe0ec'] };
// Stroje ceremonialne według wzorów Świętego Kościoła Lewosławia (strona SKL, „Uduchowieni").
const KAPLAN = { g: 'czlowiek', st: 'lewoslawna', u: '#26222c', nk: '#26222c' };
export const SZATY = {
  pralat: { ...KAPLAN, n: 'maska', d: '#2f6e42' },
  egzarcha: { ...KAPLAN, n: 'mitramaska', d: '#2f6e42', p: 'krzyz', pk: '#2f9a52' },
  kardynal: { ...KAPLAN, n: 'mitramaska', d: '#6d3488', p: 'krzyz', pk: '#2f9a52' }
};
export const los = t => t[Math.floor(Math.random() * t.length)];
export function wygladZBazy(b) {
  // Postacie opisane w arkuszu mają gotowy wygląd.
  if (b.wyglad) { const [s, w] = DOMYSLNE[b.wyglad.g]; return { s, w, u: '#34486a', d: '#d9b24c', n: 'brak', st: 'szata', ...b.wyglad }; }
  const t = `${b.imie} ${b.tytul}`.toLowerCase(), [s, w] = b.gatunek === 'czlowiek' ? [los(SKORY), los(WLOSY)] : DOMYSLNE[b.gatunek], ksiaze = /książę|księżn|diuk|diusz/.test(t);
  const szata = /kardyna|arcybiskup|prymas/.test(t) ? 'kardynal' : /biskup|egzarch/.test(t) ? 'egzarcha' : /^brat |prałat|kapłan/.test(t) ? 'pralat' : '';
  if (szata && !b.krul) return { ...SZATY[szata], g: b.gatunek, s, w };
  // Sędziowie w togach; Wysoki Trybunał ma czerwone lamówki i birety.
  // Sędziowie KSN i KTA bez opisu w arkuszu dostają stałe fryzury, żeby się od siebie różnili.
  if (/sądu najwyższego|kta –|trybunału administracyjnego/.test(t) && b.gatunek === 'czlowiek') { const n = [...b.imie].reduce((z, l) => (z * 31 + l.charCodeAt(0)) >>> 0, 7), w1 = (l, i) => l[(n >>> i) % l.length], dlugie = /a$/.test(b.imie.split(' ')[0]); return { g: 'czlowiek', s: w1(SKORY, 2), w: w1([...WLOSY, '#c4c4cc'], 5), u: '#26222c', d: '#6a3fa0', st: 'toga', n: 'brak', ...(dlugie ? { f: w1(['dlugie', 'kok'], 9) } : w1([{}, { b: 'broda' }, { b: 'wasy' }, { b: 'zarost' }, { b: 'kozia' }], 9)), ...((n >>> 13) % 4 === 0 && { ok: 'okulary' }) }; }
  if (/sędzia|(wice)?prezes .*(trybunał|sąd)/.test(t) && !b.krul) { const wtk = /wysokiego trybunału/.test(t); return { g: b.gatunek, s, w, u: '#26222c', d: wtk ? '#c8302e' : '#6a3fa0', st: 'toga', n: wtk ? 'biret' : 'brak', ...(wtk && { nk: '#26222c' }) }; }
  return { g: b.gatunek, s, w, u: b.krul ? '#7a2436' : los(BARWY), d: '#d9b24c', n: b.krul ? 'korona'  : ksiaze ? 'diadem' : 'brak', st: b.krul || ksiaze ? 'plaszcz' : /gen\.|adm\.|armi|armad|wojsk|gwardi/.test(t) ? 'mundur' : 'garnitur' };
}
