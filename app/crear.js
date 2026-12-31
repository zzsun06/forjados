'use strict';
// Crear un héroe y elegir paso a paso al subir de nivel.

// ------------------------------------------------------------ crear
const RAZA0 = { raza: '', linaje: '', clase: '', nombre: '', nivel: 1, fem: false, campana: '', modo: 'dibujos' };
const caraDe = (x, w) => w.fem ? x.svgf : x.svg;
function asistente() {
  const w = S.borr.crear ||= { ...RAZA0 }, T = S.t, fans = S.r.fans;
  const r = T.razas.find(x => x.k === w.raza), c = T.clases.find(x => x.k === w.clase);
  const paso = !r ? 'raza' : r.linajes.length && !w.linaje ? 'linaje' : !c ? 'clase' : 'final';
  const donde = campo('Campaña', elige('campana', [['', 'Sin campaña'], ...S.r.campanas.map(x => [x.id, x.nombre])], w.campana, 'data-c="crear"'));
  const cab = h`${cabeza({ raza: 'Elige la raza', linaje: `Qué ${w.raza.toLowerCase()}`, clase: 'Elige la clase', final: 'Ponle nombre' }[w.modo === 'texto' ? 'x' : paso] || 'Cuéntalo tú')}<div class="fila entre">${w.modo === 'dibujos' && w.raza && boton('crear_atras', 'atras', 'Atrás', 'suave')}<div class="partido">${[['dibujos', 'Con dibujos'], ['texto', 'Escribiendo']].map(([k, t]) => h`<button type="button" data-a="crear_modo" data-v="${k}" aria-pressed="${w.modo === k ? 'true' : 'false'}">${t}</button>`)}</div>${w.modo === 'dibujos' && h`<div class="partido">${[['', 'Él'], ['1', 'Ella']].map(([k, t]) => h`<button type="button" data-a="crear_fem" data-v="${k}" aria-pressed="${!!k === w.fem ? 'true' : 'false'}">${t}</button>`)}</div>`}</div>`;
  if (w.modo === 'texto') return h`${cab}<section class="panel" id="f-crear">${campo('Cómo es', area('texto', w.texto || '', 4, 'Una elfa maga llamada Lía, muy lista, de nivel 3'))}${donde}<div class="fila">${boton('crear_texto', 'ok', 'Crear', 'grande')}</div><p class="nota">Lo que no digas lo pone la app.</p></section>`;
  const migas = h`<div class="migas">${[['raza', w.raza, r && caraDe(r, w)], ['linaje', w.linaje, w.linaje && r && caraDe(r.linajes.find(x => x.k === w.linaje), w)], ['clase', w.clase, c?.cara]].filter(x => x[1]).map(([k, t, svg]) => h`<button type="button" data-a="crear_volver" data-v="${k}">${foto(svg)}<span>${t}<small>Cambiar ${k === 'linaje' ? 'subraza' : k}</small></span></button>`)}</div>`;
  if (paso === 'final') {
    const l = r.linajes.find(x => x.k === w.linaje), cara = w.cara || caraDe(l || r, w);
    return h`${cab}${migas}<section class="estreno" style="--c:${c.color}"><div class="rayos"></div>${foto(cara, 'retrato')}${foto(c.svg, 'emblema')}</section>
    <section class="panel" id="f-crear">${campo('Nombre', entrada('nombre', w.nombre, 'maxlength="60" placeholder="Si lo dejas vacío, lo pone la app"'))}<div class="dos">${campo('Nivel', h`<div class="mas-menos"><button type="button" data-a="crear_nivel" data-n="-1" aria-label="Menos">−</button>${entrada('nivel', w.nivel, 'inputmode="numeric" maxlength="2"')}<button type="button" data-a="crear_nivel" data-n="1" aria-label="Más">+</button></div>`)}${donde}</div>${boton('crear_ok', 'ok', 'Crear personaje', 'grande ancho')}<p class="nota">Después eliges sus habilidades, sus hechizos y lo de cada nivel. Si tienes prisa, la app lo hace por ti.</p></section>`;
  }
  const xs = (paso === 'raza' ? T.razas : paso === 'linaje' ? r.linajes : T.clases).filter(x => fans || !x.extra);
  const una = x => paso === 'clase' ? h`<button type="button" class="pieza clase" style="--c:${x.color}" data-a="crear_pon" data-k="clase" data-v="${x.k}">${foto(x.cara)}<b>${w.fem ? x.fem : x.k}${x.extra && ' ★'}</b><small>${x.frase}</small></button>` : h`<button type="button" class="pieza" data-a="crear_pon" data-k="${paso}" data-v="${x.k}">${foto(caraDe(x, w))}<b>${w.fem && x.fem ? x.fem : x.k}${x.extra && ' ★'}</b></button>`;
  const of = xs.filter(x => !x.extra), ex = xs.filter(x => x.extra);
  return h`${cab}${migas}${paso === 'clase' && boton('clase_ayuda', 'ayuda', 'No sé cuál elegir', 'suave')}<div class="piezas ${paso}">${of.map(una)}<button type="button" class="pieza azar" data-a="crear_azar" data-k="${paso}">${new Html(dado('?'))}<b>Al azar</b></button></div>${ex.length > 0 && h`<h2>De fans y otros autores ★</h2><div class="piezas ${paso}">${ex.map(una)}</div>`}`;
}
function guardaCrear() { const e = $('#f-crear'), w = S.borr.crear; if (e) for (const i of $$('[name]', e)) w[i.name] = i.value; }
async function estrena(r) {
  S.borr.crear = { ...RAZA0 };
  await refresca();
  S.tab = 'hoja';
  ve('h-' + r.id);
  const p = heroe(r.id);
  aviso(`${p.nombre} ya está en tu archivador.${r.avisos?.length ? ' ' + r.avisos.join(' ') : ''}`);
  if (r.cambios?.length) S.nuevas = { id: r.id, t: `Adaptado a ${campana(p.campana)?.nombre}`, xs: r.cambios };
  if (r.desde) empiezaElegir({ ident: r.id, n: r.desde, modo: 'varios' });
}

