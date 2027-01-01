'use strict';
// Los sonidos: no hay ficheros, se fabrican aquí mismo con ruido y notas. Así no pesan, no hacen falta permisos y van sin internet.

const SON = { c: null, efectos: true, auto: true, ve: .7, va: .5, amb: '', cola: [], nodos: [] };
const AMBIENTES = { taberna: ['Taberna', 'Fuego, voces y un laúd', 'fuego', 1.9], bosque: ['Bosque', 'Viento, pájaros y un arroyo', 'hoja', 1.7], mazmorra: ['Mazmorra', 'Gotas, ecos y algo que respira', 'puerta', .9], tormenta: ['Tormenta', 'Lluvia y truenos', 'rayo', 1.3], batalla: ['Batalla', 'Tambores de guerra', 'espada', 1.1],
  mar: ['Mar', 'Olas, gaviotas y maderas que crujen', 'viento', 1.4], ventisca: ['Ventisca', 'Viento helado y nieve', 'viento', 1.3], volcan: ['Volcán', 'Lava que burbujea', 'fuego', 1.2], noche: ['Noche', 'Grillos y un búho', 'luna', 1.5], pueblo: ['Pueblo', 'Gente, un yunque y una campana', 'campanas', 1.5] };

function abreSonido(c = new (window.AudioContext || window.webkitAudioContext)()) {
  const s = SON, n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  s.c = c; s.ruido = n;
  const tope = c.createDynamicsCompressor();
  tope.connect(c.destination);
  s.fx = c.createGain(); s.fx.gain.value = s.ve; s.fx.connect(tope);
  s.fondo = c.createGain(); s.fondo.gain.value = s.va; s.fondo.connect(tope);
  // una sala con eco para las gotas y los truenos
  s.eco = c.createDelay(1); s.eco.delayTime.value = .31;
  const vuelve = c.createGain(), oscuro = c.createBiquadFilter();
  vuelve.gain.value = .42; oscuro.type = 'lowpass'; oscuro.frequency.value = 1800;
  s.eco.connect(oscuro).connect(vuelve).connect(s.eco);
  oscuro.connect(s.fondo);
}
function conSonido() {
  if (!SON.c) abreSonido();
  if (SON.c.state === 'suspended' && !document.hidden) SON.c.resume();
  return SON.c;
}
// Un golpe de ruido filtrado: clics, chispas, truenos
function soplo(t, { f = 1000, q = 1, v = .3, dura = .1, tipo = 'bandpass', sube = .002, a = SON.fx, hasta = 0 }) {
  const c = SON.c, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain();
  s.buffer = SON.ruido; s.loop = true;
  k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); if (hasta) k.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  s.connect(k).connect(g).connect(a);
  s.start(t, Math.random() * 2); s.stop(t + dura + .02);
}
function nota(t, { f = 440, v = .2, dura = .4, tipo = 'sine', sube = .005, a = SON.fx, hasta = 0 }) {
  const c = SON.c, o = c.createOscillator(), g = c.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(g).connect(a);
  o.start(t); o.stop(t + dura + .02);
}
const campana1 = (t, f, v = .12, dura = 1.1) => { nota(t, { f, v, dura }); nota(t, { f: f * 2.01, v: v * .4, dura: dura * .6 }); nota(t, { f: f * 3.02, v: v * .16, dura: dura * .3 }); };
const parche = (t, f, v, a) => { nota(t, { f, hasta: f * .5, v, dura: .42, a }); nota(t, { f: f * 2.6, hasta: f * 1.7, v: v * .35, dura: .16, a }); soplo(t, { f: 260, v: v * .5, dura: .09, a }); };
const EFECTOS = {
  dados(t, n = 1) { for (let i = 0, x = 0; i < 6 + Math.min(n, 5); i++) { const v = .5 * .84 ** i; soplo(t + x, { f: 1300 + Math.random() * 1500, q: 2.5, v, dura: .045 }); nota(t + x, { f: 190 + Math.random() * 90, v: v * .45, dura: .05, tipo: 'triangle' }); x += .06 + i * .014 + Math.random() * .035; } },
  critico(t) { [523, 659, 784, 1047].forEach((f, i) => campana1(t + i * .09, f, .13)); },
  pifia(t) { [233, 220, 175].forEach((f, i) => nota(t + i * .2, { f, hasta: f * .93, v: .12, dura: i === 2 ? .7 : .19, tipo: 'triangle' })); },
  nivel(t) { [392, 523, 659, 784].forEach((f, i) => { nota(t + i * .13, { f, v: .1, dura: i === 3 ? 1.5 : .3, tipo: 'triangle', sube: .02 }); nota(t + i * .13, { f: f / 2, v: .08, dura: i === 3 ? 1.5 : .3, sube: .02 }); }); for (let i = 0; i < 10; i++) campana1(t + .5 + i * .07, 1047 * [1, 1.25, 1.5, 2, 2.5][i % 5], .03, .7); },
  espada(t) { soplo(t, { f: 2600, hasta: 900, v: .22, dura: .1 }); [2100, 3170, 4400].forEach((f, i) => nota(t + .05, { f: f * azar(.96, 1.04), v: .07 / (i + 1), dura: .34 - i * .07, tipo: 'triangle' })); },
  clava(t) { soplo(t, { f: 1500, hasta: 500, v: .28, dura: .07 }); nota(t, { f: 210, hasta: 90, v: .3, dura: .11 }); },
  fuego(t) { soplo(t, { f: 300, hasta: 1500, q: .7, v: .5, dura: .5, sube: .05 }); soplo(t + .1, { f: 180, tipo: 'lowpass', v: .8, dura: .7, sube: .04 }); for (let i = 0; i < 7; i++) soplo(t + .2 + i * .07, { f: azar(1500, 4000), v: .1, dura: .03 }); },
  hielo(t) { for (let i = 0; i < 8; i++) nota(t + i * .035, { f: azar(1900, 4600), v: .05, dura: azar(.15, .5), tipo: 'triangle' }); soplo(t, { f: 5200, q: .8, v: .16, dura: .45 }); },
  trueno(t) { soplo(t, { f: 4200, hasta: 300, q: .5, v: .6, dura: .2 }); soplo(t + .06, { f: 420, hasta: 60, tipo: 'lowpass', v: 1, dura: 1.3, sube: .02 }); },
  sombra(t) { nota(t, { f: 196, hasta: 92, v: .14, dura: .9, tipo: 'sawtooth', sube: .1 }); soplo(t, { f: 500, hasta: 140, q: 3, v: .3, dura: .9, sube: .2 }); },
  magia(t) { [740, 988, 1319, 1760].forEach((f, i) => nota(t + i * .045, { f, hasta: f * 1.3, v: .05, dura: .3 })); soplo(t, { f: 2600, q: 1.5, v: .1, dura: .3 }); },
  ruge(t) { nota(t, { f: 92, hasta: 44, v: .4, dura: 1.3, tipo: 'sawtooth', sube: .12 }); nota(t, { f: 97, hasta: 49, v: .3, dura: 1.2, tipo: 'square', sube: .15 }); soplo(t, { f: 380, hasta: 120, q: 1.2, v: .8, dura: 1.3, sube: .1 }); },
  paso(t) { soplo(t, { f: azar(240, 420), q: 1.2, v: .1, dura: .05 }); },
  latido(t) { for (let i = 0; i < 3; i++) for (const x of [0, .19]) nota(t + i * .85 + x, { f: 62, hasta: 38, v: x ? .3 : .42, dura: .16 }); },
  elige(t) { nota(t, { f: 520, hasta: 780, v: .07, dura: .08, tipo: 'triangle' }); soplo(t, { f: 1800, v: .06, dura: .04 }); },
  golpe(t) { nota(t, { f: 150, hasta: 55, v: .5, dura: .2 }); soplo(t, { f: 700, v: .35, dura: .08 }); },
  cura(t) { [659, 880, 1109].forEach((f, i) => campana1(t + i * .1, f, .07, .9)); },
  muerde(t) { soplo(t, { f: 900, v: .4, dura: .05 }); nota(t + .02, { f: 130, hasta: 60, v: .4, dura: .12, tipo: 'square' }); soplo(t + .06, { f: 2400, v: .2, dura: .04 }); },
  zarpa(t) { for (let i = 0; i < 3; i++) soplo(t + i * .035, { f: 3200, hasta: 1100, v: .24, dura: .11 }); },
  latigo(t) { soplo(t, { f: 500, hasta: 3800, v: .14, dura: .2, sube: .12 }); soplo(t + .2, { f: 5200, q: .6, v: .6, dura: .05 }); },
  roca(t) { nota(t, { f: 110, hasta: 38, v: .6, dura: .3 }); soplo(t, { f: 420, hasta: 120, tipo: 'lowpass', v: .8, dura: .35 }); for (let i = 0; i < 5; i++) soplo(t + .1 + i * .06, { f: azar(500, 1300), v: .16, dura: .04 }); },
  disparo(t) { soplo(t, { f: 2600, hasta: 200, q: .4, v: .9, dura: .16 }); nota(t, { f: 180, hasta: 40, v: .5, dura: .18 }); },
  arco(t) { nota(t, { f: 320, hasta: 150, v: .16, dura: .13, tipo: 'triangle' }); soplo(t + .03, { f: 2800, hasta: 1300, v: .12, dura: .22, sube: .05 }); },
  burbuja(t) { for (let i = 0; i < 6; i++) nota(t + i * .06, { f: azar(220, 420), hasta: azar(600, 1100), v: .1, dura: .08 }); soplo(t, { f: 700, v: .2, dura: .2 }); },
  agua(t) { soplo(t, { f: 700, hasta: 2200, q: .5, v: .4, dura: .6, sube: .2 }); soplo(t + .25, { f: 1600, hasta: 500, v: .3, dura: .6, sube: .1 }); },
  viento(t) { soplo(t, { f: 500, hasta: 1500, q: 1.6, v: .3, dura: .6, sube: .22 }); },
  campanas(t) { [784, 988, 1175, 1568].forEach((f, i) => campana1(t + i * .08, f, .06, 1.3)); },
  cadenas(t) { for (let i = 0; i < 8; i++) nota(t + i * .045, { f: azar(1500, 3400), v: .07, dura: .09, tipo: 'square' }); nota(t + .36, { f: 160, hasta: 90, v: .25, dura: .12 }); },
  zumba(t) { for (let i = 0; i < 3; i++) nota(t + i * .1, { f: 190 + i * 23, hasta: 230 + i * 31, v: .07, dura: .7, tipo: 'sawtooth', sube: .15 }); },
  musica(t) { [523, 659, 784, 659, 1047].forEach((f, i) => nota(t + i * .11, { f, v: .1, dura: .3, tipo: 'triangle' })); },
  tictac(t) { for (let i = 0; i < 6; i++) soplo(t + i * .13, { f: i % 2 ? 2400 : 3300, q: 6, v: .3, dura: .03 }); },
  cristal(t) { soplo(t, { f: 6000, q: .6, v: .4, dura: .1 }); for (let i = 0; i < 10; i++) nota(t + .03 + i * .03, { f: azar(2400, 6200), v: .05, dura: azar(.1, .4), tipo: 'triangle' }); },
  portal(t) { nota(t, { f: 130, hasta: 620, v: .14, dura: .5, tipo: 'sawtooth', sube: .1 }); nota(t, { f: 260, hasta: 1240, v: .08, dura: .5, sube: .1 }); soplo(t + .1, { f: 900, hasta: 3000, q: 2, v: .2, dura: .5, sube: .2 }); },
  combate(t) { [0, .28, .56, .7].forEach((x, i) => parche(t + x, 95, i === 3 ? .55 : .38, SON.fx)); },
};
function suena(que, x, espera = 0) {
  if (!SON.efectos) return;
  try { const c = conSonido(); EFECTOS[que](c.currentTime + .02 + espera, x); } catch { /* sin sonido se juega igual */ }
}

