'use strict';
// Imágenes para guardar, mandar o imprimir: la tarjeta de un héroe y las cartas de hechizos y objetos.

const TITULO = '"Grenze Gotisch", "Palatino Linotype", Georgia, serif', TEXTO = '"Alegreya Sans", "Segoe UI", Roboto, sans-serif';
const letras = () => Promise.all([`700 40px ${TITULO}`, ...[500, 700, 800].map(p => `${p} 30px ${TEXTO}`)].map(f => document.fonts.load(f, 'Añ'))).catch(() => {});
const lienzo = (an, al) => { const c = document.createElement('canvas'); c.width = an; c.height = al; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; return [c, g]; };
async function imagen(s, an = 640, al = an) {
  const i = new Image();
  i.src = /^(data:|blob:|img\/)/.test(s) ? s : 'data:image/svg+xml,' + encodeURIComponent(s.replace(/<svg /, `<svg ${/xmlns=/.test(s) ? '' : 'xmlns="http://www.w3.org/2000/svg" '}${/<svg[^>]*\swidth=/.test(s) ? '' : `width="${an}" height="${al}" `}`));
  await i.decode();
  return i;
}
// Parte un texto en líneas que quepan. Si no cabe en el alto que hay, prueba con letra más pequeña
function parte(g, t, an) {
  const xs = [];
  for (const p of String(t).split('\n')) {
    let l = '';
    for (const w of p.split(/\s+/)) { const y = l ? l + ' ' + w : w; if (l && g.measureText(y).width > an) { xs.push(l); l = w; } else l = y; }
    xs.push(l);
  }
  return xs;
}
function encaja(g, t, an, al, peso, de, a, familia = TEXTO, alto = 1.24) {
  for (let n = de; ; n -= 1) {
    g.font = `${peso} ${n}px ${familia}`;
    const xs = parte(g, t, an);
    if ((xs.length * n * alto <= al && xs.every(l => g.measureText(l).width <= an)) || n <= a) return { xs: xs.slice(0, Math.max(1, Math.floor(al / (n * alto)))), n, paso: n * alto };
  }
}
const trazo = (g, nombre, x, y, lado, color, grueso = 1.7) => { g.save(); g.translate(x - lado / 2, y - lado / 2); g.scale(lado / 24, lado / 24); g.strokeStyle = color; g.lineWidth = grueso; g.lineCap = g.lineJoin = 'round'; for (const [, d] of (ICONOS[nombre] || EMBLEMAS[nombre]).matchAll(/ d="([^"]+)"/g)) g.stroke(new Path2D(d)); g.restore(); };
const caja2 = (g, x, y, an, al, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, an, al, r) : g.rect(x, y, an, al); };
const mezcla = (c, d, k) => { const f = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), [a, b] = [f(c), f(d)]; return `rgb(${a.map((x, i) => Math.round(x * k + b[i] * (1 - k))).join()})`; };

// ------------------------------------------------------------ la tarjeta de un héroe
async function tarjetaHeroe(x) {
  await letras();
  const [c, g] = lienzo(1080, 1350), col = /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#8ab4f8', f = x.f;
  const cielo = g.createLinearGradient(0, 0, 0, 1350);
  cielo.addColorStop(0, mezcla(col, '#1b1b1b', .22)); cielo.addColorStop(1, mezcla(col, '#121212', .5));
  g.fillStyle = cielo; g.fillRect(0, 0, 1080, 1350);
  // el retrato, fundido por abajo con el paisaje de su clase
  const [r, q] = lienzo(1080, 1080);
  for (const s of capas(x.svg)) { const i = await imagen(s, 1080), k = Math.max(1080 / i.naturalWidth, 1080 / i.naturalHeight), an = i.naturalWidth * k, al = i.naturalHeight * k; q.drawImage(i, (1080 - an) / 2, (1080 - al) / 2, an, al); }
  const velo = q.createLinearGradient(0, 640, 0, 1040);
  velo.addColorStop(0, '#000'); velo.addColorStop(1, 'transparent');
  q.globalCompositeOperation = 'destination-in'; q.fillStyle = velo; q.fillRect(0, 0, 1080, 1080);
  g.drawImage(await imagen(paisajeSuelto(x.clase, col), 1500, 450), -210, 900, 1500, 450);
  g.drawImage(r, 0, 0);
  const sombra = g.createLinearGradient(0, 780, 0, 1350);
  sombra.addColorStop(0, 'transparent'); sombra.addColorStop(.55, '#0a0a0ac0'); sombra.addColorStop(1, '#0a0a0ae8');
  g.fillStyle = sombra; g.fillRect(0, 780, 1080, 570);
  // nivel
  g.fillStyle = '#0e0e0ee0'; g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.arc(136, 136, 88, 0, 7); g.fill(); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#b5b5b5'; g.font = `700 30px ${TEXTO}`; g.fillText('NIVEL', 136, 104);
  g.fillStyle = '#fff'; g.font = `700 92px ${TITULO}`; g.fillText(x.nivel, 136, 182);
  // nombre y clase
  g.shadowColor = '#000'; g.shadowBlur = 22;
  const n = encaja(g, x.nombre, 980, 120, 700, 124, 56, TITULO);
  g.fillStyle = '#fff'; g.font = `700 ${n.n}px ${TITULO}`; g.fillText(n.xs[0], 540, 1010);
  const linea = [x.raza + (x.linaje ? ` (${x.linaje})` : ''), x.clase, x.subclase].filter(Boolean).join(' · '), l = encaja(g, linea, 980, 50, 700, 42, 26);
  g.fillStyle = '#e8e8e8'; g.fillText(l.xs[0], 540, 1066);
  g.shadowBlur = 0;
  // números
  const seis = Object.entries(S.t.caract).map(([k, t]) => [signo(f.mods[k]), t.slice(0, 3).toUpperCase()]), an = 156;
  seis.forEach(([v, t], i) => { const a = 540 + (i - 2.5) * (an + 8); g.fillStyle = '#0e0e0ecc'; caja2(g, a - an / 2, 1102, an, 104, 14); g.fill(); g.fillStyle = '#fff'; g.font = `800 50px ${TEXTO}`; g.fillText(v, a, 1156); g.fillStyle = mezcla(col, '#ffffff', .45); g.font = `700 26px ${TEXTO}`; g.fillText(t, a, 1190); });
  [['corazon', f.pg], ['escudo', f.ca], ['rayo', signo(f.iniciativa)]].forEach(([i, v], k) => { const a = 540 + (k - 1) * 230; trazo(g, i, a - 44, 1258, 52, mezcla(col, '#ffffff', .5), 2.2); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `800 48px ${TEXTO}`; g.fillText(v, a - 8, 1274); });
  g.textAlign = 'center'; g.fillStyle = '#b5b5b5'; g.font = `500 26px ${TEXTO}`; g.fillText(x.campana_nombre || 'Forjados en la Taberna', 540, 1326, 980);
  g.strokeStyle = col; g.lineWidth = 12; caja2(g, 6, 6, 1068, 1338, 8); g.stroke();
  return c;
}

