'use strict';
// Lo que se puede tocar del mapa: árboles, hierba y muebles se buscan, se golpean, se queman y se usan.
// Cómo ha quedado cada cosa va en «cosas» de la sesión, por cuadro: d golpes, r ya no está (v: se ha movido, c: quemada), q le
// queda de arder, b registrada, u usada. Y tres listas: $s lo que se ha movido de sitio, $p suelo nuevo (hielo, puentes), $c lo caído.
// Lo decide el aparato de quien dirige. Ojo: este fichero se carga antes que piezas.js
window.ENTORNO = K => {
  const { J, V, jefe, mio, lleva, ficha1, datos, todas, visible, caido, lejos, celdasDe, guarda, suceso, aplica, nuevoId, entre, accion } = K;
  // nombre (con su artículo), aguante, si arde, si se registra, y para qué sirve: [lo que hace, cómo se llama el botón]
  const COSAS = {
    arbol: ['el árbol', 18, 1, 1, ['esconde', 'Trepar y esconderse']], hierba: ['la hierba', 0, 1, 1, ['esconde', 'Esconderse']], agua: ['el agua', 0, 0, 1, ['bebe', 'Beber']], muro: ['el muro', 55, 0, 0, 0], tumbado: ['el árbol caído', 16, 1, 0, 0], casa: ['la casa', 45, 1, 0, ['llama', 'Llamar a la puerta']],
    roca: ['la roca', 30, 0, 1, ['esconde', 'Cubrirse']], tronco: ['el tronco', 14, 1, 1, ['esconde', 'Cubrirse']], seta: ['la seta', 1, 1, 0, ['prueba', 'Comérsela']], carro: ['el carro', 16, 1, 1, ['esconde', 'Meterse debajo']], valla: ['la valla', 8, 1, 0, 0], estatua: ['la estatua', 25, 0, 1, ['lee', 'Leer la inscripción']],
    pozo: ['el pozo', 30, 0, 1, ['bebe', 'Beber']], fuente: ['la fuente', 30, 0, 1, ['bebe', 'Beber']], farol: ['el farol', 6, 0, 0, ['antorcha', 'Coger la luz']], barril: ['el barril', 8, 1, 1, ['bebe', 'Echar un trago']], caja: ['la caja', 10, 1, 1, ['esconde', 'Cubrirse']], mesa: ['la mesa', 12, 1, 1, ['esconde', 'Volcarla y cubrirse']],
    chimenea: ['la chimenea', 30, 0, 1, ['calienta', 'Calentarse']], hoguera: ['la hoguera', 6, 0, 1, ['calienta', 'Calentarse']], cama: ['la cama', 12, 1, 1, ['descansa', 'Echar una cabezada']], estante: ['la estantería', 12, 1, 1, ['lee', 'Leer un libro']], alfombra: ['la alfombra', 0, 1, 1, 0], alfombra1: ['la alfombra', 0, 1, 1, 0], banco: ['el banco', 8, 1, 0, ['descansa', 'Sentarse un rato']], barra: ['la barra', 16, 1, 1, ['bebe', 'Servirse algo']],
    yunque: ['el yunque', 60, 0, 0, ['afila', 'Afilar las armas']], altar: ['el altar', 25, 0, 1, ['reza', 'Rezar']], runa: ['la runa', 0, 0, 1, ['toca', 'Tocarla']], menhir: ['el menhir', 40, 0, 0, ['toca', 'Tocarlo']], cristal: ['el cristal', 10, 0, 0, ['cristal', 'Arrancar un trozo']], caldero: ['el caldero', 14, 0, 1, ['prueba', 'Probar lo que hay']], armas: ['el armero', 8, 1, 1, ['arma', 'Coger un arma']], columna: ['la columna', 40, 0, 0, ['esconde', 'Cubrirse']], hueso: ['los huesos', 0, 0, 1, 0],
    tumba: ['la tumba', 25, 0, 1, ['lee', 'Leer la lápida']], estaca: ['la estaca', 8, 1, 0, 0], tienda: ['la tienda', 12, 1, 1, ['descansa', 'Echarse un rato']], puesto: ['el puesto', 12, 1, 1, 0], huevo: ['el huevo', 6, 1, 0, ['lee', 'Escucharlo']], telarana: ['la telaraña', 2, 1, 1, 0], trono: ['el trono', 20, 0, 1, ['trono', 'Sentarse']], cactus: ['el cactus', 10, 1, 0, ['bebe', 'Sacarle agua']],
  };
  const FRASES = ['«Quien abra la tercera puerta, que no mire atrás.»', '«Aquí yace quien se fio del posadero.»', '«El rey duerme, pero su corona no.»', '«Se busca gato negro. No acercarse.»', '«La llave está donde nadie barre.»', '«Tres veces llamó, y a la cuarta le contestaron.»', '«El dragón solo teme a las cosquillas.»', '«Lo que arde de noche se entierra de día.»', '«Debo doce monedas a la bruja. No volver sin ellas.»', '«Bajo el agua se oye mejor la verdad.»'];
  const azar1 = xs => xs[Math.floor(Math.random() * xs.length)], d1 = n => 1 + Math.floor(Math.random() * n), may = t => t[0].toUpperCase() + t.slice(1);
  const P = () => TABLEROS.plano(J.s?.fondo), clave = (x, y) => `${x},${y}`, F = () => K.fisica(), ANCHAS = /^(tienda|carro|fuente)$/;
  const sueltas = () => J.s.cosas?.$s || [], suelta = (x, y) => sueltas().find(o => o.x === x && o.y === y), suelo = (x, y) => J.s.cosas?.$p?.[clave(x, y)], como = (x, y) => suelta(x, y) || J.s.cosas?.[clave(x, y)] || {};
  const delMapa = () => Object.entries(J.s.cosas || {}).filter(([k]) => k[0] !== '$') /* $s, $p, $c y $t son listas */.map(([k, e]) => [...k.split(',').map(Number), e]);
  const CAMPO = ['hierba', 'bosque', 'jungla', 'seca', 'otono'];
  // un árbol o una columna que ha caído corta el paso: se salta, se vuela o se rompe
  const tronco = (x, y) => (J.s?.cosas?.$c || []).find(c => { const a = x - c.x, b = y - c.y, i = Math.max(Math.abs(a), Math.abs(b)); return i > 0 && i <= c.n && a === c.dx * i && b === c.dy * i; }), tumbado = (x, y) => !!tronco(x, y) && !suelo(x, y);
  const rota = c => { const q = J.s.cosas; if (!q) return false; for (let b = c[1]; b < c[1] + c[3]; b++) for (let a = c[0]; a < c[0] + c[2]; a++) if (q[clave(a, b)]?.r && P()?.g0[b]?.[a] === 'c') return true; return false; }; // ¿le han abierto un boquete a esa casa?
  function que(x, y) { // qué hay en ese cuadro, o null
    const o = suelta(x, y); if (o) return o.k; if (tumbado(x, y)) return 'tumbado';
    const p = P(), q = p?.g0?.[y]?.[x]; if (!q || suelo(x, y) || J.s.cosas?.[clave(x, y)]?.r) return null;
    if (q === '#') return x > 0 && y > 0 && x < p.cols - 1 && y < p.filas - 1 ? 'muro' : null; if (q === 't') return 'arbol'; if (q === 'a') return ['rio', 'mar', 'oscura', undefined].includes(p.p.a) ? 'agua' : null; if (q === 'c') return 'casa';
    if (V.bajoTecho(x, y)) return 'casa'; // desde fuera solo se ve el tejado
    const c = p.cosas.find(z => z[2] === y && (z[1] === x || z[1] === x - 1 && /^(tienda|carro|fuente)$/.test(z[0]))); if (c) return COSAS[c[0]] ? c[0] : null;
    return q === '.' && CAMPO.includes(p.p.s) && !V.casaDe(x, y) && !p.puertas.some(z => z[0][0] === x && z[0][1] === y) && !p.salones.some(([a, b, w, h2]) => x >= a && y >= b && x < a + w && y < b + h2) ? 'hierba' : null;
  }
  // los dos cuadros de una cosa ancha son la misma
  const ancla = (x, y) => { const c = P()?.cosas.find(z => z[2] === y && z[1] === x - 1 && /^(tienda|carro|fuente)$/.test(z[0])); return c ? [x - 1, y] : [x, y]; };
  const ancla1 = (x, y) => suelta(x, y) ? [x, y] : ancla(x, y);
  function pone(x, y, mas) { const o = suelta(x, y); J.s.cosas = { ...J.s.cosas, ...(o ? { $s: mas.r ? sueltas().filter(y1 => y1 !== o) : sueltas().map(y1 => y1 === o ? { ...o, ...mas } : y1) } : { [clave(x, y)]: { ...como(x, y), ...mas } }) }; aplicaMapa(); }
  let ya = '';
  function aplicaMapa() { // lo roto deja pasar y lo movido estorba en otro sitio. Se calcula igual en todos los aparatos
    const s = J.s, t = s.fondo + JSON.stringify(s.cosas || 0); if (t === ya || !P()) return; ya = t;
    const xs = []; for (const [x, y, e] of delMapa()) if (e.r) { xs.push([x, y]); if (P().cosas.some(z => z[1] === x && z[2] === y && ANCHAS.test(z[0]))) xs.push([x + 1, y]); }
    TABLEROS.rompe(s.fondo, xs, [...Object.entries(s.cosas?.$p || {}).map(([k]) => [...k.split(',').map(Number), '=']), ...sueltas().map(o => [o.x, o.y, 'o'])]);
  }
  // ------------------------------------------------------------ para las físicas
  function suelta1(x, y) { const o = suelta(x, y); if (o) return o; const k = que(x, y), { d, q, b, u } = como(x, y), n = { id: nuevoId(), k, x, y, d, q, b, u }; J.s.cosas = { ...J.s.cosas, [clave(x, y)]: { r: 1, v: 1 }, $s: [...sueltas(), n].slice(-40) }; aplicaMapa(); return n; }
  const mueve = (o, [x, y]) => { const n = { ...o, x, y }; J.s.cosas = { ...J.s.cosas, $s: sueltas().map(y1 => y1.id === o.id ? n : y1) }; o.x = x; o.y = y; aplicaMapa(); };
  const quita = (o, trizas) => { J.s.cosas = { ...J.s.cosas, $s: sueltas().filter(y => y.id !== o.id) }; aplicaMapa(); if (trizas) suceso('@fis', '', { k: 'golpe', p: [o.x, o.y] }); };
  const ponSuelo = (x, y, v) => { const q = { ...J.s.cosas?.$p }; if (v) q[clave(x, y)] = v; else delete q[clave(x, y)]; J.s.cosas = { ...J.s.cosas, $p: q }; aplicaMapa(); };
  const ponCaido = c => { J.s.cosas = { ...J.s.cosas, $c: [...(J.s.cosas?.$c || []), c].slice(-30) }; };
  const movida = (x, y) => !!suelta(x, y); // lo que hay aquí ha venido de otro sitio
  const arde1 = (x, y) => como(x, y).q > 0 && !como(x, y).r, apaga = (x, y) => { if (arde1(x, y)) pone(x, y, { q: 0 }); };
  const llueve = () => ['lluvia', 'tormenta'].includes(J.s.tiempo) && !/salas|celdas|cueva|interior|nave|canales|laberinto/.test(P()?.t || '');
  function prende(x, y, q) { const [a, b] = ancla1(x, y), k = que(a, b); if (!k || !COSAS[k][2] || arde1(a, b) || delMapa().filter(z => z[2].q > 0).length > 22) return false; pone(a, b, { q: q || (k === 'hierba' ? 2 : 3) }); return true; }
  function dana(x, y, n, f, dir) { const [a, b] = ancla1(x, y), k = que(a, b), c = COSAS[k]; if (!c?.[1]) return; const d = (como(a, b).d || 0) + n; if (d >= c[1]) rompe(a, b, k, f, dir); else pone(a, b, { d }); }
  const cerca = f => { if (f.al) return []; const xs = [], n = K.talla(f), vistas = new Set(); for (let y = f.xy[1] - 1; y <= f.xy[1] + n; y++) for (let x = f.xy[0] - 1; x <= f.xy[0] + n; x++) { const q = que(x, y), [a, b] = ancla1(x, y); if (!q || q === 'muro' || vistas.has(clave(a, b)) || q === 'hierba' && (x !== f.xy[0] || y !== f.xy[1])) continue; vistas.add(clave(a, b)); xs.push([q, a, b]); } return xs; };

  // ------------------------------------------------------------ lo que pasa, en el aparato de quien dirige
  const dice = t => suceso('@habla *', '', t.slice(0, 190)).catch(e => console.error(e));
  const da = (f, o) => { if (f.t === 'h') J.s.buzon = [...J.s.buzon, { id: nuevoId(), para: f.id, que: 'da', o, c: 1 }].slice(-80); };
  function rompe(x, y, k, f, dir) {
    if (k === 'tumbado') { const c = tronco(x, y); J.s.cosas = { ...J.s.cosas, $c: J.s.cosas.$c.filter(y1 => y1 !== c) }; pone(x, y, { d: 0, q: 0 }); suceso('@fis', '', { k: 'golpe', p: [x, y] }); return dice(`${f ? datos(f).n + ' parte' : 'Algo parte'} ${c.k === 'arbol' ? 'el árbol caído' : 'los restos'} y el paso queda libre.`); }
    if (k === 'muro' || k === 'casa') { pone(x, y, { r: 1, q: 0 }); suceso('@fis', '', { k: 'derrumbe', p: [x, y] }); return dice(k === 'casa' ? 'La pared de la casa cede. ¡Hay un boquete!' : '¡El muro se viene abajo! Ahora se puede pasar.'); }
    const h1 = como(x, y).h, b = f?.t === 'h' && COSAS[k][3] && !como(x, y).b && Math.random() < .4; pone(x, y, { r: 1, q: 0 });
    if (b) suceso('@botin', V.daBotin(f, false), { p: [x, y], a: f.id }); else if (f && !F().CAE[k]) dice(`${datos(f).n} destroza ${COSAS[k][0]}.`);
    F().derrumba(x, y, k, dir || h1 || f && [x - f.xy[0], y - f.xy[1]]);
  }
  function hace(f, x, y, a, n, h1) {
    if (a === 'golpea' && Array.isArray(h1) && F().CAE[que(x, y)]) pone(x, y, { h: h1.map(v => Math.sign(+v) || 0) }); // hacia dónde quiere que caiga
    const k = que(x, y), c = COSAS[k], e = como(x, y), t = J.s.turno, yo = datos(f).n; if (!c || caido(f) || lejos(f, { xy: [x, y] }) > 1 || V.quieto(f)) return;
    if (t && (f.t === 'h' || f.amo)) { if (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda) return; t.toca = { ...t.toca, [f.id]: t.ronda }; }
    if (a === 'busca' && c[3]) {
      if (e.b) dice(`${yo} mira ${c[0]}, pero ya no queda nada.`);
      else { pone(x, y, { b: 1 }); if (n >= 12 && f.t === 'h') suceso('@botin', V.daBotin(f, n >= 18), { p: [x, y], a: f.id }); else if (n <= 3) { dice(`${yo} mete la mano donde no debe. ¡Ay!`); aplica(f.id, d1(4)); } else dice(`${yo} registra ${c[0]} y no encuentra nada.`); }
    } else if (a === 'golpea' && c[1]) {
      const d = (e.d || 0) + n; suceso('@fis', '', { k: 'golpe', p: [x, y] }); if (d >= c[1]) rompe(x, y, k, f); else { pone(x, y, { d }); dice(`${yo} golpea ${c[0]}. ${d > c[1] / 2 ? 'Está a punto de romperse.' : 'Aguanta.'}`); }
    } else if (a === 'quema' && c[2]) { if (e.q) return; if (llueve() && k !== 'barril') dice(`${yo} intenta prender ${c[0]}, pero con esta lluvia no hay manera.`); else { prende(x, y); dice(k === 'barril' ? `${yo} prende el barril. ¡Corred, que eso explota!` : `${yo} prende fuego: arde ${c[0]}. ¡Apartaos!`); } }
    else if (a === 'baja' && k === 'pozo') pozo(f, x, y, n, yo);
    else if (a === 'empuja') F().empujaCosa(f, x, y, n);
    else if (a === 'usa' && c[4]) usa(f, x, y, k, c, yo);
    guarda();
  }
  function pozo(f, x, y, n, yo) { // se baja, se mira y, si hay túnel, puede ir todo el grupo
    const e = como(x, y), a = TABLEROS.tunel(J.s.fondo, x, y); if (n < 8) { dice(`${yo} resbala y cae al fondo del pozo.`); aplica(f.id, d1(6) + d1(6)); if (caido(f)) return; } else if (!e.tu) dice(`${yo} baja al pozo agarrándose a la cuerda.`);
    if (a && f.t === 'h') { if (!e.tu) { pone(x, y, { tu: 1 }); dice('Al fondo hay un túnel. ¡Lleva a una cueva!'); } return K.compania().tunel(a, [x, y], yo); }
    if (e.ba) return dice(`${yo} vuelve a bajar. Solo queda agua y eco.`); pone(x, y, { ba: 1 }); const v = d1(4);
    if (v < 3 && f.t === 'h') suceso('@botin', V.daBotin(f, v === 1), { p: [x, y], a: f.id }); else if (v === 3) { dice('Algo se mueve en el agua y muerde. ¡Arriba, rápido!'); aplica(f.id, d1(4)); } else dice(`${yo} grita «¿Hay alguien?». Contesta solo el eco.`);
  }
  function usa(f, x, y, k, c, yo) {
    const una = !como(x, y).u, cura = (n, t) => { if (!una) return dice(`${yo} lo repite, pero ya no nota nada.`); pone(x, y, { u: 1 }); dice(t); aplica(f.id, -n); };
    ({
      esconde() { V.pone(f, 'invisible', 2); dice(k === 'arbol' ? `${yo} trepa al árbol y se esconde entre las ramas.` : k === 'mesa' ? `${yo} vuelca la mesa y se cubre detrás.` : `${yo} se esconde. Cuesta más darle.`); },
      bebe() { cura(d1(4), `${yo} bebe y se siente mejor.`); }, descansa() { cura(d1(6), `${yo} descansa un momento y recupera fuerzas.`); }, calienta() { cura(d1(4), `${yo} entra en calor.`); },
      llama() { dice(azar1([`${yo} llama a la puerta. Nadie contesta.`, `${yo} llama. Una voz dice: «¡No compramos nada!».`, `${yo} llama. Una cortina se mueve y se queda quieta.`, `${yo} llama. Abren una rendija y cierran de golpe.`])); },
      lee() { dice(k === 'huevo' ? `${yo} pega la oreja. Algo se mueve ahí dentro.` : `${yo} lee: ${azar1(FRASES)}`); }, trono() { dice(`${yo} se sienta en el trono. Por un momento, todos callan.`); },
      afila() { if (!una) return dice(`${yo} ya tiene el filo perfecto.`); pone(x, y, { u: 1 }); V.pone(f, 'bendecido', 6); dice(`${yo} afila sus armas en el yunque. Saltan chispas.`); },
      reza() { if (!una) return dice(`${yo} reza otra vez, en silencio.`); pone(x, y, { u: 1 }); V.pone(f, 'bendecido', 3); dice(`${yo} reza y una luz suave le responde.`); },
      antorcha() { rompe(x, y, k); da(f, 'Antorcha'); dice(`${yo} se lleva la luz.`); }, cristal() { if (!una) return dice('No se puede arrancar más.'); pone(x, y, { u: 1 }); da(f, 'Fragmento de cristal'); dice(`${yo} arranca un trozo de cristal.`); },
      arma() { if (!una) return dice('El armero ya está vacío.'); pone(x, y, { u: 1 }); const o = azar1(['Espada corta', 'Lanza', 'Hacha de mano', 'Maza', 'Escudo', 'Ballesta ligera']); da(f, o); dice(`${yo} coge del armero: ${o}.`); },
      prueba() { if (k === 'seta') rompe(x, y, k); else if (!una) return dice('Ya no queda nada que probar.'); pone(x, y, { u: 1 }); const z = d1(4); if (z === 1) { dice(`${yo} lo prueba y se pone verde.`); V.pone(f, 'envenenado', 3); } else if (z === 2) { dice(`${yo} lo prueba y se queda frito.`); V.pone(f, 'dormido', 1); } else if (z === 3) { dice(`${yo} lo prueba y se vuelve casi transparente.`); V.pone(f, 'invisible', 3); } else { dice(`${yo} lo prueba. ¡Está riquísimo!`); aplica(f.id, -d1(8)); } },
      toca() { if (!una) return dice('Ya no brilla.'); pone(x, y, { u: 1 }); if (d1(2) === 1) { V.pone(f, 'bendecido', 3); dice(`${yo} la toca y siente una fuerza antigua.`); } else { dice(`${yo} la toca y salta una chispa enorme.`); aplica(f.id, d1(6)); V.pone(f, 'aturdido', 1); } },
    })[c[4][0]]?.();
  }
  function arde() { // un rato de fuego: quema a quien esté encima o pegado, se extiende y consume. El hielo se va derritiendo
    if (!jefe()) return; let hay = 0, toca = false;
    for (const [k, v] of Object.entries(J.s.cosas?.$p || {})) if (v.n) { toca = true; const [x, y] = k.split(',').map(Number); if (v.n > 1) ponSuelo(x, y, { ...v, n: v.n - 1 }); else { ponSuelo(x, y, null); for (const f of todas()) if (!caido(f) && celdasDe(f).every(([a, b]) => P()?.g[b]?.[a] === 'a') && lejos(f, { xy: [x, y] }) < 1) { V.pone(f, 'mojado', 4); dice(`El hielo cede bajo ${datos(f).n}.`); } } }
    const cs = [...delMapa(), ...sueltas().map(o => [o.x, o.y, o])].filter(c => c[2].q > 0 && !c[2].r), agua = llueve(); hay = cs.length;
    for (const [x, y] of cs) {
      if (!arde1(x, y)) continue; toca = true; const e = como(x, y), k = que(x, y), solido = k !== 'hierba' && !/^alfombra/.test(k || '');
      if (k === 'barril' && e.q < 3 && !agua) { F().explota(x, y, suelta(x, y)); continue; }
      for (const f of todas()) if (visible(f) && !caido(f) && lejos(f, { xy: [x, y] }) <= (solido ? 1 : 0)) aplica(f.id, d1(solido ? 4 : 6));
      if (!agua) for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) { const z = que(a, b); if (hay < 14 && z && COSAS[z][2] && Math.random() < (z === 'hierba' ? .12 : .3) && prende(a, b)) hay++; }
      if (agua) { pone(x, y, { q: 0 }); continue; }
      if (e.q > 1) pone(x, y, { q: e.q - 1 }); else { const o = suelta(x, y); if (o) quita(o, true); else { pone(x, y, { q: 0, r: 1, c: 1 }); if (k === 'arbol' && Math.random() < .35) F().derrumba(x, y, k); } }
    }
    if (J.s.tiempo === 'tormenta' && P()?.p.arb && Math.random() < .07) { const xs = []; P().g0.forEach((r, y) => r.forEach((q, x) => { if (q === 't' && que(x, y)) xs.push([x, y]); })); const r = azar1(xs); if (r) { toca = true; suceso('@fis', '', { k: 'rayo', p: r }); dice('Un rayo parte un árbol en dos.'); rompe(...r, 'arbol'); } }
    if (toca) guarda();
  }
  let ratos = 0;
  setInterval(() => { if (!(J.abierta && jefe() && J.s?.fase === 'juego' && !J.s.turno)) return; arde(); if (++ratos % 2) return; let hay = false; for (const f of todas()) if (Object.keys(f.est || {}).length) { V.empiezaTurno(f); hay = true; } if (hay) guarda(); }, 7000); // sin turnos, el fuego y los estados van con el reloj

  // ------------------------------------------------------------ cómo se ve
  const LUZ = /^(farol|hoguera|chimenea|cristal|trono|altar|runa|caldero)$/, parches = new Map();
  function parche(x, y, faltan, r) { // ese trozo del mapa, dibujado sin lo que ya no está
    const cerca1 = [...faltan].filter(k => { const [a, b] = k.split(',').map(Number); return Math.abs(a - x) <= r + 3 && Math.abs(b - y) <= r + 3; }).sort(), k = [J.s.fondo, x, y, ...cerca1].join('|');
    if (!parches.has(k)) { if (parches.size > 80) parches.clear(); const c = TABLEROS.dibuja(J.s.fondo, TABLEROS.escala(J.s.fondo), { ventana: [x - r, y - r, 2 * r + 2, 2 * r + 1], faltan, abiertas: true }); c.dataset.p = k; parches.set(k, c); } return parches.get(k);
  }
  const pon1 = (caja, k, nuevo) => { let e = caja.querySelector(`[data-k="${k}"]`); if (!e) { e = nuevo(); e.dataset.k = k; caja.append(e); } e.vale = true; return e; };
  function pinta() {
    const t = $('.j-tab'); if (!t) return;
    let e = $('.j-entorno', t); if (!e) { e = document.createElement('div'); e.className = 'j-entorno'; e.innerHTML = '<div></div><div></div>'; $('.j-cosas', t).before(e); ult = ''; }
    const c = J.s.cosas || {}, firma = K.volumen().puesto() + J.s.fondo + JSON.stringify(c); if (firma === ult) return; ult = firma; if (e.dataset.m !== J.s.fondo) { e.dataset.m = J.s.fondo; e.innerHTML = '<div></div><div></div>'; }
    const [abajo, arriba] = e.children; for (const x of [...abajo.children, ...arriba.children]) x.vale = false;
    const pos = (x, a, b) => { x.style.setProperty('--x', a); x.style.setProperty('--y', b); return x; }, i1 = clase => { const x = document.createElement('i'); x.className = clase; return x; };
    const ido = P() ? delMapa().filter(z => z[2].r && P().g0[z[1]]?.[z[0]] !== '.' || z[2].r && P().cosas.some(q => q[1] === z[0] && q[2] === z[1])) : [], en3d = K.volumen().puesto(), faltan = new Set([...ido.map(z => clave(z[0], z[1])), ...(en3d ? TABLEROS.altas(J.s.fondo) : [])]);
    for (const [x, y] of ido) { if (en3d && TABLEROS.altas(J.s.fondo).has(clave(x, y))) continue; /* en 3D ya no está en el suelo */ const k = P().cosas.find(q => q[1] === x && q[2] === y)?.[0], r = LUZ.test(k || '') ? 4 : 1, im = parche(x, y, faltan, r), d = pon1(abajo, `p${x},${y}`, () => i1('parche')); if (d.dataset.de !== im.dataset.p) { d.dataset.de = im.dataset.p; const z = im.cloneNode(); z.getContext('2d').drawImage(im, 0, 0); d.replaceChildren(z); } pos(d, x - r, y - r); d.style.setProperty('--w', 2 * r + 2); d.style.setProperty('--h', 2 * r + 1); }
    for (const [x, y, v] of delMapa()) if (v.r && '#c'.includes(P()?.g0[y]?.[x] || '.')) pos(pon1(arriba, `e${x},${y}`, () => i1('escombro')), x, y);
    for (const [k, v] of Object.entries(c.$p || {})) { const [x, y] = k.split(',').map(Number), d = pon1(arriba, 's' + k, () => i1('suelo1')); d.className = 'suelo1 s-' + v.c; if (v.c === 'piedra' && !d.firstChild) d.innerHTML = `<img src="${TABLEROS.pieza(J.s.fondo, 'roca')}" alt="">`; pos(d, x, y); }
    for (const [n, v] of (c.$c || []).entries()) { const d = pon1(arriba, `c${v.x},${v.y},${v.k}`, () => i1('caido1')); d.className = 'caido1 c-' + v.k; pos(d, v.x, v.y); d.style.setProperty('--n', v.n); d.style.setProperty('--g', Math.atan2(v.dy, v.dx) + 'rad'); d.style.setProperty('--f', Math.hypot(v.dx, v.dy)); if (v.k === 'arbol') d.style.setProperty('--copa', `url(${TABLEROS.pieza(J.s.fondo, 'arbol')})`); /* con las hojas de ese mapa */ }
    for (const [x, y, v] of delMapa()) { if (v.r && !v.v) pos(pon1(arriba, `r${x},${y}`, () => i1(`roto ${v.c ? 'ceniza' : ''} ${P()?.g0[y]?.[x] === 't' ? 'arbol' : ''}`)), x, y); else if (!v.r && v.d && !v.q) pos(pon1(arriba, `g${x},${y}`, () => i1('grieta')), x, y); if (v.q > 0 && !v.r) pos(pon1(arriba, `q${x},${y}`, () => { const d = i1('arde'); d.innerHTML = '<b>🔥</b><b>🔥</b>'; return d; }), x, y); }
    for (const o of c.$s || []) { const d = pon1(arriba, 'o' + o.id, () => { const d1 = i1(K.volumen().puesto() ? 'suelta en3d' : 'suelta'); d1.innerHTML = `<img src="${TABLEROS.pieza(J.s.fondo, o.k)}" alt=""><u></u>`; return d1; }), antes = d.style.getPropertyValue('--x'); if (antes !== '' && ['barril', 'roca', 'tronco'].includes(o.k)) { d.giro = (d.giro || 0) + (o.x - antes + (o.y - d.style.getPropertyValue('--y'))) * 130; d.firstChild.style.transform = `rotate(${d.giro}deg)`; } pos(d, o.x, o.y); d.lastChild.textContent = o.q > 0 ? '🔥' : ''; }
    for (const x of [...abajo.children, ...arriba.children]) if (!x.vale) x.remove();
  }
  let ult = '';
  function anima(que1, d, ev) {
    if (que1 !== '@toca') return false;
    const f = ficha1(d.i); if (!f || !Array.isArray(d.p)) return true;
    const q = K.medio({ xy: d.p }), t = { busca: 'Busca', golpea: 'Golpea', quema: 'Prende fuego', usa: 'Usa algo', empuja: 'Empuja' }[d.a] || 'Toca algo';
    K.dadoDe(datos(f).n, ev.n || '✦', t); K.chispas(q, { quema: '#ff7a2f', busca: '#ffd479', golpea: '#d9c9a8' }[d.a] || '#9fd8ff', 12); if (d.a === 'golpea') { K.volumen()?.sacude(...d.p); suena('golpe'); K.tiembla(false); } return true;
  }
  const elDe = (x, y) => { const fs = J.s.fs.filter(f => !caido(f) && (jefe() || lleva(f.id)) && lejos(f, { xy: [x, y] }) <= 1); return fs.find(f => f.id === J.elegida) || fs.find(f => f.t === 'h' && mio(f.id)) || fs.find(f => f.t === 'h'); };
  function menu(f, k, x, y) {
    const c = COSAS[k], e = como(x, y), dt = { i: f.id, x, y };
    const baja = k === 'pozo' && opcion('en_hace', 'bajar', 'Meterse en el pozo', e.tu ? 'Lleva a una cueva' : 'A ver qué hay abajo', { ...dt, q: 'baja' });
    capa(h`<p>${datos(f).n} está al lado ${('de ' + c[0]).replace(/^de el /, 'del ')}.${J.s.turno ? ' En combate, una vez por turno.' : ''}</p><div class="opciones">${baja}${!!c[3] && opcion('en_hace', 'buscar', 'Buscar', e.b ? 'Ya está registrado' : 'A ver si hay algo escondido', { ...dt, q: 'busca' })}${!!c[4] && opcion('en_hace', 'mano', c[4][1], '', { ...dt, q: 'usa' })}${F().PESO[k] && opcion('en_hace', 'empuja', 'Empujar', { barril: 'Rueda, y cuesta abajo no para', roca: 'Pesa, pero si rueda arrasa', tronco: 'Pesa, pero si rueda arrasa' }[k] || (F().PESO[k] > 1 ? 'Pesa bastante' : 'Lo apartas un cuadro'), { ...dt, q: 'empuja' })}${F().LANZA.includes(k) && opcion('en_lanza', 'salto', 'Lanzárselo a alguien', e.q && k === 'barril' ? '¡Está ardiendo! Explotará al caer' : 'Hasta 12 metros', { ...dt, k })}${F().CAE[k] > 1 && opcion('en_tala', 'espada', k === 'arbol' ? 'Talarlo hacia donde quiera' : 'Tirarla hacia donde quiera', 'Aplasta a quien pille debajo: 3d6 y al suelo', { ...dt, k })}${c[1] > 0 && opcion('en_hace', 'espada', 'Golpear hasta romper', F().CAE[k] ? 'Al romperse, cae hacia el otro lado' : c[1] > 20 ? 'Es muy duro' : 'Si se rompe, se puede pasar', { ...dt, q: 'golpea' })}${!!c[2] && !e.q && opcion('en_hace', 'fuego', 'Quemar', k === 'barril' ? 'Explota al poco rato y lanza a todos por los aires' : 'El fuego se extiende y hace daño a quien esté al lado', { ...dt, q: 'quema' })}</div>`, { titulo: may(c[0]), clase: 'chica' });
  }
  function tocado(x, y) { // se ha tocado un cuadro del mapa. Devuelve true si era algo con lo que hacer cosas
    const k = que(x, y); if (!k || k === 'hierba' || k === 'agua' && J.modo || !V.conocido(x, y)) return false;
    const [a, b] = ancla1(x, y), f = elDe(x, y); if (!f && k === 'muro') return false; if (!f) { aviso(`Es ${COSAS[k][0]}. Acércate para usarlo.`); return true; }
    menu(f, k, a, b); return true;
  }
  const A = {
    en_mira() { const f = ficha1(J.elegida); if (!f) return; const xs = cerca(f); if (!xs.length) return aviso('No hay nada que tocar aquí al lado. Acércate a un árbol, un mueble o lo que veas.'); if (xs.length === 1) return menu(f, ...xs[0]); capa(h`<div class="opciones">${xs.map(([k, x, y]) => opcion('en_cosa', 'mano', may(COSAS[k][0].replace(/^(el|la|los) /, '')), como(x, y).q ? 'Está ardiendo' : como(x, y).d ? 'Tiene golpes' : '', { i: f.id, k, x, y }))}</div>`, { titulo: '¿Qué tocas?', clase: 'chica' }); },
    en_cosa(d) { cierraTodo(); const f = ficha1(d.i); if (f && que(+d.x, +d.y) === d.k) menu(f, d.k, +d.x, +d.y); },
    en_tala(d) { cierraTodo(); J.modo = { que: 'tala', id: d.i, o: [+d.x, +d.y], k: d.k }; K.pinta1(); },
    async en_tala_ok(m, xy) { const h1 = [xy[0] - m.o[0], xy[1] - m.o[1]], n = Math.max(Math.abs(h1[0]), Math.abs(h1[1])), f = ficha1(m.id), t = J.s.turno; if (!n || !f) return; if (t && (f.t === 'h' || f.amo) && (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda)) return aviso('Ahora no puede: es una cosa por turno, en el suyo.'); await suceso('@toca', '', { i: f.id, p: m.o, a: 'golpea', h: h1.map(v => Math.round(v / n)) }, tirar(`1d8+${Math.max(0, +K.fuerza(f.id) || 0) + 3}`).total); },
    en_lanza(d) { cierraTodo(); J.modo = { que: 'lanza', id: d.i, o: [+d.x, +d.y], k: d.k }; K.pinta1(); },
    async en_hace(d) {
      const f = ficha1(d.i), t = J.s.turno, x = +d.x, y = +d.y; cierraTodo(); if (!f) return;
      if (t && (f.t === 'h' || f.amo) && (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda)) return aviso(K.suTurno() !== f.id ? 'Espera a su turno.' : 'Este turno ya ha tocado algo.');
      const fu = f.t === 'h' ? Math.max(0, +(K.fuerza(f.id)) || 0) : 3, n = d.q === 'busca' ? tirar('1d20+' + (f.t === 'h' ? 2 : 0)).total : d.q === 'golpea' ? tirar(`1d8+${fu}`).total : d.q === 'baja' || d.q === 'empuja' ? tirar(`1d20+${fu}`).total : 0;
      await suceso('@toca', '', { i: f.id, p: [x, y], a: d.q }, n);
    },
  };
  const cumple = (que1, d, ev, suya) => { if (que1 !== '@toca') return false; const f = ficha1(d.i); if (f && suya(d.i) && Array.isArray(d.p)) hace(f, +d.p[0], +d.p[1], d.a, entre(+ev.n || 0, 0, 40), d.h); return true; };
  const boton1 = f => (jefe() || lleva(f.id)) && !caido(f) && cerca(f).length > 0 && accion('en_mira', 'mano', 'Interactuar');
  return { tumbado, rota, movida, A, cumple, anima, pinta, aplicaMapa, tocado, boton: boton1, arde, dice, may, COSAS, que, pone, suelta1, mueve, quita, suelo, ponSuelo, ponCaido, arde1, apaga, prende, dana };
};
