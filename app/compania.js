'use strict';
// Lo que acompaña al grupo: las mascotas, las escaleras entre mapas y la crónica de lo que ha pasado.
// Una mascota es una ficha más del tablero con «amo», el héroe que la lleva: la mueve su jugador, y sus números van en «masc»
window.COMPANIA = K => {
  const { J, T, V, jefe, mio, lleva, ficha1, datos, heroeDe, guarda, suceso, hueco, lejos, nuevoId, caido, alTurno, accion } = K;
  // nombre: dibujo de la app o emoji, vida, armadura, velocidad y ataque
  const BICHOS = { Lobo: ['lobo', 11, 12, '12 m', 'Mordisco: +4 a impactar, 1d6+2 perforante'], Perro: ['🐕', 5, 12, '12 m', 'Mordisco: +3 a impactar, 1d6+1 perforante'], Gato: ['🐈', 2, 12, '12 m', 'Arañazo: +4 a impactar, 1 cortante'], Búho: ['🦉', 1, 11, '18 m', 'Garras: +3 a impactar, 1 cortante'], Halcón: ['🦅', 1, 13, '18 m', 'Garras: +5 a impactar, 1 cortante'], Cuervo: ['cuervo', 2, 12, '15 m', 'Pico: +4 a impactar, 1 perforante'], Murciélago: ['murcielago', 1, 12, '9 m', 'Mordisco: +4 a impactar, 1 perforante'], Rata: ['rata', 1, 10, '6 m', 'Mordisco: +2 a impactar, 1 perforante'], Serpiente: ['serpiente', 5, 12, '9 m', 'Mordisco: +4 a impactar, 1d4+2 perforante'], Araña: ['arana', 11, 13, '12 m', 'Mordisco: +5 a impactar, 1d4+3 perforante'], Jabalí: ['jabali', 13, 11, '12 m', 'Colmillos: +3 a impactar, 1d6+1 cortante'], Oso: ['oso', 19, 11, '12 m', 'Garras: +5 a impactar, 1d8+3 cortante'], Caballo: ['🐎', 13, 11, '18 m', 'Pezuñas: +5 a impactar, 1d8+3 contundente'], Dragoncillo: ['dragon-verde', 10, 14, '18 m', 'Mordisco: +4 a impactar, 1d4+2 perforante'], Hada: ['hada', 10, 15, '12 m', 'Aguijón: +6 a impactar, 1d4+4 perforante'], Esqueleto: ['esqueleto', 13, 14, '9 m', 'Espada corta: +5 a impactar, 1d6+3 perforante'] };
  const TOPE = 3, deEl = id => J.s.fs.filter(f => f.amo === id && !f.dura);
  const emoji = e => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="a"><stop stop-color="#5a7a4a"/><stop offset="1" stop-color="#1d2a1a"/></radialGradient></defs><rect width="100" height="100" fill="url(#a)"/><text x="50" y="70" font-size="58" text-anchor="middle">${e}</text></svg>`);
  const cara = k => { const c = BICHOS[k]?.[0] || K.seres()[k]?.[4] || ''; return CARAS[c] || (/^\w/.test(c) ? '' : c && emoji(c)); };
  function nace(amo, k, n) { // solo en el aparato de quien dirige
    const b = BICHOS[k], h1 = ficha1(amo); if (!b || !h1 || !heroeDe(amo) || deEl(amo).length >= TOPE) return;
    const [, pg, ca, vel, at] = b, f = { id: nuevoId(), t: 'n', n: String(n || k).slice(0, 40), f: k, k: 'amigo', v: 1, sq: 1, amo, bicho: k, masc: { pg, max: pg, ca, vel, at: [at] }, xy: hueco(h1.xy[0] + 1, h1.xy[1]) };
    J.m.pers[f.id] = { pg, max: pg, ca, vel, at: [at], ini: 1 }; J.s.fs.push(f); alTurno(f.id); J.elegida = jefe() && !J.s.turno ? f.id : J.elegida;
    hecho('masc', datos(h1).n, f.n); guarda();
  }
  function seVa(id) { if (ficha1(id)?.amo) echa(id); }
  function echa(id) { const f = ficha1(id); if (!f) return; J.s.fs = J.s.fs.filter(y => y.id !== id); delete J.m.pers[id]; const t = J.s.turno; if (t) { const i = t.orden.indexOf(id); if (i >= 0) { t.orden.splice(i, 1); if (i < t.i) t.i--; if (t.i >= t.orden.length) t.i = 0; } } if (J.elegida === id) J.elegida = f.amo || ''; guarda(); }
  const huerfanas = van => { const n = J.s.fs.length; J.s.fs = J.s.fs.filter(f => !f.amo || van.has(f.amo)); return n !== J.s.fs.length; };

  // ------------------------------------------------------------ las escaleras: cada mapa, las suyas. Siempre hay una de vuelta
  const aqui = () => J.s.pisos?.[J.s.fondo] || [], n1 = k => TABLEROS.LISTA.flatMap(y => y[1]).find(y => y[0] === k)?.[1] || TABLEROS.plano(k)?.n || 'otro sitio';
  const pone = (fondo, e) => { J.s.pisos = { ...J.s.pisos, [fondo]: [...(J.s.pisos?.[fondo] || []), e].slice(-12) }; };
  function clava(m, xy) {
    const s = J.s, entrada = TABLEROS.plano(m.a)?.entrada || [2, 2];
    pone(s.fondo, { id: nuevoId(), xy, a: m.a, d: m.d });
    if (!(s.pisos[m.a] || []).some(e => e.a === s.fondo)) pone(m.a, { id: nuevoId(), xy: entrada, a: s.fondo, d: m.d === 'baja' ? 'sube' : 'baja' });
    J.modo = null; guarda(); aviso(`Lleva a ${n1(m.a)}. Allí hay otra para volver.`);
  }
  function tunel(a, xy, quien) { // el fondo de un pozo es una escalera más: la primera vez se pone, y abajo queda la de volver
    const la = () => aqui().find(y => y.a === a && y.xy.join() === xy.join()); if (!la()) clava({ a, d: 'baja' }, xy);
    if (!$('.capa')) pasa(la(), quien).catch(x => console.error(x));
  }
  async function pasa(e, quien) {
    if (!e) return;
    if (!await pregunta(e.d === 'baja' ? '¿Bajáis?' : '¿Subís?', `${quien ? `${quien} quiere ir. ` : ''}Todo el grupo pasa a ${n1(e.a)}.${J.s.turno ? ' El combate se acaba.' : ''}`, e.d === 'baja' ? 'Bajar' : 'Subir')) return;
    if (!aqui().some(y => y.id === e.id)) return; // mientras preguntaba, ya se habían ido
    J.llega = (J.s.pisos?.[e.a] || []).find(y => y.a === J.s.fondo)?.xy || null;
    try { await K.A().pt_fondo({ v: e.a }); } finally { J.llega = null; }
  }
  const PELD = () => new Html('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 34V28h7v-6h7v-6h7v-6h9v24z"/></svg>'); // se hace al pintar: este fichero se carga antes que piezas.js
  function pinta() {
    const t = $('.j-tab'); if (!t) return;
    let e = $('.j-pisos', t); if (!e) { e = document.createElement('div'); e.className = 'j-pisos'; $('.j-cosas', t).after(e); }
    const html = h`${aqui().filter(y => V.conocido(...y.xy)).map(y => h`<button type="button" class="escalera ${y.d}" data-a="pc_escalera" data-id="${y.id}" style="--x:${y.xy[0]};--y:${y.xy[1]}" aria-label="Escalera que ${y.d} a ${n1(y.a)}" title="${y.d === 'baja' ? 'Baja' : 'Sube'} a ${n1(y.a)}">${PELD()}</button>`)}`.t;
    if (e.dataset.ya !== html) { e.dataset.ya = html; e.innerHTML = html; }
  }

  // ------------------------------------------------------------ la crónica: se apunta lo gordo y al acabar se cuenta
  function hecho(...x) { if (J.s?.fase === 'juego') J.s.hechos = [...(J.s.hechos || []), x.map(y => String(y ?? '').slice(0, 200))].slice(-90); }
  function dondeEstan() { const s = J.s; if (s.fase !== 'juego' || s.hSitio === s.fondo) return; s.hSitio = s.fondo; if (TABLEROS.hay(s.fondo)) hecho('sitio', n1(s.fondo)); }
  const lista = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (/^h?i(?!e)/i.test(xs.at(-1)) ? ' e ' : ' y ') + xs.at(-1);
  function cuenta(hs, misiones, nombres, c) {
    const vence = {}, vistos = new Set(), ps = [[]], di = t => ps.at(-1).push(t); let sitios = 0, luchas = 0;
    const suelta = () => { for (const q in vence) { const m = {}; for (const n of vence[q]) { const b = n.replace(/ \d+$/, ''); m[b] = (m[b] || 0) + 1; } di(`${q} venció a ${lista(Object.entries(m).map(([n, k]) => k > 1 ? `${n} (${k})` : n))}.`); delete vence[q]; } };
    for (const [k, a, b] of hs) {
      if (k === 'vence') { (vence[a || 'El grupo'] ||= []).push(b); continue; }
      suelta();
      if (k === 'sitio') { const ya = vistos.has(a); vistos.add(a); if (sitios++) ps.push([]); di(ya ? `Volvieron a ${a}.` : sitios === 1 ? `${lista(nombres) || 'El grupo'} ${nombres.length === 1 ? 'empezó' : 'empezaron'} en ${a}.` : [`El camino llevó al grupo hasta otro lugar: ${a}.`, `Después llegaron a ${a}.`, `La aventura siguió en ${a}.`][sitios % 3]); }
      else if (k === 'lucha') di(['Allí tocó pelear.', 'Volvieron a sonar las espadas.', 'Otra vez hubo que luchar.'][Math.min(luchas++, 2)]);
      else if (k === 'cae') di(`${a} cayó, y todos contuvieron el aliento.`);
      else if (k === 'masc') di(`${b} se unió a ${a}.`);
      else if (k === 'narra') di(/[.!?…]$/.test(a) ? a : a + '.');
    }
    suelta();
    const fin = [], mejor = Object.entries(c || {}).filter(([, y]) => y.d).sort((x, y) => y[1].d - x[1].d)[0];
    if (misiones.length) fin.push(`Cumplieron lo que se habían propuesto: ${misiones.join(', ')}.`);
    if (mejor && nombres.length > 1 && heroeDe(mejor[0])) fin.push(`Quien más fuerte pegó fue ${heroeDe(mejor[0]).x.nombre}.`);
    if (!ps.flat().length && !fin.length) return '';
    return [...ps.filter(p => p.length).map(p => p.join(' ')), [...fin, 'Y ahí lo dejaron, hasta la próxima.'].join(' ')].join('\n\n').slice(0, 2400);
  }
  const cronica = (misiones, c) => { const x = cuenta(J.s.hechos || [], misiones, T().heroes.map(y => y.x.nombre), c); J.s.hechos = []; J.s.hSitio = ''; return x; };
  const parrafos = t => String(t || '').split('\n\n').filter(Boolean).map(p => h`<p>${p}</p>`);
  const anterior = s => s?.fase === 'fin' && s.resumen?.x ? h`<section class="panel"><h2>Lo que pasó la última vez</h2><div class="cuento cronica">${parrafos(s.resumen.x)}</div></section>` : '';

  const A = {
    pc_masc() { const f = ficha1(J.elegida); if (!f || f.t !== 'h') return; if (deEl(f.id).length >= TOPE) return aviso(`Ya lleva ${TOPE}. Despide a alguna antes.`); capa(h`${campo('Cómo se llama', entrada('n', '', 'maxlength="40" placeholder="Si lo dejas vacío, el nombre del animal"'))}<div class="mascotas">${Object.entries(BICHOS).map(([k, [, pg, ca]]) => h`<button type="button" data-a="pc_masc_ok" data-k="${k}" data-i="${f.id}">${foto(cara(k))}<b>${k}</b><small>Vida ${pg} · Armadura ${ca}</small></button>`)}</div>`, { titulo: 'Una mascota o un familiar' }); },
    async pc_masc_ok(d, b) { const n = lee(b.closest('.capa'), 'n').trim(); cierraTodo(); if (jefe()) return nace(d.i, d.k, n); await suceso('@mascota', n, { i: d.i, k: d.k }); },
    async pc_adios(d) { const f = ficha1(d.id); if (!f?.amo || !await pregunta('¿Despedirla?', `${f.n} deja el tablero. Puedes traer otra cuando quieras.`, 'Despedir', true)) return; if (jefe()) return seVa(f.id); await suceso('@despide', '', { i: f.id }); },
    pc_pisos() {
      if (!TABLEROS.hay(J.s.fondo)) throw new Error('Las escaleras solo van en los mapas de la app y en los tuyos del editor.');
      const ops = TABLEROS.LISTA.flatMap(([g, xs]) => xs.filter(y => y[0] !== J.s.fondo).map(([k, t]) => [k, `${g} · ${t}`]));
      capa(h`<p>Une este mapa con otro. Cuando alguien toque la escalera, te pregunto y pasa todo el grupo. Lo que dejéis en cada piso se queda como estaba.</p>${campo('Lleva a', elige('a', ops, ops[Math.floor(Math.random() * ops.length)]?.[0]))}${campo('Tamaño', elige('t', TABLEROS.TAMANOS.map(([k, n, w, h1]) => [k, `${n.slice(0, -1)}, ${w} × ${h1}`]), 'g'))}<div class="fila">${boton('pc_pisos_ok', 'bajar', 'Poner una que baja', '', { d: 'baja' })}${boton('pc_pisos_ok', 'subir', 'Poner una que sube', '', { d: 'sube' })}</div>${aqui().length > 0 && h`<h3>En este mapa</h3><div class="opciones">${aqui().map(e => opcion('pc_pisos_quita', 'borrar', `${e.d === 'baja' ? 'Baja' : 'Sube'} a ${n1(e.a)}`, 'Toca para quitarla', { id: e.id }))}</div>`}`, { titulo: 'Escaleras' });
    },
    pc_pisos_ok(d, b) {
      const e = b.closest('.capa'), a0 = lee(e, 'a'), t = lee(e, 't'), a = TABLEROS.enTam(a0, t) || a0; if (a === J.s.fondo) throw new Error('Ese es este mismo mapa. Elige otro, u otro tamaño.'); cierraTodo(); if (TABLEROS.tallaDe(a) !== t) aviso('Ese mapa no lo hay en ese tamaño. Va en el suyo.');
      J.modo = { que: 'escalera', a, d: d.d }; K.pinta1();
    },
    pc_pisos_quita(d) { J.s.pisos = { ...J.s.pisos, [J.s.fondo]: aqui().filter(e => e.id !== d.id) }; cierraTodo(); guarda(); },
    async pc_escalera(d) {
      const e = aqui().find(y => y.id === d.id); if (!e || J.mira) return;
      if (jefe()) return pasa(e);
      const h1 = J.s.fs.find(f => f.t === 'h' && mio(f.id) && !caido(f) && lejos(f, e) <= 1); if (!h1) return aviso('Acércate antes a la escalera.');
      await suceso('@escalera', '', { i: h1.id, e: e.id }); aviso('Se lo he dicho a quien dirige.');
    },
  };
  function cumple(que, d, ev, suya) {
    if (que === '@mascota') { if (suya(d.i)) nace(d.i, d.k, ev.x); return true; }
    if (que === '@despide') { if (suya(d.i)) seVa(d.i); return true; }
    if (que === '@escalera') { const e = aqui().find(y => y.id === d.e); if (e && suya(d.i) && !$('.capa')) pasa(e, datos(ficha1(d.i)).n).catch(x => console.error(x)); return true; }
    return false;
  }
  const botones = f => h`${f.t === 'h' && (jefe() || mio(f.id)) && accion('pc_masc', 'huella', 'Mascota')}${f.amo && (jefe() || lleva(f.id)) && accion('pc_adios', 'cerrar', 'Despedir', { id: f.id })}`;
  return { A, cumple, botones, pinta, clava, tunel, echa, cara, hecho, dondeEstan, cronica, parrafos, anterior, huerfanas };
};
