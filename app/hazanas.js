'use strict';
// Las hazañas de cada héroe: lo que ha hecho en las partidas con amigos y las medallas que gana.
const MEDALLAS = [['p', 1, 'espada', 'Bautizo de fuego', 'Juega tu primera partida'], ['p', 5, 'campanas', 'Veterano', 'Juega 5 partidas'], ['p', 20, 'master', 'Leyenda de la taberna', 'Juega 20 partidas'],
  ['k', 1, 'espada', 'Primera sangre', 'Vence a un enemigo'], ['k', 10, 'espada', 'Cazamonstruos', 'Vence a 10 enemigos'], ['k', 50, 'fuego', 'Azote del mal', 'Vence a 50 enemigos'],
  ['d', 100, 'rayo', 'Mano dura', 'Haz 100 de daño'], ['d', 500, 'rayo', 'Demoledor', 'Haz 500 de daño'], ['c', 50, 'corazon', 'Ángel de la guarda', 'Cura 50 de vida'], ['c', 250, 'corazon', 'Milagrero', 'Cura 250 de vida'],
  ['x', 1, 'dados', 'Golpe perfecto', 'Saca un crítico'], ['x', 10, 'dados', 'Tocado por la suerte', 'Saca 10 críticos'], ['o', 10, 'objetos', 'Saqueador', 'Encuentra 10 objetos'], ['m', 500, 'objetos', 'Ricachón', 'Encuentra 500 monedas'],
  ['n', 5, 'subir', 'Héroe del pueblo', 'Llega al nivel 5'], ['n', 11, 'subir', 'Campeón del reino', 'Llega al nivel 11'], ['n', 20, 'subir', 'Mito viviente', 'Llega al nivel 20']];
const HAZANAS = {
  tiene: (x, t = x.hazanas?.t || {}) => MEDALLAS.filter(([k, n]) => (k === 'n' ? x.nivel : t[k] || 0) >= n),
  // al acabar una partida, cada aparato lo apunta en sus propios héroes. El motor no apunta dos veces la misma
  async apunta(r) {
    for (const y of MESAS.dentro.T.heroes.filter(z => z.de === MESAS.dentro.yo.uid && heroe(z.id))) {
      const antes = await pide('ficha', { ident: y.id }), nuevo = await pide('hazana', { ident: y.id, partida: r.id, titulo: r.t, que: r.c?.[y.id] || {} });
      if (!nuevo.va) continue;
      const ya = this.tiene(antes).map(m => m[3]), xs = this.tiene({ nivel: antes.nivel, hazanas: nuevo.hazanas }).filter(m => !ya.includes(m[3]));
      if (xs.length) this.celebra(y.x.nombre, xs);
    }
  },
  celebra(n, xs) {
    const e = document.createElement('div'); e.className = 'medallon'; e.innerHTML = h`<small>${n} gana ${xs.length > 1 ? 'medallas' : 'una medalla'}</small><div>${xs.slice(0, 4).map((m, i) => h`<figure style="--i:${i}"><i>${ico(m[2])}</i><b>${m[3]}</b></figure>`)}</div>`.t;
    document.body.append(e); suena('nivel'); setTimeout(() => e.remove(), 6500);
  },
  panel(x) {
    const t = x.hazanas?.t || {}, l = x.hazanas?.l || [], ya = this.tiene(x).map(m => m[3]);
    return h`<section class="panel"><h2>Hazañas</h2>${l.length > 0 && h`<div class="nums">${[['campanas', 'Partidas', 'p'], ['espada', 'Enemigos', 'k'], ['rayo', 'Daño', 'd'], ['corazon', 'Curado', 'c'], ['dados', 'Críticos', 'x']].map(([i, n, k]) => num(i, n, t[k] || 0))}</div>`}
    <p class="nota">${ya.length} de ${MEDALLAS.length} medallas. Se ganan jugando con amigos y subiendo de nivel.</p><ul class="medallas">${MEDALLAS.map(m => { const v = m[0] === 'n' ? x.nivel : t[m[0]] || 0, si = ya.includes(m[3]); return h`<li class="${si && 'ganada'}"><i>${ico(m[2])}</i><b>${m[3]}</b><small>${m[4]}${!si && m[1] > 1 && ` (${v} de ${m[1]})`}</small></li>`; })}</ul>
    ${l.length > 0 && h`<h3>Sus partidas</h3><ul class="puntos">${l.slice().reverse().map(y => h`<li><b>${y.t}</b>, ${y.f}. ${[[y.k, 'enemigos vencidos'], [y.d, 'de daño'], [y.c, 'de curación']].filter(z => z[0]).map(z => z.join(' ')).join(', ') || 'Estuvo allí'}.</li>`)}</ul>`}</section>`;
  },
};
