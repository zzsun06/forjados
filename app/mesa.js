'use strict';
// La pantalla del máster: el grupo entero, los combates por turnos y lo que trae el libro de la campaña.
// Las piezas básicas están en piezas.js (h, boton, capa, pide...).
const SOLO_TU = h`<em class="priv">${ico('ojo' in ICONOS ? 'ojo' : 'luna')}Solo tú</em>`, LO_VEN = h`<em class="publ">${ico('heroes')}Lo ven</em>`;
const MT = [['panel', 'Panel'], ['amigos', 'Con amigos'], ['grupo', 'Grupo'], ['combate', 'Combate'], ['diario', 'Diario'], ['ideas', 'Ideas'], ['guion', 'Guion'], ['fichas', 'Fichas'], ['tablas', 'Tablas'], ['tiendas', 'Tiendas']];
const LADO = { h: 'Héroe', a: 'Aliado', e: 'Enemigo' };
const filaDe = i => S.m.combate?.filas.find(x => x.id === i);
const enMesa = () => S.ruta[0] === 'm';

// Dirigir es una sola pantalla. «Con amigos» la pinta mesas.js, en z-…, con esta misma cabecera y estas mismas pestañas
const mesaCab = (id, nombre, dice) => h`<header class="mesa-cab"><a class="redondo" href="#c-${id}" aria-label="Volver a la campaña">${ico('atras')}</a><div><h1>${nombre}</h1><p>${dice}</p></div><button type="button" class="redondo" data-a="dados" aria-label="Tirar dados">${ico('dados')}</button><button type="button" class="redondo b-sonido" data-a="sonido" aria-label="Sonido y ambiente">${ico('sonido')}</button></header>`;
const mesaTabs = (x, t) => h`<div class="pestanas" role="tablist">${MT.filter(([k]) => k === 'guion' ? x.hay.guion : k === 'tablas' ? x.hay.tablas : k === 'amigos' ? window.CUENTA : true).map(([k, y]) => h`<button type="button" role="tab" data-a="mt" data-v="${k}" data-c="${x.id}" aria-selected="${k === t ? 'true' : 'false'}">${y}${k === 'combate' && x.combate?.ronda > 0 && h`<i class="vivo"></i>`}</button>`)}</div>`;
async function verMesa(id) {
  const x = S.m = await pide('mesa', { ident: id });
  if (S.mid !== id) Object.assign(S, { mid: id, mf: null, mg: null, mtb: null, mti: null, mga: null, mr: {}, gen: {} });
  S.c = { id };
  const t = MV[S.mt] && (S.mt !== 'guion' || x.hay.guion) && (S.mt !== 'tablas' || x.hay.tablas) && (S.mt !== 'amigos' || window.CUENTA && !window.MESAS?.de(id)) ? S.mt : x.combate ? 'combate' : 'panel';
  return h`${mesaCab(id, x.nombre, 'Pantalla del máster')}
  ${mesaTabs(x, t)}<div class="tab mt-${t}">${await MV[t](x)}</div>`;
}
function verMaster() {
  const cs = S.r.campanas;
  return h`${cabeza('Pantalla del máster', 'El grupo de un vistazo, los combates por turnos y el guion de tu campaña.')}${cs.length ? h`<div class="lista2">${cs.slice().reverse().map(c => estandarte(c, 'm-'))}</div>` : vacio('Primero hace falta una campaña', 'Créala con dos frases o importa la que tengas escrita. Si es un libro con fichas de enemigos, la app las saca.', boton('campana_importar', 'fichero', 'Importar una'), boton('campana_nueva', 'crear', 'Nueva campaña', 'suave'))}`;
}

