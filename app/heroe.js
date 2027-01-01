'use strict';
// La ficha de un héroe, con sus pestañas y todo lo que se puede hacer en ella.
const animaPoder = () => [['', 'La que le pegue'], ...TEATRO.LISTA]; // las de teatro.js, que se carga después
const EFECTO_PODER = [['', 'Nada'], ['luz', 'Luz'], ['sombra', 'Oscuridad'], ['niebla', 'Niebla'], ['fuego', 'Fuego'], ['agua', 'Lo inunda'], ['hielo', 'Hielo'], ['gas', 'Gas venenoso'], ['zarzas', 'Zarzas'], ['muro', 'Un muro'], ['tornado', 'Un tornado'], ['meteoros', 'Meteoritos'], ['clima', 'Cambia el tiempo'], ['invoca', 'Invoca a alguien'], ['portal', 'Abre un portal'], ['color', 'Cambia de color'], ['ruido', 'Hace ruido'], ['anula', 'Anula magia']];

// ------------------------------------------------------------ la ficha de un héroe
const TABS = [['hoja', 'Estadísticas'], ['combate', 'Acciones'], ['magia', 'Conjuros'], ['mochila', 'Inventario'], ['rasgos', 'Rasgos'], ['historia', 'Historia']];
// lo que hace falta en plena partida, siempre a la vista
const viva = (x, f) => { const e = x.estado, d = (k, i, t, v, tira) => h`<button type="button" class="dato" ${tira ? h`data-a="tira" data-t="${t}" data-f="${tira}"` : h`data-a="que_es" data-v="${k}"`} title="${QUE[k]?.(x, f) || t}">${ico(i)}<b>${v}</b><small>${t}</small></button>`; return h`<section class="viva" aria-label="Lo principal"><div class="viva-vida"><button type="button" data-a="vida_toca" data-n="-5" aria-label="Perder 5">−5</button><button type="button" data-a="vida_toca" data-n="-1" aria-label="Perder 1">−1</button><button type="button" class="viva-barra" data-a="tab" data-v="combate" title="Puntos de golpe: ${e.pg} de ${f.pg}">${vida(x)}<span><b>${e.pg}</b> / ${f.pg}${e.temp > 0 && h` <em>+${e.temp}</em>`}</span></button><button type="button" data-a="vida_toca" data-n="1" aria-label="Curar 1">+1</button><button type="button" data-a="vida_toca" data-n="5" aria-label="Curar 5">+5</button></div><div class="viva-datos">${d('Armadura', 'escudo', 'Armadura', f.ca)}${d('Iniciativa', 'rayo', 'Iniciativa', signo(f.iniciativa), d20(f.iniciativa))}${d('Velocidad', 'bota', 'Velocidad', f.velocidad)}${d('Competencia', 'subclases', 'Competencia', signo(f.comp))}${d('Percepción pasiva', 'buscar', 'Percepción', f.pasiva)}</div></section>`; };
async function verHeroe(id) {
  const x = S.f = await pide('ficha', { ident: id }), f = x.f, n = S.nuevas?.id === id ? S.nuevas : null;
  const t = S.tab === 'poderes' ? 'rasgos' : TABS.some(y => y[0] === S.tab) ? S.tab : 'hoja';
  return h`<section class="heroe" style="--c:${x.color}"><div class="barra-alta"><a class="redondo" href="#heroes" aria-label="Volver">${ico('atras')}</a><button type="button" class="redondo" data-a="heroe_mas" aria-label="Más opciones">${ico('mas')}</button></div>
  <div class="rayos"></div>${fondo(x.clase)}${foto(x.svg, 'retrato' + (x.marco ? ' m-' + x.marco : ''))}<div class="quien"><h1>${x.nombre}</h1><p>${x.raza}${x.linaje && ` (${x.linaje})`} · ${x.clase}${x.subclase && ` · ${x.subclase}`}</p><div class="medallas">${foto(x.emblema, '', x.clave)}${x.subemblema && medalla(x.subemblema, x.subclase)}<a class="placa" href="${x.campana ? '#c-' + x.campana : '#campanas'}">${x.campana_nombre || 'Sin campaña'}</a></div></div>
  <div class="nivelazo"><small>nivel</small><b>${x.nivel}</b>${x.nivel < 20 ? boton('subir', 'subir', 'Subir nivel', 'brilla') : h`<span class="placa">Máximo</span>`}</div></section>
  ${x.falta ? h`<div class="reclamo" style="--c:${x.color}"><p><b>Ya puede tener subclase.</b> Decides tú cuál.</p>${boton('subclase', 'subclases', 'Elegir subclase')}</div>` : x.revisar.length > 0 && h`<div class="reclamo" style="--c:${x.color}"><p>La app eligió por ti en ${x.revisar.length > 1 ? 'los niveles' : 'el nivel'} ${x.revisar.join(', ')}.</p>${boton('repasar', 'editar', 'Repasar', '', { n: x.revisar[0] })}</div>`}
  ${n && h`<div class="novedades"><button type="button" class="redondo" data-a="novedades_no" aria-label="Quitar">${ico('cerrar')}</button><h3>${n.t}</h3><ul>${n.xs.map(y => h`<li>${y}</li>`)}</ul></div>`}
  ${viva(x, f)}<button type="button" class="dado-flota" data-a="dados" aria-label="Tirar dados">${new Html(dado(20))}</button>
  <div class="pestanas" role="tablist">${TABS.map(([k, y]) => h`<button type="button" role="tab" data-a="tab" data-v="${k}" aria-selected="${k === t ? 'true' : 'false'}">${y}</button>`)}</div><div class="tab t-${t}" style="--c:${x.color}">${await T[t](x, f)}</div>`;
}
const num = (i, t, v, tira) => h`<button type="button" class="num" ${tira ? h`data-a="tira" data-t="${t}" data-f="${tira}"` : QUE[t] ? h`data-a="que_es" data-v="${t}"` : new Html('tabindex="-1"')}>${ico(i)}<b>${v}</b><small>${t}</small></button>`;
const d20 = v => '1d20' + (v < 0 ? v : '+' + v);
const ataque = a => { const [n, ...r] = a.split(': '), q = r.join(': '); return h`<button type="button" class="ataque" data-a="ataca" data-v="${a}">${ico('espada')}<span><b>${n}</b><small>${q}</small></span>${ico('dados')}</button>`; };
const T = {
  hoja(x, f) {
    const hab = x.pruebas.filter(p => p.g === 'hab');
    return h`${f.avisos.length > 0 && h`<div class="ojo">${f.avisos.map(a => h`<p>${a}</p>`)}</div>`}
    ${boton('hoja_explica', 'ayuda', '¿Qué significa cada cosa?', 'suave chico')}
    <div class="seis">${Object.entries(S.t.caract).map(([k, t]) => h`<button type="button" data-a="tira" data-t="${t}" data-f="${d20(f.mods[k])}"><small>${t}</small><b>${signo(f.mods[k])}</b><i>${f.caract[k]}</i></button>`)}</div>
    <div class="columnas"><section class="panel"><h2>Habilidades</h2><div class="pruebas">${hab.map(p => h`<button type="button" class="${f.habilidades.includes(p.t) && 'sabe'} ${f.expertas.includes(p.t) && 'experto'}" data-a="tira" data-t="${p.t}" data-f="${d20(p.f)}" data-v="${f.ventajas[p.t] || ''}"><span>${p.t}</span>${f.ventajas[p.t] && h`<em>${f.ventajas[p.t]}</em>`}<b>${signo(p.f)}</b></button>`)}</div><p class="nota">Percepción pasiva: ${f.pasiva}</p></section>
    <section class="panel"><h2>Salvaciones</h2><div class="pruebas">${Object.entries(S.t.caract).map(([k, t]) => h`<button type="button" class="${x.salv.includes(k) && 'sabe'}" data-a="tira" data-t="Salvación de ${t}" data-f="${d20(f.salvaciones[k])}"><span>${t}</span><b>${signo(f.salvaciones[k])}</b></button>`)}</div></section>
    </div>`;
  },
  rasgos(x, f) {
    const uno = ([n, r]) => { const q = x.que_rasgo[r]; return q ? h`<li><details><summary><b>${n}</b><span>${r}</span></summary><p>${q}</p></details></li>` : h`<li><b>${n}</b><span>${r}</span></li>`; };
    return h`<div class="columnas">${f.de_hoja.length > 0 && h`<section class="panel relato"><h2>Rasgos de su hoja</h2>${f.de_hoja.map(r => h`<p><b>${r.n}.</b> ${conDados(r.t)}</p>`)}</section>`}${f.ajustes.length > 0 && h`<section class="panel"><h2>Cambiado en su mesa</h2><p>Su hoja tiene números distintos a los de las reglas y la app los respeta.</p><div class="nombres">${f.ajustes.map(([n, v]) => h`<span>${n} ${v}</span>`)}</div>${boton('ajustes_no', 'azar', 'Usar los de las reglas', 'suave chico')}</section>`}
    ${f.rasgos.length > 0 && h`<section class="panel"><h2>Rasgos de clase</h2><p class="nota">Toca uno para leer qué hace.</p><ul class="rasgos">${f.rasgos.map(uno)}</ul></section>`}
    <section class="panel"><h2>Raza y dotes</h2>${(f.raza_hoja || f.trasfondo_hoja) && h`<p>${[f.raza_hoja, f.trasfondo_hoja].filter(Boolean).join(' · ')}</p>`}<ul class="puntos">${f.rasgos_raza.map(r => h`<li>${r}</li>`)}${f.dotes.map(r => h`<li>${r}</li>`)}</ul><p class="nota">Idiomas: ${f.idiomas.replace(/\.$/, '')}. Tamaño: ${f.tam}.</p></section>
    ${(f.metamagia.length || f.invocaciones.length) > 0 && h`<section class="panel"><h2>${f.metamagia.length ? 'Metamagia' : 'Invocaciones'}</h2><ul class="puntos">${[...f.metamagia, ...f.invocaciones].map(r => h`<li>${r}</li>`)}</ul></section>`}
    <section class="panel"><h2>Sabe usar</h2><p>${f.competencias}${f.herramienta !== 'Ninguna' && `. ${f.herramienta}`}</p></section>
    ${f.fuentes.length > 0 && h`<section class="panel"><h2>No oficial ★</h2><ul class="puntos chicos">${f.fuentes.map(r => h`<li>${r.replace('★ ', '')}</li>`)}</ul></section>`}</div><h2>Poderes inventados</h2>${T.poderes(x)}`;
  },
  combate(x, f) {
    const e = x.estado, m = f.magia, bolas = (a, i, total, n, t) => h`<div class="bolas"><span>${t}</span><div>${Array.from({ length: total }, (_, j) => h`<button type="button" data-a="${a}" data-i="${i}" data-n="${j + 1 === n ? j : j + 1}" aria-pressed="${j < n ? 'true' : 'false'}" aria-label="${t}, ${j + 1}"></button>`)}</div></div>`;
    return h`<section class="pelea"><div class="corazonazo"><b>${e.pg}</b><span>de ${f.pg}${e.temp > 0 && h` <em>+${e.temp} temporales</em>`}</span>${vida(x)}</div>
    <div class="golpes"><div class="mas-menos"><button type="button" data-a="cuanto" data-n="-1" aria-label="Menos">−</button><input id="cuanto" name="cuanto" inputmode="numeric" maxlength="3" value="${S.q.cuanto || 5}" aria-label="Cuántos puntos"><button type="button" data-a="cuanto" data-n="1" aria-label="Más">+</button></div>${boton('juega', 'espada', 'Daño', 'peligro', { que: 'dano' })}${boton('juega', 'corazon', 'Curar', 'cura', { que: 'cura' })}${boton('juega', 'escudo', 'Temporales', 'suave', { que: 'temp' })}</div>
    ${e.pg === 0 && h`<div class="muerte"><h3>Ha caído</h3>${bolas('muerte', 0, 3, e.muerte[0], 'Aciertos')}${bolas('muerte', 1, 3, e.muerte[1], 'Fallos')}${boton('tira', 'dados', 'Tirar contra la muerte', '', { t: 'Contra la muerte', f: '1d20' })}</div>`}</section>
    ${boton('turno', 'ayuda', '¿Qué hago en mi turno?', 'grande ancho')}
    <section class="panel"><h2>Ataques</h2>${f.ataques.map(ataque)}</section>
    ${m?.espacios.some(Boolean) && h`<section class="panel"><h2>Espacios de conjuro</h2><p class="nota">Toca uno al gastarlo.</p>${m.espacios.map((n, i) => n > 0 && bolas('espacio', i + 1, n, e.espacios[i + 1] || 0, 'Nivel ' + (i + 1)))}</section>`}
    <section class="panel"><h2>Descansar</h2><p>Quedan ${f.nivel - e.dados} de ${f.nivel} dados de golpe (d${f.dado}).</p><div class="fila">${boton('juega', 'fuego', 'Descanso corto', 'suave', { que: 'corto' })}${boton('juega', 'luna', 'Descanso largo', 'suave', { que: 'largo' })}</div></section>
    <section class="panel"><h2>Condiciones</h2><div class="fichas suelta">${(S.t.efectos || S.t.estados).map(s => h`<button type="button" data-a="condicion" data-v="${s}" aria-pressed="${e.estados.includes(s) ? 'true' : 'false'}">${s[0].toUpperCase() + s.slice(1)}</button>`)}</div></section>`;
  },
  async magia(x, f) {
    const g = S.magia = await pide('magia', { ident: x.id }), m = f.magia, ver = S.q.vm || 'tiene', b = normal(S.q.magia || ''), n = S.q.nm ?? '';
    const xs = S.t.hechizos.filter(s => { const c = g.como[s.k]; return (ver === 'tiene' ? c === 1 : ver === 'puede' ? c === 2 : ver === 'clase' ? c : true) && (n === '' || s.n === +n) && normal(`${s.k} ${s.t} ${s.en}`).includes(b); });
    const como = s => { const c = g.como[s.k]; return ver === 'tiene' ? '' : c === 1 ? 'Lo tiene' : c === 2 ? 'Puede aprenderlo' : c ? `Desde nivel ${-c}` : ''; };
    return h`${m && h`<div class="nums">${num('escudo', 'CD de salvación', m.cd)}${num('fuego', 'Ataque de conjuro', signo(m.ataque), d20(m.ataque))}${num('hechizos', S.t.caract[m.car], signo(f.mods[m.car]))}</div>`}${!m && h`<p class="nota">Su clase no lanza conjuros${f.aparte_num && `, pero los que tiene van con ${f.aparte_num}`}. Puede conseguirlos en la partida.</p>`}
    ${busca('magia', 'Buscar hechizo')}${fichas('vm', [['tiene', 'Los que tiene'], ...(x.lanza ? [['puede', 'Puede aprender'], ['clase', 'De su clase']] : []), ['todos', 'Todos']], ver)}${ver !== 'tiene' && fichas('nm', [['', 'Todos'], ['0', 'Trucos'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [i, i])], n)}${xs.length ? tomo(xs, 'magia', s => hechizoFila(f.conjuros_hoja[s.k] ? { ...s, t: f.conjuros_hoja[s.k] } : s, como(s))) : vacio('Ningún hechizo', ver === 'tiene' ? 'Todavía no sabe magia.' : 'Prueba con otra búsqueda.')}${ver === 'tiene' && xs.length > 0 && h`<div class="fila centro">${boton('cartas_hechizos', 'copiar', 'Cartas para imprimir', 'suave')}</div>`}`;
  },
  mochila(x, f) {
    return h`<section class="panel conseguir" id="f-obj">${campo('¿Qué ha conseguido?', entrada('objeto', '', 'placeholder="espada larga +1 de fuego, 50 po…" enterkeyhint="done"'))}<div class="fila">${boton('obj_anadir', 'ok', 'Añadir')}${boton('tienda', 'llevar', 'Tienda', 'suave')}${boton('obj_catalogo', 'objetos', 'Catálogo', 'suave')}${boton('obj_editar', 'editar', 'Con detalles', 'suave')}</div></section>${x.planos.length > 0 && h`<section class="panel"><h2>Tus planos</h2><p class="nota">Tras un descanso largo tienes hechos hasta ${x.planos_max}. Toca uno para hacerlo, y otra vez para deshacerlo.</p><div class="fichas suelta">${x.planos.map(p => h`<button type="button" data-a="replicar" data-v="${p.v}" title="${p.d}" aria-pressed="${p.hecho ? 'true' : 'false'}">${p.v}</button>`)}</div></section>`}${barraPeso(x.carga)}
    <div class="bolsa">${x.objetos.map(o => h`<button type="button" class="cosa ${!o.activo && 'apagada'} ${o.magico && 'magica'}" data-a="obj_ver" data-id="${o.id}">${dibujoCosa(o.nombre, TIPO_ICO(o))}${o.cantidad > 1 && h`<i>${o.cantidad}</i>`}<b>${o.nombre}</b><small>${o.como}</small></button>`)}${f.equipo.map(o => h`<button type="button" class="cosa serie" data-a="equipo_ver" data-v="${o}">${dibujoCosa(o, 'objetos')}<b>${o}</b><small>de serie</small></button>`)}</div>${x.objetos.length > 0 && h`<div class="fila centro">${boton('cartas_objetos', 'copiar', 'Cartas para imprimir', 'suave')}</div>`}
    <section class="panel" id="f-mon"><h2>Monedas</h2><div class="monedas">${Object.entries(S.t.monedas).map(([k, t]) => h`<label class="m-${k}"><i></i><input name="${k}" id="mon-${k}" inputmode="numeric" maxlength="7" value="${f.monedas[k] || 0}"><span>${t}</span></label>`)}</div>${boton('monedas', 'ok', 'Guardar monedas', 'suave')}</section>`;
  },
  poderes(x) { // va al final de los rasgos
    return h`<div class="fila entre"><p>Poderes que no están en las reglas. Cuéntalos y la app los convierte en daño y salvaciones.</p>${boton('poder', 'crear', 'Inventar un poder')}</div>${x.poderes.length ? h`<div class="columnas">${x.poderes.map((p, i) => h`<section class="panel poder"><h2>${p.nombre}</h2><p><b>${p.linea.split(': ').slice(1).join(': ')}</b></p><p>${p.texto}</p>${p.aviso && h`<p class="ojo">${p.aviso}</p>`}<div class="fila">${/a impactar|salvación de/.test(p.linea) && /\d+d\d+/.test(p.linea) && boton('ataca', 'dados', 'Tirar', 'chico', { v: p.linea })}${boton('poder', 'editar', 'Editar', 'suave chico', { i })}${boton('poder_borrar', 'borrar', 'Borrar', 'suave chico', { i })}</div></section>`)}</div>` : vacio('Ningún poder propio', 'Por ejemplo: escupo fuego en un cono de 6 m, 3d6, salvación de Destreza.')}`;
  },
  historia(x, f) {
    return h`<section class="panel"><h2>${x.campana_nombre || 'Sin campaña'}</h2>${f.gancho ? h`<p class="cuento">${f.gancho}</p>` : h`<p>Mételo en una campaña y se adapta a ella.</p>`}${boton('mover', 'campanas', x.campana ? 'Cambiar de campaña' : 'Meter en una campaña', 'suave')}</section>
    ${HAZANAS.panel(x)}
    <section class="panel"><h2>Consejos</h2>${x.consejos.length ? x.consejos.map((c, i) => h`<div class="consejo"><p>${c.t}</p>${c.a && boton('consejo', 'crear', c.a[0] === 'objeto' ? 'Añadir' : 'Aprender', 'chico', { i })}</div>`) : h`<p>Va muy bien preparado.</p>`}</section>
    <section class="panel" id="f-notas"><h2>Notas</h2>${area('notas', f.notas, 5, 'Lo que quieras recordar')}<div class="fila">${boton('notas', 'ok', 'Guardar notas', 'suave')}${boton('historia', 'escribir', 'Contar su historia con preguntas', 'suave')}</div><p class="nota">Trasfondo: ${f.trasfondo_hoja || f.trasfondo}. Alineamiento: ${f.alineamiento}.</p>${x.original && boton('original', 'fichero', 'Ver lo que importé', 'suave chico')}</section>`;
  },
};

