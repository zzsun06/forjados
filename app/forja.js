'use strict';
// La forja: lo que se decide de un héroe después de la raza y la clase. A la izquierda se le ve formarse mientras eliges.
const FORJA = [['concepto', 'Nombre', 'escribir'], ['especie', 'Especie', 'heroes'], ['clase', 'Clase', 'espada'], ['fondo', 'Trasfondo', 'campanas'], ['carac', 'Características y habilidades', 'dados'], ['equipo', 'Equipo y conjuros', 'objetos'], ['fin', 'Aspecto, historia y revisión', 'ok']];
const FONDO_ES = { 'Acólito': 'Creció entre velas y rezos', Criminal: 'Sabe por qué puerta no hay que entrar', Erudito: 'Ha leído más de lo que ha vivido', Soldado: 'Marchó antes de saber por qué', Artesano: 'Sus manos valen más que su espada', Artista: 'Nació para que lo miren', 'Buscador de mazmorras': 'Baja donde otros se dan la vuelta', Callejero: 'La calle fue su escuela', 'Charlatán': 'Te vendería tu propia bota', Comerciante: 'Todo tiene un precio', Embrujado: 'Algo lo sigue desde niño', 'Ermitaño': 'Habla poco y ve mucho', 'Estudioso de las máquinas': 'Desmonta para entender', Exiliado: 'No puede volver a casa', Granjero: 'Se levanta antes que el sol', Guardia: 'Conoce cada callejón y cada excusa', 'Héroe del pueblo': 'Una vez dijo que no a un tirano', Marinero: 'Lee las nubes mejor que los libros', Noble: 'Su apellido abre puertas y trae enemigos', Vagabundo: 'Su casa es el camino' };
const COSTE = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }, gastado = r => Object.values(r).reduce((a, v) => a + (COSTE[v] ?? 99), 0);
const MARCOS = [['', 'Sencillo'], ['oro', 'Oro'], ['fuego', 'Fuego'], ['hielo', 'Hielo'], ['sombra', 'Sombra'], ['hojas', 'Hojas'], ['sangre', 'Sangre']];
const COLORES = ['', '#d9484f', '#e08a3c', '#dba93f', '#5aa860', '#3fa7a0', '#4a86e8', '#8a6bd8', '#d86ab0', '#a08a6a', '#8a96a4'];
const PREGUNTAS = [['q1', '¿Qué perdió?', ['su hogar', 'a su familia', 'su buen nombre', 'un gran amor', 'la memoria', 'una guerra']], ['q2', '¿A quién teme?', ['a quien le enseñó todo', 'a quien quemó su pueblo', 'a lo que lleva dentro', 'a un dios que no contesta', 'a la oscuridad']], ['q3', '¿Qué busca?', ['venganza', 'un sitio al que volver', 'oro y buena vida', 'la verdad', 'proteger a los suyos', 'que canten su nombre']]];
const LAZOS = ['le debe la vida', 'se criaron juntos', 'pelearon en la misma guerra', 'son rivales de siempre', 'guarda su secreto', 'no se fía, pero le sigue'];
const RELATOS = [
  (n, a, b, c) => `${n} perdió ${a}, y desde entonces duerme con un ojo abierto. Teme ${b}, aunque casi nunca lo cuenta. Si ha echado a andar es por una sola razón: ${c}.`,
  (n, a, b, c) => `Dicen que ${n} sonreía más antes de perder ${a}. Hoy solo baja la voz al hablar de una cosa: teme ${b}. Pregúntale qué busca y te lo dirá sin pestañear: ${c}.`,
  (n, a, b, c) => `Todo empezó el día en que ${n} perdió ${a}. Hay noches en las que todavía mira atrás, porque teme ${b}. Pero cada mañana se levanta y sigue, buscando lo mismo: ${c}.`,
];
const relato = w => { const n = (w.nombre || '').trim() || 'Nuestro héroe', a = w.q1, b = w.q2, c = w.q3, xs = []; if (a && b && c) xs.push(RELATOS[(w.vez || 0) % RELATOS.length](n, a, b, c)); else { if (a) xs.push(`${n} perdió ${a}.`); if (b) xs.push(`Teme ${b}.`); if (c) xs.push(`Busca ${c}.`); } for (const l of w.lazos || []) if (l.n) xs.push(`Con ${l.n}: ${l.r}.`); return xs.join(' '); };
const datosForja = w => ({ raza: w.raza, linaje: w.linaje || null, clase: w.clase, nombre: w.nombre, nivel: parseInt(w.nivel) || 1, fem: !!w.fem, trasfondo: w.trasfondo || null, reparto: w.reparto || null, suben: w.suben || null, kit: w.kit || 0, pinta: w.pinta || '', foto: w.foto || '', color: w.color || '', marco: w.marco || '', notas: relato(w), subclase: w.subclase || null, fijas: w.fijas || null, elec: w.elec || null, hecho1: !!(w.visto4 && w.visto5) });
async function miraForja() { // cómo va quedando, con los números de verdad
  const w = S.borr.crear, yo = w.vuelta = (w.vuelta || 0) + 1, antes = w.v, v = await pide('previa', { datos: { ...datosForja(w), foto: '', notas: '' } });
  if (S.borr.crear !== w || w.vuelta !== yo) return;
  w.trasfondo ||= v.trasfondo; w.cambia = antes ? ['pg', 'ca', 'ini', 'vel'].filter(k => antes[k] !== v[k]) : []; w.v = v; await pinta(true);
}
const hexagono = v => { const cs = Object.keys(S.t.caract), pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 3; return `${(60 + Math.cos(a) * r).toFixed(1)},${(60 + Math.sin(a) * r).toFixed(1)}`; }; return new Html(`<svg class="hexa" viewBox="0 0 120 120" aria-hidden="true">${[16, 30, 44].map(r => `<polygon points="${cs.map((_, i) => pt(i, r)).join(' ')}"/>`).join('')}<polygon class="lleno" points="${cs.map((c, i) => pt(i, Math.max(6, Math.min(48, (v[c] - 3) * 2.6)))).join(' ')}"/>${cs.map((c, i) => { const [x, y] = pt(i, 55).split(','); return `<text x="${x}" y="${+y + 2.5}">${c}</text>`; }).join('')}</svg>`); };
function escenario(w, c) {
  const v = w.v, cara = w.foto || v?.svg || w.cara, num1 = (k, i, t) => h`<div class="${w.cambia?.includes(k) && 'salta'}">${ico(i)}<b>${v[k]}</b><small>${t}</small></div>`;
  return h`<section class="forja-ver ${w.marco && 'm-' + w.marco}" style="--c:${w.color || c.color}"><div class="rayos"></div>${foto(cara, 'retrato')}<div class="forja-quien"><b>${w.nombre || `${w.fem ? c.fem : c.k}`}</b><small>${w.raza}${w.linaje && ` · ${w.linaje}`} · ${w.trasfondo}</small></div>
    ${v && h`<div class="forja-nums">${num1('pg', 'corazon', 'Vida')}${num1('ca', 'escudo', 'Armadura')}${num1('ini', 'rayo', 'Iniciativa')}${num1('vel', 'bota', 'Velocidad')}</div>${hexagono(v.caract)}`}</section>`;
}
// las tres preguntas y los lazos: en el asistente (a = forja) y en la hoja de un héroe ya creado (a = hist)
function panelHistoria(w, a) {
  const otros = S.r.personajes.map(p => p.nombre).filter(n => n !== w.nombre), ls = w.lazos || [];
  return h`${PREGUNTAS.map(([k, t, xs]) => h`<div class="pregunta"><h3>${t}</h3><div class="fichas suelta">${xs.map(x => h`<button type="button" data-a="${a}_dice" data-k="${k}" data-v="${x}" aria-pressed="${w[k] === x ? 'true' : 'false'}">${x}</button>`)}</div><input name="${k}" value="${w[k] || ''}" maxlength="90" data-c="${a}" aria-label="${t}" placeholder="O escríbelo tú"></div>`)}
      <h3>¿A quién conoce del grupo?</h3><datalist id="lazo-quien">${otros.map(n => h`<option value="${n}"></option>`)}</datalist>${ls.map((l, i) => h`<div class="lazo"><input list="lazo-quien" name="lazo${i}" value="${l.n}" maxlength="50" data-c="${a}" aria-label="Con quién" placeholder="Nombre del otro héroe">${elige('rel' + i, LAZOS.map(x => [x, x]), l.r, `data-c="${a}"`)}<button type="button" class="redondo" data-a="${a}_lazo" data-i="${i}" aria-label="Quitar">${ico('cerrar')}</button></div>`)}${ls.length < 4 && boton(a + '_lazo', 'crear', 'Añadir un lazo', 'suave chico')}
      ${relato(w) && h`<blockquote class="relato-forja">${relato(w)}</blockquote>${w.q1 && w.q2 && w.q3 && boton(a + '_otra', 'azar', 'Contarlo de otra forma', 'suave chico')}`}`;
}
const PASOS_FORJA = {
  fondo(w) {
    const xs = S.t.trasfondos.filter(x => S.r.fans || !x.extra), pr = w.v?.prior[0];
    return h`<h2>¿Qué hacía antes?</h2><p>Le da dos habilidades, una dote y sube sus características.</p><div class="fondos">${xs.map(x => h`<button type="button" class="${w.trasfondo === x.k && 'elegida'}" data-a="forja_pon" data-k="trasfondo" data-v="${x.k}" aria-pressed="${w.trasfondo === x.k ? 'true' : 'false'}"><b>${x.k}${x.extra && ' ★'}</b>${x.caract.includes(pr) && h`<em>Le va bien</em>`}<small>${FONDO_ES[x.k] || ''}</small><span>${x.hab.join(', ')}</span><span>Dote: ${x.dote}</span></button>`)}</div>`;
  },
  carac(w) {
    const v = w.v, m = w.modo2 || 'rec', r = w.reparto || v.rec, f = S.t.trasfondos.find(x => x.k === w.trasfondo), su = w.suben || v.suben, quedan = 27 - gastado(r), pares = f.caract.flatMap(a => f.caract.filter(b => b !== a).map(b => [a, b]));
    return h`<h2>¿En qué destaca?</h2><div class="partido ancho">${[['rec', 'Recomendado'], ['puntos', 'Con puntos'], ['dados', 'Tirar dados']].map(([k, t]) => h`<button type="button" data-a="forja_modo" data-v="${k}" aria-pressed="${m === k ? 'true' : 'false'}">${t}</button>`)}</div>
      ${m === 'dados' && h`<div class="tiradas6 tirada"><div class="tapete muchos"></div></div><div class="fila centro">${boton('forja_tira', 'dados', w.tirado ? 'Tirar otra vez' : 'Tirar 4 dados y quitar el peor', 'grande')}</div>`}
      <p class="nota">${m === 'puntos' ? h`Te quedan <b>${quedan}</b> de 27 puntos. Cuanto más alto, más cuesta.` : m === 'dados' && !w.tirado ? 'Se tira seis veces y luego colocas cada número donde quieras.' : 'Toca dos para cambiarlas entre ellas.'}</p>
      <div class="seis-forja">${Object.entries(S.t.caract).map(([k, t]) => { const suma = v.caract[k]; return h`<div class="${w.coge === k && 'cogida'} ${v.prior.indexOf(k) < 2 && 'suya'}">${m === 'puntos' ? h`<small>${t}</small><b>${suma}</b><i>${signo(Math.floor((suma - 10) / 2))}</i><span class="mas-menos"><button type="button" data-a="forja_punto" data-k="${k}" data-n="-1" aria-label="Menos ${t}" ${r[k] <= 8 && new Html('disabled')}>−</button><button type="button" data-a="forja_punto" data-k="${k}" data-n="1" aria-label="Más ${t}" ${(r[k] >= 15 || COSTE[r[k] + 1] - COSTE[r[k]] > quedan) && new Html('disabled')}>+</button></span>` : h`<button type="button" data-a="forja_coge" data-k="${k}"><small>${t}</small><b>${suma}</b><i>${signo(Math.floor((suma - 10) / 2))}</i></button>`}</div>`; })}</div>
      ${v.variante ? h`<p class="nota">El humano variante sube dos características a su gusto: te lo pregunta en el nivel 1.</p>` : h`${campo(`Lo que sube por ser ${w.trasfondo}`, elige('suben', [...pares.map(p => [p.join(), `+2 a ${S.t.caract[p[0]]} y +1 a ${S.t.caract[p[1]]}`]), [f.caract.join(), '+1 a las tres']], su.join(), 'data-c="forja"'))}`}<p class="nota">Las dos marcadas son las que más usa su clase.</p>${elige1(w, false)}`;
  },
  equipo(w) { return h`<h2>¿Con qué sale de casa?</h2><p>Después puedes comprar, cambiar y encontrar más cosas.</p><div class="kits">${w.v.kits.map((k, i) => h`<button type="button" class="${(w.kit || 0) === i && 'elegida'}" data-a="forja_pon" data-k="kit" data-v="${i}" aria-pressed="${(w.kit || 0) === i ? 'true' : 'false'}"><b>${k.n}</b><div>${k.cosas.slice(0, 5).map(c => h`<figure>${dibujoCosa(c, 'objetos')}<figcaption>${c}</figcaption></figure>`)}</div><small>Armadura ${k.ca} · ${k.ataque}</small></button>`)}</div>${w.v.kits.length < 2 && h`<p class="nota">Su clase tiene un solo equipo de salida.</p>`}${elige1(w, true)}`; },
  aspecto(w) { return h`<h2>¿Cómo es?</h2>${panelAspecto(w, w.v.caras, 'forja_pon')}<div class="fila">${boton('forja_foto', 'heroes', w.foto ? 'Cambiar la foto' : 'Poner una foto mía', 'suave')}${w.foto && boton('forja_pon', 'borrar', 'Quitar la foto', 'suave', { k: 'foto', v: '' })}</div>`; },
  historia(w) { return h`<h2>¿De dónde viene?</h2>${panelHistoria(w, 'forja')}<p class="nota">Se guarda en sus notas, y quien dirige puede leerlo cuando lo pongas en una partida.</p>`; },
};
// lo que se decide en el nivel 1, con lo recomendado ya marcado
const DE_MAGIA = ['trucos', 'conjuros'];
const elige1 = (w, magia) => w.v.elige.filter(q => DE_MAGIA.includes(q.clave) === magia).map(q => h`<section class="elige1"><div class="fila entre"><h3>${q.titulo}</h3><em>${q.cuantos === 1 ? 'Elige 1' : `Elige ${q.cuantos}`}</em></div><p class="nota">${q.ayuda}</p><div class="ops1">${q.opciones.map(o => h`<button type="button" data-a="forja_elige" data-k="${q.clave}" data-v="${o.v}" aria-pressed="${q.ahora.includes(o.v) ? 'true' : 'false'}"><b>${o.t}</b>${o.d && h`<small>${o.d}</small>`}</button>`)}</div></section>`);
const panelAspecto = (w, caras, a) => h`<h3>Retrato</h3><div class="caras-forja">${caras.map(([k, s, t]) => h`<button type="button" data-a="${a}" data-k="pinta" data-v="${k}" aria-pressed="${!w.foto && (w.pinta || '') === k ? 'true' : 'false'}">${foto(s)}<small>${t}</small></button>`)}</div><h3>Color</h3><div class="colores">${COLORES.map(c => h`<button type="button" data-a="${a}" data-k="color" data-v="${c}" style="--k:${c || 'var(--alto)'}" aria-label="${c ? 'Color ' + c : 'El de su clase'}" aria-pressed="${(w.color || '') === c ? 'true' : 'false'}">${!c && 'Clase'}</button>`)}</div><h3>Marco</h3><div class="marcos">${MARCOS.map(([k, t]) => h`<button type="button" class="${k && 'm-' + k}" data-a="${a}" data-k="marco" data-v="${k}" aria-pressed="${(w.marco || '') === k ? 'true' : 'false'}">${t}</button>`)}</div>`;
const VENTAJA_CLASE = c => [`Dado de golpe: d${c.dado}`, `Le importa: ${c.principal}`, c.magia ? 'Lanza conjuros' : 'No lanza conjuros', plural(c.subs, 'camino que elegir', 'caminos que elegir')];
// lo que se busca en una clase, con las notas de más abajo: [texto, qué nota mira]
const QUE_BUSCO = [['', 'Todas'], ['0', 'Fácil de llevar'], ['1', 'Mucho daño'], ['2', 'Aguantar'], ['3', 'Magia'], ['4', 'Ayudar al grupo']];
const PUERTAS = [['forja_ir', 'i-crear', 'Paso a paso', 'Eliges cada cosa con dibujos y te digo qué le va bien.', { i: 1 }], ['forja_cuenta', 'i-diario', 'Cuéntamelo', 'Escribes tu idea y lo preparo yo.'], ['test_abre', 'i-ayuda', '¿Qué héroe eres?', 'Seis preguntas y te propongo tres.'], ['forja_sorpresa', 'i-dados', 'Sorpréndeme', 'Un héroe entero al azar. Si no te gusta, otro.']];
Object.assign(PASOS_FORJA, {
  concepto(w) {
    return h`${!w.raza && h`<h2>¿Cómo quieres empezar?</h2><div class="puertas4">${PUERTAS.map(([a, im, t, s, d]) => h`<button type="button" data-a="${a}" ${d && h`data-i="${d.i}"`}><img src="img/${im}.webp" alt="" width="176" height="176"><span><b>${t}</b><small>${s}</small></span></button>`)}</div>`}<h2>¿Quién es?</h2><div class="dos">${campo('Nombre', entrada('nombre', w.nombre, 'maxlength="60" data-c="forja" placeholder="Si lo dejas vacío, lo pone la app"'))}<div class="campo"><span>Su aspecto es de</span><div class="partido ancho">${[['', 'Él'], ['1', 'Ella']].map(([k, t]) => h`<button type="button" data-a="crear_fem" data-v="${k}" aria-pressed="${!!k === !!w.fem ? 'true' : 'false'}">${t}</button>`)}</div></div></div>
      <div class="dos">${campo('Nivel', h`<div class="mas-menos"><button type="button" data-a="crear_nivel" data-n="-1" aria-label="Menos">−</button>${entrada('nivel', w.nivel, 'inputmode="numeric" maxlength="2"')}<button type="button" data-a="crear_nivel" data-n="1" aria-label="Más">+</button></div>`)}${campo('Campaña', elige('campana', [['', 'Sin campaña'], ...S.r.campanas.map(x => [x.id, x.nombre])], w.campana, 'data-c="crear"'))}</div>
      ${w.raza && h`<div class="fila">${boton('forja_cuenta', 'hechizos', 'Contarlo con mis palabras', 'suave chico')}${boton('forja_sorpresa', 'dados', 'Otro al azar', 'suave chico')}</div>`}${S.r.plantillas?.length > 0 && h`<h3>Tus plantillas</h3><div class="plantillas">${S.r.plantillas.map(p => h`<div><button type="button" data-a="pl_usa" data-id="${p.id}">${foto(p.svg)}<span><b>${p.nombre}</b><small>${p.raza} · ${p.clase} ${p.nivel}</small></span></button><button type="button" class="redondo" data-a="pl_borra" data-id="${p.id}" aria-label="Borrar la plantilla ${p.nombre}">${ico('cerrar')}</button></div>`)}</div>`}`;
  },
  especie(w) {
    const r = S.t.razas.find(x => x.k === w.raza), xs = S.t.razas.filter(x => S.r.fans || !x.extra), l = r?.linajes.find(x => x.k === w.linaje), ls = r?.linajes.filter(x => S.r.fans || !x.extra) || [];
    return h`<h2>¿De qué especie es?</h2>${r && h`<article class="detalle">${foto(caraDe(l || r, w))}<div><h3>${w.fem && r.fem ? r.fem : r.k}${l && ` · ${l.k}`}</h3><ul class="puntos">${[...r.rasgos, ...(l?.rasgos || [])].slice(0, 7).map(y => h`<li>${y}</li>`)}</ul></div></article>${ls.length > 0 && h`<h3>${l ? 'Su linaje' : 'Ahora, su linaje'}</h3><div class="linajes">${ls.map(x => h`<button type="button" data-a="crear_pon" data-k="linaje" data-v="${x.k}" aria-pressed="${x.k === w.linaje ? 'true' : 'false'}">${foto(caraDe(x, w))}<span><b>${x.k}${x.extra && ' ★'}</b><small>${x.rasgos.slice(0, 2).join('. ')}</small></span></button>`)}</div>`}`}
      ${piezasDe(xs, 'raza', w.raza, x => caraDe(x, w), x => w.fem && x.fem ? x.fem : x.k)}`;
  },
  clase(w) {
    const c = S.t.clases.find(x => x.k === w.clase), todas = S.t.clases.filter(x => S.r.fans || !x.extra), n = NOTAS[w.clase], bu = w.busco || '', xs = bu ? todas.filter(x => (NOTAS[x.k]?.[bu] || 0) >= 4).sort((a, b) => NOTAS[b.k][bu] - NOTAS[a.k][bu]) : todas, pega = x => (PEGAN[x.k] || '').split(' ').includes(w.raza);
    if (c && +w.nivel >= 3 && w.subsDe !== c.k) { w.subsDe = c.k; w.subs = null; pide('subs', { clase: c.k }).then(d => { if (w.subsDe === c.k) { w.subs = d.subs.map(s => [s.v, s.t]); pinta(true); } }).catch(e => console.error(e)); }
    return h`<h2>¿Cuál es su clase?</h2><div class="fila">${boton('test_abre', 'ayuda', '¿Qué héroe eres?', 'suave chico')}${boton('clase_ayuda', 'ayuda', 'No sé cuál elegir', 'suave chico')}${boton('compara', 'copiar', 'Comparar dos', 'suave chico')}</div>${c && h`<article class="detalle" style="--c:${c.color}">${foto(c.cara)}<div><h3>${w.fem ? c.fem : c.k}</h3><p>${c.frase}.</p><ul class="puntos">${VENTAJA_CLASE(c).map(y => h`<li>${y}</li>`)}</ul>${n && h`<div class="notas-c">${QUE_NOTA.map((t, i) => h`<span>${t}<i style="--n:${n[i]}"></i></span>`)}</div>`}</div></article>
      ${+w.nivel >= 3 ? w.subs ? campo('Subclase', elige('subclase', [['', 'La elijo después, con sus dibujos'], ...w.subs], w.subclase || '', 'data-c="forja"')) : h`<p class="nota">Buscando sus subclases…</p>` : h`<p class="nota">La subclase se elige al llegar al nivel 3.</p>`}`}
      <div class="busco"><span>Busco:</span><div class="fichas" role="group" aria-label="Qué buscas">${QUE_BUSCO.map(([v, t]) => h`<button type="button" data-a="forja_busco" data-v="${v}" aria-pressed="${v === bu ? 'true' : 'false'}">${t}</button>`)}</div></div>
      ${piezasDe(xs, 'clase', w.clase, x => x.cara, x => w.fem ? x.fem : x.k, x => x.frase, x => pega(x) && 'Le va a tu especie')}`;
  },
  fin(w) {
    const v = w.v, fila = (t, x, i) => h`<li><span>${t}</span><b>${x}</b>${boton('forja_ir', 'editar', 'Cambiar', 'suave chico', { i })}</li>`, kit = v.kits[w.kit || 0];
    return h`<details class="plegado" open><summary>${ico('heroes')}Aspecto: retrato, color y marco</summary>${PASOS_FORJA.aspecto(w)}</details><details class="plegado" open><summary>${ico('escribir')}Historia y lazos con el grupo</summary>${PASOS_FORJA.historia(w)}</details>
      <h2>Repasa y forja</h2><ul class="repaso">${fila('Nombre', w.nombre || 'Lo pone la app', 0)}${fila('Nivel', w.nivel, 0)}${fila('Especie', w.raza + (w.linaje ? ` · ${w.linaje}` : ''), 1)}${fila('Clase', w.clase + (w.subclase && +w.nivel >= 3 ? ` · ${w.subclase}` : ''), 2)}${fila('Trasfondo', w.trasfondo, 3)}${fila('Características', Object.entries(v.caract).map(([k, n]) => `${k} ${n}`).join(', '), 4)}${v.elige.filter(q => !DE_MAGIA.includes(q.clave)).map(q => fila(q.titulo, q.ahora.join(', '), 4))}${fila('Equipo', kit.n, 5)}${v.elige.filter(q => DE_MAGIA.includes(q.clave)).map(q => fila(q.titulo, q.ahora.join(', '), 5))}</ul>
      ${+w.nivel > 1 && h`<p class="nota">Lo de los niveles 2 a ${w.nivel} lo eliges al forjarlo, uno a uno.</p>`}`;
  },
});
const piezasDe = (xs, k, v, im, t, s, sello) => { const una = x => h`<button type="button" class="pieza ${k === 'clase' && 'clase'}" style="${x.color && `--c:${x.color}`}" data-a="crear_pon" data-k="${k}" data-v="${x.k}" aria-pressed="${x.k === v ? 'true' : 'false'}">${foto(im(x))}${sello?.(x) && h`<em class="sello">${sello(x)}</em>`}<b>${t(x)}${x.extra && ' ★'}</b>${s && h`<small>${s(x)}</small>`}</button>`, ex = xs.filter(x => x.extra); return h`<div class="piezas ${k}">${xs.filter(x => !x.extra).map(una)}<button type="button" class="pieza azar" data-a="crear_azar" data-k="${k}">${new Html(dado('?'))}<b>Al azar</b></button></div>${ex.length > 0 && h`<h3>De fans y otros autores ★</h3><div class="piezas ${k}">${ex.map(una)}</div>`}`; };
function faltaEn(w) { const r = S.t.razas.find(x => x.k === w.raza); return !r ? 1 : r.linajes.length && !w.linaje ? 1 : !w.clase ? 2 : 9; } // hasta qué paso se puede llegar
function asistente7(w) {
  const tope = faltaEn(w), i = Math.min(w.f || 0, tope === 9 ? 6 : tope), [k] = FORJA[i], c = S.t.clases.find(x => x.k === w.clase), listo = tope === 9;
  if (listo && !w.v && !w.pidiendo) { w.pidiendo = true; miraForja().catch(e => aviso(e.message, true)).finally(() => { w.pidiendo = false; }); }
  guardaBorrador(w);
  const cuerpo = i > 2 && !w.v ? h`<p>Encendiendo la forja…</p>` : PASOS_FORJA[k](w), r = S.t.razas.find(x => x.k === w.raza);
  return h`${cabeza('Crear personaje', `Paso ${i + 1} de ${FORJA.length}: ${FORJA[i][1].toLowerCase()}. Se guarda solo mientras lo haces.`, (w.raza || w.nombre || w.texto) && boton('forja_cero', 'borrar', 'Empezar de cero', 'suave chico'))}
    <nav class="forja-pasos" aria-label="Pasos" style="--va:${i / (FORJA.length - 1)}">${FORJA.map(([, t, ic], j) => h`<button type="button" data-a="forja_ir" data-i="${j}" class="${j < i && 'hecho'}" aria-label="${j + 1}. ${t}" aria-current="${j === i ? 'step' : 'false'}" ${j > tope && new Html('disabled')}>${ico(ic)}<span>${j + 1}. ${t}</span></button>`)}</nav>
    <div class="forja ${!i && !w.raza && 'sola'}">${!i && !w.raza ? '' : listo && w.v ? escenario(w, c) : h`<section class="forja-ver" style="--c:${c?.color || '#8a6230'}"><div class="rayos"></div>${r ? foto(caraDe(r.linajes.find(x => x.k === w.linaje) || r, w), 'retrato') : h`<div class="retrato sin-cara">${ico('heroes')}</div>`}<div class="forja-quien"><b>${w.nombre || 'Tu héroe'}</b><small>${[w.raza, w.linaje, w.clase].filter(Boolean).join(' · ') || 'Aquí lo verás formarse'}</small></div></section>`}
    <section class="panel forja-paso p-${k}" id="f-crear">${cuerpo}<div class="fila entre pie-forja">${i > 0 ? boton('forja_ir', 'atras', 'Atrás', 'suave', { i: i - 1 }) : h`<span></span>`}<div class="fila">${w.azar && i === 6 && boton('forja_sorpresa', 'dados', 'Otro', 'suave')}${listo && i < 6 && boton('crear_ok', 'ok', 'Crear ya', 'suave')}${i < 6 ? boton('forja_ir', 'subir', 'Siguiente', 'grande', { i: i + 1 }) : boton('crear_ok', 'fuego', 'Forjar a mi héroe', 'grande')}</div></div></section></div>`;
}
// el borrador se guarda en el aparato, y al volver sigue donde estaba
let borradorYa = '';
function guardaBorrador(w) { const { v, subs, pidiendo, vuelta, cambia, ...x } = w, t = JSON.stringify(x); if (t === borradorYa) return; borradorYa = t; local.pon('borrador', x.raza || x.nombre || x.texto ? x : null); }
async function traeBorrador() { const x = await local.lee('borrador'); if (x && !S.borr.crear) { S.borr.crear = { ...RAZA0, ...x, subsDe: '' }; borradorYa = JSON.stringify(x); } }
// ------------------------------------------------------------ la presentación, con todo elegido
async function presenta(id) {
  const x = await pide('ficha', { ident: id }), f = x.f, e = document.createElement('div');
  S.f = x; e.className = 'presenta' + (x.marco ? ' m-' + x.marco : ''); e.style.setProperty('--c', x.color); e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', `Te presentamos a ${x.nombre}`);
  e.innerHTML = h`${fondo(x.clase)}<div class="rayos"></div><div class="ascuas">${Array.from({ length: 26 }, (_, i) => h`<i style="--x:${(i * 41) % 100};--d:${(i * 17) % 40 / 10}s;--t:${3 + i % 4}s"></i>`)}</div><section><small>Ha nacido un héroe</small>${foto(x.svg, 'retrato')}<h1 aria-label="${x.nombre}">${[...x.nombre].map((l, i) => h`<span aria-hidden="true" style="--i:${i}">${l === ' ' ? '\u00a0' : l}</span>`)}</h1><p>${x.raza}${x.linaje && ` (${x.linaje})`} · ${x.clase} de nivel ${x.nivel} · ${f.trasfondo}</p><div class="presenta-nums">${[['corazon', f.pg, 'Vida'], ['escudo', f.ca, 'Armadura'], ['rayo', signo(f.iniciativa), 'Iniciativa']].map(([i, n, t], j) => h`<div style="--i:${j}">${ico(i)}<b>${n}</b><small>${t}</small></div>`)}</div><div class="fila centro">${boton('presenta_carta', 'llevar', 'Mandar su carta', 'suave')}${boton('presenta_ya', 'ok', 'Ver su hoja', 'grande')}</div></section>`.t;
  document.body.append(e); setTimeout(() => e.isConnected && TEATRO.fiesta('', x.color), 900); suena('combate'); suena('nivel', 0, 1); $('[data-a=presenta_ya]', e).focus({ preventScroll: true });
}
// ------------------------------------------------------------ qué héroe eres, y comparar
const TEST = [
  ['Una puerta cerrada te corta el paso.', [['La tiro abajo', 'Bárbaro Guerrero'], ['La abro sin que nadie se entere', 'Pícaro Explorador'], ['Algún hechizo habrá', 'Mago Hechicero Brujo'], ['Llamo y me hago su amigo', 'Bardo Paladín']]],
  ['Tus amigos están en apuros.', [['Me pongo delante', 'Paladín Guerrero Bárbaro'], ['Los curo', 'Clérigo Druida Bardo'], ['Disparo desde lejos', 'Explorador Hechicero Mago'], ['Se me ocurre algo muy listo', 'Pícaro Artificiero Monje']]],
  ['Un día libre. ¿Qué haces?', [['Me pierdo por el bosque', 'Druida Explorador'], ['Cacharreo o leo', 'Artificiero Mago'], ['Fiesta en la taberna', 'Bardo Hechicero Pícaro'], ['Entreno', 'Monje Guerrero Bárbaro']]],
  ['¿De dónde sale tu fuerza?', [['De entrenar cada día', 'Monje Guerrero Pícaro'], ['De mi fe', 'Clérigo Paladín'], ['De un trato que no debí firmar', 'Brujo Brujo'], ['Nací así', 'Hechicero Bárbaro Druida']]],
  ['¿Cuántas cosas quieres recordar en tu turno?', [['Pocas: pego y ya', 'Bárbaro Guerrero Pícaro'], ['Unas cuantas', 'Paladín Explorador Monje'], ['Bastantes', 'Clérigo Druida Bardo Brujo'], ['Todas, me encanta', 'Mago Artificiero Hechicero']]],
  ['Un dragón abre un ojo y te mira.', [['¡A por él!', 'Bárbaro Paladín Guerrero'], ['Le propongo un negocio', 'Bardo Brujo'], ['Ya le he quitado tres monedas', 'Pícaro Monje'], ['Le pregunto por su infancia', 'Druida Mago Clérigo']]],
];
const PEGAN = { Bárbaro: 'Goliat Orco Humano', Guerrero: 'Humano Enano Orco', Paladín: 'Dracónido Aasimar Humano', Pícaro: 'Mediano Gnomo Elfo', Explorador: 'Elfo Humano', Mago: 'Gnomo Elfo', Hechicero: 'Tiefling Dracónido', Brujo: 'Tiefling Aasimar', Bardo: 'Mediano Humano Tiefling', Clérigo: 'Enano Aasimar', Druida: 'Elfo Gnomo', Monje: 'Humano Elfo', Artificiero: 'Gnomo Enano' };
// facilidad, daño, aguante, magia y ayuda al grupo, del 1 al 5
const NOTAS = { Bárbaro: [5, 5, 5, 1, 2], Guerrero: [5, 4, 4, 1, 2], Paladín: [3, 4, 5, 2, 4], Pícaro: [4, 4, 2, 1, 2], Explorador: [3, 4, 3, 2, 3], Mago: [1, 4, 1, 5, 4], Hechicero: [2, 5, 1, 4, 2], Brujo: [3, 4, 2, 4, 2], Bardo: [2, 2, 2, 4, 5], Clérigo: [3, 3, 4, 4, 5], Druida: [1, 3, 3, 4, 4], Monje: [3, 4, 3, 1, 2], Artificiero: [2, 3, 3, 3, 4], Meigo: [2, 2, 2, 4, 5], Mariscal: [3, 3, 4, 1, 5], Mecanista: [2, 3, 4, 3, 3], Teúrgo: [1, 3, 1, 5, 4], Vanguardia: [3, 4, 5, 1, 4] };
const QUE_NOTA = ['Fácil de llevar', 'Daño', 'Aguante', 'Magia', 'Ayuda al grupo'];
let TQ = null;
function pintaTest() {
  const e = TQ.e, i = TQ.r.length;
  if (i < TEST.length) { const [q, ops] = TEST[i]; $('.cuerpo', e).innerHTML = h`<div class="pasito"><i style="width:${i / TEST.length * 100}%"></i></div><h3 class="test-q">${q}</h3><div class="test-ops">${ops.map(([t], j) => h`<button type="button" data-a="test_di" data-i="${j}" style="--i:${j}">${t}</button>`)}</div>`.t; return; }
  const p = {}; TQ.r.forEach((j, k) => TEST[k][1][j][1].split(' ').forEach((c, o) => { p[c] = (p[c] || 0) + 3 - o * .5; }));
  const xs = Object.entries(p).sort((a, b) => b[1] - a[1]).slice(0, 3), tope = xs[0][1];
  $('.cuerpo', e).innerHTML = h`<p class="test-q">Eres, sobre todo…</p><div class="test-fin">${xs.map(([k, n], j) => { const c = S.t.clases.find(y => y.k === k), rz = (PEGAN[k] || '').split(' ').find(y => S.t.razas.some(q => q.k === y)); return h`<button type="button" data-a="test_elige" data-c="${k}" data-r="${rz || ''}" class="${!j && 'primera'}" style="--c:${c.color};--i:${j}">${foto(c.cara)}<b>${rz ? `${rz} ` : ''}${k.toLowerCase()}</b><em>${Math.round(70 + 28 * n / tope - j * 4)} % como tú</em><small>${c.frase}</small></button>`; })}</div><div class="fila centro">${boton('test_abre', 'azar', 'Repetir', 'suave')}</div>`.t; suena('critico');
}
function pintaCompara(e) { const ks = ['a', 'b'].map(n => $(`[name=${n}]`, e).value), cs = ks.map(k => S.t.clases.find(c => c.k === k)); $('.compara', e).innerHTML = h`<div class="cabezas">${cs.map(c => h`<figure style="--c:${c.color}">${foto(c.cara)}<b>${c.k}</b><small>${c.frase}</small>${boton('compara_esta', 'ok', 'Elegir', 'chico', { v: c.k })}</figure>`)}</div>${QUE_NOTA.map((t, i) => h`<div class="barra2"><i style="--n:${(NOTAS[ks[0]] || [])[i] || 0};--c:${cs[0].color}"></i><span>${t}</span><i style="--n:${(NOTAS[ks[1]] || [])[i] || 0};--c:${cs[1].color}"></i></div>`)}`.t; }
// ------------------------------------------------------------ los botones
const A_FORJA = {
  forja_busco(d) { guardaForja(); S.borr.crear.busco = d.v; return pinta(true); },
  forja_cuenta() { guardaForja(); const e = capa(h`<p>Di lo que sepas: especie, clase, nivel, qué fue antes… Lo que no digas lo elijo yo, y luego lo cambias todo.</p>${area('idea', S.borr.crear.texto || '', 4, 'Una enana clériga que fue soldado, de nivel 3')}<div class="fichas suelta">${['Un elfo que dispara desde los árboles', 'Una tiefling que hizo un trato que no debía', 'Un enano grandote que protege a todos', 'Una gnoma que inventa cacharros'].map(t => h`<button type="button" data-a="forja_ejemplo" data-v="${t}">${t}</button>`)}</div>`, { titulo: 'Cuéntame tu idea', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('forja_cuenta_ok', 'hechizos', 'Prepararlo')}` }); $('textarea', e).focus(); },
  forja_ejemplo(d, b) { $('textarea', b.closest('.capa')).value = d.v; },
  async forja_cuenta_ok(d, b) { const t = lee(b.closest('.capa'), 'idea').trim(); if (!t) return aviso('Escribe algo antes, o toca un ejemplo.'); cierraTodo(); guardaForja(); const w = S.borr.crear; w.texto = t; if (w.azar) { w.nombre = ''; w.azar = false; } await A.forja_idea(); },
  async forja_sorpresa() { // un héroe entero, con una clase que le pegue a su especie más a menudo que no
    guardaForja(); const w = S.borr.crear, uno = xs => xs[Math.floor(Math.random() * xs.length)], vale = x => S.r.fans || !x.extra;
    const c = uno(S.t.clases.filter(vale)), rs = S.t.razas.filter(vale), pegan = rs.filter(x => (PEGAN[c.k] || '').split(' ').includes(x.k)), r = uno(pegan.length && Math.random() < .6 ? pegan : rs), l = uno(r.linajes.filter(vale));
    const fem = Math.random() < .5, n = await pide('idea', { texto: `${fem ? 'Una' : 'Un'} ${fem && r.fem || r.k} ${fem ? c.fem : c.k}` });
    S.borr.crear = { ...RAZA0, nivel: w.nivel, campana: w.campana, ...OTRO0, raza: r.k, linaje: l?.k || '', clase: c.k, fem, nombre: n.nombre || '', color: uno(COLORES), marco: uno(MARCOS)[0], q1: uno(PREGUNTAS[0][2]), q2: uno(PREGUNTAS[1][2]), q3: uno(PREGUNTAS[2][2]), azar: true, f: 6 };
    suena('dados', 3); await A.crear_cara({}); await miraForja(); scrollTo(0, 0);
  },
  async forja_ir(d) {
    guardaForja(); const w = S.borr.crear, i = +d.i, tope = faltaEn(w);
    if (i > tope) return aviso(tope === 1 ? (w.raza ? 'Elige antes su linaje.' : 'Elige antes su especie.') : 'Elige antes su clase.');
    w.f = i; w.coge = ''; w['visto' + i] = true; if (tope === 9) await miraForja(); else await pinta(true); scrollTo(0, 0);
  },
  async forja_cero() { if (!await pregunta('¿Empezar de cero?', 'Se borra el borrador de este héroe. Los que ya has creado no se tocan.', 'Empezar de cero', true)) return; S.borr.crear = { ...RAZA0 }; local.pon('borrador', null); await pinta(); },
  async forja_idea() {
    guardaForja(); const w = S.borr.crear, x = await pide('idea', { texto: w.texto || '' });
    $('#f-crear')?.removeAttribute('id'); // lo escrito en este paso ya está leído: que no pise lo que ha entendido
    Object.assign(w, OTRO0, { raza: x.raza, linaje: x.linaje || '', clase: x.clase, subclase: x.subclase || '', trasfondo: x.trasfondo, nombre: w.nombre || x.nombre, fem: x.fem, nivel: x.nivel, fijas: Object.keys(x.fijas || {}).length ? x.fijas : null, f: 6 });
    await A.crear_cara({}); await miraForja(); scrollTo(0, 0); aviso(`Preparado. ${x.avisos.join(' ')} Repásalo y cambia lo que quieras.`);
  },
  async forja_pon(d) { guardaForja(); const w = S.borr.crear; w[d.k] = d.k === 'kit' ? +d.v : d.v; if (d.k === 'trasfondo') w.suben = null; if (d.k === 'pinta') w.foto = ''; suena('elige'); await miraForja(); },
  async forja_modo(d) { guardaForja(); const w = S.borr.crear; w.modo2 = d.v; w.coge = ''; w.fijas = null; w.reparto = d.v === 'dados' && w.tirado ? { ...w.tirado } : d.v === 'puntos' ? { ...w.v.rec } : null; await miraForja(); },
  async forja_coge(d) { const w = S.borr.crear; if (w.modo2 === 'dados' && !w.tirado) return aviso('Tira antes los dados.'); if (!w.coge || w.coge === d.k) { w.coge = w.coge ? '' : d.k; return pinta(true); } const r = { ...(w.reparto || w.v.rec) }; [r[w.coge], r[d.k]] = [r[d.k], r[w.coge]]; w.reparto = r; if (w.modo2 === 'dados') w.tirado = { ...r }; w.coge = ''; suena('elige'); await miraForja(); },
  async forja_punto(d) { const w = S.borr.crear, r = { ...(w.reparto || w.v.rec) }, n = r[d.k] + +d.n; if (n < 8 || n > 15) return; r[d.k] = n; if (gastado(r) > 27) return; w.reparto = r; await miraForja(); },
  async forja_tira(d, b) {
    const w = S.borr.crear, t = $('.tiradas6 .tapete'), sale = []; b.disabled = true;
    for (let i = 0; i < 6 && t.isConnected; i++) { const xs = tirar('4d6').xs.sort((p, q) => q - p); sale.push(xs[0] + xs[1] + xs[2]); t.innerHTML = ''; suena('dados', 4); await new Promise(s => rodar(t, xs.map((v, j) => [6, v, j === 3]), s)); await new Promise(s => setTimeout(s, 260)); }
    if (S.borr.crear !== w || sale.length < 6) return; sale.sort((p, q) => q - p); w.tirado = Object.fromEntries(w.v.prior.map((c, i) => [c, sale[i]])); w.reparto = { ...w.tirado }; await miraForja(); aviso(`Has sacado ${sale.join(', ')}. Los he colocado según tu clase.`);
  },
  async forja_elige(d) { // marca una opción; si ya están todas, la nueva ocupa el sitio de la primera que se marcó
    guardaForja(); const w = S.borr.crear, q = w.v.elige.find(y => y.clave === d.k), xs = [...(w.elec?.[d.k] || q.ahora)], i = xs.indexOf(d.v);
    if (i >= 0) { if (q.cuantos > 1) aviso('Toca otra para cambiarla por esa.'); return; }
    if (xs.length >= q.cuantos) xs.shift(); xs.push(d.v); w.elec = { ...w.elec, [d.k]: xs }; suena('elige');
    const y = $$('.ops1').map(e => e.scrollTop); await miraForja(); $$('.ops1').forEach((e, j) => { e.scrollTop = y[j] || 0; }); // la lista se queda por donde iba
  },
  forja_dice(d) { guardaForja(); const w = S.borr.crear; w[d.k] = w[d.k] === d.v ? '' : d.v; return pinta(true); },
  forja_otra() { guardaForja(); S.borr.crear.vez = (S.borr.crear.vez || 0) + 1; return pinta(true); },
  forja_lazo(d) { guardaForja(); cambiaLazo(S.borr.crear, d.i); return pinta(true); },
  async forja_foto() {
    guardaForja(); const w = S.borr.crear, g = [await eligeFichero(false)].flat()[0]; if (!g) return; const im = await createImageBitmap(g).catch(() => null); if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
    const l = Math.min(im.width, im.height), [c, x] = lienzo(360, 360); x.drawImage(im, (im.width - l) / 2, (im.height - l) / 3, l, l, 0, 0, 360, 360); w.foto = c.toDataURL('image/jpeg', .84); await pinta(true);
  },
  presenta_ya() { const e = $('.presenta'); e?.classList.add('sale'); setTimeout(() => e?.remove(), 450); }, async presenta_carta() { A.presenta_ya(); await A.tarjeta(); },
  test_abre() { cierraTodo(); TQ = { r: [], e: capa(' ', { titulo: '¿Qué héroe eres?', clase: 'alta' }) }; pintaTest(); }, test_di(d) { TQ.r.push(+d.i); suena('elige'); pintaTest(); },
  async test_elige(d) { cierraTodo(); guardaForja(); const w = S.borr.crear || {}; S.borr.crear = { ...RAZA0, ...Object.fromEntries(['nombre', 'fem', 'nivel', 'campana', 'foto', 'color', 'marco', 'q1', 'q2', 'q3', 'lazos'].filter(k => w[k]).map(k => [k, w[k]])), raza: d.r, clase: d.c, f: 1 }; await A.crear_cara({}); scrollTo(0, 0); },
  compara() { const ks = S.t.clases.filter(c => S.r.fans || !c.extra).map(c => [c.k, c.k]), e = capa(h`<div class="dos">${elige('a', ks, 'Guerrero')}${elige('b', ks, 'Mago')}</div><div class="compara"></div>`, { titulo: 'Comparar clases', clase: 'alta' }); for (const s of $$('select', e)) s.onchange = () => pintaCompara(e); pintaCompara(e); },
  compara_esta(d) { cierraTodo(); return A.crear_pon({ k: 'clase', v: d.v }); },
  async aspecto() { cierraTodo(); const x = S.f, e = capa(' ', { titulo: 'Su aspecto', clase: 'alta' }); e.x = { pinta: x.pinta, color: x.color_propio, marco: x.marco, foto: x.foto }; e.ident = x.id; e.caras = x.caras; $('.cuerpo', e).innerHTML = panelAspecto(e.x, e.caras, 'aspecto_pon').t; },
  pl_guarda() { cierraTodo(); capa(h`${campo('Nombre de la plantilla', entrada('nombre', S.f.nombre, 'maxlength="60"'))}<p class="nota">Guarda su raza, clase, nivel, características, lo elegido y su equipo. No guarda sus notas, su foto ni su campaña.</p>`, { titulo: 'Guardar como plantilla', clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('pl_guarda_ok', 'ok', 'Guardar', '', { id: S.f.id })}` }); },
  async pl_guarda_ok(d, b) { const n = lee(b.closest('.capa'), 'nombre'); await cambia(pide('plantilla_guardar', { ident: d.id, nombre: n })); cierraTodo(); },
  pl_usa(d) { const p = S.r.plantillas.find(x => x.id === d.id); capa(campo('¿Cómo se llama el nuevo?', entrada('nombre', '', `maxlength="80" placeholder="${esc(p.nombre)}"`)), { titulo: p.nombre, clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('pl_usa_ok', 'fuego', 'Forjarlo', '', { id: d.id })}` }).querySelector('input').focus(); },
  async pl_usa_ok(d, b) { const r = await pide('plantilla_usar', { ident: d.id, nombre: lee(b.closest('.capa'), 'nombre') }); cierraTodo(); await estrena(r); },
  async pl_borra(d) { const p = S.r.plantillas.find(x => x.id === d.id); if (await pregunta('¿Borrar la plantilla?', `Se borra «${p.nombre}». Los héroes que ya has creado con ella se quedan.`, 'Borrar', true)) await cambia(pide('plantilla_borrar', { ident: d.id })); },
  historia() { cierraTodo(); const e = capa(' ', { titulo: 'Su historia', clase: 'alta' }); e.classList.add('su-historia'); e.x = { nombre: S.f.nombre }; e.ident = S.f.id; pintaHistoria(e); },
  hist_dice(d, b) { const e = leeHistoria(b); e.x[d.k] = e.x[d.k] === d.v ? '' : d.v; pintaHistoria(e); },
  hist_otra(d, b) { const e = leeHistoria(b); e.x.vez = (e.x.vez || 0) + 1; pintaHistoria(e); },
  hist_lazo(d, b) { const e = leeHistoria(b); cambiaLazo(e.x, d.i); pintaHistoria(e); },
  async hist_ok(d, b) {
    const e = leeHistoria(b), t = relato(e.x); if (!t) return aviso('Contesta al menos una pregunta o añade un lazo.');
    const x = await pide('ficha', { ident: e.ident }); await cambia(pide('notas', { ident: e.ident, texto: [x.f.notas, t].filter(Boolean).join('\n\n') })); cierraTodo(); aviso('Su historia está en sus notas.');
  },
  async aspecto_pon(d, b) { const e = b.closest('.capa'); e.x[d.k] = d.v; await cambia(pide('aspecto', { ident: e.ident, pinta: e.x.pinta || '', color: e.x.color || '', marco: e.x.marco || '' })); if (e.isConnected) $('.cuerpo', e).innerHTML = panelAspecto(e.x, e.caras, 'aspecto_pon').t; },
};
function cambiaLazo(w, i) { const l = w.lazos ||= []; if (i != null) l.splice(+i, 1); else l.push({ n: S.r.personajes.filter(p => p.nombre !== w.nombre)[l.length]?.nombre || '', r: LAZOS[l.length] }); }
function pintaHistoria(e) { const c = $('.cuerpo', e), y = c.scrollTop; c.innerHTML = h`${panelHistoria(e.x, 'hist')}<p class="nota">Se añade al final de sus notas, sin borrar lo que ya tengas.</p><div class="fila fin">${boton('hist_ok', 'ok', 'Guardar en sus notas', 'grande')}</div>`.t; c.scrollTop = y; }
function leeHistoria(b) { const e = b.closest('.capa'); for (const i of $$('input[name], select[name]', e)) e.x[i.name] = i.value; juntaLazos(e.x); return e; }
// al dejar de escribir se repinta, pero no en mitad de un toque: si se cambia la pantalla entre que se aprieta y se suelta, ese botón no se entera
let apretado = false;
for (const [n, v] of [['pointerdown', true], ['mousedown', true], ['pointerup', false], ['pointercancel', false], ['mouseup', false]]) document.addEventListener(n, () => { apretado = v; }, true);
function trasToque(f) { const mira = () => { if (apretado) setTimeout(mira, 50); else if (!document.activeElement?.matches('input, textarea')) f(); }; /* si ya escribe en otro campo, se deja para cuando acabe */ setTimeout(mira, 120); }
document.addEventListener('change', ev => { if (ev.target.dataset.c !== 'hist') return; const e = leeHistoria(ev.target); trasToque(() => { if (e.isConnected) { leeHistoria($('.cuerpo', e)); pintaHistoria(e); } }); });
function juntaLazos(w) { for (const [i, l] of (w.lazos || []).entries()) { if (w['lazo' + i] !== undefined) l.n = w['lazo' + i].trim(); if (w['rel' + i] !== undefined) l.r = w['rel' + i]; delete w['lazo' + i]; delete w['rel' + i]; } }
function guardaForja() { guardaCrear(); const w = S.borr.crear; juntaLazos(w); if (typeof w.suben === 'string') w.suben = w.suben ? w.suben.split(',') : null; }
document.addEventListener('change', ev => { if (ev.target.dataset.c !== 'forja') return; guardaForja(); const w = S.borr.crear, suben = ev.target.name === 'suben'; trasToque(() => { if (S.borr.crear === w && $('#f-crear')) (suben ? miraForja() : (guardaForja(), pinta(true))).catch(e => aviso(e.message, true)); }); });