const estadosDe = (xs, dura = {}) => xs.length > 0 && h`<span class="males">${xs.map(e => h`<i>${e}${dura[e] && h` <b>${dura[e]}</b>`}</i>`)}</span>`;
// Cómo se ve cada estado en las fichas del mapa
const MALES = { agarrado: ['guante', '#d09a4a'], apresado: ['guante', '#d09a4a'], asustado: ['calavera', '#b89af0'], aturdido: ['rayo', '#f0d04a'], cegado: ['ojo', '#c9c9c9'], derribado: ['bajar', '#f0a04a'], ensordecido: ['onda', '#a8b4c0'], envenenado: ['gota', '#6fcf5a'], hechizado: ['mente', '#ef82b8'], incapacitado: ['cerrar', '#f08a7a'], inconsciente: ['luna', '#d9a441'], invisible: ['viento', '#9fe0e0'], paralizado: ['copo', '#8fd0f0'], petrificado: ['monte', '#b0a898'], dormido: ['luna', '#d9a441'], 'en llamas': ['fuego', '#ff8a3c'], ralentizado: ['bota', '#c0a080'], concentrado: ['hechizos', '#a985f2'], bendecido: ['sol', '#ffe08a'], maldito: ['cuernos', '#d0484f'], escondido: ['capa', '#94a4b4'] };
const glifo = n => new Html(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || EMBLEMAS[n]}</svg>`);
const insignias = f => f.est.length > 0 && h`<span class="insignias ${f.est.length > 1 && 'varias'}" data-n="${f.est.length}">${f.est.slice(0, f.est.length > 3 ? 2 : 3).map(e => { const [i, c] = MALES[e] || ['mas', '#ddd']; return h`<em style="--k:${c}" title="${e}">${glifo(i)}${f.dura?.[e] && h`<b>${f.dura[e]}</b>`}</em>`; })}${f.est.length > 3 && h`<em style="--k:#ddd"><b>+${f.est.length - 2}</b></em>`}</span>`;
const barraVida = x => h`<span class="vida ${x.pg / x.max <= .25 ? 'poca' : x.pg / x.max <= .5 && 'media'}"><i style="width:${Math.round(x.pg / x.max * 100)}%"></i></span>`;
const conDados = t => new Html(esc(t).replace(/\b(\d+d\d+(?:\s?[+−-]\s?\d+)?)/g, (_, d) => `<button type="button" class="dadito" data-a="mesa_tira" data-f="${d.replace(/\s/g, '').replace('−', '-')}">${d}</button>`));

const MV = {
  panel(x) {
    const k = x.combate, toca = k?.filas.find(f => f.id === k.turno), ir = (v, i, t, s, quien, mas = '') => h`<section class="panel mando-m"><div class="fila entre"><h2>${ico(i)}${t}</h2>${quien}</div><p>${s}</p>${mas}<div class="fila">${boton('mt', 'subir', 'Abrir', 'suave chico', { v })}</div></section>`;
    return h`<p class="leyenda">${SOLO_TU} no sale de esta pantalla. ${LO_VEN} aparece en la de los jugadores cuando jugáis con amigos.</p><div class="columnas panel-m">
      ${ir('grupo', 'heroes', 'Jugadores', x.grupo.length ? `${plural(x.grupo.length, 'héroe', 'héroes')} en la campaña.` : 'Todavía no la juega nadie.', LO_VEN, h`<div class="caras-m">${x.grupo.map(p => h`<button type="button" data-a="mesa_ver" data-p="${p.id}" title="${p.nombre}: ${p.pg} de ${p.pgmax}">${foto(p.svg)}${barraVida({ pg: p.pg, max: p.pgmax })}</button>`)}</div>`)}
      ${window.CUENTA && h`<section class="panel mando-m"><div class="fila entre"><h2>${ico('juego')}Sesión con amigos</h2>${LO_VEN}</div><p>Tablero en vivo, con sus mapas, misiones, tiendas y recompensas.</p><div class="fila">${boton('mt', 'subir', 'Abrir', 'suave chico', { v: 'amigos', c: x.id })}</div></section>`}
      ${ir('combate', 'espada', 'Combate e iniciativa', !k ? 'No hay ninguno en marcha. Te dice si es fácil o peligroso para tu grupo.' : k.ronda ? `Ronda ${k.ronda}. Le toca a ${toca?.n || 'nadie'}.` : 'Preparado, a falta de empezar.', SOLO_TU)}
      ${ir('fichas', 'heroes', 'Criaturas y enemigos', x.hay.fichas ? `${x.hay.fichas} de tu campaña, y las básicas.` : 'Las básicas de las reglas, y las que inventes.', SOLO_TU)}
      ${ir('tiendas', 'llevar', 'Objetos y tiendas', x.hay.tiendas ? plural(x.hay.tiendas, 'tienda abierta', 'tiendas abiertas') + '.' : 'Pon a la venta lo que quieras y repártelo.', SOLO_TU)}
      ${ir('diario', 'escribir', 'Diario', 'Sesiones, misiones, personas y botín.', SOLO_TU)}
      ${ir('ideas', 'hechizos', 'Encuentros e ideas', 'Encuentros, trampas, acertijos y nombres a la medida del grupo.', SOLO_TU)}
      <section class="panel mando-m notas-m"><div class="fila entre"><h2>${ico('editar')}Notas privadas</h2>${SOLO_TU}</div>${area('privadas', x.privadas, 7, 'El posadero es un espía. El mapa falso lleva al pantano…')}<div class="fila">${boton('mesa_privadas', 'ok', 'Guardar notas', 'chico')}</div></section></div>`;
  },
  amigos(x) { // todavía no hay partida: aquí se crea. Cuando la hay, la pestaña lleva a ella
    if (window.CUENTA?.yo && !window.MESAS?.cargadas()) return vacio('Un momento', 'Mirando si ya tienes una partida…');
    return vacio('Jugad cada uno en su móvil', 'Se abre una partida para esta campaña, con el tablero en vivo. Tus jugadores entran con un enlace o un código.', window.MESAS?.deCampana(x.id) || boton('ir', 'ajustes', 'Entrar en mi cuenta', '', { r: 'ajustes' }));
  },
  grupo(x) {
    const g = x.grupo, n = x.normas, ns = g.map(p => p.nivel), nv = Math.min(...ns), alto = Math.max(...ns), sig = n.hitos[nv + 1];
    if (!g.length) return vacio('Nadie la juega todavía', 'Mete a los héroes en la campaña y aquí verás su vida, su defensa y sus estados.', boton('ir', 'heroes', 'Elegir héroes', '', { r: 'c-' + x.id }));
    return h`<div class="grupo">${g.map(p => h`<button type="button" class="ficha-h ${p.pg === 0 && 'caida'}" style="--c:${p.color}" data-a="mesa_ver" data-p="${p.id}">${foto(p.svg)}<span class="quien-es"><b>${p.nombre}</b><small>${p.clave} ${p.nivel}</small></span><span class="def">${ico('escudo')}<b>${p.ca}</b></span>
      <span class="vidas">${barraVida({ pg: p.pg, max: p.pgmax })}<b>${p.pg}<small> de ${p.pgmax}</small>${p.temp > 0 && h`<em>+${p.temp}</em>`}</b></span>
      <span class="datos"><i>Percepción pasiva <b>${p.pasiva}</b></i><i>Iniciativa <b>${signo(p.ini)}</b></i>${p.cd && h`<i>CD <b>${p.cd}</b></i>`}${p.huecos.map(([k, q, t]) => h`<i>Conjuros nv ${k} <b>${q}/${t}</b></i>`)}</span>${p.pg === 0 && h`<strong>Ha caído: ${p.muerte[0]} aciertos y ${p.muerte[1]} fallos</strong>`}${estadosDe(p.estados)}</button>`)}</div>
    <div class="opciones dos-col">${opcion('mesa_prueba', 'dados', 'Tirada de todo el grupo', 'Sigilo, Percepción, una salvación…')}${opcion('mesa_varios', 'espada', 'Daño o cura a varios', 'Una trampa, un aliento, una canción')}${opcion('mesa_descanso', 'fuego', 'Descanso corto', 'Todo el grupo', { que: 'corto' })}${opcion('mesa_descanso', 'luna', 'Descanso largo', 'Todo el grupo', { que: 'largo' })}</div>
    <section class="panel"><div class="fila entre"><div><h2>${nv === alto ? `Nivel ${nv}` : `Niveles ${nv} a ${alto}`}</h2><p>${n.max && nv >= n.max ? `Es el nivel máximo de esta campaña.` : sig ? `Suben al ${nv + 1} ${sig.startsWith('al ') ? sig : 'cuando toque: ' + sig}.` : 'Sube a todos a la vez cuando toque.'}</p></div>${boton('mesa_subir', 'subir', 'Subir nivel a todos', n.max && nv >= n.max ? 'suave' : '')}</div></section>`;
  },

  combate(x) {
    const k = x.combate;
    if (!k) return h`${vacio('Ningún combate en marcha', 'Elige a los enemigos y la app te dice si es fácil o peligroso para tu grupo. Después lleva los turnos.', boton('mesa_combate', 'espada', 'Preparar un combate', 'grande', { que: 'nuevo' }))}${x.hay.guion > 0 && h`<p class="nota centrada">También puedes prepararlo desde una escena, en Guion${x.hay.tablas > 0 && ', o tirando en Tablas'}.</p>`}`;
    const d = k.dificultad, tope = Math.max(d.dificil * 1.5, d.px, 1), medidor = h`<section class="medidor d-${d.clave}"><div class="fila entre"><h2>${{ nada: 'Dificultad', facil: 'Fácil', normal: 'Normal', dificil: 'Difícil', mortal: 'Muy peligroso' }[d.clave]}</h2><b>${d.px} PX</b></div><div class="regla"><i style="width:${d.px / tope * 100}%"></i>${['facil', 'normal', 'dificil'].map(a => d[a] > 0 && h`<u style="left:${d[a] / tope * 100}%"></u>`)}</div><p>${d.texto}</p>${d.dificil > 0 && h`<small>Para este grupo: fácil ${d.facil}, normal ${d.normal}, difícil ${d.dificil}.</small>`}</section>`;
    if (!k.ronda) {
      const montones = {};
      k.filas.filter(f => f.t === 'b').forEach(f => (montones[f.f + f.lado] ||= { ...f, ids: [] }).ids.push(f.id));
      const dentro = new Set(k.filas.map(f => f.p));
      return h`${medidor}<section class="panel"><div class="fila entre"><h2>Enemigos y aliados</h2>${boton('mesa_elige', 'crear', 'Añadir', 'chico')}</div>${Object.values(montones).map(f => h`<div class="monton l-${f.lado}"><button type="button" data-a="mesa_ficha" data-n="${f.f}">${foto(caraEnemigo(f.f))}<span><b>${f.f}</b><small>Desafío ${f.vd} · CA ${f.ca} · ${f.max} PG</small></span></button><button type="button" class="placa" data-a="mesa_lado" data-ids="${f.ids.join(',')}">${LADO[f.lado]}</button><div class="mas-menos"><button type="button" data-a="mesa_hacer" data-que="quitar" data-id="${f.ids.at(-1)}" aria-label="Uno menos">−</button><b>${f.ids.length}</b><button type="button" data-a="mesa_hacer" data-que="otro" data-id="${f.ids[0]}" aria-label="Uno más">+</button></div></div>`)}${!Object.keys(montones).length && h`<p>Todavía no hay nadie. Toca Añadir.</p>`}</section>
      <section class="panel"><h2>Quién pelea del grupo</h2><div class="fichas suelta">${x.grupo.map(p => h`<button type="button" data-a="mesa_hacer" data-que="heroe" data-id="${p.id}" aria-pressed="${dentro.has(p.id) ? 'true' : 'false'}">${p.nombre}</button>`)}</div>${!x.grupo.length && h`<p>No hay héroes en esta campaña.</p>`}</section>
      <div class="fila">${boton('mesa_hacer', 'espada', '¡Empezar!', 'grande', { que: 'empezar' })}${boton('mesa_tira_combate', 'borrar', 'Descartarlo', 'suave')}</div><p class="nota">Al empezar se tiran todas las iniciativas. Luego puedes cambiar las de tus jugadores por las que saquen ellos.</p>`;
    }
    const pestana = h`<div class="fichas dos-vistas" role="group">${[['0', 'Turnos'], ['1', 'Mapa']].map(([v, t]) => h`<button type="button" data-a="mapa_ver" data-v="${v}" aria-pressed="${(v === '1') === !!S.verMapa ? 'true' : 'false'}">${t}</button>`)}</div>`;
    const toca = filaDe(k.turno), ataquesDe = f => h`<div class="ahora">${f.ataques.map(a => h`<button type="button" data-a="mesa_ataca" data-id="${f.id}" data-v="${a}">${ico('dados')}<span><b>${a.split(': ')[0]}</b><small>${a.split(': ').slice(1).join(': ').replace(/ · .*/, '')}</small></span></button>`)}</div>`, quedan = k.filas.filter(f => f.lado === 'e' && !f.fuera).length;
    return h`<div class="ronda"><b>Ronda ${k.ronda}</b><span>${quedan ? `Quedan ${plural(quedan, 'enemigo', 'enemigos')}` : 'No queda ningún enemigo'}</span>${boton('mesa_elige', 'crear', 'Añadir', 'suave chico')}${boton('mesa_hacer', 'ok', 'Acabar', quedan ? 'suave chico' : 'chico', { que: 'acabar' })}</div>
    ${pestana}${S.verMapa ? h`${vistaMapa(k)}${mandosMapa()}${mandosNiebla(k)}<p class="nota">${S.pincel && k.mapa?.niebla ? `Arrastra sobre el mapa para ${S.pincel === 'ver' ? 'descubrir' : 'tapar'} un trozo, como una sala. Un toque ${S.pincel === 'ver' ? 'descubre' : 'tapa'} lo de alrededor.` : 'Arrastra a cada uno a su sitio. Cada cuadro son 1,5 metros. Toca una ficha para ver su vida, sus ataques y sus estados.'}</p>${toca?.ataques.length > 0 && ataquesDe(toca)}` : h`<ol class="turnos">${k.filas.map(f => h`<li class="l-${f.lado} ${f.id === k.turno && 'aqui'} ${f.fuera && 'fuera'}" style="${f.color && `--c:${f.color}`}"><button type="button" class="ini" data-a="mesa_ini" data-id="${f.id}" aria-label="Iniciativa ${f.ini}">${f.ini}</button><button type="button" class="cuerpo-t" data-a="mesa_ver" data-id="${f.id}">${foto(f.svg || caraEnemigo(f.f))}<span><b>${f.n}</b>${barraVida(f)}<small>${f.pg} de ${f.max}${f.temp > 0 && ` +${f.temp}`}${f.lado === 'a' && ' · aliado'}</small>${estadosDe(f.est, f.dura)}</span><span class="def">${ico('escudo')}<b>${f.ca}</b></span></button>${f.id === k.turno && f.ataques.length > 0 && ataquesDe(f)}</li>`)}</ol>`}
    <div class="mando"><button type="button" class="redondo" data-a="mesa_hacer" data-que="anterior" aria-label="Turno anterior">${ico('atras')}</button><span>Le toca a <b>${toca?.n || 'nadie'}</b></span>${boton('mesa_hacer', 'subir', 'Siguiente', 'sig', { que: 'siguiente' })}</div>`;
  },

  async guion(x) {
    const xs = x.hay.guion ? S.mg = await pide('mesa_guion', { ident: x.id }) : [], gs = [...new Set(xs.map(e => e.g))], sig = xs.find(e => !e.hecha && /^(acto|cap|pr[oó]logo|ep|sesi|act)/i.test(e.g));
    return h`${gs.map(g => { const es = xs.filter(e => e.g === g), n = es.filter(e => e.hecha).length; return h`<details class="acto" ${(S.mga ??= sig?.g) === g && new Html('open')}><summary><b>${g || 'La campaña'}</b><small>${n ? `${n} de ${es.length} hechas` : plural(es.length, 'apartado', 'apartados')}</small></summary>${es.map(e => h`<div class="escena-f ${e.hecha && 'hecha'}"><button type="button" class="tic-b" data-a="mesa_hecha" data-i="${e.i}" aria-pressed="${e.hecha ? 'true' : 'false'}" aria-label="Hecha"></button><button type="button" data-a="mesa_escena" data-i="${e.i}">${e.t}</button></div>`)}</details>`; })}`;
  },

  async fichas(x) {
    const xs = S.mf ||= await pide('mesa_fichas', { ident: x.id }), b = normal(S.q.mfichas || ''), d = S.q.md || '';
    const ve = xs.filter(f => (!d || f.de === d) && normal(f.n + ' ' + f.que).includes(b));
    const ds = [['campaña', 'Criaturas del libro'], ['persona', 'Personas'], ['tuya', 'Tuyas'], ['básica', 'Básicas']].filter(([k]) => xs.some(f => f.de === k));
    return h`<div class="fila entre"><p>${x.hay.fichas ? `${x.hay.fichas} fichas sacadas de tu campaña, y las básicas de las reglas.` : 'Fichas básicas de las reglas. Si importas una campaña con fichas, salen aquí.'}</p>${boton('mesa_criatura', 'crear', 'Inventar una', 'suave chico')}</div>${busca('mfichas', 'Nombre, tipo o lugar')}${fichas('md', [['', 'Todas'], ...ds], d)}${tomo(ve, 'mf', f => fichaFila(f))}`;
  },

  async tablas(x) {
    const xs = S.mtb ||= await pide('mesa_tablas', { ident: x.id });
    return h`<p>Las tablas de tu campaña. Tira y, si sale alguien, pásalo al combate.</p><div class="columnas">${xs.map((t, i) => h`<section class="panel"><div class="fila entre"><h2>${t.titulo}</h2>${boton('mesa_tabla', 'dados', 'Tirar d' + t.dado, 'chico', { i })}</div><ol class="tabla">${t.filas.map((f, j) => h`<li class="${S.mr[i] === j && 'sale'}"><b>${f.de === f.a ? f.de : `${f.de}-${f.a}`}</b><span>${f.t}</span></li>`)}</ol></section>`)}</div>`;
  },
};
MV.tiendas = async x => {
  const y = S.mti ||= await pide('mesa_tiendas', { ident: x.id }), ve = y.tiendas.flatMap(t => t.vende);
  TI = { ...y, ve };
  let i = 0;
  return h`<div class="fila entre"><p>${y.tiendas.length ? 'Las tiendas de tu campaña, con sus precios. Toca algo para que lo compre uno del grupo.' : 'Aquí van las tiendas de tu campaña. Pon a la venta lo que quieras, también lo que inventes.'}</p>${boton('venta', 'crear', 'Poner algo a la venta', y.tiendas.length ? 'suave chico' : '')}</div>${y.tiendas.map(t => h`<details class="acto" data-t="${t.t}"><summary><b>${t.t}</b><small>${plural(t.vende.length, 'cosa', 'cosas')}</small></summary><div class="tomo">${t.vende.map(z => tiendaFila(z, i++))}</div></details>`)}`;
};
// ------------------------------------------------------------ comprar y vender
let TI = null; // lo que se vende, la moneda y quién compra
const enLetra = (cp, mon) => [[Math.floor(cp / 100), mon], [Math.floor(cp % 100 / 10), 'pp'], [cp % 10, 'pc']].filter(x => x[0]).map(([n, k]) => `${n.toLocaleString('es')} ${k}`).join(' ') || `0 ${mon}`;
const tiendaFila = (x, i) => h`<button type="button" class="hoja-libro ${x.cp > (TI.total ?? Infinity) && 'caro'}" data-a="tienda_ver" data-i="${i}">${gemaCosa(x.n, x.vd || ico(x.g === 'Armas' || x.tipo === 'arma' ? 'espada' : x.g === 'Armaduras' || /armadura|escudo/.test(x.tipo) || /^CA /.test(x.t) ? 'escudo' : 'objetos'))}<span><b>${x.n}</b><small>${x.t}</small></span><em>${enLetra(x.cp, TI.moneda)}</em></button>`;
function pintaTienda() {
  const e = $('.tendero')?.closest('.capa'), b = normal($('.busca', e).value), g = TI.g;
  const todo = [...TI.tiendas.flatMap(t => t.vende.map(x => ({ ...x, de: t.t }))), ...TI.comun];
  TI.ve = todo.filter(x => b ? normal(x.n + ' ' + x.t).includes(b) : (x.de || x.g) === g).slice(0, 150);
  $('.tendero', e).innerHTML = h`Tiene <b>${enLetra(TI.total, TI.moneda)}</b>`.t;
  $$('.fichas button', e).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === g && !b ? 'true' : 'false'));
  $('.tomo', e).innerHTML = TI.ve.map((x, i) => tiendaFila(x, i).t).join('') || h`<p>Aquí no venden eso.</p>`.t;
}
const barraPeso = c => h`<section class="panel peso"><div class="fila entre"><h2>Peso</h2><b>${c.kg.toLocaleString('es')} de ${c.max.toLocaleString('es')} kg</b></div><span class="vida ${c.kg > c.max ? 'poca' : c.kg > c.max * .75 && 'media'}"><i style="width:${Math.min(100, c.kg / c.max * 100)}%"></i></span>${c.kg > c.max && h`<p class="ojo">Lleva demasiado: así no se mueve más de 1,5 m por turno.</p>`}${c.sin.length > 0 && h`<p class="nota">Sin contar: ${c.sin.join(', ')}.</p>`}</section>`;
const nivelVD = vd => Math.min(9, vd.includes('/') || vd === '0' ? 0 : Math.ceil(+vd / 2));
const fichaFila = (f, a = 'mesa_ficha') => h`<button type="button" class="hoja-libro e${nivelVD(f.vd)}" data-a="${a}" data-n="${f.n}"><b class="gema">${f.vd}</b><span><b>${f.n}</b><small>${f.que || (f.de === 'básica' ? 'De las reglas' : '')}</small></span><em>CA ${f.ca}<br>${f.pg} PG</em></button>`;

// ------------------------------------------------------------ la hoja de uno del combate o del grupo
let Q = null; // {id de la fila o p del héroe, capa}
function quienEs() {
  if (Q.p) { const p = S.m.grupo.find(y => y.id === Q.p); return p && { t: 'h', p: p.id, n: p.nombre, pg: p.pg, max: p.pgmax, temp: p.temp, ca: p.ca, est: p.estados, muerte: p.muerte, ataques: p.ataques, svg: p.svg, color: p.color, lado: 'h', id: S.m.combate?.filas.find(f => f.p === p.id)?.id, dura: S.m.combate?.filas.find(f => f.p === p.id)?.dura }; }
  return filaDe(Q.id);
}
async function pintaQuien() {
  const x = quienEs();
  if (!x) return cierra(Q.capa);
  const f = x.t === 'b' ? Q.f?.n === x.f ? Q.f : Q.f = await pide('mesa_ficha', { ident: S.mid, nombre: x.f }) : null, cu = $('.cuerpo', Q.capa), y = cu.scrollTop, n = $('#mcuanto')?.value || 5;
  const bt = (que, i, t, c = 'suave chico') => boton('mesa_hacer', i, t, c, { que, id: x.id });
  cu.innerHTML = h`<div class="ficha-q"><div class="corazonazo"><b>${x.pg}</b><span>de ${x.max}${x.temp > 0 && h` <em>+${x.temp} temporales</em>`}</span>${barraVida(x)}</div><div class="def grande">${ico('escudo')}<b>${x.ca}</b></div></div>
  <div class="golpes"><div class="mas-menos"><button type="button" data-a="mesa_cuanto" data-n="-1" aria-label="Menos">−</button><input id="mcuanto" inputmode="numeric" maxlength="4" value="${n}" aria-label="Cuántos puntos"><button type="button" data-a="mesa_cuanto" data-n="1" aria-label="Más">+</button></div>${boton('mesa_golpe', 'espada', 'Daño', 'peligro', { que: 'dano' })}${boton('mesa_golpe', 'corazon', 'Curar', 'cura', { que: 'cura' })}${boton('mesa_golpe', 'escudo', 'Temporales', 'suave', { que: 'temp' })}</div>
  ${x.t === 'h' && x.pg === 0 && h`<div class="muerte"><h3>Ha caído</h3>${[['Aciertos', 0], ['Fallos', 1]].map(([t, i]) => h`<div class="bolas"><span>${t}</span><div>${[1, 2, 3].map(j => h`<button type="button" data-a="mesa_muerte" data-i="${i}" data-n="${j === x.muerte[i] ? j - 1 : j}" aria-pressed="${j <= x.muerte[i] ? 'true' : 'false'}" aria-label="${t}, ${j}"></button>`)}</div></div>`)}</div>`}
  ${x.ataques.length > 0 && h`<h3>Ataques</h3>${x.ataques.map(a => h`<button type="button" class="ataque" data-a="mesa_ataca" data-id="${x.id || ''}" data-v="${a}">${ico('espada')}<span><b>${a.split(': ')[0]}</b><small>${a.split(': ').slice(1).join(': ')}</small></span>${ico('dados')}</button>`)}`}
  <h3>Estados</h3><div class="fichas suelta">${(S.t.efectos || S.t.estados).map(s => h`<button type="button" data-a="mesa_estado" data-v="${s}" aria-pressed="${x.est.includes(s) ? 'true' : 'false'}">${s[0].toUpperCase() + s.slice(1)}</button>`)}</div>${x.id && S.m.combate?.ronda > 0 && x.est.length > 0 && h`<div class="duran">${x.est.map(e => { const n = x.dura?.[e] || 0; return h`<div class="fila entre"><span><b>${e[0].toUpperCase() + e.slice(1)}</b><small>${n ? `Le ${n === 1 ? 'queda 1 turno' : `quedan ${n} turnos`}` : 'Hasta que lo quites'}</small></span><div class="mas-menos"><button type="button" data-a="mesa_dura" data-v="${e}" data-n="${Math.max(0, n - 1)}" aria-label="Un turno menos">−</button><b>${n || '∞'}</b><button type="button" data-a="mesa_dura" data-v="${e}" data-n="${n + 1}" aria-label="Un turno más">+</button></div></div>`; })}<p class="nota">Se descuenta uno cada vez que acaba su turno, y al llegar a cero se le pasa solo.</p></div>`}
  ${f && cuerpoFicha(f, true)}<div class="fila">${x.t === 'h' ? boton('ir', 'heroes', 'Abrir su hoja', 'suave chico', { r: 'h-' + x.p }) : h`${bt('lado', 'azar', x.lado === 'e' ? 'Pasarlo al bando del grupo' : 'Pasarlo a enemigo')}${bt('otro', 'crear', 'Uno más igual')}${boton('mesa_vidamax', 'corazon', 'Cambiar sus PG', 'suave chico', { id: x.id })}`}${x.id && S.verMapa && boton('mapa_talla', 'azar', 'Cambiar su tamaño', 'suave chico', { id: x.id })}${x.id && S.m.combate && bt('quitar', 'borrar', 'Sacarlo del combate')}</div>`.t;
  cu.scrollTop = y;
}
function cuerpoFicha(f, corta) {
  return h`${!corta && foto(caraEnemigo(f.n, f.que), 'cara-enemigo')}${!corta && h`<div class="nums">${num('escudo', 'Armadura', f.ca)}${num('corazon', 'Puntos de golpe', f.pg)}${num('subclases', 'Desafío', f.vd)}</div>`}${f.car.length > 0 && h`<div class="seis mini">${f.car.map(([k, t, v, md]) => h`<button type="button" data-a="tira" data-t="${f.n}: ${t}" data-f="${d20(md)}"><small>${k}</small><b>${signo(md)}</b></button>`)}</div>`}${!corta && f.ataques.length > 0 && h`<h3>Ataques</h3>${f.ataques.map(ataque)}`}${(f.t || f.que || f.vel) && h`<section class="panel relato">${(f.que || f.vel) && h`<p class="nota">${f.que}${f.que && f.vel && '. '}${f.vel && `Se mueve ${f.vel}`}</p>`}${f.extra && h`<p><b>${f.extra}</b></p>`}${f.t.split('\n').map(l => { const m = l.match(/^([^.:]{3,40}[.:])\s+(.*)$/); return m ? h`<p><b>${m[1]}</b> ${conDados(m[2])}</p>` : h`<p>${conDados(l)}</p>`; })}</section>`}`;
}
// A quién le da: enseña a los del otro lado con su defensa y aplica el daño con un toque
function aQuien(dano, de, total, critico) {
  const k = S.m?.combate;
  if (!enMesa() || !k?.ronda || !dano) return '';
  const lado = de?.lado || filaDe(k.turno)?.lado, xs = k.filas.filter(f => !f.fuera && f.id !== de?.id && (lado === 'e') !== (f.lado === 'e'));
  return xs.length > 0 && h`<div class="a-quien"><p>${total == null ? '¿A quién se lo quito?' : '¿A quién ataca?'}</p>${xs.map(f => { const da = critico || total == null || total >= f.ca; return h`<div><span><b>${f.n}</b><small>CA ${f.ca} · ${f.pg} PG</small></span>${total == null && dano > 1 && boton('mesa_dar', '', 'Mitad', 'suave chico', { id: f.id, n: Math.floor(dano / 2), de: de?.id || '' })}${boton('mesa_dar', '', total == null ? `−${dano}` : da ? `Le da: −${dano}` : `Falla (−${dano})`, da ? 'peligro chico' : 'suave chico', { id: f.id, n: dano, de: de?.id || '', c: critico ? 1 : '' })}</div>`; })}</div>`;
}
async function trasMesa(p, dice = true) { const r = await cambia(p, dice); if (Q?.capa.isConnected) await pintaQuien(); return r; }
const mid = () => S.mid;
const salen = (xs, marcados) => xs.length > 0 && h`<div class="salen"><h3>Quién sale</h3><p class="nota">Marca a los que pelean y pon cuántos.</p>${xs.map(s => h`<div><label class="marca"><input type="checkbox" name="sale" value="${s.n}" ${marcados(s) && new Html('checked')}><span>${s.n} <small>desafío ${s.vd}</small></span></label><input name="cuantos" inputmode="numeric" maxlength="2" value="${s.c}" aria-label="Cuántos ${s.n}"></div>`)}${boton('mesa_salen', 'espada', 'Al combate')}</div>`;

const AM = {
  async mesa_privadas(d, b) { await cambia(pide('mesa_privadas', { ident: mid(), texto: lee(b.closest('section'), 'privadas') })); },
  async tienda() {
    TI = { ...await pide('tienda', { ident: S.ruta[1] }), p: S.ruta[1] };
    const gs = [...TI.tiendas.map(t => t.t), 'Equipo', 'Armas', 'Armaduras', 'Mágicos'];
    TI.g = gs[0];
    const e = capa(h`<p class="tendero"></p>${busca('ti', 'Buscar en todas las tiendas')}<div class="fichas">${gs.map(g => h`<button type="button" data-a="tienda_g" data-v="${g}">${g}</button>`)}</div><div class="tomo"></div>`, { titulo: 'Tienda', clase: 'alta' });
    $('.busca', e).oninput = ev => { ev.stopPropagation(); pintaTienda(); };
    pintaTienda();
  },
  tienda_g(d, b) { TI.g = d.v; $('.busca', b.closest('.capa')).value = ''; pintaTienda(); },
  tienda_ver(d) {
    const x = TI.ve[+d.i], g = enMesa() && S.m.grupo;
    if (g && !g.length) return aviso('Primero mete a alguien en la campaña.');
    capa(h`${retratoCosa(x.n)}${x.t && h`<p>${x.t}</p>`}${x.kg > 0 && h`<p class="nota">Pesa ${x.kg.toLocaleString('es')} kg.</p>`}${g && campo('Quién lo compra', elige('quien', g.map(p => [p.id, p.nombre]), TI.p))}<div class="dos">${campo('Cuántos', entrada('n', 1, 'inputmode="numeric" maxlength="3"'))}${campo(`Precio de cada uno (${TI.moneda})`, entrada('precio', String(x.cp / 100).replace('.', ','), 'inputmode="decimal" maxlength="9"'))}</div><p class="nota">Si regateáis, cambia el precio.</p>${g && x.pu && boton('venta_quita', 'borrar', 'Dejar de venderlo', 'suave chico', { pu: x.pu })}`, { titulo: x.n, clase: 'chica', pie: h`${boton('tienda_ok', 'escribir', 'Apuntar sin pagar', 'suave', { i: d.i, gratis: 1 })}${boton('tienda_ok', 'ok', 'Comprar', '', { i: d.i })}` });
  },
  async tienda_ok(d, b) {
    const x = TI.ve[+d.i], e = b.closest('.capa'), cp = Math.round(parseFloat(lee(e, 'precio').replace(',', '.')) * 100), p = enMesa() ? lee(e, 'quien') : TI.p;
    if (!(cp >= 0)) throw new Error('Pon el precio con números.');
    const r = await pide('comprar', { ident: p, nombre: x.n, cp, n: parseInt(lee(e, 'n')) || 1, t: x.t, vd: x.vd || '', tienda_: !x.g, gratis: !!d.gratis, pu: x.pu || '' });
    cierra(e);
    if (enMesa()) { TI.p = p; if (x.pu) { S.mti = null; await pinta(true); } return aviso(r.dice); }
    const { total, tiendas } = await pide('tienda', { ident: p });
    Object.assign(TI, { total, tiendas });
    pintaTienda();
    await cambia(r);
  },
  obj_vender(d) { const o = S.f.objetos.find(x => x.id === d.id); cierraTodo(); capa(h`<p>${o.vale == null ? 'No sé cuánto vale. Pon lo que os den.' : 'Las tiendas suelen pagar la mitad de lo que vale.'}</p><div class="dos">${campo('Cuántos', entrada('n', o.cantidad, 'inputmode="numeric" maxlength="4"'))}${campo('Precio de cada uno', entrada('precio', o.vale == null ? '' : String(Math.floor(o.vale / 2) / 100).replace('.', ','), 'inputmode="decimal" maxlength="9"'))}</div>`, { titulo: `Vender: ${o.nombre}`, clase: 'chica', pie: boton('obj_vender_ok', 'ok', 'Vender', '', { id: d.id }) }); },
  async obj_vender_ok(d, b) { const e = b.closest('.capa'), cp = Math.round(parseFloat(lee(e, 'precio').replace(',', '.')) * 100); if (!(cp >= 0)) throw new Error('Pon el precio con números.'); const r = await pide('vender', { ident: S.ruta[1], oid: d.id, cp, n: parseInt(lee(e, 'n')) || 1 }); cierraTodo(); await cambia(r); },
  mt(d) { // «Con amigos» vive en otra dirección: se cambia sin dejar rastro, para que «atrás» salga de la pantalla y no repase las pestañas
    const z = d.v === 'amigos' && window.MESAS?.de(d.c || S.c?.id), va = z ? 'z-' + z.id : S.ruta[0] === 'z' ? 'm-' + d.c : '';
    if (!z) S.mt = d.v;
    if (va && location.hash !== '#' + va) return location.replace('#' + va);
    return pinta(true).then(() => scrollTo(0, Math.min(scrollY, 90))); },
  mesa_ver(d) { Q = { id: d.id, p: d.p }; const x = quienEs(); Q.capa = capa('', { titulo: x.n, clase: 'alta', color: x.color }); return pintaQuien(); },
  mesa_cuanto(d) { const i = $('#mcuanto'); i.value = Math.max(1, Math.min(9999, (parseInt(i.value) || 0) + +d.n)); },
  mesa_golpe(d) {
    const x = quienEs(), n = parseInt($('#mcuanto').value) || 0;
    if (!n && d.que !== 'temp') throw new Error('Pon cuántos puntos.');
    suena(d.que === 'dano' ? 'golpe' : 'cura');
    return trasMesa(x.t === 'h' ? pide('partida', { ident: x.p, que: d.que, n }) : pide('combate_hacer', { ident: mid(), que: d.que, fila: x.id, n }));
  },
  mesa_estado(d) { const x = quienEs(); return trasMesa(x.t === 'h' ? pide('partida', { ident: x.p, que: 'estado', n: d.v }) : pide('combate_hacer', { ident: mid(), que: 'estado', fila: x.id, n: d.v })); },
  mesa_dura(d) { return trasMesa(pide('combate_hacer', { ident: mid(), que: 'dura', fila: quienEs().id, n: [d.v, +d.n] }), false); },
  mesa_muerte(d) { return trasMesa(pide('partida', { ident: quienEs().p, que: 'muerte', n: +d.n, i: +d.i })); },
  async mesa_hacer(d) {
    const r = await trasMesa(pide('combate_hacer', { ident: mid(), que: d.que, fila: d.id || '' }), d.que !== 'acabar');
    if (d.que === 'empezar') suena('combate');
    if (d.que === 'siguiente' || d.que === 'anterior' || d.que === 'empezar') $('.turnos .aqui')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (d.que === 'acabar') capa(h`<p>${r.resumen}</p>${r.px > 0 && h`<p>Reparte <b>${r.px} puntos de experiencia</b>: ${r.cada} a cada uno.</p>`}${r.hitos && h`<p>En esta campaña se sube por lo que logran, no por puntos.</p>`}<p class="nota">Lo he apuntado en el diario.</p>`, { titulo: 'Combate terminado', clase: 'chica', pie: boton('cerrar', '', 'Seguir') });
  },
  async mesa_combate() { S.mt = 'combate'; await cambia(pide('combate_hacer', { ident: mid(), que: 'nuevo' }), false); await AM.mesa_elige(); },
  async mesa_lado(d) { for (const i of d.ids.split(',')) await pide('combate_hacer', { ident: mid(), que: 'lado', fila: i }); await cambia(null); },
  async mesa_tira_combate() { if (await pregunta('¿Descartar este combate?', 'Se quitan los enemigos que has puesto. A tus héroes no les pasa nada.', 'Descartar', true)) await cambia(pide('combate_hacer', { ident: mid(), que: 'borrar' })); },
  mesa_ini(d) { const x = filaDe(d.id); capa(campo(`Iniciativa de ${x.n}`, entrada('ini', x.ini, 'inputmode="numeric" maxlength="3"')), { titulo: 'Iniciativa', clase: 'chica', pie: boton('mesa_ini_ok', 'ok', 'Guardar', '', { id: d.id }) }).querySelector('input').select(); },
  async mesa_ini_ok(d, b) { const c = b.closest('.capa'), n = parseInt(lee(c, 'ini')); if (isNaN(n)) throw new Error('Pon un número.'); cierra(c); await cambia(pide('combate_hacer', { ident: mid(), que: 'ini', fila: d.id, n })); },
  mesa_vidamax(d) { const x = filaDe(d.id); capa(campo(`Puntos de golpe de ${x.n}`, entrada('max', x.max, 'inputmode="numeric" maxlength="4"'), 'Se pone con la vida llena.'), { titulo: 'Puntos de golpe', clase: 'chica', pie: boton('mesa_vidamax_ok', 'ok', 'Guardar', '', { id: d.id }) }); },
  async mesa_vidamax_ok(d, b) { const c = b.closest('.capa'), n = parseInt(lee(c, 'max')); if (!n) throw new Error('Pon un número.'); cierra(c); await trasMesa(pide('combate_hacer', { ident: mid(), que: 'max', fila: d.id, n })); },
  // tirar en la mesa
  mesa_tira(d) { const r = tirar(d.f); S.otra = [d, 'mesa_tira']; muestra(d.f, r, /^\d*d20/.test(d.f) ? '' : aQuien(r.total, Q?.capa.isConnected ? quienEs() : null)); },
  mesa_ataca(d) {
    const t = d.v, de = filaDe(d.id), n = t.split(': ')[0], m = t.match(/([+-]\d+) a impactar(?:, (\d+d\d+(?:[+-]\d+)?|\d+))?([^·(]*)/), dm = t.match(/\d+d\d+(?:[+-]\d+)?/);
    S.otra = [d, 'mesa_ataca'];
    if (!m) { if (!dm) return aviso('Este ataque no lleva tirada.'); const cd = t.match(/salvación de (\w+) CD (\d+)/), r = tirar(dm[0]); return muestra(n, r, h`${cd && h`<p class="dano">Se salva con ${S.t.caract[cd[1]] || cd[1]} ${cd[2]} o más</p>`}${aQuien(r.total, de)}`); }
    const r = tirar('1d20' + m[1]), nat = r.xs[0];
    let f = m[2] || '0';
    const ex = m[3].match(/\+ (\d+d\d+)/);
    if (ex) f += '+' + ex[1];
    if (nat === 20) f = f.replace(/(\d+)d/g, (_, k) => 2 * k + 'd');
    const y = tirar(f);
    r.ds.push(...y.ds);
    muestra(`${de?.n ? de.n + ': ' : ''}${n}`, r, h`${y.total > 0 && h`<p class="dano"><b>${y.total}</b> de daño <small>${f}${/d/.test(f) && `: ${y.detalle}`}</small></p>`}${nat === 1 ? h`<p>Falla seguro.</p>` : aQuien(y.total, de, r.total, nat === 20)}`);
  },
  async mesa_dar(d, b) { const x = filaDe(d.id); cierra(b.closest('.capa')); suena('golpe'); await trasMesa(x.t === 'h' ? pide('partida', { ident: x.p, que: 'dano', n: +d.n }) : pide('combate_hacer', { ident: mid(), que: 'dano', fila: x.id, n: +d.n, de: d.de || '', critico: !!d.c }), false); const y = filaDe(d.id); aviso(y?.pg ? `${y.n}: ${y.pg} de ${y.max}.` : `${x.n} ha caído.`); },
  // elegir a quién se añade
  async mesa_elige() {
    const xs = S.mf ||= await pide('mesa_fichas', { ident: mid() });
    const e = capa(h`${busca('mel', 'Buscar entre todas las fichas')}<div class="tomo" id="mel"></div>`, { titulo: 'Añadir al combate', clase: 'alta', pie: h`<span class="cuenta">Toca una para añadirla</span>${boton('mesa_criatura', 'escribir', 'Inventar', 'suave')}${boton('cerrar', 'ok', 'Listo')}` });
    e.n = {};
    const p = () => { const b = normal($('.busca', e).value), ve = xs.filter(x => normal(x.n + ' ' + x.que).includes(b)); $('#mel').innerHTML = ve.slice(0, 60).map(x => fichaFila(x, 'mesa_mete').t).join('') || h`<p>No hay ninguna con ese nombre. Puedes inventarla.</p>`.t; };
    $('.busca', e).oninput = ev => { ev.stopPropagation(); p(); };
    p();
  },
  async mesa_mete(d, b) { const e = b.closest('.capa'); await cambia(pide('combate_poner', { ident: mid(), quienes: [[d.n, 1]] }), false); e.n[d.n] = (e.n[d.n] || 0) + 1; $('.cuenta', e).textContent = 'Dentro: ' + Object.entries(e.n).map(([k, v]) => v > 1 ? `${v} ${k}` : k).join(', '); $('em', b).textContent = '×' + e.n[d.n]; },
  async mesa_salen(d, b) {
    const xs = $$('.salen > div', b.closest('.capa')).filter(e => $('[name=sale]', e).checked).map(e => [$('[name=sale]', e).value, parseInt($('[name=cuantos]', e).value) || 1]);
    if (!xs.length) throw new Error('Marca al menos a uno.');
    const r = await pide('combate_poner', { ident: mid(), quienes: xs });
    cierraTodo();
    S.mt = 'combate';
    await cambia(r);
  },
  // fichas, escenas y tablas
  async mesa_ficha(d) { const f = await pide('mesa_ficha', { ident: mid(), nombre: d.n }); capa(h`${cuerpoFicha(f)}<div class="fila">${f.propia && boton('taller_editar', 'editar', 'Cambiarla', 'suave chico', { n: f.n })}${boton('taller_editar', 'copiar', 'Copiarla y cambiarla', 'suave chico', { n: f.n, copia: 1 })}${f.quien && boton('persona_apunta', 'escribir', 'Apuntar que la conocen', 'suave chico', { n: f.n, que: f.que })}${f.propia && boton('mesa_criatura_quitar', 'borrar', 'Borrar', 'suave chico', { n: f.n })}</div>`, { titulo: f.n, clase: 'alta', pie: h`<label class="cuantos">Cuántos <input name="cuantos" inputmode="numeric" maxlength="2" value="1"></label>${boton('mesa_al_combate', 'espada', 'Al combate', '', { n: f.n })}` }); },
  async mesa_al_combate(d, b) { const n = parseInt(lee(b.closest('.capa'), 'cuantos')) || 1; cierraTodo(); await cambia(pide('combate_poner', { ident: mid(), quienes: [[d.n, n]] })); },
  async mesa_escena(d) {
    const e = await pide('mesa_escena', { ident: mid(), i: +d.i }), xs = S.mg || [], j = xs.findIndex(y => y.i === e.i), sig = xs[j + 1];
    cierraTodo();
    S.mga = e.g;
    capa(h`<p class="nota">${e.g}</p><div class="lectura">${e.parrafos.map(([c, t]) => c === 'h' ? h`<h3>${t}</h3>` : c === 'l' ? h`<blockquote>${t}</blockquote>` : (m => m ? h`<p><b>${m[1]}</b> ${conDados(m[2])}</p>` : h`<p>${conDados(t)}</p>`)(t.match(/^([^.:«]{3,60}(?: \([^)]+\))?:)\s+(.*)$/)))}</div>${salen(e.salen, s => !s.quien || s.c > 1)}`, { titulo: e.t, clase: 'alta', pie: h`${boton('mesa_hecha', 'ok', e.hecha ? 'Marcar por hacer' : 'Marcar hecha', 'suave', { i: e.i })}${sig && boton('mesa_escena', 'subir', 'Siguiente', 'sig', { i: sig.i })}` });
  },
  async mesa_hecha(d) { cierraTodo(); await cambia(pide('mesa_hecha', { ident: mid(), i: +d.i }), false); },
  mesa_apuntes() { return cambia(pide('mesa_apuntes', { ident: mid(), texto: lee($('#f-apuntes'), 'apuntes') })); },
  async mesa_tabla(d) { const t = S.mtb[+d.i], r = tirar('1d' + t.dado), j = t.filas.findIndex(f => r.total >= f.de && r.total <= f.a), f = t.filas[j]; S.mr[+d.i] = j; S.otra = [d, 'mesa_tabla']; await pinta(true); if (!f) return muestra(t.titulo, r, h`<p>Ese número no sale en la tabla. Tira otra vez.</p>`); muestra(t.titulo, r, h`<p class="sale-texto">${f.t}</p>${salen(f.salen, () => true)}`); },
  async mesa_criatura_quitar(d) { if (!await pregunta(`¿Borrar a ${d.n}?`, 'La inventaste tú. No se puede deshacer.', 'Borrar', true)) return; const r = await pide('mesa_criatura_quitar', { ident: mid(), nombre: d.n }); S.mf = null; cierraTodo(); await cambia(r); },
  // todo el grupo
  mesa_descanso(d) { return pregunta(d.que === 'largo' ? 'Descanso largo' : 'Descanso corto', d.que === 'largo' ? 'Todos recuperan la vida y los espacios de conjuro.' : 'Cada uno gasta los dados de golpe que necesita para curarse.', 'Descansar').then(si => { if (!si) return; TEATRO.fiesta(d.que === 'largo' ? 'noche' : 'estrellas', '#7ff0a0'); return cambia(pide('mesa_grupo', { ident: mid(), que: d.que })); }); },
  mesa_varios() { capa(h`<div class="marcas">${S.m.grupo.map(p => marca('quien', p.nombre, true, p.id))}</div>${campo('Cuántos puntos', entrada('n', 5, 'inputmode="numeric" maxlength="3"'))}`, { titulo: 'Daño o cura a varios', clase: 'chica', pie: h`${boton('mesa_varios_ok', 'corazon', 'Curar', 'cura', { que: 'cura' })}${boton('mesa_varios_ok', 'escudo', 'Temporales', 'suave', { que: 'temp' })}${boton('mesa_varios_ok', 'espada', 'Daño', 'peligro', { que: 'dano' })}` }); },
  async mesa_varios_ok(d, b) { const e = b.closest('.capa'), n = parseInt(lee(e, 'n')) || 0; if (!n) throw new Error('Pon cuántos puntos.'); const r = await pide('mesa_grupo', { ident: mid(), que: d.que, n, quienes: $$('[name=quien]:checked', e).map(i => i.value) }); cierra(e); await cambia(r); },
  mesa_prueba() { const ps = Object.keys(S.m.grupo[0].pruebas); capa(h`<div class="dos">${campo('Qué tiran', elige('que', ps.map(p => p), S.q.mprueba || 'Percepción'))}${campo('Dificultad', entrada('cd', S.q.mcd || 13, 'inputmode="numeric" maxlength="2"'))}</div><div id="resultado"></div>`, { titulo: 'Tirada de todo el grupo', pie: boton('mesa_prueba_ok', 'dados', 'Tirar por todos') }); },
  mesa_prueba_ok(d, b) {
    const e = b.closest('.capa'), q = S.q.mprueba = lee(e, 'que'), cd = S.q.mcd = parseInt(lee(e, 'cd')) || 0;
    const xs = S.m.grupo.map(p => { const v = p.pruebas[q], r = tirar(d20(v)); return { p, r, v }; }).sort((a, z) => z.r.total - a.r.total), si = xs.filter(x => x.r.total >= cd).length;
    $('#resultado', e).innerHTML = h`${cd > 0 && h`<h3>${si} de ${xs.length} lo consiguen${si * 2 >= xs.length ? ': el grupo pasa' : ': el grupo falla'}</h3>`}<ul class="ultimas">${xs.map(x => h`<li class="${cd > 0 && (x.r.total >= cd ? 'pasa' : 'no-pasa')}"><b>${x.r.total}</b><span>${x.p.nombre}</span><small>${x.r.xs[0]} ${signo(x.v)}</small></li>`)}</ul>`.t;
  },
  mesa_subir() { return A.campana_subir({}); },
};
