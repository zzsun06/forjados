'use strict';
// Las piezas con las que se hacen todas las pantallas: textos seguros, botones, avisos, hojas que suben y trozos que se repiten.

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
class Html { constructor(t) { this.t = t; } }
const val = v => v instanceof Html ? v.t : Array.isArray(v) ? v.map(val).join('') : v == null || v === false || v === true ? '' : esc(v);
const h = (s, ...v) => new Html(s.reduce((a, p, i) => a + val(v[i - 1]) + p)); // todo lo que entra se escapa, menos lo que ya es Html
// Un retrato por capas llega como «img/a.webp|img/b.webp»: la de arriba es la imagen y las demás van de fondo
const capas = s => s.startsWith('img/') ? s.split('|') : [s];
// los dibujos grandes esperan a que la pantalla ya se vea, para que la app abra antes
const cuandoLibre = () => new Promise(s => { const va = () => setTimeout(s, 700); document.readyState === 'complete' ? va() : addEventListener('load', va, { once: true }); });
const foto = (svg, clase = '', alt = '') => svg.startsWith('img/') && svg.includes('|') ? h`<img class="${clase} suya" alt="${alt}" decoding="async" loading="lazy" src="${capas(svg).at(-1)}" style="background:${capas(svg).slice(0, -1).reverse().map(x => `url(${x}) center/cover`).join()}">` : /^(data:|img\/)/.test(svg) ? h`<img class="${clase} suya" alt="${alt}" decoding="async" loading="lazy" src="${svg}">` : h`<img class="${clase}" alt="${alt}" decoding="async" loading="lazy" src="data:image/svg+xml,${new Html(encodeURIComponent(svg).replace(/'/g, '%27'))}">`;
// El dibujo de una subclase va en una esquina de su capa: aquí se amplía esa esquina. Las inventadas llevan su medallón
const medalla = (svg, alt = '') => svg.startsWith('img/s-') ? h`<i class="medalla" role="img" aria-label="${alt}" style="background-image:url(${svg})"></i>` : foto(svg, '', alt);
const signo = n => n < 0 ? '−' + -n : '+' + n;
const normal = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const boton = (a, icono, texto, clase = '', datos = {}) => h`<button type="button" class="bt ${clase}" data-a="${a}" ${Object.entries(datos).map(([k, v]) => h`data-${k}="${v}" `)}>${icono && ico(icono)}<span>${texto}</span></button>`;
const vacio = (titulo, texto, ...bts) => h`<div class="vacio">${new Html(dado('?', 20, 'grande'))}<h3>${titulo}</h3><p>${texto}</p><div class="fila centro">${bts}</div></div>`;

// cómo se ve en este aparato: el tamaño de la letra y si se mueven las cosas
const sinMover = () => localStorage['forjados-quieto'] === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;
function poneVista() { const d = document.documentElement, z = { grande: '1.12', enorme: '1.25' }[localStorage['forjados-letra']]; d.style.setProperty('--letra', z || '1'); d.classList.toggle('letra', !!z); d.classList.toggle('quieto', localStorage['forjados-quieto'] === '1'); }
poneVista();

let espera;
function aviso(t, malo, bt) {
  const e = $('#aviso');
  e.innerHTML = h`<span>${t}</span>${bt && boton(bt.a, '', bt.t, 'chico')}`.t;
  e.className = 'ver' + (malo ? ' malo' : '');
  clearTimeout(espera);
  espera = setTimeout(() => { e.className = ''; }, malo || bt ? 7000 : 3200);
}

