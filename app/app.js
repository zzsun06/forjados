'use strict';
// El arranque, el menú, las secciones y el reparto de los toques. Se carga la última: junta lo de las demás.

// ------------------------------------------------------------ estado de la pantalla
const S = { r: null, t: null, f: null, tab: 'hoja', q: {}, borr: {}, dados: [] };
const heroe = id => S.r.personajes.find(p => p.id === id), campana = id => S.r.campanas.find(c => c.id === id);
async function refresca() { S.r = await pide('resumen'); local.pon('resumen', S.r); }
async function recarga() {
  if (M.faltan.size || $('.capa')) { clearTimeout(G.luego); G.luego = setTimeout(recarga, 400); return; } // lo de otro aparato espera a que acabes lo que tienes abierto: si no, se perdería
  try { S.mid = null; S.r = await pide('cargar', { docs: G.docs }); local.pon('resumen', S.r); if (!$('.capa')) await pinta(true); window.MESAS?.cambio(); } catch (e) { aviso(e.message, true); }
}

// ------------------------------------------------------------ menú y rutas
// [ruta, nombre entero, nombre corto si sale en la barra del móvil]
const SECCIONES = [['inicio', 'Inicio', 'Inicio'], ['heroes', 'Mis personajes', 'Personajes'], ['crear', 'Crear personaje', 'Crear'], ['campanas', 'Mis campañas', 'Campañas'], ['juego', 'Mesa de juego'], ['biblioteca', 'Biblioteca'], ['objetos', 'Inventario y objetos'], ['ajustes', 'Ajustes'], ['menu', 'Menú', 'Menú']];
// lo que se abre desde cada sección, para saber cuál marcar
const DENTRO = { h: 'heroes', c: 'campanas', w: 'campanas', z: 'juego', m: 'juego', master: 'juego', dados: 'juego', hechizos: 'biblioteca', subclases: 'biblioteca', ayuda: 'biblioteca', creditos: 'biblioteca', llevar: 'ajustes', papelera: 'ajustes' };
const MENU = [['juego', 'Mesa de juego', 'Tus partidas, los combates y los dados', 'combate'], ['biblioteca', 'Biblioteca', 'Hechizos, subclases y cómo se juega', 'hechizos'], ['objetos', 'Inventario y objetos', 'Los de las reglas y los tuyos'], ['dados', 'Dados', 'De 4 a 100 caras'], ['llevar', 'Llevar y traer', 'Importar, pasar y copiar'], ['ajustes', 'Ajustes', 'Tu nombre, el sonido y tu cuenta'], ['ayuda', 'Cómo se usa', 'Lo básico en un minuto']];
function pintaMenu() {
  const r = S.ruta[0], arriba = DENTRO[r] || r, movil = SECCIONES.some(s => s[2] && s[0] === arriba) ? arriba : 'menu';
  $('#menu').innerHTML = h`<a class="marca-app" href="#inicio">${new Html(dado(20))}<b>Forjados en la Taberna</b></a>${SECCIONES.map(([k, t, corto]) => h`<a href="#${k}" class="sec s-${k} ${!corto && 'solo-pc'} ${k === movil && 'movil'} ${k === arriba && 'aqui'}" title="${t}" ${k === arriba && new Html('aria-current="page"')}>${ico(k)}<span class="largo">${t}</span>${corto && h`<span class="corto">${corto}</span>`}</a>`)}<button type="button" class="sec plegar" data-a="menu_pliega" title="Plegar o desplegar el menú">${ico('plegar')}<span class="largo">Plegar el menú</span></button>`.t;
}
if (localStorage['forjados-menu'] === 'corto') document.body.classList.add('menu-corto');
const ve = r => { if (location.hash === '#' + r) return pinta(); location.hash = r; };
let turno = 0;
async function pinta(quieto) {
  const yo = ++turno, m = (location.hash.slice(1) || 'inicio').match(/^(h|c|m|w|z)-(.+)$/);
  const antes = S.ruta?.join(), arriba = scrollY;
  S.ruta = m && V[m[1]] ? [m[1], m[2]] : [V[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio'];
  pintaMenu();
  let x;
  try { x = await V[S.ruta[0]](S.ruta[1]); } catch (e) { x = vacio('No está aquí', e.message, boton('ir', 'heroes', 'Ver mis héroes', '', { r: 'heroes' })); }
  if (yo !== turno) return;
  const v = $('#vista');
  document.body.classList.toggle('en-mesa', S.ruta[0] === 'm');
  v.className = 'v-' + S.ruta[0];
  v.innerHTML = val(x);
  if (S.ruta.join() === antes || quieto) scrollTo(0, arriba); else { scrollTo(0, 0); v.classList.add('entra'); }
  pintaNube(); quitaGlobo(); marcaPlegadas(); pintaEncuentra();
  if ($('.mapa', v) && S.ruta[0] === 'm') despiertaMapa($('.mapa', v));
  window.MESAS?.despierta(v);
  if ($('.mundi', v)) despiertaMundo($('.mundi', v));
  $$('.busca', v).forEach(e => { e.value = S.q[e.name] || ''; });
}
addEventListener('hashchange', () => { cierraTodo(); TUTO.cierra(); $('.presenta')?.remove(); pinta(); });

// ------------------------------------------------------------ las secciones
const CONSEJOS = [
  ['Cada hechizo se ve a su manera', 'Abre cualquiera del libro y toca «Ver cómo se ve». Hay 69 animaciones.', 'hechizos', 'hechizos'],
  ['Tus dados pueden llevar cuernos', 'Elige entre 61 o inventa los tuyos: color, grabado, brillo y adorno.', 'dados', 'dados'],
  ['Un árbol caído es un puente, o un muro', 'En el tablero, tala hacia donde quieras. Para pasar hay que saltarlo, volar o romperlo.', 'juego', 'combate'],
  ['Los mapas esconden cosas', 'Tira Percepción cerca de una ruina, una tumba o una estatua. A veces hay algo detrás.', 'juego', 'campanas'],
  ['Inventa un poder y dale vida', 'En la hoja de tu héroe, añade un poder y elige cómo se ve y qué deja en el tablero.', 'heroes', 'hechizos'],
  ['En los pueblos se hacen cosas', 'La herrería, el templo y la taberna tienen sus servicios. Acércate a la puerta.', 'juego', 'tienda'],
  ['Los hechizos se pueden anular', 'Si alguien del grupo sabe Contrahechizo, le sale el aviso cuando lanza un enemigo.', 'hechizos', 'hechizos'],
  ['¿No sabes qué héroe hacer?', 'Seis preguntas y te propongo tres. O deja que salga uno entero al azar.', 'crear', 'crear'],
];
const V = {
  inicio() {
    const { personajes: ps, campanas: cs, nombre } = S.r;
    const w = S.borr.crear, dia = CONSEJOS[Math.floor(Date.now() / 864e5) % CONSEJOS.length];
    return h`<section class="portada">${new Html(escena())}<div class="chispas" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => h`<i style="--x:${62 + (i * 37) % 30};--d:${(i * 13) % 60 / 10}s;--t:${4 + i % 4}s"></i>`)}</div><div class="portada-texto"><h1>${nombre ? `Hola, ${nombre}` : 'Forjados en la Taberna'}</h1><p>${ps.length ? `${plural(ps.length, 'héroe listo', 'héroes listos')}${cs.length ? ` y ${plural(cs.length, 'campaña', 'campañas')}` : ''}.` : 'Elige raza y clase, y la app hace el resto.'}</p><div class="fila">${boton('ir', 'crear', 'Crear un héroe', 'grande', { r: 'crear' })}${ps.length ? boton('ir', 'juego', 'Ir a jugar', 'grande cristal', { r: 'juego' }) : boton('dados', 'dados', 'Tirar dados', 'grande cristal')}</div></div></section>
    ${w?.raza && h`<a class="reclamo sigue" href="#crear">${foto(w.foto || w.v?.svg || w.cara || caraDe(S.t?.razas.find(x => x.k === w.raza) || {}, w))}<p><b>Tienes un héroe a medias:</b> ${w.nombre || w.clase || w.raza}. Sigue donde lo dejaste.</p><span class="bt">Seguir</span></a>`}${window.CUENTA?.avisos()}${window.MESAS?.avisos()}${COPIA.toca() && h`<div class="reclamo copia"><p><b>${COPIA.hecha ? 'Hace días que no guardas una copia.' : 'Guarda una copia de tus héroes.'}</b> Solo están en este aparato: si lo pierdes o borras la app, se pierden.</p><div class="fila">${boton('copia', 'llevar', 'Guardar copia')}${boton('copia_luego', '', 'Ahora no', 'suave')}</div></div>`}${cs.filter(c => c.combate).map(c => h`<div class="reclamo"><p><b>Hay un combate a medias</b> en ${c.nombre}.</p>${boton('ir', 'espada', 'Seguir', '', { r: 'm-' + c.id })}</div>`)}<section class="banda"><h2>Tus héroes</h2><div class="carrusel">${ps.slice().reverse().map(carta)}${HUECO}</div>${!ps.length && h`<div class="fila">${boton('tutorial', 'espada', 'Probar un combate de dos minutos')}</div>`}${!ps.length && hayEjemplos() && h`<div class="fila">${boton('ejemplos', 'heroes', 'Traer a Puck y Jinwoo de ejemplo', 'suave')}</div>`}</section>
    <section class="banda"><div class="fila entre"><h2>Campañas</h2>${cs.length > 0 && boton('ir', '', 'Ver todas', 'suave chico', { r: 'campanas' })}</div>${cs.length ? h`<div class="lista2">${cs.slice(-4).reverse().map(c => estandarte(c))}</div>` : h`<div class="fila">${boton('campana_nueva', 'crear', 'Nueva campaña')}${boton('campana_importar', 'fichero', 'Importar una escrita', 'suave')}</div>`}</section>
    <a class="consejo-dia" href="#${dia[2]}"><img src="img/i-${dia[3]}.webp" alt="" width="176" height="176"><span><small>¿Lo sabías?</small><b>${dia[0]}</b><span>${dia[1]}</span></span></a>`;
  },
  heroes() {
    const ps = S.r.personajes, fc = S.q.donde === '-' || campana(S.q.donde) ? S.q.donde : '', b = normal(S.q.heroes || '');
    const ve = ps.filter(p => (!fc || (fc === '-' ? !p.campana : p.campana === fc)) && normal(`${p.nombre} ${p.raza} ${p.clase} ${p.subclase}`).includes(b));
    return h`${cabeza('Héroes', ps.length ? plural(ps.length, 'personaje guardado', 'personajes guardados') : '', h`${boton('importar', 'fichero', 'Importar', 'suave')}${boton('ir', 'crear', 'Crear', '', { r: 'crear' })}`)}
    ${ps.length > 2 && busca('heroes', 'Buscar por nombre, raza o clase')}${S.r.campanas.length > 0 && ps.length > 0 && fichas('donde', [['', 'Todos'], ...S.r.campanas.map(c => [c.id, c.nombre]), ['-', 'Sin campaña']], fc)}
    ${ps.length ? h`<div class="cartas">${ve.slice().reverse().map(carta)}${!b && HUECO}</div>` : vacio('Todavía no hay nadie', 'Crea tu primer héroe o trae los que ya tengas en PDF, Word, texto o una foto de la hoja.', boton('ir', 'crear', 'Crear un héroe', '', { r: 'crear' }), boton('importar', 'fichero', 'Importar', 'suave'), hayEjemplos() && boton('ejemplos', 'heroes', 'Traer a Puck y Jinwoo', 'suave'))}`;
  },
  crear() { return asistente(); },
  campanas() {
    const b = normal(S.q.campanas || ''), todas = S.r.campanas, cs = todas.filter(c => normal(`${c.nombre} ${c.temas.join(' ')} ${c.descripcion || ''}`).includes(b));
    return h`${cabeza('Campañas', 'Mete a un héroe en una y se adapta: nivel, habilidades, equipo e historia.', h`${boton('campana_importar', 'fichero', 'Importar', 'suave')}${boton('campana_nueva', 'crear', 'Nueva')}`)}${todas.length > 2 && busca('campanas', 'Buscar por nombre o tema')}${todas.length > 0 && !cs.length ? h`<p class="nota">Ninguna campaña con ese nombre.</p>` : cs.length ? h`<div class="lista2">${cs.slice().reverse().map(c => estandarte(c))}</div>` : vacio('Ninguna campaña', 'Créala con dos frases o importa la que tengas escrita: la app saca los lugares, las personas y los enemigos.', boton('campana_nueva', 'crear', 'Nueva campaña'), boton('campana_importar', 'fichero', 'Importar', 'suave'))}${window.MESAS && h`<p class="nota">¿Jugáis cada uno en su móvil? Las partidas con amigos y los códigos están en la mesa de juego.</p>${boton('ir', 'juego', 'Ir a la mesa de juego', 'suave', { r: 'juego' })}`}`;
  },
  juego() {
    const cs = S.r.campanas, medias = cs.filter(c => c.combate);
    return h`${cabeza('Mesa de juego', 'Aquí se juega: con tus amigos cada uno en su pantalla, o todos alrededor de la tuya.')}
    ${medias.map(c => h`<div class="reclamo"><p><b>Hay un combate a medias</b> en ${c.nombre}.</p>${boton('ir', 'espada', 'Seguir', '', { r: 'm-' + c.id })}</div>`)}
    ${window.MESAS?.seccion() || (window.CUENTA && h`<section class="panel"><h2>Partidas con amigos</h2><p>Cada uno en su móvil, con el tablero en vivo. Necesita que entres en tu cuenta.</p>${boton('ir', 'ajustes', 'Entrar en mi cuenta', 'suave', { r: 'ajustes' })}</section>`)}
    <section class="banda"><div class="fila entre"><h2>Dirijo yo</h2>${window.CUENTA?.yo && boton('av_lista', 'campanas', 'Aventuras listas', 'suave')}</div>${cs.length ? h`<div class="lista2">${cs.slice().reverse().map(c => { const z = window.MESAS?.de(c.id); return h`<a class="estandarte" href="#m-${c.id}"><div class="nv">${ico('master')}</div><div><h3>${c.nombre}</h3><p>${z ? `Con amigos · ${plural(z.miembros.length, 'persona', 'personas')}` : 'Grupo, combates, diario y partida con amigos'}</p></div></a>`; })}</div>` : h`<p class="nota">Crea una campaña y tendrás su pantalla del máster, con combates, enemigos, diario y el tablero para jugar con amigos.</p><div class="fila">${boton('campana_nueva', 'crear', 'Nueva campaña')}</div>`}</section>
    <section class="banda"><h2>A mano</h2><div class="baldosas">${baldosa(MENU.find(x => x[0] === 'dados'))}<button type="button" class="baldosa" data-a="tutorial"><img src="img/i-ayuda.webp" alt="" loading="lazy"><b>Tutorial</b><small>Un combate de dos minutos</small></button></div></section>`;
  },
  biblioteca() { return h`${cabeza('Biblioteca', 'Todo lo que se puede consultar sin salir de la partida.')}${busca('todo', 'Buscar en todo: un hechizo, un objeto, un héroe…')}<div id="encuentra"></div><div class="baldosas">${[['hechizos', 'Libro de hechizos', `${S.t.hechizos.length} hechizos, con lo que hacen`], ['subclases', 'Subclases', 'Oficiales, de fans y tuyas'], ['objetos', 'Objetos', `${S.t.objetos.length} objetos de las reglas y los tuyos`], ['ayuda', 'Cómo se usa', 'Lo básico en un minuto'], ['creditos', 'Créditos y licencias', 'De dónde sale cada cosa']].map(baldosa)}</div>`; },
  menu() { return h`${cabeza('Menú')}<div class="nube"></div><div class="baldosas">${MENU.map(baldosa)}</div><claude-share hidden>${boton('nada', 'llevar', 'Compartir la app', 'suave ancho')}</claude-share>${window.Movil?.puedeMandarse() && boton('mandar_app', 'llevar', 'Pasar la app a otro móvil', 'suave ancho')}`; },
  ...window.MESAS?.V,
  h: verHeroe, c: verCampana, m: verMesa, w: verMundo, master: verMaster,
  hechizos() {
    const b = normal(S.q.hechizos || ''), n = S.q.nh ?? '', o = S.q.oh || '';
    const xs = S.libro = S.t.hechizos.filter(x => (n === '' || x.n === +n) && (!o || (o === 'f') === x.fan) && normal(`${x.k} ${x.en} ${x.t} ${x.cl}`).includes(b));
    return h`${cabeza('Libro de hechizos', `${S.t.hechizos.length} hechizos, oficiales y de otros autores (★).`)}${busca('hechizos', 'Nombre, efecto o clase')}${fichas('nh', [['', 'Todos'], ['0', 'Trucos'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [i, 'Nivel ' + i])], n)}${fichas('oh', [['', 'De todo'], ['o', 'Oficiales'], ['f', 'De otros ★']], o)}${tomo(xs, 'hechizos', x => hechizoFila(x))}${xs.length > 0 && h`<div class="fila centro">${boton('cartas_libro', 'copiar', 'Cartas para imprimir', 'suave')}</div>`}`;
  },
  objetos() {
    const b = normal(S.q.objetos || ''), t = S.q.to || '';
    const mios = S.r.mios || [], xs = S.libro = todosObjetos().filter(x => (!t || (t === 'tuyos' ? x.m : t === 'm' ? x.mag : t === 'd' ? /armadura|escudo/.test(x.tipo) : x.tipo === t)) && normal(`${x.k} ${x.t}`).includes(b));
    return h`${cabeza('Objetos', 'Inventa los tuyos y dáselos a un héroe o ponlos a la venta en tu campaña.', boton('mio_nuevo', 'crear', 'Inventar uno'))}${busca('objetos', 'Nombre o efecto')}${fichas('to', [['', 'Todos'], ...(mios.length ? [['tuyos', 'Tuyos']] : []), ['m', 'Mágicos'], ['arma', 'Armas'], ['d', 'Armaduras'], ['consumible', 'Consumibles']], t)}${tomo(xs, 'objetos', objetoFila)}${xs.length > 0 && h`<div class="fila centro">${boton('cartas_catalogo', 'copiar', 'Cartas para imprimir', 'suave')}</div>`}`;
  },
  async subclases() {
    const c = S.q.cs || S.t.clases[0].k, d = await pide('subs', { clase: c }), k = S.t.clases.find(x => x.k === c);
    S.subs = d;
    const g = [['Tuyas', d.subs.filter(s => s.propia)], ['Oficiales', d.subs.filter(s => !s.propia && !s.extra && !s.libro)], ['De fans y otros autores ★', d.subs.filter(s => !s.propia && s.extra)], ['De libros, sin rasgos todavía', d.subs.filter(s => !s.propia && s.libro)]];
    return h`${cabeza('Subclases', 'Las de los libros van resumidas. Si tienes el libro, toca una y apunta sus rasgos exactos.', boton('sub_nueva', 'crear', 'Escribir una', '', { clase: c }))}<div class="clases">${S.t.clases.map(x => h`<button type="button" data-a="filtro" data-n="cs" data-v="${x.k}" aria-pressed="${x.k === c ? 'true' : 'false'}">${foto(x.cara)}<span>${x.k}</span></button>`)}</div>${g.filter(x => x[1].length).map(([t, xs]) => h`<h2>${t}</h2><div class="subs" style="--c:${k.color}">${xs.map(s => subCarta(s, 'sub_ver'))}</div>`)}`;
  },
  dados() { return h`${cabeza('Dados')}${mesaDados()}`; },
  llevar() {
    return h`${cabeza('Llevar y traer')}<div class="nube"></div>
    <section class="panel"><h2>Copia de seguridad</h2><p>${COPIA.cuando()}</p>${boton('copia', 'llevar', 'Guardar copia')}<p class="nota">Un fichero con todos tus héroes, campañas y lo que hayas inventado. Guárdalo fuera de este aparato: mándatelo por correo o por WhatsApp. La app del PC también lo abre. Para pasar un solo héroe, ábrelo y toca los tres puntos. Para una campaña, igual.</p></section>
    <section class="panel"><h2>Papelera</h2><p>Los héroes y las campañas que borras se guardan aquí 30 días.</p>${boton('ir', 'borrar', 'Ver lo borrado', 'suave', { r: 'papelera' })}</section>
    <section class="panel"><h2>Traer</h2><div class="opciones">${opcion('importar', 'llevar', 'Recuperar una copia', 'Elige el fichero de la copia y vuelve todo')}${opcion('importar', 'heroes', 'Personajes', 'PDF, Word, texto, una foto de la hoja, o el personajes.json de la app del PC')}${opcion('campana_importar', 'campanas', 'Una campaña', 'PDF, Word, texto, fotos o una que te pasen')}${opcion('importar_pegar', 'escribir', 'Pegar texto', 'Una hoja, una descripción o una copia')}${hayEjemplos() && opcion('ejemplos', 'heroes', 'Puck y Jinwoo', 'Dos héroes de nivel 3 ya hechos, para probar')}</div></section>
    <section class="panel"><h2>Del PC al móvil</h2><p>En la carpeta de la app del PC, dentro de «programa», está el fichero personajes.json. Mándatelo al móvil y ábrelo con «Personajes». Entra todo: héroes, campañas, objetos y subclases tuyas.</p></section>`;
  },
  async papelera() {
    const xs = await PAPELERA.lista();
    return h`${cabeza('Papelera', 'Lo que borras se queda aquí 30 días.')}${xs.length ? h`<div class="opciones">${xs.map(x => opcion('papelera_vuelve', x.que === 'campana' ? 'campanas' : 'heroes', x.nombre, `${x.que === 'campana' ? 'Campaña' : 'Héroe'}. Le quedan ${plural(Math.max(1, Math.ceil((x.cuando + 30 * DIA - Date.now()) / DIA)), 'día', 'días')}. Toca para recuperarlo.`, { id: x.id }))}</div>` : vacio('Está vacía', 'No has borrado nada en los últimos 30 días.')}`;
  },
  ajustes() {
    return h`${cabeza('Ajustes')}<div class="nube"></div><section class="panel" id="ajustes">${campo('Tu nombre', entrada('nombre', S.r.nombre, 'maxlength="40" placeholder="Cómo te llamas"'))}${marca('fans', 'Usar también contenido de fans y otros autores (★)', S.r.fans)}<p class="nota">Si lo quitas, al crear y al subir de nivel solo salen cosas oficiales.</p>${boton('ajustes_ok', 'ok', 'Guardar')}</section><section class="panel"><h2>Cómo se ve</h2><div class="campo"><span>Tamaño de la letra</span><div class="fichas suelta">${[['', 'Normal'], ['grande', 'Grande'], ['enorme', 'Muy grande']].map(([v, t]) => h`<button type="button" data-a="vista_letra" data-v="${v}" aria-pressed="${(localStorage['forjados-letra'] || '') === v ? 'true' : 'false'}">${t}</button>`)}</div></div><div class="campo"><span>Animaciones</span><div class="fichas suelta">${[['', 'Todas'], ['1', 'Las justas']].map(([v, t]) => h`<button type="button" data-a="vista_quieto" data-v="${v}" aria-pressed="${(localStorage['forjados-quieto'] || '') === v ? 'true' : 'false'}">${t}</button>`)}</div></div><p class="nota">Solo cambia en este aparato. Con «Las justas» va más ligero en móviles lentos.</p></section><section class="panel"><h2>Tus dados</h2><p>Elige su color, su grabado y sus adornos, o haz los tuyos.</p>${boton('pi_abre', 'dados', 'Cambiar los dados', 'suave')}</section><section class="panel"><h2>Sonido</h2><p>Ambientes para la partida y sonidos al tirar dados o subir de nivel.</p>${boton('sonido', 'sonido', 'Cambiar el sonido', 'suave')}</section>${window.CUENTA?.panel()}<section class="panel"><h2>Copias, importar y papelera</h2><p>Guarda una copia, trae héroes de otro sitio o recupera lo borrado.</p><div class="fila">${boton('ir', 'llevar', 'Llevar y traer', 'suave', { r: 'llevar' })}${boton('ir', 'borrar', 'Papelera', 'suave', { r: 'papelera' })}</div></section>`;
  },
  ayuda() {
    return h`${cabeza('Cómo se usa', 'Lo más rápido es probar un combate de dos minutos.', h`${boton('tutorial', 'espada', 'Jugar el tutorial')}${boton('te_todas', 'hechizos', 'Ver las animaciones', 'suave')}`)}<div class="pasos">${[['ayuda', 'Si nunca has jugado', 'Al crear un héroe toca «No sé cuál elegir». En su hoja, «¿Qué significa cada cosa?» explica los números, y en Combate, «¿Qué hago en mi turno?» te dice paso a paso lo que puedes hacer con ese personaje.'], ['crear', 'Crea', 'Toca raza, clase y nombre, o cuéntalo con tus palabras: «una elfa maga llamada Lía, de nivel 3». La app reparte lo demás.'], ['subclases', 'Elige subclase', 'En el nivel 3 la escoges tú. Las de los libros van resumidas; si tienes el libro, puedes apuntar sus rasgos exactos en Subclases.'], ['subir', 'Sube de nivel', 'El botón grande de la ficha suma lo automático y te pregunta el resto. Lo recomendado ya viene marcado.'], ['campanas', 'Entra en una campaña', 'El héroe se adapta a su nivel y a sus temas. La app da consejos para cada uno.'], ['master', 'Dirige la partida', 'En la pantalla del máster ves a todo el grupo, preparas combates y la app lleva los turnos, la vida de los enemigos y la dificultad. Si importas un libro, saca sus fichas, escenas y tablas.'], ...(window.PARTIDA ? [['dados', 'Caer, morir y volver', 'Si un héroe cae, tira para no morir: tres aciertos y aguanta, tres fallos y muere. Un compañero puede curarlo antes, y si ya ha muerto hace falta un hechizo como Revivir. Con «Tirada» prueba suerte con cualquier habilidad: la Percepción descubre trampas, emboscadas y secretos que hay en todos los mapas.'], ['hechizos', 'Lanza hechizos en el tablero', 'Toca a tu héroe y pulsa «Hechizos»: salen los suyos y gasta espacios. Antes de lanzar ves hasta dónde llega, qué zona coge, a quién pilla y cuánto hace. Muchos dejan algo en el mapa: luz, agua, muros, niebla o animales. Quien dirige puede lanzar con cualquiera sin gastar nada, y crear efectos en «Más». También puedes usar los poderes que inventes en tu hoja. Si no hay ningún héroe en el tablero, pulsa «Traer un héroe».'], ['campanas', 'Entra en las casas y en los pozos', 'En los pueblos hay herrería, monasterio, taberna, ayuntamiento y más: toca el letrero para pedir ayuda. Todas las casas tienen puerta: acerca a tu héroe, tócala y entra. Dentro hay muebles, y a veces un cofre. Al lado de un pozo, pulsa «Interactuar» y «Meterse en el pozo»: algunos llevan a una cueva. Y en «Cambiar de mapa» eliges el tamaño: pequeños, medianos, grandes o gigantes.'], ['objetos', 'Registra a los caídos', 'Un enemigo caído con un brillo todavía lleva algo. Pon a tu héroe a su lado, pulsa «Registrar» y coge lo que quieras: sus armas, monedas o lo que tuviera encima. Lo que cojas va a tu bolsa. Quien dirige puede decidirlo antes en «Lo que lleva».'], ['campanas', 'Tala árboles y míralo en 3D', 'Ponte al lado de un árbol, una columna o una estatua, pulsa «Interactuar» y elige hacia dónde cae: aplasta a quien pille en tres cuadros. Suele hacer falta más de un golpe. Si tu móvil va justo, el 3D se apaga en «Vista y registro», el botón de las tres rayas del tablero.'], ['master', 'Haz maniobras', 'En el tablero, «Maniobras» enseña lo que puede hacer tu héroe ahora: defenderse, agarrar, desarmar, cargar, domar una bestia… Otras cosas saltan solas: rodear a un enemigo entre dos da ventaja, disparar a quien está tras un mueble cuesta más, alejarse sin cuidado os cuesta un golpe, y pegar varios al mismo hace combo.'], ['campanas', 'Juega con el mapa', 'Ponte al lado de un árbol, un mueble o un barril y tócalo: se busca, se golpea, se empuja, se lanza y se quema. Un barril ardiendo explota, un árbol talado hace de puente, el frío hiela el agua y el rayo corre por ella. Las colinas cuestan el doble de subir, desde lo alto se acierta más, y por un barranco uno se puede caer.'], ['espada', 'Juega con tus amigos', 'En la pantalla del máster de tu campaña, abre «Con amigos», crea la partida y pásales el código. Cuando estén, «Empezar la partida» abre el tablero en la pantalla de todos: cada uno mueve a su héroe, ataca y lanza hechizos, y tú llevas a los personajes y a los enemigos. Lo que les des se queda en su bolsa de esa partida.']] : []), ['escribir', 'Lleva el diario', 'En la pantalla del máster, Diario guarda qué pasó en cada sesión, las misiones, a quién conocen y el botín. El botín se lo das a uno con un toque, y las monedas se reparten entre todos.'], ['campanas', 'Haz el mapa del mundo', 'En tu campaña, «Mapa del mundo» dibuja un mundo y coloca tus lugares con su nombre. Mueve al grupo de uno a otro y la app cuenta los días de viaje. También puedes poner un mapa pintado con Gemini.'], ['buscar', 'Tapa el mapa con niebla', 'En el mapa del combate, «Niebla» lo tapa todo. Arrastra el dedo sobre una sala para descubrirla. Con «Enseñarlo», tus jugadores solo ven lo descubierto.'], ['heroes', 'Mira su álbum', 'En la hoja de cada héroe, Álbum guarda sus niveles, sus combates y los momentos que apuntes, con foto si quieres.'], ['azar', 'Inventa enemigos y objetos', 'En Fichas, «Inventar una» hace un enemigo o un jefe completo: tú eliges qué es y lo fuerte que es. En Objetos, «Inventar uno» hace armas, anillos o pociones. Se guardan para los combates, las tiendas y las mochilas.'], ['heroes', 'Ponle cara', 'En los tres puntos de un héroe puedes ponerle una foto o un dibujo tuyo. Sale en toda la app, en la pantalla del máster y en el PDF.'], ['objetos', 'Compra y vende', 'En la mochila tienes la tienda, con los precios de las reglas y las tiendas de tu campaña si el libro las trae. Cobra, da el cambio y te dice cuánto peso llevas.'], ['objetos', 'Llena la mochila', 'Escribe «espada larga +1 de fuego» o «50 po» y se suma a la hoja.'], ['dados', 'Juega', 'En Combate apuntas daño, espacios y condiciones. Toca un ataque o una habilidad y se tira sola.'], ['fichero', 'Trae tu hoja de papel', 'Hazle una foto de cerca, con buena luz y sin sombras, y ábrela con «Importar». La app la lee sola, sin internet, y te enseña lo que ha entendido antes de guardar. Si son varias páginas, elígelas a la vez. La letra escrita a mano casi nunca la entiende.'], ['llevar', 'Pásalo a otros', 'Con los tres puntos de la ficha sacas el PDF o un fichero que abre otra persona.']].map(([i, t, x]) => h`<div>${ico(i)}<h3>${t}</h3><p>${x}</p></div>`)}</div>`;
  },
  creditos() { return h`${cabeza('Créditos y licencias')}<pre class="panel">${S.t.creditos}</pre>`; },
};
const baldosa = ([k, t, s, im = k]) => h`<a class="baldosa b-${k}" href="#${k}"><img src="img/i-${im}.webp" loading="lazy" alt="" decoding="async"><b>${t}</b><small>${s}</small></a>`;
function tomo(xs, n, fila) { // los libros largos salen por partes
  const k = S.q['cuantos_' + n] || 40;
  return h`<p class="nota">${plural(xs.length, 'resultado', 'resultados')}</p><div class="tomo">${xs.slice(0, k).map(fila)}</div>${xs.length > k && h`<div class="fila centro">${boton('mas_tomo', '', 'Ver más', 'suave', { n })}</div>`}`;
}
const hechizoFila = (x, como) => h`<button type="button" class="hoja-libro e${x.n}" data-a="hechizo" data-k="${x.k}"><b class="gema">${x.n || '•'}</b><span><b>${x.k}${x.fan && ' ★'}</b><small>${x.t}</small></span>${como && h`<em class="${como === 'Lo tiene' && 'si'}">${como}</em>`}</button>`;
const objetoFila = x => h`<button type="button" class="hoja-libro o-${x.mag ? 'mag' : x.tipo}" data-a="objeto_ver" data-k="${x.k}" data-m="${x.m || ''}">${gemaCosa(x.k, ico(TIPO_ICO(x)))}<span><b>${x.k}</b><small>${x.t || 'Equipo corriente'}</small></span>${(x.m || x.r) && h`<em>${x.m ? 'Tuyo' : x.r}</em>`}</button>`;
const subCarta = (s, a, si) => h`<button type="button" class="sub ${si && 'elegida'}" data-a="${a}" data-v="${s.v}" aria-pressed="${si ? 'true' : 'false'}">${medalla(s.svg)}<span><b>${s.t}</b><small>${s.rasgos.length && (!s.libro || s.propia) ? s.rasgos.filter(r => r[0] === s.rasgos[0][0]).map(r => r[1].replace(/ \(.*?\)/g, '')).join(', ') : s.tema}</small>${s.libro && !s.propia && h`<em>${s.libro}</em>`}${s.propia && h`<em>Tuya</em>`}</span></button>`;
const subDetalle = s => h`<div class="sub-detalle">${medalla(s.svg)}<h3>${s.t}</h3>${s.tema && h`<p>${s.tema[0].toUpperCase() + s.tema.slice(1)}.</p>`}${s.rasgos.length > 0 && (!s.libro || s.propia) ? h`<ul class="rasgos">${s.rasgos.map(([n, r]) => h`<li><b>${n}</b><span>${r}</span></li>`)}</ul>` : h`<p class="nota">Es de un libro de pago, así que aquí solo están el nombre y el tema. Puedes elegirla igual y apuntar sus rasgos desde tu libro.</p>`}<p class="nota">${s.de}</p></div>`;

// ------------------------------------------------------------ lo que hace cada botón
const id = () => S.f?.id;
async function cambia(p, dice = true) { const r = await p; await refresca(); await pinta(true); if (dice && r?.dice) aviso(r.dice); return r; }
const A = {
  nada() {}, cerrar(d, e) { const c = e.closest('.capa'); if (!c?.classList.contains('quieta')) cierra(c || undefined); },
  ir(d) { cierraTodo(); ve(d.r); },
  filtro(d) { S.q[d.n] = d.v; for (const k in S.q) if (k.startsWith('cuantos_')) delete S.q[k]; const x = $(`[data-n="${d.n}"]`)?.parentElement.scrollLeft; return pinta(true).then(() => { const y = $(`[data-n="${d.n}"]`); if (y && x) y.parentElement.scrollLeft = x; }); },
  mas_tomo(d) { S.q['cuantos_' + d.n] = (S.q['cuantos_' + d.n] || 40) + 80; return pinta(true); },
  // subclases
  sub_ver(d) { const s = S.subs.subs.find(x => x.v === d.v), c = S.q.cs || S.t.clases[0].k; capa(subDetalle(s), { titulo: 'Subclase de ' + c.toLowerCase(), color: S.t.clases.find(x => x.k === c).color, pie: s.delibro || s.propia ? h`${s.propia && boton('sub_borrar', 'borrar', 'Borrar lo escrito', 'suave', { clase: c, v: s.v })}${boton('sub_nueva', 'escribir', s.propia ? 'Editar' : 'Escribir sus rasgos', '', { clase: c, v: s.v })}` : '' }); },
  async sub_nueva(d) {
    const x = await pide('subs', { clase: d.clase }), s = x.subs.find(y => y.v === d.v), que = n => s?.propia ? s.rasgos.filter(r => r[0] === n).map(r => r[1]).join('\n') : '';
    const e = capa(h`<p>Un rasgo en cada línea: el nombre y, si quieres, qué hace. Viaja con el personaje cuando lo pasas a otra persona.</p>${campo('Nombre', entrada('nombre', d.v, `maxlength="80" ${s ? 'readonly' : ''}`))}${campo('De dónde sale', entrada('origen', s?.propia ? s.de.replace(/^Escrita a mano:? ?/, '') : s?.delibro, 'maxlength="80" placeholder="Un libro, o «inventada»"'))}${x.niveles.map(n => campo('Nivel ' + n, area('n' + n, que(n), 3)))}`, { titulo: 'Subclase de ' + d.clase.toLowerCase(), clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('sub_ok', 'ok', 'Guardar')}` });
    e.sub = { clase: d.clase, niveles: x.niveles };
  },
  async sub_ok(d, b) {
    const e = b.closest('.capa'), { clase, niveles } = e.sub;
    const r = await pide('sub_guardar', { clase, nombre: lee(e, 'nombre'), origen: lee(e, 'origen'), rasgos: Object.fromEntries(niveles.map(n => [n, lee(e, 'n' + n)])) });
    cierra(e);
    if (E?.capa.isConnected) { const p = await pide('elegir_ahora'); pintaPaso(p); E.ver = r.nombre; pintaOpciones(); } else { cierraTodo(); await refresca(); await pinta(true); }
    aviso(r.dice);
  },
  async sub_borrar(d) { if (!await pregunta('¿Borrar lo que escribiste?', `${d.v}. Si no es de un libro, quien la lleve tendrá que elegir otra.`, 'Borrar', true)) return; const r = await pide('sub_borrar', { clase: d.clase, nombre: d.v }); cierraTodo(); await cambia(r); },
  ...A_CREAR,
  ...A_HEROE,
  ...A_CAMPANAS,
  ...A_FICHEROS,
  ...A_OJO,
  ...A_LAMINAS,
  ...A_SONIDOS,
  ...A_DADOS, ...A_TUTO, ...A_FORJA, ...TEATRO.A,
  vista_letra(d) { localStorage['forjados-letra'] = d.v; poneVista(); return pinta(true); }, vista_quieto(d) { localStorage['forjados-quieto'] = d.v; poneVista(); return pinta(true); },
  menu_pliega() { const c = document.body.classList.toggle('menu-corto'); localStorage['forjados-menu'] = c ? 'corto' : ''; },
  ...AM,
  ...A_MAPA,
  ...A_MUNDO,
  ...A_ALBUM,
  ...AN,
  ...AC,
  ...window.CUENTA?.A,
  ...window.MESAS?.A,
  ...window.PARTIDA?.A,
  async papelera_vuelve(d) { const x = (await PAPELERA.lista()).find(y => y.id === d.id); if (!x) return; const r = await pide('importar', { texto: x.j }); if (r.repetidos?.length) throw new Error(`Ya tienes «${r.repetidos[0]}». Para recuperar este, borra antes el que tienes.`); await PAPELERA.saca(d.id); S.mid = null; await refresca(); await pinta(true); aviso(`Ha vuelto: ${x.nombre}.`); },
  async ajustes_ok() { const e = $('#ajustes'); S.r = await pide('opciones', { nombre: lee(e, 'nombre').trim(), fans: $('[name=fans]', e).checked }); local.pon('resumen', S.r); aviso('Guardado.'); },
};
function vigila(e, f) { let t; for (const ev of ['input', 'change']) e.addEventListener(ev, () => { clearTimeout(t); t = setTimeout(() => f().catch(x => aviso(x.message, true)), 350); }); }

// ------------------------------------------------------------ toques y teclas
document.addEventListener('click', async ev => {
  const e = ev.target.closest('[data-a]');
  if (!e || e.disabled || !A[e.dataset.a]) return;
  if (e.getAttribute('aria-busy')) return;
  const lento = setTimeout(() => e.classList.add('ocupado'), 180);
  e.setAttribute('aria-busy', 'true');
  try { await A[e.dataset.a](e.dataset, e); } catch (x) { console.error(x); aviso(x.message, true); }
  clearTimeout(lento);
  e.classList.remove('ocupado');
  e.removeAttribute('aria-busy');
});
let escribe;
document.addEventListener('input', ev => {
  const e = ev.target;
  if (e.id === 'b-paso') { E.b = e.value; return pintaOpciones(); }
  if (e.dataset.c === 'don') { E.car = e.value; return; }
  if (e.dataset.c === 'crear') { S.borr.crear.campana = e.value; return; }
  if (!e.classList.contains('busca') || e.closest('.capa')) return;
  S.q[e.name] = e.value;
  clearTimeout(escribe);
  escribe = setTimeout(async () => { const n = e.name, p = e.selectionStart; await pinta(true); const y = $(`.busca[name=${n}]`); if (y) { y.focus(); y.setSelectionRange(p, p); } }, 220);
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { const c = $$('.capa').pop(); if (c && !c.classList.contains('quieta')) cierra(c); }
  if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return;
  const a = { objeto: 'obj_anadir', formula: 'tira_formula' }[ev.target.name];
  if (a) { ev.preventDefault(); $(`[data-a=${a}]`, ev.target.closest('section'))?.click(); }
});

// ------------------------------------------------------------ la app instalada en Android: botón de atrás y ficheros que mandan otras apps
window.atras = () => {
  if ($('.presenta:not(.sale)')) { A.presenta_ya(); return true; }
  if ($('#tuto')) { TUTO.cierra(); return true; }
  if ($('#taller') && !$('.capa')) { A.tl_sale(); return true; }
  const fin = $('.j-resumen:not(.sale) .bt'); // el resumen del final de la partida tapa todo lo demás
  if (fin) { fin.click(); return true; }
  const p = $('#puerta .cierra');
  if (p) { p.click(); return true; }
  const c = $$('.capa').pop();
  if (c) { if (!c.classList.contains('quieta')) cierra(c); return true; }
  if (window.PARTIDA?.atras()) return true;
  if (!S.ruta || S.ruta[0] === 'inicio') return false;
  if (S.ruta[0] === 'crear' && S.borr.crear?.modo === 'dibujos' && S.borr.crear.raza) { A.crear_atras(); return true; }
  if (history.length > 1) history.back(); else ve('inicio');
  return true;
};
async function llega() {
  const x = JSON.parse(Movil.recibido() || 'null');
  if (!x) return;
  cierraTodo();
  if (x.varios) return importaVarios(x.varios.map(y => new File([deB64(y.b64)], y.nombre, { type: ES_FOTO.test(y.b64) ? 'image/' : '' })));
  try { await importa(x); } catch (e) { aviso(`${x.nombre}: ${e.message}`, true); }
}

// ------------------------------------------------------------ empezar
(async () => {
  $('#escena-carga').innerHTML = escena();
  const hot = window.claude?.hot; // si se publica una versión nueva con la app abierta, no se pierde lo que estabas creando
  if (hot?.data?.borr) { S.borr = hot.data.borr; S.tab = hot.data.tab; }
  hot?.snapshot?.(() => { if (S.borr.crear) guardaCrear(); return { borr: S.borr, tab: S.tab }; });
  await window.CUENTA?.lista; // en la web pública, primero hay que entrar
  await G.abre();
  await leeSonido();
  await traeBorrador().catch(e => console.warn(e));
  const [r, t] = await Promise.all([local.lee('resumen'), local.lee('tablas')]);
  if (r && t) { S.r = r; S.t = t; if (!/^#[hcmw]-|subclases/.test(location.hash)) pinta(); } // lo de la última vez, mientras se abre el motor
  G.conecta();
  M.abierto = (async () => {
    await M.arranca();
    S.r = await M.pide('cargar', { docs: G.docs });
    M.listo = true;
    S.t = await M.pide('tablas');
    local.pon('resumen', S.r);
    local.pon('tablas', S.t);
    window.MESAS?.empieza();
  })();
  try {
    await M.abierto;
    if (!$('.capa')) await pinta(true);
    if (window.Movil) { window.llega = llega; llega(); }
    if (S.r.aviso) aviso('Ahora la subclase la eliges tú. Mira los héroes marcados.');
  } catch (e) {
    console.error(e);
    const x = $('#carga-texto');
    if (window.Movil) { if (x) x.textContent = 'No he podido abrir las reglas. Actualiza «Android System WebView» y «Chrome» en Play Store y vuelve a abrir la app.'; else aviso('No he podido abrir las reglas. Cierra la app y ábrela otra vez.', true); return; }
    if (x) x.innerHTML = h`No he podido abrir las reglas. Mira si tienes internet y ${boton('nada', '', 'prueba otra vez', 'chico')}`.t; else aviso('No he podido abrir las reglas. Mira si tienes internet y vuelve a abrir la app.', true);
    $('#carga-texto .bt')?.addEventListener('click', () => location.reload());
  }
})();