const A_HEROE = {
  // ficha
  tab(d) { S.tab = d.v; S.nuevas = null; return pinta(true); }, novedades_no() { S.nuevas = null; return pinta(true); },
  async ajustes_no() { if (await pregunta('¿Usar los números de las reglas?', 'Se olvida lo que su hoja tenía cambiado. Los rasgos escritos en su hoja se quedan.', 'Cambiarlos')) await cambia(pide('quitar_ajustes', { ident: id() })); },
  subir() { return empiezaElegir({ ident: id(), modo: 'subir' }); }, subclase() { cierraTodo(); return empiezaElegir({ ident: id(), n: 3, clave: 'subclase' }); },
  repasar(d) { cierraTodo(); return empiezaElegir({ ident: id(), n: +d.n }); },
  async bajar() { cierraTodo(); await acaba(await pide('bajar', { ident: id() }), id()); },
  heroe_mas() {
    const x = S.f;
    capa(h`<div class="opciones">${opcion('editar', 'editar', 'Editar', 'Nombre, raza, clase, características y más')}${opcion('aspecto', 'azar', 'Cambiar su aspecto', 'Retrato, color y marco')}${opcion('historia', 'escribir', 'Contar su historia', 'Tres preguntas y sus lazos con el grupo')}${opcion('foto_elige', 'heroes', x.foto ? 'Cambiar su foto' : 'Ponerle una foto', 'Una foto o un dibujo tuyo')}${x.foto && opcion('foto_quita', 'azar', 'Volver a su dibujo', 'Quita la foto')}${x.nivel >= 3 && opcion('subclase', 'subclases', x.subclase ? 'Cambiar la subclase' : 'Elegir subclase', x.subclase)}${x.niveles.length > 0 && opcion('repasar_lista', 'ok', 'Repasar elecciones', 'Habilidades, dotes y conjuros de cada nivel')}${x.nivel > 1 && opcion('bajar', 'bajar', 'Bajar un nivel')}${opcion('mover', 'campanas', 'Cambiar de campaña', x.campana_nombre || 'Sin campaña')}${opcion('tarjeta', 'copiar', 'Tarjeta para mandar', 'Una imagen con su retrato para WhatsApp')}${opcion('pdf', 'pdf', 'Descargar en PDF', 'La hoja lista para imprimir')}${opcion('exportar', 'llevar', 'Pasarlo a otra persona', 'Un fichero que abre esta app y la del PC', { que: 'personaje' })}${opcion('exportar', 'fichero', 'Guardar como texto', '', { que: 'txt' })}${opcion('duplicar', 'copiar', 'Hacer una copia')}${opcion('pl_guarda', 'crear', 'Guardarlo como plantilla', 'Para crear otros parecidos con un toque')}${opcion('borrar', 'borrar', 'Borrar personaje', '', {}, 'rojo')}</div>`, { titulo: x.nombre });
  },
  async foto_elige() {
    const [f] = await eligeFichero(false, 'image/*');
    if (!f) return;
    const im = await createImageBitmap(f).catch(() => null);
    if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
    cierraTodo();
    const n = 360, e = capa(h`<p>Muévela con el dedo y acércala hasta que quede bien.</p><canvas class="recorte" width="${n}" height="${n}" role="img" aria-label="Así quedará el retrato"></canvas><label class="campo"><span>Acercar</span><input type="range" name="zoom" min="1" max="5" step="0.01" value="1"></label>`, { titulo: 'Su retrato', clase: 'chica', pie: boton('foto_ok', 'ok', 'Guardar') });
    const c = $('canvas', e), g = c.getContext('2d'), z = $('[name=zoom]', e), base = n / Math.min(im.width, im.height);
    let x = im.width / 2, y = im.height > im.width ? im.width * .5 + (im.height - im.width) * .2 : im.height / 2, de = null; // el punto de la foto que cae en el centro
    const pon = () => {
      const k = base * z.value, m = n / 2 / k;
      x = Math.min(im.width - m, Math.max(m, x)); y = Math.min(im.height - m, Math.max(m, y));
      g.fillStyle = '#f3fbf6'; g.fillRect(0, 0, n, n);
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, n / 2 - x * k, n / 2 - y * k, im.width * k, im.height * k);
    };
    z.oninput = pon;
    c.onpointerdown = ev => { c.setPointerCapture(ev.pointerId); de = [ev.clientX, ev.clientY]; };
    c.onpointermove = ev => { if (!de) return; const k = base * z.value * c.clientWidth / n; x -= (ev.clientX - de[0]) / k; y -= (ev.clientY - de[1]) / k; de = [ev.clientX, ev.clientY]; pon(); };
    c.onpointerup = c.onpointercancel = () => { de = null; };
    c.onwheel = ev => { ev.preventDefault(); z.value = +z.value - ev.deltaY / 500; pon(); };
    pon();
  },
  async foto_ok(d, b) { const r = await pide('poner_foto', { ident: id(), foto: $('canvas', b.closest('.capa')).toDataURL('image/jpeg', .84) }); cierraTodo(); await cambia(r); },
  async foto_quita() { cierraTodo(); await cambia(pide('poner_foto', { ident: id() })); },
  repasar_lista() { cierraTodo(); capa(h`<p>¿Qué nivel quieres repasar?</p><div class="fichas suelta">${S.f.niveles.map(n => h`<button type="button" data-a="repasar" data-n="${n}">Nivel ${n}</button>`)}</div>`, { titulo: 'Repasar elecciones' }); },
  mover() { cierraTodo(); capa(h`<div class="opciones">${S.r.campanas.map(c => opcion('mover_a', 'campanas', c.nombre, `Nivel ${c.nivel}. ${c.temas.join(', ')}`, { v: c.id }, S.f.campana === c.id && 'aqui'))}${opcion('mover_a', 'cerrar', 'Sin campaña', '', { v: '' }, !S.f.campana && 'aqui')}</div>${!S.r.campanas.length && boton('campana_nueva', 'crear', 'Nueva campaña')}`, { titulo: '¿A qué campaña va?' }); },
  async mover_a(d) { const i = id(), r = await pide('mover', { ident: i, campana: d.v || null }); cierraTodo(); if (r.cambios.length) S.nuevas = { id: i, t: r.titulo, xs: r.cambios }; await refresca(); await pinta(true); aviso(r.titulo + '.'); if (r.desde) await empiezaElegir({ ident: i, n: r.desde, modo: 'varios' }); },
  async duplicar() { const r = await pide('duplicar', { ident: id() }); cierraTodo(); await refresca(); ve('h-' + r.id); aviso(r.dice); },
  async borrar() {
    const x = S.f;
    cierraTodo();
    if (!await pregunta(`¿Borrar a ${x.nombre}?`, `${x.clase} de nivel ${x.nivel}. Podrás recuperarlo durante 30 días en la papelera.`, 'Borrar', true)) return;
    const r = await pide('borrar', { ident: x.id });
    S.copia = r.copia;
    S.papel = await PAPELERA.mete('heroe', x.nombre, r.copia);
    await refresca();
    ve('heroes');
    aviso(r.dice, false, { a: 'deshacer', t: 'Deshacer' });
  },
  async deshacer() { if (!S.copia) return; const c = S.copia; S.copia = null; await pide('importar', { texto: c }); await PAPELERA.saca(S.papel); await refresca(); await pinta(true); aviso('Ha vuelto.'); },
  async editar() {
    cierraTodo();
    const d = await pide('editar_datos', { ident: id() }), p = d.p;
    const e = capa(h`${campo('Nombre', entrada('nombre', p.nombre, 'maxlength="80"'))}<div class="dos">${campo('Raza', elige('raza', d.razas, p.raza))}${campo('Subraza', elige('linaje', d.linajes[p.raza] || [], p.linaje))}${campo('Clase', elige('clase', d.clases, p.clase), 'Si la cambias, se repite lo elegido.')}${campo('Trasfondo', elige('trasfondo', d.trasfondos, p.trasfondo))}${campo('Dote de nivel 4', elige('dote', [['', 'Ninguna (sube características)'], ...d.dotes.map(x => [x.v, x.t])], p.dote))}${campo('Alineamiento', elige('alineamiento', d.alineamientos, p.alineamiento))}</div>${marca('fem', 'En femenino (elfa, maga…)', p.fem)}<div class="campo"><span>Características</span><div class="seis-campos">${Object.entries(d.valores).sort((a, b) => Object.keys(S.t.caract).indexOf(a[0]) - Object.keys(S.t.caract).indexOf(b[0])).map(([k, v]) => h`<label><small>${S.t.caract[k]}</small><input name="v-${k}" id="v-${k}" inputmode="numeric" maxlength="2" value="${v}"></label>`)}</div><small>Sin contar objetos. Si no las tocas, las reparte la app.</small></div>${campo('Notas', area('notas', p.notas, 3))}`, { titulo: 'Editar personaje', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('editar_ok', 'ok', 'Guardar')}` });
    e.d = d;
    $('[name=raza]', e).onchange = ev => { const xs = d.linajes[ev.target.value] || []; $('[name=linaje]', e).innerHTML = xs.map(x => h`<option value="${x.v}">${x.t}</option>`.t).join(''); };
  },
  async editar_ok(d, b) {
    const e = b.closest('.capa'), r = { valores: {} };
    for (const k of ['nombre', 'raza', 'linaje', 'clase', 'trasfondo', 'alineamiento', 'notas', 'dote']) r[k] = lee(e, k);
    r.linaje ||= null; r.dote ||= null;
    r.fem = $('[name=fem]', e).checked;
    for (const k in S.t.caract) r.valores[k] = lee(e, 'v-' + k);
    const x = await pide('editar', { ident: id(), r });
    cierraTodo();
    await cambia(x);
  },
  // en partida
  async vida_toca(d) { const n = +d.n; suena(n > 0 ? 'cura' : 'golpe'); await cambia(pide('partida', { ident: id(), que: n > 0 ? 'cura' : 'dano', n: Math.abs(n) })); const v = $('.viva-barra'); v?.classList.add(n > 0 ? 'sube' : 'baja'); },
  cuanto(d) { const i = $('#cuanto'); S.q.cuanto = i.value = Math.max(1, Math.min(999, (parseInt(i.value) || 0) + +d.n)); },
  juega(d) { const n = S.q.cuanto = parseInt($('#cuanto').value) || 0; if (!n && ['dano', 'cura'].includes(d.que)) throw new Error('Pon cuántos puntos.'); return cambia(pide('partida', { ident: id(), que: d.que, n })); },
  muerte(d) { return cambia(pide('partida', { ident: id(), que: 'muerte', n: +d.n, i: +d.i })); }, espacio(d) { return cambia(pide('partida', { ident: id(), que: 'espacio', n: +d.n, i: +d.i })); },
  condicion(d) { return cambia(pide('partida', { ident: id(), que: 'estado', n: d.v })); },
  // magia
  async hechizo(d) {
    const x = await pide('hechizo', { k: d.k }), en = S.ruta[0] === 'h' && S.f, c = en && S.tab === 'magia' ? S.magia?.como[d.k] : 0, gan = en && S.f.ganados.includes(d.k), s = S.t.hechizos.find(y => y.k === d.k);
    capa(h`<div class="hechizo e${s.n}"><dl>${x.map(([t, v]) => t ? h`<div><dt>${t}</dt><dd>${v}</dd></div>` : h`<div class="tipo">${v}</div>`)}</dl></div>${en && S.f.f?.conjuros_hoja?.[d.k] && h`<section class="panel relato"><p><b>En su hoja.</b> ${conDados(S.f.f.conjuros_hoja[d.k])}</p></section>`}`, { titulo: d.k + (s.fan ? ' ★' : ''), pie: h`${boton('te_ve', 'hechizos', 'Ver cómo se ve', 'suave', { k: d.k })}${boton('carta_hechizo', 'copiar', 'Carta', 'suave', { k: d.k })}${en && S.tab === 'magia' && h`${c === 2 && boton('aprender', 'hechizos', 'Aprenderlo', '', { k: d.k })}${c !== 1 && boton('ganar', 'crear', 'Lo ha conseguido', 'suave', { k: d.k })}${gan && boton('perder', 'borrar', 'Quitarlo', 'suave', { k: d.k })}${c === 1 && !gan && boton('cerrar', '', 'Cerrar', 'suave')}`}` });
  },
  async aprender(d) { const g = S.magia?.como ? S.magia : S.magia = await pide('magia', { ident: id() }), s = S.t.hechizos.find(y => y.k === d.k), xs = s.n ? g.conjuros : g.trucos; if (!xs.length) throw new Error('No tiene ninguno que cambiar.'); capa(h`<p>¿Cuál olvida a cambio de ${d.k}?</p><div class="opciones">${xs.map(v => opcion('aprender_ok', 'hechizos', v, S.t.hechizos.find(y => y.k === v)?.t, { v, k: d.k }))}</div>`, { titulo: 'Aprender ' + d.k }); },
  async aprender_ok(d) { const r = await pide('aprender', { ident: id(), nuevo: d.k, viejo: d.v }); cierraTodo(); await cambia(r); },
  ganar(d) { capa(h`${campo('¿Cómo lo ha conseguido?', entrada('de', '', 'maxlength="60" placeholder="Un regalo, un tatuaje, una bendición…"'))}`, { titulo: d.k, clase: 'chica', pie: boton('ganar_ok', 'ok', 'Apuntarlo', '', { k: d.k }) }); },
  async ganar_ok(d, b) { const r = await pide('ganar', { ident: id(), nombre: d.k, de: lee(b.closest('.capa'), 'de') }); cierraTodo(); await cambia(r); },
  async perder(d) { const r = await pide('perder', { ident: id(), nombre: d.k }); cierraTodo(); await cambia(r); },
  // mochila
  async obj_anadir() { const r = await pide('objeto_texto', { ident: id(), texto: lee($('#f-obj'), 'objeto') }); await cambia(r); },
  obj_catalogo() {
    const e = capa(h`${busca('cat', 'Nombre o efecto')}<div class="tomo" id="cat"></div>`, { titulo: 'Catálogo', clase: 'alta' });
    const p = () => { const b = normal($('.busca', e).value); $('#cat').innerHTML = todosObjetos().filter(x => normal(`${x.k} ${x.t}`).includes(b)).slice(0, 60).map(x => objetoFila(x).t).join(''); };
    $('.busca', e).oninput = ev => { ev.stopPropagation(); p(); };
    e.elige = true;
    p();
  },
  objeto_ver(d, b) { const x = d.m ? mioDe(d.m) : S.t.objetos.find(y => y.k === d.k), en = b.closest('.capa')?.elige; if (d.m && !en) return verMio(x); capa(h`${retratoCosa(x.k)}<p>${x.t || 'Equipo corriente.'}</p>${x.s && h`<p class="nota">Hay que sintonizarlo.</p>`}`, { titulo: x.k, clase: 'chica', pie: h`${boton('carta_objeto', 'copiar', 'Carta', 'suave', { k: d.k, m: d.m || '' })}${en && boton('obj_meter', 'ok', 'Añadir a la mochila', '', { k: d.k, m: d.m })}` }); },
  async obj_meter(d) { const r = await pide('objeto_catalogo', { ident: id(), nombre: d.k, mio: d.m || '' }); cierraTodo(); await cambia(r); },
  obj_ver(d) {
    const o = S.f.objetos.find(x => x.id === d.id), q = (que, i, t) => boton('obj_hacer', i, t, 'suave', { id: o.id, que });
    capa(h`${retratoCosa(o.nombre)}<p class="cuento">${o.explica || 'Un objeto corriente.'}</p><p class="nota">${o.rareza && `Rareza: ${o.rareza}. `}Ahora: ${o.como}.</p><div class="fila">${o.tipo !== 'consumible' && q('poner', 'escudo', o.puesto ? 'Guardarlo' : 'Ponérselo')}${o.pide_sint && q('sintonizar', 'rayo', o.sintonizado ? 'Quitar sintonía' : 'Sintonizar')}${q('menos', 'bajar', o.tipo === 'consumible' ? 'Gastar uno' : 'Uno menos')}${q('mas', 'crear', 'Uno más')}${boton('obj_editar', 'editar', 'Editar', 'suave', { id: o.id })}${boton('obj_vender', 'llevar', 'Vender', 'suave', { id: o.id })}${boton('carta_objeto', 'copiar', 'Carta', 'suave', { id: o.id })}${q('quitar', 'borrar', 'Quitar')}</div>`, { titulo: o.nombre + (o.cantidad > 1 ? ` ×${o.cantidad}` : '') });
  },
  async obj_hacer(d) { const r = await pide('objeto_hacer', { ident: id(), oid: d.id, que: d.que }); cierraTodo(); await cambia(r); },
  equipo_ver(d) { capa(h`<p>Viene con su clase, su trasfondo o su campaña.</p>`, { titulo: d.v, clase: 'chica', pie: boton('equipo_quitar', 'borrar', 'Quitar de la hoja', 'suave', { v: d.v }) }); },
  async equipo_quitar(d) { const r = await pide('quitar_equipo', { ident: id(), nombre: d.v }); cierraTodo(); await cambia(r); },
  obj_editar(d) {
    const o = d.id && S.f.objetos.find(x => x.id === d.id);
    if (o) cierraTodo();
    const e = capa(h`${campo('Nombre', entrada('nombre', o?.nombre, 'maxlength="80"'))}${campo('Qué hace', area('texto', o?.texto, 3, '+1 a la CA, Fuerza 19, ventaja en Sigilo, 1d6 de fuego, lanza Volar…'))}<div class="dos">${campo('Es', elige('tipo', [['', 'Lo que diga la app'], 'objeto', 'arma', 'armadura', 'escudo', 'consumible'], o?.tipo))}${campo('Funciona como', elige('arma', [['', 'Lo que diga la app'], ...S.t.armas, ...S.t.armaduras], o?.arma))}${campo('Cantidad', entrada('cantidad', o?.cantidad || 1, 'inputmode="numeric" maxlength="4"'))}</div>${marca('sint', `Hay que sintonizarlo (máximo ${S.f.f.sintonias})`, o?.pide_sint)}<p class="vista">Escribe el nombre y verás cómo queda.</p>`, { titulo: o ? 'Editar objeto' : 'Objeto nuevo', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('obj_guardar', 'ok', 'Guardar')}` });
    e.lee = () => pide('objeto_leer', { nombre: lee(e, 'nombre'), texto: lee(e, 'texto'), tipo: lee(e, 'tipo') || null, arma: lee(e, 'arma') || null, cantidad: parseInt(lee(e, 'cantidad')) || 1, sint: $('[name=sint]', e).checked || (e.toca ? false : o ? !!o.pide_sint : null), ident: id(), oid: o?.id || null });
    vigila(e, async () => { if (!lee(e, 'nombre').trim()) return; const r = await e.lee(); $('.vista', e).textContent = 'En la hoja: ' + r.linea; });
    $('[name=sint]', e).addEventListener('change', () => { e.toca = true; });
  },
  async replicar(d) { await cambia(await pide('replicar', { ident: id(), plano: d.v })); },
  async obj_guardar(d, b) { const { o } = await b.closest('.capa').lee(), r = await pide('objeto_guardar', { ident: id(), o }); cierraTodo(); await cambia(r); },
  monedas() { const m = {}; for (const i of $$('#f-mon input')) m[i.name] = i.value; return cambia(pide('monedas', { ident: id(), monedas: m })); },
  // poderes
  poder(d) {
    const i = d.i == null ? null : +d.i, p = i == null ? null : S.f.poderes[i].datos, T = S.t, cs = Object.entries(T.caract);
    const e = capa(h`${campo('Nombre', entrada('nombre', p?.nombre, 'maxlength="80"'))}${campo('Qué hace', area('texto', p?.texto, 4, 'Escupo fuego en un cono de 6 m, 3d6 de fuego, salvación de Destreza, 2 veces por descanso'), 'La app rellena lo de abajo. Cámbialo si no ha acertado.')}<div class="dos">${campo('Tipo', elige('tipo', Object.entries(T.tipos)))}${campo('Usa tu', elige('car', cs))}${campo('Daño o cura', entrada('dano', '', 'placeholder="2d6"'))}${campo('Tipo de daño', elige('tipo_dano', [['', 'Ninguno'], ...T.danos]))}${campo('Salvación de', elige('salv', [['', 'Ninguna'], ...cs]))}${campo('Condición', elige('estado', [['', 'Ninguna'], ...T.estados]))}${campo('Alcance', entrada('alcance'))}${campo('Se usa como', elige('tiempo', ['Acción', 'Acción adicional', 'Reacción', 'Siempre']))}${campo('Usos', entrada('usos', '', 'placeholder="2 por descanso largo"'))}${campo('Cómo se ve', elige('anima', animaPoder()))}${campo('Qué deja en el tablero', elige('efecto', EFECTO_PODER))}</div><div class="te-caja"></div><div class="fila centro">${boton('poder_ve', 'hechizos', 'Ver cómo se ve', 'suave chico')}</div>${marca('mitad', 'Si supera la salvación, recibe la mitad')}<p class="vista"></p>`, { titulo: p ? 'Editar poder' : 'Inventar un poder', clase: 'alta', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('poder_ok', 'ok', 'Guardar')}` });
    const ks = ['tipo', 'car', 'dano', 'tipo_dano', 'salv', 'estado', 'alcance', 'tiempo', 'usos', 'anima', 'efecto'];
    e.i = i;
    e.tocado = p ? Object.fromEntries([...ks, 'mitad'].map(k => [k, p[k]])) : {};
    const lees = async () => { const r = await pide('poder_leer', { ident: id(), nombre: lee(e, 'nombre'), texto: lee(e, 'texto'), tocado: e.tocado }); e.d = r.d; for (const k of ks) { const y = $(`[name=${k}]`, e); if (y !== document.activeElement) y.value = r.d[k] ?? ''; } $('[name=mitad]', e).checked = r.d.mitad; $('.vista', e).textContent = 'En la hoja: ' + r.linea + (r.aviso ? '\n' + r.aviso : ''); };
    $('[name=anima]', e).addEventListener('change', () => A.poder_ve({}, $('[data-a=poder_ve]', e)));
    e.addEventListener('input', ev => { const n = ev.target.name; if (n === 'mitad') e.tocado.mitad = ev.target.checked; else if (ks.includes(n)) e.tocado[n] = ev.target.value; }, true);
    vigila(e, lees);
    e.lees = lees;
    return lees();
  },
  poder_ve(d, b) { const e = b.closest('.capa'), v = lee(e, 'anima'), t = TEATRO.muestra($('.te-caja', e), { nombre: lee(e, 'nombre'), e: lee(e, 'tipo_dano') || (/cura/i.test(lee(e, 'tipo')) ? 'cura' : ''), v }); suena(TEATRO.SON1[t] || 'magia', 0, .6); },
  async poder_ok(d, b) { const e = b.closest('.capa'); await e.lees(); const r = await pide('poder_guardar', { ident: id(), d: e.d, i: e.i }); cierraTodo(); await cambia(r); },
  async poder_borrar(d) { if (await pregunta('¿Borrar este poder?', S.f.poderes[+d.i].nombre, 'Borrar', true)) await cambia(pide('poder_borrar', { ident: id(), i: +d.i })); },
  // historia
  notas() { return cambia(pide('notas', { ident: id(), texto: lee($('#f-notas'), 'notas') })); },
  original() { capa(h`<pre>${S.f.original}</pre>`, { titulo: 'Lo que importé', clase: 'alta' }); },
  async consejo(d) { const [que, n] = S.f.consejos[+d.i].a; if (que === 'objeto') return cambia(pide('objeto_catalogo', { ident: id(), nombre: n })); S.magia = null; return A.aprender({ k: n }); },
};
