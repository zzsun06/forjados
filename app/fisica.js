'use strict';
// Las físicas del tablero: empujar, lanzar, saltar, caerse, lo que rueda, se derrumba o explota, y lo que hacen el fuego,
// el frío, el rayo y el trueno con el mapa. Todo lo decide el aparato de quien dirige; los demás lo ven.
// Ojo: este fichero se carga antes que piezas.js
window.FISICA = K => {
  const { J, V, E, jefe, mio, lleva, ficha1, datos, todas, visible, caido, lejos, celdasDe, talla, guarda, suceso, aplica, nuevoId, entre, accion } = K;
  const P = () => TABLEROS.plano(J.s?.fondo), alt = ([x, y]) => TABLEROS.alto(J.s?.fondo, x, y), d1 = n => 1 + Math.floor(Math.random() * n), dados = (n, c) => Array.from({ length: n }, () => d1(c)).reduce((a, b) => a + b, 0);
  const dentro = ([x, y]) => x >= 0 && y >= 0 && x < J.s.cols && y < J.s.filas, celda = ([x, y]) => P()?.g[y]?.[x] ?? '.', signo1 = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  const centro = f => [f.xy[0] + (talla(f) - 1) / 2, f.xy[1] + (talla(f) - 1) / 2], nom = f => datos(f).n, dice = t => E.dice(t);
  const mira = (k, p, x = '') => suceso('@fis', x, { k, p }).catch(e => console.error(e));
  const agua = () => P()?.p.a || 'rio', DULCE = ['rio', 'mar', 'pantano', 'oscura', 'hielo', 'sangre'], liquida = xy => celda(xy) === 'a';
  const esHielo = xy => E.suelo(...xy)?.c === 'hielo' || P()?.p.s === 'hielo' && celda(xy) === '.';
  const quien = (cs, menos) => todas().find(y => !menos.includes(y.id) && !y.en && !(y.al > 1) && !caido(y) && visible(y) && celdasDe(y).some(c => cs.some(z => z[0] === c[0] && z[1] === c[1])));
  // cuánto pesa cada cosa: 1 se empuja fácil, 2 cuesta. «rueda» sigue sola; «lanza» se puede tirar
  const PESO = { barril: 1, caja: 1, banco: 1, mesa: 1, caldero: 1, hueso: 1, roca: 2, tronco: 2, estatua: 2, cama: 2, estante: 2, huevo: 1 }, RUEDA = ['barril', 'roca', 'tronco'], LANZA = ['barril', 'caja', 'banco', 'roca', 'farol', 'huevo', 'hueso', 'cristal', 'caldero'];
  const CAE = { arbol: 3, columna: 2, estatua: 1, menhir: 2, estante: 1, farol: 1 };

  // ------------------------------------------------------------ lo que le pasa a una criatura
  function cae(f, n) { if (n < 1) return; aplica(f.id, dados(n, 6)); if (!caido(f)) V.pone(f, 'derribado', 1); mira('golpe', f.xy); dice(`${nom(f)} cae desde lo alto.`); }
  function moja(f, antes, alto1 = 0) { // ha acabado en un cuadro de agua, lava o vacío
    const a = agua(), n = nom(f), h1 = Math.max(alto1, -alt(f.xy)) - 1; if (h1 > 0 && !['vacio', 'nube', 'lava'].includes(a)) { aplica(f.id, dados(Math.ceil(h1 / 2), 6)); dice(`${n} se pega un buen golpe contra el agua.`); } // el agua amortigua, pero no del todo
    if (a === 'vacio' || a === 'nube') {
      f.xy = antes; mira('golpe', antes);
      if (f.t !== 'h' && !f.jefe && !f.amo && d1(20) <= 10) { dice(`${n} se precipita al vacío y desaparece.`); return aplica(f.id, 9999); }
      dice(`${n} resbala al vacío y se agarra al borde por los pelos.`); aplica(f.id, dados(2, 6)); if (!caido(f)) V.pone(f, 'derribado', 1); return;
    }
    if (a === 'lava') { mira('fuego', f.xy); dice(`${n} cae en la lava.`); aplica(f.id, dados(4, 6)); if (!caido(f)) V.pone(f, 'en llamas', 3); return; }
    if (a === 'acido') { mira('agua', f.xy); dice(`${n} cae en el ácido.`); aplica(f.id, dados(2, 6)); return; }
    mira('agua', f.xy); if (f.est?.['en llamas']) V.pone(f, 'en llamas', 0); V.pone(f, 'mojado', 4); dice(a === 'hielo' ? `El hielo se rompe y ${n} cae al agua helada.` : `${n} cae al agua.`); if (a === 'hielo') aplica(f.id, d1(6));
  }
  function desliza(f, [dx, dy], n) { // sale despedido n cuadros, hasta que algo lo para. Devuelve cuántos ha recorrido
    let van = 0; if (!dx && !dy) return 0;
    for (let i = 0; i < n && i < 8 && !caido(f); i++) {
      const antes = [...f.xy], xy = [antes[0] + dx, antes[1] + dy], cs = celdasDe(f, xy), h0 = alt(antes), h1 = Math.max(...cs.map(alt)), tope = cs.find(c => !dentro(c) || '#cto'.includes(celda(c)) || V.cerrada(...c));
      if (tope || h1 - h0 > 1) {
        const k = tope && dentro(tope) && E.que(...tope); mira('golpe', antes); aplica(f.id, d1(6)); dice(`${nom(f)} choca contra ${k ? E.COSAS[k][0] : tope ? 'la pared' : 'el terraplén'}.`);
        if (k) E.dana(...tope, 4 + d1(6), f, [dx, dy]); return van;
      }
      const otro = quien(cs, [f.id]); if (otro) { mira('golpe', antes); aplica(f.id, d1(4)); aplica(otro.id, d1(4)); if (!caido(otro) && talla(otro) <= talla(f)) V.pone(otro, 'derribado', 1); dice(`${nom(f)} se estampa contra ${nom(otro)}.`); return van; }
      f.xy = xy; van++;
      if (cs.every(liquida)) { moja(f, antes); return van; }
      const baja = h0 - h1; if (baja > 1) { cae(f, baja); return van; }
      if (V.salta1(f)) return van;
      if (cs.some(c => E.arde1(...c))) V.pone(f, 'en llamas', 2);
      if (i === n - 1 && (esHielo(xy) || baja === 1 && Math.random() < .4)) n++; // en hielo o cuesta abajo, sigue
    }
    return van;
  }
  function empuja(a, b, n) { // a empuja a b. n: la tirada de a
    const ta = talla(a), tb = talla(b), pone = 1 + Math.floor(Math.random() * 20) + (tb - ta) * 4 + (b.t === 'h' ? 2 : Math.min(6, Math.round((J.m.pers[b.id]?.max || 8) / 25)));
    if (tb - ta > 1) return dice(`${nom(a)} empuja a ${nom(b)} con todas sus fuerzas. Ni se inmuta.`);
    if (n <= pone) return dice(`${nom(a)} empuja a ${nom(b)}, pero aguanta en su sitio.`);
    const ca = centro(a), cb = centro(b), d = [cb[0] - ca[0], cb[1] - ca[1]], m = Math.max(Math.abs(d[0]), Math.abs(d[1])) || 1;
    dice(`${nom(a)} empuja a ${nom(b)}.`); desliza(b, d.map(v => Math.round(v / m)), n - pone >= 8 ? 2 : 1);
  }
  const peligro = (xy, dir) => { const q = [xy[0] + dir[0], xy[1] + dir[1]]; return dentro(q) && (liquida(q) || alt(xy) - alt(q) > 1 || E.arde1(...q)); }; // para que los enemigos sepan cuándo conviene

  // ------------------------------------------------------------ lo que les pasa a las cosas
  function rueda(o, [dx, dy], n) { // una cosa suelta que se mueve. n: cuadros que le quedan
    const redonda = RUEDA.includes(o.k); let van = 0, xy = [o.x, o.y];
    for (let i = 0; i < n && i < 14; i++) {
      const q = [xy[0] + dx, xy[1] + dy], h = alt(xy) - (dentro(q) ? alt(q) : 9);
      if (!dentro(q) || '#cto'.includes(celda(q)) || V.cerrada(...q) || h < -1 || h === -1 && van > 1) { const k = dentro(q) && E.que(...q); if (van && k) E.dana(...q, 4 + van * 2, null, [dx, dy]); if (van > 1 && ['barril', 'caja'].includes(o.k)) { E.mueve(o, xy); if (o.q) return explota(...xy, o); return E.quita(o, true); } break; }
      const f = quien([q], []); if (f) { mira('golpe', q); aplica(f.id, dados(1 + Math.min(4, van), 6)); if (!caido(f) && talla(f) < 3) V.pone(f, 'derribado', 1); dice(`${E.may(E.COSAS[o.k][0])} se lleva por delante a ${nom(f)}.`); break; }
      xy = q; van++;
      if (liquida(q)) { E.quita(o, false); mira(agua() === 'lava' ? 'fuego' : 'agua', q); if (['roca', 'carro', 'estatua', 'tronco', 'caja'].includes(o.k) && !['lava', 'vacio', 'nube'].includes(agua())) { E.ponSuelo(...q, { c: 'piedra' }); dice(`${E.may(E.COSAS[o.k][0])} cae al agua y se puede pisar por encima.`); } else dice(`${E.may(E.COSAS[o.k][0])} desaparece ahí abajo.`); return van; }
      if (o.q) E.prende(...q); if (redonda && h > 0) n = Math.max(n, i + 3); else if (!redonda && h > 1) { E.mueve(o, xy); E.quita(o, true); return van; } // rueda cuesta abajo; lo que no rueda se hace trizas al caer
    }
    E.mueve(o, xy); return van;
  }
  function empujaCosa(f, x, y, n) {
    const k = E.que(x, y), p = PESO[k]; if (!p) return; const c = E.COSAS[k][0];
    if (n < (p > 1 ? 13 : 7)) return dice(`${nom(f)} empuja ${c}, pero pesa demasiado.`);
    const o = E.suelta1(x, y), d = signo1(centro(f).map(Math.round), [x, y]), van = rueda(o, d, RUEDA.includes(k) ? 3 : 1);
    if (!van) { E.mueve(o, [x, y]); dice(`${nom(f)} empuja ${c}, pero no hay sitio.`); } else dice(`${nom(f)} empuja ${c}.`);
  }
  function lanza(f, [x, y], b, n, dm) {
    const k = E.que(x, y); if (!LANZA.includes(k) || lejos(f, { xy: [x, y] }) > 1 || lejos(f, b) > 8) return; const o = E.suelta1(x, y), q = [...b.xy], ardia = o.q || k === 'farol'; E.mueve(o, q);
    if (k === 'barril' && ardia) { dice(`${nom(f)} lanza el barril en llamas.`); return explota(...q, o); }
    if (n >= (+datos(b).ca || 10)) { mira('golpe', q); dice(`${nom(f)} le tira a ${nom(b)} ${E.COSAS[k][0]}. ¡En toda la cara!`); aplica(b.id, dm); if (k === 'roca' && !caido(b)) V.pone(b, 'derribado', 1); if (ardia && !caido(b)) V.pone(b, 'en llamas', 2); } else dice(`${nom(f)} tira ${E.COSAS[k][0]} y ${nom(b)} lo esquiva.`);
    if (k === 'roca') { const libre = K.hueco(...q); E.mueve(o, libre); } else E.quita(o, true); if (ardia) E.prende(...q);
  }
  function derrumba(x, y, k, dir) { // árboles, columnas y estatuas caen hacia donde los empujan
    const n = CAE[k]; if (!n) return; const [dx, dy] = dir?.[0] || dir?.[1] ? dir.map(Math.sign) : [[1, 0], [-1, 0], [0, 1], [0, -1]][d1(4) - 1]; let largo = 0, pilla = [];
    for (let i = 1; i <= n; i++) {
      const q = [x + dx * i, y + dy * i]; if (!dentro(q) || '#c'.includes(celda(q))) break; largo = i;
      const f = quien([q], pilla); if (f) { pilla.push(f.id); aplica(f.id, dados(k === 'arbol' || k === 'columna' ? 3 : 2, 6)); if (!caido(f) && talla(f) < 3) V.pone(f, 'derribado', 1); }
      if (liquida(q) && k === 'arbol' && !['lava'].includes(agua())) E.ponSuelo(...q, { c: 'tronco' }); else if (E.que(...q) && E.que(...q) !== 'hierba') E.dana(...q, 14, null, [dx, dy]);
    }
    if (largo) E.ponCaido({ x, y, dx, dy, n: largo, k }); mira('derrumbe', [x, y]);
    dice(`${E.may(E.COSAS[k][0])} se viene abajo${pilla.length ? ` y pilla a ${pilla.map(i => nom(ficha1(i))).join(' y ')}` : ''}.`);
  }
  let cadena = 0;
  function explota(x, y, o) {
    if (o) E.quita(o, true); else E.pone(x, y, { r: 1, q: 0, c: 1 }); mira('boom', [x, y]); dice('¡BUM! El barril salta por los aires.'); cadena++;
    for (const f of todas().filter(f => visible(f) && !caido(f) && lejos(f, { xy: [x, y] }) <= 2)) { const l = lejos(f, { xy: [x, y] }); aplica(f.id, dados(l < 2 ? 2 : 1, 6)); if (caido(f) || talla(f) > 2) continue; const c = centro(f), d = signo1([x, y], c); desliza(f, d[0] || d[1] ? d : [1, 0], l < 2 ? 2 : 1); }
    for (let b = y - 2; b <= y + 2; b++) for (let a = x - 2; a <= x + 2; a++) { const k = (a !== x || b !== y) && E.que(a, b); if (!k) continue; if (k === 'barril' && cadena < 6) { E.prende(a, b, 1); continue; } if (Math.max(Math.abs(a - x), Math.abs(b - y)) < 2 && k !== 'hierba') E.dana(a, b, 12, null, signo1([x, y], [a, b])); else if (Math.random() < .35) E.prende(a, b); }
    cadena--;
  }
  function salta(f, p, n) {
    const d = Math.max(Math.abs(p[0] - f.xy[0]), Math.abs(p[1] - f.xy[1])), tope = 3, sube = alt(p) - alt(f.xy), antes = [...f.xy], t = J.s.turno; if (!d || d > tope || talla(f) > 1 || !dentro(p) || !'.:='.includes(celda(p)) || V.cerrada(...p) || sube > 2 || quien([p], [f.id])) return false;
    const pasa = Array.from({ length: d - 1 }, (_, i) => [Math.round(f.xy[0] + (p[0] - f.xy[0]) * (i + 1) / d), Math.round(f.xy[1] + (p[1] - f.xy[1]) * (i + 1) / d)]); if (pasa.some(c => '#ct'.includes(celda(c)) || V.cerrada(...c))) return false;
    if (t) { if (K.quedan(f) < d) return false; K.gasta(f, d); }
    if (n >= 5 + d * 2 + Math.max(0, sube) * 3) { f.xy = [...p]; mira('polvo', p); dice(`${nom(f)} salta y llega.`); if (sube < -1) cae(f, -sube - 1); if (E.arde1(...p)) V.pone(f, 'en llamas', 2); V.salta1(f); return true; }
    const q = pasa[0] || p, mal = pasa.find(liquida); if (mal) { f.xy = [...mal]; dice(`${nom(f)} salta… y se queda corto.`); moja(f, antes); return true; }
    if (!sube && pasa[0] && !quien([q], [f.id]) && '.:='.includes(celda(q))) f.xy = [...q]; dice(`${nom(f)} salta y se da de bruces.`); V.pone(f, 'derribado', 1); if (sube > 0) aplica(f.id, d1(4)); return true;
  }

  // ------------------------------------------------------------ los elementos y el mapa
  function elemento(e, cs, foco) {
    cs = cs.filter(dentro).slice(0, 260); const esta = f => celdasDe(f).some(c => cs.some(z => z[0] === c[0] && z[1] === c[1]));
    if (e === 'fuego') { let n = 0; for (const c of cs) { if (E.suelo(...c)?.c === 'hielo') E.ponSuelo(...c, null); const k = E.que(...c); if (k && E.COSAS[k][2] && n < 8 && Math.random() < (k === 'hierba' ? cs.length < 3 ? .5 : .12 : .75) && E.prende(...c)) n++; } if (n) dice('El fuego prende en lo que hay alrededor.'); }
    else if (e === 'frío') { let n = 0; for (const c of cs) { E.apaga(...c); if (liquida(c) && ['rio', 'mar', 'pantano', 'oscura', 'hielo'].includes(agua())) { E.ponSuelo(...c, { c: 'hielo', n: 6 }); n++; } } for (const f of todas()) if (!caido(f) && f.est?.mojado && esta(f)) { V.pone(f, 'mojado', 0); V.pone(f, 'apresado', 1); dice(`${nom(f)} estaba empapado y se queda congelado.`); } if (n) dice('El agua se hiela. Se puede cruzar, pero no durará.'); }
    else if (e === 'relámpago') { const liq = q => liquida(q) || K.efectos().mojado(q), moj = f => f.est?.mojado || celdasDe(f).some(liq), foc = todas().filter(f => !caido(f) && esta(f) && moj(f)); if (foc.length || cs.some(liq)) { const xs = todas().filter(f => visible(f) && !caido(f) && moj(f) && lejos(f, { xy: foco }) <= 5); for (const f of xs) { aplica(f.id, d1(8)); if (!caido(f)) V.pone(f, 'aturdido', 1); } if (xs.length) { mira('rayo', foco); dice(`El agua lleva la corriente hasta ${xs.map(nom).join(' y ')}.`.slice(0, 190)); } } }
    else if (e === 'trueno' || e === 'fuerza' && cs.length > 2) { for (const f of todas().filter(f => visible(f) && !caido(f) && esta(f) && talla(f) < 3)) { const d = signo1(foco, centro(f)); if (d[0] || d[1]) desliza(f, d, 2); } for (const c of cs) { const k = E.que(...c); if (k && k !== 'hierba' && E.COSAS[k][1]) E.dana(...c, ['cristal', 'farol', 'huevo'].includes(k) ? 20 : 8, null, signo1(foco, c)); } }
    else if (e === 'ácido') for (const c of cs) { const k = E.que(...c); if (k && E.COSAS[k][1] && k !== 'hierba') E.dana(...c, 12, null); }
  }
  const alEmpezar = f => { if (!f || caido(f) || f.al) return; if (celdasDe(f).every(liquida) && agua() === 'lava') { aplica(f.id, dados(3, 6)); dice(`${nom(f)} sigue en la lava.`); } if (celdasDe(f).some(c => E.arde1(...c))) V.pone(f, 'en llamas', 2); };
  function cruza(f, de) { if (f.al || !K.camino(de, f.xy).some(c => E.arde1(...c))) return; V.pone(f, 'en llamas', 2); dice(`${nom(f)} cruza el fuego y se prende.`); } // ha andado por encima de las llamas

  // ------------------------------------------------------------ lo que pide cada uno
  const gastaTurno = f => { const t = J.s.turno; if (!t || f.t !== 'h' && !f.amo) return true; if (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda) return false; t.toca = { ...t.toca, [f.id]: t.ronda }; return true; };
  function cumple(que, d, ev, suya) {
    if (!['@empuja', '@lanza', '@brinca', '@fis'].includes(que)) return false; if (que === '@fis') return true;
    const f = ficha1(d.i); if (!f || caido(f) || !suya(d.i) || V.quieto(f)) return true; const n = entre(+ev.n || 0, 0, 45);
    if (que === '@empuja') { const b = ficha1(d.a); if (b && b !== f && !caido(b) && lejos(f, b) <= 1 && gastaTurno(f)) empuja(f, b, n); }
    else if (que === '@lanza') { const b = ficha1(d.a); if (b && b !== f && Array.isArray(d.o) && gastaTurno(f)) lanza(f, d.o.map(Number), b, n, entre(+d.n || 0, 0, 30)); }
    else if (Array.isArray(d.p) && !(J.s.turno && f.t === 'h' && K.suTurno() !== f.id)) salta(f, d.p.map(Number), n);
    guarda(); return true;
  }
  function anima(que, d, ev) {
    if (que === '@fis') {
      if (!Array.isArray(d.p)) return true; const q = K.medio({ xy: d.p });
      if (d.k === 'boom') { TEATRO.impacto(K.actores().E(), q, 'fuego', '#ff8a2c', Math.random, 2.4); TEATRO.CAE.piedra(K.actores().E(), q, Math.random); K.brota('fuego', q, { mas: 2 }); K.tiembla(true); setTimeout(() => K.tiembla(true), 220); suena('golpe'); suena('pifia'); }
      else if (d.k === 'agua') { K.actores().suelto('ola', q, '#8fd8ff'); K.brota('hielo', q); suena('agua'); } else if (d.k === 'fuego') { TEATRO.impacto(K.actores().E(), q, 'fuego', '#ff7a2f', Math.random); suena('fuego'); } else if (d.k === 'rayo') { TEATRO.impacto(K.actores().E(), q, 'relampago', '#ffe45c', Math.random, 1.3); suena('trueno'); }
      else if (d.k === 'derrumbe') { K.brota('polvo', q, { mas: 3 }); TEATRO.CAE.piedra(K.actores().E(), q, Math.random); K.tiembla(true); suena('roca'); } else if (d.k === 'golpe') { K.brota('polvo', q, { mas: 2 }); K.tiembla(false); suena('golpe'); } else K.brota('polvo', q); return true;
    }
    if (!['@empuja', '@lanza', '@brinca'].includes(que)) return false; const f = ficha1(d.i); if (f) K.dadoDe(nom(f), ev.n || '✦', { '@empuja': 'Empuja', '@lanza': 'Lanza algo', '@brinca': 'Salta' }[que]); return true;
  }
  const fu = f => f.t === 'h' ? +K.fuerza(f.id) || 0 : talla(f) * 2, d20 = f => { const b = fu(f); return tirar('1d20' + (b < 0 ? b : '+' + b)).total; };
  const A = {
    fi_empuja() { const f = ficha1(J.elegida); if (!f) return; const xs = vecinos(f); if (xs.length === 1) return A.fi_empuja_ok({ id: xs[0].id }); J.modo = { que: 'empuja', id: f.id }; K.pinta1(); },
    async fi_empuja_ok(d) { const f = ficha1(J.elegida), b = ficha1(d.id); J.modo = null; if (!f || !b) return; if (lejos(f, b) > 1) return aviso('Está demasiado lejos para empujarlo.'); if (!puede(f)) return; await suceso('@empuja', '', { i: f.id, a: b.id }, d20(f)); K.pinta1(); },
    async fi_lanza_ok(m, id) { const f = ficha1(m.id), b = ficha1(id); if (!f || !b || f === b) return; if (lejos(f, b) > 8) return aviso('No llega tan lejos.'); if (!puede(f)) return; await suceso('@lanza', '', { i: f.id, a: id, o: m.o, n: tirar(m.k === 'roca' ? '2d6' : '1d8').total + Math.max(0, fu(f)) }, d20(f)); },
    fi_salta() { const f = ficha1(J.elegida); if (!f) return; J.modo = J.modo?.que === 'salta' ? null : { que: 'salta', id: f.id }; K.pinta1(); },
    async fi_salta_ok(m, p) { const f = ficha1(m.id); if (!f) return; if (K.cuerpo().arriba(f)) { if (!K.cuerpo().destinos(f).some(c => c[0] === p[0] && c[1] === p[1])) return aviso('Ahí no puede saltar. Toca un cuadro azul.'); J.modo = null; await K.cuerpo().brinca(f, p); return K.pinta1(); } if (!destinos(f).some(c => c[0] === p[0] && c[1] === p[1])) return aviso('Ahí no puede saltar. Toca un cuadro azul.'); J.modo = null; await suceso('@brinca', '', { i: f.id, p }, d20(f)); K.pinta1(); },
  };
  const puede = f => { const t = J.s.turno; if (!t || f.t !== 'h' && !f.amo) return true; if (K.suTurno() !== f.id) { aviso('Espera a su turno.'); return false; } if (t.toca?.[f.id] === t.ronda) { aviso('Este turno ya ha tocado o empujado algo.'); return false; } return true; };
  const vecinos = f => todas().filter(y => y.id !== f.id && !caido(y) && visible(y) && lejos(f, y) <= 1);
  function destinos(f) { const xs = [], [x, y] = f.xy, h = alt(f.xy); if (talla(f) > 1 || J.s.turno && K.quedan(f) < 1) return xs; const r = J.s.turno ? Math.min(3, K.quedan(f)) : 3; for (let b = y - r; b <= y + r; b++) for (let a = x - r; a <= x + r; a++) { const p = [a, b]; if (a === x && b === y || !dentro(p) || !'.:='.includes(celda(p)) || V.cerrada(a, b) || alt(p) - h > 2 || quien([p], [f.id]) || !V.conocido(a, b)) continue; const d = Math.max(Math.abs(a - x), Math.abs(b - y)); let bien = true; for (let i = 1; i < d; i++) { const c = [Math.round(x + (a - x) * i / d), Math.round(y + (b - y) * i / d)]; if ('#ct'.includes(celda(c)) || V.cerrada(...c) && !E.tumbado(...c)) bien = false; } if (bien) xs.push(p); } return xs; }
  function conviene(f) { const [x, y] = f.xy; if (talla(f) > 1 || f.al) return false; for (let b = y - 2; b <= y + 2; b++) for (let a = x - 2; a <= x + 2; a++) if (dentro([a, b]) && ('ao'.includes(celda([a, b])) || Math.abs(alt([a, b]) - alt(f.xy)) > 1)) return true; return false; } // saltar solo sale si hay algo que saltar
  const botones = f => h`${/* empujar está en «Con alguien» */ ''}${(jefe() || lleva(f.id)) && conviene(f) && accion('fi_salta', 'salto', 'Saltar', {}, J.modo?.que === 'salta' ? 'puesta' : '')}`;
  const solo = { empuja: (f, r, n) => empuja(f, r, n), peligro: (f, r) => talla(r) <= talla(f) && peligro(r.xy, signo1(centro(f).map(Math.round), r.xy)) }; // para los enemigos que juegan solos
  return { A, cumple, anima, botones, destinos, desliza, moja, derrumba, explota, empujaCosa, elemento, alEmpezar, cruza, solo, alt, PESO, LANZA, CAE };
};