// ------------------------------------------------------------ elegir paso a paso (subclase, subir de nivel, repasar)
let E = null;
async function empiezaElegir(d) {
  const p = await pide('elegir', { n: 0, ...d });
  if (p.fin) return acaba(p, d.ident);
  E = { ident: d.ident, capa: capa('', { titulo: p.titulo_v, clase: 'entera', color: heroe(d.ident).color, pie: ' ' }) };
  pintaPaso(p);
}
function pintaPaso(d) {
  E.d = d;
  $('header h2', E.capa).textContent = d.titulo_v;
  if (d.clave === 'nivel') return pintaNivel(d);
  E.m = new Set(d.ahora);
  E.a = [];
  E.b = '';
  const c = E.capa, k = d.clave;
  if (k === 'asi') { E.modo = d.dote ? 'dote' : 'asi'; E.dote = d.dote; E.dcar = d.dote_car; E.sube = d.ahora.slice(); }
  if (k === 'cambios') E.par = d.ahora.length ? d.ahora.slice() : [null, null];
  if (k === 'don') E.car = d.car;
  if (k === 'subclase') E.ver = d.ahora[0] || null;
  $('.cuerpo', c).innerHTML = h`${d.gana.length > 0 && d.paso === 1 && h`<div class="gana"><b>Gana solo</b>${d.gana.map(g => h`<span>${g}</span>`)}</div>`}<div class="pasito"><i style="width:${d.paso / d.total * 100}%"></i></div><h3 class="que">${d.titulo}${d.cuantos > 1 && k !== 'asi' && k !== 'cambios' && ` (elige ${d.cuantos})`}</h3><p>${d.ayuda}</p>${k !== 'asi' && k !== 'cambios' && d.opciones.length > 12 && h`<label class="buscador">${ico('buscar')}<input type="search" id="b-paso" placeholder="Buscar" autocomplete="off"></label>`}<div id="paso"></div>`.t;
  $('footer', c).innerHTML = h`${d.atras && boton('paso_atras', 'atras', 'Atrás', 'suave')}<span class="cuenta"></span>${d.solo && boton('paso_solo', 'azar', 'Elige por mí', 'suave')}${boton('paso_ok', 'ok', k === 'subclase' ? 'Elegir' : d.paso === d.total ? 'Listo' : 'Siguiente')}`.t;
  $('.cuerpo', c).scrollTop = 0;
  pintaOpciones();
}
// Lo que se gana, en tarjetas: lo que cambia de número y lo que hace cada cosa nueva
const tarjetas = xs => h`<ul class="logros">${xs.map((x, i) => h`<li class="${x.b != null ? 'num-l' : x.mejora ? 'mejora-l' : ''}" style="--i:${Math.min(i, 14)}"><i>${ico(x.i)}</i><span><b>${x.t}</b>${x.d && h`<small>${x.d}</small>`}</span>${x.b != null ? h`<em><s>${x.a}</s>${x.b}</em>` : x.mejora ? h`<em>Mejora</em>` : x.n > 0 ? h`<em>Nivel ${x.n}</em>` : x.nuevo && h`<em>Nuevo</em>`}</li>`)}</ul>`;
function pintaNivel(d) { // al empezar con más de un nivel, cada uno se abre con lo que trae
  const c = E.capa;
  $('.cuerpo', c).innerHTML = h`<div class="abre-nivel">${foto(d.svg, 'retrato')}<div class="numerazo" role="img" aria-label="Nivel ${d.n}">${d.n > 1 && h`<s>${d.n - 1}</s>`}<b>${d.n}</b></div><h3>${d.n > 1 ? `Llega al nivel ${d.n}` : 'Empieza su aventura'}</h3><p>${d.quedan ? `Esto lo ganas solo. Después eliges ${d.quedan === 1 ? 'una cosa' : `${d.quedan} cosas`}.` : 'En este nivel no hay nada que elegir, pero ganas todo esto.'}</p></div>${tarjetas(d.logros)}`.t;
  $('footer', c).innerHTML = h`${d.atras && boton('paso_atras', 'atras', 'Atrás', 'suave')}<span class="cuenta">${d.hasta > 2 && `Nivel ${d.n} de ${d.hasta}`}</span>${boton('paso_todo', 'azar', 'Elige todo por mí', 'suave')}${boton('paso_nivel', 'ok', d.quedan ? 'Elegir' : d.n < d.hasta ? 'Siguiente nivel' : 'Listo')}`.t;
  $('.cuerpo', c).scrollTop = 0;
}
function pintaOpciones() {
  const d = E.d, k = d.clave, C = S.t.caract, b = normal(E.b);
  const fila = (o, si, a = 'paso_marca', extra = '') => h`<button type="button" class="op ${si && 'elegida'} ${o.n != null && 'e' + o.n}" data-a="${a}" data-v="${o.v}" ${new Html(extra)} aria-pressed="${si ? 'true' : 'false'}">${o.n != null ? h`<b class="gema">${o.n || '•'}</b>` : h`<i class="tic"></i>`}<span><b>${o.t}</b><small>${o.d}</small></span></button>`;
  let x;
  if (k === 'subclase') {
    const s = d.opciones.find(o => o.v === E.ver), xs = d.opciones.filter(o => normal(`${o.t} ${o.en} ${o.tema} ${o.libro} ${o.rasgos.map(r => r[1])}`).includes(b));
    const aside = s && h`<aside style="grid-row-end:span ${xs.length}">${subDetalle(s)}${s.delibro && h`<div class="fila centro">${boton('sub_nueva', 'escribir', s.propia ? 'Cambiar lo que escribiste' : 'Escribir sus rasgos', 'suave chico', { clase: heroe(E.ident).clave, v: s.v })}</div>`}</aside>`; // en el móvil sale debajo de la que se toca
    const lleva = s && s.svg.startsWith('img/') && d.cara.startsWith('img/');
    x = h`<div class="previa">${foto(lleva ? `${d.cara}|${s.svg}` : d.cara, 'retrato')}<div><b>${s ? s.t : 'Toca una subclase'}</b><small>${s ? 'Así quedará tu personaje' : 'Verás aquí cómo queda tu personaje'}</small>${s && !lleva && medalla(s.svg)}</div></div><div class="elige-sub">${xs.map(o => [subCarta(o, 'paso_sub', o.v === E.ver), o.v === E.ver && aside])}</div>${!b && h`<div class="fila centro">${boton('sub_nueva', 'crear', 'Inventar una subclase', 'suave', { clase: heroe(E.ident).clave })}</div>`}`;
  } else if (k === 'asi') {
    const v = Object.keys(C).map(c => [c, E.sube.filter(y => y === c).length]), dt = d.dotes.find(o => o.v === E.dote);
    x = h`<div class="partido ancho">${[['asi', 'Subir características'], ['dote', 'Coger una dote']].map(([m, t]) => h`<button type="button" data-a="asi_modo" data-v="${m}" aria-pressed="${E.modo === m ? 'true' : 'false'}">${t}</button>`)}</div>${E.modo === 'asi' ? h`<p class="puntos-quedan">Te ${2 - E.sube.length === 1 ? 'queda' : 'quedan'} <b>${2 - E.sube.length}</b> ${2 - E.sube.length === 1 ? 'punto' : 'puntos'}</p><div class="sube6">${v.map(([c, n]) => h`<div class="${n > 0 && 'sube'}"><small>${C[c]}</small><b>${d.valores[c] + n}</b><div><button type="button" data-a="asi" data-v="${c}" data-n="-1" ${!n && new Html('disabled')} aria-label="Quitar a ${C[c]}">−</button><button type="button" data-a="asi" data-v="${c}" data-n="1" ${(E.sube.length > 1 || d.valores[c] + n >= 20) && new Html('disabled')} aria-label="Sumar a ${C[c]}">+</button></div></div>`)}</div>` : h`${dt?.sube.length > 0 && h`<div class="fila"><span>Sube</span>${fichasSub(dt.sube)}</div>`}<div class="ops">${d.dotes.map(o => fila(o, o.v === E.dote, 'asi_dote'))}</div>`}`;
  } else if (k === 'cambios') {
    x = h`<p class="trueque">${E.par[0] && E.par[1] ? `Olvida ${E.par[0]} y aprende ${E.par[1]}.` : 'Toca uno en cada lista, o sigue sin cambiar nada.'}</p>${(E.par[0] || E.par[1]) && boton('trueque_no', 'cerrar', 'No cambiar ninguno', 'suave chico')}<div class="dos-listas"><div><h4>Olvida</h4><div class="ops">${d.viejos.map(o => fila(o, o.v === E.par[0], 'trueque', 'data-i="0"'))}</div></div><div><h4>Aprende</h4><div class="ops">${d.opciones.map(o => fila(o, o.v === E.par[1], 'trueque', 'data-i="1"'))}</div></div></div>`;
  } else x = h`${k === 'don' && h`<div class="fila"><span>+1 a</span>${elige('don_car', Object.entries(C), E.car, 'data-c="don"')}</div>`}<div class="ops">${d.opciones.filter(o => normal(`${o.t} ${o.d}`).includes(b)).map(o => fila(o, E.m.has(o.v)))}</div>`;
  const cu = $('.cuerpo', E.capa), y = cu.scrollTop;
  $('#paso').innerHTML = val(x);
  cu.scrollTop = y;
  $('.cuenta', E.capa).textContent = ['asi', 'cambios', 'subclase'].includes(k) ? (d.total > 1 ? `${d.paso} de ${d.total}` : '') : `${E.m.size} de ${d.cuantos}`;
}
const fichasSub = cs => h`<div class="fichas suelta">${cs.map(c => h`<button type="button" data-a="dote_car" data-v="${c}" aria-pressed="${c === (cs.includes(E.dcar) ? E.dcar : E.dcar = E.d.prior.find(p => cs.includes(p))) ? 'true' : 'false'}">+1 ${S.t.caract[c]}</button>`)}</div>`;
function recoge() {
  const d = E.d, k = d.clave, igual = (a, b) => a.length === b.length && a.slice().sort().join('|') === b.slice().sort().join('|');
  if (k === 'subclase') { if (!E.ver) throw new Error('Toca una subclase. Esta la decides tú: la app no la pone sola.'); return { subclase: [E.ver] }; }
  if (k === 'asi') {
    if (E.modo === 'dote') { if (!E.dote) throw new Error('Toca una dote de la lista.'); const s = d.dotes.find(o => o.v === E.dote).sube; return { asi: null, dote: E.dote, dote_car: s.includes(E.dcar) ? E.dcar : s[0] || null }; }
    if (E.sube.length < 2 && Object.entries(d.valores).some(([c, v]) => v + E.sube.filter(y => y === c).length < 20)) throw new Error('Te quedan puntos por repartir.');
    return { asi: igual(E.sube, d.rec) ? null : E.sube, dote: null, dote_car: null };
  }
  if (k === 'cambios') {
    const [a, z] = E.par;
    if (!a !== !z) throw new Error('Elige uno en cada lista, o quita el cambio.');
    if (a && !!d.viejos.find(o => o.v === a).n !== !!d.opciones.find(o => o.v === z).n) throw new Error('Un truco solo se cambia por otro truco, y un conjuro por otro conjuro.');
    return { cambios: a ? [[a, z]] : [] };
  }
  const m = [...E.m];
  if (m.length !== d.cuantos) throw new Error(`Marca ${d.cuantos}. Ahora hay ${m.length}.`);
  return k === 'don' ? { don: igual(m, d.rec) ? null : m[0], don_car: E.car } : { [k]: igual(m, d.rec) ? null : m };
}
async function sigue(r) {
  if (!r.fin) return pintaPaso(r);
  const id = E.ident;
  cierra(E.capa);
  E = null;
  await acaba(r, id);
}
async function acaba(r, id) {
  await refresca();
  if (r.cambios.length) S.nuevas = { id, t: r.titulo, xs: r.cambios };
  await pinta(true);
  if (r.sube || r.sub) fiesta(r, heroe(id)); else aviso(r.titulo + '.');
}
function fiesta(r, { color, clase }) {
  suena('nivel');
  const e = capa(h`<div class="fiesta">${fondo(clase)}<div class="haces"></div>${Array.from({ length: 22 }, (_, i) => h`<i style="--a:${i * 360 / 22}deg;--d:${(i % 5) * 60}ms"></i>`)}<div class="rayos"></div>${foto(r.svg, 'retrato')}${r.nivel && h`<div class="numerazo" role="img" aria-label="Nivel ${r.nivel}">${r.sube && r.nivel > 1 && h`<s>${r.nivel - 1}</s>`}<b>${r.nivel}</b></div>`}<h2>${r.titulo}</h2>${r.tramos?.length ? (r.tramos.length === 1 ? tarjetas(r.tramos[0].xs) : r.tramos.map(t => h`<details class="tramo" ${r.tramos.length < 5 && new Html('open')}><summary>Nivel ${t.n}</summary>${tarjetas(t.xs)}</details>`)) : h`<ul>${r.cambios.slice(0, 7).map((c, i) => h`<li style="--i:${i}">${c}</li>`)}</ul>`}</div>`, { titulo: r.titulo, clase: 'fiestaza', color, pie: boton('cerrar', '', 'Seguir', 'grande ancho') });
  $('.bt', e).focus({ preventScroll: true });
}

