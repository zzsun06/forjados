'use strict';
// Lo que se puede tocar del mapa: árboles, hierba y muebles se buscan, se golpean, se queman y se usan.
// Cómo ha quedado cada cosa va en «cosas» de la sesión, por cuadro: d golpes, r rota, q le queda de arder, b registrada, u usada.
// Lo decide el aparato de quien dirige. Ojo: este fichero se carga antes que piezas.js
window.ENTORNO = K => {
  const { J, V, jefe, mio, lleva, ficha1, datos, todas, visible, caido, lejos, celdasDe, guarda, suceso, aplica, nuevoId, entre, accion } = K;
  // nombre (con su artículo), aguante, si arde, si se registra, y para qué sirve: [lo que hace, cómo se llama el botón]
  const COSAS = {
    arbol: ['el árbol', 18, 1, 1, ['esconde', 'Trepar y esconderse']], hierba: ['la hierba', 0, 1, 1, ['esconde', 'Esconderse']], agua: ['el agua', 0, 0, 1, ['bebe', 'Beber']], casa: ['la casa', 0, 0, 0, ['llama', 'Llamar a la puerta']],
    roca: ['la roca', 30, 0, 1, ['esconde', 'Cubrirse']], tronco: ['el tronco', 14, 1, 1, ['esconde', 'Cubrirse']], seta: ['la seta', 1, 1, 0, ['prueba', 'Comérsela']], carro: ['el carro', 16, 1, 1, ['esconde', 'Meterse debajo']], valla: ['la valla', 8, 1, 0, 0], estatua: ['la estatua', 25, 0, 1, ['lee', 'Leer la inscripción']],
    pozo: ['el pozo', 30, 0, 1, ['bebe', 'Beber']], fuente: ['la fuente', 30, 0, 1, ['bebe', 'Beber']], farol: ['el farol', 6, 0, 0, ['antorcha', 'Coger la luz']], barril: ['el barril', 8, 1, 1, ['bebe', 'Echar un trago']], caja: ['la caja', 10, 1, 1, ['esconde', 'Cubrirse']], mesa: ['la mesa', 12, 1, 1, ['esconde', 'Volcarla y cubrirse']],
    chimenea: ['la chimenea', 30, 0, 1, ['calienta', 'Calentarse']], hoguera: ['la hoguera', 6, 0, 1, ['calienta', 'Calentarse']], cama: ['la cama', 12, 1, 1, ['descansa', 'Echar una cabezada']], estante: ['la estantería', 12, 1, 1, ['lee', 'Leer un libro']], alfombra: ['la alfombra', 0, 1, 1, 0], alfombra1: ['la alfombra', 0, 1, 1, 0], banco: ['el banco', 8, 1, 0, ['descansa', 'Sentarse un rato']], barra: ['la barra', 16, 1, 1, ['bebe', 'Servirse algo']],
    altar: ['el altar', 25, 0, 1, ['reza', 'Rezar']], runa: ['la runa', 0, 0, 1, ['toca', 'Tocarla']], menhir: ['el menhir', 40, 0, 0, ['toca', 'Tocarlo']], cristal: ['el cristal', 10, 0, 0, ['cristal', 'Arrancar un trozo']], caldero: ['el caldero', 14, 0, 1, ['prueba', 'Probar lo que hay']], armas: ['el armero', 8, 1, 1, ['arma', 'Coger un arma']], columna: ['la columna', 40, 0, 0, ['esconde', 'Cubrirse']], hueso: ['los huesos', 0, 0, 1, 0],
    tumba: ['la tumba', 25, 0, 1, ['lee', 'Leer la lápida']], estaca: ['la estaca', 8, 1, 0, 0], tienda: ['la tienda', 12, 1, 1, ['descansa', 'Echarse un rato']], puesto: ['el puesto', 12, 1, 1, 0], huevo: ['el huevo', 6, 1, 0, ['lee', 'Escucharlo']], telarana: ['la telaraña', 2, 1, 1, 0], trono: ['el trono', 20, 0, 1, ['trono', 'Sentarse']], cactus: ['el cactus', 10, 1, 0, ['bebe', 'Sacarle agua']],
  };
  const FRASES = ['«Quien abra la tercera puerta, que no mire atrás.»', '«Aquí yace quien se fio del posadero.»', '«El rey duerme, pero su corona no.»', '«Se busca gato negro. No acercarse.»', '«La llave está donde nadie barre.»', '«Tres veces llamó, y a la cuarta le contestaron.»', '«El dragón solo teme a las cosquillas.»', '«Lo que arde de noche se entierra de día.»', '«Debo doce monedas a la bruja. No volver sin ellas.»', '«Bajo el agua se oye mejor la verdad.»'];
  const azar1 = xs => xs[Math.floor(Math.random() * xs.length)], d1 = n => 1 + Math.floor(Math.random() * n), may = t => t[0].toUpperCase() + t.slice(1);
  const P = () => TABLEROS.plano(J.s?.fondo), clave = (x, y) => `${x},${y}`, como = (x, y) => J.s.cosas?.[clave(x, y)] || {};
  const CAMPO = ['hierba', 'bosque', 'jungla', 'seca', 'otono'];
  function que(x, y) { // qué hay en ese cuadro, o null
    const p = P(), q = p?.g0?.[y]?.[x]; if (!q || como(x, y).r) return null;
    if (q === 't') return 'arbol'; if (q === 'a') return ['rio', 'mar', 'oscura', undefined].includes(p.p.a) ? 'agua' : null; if (q === 'c') return 'casa';
    const c = p.cosas.find(z => z[2] === y && (z[1] === x || z[1] === x - 1 && /^(tienda|carro|fuente)$/.test(z[0]))); if (c) return COSAS[c[0]] ? c[0] : null;
    return q === '.' && CAMPO.includes(p.p.s) && !p.salones.some(([a, b, w, h2]) => x >= a && y >= b && x < a + w && y < b + h2) ? 'hierba' : null;
  }
  // los dos cuadros de una cosa ancha son la misma
  const ancla = (x, y) => { const c = P()?.cosas.find(z => z[2] === y && z[1] === x - 1 && /^(tienda|carro|fuente)$/.test(z[0])); return c ? [x - 1, y] : [x, y]; };
  const pone = (x, y, mas) => { J.s.cosas = { ...J.s.cosas, [clave(x, y)]: { ...como(x, y), ...mas } }; };
  let ya = '';
  function aplicaMapa() { // lo roto deja pasar. Se calcula igual en todos los aparatos
    const s = J.s, t = s.fondo + JSON.stringify(s.cosas || 0); if (t === ya || !P()) return; ya = t;
    const xs = []; for (const k in s.cosas || {}) if (s.cosas[k].r) { const [x, y] = k.split(',').map(Number); xs.push([x, y]); if (P().cosas.some(z => z[1] === x && z[2] === y && /^(tienda|carro|fuente)$/.test(z[0]))) xs.push([x + 1, y]); }
    TABLEROS.rompe(s.fondo, xs);
  }
  const cerca = f => { const xs = [], n = K.talla(f), vistas = new Set(); for (let y = f.xy[1] - 1; y <= f.xy[1] + n; y++) for (let x = f.xy[0] - 1; x <= f.xy[0] + n; x++) { const q = que(x, y), [a, b] = ancla(x, y); if (!q || vistas.has(clave(a, b)) || q === 'hierba' && (x !== f.xy[0] || y !== f.xy[1])) continue; vistas.add(clave(a, b)); xs.push([q, a, b]); } return xs; };

  // ------------------------------------------------------------ lo que pasa, en el aparato de quien dirige
  const dice = t => suceso('@habla *', '', t.slice(0, 190)).catch(e => console.error(e));
  const da = (f, o) => { if (f.t === 'h') J.s.buzon = [...J.s.buzon, { id: nuevoId(), para: f.id, que: 'da', o, c: 1 }].slice(-80); };
  function rompe(x, y, k, f) { pone(x, y, { r: 1, q: 0 }); if (f) { const n = datos(f).n, b = COSAS[k][3] && !como(x, y).b && f.t === 'h' && Math.random() < .4; if (b) suceso('@botin', V.daBotin(f, false), { p: [x, y], a: f.id }); else dice(`${n} destroza ${COSAS[k][0]}.`); } }
  function hace(f, x, y, a, n) {
    const k = que(x, y), c = COSAS[k], e = como(x, y), t = J.s.turno, yo = datos(f).n; if (!c || caido(f) || lejos(f, { xy: [x, y] }) > 1) return;
    if (t && f.t === 'h') { if (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda) return; t.toca = { ...t.toca, [f.id]: t.ronda }; }
    if (a === 'busca' && c[3]) {
      if (e.b) dice(`${yo} mira ${c[0]}, pero ya no queda nada.`);
      else { pone(x, y, { b: 1 }); if (n >= 12 && f.t === 'h') suceso('@botin', V.daBotin(f, n >= 18), { p: [x, y], a: f.id }); else if (n <= 3) { dice(`${yo} mete la mano donde no debe. ¡Ay!`); aplica(f.id, d1(4)); } else dice(`${yo} registra ${c[0]} y no encuentra nada.`); }
    } else if (a === 'golpea' && c[1]) {
      const d = (e.d || 0) + n; if (d >= c[1]) rompe(x, y, k, f); else { pone(x, y, { d }); dice(`${yo} golpea ${c[0]}. ${d > c[1] / 2 ? 'Está a punto de romperse.' : 'Aguanta.'}`); }
    } else if (a === 'quema' && c[2]) { if (e.q) return; pone(x, y, { q: k === 'hierba' ? 2 : 3 }); dice(`${yo} prende fuego: arde ${c[0]}. ¡Apartaos!`); }
    else if (a === 'usa' && c[4]) usa(f, x, y, k, c, yo);
    guarda();
  }
  function usa(f, x, y, k, c, yo) {
    const una = !como(x, y).u, cura = (n, t) => { if (!una) return dice(`${yo} lo repite, pero ya no nota nada.`); pone(x, y, { u: 1 }); dice(t); aplica(f.id, -n); };
    ({
      esconde() { V.pone(f, 'invisible', 2); dice(k === 'arbol' ? `${yo} trepa al árbol y se esconde entre las ramas.` : k === 'mesa' ? `${yo} vuelca la mesa y se cubre detrás.` : `${yo} se esconde. Cuesta más darle.`); },
      bebe() { cura(d1(4), `${yo} bebe y se siente mejor.`); }, descansa() { cura(d1(6), `${yo} descansa un momento y recupera fuerzas.`); }, calienta() { cura(d1(4), `${yo} entra en calor.`); },
      llama() { dice(azar1([`${yo} llama a la puerta. Nadie contesta.`, `${yo} llama. Una voz dice: «¡No compramos nada!».`, `${yo} llama. Una cortina se mueve y se queda quieta.`, `${yo} llama. Abren una rendija y cierran de golpe.`])); },
      lee() { dice(k === 'huevo' ? `${yo} pega la oreja. Algo se mueve ahí dentro.` : `${yo} lee: ${azar1(FRASES)}`); }, trono() { dice(`${yo} se sienta en el trono. Por un momento, todos callan.`); },
      reza() { if (!una) return dice(`${yo} reza otra vez, en silencio.`); pone(x, y, { u: 1 }); V.pone(f, 'bendecido', 3); dice(`${yo} reza y una luz suave le responde.`); },
      antorcha() { rompe(x, y, k); da(f, 'Antorcha'); dice(`${yo} se lleva la luz.`); }, cristal() { if (!una) return dice('No se puede arrancar más.'); pone(x, y, { u: 1 }); da(f, 'Fragmento de cristal'); dice(`${yo} arranca un trozo de cristal.`); },
      arma() { if (!una) return dice('El armero ya está vacío.'); pone(x, y, { u: 1 }); const o = azar1(['Espada corta', 'Lanza', 'Hacha de mano', 'Maza', 'Escudo', 'Ballesta ligera']); da(f, o); dice(`${yo} coge del armero: ${o}.`); },
      prueba() { if (k === 'seta') rompe(x, y, k); else if (!una) return dice('Ya no queda nada que probar.'); pone(x, y, { u: 1 }); const z = d1(4); if (z === 1) { dice(`${yo} lo prueba y se pone verde.`); V.pone(f, 'envenenado', 3); } else if (z === 2) { dice(`${yo} lo prueba y se queda frito.`); V.pone(f, 'dormido', 1); } else if (z === 3) { dice(`${yo} lo prueba y se vuelve casi transparente.`); V.pone(f, 'invisible', 3); } else { dice(`${yo} lo prueba. ¡Está riquísimo!`); aplica(f.id, -d1(8)); } },
      toca() { if (!una) return dice('Ya no brilla.'); pone(x, y, { u: 1 }); if (d1(2) === 1) { V.pone(f, 'bendecido', 3); dice(`${yo} la toca y siente una fuerza antigua.`); } else { dice(`${yo} la toca y salta una chispa enorme.`); aplica(f.id, d1(6)); V.pone(f, 'aturdido', 1); } },
    })[c[4][0]]?.();
  }
  function arde() { // un rato de fuego: quema a quien esté encima o pegado, se extiende y consume
    const cs = Object.entries(J.s.cosas || {}).filter(([, e]) => e.q > 0 && !e.r); if (!cs.length || !jefe()) return;
    let hay = cs.length;
    for (const [q, e] of cs) {
      const [x, y] = q.split(',').map(Number), k = que(x, y), solido = k !== 'hierba' && !/^alfombra/.test(k || '');
      for (const f of todas()) if (visible(f) && !caido(f) && lejos(f, { xy: [x, y] }) <= (solido ? 1 : 0)) aplica(f.id, d1(solido ? 4 : 6));
      for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) { const z = que(a, b), [m, n] = ancla(a, b); if (hay < 14 && z && COSAS[z][2] && !como(m, n).q && Math.random() < (z === 'hierba' ? .12 : .3)) { pone(m, n, { q: z === 'hierba' ? 2 : 3 }); hay++; } }
      pone(x, y, e.q > 1 ? { q: e.q - 1 } : { q: 0, r: 1, c: 1 });
    }
    guarda();
  }
  setInterval(() => { if (J.abierta && jefe() && J.s?.fase === 'juego' && !J.s.turno) arde(); }, 7000); // sin turnos, el fuego va con el reloj

  // ------------------------------------------------------------ cómo se ve
  function pinta() {
    const t = $('.j-tab'); if (!t) return;
    let e = $('.j-entorno', t); if (!e) { e = document.createElement('div'); e.className = 'j-entorno'; $('.j-cosas', t).after(e); }
    const html = Object.entries(J.s.cosas || {}).map(([q, c]) => { const [x, y] = q.split(',').map(Number); if (!(c.r || c.q || c.d) || !V.conocido(x, y)) return ''; const g = P()?.g0[y]?.[x], st = `style="--x:${x};--y:${y};--s:${TABLEROS.suelo(J.s.fondo)}"`; return c.r ? `<i class="roto ${g === 't' ? 'arbol' : P()?.cosas.some(z => z[1] === x && z[2] === y && /^(mesa|carro|tienda|puesto|hoguera)$/.test(z[0])) ? 'ancho' : ''} ${c.c ? 'ceniza' : ''}" ${st}></i>` : c.q ? `<i class="arde" ${st}><b>🔥</b><b>🔥</b></i>` : `<i class="grieta" ${st}></i>`; }).join('');
    if (e.dataset.ya !== html) { e.dataset.ya = html; e.innerHTML = html; }
  }
  function anima(que1, d, ev) {
    if (que1 !== '@toca') return false;
    const f = ficha1(d.i); if (!f || !Array.isArray(d.p)) return true;
    const q = K.medio({ xy: d.p }), t = { busca: 'Busca', golpea: 'Golpea', quema: 'Prende fuego', usa: 'Usa algo' }[d.a] || 'Toca algo';
    K.dadoDe(datos(f).n, ev.n || '✦', t); K.chispas(q, { quema: '#ff7a2f', busca: '#ffd479', golpea: '#d9c9a8' }[d.a] || '#9fd8ff', 12); if (d.a === 'golpea') { suena('golpe'); K.tiembla(false); } return true;
  }
  const elDe = (x, y) => { const fs = J.s.fs.filter(f => !caido(f) && (jefe() || lleva(f.id)) && lejos(f, { xy: [x, y] }) <= 1); return fs.find(f => f.id === J.elegida) || fs.find(f => f.t === 'h' && mio(f.id)) || fs.find(f => f.t === 'h'); };
  function menu(f, k, x, y) {
    const c = COSAS[k], e = como(x, y), dt = { i: f.id, x, y };
    capa(h`<p>${datos(f).n} está al lado ${('de ' + c[0]).replace(/^de el /, 'del ')}.${J.s.turno ? ' En combate, una vez por turno.' : ''}</p><div class="opciones">${c[3] && opcion('en_hace', 'buscar', 'Buscar', e.b ? 'Ya está registrado' : 'A ver si hay algo escondido', { ...dt, q: 'busca' })}${c[4] && opcion('en_hace', 'mano', c[4][1], '', { ...dt, q: 'usa' })}${c[1] > 0 && opcion('en_hace', 'espada', 'Golpear hasta romper', c[1] > 20 ? 'Es muy duro' : 'Si se rompe, se puede pasar', { ...dt, q: 'golpea' })}${c[2] && !e.q && opcion('en_hace', 'fuego', 'Quemar', 'El fuego se extiende y hace daño a quien esté al lado', { ...dt, q: 'quema' })}</div>`, { titulo: may(c[0]), clase: 'chica' });
  }
  function tocado(x, y) { // se ha tocado un cuadro del mapa. Devuelve true si era algo con lo que hacer cosas
    const k = que(x, y); if (!k || k === 'hierba' || k === 'agua' && J.modo || !V.conocido(x, y)) return false;
    const [a, b] = ancla(x, y), f = elDe(x, y); if (!f) { aviso(`Es ${COSAS[k][0]}. Acércate para usarlo.`); return true; }
    menu(f, k, a, b); return true;
  }
  const A = {
    en_mira() { const f = ficha1(J.elegida); if (!f) return; const xs = cerca(f); if (!xs.length) return aviso('No hay nada que tocar aquí al lado. Acércate a un árbol, un mueble o lo que veas.'); if (xs.length === 1) return menu(f, ...xs[0]); capa(h`<div class="opciones">${xs.map(([k, x, y]) => opcion('en_cosa', 'mano', may(COSAS[k][0].replace(/^(el|la|los) /, '')), como(x, y).q ? 'Está ardiendo' : como(x, y).d ? 'Tiene golpes' : '', { i: f.id, k, x, y }))}</div>`, { titulo: '¿Qué tocas?', clase: 'chica' }); },
    en_cosa(d) { cierraTodo(); const f = ficha1(d.i); if (f && que(+d.x, +d.y) === d.k) menu(f, d.k, +d.x, +d.y); },
    async en_hace(d) {
      const f = ficha1(d.i), t = J.s.turno, x = +d.x, y = +d.y; cierraTodo(); if (!f) return;
      if (t && f.t === 'h' && (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda)) return aviso(K.suTurno() !== f.id ? 'Espera a su turno.' : 'Este turno ya ha tocado algo.');
      const fu = f.t === 'h' ? Math.max(0, +(K.fuerza(f.id)) || 0) : 3, n = d.q === 'busca' ? tirar('1d20+' + (f.t === 'h' ? 2 : 0)).total : d.q === 'golpea' ? tirar(`1d8+${fu}`).total : 0;
      await suceso('@toca', '', { i: f.id, p: [x, y], a: d.q }, n);
    },
  };
  const cumple = (que1, d, ev, suya) => { if (que1 !== '@toca') return false; const f = ficha1(d.i); if (f && suya(d.i) && Array.isArray(d.p)) hace(f, +d.p[0], +d.p[1], d.a, entre(+ev.n || 0, 0, 40)); return true; };
  const boton1 = f => (jefe() || lleva(f.id)) && !caido(f) && cerca(f).length > 0 && accion('en_mira', 'mano', 'Interactuar');
  return { A, cumple, anima, pinta, aplicaMapa, tocado, boton: boton1, arde };
};
