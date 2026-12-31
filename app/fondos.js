'use strict';
// El paisaje de cada clase: se dibuja con formas sencillas, lo de lejos detrás y lo de cerca delante, teñido con su color.

const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const baila = (i, k = 1) => (i * 73 + k * 37) % 19 / 19; // siempre el mismo «azar», para que el paisaje no cambie al repintar
const caja = (x, y, an, al) => `M${x} ${y}h${an}v${al}h${-an}z`;
const bola = (x, y, r, s = 1) => `M${x - r} ${y}a${r} ${r} 0 1 ${s} ${2 * r} 0a${r} ${r} 0 1 ${s} ${-2 * r} 0z`; // con s = 0 hace un agujero
const suelo = (y, k) => `M0 240V${y}` + veces(9, i => `L${i * 100} ${(y + baila(i, k) * 16).toFixed(1)}`) + 'V240z';
const sierra = (n, alto, k) => 'M0 240' + veces(n + 1, i => `L${(i * 800 / n).toFixed(1)} ${(240 - alto * (.35 + baila(i, k) * .65)).toFixed(1)}L${((i + .5) * 800 / n).toFixed(1)} ${(240 - alto * .3).toFixed(1)}`) + 'L800 240z';
const pino = (x, al) => `M${x} ${240 - al}l${al * .2} ${al * .38}h${-al * .09}l${al * .17} ${al * .34}h${-al * .23}V240h${-al * .1}v${-al * .28}h${-al * .23}l${al * .17} ${-al * .34}h${-al * .09}z`;
const roble = (x, al) => caja(x - al * .05, 240 - al * .6, al * .1, al * .6) + bola(x, 240 - al * .74, al * .26) + bola(x - al * .22, 240 - al * .58, al * .18) + bola(x + al * .22, 240 - al * .6, al * .19);
const seco = (x, al) => `M${x - 5} 240L${x - 2} ${240 - al * .55}L${x - al * .3} ${240 - al * .86}L${x} ${240 - al * .68}L${x + al * .06} ${240 - al}L${x + al * .08} ${240 - al * .64}L${x + al * .34} ${240 - al * .8}L${x + 6} ${240 - al * .46}L${x + 8} 240z`;
const torre = (x, an, al) => caja(x, 240 - al, an, al) + veces(4, i => caja(x - 4 + i * (an + 8) / 4, 240 - al - 13, (an + 8) / 7, 14));
const aguja = (x, an, al) => `M${x} 240V${240 - al * .62}L${x + an / 2} ${240 - al}L${x + an} ${240 - al * .62}V240z`;
const columna = (x, al) => caja(x, 240 - al, 22, al) + caja(x - 7, 240 - al - 9, 36, 10) + caja(x - 7, 230, 36, 10);
const casa = (x, an, al) => `M${x - 7} ${240 - al}L${x + an / 2} ${240 - al - an * .55}L${x + an + 7} ${240 - al}H${x + an}V240H${x}V${240 - al}z` + caja(x + an * .7, 240 - al - an * .5, 9, an * .4);
const tienda = (x, an, al) => `M${x} 240L${x + an / 2} ${240 - al}L${x + an} 240z` + `M${x + an / 2} ${240 - al}v-24l20 7l-18 7v10z`;
const rueda = (x, y, r, n = 12) => 'M' + Array.from({ length: n * 4 }, (_, i) => { const a = i * Math.PI / n / 2, q = i % 4 < 2 ? r : r * .82; return `${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join('L') + 'z' + bola(x, y, r * .42, 0);
const pagoda = (x, an) => veces(3, i => { const y = 240 - 46 * i, q = an * (1 - i * .22); return caja(x - q * .32, y - 46, q * .64, 46) + `M${x - q * .62} ${y - 34}Q${x - q * .3} ${y - 42} ${x - q * .22} ${y - 56}H${x + q * .22}Q${x + q * .3} ${y - 42} ${x + q * .62} ${y - 34}z`; }) + `M${x - 3} 100L${x} 66L${x + 3} 100z`;
const estante = (x, an, y) => caja(x, y, an, 7) + veces(Math.floor(an / 13), i => caja(x + 4 + i * 13, y - 25 - baila(i, y) * 17, 9 + baila(i, x) * 3, 25 + baila(i, y) * 17));
const cristal = (x, y, al) => `M${x} ${y}l${al * .2} ${al * .3}l${-al * .06} ${al * .6}l${-al * .14} ${al * .1}l${-al * .16} ${-al * .14}l${-al * .05} ${-al * .54}z`;
const arpon = (x, al) => caja(x, 240 - al, 5, al) + `M${x - 7} ${240 - al}L${x + 2.5} ${240 - al - 30}L${x + 12} ${240 - al}z`;
const pendon = (x, al) => caja(x, 240 - al, 5, al) + `M${x + 5} ${240 - al}h36v62l-18-13l-18 13z`;
const zarpa = (x, al, d) => d < 0 ? `M${x - 44} 240C${x - 54} ${240 - al * .3} ${x - 88} ${240 - al * .74} ${x - 34} ${240 - al}C${x - 60} ${240 - al * .6} ${x - 10} ${240 - al * .5} ${x} 240z` : `M${x} 240C${x + d * 10} ${240 - al * .5} ${x + d * 60} ${240 - al * .6} ${x + d * 34} ${240 - al}C${x + d * 88} ${240 - al * .74} ${x + d * 54} ${240 - al * .3} ${x + d * 44} 240z`;
const X = [30, 118, 205, 262, 338, 420, 470, 548, 610, 690, 760];

// clase: [lejos, cerca, luz del cielo, lo que flota]
const PAISAJES = {
  artificiero: [() => rueda(250, 150, 78, 14) + rueda(395, 190, 58, 10) + rueda(560, 130, 92, 16) + rueda(80, 180, 66), () => suelo(218, 2) + caja(214, 150, 20, 90) + caja(560, 128, 24, 112) + caja(100, 170, 18, 70) + caja(214, 176, 92, 14) + caja(680, 150, 20, 90), '', 'chispa'],
  barbaro: [() => sierra(8, 200, 3), () => sierra(13, 84, 5) + arpon(232, 120) + arpon(256, 96) + arpon(566, 112) + arpon(90, 100), '', 'nieve'],
  bardo: [() => veces(9, i => casa(i * 92, 70, 60 + baila(i, 4) * 60)), () => veces(12, i => casa(i * 72 - 20, 54, 20 + baila(i, 7) * 34)) + suelo(226, 1), 'luna', 'nota'],
  brujo: [() => veces(9, i => aguja(20 + i * 90, 34, 120 + baila(i, 6) * 100)), () => zarpa(210, 150, 1) + zarpa(600, 170, -1) + zarpa(60, 120, 1) + zarpa(770, 120, -1) + suelo(214, 4), 'ojo', 'ascua'],
  clerigo: [() => veces(7, i => columna(62 + i * 108, 178)) + caja(30, 40, 740, 14), () => veces(6, i => caja(150 - i * 24, 234 - i * -1 - (5 - i) * 7, 500 + i * 48, 8)), 'sol', 'mota'],
  druida: [() => X.map((x, i) => roble(x, 140 + baila(i, 2) * 70)).join(''), () => suelo(212, 3) + roble(215, 112) + roble(606, 126) + veces(24, i => `M${i * 34} 240l7 ${-26 - baila(i, 5) * 20}l6 ${26 + baila(i, 5) * 20}z`), '', 'hoja'],
  explorador: [() => veces(17, i => pino(i * 50, 120 + baila(i, 3) * 80)), () => veces(11, i => pino(i * 80 + 14, 60 + baila(i, 8) * 60)) + suelo(220, 6), 'luna', 'luciernaga'],
  guerrero: [() => torre(210, 62, 176) + torre(530, 62, 176) + caja(272, 110, 258, 130) + veces(9, i => caja(276 + i * 29, 97, 16, 14)) + torre(20, 58, 130) + torre(720, 58, 130) + caja(78, 150, 132, 90) + caja(592, 150, 128, 90), () => suelo(216, 2) + pendon(238, 116) + pendon(538, 124) + arpon(290, 74) + arpon(506, 78) + arpon(130, 90) + arpon(670, 92), '', 'ascua'],
  hechicero: [() => veces(9, i => cristal(40 + i * 90, 30 + baila(i, 4) * 60, 90 + baila(i, 7) * 60)), () => sierra(10, 64, 2) + cristal(226, 128, 118) + cristal(566, 112, 132) + cristal(256, 160, 84) + cristal(538, 164, 80), 'remolino', 'chispa'],
  mago: [() => [70, 126, 182, 238].map(y => estante(0, 340, y) + estante(460, 340, y)).join('') + caja(340, 20, 10, 220) + caja(450, 20, 10, 220), () => caja(170, 212, 460, 12) + caja(196, 222, 14, 20) + caja(590, 222, 14, 20) + caja(212, 176, 11, 38) + caja(228, 190, 11, 24) + estante(520, 80, 212), '', 'runa'],
  mariscal: [() => sierra(6, 110, 7) + tienda(196, 130, 130) + tienda(480, 140, 142) + tienda(20, 120, 112) + tienda(660, 120, 116), () => suelo(214, 5) + pendon(232, 140) + pendon(540, 132) + veces(9, i => arpon(20 + i * 92, 48 + baila(i, 3) * 18)), '', 'ascua'],
  mecanista: [() => veces(8, i => caja(24 + i * 100, 80 + baila(i, 5) * 70, 34, 170) + caja(18 + i * 100, 74 + baila(i, 5) * 70, 46, 10)) + rueda(400, 180, 74, 14), () => suelo(220, 3) + rueda(220, 210, 52) + rueda(592, 204, 60) + rueda(70, 214, 46) + rueda(740, 212, 48), '', 'humo'],
  meigo: [() => X.map((x, i) => seco(x, 130 + baila(i, 3) * 80)).join(''), () => suelo(218, 6) + casa(520, 74, 72) + seco(228, 128) + `M532 240l-9 0l14-34h8zM586 240L573 206h8L595 240z`, 'luna', 'luciernaga'],
  monje: [() => sierra(5, 190, 4), () => pagoda(566, 128) + pagoda(116, 108) + suelo(222, 2) + seco(238, 104), 'sol', 'petalo'],
  paladin: [() => aguja(214, 52, 210) + aguja(534, 52, 210) + `M266 240V130L400 58L534 130V240z` + aguja(70, 40, 160) + aguja(690, 40, 160), () => suelo(222, 4) + pendon(246, 100) + pendon(520, 100) + pendon(110, 84) + pendon(650, 84), 'sol', 'mota'],
  picaro: [() => veces(8, i => torre(10 + i * 104, 50, 110 + baila(i, 5) * 80)), () => veces(10, i => casa(i * 86 - 20, 74, 24 + baila(i, 3) * 44)) + suelo(230, 1), 'luna', 'humo'],
  teurgo: [() => veces(5, i => columna(196 + i * 96, 150)) + 'M170 84L400 20L630 84z' + aguja(60, 40, 150) + aguja(700, 40, 150), () => suelo(216, 3) + cristal(228, 134, 100) + cristal(570, 130, 106), 'remolino', 'runa'],
  vanguardia: [() => torre(180, 70, 170) + `M250 240V120l24 10l14-16l20 28l24-8l18 32l28 4l12 70z` + torre(560, 70, 150) + `M478 240V190l26-8l18-40l16 10l22-12V240z` + sierra(9, 70, 2), () => suelo(214, 7) + veces(14, i => `M${i * 60 - 12} 240L${i * 60 + 30} ${166 + baila(i, 2) * 22}L${i * 60 + 14} 240z`) + arpon(236, 110) + arpon(560, 118), '', 'ascua'],
};
const LUCES = {
  sol: '<circle cx="400" cy="120" r="150" opacity=".16"/><circle cx="400" cy="120" r="92" opacity=".22"/>',
  luna: '<circle cx="516" cy="62" r="62" opacity=".12"/><circle cx="516" cy="62" r="32" opacity=".6"/>',
  ojo: '<path d="M280 96Q400 0 520 96Q400 192 280 96z" opacity=".3"/><path d="M400 46q26 50 0 100q-26-50 0-100z" opacity=".8"/>',
  remolino: '<g fill="none" stroke="currentColor" stroke-width="5" opacity=".35"><ellipse cx="400" cy="110" rx="250" ry="62"/><ellipse cx="400" cy="110" rx="170" ry="96" transform="rotate(-24 400 110)"/><ellipse cx="400" cy="110" rx="96" ry="30"/></g>',
};
const FLOTAN = { nota: '♪', runa: 'ᚱᚨᛟᛞᛉ' };
const paisajeDe = clase => PAISAJES[normal(clase).replace(/[^a-z]/g, '')] || [() => sierra(7, 150, 3), () => suelo(200, 2), 'luna', 'mota'];
// El mismo paisaje como dibujo suelto, para las imágenes que se guardan
const paisajeSuelto = (clase, c) => { const [lejos, cerca, luz] = paisajeDe(clase), k = mezcla(c, '#ffffff', .6); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 240"><g fill="${k}" color="${k}">${LUCES[luz] || ''}</g><path fill="${mezcla(c, '#121212', .24)}" d="${lejos()}"/><path fill="${mezcla(c, '#0b0b0b', .07)}" d="${cerca()}"/></svg>`; };
function fondo(clase) {
  const [lejos, cerca, luz, que] = paisajeDe(clase);
  return h`<div class="paisaje" aria-hidden="true"><svg viewBox="0 0 800 240" preserveAspectRatio="xMidYMax slice"><g class="luz">${new Html(LUCES[luz] || '')}</g><path class="lejos" d="${lejos()}"/><path class="cerca" d="${cerca()}"/></svg><div class="flotan ${que}">${Array.from({ length: 14 }, (_, i) => h`<i style="left:${Math.round((i + baila(i, 3)) * 7)}%;--t:${(5 + baila(i, 5) * 6).toFixed(1)}s;--e:${(-baila(i, 9) * 11).toFixed(1)}s;--x:${Math.round(baila(i, 6) * 60 - 30)}px">${[...FLOTAN[que] || ''][i % (FLOTAN[que] || ' ').length] || ''}</i>`)}</div></div>`;
}