// ------------------------------------------------------------ ambiente: unos ruidos de fondo que no paran y sucesos sueltos al azar
function lecho(f, tipo, v, { q = .6, vaiven = 0, ritmo = .1 } = {}) {
  const c = SON.c, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain();
  s.buffer = SON.ruido; s.loop = true; k.type = tipo; k.frequency.value = f; k.Q.value = q; g.gain.value = v;
  s.connect(k).connect(g).connect(SON.sala); s.start(0, Math.random() * 2);
  SON.nodos.push(s);
  if (vaiven) { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = ritmo; a.gain.value = v * vaiven; o.connect(a).connect(g.gain); o.start(); SON.nodos.push(o); }
}
function zumbido(f, v, ritmo = .07) {
  const c = SON.c, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), a = c.createGain();
  o.frequency.value = f; g.gain.value = v; l.frequency.value = ritmo; a.gain.value = v * .6;
  l.connect(a).connect(g.gain); o.connect(g).connect(SON.sala); o.start(); l.start();
  SON.nodos.push(o, l);
}
const cada = (de, a, hace, antes = Math.random() * a) => SON.cola.push({ t: SON.c.currentTime + .1 + antes, de, a, hace });
const azar = (a, b) => a + Math.random() * (b - a), una = xs => xs[Math.floor(Math.random() * xs.length)];
const ESCENAS = {
  taberna() {
    const a = SON.sala;
    lecho(190, 'lowpass', .35, { vaiven: .3, ritmo: .23 });
    [[330, .17], [480, .29], [640, .41]].forEach(([f, r]) => lecho(f, 'bandpass', .055, { q: 4, vaiven: .9, ritmo: r }));
    cada(.05, .5, t => soplo(t, { f: azar(1500, 4500), q: 1.5, v: azar(.03, .16), dura: azar(.01, .04), a }));
    cada(.35, 1.1, t => soplo(t, { f: azar(280, 620), q: 7, v: azar(.1, .22), dura: azar(.12, .3), sube: .05, hasta: azar(280, 620), a }));
    cada(5, 14, t => { const f = azar(2100, 2900); nota(t, { f, v: .035, dura: .3, a }); nota(t, { f: f * 1.48, v: .025, dura: .22, a }); });
    let i = 0;
    cada(.36, .36, t => { const n = [0, 2, 3, 5, 7, 9, 10, 12]; i = Math.max(0, Math.min(7, i + una([-2, -1, -1, 1, 1, 2, 0]))); if (Math.random() < .78) nota(t, { f: 293.7 * 2 ** (n[i] / 12), v: .075, dura: .85, tipo: 'triangle', a }); if (Math.random() < .25) nota(t, { f: 146.8 * una([1, 1.5]), v: .07, dura: 1.2, tipo: 'triangle', a }); }, 1);
  },
  bosque() {
    const a = SON.sala;
    lecho(420, 'lowpass', .3, { vaiven: .7, ritmo: .09 }); lecho(900, 'bandpass', .06, { vaiven: .8, ritmo: .13 }); lecho(2600, 'bandpass', .035, { q: .8, vaiven: .25, ritmo: 1.7 });
    cada(1.2, 5, t => { const f = azar(2300, 4300), v = azar(.02, .07), n = 2 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) nota(t + i * azar(.09, .13), { f: f * azar(.9, 1.1), hasta: f * azar(.75, 1.35), v, dura: .09, sube: .02, a }); });
    cada(9, 22, t => { nota(t, { f: 392, hasta: 370, v: .05, dura: .35, sube: .08, a }); nota(t + .45, { f: 330, hasta: 311, v: .05, dura: .6, sube: .1, a }); });
    cada(3, 9, t => soplo(t, { f: azar(2500, 5000), v: .03, dura: azar(.3, .9), sube: .25, a }));
  },
  mazmorra() {
    zumbido(55, .16); zumbido(82.6, .07, .11); lecho(130, 'lowpass', .4, { vaiven: .7, ritmo: .16 }); lecho(700, 'bandpass', .012, { vaiven: .9, ritmo: .05 });
    cada(.9, 4, t => { const f = azar(900, 1900); nota(t, { f, hasta: f * 1.7, v: .09, dura: .07, a: SON.sala }); nota(t, { f, hasta: f * 1.7, v: .09, dura: .07, a: SON.eco }); });
    cada(11, 26, t => { for (let i = 0; i < 6; i++) soplo(t + i * azar(.07, .15), { f: azar(3000, 5200), q: 9, v: .06, dura: .09, a: SON.eco }); });
    cada(14, 30, t => soplo(t, { f: 160, hasta: 95, q: 5, v: .32, dura: 3.2, sube: 1.3, a: SON.eco }));
  },
  tormenta() {
    lecho(1400, 'highpass', .085, { vaiven: .25, ritmo: .12 }); lecho(420, 'lowpass', .28, { vaiven: .6, ritmo: .08 });
    cada(.03, .16, t => soplo(t, { f: azar(1800, 6000), q: 3, v: azar(.02, .07), dura: .02, a: SON.sala }));
    cada(9, 24, t => { soplo(t, { f: 420, hasta: 60, tipo: 'lowpass', v: 1.1, dura: azar(2.5, 4.5), sube: azar(.02, .5), a: SON.sala }); soplo(t + .4, { f: 160, tipo: 'lowpass', v: .7, dura: 3, sube: .7, a: SON.eco }); }, 3);
  },
  batalla() {
    zumbido(73.4, .09, .2); zumbido(110, .04, .31); lecho(300, 'lowpass', .14, { vaiven: .5, ritmo: .2 });
    let i = 0;
    cada(.29, .29, t => { const g = [1, 0, .5, 0, .8, .45, 0, .5, 1, 0, .5, .4, .8, 0, .6, .6][i++ % 16]; if (g) parche(t, g > .7 ? 78 : 118, .42 * g, SON.sala); if (i % 64 === 1) [146.8, 220, 174.6].forEach((f, j) => nota(t + j * .58, { f, v: .06, dura: 1.1, tipo: 'sawtooth', sube: .15, a: SON.eco })); }, 0);
  },
};
Object.assign(ESCENAS, {
  mar() { const a = SON.sala; lecho(520, 'lowpass', .4, { vaiven: .85, ritmo: .11 }); lecho(1700, 'bandpass', .07, { vaiven: .95, ritmo: .085 }); cada(4, 12, t => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) nota(t + i * .3, { f: 1500, hasta: 1050, v: .035, dura: .24, tipo: 'sawtooth', sube: .05, a: SON.eco }); }); cada(3, 9, t => soplo(t, { f: azar(260, 420), hasta: azar(200, 520), q: 14, v: .22, dura: azar(.3, .8), sube: .12, a })); },
  ventisca() { lecho(620, 'bandpass', .22, { q: 1.6, vaiven: .85, ritmo: .13 }); lecho(980, 'bandpass', .1, { q: 5, vaiven: .95, ritmo: .21 }); lecho(260, 'lowpass', .3, { vaiven: .6, ritmo: .07 }); cada(6, 15, t => soplo(t, { f: 700, hasta: 1250, q: 9, v: .16, dura: azar(1.5, 3), sube: .8, a: SON.eco })); },
  volcan() { const a = SON.sala; zumbido(46, .22, .09); lecho(150, 'lowpass', .5, { vaiven: .6, ritmo: .17 }); cada(.25, 1.1, t => nota(t, { f: azar(70, 150), hasta: azar(160, 280), v: .12, dura: .12, a })); cada(.06, .5, t => soplo(t, { f: azar(1200, 3800), v: azar(.02, .09), dura: .03, a })); cada(10, 24, t => soplo(t, { f: 210, hasta: 50, tipo: 'lowpass', v: .9, dura: 3, sube: .5, a: SON.eco })); },
  noche() { const a = SON.sala; lecho(360, 'lowpass', .16, { vaiven: .6, ritmo: .08 }); for (const [f, d] of [[4300, .62], [4750, .83]]) cada(d, d * 1.25, t => { for (let i = 0; i < 3; i++) nota(t + i * .055, { f, v: .014, dura: .04, sube: .01, a }); }); cada(9, 22, t => { nota(t, { f: 370, hasta: 345, v: .07, dura: .4, sube: .1, a: SON.eco }); nota(t + .6, { f: 370, hasta: 330, v: .07, dura: .8, sube: .1, a: SON.eco }); }); cada(25, 60, t => nota(t, { f: 420, hasta: 590, v: .035, dura: 2, sube: .7, a: SON.eco }), 9); },
  pueblo() { const a = SON.sala; lecho(240, 'lowpass', .2, { vaiven: .3, ritmo: .2 }); [[360, .19], [520, .31]].forEach(([f, r]) => lecho(f, 'bandpass', .035, { q: 4, vaiven: .9, ritmo: r })); cada(.6, 2, t => soplo(t, { f: azar(300, 620), q: 7, v: azar(.05, .13), dura: azar(.12, .3), sube: .05, a })); cada(5, 13, t => { for (let i = 0; i < 3; i++) nota(t + i * .5, { f: 1850, v: .03, dura: .25, tipo: 'triangle', a: SON.eco }); }); cada(28, 60, t => { for (let i = 0; i < 3; i++) campana1(t + i * 1.5, 262, .07, 2.6); }, 8); cada(3, 9, t => { const f = azar(2300, 3600); for (let i = 0; i < 3; i++) nota(t + i * .11, { f: f * azar(.9, 1.1), v: .025, dura: .08, a }); }); },
});
function pideSucesos(hasta) { for (const s of SON.cola) while (s.t < hasta) { s.hace(s.t); s.t += azar(s.de, s.a); } }
function ambiente(que) {
  clearInterval(SON.reloj);
  if (SON.sala) { const s = SON.sala, ns = SON.nodos, t = SON.c.currentTime; s.gain.cancelScheduledValues(t); s.gain.setValueAtTime(s.gain.value, t); s.gain.linearRampToValueAtTime(0, t + .8); setTimeout(() => { ns.forEach(n => n.stop()); s.disconnect(); }, 950); }
  Object.assign(SON, { sala: null, nodos: [], cola: [], amb: que });
  document.body.classList.toggle('con-ambiente', !!que);
  if (!que) return;
  const c = conSonido(), g = SON.sala = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(AMBIENTES[que][3], c.currentTime + 1.5); g.connect(SON.fondo);
  ESCENAS[que]();
  pideSucesos(c.currentTime + 1.5);
  SON.reloj = setInterval(() => { if (c.state === 'running') pideSucesos(c.currentTime + 1.5); }, 400);
}
document.addEventListener('visibilitychange', () => { if (SON.c) document.hidden ? SON.c.suspend() : SON.c.resume(); }); // fuera de la app no suena

