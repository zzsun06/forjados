'use strict';
// Ayudas a mano: qué significa cada palabra al pasar por encima (o al dejar el dedo), secciones que se pliegan y el buscador de todo.
const PALABRAS = {
  Vida: 'Puntos de golpe: lo que aguantas. Con 0 caes al suelo.', 'Puntos de golpe': 'Tu vida. Con 0 caes al suelo, y vuelves descansando o si te curan.', Armadura: 'CA, clase de armadura: lo que tienen que sacar para darte.', CA: 'Clase de armadura: lo que tienen que sacar para darte.', Iniciativa: 'Quién va antes en un combate. Al empezar se tira 1d20 y se suma esto.', Velocidad: 'Lo que puedes andar en tu turno.', Competencia: 'Lo que sumas en lo que se te da bien. Sube con el nivel.', Percepción: 'Percepción pasiva: lo que notas sin buscar nada.',
  Fuerza: 'Para pegar con armas pesadas, trepar, saltar y levantar peso.', Destreza: 'Para arcos y armas ligeras, esquivar, abrir cerraduras e ir en silencio.', Constitución: 'Tu aguante: da vida y ayuda a no perder un conjuro.', Inteligencia: 'Saber cosas, investigar y la magia de los magos.', Sabiduría: 'Darse cuenta de las cosas, tratar animales y la magia de clérigos y druidas.', Carisma: 'Convencer, mentir y la magia de bardos, brujos, hechiceros y paladines.',
  Salvaciones: 'Tiradas para librarte de algo malo: un veneno, una trampa o un hechizo.', Habilidades: 'Las marcadas son las que mejor se te dan. Toca una y se tira sola.', Ataques: 'Toca uno para tirar. Si llega a la armadura del rival, le das.', 'Espacios de conjuro': 'La energía para lanzar. Los que brillan quedan; los tachados ya están gastados.', Condiciones: 'Cosas que te pasan, como estar envenenado o derribado.', Desafío: 'Lo peligrosa que es una criatura. Uno igual a vuestro nivel es una pelea normal para cuatro.',
};
const buscaPalabra = e => { const x = e.closest?.('.dato small, .forja-nums small, .seis small, .seis-forja small, .panel > h2, .j-ret em, .datos i, .presenta-nums small'); if (!x) return null; if (x.matches('.j-ret em')) return [x, 'CA']; const t = x.textContent.trim(); return PALABRAS[t] ? [x, t] : null; };
let globo;
function ensenaGlobo([x, k]) {
  globo ||= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'explica-g', role: 'tooltip' }));
  globo.innerHTML = h`<b>${k}</b>${PALABRAS[k]}`.t; globo.hidden = false; const r = x.getBoundingClientRect(), w = globo.offsetWidth, a = globo.offsetHeight;
  globo.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; globo.style.top = (r.top > a + 14 ? r.top - a - 9 : r.bottom + 9) + 'px';
}
const quitaGlobo = () => { if (globo) globo.hidden = true; };
document.addEventListener('mouseover', ev => { const p = matchMedia('(hover: hover)').matches && buscaPalabra(ev.target); p ? ensenaGlobo(p) : quitaGlobo(); });
let dedo; document.addEventListener('touchstart', ev => { quitaGlobo(); clearTimeout(dedo); const p = buscaPalabra(ev.target); if (p) dedo = setTimeout(() => ensenaGlobo(p), 420); }, { passive: true });
document.addEventListener('touchend', () => clearTimeout(dedo), { passive: true }); addEventListener('scroll', quitaGlobo, { passive: true, capture: true });
// ------------------------------------------------------------ plegar lo que no se usa: se recuerda en el aparato
const PLEGADAS = new Set(JSON.parse(localStorage['forjados-plegadas'] || '[]')), sePliega = x => x?.closest('.v-h .tab') && x.parentElement.matches('.panel');
function marcaPlegadas() { for (const x of $$('.v-h .tab .panel > h2')) { const t = x.textContent.trim(); x.tabIndex = 0; x.setAttribute('role', 'button'); x.setAttribute('aria-expanded', !PLEGADAS.has(t)); x.parentElement.classList.toggle('plegada', PLEGADAS.has(t)); } }
function pliega(x) { const t = x.textContent.trim(); PLEGADAS.has(t) ? PLEGADAS.delete(t) : PLEGADAS.add(t); localStorage['forjados-plegadas'] = JSON.stringify([...PLEGADAS]); marcaPlegadas(); }
document.addEventListener('click', ev => { const x = ev.target.closest('h2'); if (sePliega(x)) pliega(x); });
document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('h2') && sePliega(ev.target)) { ev.preventDefault(); pliega(ev.target); } if (ev.key === 'Escape') quitaGlobo(); });
// ------------------------------------------------------------ buscar en todo a la vez
function encuentra(q) {
  const b = normal(q.trim()); if (b.length < 2) return [];
  const van = (xs, t) => xs.filter(x => normal(t(x)).includes(b)).sort((x, y) => normal(t(y)).startsWith(b) - normal(t(x)).startsWith(b)).slice(0, 8);
  return [['Personajes', van(S.r.personajes, p => `${p.nombre} ${p.raza} ${p.clase}`).map(p => h`<a class="opcion" href="#h-${p.id}">${ico('heroes')}<span><b>${p.nombre}</b><small>${p.raza} · ${p.clase} ${p.nivel}</small></span></a>`)], ['Campañas', van(S.r.campanas, c => `${c.nombre} ${c.temas.join(' ')}`).map(c => h`<a class="opcion" href="#c-${c.id}">${ico('campanas')}<span><b>${c.nombre}</b><small>${c.temas.join(' · ') || 'Sin temas'}</small></span></a>`)],
    ['Hechizos', van(S.t.hechizos, x => `${x.k} ${x.en}`).map(x => hechizoFila(x))], ['Objetos', van(todosObjetos(), x => x.k).map(x => objetoFila(x))]].filter(x => x[1].length);
}
function pintaEncuentra() { const e = $('#encuentra'); if (!e) return; const q = S.q.todo || '', xs = encuentra(q); e.innerHTML = h`${xs.map(([t, ys]) => h`<h3>${t}</h3><div class="tomo">${ys}</div>`)}${q.trim().length > 1 && !xs.length && h`<p class="nota">No he encontrado nada con «${q}».</p>`}`.t; }
document.addEventListener('input', ev => { if (ev.target.id === 'b-todo') { S.q.todo = ev.target.value; pintaEncuentra(); } });
