'use strict';
// El tablero con volumen: lo que tiene altura se dibuja en un lienzo encima del mapa, abriéndose desde el centro de la pantalla
// como si se mirase desde arriba. El suelo, las fichas y los toques no cambian: aquí solo se pinta. Donde hay una ficha se deja
// un hueco, para que nadie quede tapado. Ojo: este fichero se carga antes que piezas.js
window.VOLUMEN = K => {
  const { J, V, E, todas, visible, talla } = K, F = .085, zde = n => n <= 2 ? n * 1.04 : 2.08 + (n - 2) * .62; // cuánto se abre cada cuadro de altura, y qué altura se dibuja para cada nivel: las torres no tapan media pantalla
  const ALTO = { columna: 1.9, estatua: 1.5, menhir: 1.5, estante: 1.2, barril: .6, caja: .6, mesa: .4, cama: .3, banco: .3, barra: .6, altar: .55, trono: 1.1, armas: .8, caldero: .5, carro: .6, tienda: 1.1, puesto: 1.2, pozo: .5, fuente: .5, roca: .5, tronco: .3, tumba: .45, cristal: .8, farol: 1.1, chimenea: .9, cactus: .8, valla: .45, estaca: .9, cofre: .4, huevo: .35, yunque: .5, hoguera: .15 }, COPA = [[.8, .62], [1.05, .92], [1.3, 1], [1.55, .86], [1.8, .58], [1.95, .3]];
  const fotos = {}, caen = []; let lienzo1 = null, c = null, firma = '', pide = 0, lento = 0, capas = 1;
  const puesto = () => localStorage['forjados-3d'] !== 'no', P = () => TABLEROS.plano(J.s?.fondo);
  const foto1 = (k, de) => { const f = fotos[k] ||= { i: new Image(), ok: false }; if (!f.i.src) { f.i.onload = () => { f.ok = true; firma = ''; mueve(); }; Promise.resolve(de()).then(u => { f.i.src = u; }).catch(e => console.error(e)); f.i.src ||= 'data:,'; } return f.ok && f.i.width ? f.i : null; };
  const tejas = () => TABLEROS.conTecho(J.s.fondo) ? foto1('t' + J.s.fondo, () => TABLEROS.tejados(J.s.fondo)) : null;
  let techos = null;
  function planos() { // sin el 3D, los tejados son un recorte del mapa encima de cada casa cerrada
    const t = $('.j-tab'), p = P(); if (!t) return; let e = $('.j-techos', t); if (puesto() || !p || !TABLEROS.conTecho(J.s.fondo)) return e?.remove(); if (!e) { e = document.createElement('div'); e.className = 'j-techos'; $('.j-cosas', t).before(e); techos = ''; }
    const xs = p.casas.filter(c => c[5] != null && V.conocido(c[0], c[1])), ya = J.s.fondo + xs.map(c => c[5] + (V.abierta(c) ? 'a' : 'c')).join(); if (ya === techos) return; techos = ya; const f = J.s.fondo;
    TABLEROS.tejados(f).then(u => { if (J.s?.fondo === f && techos === ya) e.innerHTML = xs.map(c => `<i class="${V.abierta(c) ? 'quitado' : ''}" style="--x:${c[0]};--y:${c[1]};--w:${c[2]};--h:${c[3]};background-image:url(${u})"></i>`).join(''); }).catch(x => console.error(x));
  }
  const costado = im => { if (im.costado) return im.costado; const l = document.createElement('canvas'), g = l.getContext('2d'); l.width = im.width; l.height = im.height; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#140c064a'; g.fillRect(0, 0, l.width, l.height); return im.costado = l; }; // los lados, más oscuros que lo de arriba
  function mueve() { if (!pide) pide = requestAnimationFrame(t => { pide = 0; dibuja(t); }); }
  function pinta() {
    const g = $('#juego'), campo = $('.j-campo'); if (!g || !campo) return; planos();
    if (!puesto() || !P()) { lienzo1?.remove(); lienzo1 = null; return; }
    if (!lienzo1?.isConnected) { lienzo1 = document.createElement('canvas'); lienzo1.className = 'j-3d'; campo.after(lienzo1); c = lienzo1.getContext('2d'); campo.addEventListener('scroll', mueve, { passive: true }); firma = ''; }
    lienzo1.dataset.h = J.s.hora || 'dia'; firma = ''; mueve();
  }
  addEventListener('resize', () => { firma = ''; if (J.abierta) mueve(); });
  function dibuja(ahora) {
    const campo = $('.j-campo'), t = $('.j-tab'), p = P(); if (!lienzo1?.isConnected || !campo || !t || !p) return;
    const t0 = performance.now(), an = campo.clientWidth, al = campo.clientHeight, L = J.l, ox = t.offsetLeft - campo.scrollLeft, oy = t.offsetTop - campo.scrollTop, r = Math.min(devicePixelRatio || 1, 1.5), ya = [ox, oy, L, an, al].join();
    if (ya === firma && !caen.length) return; firma = ya;
    if (lienzo1.width !== Math.round(an * r) || lienzo1.height !== Math.round(al * r)) { lienzo1.width = Math.round(an * r); lienzo1.height = Math.round(al * r); }
    c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, an, al);
    const cx = an / 2, cy = al / 2, pt = (x, y, z) => { const a = ox + x * L, b = oy + y * L, k = 1 + z * F; return [cx + (a - cx) * k, cy + (b - cy) * k, k]; };
    const mapa = foto1('m' + J.s.fondo, () => TABLEROS.imagen(J.s.fondo, true)), q = mapa ? mapa.width / p.cols : 0, x0 = Math.max(0, Math.floor(-ox / L) - 2), x1 = Math.min(p.cols - 1, Math.ceil((an - ox) / L) + 2), y0 = Math.max(0, Math.floor(-oy / L) - 2), y1 = Math.min(p.filas - 1, Math.ceil((al - oy) / L) + 2);
    const alza = [], g0 = (x, y) => p.g0[y]?.[x], cara = (a, b, d, e, z) => { c.fillStyle = z; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); c.fill(); }, xs = [];
    const caja = (x, y, w, h, z, col, tapa, im = mapa) => { // un bloque: los lados que se ven y la tapa, con el dibujo del propio mapa
      const A = pt(x, y, 0), B = pt(x + w, y, 0), C = pt(x + w, y + h, 0), D = pt(x, y + h, 0), A1 = pt(x, y, z), B1 = pt(x + w, y, z), C1 = pt(x + w, y + h, z), D1 = pt(x, y + h, z), o = (n, m) => g0(n, m) === tapa, junto = w * h === 1; let n = 0;
      if (A[1] > cy && !(junto && o(x, y - 1))) cara(A, B, B1, A1, col[0]); if (D[1] < cy && !(junto && o(x, y + h))) cara(D, C, C1, D1, col[1]); if (A[0] > cx && !(junto && o(x - 1, y))) cara(A, D, D1, A1, col[2]); if (B[0] < cx && !(junto && o(x + w, y))) cara(B, C, C1, B1, col[3]);
      if (im) c.drawImage(im, x * im.width / p.cols, y * im.width / p.cols, w * im.width / p.cols, h * im.width / p.cols, A1[0], A1[1], C1[0] - A1[0] + .6, C1[1] - A1[1] + .6); else cara(A1, B1, C1, D1, col[1]); return n;
    };
    const oscuro = (x, y) => V.seVe(x, y) ? 1 : .42, muro = ['#2b2723', '#57504a', '#3b3631', '#46403a'], casa = ['#4a3826', '#8a6a48', '#5d4630', '#6f5439'], piedra1 = ['#3a3630', '#7d776b', '#524d45', '#665f54'], faro1 = ['#a8a296', '#f0eadc', '#c4beb2', '#d8d2c4'];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g0(x, y) === '#' && !J.s.cosas?.[x + ',' + y]?.r && V.conocido(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => g0(x + a, y + b) && g0(x + a, y + b) !== '#')) xs.push([x + .5, y + .5, 0, () => caja(x, y, 1, 1, Math.max(1.25, zde(TABLEROS.cima(J.s.fondo, x, y))), muro, '#'), oscuro(x, y)]);
    const tj = tejas(), huecos = []; for (const k of p.casas) { const [x, y, w, h, , pu] = k; if (x > x1 || x + w < x0 || y > y1 || y + h < y0 || ![[x + (w >> 1), y + (h >> 1)], [x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]].some(z => V.conocido(...z))) continue; const luz1 = Math.max(oscuro(x, y), oscuro(x, y + h - 1), oscuro(x + w - 1, y + h - 1));
      if (pu == null || !V.abierta(k) || todas().some(f => f.al && !V.tiene(f, 'volando') && f.xy[0] >= x && f.xy[1] >= y && f.xy[0] < x + w && f.xy[1] < y + h) && !todas().some(f => f.t === 'h' && !f.al && V.casaDe(...f.xy) === k)) { xs.push([x + w / 2, y + h / 2, 0, () => caja(x, y, w, h, zde(Math.max(2, TABLEROS.cima(J.s.fondo, x, y))), k[6] === 'torre' ? piedra1 : k[6] === 'faro' ? faro1 : casa, 'c', tj || (pu == null && mapa)), luz1]); /* mientras carga el tejado, uno liso: que no se vea lo de dentro */ if (pu != null) huecos.push(p.puertas[pu][0]); continue; }
      for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) if (g0(a, b) === 'c' && !J.s.cosas?.[a + ',' + b]?.r) xs.push([a + .5, b + .5, 0, () => caja(a, b, 1, 1, .8, casa, 'c'), luz1]); } // abierta: solo las paredes, y se ve lo de dentro
    const pieza = (k, x, y, z) => { // capas de su propio dibujo, de abajo a arriba
      const im = foto1('p' + p.p.s + k, () => TABLEROS.pieza(J.s.fondo, k, true)); if (!im) return; const [a0, b0] = pt(x + .5, y + .5, 0), [a1, b1] = pt(x + .5, y + .5, z), n = Math.min(capas > 1 ? 7 : 26, Math.max(2, Math.ceil(Math.hypot(a1 - a0, b1 - b0) / (capas > 1 ? 4 : 1.4)))), o = costado(im);
      for (let i = 0; i <= n; i++) { const [a, b, e] = pt(x + .5, y + .5, z * i / n), l = L * 4 * e; c.drawImage(i < n ? o : im, a - l / 2, b - l / 2, l, l); }
    };
    const arbol1 = (x, y, giro, k1 = 1) => { // tronco y copa redonda. «giro» lo inclina: 0 de pie, 1 en el suelo
      const im = foto1('p' + p.p.s + p.p.arb + 'arbol', () => TABLEROS.pieza(J.s.fondo, 'arbol')); if (!im) return; const s = (x * 7 + y * 13) % 5 / 5, al1 = .85 + s * .35, [dx, dy, an1] = giro || [0, 0, 0], sen = Math.sin(an1), cos = Math.cos(an1), en = h1 => pt(x + .5 + dx * h1 * sen * 1.5, y + .5 + dy * h1 * sen * 1.5, h1 * cos * al1);
      c.lineCap = 'round'; c.strokeStyle = '#4a3320'; c.lineWidth = L * .2 * k1; const a = en(0), b = en(1.1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = '#7a5836'; c.lineWidth = L * .09; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      const cs = p.p.arb === 'muerto' ? [[.7, .8], [1.2, 1], [1.7, .6]] : p.p.arb === 'palma' ? [[1.5, .9], [1.7, 1.1]] : capas > 1 ? COPA.filter((_, i) => i % 2 === 0) : COPA; cs.forEach(([h1, w1], i) => { const [u, v, e] = en(h1), l = L * 2 * w1 * e * (.92 + s * .16); c.save(); c.translate(u, v); c.rotate(i * 1.1 + s * 6); c.drawImage(im, -l / 2, -l / 2, l, l); c.restore(); if (i === cs.length - 1) { c.fillStyle = '#fff6c81c'; c.beginPath(); c.arc(u, v, l * .3, 0, 7); c.fill(); } });
    };
    const vivo = (x, y, k) => E.que(x, y) === k, cayendo = new Set(caen.map(z => z.x + ',' + z.y));
    for (const [k, x, y] of p.cosas) { const z = ALTO[k]; if (!z || x < x0 - 1 || x > x1 || y < y0 || y > y1 || !V.conocido(x, y) || V.bajoTecho(x, y) || !(k === 'cofre' ? 1 : E.COSAS[k] ? vivo(x, y, k) && !E.movida(x, y) : 1)) continue; xs.push([x + .5, y + .5, z, () => pieza(k, x, y, z), oscuro(x, y)]); }
    for (const o of J.s.cosas?.$s || []) if (ALTO[o.k] && V.conocido(o.x, o.y)) xs.push([o.x + .5, o.y + .5, 1, () => pieza(o.k, o.x, o.y, ALTO[o.k]), oscuro(o.x, o.y)]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g0(x, y) === 't' && vivo(x, y, 'arbol') && !E.movida(x, y) && V.conocido(x, y)) { const ti = temblor[x + ',' + y], m = ti && ahora - ti < 420 ? Math.sin((ahora - ti) / 28) * .09 * (1 - (ahora - ti) / 420) : 0; if (m) mueve(); xs.push([x + .5, y + .5, 2, () => arbol1(x, y, m ? [1, 0, m] : null), oscuro(x, y)]); }
    for (let i = caen.length - 1; i >= 0; i--) { const z = caen[i], v = (ahora - z.t) / 950; if (v >= 1) { caen.splice(i, 1); continue; } xs.push([z.x + .5, z.y + .5, 3, () => z.k === 'arbol' ? arbol1(z.x, z.y, [z.dx, z.dy, Math.max(0, v) ** 2.4 * Math.PI / 2], 1.2) : tumba1(z, Math.max(0, v) ** 2.4), 1]); }
    function tumba1(z, v) { const h1 = ALTO[z.k] || 1.5, a = pt(z.x + .5, z.y + .5, 0), b = pt(z.x + .5 + z.dx * h1 * Math.sin(v * 1.57), z.y + .5 + z.dy * h1 * Math.sin(v * 1.57), h1 * Math.cos(v * 1.57)); c.lineCap = 'butt'; c.strokeStyle = '#6a655c'; c.lineWidth = L * .62; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = '#b8b2a4'; c.lineWidth = L * .4; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    for (const z of K.efectos().zonas()) if (z.k === 'muro') for (const c1 of z.xs) { const x = c1 % p.cols, y = Math.floor(c1 / p.cols); if (V.conocido(x, y)) xs.push([x + .5, y + .5, 0, () => caja(x, y, 1, 1, 1.2, ['#3a3631', '#6a645a', '#4a453e', '#57514a'], 'z', false), 1]); }
    // lo más lejano del centro, primero: así lo de delante tapa bien
    const lejosDe = z => Math.hypot(ox + z[0] * L - cx, oy + z[1] * L - cy); xs.sort((a, b) => (a[2] === 3) - (b[2] === 3) || lejosDe(b) - lejosDe(a));
    for (const z of xs) if (z[2]) { const [a, b] = pt(z[0] + .1, z[1] + .16, 0), l = L * (z[2] === 2 ? 1.05 : .62), d = c.createRadialGradient(a, b, 0, a, b, l); d.addColorStop(0, '#000000a0'); d.addColorStop(.55, '#00000058'); d.addColorStop(1, '#00000000'); c.globalAlpha = z[4]; c.fillStyle = d; c.fillRect(a - l, b - l, 2 * l, 2 * l); } // su sombra en el suelo
    for (const z of xs) { c.globalAlpha = z[4]; z[3](); } c.globalAlpha = 1;
    if (K.efectos().deNoche()) { noche1 ||= document.createElement('canvas'); const q = 4, w = Math.ceil(an / q), h1 = Math.ceil(al / q); if (noche1.width !== w || noche1.height !== h1) { noche1.width = w; noche1.height = h1; } K.efectos().oscuro(noche1.getContext('2d'), L / q, ox / q, oy / q, w, h1); c.globalCompositeOperation = 'source-atop'; c.drawImage(noche1, 0, 0, an, al); c.globalCompositeOperation = 'source-over'; } // de noche, oscuro donde no llega la luz
    // un hueco donde hay fichas y fuego, que están debajo
    c.globalCompositeOperation = 'destination-out'; const hueco = (x, y, rad, f) => { const a = ox + x * L, b = oy + y * L; if (a < -L * 2 || b < -L * 2 || a > an + L * 2 || b > al + L * 2) return; const d = c.createRadialGradient(a, b, rad * .55, a, b, rad); d.addColorStop(0, `rgba(0,0,0,${f})`); d.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = d; c.beginPath(); c.arc(a, b, rad, 0, 7); c.fill(); };
    for (const k of p.casas) if (k[6] && k[5] != null) { const [x, y] = p.puertas[k[5]][0]; if (V.conocido(x, y)) { const w = TABLEROS.SENAS[k[6]][2].length * 7.6 + 34; c.fillStyle = '#000'; c.beginPath(); c.roundRect ? c.roundRect(ox + (x + .5) * L - w / 2, oy + y * L - 17, w, 27, 8) : c.rect(ox + (x + .5) * L - w / 2, oy + y * L - 17, w, 27); c.fill(); } } // los letreros, siempre a la vista
    for (const [x, y] of huecos) { c.fillStyle = '#000'; c.fillRect(ox + x * L + 1, oy + y * L + 1, L - 2, L - 2); } // la puerta cerrada se ve siempre
    for (const f of todas()) if (visible(f)) { const n = talla(f); if (f.al) { const e = document.querySelector(`.j-fichas [data-id="${CSS.escape(f.id)}"]`); alza.push([f, n, e]); } else hueco(f.xy[0] + n / 2, f.xy[1] + n / 2, L * (n / 2 + .32), .9); } for (const [k, v] of Object.entries(J.s.cosas || {})) if (k[0] !== '$' && v.q > 0 && !v.r) { const [x, y] = k.split(',').map(Number); hueco(x + .5, y + .5, L * .8, .8); } for (const o of J.s.cosas?.$s || []) if (o.q > 0) hueco(o.x + .5, o.y + .5, L * .6, .8);
    for (const z of claros) for (const [x, y] of z.cs) hueco(x + .5, y + .5, L * .8, .9);
    // quien está en alto sale donde queda su tejado en la pantalla, y ahí va su hueco
    ultimo = pt; K.cuerpo().coloca(pt); for (const [f, n, e] of alza) { const x = parseFloat(e?.style.getPropertyValue('--ex')) || 0, y = parseFloat(e?.style.getPropertyValue('--ey')) || 0; hueco(f.xy[0] + n / 2 + x / L, f.xy[1] + n / 2 + y / L, L * (n / 2 + .34) * (parseFloat(e?.style.getPropertyValue('--ek')) || 1), 1); }
    c.globalCompositeOperation = 'source-over'; for (const [x, y, z] of enAlto) { const A = pt(x + .05, y + .05, zde(z)), B = pt(x + .95, y + .95, zde(z)); c.fillStyle = colorAlto; c.globalAlpha = enAlto.length > 40 ? .2 : .42; c.beginPath(); c.roundRect ? c.roundRect(A[0], A[1], B[0] - A[0], B[1] - A[1], 7) : c.rect(A[0], A[1], B[0] - A[0], B[1] - A[1]); c.fill(); c.globalAlpha = enAlto.length > 40 ? .6 : .95; c.lineWidth = 2; c.strokeStyle = colorAlto; c.stroke(); } c.globalAlpha = 1;
    const ms = performance.now() - t0; lento = ms > 15 ? lento + 1 : 0; if (lento > 12) capas = 2; // en un móvil justo, menos capas. Un tirón suelto no cuenta
    if (caen.length) mueve();
  }
  let ultimo = null, enAlto = [], colorAlto = '#5ab8ff';
  const altos = (xs, col) => { const k = xs.join(';') + col; if (k === enAlto.k) return; enAlto = xs; enAlto.k = k; colorAlto = col; firma = ''; mueve(); }; // los cuadros a los que se puede ir en un tejado o volando
  function celdaEn(ev) { // qué cuadro en alto hay debajo del dedo
    const campo = $('.j-campo'); if (!ultimo || !enAlto.length || !campo || !lienzo1?.isConnected) return null; const r = campo.getBoundingClientRect(), a = ev.clientX - r.left, b = ev.clientY - r.top;
    return enAlto.filter(([x, y, z]) => { const A = ultimo(x, y, zde(z)), B = ultimo(x + 1, y + 1, zde(z)); return a >= A[0] && a < B[0] && b >= A[1] && b < B[1]; }).sort((u, v) => v[2] - u[2])[0]?.slice(0, 2) || null;
  }
  const temblor = {};
  const sacude = (x, y) => { temblor[x + ',' + y] = performance.now(); firma = ''; mueve(); };
  let vistos = null, donde = '';
  function caidos() { // lo que se acaba de derrumbar cae a la vista de todos
    const xs = J.s.cosas?.$c || [], k = z => `${z.x},${z.y},${z.k}`; if (!vistos || donde !== J.s.fondo) { donde = J.s.fondo; vistos = new Set(xs.map(k)); return; }
    for (const z of xs) if (!vistos.has(k(z))) { vistos.add(k(z)); if (!sinMover() && puesto()) caen.push({ ...z, t: performance.now() }); } for (const q of [...vistos]) if (!xs.some(z => k(z) === q)) vistos.delete(q);
  }
  let noche1 = null, claros = []; // donde cae un hechizo se aparta lo de encima un momento, para que se vea
  const abre = (cs, ms) => { const z = { cs }; claros.push(z); firma = ''; mueve(); setTimeout(() => { claros = claros.filter(y => y !== z); firma = ''; if (J.abierta) mueve(); }, ms); };
  return { pinta: () => { caidos(); pinta(); }, sacude, puesto, abre, altos, celdaEn, zde, pinta3: () => puesto() && !!P() };
};
