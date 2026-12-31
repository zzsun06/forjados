'use strict';
// El mapamundi de cada campaña: un mundo dibujado aquí mismo, uno pintado o una imagen tuya, con los lugares y sus nombres encima.
// Los nombres los escribe la app, así que se leen bien aunque la imagen no lleve ninguno. Una imagen tuya se queda en este aparato.

const MUNDOS = { verde: 'Verde', seco: 'Seco y ardiente', mar: 'Mar e islas', oscuro: 'Oscuro' };
const PINTADOS = { 'p-verde': 'El continente verde', 'p-seco': 'El desierto de los volcanes', 'p-mar': 'El mar de las islas', 'p-oscuro': 'La tierra de la grieta' }; // img/mundo-<clima>.webp
const climaDe = f => f.replace(/^p-/, '');
let FIRMES = null; // dónde hay tierra en los pintados, y dónde montes, bosques y demás
Object.assign(ICONOS, {
  'l-ciudad': '<path d="M3 21V11h5v10M8 21V5l4-3 4 3v16M16 21v-9h5v9M2 21h20M11 9h2M11 13h2"/>', 'l-pueblo': '<path d="M3 12l6-6 6 6v9H3zM15 13l3-3 4 4v7h-7M7.500 21v-5h3v5"/>', 'l-castillo': '<path d="M4 21V7h3v3h3V7h4v3h3V7h3v14zM10 21v-5a2 2 0 0 1 4 0v5"/>',
  'l-torre': '<path d="M8 21l1-12h6l1 12zM7 9V4h2.500v2h5V4H17v5zM12 13v2"/>', 'l-templo': '<path d="M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18M4 18h16"/>', 'l-taberna': '<path d="M6 8h10v12H6zM16 11h3v6h-3M6 8c-1-3 2-4 3-3 1-2 5-2 5 0 2-.5 3 1.500 2 3M9.500 12v5M12.500 12v5"/>',
  'l-puerto': '<path d="M12 7v14M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 10h8M4 14c0 5 4 7 8 7s8-2 8-7M4 14l-2 2M20 14l2 2"/>', 'l-cueva': '<path d="M2 20C4 9 8 4 12 4s8 5 10 16zM8.500 20c0-5 1.500-7 3.500-7s3.500 2 3.500 7"/>', 'l-bosque': '<path d="M8 3l5 8H3zM8 9l6 9H2zM8 18v3M17 8l4 6h-6M16 14l6 5h-7M18 19v2"/>',
  'l-monte': '<path d="M2 20L9 6l5 9 2-4 6 9zM7 10l2 2 2-2"/>', 'l-volcan': '<path d="M3 21l6-11h6l6 11zM9 10l2 3 2-2 2 2M12 7V3M8 6L7 3M16 6l1-3"/>', 'l-pantano': '<path d="M3 19c3-2 6 2 9 0s6 2 9 0M8 16V6M8 6c0-2 2-2 2 0v3M14 16V9M14 9c0-2 2-2 2 0v2M5 16v-4"/>', 'l-desierto': '<path d="M2 19c4-6 8-6 11 0M10 14c3-4 7-3 12 5M2 19h20M17 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z"/>',
  'l-agua': '<path d="M2 8c3-3 5 3 8 0s5 3 8 0l4 0M2 13c3-3 5 3 8 0s5 3 8 0l4 0M2 18c3-3 5 3 8 0s5 3 8 0l4 0"/>', 'l-isla': '<path d="M3 18c3-4 15-4 18 0M2 21h20M12 15c0-4 0-6 1-9M13 6c-3-3-6-2-7 0M13 6c3-3 6-1 6 1M13 6c-1 2-2 3-4 4"/>', 'l-puente': '<path d="M2 9h20M4 9v10M20 9v10M4 17c3-7 13-7 16 0M9 9v3M15 9v3"/>',
  'l-ruina': '<path d="M3 21h18M5 21V7h4v14M4 7h6M15 21v-8l2-2 2 3v7M12 21v-3"/>', 'l-tumba': '<path d="M6 21V10a6 6 0 0 1 12 0v11zM3 21h18M12 8v7M9.500 10.500h5"/>', 'l-peligro': '<path d="M12 3l10 18H2zM12 10v5M12 18v.500"/>', 'l-grupo': '<path d="M6 21V3l12 5-12 5"/>',
});
const ESTA_ICONO = { ciudad: '#c9563c', pueblo: '#b8743a', castillo: '#7a6ad0', torre: '#7a6ad0', templo: '#c79a2e', taberna: '#a8642c', puerto: '#3a7fb8', cueva: '#6b6258', bosque: '#4a8a3c', monte: '#7d6a58', volcan: '#d0502c', pantano: '#5f7a4a', desierto: '#c4923e', agua: '#3a8fb0', isla: '#3a9a86', puente: '#8a6a44', ruina: '#77706a', tumba: '#5a5468', peligro: '#c03a3a' };

