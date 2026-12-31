'use strict';
// El diario de la campaña y el taller donde se inventan criaturas y objetos.
// Las piezas básicas están en piezas.js (h, boton, capa, pide...).
const DI = [['sesiones', 'Sesiones'], ['misiones', 'Misiones'], ['personas', 'Personas'], ['botin', 'Botín'], ['apuntes', 'Apuntes']];
const TRATO = { amigo: 'De su lado', neutral: 'Neutral', enemigo: 'En contra', muerto: 'Ya no vive' };
const MESES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
const hoy = () => { const f = new Date(); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; };
const fechita = f => { const [, m, d] = (f || '').split('-'); return d ? `${+d} ${MESES[m - 1]}` : ''; };
const deDiario = (que, id) => S.d[que].find(x => x.id === id);
const aCobre = t => Math.round(parseFloat(String(t).replace(',', '.')) * 100);
const enNumero = cp => cp == null ? '' : String(cp / 100).replace('.', ',');
const apunta = (que, d, oid) => pide('diario_poner', { ident: mid(), que, d, oid: oid || null });

MV.diario = async x => {
  const d = S.d = await pide('diario', { ident: x.id }), t = S.di ||= 'sesiones';
  return h`<div class="fichas" role="group">${DI.map(([k, y]) => h`<button type="button" data-a="di" data-v="${k}" aria-pressed="${k === t ? 'true' : 'false'}">${y}</button>`)}</div>${DV[t](d)}
  ${DI.some(([k]) => k !== 'apuntes' && d[k].length) && h`<div class="fila centro">${boton('diario_fichero', 'fichero', 'Guardar el diario en un fichero', 'suave')}</div>`}`;
};
const DV = {
  sesiones(d) {
    const u = d.sesiones[0], es = u?.f === hoy();
    return h`<div class="fila entre"><p>Qué pasó cada día que jugáis. Los combates se apuntan solos.</p>${es ? boton('sesion', 'escribir', 'Seguir la de hoy', '', { id: u.id }) : boton('sesion_nueva', 'crear', 'Empezar sesión')}</div>
    ${d.sesiones.length ? h`<div class="tomo">${d.sesiones.map(s => h`<button type="button" class="hoja-libro e3" data-a="sesion" data-id="${s.id}"><b class="gema">${s.n}</b><span><b>${s.t || `Sesión ${s.n}`}</b><small>${s.x || s.log || 'Todavía sin escribir'}</small></span><em>${fechita(s.f)}</em></button>`)}</div>` : vacio('El diario está en blanco', 'Empieza una sesión cuando os sentéis a jugar y ve apuntando.')}`;
  },
  misiones(d) {
    const fila = m => h`<div class="escena-f mision ${m.est !== 'a' && 'hecha'}"><button type="button" class="tic-b" data-a="mision_hecha" data-id="${m.id}" aria-pressed="${m.est === 'h' ? 'true' : 'false'}" aria-label="Hecha"></button><button type="button" data-a="mision" data-id="${m.id}"><b>${m.t}</b>${(m.de || m.premio) && h`<small>${m.de && `De ${m.de}`}${m.de && m.premio && '. '}${m.premio && `Premio: ${m.premio}`}</small>`}</button></div>`;
    const g = [['a', 'En marcha'], ['h', 'Hechas'], ['f', 'Fallidas']].map(([k, t]) => [t, d.misiones.filter(m => m.est === k)]).filter(y => y[1].length);
    return h`<div class="fila entre"><p>Lo que el grupo tiene pendiente.</p>${boton('mision', 'crear', 'Nueva misión')}</div>${g.length ? g.map(([t, xs]) => h`<section class="panel"><h2>${t}</h2><div>${xs.map(fila)}</div></section>`) : vacio('Ninguna misión', 'Apunta los encargos, quién los dio y qué prometió.')}`;
  },
  personas(d) {
    const b = normal(S.q.dper || ''), xs = d.personas.filter(p => normal(`${p.n} ${p.que} ${p.donde}`).includes(b));
    return h`<div class="fila entre"><p>A quién ha conocido el grupo y cómo se llevan.</p><div class="fila">${d.conocidos.length > 0 && boton('persona_elige', 'buscar', 'De tu campaña')}${boton('persona', 'crear', 'Otra', d.conocidos.length ? 'suave' : '')}</div></div>${d.personas.length > 8 && busca('dper', 'Nombre, oficio o lugar')}
    ${xs.length ? h`<div class="tomo">${xs.map(p => h`<button type="button" class="hoja-libro tr-${p.trato}" data-a="persona" data-id="${p.id}"><b class="gema">${ico('heroes')}</b><span><b>${p.n}</b><small>${[p.que, p.donde, p.x].filter(Boolean).join('. ')}</small></span><em>${TRATO[p.trato]}</em></button>`)}</div>` : !d.personas.length && vacio('Todavía no conocen a nadie', d.conocidos.length ? 'Tu campaña trae a sus personas: elígelas de la lista según vayan saliendo.' : 'Apunta a quien les ayude, les venda algo o les quiera mal.')}`;
  },
  botin(d) {
    const quien = b => (b.dado || []).map(([a, n]) => n > 1 ? `${a} (${n})` : a).join(', ');
    const fila = b => h`<button type="button" class="hoja-libro ${b.cant <= 0 && 'caro'} ${b.mon ? 'e3' : 'e7'}" data-a="botin_ver" data-id="${b.id}">${b.mon ? h`<b class="gema">¤</b>` : gemaCosa(b.n, ico('objetos'))}<span><b>${(b.mon || b.cant > 1) && b.cant > 0 && `${b.cant.toLocaleString('es')} `}${b.n}</b><small>${[quien(b) && `Lo tiene: ${quien(b)}`, b.hace].filter(Boolean).join('. ')}</small></span><em>${b.cant > 0 ? 'Dar' : 'Repartido'}</em></button>`;
    return h`<section class="panel" id="f-botin">${campo('¿Qué han encontrado?', area('botin', '', 2, `300 ${d.moneda}, espada larga +1, 2 pociones de curación`), 'Separa las cosas con comas.')}<div class="fila">${boton('botin_ok', 'ok', 'Apuntar')}</div></section>${d.botin.length ? h`<div class="tomo">${d.botin.filter(b => b.cant > 0).map(fila)}${d.botin.filter(b => b.cant <= 0).map(fila)}</div>` : h`<p class="nota centrada">Cuando lo apuntes podrás dárselo a uno o repartir las monedas entre todos.</p>`}`;
  },
  apuntes(d) { return h`<section class="panel" id="f-apuntes"><h2>Apuntes sueltos</h2>${area('apuntes', d.apuntes, 10, 'Ideas, secretos, lo que viene después…')}${boton('mesa_apuntes', 'ok', 'Guardar')}</section><p class="nota centrada">El diario es solo tuyo: cuando pasas un personaje a un jugador, no va dentro.</p>`; },
};