// La cabecera de la hoja en PDF: su retrato sobre el paisaje de su clase. Mide lo que la página de ancho (595 × 150, por 3)
async function cabeceraHoja(x) {
  await letras();
  const [c, g] = lienzo(1785, 450), col = /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#8ab4f8', f = x.f;
  const cielo = g.createLinearGradient(0, 0, 1785, 450);
  cielo.addColorStop(0, mezcla(col, '#14141c', .35)); cielo.addColorStop(1, mezcla(col, '#101018', .7));
  g.fillStyle = cielo; g.fillRect(0, 0, 1785, 450);
  g.drawImage(await imagen(paisajeSuelto(x.clase, col), 1785, 536), 0, -60, 1785, 536);
  const velo = g.createLinearGradient(400, 0, 1785, 0);
  velo.addColorStop(0, '#0b0b12d8'); velo.addColorStop(.6, '#0b0b1290'); velo.addColorStop(1, '#0b0b1230');
  g.fillStyle = velo; g.fillRect(0, 0, 1785, 450);
  const [r, q] = lienzo(450, 450);
  for (const s of capas(x.svg)) { const i = await imagen(s, 450), k = Math.max(450 / i.naturalWidth, 450 / i.naturalHeight), an = i.naturalWidth * k, al = i.naturalHeight * k; q.drawImage(i, (450 - an) / 2, (450 - al) / 2, an, al); }
  g.save(); caja2(g, 90, 36, 378, 378, 34); g.fillStyle = mezcla(col, '#101018', .4); g.fill(); g.clip(); g.drawImage(r, 90, 36, 378, 378); g.restore();
  g.strokeStyle = '#fff'; g.lineWidth = 9; caja2(g, 90, 36, 378, 378, 34); g.stroke();
  g.shadowColor = '#000'; g.shadowBlur = 16; g.textAlign = 'left'; g.fillStyle = '#fff';
  const n = encaja(g, x.nombre, 960, 130, 700, 124, 40, TITULO); g.fillText(n.xs[0], 516, 176, 960);
  const l = encaja(g, [x.raza + (x.linaje ? ` (${x.linaje})` : ''), x.clase, x.subclase].filter(Boolean).join(' · '), 960, 96, 800, 44, 30); l.xs.forEach((t, i) => g.fillText(t, 516, 246 + i * l.paso));
  const o = encaja(g, [f.trasfondo, f.alineamiento, x.campana_nombre && 'Campaña: ' + x.campana_nombre, f.jugador && 'Jugador: ' + f.jugador].filter(Boolean).join(' · '), 960, 76, 500, 32, 24); g.fillStyle = '#e6e6ea'; o.xs.forEach((t, i) => g.fillText(t, 516, 256 + l.xs.length * l.paso + i * o.paso));
  g.shadowBlur = 0; g.fillStyle = '#fff'; g.strokeStyle = col; g.lineWidth = 12; g.beginPath(); g.arc(1602, 225, 104, 0, 7); g.fill(); g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#5c5c66'; g.font = `700 32px ${TEXTO}`; g.fillText('NIVEL', 1602, 182); g.fillStyle = mezcla(col, '#101018', .55); g.font = `700 112px ${TITULO}`; g.fillText(x.nivel, 1602, 284);
  g.fillStyle = col; g.fillRect(0, 438, 1785, 12);
  return c;
}