const A_CREAR = {
  // crear
  crear_modo(d) { guardaCrear(); S.borr.crear.modo = d.v; pinta(true); }, crear_fem(d) { return A.crear_cara({ fem: !!d.v }); },
  async crear_cara(x) { guardaCrear(); const w = Object.assign(S.borr.crear, x), { raza, linaje, clase, fem } = w; w.cara = raza && clase ? await pide('cara', { raza, linaje: linaje || null, clase, fem }) : ''; await pinta(true); },
  async crear_pon(d) { Object.assign(S.borr.crear, d.k === 'raza' ? { raza: d.v, linaje: '' } : { [d.k]: d.v }); await A.crear_cara(); scrollTo(0, 0); },
  crear_volver(d) { guardaCrear(); Object.assign(S.borr.crear, d.v === 'raza' ? { raza: '', linaje: '' } : { [d.v]: '' }); pinta(); },
  crear_atras() { const w = S.borr.crear, k = ['clase', 'linaje', 'raza'].find(x => w[x]); if (k) A.crear_volver({ v: k }); scrollTo(0, 0); },
  crear_azar(d) { const xs = $$(`[data-a=crear_pon][data-k=${d.k}]`); return A.crear_pon(xs[Math.floor(Math.random() * xs.length)].dataset); },
  crear_nivel(d) { guardaCrear(); const i = $('#f-crear [name=nivel]'); i.value = Math.max(1, Math.min(20, (parseInt(i.value) || 1) + +d.n)); S.borr.crear.nivel = i.value; },
  async crear_ok() { guardaCrear(); const { raza, linaje, clase, nombre, nivel, fem, campana } = S.borr.crear; await estrena(await pide('crear_con', { datos: { raza, linaje: linaje || null, clase, nombre, nivel: parseInt(nivel) || 1, fem }, campana: campana || null })); },
  async crear_texto() { guardaCrear(); await estrena(await pide('crear', { texto: S.borr.crear.texto || '', campana: S.borr.crear.campana || null })); },
  // elegir
  paso_marca(d) { const m = E.m, v = d.v, c = E.d.cuantos; if (m.has(v)) { if (c > 1) { m.delete(v); E.a = E.a.filter(x => x !== v); } } else { if (m.size >= c) { const q = [...m].reverse().find(x => !E.a.includes(x)) ?? [...m][0]; m.delete(q); E.a = E.a.filter(x => x !== q); } m.add(v); E.a.push(v); } pintaOpciones(); },
  paso_sub(d) { E.ver = d.v; pintaOpciones(); if (innerWidth < 700) $('.elige-sub .elegida')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  asi_modo(d) { E.modo = d.v; pintaOpciones(); }, asi_dote(d) { E.dote = d.v; pintaOpciones(); }, dote_car(d) { E.dcar = d.v; pintaOpciones(); },
  asi(d) { if (+d.n > 0) E.sube.push(d.v); else E.sube.splice(E.sube.indexOf(d.v), 1); pintaOpciones(); },
  trueque(d) { E.par[+d.i] = d.v; pintaOpciones(); }, trueque_no() { E.par = [null, null]; pintaOpciones(); },
  async paso_ok() { await sigue(await pide('elegido', { clave: E.d.clave, datos: recoge() })); }, async paso_nivel() { await sigue(await pide('elegido', { clave: 'nivel', datos: {} })); }, async paso_todo() { await sigue(await pide('elegir_solo', { todo: true })); }, async paso_solo() { await sigue(await pide('elegir_solo')); }, async paso_atras() { pintaPaso(await pide('elegir_atras')); },
};
