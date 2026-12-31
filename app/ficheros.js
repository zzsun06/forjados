'use strict';
// Traer y llevar ficheros: importar, exportar, el PDF y mandar.

const esperaCapa = t => capa(h`<div class="espera">${new Html(dado(20, 20, 'gira'))}<p>${t}</p></div>`, { titulo: 'Un momento', clase: 'chica quieta' });

// ------------------------------------------------------------ ficheros
function eligeFichero(varios, tipo = '') {
  return new Promise(si => { const f = $('#fichero'); f.value = ''; f.accept = tipo; f.multiple = !!varios; f.onchange = () => si([...f.files]); f.oncancel = () => si([]); f.click(); });
}
const b64 = async f => { const a = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
async function descarga(nombre, datos, texto) {
  nombre = nombre.replace(/[\\/:*?"<>|]/g, '').trim() || 'personaje';
  if (window.Movil) { // la app instalada en el móvil
    const tipo = datos.type || 'application/octet-stream', b = await b64(datos), u = await new Promise(si => { window.guardado = si; const r = Movil.guarda(nombre, tipo, b); if (r) si(r); });
    if (!u || u === '!') return aviso('No se ha guardado el fichero.', true);
    capa(h`<p>Ya está guardado en tu móvil, en Descargas. Con «Mandar» se lo pasas a otra persona, o te lo guardas fuera del móvil por si lo pierdes.</p>`, { titulo: nombre, clase: 'chica', pie: h`${boton('cerrar', '', 'Cerrar', 'suave')}${boton('compartir', 'llevar', 'Mandar', '', { u, tipo })}` });
    return true;
  }
  const d = window.claude?.use ? await claude.use('downloads') : null;
  if (d) {
    try { await d.save({ filename: nombre, data: datos }); aviso('Guardado: ' + nombre); return true; } catch (e) { if (!texto) return aviso('No se ha guardado el fichero.', true); }
  } else if (!window.claude?.use) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(datos instanceof Blob ? datos : new Blob([datos]));
    a.download = nombre;
    a.click();
    aviso('Descargado: ' + nombre);
    return true;
  }
  if (!texto) return aviso('Aquí no se pueden descargar ficheros. Pide a quien te pasó la app que lo haga, o usa la del PC.', true);
  const e = capa(h`<p>Este navegador no deja descargar. Copia este texto y mándalo: la otra persona lo abre con Llevar y traer, Pegar texto.</p>${area('copia', texto, 8)}`, { titulo: nombre, pie: boton('copiar', 'copiar', 'Copiar') });
  e.texto = texto;
}
async function trae(r) {
  if (r.repetidos.length && await pregunta('Ya los tienes', `Ya tenías: ${r.repetidos.join(', ')}, pero ha cambiado. ¿Los pongo al día con lo que trae el fichero? Se pierde lo que tienes aquí de ellos.`, 'Poner al día')) await pide('traer_al_dia');
  S.mid = null;
  await refresca();
  cierraTodo();
  ve(r.personajes.length ? 'heroes' : 'campanas');
  aviso(`Traído: ${[...r.personajes, ...r.campanas].join(', ') || 'nada nuevo'}.`);
}
async function importa(de) { // devuelve la ventana que abre, o null si se cancela
  const [r, datos] = await pideLeyendo('importar', de, 'Leyendo la hoja…');
  if (!r) return null;
  if (r.app) return trae(r);
  if (r.nada) return capa(h`<p>${r.nada}</p>${r.leido && h`<p class="nota">Esto es lo que he leído. Arréglalo o complétalo y pulsa «Analizar».</p>${area('texto', r.leido, 14)}`}`, { titulo: 'No veo un personaje', clase: r.leido ? 'alta' : 'chica', pie: r.leido ? boton('importar_pegar_ok', 'ok', 'Analizar') : boton('cerrar', '', 'Vale') });
  const guarda = datos.conservar !== false;
  const c = capa(h`<div class="partido ancho">${[[true, 'Dejarlo como en su hoja'], [false, 'Corregir con las reglas']].map(([k, t]) => h`<button type="button" data-a="importar_modo" data-v="${k ? 1 : ''}" aria-pressed="${k === guarda ? 'true' : 'false'}">${t}</button>`)}</div><p>${guarda ? 'Lo que tenga cambiado por vosotros se queda igual, y te digo qué es distinto.' : 'Los números que no cuadren se cambian por los de las reglas de 2024.'}</p>${r.hallados.map((p, i) => h`<section class="hallado">${foto(p.svg)}<div>${marca('cual', p.nombre, true, i)}<p>${p.linea}</p>${p.cambios.length > 0 ? h`<h4>${guarda ? 'Lo que he visto' : 'He corregido'}</h4><ul class="puntos">${p.cambios.map(x => h`<li>${x}</li>`)}</ul>` : h`<p class="nota">Todo estaba bien.</p>`}${p.mirar.length > 0 && h`<h4>Conviene que mires</h4><ul class="puntos">${p.mirar.map(x => h`<li>${x}</li>`)}</ul>`}</div></section>`)}${r.leido && h`<details class="acto"><summary><b>Lo que he leído</b><small>Ver</small></summary><pre>${r.leido}</pre>${boton('leido_corregir', 'escribir', 'Corregirlo a mano', 'suave')}</details>`}${S.r.campanas.length > 0 && campo('Irán a', elige('campana', [['', 'Sin campaña'], ...S.r.campanas.map(x => [x.id, x.nombre])]))}`, { titulo: 'Revisar antes de guardar', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('importar_ok', 'ok', 'Guardar')}` });
  c.datos = datos;
  c.leido = r.leido;
  return c;
}
async function analiza(datos) {
  const [r] = await pideLeyendo('campana_analizar', datos, 'Buscando lugares, personas y enemigos. Si es un libro, puede tardar un minuto.');
  if (!r) return;
  if (r.app) return trae(r);
  formCampana(r.campana, true);
}
const porNombre = fs => fs.sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true })); // las fotos llevan la hora en el nombre
async function importaVarios(fs) {
  const fotos = porNombre(fs.filter(esFoto)), sueltas = fotos.length > 1 ? await escoge('¿Qué son estas fotos?', '', [['fichero', 'Páginas de la misma hoja', 'Sale un personaje'], ['heroes', 'Cada foto es un personaje', `Salen ${fotos.length}`]]) : 0;
  if (sueltas < 0) return;
  const tandas = [...fs.filter(f => !esFoto(f)).map(f => ({ f })), ...(sueltas ? fotos.map(f => ({ fotos: [f] })) : fotos.length ? [{ fotos }] : [])];
  for (const x of tandas) {
    try {
      const c = await importa(x.f ? { nombre: x.f.name, b64: await b64(x.f) } : x);
      if (c === null) return;
      if (c && tandas.length > 1) await new Promise(si => { c.alCerrar = si; });
    } catch (e) { aviso(`${(x.f || x.fotos[0]).name}: ${e.message}`, true); }
  }
}

const A_FICHEROS = {
  async pdf() {
    cierraTodo();
    aviso('Preparando el PDF…');
    const x = S.f, c = await cabeceraHoja(x), r = await pide('pdf', { ident: x.id, cabecera: [await b64(await enBlob(c)), c.width, c.height] });
    await descarga(r.nombre + '.pdf', new Blob([Uint8Array.from(atob(r.b64), c => c.charCodeAt(0))], { type: 'application/pdf' }));
  },
  async exportar(d) { const r = await pide('exportar', { que: d.que, ident: d.id || (d.que === 'campana' ? S.c.id : id()) || null }); cierraTodo(); await descarga(r.nombre + (r.ext === '.txt' ? '.txt' : `${r.ext === '.campana' ? ' (campaña)' : ''}.json`), new Blob([r.texto], { type: r.ext === '.txt' ? 'text/plain' : 'application/json' }), r.texto); },
  async copia() {
    const cambios = new Set(COPIA.cambios), r = await pide('exportar', { que: 'todo' }), f = new Date(), dos = n => String(n).padStart(2, '0');
    const nombre = `Copia de mis héroes ${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}.json`;
    if (await descarga(nombre, new Blob([r.texto], { type: 'application/json' }), r.texto) !== true) return;
    await COPIA.lista(cambios);
    await pinta(true);
  },
  async copia_luego() { await COPIA.aplaza(); await pinta(true); },
  compartir(d) { cierraTodo(); if (!Movil.comparte(d.u, d.tipo)) throw new Error('No se ha podido mandar.'); },
  async mandar_app() {
    const e = esperaCapa('Preparando el instalador…');
    await new Promise(si => setTimeout(si, 80));
    const u = Movil.copiaDeLaApp(), tipo = 'application/vnd.android.package-archive';
    cierra(e);
    if (u === '!') throw new Error('No se ha podido copiar la app.');
    A.compartir({ u, tipo });
  },
  async copiar(d, b) { const c = b.closest('.capa'); try { await navigator.clipboard.writeText(c.texto); aviso('Copiado.'); } catch { $('textarea', c).select(); aviso('Está seleccionado: cópialo con el menú del móvil.'); } },
  // importar
  async importar() { const fs = await eligeFichero(true); if (!fs.length) return; cierraTodo(); await importaVarios(fs); },
  async ejemplos() { await importa({ texto: window.CUENTA?.extra?.ejemplos || await (await fetch('ejemplos.json')).text() }); },
  async importar_modo(d, b) { const c = b.closest('.capa'), si = c.alCerrar; if (!!d.v === (c.datos.conservar !== false)) return; c.alCerrar = null; const n = await importa({ ...c.datos, conservar: !!d.v }); cierra(c); if (n) n.alCerrar = si; },
  importar_pegar() { cierraTodo(); capa(area('texto', '', 12, 'Pega una hoja de personaje, cuenta cómo es o pega una copia de la app'), { titulo: 'Pegar un personaje', clase: 'alta', pie: boton('importar_pegar_ok', 'ok', 'Analizar') }); },
  async importar_pegar_ok(d, b) { const e = b.closest('.capa'), c = await importa({ texto: lee(e, 'texto') }); if (c) cierra(e); },
  async importar_ok(d, b) { const e = b.closest('.capa'), cuales = $$('[name=cual]:checked', e).map(i => +i.value); if (!cuales.length) throw new Error('Marca al menos uno.'); const r = await pide('importar_guardar', { cuales, campana: lee(e, 'campana') || null }); await refresca(); cierra(e); if (r.id) { S.tab = 'hoja'; ve('h-' + r.id); } aviso(r.dice); },
};