// ------------------------------------------------------------ cartas
const EMBLEMAS = {
  ojo: '<path d="M2 12Q12 3 22 12Q12 21 2 12z"/><path d="M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z"/>', copo: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3M4 10.500l4-1-1-4M20 13.500l-4 1 1 4M4 13.500l4 1-1 4M20 10.500l-4-1 1-4"/>',
  gota: '<path d="M12 2.500C15 7.500 18 10.500 18 15a6 6 0 0 1-12 0c0-4.500 3-7.500 6-12.500zM9 15a3 3 0 0 0 3 3"/>', calavera: '<path d="M12 3c-5 0-8 3.300-8 7.500 0 2.700 1.200 4.300 3 5.500v4h10v-4c1.800-1.200 3-2.800 3-5.500C20 6.300 17 3 12 3zM8.500 10v2M15.500 10v2M12 14v1.500M10 20v-2.500M14 20v-2.500"/>',
  ala: '<path d="M3 20C4 10 10 4 21 4c-1 3-2.500 4.500-5 5.500 1 .5 1.500.5 3 .5-1.500 3-4 4.500-7 4.500.800.700 1.500 1 2.500 1.200C12 18 8 18 6 17z"/>', hoja: '<path d="M4 20C4 9 10 4 20 4c0 10-5 16-13 13M4 20C8 14 11 11 15 9"/>', mente: '<path d="M9 21v-3H7a2 2 0 0 1-2-2v-3l-2-1 2-3c0-4 3-6 7-6 5 0 8 3 8 7 0 3-1.500 4.500-3 6v5M10 9a2.500 2.500 0 1 1 3 3v1.500"/>',
  puerta: '<path d="M12 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9zM12 7c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM2 21h20"/>', sol: '<path d="M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.500 4.500l2 2M17.500 17.500l2 2M19.500 4.500l-2 2M6.500 17.500l-2 2"/>', onda: '<path d="M3 12h2l2-6 3 13 3-16 3 13 2-4h3"/>', viento: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h16a3 3 0 1 1-3 3M3 17h8a2.500 2.500 0 1 1-2.500 2.500"/>', monte: '<path d="M2 20L9 7l4 7 2-3 7 9zM7 11l2 1.500 2-1.500"/>',
  pocion: '<path d="M9.500 3h5M10.500 3v6L5.500 17a3 3 0 0 0 2.600 4.500h7.800a3 3 0 0 0 2.600-4.500L13.500 9V3M7.500 14.500h9"/>', anillo: '<path d="M12 8.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM9.500 2.500h5L17 5.500l-5 4-5-4z"/>', capa: '<path d="M8 3h8l4 17c-3 1.500-5 .5-8 1.500-3-1-5 0-8-1.500zM8 3c1 3 7 3 8 0M12 6v15"/>', baston: '<path d="M7 22L15 9M15 9c-3-1-3-6 1-6.500 4-.3 5 5 1.500 6.500zM16.500 5.500v.5"/>', casco: '<path d="M4 20V11a8 8 0 0 1 16 0v9l-5-2v-5h-6v5zM12 3v10"/>', guante: '<path d="M7 21v-6L4 11l2-2 2 2V4.500h2.500V3h2.500v1.500h2.500V6H18v8l-1 3v4zM10.500 4.500V10M13 4.500V10M15.500 6v4"/>', colgante: '<path d="M5 3c0 6 3 9 7 10 4-1 7-4 7-10M12 13l4 4-4 5-4-5z"/>', cinto: '<path d="M2 9h20v6H2zM9 7.500h6v9H9zM12 12h4"/>', arco: '<path d="M6 3c10 1 14 8 13 18M6 3l13 18M4 20L16 8M16 8h-4M16 8v4"/>', libro: '<path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 18a2 2 0 0 1 2-1.500h13M12 6.500l1.300 2.700 2.700.3-2 2 .5 2.500-2.500-1.300L9.500 14l.5-2.500-2-2 2.700-.3z"/>', saco: '<path d="M9 7L7.500 3h9L15 7c4 2 5.500 6 5.500 9.500S18 21 12 21s-8.500-1-8.500-4.500S5 9 9 7zM8.500 8.500h7"/>',
};
const ESCUELAS = { abjuración: ['#5b9bf0', 'escudo'], adivinación: ['#7fd0d8', 'ojo'], conjuración: ['#e8b93f', 'puerta'], encantamiento: ['#ef82b8', 'mente'], evocación: ['#f0643f', 'fuego'], ilusionismo: ['#a985f2', 'ojo'], nigromancia: ['#7fbf5a', 'calavera'], transmutación: ['#e29048', 'ajustes'] };
const RAREZAS = { '': '#9aa4ae', común: '#c9ced4', infrecuente: '#5fc26a', raro: '#4f94f5', 'muy raro': '#a76bf0', legendario: '#f29a38', artefacto: '#e0533f', varía: '#7fd0d8' };
// Qué dibujo le va a cada hechizo y a cada objeto, por lo que dice su nombre o su texto. Gana el primero que encaje
const DE_HECHIZO = [['copo', /hielo|frio|escarcha|nieve|helad|granizo/], ['rayo', /relampago|rayo de tormenta|electric|trueno|tormenta/], ['gota', /acido|veneno|agua|marea|lluvia|sangre/], ['sol', /radiante|luz|sol\b|sagrad|alba|dia\b/], ['calavera', /necrotic|muert|cadaver|esqueleto|zombi|tumba/], ['fuego', /fuego|llama|ard|calor|ascua|meteor/], ['corazon', /cura|sana|recupera|puntos de golpe temporales|restablec|vida/], ['ala', /volar|vuelo|pluma|levita|alas/], ['viento', /viento|aire|niebla|nube|gas/], ['hoja', /planta|arbol|bosque|enredad|zarza|espina|hierba/], ['monte', /tierra|piedra|roca|muro|terremoto/], ['luna', /dormir|sueno|oscuridad|sombra|noche|invisible/], ['bota', /camina|velocidad|salto|zancada|teleport/], ['espada', /arma|espada|golpe|flecha|ataque/], ['heroes', /bestia|animal|familiar|montura|criatura invocada/]];
const DE_OBJETO = [['pocion', /^(pocion|aceite|elixir|filtro|frasco|perfume|unguento|antitoxina|acido|agua)/], ['anillo', /anillo/], ['libro', /libro|tomo|manual|pergamino|grimorio|baraja|mapa/], ['capa', /capa|manto|tunica|ropa|alfombra/], ['baston', /baston|varita|vara|cetro|orbe/], ['bota', /bota|babucha|zapat|sandalia/], ['guante', /guante|guantelete|brazal|manopla/], ['colgante', /amuleto|collar|colgante|medall|talisman|broche|gema|perla|piedra|escarabajo/], ['cinto', /cinto|cinturon/], ['casco', /casco|yelmo|sombrero|gorro|corona|diadema|cinta/], ['ojo', /anteojos|gafas|lente|ojos|cristal|bola|espejo/], ['arco', /arco|ballesta|flecha|virote|saeta|honda/], ['ala', /alas|escoba|pluma/], ['saco', /bolsa|saco|mochila|morral|cuerda|cofre|caja|agujero/], ['fuego', /antorcha|lampara|farol|vela|bengala|brasero/]];
const dibujoDe = (lista, ts, si) => { for (const t of ts) { const n = normal(t || ''), x = lista.find(y => y[1].test(n)); if (x) return x[0]; } return si; };
const semilla = t => { let a = 7; for (const c of t) a = (a * 31 + c.charCodeAt(0)) >>> 0; return () => (a = (a * 1664525 + 1013904223) >>> 0) / 4294967296; };

