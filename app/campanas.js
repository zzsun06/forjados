'use strict';
// Las campañas: verlas, crearlas y cambiarlas.

// ------------------------------------------------------------ campañas
async function verCampana(id) {
  const c = S.c = await pide('campana', { ident: id }), gente = c.gente_id.map(heroe);
  const lista = (t, xs, k) => xs?.length > 0 && h`<section class="panel l-${k}"><h2>${t}</h2><div class="nombres">${xs.map(x => h`<span>${x}</span>`)}</div></section>`;
  return h`<section class="portada baja">${new Html(escena())}<div class="barra-alta"><a class="redondo" href="#campanas" aria-label="Volver">${ico('atras')}</a><button type="button" class="redondo" data-a="campana_mas" aria-label="Más opciones">${ico('mas')}</button></div><div class="portada-texto"><h1>${c.nombre}</h1><p>Empieza en nivel ${c.nivel}${c.temas.length > 0 && `. ${c.temas.join(', ')}`}</p></div></section>
  <div class="fila acciones">${boton('ir', 'master', 'Pantalla del máster', 'grande', { r: 'm-' + id })}${window.MESAS?.deCampana(id)}${boton('ir', 'campanas', 'Mapa del mundo', 'suave', { r: 'w-' + id })}${boton('diario_abre', 'escribir', 'Diario', 'suave', { id })}${boton('campana_subir', 'subir', 'Subir nivel a todos', 'suave', gente.length ? {} : { no: 1 })}</div>
  ${gente.length ? h`<div class="fila entre"><h2>Quién la juega</h2>${boton('campana_gente', 'heroes', 'Cambiar', 'suave chico')}</div><div class="cartas chicas">${gente.map(carta)}</div>` : vacio('Nadie la juega todavía', 'Mete a tus héroes y se adaptan a su nivel y a sus temas.', boton('campana_gente', 'heroes', 'Elegir héroes'))}
  <div class="columnas">${c.descripcion && h`<section class="panel"><h2>Cómo es</h2><p class="cuento">${c.descripcion}</p>${c.tono && h`<p class="nota">Tono: ${c.tono}</p>`}</section>`}${gente.length > 0 && h`<section class="panel"><h2>El grupo</h2><ul class="puntos">${c.grupo.map(x => h`<li>${x}</li>`)}</ul></section>`}${lista('Misiones en marcha', c.misiones, 'misiones')}${lista('Lugares', c.lugares, 'lugares')}${lista('Personas', c.gente, 'gente')}${lista('Enemigos', c.enemigos, 'enemigos')}${c.consejos.map(p => h`<section class="panel"><h2>${p.nombre}</h2>${p.gancho && h`<p class="cuento">${p.gancho}</p>`}<ul class="puntos">${p.cs.map(x => h`<li>${x}</li>`)}</ul></section>`)}</div>`;
}
// Si algún nombre lleva coma («Vórax, el Cruel»), la lista va por líneas para no partirlo
const conComa = xs => (xs || []).some(x => x.includes(','));
function formCampana(c = {}, nueva) {
  const e = capa(h`${campo('Nombre', entrada('nombre', c.nombre, 'maxlength="120"'))}${campo('Cómo es', area('descripcion', c.descripcion, 4, 'Empieza en nivel 3, en un desierto lleno de no muertos'))}${campo('Nivel de inicio', entrada('nivel', c.nivel || 1, 'inputmode="numeric" maxlength="2"'))}<div class="campo"><span>Temas</span><div class="marcas">${S.t.temas.map(t => marca('temas', t, c.temas?.includes(t), t))}</div></div>${[['lugares', 'Lugares'], ['gente', 'Personas'], ['enemigos', 'Enemigos']].map(([k, t]) => campo(t, area(k, (c[k] || []).join(conComa(c[k]) ? '\n' : ', '), conComa(c[k]) ? 5 : 2), conComa(c[k]) ? 'Uno en cada línea.' : k === 'lugares' && 'Separados por comas. Salen en la historia de cada personaje.'))}${S.r.personajes.length > 0 && h`<div class="campo"><span>Quién la juega</span><div class="marcas">${S.r.personajes.map(p => marca('dentro', `${p.nombre} · ${p.clase} ${p.nivel}`, p.campana && p.campana === c.id, p.id))}</div></div>`}`, { titulo: nueva ? 'Campaña analizada' : c.id ? 'Editar campaña' : 'Nueva campaña', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('campana_ok', 'ok', 'Guardar')}` });
  e.c = c;
  if (nueva || c.id) return;
  let antes = new Set();
  for (const n of ['nombre', 'descripcion']) $(`[name=${n}]`, e).addEventListener('change', async () => { // marca sola lo que reconoce
    const d = await pide('detectar', { texto: `${lee(e, 'nombre')}. ${lee(e, 'descripcion')}` });
    $$('[name=temas]', e).forEach(i => { if (d.temas.includes(i.value) !== antes.has(i.value)) i.checked = d.temas.includes(i.value); });
    antes = new Set(d.temas);
    if (d.nivel > 1) $('[name=nivel]', e).value = d.nivel;
  });
}

const A_CAMPANAS = {
  // campañas
  campana_nueva() { cierraTodo(); formCampana(); },
  campana_importar() { cierraTodo(); capa(h`<p>La app saca el nivel, los temas, los lugares, las personas y los enemigos.</p><div class="opciones">${opcion('campana_fichero', 'fichero', 'Elegir un fichero o fotos', 'PDF, Word, texto, fotos de las páginas o una campaña que te pasen')}${opcion('campana_pegar', 'escribir', 'Pegar el texto')}</div>`, { titulo: 'Importar campaña' }); },
  async campana_fichero(d) { const de = d.id || null, fs = await eligeFichero(true), f = fs.find(x => !esFoto(x)); if (!fs.length) return; cierraTodo(); await analiza(f ? { nombre: f.name, b64: await b64(f), de } : { fotos: porNombre(fs), de }); },
  campana_pegar() { cierraTodo(); capa(area('texto', '', 12, 'Pega aquí la campaña'), { titulo: 'Pegar una campaña', clase: 'alta', pie: boton('campana_pegar_ok', 'ok', 'Analizar') }); },
  async campana_pegar_ok(d, b) { const texto = lee(b.closest('.capa'), 'texto'); await analiza({ texto }); },
  campana_editar() { cierraTodo(); formCampana(S.c); }, 
  campana_gente() {
    cierraTodo();
    const c = S.c, ps = S.r.personajes, otra = p => p.campana && p.campana !== c.id && campana(p.campana);
    const e = capa(h`${ps.length ? h`<p>Toca a quien la juega. Quien tenga menos nivel sube al ${c.nivel}.</p><div class="juegan">${ps.map(p => h`<label class="juega" style="--c:${p.color}"><input type="checkbox" name="dentro" value="${p.id}" ${p.campana === c.id && new Html('checked')}>${foto(p.svg)}<span><b>${p.nombre}</b><small>${p.clase} ${p.nivel}${otra(p) && ` · Ahora está en ${otra(p).nombre}`}</small></span></label>`)}</div>` : vacio('Todavía no tienes héroes', 'Crea uno y entrará directamente en esta campaña, o importa los que ya tengas.')}<div class="fila centro">${boton('campana_crear', 'crear', 'Crear un héroe', ps.length ? 'suave' : 'grande', { id: c.id })}${boton('importar', 'fichero', 'Importar', 'suave')}</div>${window.CUENTA?.yo && h`<p class="nota">¿Son los héroes de tus amigos? Usa «Jugar con amigos»: cada uno pone el suyo y tú te los traes.</p>`}`, { titulo: 'Quién la juega', pie: ps.length ? h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('campana_gente_ok', 'ok', 'Guardar')}` : '' });
    e.c = c;
  },
  async campana_gente_ok(d, b) {
    const e = b.closest('.capa'), c = e.c, antes = Object.fromEntries(S.r.personajes.map(p => [p.id, p.nivel])), dentro = $$('[name=dentro]:checked', e).map(i => i.value);
    await pide('campana_guardar', { d: { id: c.id, nombre: c.nombre, descripcion: c.descripcion || '', nivel: c.nivel, temas: c.temas, lugares: c.lugares || [], gente: c.gente || [], enemigos: c.enemigos || [] }, dentro });
    cierraTodo(); S.mid = null;
    await refresca(); await pinta(true);
    const suben = S.r.personajes.filter(p => p.nivel > antes[p.id]);
    aviso(!dentro.length ? 'No la juega nadie.' : `La ${dentro.length > 1 ? 'juegan' : 'juega'} ${dentro.map(i => heroe(i).nombre).join(', ')}.${suben.length > 1 ? ' Algunos han subido de nivel: repasa lo suyo en su ficha.' : ''}`);
    if (suben.length === 1) await empiezaElegir({ ident: suben[0].id, n: antes[suben[0].id] + 1, modo: 'varios' }); // elige lo de los niveles que ha ganado al entrar
  },
  campana_crear(d) { cierraTodo(); S.borr.crear = { ...RAZA0, ...S.borr.crear, campana: d.id }; ve('crear'); },
  async campana_ok(d, b) {
    const e = b.closest('.capa'), c = { id: e.c.id, nueva: e.c.nueva, texto_nuevo: e.c.texto_nuevo, temas: $$('[name=temas]:checked', e).map(i => i.value) };
    for (const k of ['nombre', 'descripcion', 'nivel']) c[k] = lee(e, k);
    for (const k of ['lugares', 'gente', 'enemigos']) c[k] = lee(e, k).split(conComa(e.c[k]) ? '\n' : /[,\n]/);
    const r = await pide('campana_guardar', { d: c, dentro: $$('[name=dentro]:checked', e).map(i => i.value) });
    cierraTodo();
    S.mid = null; // que la pantalla del máster vuelva a pedir sus fichas, escenas y tiendas
    await refresca();
    ve('c-' + r.id);
    aviso(r.dice);
  },
  async campana_subir(d) {
    if (d.no) return aviso('Primero mete a alguien en la campaña.');
    const { normas, grupo } = await pide('mesa', { ident: S.c.id }), ya = grupo.filter(p => normas.max && p.nivel >= normas.max).map(p => p.nombre);
    if (ya.length && !await pregunta('¿Subir igual?', `En esta campaña el nivel máximo es ${normas.max}, y ${ya.join(', ')} ya ${ya.length > 1 ? 'han llegado' : 'ha llegado'}.`, 'Subir a todos')) return;
    const r = await pide('campana_subir', { ident: S.c.id });
    await refresca();
    await pinta(true);
    capa(h`<div class="ascensos">${r.gente.map(p => h`<a href="#h-${p.id}">${foto(p.svg)}<b>${p.nombre}</b><span>${p.antes === p.ahora ? `Sigue en nivel ${p.ahora}` : `Nivel ${p.antes} → ${p.ahora}`}</span>${(p.falta || p.revisar.length > 0) && h`<em>${p.falta ? 'Elige subclase' : 'Puede repasar'}</em>`}</a>${p.xs.length > 0 && h`<details class="tramo"><summary>Lo que gana ${p.nombre}</summary>${tarjetas(p.xs)}</details>`}`)}</div>`, { titulo: 'El grupo sube de nivel' });
  },
  campana_mas() { const c = S.c; capa(h`<div class="opciones">${opcion('campana_editar', 'editar', 'Editar', 'Nombre, nivel, temas, lugares y personas')}${opcion('campana_otra', 'buscar', 'Volver a buscar lugares, personas y enemigos', 'Sin tocar a los personajes')}${c.gente_id.length > 0 && opcion('cartas_grupo', 'copiar', 'Cartas para imprimir', 'Los objetos y los hechizos del grupo, y sus enemigos')}${c.contexto && opcion('campana_texto', 'fichero', 'Ver el texto original')}${opcion('exportar', 'llevar', 'Pasarla a otra persona', 'Un fichero que abre esta app y la del PC', { que: 'campana' })}${opcion('campana_borrar', 'borrar', 'Borrar campaña', 'Sus personajes no se borran', {}, 'rojo')}</div>`, { titulo: c.nombre }); },
  campana_otra() { cierraTodo(); const c = S.c; capa(h`<div class="opciones">${opcion('campana_fichero', 'fichero', 'Elegir el fichero otra vez', 'Lo mejor si es un libro: se lee entero', { id: c.id })}${c.contexto && opcion('campana_guardado', 'hechizos', 'Usar el texto guardado')}</div>`, { titulo: 'Volver a buscar' }); },
  async campana_guardado() { cierraTodo(); await analiza({ de: S.c.id }); },
  async campana_texto() { const t = await pide('campana_texto', { ident: S.c.id }); cierraTodo(); capa(h`<pre>${t}</pre>`, { titulo: S.c.nombre, clase: 'alta' }); },
  async campana_borrar() { const c = S.c; cierraTodo(); if (!await pregunta(`¿Borrar ${c.nombre}?`, 'Sus personajes no se borran: se quedan sin campaña. Podrás recuperarla durante 30 días en la papelera.', 'Borrar', true)) return; await PAPELERA.mete('campana', c.nombre, (await pide('exportar', { que: 'campana', ident: c.id })).texto); const r = await pide('campana_borrar', { ident: c.id }); local.quita('mapa-' + c.id); local.quita('mundo-' + c.id); await refresca(); ve('campanas'); aviso(r.dice); },
};
