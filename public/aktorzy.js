// Osoby pojawiające się na chwilę: strony w sądzie, uczestnicy zajść na placu, goście w studiu.
// Ich miejsce wynika wyłącznie z zegara serwera, więc wszyscy widzą to samo, a na serwerze nic się nie zapisuje.
export const NA_POLE = 145;
export const czasZdania = t => 2600 + t.length * 58;
// Odcinki marszu: [{ od, pkt: [[x, y], …], v (ms na pole), k (kierunek po dojściu) }]. Zwraca położenie albo nic przed wejściem.
export function wMarszu(odcinki, ms) {
  const o = odcinki.findLast(o => o.od <= ms); if (!o) return null; let d = (ms - o.od) / (o.v || NA_POLE);
  for (let i = 1; i < o.pkt.length; i++) { const [a, b] = o.pkt[i - 1], [x, y] = o.pkt[i], dl = Math.abs(x - a) + Math.abs(y - b); if (d < dl) { const f = d / dl; return { x: a + (x - a) * f, y: b + (y - b) * f, k: x !== a ? (x < a ? 1 : 2) : y < b ? 3 : 0, idzie: true, krok: 1 + Math.floor(d * 2) % 2 }; } d -= dl; }
  const [x, y] = o.pkt.at(-1); return { x, y, k: o.k ?? 0, idzie: false, krok: 0 };
}
export const czasMarszu = (pkt, v = NA_POLE) => pkt.slice(1).reduce((s, [x, y], i) => s + (Math.abs(x - pkt[i][0]) + Math.abs(y - pkt[i][1])) * v, 0);
// Stałe tasowanie: ten sam numer daje wszystkim tę samą kolejność.
export function tasuj(n, ziarno) {
  let z = (ziarno * 2654435761 + 0x9e3779b9) >>> 0; const los = () => { z = (z + 0x6d2b79f5) >>> 0; let t = Math.imul(z ^ z >>> 15, z | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(los() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l;
}
// Kolejność w danym obiegu; ta sama pozycja nie wypada dwa razy z rzędu na styku obiegów.
export function kolejnosc(n, obieg, ziarno) { const l = tasuj(n, obieg * 31 + ziarno), p = tasuj(n, (obieg - 1) * 31 + ziarno); if (l[0] === p.at(-1)) [l[0], l[1]] = [l[1], l[0]]; return l; }