// ------------------------------------------------------------ dibujar un mundo: sale siempre igual con la misma semilla
const TIERRAS = {
  verde: { mar: ['#7fa9ad', '#5b8a96'], llano: '#dccb98', humedo: '#a8b673', alto: '#b59c70', cima: '#f2ede0', masa: .62 },
  seco: { mar: ['#86a8a2', '#5f8a8a'], llano: '#e6c88e', humedo: '#d4ab66', alto: '#bb7b4c', cima: '#8a4a34', masa: .68 },
  mar: { mar: ['#6fb0b8', '#3f8296'], llano: '#e2d6a0', humedo: '#93b468', alto: '#a8966a', cima: '#f4f0e4', masa: .36 },
  oscuro: { mar: ['#59656e', '#39444e'], llano: '#9c947c', humedo: '#6c7259', alto: '#6a6168', cima: '#4a4450', masa: .62 },
};
function tierra(fondo, semilla) {
  const az = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const red = {}, tabla = s => { const T = new Float32Array(65536); for (let i = 0; i < 65536; i++) T[i] = az(i & 255, i >> 8, s); return T; }; // el azar de cada esquina, ya sacado
  const r1 = (x, y, s) => { const T = red[s] ||= tabla(s), a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), i = (b & 255) << 8, j = (b + 1 & 255) << 8, k = a & 255, l = a + 1 & 255, A = T[i + k], B = T[j + k], C = A + (T[i + l] - A) * p; return C + (B + (T[j + l] - B) * p - C) * q; };
  const capas1 = (x, y, s) => { let t = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { t += a * r1(x * f, y * f, s + i); a *= .5; f *= 2.05; } return t / .97; };
  const k = TIERRAS[fondo], islas = fondo === 'mar';
  // más de .5 es tierra. Los bordes siempre quedan en el mar
  const h0 = (u, v) => { const dx = (u - .5) * 2, dy = (v - .5) * 2, borde = Math.pow(Math.max(Math.abs(dx), Math.abs(dy)), islas ? 9 : 4.5), n = capas1(u * (islas ? 7 : 4) + 9, v * (islas ? 5.25 : 3) + 9, semilla); return n + (k.masa - .5) * .55 - borde * .55 - (islas ? 0 : (dx * dx + dy * dy) * .07); };
  return { h0, humedad: (u, v) => capas1(u * 5 + 40, v * 4 + 40, semilla + 77), monte: (u, v) => { const n = capas1(u * 5 + 80, v * 4 + 80, semilla + 131); return 1 - Math.abs(n - .5) * 5; } };
}
async function dibujaMundo(fondo, semilla) {
  const k = TIERRAS[fondo], T0 = tierra(fondo, semilla), al = semilla2(semilla), an = 800, alto = 600, [c0, g0] = lienzo(an, alto), im = g0.createImageData(an, alto), rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16));
  const mar = k.mar.map(rgb), llano = rgb(k.llano), hum = rgb(k.humedo), altoC = rgb(k.alto), mezcla3 = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  // la humedad y los montes cambian despacio: basta con mirar uno de cada cuatro puntos y suavizar
  const flojo = f => { const n = an / 4 + 2, M = new Float32Array(n * (alto / 4 + 2)); for (let y = 0; y < alto / 4 + 2; y++) for (let x = 0; x < n; x++) M[y * n + x] = f(x * 4 / an, y * 4 / alto); return (x, y) => { const a = x >> 2, b = y >> 2, p = (x & 3) / 4, q = (y & 3) / 4, i = b * n + a, A = M[i] + (M[i + 1] - M[i]) * p, B = M[i + n] + (M[i + n + 1] - M[i + n]) * p; return A + (B - A) * q; }; };
  const HU = flojo(T0.humedad), MO = flojo(T0.monte);
  const H = new Float32Array(an * alto);
  for (let y = 0; y < alto; y++) { for (let x = 0; x < an; x++) H[y * an + x] = T0.h0(x / an, y / alto); if (y % 100 === 99) await new Promise(si => setTimeout(si)); }
  for (let y = 0; y < alto; y++) for (let x = 0; x < an; x++) {
    const i = y * an + x, a = H[i];
    let c;
    if (a > .5) {
      c = mezcla3(llano, hum, (HU(x, y) - .46) * 5);
      c = mezcla3(c, altoC, (MO(x, y) - .55) * 1.6 * Math.min(1, (a - .5) * 14));
      const d = H[i + 1] !== undefined ? (a - (H[i + 1] || a)) * 900 : 0; // luz desde la izquierda
      c = c.map(q => q + Math.max(-14, Math.min(14, d)));
      if (a < .512) c = mezcla3(c, [92, 70, 44], .75); else if (a < .53) c = mezcla3(c, [120, 96, 60], .22);
    } else {
      c = mezcla3(mar[0], mar[1], (.5 - a) * 5);
      const p = .5 - a; for (const [q, f] of [[.018, .34], [.04, .22], [.066, .13]]) if (Math.abs(p - q) < .0028) c = mezcla3(c, [38, 56, 64], f); // las rayas de la costa
    }
    const grano = (al() - .5) * 9;
    im.data[i * 4] = c[0] + grano; im.data[i * 4 + 1] = c[1] + grano; im.data[i * 4 + 2] = c[2] + grano; im.data[i * 4 + 3] = 255;
  }
  g0.putImageData(im, 0, 0);
  const [c, g] = lienzo(1600, 1200);
  g.drawImage(c0, 0, 0, 1600, 1200);
  const en = (u, v) => H[Math.min(alto - 1, Math.floor(v * alto)) * an + Math.min(an - 1, Math.floor(u * an))], cosas = [];
  for (let i = 0; i < 5200; i++) {
    const u = al(), v = al(), a = en(u, v);
    if (a < .535) { if (a < .4 && i % 26 === 0) cosas.push([v, 'ola', u]); continue; }
    const mo = T0.monte(u, v), hu = T0.humedad(u, v);
    if (mo > .8 && a > .55) { if (i % 3 === 0) cosas.push([v, 'monte', u, mo]); } else if (hu > .56) cosas.push([v, 'arbol', u]); else if (fondo === 'seco' && i % 9 === 0) cosas.push([v, 'duna', u]);
  }
  cosas.sort((a, b) => a[0] - b[0]);
  const tinta = fondo === 'oscuro' ? '#1f1c22' : '#4a3826', puestos = [];
  g.lineCap = g.lineJoin = 'round';
  for (const [v, que, u, mo] of cosas) {
    const x = u * 1600, y = v * 1200, r = que === 'monte' ? 22 + (mo - .8) * 110 : que === 'arbol' ? 9 : 18;
    if (puestos.some(p => Math.abs(p[0] - x) < (p[2] + r) * .8 && Math.abs(p[1] - y) < (p[2] + r) * .42)) continue;
    puestos.push([x, y, r]);
    if (puestos.length > 900) puestos.shift();
    g.strokeStyle = tinta; g.lineWidth = 2;
    if (que === 'monte') {
      const q = r * (1.25 + al() * .4), volcan = fondo === 'seco' && mo > .93 && al() < .3, p = [[x - r, y], [x - r * .45, y - q * .55], [x - (volcan ? r * .2 : 0), y - q], [x + (volcan ? r * .22 : r * .12), y - q * (volcan ? 1 : .93)], [x + r * .5, y - q * .48], [x + r, y]];
      g.beginPath(); p.forEach(z => g.lineTo(...z)); g.closePath(); g.fillStyle = mezcla(k.alto, '#ffffff', .72); g.fill();
      g.beginPath(); g.moveTo(x, y - q); g.lineTo(x + r * .5, y - q * .48); g.lineTo(x + r, y); g.lineTo(x + r * .1, y); g.closePath(); g.fillStyle = mezcla(k.alto, '#20160e', .62); g.fill();
      if (fondo !== 'seco' && (mo > .92 || v < .25)) { g.beginPath(); g.moveTo(x - r * .3, y - q * .68); g.lineTo(x, y - q); g.lineTo(x + r * .3, y - q * .66); g.lineTo(x + r * .1, y - q * .74); g.lineTo(x - r * .06, y - q * .62); g.closePath(); g.fillStyle = k.cima; g.fill(); }
      if (volcan) { { const f = g.createRadialGradient(x, y - q, 0, x, y - q, r * 1.3); f.addColorStop(0, '#ff8a3ccc'); f.addColorStop(1, '#ff8a3c00'); g.fillStyle = f; g.fillRect(x - r * 2, y - q - r * 2, r * 4, r * 4); } g.strokeStyle = '#ff6a1c'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - q); g.quadraticCurveTo(x - r * .3, y - q * .5, x - r * .1, y - q * .2); g.stroke(); g.strokeStyle = tinta; g.lineWidth = 2; }
      g.beginPath(); p.forEach(z => g.lineTo(...z)); g.stroke();
    } else if (que === 'arbol') {
      if (fondo === 'oscuro' && al() < .6) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 15); g.moveTo(x, y - 7); g.lineTo(x - 6, y - 14); g.moveTo(x, y - 9); g.lineTo(x + 6, y - 16); g.stroke(); }
      else { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 5); g.stroke(); g.fillStyle = mezcla(k.humedo, al() > .5 ? '#2f4a1c' : '#1f3a1c', .62); g.beginPath(); fondo === 'mar' || al() > .4 ? g.arc(x, y - 11, 7.5, 0, 7) : (g.moveTo(x - 8, y - 4), g.lineTo(x, y - 21), g.lineTo(x + 8, y - 4), g.closePath()); g.fill(); g.lineWidth = 1.5; g.stroke(); }
    } else { g.globalAlpha = .5; if (que === 'ola') g.strokeStyle = '#1f3a44'; g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x - 7, y - (que === 'ola' ? 8 : 12), x, y); g.quadraticCurveTo(x + 7, y - (que === 'ola' ? 8 : 12), x + 14, y); g.stroke(); g.globalAlpha = 1; }
  }
  const viejo = g.createRadialGradient(800, 600, 500, 800, 600, 1050); viejo.addColorStop(0, 'transparent'); viejo.addColorStop(1, '#3a240e99'); g.fillStyle = viejo; g.fillRect(0, 0, 1600, 1200);
  return c;
}
const semilla2 = n => semilla('mundo ' + n);

