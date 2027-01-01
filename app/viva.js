'use strict';
// Lo que da vida al tablero: niebla, puertas, cofres, trampas, estados, enemigos que juegan solos, misiones, resumen,
// escenas guardadas y el ambiente de cada sitio. partida.js lo arranca y le presta sus piezas en K.
window.VIVA = K => {
  const { J, T, D, jefe, ficha1, todas, datos, heroeDe, mio, suTurno, guarda, suceso, efecto, lejos, nuevoId, entre, espera1, caido } = K;
  const P = () => TABLEROS.plano(J.s?.fondo), azar1 = xs => xs[Math.floor(Math.random() * xs.length)], ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), dadoN = (n, c) => Array.from({ length: n }, () => ent(1, c)).reduce((a, b) => a + b, 0);
  const vecina = (f, [x, y]) => Math.max(Math.abs(f.xy[0] - x), Math.abs(f.xy[1] - y)) <= 1;
  const miHeroe = (sirve = () => true) => { const xs = J.s.fs.filter(f => f.t === 'h' && mio(f.id) && !caido(f)); return xs.find(f => f.id === J.elegida && sirve(f)) || xs.find(sirve); };

  // ------------------------------------------------------------ puertas: cerradas cortan el paso y la vista
  const cerrada = (x, y) => { const ps = P()?.puertas; return !!ps && ps.some((c, k) => !J.s.puertas?.[k] && c.some(([a, b]) => a === x && b === y)) || K.efectos().cierra(x, y) || K.entorno().tumbado(x, y); };
  const ciega = (x, y) => { const ps = P()?.puertas; return !!ps && ps.some((c, k) => !J.s.puertas?.[k] && c.some(([a, b]) => a === x && b === y)) || K.efectos().tapa(x, y); }; // lo que no deja ver, aunque se pueda pasar

  // ------------------------------------------------------------ niebla: el grupo comparte lo que ve cada uno
  let vista = { clave: '', xs: new Set() };
  const hayNiebla = () => !!J.s?.niebla;
  function veAhora() {
    const hs = J.s.fs.filter(f => f.t === 'h' && heroeDe(f.id)), clave = [J.s.fondo, J.s.cols, Object.keys(J.s.puertas || {}), J.s.hora, J.s.tiempo, K.efectos().zonas().map(z => z.id + z.p), K.efectos().deNoche() && K.efectos().claveLuz(), ...hs.map(f => [f.xy, f.al, K.mecanica().vision(f)])].join('|');
    if (vista.clave !== clave) { const xs = new Set(); for (const f of hs) for (const k of TABLEROS.ve(J.s.fondo, J.s.cols, J.s.filas, f.xy, K.mecanica().vision(f) + Math.min(8, (f.al || 0) * 2), f.al ? (x, y) => K.efectos().tapa(x, y) : ciega, f.al || 0)) xs.add(k); for (const f of hs) for (const k of K.efectos().ven(f)) xs.add(k); vista = { clave, xs }; }
    return vista.xs;
  }
  // Las casas: con la puerta cerrada y ningún héroe dentro, el tejado tapa lo que hay
  const casaDe = (x, y) => { const k = P()?.techo?.[`${x},${y}`]; return k == null ? null : P().casas[k]; };
  const abierta = c => !!J.s.puertas?.[c[5]] || K.entorno().rota(c) || J.s.fs.some(f => f.t === 'h' && !f.al && casaDe(...f.xy) === c), bajoTecho = (x, y) => { const c = casaDe(x, y); return !!c && !abierta(c); };
  const tapada = f => !K.manda() && f.t !== 'h' && !f.amo && !!P()?.casas.length && !f.al && K.celdasDe(f).every(([x, y]) => bajoTecho(x, y)) || hayNiebla() && !K.manda() && f.t !== 'h' && !K.celdasDe(f).some(([x, y]) => veAhora().has(y * J.s.cols + x));
  const seVe = (x, y) => !hayNiebla() || veAhora().has(y * J.s.cols + x);
  function apuntaVisto() { if (!hayNiebla()) return; const n = J.s.cols * J.s.filas, v = (J.s.visto?.length === n ? J.s.visto : '0'.repeat(n)).split(''); for (const k of veAhora()) v[k] = '1'; J.s.visto = v.join(''); }
  const conocido = (x, y) => !hayNiebla() || K.manda() || J.s.visto?.[y * J.s.cols + x] === '1' || veAhora().has(y * J.s.cols + x);
  function pintaNiebla2() {
    let c = $('.j-niebla'); const s = J.s;
    if (!hayNiebla()) { c?.remove(); J.nieblaYa = ''; return; }
    const ve = veAhora(), clave = vista.clave + (s.visto || '').length + K.manda();
    if (!c) { c = document.createElement('canvas'); c.className = 'j-niebla'; $('.j-tab').append(c); J.nieblaYa = ''; }
    if (J.nieblaYa === clave) return;
    J.nieblaYa = clave; c.width = s.cols * 6; c.height = s.filas * 6; c.classList.toggle('mia', K.manda());
    const g = c.getContext('2d'); g.fillStyle = '#05070b'; g.fillRect(0, 0, c.width, c.height);
    for (let y = 0; y < s.filas; y++) for (let x = 0; x < s.cols; x++) { const k = y * s.cols + x, a = ve.has(k), b = a || s.visto?.[k] === '1'; if (!b) continue; g.clearRect(x * 6, y * 6, 6, 6); if (!a) { g.fillStyle = '#05070b99'; g.fillRect(x * 6, y * 6, 6, 6); } }
  }

  // ------------------------------------------------------------ botín
  const COSAS1 = ['Poción de curación', 'Poción de curación', 'Antorcha', 'Cuerda de cáñamo', 'Llave oxidada', 'Mapa roto', 'Gema azul', 'Rubí pequeño', 'Anillo de plata', 'Daga adornada', 'Pergamino antiguo', 'Amuleto de hueso', 'Raciones de viaje', 'Frasco de aceite', 'Figurita de jade', 'Colgante con un retrato', 'Bolsa de hierbas', 'Runa grabada'];
  const COSAS2 = ['Poción de curación', 'Poción de curación superior', 'Diamante', 'Corona abollada', 'Cáliz de oro', 'Varita sin nombre', 'Collar de perlas', 'Espada con runas', 'Libro de hechizos', 'Huevo de dragón de piedra', 'Capa bordada', 'Espejo de plata'];
  function daBotin(h1, rico) { const o = Math.random() < (rico ? .95 : .55) ? azar1(rico && Math.random() < .55 ? COSAS2 : COSAS1) : '', m = rico ? dadoN(6, 12) : dadoN(2, 6), b = (que, c) => ({ id: nuevoId(), para: h1.id, que: 'da', o: que, c }); J.s.buzon = [...J.s.buzon, ...(o ? [b(o, 1)] : []), b('¤', m)].slice(-80); cuenta(h1.id, 'o', o ? 1 : 0); cuenta(h1.id, 'm', m); return `${o ? `${o} y ` : ''}${m} monedas`; }
  const cofres = () => (P()?.cosas || []).map((c, k) => [...c.slice(0, 3), k]).filter(c => (c[0] === 'cofre' || c[0] === 'tesoro') && !bajoTecho(c[1], c[2]));

  // ------------------------------------------------------------ estados
  const ESTADO = { envenenado: ['☠', '#7fcf4a', 'Ataca con desventaja'], dormido: ['💤', '#b9a6ff', 'No actúa hasta que le hagan daño'], 'en llamas': ['🔥', '#ff7a2f', '1d6 de daño al empezar su turno'], aturdido: ['💫', '#ffe45c', 'No puede moverse ni actuar'], asustado: ['😱', '#c9b6ff', 'Ataca con desventaja'], apresado: ['🕸', '#d8d8d8', 'No puede moverse'], derribado: ['⬇', '#d8a060', 'Es más fácil darle'], invisible: ['👁', '#9fd8ff', 'Cuesta darle'], bendecido: ['✨', '#ffe9a0', 'Suma 1d4 al atacar'], mojado: ['💧', '#6fc0ff', 'El fuego se apaga, pero el rayo y el frío le hacen más'], sangrando: ['🩸', '#ff5a5a', '1d4 de daño al empezar su turno'], volando: ['🕊️', '#cfe8ff', 'Va por el aire. A 6 m o más no le llegan los golpes'], pluma: ['🪶', '#ffffff', 'Cae despacio y sin hacerse daño'] };
  const HECHIZO = [[/^dormir/i, 'dormido'], [/enredar|telara/i, 'apresado'], [/miedo|terror/i, 'asustado'], [/invisib/i, 'invisible'], [/^bendi/i, 'bendecido'], [/inmovilizar|paraliz/i, 'aturdido'], [/risa|grasa/i, 'derribado'], [/veneno|nube apestosa/i, 'envenenado']];
  const tiene = (f, ...xs) => xs.some(e => f?.est?.[e]);
  const quieto = f => tiene(f, 'dormido', 'aturdido', 'apresado', 'agarrado');
  const dados20 = (de, a) => K.mecanica().ventaja(de, a); // 1: ventaja, -1: desventaja
  function pone(f, e, n) { f.est = { ...f.est }; if (n > 0) f.est[e] = n; else delete f.est[e]; }
  function empiezaTurno(f) { // en el aparato del máster, al tocarle a alguien
    if (!f?.est) return;
    if (f.est['en llamas']) K.aplica(f.id, dadoN(1, 6)); if (f.est.sangrando) K.aplica(f.id, dadoN(1, 4));
    for (const e in f.est) if (--f.est[e] <= 0) delete f.est[e];
  }
  const insignias = f => Object.keys(f.est || {}).filter(e => ESTADO[e]).slice(0, 4).map(e => `<i style="--k:${ESTADO[e][1]}">${ESTADO[e][0]}</i>`).join('');

  // ------------------------------------------------------------ trampas: solo las ve quien dirige, hasta que saltan
  const TRAMPAS = [['Foso con pinchos', 'golpe', 2, 6], ['Dardo envenenado', 'veneno', 1, 6, 'envenenado'], ['Llamarada', 'fuego', 2, 6, 'en llamas'], ['Red que cae', 'fuerza', 0, 0, 'apresado'], ['Runa de trueno', 'trueno', 2, 8, 'aturdido'], ['Cepo oxidado', 'golpe', 1, 8, 'apresado']];
  function salta1(f) { // si hay una trampa donde está, salta
    const xs = J.m?.trampas || [], t = xs.find(q => q.xy[0] === f.xy[0] && q.xy[1] === f.xy[1]); if (!t) return false;
    const [n, e, d, c, est] = TRAMPAS[t.t] || TRAMPAS[0];
    J.m.trampas = xs.filter(q => q !== t); K.mecanica().quitaTrampa(f.xy); J.s.saltadas = [...(J.s.saltadas || []), [...f.xy]].slice(-20);
    suceso('@salta', n, { a: f.id, e }); if (d) K.aplica(f.id, dadoN(d, c)); if (est && !caido(f)) pone(f, est, 2); return true;
  }
  function pisa(f, desde) { // ha andado de «desde» a donde está: si había una trampa en el camino, se queda en ella
    K.efectos().cruza(f, desde); if (caido(f) || tiene(f, 'volando') || f.al) return;
    const xs = J.m?.trampas || []; if (!xs.length || f.k === 'enemigo') return;
    for (const c of K.camino(desde, f.xy)) if (xs.some(q => q.xy[0] === c[0] && q.xy[1] === c[1])) { f.xy = [...c]; salta1(f); return; }
  }

  // ------------------------------------------------------------ lo que hizo cada uno, para el resumen
  function cuenta(id, que, n) { if (!n || !heroeDe(id)) return; const c = J.s.cuenta ||= {}, y = c[id] ||= {}; y[que] = (y[que] || 0) + n; }

  // ------------------------------------------------------------ enemigos que juegan solos
  async function juegaSola(f) {
    if (!f || f.t === 'h' || caido(f) || tiene(f, 'dormido', 'aturdido')) return;
    const p = J.m.pers[f.id] || { at: [] }, malo = f.k === 'enemigo', rivales = () => todas().filter(y => !y.oculta && K.visible(y) && !caido(y) && (malo ? y.t === 'h' || y.k === 'amigo' : y.k === 'enemigo')).sort((a, b) => lejos(a, f) - lejos(b, f));
    let r = K.mecanica().objetivo(f, rivales())[0];
    if (!r) return; if (await K.cuerpo().solo(f, r)) { await espera1(1700); return; } r = K.mecanica().objetivo(f, rivales())[0]; if (!r) return;
    const tiros = p.at.filter(t => K.LEJOS.test(t.split(':')[0])), golpes = p.at.filter(t => !tiros.includes(t)), malherido = p.pg / p.max < .25 && Math.random() < .3, sitios = Object.keys(K.alcanza(f)).map(k => k.split(',').map(Number));
    const a = (xy, q) => lejos({ ...f, xy }, q);
    let meta = null;
    if (malherido) { meta = sitios.sort((x, y) => a(y, r) - a(x, r))[0]; suceso('@habla *', '', `${f.n} intenta huir.`); }
    else if (golpes.length ? lejos(f, r) > 1 : lejos(f, r) < 3) { const andando = TABLEROS.alcance(J.s.fondo, J.s.cols, J.s.filas, r.xy, 60, cerrada); meta = sitios.filter(([x, y]) => golpes.length || a([x, y], r) >= 3).sort((x, y) => golpes.length ? (andando[x.join()] ?? 99) - (andando[y.join()] ?? 99) : a(y, r) - a(x, r))[0]; }
    if (meta) { const n = K.alcanza(f)[meta.join()], desde = f.xy; f.xy = meta; K.gasta(f, n); K.mecanica().oportunidad(f, desde); guarda(); await espera1(entre(n * 170, 400, 1900)); if (caido(f)) return; if (!J.s) return; void desde; }
    if (malherido) return;
    r = K.mecanica().objetivo(f, rivales())[0]; if (!r) return;
    if (lejos(f, r) <= 1 && Math.random() < .6 && K.fisica().solo.peligro(f, r)) { K.fisica().solo.empuja(f, r, 1 + Math.floor(Math.random() * 20) + K.talla(f) * 3); guarda(); await espera1(1200); return; } // si detrás hay agua, fuego o un barranco, empuja
    if (await K.magia().solo(f, r)) { await espera1(2600); return; } // si sabe magia, a veces lanza
    if (K.mecanica().enemigo(f, r)) { guarda(); await espera1(1300); }
    const linea = lejos(f, r) <= 1 && golpes.length ? azar1(golpes) : tiros.length && lejos(f, r) <= 16 ? azar1(tiros) : Math.abs(K.cuerpo().H(f) - K.cuerpo().H(r)) > 1 && lejos(f, r) <= 12 ? `Piedra: +${3 + K.talla(f)} a impactar, ${K.talla(f)}d4+1 contundente` : ''; // si no llega con la mano, tira lo que encuentra
    if (linea) { await K.golpea({ id: f.id, n: linea.split(': ')[0], linea, k: /^Piedra:/.test(linea) || K.LEJOS.test(linea.split(':')[0]) ? 'flecha' : 'golpe' }, r.id).catch(e => console.error(e)); await espera1(1500); }
  }
  let mio1 = '';
  function turnoSolo() { // si están en automático, el enemigo al que le toca juega y pasa el turno
    const t = J.s?.turno, f = t && ficha1(suTurno()), clave = t && `${suTurno()}·${t.ronda}`;
    if (!f || !jefe() || !J.m.auto || f.k !== 'enemigo' || mio1 === clave) return;
    mio1 = clave;
    (async () => { await espera1(1300); if (`${suTurno()}·${J.s?.turno?.ronda}` !== clave) return; await juegaSola(f); await espera1(500); if (`${suTurno()}·${J.s?.turno?.ronda}` === clave) K.pasaTurno(); })().catch(e => console.error(e));
  }

  // ------------------------------------------------------------ el ambiente de cada sitio
  function ambiente() {
    const e = $('.j-tab'), p = P(), clave = J.s.fondo;
    if (!e || J.ambiente === clave) return;
    J.ambiente = clave; $('.j-aire', e)?.remove(); $('.j-luces', e)?.remove();
    if (!p) return;
    const q = p.p, tipo = q.s === 'nieve' || q.s === 'hielo' ? 'nieve' : q.a === 'lava' || q.s === 'ceniza' ? 'brasas' : q.arb === 'otono' ? 'hojas' : q.arb === 'cerezo' ? 'petalos' : q.s === 'coral' ? 'burbujas' : q.s === 'arena' || q.s === 'seca' ? 'arenilla' : q.arb === 'hongo' || q.arb === 'azul' || q.a === 'vacio' || /cristal/.test(q.c || '') ? 'magia' : q.arb ? 'bichos' : 'polvo';
    const aire = document.createElement('div'); aire.className = 'j-aire a-' + tipo;
    aire.innerHTML = Array.from({ length: innerWidth < 700 ? 26 : 46 }, (_, i) => `<i style="--x:${(i * 61) % 100};--y:${(i * 37) % 100};--d:-${(i * 17) % 90 / 10}s;--t:${6 + i % 7}s;--s:${.6 + i % 5 / 5}"></i>`).join('');
    const luces = document.createElement('div'); luces.className = 'j-luces';
    const agua = []; if (q.a) p.g.forEach((r, y) => r.forEach((c, x) => { if (c === 'a' && (x * 7 + y * 13) % 5 === 0) agua.push([x, y]); }));
    luces.innerHTML = p.cosas.filter(c => /^(farol|hoguera|chimenea|cristal|runa|caldero|tesoro|altar)$/.test(c[0])).slice(0, 40).map(([k, x, y], i) => `<i class="l-${k}" style="--x:${x};--y:${y};--d:-${i % 9 / 4}s"></i>`).join('') + agua.slice(0, 50).map(([x, y], i) => `<b class="g-${q.a}" style="--x:${x};--y:${y};--d:-${i % 11 / 3}s"></b>`).join('');
    $('.j-cosas', e).before(luces); e.append(aire);
  }
  function pintaCosas() { // puertas, cofres y trampas, encima del mapa
    const e = $('.j-cosas'), s = J.s, ps = P()?.puertas || [], clave = [s.fondo, JSON.stringify(s.puertas || 0), JSON.stringify(s.abiertos || 0), JSON.stringify(s.saltadas || 0), (P()?.casas || []).map(c => abierta(c) ? 1 : 0).join(''), K.manda() && JSON.stringify(J.m?.trampas || 0), hayNiebla() && (s.visto || '') + vista.clave].join('|');
    if (!e || J.cosasYa === clave) return;
    J.cosasYa = clave;
    e.innerHTML = ps.map((c, k) => { const [x, y] = c[0], v = c.length > 1 ? c[1][0] === x : '#c'.includes(P().g[y - 1]?.[x] || '.'); return conocido(x, y) ? `<button type="button" class="puerta ${v ? 'vertical' : ''} ${s.puertas?.[k] ? 'abierta' : ''}" data-a="pt_puerta" data-k="${k}" aria-label="Puerta ${s.puertas?.[k] ? 'abierta' : 'cerrada'}" style="--x:${x};--y:${y};--n:${c.length}"><i></i><i></i></button>` : ''; }).join('')
      + (P()?.casas || []).map((c, i) => c[6] && c[5] != null && conocido(...P().puertas[c[5]][0]) ? `<button type="button" class="letrero" data-a="rg_sitio" data-k="${i}" style="--x:${P().puertas[c[5]][0][0]};--y:${P().puertas[c[5]][0][1]};--c:${TABLEROS.SENAS[c[6]][1]}">${TABLEROS.SENAS[c[6]][0]} ${TABLEROS.SENAS[c[6]][2]}</button>` : '').join('')
      + cofres().map(([t, x, y, k]) => conocido(x, y) ? `<button type="button" class="cofre ${t} ${s.abiertos?.[k] ? 'abierto' : ''}" data-a="pt_cofre" data-k="${k}" aria-label="${t === 'cofre' ? 'Cofre' : 'Montón de tesoro'}" style="--x:${x};--y:${y}"></button>` : '').join('')
      + (s.saltadas || []).map(([x, y]) => `<i class="saltada" style="--x:${x};--y:${y}"></i>`).join('') + (K.manda() ? (J.m?.trampas || []).map((t, i) => `<button type="button" class="trampa" data-a="pt_trampa_quita" data-i="${i}" aria-label="Trampa: ${TRAMPAS[t.t]?.[0]}" style="--x:${t.xy[0]};--y:${t.xy[1]}">!</button>`).join('') : '');
  }
  function pinta() {
    ambiente(); pintaCosas(); pintaNiebla2();
    const h1 = miHeroe(), x = h1 && datos(h1); // el borde rojo cuando a tu héroe le queda poca vida
    $('#juego')?.classList.toggle('peligra', !!x && !jefe() && x.pg / x.max <= .3);
    if (jefe()) turnoSolo();
  }
  function llega(antes, s) { // para avisar a todos de lo que cambia
    if (!antes || !J.abierta) return;
    for (const m of s.misiones || []) { const v = (antes.misiones || []).find(y => y.id === m.id); if (!v) cartel('Nueva misión', m.t); else if (v.e !== m.e && m.e === 'h') cartel('¡Misión cumplida!', m.t, 'oro'); }
    if (!antes.turno && s.turno) versus(); if (antes.turno && !s.turno && !s.fs.some(f => f.k === 'enemigo' && !f.fuera)) cartel('¡Victoria!', 'El combate ha terminado', 'oro');
  }
  function cartel(t, x, clase = '') { const e = document.createElement('div'); e.className = 'j-cartel ' + clase; e.innerHTML = h`<div class="rayos"></div><b>${t}</b><span>${x}</span>`.t; $('#juego')?.append(e); suena(clase ? 'nivel' : 'cura'); setTimeout(() => e.remove(), 3400); }
  function versus() { // el combate se abre con los dos bandos cara a cara
    const a = J.s.fs.filter(f => K.visible(f) && !f.fuera && (f.t === 'h' || f.k === 'amigo')).slice(0, 5), b = J.s.fs.filter(f => K.visible(f) && !f.fuera && f.k === 'enemigo').slice(0, 5), e = document.createElement('div');
    if (!a.length || !b.length) return;
    e.className = 'j-versus'; e.innerHTML = h`<div class="lado">${a.map((f, i) => h`<figure style="--i:${i};--c:${datos(f).c}">${foto(datos(f).svg)}</figure>`)}</div><b>¡Combate!</b><div class="lado otro">${b.map((f, i) => h`<figure style="--i:${i};--c:${datos(f).c}">${foto(datos(f).svg)}</figure>`)}</div>`.t;
    $('#juego')?.append(e); suena('combate'); setTimeout(() => e.remove(), 2600);
  }
  function resumen(r) {
    HAZANAS.apunta(r).catch(e => console.error(e));
    const e = document.createElement('div'), xs = Object.entries(r.c || {}).map(([id, c]) => ({ c, h1: heroeDe(id)?.x })).filter(y => y.h1).sort((a, b) => (b.c.d || 0) - (a.c.d || 0));
    e.className = 'j-resumen'; e.innerHTML = h`<div class="rayos"></div><section><small>Fin de la partida</small><h1>${r.t}</h1><div class="j-podio">${xs.map((y, i) => h`<figure class="${!i && 'mejor'}" style="--i:${i};--c:${D().tono(y.h1.color)}">${foto(D().cara(y.h1.svg))}<b>${y.h1.nombre}</b><ul>${[['d', 'de daño'], ['c', 'de curación'], ['k', 'enemigos vencidos', 'enemigo vencido'], ['x', 'críticos', 'crítico'], ['o', 'objetos', 'objeto'], ['m', 'monedas', 'moneda']].filter(([k]) => y.c[k]).map(([k, t, uno]) => h`<li><b>${y.c[k]}</b> ${y.c[k] === 1 && uno || t}</li>`)}</ul></figure>`)}</div>${r.x ? h`<div class="cuento cronica">${K.parrafos(r.x)}</div>` : r.m.length > 0 && h`<p>Misiones cumplidas: ${r.m.join(', ')}.</p>`}<button type="button" class="bt grande">Hasta la próxima</button></section>`.t;
    document.body.append(e); suena('nivel'); $('.bt', e).onclick = () => { e.classList.add('sale'); setTimeout(() => e.remove(), 500); };
  }
  function haceResumen() { const s = J.s, r = { id: nuevoId(), t: s.titulo, c: s.cuenta || {}, m: (s.misiones || []).filter(m => m.e === 'h' && m.hoy).map(m => m.t) }; r.x = K.cronica(r.m, r.c); s.resumen = r; s.cuenta = {}; for (const m of s.misiones || []) delete m.hoy; return r; }
  async function alDiario(r) { const c = campana(D().mesa(J.c)?.camp), xs = Object.entries(r.c); if (!c || !xs.length && !r.x) return; await pide('diario_poner', { ident: c.id, que: 'sesiones', d: { f: hoy(), t: 'Partida con amigos', x: [...(r.x ? [r.x + '\n'] : []), ...xs.map(([id, y]) => `${heroeDe(id)?.x.nombre || 'Alguien'}: ${y.d || 0} de daño, ${y.k || 0} enemigos vencidos${y.c ? `, ${y.c} de curación` : ''}.`), r.m.length ? `Misiones cumplidas: ${r.m.join(', ')}.` : ''].filter(Boolean).join('\n') } }); }

  // ------------------------------------------------------------ lo que piden los jugadores
  function abre(h1, d) { // un cofre del mapa. Los enemigos caídos están en saqueo.js
    const s = J.s;
    { const c = cofres().find(y => y[3] === +d.k); if (!c || s.abiertos?.[c[3]] || !vecina(h1, [c[1], c[2]])) return; s.abiertos = { ...s.abiertos, [c[3]]: 1 }; suceso('@botin', daBotin(h1, true), { p: [c[1], c[2]], a: h1.id }); }
    guarda();
  }
  function cumple(que, d, suya) {
    if (que === '@puerta' && suya(d.i)) { const f = ficha1(d.i), c = P()?.puertas[d.k]; if (f && c?.some(q => vecina(f, q))) cambiaPuerta(+d.k); return true; }
    if (que === '@abre' && !d.b && suya(d.i)) { const f = ficha1(d.i); if (f && !caido(f)) abre(f, d); return true; }
    return que === '@salta' || que === '@botin';
  }
  function cambiaPuerta(k) { const c = P().puertas[k], ps = { ...J.s.puertas }; if (ps[k]) { if (todas().some(f => K.celdasDe(f).some(z => c.some(q => q.join() === z.join())))) return; delete ps[k]; } else ps[k] = 1; J.s.puertas = ps; guarda(); }
  function anima(que, d, ev) {
    if (que === '@salta') { const f = ficha1(d.a); if (f) { const q = K.medio(f), c = K.ELEMENTOS[d.e] || '#ffd9a0'; TEATRO.impacto(K.actores().E(), q, TEATRO.elem(d.e), c, Math.random, 1.1); K.tiembla(true); K.banda(`¡${ev.x}!`); } return true; }
    if (que === '@botin') { if (Array.isArray(d.p)) { const q = K.medio({ xy: d.p }); K.pon1('fx-tesoro', q, 1500, {}, '<i></i>'.repeat(12)); suena('critico'); if (heroeDe(d.a)) K.banda(`${heroeDe(d.a).x.nombre} encuentra ${ev.x}`); } return true; }
    return que === '@puerta' || que === '@abre';
  }

  const foco = () => { const f = ficha1(J.elegida); if (!f) throw new Error('Toca antes una ficha.'); return f; };
  const A = {
    async pt_puerta(d) { if (jefe()) return cambiaPuerta(+d.k); const c = P().puertas[d.k], h1 = miHeroe(f => c.some(q => vecina(f, q))); if (!h1) throw new Error('Acerca a tu héroe a la puerta.'); await suceso('@puerta', '', { i: h1.id, k: +d.k }); },
    async pt_cofre(d) { if (J.s.abiertos?.[d.k]) return aviso('Ya está vacío.'); const c = cofres().find(y => y[3] === +d.k), h1 = miHeroe(f => vecina(f, [c[1], c[2]])); if (!h1) { if (jefe()) return aviso('Lo abre un héroe que esté al lado.'); throw new Error('Acerca a tu héroe al cofre.'); } await suceso('@abre', '', { i: h1.id, k: +d.k }); },
    pt_niebla() { J.s.niebla = !J.s.niebla; if (J.s.niebla) J.s.visto = ''; cierraTodo(); guarda(); aviso(J.s.niebla ? 'Con niebla: los jugadores solo ven lo que tienen cerca sus héroes.' : 'Sin niebla: se ve todo el mapa.'); },
    pt_estados() { const f = foco(); capa(h`<div class="j-estados">${Object.entries(ESTADO).map(([e, [i, c, t]]) => h`<button type="button" data-a="pt_estado" data-e="${e}" aria-pressed="${f.est?.[e] ? 'true' : 'false'}" style="--k:${c}"><i>${i}</i><span><b>${e[0].toUpperCase() + e.slice(1)}</b><small>${f.est?.[e] ? `Le quedan ${plural(f.est[e], 'turno', 'turnos')}` : t}</small></span></button>`)}</div>${campo('Cuántos turnos dura', elige('n', [[1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [99, 'Hasta que lo quites']], 3))}`, { titulo: `Cómo está ${datos(f).n}` }); },
    pt_estado(d, b) { const f = foco(), n = +lee(b.closest('.capa'), 'n') || 3; pone(f, d.e, f.est?.[d.e] ? 0 : n); if (f.est[d.e]) efecto(f.id, d.e, 'falla'); cierraTodo(); guarda(); },
    pt_trampas() { capa(h`<p>Solo las ves tú. Saltan cuando las pisa un héroe o un aliado.</p><div class="opciones">${TRAMPAS.map(([n, , d, c, e], i) => opcion('pt_trampa', 'rayo', n, [d && `${d}d${c} de daño`, e].filter(Boolean).join(' y '), { t: i }))}${opcion('pt_trampa_azar', 'azar', 'Esconder cinco al azar', 'Repartidas por el mapa')}</div>`, { titulo: 'Poner una trampa' }); },
    pt_trampa(d) { cierraTodo(); J.modo = { que: 'trampa', t: +d.t }; K.pinta1(); },
    pt_trampa_azar() { const z = P() ? [...P().zona] : Array.from({ length: J.s.cols * J.s.filas }, (_, i) => i); J.m.trampas = [...(J.m.trampas || []), ...Array.from({ length: 5 }, () => { const k = azar1(z); return { xy: [k % J.s.cols, Math.floor(k / J.s.cols)], t: ent(0, TRAMPAS.length - 1) }; })].slice(-40); cierraTodo(); guarda(); },
    async pt_trampa_quita(d) { const t = J.m.trampas[d.i]; if (t && await pregunta(`¿Quitar la trampa?`, TRAMPAS[t.t][0] + '.', 'Quitar')) { J.m.trampas = J.m.trampas.filter(y => y !== t); guarda(); } },
    async pt_sola() { const f = foco(); if (J.pensando) return; J.pensando = 1; try { await juegaSola(f); } finally { J.pensando = 0; } },
    pt_auto() { J.m.auto = !J.m.auto; mio1 = ''; guarda(); aviso(J.m.auto ? 'Los enemigos juegan solos en su turno.' : 'A los enemigos los llevas tú.'); },
    pt_misiones() { const ms = J.s.misiones || []; capa(h`${ms.length ? h`<div class="j-misiones">${ms.map(m => h`<div class="${m.e === 'h' && 'hecha'}"><i>${m.e === 'h' ? '✔' : '!'}</i><span>${m.t}</span>${jefe() && h`${boton('pt_mision', m.e === 'h' ? 'atras' : 'ok', m.e === 'h' ? 'Reabrir' : 'Cumplida', 'suave chico', { id: m.id })}${boton('pt_mision_quita', 'borrar', 'Quitar', 'suave chico', { id: m.id })}`}</div>`)}</div>` : h`<p>Todavía no hay ninguna misión.</p>`}${jefe() && h`<div class="con-boton">${campo('Nueva misión', entrada('t', '', 'maxlength="120" placeholder="Rescatar al hermano de Olga"'))}${boton('pt_mision_nueva', 'crear', 'Añadir', 'suave')}</div>`}`, { titulo: 'Misiones' }); },
    async pt_mision_nueva(d, b) { const t = lee(b.closest('.capa'), 't').trim(); if (!t) throw new Error('Escribe la misión.'); const m = { id: nuevoId(), t, e: 'a' }, c = campana(D().mesa(J.c)?.camp); if (c) m.o = (await pide('diario_poner', { ident: c.id, que: 'misiones', d: { t, est: 'a' } })).id; cambiaMisiones([...(J.s.misiones || []), m]); },
    async pt_mision(d) { const c = campana(D().mesa(J.c)?.camp), m = J.s.misiones.find(y => y.id === d.id), e = m.e === 'h' ? 'a' : 'h'; if (c && m.o) await pide('diario_poner', { ident: c.id, que: 'misiones', d: { est: e }, oid: m.o }).catch(x => console.error(x)); cambiaMisiones(J.s.misiones.map(y => y.id === m.id ? { ...y, e, hoy: e === 'h' ? 1 : undefined } : y)); },
    pt_mision_quita(d) { cambiaMisiones(J.s.misiones.filter(y => y.id !== d.id)); },
    // escenas preparadas: el mapa con sus personajes, para abrirlas con un toque
    pt_escenas() { const xs = Object.entries(T().escenas).sort((a, b) => `${a[1].av || ''}${a[1].n}`.localeCompare(`${b[1].av || ''}${b[1].n}`, 'es', { numeric: true })); cierraTodo(); capa(h`<p>Prepara un sitio con sus enemigos y sus trampas, guárdalo y ábrelo cuando haga falta. Los héroes aparecen en la entrada.</p>${boton('av_lista', 'campanas', 'Aventuras listas para jugar', 'suave')}<div class="con-boton">${campo('Nombre de esta', entrada('n', P()?.n || 'Mi escena', 'maxlength="60"'))}${boton('pt_escena_guarda', 'ok', 'Guardar esta escena')}</div>${xs.length > 0 && h`<h3>Guardadas</h3><div class="j-mapas">${xs.map(([k, y]) => h`<div class="j-escena"><button type="button" data-a="pt_escena_abre" data-k="${k}"><span data-mapa2="${y.fondo}"></span><b>${y.n}</b><small>${y.av && `${y.av}. `}${plural(y.fs.length + y.oc.length, 'personaje', 'personajes')}</small></button>${boton('pt_escena_borra', 'borrar', 'Borrar', 'suave chico', { k })}</div>`)}</div>`}`, { titulo: 'Mis escenas', clase: 'alta j-ancha' }); $$('[data-mapa2]').forEach((s, i) => { if (TABLEROS.hay(s.dataset.mapa2)) setTimeout(() => s.isConnected && s.append(TABLEROS.dibuja(s.dataset.mapa2, .16)), 30 + i * 40); }); },
    async pt_escena_guarda(d, b) { const n = lee(b.closest('.capa'), 'n').trim() || 'Mi escena', s = J.s, fs = s.fs.filter(f => f.t !== 'h'), k = nuevoId(), { f, M1 } = D(); if (Object.keys(T().escenas).length >= 30) throw new Error('Ya hay 30 escenas. Borra alguna antes.'); const y = { n, fondo: s.fondo, cols: s.cols, filas: s.filas, niebla: !!s.niebla, fs, oc: J.m.ocultas, pers: Object.fromEntries([...fs, ...J.m.ocultas].map(q => [q.id, J.m.pers[q.id]])), tr: J.m.trampas || [] }; await f.setDoc(M1(J.c, 'vivo', 'escena-' + k), { j: JSON.stringify(y) }); T().escenas[k] = y; cierraTodo(); aviso(`Escena guardada: ${n}.`); },
    pt_escena_abre(d) { const y = JSON.parse(JSON.stringify(T().escenas[d.k])), s = J.s, hs = K.dejaSitio(), van = new Set(hs.map(f => f.id)); Object.assign(s, { fondo: y.fondo, cols: y.cols, filas: y.filas, niebla: y.niebla, visto: '', puertas: {}, abiertos: {}, saltadas: [], cosas: {}, turno: null, dial: null, fs: y.fs.filter(f => !van.has(f.id)) }); J.m.ocultas = y.oc; J.m.pers = { ...J.m.pers, ...Object.fromEntries(Object.entries(y.pers).filter(([id]) => !van.has(id))) }; J.m.trampas = y.tr; s.tiendas = { ...s.tiendas, ...y.tiendas }; for (const f of hs) { f.xy = [-9, -9]; s.fs.push(f); f.xy = K.hueco(...K.llegada()); } J.elegida = hs[0]?.id || ''; J.modo = null; cierraTodo(); guarda(); K.guion(d.k); },
    async pt_escena_borra(d) { if (!await pregunta('¿Borrar la escena?', T().escenas[d.k].n + '.', 'Borrar', true)) return; const { f, M1 } = D(); await f.deleteDoc(M1(J.c, 'vivo', 'escena-' + d.k)); delete T().escenas[d.k]; A.pt_escenas(); },
  };
  function cambiaMisiones(ms) { const antes = { ...J.s }; J.s.misiones = ms.slice(-20); cierraTodo(); llega(antes, J.s); guarda(); }
  async function traeMisiones() { const c = campana(D().mesa(J.c)?.camp); if (!c || J.s.misiones) return; const d = await pide('diario', { ident: c.id }); J.s.misiones = d.misiones.filter(m => m.est === 'a').slice(-12).map(m => ({ id: nuevoId(), t: m.t, e: 'a', o: m.id })); }
  return { ciega, abierta, bajoTecho, casaDe, seVe, ESTADO, daBotin, salta1, A, cerrada, tapada, conocido, apuntaVisto, quieto, dados20, tiene, pone, empiezaTurno, insignias, HECHIZO, pisa, cuenta, pinta, llega, versus, cartel, resumen, haceResumen, alDiario, cumple, anima, traeMisiones, hayNiebla };
};
