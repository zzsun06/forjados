'use strict';
// Lo vistoso del tablero: partículas en los golpes, el sonido de cada sitio y el selector de personajes y enemigos.
window.VIVEZA = K => {
  const { J, V, ficha1, datos, mio, jefe, caido, heroeDe } = K, quieto = { get matches() { return sinMover(); } }, T2 = Math.PI * 2;
  const az = (a, b) => a + Math.random() * (b - a), una1 = xs => xs[Math.floor(Math.random() * xs.length)];
  // ------------------------------------------------------------ partículas: un lienzo del tamaño de la pantalla que solo trabaja cuando hay algo
  const P = { xs: [], c: null, va: 0, t: 0 };
  // cada tipo: colores, cuántas, velocidad, gravedad, tamaño, vida y forma
  const TIPOS = {
    sangre: [['#c81e1e', '#8f1010', '#ff5a4a'], 26, 250, 620, [2, 6], .75, 'gota'], hueso: [['#f0ead8', '#cfc4a4', '#fff'], 22, 230, 700, [3, 8], .9, 'astilla'], piedra: [['#8a8a92', '#5f5f68', '#b8b8c0'], 24, 210, 800, [3, 9], .9, 'astilla'], baba: [['#8af04a', '#4f9a24', '#c8ff8a'], 24, 190, 460, [3, 8], .9, 'gota'],
    chispa: [['#fff4c0', '#ffc04a', '#ff8a2c'], 20, 380, 520, [1.5, 3], .5, 'raya'], fuego: [['#fff0a0', '#ff9a2c', '#ff4a1c', '#5a2a1a'], 42, 200, -260, [4, 12], .95, 'brasa'], hielo: [['#fff', '#b8ecff', '#7fc8f0'], 34, 250, 240, [3, 9], .95, 'cristal'], rayo: [['#fff', '#ffe45c', '#b8d8ff'], 36, 480, 0, [1.5, 3], .45, 'raya'],
    acido: [['#d0ff5a', '#8ad02c', '#4a8a1a'], 34, 180, 380, [3, 8], 1, 'gota'], veneno: [['#a8f07a', '#5aa83c', '#7a4ab0'], 32, 110, -90, [6, 16], 1.3, 'humo'], sombra: [['#8a6bd8', '#3a2a6a', '#1a1230'], 34, 130, -80, [6, 16], 1.25, 'humo'], luz: [['#fff', '#ffe9a0', '#ffd45a'], 38, 260, -90, [2, 6], 1.1, 'estrella'], magia: [['#fff', '#9fb4ff', '#d88aff'], 34, 250, -30, [2, 6], .95, 'estrella'],
    cura: [['#7ff0a0', '#d0ffdc', '#4fd07a'], 26, 80, -150, [5, 10], 1.4, 'mas'], polvo: [['#c8b89a', '#8a7a60'], 7, 46, -20, [4, 9], .6, 'humo'], humo: [['#4a4650', '#2a2830', '#77727e'], 24, 90, -110, [10, 24], 1.4, 'humo'], oro: [['#fff3c0', '#ffd45a', '#e0a93a'], 60, 420, 460, [3, 8], 1.5, 'estrella'],
  };
  const ELEMENTO = { fuego: 'fuego', frío: 'hielo', relámpago: 'rayo', trueno: 'rayo', ácido: 'acido', veneno: 'veneno', necrótico: 'sombra', radiante: 'luz', psíquico: 'magia', fuerza: 'magia', cura: 'cura' };
  const cuerpo = f => { const n = normal(`${f?.f || ''} ${f?.n || ''} ${f?.q || ''}`); return /esquelet|liche|hueso/.test(n) ? 'hueso' : /gargola|golem|piedra|tierra|mimico|arbol/.test(n) ? 'piedra' : /cubo|limo|gelatin|babos/.test(n) ? 'baba' : /sombra|fantasma|espectro/.test(n) ? 'sombra' : /elemental de fuego/.test(n) ? 'fuego' : 'sangre'; };
  function lienzo1() {
    let c = $('.j-part'); if (!c) { c = document.createElement('canvas'); c.className = 'j-part'; c.setAttribute('aria-hidden', 'true'); $('.j-campo')?.after(c); }
    const r = Math.min(innerWidth > 700 ? 3 : 2, devicePixelRatio || 1), w = Math.round(innerWidth * r), a = Math.round(innerHeight * r); if (c.width !== w || c.height !== a) { c.width = w; c.height = a; } P.r = r; P.c = c; return c;
  }
  // xy: en puntos del tablero, como «medio». Al pintar se mira dónde está el tablero, que se mueve al centrar una ficha
  function brota(tipo, [x, y], { mas = 1, hacia = null, ancho = 0 } = {}) {
    const q = TIPOS[tipo], t = $('.j-tab'); if (!q || !t || !J.abierta || quieto.matches || document.hidden) return;
    const b = t.getBoundingClientRect(), [cs, n, v, g, [s0, s1], vida, forma] = q, k = J.l / 60; if (b.left + x < -90 || b.left + x > innerWidth + 90 || b.top + y < -90 || b.top + y > innerHeight + 90) return;
    lienzo1();
    for (let i = 0; i < n * mas && P.xs.length < 520; i++) { const a = hacia == null ? az(0, T2) : hacia + az(-.75, .75), u = v * az(.25, 1) * k; P.xs.push({ x: x + az(-ancho, ancho), y: y + az(-ancho, ancho), vx: Math.cos(a) * u, vy: Math.sin(a) * u - (g > 0 ? v * .3 * k : 0), g: g * k, s: az(s0, s1) * k, c: una1(cs), t: 0, d: vida * az(.6, 1.1), f: forma, r: az(0, T2), w: az(-7, 7) }); }
    if (!P.va) { P.t = performance.now(); P.va = requestAnimationFrame(paso); }
  }
  function paso(ahora) {
    const g = P.c.getContext('2d'), hueco = ahora - P.t, dt = Math.min(.04, hueco / 1000); P.t = ahora; if (hueco > 900) P.xs = []; // vuelve de estar escondida
    g.setTransform(P.r, 0, 0, P.r, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); const b = $('.j-tab')?.getBoundingClientRect(); if (b) g.translate(b.left, b.top);
    P.xs = P.xs.filter(p => (p.t += dt) < p.d);
    for (const p of P.xs) {
      p.vy += p.g * dt; p.vx *= 1 - 1.4 * dt; if (p.f === 'humo') p.vy *= 1 - .8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
      const k = p.t / p.d, s = p.s; g.globalAlpha = p.f === 'humo' ? .4 * (1 - k) : Math.min(1, (1 - k) * 1.7); g.globalCompositeOperation = /raya|brasa|estrella|cristal/.test(p.f) ? 'lighter' : 'source-over'; g.fillStyle = g.strokeStyle = p.c;
      if (p.f === 'raya') { g.lineWidth = s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); g.stroke(); continue; }
      if (p.f === 'gota' || p.f === 'brasa' || p.f === 'humo') { g.beginPath(); g.arc(p.x, p.y, p.f === 'humo' ? s * (.6 + k) : s * (1 - k * .6), 0, T2); g.fill(); continue; }
      g.save(); g.translate(p.x, p.y); if (p.f !== 'mas') g.rotate(p.r); g.beginPath();
      if (p.f === 'mas') { g.fillRect(-s * .18, -s * .6, s * .36, s * 1.2); g.fillRect(-s * .6, -s * .18, s * 1.2, s * .36); }
      else if (p.f === 'estrella') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? s * .35 : s * 1.3; g.lineTo(Math.cos(a) * l, Math.sin(a) * l); } g.fill(); }
      else { g.moveTo(0, -s); g.lineTo(s * .45, s * .2); g.lineTo(0, s); g.lineTo(-s * .45, s * .2); g.fill(); }
      g.restore();
    }
    P.va = P.xs.length && P.c.isConnected && J.abierta ? requestAnimationFrame(paso) : 0; if (!P.va) { P.xs = []; g.setTransform(P.r, 0, 0, P.r, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const golpe = (a, b, d, callado) => { const p = K.medio(a), q = K.medio(b), hacia = Math.atan2(q[1] - p[1], q[0] - p[0]); if (!callado) suena(d.k === 'flecha' ? 'clava' : 'espada'); brota('chispa', q, { hacia, mas: d.r === 20 ? 2.4 : 1 }); };
  function magia(q, e, z) { const t = ELEMENTO[e] || 'magia'; brota(t, q, { mas: z ? 2.4 : 1.2 }); suena({ fuego: 'fuego', hielo: 'hielo', rayo: 'trueno', sombra: 'sombra' }[t] || 'magia'); }
  function herida(f, k, n) { if (k === 'dano') brota(cuerpo(f), K.medio(f), { mas: Math.min(2.2, .6 + Math.abs(n) / 12) }); if (k === 'cura') brota('cura', K.medio(f), { ancho: J.l * .3 }); }
  function cae(f) {
    const q = K.medio(f); brota('humo', q); brota(cuerpo(f), q, { mas: 1.6 });
    if (f.jefe) { suena('ruge'); for (let i = 0; i < 4; i++) setTimeout(() => { if (J.abierta) { brota('oro', [q[0] + az(-1, 1) * J.l, q[1] + az(-1, 1) * J.l]); K.tiembla(true); } }, i * 330); setTimeout(() => J.abierta && V.cartel(`¡${datos(f).n} ha caído!`, 'La leyenda crece', 'oro'), 900); }
  }
  // ------------------------------------------------------------ el sonido de cada sitio
  let puesto = null;
  function toca() {
    if (!J.abierta || SON.auto === false) return calla();
    if (puesto !== null && SON.amb !== puesto) return; // lo ha cambiado a mano: se respeta
    if (puesto === null && SON.amb) return;
    const s = J.s, p = TABLEROS.plano(s.fondo), q = p?.p || {}, dentro = ['salas', 'celdas', 'cueva', 'laberinto', 'canales'].includes(p?.t) || ['losa', 'roca', 'negra'].includes(q.s);
    const x = s.turno ? 'batalla' : s.tiempo === 'tormenta' || s.tiempo === 'lluvia' ? 'tormenta' : q.a === 'lava' ? 'volcan' : s.tiempo === 'nieve' || /nieve|hielo/.test(q.s || '') ? 'ventisca' : dentro ? 'mazmorra' : ['puerto', 'costa', 'barcos'].includes(p?.t) ? 'mar' : ['interior', 'nave'].includes(p?.t) ? 'taberna' : s.hora === 'noche' ? 'noche' : ['pueblo', 'plaza'].includes(p?.t) ? 'pueblo' : 'bosque';
    if (x !== SON.amb) { ambiente(x); puesto = x; }
  }
  function calla() { if (puesto !== null && SON.amb === puesto) ambiente(''); puesto = null; }
  // ------------------------------------------------------------ poca vida: los bordes laten en rojo
  function pinta() {
    const e = $('#juego'); if (!e) return; toca();
    const mal = J.s.fs.some(f => f.t === 'h' && mio(f.id) && !caido(f) && datos(f).pg <= datos(f).max / 4); let v = $('.j-latido', e);
    if (mal && !v) { v = document.createElement('div'); v.className = 'j-latido'; $('.j-campo', e).after(v); suena('latido'); } else if (!mal) v?.remove();
  }
  // ------------------------------------------------------------ elegir a quién poner en el tablero
  const vd = f => { const [a, b] = String(f.vd).split('/'); return b ? a / b : +a || 0; }, TRAMOS = [['', 'Todos', () => true], ['a', 'Flojos', n => n < 1], ['b', 'Duros', n => n >= 1 && n < 5], ['c', 'Temibles', n => n >= 5 && n < 11], ['d', 'De leyenda', n => n >= 11]];
  const S1 = { busca: '', tramo: '' };
  function rejilla(e) { const mal = $('[name=k]', e).value === 'enemigo', b = normal(S1.busca), si = TRAMOS.find(t => t[0] === S1.tramo)[2], f0 = $('[name=f]', e).value, xs = e.fs.filter(f => (!b || normal(`${f.n} ${f.que || ''}`).includes(b)) && (!mal || si(vd(f)))); $('.j-bichos', e).innerHTML = h`${xs.slice(0, 120).map((f, i) => h`<button type="button" data-a="pt_bicho" data-n="${f.n}" aria-pressed="${f.n === f0 ? 'true' : 'false'}" class="n-${vd(f) >= 11 ? 'd' : vd(f) >= 5 ? 'c' : vd(f) >= 1 ? 'b' : 'a'}" style="--i:${Math.min(i, 24)}">${foto(caraEnemigo(f.n, f.que))}<b>${f.n}</b><small>Desafío ${f.vd}</small></button>`)}${!xs.length && h`<p class="nota">No hay ninguno con ese nombre.</p>`}`.t; }
  function escaparate(e) { const f = e.fs.find(y => y.n === $('[name=f]', e).value), c = $('.j-escaparate', e); if (!f) { c.innerHTML = ''; return; } const n = vd(f), k = n >= 11 ? 4 : n >= 5 ? 3 : n >= 1 ? 2 : 1; c.innerHTML = h`<div class="j-foto n-${'abcd'[k - 1]}">${foto(caraEnemigo(f.n, f.que))}</div><div><h3>${f.n}</h3><p>${f.que || ['Un rival flojo, mejor en grupo', 'Aguanta bien una pelea', 'Temible: puede tumbar a cualquiera', 'De leyenda: digno de un gran final'][k - 1]}</p><div class="j-datos"><span>${ico('corazon')}<b>${f.pg}</b></span><span>${ico('escudo')}<b>${f.ca}</b></span><span title="Peligro">${'☠\uFE0E'.repeat(k)}<b>${f.vd}</b></span></div></div>`.t; }
  function monta(e) { $('[name=busca]', e).oninput = ev => { S1.busca = ev.target.value; rejilla(e); }; $('[name=k]', e).addEventListener('change', () => modo(e)); modo(e); }
  function modo(e) { const mal = $('[name=k]', e).value === 'enemigo'; $('.j-tramos', e).hidden = !mal; rejilla(e); escaparate(e); }
  const formulario = (fs, gente, TRATO) => h`<div class="partido ancho">${[['e', 'Enemigo'], ['p', 'Personaje']].map(([k, t], i) => h`<button type="button" data-a="pt_tipo" data-v="${k}" aria-pressed="${i ? 'false' : 'true'}">${t}</button>`)}</div>
    <div class="j-escaparate" aria-live="polite"></div><input type="hidden" name="f" value="${fs.some(f => f.n === 'Goblin') ? 'Goblin' : fs[0]?.n || ''}">
    <div class="j-tramos fichas suelta">${TRAMOS.map(([k, t]) => h`<button type="button" data-a="pt_tramo" data-k="${k}" aria-pressed="${S1.tramo === k ? 'true' : 'false'}">${t}</button>`)}</div><input name="busca" type="search" value="${S1.busca}" placeholder="Buscar: lobo, bandido, dragón…" aria-label="Buscar"><div class="j-bichos"></div>
    ${campo('Nombre', entrada('n', '', 'maxlength="60" list="pt-gente" placeholder="Si no pones nada, el suyo"'))}<datalist id="pt-gente">${gente.map(n => h`<option value="${n}"></option>`)}</datalist>${gente.length > 0 && h`<div class="fichas suelta" id="pt-suyos">${gente.slice(0, 12).map(n => h`<button type="button" data-a="pt_nombre" data-v="${n}">${n}</button>`)}</div>`}
    <div class="dos">${campo('Cómo se lleva con el grupo', elige('k', Object.entries(TRATO), 'enemigo'))}<div class="campo"><span>Cuántos</span><div class="mas-menos j-cuantos"><button type="button" data-a="pt_cuantos" data-n="-1" aria-label="Uno menos">−</button><input name="c" value="1" inputmode="numeric" maxlength="2" aria-label="Cuántos"><button type="button" data-a="pt_cuantos" data-n="1" aria-label="Uno más">+</button></div></div></div>${marca('oculta', 'Que los jugadores no lo vean todavía')}`;
  const A = {
    pt_tipo(d, b) { const e = b.closest('.capa'), mal = d.v === 'e'; $$('[data-a=pt_tipo]', e).forEach(y => y.setAttribute('aria-pressed', y === b)); $('[name=k]', e).value = mal ? 'enemigo' : 'neutral'; const q = mal ? 'Goblin' : 'Plebeyo'; if (e.fs.some(f => f.n === q)) $('[name=f]', e).value = q; modo(e); },
    pt_tramo(d, b) { S1.tramo = d.k; $$('[data-a=pt_tramo]', b.parentElement).forEach(y => y.setAttribute('aria-pressed', y === b)); rejilla(b.closest('.capa')); },
    pt_bicho(d, b) { const e = b.closest('.capa'); $('[name=f]', e).value = d.n; $$('.j-bichos button', e).forEach(y => y.setAttribute('aria-pressed', y === b)); escaparate(e); suena('elige'); $('.j-escaparate', e).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    pt_cuantos(d, b) { const i = $('[name=c]', b.parentElement); i.value = Math.max(1, Math.min(12, (parseInt(i.value) || 1) + +d.n)); },
  };
  return { A, brota, golpe, magia, herida, cae, pinta, calla, formulario, monta };
};