const DIBUJADOS = {}; // las imágenes ya dibujadas
async function imagenMundo(w) {
  if (w.fondo === 'mia') { const b = await local.lee('mundo-' + w.id); if (b) return DIBUJADOS['mia' + w.id] ||= await enUrl(b); }
  if (PINTADOS[w.fondo]) return `img/mundo-${climaDe(w.fondo)}.webp`;
  const f = MUNDOS[w.fondo] ? w.fondo : 'verde';
  const k = f + w.semilla;
  if (!DIBUJADOS[k]) { const c = await dibujaMundo(f, w.semilla); DIBUJADOS[k] = await enUrl(await enBlob(c)); }
  return DIBUJADOS[k];
}
// Un sitio que le vaya a cada lugar: en tierra, lejos de los demás, y la montaña donde hay montes
async function buscaSitios(w, lugares) {
  const az = semilla('sitios ' + w.semilla + lugares.map(x => x.n).join()), hechos = w.puntos.map(p => [p.x, p.y]), dibujado = MUNDOS[w.fondo], T0 = dibujado && tierra(w.fondo, w.semilla), pintado = PINTADOS[w.fondo] && (FIRMES ||= await fetch('img/mundos.json').then(r => r.json()))[climaDe(w.fondo)];
  let suelo;
  if (dibujado) suelo = (u, v) => T0.h0(u, v) - .5;
  else if (pintado) suelo = (u, v) => { const x = Math.floor(u * 64), y = Math.floor(v * 48), hay = (a, b) => pintado.suelo[b]?.[a] === '1'; return !hay(x, y) ? -1 : hay(x - 1, y) && hay(x + 1, y) && hay(x, y - 1) && hay(x, y + 1) ? .1 : .03; };
  else { // en una imagen, el mar es lo que se parece a los bordes
    const i = await imagen(await imagenMundo(w)), [c, g] = lienzo(80, 60); g.drawImage(i, 0, 0, 80, 60);
    const d = g.getImageData(0, 0, 80, 60).data, px = (x, y) => [0, 1, 2].map(j => d[(y * 80 + x) * 4 + j]), orilla = []; for (let x = 4; x < 76; x += 4) orilla.push(px(x, 3), px(x, 56)); for (let y = 6; y < 54; y += 4) orilla.push(px(3, y), px(76, y));
    const medio = [0, 1, 2].map(j => orilla.map(o => o[j]).sort((a, b) => a - b)[orilla.length >> 1]), lejos = (x, y) => Math.hypot(...px(Math.max(0, Math.min(79, x)), Math.max(0, Math.min(59, y))).map((q, j) => q - medio[j])) / 255;
    suelo = (u, v) => { const x = Math.floor(u * 80), y = Math.floor(v * 60); return Math.min(lejos(x, y), lejos(x - 1, y), lejos(x + 1, y), lejos(x, y + 1)) - .12; };
  }
  return lugares.map(l => {
    let mejor = null;
    for (let j = 0; j < 420; j++) {
      const u = .07 + az() * .86, v = .08 + az() * .82, a = suelo(u, v), cerca = Math.min(.24, ...hechos.map(([x, y]) => Math.hypot(u - x, (v - y) * w.forma * 1.5)));
      let p = cerca * 7 + (a > .02 ? 1.5 : a > 0 ? .6 : -2);
      if (dibujado && a > 0) { const mo = T0.monte(u, v), hu = T0.humedad(u, v); if (/monte|cueva|volcan/.test(l.i)) p += mo; else p -= Math.max(0, mo - .6); if (/bosque|pantano/.test(l.i)) p += hu * 2; if (/puerto|isla|agua/.test(l.i)) p += a < .05 ? 1.4 : 0; }
      if (pintado && a > 0) { const q = { cueva: 'monte', volcan: 'monte', pantano: 'agua', agua: 'pantano' }, ps = pintado.sitios[l.i] || pintado.sitios[q[l.i]]; if (ps) p += 3.4 * Math.max(0, 1 - Math.min(...ps.map(([x, y]) => Math.hypot(u - x, (v - y) * w.forma))) / .16); if (l.i === 'puerto') p += a < .05 ? 1.6 : 0; }
      if (!mejor || p > mejor[0]) mejor = [p, u, v];
    }
    hechos.push(mejor.slice(1));
    return { ...l, x: mejor[1], y: mejor[2] };
  });
}

