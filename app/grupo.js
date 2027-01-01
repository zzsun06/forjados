'use strict';
// Más del tablero: jefes finales, tiendas, subir de nivel en grupo y descansos. Como viva.js, recibe sus piezas en K.
window.GRUPO = K => {
  const { J, T, D, V, jefe, ficha1, datos, heroeDe, mio, guarda, suceso, lejos, nuevoId, entre, caido, extra } = K;
  const foco = () => { const f = ficha1(J.elegida); if (!f) throw new Error('Toca antes una ficha.'); return f; };
  const miHeroe = f => { const xs = J.s.fs.filter(y => y.t === 'h' && mio(y.id) && !caido(y) && lejos(y, f) <= 2); return xs.find(y => y.id === J.elegida) || xs[0]; };
  const buzon = xs => { J.s.buzon = [...J.s.buzon, ...xs.map(x => ({ id: nuevoId(), ...x }))].slice(-80); };

  // ------------------------------------------------------------ jefes finales
  // Con fases, al bajar de dos tercios se enfurece (suma 1d4 al atacar) y al bajar de un tercio llama a los suyos
  async function fases(f, antes) {
    const p = J.m.pers[f.id], c = p?.jefe;
    if (!c?.fases || p.pg <= 0) return;
    const de = x => x > 2 / 3 ? 1 : x > 1 / 3 ? 2 : 3, a = de(antes / p.max), b = de(p.pg / p.max);
    if (b <= a || b <= (c.van || 1)) return;
    c.van = b; V.pone(f, 'bendecido', 99); suceso('@fase', b === 2 ? 'Se ha enfurecido' : c.ayuda ? 'Llama a los suyos' : 'Lucha a la desesperada', { a: f.id, n: b });
    if (b === 3 && c.ayuda) {
      const x = await pide('mesa_ficha', { ident: D().mesa(J.c).camp, nombre: c.ayuda });
      for (let i = 1; i <= 2; i++) { const q = { id: nuevoId(), t: 'n', n: `${c.ayuda} ${i}`, f: c.ayuda, q: String(x.que || '').slice(0, 60), k: 'enemigo', v: 1, xy: K.hueco(f.xy[0] + (i === 1 ? -1 : 1), f.xy[1] + 1) }; J.m.pers[q.id] = { pg: x.pg, max: x.pg, ca: x.ca, vel: x.vel, at: x.ataques, ini: 0 }; J.s.fs.push(q); K.alTurno(q.id); }
    }
    guarda();
  }
  function entradaJefe(f, lema) {
    const x = datos(f), e = document.createElement('div');
    e.className = 'j-entrada'; e.style.setProperty('--c', x.c);
    e.innerHTML = h`<div class="humo"></div><figure>${foto(x.svg)}</figure><div><small>${lema || 'Jefe final'}</small><h1>${x.n}</h1></div>`.t;
    $('#juego')?.append(e); suena('combate'); suena('ruge', 0, .5); K.tiembla(true); setTimeout(() => K.tiembla(true), 700); setTimeout(() => e.remove(), 4200);
  }
  function barraJefe() {
    let e = $('.j-jefe'); const f = J.s.fs.find(y => y.jefe && !y.fuera && K.visible(y));
    if (!f) return e?.remove();
    if (!e) { e = document.createElement('div'); e.className = 'j-jefe'; e.innerHTML = '<b></b><div><i class="lenta"></i><i></i><u></u><u></u></div>'; $('#juego').append(e); }
    const x = datos(f), w = entre(x.pg / x.max * 100, 0, 100) + '%'; $('b', e).textContent = x.n; for (const i of $$('i', e)) i.style.width = w;
  }

  // ------------------------------------------------------------ tiendas
  const GENERO = {
    General: ['Antorcha: 1', 'Cuerda de cáñamo: 2', 'Raciones de viaje: 1', 'Mochila: 3', 'Farol: 6', 'Frasco de aceite: 1', 'Ganzúas: 25', 'Mapa de la zona: 15'],
    Pociones: ['Poción de curación: 50', 'Poción de curación superior: 150', 'Antídoto: 50', 'Poción de fuerza de gigante: 200', 'Poción de invisibilidad: 180', 'Frasco de ácido: 25', 'Fuego de alquimista: 50'],
    Armería: ['Daga: 2', 'Espada larga: 15', 'Hacha de guerra: 10', 'Arco largo: 50', 'Flechas: 1', 'Escudo: 10', 'Cota de malla: 75', 'Espada larga +1: 600'],
    Magia: ['Pergamino de Bola de fuego: 200', 'Varita de detección mágica: 250', 'Anillo de protección: 700', 'Capa élfica: 500', 'Gema con luz: 60', 'Bolsa de contención: 450'],
  };
  let precios; // al usarla y no al cargar: «normal» viene en un fichero posterior
  const PRECIO = () => precios ||= Object.fromEntries(Object.values(GENERO).flat().map(t => { const i = t.lastIndexOf(': '); return [normal(t.slice(0, i)), +t.slice(i + 2)]; }));
  const genero = f => J.s.tiendas?.[f.id];
  const leeGenero = t => t.split('\n').map(l => l.match(/^\s*(.+?)\s*[:=]\s*(\d+)\s*$/)).filter(Boolean).slice(0, 30).map(m => ({ n: m[1].slice(0, 80), p: entre(+m[2], 0, 99999) }));
  const vale = n => Math.max(1, Math.floor((PRECIO()[normal(n)] || 10) / 2));

  function cumple(que, d, ev, suya) {
    if (que === '@compra' && suya(d.i)) { const t = ficha1(d.t), o = t && genero(t)?.[d.k], h1 = ficha1(d.i); if (o && h1 && lejos(t, h1) <= 2 && (heroeDe(d.i)?.x.monedas || 0) >= o.p) { buzon([{ para: d.i, que: 'paga', c: o.p }, { para: d.i, que: 'da', o: o.n, c: 1 }]); suceso('@habla ' + t.id, t.n, `Aquí tienes: ${o.n}. ¡Buen viaje!`); guarda(); } return true; }
    if (que === '@vende' && suya(d.i)) { const t = ficha1(d.t), h1 = ficha1(d.i), o = heroeDe(d.i)?.x.bolsa?.find(y => y.n === d.o); if (t && genero(t) && h1 && o && lejos(t, h1) <= 2) { buzon([{ para: d.i, que: 'quita', o: o.n }, { para: d.i, que: 'da', o: '¤', c: vale(o.n) }]); guarda(); } return true; }
    return ['@jefe', '@fase', '@descansa', '@sube'].includes(que);
  }
  function anima(que, d, ev) {
    if (que === '@jefe') { const f = ficha1(d.a); if (f) entradaJefe(f, ev.x); return true; }
    if (que === '@fase') { const f = ficha1(d.a); if (f) { V.cartel(`¡Fase ${+d.n || 2}!`, `${datos(f).n}. ${ev.x}`, 'rojo'); K.chispas(K.medio(f), '#ff5a3a', 26); K.tiembla(true); } return true; }
    if (que === '@sube') { V.cartel(`¡El grupo sube al nivel ${+d.n || ''}!`, 'Toca «Subir de nivel» y elige lo tuyo', 'oro'); return true; }
    if (que === '@descansa') { const e = document.createElement('div'); e.className = 'j-descanso'; e.innerHTML = h`<div class="cielo">${Array.from({ length: 34 }, (_, i) => h`<i style="--x:${(i * 41) % 100};--y:${(i * 23) % 62};--d:${i % 9 / 4}s"></i>`)}</div><div class="fuego"></div><b>${d.l ? 'Descanso largo' : 'Descanso corto'}</b><span>${d.l ? 'Amanece. Estáis como nuevos.' : 'Recuperáis el aliento junto al fuego.'}</span>`.t; $('#juego')?.append(e); suena('cura'); setTimeout(() => e.remove(), 4300); return true; }
    return que === '@compra' || que === '@vende';
  }
  // Lo que recoge el aparato de cada jugador. Devuelve true si era de aquí
  async function recoge(b, id, e) {
    if (b.que === 'paga') { e.monedas = Math.max(0, (e.monedas || 0) - (+b.c || 0)); return true; }
    if (b.que === 'quita') { const o = e.bolsa.find(y => y.n === b.o); if (o && --o.c <= 0) e.bolsa = e.bolsa.filter(y => y !== o); return true; }
    if (b.que === 'descansa') { await pide('partida', { ident: id, que: b.n === 'largo' ? 'largo' : 'corto' }); return true; }
    return false;
  }
  const debeSubir = f => { const n = D().mesa(J.c)?.nivel || 0; return f?.t === 'h' && mio(f.id) && heroe(f.id) && heroe(f.id).nivel < n; };
  const accion = (a, i, t, d = {}, c = '') => h`<button type="button" class="j-a ${c}" data-a="${a}" ${Object.entries(d).map(([k, v]) => h`data-${k}="${v}" `)}>${ico(i)}<span>${t}</span></button>`;
  const deTodos = f => h`${debeSubir(f) && accion('pt_subeme', 'subir', 'Subir de nivel', {}, 'ya')}${f.t !== 'h' && genero(f) && !caido(f) && accion('pt_compra', 'llevar', 'Tienda', {}, 'ya')}`;
  const deMaster = f => h`${f.k === 'enemigo' && !caido(f) && accion('pt_jefe', 'master', f.jefe ? 'Es el jefe' : 'Hacer jefe', {}, f.jefe ? 'puesta' : '')}${f.t !== 'h' && !f.amo && f.k !== 'enemigo' && accion('pt_tienda', 'llevar', genero(f) ? 'Cambiar tienda' : 'Poner tienda')}`;
  const barra = () => h`${accion('pt_nivel', 'subir', 'Subir al grupo')}${accion('pt_descanso', 'fuego', 'Descansar')}`;

  function verTienda(t, h1) {
    const e = extra(h1.id);
    capa(h`<p class="j-monedas"><b>¤</b><span><b>${e.monedas || 0}</b> monedas de ${datos(h1).n}</span></p><h3>Comprar</h3><div class="j-genero">${genero(t).map((o, k) => h`<button type="button" data-a="pt_compra_ok" data-t="${t.id}" data-i="${h1.id}" data-k="${k}" ${o.p > (e.monedas || 0) && new Html('disabled')}>${dibujoCosa(o.n, 'objetos')}<b>${o.n}</b><em>${o.p} ¤</em></button>`)}</div>${e.bolsa.length > 0 && h`<h3>Vender</h3><div class="j-genero">${e.bolsa.map(o => h`<button type="button" data-a="pt_vende_ok" data-t="${t.id}" data-i="${h1.id}" data-o="${o.n}">${dibujoCosa(o.n, 'objetos')}<b>${o.n}${o.c > 1 && ` × ${o.c}`}</b><em>+${vale(o.n)} ¤</em></button>`)}</div>`}`, { titulo: `La tienda de ${t.n}`, clase: 'alta' });
  }
  const A = {
    async pt_jefe() {
      const f = foco(), c = campana(D().mesa(J.c)?.camp), fs = c ? await pide('mesa_fichas', { ident: c.id }) : [];
      if (f.jefe) { delete f.jefe; delete J.m.pers[f.id].jefe; return guarda(); }
      capa(h`<p>Todos lo ven aparecer, y su vida sale arriba en grande.</p>${campo('Su frase o su título', entrada('lema', '', 'maxlength="80" placeholder="El azote de la mina"'))}<div class="dos">${campo('Vida', elige('v', [[1, 'La suya'], [2, 'El doble'], [3, 'El triple']], 2))}${campo('Fases', elige('s', [[1, 'Con fases'], [0, 'Sin fases']], 1), 'Se enfurece y, al final, pide ayuda.')}</div>${campo('A quién llama en la última', elige('y', [['', 'A nadie'], ...fs.map(q => [q.n, q.n])], ''))}`, { titulo: `${f.n}, jefe final`, pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('pt_jefe_ok', 'espada', 'Que aparezca', '', { id: f.id })}` });
    },
    async pt_jefe_ok(d, b) { const e = b.closest('.capa'), f = ficha1(d.id), p = J.m.pers[d.id], v = +lee(e, 'v') || 1, lema = lee(e, 'lema').trim(); f.jefe = 1; p.max *= v; p.pg *= v; p.jefe = { v, fases: lee(e, 's') === '1', ayuda: lee(e, 'y'), van: 1 }; if (J.m.ocultas.includes(f)) { J.m.ocultas = J.m.ocultas.filter(y => y !== f); J.s.fs.push(f); K.alTurno(f.id); } cierraTodo(); await guarda(true); await suceso('@jefe', lema, { a: f.id }); },
    pt_tienda() { const f = foco(), g = genero(f); capa(h`<div class="fichas suelta">${Object.keys(GENERO).map(k => h`<button type="button" data-a="pt_genero" data-k="${k}">${k}</button>`)}</div>${campo('Qué vende', area('g', (g || leeGenero(GENERO.General.join('\n'))).map(o => `${o.n}: ${o.p}`).join('\n'), 9), 'Uno en cada línea, con su precio: «Antorcha: 1».')}`, { titulo: `La tienda de ${f.n}`, pie: h`${g && boton('pt_tienda_quita', 'borrar', 'Quitarla', 'suave', { id: f.id })}${boton('pt_tienda_ok', 'ok', 'Abrir la tienda', '', { id: f.id })}` }); },
    pt_genero(d, b) { $('[name=g]', b.closest('.capa')).value = GENERO[d.k].join('\n'); },
    pt_tienda_ok(d, b) { const g = leeGenero(lee(b.closest('.capa'), 'g')); if (!g.length) throw new Error('Escribe al menos una cosa con su precio.'); J.s.tiendas = { ...J.s.tiendas, [d.id]: g }; cierraTodo(); guarda(); aviso('Tienda abierta. Los jugadores se acercan, la tocan y compran.'); },
    pt_tienda_quita(d) { const t = { ...J.s.tiendas }; delete t[d.id]; J.s.tiendas = t; cierraTodo(); guarda(); },
    pt_compra() { const t = foco(), h1 = miHeroe(t); if (!h1) throw new Error('Acerca a tu héroe a la tienda.'); verTienda(t, h1); },
    async pt_compra_ok(d) { cierraTodo(); await suceso('@compra', '', { i: d.i, t: d.t, k: +d.k }); },
    async pt_vende_ok(d) { cierraTodo(); await suceso('@vende', '', { i: d.i, t: d.t, o: d.o }); },
    async pt_nivel() { const x = D().mesa(J.c), hs = T().heroes.map(y => +y.x.nivel || 1); if (!hs.length) throw new Error('Todavía no hay héroes.'); const n = Math.min(20, Math.max(x.nivel || 0, ...hs) + 1); if (Math.min(...hs) >= 20) return aviso('Ya están todos en el nivel 20, el máximo.'); if (Math.min(...hs) < (x.nivel || 0)) return aviso(`Todavía hay quien no ha subido al nivel ${x.nivel}. Le sale el botón «Subir de nivel».`); if (!await pregunta(`¿Subir a todos al nivel ${n}?`, 'A cada jugador le sale el botón «Subir de nivel» y elige lo suyo.', 'Subir')) return; const { f, M1 } = D(); await f.updateDoc(M1(J.c), { nivel: n }); await suceso('@sube', '', { n }); },
    async pt_subeme() { const f = foco(); if (debeSubir(f)) await empiezaElegir({ ident: f.id, modo: 'subir' }); },
    pt_descanso() { if (J.s.turno) throw new Error('En pleno combate no se puede descansar.'); capa(h`<div class="opciones">${opcion('pt_descanso_ok', 'fuego', 'Descanso corto', 'Una hora. Recuperan lo que vuelve con un descanso corto', { l: 0 })}${opcion('pt_descanso_ok', 'luna', 'Descanso largo', 'Toda la noche. Recuperan la vida y los hechizos', { l: 1 })}</div>`, { titulo: '¿Descansa el grupo?', clase: 'chica' }); },
    async pt_descanso_ok(d) { const l = +d.l; cierraTodo(); buzon(T().heroes.map(y => ({ para: y.id, que: 'descansa', n: l ? 'largo' : 'corto' }))); if (l) for (const f of J.s.fs) if (f.t === 'h') delete f.est; guarda(); await suceso('@descansa', '', { l }); },
  };
  return { surtido: k => leeGenero(GENERO[k].join('\n')), A, fases, cumple, anima, recoge, deTodos, deMaster, barra, pinta: barraJefe };
};
