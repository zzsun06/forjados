'use strict';
// La partida en vivo con amigos: el tablero grande, el menú de juego, las animaciones, hablar con los personajes y la bolsa.
// Quien dirige manda: su aparato guarda el tablero en «vivo/sesion» (lo ven todos) y los números de sus personajes en
// «vivo/master». Los jugadores no escriben ahí: mandan sucesos, que van con las tiradas y empiezan por «@», y el aparato
// del máster los cumple. Lo que le pasa a un héroe (daño, curas, regalos) se le deja en «buzon» y lo recoge su jugador.
window.PARTIDA = (() => {
  const J = { c: null, s: null, m: null, abierta: false, salida: '', elegida: '', modo: null, turno: '', grupo: 0, l: 0, vistos: null, ocupado: {}, porver: [], fichas: {}, antes: {}, recoge: Promise.resolve(), dicho: '', oido: 0 };
  const D = () => MESAS.dentro, T = () => D().T, x1 = () => D().mesa(J.c), jefe = () => !J.tele && !!J.c && D().dirijo(x1()); // en el modo tele solo se mira, aunque sea la cuenta de quien dirige
  const nuevoId = () => Math.random().toString(36).slice(2, 8), entre = (n, a, b) => Math.max(a, Math.min(b, n)), espera1 = ms => new Promise(s => setTimeout(s, ms));
  const lee1 = t => { try { return JSON.parse(t); } catch { return null; } };
  const ELEMENTOS = { fuego: '#ff7a2f', frío: '#7fd8ff', relámpago: '#ffe45c', trueno: '#b9a6ff', ácido: '#a6e34a', veneno: '#7fcf4a', necrótico: '#8a6bd8', radiante: '#ffe9a0', psíquico: '#ff8ad8', fuerza: '#9fb4ff', cura: '#7ff0a0' };
  const elemento = t => Object.keys(ELEMENTOS).find(k => normal(t).includes(normal(k))) || '';
  const LEJOS = /arco|ballesta|honda|dardo|jabalina|cerbatana|pistola|mosquet|arcabuz|lanzarrayos|cañón|virote|flecha/i;
  const TRATO1 = { amigo: 'Aliado', neutral: 'Neutral', enemigo: 'Enemigo' };
  const FONDOS = [['bosque', 'Bosque'], ['camino', 'Camino y río'], ['mazmorra', 'Mazmorra'], ['cueva', 'Cueva'], ['taberna', 'Taberna'], ['nieve', 'Nieve']];

  // ------------------------------------------------------------ quién es cada ficha
  const heroeDe = id => T().heroes.find(y => y.id === id), mio = id => !J.tele && heroeDe(id)?.de === D().yo.uid, lleva = id => mio(id) || !!ficha1(id)?.amo && mio(ficha1(id).amo) || ficha1(id)?.k !== 'enemigo' && !!J.s?.fs.some(y => y.en === id && y.em === 'monta' && mio(y.id)); // su héroe, la mascota de su héroe o lo que monta
  const ficha1 = id => J.s?.fs.find(f => f.id === id) || (jefe() ? J.m?.ocultas.find(f => f.id === id) : null);
  const manda = () => jefe() && !J.mira; // «mira»: quien dirige está viendo el tablero como un jugador
  const todas = () => [...(J.s?.fs || []), ...(manda() && J.m ? J.m.ocultas.map(f => ({ ...f, oculta: true })) : [])];
  const visible = f => (f.t !== 'h' || heroeDe(f.id)) && !V.tapada(f);
  function datos(f) { // lo que se enseña de cada una. De los enemigos, a los jugadores solo les llega cuánta vida les queda, sin números
    if (f.t === 'h') { const x = heroeDe(f.id)?.x || {}; return { n: x.nombre || '?', svg: D().cara(x.svg), c: D().tono(x.color), pg: +x.pg || 0, max: +x.pgmax || 1, ca: x.ca, k: 'heroe', vel: x.vel, sub: `${x.clase || ''} ${x.nivel || ''}` }; }
    const p = manda() ? J.m?.pers[f.id] : f.masc || null;
    return { n: f.n, svg: caraDe(f), c: { amigo: '#7fd08a', neutral: '#e8c65a', enemigo: '#ff6f5e' }[f.k] || '#e8c65a', pg: p ? p.pg : f.v, max: p ? p.max : 1, ca: p?.ca, k: f.k, vel: p?.vel, sub: TRATO1[f.k] || '' };
  }
  // La foto de cada personaje y enemigo sale sola: por su nombre si dice qué es, si no por su ficha, y si es gente corriente,
  // una cara distinta para cada nombre. Quien dirige puede poner otra: «c:clave», una de la app, o «m:clave», una suya
  const DAMAS = ['sacerdotisa', 'veterana'], SENORES = ['campesino', 'noble', 'capitan', 'maton', 'guardia', 'mago'];
  const OFICIOS = [[/taber|posad|cocin|granj|campes|molin|panad|pesca|mercader|tender|comerci/, 'campesino'], [/herrer|minero|lenador|carnicer|estibador|maton/, 'maton'], [/sacerdot|cleri|monj|curand|abad|obisp/, 'sacerdotisa'], [/alcald|noble|senor|dama|conde|duque|baron|rey|reina|princ/, 'noble'], [/sabi|erudit|bibliotec|alquimist|mag[oa]\b/, 'mago'], [/soldad|sargent|guardia|centinela/, 'guardia']];
  function caraDe(f) {
    if (f.bicho && !f.foto) return Q.cara(f.bicho) || caraEnemigo(f.f);
    const [de, k] = (f.foto || '').split(/:(.*)/), puesta = de === 'c' ? CARAS[k] : de === 'm' ? T().fotos[k] : '';
    if (puesta) return puesta;
    const n = normal(f.n), gente = /^(plebeyo|noble)?$/i.test(f.f || '') || f.f === f.n;
    const dice = ENEMIGOS.find(e => { const m = n.match(e[1]); return m && (!m.index || /\W/.test(n[m.index - 1])) && !/[a-z]{2}/.test(n.slice(m.index + m[0].length, m.index + m[0].length + 2)); }); // la palabra entera, que «Leonor» no es un león
    if (dice && CARAS[dice[0]]) return caraEnemigo(f.n);
    if (gente && Object.keys(CARAS).length) { const o = OFICIOS.find(e => e[0].test(n)), xs = /a$/.test(n.split(' ')[0]) ? DAMAS : SENORES; return CARAS[o ? o[1] : xs[[...n].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % xs.length]] || caraEnemigo(f.f || f.n); }
    const c = caraEnemigo(f.f || f.n, f.q);
    return c.startsWith('data:') ? c : CARAS.horror || c;
  }
  const NOMBRES = { arana: 'Araña', arbol: 'Árbol', arpia: 'Arpía', capitan: 'Capitán', necrofago: 'Necrófago', murcielago: 'Murciélago', leon: 'León', jabali: 'Jabalí', dragon: 'Dragón', golem: 'Gólem', gargola: 'Gárgola', mimico: 'Mímico', maton: 'Matón' };
  const comoSeLlama = k => NOMBRES[k] || (k.startsWith('dragon-') ? 'Dragón ' + k.slice(7) : k[0].toUpperCase() + k.slice(1).replace(/-/g, ' '));
  const pasos = v => Math.max(1, Math.round((parseFloat(String(v || '9').replace(',', '.')) || 9) / 1.5));
  // Cuántos cuadros ocupa de lado. Se sabe por su ficha o por su nombre, y quien dirige puede cambiarlo («z»)
  const TALLAS = [[/gargantu|kraken|tarrasca|dragon .*(anciano|antiguo)|sierpe|purpura/, 4], [/\benorme\b|hidra|tiranosaurio|dragon .*adulto|gigante de|mamut|treant|ent\b|behir|roc\b|balor/, 3], [/\bgrande\b|ogro|\btrol|ettin|minotauro|quimera|oso |lobo terrible|cubo gelatinoso|elemental de|arana gigante|dragon|grifo|hipogrifo|centauro|rinoceronte|elefante|mantic|wyvern|guiverno|golem/, 2]], tallas = {};
  const talla = f => f?.gr ? entre(talla0(f) + f.gr, 1, 4) : talla0(f), talla0 = f => { if (!f?.id || f.t === 'h') return 1; if (f.z) return entre(+f.z || 1, 1, 4); if (f.amo) return 1; const k = normal(`${f.q || ''} ${f.f || ''} ${f.n || ''} `); return tallas[k] ??= /\b(cult|jinete|cazador|sacerdot)/.test(k) ? 1 : TALLAS.find(y => y[0].test(k))?.[1] || 1; };
  const celdasDe = (f, [x, y] = f.xy) => { const n = talla(f), xs = []; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) xs.push([x + a, y + b]); return xs; };
  const alto1 = f => TABLEROS.alto(J.s?.fondo, f.xy[0], f.xy[1]) + (f.al || 0), lejos = (a, b) => { const n = Math.max(...[0, 1].map(i => Math.max(b.xy[i] - a.xy[i] - talla(a) + 1, a.xy[i] - b.xy[i] - talla(b) + 1, 0))), v = Math.abs(alto1(a) - alto1(b)) - Math.max(talla(a), talla(b)) + 1; return v > 1 ? Math.max(n, v * 2) : n; }; // de borde a borde, contando la altura: dos niveles ya no se alcanzan con la mano
  const cabeEn = (f, xy) => celdasDe(f, xy).every(([x, y]) => x >= 0 && y >= 0 && x < J.s.cols && y < J.s.filas && (TABLEROS.libre(J.s.fondo, x, y) || vuela(f) && !'#c'.includes(TABLEROS.plano(J.s.fondo)?.g[y]?.[x] || '#')) && !V.cerrada(x, y)), vuela = f => V.tiene(f, 'volando');
  const suTurno = () => J.s?.turno ? J.s.turno.orden[J.s.turno.i] : '';
  // ------------------------------------------------------------ cuánto se puede mover cada uno
  // Fuera de combate, de una vez no se pasa de su velocidad. En combate tiene esa distancia por turno, o el doble si corre.
  // Los muros, el agua y los rivales cierran el paso. «usado» va en la sesión, para que recargar no regale movimiento
  const caido = f => !!f.fuera || datos(f).pg <= 0;
  function quedan(f) { if (caido(f) || V.quieto(f) || f.en && f.em !== 'monta') return 0; const v = CU.velocidad(f), t = J.s.turno; return t ? Math.max(0, v * (t.corre?.includes(f.id) ? 2 : 1) - (t.usado?.[f.id] || 0)) : v; }
  const rival = (a, b) => (a.k === 'enemigo') !== (b.k === 'enemigo');
  function alcanza(f) {
    if (CU.arriba(f)) return CU.alcanza(f, quedan(f));
    const vivos = todas().filter(y => y.id !== f.id && !y.fuera && visible(y) && CU.choca(f, y)), de1 = ys => new Set(ys.flatMap(y => celdasDe(y)).map(c => c.join())), muro = de1(vivos.filter(y => rival(y, f))), ya = de1(vivos), n = talla(f);
    const llega1 = ancho => TABLEROS.alcance(J.s.fondo, J.s.cols, J.s.filas, f.xy, quedan(f), (x, y) => muro.has(`${x},${y}`) || V.cerrada(x, y) || ancho && (!cabeEn(f, [x, y]) || celdasDe(f, [x, y]).some(c => muro.has(c.join()))));
    const vuelo = () => { const q = quedan(f), o = {}; for (let y = f.xy[1] - q; y <= f.xy[1] + q; y++) for (let x = f.xy[0] - q; x <= f.xy[0] + q; x++) if (cabeEn(f, [x, y]) && !muro.has(`${x},${y}`)) o[`${x},${y}`] = Math.max(Math.abs(x - f.xy[0]), Math.abs(y - f.xy[1])); return o; }; // quien vuela va recto por encima de todo menos de los muros
    let out = vuela(f) ? vuelo() : llega1(n > 1); if (n > 1 && Object.keys(out).length < 2) out = llega1(false); // si no cabe por ningún lado, se aprieta y pasa
    for (const k in out) if (celdasDe(f, k.split(',').map(Number)).some(c => ya.has(c.join()))) delete out[k];
    if (V.hayNiebla() && !jefe()) for (const k in out) { const [x, y] = k.split(',').map(Number); if (!V.conocido(x, y)) delete out[k]; }
    delete out[f.xy.join()];
    return out;
  }
  function gasta(f, n) { const t = J.s.turno; if (t) t.usado = { ...t.usado, [f.id]: (t.usado?.[f.id] || 0) + n }; }
  const mias = () => (J.s?.fs || []).filter(f => f.t === 'h' && mio(f.id));

  // ------------------------------------------------------------ mandar y guardar
  let avisado = 0;
  function espera2() { // los jugadores dependen del aparato de quien dirige: si no contesta, que lo sepan
    const t = Date.now();
    if (!jefe()) setTimeout(() => { if (J.abierta && J.oido < t && Date.now() - avisado > 3e4) { avisado = Date.now(); aviso('Quien dirige no tiene el tablero abierto o se ha quedado sin conexión. Se hará cuando vuelva.', true); } }, 7000);
  }
  const suceso = (t, x, d, n = 0) => { if (/^@(mueve|ataque|magia|fin|corre|toca|empuja|lanza|brinca|mani|cuerpo)/.test(t)) espera2(); const { f, MC, yo, quienSoy } = D(); return f.addDoc(MC(J.c, 'tiradas'), { de: yo.uid, quien: quienSoy(), t: t.slice(0, 80), n: Math.round(n) || 0, d: (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 200), x: String(x || '').slice(0, 120), cuando: f.serverTimestamp() }); };
  let luego;
  // ------------------------------------------------------------ deshacer, para quien dirige
  // Antes de cada cambio se guarda cómo estaba el tablero. Lo que ya se ha dado (bolsas, cofres, tiendas, misiones) no se toca,
  // y un cambio de mapa empieza de cero. La vida de cada héroe está en el aparato de su jugador: se le manda la diferencia
  const ATRAS = { s: ['fs', 'turno', 'niebla', 'visto', 'puertas', 'cuenta', 'hechos', 'cosas', 'reloj', 'heroicos', 'hora'], m: ['pers', 'ocultas', 'trampas'] };
  const heridas = ya => (J.s.buzon || []).filter(b => (b.que === 'dano' || b.que === 'cura') && !ya?.has(b.id));
  const copia1 = () => ({ s: Object.fromEntries(ATRAS.s.map(k => [k, J.s[k] ?? null])), m: Object.fromEntries(ATRAS.m.map(k => [k, J.m[k] ?? null])) });
  function pgDe(id, bz) { // su vida contando lo que tiene pendiente de recoger
    const x = heroeDe(id)?.x; if (!x) return null;
    const max = +x.pgmax || 1, r = new Set(x.recib || []);
    return bz.reduce((n, b) => b.para !== id || r.has(b.id) ? n : entre(n + (b.que === 'cura' ? b.n : -b.n), 0, max), +x.pg || 0);
  }
  function apuntaAtras() {
    const c = copia1(), { visto, ...solo } = c.s, t = JSON.stringify(c), firma = JSON.stringify([solo, c.m]), bz = heridas(), mapa = J.s.fondo + J.s.cols + '×' + J.s.filas, h = J.hecho;
    if (!h || h.ini !== J.s.ini || h.mapa !== mapa) J.atras = [];
    else if (h.firma !== firma || heridas(h.ids).length) { const antes = bz.filter(b => h.ids.has(b.id)); J.atras = [...J.atras, { t: h.t, ids: h.ids, pg: Object.fromEntries(T().heroes.map(y => [y.id, pgDe(y.id, antes)])) }].slice(-20); }
    J.hecho = { ini: J.s.ini, mapa, firma, t, ids: new Set(bz.map(b => b.id)) };
  }
  function deshace() {
    const z = J.atras?.pop(); if (!z) return aviso('No hay nada que deshacer.');
    const c = JSON.parse(z.t), saqueados = new Map(J.s.fs.filter(f => f.sq || f.lo).map(f => [f.id, f])), dados = new Set(heridas(z.ids).map(b => b.para)), bz = heridas();
    const vuelta = [...dados].map(id => [id, (z.pg[id] ?? 0) - (pgDe(id, bz) ?? 0)]).filter(([id, n]) => n && z.pg[id] != null && heroeDe(id));
    Object.assign(J.s, c.s); Object.assign(J.m, c.m); J.m.ocultas ||= [];
    for (const f of J.s.fs) { const y = saqueados.get(f.id); if (y) { delete f.sq; delete f.lo; if (y.sq) f.sq = 1; else f.lo = y.lo; } } // lo que ya han cogido está en una bolsa: no vuelve al cuerpo
    J.s.buzon = [...J.s.buzon, ...vuelta.map(([id, n]) => ({ id: nuevoId(), para: id, que: n > 0 ? 'cura' : 'dano', n: Math.abs(n) }))].slice(-80);
    J.s.rev = (J.s.rev || 0) + 1; J.antes = {}; J.modo = null;
    const sigue = J.m.auto && J.s.turno && ficha1(suTurno())?.t !== 'h'; if (sigue) J.m.auto = false; // si no, el enemigo volvería a hacerlo al momento
    J.hecho = null; const quedan = J.atras; apuntaAtras(); J.atras = quedan;
    guarda(); heroes();
    if (J.s.fase === 'juego' && Date.now() - (J.dicho1 || 0) > 15000 && (J.dicho1 = Date.now())) suceso('@habla *', '', 'Quien dirige deshace lo último.').catch(e => console.error(e));
    aviso('Deshecho.' + (sigue ? ' Los enemigos ya no juegan solos: actívalo otra vez en «Más».' : ''));
  }
  function guarda(ya) { // solo quien dirige
    if (!jefe()) return;
    CU.revisa(); V.apuntaVisto(); Q.dondeEstan(); apuntaAtras(); pinta1(); recoge();
    clearTimeout(luego);
    const c = J.c, s = J.s, m = J.m, va = () => { const { f, M1 } = D(); return Promise.all([f.setDoc(M1(c, 'vivo', 'sesion'), { j: JSON.stringify(s) }), f.setDoc(M1(c, 'vivo', 'master'), { j: JSON.stringify(m) })]).catch(e => { console.error(e); aviso('No he podido guardar la partida. Mira la conexión.', true); }); };
    if (ya) return va();
    luego = setTimeout(va, 120);
  }

  // ------------------------------------------------------------ lo que llega de la nube
  function llega(c, docs) {
    if (J.c !== c) Object.assign(J, { c, s: null, m: null, vistos: null, porver: [], elegida: '', modo: null, turno: '' });
    const s = lee1(docs.sesion || ''), m = lee1(docs.master || '');
    if (jefe() && J.s && s && s.ini === J.s.ini) return; // quien dirige ya lo tiene, y más nuevo
    if (!s || !Array.isArray(s.fs)) return;
    s.cols = entre(+s.cols || 24, 8, 90); s.filas = entre(+s.filas || 16, 8, 60); s.buzon ||= [];
    s.fs = s.fs.slice(0, 100).filter(f => f && Array.isArray(f.xy)).map(f => ({ ...f, id: String(f.id), n: String(f.n || ''), xy: [entre(+f.xy[0] || 0, 0, s.cols - 1), entre(+f.xy[1] || 0, 0, s.filas - 1)] }));
    const nueva = s.ini !== J.s?.ini, antes1 = J.s;
    J.oido = Date.now();
    J.s = s;
    if (jefe()) J.m = m && m.pers ? (m.nube ? m : { ...m, hasta: 0, nube: 1 }) : { pers: {}, ocultas: [], vistos: [], hasta: 0, nube: 1 };
    if (!nueva && !jefe()) V.llega(antes1, s);
    if (s.fase === 'juego' || s.fase === 'prepara' && jefe()) {
      if (nueva && J.salida !== s.ini) entra(localStorage['forjados-intro-' + c] !== s.ini);
      else if (J.abierta) pinta1();
      recoge();
      if (nueva) { heroes(); sucesos(); } // los héroes y lo que han pedido los jugadores pueden haber llegado antes que el tablero
    } else if (J.abierta) { cierraJuego(); if (!jefe() && s.resumen) V.resumen(s.resumen); else if (!jefe()) aviso('La partida se ha guardado. Seguiréis donde lo habéis dejado.'); }
  }
  function heroes() { // ha cambiado algún héroe: los nuevos entran al tablero y los que se van, salen
    if (!J.s) return;
    if (jefe() && ['juego', 'prepara'].includes(J.s.fase)) {
      const van = new Set(T().heroes.map(y => y.id)), antes = J.s.fs.length;
      if (van.size) J.s.fs = J.s.fs.filter(f => f.t !== 'h' || van.has(f.id));
      let otra = antes !== J.s.fs.length; if (van.size && Q.huerfanas(van)) otra = true;
      for (const y of T().heroes) if (!J.s.fs.some(f => f.id === y.id)) { J.s.fs.push({ id: y.id, t: 'h', xy: hueco(...llegada()) }); alTurno(y.id); otra = true; }
      if (otra) return guarda();
    }
    if (J.abierta) pinta1();
  }
  const sitio = (x, y) => { const p = TABLEROS.plano(J.s.fondo); return !p || p.zona.has(y * p.cols + x) && !V.bajoTecho(x, y); }; // se puede estar ahí y llegar andando
  const llegada = () => J.llega || TABLEROS.plano(J.s.fondo)?.entrada || [Math.floor(J.s.cols / 2) - 2, J.s.filas - 3];
  function hueco(x, y, n = 1) { // el sitio libre más cercano, para algo de n cuadros de lado
    const ya = new Set(todas().flatMap(f => celdasDe(f)).map(c => c.join())), cabe = ([a, b]) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (a + i >= J.s.cols || b + j >= J.s.filas || ya.has(`${a + i},${b + j}`) || !sitio(a + i, b + j)) return false; return true; };
    for (let r = 0; r < 40; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const p = [x + a, y + b]; if (Math.max(Math.abs(a), Math.abs(b)) === r && p[0] >= 0 && p[1] >= 0 && p[0] < J.s.cols && p[1] < J.s.filas && cabe(p)) return p; }
    return n > 1 ? hueco(x, y, n - 1) : [0, 0];
  }
  function sucesos() { // T.tiradas trae lo último que ha pasado, lo nuevo primero
    if (!J.s) return;
    const xs = T().tiradas.filter(y => y.id).slice().reverse(), primera = !J.vistos;
    J.vistos ||= new Set();
    for (const ev of xs) {
      const nuevo = !J.vistos.has(ev.id);
      J.vistos.add(ev.id); if (nuevo) W.apunta(ev);
      if (!ev.t?.startsWith('@')) { if (nuevo && !primera && J.abierta) { dadoDe(ev.quien, ev.n, ev.t); if (ev.de !== D().yo.uid) C.rueda(ev.quien, 'tira ' + ev.t, ev.ds, ev.n); } continue; }
      if (nuevo && !primera && J.abierta) anima(ev).catch(e => console.error(e));
      if (jefe() && ['juego', 'prepara'].includes(J.s.fase) && T().puestos) cumple(ev); // sin los héroes delante no se sabe de quién es cada ficha
    }
    if (J.abierta) { pintaCronica(); C.lista(); }
  }
  const antesDe = f => ({ ...f, ...J.antes[f.id] }); // la animación la mueve antes de que se compruebe si podía
  const cosas = ev => lee1(ev.d) || {};
  const suyo = (ev, id) => ev.de === x1()?.jefe || (heroeDe(id) || heroeDe(ficha1(id)?.amo))?.de === ev.de || ficha1(id)?.k !== 'enemigo' && !!CU.jinete(ficha1(id) || {}) && heroeDe(CU.jinete(ficha1(id)).id)?.de === ev.de; // nadie mueve la ficha de otro

  // ------------------------------------------------------------ el aparato del máster cumple lo que piden los jugadores
  function cumple(ev) {
    const t = !ev.enviando && ev.cuando?.toMillis?.() || 0; // la hora la pone siempre la nube: el reloj de cada aparato puede ir mal
    if (J.m.vistos.includes(ev.id) || t && t < J.m.hasta - 9e4) return;
    J.m.vistos = [...J.m.vistos.slice(-90), ev.id]; J.m.hasta = Math.max(J.m.hasta, t);
    const d = cosas(ev), que = ev.t.split(' ')[0], s = J.s;
    if (que !== '@habla' && que !== '@chat') setTimeout(() => { const { f, M1 } = D(); f.deleteDoc(M1(J.c, 'tiradas', ev.id)).catch(() => {}); }, 25000); // los movimientos no hace falta guardarlos
    if (que === '@mueve' && suyo(ev, d.i)) {
      const f = ficha1(d.i), n = f && Array.isArray(d.p) && (!s.turno || suTurno() === f.id) ? alcanza(antesDe(f))[d.p.join()] : undefined;
      if (n) { const de = { xy: f.xy, al: f.al || 0, ...J.antes[f.id] }; f.xy = de.xy; f.al = de.al || undefined; CU.va(f, d.p.map(Number)); gasta(f, n); G.oportunidad(f, de); F.cruza(f, de.xy); V.pisa(f, de.xy); CU.siguen(f); } else if (f) { const de = J.antes[f.id]; if (de) CU.va(f, de.xy, de.al || 0); s.rev = (s.rev || 0) + 1; } // no llega: que vuelva a donde estaba en todas las pantallas
      if (f) { delete J.antes[f.id]; guarda(); }
    } else if (que === '@corre' && suyo(ev, d.i) && s.turno && suTurno() === d.i) { s.turno.corre = [...new Set([...(s.turno.corre || []), d.i])]; guarda(); }
    else if (que === '@ataque' && suyo(ev, d.de)) {
      const a = ficha1(d.a);
      if (!a) return guarda();
      const quien1 = ficha1(d.de), ca = (+datos(a).ca || 10) + (quien1 && d.k !== 'golpe' ? G.cobertura(quien1, a) : 0), da = d.r === 20 || (d.r !== 1 && ev.n >= ca);
      if (d.r === 20) V.cuenta(d.de, 'x', 1);
      if (d.e && d.k === 'magia') F.elemento(d.e, celdasDe(a), a.xy);
      da ? aplica(d.a, +d.n || 0, d.de) : d.r !== 1 && CU.golpeEscudo(a, +d.n || 0, d.de) || efecto(d.a, d.r === 1 ? '¡Pifia!' : '¡Falla!', 'falla');
      RG.gasta(quien1, d.k === 'magia' ? RG.tipo(hech1(ev.x)) : 'a', d.k === 'magia' ? '' : 'ataque'); G.trasAtaque(quien1, a, d, da); if (d.fx && da) FX.cumple(ev.x, d, quien1, null, '', 13);
      guarda();
    } else if (que === '@zona' && suyo(ev, d.de)) { RG.gasta(ficha1(d.de), RG.tipo(hech1(ev.x))); Z.cumple(ev, d); const a1 = ficha1(d.de); if (a1 && Array.isArray(d.p) && Array.isArray(d.z)) { const z1 = [String(d.z[0]), entre(+d.z[1] || 1, 1, 24)]; if (['radio', 'cubo'].includes(z1[0]) || z1[0] === 'muro' || z1[0] === 'linea' || z1[0] === 'cono') FX.cumple(ev.x, d, a1, Z.celdas(z1, a1.xy, d.p.map(Number)), dados1(ev.x), +d.cd || 13); } guarda();
    } else if (que === '@magia' && suyo(ev, d.de)) {
      RG.gasta(ficha1(d.de), RG.tipo(hech1(ev.x))); RG.hechizo(ev.x, d, ficha1(d.de) || {}); H.cumple(ev, d); FX.cumple(ev.x, d, ficha1(d.de), null, dados1(ev.x), +d.cd || 13); const est = V.HECHIZO.find(y => y[0].test(ev.x)), bl = est && ficha1(d.a);
      if (bl) V.pone(bl, est[1], 5);
      if (d.e && d.k !== 'cura' && ficha1(d.a)) F.elemento(d.e, celdasDe(ficha1(d.a)), ficha1(d.a).xy);
      if (d.k === 'cura') aplica(d.a, -(+d.n || 0), d.de);
      else if (d.n > 0) { J.porver.push({ ...d, nombre: ev.x, quien: datos(ficha1(d.de) || { n: ev.quien }).n }); tarda1(); }
      guarda();
    } else if (CU.cumple(que, d, ev, id => suyo(ev, id)) || V.cumple(que, d, id => suyo(ev, id)) || N.cumple(que, d, ev, id => suyo(ev, id)) || Q.cumple(que, d, ev, id => suyo(ev, id)) || E.cumple(que, d, ev, id => suyo(ev, id)) || F.cumple(que, d, ev, id => suyo(ev, id)) || G.cumple(que, d, ev, id => suyo(ev, id)) || S1.cumple(que, d, ev, id => suyo(ev, id)) || RG.cumple(que, d, ev, id => suyo(ev, id)) || H.contra(que, d, ev, id => suyo(ev, id)) || FX.cumple1(que, d, id => suyo(ev, id))) return;
    else if (que === '@fin' && suyo(ev, suTurno())) pasaTurno();
    else if (que === '@da' && suyo(ev, d.i) && heroeDe(d.a)) { s.buzon = [...s.buzon, { id: nuevoId(), para: d.a, que: 'da', o: String(d.o || '').slice(0, 80), c: 1 }].slice(-80); guarda(); }
    else if (que === '@elige' && s.dial?.id === d.d) { s.dial.votos = { ...s.dial.votos, [ev.de]: [entre(+d.o || 0, 0, 3), ev.quien] }; guarda(); }
  }
  const hech1 = n => S.t.hechizos.find(y => y.k === n);
  const dados1 = n => (S.t.hechizos.find(y => y.k === n)?.t.match(/\d+d\d+/) || [''])[0];
  const efecto = (a, txt, k) => suceso('@efecto', txt, { a, k }).catch(e => console.error(e));
  function aplica(id, n, de) { // n: daño, o cura si es negativo
    const f = ficha1(id); let queda = null;
    if (!f || !n || !RG.antes(f, n)) return;
    V.cuenta(de, n > 0 ? 'd' : 'c', Math.abs(n));
    if (n > 0 && f.est?.dormido) V.pone(f, 'dormido', 0);
    if (f.t === 'h') J.s.buzon = [...J.s.buzon, { id: nuevoId(), para: id, que: n > 0 ? 'dano' : 'cura', n: Math.abs(n) }].slice(-80), n > 0 && +datos(f).pg > 0 && pgDe(id, heridas()) === 0 && Q.hecho('cae', datos(f).n);
    else {
      const p = J.m.pers[id];
      if (!p) return;
      if (p.pg > 0 && p.pg - n <= 0) { V.cuenta(de, 'k', 1); if (f.k === 'enemigo') Q.hecho('vence', ficha1(de) ? datos(ficha1(de)).n : '', f.n); suceso('@muere', f.n, { a: id }); queda = f; }
      const vida0 = p.pg; p.pg = entre(p.pg - n, 0, p.max); if (p.jefe) N.fases(f, vida0).catch(e => console.error(e)); f.v = Math.round(p.pg / p.max * 20) / 20; if (p.pg && !f.v) f.v = .05;
      f.fuera = p.pg <= 0; if (queda && f.fuera) G.alMorir(f); if (f.masc) f.masc.pg = p.pg;
    }
    if (n > 0) FX.golpeado(f, n); efecto(id, (n > 0 ? '−' : '+') + Math.abs(n), n > 0 ? 'dano' : 'cura');
  }
  const tarda1 = () => setTimeout(() => { if (J.abierta && J.porver.length && !$('.capa')) resuelve(); }, H.espera()); // primero se ve el hechizo, y después se reparte
  function resuelve() { // un hechizo con salvación: quien dirige dice a quién le da y cuánto
    const p = J.porver[0], a = p && ficha1(p.a);
    if (!p) return;
    if (p.xs) return Z.reparte(p);
    if (!a) { J.porver.shift(); return pinta1(); }
    const cerca = todas().filter(f => visible(f) && (f.id === p.a || p.z && lejos(f, a) <= 4)).sort((q, r) => lejos(q, a) - lejos(r, a));
    const e = capa(h`<p><b>${p.quien}</b> lanza <b>${p.nombre}</b>: ${p.n} de daño${p.e && ` de ${p.e}`}. ${p.cd > 0 && `Quien tenga que salvarse necesita ${p.cd} o más.`}</p><div class="j-reparte">${cerca.map(f => { const x = datos(f); return h`<label>${foto(x.svg)}<span><b>${x.n}</b><small>${f.id === p.a ? 'Es a quien apunta' : `A ${metros(lejos(f, a))}`}</small></span>${elige('d-' + f.id, [['1', 'Todo'], ['.5', 'La mitad'], ['0', 'Nada']], f.id === p.a || x.k === 'enemigo' && f.k !== undefined ? '1' : '0')}</label>`; })}</div>`, { titulo: 'Reparte el daño', pie: h`${boton('cerrar', '', 'Luego', 'suave')}${boton('pt_reparte', 'ok', 'Aplicar')}` });
    e.p = p;
  }
  const alTurno = id => { const t = J.s.turno; if (t && !t.orden.includes(id)) t.orden.push(id); }; // quien se une con el combate empezado va el último
  function pasaTurno() {
    const t = J.s.turno;
    if (!t) return;
    for (let i = 0; i < t.orden.length; i++) { t.i++; if (t.i >= t.orden.length) { t.i = 0; t.ronda++; for (const k in t.usado || {}) if (!t.orden.includes(k)) { delete t.usado[k]; t.corre = (t.corre || []).filter(y => y !== k); } } const f = ficha1(t.orden[t.i]); if (f && !f.fuera && visible(f)) break; }
    const id = suTurno(); if (t.usado) delete t.usado[id]; t.corre = (t.corre || []).filter(y => y !== id);
    F.alEmpezar(ficha1(id)); FX.empieza(ficha1(id)); CU.empieza(ficha1(id)); V.empiezaTurno(ficha1(id)); if (t.i === 0) { E.arde(); G.ronda(); FX.ronda(); RG.ronda(); } guarda();
  }

  // ------------------------------------------------------------ mi héroe recoge lo que le ha pasado, y su bolsa
  const extra = id => (T().extra[J.c] ||= {})[id] ||= { bolsa: [], monedas: 0, recib: [] };
  function recoge() { J.recoge = J.recoge.then(recoge1).catch(e => console.error(e)); }
  async function recoge1() {
    if (!J.s || !M.listo || J.tele) return;
    const c = J.c, suyos = Object.keys(await D().mios(c));
    for (const id of suyos) {
      const e = extra(id), xs = J.s.buzon.filter(b => b.para === id && !e.recib.includes(b.id));
      if (!xs.length || !heroe(id)) continue;
      T().sucio.add(id);
      for (const b of xs) {
        e.recib = [...e.recib, b.id].slice(-120);
        if (b.que === 'dano' || b.que === 'cura') await pide('partida', { ident: id, que: b.que, n: Math.abs(+b.n) || 0 });
        else if (await N.recoge(b, id, e)) continue;
        else if (b.que === 'da') { mete(e, b.o, b.c); if (J.abierta) { suena('cura'); aviso(`${heroe(id).nombre} recibe: ${b.o === '¤' ? `${b.c} monedas` : `${b.c > 1 ? b.c + ' × ' : ''}${b.o}`}.`); } }
      }
      await refresca(); delete J.fichas[id];
      try { await D().pon(c, id, true); } finally { T().sucio.delete(id); }
    }
    if (J.abierta) pinta1();
  }
  function mete(e, o, c) {
    c = entre(Math.round(+c) || 1, 1, 99999);
    if (o === '¤') { e.monedas = (e.monedas || 0) + c; return; }
    o = String(o).trim().slice(0, 80);
    const ya = e.bolsa.find(y => normal(y.n) === normal(o));
    if (ya) ya.c += c; else if (o) e.bolsa = [...e.bolsa, { n: o, c }].slice(-60);
  }
  function verBolsa(id) {
    const e = extra(id), x = heroeDe(id)?.x || {};
    const ya = $('.capa.j-bolsa'), cuerpo = h`<p class="nota">Lo que ${x.nombre} consigue en esta partida. Se queda guardado aquí hasta la próxima, aparte de su mochila.</p><div class="j-monedas"><b>¤</b><input name="monedas" inputmode="numeric" maxlength="6" value="${e.monedas || 0}" aria-label="Monedas" data-pt="monedas" data-id="${id}"><span>monedas</span></div>
      ${e.bolsa.length ? h`<div class="bolsa">${e.bolsa.map((o, i) => h`<button type="button" class="cosa" data-a="pt_cosa" data-id="${id}" data-i="${i}">${dibujoCosa(o.n, 'objetos')}${o.c > 1 && h`<i>${o.c}</i>`}<b>${o.n}</b></button>`)}</div>` : h`<p class="centrada">Todavía está vacía.</p>`}
      <div class="con-boton">${campo('Meter algo', entrada('cosa', '', 'maxlength="80" placeholder="Llave oxidada"'))}${boton('pt_mete', 'crear', 'Meter', 'suave', { id })}</div>`;
    if (ya) { $('.cuerpo', ya).innerHTML = val(cuerpo); return; }
    capa(cuerpo, { titulo: 'Bolsa de la partida', clase: 'j-bolsa', color: D().tono(x.color) });
  }
  const guardaBolsa = async id => { T().sucio.add(id); try { await D().pon(J.c, id, true); } finally { T().sucio.delete(id); } }; // «sucio»: que lo que llegue de la nube no pise lo que se está guardando

  // ------------------------------------------------------------ la pantalla
  const caja = () => $('#juego');
  async function entra(conIntro) {
    J.abierta = true; J.salida = ''; J.ocupado = {};
    if (jefe() && J.m && J.hecho?.ini !== J.s.ini) apuntaAtras(); // de aquí parte lo que se puede deshacer
    if (!caja()) {
      const e = document.createElement('div');
      e.id = 'juego';
      e.innerHTML = '<div class="j-campo" tabindex="0" aria-label="Tablero"><div class="j-tab"><div class="j-suelo"></div><div class="j-cosas"></div><div class="j-pasos"></div><div class="j-fichas"></div><div class="j-fx"></div></div></div><header class="j-cab"></header><div class="j-grupo"></div><div class="j-cron" aria-live="polite"></div><div class="j-banda" hidden></div><div class="j-dados"></div><div class="j-dial" hidden></div><footer class="j-hud"></footer>';
      document.body.append(e);
      $('.j-tab', e).addEventListener('click', toca); CU.arrastra($('.j-tab', e)); $('.j-tab', e).addEventListener('pointermove', ev => { const m = J.modo; if (m?.que !== 'zona' || m.p || ev.pointerType === 'touch') return; const r = $('.j-tab').getBoundingClientRect(), q = [Math.floor((ev.clientX - r.left) / J.l), Math.floor((ev.clientY - r.top) / J.l)]; if (m.ve?.join() === q.join()) return; m.ve = q; pintaPasos(); }); W.monta(e);
    }
    document.body.classList.add('jugando');
    J.l ||= innerWidth < 700 ? 44 : 60;
    J.suelo = ''; J.dicho = ''; J.ambiente = ''; J.cosasYa = ''; J.nieblaYa = '';
    $('.j-fichas').innerHTML = '';
    J.elegida ||= mias()[0]?.id || '';
    pinta1(); pintaCronica(); centra(J.elegida, true);
    (async () => { for (let i = 0; i < 40 && !CARAS.goblin; i++) await espera1(300); pinta1(); })(); // los retratos pueden llegar después que el tablero
    if (conIntro) { localStorage['forjados-intro-' + J.c] = J.s.ini; intro(); }
  }
  function cierraJuego() { J.abierta = false; J.mira = false; R.calla(); J.modo = null; caja()?.remove(); $('.j-intro')?.remove(); document.body.classList.remove('jugando'); }
  function intro() {
    const e = document.createElement('div'), hs = T().heroes.slice(0, 6);
    e.className = 'j-intro';
    e.innerHTML = h`<div class="j-cielo"></div><div class="j-chispas">${Array.from({ length: 26 }, (_, i) => h`<i style="--x:${(i * 37) % 100};--d:${(i * 13) % 30 / 10}s;--t:${3 + i % 4}s"></i>`)}</div><div class="j-titulo"><small>${J.s.veces > 1 ? 'La aventura continúa' : 'Comienza la aventura'}</small><h1>${J.s.titulo}</h1></div><div class="j-desfile">${hs.map((y, i) => h`<figure style="--i:${i};--c:${D().tono(y.x.color)}">${foto(D().cara(y.x.svg))}<figcaption>${y.x.nombre}</figcaption></figure>`)}</div><button type="button" class="bt suave">Entrar</button>`.t;
    document.body.append(e);
    suena('combate'); suena('nivel', 0, 1.2);
    const fin = () => { if (!e.isConnected) return; e.classList.add('sale'); setTimeout(() => e.remove(), 600); centra(J.elegida); };
    e.onclick = fin; setTimeout(fin, 6500);
  }
  async function suelo() {
    const s = J.s, mia = s.fondo === 'mia', llano = B.puesto(), clave = mia ? 'mia' + T().fondo.length : `${s.fondo}${llano ? '|3d' : ''}`;
    if (J.suelo === clave) return;
    const cambio = !!J.suelo; J.suelo = clave; $('.j-tab')?.classList.add('espera'); // a oscuras mientras se dibuja el sitio nuevo
    const u = mia ? T().fondo : TABLEROS.hay(s.fondo) ? await TABLEROS.imagen(s.fondo, llano) : await suelo2(String(s.fondo)), e = $('.j-suelo');
    if (!e || J.suelo !== clave) return;
    if (u) e.style.backgroundImage = `url(${u})`;
    $('.j-tab').classList.remove('espera');
    if (cambio) centra(J.elegida, true);
    if (cambio && TABLEROS.hay(s.fondo)) banda(TABLEROS.plano(s.fondo).n);
  }
  const GRANDES = {};
  async function suelo2(que) { // los mismos suelos del mapa de combate, el doble de anchos
    if (!DIBUJA[que]) que = 'camino';
    if (GRANDES[que]) return GRANDES[que];
    const [c, g] = lienzo(24 * CU, 16 * CU);
    if (que === 'taberna' || que === 'mazmorra') { const [q, k] = lienzo(12 * CU, 16 * CU); DIBUJA[que](k, semilla('mapa ' + que), q.width, q.height); g.drawImage(q, 0, 0); g.save(); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(q, 0, 0); g.restore(); } else DIBUJA[que](g, semilla('tablero ' + que), c.width, c.height);
    return GRANDES[que] = await enUrl(await enBlob(c));
  }
  function pinta1() {
    const s = J.s, e = caja();
    if (!J.abierta || !e || !s) return;
    if (J.turno !== suTurno() + (s.turno?.ronda || '')) { // empieza el turno de alguien
      J.turno = suTurno() + (s.turno?.ronda || ''); J.modo = null;
      const f = ficha1(suTurno());
      if (f && s.turno) { banda(lleva(f.id) ? (f.amo ? `¡Le toca a ${f.n}!` : '¡Te toca!') : `Turno de ${datos(f).n}`, lleva(f.id)); if (jefe() && f.t !== 'h' || lleva(f.id)) J.elegida = f.id; centra(f.id); }
    }
    if (!J.elegida && !jefe() && mias().length) { J.elegida = mias()[0].id; setTimeout(() => centra(J.elegida, true)); }
    E.aplicaMapa(); if (J.tele) J.l = W.cabe();
    const tab = $('.j-tab', e);
    tab.style.setProperty('--cols', s.cols); tab.style.setProperty('--filas', s.filas); tab.style.setProperty('--l', J.l + 'px');
    suelo().catch(x => console.error(x));
    const cajon = $('.j-fichas', e), quedan = new Set();
    for (const f of todas()) {
      if (!visible(f)) continue;
      quedan.add(f.id);
      let p = $(`[data-id="${CSS.escape(f.id)}"]`, cajon);
      const x = datos(f), clase = `j-f k-${x.k}${f.fuera || x.pg <= 0 ? ' fuera' : ''}${f.oculta ? ' oculta' : ''}${S1.brilla(f) ? ' botin' : ''}${f.muerto ? ' muerto' : ''}${suTurno() === f.id ? ' aqui' : ''}${Object.keys(f.est || {}).map(e => ' e-' + normal(e).replace(/ /g, '-')).join('')}${J.elegida === f.id ? ' elegida' : ''}${f.gr < 0 ? ' mini' : ''}${X1.clase(f)}${CU.clase(f)}${/^#[0-9a-f]{6}$/i.test(f.tinte || '') ? ' tinte' : ''}`;
      if (!p) { p = document.createElement('button'); p.type = 'button'; p.dataset.id = f.id; p.innerHTML = '<span class="j-c"></span><span class="vida"><i></i></span><b></b><span class="j-est"></span>'; cajon.append(p); p.classList.add('llega'); setTimeout(() => p.classList.remove('llega'), 800); }
      if (p.dataset.svg !== x.svg) { p.dataset.svg = x.svg; $('.j-c', p).innerHTML = val(foto(x.svg)); }
      p.className = clase + (p.classList.contains('anda') ? ' anda' : '') + (p.classList.contains('llega') ? ' llega' : '');
      p.style.setProperty('--c', x.c); p.style.setProperty('--z', talla(f)); if (f.tinte) p.style.setProperty('--tinte', /^#[0-9a-f]{6}$/i.test(f.tinte) ? f.tinte : '');
      $('.vida i', p).style.width = entre(x.pg / x.max * 100, 0, 100) + '%';
      $('.vida', p).className = 'vida' + (x.pg / x.max <= .25 ? ' poca' : x.pg / x.max <= .5 ? ' media' : '');
      $('b', p).textContent = x.n; p.setAttribute('aria-label', `${x.n}. ${x.sub}`);
      const alta = F.alt(f.xy), est = CU.altura(f) + (alta > 0 && !f.al ? `<i class="alto" title="En alto">▲${alta}</i>` : '') + V.insignias(f); if (p.dataset.est !== est) { p.dataset.est = est; $('.j-est', p).innerHTML = est; }
      anda(p, f.xy, f);
    }
    for (const p of [...cajon.children]) if (!quedan.has(p.dataset.id)) p.remove();
    pintaCab(); pintaHud(); pintaPasos(); pintaDial(); V.pinta(); Q.pinta(); E.pinta(); G.pinta(); CU.pinta(); FX.pinta(); RG.pinta(); B.pinta(); S1.pinta(); X1.pinta(); W.pon(); N.pinta(); Y.pinta(); X.pinta(); R.pinta();
    if (J.tele) W.enfoca();
  }
  function anda(p, [x, y], f2) {
    const antes = p.dataset.xy, tr = f2?.tr;
    if (tr && p.dataset.tr !== String(tr.n)) { const nuevo = !p.dataset.tr && !p.dataset.visto; p.dataset.tr = tr.n; if (antes && !nuevo) { p.dataset.xy = `${x},${y}`; CU.arco(p, antes.split(',').map(Number), [x, y], tr, f2); p.style.setProperty('--x', x); p.style.setProperty('--y', y); return; } } p.dataset.visto = 1;
    if (antes === `${x},${y}`) return;
    p.dataset.xy = `${x},${y}`;
    if (antes) {
      const [a, b] = antes.split(',').map(Number), ruta = Math.max(Math.abs(x - a), Math.abs(y - b)) > 16 ? [[x, y]] : camino([a, b], [x, y]), ms = entre(ruta.length * 170, 260, 2300);
      p.style.transitionDuration = '0s';
      p.animate([[a, b], ...ruta].map(([q, r]) => ({ left: q * J.l + 'px', top: r * J.l + 'px' })), { duration: ms }); // por donde pisa, rodeando muros
      ruta.forEach(([q, r], i) => setTimeout(() => { if (!J.abierta) return; const f1 = ficha1(p.dataset.id), u = ruta[i - 1] || [a, b]; if (f1) X1.pisa(p, f1, [q, r], i, Math.atan2(r - u[1], q - u[0])); if (i % 2 === 0) suena('paso'); }, ms * (i + .5) / ruta.length)); p.classList.add('anda'); $('.j-c', p).classList.toggle('izq', x < a);
      J.ocupado[p.dataset.id] = Math.max(J.ocupado[p.dataset.id] || 0, Date.now() + ms);
      clearTimeout(p.fin); p.fin = setTimeout(() => p.classList.remove('anda'), ms);
    }
    p.style.setProperty('--x', x); p.style.setProperty('--y', y);
  }
  const camino = (a, b) => TABLEROS.camino(J.s.fondo, J.s.cols, J.s.filas, a, b, V.cerrada);
  const medioLibre = () => [$('.j-campo').clientWidth / 2, Math.max(150, ($('.j-hud').offsetTop + 130) / 2)]; // el centro de lo que se ve, entre la cabecera y el menú de abajo
  function centra(id, ya) {
    const f = ficha1(id) || J.s?.fs[0], c = $('.j-campo'), t = $('.j-tab');
    if (J.tele) return W.enfoca();
    if (!f || !c) return;
    const [x, y] = medioLibre();
    c.scrollTo({ left: t.offsetLeft + (f.xy[0] + talla(f) / 2) * J.l - x, top: t.offsetTop + (f.xy[1] + talla(f) / 2) * J.l - y, behavior: ya ? 'auto' : 'smooth' });
  }
  function pintaCab() {
    const s = J.s, t = s.turno;
    $('.j-cab').innerHTML = h`<button type="button" class="redondo" data-a="pt_sale" aria-label="Salir del tablero">${ico('atras')}</button><div><b>${s.titulo}</b><small>${t ? `Ronda ${t.ronda} · Le toca a ${datos(ficha1(suTurno()) || { t: 'n', n: 'nadie', v: 1 }).n}` : 'Explorando'}</small></div>${boton('pt_misiones', 'escribir', `Misiones${(s.misiones || []).some(m => m.e === 'a') ? ` (${s.misiones.filter(m => m.e === 'a').length})` : ''}`, 'chico suave j-mis')}<button type="button" class="redondo" data-a="pt_vista" aria-label="Vista y registro" title="Vista y registro">${ico('menu')}</button><button type="button" class="redondo j-chatea" data-a="pt_chat" aria-label="Chat">${ico('chat')}${C.sinLeer() > 0 && h`<i>${C.sinLeer()}</i>`}</button><button type="button" class="redondo" data-a="pt_zoom" data-n="-1" aria-label="Alejar">−</button><button type="button" class="redondo" data-a="pt_zoom" data-n="1" aria-label="Acercar">+</button><button type="button" class="redondo" data-a="sonido" aria-label="Sonido">${ico('sonido')}</button>`.t;
    const xs = t ? [...t.orden.slice(t.i), ...t.orden.slice(0, t.i)].map(ficha1).filter(f => f && visible(f)) : s.fs.filter(f => f.t === 'h' && visible(f));
    $('.j-grupo').classList.toggle('turnos', !!t); $('.j-grupo').innerHTML = h`${xs.map(f => { const x = datos(f); return h`<button type="button" data-a="pt_mira" data-id="${f.id}" class="${suTurno() === f.id && 'aqui'} ${(f.fuera || x.pg <= 0) && 'fuera'}" style="--c:${x.c}" aria-label="${x.n}">${foto(x.svg)}<em>${x.n}</em>${barraVida({ pg: x.pg, max: x.max })}</button>`; })}`.t;
  }
  function pintaPasos() { // los cuadros a los que puede llegar
    const e = $('.j-pasos'), f = J.modo?.que === 'mueve' && ficha1(J.modo.id);
    if (J.modo?.que === 'regla') { e.innerHTML = W.linea(J.modo); return; }
    if (J.modo?.que === 'tala') { const [a, b] = J.modo.o; e.innerHTML = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].flatMap(([x, y]) => [1, 2, 3].map(i => `<i class="z" style="--x:${a + x * i};--y:${b + y * i}"></i>`)).join(''); return; }
    const alza1 = CU.altos(); B.altos(alza1, J.modo?.que === 'tira' || J.modo?.baja ? '#ffb45a' : '#5ab8ff'); const enAlto = B.pinta3() ? '' : alza1.map(([x, y]) => `<i style="--x:${x};--y:${y}"></i>`).join('');
    if (J.modo?.que === 'tira') { e.innerHTML = enAlto + CU.bajos(J.modo).map(([x, y]) => `<i class="z" style="--x:${x};--y:${y}"></i>`).join(''); return; } if (J.modo?.que === 'trepa' || alza1.length) { e.innerHTML = enAlto; return; }
    if (J.modo?.que === 'salta') { const g1 = ficha1(J.modo.id); e.innerHTML = g1 ? F.destinos(g1).map(([x, y]) => `<i style="--x:${x};--y:${y}"></i>`).join('') : ''; return; }
    $$('.j-f.apunta').forEach(q => q.classList.remove('apunta'));
    const aro = H.aro(J.modo); if (J.modo?.que === 'magia' || J.modo?.que === 'ataque' || J.modo?.que === 'efecto') { e.innerHTML = aro + (J.modo.p ? `<i class="z" style="--x:${+J.modo.p[0]};--y:${+J.modo.p[1]}"></i>` : ''); return; }
    if (J.modo?.que === 'zona') { for (const q of Z.pillados(J.modo)) el(q.id)?.classList.add('apunta'); e.innerHTML = aro + Z.previa(J.modo).map(([x, y]) => `<i class="z" style="--x:${x};--y:${y}"></i>`).join(''); return; }
    if (!f) { e.innerHTML = ''; return; }
    e.innerHTML = Object.keys(alcanza(CU.montura(f))).map(k => { const [x, y] = k.split(','); return `<i style="--x:${+x};--y:${+y}"></i>`; }).join('');
  }
  const libre = () => !J.s.turno || jefe();
  const accion = (a, i, t, d = {}, c = '') => h`<button type="button" class="j-a ${c}" data-a="${a}" ${Object.entries(d).map(([k, v]) => h`data-${k}="${v}" `)}>${ico(i)}<span>${t}</span></button>`;
  // lo que el máster usa de vez en cuando: en una ventana, para que la barra quepa
  const otras = () => h`<div class="j-otras">${N.barra()}${accion('pt_cielo', 'luna', 'Cielo')}${accion('pt_pistas', 'fichero', 'Pistas')}${accion('pt_niebla', 'ojo' in ICONOS ? 'ojo' : 'luna', J.s.niebla ? 'Quitar niebla' : 'Niebla')}${accion('pt_trampas', 'rayo', 'Trampas')}${accion('pc_pisos', 'escalera', 'Escaleras')}${accion('me_sucesos', 'rayo', 'Que pase algo')}${accion('fx_crea', 'hechizos', 'Crear un efecto')}${accion('rg_pide', 'dados', 'Pedir una tirada')}${accion('me_reloj', 'luna', 'Cuenta atrás')}${accion('pt_escenas', 'copiar', 'Mis escenas')}${accion('pt_auto', 'azar', J.m?.auto ? 'Enemigos: solos' : 'Enemigos: tú', {}, J.m?.auto ? 'puesta' : '')}${J.s.fase !== 'prepara' && accion('pt_fin', 'luna', 'Guardar y acabar')}</div>`;
  function pintaHud() {
    if (J.tele) { $('.j-hud').innerHTML = W.mandoTele().t; return; }
    if (J.mira) { $('.j-hud').innerHTML = h`<div class="j-mira"><span><b>Así lo ven tus jugadores</b><small>Sin trampas, sin escondidos y sin los números de los enemigos.</small></span>${boton('pt_mira_no', 'cerrar', 'Volver a dirigir')}</div>`.t; return; }
    const barras = ['.j-acciones', '.j-master'], iba = barras.map(q => $('.j-hud ' + q)?.scrollLeft || 0), misma = J.barraDe === J.elegida; J.barraDe = J.elegida;
    const f = ficha1(J.elegida), s = J.s, mando = f && (jefe() || lleva(f.id)), x = f && visible(f) ? datos(f) : null, nada = f && (f.fuera || x?.pg <= 0);
    const puede = mando && !nada && (!s.turno || jefe() || suTurno() === f.id);
    $('.j-hud').innerHTML = h`${jefe() && h`<div class="j-master">${J.atras?.length > 0 && accion('pt_deshace', 'volver', 'Deshacer')}${!s.fs.some(y => y.t === 'h' && heroeDe(y.id)) && accion('mz_heroe', 'heroes', 'Traer un héroe', {}, 'ya')}${accion('pt_lugar', 'campanas', 'Cambiar de mapa', {}, 'viaje')}${s.fase === 'prepara' && accion('pt_empieza', 'espada', 'Empezar con todos', {}, 'ya')}${J.porver.length > 0 && accion('pt_resuelve', 'fuego', `Repartir daño (${J.porver.length})`, {}, 'ya')}${accion('pt_nueva', 'crear', 'Añadir')}${s.turno ? h`${accion('pt_pasa', 'subir', 'Siguiente turno', {}, 'ya')}${accion('pt_paz', 'corazon', 'Acabar combate')}` : accion('pt_combate', 'espada', 'Combate')}${accion('pt_narra', 'escribir', 'Narrar')}${accion('pt_da', 'objetos', 'Dar')}${C.barra(accion)}${accion('pt_otras', 'mas', 'Más')}</div>`}
      ${x ? h`<div class="j-yo" style="--c:${x.c}"><div class="j-ret">${foto(x.svg)}${x.ca != null && h`<em>${ico('escudo')}${x.ca}</em>`}</div><div class="j-quien"><b>${x.n}</b><small>${x.sub}</small>${barraVida({ pg: x.pg, max: x.max })}${(f.t === 'h' || f.masc || jefe()) && h`<span>${x.pg} de ${x.max}</span>`}${RG.fichas(f)}</div></div>
      ${!mando && x && CU.deOtro(f)}${mando && h`<div class="j-acciones">${nada && f.t === 'h' ? h`${RG.caidoHud(f)}${jefe() && RG.botonMaster(f)}${accion('dados', 'dados', 'Dados')}` : h`${puede && accion('pt_mueve', 'bota', 'Moverse', {}, J.modo?.que === 'mueve' ? 'puesta' : '')}${jefe() && accion('pt_coloca', 'campanas', 'Colocar', {}, J.modo?.que === 'coloca' ? 'puesta' : '')}${puede && s.turno && !s.turno.corre?.includes(f.id) && accion('pt_corre', 'rayo', 'Correr')}${puede && accion('pt_ataca', 'espada', 'Atacar')}${puede && H.puede(f) && accion('pt_magia', 'hechizos', 'Hechizos')}${puede && S1.boton(f)}${jefe() && S1.botonCuerpo(f)}${CU.botones(f)}${puede && E.boton(f)}${puede && F.botones(f)}${puede && G.boton(f)}${RG.botones(f)}${accion('pt_regla', 'regla', 'Medir', {}, J.modo?.que === 'regla' ? 'puesta' : '')}${accion('pt_habla', 'ayuda', 'Hablar')}${accion('pt_gesto', 'corazon', 'Gesto')}${accion('sonido', 'sonido', 'Sonido', {}, 'j-son')}`}${f.t === 'h' ? h`${!jefe() && J.s.pistas?.length > 0 && accion('pt_pistas', 'fichero', 'Pistas')}${mio(f.id) && accion('pt_bolsa', 'objetos', 'Bolsa', { id: f.id })}${!nada && accion('dados', 'dados', 'Dados')}` : !jefe() ? '' : h`${accion('pt_decide', 'azar', 'Qué hace')}${accion('pt_pregunta', 'heroes', 'Preguntar')}${!nada && accion('pt_sola', 'rayo', 'Que juegue')}${accion('pt_foto', 'heroes', 'Foto')}${accion('pt_ajusta', 'editar', 'Cambiar')}`}${jefe() && f.t === 'h' && accion('pt_ajusta', 'corazon', 'Vida')}${jefe() && accion('pt_estados', 'fuego', 'Estados')}${Q.botones(f)}${N.deTodos(f)}${jefe() && N.deMaster(f)}${jefe() && S1.botonMaster(f)}${jefe() && f.t !== 'h' && RG.botonMaster(f)}${s.turno && suTurno() === f.id && !jefe() && accion('pt_termina', 'ok', 'Terminar turno', {}, 'ya')}</div>`}${!mando && h`<div class="j-acciones">${N.deTodos(f)}</div>`}${!mando && S1.brilla(f) && h`<div class="j-acciones">${S1.botonCuerpo(f)}</div>`}` : h`<p class="j-vacia">${jefe() ? 'Toca una ficha para moverla o hacer que actúe.' : mias().length ? 'Toca a tu héroe para jugar con él.' : 'Todavía no has puesto a tu héroe. Sal del tablero y toca «Poner a mi héroe».'}</p>`}
      ${J.modo && h`<div class="j-modo"><span>${{ tira: 'Toca dónde lo lanzas: un cuadro, un tejado o a alguien.', trepa: J.modo.baja ? 'Toca por dónde baja.' : 'Toca por dónde trepa. Cuanto más alto, más difícil.', picado: 'Toca a quién le cae encima.', mueve: f && quedan(f) ? `Toca un cuadro azul o arrastra la ficha. ${s.turno ? 'Este turno le quedan' : 'Cada vez anda hasta'} ${metros(quedan(f))}.` : 'Este turno ya no puede moverse más.', coloca: 'Toca dónde lo pones, sin límite.', trampa: 'Toca dónde escondes la trampa.', escalera: 'Toca dónde pones la escalera.', empuja: 'Toca a quién empuja.', tala: 'Toca hacia dónde quieres que caiga. Llega a tres cuadros.', mani: `${J.modo.n}: toca a quién.`, lanza: 'Toca a quién se lo lanza.', salta: 'Toca dónde salta. Cuanto más lejos, más difícil.', ataque: `Toca a quién ataca con ${J.modo.n}.${f && CU.H(f) > 0 ? ` Está en alto: suma ${Math.min(3, CU.H(f))} contra los de abajo.` : ''}`, magia: J.modo.dos ? (J.modo.p ? 'Ahora toca la salida del portal.' : 'Toca la entrada del portal.') : J.modo.punto ? `Toca una ficha o un sitio para ${J.modo.n}.` : H.viaja(J.modo.n) ? `Toca el cuadro al que va con ${J.modo.n}.` : `Toca a quién le lanza ${J.modo.n}.`, zona: J.modo.que === 'zona' && Z.dice(J.modo), efecto: J.modo.k === 'portal' && J.modo.p ? 'Ahora toca dónde está la salida.' : `Toca dónde pones: ${J.modo.n}.`, regla: J.modo.que === 'regla' && W.dice(J.modo) }[J.modo.que]}${H.info(J.modo) && h`<small>${H.info(J.modo)}</small>`}</span>${J.modo.p && boton('pt_zona_ya', 'fuego', 'Lanzar', 'chico')}${boton('pt_nada', 'cerrar', 'Dejarlo', 'suave chico')}</div>`}`.t;
    barras.forEach((q, i) => { const e = (misma || i) && iba[i] && $('.j-hud ' + q); if (e) e.scrollLeft = iba[i]; }); // al repintar, las barras se quedan por donde iban
  }
  function pintaCronica() {
    const e = $('.j-cron');
    if (!e) return;
    const xs = T().tiradas.filter(y => /^@(habla|chat)/.test(y.t) || !y.t.startsWith('@')).slice(0, 4).reverse();
    e.innerHTML = h`${xs.map(y => y.t === '@chat' ? h`<p class="chat"><b>${y.quien}:</b> ${y.d}</p>` : y.t.startsWith('@habla') ? h`<p>${y.x ? h`<b>${y.x}:</b> «${y.d}»` : h`<i>${y.d}</i>`}</p>` : h`<p><b>${y.quien}</b> tira ${y.t}: <b>${y.n}</b></p>`)}`.t;
  }
  function pintaDial() { // hablar con un personaje: su cara, lo que dice y qué le contestáis
    const e = $('.j-dial'), d = J.s.dial;
    e.hidden = !d;
    if (!d) { J.dicho = ''; return; }
    const f = ficha1(d.npc), x = datos(f || { t: 'n', n: d.n || '?', k: 'neutral', v: 1 }), votos = Object.entries(d.votos || {}), yo = D().yo.uid;
    const nuevo = J.dicho !== d.id;
    e.style.setProperty('--c', x.c);
    e.innerHTML = h`<div class="j-cara">${foto(x.svg)}</div><div class="j-texto"><b>${x.n}</b><small>${x.sub}</small><p class="${nuevo && 'escribe'}">${d.texto}</p><div class="j-ops">${d.ops.map((o, i) => { const vs = votos.filter(([, v]) => v[0] === i); return h`<button type="button" data-a="pt_elige" data-o="${i}" ${jefe() && new Html('disabled')} class="${d.votos?.[yo]?.[0] === i && 'mia'}"><span>${o}</span>${vs.length > 0 && h`<em>${vs.map(([, v]) => v[1]).join(', ')}</em>`}</button>`; })}</div>${jefe() ? h`<div class="fila">${boton('pt_reaccion', 'corazon', 'Le gusta', 'suave chico', { v: 1 })}${boton('pt_reaccion', 'cerrar', 'No le gusta', 'suave chico', { v: -1 })}${boton('pt_reaccion', 'ok', 'Cerrar', 'chico', { v: 0 })}</div>` : !d.ops.length && h`<small>Contesta con «Hablar».</small>`}</div>`.t;
    if (nuevo) { J.dicho = d.id; suena('cura'); }
  }
  function banda(t, fuerte) { // si hay dados rodando espera a que paren, y sale debajo
    const e = $('.j-banda'), r = $('.j-rueda'), q = r ? 1500 - (Date.now() - r.nace) : 0; if (!e) return; if (q > 0) return void setTimeout(() => banda(t, fuerte), q + 20); e.hidden = false; e.className = 'j-banda' + (fuerte ? ' fuerte' : '') + (r ? ' baja' : ''); e.innerHTML = h`<span>${t}</span>`.t; suena(fuerte ? 'critico' : 'combate'); clearTimeout(e.fin); e.fin = setTimeout(() => { e.hidden = true; }, 1900); }
  function dadoDe(quien, n, t) { const e = $('.j-dados'); if (!e) return; const d = document.createElement('div'); d.innerHTML = h`${new Html(dado(Number.isFinite(+n) ? Math.round(n) : '✦', 20))}<span><b>${quien}</b><small>${t}</small></span>`.t; e.append(d); while (e.children.length > 3) e.firstChild.remove(); setTimeout(() => d.remove(), 4200); }

  // ------------------------------------------------------------ animaciones
  const el = id => $(`.j-fichas [data-id="${CSS.escape(id || '')}"]`), medio = f => [(f.xy[0] + talla(f) / 2) * J.l, (f.xy[1] + talla(f) / 2) * J.l];
  function pon1(clase, [x, y], ms, st = {}, dentro = '') { const c = $('.j-fx'); if (!c) return null; const e = document.createElement('div'); e.className = clase; e.style.left = x + 'px'; e.style.top = y + 'px'; for (const k in st) e.style.setProperty(k, st[k]); e.innerHTML = dentro; c.append(e); setTimeout(() => e.remove(), ms); return e; }
  const chispas = (p, c, n = 14) => pon1('fx-chispas', p, 900, { '--c': c }, Array.from({ length: n }, (_, i) => `<i style="--a:${i * 360 / n}deg;--r:${(.6 + (i * 7 % 5) / 6) * J.l}px"></i>`).join(''));
  const tiembla = fuerte => { const c = $('.j-tab'); c?.animate([0, -5, 6, -4, 3, 0].map(v => ({ transform: `translate(${v * (fuerte ? 2 : 1)}px, ${-v / 2}px)` })), 340); };
  async function anima(ev) {
    const d = cosas(ev), que = ev.t.split(' ')[0];
    if (que === '@mueve') { const f = ficha1(d.i); if (f && suyo(ev, d.i) && Array.isArray(d.p)) { J.antes[f.id] ||= { xy: f.xy, al: f.al || 0 }; CU.va(f, [entre(+d.p[0] || 0, 0, J.s.cols - 1), entre(+d.p[1] || 0, 0, J.s.filas - 1)]); const p = el(d.i); if (p) anda(p, f.xy); } return; }
    if (que === '@habla') { const id = ev.t.split(' ')[1], p = el(id); if (p) { const g = document.createElement('q'); g.textContent = ev.d; $('q', p)?.remove(); p.append(g); setTimeout(() => g.remove(), entre(ev.d.length * 75, 2800, 9000)); } else if (id === '*') banda(ev.d); return; }
    if (que === '@efecto') {
      await espera1(entre((J.ocupado['fx' + d.a] || 0) - Date.now(), 0, 2500));
      const f = ficha1(d.a), p = el(d.a);
      if (!f || !p) return;
      pon1('fx-numero n-' + (d.k || ''), medio(f), 1500).textContent = ev.x; if (d.k === 'falla') X1.falla(f, ev.x);
      if (d.k === 'dano') { p.classList.add('herida'); setTimeout(() => p.classList.remove('herida'), 500); suena('golpe'); }
      if (d.k === 'dano' || d.k === 'cura') R.herida(f, d.k, parseInt(String(ev.x).replace(/\D/g, '')) || 0);
      if (d.k === 'cura') { chispas(medio(f), ELEMENTOS.cura); suena('cura'); }
      return;
    }
    H.reaccion(que, d, ev); if (CU.anima(que, d, ev) || FX.anima(que, d, ev) || que === '@contra' || RG.anima(que, d, ev) || S1.anima(que, d, ev) || E.anima(que, d, ev) || F.anima(que, d, ev) || G.anima(que, d, ev) || V.anima(que, d, ev) || N.anima(que, d, ev) || Y.anima(que, d, ev)) return;
    if (que === '@zona') { const a = ficha1(d.de); if (a && suyo(ev, d.de)) { Z.anima(ev, d); dadoDe(datos(a).n, d.n || '✦', ev.x); } return; }
    if (que === '@muere') { const f = ficha1(d.a), p = el(d.a); await espera1(entre((J.ocupado['fx' + d.a] || 0) - Date.now(), 0, 2500)); if (f && p) { const q = medio(f); R.cae(f); X1.cae(f); p.classList.add('muere'); setTimeout(() => p.classList.remove('muere'), 1000); tiembla(true); suena('pifia'); } return; }
    if (que !== '@ataque' && que !== '@magia') return;
    const a = ficha1(d.de), b = ficha1(d.a);
    if (!a || !b || !suyo(ev, d.de)) return;
    const p = medio(a), q = medio(b), dx = q[0] - p[0], dy = q[1] - p[1], largo = Math.hypot(dx, dy), giro = Math.atan2(dy, dx), color = ELEMENTOS[d.e] || (d.k === 'cura' ? ELEMENTOS.cura : '#b9c8ff'), quien = datos(a).n;
    if (d.r === 20) setTimeout(() => { if (!J.abierta) return; const c = document.createElement('div'); c.className = 'j-critico'; c.innerHTML = '<b>¡CRÍTICO!</b>'; $('#juego').append(c); R.brota('oro', q); suena('critico'); setTimeout(() => c.remove(), 1500); }, 350);
    if (d.r && d.k !== 'magia') C.rueda(quien, `ataca con ${ev.x}`, [[20, +d.r]], ev.n || d.n || d.r, q);
    dadoDe(quien, ev.n || d.n || '✦', que === '@magia' ? ev.x : `Ataca con ${ev.x}`);
    if (!visible(a) && !visible(b)) return; // los dos en la niebla: no se ve nada
    if (d.k === 'golpe' || d.k === 'flecha') { // cada arma tiene su dibujo y cada bicho su manera de pegar
      const ms = d.k === 'golpe' ? X1.golpea(a, b, p, q, d, ev) : X1.tira(a, b, p, q, d, ev); J.ocupado['fx' + d.a] = Date.now() + ms + 40;
      await espera1(ms); if (J.abierta && d.r !== 1) { R.golpe(a, b, d, true); tiembla(d.r === 20); } return;
    }
    const carga = 620, q1 = Array.isArray(d.p) ? [(+d.p[0] + .5) * J.l, (+d.p[1] + .5) * J.l] : q, vuela = X1.tarda(ev, d, Math.hypot(q1[0] - p[0], q1[1] - p[1]));
    J.ocupado['fx' + d.a] = Date.now() + carga + vuela;
    if (visible(a)) { H.nombre(p, ev.x, color); X1.conjura(a, p, color, ev, d.k === 'cura' ? 'cura' : d.e); suena('cura'); }
    await espera1(carga); if (!J.abierta) return;
    const llega1 = X1.lanza(ev, d, visible(a) ? p : q1, q1, color, talla(b)); await espera1(vuela); if (!J.abierta || llega1()) return;
    R.magia(q1, d.k === 'cura' ? 'cura' : d.e, d.z); if (d.k !== 'cura') { suena('golpe'); tiembla(!!d.z); }
  }

  // ------------------------------------------------------------ tocar el tablero
  async function toca(ev) {
    if (J.mira || J.tele || J.modo?.que === 'regla' || CU.soltado) return;
    if (ev.target.closest('[data-a]')) return; // puertas, cofres y trampas tienen su propio botón
    const p = ev.target.closest('.j-f'), r = $('.j-tab').getBoundingClientRect(), xy = celdaDe(ev), m = J.modo; void r;
    if (m?.que === 'zona') { const q = p && ficha1(p.dataset.id)?.xy || xy; if (q[0] < 0 || q[1] < 0 || q[0] >= J.s.cols || q[1] >= J.s.filas || !H.llega(m, q)) return; m.p = q; return pinta1(); }
    if (m?.que === 'mani') { if (!p) return aviso('Toca una ficha.'); J.modo = null; await A.me_toca(m, p.dataset.id); return pinta1(); }
    if (m?.que === 'tala') { J.modo = null; await A.en_tala_ok(m, p ? ficha1(p.dataset.id).xy : xy); return pinta1(); }
    if (m?.que === 'magia' && H.viaja(m.n)) {
      const f = ficha1(m.id), tope = Math.round((+(m.h.t.match(/(\d+) m\b/) || [])[1] || 300) / 1.5); if (p || !cabeEn(f, xy)) return aviso('Ahí no cabe. Toca un cuadro libre.'); if (lejos(f, { ...f, xy }) > tope) return aviso(`Llega hasta ${metros(tope)}.`);
      J.modo = null; try { await lanza({ ...m, va: xy }, m.id); } catch (e) { aviso(e.message, true); } return pinta1();
    }
    if (m?.que === 'efecto') return FX.toca(m, p ? ficha1(p.dataset.id).xy : xy);
    if (m?.que === 'magia' && m.dos) { const q = p ? ficha1(p.dataset.id).xy : xy; if (!H.llega(m, q)) return; if (!m.p) { m.p = q; return pinta1(); } J.modo = null; try { await lanza({ ...m, va: m.p, va2: q }, m.id); } catch (e) { aviso(e.message, true); } return pinta1(); }
    if (m?.que === 'magia' && m.punto && !p) { if (!H.llega(m, xy)) return; J.modo = null; try { await lanza({ ...m, va: xy }, m.id); } catch (e) { aviso(e.message, true); } return pinta1(); }
    if ((m?.que === 'magia' || m?.que === 'ataque' && m.h) && p && !H.llega(m, ficha1(p.dataset.id).xy)) return;
    if (m?.que === 'magia' && !p) return aviso('Toca una ficha: a alguien, o a quien lo lanza.');
    if (m?.que === 'salta') return A.fi_salta_ok(m, xy);
    if (m?.que === 'tira') return A.cu_tira_ok(m, p && p.dataset.id !== m.id && p.dataset.id !== m.b ? ficha1(p.dataset.id).xy : xy); if (m?.que === 'trepa') return A.cu_trepa_ok(m, xy); if (m?.que === 'picado') { if (!p) return aviso('Toca una ficha.'); J.modo = null; await A.cu_picado_ok(m, p.dataset.id); return pinta1(); }
    if (m?.que === 'empuja' || m?.que === 'lanza') { if (!p) return aviso('Toca una ficha.'); J.modo = null; await (m.que === 'empuja' ? (J.elegida = m.id, A.fi_empuja_ok({ id: p.dataset.id })) : A.fi_lanza_ok(m, p.dataset.id)); return pinta1(); }
    if (m?.que === 'escalera') { if (xy[0] < 0 || xy[1] < 0 || xy[0] >= J.s.cols || xy[1] >= J.s.filas) return; if (!sitio(...xy)) return aviso('Ahí no llega nadie andando. Ponla en otro cuadro.'); return Q.clava(m, xy); }
    if (p && m && m.que !== 'mueve' && m.que !== 'coloca' && m.que !== 'trampa') { J.modo = null; try { await (m.que === 'ataque' ? golpea(m, p.dataset.id) : lanza(m, p.dataset.id)); } catch (e) { aviso(e.message, true); } return pinta1(); }
    if (p && S1.toca(ficha1(p.dataset.id))) return;
    if (p) { const id = p.dataset.id, f = ficha1(id), otra = J.elegida !== id; J.elegida = id; J.modo = f && (jefe() || lleva(id)) && (libre() || suTurno() === id) && !caido(f) && (otra || m?.que !== 'mueve') ? { que: 'mueve', id } : null; return pinta1(); }
    if (m?.que === 'trampa' && !p && xy[0] >= 0 && xy[1] >= 0 && xy[0] < J.s.cols && xy[1] < J.s.filas) { if (!TABLEROS.libre(J.s.fondo, ...xy)) return aviso('Ahí no se puede pisar.'); J.modo = null; J.m.trampas = [...(J.m.trampas || []), { xy, t: m.t }].slice(-40); return guarda(); }
    if ((!m || m.que === 'mueve' && !alcanza(ficha1(m.id))[xy.join()]) && !p && E.tocado(...xy)) return;
    if (m?.que !== 'mueve' && m?.que !== 'coloca' || xy[0] < 0 || xy[1] < 0 || xy[0] >= J.s.cols || xy[1] >= J.s.filas) return;
    const f = ficha1(m.id);
    if (m.que === 'coloca') { J.modo = null; return pon1Ficha(f, xy); }
    await vaA(f, xy);
  }
  const celdaDe = ev => { const en = B.celdaEn(ev); if (en) return en; const r = $('.j-tab').getBoundingClientRect(); return [Math.floor((ev.clientX - r.left) / J.l), Math.floor((ev.clientY - r.top) / J.l)]; }; // un tejado queda un poco desplazado en la pantalla: lo sabe el 3D
  const hayAlguien = (f, xy, al) => { const g = { ...f, xy, al }, cs = celdasDe(g, xy).map(c => c.join()); return todas().some(y => y.id !== f.id && !y.fuera && visible(y) && y.en !== f.id && CU.choca({ ...g, en: '' }, y) && celdasDe(y).some(c => cs.includes(c.join()))); };
  function pon1Ficha(f, xy) { // quien dirige la pone donde quiera, sin contar pasos
    const c = TABLEROS.cima(J.s.fondo, ...xy), al = V.tiene(f, 'volando') ? Math.max(c, f.al || 1) : c; if (hayAlguien(f, xy, al)) return aviso('Ahí ya hay alguien.'); if (!c && !cabeEn(f, xy)) return aviso(talla(f) > 1 ? `Ahí no cabe: ocupa ${talla(f)} × ${talla(f)} cuadros.` : 'Ahí hay un muro, agua o algo que estorba.'); if (f.en) { if (f.em === 'agarra') V.pone(f, 'agarrado', 0); delete f.en; delete f.em; } delete f.tr; CU.va(f, xy, al); CU.siguen(f); return guarda();
  }
  async function vaA(f0, xy, arrastra) {
    const f = CU.montura(f0); if (!f || xy[0] < 0 || xy[1] < 0 || xy[0] >= J.s.cols || xy[1] >= J.s.filas || xy.join() === f.xy.join()) return;
    if (hayAlguien(f, xy, CU.alEn(f, xy))) return aviso('Ahí ya hay alguien.');
    const n = alcanza(f)[xy.join()];
    if (!n && arrastra && jefe()) return pon1Ficha(f, xy);
    if (!n) return aviso(TABLEROS.libre(J.s.fondo, ...xy) ? (J.s.turno ? 'No llega tan lejos este turno.' : `De una vez solo anda ${metros(quedan(f))}. Ve por partes.`) : 'Por ahí no se puede pasar.');
    J.modo = null; const de = { xy: f.xy, al: f.al || 0 };
    if (jefe()) { CU.va(f, xy); gasta(f, n); G.oportunidad(f, de); F.cruza(f, de.xy); V.pisa(f, de.xy); CU.siguen(f); return guarda(); }
    J.antes[f.id] = de; CU.va(f, xy); gasta(f, n); pinta1();
    await suceso('@mueve', '', { i: f.id, p: xy });
  }
  const FORMA = /([+-]\d+) a impactar(?:, (\d+d\d+(?:[+-]\d+)?|\d+))?([^·(]*)/;
  async function golpea(m, a) {
    const de = ficha1(m.id), b = ficha1(a), t = m.linea, z = t.match(FORMA);
    if (a === m.id) throw new Error('Elige a otro.'); if (!await RG.deja(de, m.k === 'magia' ? RG.tipo(m.h) : 'a', m.k === 'magia' ? '' : 'ataque')) return;
    if (m.k === 'golpe' && lejos(de, b) > 2 && Math.abs(CU.H(de) - CU.H(b)) > 1) throw new Error(CU.H(b) > CU.H(de) ? 'Está demasiado alto para llegar con la mano. Usa algo que llegue lejos, o sube.' : 'Desde ahí arriba no llega con la mano. Baja, o lánzate en picado.');
    if (m.k === 'golpe' && lejos(de, b) > 2) throw new Error(`Está a ${metros(lejos(de, b))}. Acércate antes.`);
    if (!z) { const dm = t.match(/\d+d\d+(?:[+-]\d+)?/), y = dm && tirar(dm[0]); if (!y) throw new Error('Ese ataque no lleva tirada.'); return suceso('@magia', m.n, { de: m.id, a, k: 'magia', e: elemento(t), n: y.total, cd: +(t.match(/CD (\d+)/) || [])[1] || 0 }); }
    if (V.tiene(de, 'dormido', 'aturdido')) throw new Error('Ahora no puede actuar.');
    let r = tirar('1d20' + z[1]); const v = V.dados20(de, b);
    if (v) { const o = tirar('1d20' + z[1]); if (v > 0 ? o.total > r.total : o.total < r.total) r = o; } // con ventaja o desventaja se tira dos veces
    if (V.tiene(de, 'bendecido')) r.total += tirar('1d4').total;
    r.total += entre(CU.H(de) - CU.H(b), 0, 3); // desde lo alto se acierta más
    const nat = r.xs[0];
    const n = z[2] ? tirar(nat === 20 ? z[2].replace(/(\d+)d/, (_, k) => 2 * k + 'd') : z[2]).total : 0;
    await suceso('@ataque', m.n, { de: m.id, a, k: m.k, e: m.k === 'magia' ? elemento(t) : '', n: Math.max(0, n), r: nat, ...(m.h?.fx && { fx: m.h.fx }), ...(m.h?.v && { v: m.h.v }) }, r.total);
  }
  async function lanza(m, a) { // m.libre: quien dirige, con alguien que no gasta espacios. m.va: el cuadro al que se teletransporta
    const x = m.h, f = m.libre ? null : (J.fichas[m.id] ||= await pide('ficha', { ident: m.id })), yo = ficha1(m.id), mg = f ? f.f.magia : yo && H.fuerza(yo), t = x.t; if (!yo) return; if (V.tiene(yo, 'dormido', 'aturdido')) throw new Error('Ahora no puede actuar.'); if (!x.pod && FX.clase(yo, 'silencio')) throw new Error('Está dentro del silencio: ahí no se pueden lanzar hechizos.');
    if (!await RG.deja(yo, x.pod ? 'a' : RG.tipo(x))) return;
    const mas = { ...(m.q != null && { q: m.q }), ...(x.fx && { fx: x.fx }), ...(x.v && { v: x.v }) };
    if (x.n > 0 && f) { // gasta el espacio más pequeño que valga
      const hay = (mg?.espacios || []).map((n, i) => n - (f.estado.espacios[i + 1] || 0)), i = hay.findIndex((n, j) => j + 1 >= x.n && n > 0);
      if (i < 0) throw new Error(`No le quedan espacios para lanzar ${x.k}. Tiene que descansar.`);
      await pide('partida', { ident: m.id, que: 'espacio', i: i + 1, n: (f.estado.espacios[i + 1] || 0) + 1 }); delete J.fichas[m.id]; await refresca();
    }
    const dd = t.match(/(\d+d\d+)(?: ?\+ ?(\d+))?/), cura = /recupera/i.test(t), e = cura ? '' : elemento(t);
    let n = 0;
    if (dd && (cura || e || /daño|perforante|cortante|contundente/.test(t)) && !['bendecido', 'inspirado', 'en guardia'].includes(H.estadoDe(x.k))) { // un dado que se regala, como el de Bendición, no es daño
      n = tirar(dd[1] + (dd[2] ? '+' + dd[2] : '')).total; if (/^Tres dardos/.test(t)) n += tirar(dd[1] + '+' + (dd[2] || 0)).total + tirar(dd[1] + '+' + (dd[2] || 0)).total; if (/modificador mágico/.test(t) && mg) n += f ? f.f.mods[mg?.car] || 0 : mg.ataque - 2; }
    const cd1 = +(t.match(/CD (\d+)/) || [])[1] || mg?.cd || 0;
    if (m.va) return suceso('@magia', x.k, { de: m.id, a: m.id, p: m.va, ...(m.va2 && { p2: m.va2 }), k: 'magia', e, n: 0, ...mas });
    if (m.z) return suceso('@zona', x.k, { de: m.id, p: m.p, z: m.z, e, n: Math.max(0, n), cd: cd1, m: /la mitad/.test(t) ? 1 : 0, ...mas });
    if (/Ataque de conjuro/.test(t) && mg) { const r = tirar('1d20' + (mg.ataque < 0 ? mg.ataque : '+' + mg.ataque)); return suceso('@ataque', x.k, { de: m.id, a, k: 'magia', e, n: r.xs[0] === 20 && dd ? n + tirar(dd[1]).total : n, r: r.xs[0] }, r.total); }
    await suceso('@magia', x.k, { de: m.id, a, k: cura ? 'cura' : 'magia', e, n: Math.max(0, n), cd: /salvación/.test(t) ? cd1 : 0, z: /radio|cono|cubo|línea|cilindro/i.test(t) ? 1 : 0, ...mas });
  }

  // ------------------------------------------------------------ ideas de qué hace cada personaje
  const HACE = {
    amigo: ['se ofrece a acompañar al grupo un trecho', 'os cuenta un rumor en voz baja', 'comparte su comida con quien esté herido', 'os pide un favor pequeño antes de ayudar más', 'señala un camino que no salía en el mapa', 'se pone delante para protegeros', 'os regala algo que ya no necesita', 'avisa de que alguien os sigue'],
    neutral: ['os mira con desconfianza y espera', 'pide dinero a cambio de hablar', 'finge que no ha visto nada', 'os hace una pregunta incómoda', 'sigue a lo suyo, pero escucha', 'propone un trato que no parece justo', 'duda y mira hacia la puerta', 'quiere saber quién os manda'],
    enemigo: ['se lanza a por quien parece más débil', 'retrocede y busca dónde cubrirse', 'pide refuerzos a gritos', 'amenaza y exige que os rindáis', 'intenta rodear al grupo', 'huye con lo que puede llevarse', 'finge rendirse y prepara una trampa', 'protege a su jefe a toda costa'],
  };
  const sorteo = (xs, n) => xs.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  const elegida = () => { const f = ficha1(J.elegida); if (!f) throw new Error('Toca antes una ficha.'); return f; };

  // ------------------------------------------------------------ los botones
  const A = {
    async pt_empieza() {
      if (J.c !== T().ver || !J.c) throw new Error('Un momento, todavía estoy abriendo la partida.');
      const x = x1(), antes = J.s;
      J.s = antes ? { ...antes, ini: nuevoId(), fase: 'juego', titulo: x.nombre, veces: (antes.veces || 1) + 1, heroicos: [] } : { ini: nuevoId(), fase: 'juego', titulo: x.nombre, veces: 1, fondo: 'claro', cols: TABLEROS.W, filas: TABLEROS.H, fs: [], turno: null, dial: null, buzon: [] };
      J.m = { pers: {}, ocultas: [], ...J.m, vistos: T().tiradas.map(y => y.id), hasta: 0, nube: 1 }; sucesos(); // lo que ya había no cuenta
      await V.traeMisiones().catch(e => console.error(e));
      heroes(); cierraJuego();
      await guarda(true);
      await entra(true);
    },
    async pt_prepara() { // el tablero solo para quien dirige: los demás siguen esperando
      if (J.c !== T().ver || !J.c) throw new Error('Un momento, todavía estoy abriendo la partida.');
      const x = x1();
      J.s = { titulo: x.nombre, veces: 0, fondo: 'claro', cols: TABLEROS.W, filas: TABLEROS.H, fs: [], turno: null, dial: null, buzon: [], ...J.s, ini: nuevoId(), fase: 'prepara' };
      J.m = { pers: {}, ocultas: [], ...J.m, vistos: T().tiradas.map(y => y.id), hasta: 0, nube: 1 }; sucesos();
      await V.traeMisiones().catch(e => console.error(e));
      heroes(); await guarda(true); await entra(false); aviso('Solo lo ves tú. Cuando esté listo, toca «Empezar con todos».');
    },
    async pt_vuelve() { J.salida = ''; await entra(false); recoge(); },
    pt_sale() { J.salida = J.s.ini; cierraJuego(); return pinta(true); },
    async pt_fin() { if (!await pregunta('¿Acabar por hoy?', 'Se guarda todo: el tablero, los personajes y la bolsa de cada uno. Otro día tocas «Seguir la partida».', 'Guardar y acabar')) return; J.s.fase = 'fin'; J.s.dial = null; const r = V.haceResumen(); await guarda(true); cierraJuego(); await pinta(true); V.resumen(r); await V.alDiario(r).catch(e => console.error(e)); },
    pt_zoom(d) { const c = $('.j-campo'), e = $('.j-tab'), k = J.l, [x, y] = medioLibre(), px = (c.scrollLeft + x - e.offsetLeft) / k, py = (c.scrollTop + y - e.offsetTop) / k; J.l = entre(J.l + 12 * d.n, 28, 110); pinta1(); c.scrollTo(e.offsetLeft + px * J.l - x, e.offsetTop + py * J.l - y); },
    pt_mira(d) { J.elegida = d.id; J.modo = null; pinta1(); centra(d.id); },
    pt_nada() { J.modo = null; pinta1(); },
    pt_deshace() { if (jefe()) deshace(); },
    pt_otras() { const e = capa(otras(), { titulo: 'Más para dirigir' }); e.addEventListener('click', ev => { if (ev.target.closest('.j-a')) cierra(e); }); },
    pt_coloca() { J.modo = J.modo?.que === 'coloca' ? null : { que: 'coloca', id: J.elegida }; pinta1(); },
    async pt_corre() { const f = elegida(), t = J.s.turno; if (jefe()) { t.corre = [...(t.corre || []), f.id]; J.modo = { que: 'mueve', id: f.id }; return guarda(); } t.corre = [...(t.corre || []), f.id]; J.modo = { que: 'mueve', id: f.id }; pinta1(); await suceso('@corre', '', { i: f.id }); },
    pt_mueve() { J.modo = J.modo?.que === 'mueve' ? null : { que: 'mueve', id: J.elegida }; pinta1(); },
    async pt_ataca() {
      const f = elegida(), xs = f.t === 'h' ? (mio(f.id) ? (J.fichas[f.id] = await pide('ficha', { ident: f.id })).f.ataques : []) : (J.m?.pers[f.id]?.at || f.masc?.at || []);
      if (!xs.length) throw new Error(f.t === 'h' && !mio(f.id) ? 'De eso se encarga su jugador.' : 'No tiene ataques. Usa «Cambiar» para ponerle uno.');
      capa(h`<div class="opciones">${xs.map(t => { const [n, ...r] = t.split(': '); return opcion('pt_con', LEJOS.test(n) ? 'rayo' : 'espada', n, r.join(': '), { t }); })}</div>`, { titulo: '¿Con qué ataca?', clase: 'chica' });
    },
    pt_con(d) { cierraTodo(); const n = d.t.split(': ')[0], magia = S.t.hechizos.some(y => y.k === n) || !FORMA.test(d.t); J.modo = { que: 'ataque', id: J.elegida, n, linea: d.t, k: magia ? 'magia' : LEJOS.test(n) ? 'flecha' : 'golpe' }; pinta1(); },
    async pt_magia() {
      const f = elegida(); if (H.libre(f)) return H.libro(f); const x = J.fichas[f.id] = await pide('ficha', { ident: f.id }), xs = x.f.conjuros_lista.map(k => S.t.hechizos.find(y => y.k === k)).filter(Boolean).sort((a, b) => a.n - b.n || a.k.localeCompare(b.k));
      const mios1 = H.poderes(x); if (!xs.length && !mios1.length) return H.libro(f);
      const hay = (x.f.magia?.espacios || []).map((n, i) => n > 0 && `Nivel ${i + 1}: ${n - (x.estado.espacios[i + 1] || 0)}`).filter(Boolean);
      capa(h`${hay.length > 0 && h`<p class="nota">Espacios que le quedan. ${hay.join(' · ')}</p>`}${mios1.length > 0 && h`<h3>Tus poderes</h3><div class="tomo">${mios1.map(y => h`<button type="button" class="hoja-libro e1" data-a="pt_lanza" data-pod="1" data-k="${y.k}"><b class="gema">★</b><span><b>${y.k}</b><small>${y.t}</small></span></button>`)}</div>${xs.length > 0 && h`<h3>Hechizos</h3>`}`}<div class="tomo">${xs.map(y => h`<button type="button" class="hoja-libro e${y.n}" data-a="pt_lanza" data-k="${y.k}"><b class="gema">${y.n || '•'}</b><span><b>${y.k}</b><small>${y.t}</small></span></button>`)}</div>`, { titulo: 'Lanzar un hechizo', clase: 'alta' });
    },
    async pt_lanza(d) { // d.q: lo elegido, cuando el hechizo deja elegir. d.pod: un poder inventado
      cierraTodo(); const y = d.pod ? H.poderes(J.fichas[J.elegida]).find(q => q.k === d.k) : S.t.hechizos.find(q => q.k === d.k); if (!y) return; const libre1 = !!d.libre, ops = FX.elige(y.k, y.fx);
      if (ops && d.q == null) return capa(h`<div class="opciones">${ops.map(([q, t]) => opcion('pt_lanza', 'hechizos', t, '', { k: y.k, q, ...(libre1 && { libre: 1 }), ...(d.pod && { pod: 1 }) }))}</div>`, { titulo: y.k, clase: 'chica' });
      const base = { id: J.elegida, n: y.k, h: y, ...(d.q != null && { q: d.q }), ...(libre1 && { libre: 1 }) }, seca = /^(lluvia|seca)$/.test(d.q || ''), f1 = seca ? null : FX.forma(y.k, y.t, y.fx), leido = Z.lee(y.t, !!f1), z = seca ? null : f1?.[0] === 'muro' ? f1 : leido || f1, dos = H.dos(y);
      if (!z && !dos && (y.al === 'Lanzador' || seca || FX.llamaDe(y.k) || y.fx === 'invoca' || ['clima'].includes(y.fx)) && !H.viaja(y.k)) { J.modo = null; await lanza(base, J.elegida); return pinta1(); } // los que son para uno mismo no preguntan a quién
      const at = d.pod ? /a impactar/.test(y.linea || '') && y.linea : !libre1 && J.fichas[J.elegida]?.f.ataques.find(q => q.startsWith(d.k + ': '));
      J.modo = at ? { que: 'ataque', id: J.elegida, n: d.k, linea: at, k: 'magia', h: y } : { que: z && !dos ? 'zona' : 'magia', ...base, ...(z && !dos && { z }), ...(dos && { dos: 1 }), ...(H.punto(y) && { punto: 1 }) }; pinta1();
    },
    pt_habla() { const f = elegida(); capa(area('dice', '', 3, '«¿Quién va ahí?»'), { titulo: `Habla ${datos(f).n}`, clase: 'chica', pie: boton('pt_dice', 'ok', 'Decirlo', '', { id: f.id }) }); $('.capa [name=dice]').maxLength = 200; $('.capa [name=dice]').focus(); },
    async pt_dice(d, b) { const t = lee(b.closest('.capa'), 'dice').trim(); if (!t) return; const f = ficha1(d.id); cierraTodo(); if (f?.oculta) f.oculta = false; await suceso('@habla ' + d.id, datos(f).n, t); },
    pt_narra() { capa(area('dice', '', 4, 'La puerta se abre sola y sale un aire helado…'), { titulo: 'Contar lo que pasa', clase: 'chica', pie: boton('pt_narra_ok', 'ok', 'Contarlo') }); $('.capa [name=dice]').maxLength = 200; },
    async pt_narra_ok(d, b) { const t = lee(b.closest('.capa'), 'dice').trim(); cierraTodo(); if (!t) return; await suceso('@habla *', '', t); Q.hecho('narra', t); guarda(); },
    pt_bolsa(d) { verBolsa(d.id); },
    async pt_mete(d, b) { const t = lee(b.closest('.capa'), 'cosa').trim(), z = t.match(/^(\d+)\s*(?:x|×)?\s+(.+)/i); if (!t) return; mete(extra(d.id), z ? z[2] : t, z ? z[1] : 1); verBolsa(d.id); await guardaBolsa(d.id); },
    pt_cosa(d) {
      const o = extra(d.id).bolsa[d.i], cura = /curaci[oó]n/i.test(o.n);
      capa(h`${retratoCosa(o.n)}<div class="opciones">${opcion('pt_usa', cura ? 'corazon' : 'ok', 'Usar', cura ? 'Se bebe y cura 2d4 + 2' : 'Se gasta uno y lo ven todos', { id: d.id, i: d.i })}${T().heroes.length > 1 && opcion('pt_pasa_a', 'heroes', 'Dárselo a otro', 'Se lo pasa a un compañero', { id: d.id, i: d.i })}${opcion('pt_tira', 'borrar', 'Quitarlo', '', { id: d.id, i: d.i }, 'rojo')}</div>`, { titulo: o.n, clase: 'chica' });
    },
    async pt_usa(d) { const e = extra(d.id), o = e.bolsa[d.i]; cierraTodo(); T().sucio.add(d.id); quita1(e, d.i); if (/curaci[oó]n/i.test(o.n)) { const y = tirar('2d4+2'); await pide('partida', { ident: d.id, que: 'cura', n: y.total }); await refresca(); await efecto(d.id, '+' + y.total, 'cura'); } await guardaBolsa(d.id); await suceso('@habla *', '', `${heroeDe(d.id).x.nombre} usa ${o.n}.`); },
    async pt_tira(d) { const e = extra(d.id); cierra(); e.bolsa = e.bolsa.filter((_, i) => i !== +d.i); verBolsa(d.id); await guardaBolsa(d.id); },
    pt_pasa_a(d) { cierra(); capa(h`<div class="opciones">${T().heroes.filter(y => y.id !== d.id).map(y => opcion('pt_pasa_ok', 'heroes', y.x.nombre, y.quien, { id: d.id, i: d.i, para: y.id }))}</div>`, { titulo: '¿A quién?', clase: 'chica' }); },
    async pt_pasa_ok(d) { // de jugador a jugador: el máster lo apunta como un regalo
      const e = extra(d.id), o = e.bolsa[d.i];
      cierraTodo();
      await suceso('@da', '', { i: d.id, a: d.para, o: o.n });
      const ya = extra(d.id); quita1(ya, ya.bolsa.findIndex(y => y.n === o.n)); await guardaBolsa(d.id); // mientras tanto puede haber llegado otra copia de la bolsa
      aviso(`Se lo has dado a ${heroeDe(d.para).x.nombre}.`);
    },
    async pt_termina() { await suceso('@fin', '', {}); },
    async pt_elige(d) { await suceso('@elige', '', { d: J.s.dial.id, o: +d.o }); },
    // solo quien dirige
    pt_resuelve() { resuelve(); },
    pt_reparte(d, b) { const e = b.closest('.capa'), p = e.p; J.porver = J.porver.filter(y => y !== p); for (const s of $$('select', e)) { const k = +s.value; if (k) aplica(s.name.slice(2), Math.floor(p.n * k)); else if (s.name === 'd-' + p.a) efecto(p.a, '¡Se libra!', 'falla'); } cierra(e); guarda(); if (J.porver.length) resuelve(); },
    async pt_nueva() {
      const x = x1(), c = campana(x.camp), [fs, di] = c ? await Promise.all([pide('mesa_fichas', { ident: c.id }), pide('diario', { ident: c.id })]) : [[], { personas: [] }];
      const gente = [...new Set([...di.personas.map(p => p.n), ...(c?.gente || [])])];
      const e = capa(R.formulario(fs, gente, TRATO1), { titulo: 'Añadir al tablero', clase: 'alta j-ancha', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('pt_nueva_ok', 'espada', 'Soltar en el tablero')}` });
      e.fs = fs; R.monta(e);
    },
    pt_nombre(d, b) { $('[name=n]', b.closest('.capa')).value = d.v; },
    async pt_nueva_ok(d, b) {
      const e = b.closest('.capa'), base = lee(e, 'f'), k = lee(e, 'k'), n = lee(e, 'n').trim() || base || 'Alguien', cuantos = entre(parseInt(lee(e, 'c')) || 1, 1, 12), oculta = $('[name=oculta]', e).checked;
      const x = base ? await pide('mesa_ficha', { ident: x1().camp, nombre: base }) : { ca: 10, pg: 10, vel: '9 m', ataques: [] };
      if (J.s.fs.length + J.m.ocultas.length + cuantos > 90) throw new Error('El tablero está lleno. Quita a alguien antes.');
      const c = $('.j-campo'), z = $('.j-tab'), [mx, my] = medioLibre(), cx = entre(Math.floor((c.scrollLeft + mx - z.offsetLeft) / J.l), 0, J.s.cols - 1), cy = entre(Math.floor((c.scrollTop + my - z.offsetTop) / J.l) - 2, 0, J.s.filas - 1);
      for (let i = 1; i <= cuantos; i++) {
        const grande = talla({ id: 1, f: base || n, n, q: String(x.que || '').slice(0, 60) }), f = { id: nuevoId(), t: 'n', n: cuantos > 1 ? `${n} ${i}` : n, f: base || n, q: String(x.que || '').slice(0, 60), k, v: 1, xy: hueco(entre(cx + (cuantos > 1 ? (i - 1) % 4 * 2 - 3 : 0), 0, J.s.cols - 1), entre(cy + Math.floor((i - 1) / 4) * 2, 0, J.s.filas - 1), grande) };
        J.m.pers[f.id] = { pg: x.pg, max: x.pg, ca: x.ca, vel: x.vel, at: x.ataques, ini: x.car?.find(y => y[0] === 'DES')?.[3] || 0 };
        (oculta ? J.m.ocultas : J.s.fs).push(f); J.elegida = f.id;
        if (J.s.turno && !oculta) J.s.turno.orden.push(f.id);
      }
      cierraTodo(); guarda();
    },
    async pt_combate() {
      const xs = J.s.fs.filter(f => visible(f) && !f.fuera && f.k !== 'neutral'), ini = f => 1 + Math.floor(Math.random() * 20) + (f.t === 'h' ? +heroeDe(f.id)?.x.ini || 0 : J.m.pers[f.id]?.ini || 0);
      if (!xs.some(f => f.k === 'enemigo')) throw new Error('Añade antes algún enemigo.');
      if (!await C.seguro()) return;
      const orden = xs.map(f => [ini(f), f.id]).sort((a, b) => b[0] - a[0]).map(y => y[1]);
      J.s.turno = { orden, i: 0, ronda: 1 }; Q.hecho('lucha'); V.versus(); suceso('@habla *', '', '¡Empieza el combate!'); guarda();
    },
    pt_pasa() { pasaTurno(); },
    pt_paz() { J.s.turno = null; guarda(); J.s.fs.some(f => f.k === 'enemigo' && !f.fuera) ? banda('Vuelve la calma') : V.cartel('¡Victoria!', S1.quedan() ? 'Podéis registrar a los caídos' : 'El combate ha terminado', 'oro'); },
    pt_da() { const ops = T().heroes; if (!ops.length) throw new Error('Todavía no hay héroes.'); capa(h`<div class="campo"><span>A quién</span><div class="marcas">${ops.map(y => marca('para', y.x.nombre, ops.length === 1, y.id))}</div></div>${campo('Qué les das', entrada('o', '', 'maxlength="80" placeholder="Poción de curación, llave, mapa…"'), 'Va a la bolsa de esta partida.')}<div class="dos">${campo('Cuántos', entrada('c', 1, 'inputmode="numeric" maxlength="3"'))}${campo('Y monedas', entrada('m', '', 'inputmode="numeric" maxlength="6" placeholder="0"'))}</div>`, { titulo: 'Dar algo', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('pt_da_ok', 'ok', 'Dárselo')}` }); },
    pt_da_ok(d, b) {
      const e = b.closest('.capa'), para = $$('[name=para]:checked', e).map(i => i.value), o = lee(e, 'o').trim(), n = parseInt(lee(e, 'm')) || 0;
      if (!para.length) throw new Error('Marca a quién se lo das.');
      if (!o && !n) throw new Error('Escribe qué le das, o cuántas monedas.');
      for (const p of para) { if (o) J.s.buzon.push({ id: nuevoId(), para: p, que: 'da', o, c: entre(parseInt(lee(e, 'c')) || 1, 1, 999) }); if (n > 0) J.s.buzon.push({ id: nuevoId(), para: p, que: 'da', o: '¤', c: n }); efecto(p, o || `${n} ¤`, 'cura'); }
      J.s.buzon = J.s.buzon.slice(-80); cierraTodo(); guarda(); recoge();
    },
    pt_lugar() {
      const tam = J.tam ||= TABLEROS.tallaDe(J.s.fondo) || 'g', L = TABLEROS.LISTA.map(([n, xs]) => [n, xs.map(([k, t]) => [TABLEROS.enTam(k, tam), t]).filter(y => y[0])]), [, , c1, f1, para] = TABLEROS.TAMANOS.find(y => y[0] === tam);
      if (J.grupo < L.length && !L[J.grupo][1].length) J.grupo = L.findIndex(y => y[1].length); // de esa clase no los hay en este tamaño
      const g = J.grupo, propio = g > L.length, mios = g === L.length;
      cierraTodo();
      const e = capa(h`<p>Viajan los héroes y sus aliados. Los demás se quedan, y si volvéis estarán como los dejasteis.</p><div class="fichas j-tallas" role="group" aria-label="Tamaño">${TABLEROS.TAMANOS.map(([k, n]) => h`<button type="button" data-a="pt_tam" data-t="${k}" aria-pressed="${k === tam && g < L.length ? 'true' : 'false'}">${n}</button>`)}</div>${g < L.length && h`<p class="nota">${c1} × ${f1} cuadros. ${para}.</p>`}<div class="fichas" role="group" aria-label="Clase de mapa">${[...L.map(y => y[0]), 'Mis mapas', 'Lisos y fotos'].map((n, i) => (i >= L.length || L[i][1].length > 0) && h`<button type="button" data-a="pt_grupo" data-i="${i}" aria-pressed="${i === g ? 'true' : 'false'}">${n}</button>`)}</div>
        ${propio ? h`<div class="opciones">${FONDOS.map(([k, t]) => opcion('pt_fondo', 'campanas', t, '24 × 16 cuadros, sin muros', { v: k }, J.s.fondo === k && 'aqui'))}${opcion('pt_imagen', 'fichero', 'Una imagen mía', 'Un mapa tuyo. Lo ven todos', {}, J.s.fondo === 'mia' && 'aqui')}</div>${!TABLEROS.hay(J.s.fondo) && h`<h3>Tamaño</h3><div class="fichas suelta">${[[20, 14, 'Pequeño'], [24, 16, 'Mediano'], [36, 24, 'Grande'], [44, 22, 'Largo'], [72, 36, 'Gigante']].map(([c, f, t]) => h`<button type="button" data-a="pt_talla" data-c="${c}" data-f="${f}" aria-pressed="${J.s.cols === c ? 'true' : 'false'}">${t}: ${c} × ${f}</button>`)}</div>`}`
          : mios ? O.lista() : h`<div class="j-mapas">${L[g][1].map(([k, t]) => h`<button type="button" data-a="pt_fondo" data-v="${k}" class="${J.s.fondo === k && 'aqui'}"><span data-mapa="${k}"></span><b>${t}${J.s.fondo === k ? ' · Estáis aquí' : J.m.sitios?.[k] ? ' · Ya visitado' : ''}</b></button>`)}</div>`}`, { titulo: 'Cambiar de mapa', clase: 'alta j-ancha', pie: boton('pt_azar', 'azar', 'Uno al azar', 'suave') });
      minis(e);
    },
    pt_fondo(d) { // de un sitio a otro viajan los héroes y sus aliados. Lo demás se queda, y si volvéis está como lo dejasteis
      const s = J.s, m = J.m, nuevo = TABLEROS.hay(d.v);
      if (d.v === s.fondo) { cierraTodo(); return aviso('Ya estáis en ese mapa.'); }
      const van = dejaSitio(), y = m.sitios?.[d.v], vuelve = JSON.parse(JSON.stringify(y || { fs: [], oc: [], tr: [], puertas: {}, abiertos: {}, saltadas: [], visto: '' }));
      Object.assign(s, { fondo: d.v, cols: nuevo ? TABLEROS.plano(d.v).cols : 24, filas: nuevo ? TABLEROS.plano(d.v).filas : 16, fs: vuelve.fs, puertas: vuelve.puertas, abiertos: vuelve.abiertos, saltadas: vuelve.saltadas, visto: vuelve.visto, cosas: vuelve.cosas || {}, turno: null, dial: null });
      m.ocultas = vuelve.oc; m.trampas = y ? vuelve.tr : O.trampas(d.v); J.modo = null; J.porver = [];
      for (const f of van) { f.xy = [-9, -9]; s.fs.push(f); f.xy = hueco(...llegada()); }
      if (!ficha1(J.elegida)) J.elegida = van[0]?.id || '';
      cierraTodo(); guarda(); centra(van[0]?.id);
      if (y) aviso('El sitio está como lo dejasteis.');
    },
    pt_grupo(d) { J.grupo = +d.i; A.pt_lugar(); },
    pt_tam(d) { J.tam = d.t; if (J.grupo >= TABLEROS.LISTA.length) J.grupo = 0; A.pt_lugar(); },
    pt_azar() { const xs = TABLEROS.LISTA.flatMap(y => y[1]).map(y => TABLEROS.enTam(y[0], J.tam || 'g')).filter(k => k && k !== J.s.fondo); A.pt_fondo({ v: xs[Math.floor(Math.random() * xs.length)] }); }, // del tamaño que se esté mirando
    pt_talla(d) { J.s.cols = +d.c; J.s.filas = +d.f; for (const f of [...J.s.fs, ...J.m.ocultas]) f.xy = [Math.min(f.xy[0], J.s.cols - 1), Math.min(f.xy[1], J.s.filas - 1)]; cierraTodo(); guarda(); },
    async pt_imagen() { const fs = await eligeFichero(false), g = Array.isArray(fs) ? fs[0] : fs; if (!g) return; const im = await createImageBitmap(g).catch(() => null); if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.'); if (!await D().subeFondo(J.c, im)) throw new Error('Esa imagen es demasiado grande.'); J.s.fondo = 'mia'; J.suelo = ''; cierraTodo(); guarda(); },
    pt_decide() { const f = elegida(), n = datos(f).n; capa(h`<p>Tres ideas para ${n}. Toca una y la leen todos, o escribe la tuya.</p><div class="opciones">${sorteo(HACE[f.k] || HACE.neutral, 3).map(t => opcion('pt_hace', 'escribir', t[0].toUpperCase() + t.slice(1), '', { t, id: f.id }))}</div>${boton('pt_decide', 'azar', 'Otras tres', 'suave')}<div class="con-boton">${campo('O hace esto', entrada('t', '', 'maxlength="140" placeholder="abre la puerta y os hace una seña"'))}${boton('pt_hace', 'ok', 'Hacerlo', '', { id: f.id })}</div>`, { titulo: `¿Qué hace ${n}?` }); while ($$('.capa').length > 1) $$('.capa')[0].remove(); },
    async pt_hace(d, b) { const t = d.t || lee(b.closest('.capa'), 't').trim(), n = datos(ficha1(d.id)).n; if (!t) return; cierraTodo(); await suceso('@habla *', '', `${n} ${t}.`.replace(/\.\.$/, '.')); },
    pt_pregunta() { const f = elegida(); capa(h`${campo('Qué dice', area('t', '', 3, 'Puedo llevaros por el paso, pero quiero algo a cambio.'))}${[1, 2, 3, 4].map(i => campo(`Respuesta ${i}`, entrada('o' + i, '', `maxlength="90" placeholder="${['Te pagaremos bien', 'Amenazarle', 'Contarle la verdad', 'Irse'][i - 1]}"`)))}<p class="nota">Cada jugador elige una y ves lo que vota cada uno. Si no pones respuestas, contestan hablando.</p>`, { titulo: `Hablar con ${datos(f).n}`, pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('pt_pregunta_ok', 'ok', 'Preguntar', '', { id: f.id })}` }); },
    pt_pregunta_ok(d, b) { const e = b.closest('.capa'), t = lee(e, 't').trim().slice(0, 600); if (!t) throw new Error('Escribe qué dice.'); J.s.dial = { id: nuevoId(), npc: d.id, n: datos(ficha1(d.id)).n, texto: t, ops: [1, 2, 3, 4].map(i => lee(e, 'o' + i).trim()).filter(Boolean), votos: {} }; cierraTodo(); guarda(); },
    pt_reaccion(d) {
      const dl = J.s.dial, f = dl && ficha1(dl.npc), v = +d.v, orden = ['enemigo', 'neutral', 'amigo'];
      J.s.dial = null;
      if (f && f.t !== 'h' && v) { const i = entre(orden.indexOf(f.k) + v, 0, 2); if (orden[i] !== f.k) { f.k = orden[i]; if (f.k !== 'neutral' && J.s.fs.includes(f)) alTurno(f.id); suceso('@habla *', '', `${f.n} ahora es ${{ amigo: 'vuestro aliado', neutral: 'neutral', enemigo: 'vuestro enemigo' }[f.k]}.`); } else efecto(f.id, v > 0 ? '♥' : '✖', v > 0 ? 'cura' : 'falla'); }
      guarda();
    },
    pt_foto() {
      const f = elegida(), base = n => normal(n).replace(/ \d+$/, ''), iguales = todas().filter(y => y.t !== 'h' && y.id !== f.id && base(y.n) === base(f.n)), mias1 = Object.entries(T().fotos).filter(y => !y[0].startsWith('pista_'));
      const una = (v, src, t) => h`<button type="button" data-a="pt_foto_ok" data-id="${f.id}" data-v="${v}" class="${(f.foto || '') === v && 'aqui'}">${foto(src)}<b>${t}</b></button>`;
      capa(h`${iguales.length > 0 && marca('iguales', iguales.length > 1 ? `Ponérsela también a los otros ${iguales.length} que se llaman igual` : 'Ponérsela también al otro que se llama igual', true)}<div class="fila">${boton('pt_foto_mia', 'fichero', 'Subir una foto mía', '', { id: f.id })}</div>
        <div class="j-caras">${una('', caraDe({ ...f, foto: '' }), 'Automática')}${mias1.map(([k, u]) => una('m:' + k, u, 'Tuya'))}${Object.keys(CARAS).map(k => [comoSeLlama(k), k]).sort((a, b) => a[0].localeCompare(b[0])).map(([t, k]) => una('c:' + k, CARAS[k], t))}</div>`, { titulo: `La foto de ${f.n}`, clase: 'alta j-ancha' });
    },
    pt_foto_ok(d, b) { ponFoto(d.id, d.v, $('[name=iguales]', b.closest('.capa'))?.checked); },
    async pt_foto_mia(d, b) {
      const todos = $('[name=iguales]', b.closest('.capa'))?.checked, [g] = await eligeFichero(false, 'image/*');
      if (!g) return;
      const im = await createImageBitmap(g).catch(() => null);
      if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
      if (Object.keys(T().fotos).filter(y => !y.startsWith('pista_')).length >= 40) throw new Error('Ya hay 40 fotos tuyas en esta partida. Usa una de ellas.');
      const l = Math.min(im.width, im.height), [c, q] = lienzo(240, 240), k = nuevoId(), { f, M1 } = D(); // un cuadrado con el centro de la foto, algo hacia arriba, donde suele estar la cara
      q.fillStyle = '#111'; q.fillRect(0, 0, 240, 240); q.drawImage(im, (im.width - l) / 2, (im.height - l) * .25, l, l, 0, 0, 240, 240);
      const u = c.toDataURL('image/jpeg', .8);
      T().fotos[k] = u; await f.setDoc(M1(J.c, 'vivo', 'foto-' + k), { j: u });
      ponFoto(d.id, 'm:' + k, todos);
    },
    pt_ajusta() {
      const f = elegida(), x = datos(f), p = J.m.pers[f.id];
      capa(h`${campo('Daño o cura', entrada('n', 5, 'inputmode="numeric" maxlength="3"'))}<div class="fila">${boton('pt_vida', 'espada', 'Hacerle daño', 'peligro', { id: f.id, s: 1 })}${boton('pt_vida', 'corazon', 'Curarle', 'cura', { id: f.id, s: -1 })}</div>${p && h`<div class="dos">${campo('Nombre', entrada('nombre', f.n, 'maxlength="60"'))}${campo('Cómo se lleva', elige('k', Object.entries(TRATO1), f.k))}${campo('Armadura (CA)', entrada('ca', p.ca, 'inputmode="numeric" maxlength="2"'))}</div>${campo('Ataques', area('at', p.at.join('\n'), 3, 'Garra: +5 a impactar, 1d8+3 cortante'), 'Uno en cada línea.')}${campo('Tamaño', elige('z', [['1', 'Normal: 1 cuadro'], ['2', 'Grande: 2 × 2'], ['3', 'Enorme: 3 × 3'], ['4', 'Gigantesco: 4 × 4']], String(talla(f))))}${marca('oculta', 'Que los jugadores no lo vean', !!f.oculta || J.m.ocultas.some(y => y.id === f.id))}`}`, { titulo: x.n, pie: p ? h`${boton('pt_quita', 'borrar', 'Quitar', 'suave', { id: f.id })}${boton('pt_ajusta_ok', 'ok', 'Guardar', '', { id: f.id })}` : '' });
    },
    pt_vida(d, b) { const n = Math.abs(parseInt(lee(b.closest('.capa'), 'n')) || 0); cierraTodo(); aplica(d.id, n * d.s); guarda(); recoge(); },
    pt_ajusta_ok(d, b) {
      const e = b.closest('.capa'), f = ficha1(d.id), p = J.m.pers[d.id], oc = $('[name=oculta]', e).checked;
      const z = +lee(e, 'z') || 0; if (z && z !== talla(f)) f.z = z; f.n = lee(e, 'nombre').trim() || f.n; f.k = lee(e, 'k'); p.ca = entre(parseInt(lee(e, 'ca')) || p.ca, 1, 40); p.at = lee(e, 'at').split('\n').map(y => y.trim()).filter(Boolean).slice(0, 12);
      J.s.fs = J.s.fs.filter(y => y.id !== f.id); J.m.ocultas = J.m.ocultas.filter(y => y.id !== f.id); delete f.oculta; (oc ? J.m.ocultas : J.s.fs).push(f);
      if (J.s.turno && !oc && !J.s.turno.orden.includes(f.id) && f.k === 'enemigo') J.s.turno.orden.push(f.id);
      cierraTodo(); guarda();
    },
    async pt_quita(d) { const f = ficha1(d.id); if (!await pregunta(`¿Quitar a ${f.n}?`, 'Desaparece del tablero.', 'Quitar', true)) return; const t = J.s.turno; if (t) { const i = t.orden.indexOf(f.id); if (i === t.i) pasaTurno(); const ahora = suTurno(); t.orden = t.orden.filter(y => y !== f.id); t.i = Math.max(0, t.orden.indexOf(ahora)); if (!t.orden.length) J.s.turno = null; } J.s.fs = J.s.fs.filter(y => y.id !== f.id); J.m.ocultas = J.m.ocultas.filter(y => y.id !== f.id); delete J.m.pers[f.id]; J.elegida = ''; J.modo = null; cierraTodo(); guarda(); },
  };
  function ponFoto(id, v, todos) {
    const f = ficha1(id), base = n => normal(n).replace(/ \d+$/, '');
    for (const y of [...J.s.fs, ...J.m.ocultas]) if (y.id === id || todos && y.t !== 'h' && base(y.n) === base(f.n)) { if (v) y.foto = v; else delete y.foto; }
    cierraTodo(); guarda();
  }
  // las miniaturas de los mapas, de una en una para no congelar la pantalla
  async function minis(e) { for (const s of $$('[data-mapa]', e)) { await espera1(20); if (!s.isConnected || s.firstChild) continue; try { const p = TABLEROS.plano(s.dataset.mapa); if (p.cols !== p.filas * 2) s.style.aspectRatio = `${p.cols} / ${p.filas}`; const c = TABLEROS.dibuja(s.dataset.mapa, 7 / p.cols); c.setAttribute('aria-hidden', 'true'); s.append(c); } catch (x) { console.error(x); } } }
  function dejaSitio() { // guarda cómo queda el mapa del que os vais y devuelve a los que viajan: los héroes y sus aliados
    const s = J.s, m = J.m, viaja = f => f.t === 'h' || f.k === 'amigo' && !f.fuera;
    if (s.fondo !== 'mia') m.sitios = { ...m.sitios, [s.fondo]: { fs: s.fs.filter(f => !viaja(f)), oc: m.ocultas, tr: m.trampas || [], puertas: s.puertas || {}, abiertos: s.abiertos || {}, saltadas: s.saltadas || [], visto: s.visto || '', cosas: s.cosas || {} } };
    return s.fs.filter(viaja);
  }
  const V = VIVA({ actores: () => X1, cuerpo: () => CU, entorno: () => E, efectos: () => FX, magia: () => H, fisica: () => F, mecanica: () => G, cronica: (...x) => Q.cronica(...x), parrafos: t => Q.parrafos(t), guion: k => O.guion(k), manda, J, dejaSitio, celdasDe, talla, cabeEn, T, D, jefe, ficha1, todas, visible, datos, heroeDe, mio, suTurno, guarda, suceso, efecto, aplica, hueco, llegada, banda, chispas, pon1, medio, tiembla, alcanza, gasta, camino, lejos, nuevoId, entre, espera1, pinta1, caido, pasaTurno, golpea, ELEMENTOS, LEJOS });
  const N = GRUPO({ J, T, D, V, jefe, ficha1, visible, datos, heroeDe, mio, guarda, suceso, lejos, nuevoId, entre, caido, extra, hueco, alTurno, chispas, medio, tiembla });
  const C = CHARLA({ J, T, D, jefe, suceso, pinta1: () => pinta1(), repinta: () => pinta(true) });
  const O = TALLER({ talla, acciones: () => A, J, T, D, N, nuevoId, suceso, lugares: g => { if (g != null) J.grupo = g; return A.pt_lugar(); }, minis: () => minis(document), crea: id => MESAS.A.mz_crear({ id }) });
  const Z = ZONAS({ actores: () => X1, cuerpo: () => CU, efectos: () => FX, magia1: () => H, alMapa: (...x) => F.elemento(...x), celdasDe, J, V, ficha1, todas, visible, datos, caido, heroeDe, suceso, entre, efecto, aplica, guarda, elemento, luego: () => tarda1(), resuelve, pinta1: () => pinta1(), lanza: m => lanza(m), color: e => ELEMENTOS[e] || '#b9c8ff', magia: (...x) => R.magia(...x), magia2: (q, e) => R.brota({ fuego: 'fuego', frío: 'hielo', relámpago: 'rayo', trueno: 'rayo', ácido: 'acido', veneno: 'veneno', necrótico: 'sombra', radiante: 'luz' }[e] || 'magia', q, { mas: .35 }), medio, pon1, chispas, tiembla });
  const Y = CIELO({ J, V, ficha1, mio, jefe, suceso, guarda, el, suyo });
  const X = PISTAS({ J, T, D, jefe, nuevoId, guarda });
  const R = VIVEZA({ J, V, ficha1, datos, mio, jefe, caido, heroeDe, medio, tiembla });
  const X1 = ACTORES({ J, V, ficha1, datos, heroeDe, medio, talla, visible, todas, caido, tiembla, el, brota: (...x) => R.brota(...x) });
  const W = VISTA({ volumen: () => B, J, D, jefe, mio, ficha1, datos, lejos, LEJOS, pintaPasos: () => pintaPasos(), pinta1: () => pinta1(), zoom: n => A.pt_zoom({ n }) });
  const Q = COMPANIA({ seres: () => FX.SERES, J, T, V, jefe, mio, lleva, ficha1, datos, heroeDe, guarda, suceso, hueco, lejos, nuevoId, caido, alTurno, accion, A: () => A, pinta1: () => pinta1() });
  const CU = CUERPO({ A: () => A, J, V, jefe, mio, lleva, ficha1, datos, heroeDe, todas, visible, caido, lejos, celdasDe, talla, guarda, suceso, aplica, nuevoId, entre, accion, hueco, alTurno, suTurno, medio, dadoDe, tiembla, quedan, gasta, el, celdaDe: ev => celdaDe(ev), vaA: (...x) => vaA(...x), metros: n => metros(n), pinta1: () => pinta1(), dice: t => E.dice(t), entorno: () => E, fisica: () => F, mecanica: () => G, volumen: () => B, actores: () => X1, valor: (...x) => RG.valor(...x), fuerza: id => J.fichas[id]?.f.mods?.FUE ?? heroeDe(id)?.x.fue ?? 2 });
  const E = ENTORNO({ compania: () => Q, cuerpo: () => CU, volumen: () => B, fisica: () => F, pinta1: () => pinta1(), J, V, jefe, mio, lleva, ficha1, datos, todas, visible, caido, lejos, celdasDe, talla, guarda, suceso, aplica, nuevoId, entre, accion, medio, dadoDe, chispas, tiembla, suTurno, fuerza: id => J.fichas[id]?.f.mods?.FUE ?? heroeDe(id)?.x.fue ?? 2 });
  const F = FISICA({ actores: () => X1, cuerpo: () => CU, efectos: () => FX, E, J, V, jefe, mio, lleva, ficha1, datos, todas, visible, caido, lejos, celdasDe, talla, guarda, suceso, aplica, nuevoId, entre, accion, quedan, gasta, camino, hueco, suTurno, medio, pon1, chispas, tiembla, dadoDe, brota: (...x) => R.brota(...x), pinta1: () => pinta1(), fuerza: id => J.fichas[id]?.f.mods?.FUE ?? heroeDe(id)?.x.fue ?? 2 });
  const G = MECANICAS({ actores: () => X1, cuerpo: () => CU, efectos: () => FX, J, V, E, F, jefe, lleva, ficha1, datos, heroeDe, todas, visible, caido, lejos, celdasDe, cabeEn, talla, guarda, suceso, aplica, nuevoId, entre, accion, hueco, alTurno, suTurno, LEJOS, medio, dadoDe, tiembla, banda, brota: (...x) => R.brota(...x), pinta1: () => pinta1() });
  const brotaE = (e, q, mas) => R.brota({ fuego: 'fuego', frío: 'hielo', relámpago: 'rayo', trueno: 'rayo', ácido: 'acido', veneno: 'veneno', necrótico: 'sombra', radiante: 'luz', cura: 'cura' }[e] || 'magia', q, { mas });
  const FX = SECUELAS({ actores: () => X1, cuerpo: () => CU, J, V, jefe, mio, ficha1, datos, todas, visible, caido, lejos, celdasDe, cabeEn, talla, aplica, guarda, suceso, nuevoId, entre, hueco, alTurno, medio, pon1, chispas, tiembla, camino, dice: t => E.dice(t), fisica: () => F, entorno: () => E, echa: id => Q.echa(id), brota: brotaE, pinta1: () => pinta1() });
  TABLEROS.ponCuesta((x, y) => FX.lento(x, y));
  const H = MAGIA({ efectos: () => FX, zona: (...x) => Z.lee(...x), heroes: () => T().heroes, suceso, metros: n => `${String(n * 1.5).replace(".", ",")} m`, visible, todas, lanza: (...x) => lanza(...x), J, V, jefe, mio, ficha1, datos, heroeDe, caido, cabeEn, lejos, guarda, entre, medio, pon1, chispas, volumen: () => B, brota: (e, q, mas) => R.brota({ fuego: 'fuego', frío: 'hielo', relámpago: 'rayo', trueno: 'rayo', ácido: 'acido', veneno: 'veneno', necrótico: 'sombra', radiante: 'luz', cura: 'cura' }[e] || 'magia', q, { mas }) });
  const B = VOLUMEN({ efectos: () => FX, cuerpo: () => CU, J, V, E, todas, visible, talla });
  const S1 = SAQUEO({ J, V, jefe, mio, ficha1, datos, heroeDe, visible, caido, lejos, guarda, suceso, nuevoId, entre, accion, dice: t => E.dice(t), suTurno, pon1, medio });
  const RG = REGLAS({ actores: () => X1, llama: (...x) => FX.llama(...x), J, V, jefe, mio, lleva, ficha1, datos, heroeDe, todas, visible, caido, lejos, aplica, guarda, suceso, nuevoId, entre, accion, medio, pon1, chispas, suTurno, alTurno, dadoDe, banda, dice: t => E.dice(t), rueda: (q, t, d, n) => C.rueda(q, 'tira ' + t, [[20, d]], n) });
  Object.assign(A, CU.A, RG.A, FX.A, H.A, S1.A, G.A, F.A, E.A, Q.A, N.A, C.A, O.A, Z.A, Y.A, X.A, R.A, W.A);
  Object.assign(A, V.A);
  const quita1 = (e, i) => { const o = e.bolsa[i]; if (!o) return; if (--o.c <= 0) e.bolsa = e.bolsa.filter(y => y !== o); };
  document.addEventListener('change', ev => { const e = ev.target; if (e.dataset.pt === 'monedas') { extra(e.dataset.id).monedas = entre(parseInt(e.value) || 0, 0, 999999); guardaBolsa(e.dataset.id).catch(x => aviso(x.message, true)); } });

  return {
    llega, heroes, sucesos, cierra: () => { cierraJuego(); J.c = null; J.s = null; J.m = null; }, get abierta() { return J.abierta; },
    atras() { // el botón de atrás de Android: quita lo que hay por encima y, si no hay nada, sale del tablero sin acabar la partida
      if (!J.abierta) return false;
      const i = $('.j-intro:not(.sale)');
      if (i) i.click(); else if ($('.j-pista')) A.pt_pista_cierra(); else if (J.modo) A.pt_nada(); else A.pt_sale().catch(e => console.error(e));
      return true;
    },
    cita: x => C.cita(x), susurros: () => C.llegaSusurro(),
    tele: () => J.tele,
    boton(x) { // en la sala de espera
      if (J.tele) return W.esperaTele(J.c === x.id && J.s?.fase === 'juego');
      const s = J.c === x.id && J.s, va = s?.fase === 'juego' || s?.fase === 'prepara' && D().dirijo(x);
      return D().dirijo(x) ? h`<section class="panel j-llama"><h2>${va ? 'La partida está en marcha' : s ? 'Tenéis una partida guardada' : 'Empezar a jugar'}</h2><p>${va || s ? 'El tablero, los personajes y la bolsa de cada uno están como los dejasteis.' : 'Se abre el tablero en la pantalla de todos. Tú mueves a los personajes y a los enemigos, y cada jugador a su héroe.'}</p>${boton(va ? 'pt_vuelve' : 'pt_empieza', 'espada', va ? 'Volver al tablero' : s ? 'Seguir la partida' : 'Empezar la partida', 'grande')}${!va && boton('pt_prepara', 'editar', 'Preparar el tablero a solas', 'suave')}</section>${campana(x.camp) && h`<section class="panel"><div class="fila entre"><h2>Mapas y combates</h2>${boton('es_abre', 'campanas', Object.keys(T().escenas).some(k => /^mia\d/.test(k)) ? 'Volver a prepararlos' : 'Prepararlos', 'suave chico')}</div><p>Convierte los lugares, la gente y los enemigos de tu campaña en escenas listas para jugar, como las aventuras.</p></section>`}${Q.anterior(s)}`
        : h`<section class="panel j-llama"><h2>${va ? 'La partida está en marcha' : 'Esperando a que empiece'}</h2>${va ? boton('pt_vuelve', 'espada', 'Entrar al tablero', 'grande') : h`<p>Pon a tu héroe aquí abajo. Cuando quien dirige empiece, se te abrirá el tablero solo.</p>`}</section>${Q.anterior(s)}`;
    },
    A: Object.fromEntries(Object.entries(A).map(([k, g]) => [k, async (...x) => { try { return await g(...x); } catch (e) { throw e?.code ? new Error(CUENTA.enClaro(e)) : e; } }])),
  };
})();