// d: { t, tipo, color, icono, datos: [[qué, cuánto]], texto, mas, pie, gema }
function pintaCarta(d) {
  const [c, g] = lienzo(750, 1050), al = semilla(d.t), M = 30;
  g.fillStyle = '#0b0b0b'; caja2(g, 0, 0, 750, 1050, 38); g.fill(); g.clip();
  g.fillStyle = mezcla(d.color, '#141414', .3); caja2(g, M, M, 690, 990, 22); g.fill();
  // nombre
  g.fillStyle = mezcla(d.color, '#101010', .62); caja2(g, M, M, 690, 104, 22); g.fill();
  const n = encaja(g, d.t, d.gema ? 540 : 640, 92, 700, 58, 28, TITULO, .98);
  g.fillStyle = '#fff'; g.textAlign = 'left'; n.xs.slice(0, 2).forEach((l, i, a) => g.fillText(l, 52, 82 + n.n * .32 + (i - (a.length - 1) / 2) * n.paso));
  if (d.gema) { g.fillStyle = '#0b0b0b'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(664 + 44 * Math.sin(i * Math.PI / 3), 82 - 44 * Math.cos(i * Math.PI / 3)); g.fill(); g.fillStyle = mezcla(d.color, '#ffffff', .55); g.textAlign = 'center'; g.font = `800 ${d.gema.length > 2 ? 24 : 46}px ${TEXTO}`; g.fillText(d.gema, 664, d.gema.length > 2 ? 90 : 98); }
  // dibujo: un círculo mágico, distinto en cada carta porque sale de su nombre
  const x = 375, y = 316, R = 158;
  g.save(); caja2(g, 46, 148, 658, 336, 12); g.clip();
  const l = g.createRadialGradient(x, y, 10, x, y, 380); l.addColorStop(0, mezcla(d.color, '#ffffff', .8)); l.addColorStop(.34, mezcla(d.color, '#181818', .72)); l.addColorStop(1, '#0c0c0c');
  g.fillStyle = l; g.fillRect(46, 148, 658, 336);
  g.fillStyle = '#ffffffb0'; for (let i = 0; i < 46; i++) { g.globalAlpha = .15 + al() * .6; g.beginPath(); g.arc(46 + al() * 658, 148 + al() * 336, .8 + al() * 2.4, 0, 7); g.fill(); }
  g.globalAlpha = .75; g.strokeStyle = mezcla(d.color, '#ffffff', .35); g.lineWidth = 3;
  const puntas = 3 + Math.floor(al() * 6), salto = puntas > 4 ? 2 : 1, giro = al() * 6.28;
  for (const r of [R, R - 26, 92]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  g.beginPath(); for (let i = 0; i < puntas; i++) { const a = giro + i * 6.28318 / puntas, b = giro + (i + salto) * 6.28318 / puntas; g.moveTo(x + (R - 26) * Math.cos(a), y + (R - 26) * Math.sin(a)); g.lineTo(x + (R - 26) * Math.cos(b), y + (R - 26) * Math.sin(b)); } g.stroke();
  g.font = `700 20px ${TEXTO}`; g.fillStyle = g.strokeStyle; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 24; i++) { g.save(); g.translate(x, y); g.rotate(giro + i * 6.28318 / 24); g.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'[Math.floor(al() * 24)], 0, -R + 13); g.restore(); }
  g.globalAlpha = 1; g.textBaseline = 'alphabetic';
  if (d.cara) { const k = Math.max(658 / d.cara.naturalWidth, 336 / d.cara.naturalHeight), a = d.cara.naturalWidth * k, b = d.cara.naturalHeight * k; g.globalAlpha = .35; g.drawImage(d.cara, x - a / 2, 148 + (336 - b) * .25, a, b); g.globalAlpha = 1; g.save(); caja2(g, x - 164, 152, 328, 328, 14); g.clip(); g.drawImage(d.cara, x - 164, 152, 328, 328); g.restore(); }
  else if (d.pintura) { const l = g.createRadialGradient(x, y, 20, x, y, 178); l.addColorStop(0, mezcla(d.color, '#ffffff', .75)); l.addColorStop(.45, d.color + 'aa'); l.addColorStop(1, d.color + '00'); g.fillStyle = l; g.fillRect(x - 180, y - 166, 360, 332); g.shadowColor = '#000a'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.drawImage(d.pintura, x - 154, y - 154, 308, 308); g.shadowBlur = g.shadowOffsetY = 0; }
  else { g.fillStyle = mezcla(d.color, '#101010', .35); g.beginPath(); g.arc(x, y, 88, 0, 7); g.fill(); g.shadowColor = d.color; g.shadowBlur = 34; trazo(g, d.icono, x, y, 124, '#fff'); g.shadowBlur = 0; }
  g.restore();
  g.strokeStyle = mezcla(d.color, '#ffffff', .7); g.lineWidth = 3; caja2(g, 46, 148, 658, 336, 12); g.stroke();
  // tipo y datos
  g.fillStyle = mezcla(d.color, '#101010', .62); caja2(g, 46, 498, 658, 48, 9); g.fill();
  const tp = encaja(g, d.tipo, 630, 40, 800, 29, 18); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(tp.xs[0], 62, 522 + tp.n * .33);
  let b = 560;
  for (const [k, v] of d.datos) { g.textAlign = 'left'; g.font = `800 25px ${TEXTO}`; g.fillStyle = mezcla(d.color, '#ffffff', .5); g.fillText(k, 62, b + 24); const p = 62 + g.measureText(k + '  ').width, z = encaja(g, v, 688 - p, 32, 500, 25, 17); g.fillStyle = '#eee'; g.fillText(z.xs[0] + (z.xs.length < parte(g, v, 688 - p).length ? '…' : ''), p, b + 24); b += 33; }
  // lo que hace
  b += 8; g.fillStyle = '#f1ece0'; caja2(g, 46, b, 658, 962 - b, 12); g.fill();
  const todo = d.texto + (d.mas ? '\n' + d.mas : ''), z = encaja(g, todo, 616, 962 - b - 28, 500, 42, 17);
  if (z.xs.length < parte(g, todo, 616).length) z.xs[z.xs.length - 1] = z.xs.at(-1).replace(/[\s.,;:]*(\s\S*)?$/, '') + '…';
  g.fillStyle = '#1c1812'; z.xs.forEach((q, i) => g.fillText(q, 67, b + 14 + z.n * .95 + i * z.paso));
  g.font = `500 21px ${TEXTO}`; g.fillStyle = '#c9c9c9'; g.textAlign = 'center'; g.fillText(d.pie, 375, 1000, 650);
  return c;
}
async function cartaHechizo(k, suyo) {
  await letras();
  const s = S.t.hechizos.find(y => y.k === k), x = Object.fromEntries((await pide('hechizo', { k })).map(([t, v]) => [t || 'tipo', v])), [color, icono] = ESCUELAS[s.e] || ['#8ab4f8', 'hechizos'];
  return pintaCarta({ t: k, tipo: x.tipo, color, icono: dibujoDe(DE_HECHIZO, [k, s.t], icono), gema: String(s.n || '•'), datos: [['Tiempo', x.Tiempo], ['Alcance', x.Alcance], ['Dura', x.Dura]].filter(y => y[1]), texto: suyo || x['Qué hace'] || s.t, mas: suyo ? '' : x['Más potente'], pie: s.fan ? (x.Origen || '★ No oficial').replace(/, traducido.*/, '') : 'SRD 5.2.1, CC BY 4.0 · Resumido' });
}
const TIPO_OBJ = { arma: 'Arma', armadura: 'Armadura', escudo: 'Escudo', consumible: 'Se gasta al usarlo', objeto: 'Objeto' };
async function cartaObjeto(o) { // { nombre, texto, tipo, rareza, sintonia, magico, mio }
  await letras();
  await pinturasListas;
  const r = o.rareza || '', suya = pinturaDe(o.nombre), pintura = suya && await imagen(suya, 288).catch(() => null), icono = dibujoDe(DE_OBJETO, [o.nombre], { arma: 'espada', armadura: 'escudo', escudo: 'escudo', consumible: 'pocion' }[o.tipo] || 'objetos');
  return pintaCarta({ t: o.nombre, tipo: [TIPO_OBJ[o.tipo] || 'Objeto', r && r[0].toUpperCase() + r.slice(1)].filter(Boolean).join(' · '), color: RAREZAS[r] || (o.magico ? '#a985f2' : RAREZAS['']), icono, pintura, datos: o.sintonia ? [['Sintonía', 'hay que sintonizarlo']] : [], texto: o.texto || 'Un objeto corriente.', pie: o.pie || 'Forjados en la Taberna' });
}

// La de un enemigo: su cara y lo justo para llevarlo en la mesa
async function cartaCriatura(f) {
  await letras();
  const n = parseInt(f.vd) || 0, color = ['#6fae5a', '#4f94f5', '#a76bf0', '#e0533f'][n < 2 ? 0 : n < 6 ? 1 : n < 12 ? 2 : 3], cara = await imagen(caraEnemigo(f.n, f.que), 640).catch(() => null);
  return pintaCarta({ t: f.n, tipo: f.que || 'Criatura', color, icono: 'espada', cara, gema: String(f.vd), datos: [['Armadura', String(f.ca)], ['Vida', String(f.pg)], ['Se mueve', f.vel]].filter(y => y[1]), texto: [...f.ataques, f.t].filter(Boolean).join('\n'), pie: f.de === 'básica' ? 'SRD 5.1, CC BY 4.0 · Desafío ' + f.vd : 'Desafío ' + f.vd });
}
function dorso() {
  const [c, g] = lienzo(750, 1050), l = g.createRadialGradient(375, 525, 40, 375, 525, 640);
  l.addColorStop(0, '#3a4a78'); l.addColorStop(1, '#10131f'); g.fillStyle = '#0b0b0b'; caja2(g, 0, 0, 750, 1050, 38); g.fill(); g.fillStyle = l; caja2(g, 30, 30, 690, 990, 22); g.fill();
  g.strokeStyle = '#c9a85a'; g.lineWidth = 5; caja2(g, 52, 52, 646, 946, 16); g.stroke(); g.lineWidth = 2; caja2(g, 66, 66, 618, 918, 12); g.stroke();
  g.save(); g.globalAlpha = .22; g.lineWidth = 2; for (let r = 190; r < 560; r += 46) { g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(375 + r * Math.sin(i * 1.0472) * .8, 525 - r * Math.cos(i * 1.0472)); g.stroke(); } g.restore();
  g.fillStyle = '#10131f'; g.beginPath(); g.arc(375, 525, 170, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); trazo(g, 'dados', 375, 525, 230, '#e8cf92', 1.1);
  for (const [x, y] of [[104, 104], [646, 104], [104, 946], [646, 946]]) trazo(g, 'subclases', x, y, 48, '#c9a85a', 1.4);
  return c;
}

// ------------------------------------------------------------ enseñar, guardar y mandar
const enBlob = (c, tipo = 'image/jpeg') => new Promise(si => c.toBlob(si, tipo, .92));
async function ensena(c, nombre, titulo, alt) {
  const b = await enBlob(c), u = URL.createObjectURL(b), f = new File([b], nombre + '.jpg', { type: 'image/jpeg' }), manda = window.Movil || navigator.canShare?.({ files: [f] });
  const e = capa(h`<img class="lamina-vista" src="${u}" alt="${alt}">`, { titulo, clase: 'chica', pie: h`${boton('lamina_guarda', 'bajar', 'Guardar', manda ? 'suave' : '')}${manda && boton('lamina_manda', 'llevar', 'Mandar')}` });
  e.lamina = f;
  e.alCerrar = () => setTimeout(() => URL.revokeObjectURL(u), 1000);
}
// Un PDF de hojas A4 con nueve cartas de tamaño normal (63 × 88 mm) en cada una, listo para recortar
// Con dorso va detrás de cada hoja otra con las espaldas, cambiadas de lado para que casen al imprimir por las dos caras
async function hojasDeCartas(cartas, conDorso) {
  const paginas = [], X = k => 83 + k * 496, Y = k => 130 + k * 693, espalda = conDorso && dorso();
  const hoja = (xs, donde) => {
    const [c, g] = lienzo(1654, 2339);
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1654, 2339);
    g.strokeStyle = '#777'; g.lineWidth = 2; g.beginPath(); // por dónde cortar
    for (let k = 0; k < 4; k++) { const x = X(k) - 1, y = Y(k) - 1; g.moveTo(x, 90); g.lineTo(x, 122); g.moveTo(x, Y(3) + 6); g.lineTo(x, Y(3) + 38); g.moveTo(40, y); g.lineTo(74, y); g.moveTo(X(3) + 6, y); g.lineTo(X(3) + 40, y); }
    g.stroke();
    xs.forEach((x, k) => g.drawImage(x, X(donde(k % 3)), Y(Math.floor(k / 3)), 494, 691));
    return c;
  };
  for (let i = 0; i < cartas.length; i += 9) {
    const xs = cartas.slice(i, i + 9);
    paginas.push(await enBlob(hoja(xs, k => k)));
    if (espalda) paginas.push(await enBlob(hoja(xs.map(() => espalda), k => 2 - k)));
  }
  return pdfDePaginas(paginas);
}
// Un PDF en el que cada página A4 es una imagen: lienzos o JPG
async function pdfDePaginas(xs) {
  const paginas = [];
  for (const x of xs) paginas.push(new Uint8Array(await (x instanceof Blob ? x : await enBlob(x)).arrayBuffer()));
  const trozos = [], pos = [], en = new TextEncoder();
  let largo = 0;
  const pon = x => { const b = typeof x === 'string' ? en.encode(x) : x; trozos.push(b); largo += b.length; }, obj = (n, ...xs) => { pos[n] = largo; pon(`${n} 0 obj\n`); xs.forEach(pon); pon('\nendobj\n'); };
  pon('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, `<</Type/Pages/Count ${paginas.length}/Kids[${paginas.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  paginas.forEach((b, i) => {
    const n = 3 + i * 3, dibuja = 'q 595.28 0 0 841.89 0 0 cm /F Do Q';
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</F ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
    obj(n + 1, `<</Type/XObject/Subtype/Image/Width 1654/Height 2339/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`, b, '\nendstream');
    obj(n + 2, `<</Length ${dibuja.length}>>stream\n${dibuja}\nendstream`);
  });
  const x = largo;
  pon(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(trozos, { type: 'application/pdf' });
}
const esperando = async (t, f) => { const e = esperaCapa(t); try { await new Promise(si => setTimeout(si, 60)); return await f(e); } finally { cierra(e); } };