// Una capa que se guarda sola mientras se escribe
function seGuarda(e, que, id, ks) {
  let t, sucio = false, va = Promise.resolve();
  const n = $('.cuenta', e), pon = () => {
    clearTimeout(t);
    if (!sucio) return va;
    sucio = false;
    const d = Object.fromEntries(ks.map(k => [k, lee(e, k)]));
    Object.assign(deDiario(que, id) || {}, d); // si se vuelve a abrir enseguida, que salga lo último
    return va = va.then(() => apunta(que, d, id)).then(() => { if (!sucio) n.textContent = 'Guardado'; }, x => { sucio = true; aviso(x.message, true); });
  };
  const cambio = () => { sucio = true; n.textContent = 'Escribiendo…'; clearTimeout(t); t = setTimeout(pon, 700); };
  for (const ev of ['input', 'change']) e.addEventListener(ev, cambio);
  const alSalir = () => { if (document.hidden) pon(); };
  document.addEventListener('visibilitychange', alSalir);
  e.olvida = () => { clearTimeout(t); sucio = false; e.alCerrar = null; document.removeEventListener('visibilitychange', alSalir); return va; }; // al borrarlo: que no se guarde después
  e.alCerrar = async () => { document.removeEventListener('visibilitychange', alSalir); await pon(); await cambia(null, false); };
}

