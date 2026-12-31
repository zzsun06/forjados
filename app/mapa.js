'use strict';
// El mapa del combate: un suelo con cuadros de 1,5 metros y una ficha para cada uno, que se mueve con el dedo.
// Los suelos se dibujan aquí mismo. Si pones una imagen tuya, se queda guardada en este aparato y no viaja con la campaña.

const MAPAS = { bosque: 'Bosque', camino: 'Camino y río', mazmorra: 'Mazmorra', cueva: 'Cueva', taberna: 'Taberna', nieve: 'Nieve' };
const CU = 64; // puntos por cuadro al dibujar
const SUELOS = {};
const enUrl = b => new Promise((si, no) => { const l = new FileReader(); l.onload = () => si(l.result); l.onerror = no; l.readAsDataURL(b); });
const mancha = (g, x, y, r, color, a) => { const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, color); l.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };
function terreno(g, al, an, alto, base, colores, n = 240) {
  g.fillStyle = base; g.fillRect(0, 0, an, alto);
  for (let i = 0; i < n; i++) mancha(g, al() * an, al() * alto, 30 + al() * 130, colores[Math.floor(al() * colores.length)], .12 + al() * .25);
}
function motas(g, al, an, alto, colores, n, r = 2) { for (let i = 0; i < n; i++) { g.globalAlpha = .25 + al() * .5; g.fillStyle = colores[Math.floor(al() * colores.length)]; g.beginPath(); g.ellipse(al() * an, al() * alto, r * (.5 + al()), r * (.3 + al() * .6), al() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }
function brizna(g, al, an, alto, colores, n) { g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = al() * an, y = al() * alto; g.strokeStyle = colores[Math.floor(al() * colores.length)]; g.globalAlpha = .5; g.lineWidth = 1.4; g.beginPath(); for (let j = -1; j < 2; j++) { g.moveTo(x, y); g.quadraticCurveTo(x + j * 2, y - 5, x + j * 5, y - 8 - al() * 5); } g.stroke(); } g.globalAlpha = 1; }
const bulto = (g, al, x, y, r, puntas = 11, hueco = .25) => { g.beginPath(); for (let i = 0; i < puntas; i++) { const a = i * 6.28318 / puntas, q = r * (1 - al() * hueco); g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); };
function roca(g, al, x, y, r, claro = '#8d8c86', oscuro = '#4c4b48') {
  mancha(g, x + r * .25, y + r * .35, r * 1.5, '#000', .55);
  bulto(g, al, x, y, r); const l = g.createLinearGradient(x - r, y - r, x + r, y + r); l.addColorStop(0, claro); l.addColorStop(1, oscuro); g.fillStyle = l; g.fill(); g.strokeStyle = '#1c1b1a'; g.lineWidth = 2; g.stroke();
  bulto(g, al, x - r * .2, y - r * .22, r * .55, 7); g.fillStyle = '#ffffff22'; g.fill();
}
function arbol(g, al, x, y, r, tonos) {
  mancha(g, x + r * .3, y + r * .4, r * 1.45, '#000', .7);
  tonos.forEach((c, k) => { const q = r * (1 - k * .24); for (let i = 0; i < 9 - k; i++) { const a = al() * 6.28, d = q * .5; g.fillStyle = c; g.beginPath(); g.arc(x - k * r * .09 + d * Math.cos(a), y - k * r * .11 + d * Math.sin(a), q * (.38 + al() * .2), 0, 7); g.fill(); } });
}
function losas(g, al, x0, y0, an, alto, lado, base, junta) {
  g.fillStyle = junta; g.fillRect(x0, y0, an, alto);
  for (let y = 0; y < alto / lado; y++) for (let x = 0; x < an / lado; x++) {
    const v = al(), a = x0 + x * lado + 1.5, b = y0 + y * lado + 1.5, l = lado - 3;
    g.fillStyle = mezcla(base, v > .5 ? '#ffffff' : '#000000', .84 + al() * .14); caja2(g, a, b, l, l, 4); g.fill();
    g.strokeStyle = '#ffffff16'; g.lineWidth = 2; g.beginPath(); g.moveTo(a + 3, b + l - 4); g.lineTo(a + 3, b + 3); g.lineTo(a + l - 4, b + 3); g.stroke();
    if (al() < .13) { g.strokeStyle = '#00000066'; g.lineWidth = 1.5; g.beginPath(); let p = a + al() * l, q = b; g.moveTo(p, q); for (let i = 0; i < 4; i++) g.lineTo(p += (al() - .5) * 20, q += l / 4); g.stroke(); }
  }
}
function muro(g, al, x, y, an, alto, base = '#6d6860') {
  g.fillStyle = '#00000088'; g.fillRect(x + 5, y + 8, an, alto);
  g.fillStyle = '#26231f'; g.fillRect(x, y, an, alto);
  const l = 32; for (let b = 0; b < alto - 4; b += l) for (let a = 0; a < an - 4; a += l) { g.fillStyle = mezcla(base, al() > .5 ? '#ffffff' : '#000000', .86 + al() * .12); caja2(g, x + a + 2, y + b + 2, Math.min(l, an - a) - 4, Math.min(l, alto - b) - 4, 5); g.fill(); }
}
function mesa1(g, al, x, y, r, redonda) {
  const taburete = (a, b) => { mancha(g, a + 3, b + 4, 20, '#000', .6); g.fillStyle = '#8a5a30'; g.beginPath(); g.arc(a, b, 11, 0, 7); g.fill(); g.strokeStyle = '#3b2412'; g.lineWidth = 2; g.stroke(); };
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78; taburete(x + (r + 17) * Math.cos(a), y + (r + 17) * Math.sin(a)); }
  mancha(g, x + 6, y + 9, r * 1.5, '#000', .7);
  g.fillStyle = '#9b6839'; g.beginPath(); redonda ? g.arc(x, y, r, 0, 7) : caja2(g, x - r, y - r * .8, 2 * r, 1.6 * r, 5); g.fill(); g.strokeStyle = '#3b2412'; g.lineWidth = 3; g.stroke();
  g.save(); g.clip(); g.strokeStyle = '#6d4522'; g.lineWidth = 1.5; for (let i = -r; i < r; i += 11) { g.beginPath(); g.moveTo(x + i, y - r); g.lineTo(x + i, y + r); g.stroke(); } g.restore();
  for (let i = 0; i < 3; i++) { const a = al() * 6.28, d = al() * r * .55; g.fillStyle = '#d8b060'; g.beginPath(); g.arc(x + d * Math.cos(a), y + d * Math.sin(a), 5, 0, 7); g.fill(); g.strokeStyle = '#4a3010'; g.lineWidth = 1.5; g.stroke(); }
}
const antorcha = (g, x, y) => { mancha(g, x, y, 170, '#ff9a3c', .4); mancha(g, x, y, 50, '#ffd98a', .8); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); };
const HOJAS = ['#1f3a1e', '#2d5429', '#3f7035', '#568a45'];
const DIBUJA = {
  bosque(g, al, an, al2) {
    terreno(g, al, an, al2, '#3f5a30', ['#2b4322', '#557a3c', '#6a7a3a', '#2f3f22']); brizna(g, al, an, al2, ['#7fa550', '#587f38', '#33501f'], 1500);
    for (let i = 0; i < 16; i++) mancha(g, an * (.5 + .16 * Math.sin(i * .5)), i * al2 / 15, 75, '#8a7348', .55); motas(g, al, an, al2, ['#c9b06a', '#8a5a2a', '#a8482a'], 260);
    for (let i = 0; i < 7; i++) roca(g, al, al() * an, al() * al2, 12 + al() * 20);
    for (let i = 0; i < 30; i++) { const y = al() * al2, izq = i % 2; arbol(g, al, izq ? al() * an * .27 : an - al() * an * .27, y, 42 + al() * 34, HOJAS); }
    arbol(g, al, an * .57, al2 * .3, 48, HOJAS); arbol(g, al, an * .42, al2 * .72, 44, HOJAS);
  },
  camino(g, al, an, al2) {
    terreno(g, al, an, al2, '#5f7a3c', ['#4a6630', '#7f9a4a', '#8f9250', '#476028']); brizna(g, al, an, al2, ['#9abf5c', '#6b8f3e', '#44602a'], 1700);
    const raya = (f, ancho, color, a = 1) => { g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'butt'; g.beginPath(); for (let i = -1; i <= 40; i++) g.lineTo(...f(i / 40)); g.stroke(); g.globalAlpha = 1; };
    const rio = t => [t * an, al2 * .47 + 46 * Math.sin(t * 5)], cam = t => [an * .5 + 40 * Math.sin(t * 6 + 1), t * al2];
    raya(cam, 128, '#6f5a36', .6); raya(cam, 104, '#a08656'); raya(cam, 60, '#b59a68', .5);
    raya(rio, 172, '#5b4c2e', .7); raya(rio, 146, '#2f6f86'); raya(rio, 100, '#3f8ea6'); raya(rio, 34, '#7fc4d0', .3);
    for (let i = 0; i < 60; i++) { const t = al(), [x, y] = rio(t); g.strokeStyle = '#d8f4f8'; g.globalAlpha = .3; g.lineWidth = 2; g.beginPath(); g.arc(x, y + (al() - .5) * 110, 10 + al() * 12, 3.6, 5.6); g.stroke(); } g.globalAlpha = 1;
    const [px, py] = [cam(.49)[0], rio(cam(.49)[0] / an)[1]]; g.fillStyle = '#00000077'; g.fillRect(px - 56, py - 92, 128, 200); for (let y = -98; y < 98; y += 15) { g.fillStyle = mezcla('#8f6236', al() > .5 ? '#ffffff' : '#000000', .82 + al() * .15); g.fillRect(px - 62, py + y, 124, 13); } g.fillStyle = '#5a3a1c'; g.fillRect(px - 70, py - 104, 11, 208); g.fillRect(px + 59, py - 104, 11, 208);
    for (let i = 0; i < 9; i++) roca(g, al, al() * an, (i % 2 ? .33 : .62) * al2 + al() * 60, 9 + al() * 16);
    [[.1, .08], [.86, .12], [.93, .3], [.08, .27], [.12, .74], [.9, .72], [.84, .93], [.2, .94], [.02, .86]].forEach(([x, y]) => arbol(g, al, x * an, y * al2, 46 + al() * 26, ['#2d4a22', '#456b30', '#5f8a40', '#7ba354']));
  },
  mazmorra(g, al, an, al2) {
    losas(g, al, 0, 0, an, al2, CU, '#6a665e', '#1d1b19'); for (let i = 0; i < 40; i++) mancha(g, al() * an, al() * al2, 40 + al() * 110, al() > .4 ? '#000' : '#3f5a3a', .3);
    const c = CU; muro(g, al, 0, 0, an, c); muro(g, al, 0, al2 - c, an, c); muro(g, al, 0, c, c, al2 - 2 * c); muro(g, al, an - c, c, c, al2 - 2 * c);
    muro(g, al, c, 7 * c, 4 * c, c); muro(g, al, 7 * c, 7 * c, 4 * c, c);
    const puerta = (x, y) => { losas(g, al, x, y, 2 * c, c, c, '#5a4a38', '#1d1b19'); g.fillStyle = '#7a4e28'; for (let i = 0; i < 6; i++) g.fillRect(x + 4 + i * 20.5, y + 22, 18, 20); g.fillStyle = '#b8b8b0'; g.fillRect(x + 4, y + 28, 120, 4); }; puerta(5 * c, 0); puerta(5 * c, al2 - c);
    [[3, 3], [9, 3], [3, 12], [9, 12]].forEach(([x, y]) => { mancha(g, x * c + 8, y * c + 12, 58, '#000', .8); g.fillStyle = '#8a857a'; g.beginPath(); g.arc(x * c, y * c, 28, 0, 7); g.fill(); g.strokeStyle = '#1d1b19'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#a8a294'; g.beginPath(); g.arc(x * c - 4, y * c - 5, 17, 0, 7); g.fill(); });
    g.strokeStyle = '#b03a2e'; g.lineWidth = 4; g.globalAlpha = .6; g.beginPath(); g.arc(6 * c, 4 * c, 92, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(6 * c + 92 * Math.sin(i * 2.513), 4 * c - 92 * Math.cos(i * 2.513)); g.stroke(); g.globalAlpha = 1;
    motas(g, al, an, al2, ['#d8d0b8', '#2a2826'], 150, 3); [[1.2, 2.5], [10.8, 2.5], [1.2, 13], [10.8, 13], [4.6, 8.2], [7.4, 8.2]].forEach(([x, y]) => antorcha(g, x * c, y * c));
  },
  cueva(g, al, an, al2) {
    terreno(g, al, an, al2, '#57504a', ['#3b3531', '#6f665c', '#4a4038', '#7a6a58']); motas(g, al, an, al2, ['#8f867a', '#2c2825'], 900, 3);
    g.save(); bulto(g, al, an * .33, al2 * .56, 130, 13, .35); g.fillStyle = '#1f4a58'; g.fill(); g.strokeStyle = '#2b2622'; g.lineWidth = 9; g.stroke(); g.clip(); mancha(g, an * .3, al2 * .54, 130, '#5fc4d0', .6); g.restore();
    const borde = []; for (let i = 0; i < 74; i++) { const t = i / 74 * 4, k = Math.floor(t), f = t - k, m = 14 + al() * 46; borde.push(k === 0 ? [f * an, m] : k === 1 ? [an - m, f * al2] : k === 2 ? [an - f * an, al2 - m] : [m, al2 - f * al2]); }
    borde.forEach(([x, y]) => roca(g, al, x, y, 34 + al() * 28, '#5a524a', '#262220'));
    for (let i = 0; i < 13; i++) roca(g, al, an * (.15 + al() * .7), al2 * (.1 + al() * .8), 11 + al() * 22, '#8a7f72', '#3d3631');
    [[.7, .25], [.24, .2], [.78, .7], [.5, .88]].forEach(([x, y], i) => { const col = ['#7fe0c0', '#a98af0', '#7fd0f0', '#e08ad0'][i]; mancha(g, x * an, y * al2, 130, col, .4); for (let j = 0; j < 5; j++) { const a = -1.57 + (j - 2) * .5, q = 22 + al() * 26, px = x * an, py = y * al2; g.fillStyle = mezcla(col, '#ffffff', .8); g.beginPath(); g.moveTo(px - 7, py); g.lineTo(px + q * Math.cos(a), py + q * Math.sin(a)); g.lineTo(px + 7, py); g.fill(); g.strokeStyle = '#1a2a2a'; g.lineWidth = 1.5; g.stroke(); } });
  },
  taberna(g, al, an, al2) {
    for (let x = 0; x < an; x += 32) for (let y = -al() * 200; y < al2; ) { const l = 150 + al() * 160; g.fillStyle = mezcla('#855632', al() > .5 ? '#ffffff' : '#000000', .84 + al() * .14); g.fillRect(x, y, 32, l); g.strokeStyle = '#2e1b0d'; g.lineWidth = 2; g.strokeRect(x, y, 32, l); g.strokeStyle = '#00000026'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { const q = x + 5 + al() * 22; g.beginPath(); g.moveTo(q, y + 6); g.lineTo(q + (al() - .5) * 6, y + l - 6); g.stroke(); } y += l; }
    const c = CU, m = '#6f4a2a'; muro(g, al, 0, 0, an, 40, m); muro(g, al, 0, al2 - 40, an, 40, m); muro(g, al, 0, 40, 40, al2 - 80, m); muro(g, al, an - 40, 40, 40, al2 - 80, m); g.fillStyle = '#a87440'; g.fillRect(5 * c, al2 - 40, 2 * c, 40); g.fillStyle = '#3b2412'; g.fillRect(6 * c - 2, al2 - 40, 4, 40);
    g.fillStyle = '#8a2f2a'; g.fillRect(4.2 * c, 9 * c, 3.6 * c, 5 * c); g.strokeStyle = '#d8a84a'; g.lineWidth = 5; g.strokeRect(4.2 * c + 10, 9 * c + 10, 3.6 * c - 20, 5 * c - 20);
    g.fillStyle = '#00000077'; g.fillRect(2 * c + 6, 2.5 * c + 8, 8 * c, c); g.fillStyle = '#6a3f1e'; g.fillRect(2 * c, 2.5 * c, 8 * c, c); g.fillStyle = '#a06a38'; g.fillRect(2 * c, 2.5 * c, 8 * c, 46); for (let i = 0; i < 11; i++) { g.fillStyle = ['#d8b060', '#4a7a4a', '#a83a2a', '#c8c8c0'][i % 4]; g.beginPath(); g.arc(2.4 * c + i * 46, 2.5 * c + 14 + al() * 18, 7, 0, 7); g.fill(); g.strokeStyle = '#2e1b0d'; g.lineWidth = 2; g.stroke(); }
    [[2.4, 6], [9.6, 6], [2.3, 9.6], [9.7, 9.8], [2.5, 13.2], [9.6, 13.4], [6, 6.6]].forEach(([x, y], i) => mesa1(g, al, x * c, y * c, 40, i % 2 === 0));
    for (let i = 0; i < 4; i++) { const x = 1.2 * c + i * 40, y = 1.2 * c; mancha(g, x + 4, y + 5, 30, '#000', .6); g.fillStyle = '#8a5a30'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.strokeStyle = '#3a3a3a'; g.lineWidth = 4; g.stroke(); }
    muro(g, al, an - 100, 7 * c, 60, 2 * c, '#77736c'); g.fillStyle = '#1c0f08'; g.fillRect(an - 98, 7.3 * c, 40, 1.4 * c); antorcha(g, an - 80, 8 * c); mancha(g, an - 110, 8 * c, 260, '#ff8a2c', .28);
  },
  nieve(g, al, an, al2) {
    terreno(g, al, an, al2, '#d4e0ea', ['#f4f9fd', '#b4c6d8', '#c2d2e2', '#ffffff']); motas(g, al, an, al2, ['#ffffff', '#9ab0c6'], 900, 3);
    bulto(g, al, an * .62, al2 * .5, 150, 15, .3); g.fillStyle = '#8fc0d8'; g.fill(); g.strokeStyle = '#f4fbff'; g.lineWidth = 8; g.stroke(); g.save(); g.clip(); g.strokeStyle = '#ffffffaa'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { let x = an * .62 + (al() - .5) * 240, y = al2 * .5 + (al() - .5) * 240; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) g.lineTo(x += (al() - .5) * 90, y += (al() - .5) * 90); g.stroke(); } g.restore();
    for (let i = 0; i < 12; i++) { const x = al() * an, y = al() * al2, r = 12 + al() * 20; roca(g, al, x, y, r, '#8f9aa6', '#48525e'); bulto(g, al, x - r * .1, y - r * .25, r * .72, 9); g.fillStyle = '#f6fbff'; g.fill(); }
    for (let i = 0; i < 19; i++) arbol(g, al, i % 2 ? al() * an * .25 : an - al() * an * .22, al() * al2, 36 + al() * 26, ['#24443e', '#3a6258', '#a8c4cc', '#f4fafd']);
  },
};
async function suelo1(que, cid) {
  if (que === 'mia') { const b = await local.lee('mapa-' + cid); if (b) return SUELOS['mia' + cid] ||= await enUrl(b); que = 'camino'; }
  if (!DIBUJA[que]) que = 'camino';
  if (!SUELOS[que]) { const [c, g] = lienzo(12 * CU, 16 * CU), al = semilla('mapa ' + que); DIBUJA[que](g, al, c.width, c.height); const v = g.createRadialGradient(384, 512, 380, 384, 512, 760); v.addColorStop(0, 'transparent'); v.addColorStop(1, '#00000070'); g.fillStyle = v; g.fillRect(0, 0, 768, 1024); SUELOS[que] = await enUrl(await enBlob(c)); }
  return SUELOS[que];
}

// ------------------------------------------------------------ las fichas
const metros = n => String(n * 1.5).replace('.', ',') + ' m';
const tallaDe = f => f.talla || (f.t === 'h' ? 1 : /drag[oó]n.*(adult|ancian)|enorme|colosal|tiranosaur|hidra/i.test(f.f) ? 3 : /drag[oó]n|gigante|ogro|trol|ettin|minotaur|quimera|elemental|grande|oso|mamut|jabal[ií]/i.test(f.f) && !/rata/i.test(f.f) ? 2 : 1);
const mapaDe = k => ({ fondo: 'bosque', cols: 12, filas: 16, ...k.mapa });
// Quien todavía no se ha movido sale en su lado: los héroes abajo y los enemigos arriba
function sitios(k) {
  const m = mapaDe(k), lleno = new Set(), out = {}, pon = (id, x, y, n) => { out[id] = [x, y]; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) lleno.add(`${x + a},${y + b}`); };
  const cabe = (x, y, n, aire) => { if (x + n > m.cols || y + n > m.filas) return false; for (let a = -aire; a < n + aire; a++) for (let b = 0; b < n + aire; b++) if (lleno.has(`${x + a},${y + b}`)) return false; return true; };
  for (const f of k.filas) if (f.xy) { const n = tallaDe(f); pon(f.id, Math.max(0, Math.min(m.cols - n, f.xy[0])), Math.max(0, Math.min(m.filas - n, f.xy[1])), n); }
  const xs = Array.from({ length: m.cols }, (_, i) => i).sort((a, b) => Math.abs(a - m.cols / 2 + .4) - Math.abs(b - m.cols / 2 + .4));
  for (const f of [...k.filas].sort((a, b) => tallaDe(b) - tallaDe(a))) {
    if (out[f.id]) continue;
    const n = tallaDe(f), abajo = f.lado !== 'e';
    let ya;
    for (const aire of [1, 0]) for (let i = 0; i < (aire ? m.filas / 2 - 1 : m.filas) && !ya; i++) { const y = abajo ? (m.filas - 3 - i + m.filas) % m.filas : (i + 2) % m.filas; const x = xs.find(q => cabe(q, y, n, aire)); if (x != null) { pon(f.id, x, y, n); ya = true; } }
    if (!ya) pon(f.id, 0, 0, 0);
  }
  return out;
}
const fichaMapa = (f, [x, y], k) => h`<button type="button" class="peon l-${f.lado} ${f.id === k.turno && k.ronda > 0 && 'aqui'} ${(f.fuera || f.pg <= 0) && 'fuera'}" data-id="${f.id}" style="--x:${x};--y:${y};--t:${tallaDe(f)};${f.color && `--c:${f.color}`}" aria-label="${f.n}, ${f.pg} de ${f.max} puntos de golpe">${foto(f.svg || caraEnemigo(f.f))}${barraVida(f)}${/ \d+$/.test(f.n) && h`<i>${f.n.match(/\d+$/)[0]}</i>`}${insignias(f)}<small>${f.n.split(' ')[0]}</small></button>`;
// Con niebla, a los jugadores no se les enseña a los enemigos de los cuadros tapados
const tapado = (m, [x, y], n) => { if (!m.niebla) return false; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (m.niebla[(y + b) * m.cols + x + a] === '1') return false; return true; };
function vistaMapa(k, jugadores) {
  const m = mapaDe(k), s = sitios(k), pinta1 = m.niebla && S.pincel && !jugadores;
  return h`<div class="mapa ${jugadores && 'jugadores'} ${pinta1 && 'pinta'}" data-zoom style="--cols:${m.cols};--filas:${m.filas};--z:${S.zoom || 1}"><div class="tablero ${S.zoom > 1.4 && 'cerca'}">${m.niebla && h`<canvas class="niebla" width="${m.cols * 8}" height="${m.filas * 8}"></canvas>`}${k.filas.filter(f => !jugadores || f.lado !== 'e' || !tapado(m, s[f.id], tallaDe(f))).map(f => fichaMapa(f, s[f.id], k))}<svg class="paso" hidden><line/></svg><b class="metros" hidden></b></div></div>`;
}
// Una nube oscura con el borde blando, y agujeros donde ya se ha descubierto
function pintaNiebla(e, m) {
  const g = e.getContext('2d'), al = semilla('niebla'), [c, q] = lienzo(m.cols, m.filas), im = q.createImageData(m.cols, m.filas);
  for (let i = 0; i < m.cols * m.filas; i++) { const v = 14 + al() * 12; im.data.set([v, v + 3, v + 9, m.niebla[i] === '1' ? 0 : 255], i * 4); }
  q.putImageData(im, 0, 0);
  g.clearRect(0, 0, e.width, e.height); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, e.width, e.height);
}
const despegaNiebla = n => pide('combate_hacer', { ident: S.mid, que: 'niebla', n });
// En el modo de pintar, arrastrar marca un rectángulo de cuadros
function pincel(caja, t, m) {
  let de = null;
  const marca1 = document.createElement('i'), en = ev => { const r = t.getBoundingClientRect(); return [Math.floor((ev.clientX - r.left) / r.width * m.cols), Math.floor((ev.clientY - r.top) / r.height * m.filas)].map((v, i) => Math.max(0, Math.min((i ? m.filas : m.cols) - 1, v))); };
  marca1.className = 'trozo'; marca1.hidden = true; t.append(marca1);
  const pon = () => { const [a, b] = [de.de, de.a], x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]); marca1.hidden = false; marca1.style.cssText = `left:calc(${x}*var(--l));top:calc(${y}*var(--l));width:calc(${Math.abs(a[0] - b[0]) + 1}*var(--l));height:calc(${Math.abs(a[1] - b[1]) + 1}*var(--l))`; };
  t.onpointerdown = ev => { if (ev.button) return; ev.preventDefault(); t.setPointerCapture(ev.pointerId); de = { de: en(ev), a: en(ev) }; pon(); };
  t.onpointermove = ev => { if (de) { de.a = en(ev); pon(); } };
  t.onpointercancel = () => { de = null; marca1.hidden = true; };
  t.onpointerup = async () => {
    if (!de) return;
    let { de: a, a: b } = de; de = null;
    if (a.join() === b.join()) { a = a.map(v => v - 1); b = b.map(v => v + 1); }
    try { await cambia(despegaNiebla({ que: S.pincel, de: a, a: b }), false); } catch (er) { aviso(er.message, true); }
  };
}
async function despiertaMapa(caja) {
  const t = $('.tablero', caja);
  if (!t) return;
  const k = S.m.combate, sueltos = k.filas.filter(f => !f.xy);
  if (sueltos.length) { // se apunta dónde ha salido cada uno: si no, al mover a uno los demás cambiarían de sitio
    const s = sitios(k);
    sueltos.forEach(f => { f.xy = s[f.id]; });
    pide('combate_hacer', { ident: S.mid, que: 'sitios', n: Object.fromEntries(sueltos.map(f => [f.id, f.xy])) }).catch(() => {});
  }
  const nube = $('.niebla', t);
  if (nube) pintaNiebla(nube, mapaDe(S.m.combate));
  if (caja.classList.contains('pinta')) pincel(caja, t, mapaDe(S.m.combate));
  t.style.backgroundImage = `url(${await suelo1(mapaDe(S.m.combate).fondo, S.mid)})`;
  const m = mapaDe(S.m.combate), linea = $('.paso', t), cartel = $('.metros', t);
  $$('.peon', t).forEach(e => {
    let de = null;
    const f = filaDe(e.dataset.id), n = tallaDe(f), va = () => [+e.style.getPropertyValue('--x'), +e.style.getPropertyValue('--y')];
    const fin = async ev => {
      if (!de) return;
      const d = de; de = null;
      e.classList.remove('coge'); linea.setAttribute('hidden', ''); cartel.hidden = true;
      if (ev.type === 'pointercancel') { e.style.setProperty('--x', d.x); e.style.setProperty('--y', d.y); return; }
      if (!d.mueve) return A.mesa_ver({ id: e.dataset.id });
      const [x, y] = va().map(Math.round);
      e.style.setProperty('--x', x); e.style.setProperty('--y', y);
      if (x === d.x && y === d.y) return;
      f.xy = [x, y];
      try { await pide('combate_hacer', { ident: S.mid, que: 'sitio', fila: f.id, n: [x, y] }); if (f.t === 'h' && m.niebla && m.sigue) await repintaMapa(); } catch (er) { aviso(er.message, true); }
    };
    e.onpointerdown = ev => { if (ev.button) return; const [x, y] = va(); de = { x, y, px: ev.clientX, py: ev.clientY }; e.setPointerCapture(ev.pointerId); };
    e.onpointermove = ev => {
      if (!de) return;
      const c = t.clientWidth / m.cols, dx = (ev.clientX - de.px) / c, dy = (ev.clientY - de.py) / c;
      if (!de.mueve && Math.hypot(dx, dy) * c < 7) return;
      de.mueve = true; e.classList.add('coge');
      const x = Math.max(0, Math.min(m.cols - n, de.x + dx)), y = Math.max(0, Math.min(m.filas - n, de.y + dy));
      e.style.setProperty('--x', x); e.style.setProperty('--y', y);
      const pasos = Math.max(Math.abs(Math.round(x) - de.x), Math.abs(Math.round(y) - de.y)), anda = parseFloat((f.vel || '').replace(',', '.')) || 0, l = linea.firstElementChild;
      linea.removeAttribute('hidden');
      Object.entries({ x1: (de.x + n / 2) * c, y1: (de.y + n / 2) * c, x2: (Math.round(x) + n / 2) * c, y2: (Math.round(y) + n / 2) * c }).forEach(([q, v]) => l.setAttribute(q, v));
      cartel.hidden = false; cartel.textContent = metros(pasos) + (anda ? ` de ${String(anda).replace('.', ',')}` : ''); cartel.classList.toggle('lejos', anda > 0 && pasos * 1.5 > anda);
      cartel.style.left = Math.max(48, Math.min(t.clientWidth - 48, (x + n / 2) * c)) + 'px'; cartel.style.top = (y < 1.2 ? (y + n) * c + 8 : y * c - 34) + 'px';
    };
    e.onpointerup = e.onpointercancel = fin;
    e.onkeydown = ev => { const q = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (ev.key === 'Enter') { ev.preventDefault(); A.mesa_ver({ id: f.id }); } if (!q) return; ev.preventDefault(); const [x, y] = va(), a = [Math.max(0, Math.min(m.cols - n, x + q[0])), Math.max(0, Math.min(m.filas - n, y + q[1]))]; e.style.setProperty('--x', a[0]); e.style.setProperty('--y', a[1]); f.xy = a; pide('combate_hacer', { ident: S.mid, que: 'sitio', fila: f.id, n: a }); };
  });
  const aqui = $('.peon.aqui', t);
  if (aqui && (S.zoom || 1) > 1) { caja.scrollLeft = aqui.offsetLeft - caja.clientWidth / 2; caja.scrollTop = aqui.offsetTop - caja.clientHeight / 2; }
}
// Al andar se ha descubierto un trozo: se vuelve a dibujar lo que esté a la vista
async function repintaMapa() {
  S.m = await pide('mesa', { ident: S.mid });
  const e = $('.mapaza .cuerpo');
  if (e) { e.innerHTML = vistaMapa(S.m.combate, true).t; await despiertaMapa($('.mapa', e)); } else await pinta(true);
}
const mandosNiebla = k => k.mapa?.niebla && h`<div class="panel de-niebla"><div class="fichas suelta">${[['', 'Mover fichas'], ['ver', 'Descubrir'], ['tapar', 'Tapar']].map(([v, t]) => h`<button type="button" data-a="niebla_pincel" data-v="${v}" aria-pressed="${(S.pincel || '') === v ? 'true' : 'false'}">${t}</button>`)}</div><div class="fila">${boton('niebla', 'luna', 'Tapar todo', 'suave chico', { v: 'todo' })}${boton('niebla', 'heroes', k.mapa.sigue ? 'Solo lo descubro yo' : 'Que lo descubran al andar', 'suave chico', { v: 'sigue' })}${boton('niebla', 'cerrar', 'Quitar la niebla', 'suave chico', { v: 'fuera' })}</div></div>`;
const mandosMapa = () => h`<div class="fila mandos-mapa">${boton('mapa_zoom', 'bajar', 'Lejos', 'suave chico', { v: -1 })}${boton('mapa_zoom', 'subir', 'Cerca', 'suave chico', { v: 1 })}${boton('mapa_elige', 'campanas', 'Fondo', 'suave chico')}${!S.m.combate.mapa?.niebla && boton('niebla', 'luna', 'Niebla', 'suave chico', { v: 'todo' })}${boton('mapa_grande', 'buscar', 'Enseñarlo', 'suave chico')}</div>`;
const A_MAPA = {
  niebla_pincel(d) { S.pincel = d.v; return pinta(true); },
  async niebla(d) {
    const k = S.m.combate, s = sitios(k), cerca = k.filas.filter(f => f.lado === 'h').map(f => s[f.id]);
    if (d.v === 'todo' && k.mapa?.niebla && !await pregunta('¿Tapar todo el mapa?', 'Se vuelve a tapar lo que ya habían descubierto, menos lo que tienen al lado.', 'Tapar')) return;
    if (d.v === 'todo') S.pincel = 'ver';
    await cambia(despegaNiebla({ que: d.v, cerca }));
  },
  mapa_ver(d) { S.verMapa = d.v === '1'; return pinta(true); },
  mapa_zoom(d) { S.zoom = Math.max(1, Math.min(3, (S.zoom || 1) + .5 * d.v)); $$('.mapa').forEach(e => { e.style.setProperty('--z', S.zoom); e.firstElementChild.classList.toggle('cerca', S.zoom > 1.4); }); },
  async mapa_grande() { const e = capa(vistaMapa(S.m.combate, true), { titulo: 'El mapa', clase: 'alta mapaza' }); e.alCerrar = () => { if (enMesa()) pinta(true); }; await despiertaMapa($('.mapa', e)); },
  async mapa_elige() {
    const m = mapaDe(S.m.combate), hay = await local.lee('mapa-' + S.mid);
    const e = capa(h`<div class="suelos">${Object.entries(MAPAS).map(([k, t]) => h`<button type="button" data-a="mapa_pon" data-v="${k}" aria-pressed="${m.fondo === k ? 'true' : 'false'}"><i></i><b>${t}</b></button>`)}${hay && h`<button type="button" data-a="mapa_pon" data-v="mia" aria-pressed="${m.fondo === 'mia' ? 'true' : 'false'}"><i></i><b>Tu imagen</b></button>`}</div>${opcion('mapa_imagen', 'fichero', hay ? 'Cambiar tu imagen' : 'Poner una imagen tuya', 'Un mapa que tengas en el móvil. Se queda en este aparato')}${m.fondo === 'mia' && h`<div class="mas-menos cuadros"><button type="button" data-a="mapa_cuadros" data-v="-1" aria-label="Menos cuadros">−</button><b>${m.cols} cuadros de ancho</b><button type="button" data-a="mapa_cuadros" data-v="1" aria-label="Más cuadros">+</button></div><p class="nota">Ajústalo hasta que los cuadros casen con los de tu mapa.</p>`}${boton('mapa_coloca', 'azar', 'Volver a colocar a todos', 'suave')}`, { titulo: 'El fondo del mapa' });
    for (const b of $$('.suelos button', e)) { b.firstChild.style.backgroundImage = `url(${await suelo1(b.dataset.v, S.mid)})`; await new Promise(si => setTimeout(si)); }
  },
  async mapa_pon(d) {
    let n = { fondo: d.v, cols: 12, filas: 16 };
    if (d.v === 'mia') { const im = await createImageBitmap(await local.lee('mapa-' + S.mid)), cols = im.width > im.height ? 20 : 14; n = { fondo: 'mia', cols, filas: Math.max(4, Math.min(60, Math.round(cols * im.height / im.width))) }; }
    if (d.nuevo) n.nuevo = true;
    cierraTodo(); S.verMapa = true;
    await cambia(pide('combate_hacer', { ident: S.mid, que: 'mapa', n }), false);
  },
  async mapa_imagen() {
    const [f] = await eligeFichero(false, 'image/*');
    if (!f) return;
    const im = await createImageBitmap(f).catch(() => null);
    if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
    const k = Math.min(1, 2000 / Math.max(im.width, im.height)), [c, g] = lienzo(Math.round(im.width * k), Math.round(im.height * k));
    g.drawImage(im, 0, 0, c.width, c.height);
    if (!await local.pon('mapa-' + S.mid, await enBlob(c))) throw new Error('No cabe en este aparato.');
    delete SUELOS['mia' + S.mid];
    return A_MAPA.mapa_pon({ v: 'mia', nuevo: true });
  },
  async mapa_cuadros(d) { const m = mapaDe(S.m.combate), cols = Math.max(6, Math.min(40, m.cols + +d.v)); await cambia(pide('combate_hacer', { ident: S.mid, que: 'mapa', n: { fondo: 'mia', cols, filas: Math.max(4, Math.min(60, Math.round(cols * m.filas / m.cols))) } }), false); const b = $('.cuadros b'); if (b) b.textContent = `${cols} cuadros de ancho`; },
  async mapa_coloca() { cierraTodo(); await cambia(pide('combate_hacer', { ident: S.mid, que: 'colocar' })); },
  mapa_talla(d) { return trasMesa(pide('combate_hacer', { ident: S.mid, que: 'talla', fila: d.id, n: tallaDe(filaDe(d.id)) % 4 + 1 })); },
};