const A_LAMINAS = {
  async tarjeta() { const x = S.f; cierraTodo(); const c = await esperando('Pintando su tarjeta…', () => tarjetaHeroe(x)); await ensena(c, x.nombre, 'Su tarjeta', `Tarjeta de ${x.nombre}, ${x.clase} de nivel ${x.nivel}`); },
  async carta_hechizo(d) { const suyo = S.ruta[0] === 'h' && S.f?.f.conjuros_hoja?.[d.k], c = await cartaHechizo(d.k, suyo); await ensena(c, d.k, 'Su carta', 'Carta de ' + d.k); },
  async carta_objeto(d) {
    const o = d.id ? S.f.objetos.find(x => x.id === d.id) : d.m ? mioDe(d.m) : S.t.objetos.find(x => x.k === d.k);
    await ensena(await cartaObjeto(deObjeto(o, !d.id && !d.m)), o.nombre || o.k, 'Su carta', 'Carta de ' + (o.nombre || o.k));
  },
  async cartas_hechizos() {
    const x = S.f, g = S.magia, ks = S.t.hechizos.filter(s => g.como[s.k] === 1).map(s => s.k);
    if (!ks.length) throw new Error('Todavía no sabe magia.');
    eligeCartas(x.nombre + ', hechizos', [['Sus hechizos', ks.map(k => deHechizo(k, x.f.conjuros_hoja?.[k], true))]]);
  },
  cartas_objetos() { const x = S.f; if (!x.objetos.length) throw new Error('Todavía no lleva ningún objeto apuntado.'); eligeCartas(x.nombre + ', objetos', [['Lo que lleva', x.objetos.map(o => deCosa(o, false, true))]]); },
  cartas_libro() { const xs = S.libro; eligeCartas('hechizos', [['Hechizos', xs.map(s => deHechizo(s.k, '', xs.length <= 18))]]); },
  cartas_catalogo() { const xs = S.libro; eligeCartas('objetos', [['Objetos', xs.map(o => deCosa(o, !o.m, xs.length <= 18))]]); },
  async cartas_grupo() {
    const c = S.c;
    cierraTodo();
    const gs = await esperando('Mirando qué llevan…', async () => {
      const out = [];
      for (const i of c.gente_id) { const x = await pide('ficha', { ident: i }), g = await pide('magia', { ident: i }), ks = S.t.hechizos.filter(s => g.como[s.k] === 1).map(s => s.k); if (x.objetos.length) out.push([`${x.nombre}: objetos`, x.objetos.map(o => deCosa(o, false, true))]); if (ks.length) out.push([`${x.nombre}: hechizos`, ks.map(k => deHechizo(k, x.f.conjuros_hoja?.[k]))]); }
      const fs = (await pide('mesa_fichas', { ident: c.id })).filter(f => f.de === 'tuya' || f.de === 'campaña'), pelean = new Set((c.combate?.filas || []).map(f => f.f)), todas = [...fs, ...(await pide('mesa_fichas', { ident: c.id })).filter(f => pelean.has(f.n) && !fs.some(y => y.n === f.n))];
      if (todas.length) out.push(['Enemigos', todas.map(f => ({ t: f.n, s: `Desafío ${f.vd}`, si: pelean.has(f.n), hace: async () => cartaCriatura(await pide('mesa_ficha', { ident: c.id, nombre: f.n })) }))]);
      return out;
    });
    if (!gs.length) throw new Error('El grupo todavía no lleva objetos ni sabe hechizos.');
    eligeCartas(c.nombre, gs);
  },
  cartas_todas(d, b) { const e = b.closest('.capa'); $$('.elige-cartas label', e).forEach(l => { if (!l.hidden) $('input', l).checked = !!d.v; }); e.cuenta(); },
  async cartas_ok(d, b) {
    const e = b.closest('.capa'), xs = $$('[name=carta]:checked', e).map(i => e.xs[+i.value]), dorsos = $('[name=dorso]', e).checked;
    if (!xs.length) throw new Error('Marca al menos una carta.');
    if (xs.length > 180) throw new Error('Son demasiadas de una vez. Marca 180 como mucho.');
    cierra(e);
    await cartasEnPdf(e.nombre, xs.map(x => x.hace), dorsos);
  },
  async lamina_guarda(d, b) { const f = b.closest('.capa').lamina; await descarga(f.name, f); },
  async lamina_manda(d, b) {
    const f = b.closest('.capa').lamina;
    if (!window.Movil) return navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') throw new Error('No se ha podido mandar. Prueba a guardarla.'); });
    const u = await new Promise(async si => { window.guardado = si; const r = Movil.guarda(f.name, f.type, await b64(f)); if (r) si(r); });
    if (!u || u === '!') throw new Error('No se ha podido preparar la imagen.');
    if (!Movil.comparte(u, f.type)) throw new Error('No se ha podido mandar.');
  },
};
const deObjeto = (o, deReglas) => ({ nombre: o.nombre || o.k, texto: o.explica || o.texto || o.t, tipo: o.tipo, rareza: o.rareza ?? o.r, sintonia: o.pide_sint ?? o.s, magico: o.magico ?? o.mag, pie: deReglas ? 'SRD 5.2.1, CC BY 4.0 · Resumido' : '' });
const deHechizo = (k, suyo, si) => ({ t: k, s: (n => n ? 'Hechizo de nivel ' + n : 'Truco')(S.t.hechizos.find(s => s.k === k)?.n), si, hace: () => cartaHechizo(k, suyo) });
const deCosa = (o, deReglas, si) => ({ t: o.nombre || o.k, s: (o.rareza ?? o.r) || TIPO_OBJ[o.tipo] || 'Objeto', si, hace: () => cartaObjeto(deObjeto(o, deReglas)) });
// Qué cartas se imprimen. grupos: [[título, [{ t, s, si, hace }]]]
function eligeCartas(nombre, grupos) {
  const xs = grupos.flatMap(g => g[1]);
  let i = 0;
  const e = capa(h`<p>Salen nueve en cada hoja, del tamaño de una carta normal y con las marcas para cortar.</p>${xs.length > 12 && busca('bc', 'Buscar una carta')}<div class="fila">${boton('cartas_todas', 'ok', 'Marcar todas', 'suave chico', { v: 1 })}${boton('cartas_todas', 'cerrar', 'Ninguna', 'suave chico', { v: '' })}</div><div class="elige-cartas">${grupos.map(([t, ys]) => h`<section><h3>${t}</h3>${ys.map(y => h`<label class="marca" data-t="${normal(y.t + ' ' + y.s)}"><input type="checkbox" name="carta" value="${i++}" ${y.si && new Html('checked')}><span>${y.t} <small>${y.s}</small></span></label>`)}</section>`)}</div>${marca('dorso', 'Con dorso, para imprimir por las dos caras')}`, { titulo: 'Cartas para imprimir', clase: 'alta', pie: h`<span class="cuenta"></span>${boton('cartas_ok', 'pdf', 'Hacer el PDF')}` });
  Object.assign(e, { xs, nombre, cuenta() { const n = $$('[name=carta]:checked', e).length; $('.cuenta', e).textContent = n ? `${plural(n, 'carta', 'cartas')}, ${plural(Math.ceil(n / 9), 'hoja', 'hojas')}` : 'Marca las que quieras'; } });
  e.addEventListener('change', e.cuenta);
  const b = $('.busca', e);
  if (b) b.oninput = ev => { ev.stopPropagation(); const q = normal(b.value); $$('.elige-cartas label', e).forEach(l => { l.hidden = !l.dataset.t.includes(q); }); $$('.elige-cartas section', e).forEach(s => { s.hidden = !$('label:not([hidden])', s); }); };
  e.cuenta();
}
async function cartasEnPdf(nombre, xs, dorsos) {
  const b = await esperando('Pintando las cartas…', async e => { const ya = []; for (const f of xs) { ya.push(await f()); $('p', e).textContent = `Pintando las cartas: ${ya.length} de ${xs.length}`; } return hojasDeCartas(ya, dorsos); });
  await descarga(`Cartas de ${nombre}.pdf`, b);
}
