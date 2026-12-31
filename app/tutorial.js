'use strict';
// El tutorial: un combate corto contra un goblin, guiado paso a paso. No toca nada de lo guardado.
const TUTO = {
  paso: 0, W: 7, H: 5,
  abre() { cierraTodo(); $('#tuto')?.remove(); Object.assign(this, { paso: 0, yo: [1, 2], el: [5, 2], pg: 12, malo: 13 }); const e = document.createElement('div'); e.id = 'tuto'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Tutorial'); document.body.append(e); this.pinta(); },
  cierra() { $('#tuto')?.remove(); },
  PASOS: [
    ['Tú eres quien lleva la espada. Un goblin os corta el camino. Para pegarle hay que estar a su lado: toca un cuadro que brille.', []],
    ['Ya lo tienes al lado. En tu turno puedes moverte y hacer una acción. La más normal es atacar.', [['atacar', 'espada', 'Atacar']]],
    ['Para saber si le das se tira el dado de 20. Has sacado un 14 y sumas 5: 19. Su armadura es 15, así que le das. Ahora se tira el daño de la espada.', [['dano', 'dados', 'Tirar el daño']]],
    ['Un 5 en el dado de 8, más 3 de tu fuerza: 8 de daño. Le queda poca vida, pero ahora le toca a él.', [['suyo', 'subir', 'Acabar mi turno']]],
    ['Te ha dado: pierdes 7. Si llegas a 0, caes, y un amigo tendría que curarte. Llevas una poción en la bolsa.', [['pocion', 'corazon', 'Beber la poción']]],
    ['Recuperas 6. Vuelve a ser tu turno. Puedes usar la espada otra vez o un truco de magia, que nunca se gasta.', [['espada', 'espada', 'Espada'], ['magia', 'fuego', 'Rayo de fuego']]],
    ['¡Un 20! Es un crítico: tiras el doble de dados de daño. El goblin cae.', [['fin', 'ok', '¡Victoria!']]],
  ],
  pinta() {
    const e = $('#tuto'), [t, ops] = this.PASOS[this.paso], ficha = (q, c, svg, pg, max) => h`<div class="t-f ${c} ${!pg && 'cae'}" style="--x:${q[0]};--y:${q[1]}"><span>${foto(svg)}</span><i><u style="width:${pg / max * 100}%"></u></i></div>`;
    if (!e) return;
    const junto = (x, y) => !this.paso && Math.max(Math.abs(x - this.el[0]), Math.abs(y - this.el[1])) === 1 && x < 5;
    e.innerHTML = h`<header><b>Tu primer combate</b><span>${this.paso + 1} de ${this.PASOS.length}</span><button type="button" class="redondo" data-a="tuto_no" aria-label="Salir del tutorial">${ico('cerrar')}</button></header>
    <div class="t-tab" style="--w:${this.W};--h:${this.H}">${Array.from({ length: this.W * this.H }, (_, i) => { const x = i % this.W, y = Math.floor(i / this.W); return junto(x, y) ? h`<button type="button" class="brilla" data-a="tuto_va" data-x="${x}" data-y="${y}" aria-label="Ir a la columna ${x + 1}, fila ${y + 1}"></button>` : h`<i></i>`; })}${ficha(this.yo, 'yo', 'img/c-guerrero.webp', this.pg, 12)}${ficha(this.el, 'malo', caraEnemigo('Goblin'), this.malo, 13)}</div>
    <div class="t-dados tirada"></div><div class="t-dice"><p>${t}</p><div class="fila centro">${ops.map(([k, i, n]) => boton('tuto_haz', i, n, 'grande', { k }))}</div></div>`.t;
  },
  sigue() { this.paso++; this.pinta(); },
  async tira(ds) { const d = $('#tuto .t-dados'); for (const b of $$('#tuto .t-dice button')) b.disabled = true; d.innerHTML = '<div class="tapete"></div>'; suena('dados', ds.length); await new Promise(s => rodar($('.tapete', d), ds, s)); await new Promise(s => setTimeout(s, 700)); },
  golpe(c, n) { const f = $('#tuto .' + c); f?.classList.add('ay'); const b = document.createElement('b'); b.textContent = n; b.className = n[0] === '+' ? 'bien' : ''; f?.append(b); suena(n[0] === '+' ? 'cura' : 'golpe'); return new Promise(s => setTimeout(s, 900)); },
  async haz(k) {
    if (k === 'atacar') await this.tira([[20, 14]]);
    if (k === 'dano') { await this.tira([[8, 5]]); this.malo = 5; await this.golpe('malo', '−8'); }
    if (k === 'suyo') { await this.tira([[20, 17]]); this.pg = 5; await this.golpe('yo', '−7'); }
    if (k === 'pocion') { await this.tira([[4, 1], [4, 3]]); this.pg = 11; await this.golpe('yo', '+6'); }
    if (k === 'espada' || k === 'magia') { await this.tira([[20, 20]]); suena('critico'); this.malo = 0; await this.golpe('malo', k === 'magia' ? '−13' : '−14'); }
    if (!$('#tuto')) return;
    if (k !== 'fin') return this.sigue();
    $('#tuto').innerHTML = h`<div class="t-fin"><div class="rayos"></div><h1>¡Victoria!</h1><p>Ya sabes lo principal: moverte, atacar, tirar dados y curarte. Lo demás lo hace la app por ti, y en Combate tienes «¿Qué hago en mi turno?».</p><div class="fila centro">${boton('tuto_crea', 'crear', 'Crear mi héroe', 'grande')}${boton('tuto_no', '', 'Salir', 'suave')}</div></div>`.t; suena('nivel');
  },
};
const A_TUTO = {
  tutorial() { TUTO.abre(); }, tuto_no() { TUTO.cierra(); }, tuto_crea() { TUTO.cierra(); ve('crear'); },
  tuto_va(d) { TUTO.yo = [+d.x, +d.y]; TUTO.sigue(); }, tuto_haz(d) { return TUTO.haz(d.k); },
};
