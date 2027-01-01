'use strict';
// Los dados que ruedan: cada uno es un poliedro de verdad que da vueltas y se para con su resultado hacia delante.

const mult = (a, b) => [0, 1, 2].map(i => [0, 1, 2].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
const gira = (m, v) => m.map(f => f[0] * v[0] + f[1] * v[1] + f[2] * v[2]);
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const resta = (a, b) => a.map((x, i) => x - b[i]), uno = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const vuelta = (eje, a) => { const [x, y, z] = uno(eje), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
const ORO = (1 + Math.sqrt(5)) / 2, MAS = [1, -1];
const PUNTAS = {
  4: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  6: () => MAS.flatMap(x => MAS.flatMap(y => MAS.map(z => [x, y, z]))),
  8: () => MAS.flatMap(s => [[s, 0, 0], [0, s, 0], [0, 0, s]]),
  10: () => { const e = .105, alto = e * (1 + Math.cos(Math.PI / 5)) / (1 - Math.cos(Math.PI / 5)); return [[0, 0, alto], [0, 0, -alto], ...Array.from({ length: 10 }, (_, i) => [Math.cos(i * Math.PI / 5), Math.sin(i * Math.PI / 5), i % 2 ? e : -e])]; },
  12: () => [...PUNTAS[6](), ...MAS.flatMap(a => MAS.flatMap(b => [[0, a / ORO, b * ORO], [a / ORO, b * ORO, 0], [b * ORO, 0, a / ORO]]))],
  20: () => MAS.flatMap(a => MAS.flatMap(b => [[0, a, b * ORO], [a, b * ORO, 0], [b * ORO, 0, a]])),
};
const HECHOS = {};
// Las caras salen solas: tres puntas forman cara si todas las demás quedan al mismo lado
function poliedro(n) {
  if (HECHOS[n]) return HECHOS[n];
  const largo = Math.max(...PUNTAS[n]().map(p => Math.hypot(...p))), v = PUNTAS[n]().map(p => p.map(x => x / largo)), caras = [];
  for (let a = 0; a < v.length; a++) for (let b = a + 1; b < v.length; b++) for (let c = b + 1; c < v.length; c++) {
    let q = cruz(resta(v[b], v[a]), resta(v[c], v[a]));
    if (Math.hypot(...q) < 1e-6) continue;
    q = uno(q);
    if (punto(q, v[a]) < 0) q = q.map(x => -x);
    const d = punto(q, v[a]);
    if (v.some(p => punto(q, p) > d + 1e-4) || caras.some(f => punto(f.q, q) > 1 - 1e-4)) continue;
    const ps = v.filter(p => punto(q, p) > d - 1e-4), m = ps.reduce((s, p) => s.map((x, i) => x + p[i] / ps.length), [0, 0, 0]);
    const arriba = uno(n === 6 ? resta(ps[0], ps.find(p => p !== ps[0] && Math.hypot(...resta(p, ps[0])) < 1.2)) : resta(n === 10 ? v.find(p => Math.abs(p[2]) > .5 && ps.includes(p)) : ps[0], m)), lado = cruz(arriba, q);
    ps.sort((x, y) => Math.atan2(punto(resta(x, m), lado), punto(resta(x, m), arriba)) - Math.atan2(punto(resta(y, m), lado), punto(resta(y, m), arriba)));
    caras.push({ q, m, ps, arriba, lado });
  }
  return HECHOS[n] = caras;
}
// Un d100 son dos de diez: decenas y unidades. Los que no existen como dado de verdad no ruedan
const piezasDado = ([c, v, fuera]) => c === 100 ? [{ c: 10, v: String(Math.floor(v % 100 / 10)) + '0', n: Array.from({ length: 10 }, (_, i) => i + '0'), fuera }, { c: 10, v: String(v % 10), n: Array.from({ length: 10 }, (_, i) => String(i)), fuera }] : PUNTAS[c] ? [{ c, v: String(v), n: Array.from({ length: c }, (_, i) => String(i + 1)), fuera }] : null;
const LETRA = { 4: .5, 6: .8, 8: .5, 10: .42, 12: .46, 20: .34 };
const LUZ = uno([-.35, .6, .75]);
function pintaDado(g, p, m) {
  g.innerHTML = p.caras.map((f, i) => {
    const q = gira(m, f.q);
    if (q[2] < .02) return '';
    const luz = Math.max(0, punto(q, LUZ)), ptos = f.ps.map(x => { const y = gira(m, x); return `${(y[0] * 50).toFixed(1)},${(-y[1] * 50).toFixed(1)}`; }).join(' ');
    const u = gira(m, f.lado), a = gira(m, f.arriba), o = gira(m, f.m), t = p.n[i], raya = /^[69]+$/.test(t) && p.c > 6 ? ' text-decoration="underline"' : '';
    const pi = p.piel || PIEL.mia(), mt = `matrix(${[u[0], -u[1], -a[0], a[1], o[0] * 50, -o[1] * 50].map(x => x.toFixed(3)).join()})`;
    return `<polygon points="${ptos}" style="stroke:${pi.l}" fill="${PIEL.cara(pi, q, luz)}"/>${PIEL.grabado(pi, mt, LETRA[p.c] * .95)}<text style="fill:${pi.n}" transform="${mt}" font-size="${LETRA[p.c] * 50 * (t.length > 1 && p.c < 10 ? .8 : 1)}" dy=".35em"${raya}>${t}</text>`;
  }).join('');
}
function rodar(caja, dados, hecho, piel = PIEL.mia()) {
  const ps = dados.flatMap(piezasDado), fin = () => { caja.closest('.tirada')?.classList.remove('rodando'); hecho?.(); };
  ps.forEach((p, i) => {
    p.caras = poliedro(p.c); p.piel = piel;
    // la cara que queda delante lleva el resultado; las demás, el resto de números
    const k = Math.floor(Math.random() * p.caras.length), j = p.n.indexOf(p.v), f = p.caras[k];
    [p.n[k], p.n[j]] = [p.n[j], p.n[k]];
    p.fin = mult(vuelta([1, -.6, 0], .16), [f.lado, f.arriba, f.q]);
    p.eje = [Math.random() - .5, 1 + Math.random(), Math.random() - .5];
    p.a = (i % 2 ? -1 : 1) * (9 + Math.random() * 5);
    p.t = 850 + i * 70;
    p.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    p.svg.setAttribute('viewBox', '-54 -54 108 108');
    p.svg.setAttribute('class', `dado3 d${p.c}${p.fuera ? ' fuera' : ''}${piel.g ? ' luce' : ''}`); p.svg.style.setProperty('--g', piel.g || 'transparent');
    p.svg.innerHTML = '<g></g>' + PIEL.adorno(piel);
    caja.append(p.svg);
  });
  const pon = ms => ps.forEach((p, i) => {
    const x = Math.min(1, Math.max(0, ms / p.t)), r = (1 - x) ** 2.2;
    pintaDado(p.svg.firstChild, p, mult(p.fin, vuelta(p.eje, p.a * r)));
    p.svg.style.transform = x < 1 ? `translate(${((i % 2 ? 190 : -190) * r).toFixed(1)}px, ${(-Math.abs(Math.cos(x * 8)) * 90 * (1 - x) ** 1.4).toFixed(1)}px)` : '';
  });
  if (sinMover()) { pon(1e6); return fin(); }
  const t0 = performance.now(), total = Math.max(...ps.map(p => p.t));
  let ya;
  const acaba = () => { if (ya) return; ya = true; pon(1e6); fin(); };
  const paso = () => { if (ya || !caja.isConnected) return; const ms = performance.now() - t0; if (ms >= total) return acaba(); pon(ms); requestAnimationFrame(paso); };
  pon(0);
  requestAnimationFrame(paso);
  setTimeout(acaba, total + 250); // por si el navegador para las animaciones
  caja.addEventListener('click', acaba);
}
