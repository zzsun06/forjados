'use strict';
// Solo va en la web pública: las partidas con amigos. Quien dirige comparte un código; cada jugador pone a su héroe, y
// todos ven al grupo, el combate y las tiradas al momento. La hoja buena es siempre la del jugador: el máster se trae copias.
window.MESAS = (() => {
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MINUTO = 6e4;
  const T = { xs: [], cargadas: false, mios: {}, ver: null, heroes: [], tiradas: [], vivo: null, fondo: '', fotos: {}, escenas: {}, mapas: {}, susurros: [], citas: [], cita: null, puestos: false, ult: {}, extra: {}, sucio: new Set() };
  let f, db, yo, suelta = [], luego, turnoCambio = Promise.resolve();
  const M1 = (c, ...x) => f.doc(db, 'mesas', c, ...x), MC = (c, s) => f.collection(db, 'mesas', c, s);
  const mesa = c => T.xs.find(x => x.id === c), dirijo = x => x?.jefe === yo.uid;
  const cara = s => /^(img\/[\w.-]+(\|img\/[\w.-]+)*|data:image\/(png|jpeg|webp);base64,[\w+/=]+)$/.test(s || '') ? s : 'img/i-heroes.webp', tono = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#d9a441';
  const num = (n, a, b, d) => Number.isFinite(+n) ? Math.max(a, Math.min(b, +n)) : d;
  const lee1 = t => { try { return JSON.parse(t); } catch { return null; } };
  const repinta = r => { if (S.r && r.includes(S.ruta?.[0]) && !$('.capa')) pinta(true); };
  const bien = g => async (...x) => { try { return await g(...x); } catch (e) { throw e?.code ? new Error(CUENTA.enClaro(e)) : e; } };

  function empieza() {
    if (!CUENTA.yo || f) return;
    f = CUENTA.fs; db = CUENTA.db; yo = CUENTA.yo;
    f.onSnapshot(f.query(f.collection(db, 'mesas'), f.where('miembros', 'array-contains', yo.uid)), s => {
      T.xs = s.docs.map(d => ({ ...d.data(), id: d.id }));
      T.cargadas = true;
      for (const c in T.mios) if (!mesa(c)) { delete T.mios[c]; delete T.extra[c]; } // si me sacan y vuelvo a entrar, se mira otra vez qué hay
      T.xs.forEach(x => mios(x.id).catch(() => {}));
      if (T.ver && !mesa(T.ver)) cierraVista();
      repinta(['inicio', 'campanas', 'juego', 'c', 'z', ...(S.mt === 'amigos' ? ['m'] : [])]);
      cambio(); PARTIDA.heroes();
      invitado();
    }, e => console.error(e));
  }
  // Quien llega con el enlace de una partida (…/app/?p=CODIGO) entra en ella sin escribir nada. Se guarda por si antes tiene que crear su cuenta
  const pide1 = new URLSearchParams(location.search).get('p');
  if (/^[A-Z2-9]{8}$/.test(pide1 || '')) { localStorage['forjados-invita'] = pide1; history.replaceState(null, '', location.pathname + location.hash); }
  async function invitado() { const k = localStorage['forjados-invita']; if (!k) return; delete localStorage['forjados-invita']; try { await unirse(k); aviso('Ya estás en la partida. Pon a tu héroe.'); } catch (e) { aviso(e?.code ? CUENTA.enClaro(e) : e.message, true); } }
  async function unirse(k) {
    const x = await f.getDoc(M1(k));
    if (!x.exists()) throw new Error('No hay ninguna partida con ese código.');
    if (!x.data().miembros.includes(yo.uid)) await f.updateDoc(M1(k), { miembros: f.arrayUnion(yo.uid) });
    cierraTodo(); ve('z-' + k);
  }
  async function mios(c) { // qué héroes tengo puestos en esa partida
    if (T.mios[c]) return T.mios[c];
    const ds = (await f.getDocs(f.query(MC(c, 'heroes'), f.where('de', '==', yo.uid)))).docs;
    T.mios[c] ||= Object.fromEntries(ds.map(d => [d.id, d.data().j]));
    T.extra[c] ||= Object.fromEntries(ds.map(d => [d.id, bolsaDe(d.data().ficha)]));
    repinta(['inicio']);
    return T.mios[c];
  }

  // ------------------------------------------------------------ lo que se manda solo al cambiar algo
  function cambio() { clearTimeout(luego); luego = setTimeout(() => { turnoCambio = turnoCambio.then(manda).catch(e => console.error(e)); }, 1200); }
  async function paqueteDe(i) {
    const d = JSON.parse((await pide('exportar', { que: 'personaje', ident: i })).texto), p = d.personajes[0];
    p.campana = null;
    if (Array.isArray(p.album)) p.album = p.album.map(({ foto: _, ...x }) => x);
    delete p.jugador;
    return JSON.stringify({ ...d, personajes: [p], campanas: [] });
  }
  // Lo que solo es de esta partida va en la ficha del héroe: su bolsa y lo que ya ha recogido
  const bolsaDe = t => { const x = lee1(t) || {}; return { bolsa: Array.isArray(x.bolsa) ? x.bolsa.filter(o => o?.n).map(o => ({ n: String(o.n).slice(0, 80), c: Math.max(1, +o.c || 1) })) : [], monedas: +x.monedas || 0, recib: Array.isArray(x.recib) ? x.recib : [] }; };
  async function pon(c, i, aunque) {
    const p = heroe(i), j = await paqueteDe(i);
    if (!aunque && T.mios[c]?.[i] === j) return;
    if (T.ver !== c) { const d = await f.getDoc(M1(c, 'heroes', i)); if (d.exists()) (T.extra[c] ||= {})[i] = bolsaDe(d.data().ficha); } // puede haberla cambiado otro aparato
    const g = (await pide('ficha', { ident: i })).f, e = (T.extra[c] ||= {})[i] ||= (await local.lee(`bolsa-${c}-${i}`)) || { bolsa: [], monedas: 0, recib: [] };
    const ficha = JSON.stringify({ nombre: p.nombre, raza: p.raza, clase: p.clase, nivel: p.nivel, pg: p.pg, pgmax: p.pgmax, ca: p.ca, svg: p.svg, color: p.color, dd: PIEL.mia().t, ini: g.iniciativa, vel: g.velocidad, mag: g.conjuros_lista.length, pod: (g.poderes || []).filter(y => !/siempre/i.test(y.linea || '')).length, ...e });
    if (j.length + ficha.length > 9e5) throw new Error(`${p.nombre} ocupa demasiado para compartirlo. Prueba a quitarle la foto.`);
    await f.setDoc(M1(c, 'heroes', i), { de: yo.uid, quien: quienSoy(), ficha, j, cuando: f.serverTimestamp() });
    (T.mios[c] ||= {})[i] = j;
  }
  async function piel() { for (const c in T.mios) for (const i in T.mios[c]) if (heroe(i)) await pon(c, i, true).catch(e => console.error(e)); } // han cambiado los dados: que los demás los vean
  const quienSoy = () => (S.r?.nombre || yo.displayName || 'Alguien').slice(0, 40);
  async function manda() {
    if (!M.listo || !S.r || G.estado === 'aqui') return; // hasta que no llega lo de la cuenta, lo de este aparato puede ser viejo o no estar
    for (const x of T.xs) {
      for (const i of Object.keys(T.mios[x.id] || {})) {
        if (heroe(i)) await pon(x.id, i);
        else if (!(`p-${i}` in G.docs)) { await f.deleteDoc(M1(x.id, 'heroes', i)); delete T.mios[x.id][i]; }
      }
      if (dirijo(x) && campana(x.camp)) await mandaCombate(x);
    }
  }
  async function mandaCombate(x) {
    const k = campana(x.camp).combate ? (await pide('mesa', { ident: x.camp })).combate : null;
    let j = '';
    if (k?.ronda > 0) {
      const m = mapaDe(k), s = sitios(k);
      const filas = k.filas.filter(y => y.lado !== 'e' || !tapado(m, s[y.id], tallaDe(y))).map(y => ({ id: y.id, t: y.t, lado: y.lado, n: y.n, f: y.f, ini: y.ini, xy: s[y.id], talla: tallaDe(y), est: y.est, dura: y.dura, color: y.color, fuera: y.fuera, svg: y.svg, ...(y.lado === 'e' ? { pg: y.fuera ? 0 : 1, max: 1 } : { pg: y.pg, max: y.max }) }));
      const arma = () => JSON.stringify({ ronda: k.ronda, turno: filas.some(y => y.id === k.turno) ? k.turno : '', mapa: { fondo: m.fondo, cols: m.cols, filas: m.filas, niebla: m.niebla }, filas });
      j = arma();
      if (j.length > 9e5) { filas.forEach(y => { if ((y.svg || '').startsWith('data:')) y.svg = ''; }); j = arma(); }
      if (m.fondo === 'mia') await mandaFondo(x);
    }
    if (T.ult[x.id] === j) return;
    await f.setDoc(M1(x.id, 'vivo', 'combate'), { j });
    T.ult[x.id] = j;
  }
  async function mandaFondo(x) {
    const b = await local.lee('mapa-' + x.camp);
    if (!b || T.ult['fondo' + x.id] === b.size) return;
    if (await subeFondo(x.id, await createImageBitmap(b))) T.ult['fondo' + x.id] = b.size;
  }
  async function subeFondo(c1, im) {
    for (const lado of [1400, 1000, 700]) {
      const q = Math.min(1, lado / Math.max(im.width, im.height)), [c, g] = lienzo(Math.round(im.width * q), Math.round(im.height * q));
      g.drawImage(im, 0, 0, c.width, c.height);
      const u = c.toDataURL('image/jpeg', .7);
      if (u.length < 9e5) { await f.setDoc(M1(c1, 'vivo', 'fondo'), { j: u }); return true; }
    }
    return false;
  }
  const activa = () => mesa(localStorage['forjados-partida']), ensena = x => (localStorage['forjados-tiradas-' + x.id] ?? (dirijo(x) ? '0' : '1')) === '1';
  function tirada(t, r, extra) {
    const x = activa();
    if (!x || !ensena(x)) return; // también en la partida: quien dirige puede tirar en secreto
    const mas = (val(extra || '').match(/<p class="dano">(.*?)<\/p>/) || [])[1] || '';
    const dados = r.ds?.length && r.ds.length <= 12 ? `⟦${r.ds.map(y => y.slice(0, 2).join(':')).join(',')}⟧` : ''; // para que rueden en la pantalla de los demás
    f.addDoc(MC(x.id, 'tiradas'), { de: yo.uid, quien: quienSoy(), t: String(t).slice(0, 80), n: r.total, d: (r.detalle || '').slice(0, 200), x: mas.replace(/<[^>]+>/g, '').slice(0, 120 - dados.length) + dados, cuando: f.serverTimestamp() }).catch(e => console.error(e));
  }

  // ------------------------------------------------------------ ver una partida
  function cierraVista() { suelta.forEach(g => g()); suelta = []; PARTIDA.cierra(); T.ver = null; T.heroes = []; T.tiradas = []; T.vivo = null; T.fondo = ''; T.fotos = {}; T.escenas = {}; T.mapas = {}; T.susurros = []; T.citas = []; T.cita = null; T.puestos = false; }
  function abre(c) {
    if (T.ver === c) return;
    cierraVista();
    T.ver = c; localStorage['forjados-partida'] = c;
    const mal = e => console.error(e);
    suelta = [
      f.onSnapshot(MC(c, 'heroes'), s => { T.heroes = s.docs.map(d => ({ ...d.data(), id: d.id, x: lee1(d.data().ficha) })).filter(y => y.x); if (!s.metadata?.hasPendingWrites) for (const y of T.heroes) if (y.de === yo.uid && !T.sucio.has(y.id)) (T.extra[c] ||= {})[y.id] = bolsaDe(y.ficha); const primera = !T.puestos; T.puestos = true; PARTIDA.heroes(); if (primera) PARTIDA.sucesos(); repinta(['z']); }, mal),
      f.onSnapshot(f.query(MC(c, 'tiradas'), f.orderBy('cuando', 'desc'), f.limit(60)), s => { T.tiradas = s.docs.map(d => { const y = d.data({ serverTimestamps: 'estimate' }), [, q] = String(y.x || '').match(/⟦([\d:,]+)⟧$/) || []; return { ...y, x: String(y.x || '').replace(/\s*⟦.*$/, ''), ds: q?.split(',').map(z => z.split(':').map(Number)), id: d.id, enviando: !!d.metadata?.hasPendingWrites }; }); PARTIDA.sucesos(); repinta(['z']); }, mal),
      f.onSnapshot(MC(c, 'vivo'), s => { const y = Object.fromEntries(s.docs.map(d => [d.id, d.data().j])); T.vivo = y.combate ? lee1(y.combate) : null; T.cita = y.cita ? lee1(y.cita) : null; T.fondo = /^data:image\/jpeg;base64,[\w+/=]+$/.test(y.fondo || '') ? y.fondo : ''; T.fotos = Object.fromEntries(Object.entries(y).filter(([k, v]) => k.startsWith('foto-') && /^data:image\/jpeg;base64,[\w+/=]+$/.test(v)).map(([k, v]) => [k.slice(5), v])); T.escenas = Object.fromEntries(Object.entries(y).filter(([k]) => k.startsWith('escena-')).map(([k, v]) => [k.slice(7), lee1(v)]).filter(x => x[1] && Array.isArray(x[1].fs))); T.mapas = Object.fromEntries(Object.entries(y).filter(([k]) => k.startsWith('mapa-')).map(([k, v]) => [k.slice(5), lee1(v)]).filter(x => x[1] && TABLEROS.descifra(x[1].id) && Array.isArray(x[1].tr))); PARTIDA.llega(c, y); repinta(['z']); }, mal),
      f.onSnapshot(f.query(MC(c, 'susurros'), f.where('entre', 'array-contains', yo.uid)), s => { T.susurros = s.docs.map(d => ({ ...d.data({ serverTimestamps: 'estimate' }), id: d.id })); PARTIDA.susurros(); }, mal),
      f.onSnapshot(MC(c, 'citas'), s => { T.citas = s.docs.map(d => ({ id: d.id, quien: String(d.data().quien), v: String(d.data().v) })); repinta(['z']); }, mal),
    ];
    if (dirijo(mesa(c))) f.getDocs(f.query(MC(c, 'tiradas'), f.where('cuando', '<', new Date(Date.now() - 864e5)), f.limit(200))).then(s => s.docs.forEach(d => f.deleteDoc(d.ref))).catch(mal); // las de otros días sobran
  }
  function combateDe(v) {
    if (!v || !Array.isArray(v.filas)) return null;
    const m = v.mapa || {}, cols = num(m.cols, 4, 60, 12), filas = num(m.filas, 4, 60, 16);
    return { ronda: num(v.ronda, 1, 999, 1), turno: v.turno, mapa: { fondo: m.fondo, cols, filas, niebla: typeof m.niebla === 'string' && m.niebla.length === cols * filas ? m.niebla : null },
      filas: v.filas.slice(0, 80).map(y => ({ id: String(y.id), t: y.t, lado: ['h', 'a', 'e'].includes(y.lado) ? y.lado : 'e', n: String(y.n), f: String(y.f || ''), ini: num(y.ini, -20, 99, 0), xy: [num(y.xy?.[0], 0, cols, 0), num(y.xy?.[1], 0, filas, 0)], talla: num(y.talla, 1, 4, 1), est: (Array.isArray(y.est) ? y.est : []).map(String), dura: y.dura || {}, color: y.color && tono(y.color), fuera: !!y.fuera, svg: y.svg ? cara(y.svg) : y.t === 'h' ? 'img/i-heroes.webp' : '', pg: num(y.pg, 0, 9999, 0), max: num(y.max, 1, 9999, 1) })) };
  }
  const hace = c => { const s = (Date.now() - (c?.toMillis?.() ?? Date.now())) / MINUTO; return s < 1 ? 'ahora' : s < 60 ? `hace ${Math.floor(s)} min` : `hace ${Math.floor(s / 60)} h`; };
  // quien dirige y tiene aquí la campaña lo ve como una pestaña más de la pantalla del máster
  async function verZ(c) {
    const x = mesa(c), ca = x && dirijo(x) && campana(x.camp);
    const m = ca && await pide('mesa', { ident: ca.id });
    return S.ruta.join() === 'z,' + c ? ver(c, m) : ''; // si mientras tanto se ha ido a otro sitio, que no se abra la partida
  }
  function ver(c, m) {
    const x = mesa(c);
    if (!yo && CUENTA.yo) return vacio('Un momento', 'Abriendo la partida…');
    if (!yo) return vacio('Primero entra en tu cuenta', 'Las partidas con amigos la necesitan.', boton('ir', 'ajustes', 'Ir a Ajustes', '', { r: 'ajustes' }));
    if (!x) return T.cargadas ? vacio('No estás en esta partida', 'Pide el código a quien dirige y entra con él.', boton('mz_entrar', 'llevar', 'Entrar con un código'), boton('ir', 'campanas', 'Ver mis campañas', 'suave', { r: 'campanas' })) : vacio('Un momento', 'Buscando la partida…');
    abre(c);
    const k = combateDe(T.vivo), manda1 = dirijo(x), toca = k?.filas.find(y => y.id === k.turno), mio = T.heroes.filter(y => y.de === yo.uid), tiros = T.tiradas.filter(y => !y.t.startsWith('@')).slice(0, 30);
    if (PARTIDA.tele()) return h`<header class="mesa-cab"><div><h1>${x.nombre}</h1><p>Modo tele</p></div></header>${PARTIDA.boton(x)}`;
    return h`${m ? h`${mesaCab(m.id, x.nombre, 'Pantalla del máster')}${mesaTabs(m, 'amigos')}` : h`<header class="mesa-cab"><a class="redondo" href="#juego" aria-label="Volver">${ico('atras')}</a><div><h1>${x.nombre}</h1><p>${manda1 ? 'Diriges tú' : `Dirige ${x.quien || 'tu máster'}`}</p></div><button type="button" class="redondo" data-a="dados" aria-label="Tirar dados">${ico('dados')}</button></header>`}
    ${pendientes(x)}
    ${PARTIDA.boton(x)}
    <div class="fila">${boton('pt_tele', 'juego', 'Ver en la tele', 'suave')}</div>
    ${PARTIDA.cita(x)}
    ${manda1 && h`<section class="panel codigo"><p>Manda la invitación a tus jugadores: con el enlace entran directos. También vale el código, en <b>Mesa de juego</b>, <b>Entrar con un código</b>.</p><b class="clave">${x.id}</b><div class="fila">${boton('mz_copia', 'llevar', 'Mandar la invitación')}</div></section>`}
    ${k && h`<section class="panel"><div class="ronda"><b>Ronda ${k.ronda}</b><span>${toca ? `Le toca a ${toca.n}` : 'Combate en marcha'}</span></div>${vistaMapa(k, true)}<ol class="turnos">${k.filas.map(y => h`<li class="l-${y.lado} ${y.id === k.turno && 'aqui'} ${y.fuera && 'fuera'}" style="${y.color && `--c:${y.color}`}"><b class="ini">${y.ini}</b><div class="cuerpo-t">${foto(y.svg || caraEnemigo(y.f))}<span><b>${y.n}</b>${y.lado !== 'e' && h`${barraVida(y)}<small>${y.pg} de ${y.max}</small>`}${estadosDe(y.est, y.dura)}</span></div></li>`)}</ol></section>`}
    <section class="panel"><div class="fila entre"><h2>El grupo</h2>${boton('mz_heroe', 'heroes', mio.length ? 'Poner o quitar héroes' : 'Poner a mi héroe', mio.length ? 'suave chico' : '')}</div>${T.heroes.length ? h`<div class="grupo">${T.heroes.map(y => h`<div class="ficha-h" style="--c:${tono(y.x.color)}">${foto(cara(y.x.svg))}<span class="quien-es"><b>${y.x.nombre}</b><small>${y.x.clase} ${y.x.nivel} · ${y.quien}</small></span><span class="def">${ico('escudo')}<b>${y.x.ca}</b></span><span class="vidas">${barraVida({ pg: num(y.x.pg, 0, 9999, 0), max: num(y.x.pgmax, 1, 9999, 1) })}<b>${y.x.pg}<small> de ${y.x.pgmax}</small></b></span>${manda1 && y.de !== yo.uid && boton('mz_echar', 'borrar', 'Sacar de la partida', 'suave chico', { u: y.de, n: y.quien })}</div>`)}</div>` : h`<p>Todavía no hay nadie. Cada jugador pone a su héroe con el botón.</p>`}
    ${manda1 && T.heroes.length > 0 && h`<div class="fila">${boton('mz_subir', 'subir', 'Subir nivel a todos')}${campana(x.camp) && boton('mz_traer', 'llevar', 'Traerlos a mi campaña', 'suave')}</div><p class="nota">Al subir de nivel, cada jugador recibe un aviso y elige lo suyo. Tráelos a tu campaña para meterlos en los combates, y otra vez cuando cambien.</p>`}</section>
    <section class="panel"><div class="fila entre"><h2>Tiradas</h2>${boton('dados', 'dados', 'Tirar', 'chico')}</div><label class="marca"><input type="checkbox" data-mz="tiradas" ${ensena(x) && new Html('checked')}><span>Enseñar a todos lo que tiro yo</span></label>${tiros.length ? h`<ul class="ultimas">${tiros.map(y => h`<li><b>${y.n}</b><span>${y.quien}: ${y.t}${y.x && `. ${y.x}`}</span><small>${y.d} · ${hace(y.cuando)}</small></li>`)}</ul>` : h`<p>Aquí saldrán las tiradas de todos.</p>`}</section>
    <div class="fila">${boton(manda1 ? 'mz_borrar' : 'mz_salir', 'borrar', manda1 ? 'Borrar la partida' : 'Salir de la partida', 'suave')}</div>`;
  }
  async function despierta(v) {
    if (S.ruta[0] !== 'z') { if (T.ver) cierraVista(); return; }
    const e = $('.mapa', v), k = combateDe(T.vivo);
    if (!e || !k) return;
    if (k.mapa.niebla) pintaNiebla($('.niebla', e), k.mapa);
    const u = k.mapa.fondo === 'mia' ? T.fondo : await suelo1(String(k.mapa.fondo));
    if (u) $('.tablero', e).style.backgroundImage = `url(${u})`;
  }
  const pendientes = x => { const n = x.nivel || 0, ps = n ? Object.keys(T.mios[x.id] || {}).map(heroe).filter(p => p && p.nivel < n) : []; return ps.length > 0 && h`<div class="reclamo"><p><b>El grupo sube al nivel ${n}</b> en ${x.nombre}. ${ps.length > 1 ? 'Te falta subir a varios.' : `Abre a ${ps[0].nombre} y súbelo.`}</p><div class="fila">${ps.map(p => boton('ir', 'subir', p.nombre, '', { r: 'h-' + p.id }))}</div></div>`; };
  const filaMesa = x => h`<a class="estandarte" href="#z-${x.id}"><div class="nv">${ico('heroes')}</div><div><h3>${x.nombre}</h3><p>${dirijo(x) ? 'Diriges tú' : `Dirige ${x.quien || 'tu máster'}`} · ${plural(x.miembros.length, 'persona', 'personas')}</p></div></a>`;

  document.addEventListener('change', ev => { if (ev.target.dataset.mz === 'tiradas' && T.ver) localStorage['forjados-tiradas-' + T.ver] = ev.target.checked ? '1' : '0'; });
  const laDeAhora = () => mesa(T.ver);
  return {
    empieza, cambio, tirada, despierta, V: { z: verZ }, piel, dentro: { T, mesa, dirijo, cara, tono, M1, MC, mios, pon, quienSoy, subeFondo, get f() { return f; }, get yo() { return yo; } }, // para partida.js
    avisos: () => h`${T.xs.map(pendientes)}`,
    seccion() { // las que se juegan; las que se dirigen salen con su campaña
      if (!CUENTA.yo) return '';
      const xs = T.xs.filter(x => !(dirijo(x) && campana(x.camp)));
      return h`<section class="banda"><div class="fila entre"><h2>Juego con amigos</h2><div class="fila">${boton('mz_entrar', 'llevar', 'Entrar con un código', 'suave')}</div></div>${xs.length ? h`<div class="lista2">${xs.map(filaMesa)}</div>` : h`<p class="nota">Pide el código o el enlace a quien dirige, y su partida saldrá aquí.</p>`}</section>`;
    },
    cargadas: () => !!T.cargadas,
    de: c => yo && T.xs.find(y => y.camp === c && dirijo(y)) || null,
    deCampana: c => yo ? boton('mz_crear', 'heroes', 'Crear la partida', 'grande', { id: c }) : '',
    async olvida() { // al borrar la cuenta: mis partidas fuera, y yo fuera de las de los demás
      empieza();
      for (const x of (await f.getDocs(f.query(f.collection(db, 'mesas'), f.where('miembros', 'array-contains', yo.uid)))).docs) await (x.data().jefe === yo.uid ? borra(x.id) : sale(x.id));
    },
    A: Object.fromEntries(Object.entries({
      async mz_crear(d) {
        const c = campana(d.id), k = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => LETRAS[n % 32]).join('');
        await f.setDoc(M1(k), { nombre: c.nombre.slice(0, 120), camp: c.id, jefe: yo.uid, quien: quienSoy(), miembros: [yo.uid], nivel: 0, cuando: f.serverTimestamp() });
        if (S.ruta[0] === 'm') location.replace('#z-' + k); else ve('z-' + k); // desde la pantalla del máster es cambiar de pestaña: «atrás» sale de ella
      },
      mz_entrar() { cierraTodo(); capa(campo('Código', entrada('codigo', '', 'maxlength="12" autocapitalize="characters" placeholder="ABCD2345"')), { titulo: 'Entrar en una partida', clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('mz_entrar_ok', 'ok', 'Entrar')}` }); },
      async mz_entrar_ok(d, b) {
        const k = lee(b.closest('.capa'), 'codigo').toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (k.length !== 8) throw new Error('El código tiene 8 letras y números.');
        await unirse(k);
      },
      async mz_copia() { const x = laDeAhora(); const t = `Juega conmigo a «${x.nombre}» en Forjados en la Taberna: https://zzsun06.github.io/forjados/app/?p=${x.id}\nSi te pide un código, es ${x.id}`; if (window.Movil?.comparteTexto?.(t)) return; if (navigator.share && innerWidth < 900) try { return await navigator.share({ text: t }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t); aviso('Copiada. Pégala en vuestro chat.'); } catch { capa(h`<p>El navegador no me deja copiarla. Selecciónala y cópiala tú:</p><textarea readonly rows="5">${t}</textarea>`, { titulo: 'La invitación', clase: 'chica' }).querySelector('textarea').select(); } },
      async mz_heroe() {
        const x = laDeAhora(), ya = await mios(x.id);
        if (!S.r.personajes.length) { aviso('Primero crea un héroe.'); return ve('crear'); }
        capa(h`<p>Quien dirige verá su hoja entera. Cada vez que cambie, se pondrá al día sola.</p><div class="marcas">${S.r.personajes.map(p => marca('pone', `${p.nombre} · ${p.clase} ${p.nivel}`, p.id in ya, p.id))}</div>`, { titulo: 'Tus héroes en la partida', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('mz_heroe_ok', 'ok', 'Guardar')}` });
      },
      async mz_heroe_ok(d, b) {
        const x = laDeAhora(), e = b.closest('.capa'), ya = await mios(x.id);
        for (const i of $$('[name=pone]', e)) { if (i.checked) await pon(x.id, i.value); else if (i.value in ya) { await local.pon(`bolsa-${x.id}-${i.value}`, T.extra[x.id]?.[i.value]); delete T.extra[x.id]?.[i.value]; await f.deleteDoc(M1(x.id, 'heroes', i.value)); delete ya[i.value]; } }
        cierraTodo(); await pinta(true);
      },
      async mz_subir() {
        const x = laDeAhora();
        if (T.heroes.every(y => num(y.x.nivel, 1, 20, 1) >= 20)) return aviso('Ya están todos en el nivel 20, el máximo.');
        const n = Math.min(20, Math.max(x.nivel || 0, ...T.heroes.map(y => num(y.x.nivel, 1, 20, 1))) + 1);
        const n1 = Math.min(...T.heroes.map(y => num(y.x.nivel, 1, 20, 1))) < (x.nivel || 0) ? x.nivel : n;
        if (n1 === x.nivel) return aviso(`Todavía hay quien no ha subido al nivel ${n1}. Espera a que lo hagan.`);
        if (!await pregunta(`¿Subir a todos al nivel ${n1}?`, 'Cada jugador recibe el aviso en su pantalla y elige lo suyo.', 'Subir')) return;
        await f.updateDoc(M1(x.id), { nivel: n1 }); aviso(`Avisados: el grupo sube al nivel ${n1}.`);
      },
      async mz_traer() {
        const x = laDeAhora(), hechos = [], no = [];
        const ajenos = T.heroes.filter(y => y.de !== yo.uid);
        if (!ajenos.length) throw new Error('Todavía no hay héroes de otros jugadores.');
        if (ajenos.some(y => heroe(y.id)) && !await pregunta('¿Ponerlos al día?', 'Se cambian por como los tiene ahora cada jugador. La vida y los estados que les hayas apuntado tú se pierden.', 'Poner al día')) return;
        for (const y of ajenos) {
          const d = lee1(y.j), p = d?.personajes?.[0], aqui = heroe(y.id);
          if (!p || p.id !== y.id || aqui && aqui.campana !== x.camp) { no.push(y.x.nombre); continue; } // nunca pisa a un héroe tuyo que no sea de esta campaña
          p.campana = x.camp;
          try { const r = await pide('importar', { texto: JSON.stringify({ app: d.app, version: d.version, personajes: [p], campanas: [], subclases: Array.isArray(d.subclases) ? d.subclases : [] }) }); if (r.repetidos?.length) await pide('traer_al_dia'); hechos.push(y.x.nombre); } catch (e) { console.error(e); no.push(y.x.nombre); }
        }
        S.mid = null; await refresca(); await pinta(true);
        aviso(`${hechos.length ? `En tu campaña: ${hechos.join(', ')}.` : ''}${no.length ? ` No he podido traer a ${no.join(', ')}.` : ''}`, no.length > 0);
      },
      async mz_echar(d) {
        const x = laDeAhora();
        if (!await pregunta(`¿Sacar a ${d.n}?`, 'Sale de la partida con sus héroes. Si conserva el código, puede volver a entrar.', 'Sacar', true)) return;
        for (const y of T.heroes.filter(z => z.de === d.u)) await f.deleteDoc(M1(x.id, 'heroes', y.id));
        await f.updateDoc(M1(x.id), { miembros: f.arrayRemove(d.u) });
      },
      async mz_salir() { const x = laDeAhora(); if (!await pregunta('¿Salir de la partida?', 'Tus héroes se quedan contigo. Con el código puedes volver.', 'Salir')) return; await sale(x.id); ve('campanas'); },
      async mz_borrar() { const x = laDeAhora(); if (!await pregunta('¿Borrar la partida?', 'Tus jugadores dejan de verla. Tu campaña y los héroes de cada uno no se tocan.', 'Borrar', true)) return; await borra(x.id); ve('campanas'); },
    }).map(([k, g]) => [k, bien(g)])),
  };
  async function sale(c) {
    for (const d of (await f.getDocs(f.query(MC(c, 'heroes'), f.where('de', '==', yo.uid)))).docs) await f.deleteDoc(d.ref);
    delete T.mios[c];
    await f.updateDoc(M1(c), { miembros: f.arrayRemove(yo.uid) });
  }
  async function borra(c) {
    if (T.ver === c) cierraVista();
    for (const s of ['heroes', 'tiradas', 'vivo', 'citas', 'susurros']) for (const d of (await f.getDocs(s === 'susurros' ? f.query(MC(c, s), f.where('entre', 'array-contains', yo.uid)) : MC(c, s))).docs) await f.deleteDoc(d.ref);
    delete T.mios[c];
    await f.deleteDoc(M1(c));
  }
})();