// ------------------------------------------------------------ la pantalla
const kmEntre = (w, a, b) => Math.max(1, Math.round(w.ancho * Math.hypot(a[0] - b[0], (a[1] - b[1]) * w.forma)));
const viaje = km => `${km.toLocaleString('es')} km, unos ${plural(Math.max(1, Math.ceil(km / 36)), 'día', 'días')}`;
const puntoDe = i => S.w.puntos.find(p => p.id === i);
async function verMundo(id) {
  const w = S.w = await pide('mundo', { ident: id });
  if (S.wid !== id) { S.wid = id; S.wz = innerWidth < 700 ? 1.8 : 1; }
  const nada = !w.puntos.length;
  return h`<header class="mesa-cab"><a class="redondo" href="#c-${id}" aria-label="Volver a la campaña">${ico('atras')}</a><div><h1>${w.nombre}</h1><p>Mapa del mundo</p></div></header>
  <div class="mundi" style="--z:${S.wz};--f:${w.forma}"><div class="globo"><p class="dibujando">Dibujando el mundo…</p>${w.puntos.map(p => h`<button type="button" class="lugar ${p.oculto && 'oculto'}" data-id="${p.id}" style="left:${p.x * 100}%;top:${p.y * 100}%;--k:${ESTA_ICONO[p.i]}" aria-label="${p.n}">${ico('l-' + p.i)}<b>${p.n}</b></button>`)}${w.grupo && h`<i class="grupo-aqui" style="left:${w.grupo[0] * 100}%;top:${w.grupo[1] * 100}%" title="El grupo">${ico('l-grupo')}</i>`}</div></div>
  <div class="fila mandos-mapa">${boton('mundo_zoom', 'bajar', 'Lejos', 'suave chico', { v: -1 })}${boton('mundo_zoom', 'subir', 'Cerca', 'suave chico', { v: 1 })}${boton('mundo_fondos', 'campanas', 'Cambiar el mundo', 'suave chico')}${boton('mundo_guarda', 'llevar', 'Mandar o guardar', 'suave chico')}${boton('mundo_mas', 'mas', 'Más', 'suave chico')}</div>
  ${nada && w.faltan.length ? h`<div class="reclamo"><p><b>${plural(w.faltan.length, 'lugar', 'lugares')} de tu campaña</b> ${w.faltan.length === 1 ? 'espera' : 'esperan'} su sitio en el mapa.</p>${boton('mundo_todos', 'azar', w.faltan.length > 16 ? 'Colocar los 16 primeros' : 'Colocarlos')}</div>` : nada && h`<p class="nota">Toca el mapa donde quieras poner un lugar.</p>`}
  ${!nada && h`<p class="nota">Toca el mapa para poner un lugar nuevo. Arrastra los que ya están a su sitio.</p>`}
  <div class="columnas">${!nada && h`<section class="panel"><h2>En el mapa</h2><div class="tomo">${w.puntos.map(p => h`<button type="button" class="hoja-libro" style="--k:${ESTA_ICONO[p.i]}" data-a="mundo_ver" data-id="${p.id}"><b class="gema g-lugar">${ico('l-' + p.i)}</b><span><b>${p.n}</b><small>${p.nota || (w.iconos[p.i] || '')}</small></span>${p.oculto ? h`<em>Secreto</em>` : w.grupo && h`<em>${w.grupo[0] === p.x && w.grupo[1] === p.y ? 'Aquí está el grupo' : kmEntre(w, w.grupo, [p.x, p.y]).toLocaleString('es') + ' km'}</em>`}</button>`)}</div></section>`}
  ${w.faltan.length > 0 && !nada && h`<section class="panel"><div class="fila entre"><h2>Sin colocar</h2>${boton('mundo_todos', 'azar', w.faltan.length > 16 ? 'Colocar 16 más' : 'Colocarlos', 'suave chico')}</div><p class="nota">Toca uno y la app le busca sitio.</p><div class="fichas suelta">${w.faltan.slice(0, 80).map(x => h`<button type="button" data-a="mundo_pon" data-n="${x.n}">${x.n}</button>`)}</div></section>`}</div>`;
}
// Cada nombre va donde no pise a otro: debajo, encima o a un lado
function rotulos(globo) {
  const caja = globo.getBoundingClientRect(), hechos = [], es = $$('.lugar', globo), choca = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  if (!caja.width) return;
  const centro = es.map(e => { const r = e.getBoundingClientRect(); return [r.left - caja.left + r.width / 2, r.top - caja.top + r.height / 2, r.width / 2]; });
  centro.forEach(([x, y, r]) => hechos.push([x - r, y - r, x + r, y + r]));
  es.forEach((e, i) => {
    const b = $('b', e), an = b.offsetWidth, al = b.offsetHeight, [x, y, r] = centro[i], ops = { abajo: [x - an / 2, y + r + 1], derecha: [x + r + 3, y - al / 2], izquierda: [x - r - 3 - an, y - al / 2], arriba: [x - an / 2, y - r - 1 - al] };
    let mejor = null;
    for (const [k, [a, c]] of Object.entries(ops)) { const z = [a, c, a + an, c + al], n = hechos.filter((q, j) => j !== i && choca(z, q)).length + (a < 0 || c < 0 || a + an > caja.width || c + al > caja.height ? 1.5 : 0); if (!mejor || n < mejor[0]) mejor = [n, k, z]; }
    e.dataset.rotulo = mejor[1];
    hechos.push(mejor[2]);
  });
}
addEventListener('resize', () => { const g = $('.globo'); if (g) rotulos(g); });
async function despiertaMundo(caja) {
  const w = S.w, g = $('.globo', caja), sitio = ev => { const r = g.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height].map(v => Math.max(.01, Math.min(.99, v))); };
  rotulos(g);
  g.onclick = ev => { if (!ev.target.closest('.lugar')) { const [x, y] = sitio(ev); formLugar({ x, y }); } };
  $$('.lugar', g).forEach(e => {
    let de = null;
    const p = puntoDe(e.dataset.id);
    e.onpointerdown = ev => { if (ev.button) return; de = { x: ev.clientX, y: ev.clientY }; e.setPointerCapture(ev.pointerId); };
    e.onpointermove = ev => { if (!de || (!de.mueve && Math.hypot(ev.clientX - de.x, ev.clientY - de.y) < 7)) return; de.mueve = true; e.classList.add('coge'); de.a = sitio(ev); e.style.left = de.a[0] * 100 + '%'; e.style.top = de.a[1] * 100 + '%'; };
    e.onpointercancel = () => { de = null; e.classList.remove('coge'); e.style.left = p.x * 100 + '%'; e.style.top = p.y * 100 + '%'; };
    e.onpointerup = async () => {
      const d = de; de = null; e.classList.remove('coge');
      if (!d?.mueve) return;
      e.movido = true; setTimeout(() => { e.movido = false; }, 60);
      try { await pide('mundo_hacer', { ident: w.id, que: 'mover', punto: p.id, n: d.a }); const va = w.grupo && w.grupo[0] === p.x && w.grupo[1] === p.y; [p.x, p.y] = d.a.map(v => Math.round(v * 1e4) / 1e4); if (va) await pinta(true); else rotulos(g); } catch (er) { aviso(er.message, true); }
    };
    e.addEventListener('click', ev => { ev.stopPropagation(); if (!e.movido) A_MUNDO.mundo_ver({ id: p.id }); });
  });
  if (S.wz > 1) { const c = w.grupo || [.5, .5]; caja.scrollLeft = c[0] * g.offsetWidth - caja.clientWidth / 2; caja.scrollTop = c[1] * g.offsetHeight - caja.clientHeight / 2; }
  try { g.style.backgroundImage = `url(${await imagenMundo(w)})`; } catch { aviso('No he podido dibujar el mundo.', true); }
  $('.dibujando', g)?.remove();
}
function formLugar(p) { // p: uno del mapa, o solo { x, y } si es nuevo
  const w = S.w, e = capa(h`${!p.id && w.faltan.length > 0 && h`<h3>Uno de tu campaña</h3><div class="fichas suelta">${w.faltan.slice(0, 40).map(x => h`<button type="button" data-a="mundo_este" data-n="${x.n}">${x.n}</button>`)}</div><h3>O uno nuevo</h3>`}${campo('Nombre', entrada('n', p.n, 'maxlength="60" placeholder="La Torre del Eco"'))}${campo('Qué es', elige('i', [...(p.id ? [] : [['', 'Lo que diga el nombre']]), ...Object.entries(w.iconos)], p.i))}${campo('Lo que hay allí', area('nota', p.nota, 4, 'Quién manda, qué se cuenta, qué esconde…'), 'Solo lo ves tú.')}${marca('oculto', 'Lugar secreto: no sale en la imagen que mandas', p.oculto)}`, { titulo: p.id ? 'Cambiar el lugar' : 'Lugar nuevo', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('mundo_ok', 'ok', 'Guardar')}` });
  e.punto = p;
}
const enMundo = (que, d = {}, dice = true) => cambia(pide('mundo_hacer', { ident: S.w.id, que, ...d }), dice);
// Lo que hay que pedirle a Gemini para esta campaña: sale de su clima y de sus lugares
function textoGemini(w) {
  const que = { verde: 'verde, con praderas y ríos', seco: 'seco y ardiente, con desiertos y cañones', mar: 'de mar e islas de muchos tamaños', oscuro: 'oscuro, con bosques muertos y niebla' }[climaDe(w.fondo)] || 'de fantasía', hay = new Set([...w.puntos, ...w.faltan].map(x => x.i));
  const pide1 = { monte: 'una cordillera', cueva: 'montes de piedra', bosque: 'un bosque grande', pantano: 'un pantano', volcan: 'un volcán', desierto: 'una zona de dunas', agua: 'un lago y un río largo', puerto: 'una bahía tranquila', isla: 'varias islas cerca de la costa' }, cosas = Object.keys(pide1).filter(k => hay.has(k)).map(k => pide1[k]);
  return `Pinta el mapa de un mundo ${que}, visto desde arriba, para un juego de fantasía. Imagen horizontal, formato 4:3.\n\n${cosas.length ? `Tiene que haber ${cosas.length > 1 ? cosas.slice(0, -1).join(', ') + ' y ' + cosas.at(-1) : cosas[0]}. ` : ''}${w.temas.length ? `El ambiente es de ${w.temas.join(', ').toLowerCase()}. ` : ''}Que se distinga bien cada zona.\n\nEstilo de mapa antiguo pintado a mano, sobre pergamino, con colores suaves y dibujos pequeños de montañas, árboles y olas. La tierra ocupa casi toda la imagen y el mar la rodea por los cuatro lados. Deja muchas zonas lisas y sin adornos, porque encima se pondrán marcas.\n\nMuy importante: sin letras, sin nombres, sin números, sin leyenda, sin rosa de los vientos, sin marco, sin banderas y sin ciudades ni castillos.`;
}
// La imagen con los nombres puestos, para imprimirla o mandársela a los jugadores. Los lugares secretos no salen
async function laminaMundo(w) {
  await letras();
  const i = await imagen(await imagenMundo(w)), an = 2000, al = Math.round(an * i.naturalHeight / i.naturalWidth), [c, g] = lienzo(an, al), hechos = [], choca = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3], ve = w.puntos.filter(p => !p.oculto);
  g.drawImage(i, 0, 0, an, al);
  g.textAlign = 'center'; g.font = `700 76px ${TITULO}`;
  const t = Math.min(an - 160, g.measureText(w.nombre).width + 120);
  g.fillStyle = '#2a1c10d8'; caja2(g, (an - t) / 2, 26, t, 108, 20); g.fill(); g.strokeStyle = '#d8b878'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#f6e8c8'; g.fillText(w.nombre, an / 2, 104, an - 220);
  hechos.push([(an - t) / 2, 26, (an + t) / 2, 134]);
  const R = 27; ve.forEach(p => hechos.push([p.x * an - R, p.y * al - R, p.x * an + R, p.y * al + R]));
  ve.forEach((p, j) => {
    const x = p.x * an, y = p.y * al;
    g.fillStyle = '#0008'; g.beginPath(); g.arc(x + 3, y + 5, R, 0, 7); g.fill(); g.fillStyle = ESTA_ICONO[p.i]; g.strokeStyle = '#fff6e0'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.stroke(); trazo(g, 'l-' + p.i, x, y, 34, '#fff', 2);
    g.font = `800 34px ${TEXTO}`; const l = g.measureText(p.n).width, ops = [[x - l / 2, y + R + 4], [x + R + 8, y - 20], [x - R - 8 - l, y - 20], [x - l / 2, y - R - 44]], [, a, b] = ops.map(([q, r]) => [hechos.filter((z, k) => k !== j + 1 && choca([q, r, q + l, r + 40], z)).length + (q < 0 || q + l > an || r + 40 > al ? 2 : 0), q, r]).sort((m, n) => m[0] - n[0])[0];
    hechos.push([a, b, a + l, b + 40]);
    g.textAlign = 'left'; g.lineWidth = 8; g.lineJoin = 'round'; g.strokeStyle = '#fff3d6'; g.strokeText(p.n, a, b + 31); g.fillStyle = '#2a1a0c'; g.fillText(p.n, a, b + 31);
  });
  if (w.grupo) { const x = w.grupo[0] * an, y = w.grupo[1] * al - 46; g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); trazo(g, 'l-grupo', x, y, 28, '#fff', 2.4); }
  const km = [500, 200, 100, 50, 20, 10, 5, 2, 1].find(n => n / w.ancho < .16) || 1, largo = km / w.ancho * an; g.textAlign = 'center'; g.strokeStyle = '#2a1a0c'; g.lineWidth = 6; g.beginPath(); g.moveTo(60, al - 60); g.lineTo(60, al - 46); g.lineTo(60 + largo, al - 46); g.lineTo(60 + largo, al - 60); g.stroke(); g.font = `800 30px ${TEXTO}`; g.lineWidth = 7; g.strokeStyle = '#fff3d6'; g.strokeText(`${km} km`, 60 + largo / 2, al - 66); g.fillStyle = '#2a1a0c'; g.fillText(`${km} km`, 60 + largo / 2, al - 66);
  return c;
}

const A_MUNDO = {
  mundo_zoom(d) { S.wz = Math.max(1, Math.min(4, S.wz + .6 * d.v)); const c = $('.mundi'), g = $('.globo', c), x = (c.scrollLeft + c.clientWidth / 2) / g.offsetWidth, y = (c.scrollTop + c.clientHeight / 2) / g.offsetHeight; c.style.setProperty('--z', S.wz); c.scrollLeft = x * g.offsetWidth - c.clientWidth / 2; c.scrollTop = y * g.offsetHeight - c.clientHeight / 2; rotulos(g); },
  async mundo_todos() { await enMundo('poner', { n: await buscaSitios(S.w, S.w.faltan.slice(0, 16)) }); },
  async mundo_pon(d) { await enMundo('poner', { n: await buscaSitios(S.w, S.w.faltan.filter(x => x.n === d.n)) }); },
  mundo_ver(d) {
    const p = puntoDe(d.id), w = S.w, aqui = w.grupo && w.grupo[0] === p.x && w.grupo[1] === p.y;
    capa(h`<p class="nota">${w.iconos[p.i]}${p.oculto && '. Es un lugar secreto'}${aqui ? '. Aquí está el grupo' : w.grupo && `. El grupo está a ${viaje(kmEntre(w, w.grupo, [p.x, p.y]))} andando en línea recta`}.</p>${p.nota && h`<p class="cuento">${p.nota}</p>`}<div class="opciones">${!aqui && opcion('mundo_grupo', 'l-grupo', w.grupo ? 'El grupo viaja aquí' : 'El grupo está aquí', w.grupo ? 'Se apunta en el diario' : 'Así la app cuenta las distancias', { id: p.id })}${opcion('mundo_cambiar', 'editar', 'Cambiarlo', 'Nombre, dibujo, notas y si es secreto', { id: p.id })}${opcion('mundo_quitar', 'borrar', 'Quitarlo del mapa', 'Sigue en tu lista de lugares', { id: p.id }, 'rojo')}</div>`, { titulo: p.n, clase: 'chica' });
  },
  async mundo_grupo(d) { cierraTodo(); await enMundo('grupo', { punto: d.id }); },
  mundo_cambiar(d) { cierraTodo(); formLugar(puntoDe(d.id)); },
  async mundo_quitar(d) { cierraTodo(); await enMundo('quitar', { punto: d.id }); },
  async mundo_este(d, b) { const { x, y } = b.closest('.capa').punto; cierraTodo(); await enMundo('poner', { n: [{ n: d.n, x, y }] }); },
  async mundo_ok(d, b) {
    const e = b.closest('.capa'), p = e.punto, n = { n: lee(e, 'n'), i: lee(e, 'i'), nota: lee(e, 'nota'), oculto: $('[name=oculto]', e).checked }, r = await pide('mundo_hacer', { ident: S.w.id, ...(p.id ? { que: 'cambiar', punto: p.id, n } : { que: 'poner', n: [{ ...n, x: p.x, y: p.y }] }) });
    cierraTodo(); await cambia(r);
  },
  async mundo_fondos() {
    const w = S.w, hay = await local.lee('mundo-' + w.id);
    const e = capa(h`<div class="suelos mundos">${[...Object.entries(PINTADOS), ...Object.entries(MUNDOS).map(([k, t]) => [k, `${t}, a pluma`])].map(([k, t]) => h`<button type="button" data-a="mundo_fondo" data-v="${k}" aria-pressed="${w.fondo === k ? 'true' : 'false'}"><i></i><b>${t}</b></button>`)}${hay && h`<button type="button" data-a="mundo_fondo" data-v="mia" aria-pressed="${w.fondo === 'mia' ? 'true' : 'false'}"><i></i><b>Tu imagen</b></button>`}</div><div class="opciones">${MUNDOS[w.fondo] && opcion('mundo_otro', 'azar', 'Dibujar otro distinto', 'Cambia la forma de la tierra. Los lugares se quedan donde están')}${opcion('mundo_gemini', 'copiar', 'Pintarlo con Gemini', 'Te doy el texto hecho para esta campaña')}${opcion('mundo_imagen', 'fichero', hay ? 'Cambiar tu imagen' : 'Poner una imagen tuya', 'La de Gemini o cualquier mapa. Se queda en este aparato')}</div>`, { titulo: 'El mundo' });
    for (const b of $$('.suelos button', e)) { if (!e.isConnected) return; b.firstChild.style.backgroundImage = `url(${await imagenMundo({ ...w, fondo: b.dataset.v })})`; await new Promise(si => setTimeout(si)); }
  },
  async mundo_fondo(d) { let forma = .75; if (d.v === 'mia') { const i = await createImageBitmap(await local.lee('mundo-' + S.w.id)); forma = i.height / i.width; } cierraTodo(); await enMundo('fondo', { n: { fondo: d.v, forma } }, false); },
  async mundo_otro() { cierraTodo(); await enMundo('fondo', { n: { fondo: S.w.fondo, semilla: Math.floor(Math.random() * 1e5) } }, false); },
  mundo_gemini() { const t = textoGemini(S.w), e = capa(h`<ol class="puntos"><li>Copia este texto.</li><li>Pégalo en Gemini, en «Crear imagen», con formato 4:3.</li><li>Descarga la imagen y ponla aquí. La app escribe los nombres encima.</li></ol>${area('copia', t, 10)}`, { titulo: 'Pintarlo con Gemini', clase: 'alta', pie: h`${boton('copiar', 'copiar', 'Copiar el texto', 'suave')}${boton('mundo_imagen', 'fichero', 'Poner la imagen')}` }); e.texto = t; },
  async mundo_imagen() {
    const [f] = await eligeFichero(false, 'image/*');
    if (!f) return;
    const im = await createImageBitmap(f).catch(() => null);
    if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
    const k = Math.min(1, 2400 / Math.max(im.width, im.height)), [c, g] = lienzo(Math.round(im.width * k), Math.round(im.height * k));
    g.drawImage(im, 0, 0, c.width, c.height);
    if (!await local.pon('mundo-' + S.w.id, await enBlob(c))) throw new Error('No cabe en este aparato.');
    delete DIBUJADOS['mia' + S.w.id];
    return A_MUNDO.mundo_fondo({ v: 'mia' });
  },
  async mundo_guarda() { const w = S.w, c = await esperando('Pintando el mapa…', () => laminaMundo(w)); await ensena(c, 'Mapa de ' + w.nombre, 'El mapa con sus nombres', 'Mapa de ' + w.nombre); },
  mundo_mas() { capa(h`${campo('¿Cuántos kilómetros mide de lado a lado?', entrada('ancho', S.w.ancho, 'inputmode="numeric" maxlength="5"'), 'Con eso la app calcula los días de viaje: 36 km al día andando.')}<div class="opciones">${S.w.puntos.length > 0 && opcion('mundo_vacia', 'borrar', 'Quitar todos los lugares del mapa', 'Siguen en tu lista de lugares', {}, 'rojo')}</div>`, { titulo: 'El mapa', clase: 'chica', pie: boton('mundo_ancho', 'ok', 'Guardar') }); },
  async mundo_ancho(d, b) { const n = parseInt(lee(b.closest('.capa'), 'ancho')); if (!(n > 0)) throw new Error('Pon los kilómetros con números.'); cierraTodo(); await enMundo('ancho', { n }); },
  async mundo_vacia() { if (!await pregunta('¿Vaciar el mapa?', 'Se pierden los sitios y las notas de cada lugar.', 'Vaciar', true)) return; cierraTodo(); await enMundo('vaciar'); },
};