const guardaSonido = () => local.pon('sonido', { efectos: SON.efectos, ve: SON.ve, va: SON.va, auto: SON.auto });
async function leeSonido() { const x = await local.lee('sonido'); if (x) Object.assign(SON, { efectos: x.efectos !== false, auto: x.auto !== false, ve: x.ve ?? .7, va: x.va ?? .5 }); }
const listaAmbientes = () => Object.entries(AMBIENTES).map(([k, [t, s, i]]) => h`<button type="button" class="opcion" data-a="ambiente" data-v="${k}" aria-pressed="${SON.amb === k ? 'true' : 'false'}">${new Html(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[i] || EMBLEMAS[i]}</svg>`)}<span><b>${t}</b><small>${s}</small></span></button>`);
const A_SONIDOS = {
  sonido() {
    const e = capa(h`<h3>Ambiente</h3><div class="opciones dos-col ambientes">${listaAmbientes()}</div>${marca('auto', 'En el tablero, que cambie solo con el sitio y el combate', SON.auto)}${campo('Volumen del ambiente', h`<input type="range" name="va" min="0" max="1" step="0.05" value="${SON.va}">`)}
    <h3>Efectos</h3>${marca('efectos', 'Dados, golpes, curas y subidas de nivel', SON.efectos)}${campo('Volumen de los efectos', h`<input type="range" name="ve" min="0" max="1" step="0.05" value="${SON.ve}">`)}<p class="nota">El ambiente sigue mientras usas la app y se calla al salir de ella.</p>`, { titulo: 'Sonido' });
    $('[name=va]', e).oninput = ev => { SON.va = +ev.target.value; if (SON.c) SON.fondo.gain.value = SON.va; guardaSonido(); };
    $('[name=ve]', e).oninput = ev => { SON.ve = +ev.target.value; if (SON.c) SON.fx.gain.value = SON.ve; };
    $('[name=ve]', e).onchange = () => { guardaSonido(); suena('dados'); };
    $('[name=auto]', e).onchange = ev => { SON.auto = ev.target.checked; guardaSonido(); };
    $('[name=efectos]', e).onchange = ev => { SON.efectos = ev.target.checked; guardaSonido(); suena('dados'); };
  },
  ambiente(d, b) { ambiente(SON.amb === d.v ? '' : d.v); $$('[data-a=ambiente]', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === SON.amb ? 'true' : 'false')); },
};