// ------------------------------------------------------------ inventar una criatura
const CR = ['n', 'ca', 'pg', 'vel', 'at', 't', 'que'];
async function taller(f = null, copia = false) {
  const I = S.ci = await pide('criatura_ideas', { ident: mid() }), q = (f?.que || '').split(',')[0], jefe = /jefe/i.test(f?.que || '');
  const vd0 = f?.vd || I.para[1]?.[1] || '1', C = Object.entries(S.t.caract);
  const e = capa(h`<section class="panel hondo-p"><h3>${f ? 'Si quieres, que la app la rehaga' : 'Elige y la app hace el resto'}</h3>
    <div class="dos">${campo('Qué es', elige('tipo', I.tipos, I.tipos.includes(q) ? q : 'Bestia'))}${campo('Cómo pelea', elige('estilo', Object.entries(I.estilos).map(([k, t]) => [k, `${k}: ${t[0].toLowerCase()}${t.slice(1)}`]), jefe ? 'Jefe' : 'Equilibrado'))}${campo('Elemento', elige('elemento', [['', 'El suyo'], ...I.elementos.map(x => [x, x[0].toUpperCase() + x.slice(1)])]))}${campo('Desafío', elige('vd', I.vds, vd0))}</div>
    ${I.para.length > 0 && h`<p class="nota">Una sola contra tu grupo:</p><div class="fichas suelta">${I.para.map(([t, v]) => h`<button type="button" data-a="taller_vd" data-v="${v}" aria-pressed="false">${t}: desafío ${v}</button>`)}</div>`}${f && boton('taller_rehace', 'azar', 'Rehacer sus números', 'suave')}</section>
    <div class="con-boton">${campo('Nombre', entrada('n', copia ? `${f.n} (otra)` : f?.n, 'maxlength="80"'))}${boton('taller_nombre', 'azar', 'Otro nombre', 'suave')}</div>
    <div class="dos">${campo('Armadura (CA)', entrada('ca', f?.ca, 'inputmode="numeric" maxlength="2"'))}${campo('Puntos de golpe', entrada('pg', f?.pg, 'inputmode="numeric" maxlength="4"'))}${campo('Se mueve', entrada('vel', f?.vel, 'maxlength="60"'))}</div>
    <div class="campo"><span>Características</span><div class="seis-campos">${C.map(([k, t]) => h`<label><small>${t}</small><input name="c-${k}" inputmode="numeric" maxlength="2" value="${f?.car?.find(y => y[0] === k)?.[2] ?? 10}"></label>`)}</div></div>
    ${campo('Ataques', area('at', f?.at?.map(([a, b, d, t]) => `${a} ${signo(b)} ${d} ${t}`.trim()).join('\n'), 3, 'Garra +5 1d8+3 cortante'), 'Uno en cada línea: nombre, bono y daño.')}
    ${campo('Qué más hace', area('t', f?.t, 7, 'Aliento de hielo. CON CD 13, 4d6 de frío'))}${campo('Cómo la describes', entrada('que', f?.que, 'maxlength="90"'))}`, { titulo: f && !copia ? 'Cambiar criatura' : 'Inventar una criatura', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('mesa_criatura_ok', 'ok', 'Guardar')}` });
  e.f = copia ? null : f;
  e.toca = new Set(f ? [...CR, 'car'] : []);
  const marca2 = () => $$('[data-a=taller_vd]', e).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === lee(e, 'vd') ? 'true' : 'false'));
  e.rellena = async nombre => {
    marca2();
    const d = await pide('criatura_sola', { vd: lee(e, 'vd'), tipo: lee(e, 'tipo'), estilo: lee(e, 'estilo'), elemento: lee(e, 'elemento'), nombre: !!nombre });
    for (const k of CR) if (d[k] != null && !e.toca.has(k)) $(`[name=${k}]`, e).value = d[k];
    if (!e.toca.has('car')) for (const k in d.car) $(`[name=c-${k}]`, e).value = d.car[k];
  };
  e.addEventListener('input', ev => { const n = ev.target.name; if (CR.includes(n)) e.toca.add(n); else if (n?.startsWith('c-')) e.toca.add('car'); });
  e.addEventListener('change', ev => { if (['tipo', 'estilo', 'elemento', 'vd'].includes(ev.target.name)) e.rellena(['tipo', 'estilo'].includes(ev.target.name)).catch(x => aviso(x.message, true)); });
  if (!f) await e.rellena(true); else marca2();
}

// ------------------------------------------------------------ inventar un objeto
const OBJ_CLASES = ['Arma', 'Armadura', 'Escudo', 'Anillo', 'Capa', 'Botas', 'Amuleto', 'Cinturón', 'Varita', 'Poción'], RAREZA = ['común', 'infrecuente', 'raro', 'muy raro', 'legendario'];
const todosObjetos = () => [...S.r.mios || [], ...S.t.objetos];
const mioDe = id => S.r.mios.find(o => o.m === id);
function tallerObjeto(o) {
  const danos = S.t.danos.filter(d => !['contundente', 'cortante', 'perforante'].includes(d));
  const e = capa(h`${!o && h`<section class="panel hondo-p"><h3>Que lo invente la app</h3><div class="dos">${campo('Qué es', elige('clase', OBJ_CLASES))}${campo('Rareza', elige('rar', RAREZA, 'raro'))}${campo('Elemento', elige('elem', [['', 'El que salga'], ...danos.map(x => [x, x[0].toUpperCase() + x.slice(1)])]))}</div>${boton('taller_objeto', 'azar', 'Inventar uno')}</section>`}
    ${campo('Nombre', entrada('nombre', o?.k, 'maxlength="80"'))}${campo('Qué hace', area('texto', o?.texto, 3, '+1 a la CA, Fuerza 19, ventaja en Sigilo, 1d6 de fuego, lanza Volar…'), 'La app entiende estas cosas y las suma a la hoja.')}
    <div class="dos">${campo('Es', elige('tipo', [['', 'Lo que diga la app'], 'objeto', 'arma', 'armadura', 'escudo', 'consumible'], o?.tipo))}${campo('Funciona como', elige('arma', [['', 'Lo que diga la app'], ...S.t.armas, ...S.t.armaduras], o?.arma))}${campo('Rareza', elige('rareza', [['', 'Sin rareza'], ...RAREZA], o?.r))}${campo('Precio', entrada('precio', enNumero(o?.cp), 'inputmode="decimal" maxlength="9"'))}</div>${marca('sint', 'Hay que sintonizarlo', o?.s)}<p class="vista">Escribe el nombre y verás cómo queda.</p>`, { titulo: o ? 'Cambiar objeto' : 'Inventar un objeto', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('mio_ok', 'ok', 'Guardar')}` });
  e.o = o;
  e.lee = () => pide('objeto_leer', { nombre: lee(e, 'nombre'), texto: lee(e, 'texto'), tipo: lee(e, 'tipo') || null, arma: lee(e, 'arma') || null, sint: $('[name=sint]', e).checked });
  e.mira = async () => { if (!lee(e, 'nombre').trim()) return; const r = await e.lee(); $('.vista', e).textContent = 'En la hoja: ' + r.linea; };
  vigila(e, e.mira);
  if (o) e.mira();
}
function verMio(o) {
  capa(h`${retratoCosa(o.k)}<p class="cuento">${o.t || 'Un objeto corriente.'}</p><p class="nota">${[o.r && `Rareza: ${o.r}`, o.s && 'Hay que sintonizarlo', o.cp != null && `Vale ${enNumero(o.cp)}`].filter(Boolean).join('. ')}</p>${o.venta.length > 0 && h`<h3>A la venta</h3>${o.venta.map(v => h`<div class="fila entre"><span><b>${v.t}</b>, en ${v.n}, a ${enNumero(v.cp)}${v.quedan != null && ` (${v.quedan === 1 ? 'queda 1' : `quedan ${v.quedan}`})`}</span>${boton('venta_quita', 'borrar', 'Quitar', 'suave chico', { c: v.c, pu: v.pu })}</div>`)}`}
    <div class="opciones">${S.r.personajes.length > 0 && opcion('mio_dar', 'heroes', 'Dárselo a un héroe', 'Va a su mochila', { m: o.m })}${S.r.campanas.length > 0 && opcion('venta', 'llevar', 'Ponerlo a la venta', 'En una tienda de tu campaña', { m: o.m })}${opcion('carta_objeto', 'copiar', 'Hacer su carta', 'Una imagen para mandar o imprimir', { m: o.m })}${opcion('mio_editar', 'editar', 'Cambiarlo', '', { m: o.m })}${opcion('mio_borrar', 'borrar', 'Borrarlo', 'Quien ya lo tenga lo conserva', { m: o.m }, 'rojo')}</div>`, { titulo: o.k });
}
async function formVenta(c, m) {
  const y = await pide('mesa_tiendas', { ident: c }), o = m && mioDe(m), mios = S.r.mios;
  const e = capa(h`${!enMesa() && S.r.campanas.length > 1 && campo('Campaña', elige('campana', S.r.campanas.map(x => [x.id, x.nombre]), c))}${o ? h`<p><b>${o.k}</b></p>` : h`${mios.length > 0 && campo('Uno de tus objetos', elige('mio', [['', 'Otra cosa, la escribo abajo'], ...mios.map(x => [x.m, x.k])]))}${campo(mios.length ? 'U otra cosa' : 'Qué se vende', entrada('texto', '', 'maxlength="120" placeholder="Poción de curación"'))}`}
    <div class="dos">${y.tiendas.length > 0 && campo('En qué tienda', elige('tienda', y.tiendas.map(t => t.t)))}${campo(y.tiendas.length ? 'O en una nueva' : 'Nombre de la tienda', entrada('nueva', '', 'maxlength="60" placeholder="El Yunque Alegre"'))}${campo(`Precio (${y.moneda})`, entrada('precio', enNumero(o?.cp), 'inputmode="decimal" maxlength="9"'))}${campo('Cuántos hay', entrada('quedan', '', 'inputmode="numeric" maxlength="3" placeholder="Los que quieran"'))}</div>`, { titulo: 'Poner a la venta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('venta_ok', 'ok', 'Ponerlo a la venta')}` });
  Object.assign(e, { m, c });
  const s = $('[name=mio]', e), k = $('[name=campana]', e);
  if (s) s.onchange = () => { const x = mioDe(s.value); if (x?.cp != null) $('[name=precio]', e).value = enNumero(x.cp); };
  if (k) k.onchange = () => { cierra(e); formVenta(k.value, m); };
}

// ------------------------------------------------------------ ideas al momento: enemigos, trampas, acertijos, gente, tabernas y tesoros
const GD = [['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil'], ['mortal', 'Muy peligroso']];
const GT = [['suelto', 'Lo que llevan encima'], ['guarida', 'El tesoro final']];
const GR = [['molesta', 'Molesta'], ['peligrosa', 'Peligrosa'], ['mortal', 'Mortal']], GA = [['acertijo', 'De contestar'], ['prueba', 'De tocar cosas']];
const GO = [['', 'Cualquiera'], ['1', 'De tu campaña']];
const dato = (t, x) => h`<p><b>${t}</b> ${x}.</p>`;
const ideaDe = {
  encuentro: g => h`<h3>${g.banda}</h3><ul class="puntos">${g.quienes.map(([n, c, vd]) => h`<li><b>${c} × ${n}</b>, desafío ${vd}</li>`)}</ul>${dato('Dónde:', g.sitio)}${dato('Se complica:', g.lio)}<p class="nota">${g.dificultad.px} PX. ${g.dificultad.texto}${!g.justo && ' No hay enemigos para llegar a lo que pides: es lo más cerca que se queda.'}${!g.grupo && ` Como aún no hay héroes, está pensado para cuatro de nivel ${g.nivel}.`}</p>`,
  persona: g => h`<h3>${g.n}</h3>${dato('Quién es:', `${g.raza}, ${g.oficio}`)}${dato('Cómo es:', g.aspecto)}${dato('Al hablar:', g.trato)}${dato('Quiere:', g.quiere)}${dato('Su secreto:', g.secreto)}`,
  taberna: g => h`<h3>${g.n}</h3>${dato('El sitio:', g.ambiente)}${dato('Atiende:', g.dueno)}${dato('Al hablar:', g.trato)}${dato('Para comer:', `${g.plato}, con ${g.bebida}`)}${dato('Esta noche:', g.pasa)}${g.rumores.map(r => dato('Se dice que…', r))}`,
  tesoro: g => h`<ul class="puntos"><li><b>${g.monedas.map(([n, k]) => `${n.toLocaleString('es')} ${k}`).join(' y ')}</b></li>${g.adornos.map(a => h`<li>${a.n}, vale ${a.vale.toLocaleString('es')} ${g.moneda}</li>`)}${g.objetos.map(o => h`<li><b>${o.n}</b>, ${o.r}</li>`)}</ul>`,
};
Object.assign(ideaDe, {
  trampa: g => h`<h3>${g.n}</h3>${dato('Dónde:', g.donde)}${dato(`Se nota (Percepción ${g.cd}):`, g.pista)}${dato('Salta cuando:', g.salta)}${dato(`Salvación de ${g.salva} ${g.cd}:`, h`${g.dano && h`${conDados(g.dano)} de daño ${g.tipo}. `}${g.pasa}`)}${dato(`Se desarma (${g.cd}):`, g.quita)}`,
  acertijo: g => h`${g.n && h`<h3>${g.n}</h3>`}<blockquote>${g.t}</blockquote><details><summary>Pistas</summary><ul class="puntos">${g.pistas.map(p => h`<li>${p}.</li>`)}</ul><p class="nota">Dales una a quien saque ${g.cd} o más en Investigación o en una prueba de Inteligencia.</p></details><details><summary>Solución</summary><p><b>${g.sol}.</b></p><p class="nota">Si fallan y quieres que duela: ${conDados(g.dano)} de daño psíquico.</p></details>`,
});
const GUARDA = { trampa: ['escribir', 'A tus apuntes'], acertijo: ['escribir', 'A tus apuntes'], encuentro: ['espada', 'Al combate'], persona: ['heroes', 'Al diario'], taberna: ['escribir', 'A tus apuntes'], tesoro: ['objetos', 'Al botín'] };
MV.ideas = x => {
  const panel = (k, icono, t, nota, extra = '', mas = '') => { const g = S.gen[k]; return h`<section class="panel idea"><h2>${t}</h2>${extra}${g ? h`<div class="sale-idea">${ideaDe[k](g)}</div>` : h`<p>${nota}</p>`}<div class="fila">${boton('idea', g ? 'azar' : icono, g ? 'Otra vez' : 'Sacar', g ? 'suave' : '', { k })}${g && (g.ya ? h`<span class="nota">Guardado</span>` : boton('idea_guarda', GUARDA[k][0], GUARDA[k][1], '', { k }))}${g && mas}</div></section>`; };
  return h`<p>Para cuando el grupo hace algo que no esperabas. Nada se guarda hasta que tú lo digas.</p><div class="columnas">${panel('encuentro', 'espada', 'Un combate', x.grupo.length ? 'Enemigos a la medida de tu grupo.' : 'Mete héroes en la campaña y saldrá a su medida.', h`${fichas('gdif', GD, S.q.gdif || 'normal')}${x.hay.fichas > 0 && fichas('gde', GO, S.q.gde || '')}`)}${panel('trampa', 'rayo', 'Una trampa', `Con sus números para nivel ${x.grupo.length ? Math.round(x.grupo.reduce((a, p) => a + p.nivel, 0) / x.grupo.length) : x.nivel || 1}.`, fichas('gtra', GR, S.q.gtra || 'peligrosa'), x.grupo.length > 0 && boton('trampa_tira', 'dados', 'Que se salve el grupo', 'suave'))}${panel('acertijo', 'ayuda', 'Un acertijo', 'Con sus pistas y su solución.', fichas('gace', GA, S.q.gace || 'acertijo'))}${panel('persona', 'heroes', 'Alguien con quien hablar', 'Nombre, oficio, qué quiere y qué esconde.')}${panel('taberna', 'fuego', 'Una taberna', 'Con su gente, su comida y sus rumores.')}${panel('tesoro', 'objetos', 'Un tesoro', 'Monedas y objetos según el nivel del grupo.', fichas('gtes', GT, S.q.gtes || 'suelto'))}</div>`;
};

const alApunte = t => pide('mesa_apuntes', { ident: mid(), texto: [S.m.apuntes, t].filter(Boolean).join('\n\n') });
const AC = {
  trampa_tira() { const g = S.gen.trampa; S.q.mprueba = 'Salvación de ' + g.salva; S.q.mcd = g.cd; return AM.mesa_prueba(); },
  // ideas
  async idea(d) { S.gen[d.k] = await pide('generar', { ident: mid(), que: d.k, dificultad: S.q.gdif || 'normal', clase: { trampa: S.q.gtra || 'peligrosa', acertijo: S.q.gace || 'acertijo' }[d.k] || S.q.gtes || 'suelto', no: (d.k === 'acertijo' && !S.gen[d.k]?.n ? S.gen[d.k]?.t : S.gen[d.k]?.n) || '', propias: !!S.q.gde }); await pinta(true); },
  async idea_guarda(d) {
    const g = S.gen[d.k], ident = mid();
    let p;
    if (d.k === 'encuentro') {
      if (S.m.combate && !await pregunta('Ya hay un combate', 'Estos enemigos se añadirán a los que ya están.', 'Añadirlos')) return;
      p = pide('combate_poner', { ident, quienes: g.quienes.map(([n, c]) => [n, c]) });
    } else if (d.k === 'persona') p = apunta('personas', { n: g.n, que: `${g.raza}, ${g.oficio}`, x: [g.aspecto, g.trato, 'Quiere: ' + g.quiere, 'Secreto: ' + g.secreto].join('.\n') + '.' });
    else if (d.k === 'tesoro') p = pide('diario_botin', { ident, texto: [...g.monedas.map(m => m.join(' ')), ...g.adornos.map(a => `${a.n} (${a.vale} ${g.moneda})`), ...g.objetos.map(o => o.n)].join('\n') });
    else if (d.k === 'trampa') p = alApunte(`Trampa: ${g.n}. ${g.donde}. Se nota con Percepción ${g.cd}: ${g.pista}. Salta cuando: ${g.salta}. Salvación de ${g.salva} ${g.cd}: ${g.dano ? `${g.dano} de daño ${g.tipo}. ` : ''}${g.pasa}. Se desarma (${g.cd}): ${g.quita}.`);
    else if (d.k === 'acertijo') p = alApunte(`${g.n ? 'Prueba: ' + g.n : 'Acertijo'}. ${g.t} Solución: ${g.sol}. Pistas: ${g.pistas.join('. ')}.`);
    else p = pide('mesa_apuntes', { ident, texto: [S.m.apuntes, `${g.n}. ${g.ambiente}. Atiende ${g.dueno}. ${g.trato}. Para comer: ${g.plato}, con ${g.bebida}. ${g.pasa}. Rumores: ${g.rumores.join('. ')}.`].filter(Boolean).join('\n\n') });
    const r = await p;
    g.ya = true;
    if (d.k === 'encuentro') S.mt = 'combate';
    await cambia(r);
  },
  // diario
  di(d) { S.di = d.v; return pinta(true); },
  diario_abre(d) { S.mt = 'diario'; ve('m-' + d.id); },
  async diario_fichero() { const r = await pide('diario_texto', { ident: mid() }); await descarga(r.nombre + r.ext, new Blob([r.texto], { type: 'text/plain' }), r.texto); },
  async sesion_nueva() { const r = await apunta('sesiones', { f: hoy() }); await cambia(r, false); AC.sesion({ id: r.id }); },
  sesion(d) {
    const s = deDiario('sesiones', d.id);
    const e = capa(h`<div class="dos">${campo('Título', entrada('t', s.t, 'maxlength="80" placeholder="La mina del enano"'))}${campo('Día', entrada('f', s.f, 'type="date"'))}</div>${campo('Qué ha pasado', area('x', s.x, 12, 'Dónde han ido, a quién han visto, qué han decidido…'))}${s.log && h`<h3>Lo que apuntó la app</h3><ul class="puntos">${s.log.split('\n').map(l => h`<li>${l}</li>`)}</ul>`}`, { titulo: `Sesión ${s.n}`, clase: 'alta', pie: h`<span class="cuenta">Se guarda solo</span>${boton('diario_quita', 'borrar', 'Borrar', 'suave', { que: 'sesiones', id: s.id })}${boton('cerrar', 'ok', 'Listo')}` });
    seGuarda(e, 'sesiones', s.id, ['t', 'f', 'x']);
  },
  async diario_quita(d, b) {
    if (!await pregunta('¿Borrarlo del diario?', 'No se puede deshacer.', 'Borrar', true)) return;
    const e = b.closest('.capa');
    await e.olvida?.();
    const r = await pide('diario_quitar', { ident: mid(), que: d.que, oid: d.id });
    cierraTodo();
    await cambia(r);
  },
  mision(d) {
    const m = d.id ? deDiario('misiones', d.id) : {};
    capa(h`${campo('Qué hay que hacer', entrada('t', m.t, 'maxlength="120" placeholder="Encontrar al herrero"'))}<div class="dos">${campo('Quién la dio', entrada('de', m.de, 'maxlength="80"'))}${campo('Premio', entrada('premio', m.premio, `maxlength="160" placeholder="200 ${S.d.moneda}"`))}${campo('Cómo va', elige('est', [['a', 'En marcha'], ['h', 'Hecha'], ['f', 'Fallida']], m.est || 'a'))}</div>${campo('Detalles', area('x', m.x, 4, 'Pistas, plazos, lo que no saben…'))}`, { titulo: d.id ? 'Misión' : 'Nueva misión', pie: h`${d.id ? boton('diario_quita', 'borrar', 'Borrar', 'suave', { que: 'misiones', id: d.id }) : boton('cerrar', '', 'Cancelar', 'suave')}${boton('diario_ok', 'ok', 'Guardar', '', { que: 'misiones', id: d.id || '' })}` });
  },
  async mision_hecha(d) { const m = deDiario('misiones', d.id); await cambia(apunta('misiones', { est: m.est === 'h' ? 'a' : 'h' }, d.id), false); },
  persona(d) {
    const p = d.id ? deDiario('personas', d.id) : { trato: 'neutral' };
    capa(h`${campo('Nombre', entrada('n', p.n, 'maxlength="80"'))}<div class="dos">${campo('Quién es', entrada('que', p.que, 'maxlength="120" placeholder="La dueña de la posada"'))}${campo('Dónde está', entrada('donde', p.donde, 'maxlength="80"'))}${campo('Con el grupo', elige('trato', Object.entries(TRATO), p.trato))}</div>${campo('Para acordarte', area('x', p.x, 4, 'Cómo habla, qué quiere, qué les debe…'))}`, { titulo: d.id ? p.n : 'Persona nueva', pie: h`${d.id ? boton('diario_quita', 'borrar', 'Borrar', 'suave', { que: 'personas', id: d.id }) : boton('cerrar', '', 'Cancelar', 'suave')}${boton('diario_ok', 'ok', 'Guardar', '', { que: 'personas', id: d.id || '' })}` });
  },
  async diario_ok(d, b) {
    const e = b.closest('.capa'), ks = d.que === 'misiones' ? ['t', 'de', 'premio', 'est', 'x'] : ['n', 'que', 'donde', 'trato', 'x'];
    const r = await apunta(d.que, Object.fromEntries(ks.map(k => [k, lee(e, k)])), d.id);
    cierra(e);
    await cambia(r);
  },
  persona_elige() {
    const e = capa(h`${busca('dpe', 'Buscar entre las personas de tu campaña')}<div class="tomo" id="dpe"></div>`, { titulo: '¿A quién han conocido?', clase: 'alta', pie: h`<span class="cuenta">Toca a quien ya conozcan</span>${boton('cerrar', 'ok', 'Listo')}` });
    const p = () => { const b = normal($('.busca', e).value), ya = new Set(S.d.personas.map(x => normal(x.n))); $('#dpe').innerHTML = S.d.conocidos.filter(x => normal(x.n + ' ' + x.que).includes(b)).slice(0, 80).map(x => h`<button type="button" class="hoja-libro ${ya.has(normal(x.n)) && 'caro'}" data-a="persona_apunta" data-n="${x.n}" data-que="${x.que}"><b class="gema">${ico('heroes')}</b><span><b>${x.n}</b><small>${x.que}</small></span>${ya.has(normal(x.n)) && h`<em>Apuntada</em>`}</button>`.t).join('') || h`<p>No hay nadie con ese nombre.</p>`.t; };
    e.p = p;
    $('.busca', e).oninput = ev => { ev.stopPropagation(); p(); };
    p();
  },
  async persona_apunta(d, b) {
    const [que, donde] = (d.que || '').split(' · '), e = b.closest('.capa');
    await cambia(apunta('personas', { n: d.n, que: que || '', donde: (donde || '').replace(/ \(\d+\)$/, '') }));
    if (e.isConnected) e.p?.();
  },
  // botín
  async botin_ok() { await cambia(pide('diario_botin', { ident: mid(), texto: lee($('#f-botin'), 'botin') })); },
  botin_ver(d) {
    const b = deDiario('botin', d.id), g = S.d.grupo;
    capa(h`${!b.mon && retratoCosa(b.n)}${b.hace && h`<p class="cuento">${b.hace}</p>`}${b.dado?.length > 0 && h`<p class="nota">Lo tiene: ${b.dado.map(([a, n]) => n > 1 ? `${a} (${n})` : a).join(', ')}.</p>`}${b.cant > 0 && (g.length ? h`${b.cant > 1 && campo(b.mon ? `Cuántas (${b.mon})` : 'Cuántos', entrada('cuantos', b.cant, 'inputmode="numeric" maxlength="7"'))}<h3>¿Para quién?</h3><div class="opciones">${b.mon && g.length > 1 && opcion('botin_dar', 'campanas', 'Repartir entre todos', `A partes iguales entre ${g.length}`, { id: b.id, p: 'todos' })}${g.map(([i, n]) => opcion('botin_dar', 'heroes', n, '', { id: b.id, p: i }))}</div>` : h`<p>Mete a alguien en la campaña y podrás dárselo.</p>`)}`, { titulo: b.mon ? `${b.cant.toLocaleString('es')} ${b.n}` : b.n, pie: boton('diario_quita', 'borrar', 'Quitar de la lista', 'suave', { que: 'botin', id: b.id }) });
  },
  async botin_dar(d, b) { const e = b.closest('.capa'), r = await pide('diario_dar', { ident: mid(), oid: d.id, a: d.p, n: parseInt(lee(e, 'cuantos')) || null }); cierra(e); await cambia(r); },
  // criaturas
  mesa_criatura() { return taller(); },
  async taller_editar(d) { const f = await pide('mesa_ficha', { ident: mid(), nombre: d.n }); cierraTodo(); await taller(f, !!d.copia); },
  taller_vd(d, b) { const e = b.closest('.capa'); $('[name=vd]', e).value = d.v; return e.rellena(); },
  async taller_nombre(d, b) { const e = b.closest('.capa'); e.toca.delete('n'); const x = await pide('criatura_sola', { vd: '1', tipo: lee(e, 'tipo'), estilo: lee(e, 'estilo'), elemento: lee(e, 'elemento'), nombre: true }); $('[name=n]', e).value = x.n; },
  async taller_rehace(d, b) { const e = b.closest('.capa'); e.toca = new Set(['n']); await e.rellena(); },
  async mesa_criatura_ok(d, b) {
    const e = b.closest('.capa'), x = { vd: lee(e, 'vd'), car: Object.fromEntries(Object.keys(S.t.caract).map(k => [k, lee(e, 'c-' + k)])) };
    for (const k of CR) x[k] = lee(e, k);
    if (e.f) Object.assign(x, e.f.id ? { id: e.f.id } : { antes: e.f.n });
    const r = await pide('mesa_criatura', { ident: mid(), d: x }), eligiendo = !!$('#mel');
    S.mf = null;
    cierraTodo();
    await cambia(r);
    if (eligiendo) await AM.mesa_elige(); else await AM.mesa_ficha({ n: r.n });
  },
  // objetos
  mio_nuevo() { tallerObjeto(); },
  mio_editar(d) { const o = mioDe(d.m); cierraTodo(); tallerObjeto(o); },
  async taller_objeto(d, b) {
    const e = b.closest('.capa'), x = await pide('objeto_solo', { clase: lee(e, 'clase'), rareza: lee(e, 'rar'), elemento: lee(e, 'elem') });
    for (const [k, v] of Object.entries({ nombre: x.nombre, texto: x.texto, tipo: x.tipo, arma: x.arma, rareza: x.rareza, precio: enNumero(x.cp) })) $(`[name=${k}]`, e).value = v;
    $('[name=sint]', e).checked = x.sint;
    await e.mira();
  },
  async mio_ok(d, b) {
    const e = b.closest('.capa'), t = lee(e, 'precio').trim(), cp = t ? aCobre(t) : null;
    if (t && !(cp >= 0)) throw new Error('Pon el precio con números.');
    const r = await pide('objeto_mio', { o: (await e.lee()).o, cp, rareza: lee(e, 'rareza'), oid: e.o?.m || null });
    S.mti = null;
    cierraTodo();
    await cambia(r);
    verMio(mioDe(r.id));
  },
  async mio_borrar(d) { const o = mioDe(d.m); if (!await pregunta(`¿Borrar ${o.k}?`, 'Lo inventaste tú. Quien ya lo tenga en la mochila lo conserva, y si está a la venta sigue en la tienda.', 'Borrar', true)) return; const r = await pide('objeto_mio_borrar', { oid: d.m }); cierraTodo(); await cambia(r); },
  mio_dar(d) { capa(h`<div class="opciones">${S.r.personajes.map(p => opcion('mio_dar_ok', 'heroes', p.nombre, `${p.clase} ${p.nivel}`, { m: d.m, p: p.id }))}</div>`, { titulo: '¿A quién?' }); },
  async mio_dar_ok(d) { const r = await pide('objeto_mio_dar', { oid: d.m, a: d.p }); cierraTodo(); await cambia(r); },
  venta(d) { const c = enMesa() ? mid() : S.r.campanas.at(-1).id; cierraTodo(); return formVenta(c, d.m); },
  async venta_ok(d, b) {
    const e = b.closest('.capa'), cp = aCobre(lee(e, 'precio')), oid = e.m || lee(e, 'mio') || null;
    if (!(cp >= 0)) throw new Error('Pon el precio con números.');
    const r = await pide('tienda_poner', { ident: e.c, tienda_: lee(e, 'nueva').trim() || lee(e, 'tienda'), cp, oid, texto: oid ? '' : lee(e, 'texto'), quedan: lee(e, 'quedan') || null });
    S.mti = null;
    cierraTodo();
    await cambia(r);
  },
  async venta_quita(d) { const r = await pide('tienda_quitar', { ident: d.c || mid(), pu: d.pu }); S.mti = null; cierraTodo(); await cambia(r); },
};