// ------------------------------------------------------------ capas: hojas que suben desde abajo
function capa(cuerpo, { titulo = '', clase = '', pie = '', color = '' } = {}) {
  const e = document.createElement('div');
  e.className = 'capa ' + clase;
  if (color) e.style.setProperty('--c', color);
  e.innerHTML = h`<div class="fondo" data-a="cerrar"></div><section role="dialog" aria-modal="true" aria-label="${titulo}"><header><h2>${titulo}</h2><button type="button" class="redondo" data-a="cerrar" aria-label="Cerrar">${ico('cerrar')}</button></header><div class="cuerpo">${cuerpo}</div>${pie && h`<footer>${pie}</footer>`}</section>`.t;
  e.antes = document.activeElement;
  $('#capas').append(e);
  document.body.classList.add('tapado');
  $('section', e).tabIndex = -1;
  $('section', e).focus({ preventScroll: true });
  return e;
}
function cierra(e = $$('.capa').pop()) {
  if (!e) return;
  e.remove();
  e.alCerrar?.();
  if (!$('.capa')) document.body.classList.remove('tapado');
  if (e.antes?.isConnected) e.antes.focus({ preventScroll: true });
}
const cierraTodo = () => { while ($('.capa')) cierra(); };
const pregunta = (titulo, texto, si, peligro) => new Promise(ok => {
  const e = capa(h`<p>${texto}</p>`, { titulo, clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('dicho', '', si, peligro ? 'peligro' : '')}` });
  e.alCerrar = () => ok(false);
  $('[data-a=dicho]', e).onclick = ev => { ev.stopPropagation(); e.alCerrar = null; cierra(e); ok(true); };
});
const opcion = (a, icono, t, s, datos = {}, clase = '') => h`<button type="button" class="opcion ${clase}" data-a="${a}" ${Object.entries(datos).map(([k, v]) => h`data-${k}="${v}" `)}>${ico(icono)}<span><b>${t}</b>${s && h`<small>${s}</small>`}</span></button>`;
const elige = (nombre, ops, ahora, extra = '') => h`<select id="s-${nombre}" name="${nombre}" ${new Html(extra)}>${ops.map(o => { const [v, t] = Array.isArray(o) ? o : typeof o === 'object' ? [o.v ?? '', o.t] : [o, o]; return h`<option value="${v ?? ''}" ${(v ?? '') === (ahora ?? '') && new Html('selected')}>${t}</option>`; })}</select>`;
const campo = (t, x, nota) => h`<label class="campo"><span>${t}</span>${x}${nota && h`<small>${nota}</small>`}</label>`;
const entrada = (nombre, v = '', extra = '') => h`<input id="i-${nombre}" name="${nombre}" value="${v ?? ''}" autocomplete="off" ${new Html(extra)}>`;
const area = (nombre, v = '', filas = 3, ej = '') => h`<textarea id="a-${nombre}" name="${nombre}" rows="${filas}" placeholder="${ej}">${v ?? ''}</textarea>`;
const marca = (nombre, t, si, v = '1') => h`<label class="marca"><input type="checkbox" name="${nombre}" value="${v}" ${si && new Html('checked')}><span>${t}</span></label>`;
const lee = (e, n) => $(`[name="${n}"]`, e)?.value ?? '';

// ------------------------------------------------------------ trozos que se repiten
const vida = p => h`<div class="vida ${p.pg / p.pgmax <= .25 ? 'poca' : p.pg / p.pgmax <= .5 && 'media'}"><i style="width:${Math.round(p.pg / p.pgmax * 100)}%"></i></div>`;
const carta = p => h`<a class="carta ${p.marco && 'm-' + p.marco}" href="#h-${p.id}" style="--c:${p.color}"><div class="lamina">${foto(p.svg)}<b class="nivel">${p.nivel}</b>${(p.falta || p.revisar.length > 0) && h`<em>${p.falta ? 'Elige subclase' : 'Repasar'}</em>`}</div><div class="pie"><h3>${p.nombre}</h3><p>${p.raza} · ${p.clase}</p>${vida(p)}<small>${p.pg} de ${p.pgmax} puntos de golpe</small></div></a>`;
const HUECO = h`<a class="carta hueco" href="#crear"><div class="lamina">${ico('crear')}</div><div class="pie"><h3>Nuevo héroe</h3><p>Con dibujos o escribiendo</p></div></a>`;
const estandarte = (c, a = 'c-') => h`<a class="estandarte" href="#${a}${c.id}"><div class="nv"><small>nivel</small><b>${c.nivel}</b></div><div><h3>${c.nombre}</h3><p>${c.temas.join(' · ') || 'Sin temas'}</p></div><div class="caras">${c.gente.slice(0, 5).map(id => foto(heroe(id).svg))}${c.gente.length > 5 && h`<b>+${c.gente.length - 5}</b>`}</div></a>`;
const DIBUJO_DE = { heroes: 'heroes', crear: 'crear', campanas: 'campanas', juego: 'combate', m: 'master', biblioteca: 'hechizos', hechizos: 'hechizos', objetos: 'objetos', subclases: 'subclases', dados: 'dados', llevar: 'llevar', papelera: 'objetos', ajustes: 'ajustes', ayuda: 'ayuda', creditos: 'creditos', menu: 'app' };
const cabeza = (t, s, x) => h`<header class="cabeza">${DIBUJO_DE[S.ruta?.[0]] && h`<img class="cabeza-i" src="img/i-${DIBUJO_DE[S.ruta[0]]}.webp" alt="" width="176" height="176">`}<div><h1>${t}</h1>${s && h`<p>${s}</p>`}</div>${x && h`<div class="fila">${x}</div>`}</header>`;
const busca = (n, t) => h`<label class="buscador">${ico('buscar')}<input class="busca" id="b-${n}" name="${n}" type="search" placeholder="${t}" autocomplete="off"></label>`;
const fichas = (n, ops, ahora) => h`<div class="fichas" role="group">${ops.map(([v, t]) => h`<button type="button" data-a="filtro" data-n="${n}" data-v="${v}" aria-pressed="${String(v) === String(ahora) ? 'true' : 'false'}">${t}</button>`)}</div>`;
