'use strict';
// El cielo del tablero (la hora y el tiempo que hace) y los gestos rápidos encima de cada ficha.
window.CIELO = K => {
  const { J, V, ficha1, mio, jefe, suceso, guarda, el } = K;
  const HORAS = { dia: ['De día', '☀️', 'Sale el sol'], tarde: ['Atardecer', '🌇', 'Cae la tarde'], noche: ['De noche', '🌙', 'Cae la noche'] };
  const TIEMPOS = { '': ['Despejado', '⛅', 'El cielo se despeja'], lluvia: ['Lluvia', '🌧️', 'Empieza a llover'], tormenta: ['Tormenta', '⛈️', 'Estalla la tormenta'], nieve: ['Nieve', '❄️', 'Empieza a nevar'], bruma: ['Bruma', '🌫️', 'La bruma lo cubre todo'] };
  const GESTOS = ['👍', '👎', '❤️', '😂', '😱', '🤔', '😡', '🎉', '🙏', '⚔️', '🍺', '💤'];
  function pinta() {
    const e = $('#juego'), t = $('.j-tab'); if (!e || !t) return;
    const hora = HORAS[J.s.hora] ? J.s.hora : 'dia', tiempo = TIEMPOS[J.s.tiempo] ? J.s.tiempo : '';
    let v = $('.j-hora', t); if (!v) { v = document.createElement('div'); $('.j-suelo', t).after(v); } v.className = `j-hora h-${hora}`;
    const clave = tiempo; let c = $('.j-tiempo', e);
    if (c?.dataset.k === clave) return;
    c?.remove(); if (!tiempo) return;
    c = document.createElement('div'); c.className = 'j-tiempo t-' + tiempo; c.dataset.k = clave;
    c.innerHTML = Array.from({ length: tiempo === 'bruma' ? 5 : innerWidth < 700 ? 34 : 70 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:-${(i * 53) % 100 / 40}s;--s:${(.6 + (i * 7 % 10) / 14).toFixed(2)}"></i>`).join(''); $('.j-campo', e).after(c);
  }
  function anima(que, d, ev) {
    if (que === '@cielo') { V.cartel(ev.x, '', ''); if (d.t === 'tormenta') suena('combate'); return true; }
    if (que !== '@gesto') return false;
    const f = ficha1(d.i), p = f && el(d.i), g = GESTOS[d.g];
    if (!p || !g || !K.suyo(ev, d.i)) return true;
    $('.j-gesto', p)?.remove(); const e = document.createElement('span'); e.className = 'j-gesto'; e.textContent = g; p.append(e); setTimeout(() => e.remove(), 2600);
    $('.j-c', p)?.animate([{ transform: 'none' }, { transform: 'translateY(-16%) scale(1.08)' }, { transform: 'none' }], { duration: 380, iterations: 2 });
    return true;
  }
  let ultimo = 0;
  const A = {
    pt_gesto() { const f = ficha1(J.elegida); if (!f) return; capa(h`<div class="j-gestos">${GESTOS.map((g, i) => h`<button type="button" data-a="pt_gesto_ok" data-i="${f.id}" data-g="${i}">${g}</button>`)}</div>`, { titulo: 'Un gesto', clase: 'chica' }); },
    async pt_gesto_ok(d) { cierraTodo(); if (Date.now() - ultimo < 1200) return; ultimo = Date.now(); if (jefe() || mio(d.i)) await suceso('@gesto', '', { i: d.i, g: +d.g }); },
    pt_cielo() { const lista = (o, k, v) => h`<div class="opciones j-cielos">${Object.entries(o).map(([c, [t, i]]) => h`<button type="button" class="opcion ${(v || Object.keys(o)[0]) === c && 'aqui'}" data-a="pt_cielo_ok" data-k="${k}" data-v="${c}"><span>${i}</span><b>${t}</b></button>`)}</div>`; capa(h`<h3>La hora</h3>${lista(HORAS, 'hora', J.s.hora)}<h3>El tiempo</h3>${lista(TIEMPOS, 'tiempo', J.s.tiempo)}<p class="nota">Lo ven todos y se queda puesto hasta que lo cambies.</p>`, { titulo: 'El cielo' }); },
    async pt_cielo_ok(d) { const o = d.k === 'hora' ? HORAS : TIEMPOS; if (!o[d.v]) return; J.s[d.k] = d.v; cierraTodo(); guarda(); await suceso('@cielo', o[d.v][2], { t: d.v }); },
  };
  return { A, pinta, anima };
};
