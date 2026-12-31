'use strict';
// Leer las letras de una foto o de una hoja escaneada. El lector es Tesseract y va dentro de la app: la foto no sale del aparato.
// Aquí se prepara la imagen y se enseña cómo va. De entender lo que pone se encarga el motor, en fotos.py.

// ------------------------------------------------------------ preparar la foto
const LADO_FOTO = 3300; // el lado largo: con menos no se distingue la letra pequeña de la hoja oficial
const ES_FOTO = /^(\/9j\/|iVBORw0KGgo|UklGR|R0lGOD|Qk[0-9])/; // así empiezan, en base 64, un JPG, un PNG, un WebP, un GIF y un BMP
const esFoto = f => /^image\/(?!svg)/.test(f.type) || /\.(jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i.test(f.name);
const deB64 = (b, type = '') => new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type });

// x es una foto, o una página escaneada de un PDF: { ancho, alto, fotos: [{ tipo, b64, m }] }, con m para poner cada foto en su sitio
async function aLienzo(x) {
  const hoja = x instanceof Blob ? { fotos: [{ b: x }] } : x;
  const is = await Promise.all(hoja.fotos.map(f => createImageBitmap(f.b || deB64(f.b64, f.tipo), { imageOrientation: 'from-image' }).catch(() => { throw new Error('No puedo abrir esta foto. Hazle una captura de pantalla y prueba con la captura.'); })));
  const an = hoja.ancho || is[0].width, al = hoja.alto || is[0].height, k = Math.min(LADO_FOTO / Math.max(an, al), Math.sqrt(11e6 / (an * al)), hoja.ancho ? 99 : 3);
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  c.width = Math.round(an * k);
  c.height = Math.round(al * k);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  is.forEach((i, n) => {
    const m = hoja.fotos[n].m;
    if (m) g.setTransform(...m.map(v => v * k));
    g.drawImage(i, 0, 0, ...(m ? [1, 1] : [c.width, c.height]));
    i.close();
  });
  return c;
}

// Cambia cada punto por el mayor (o el menor) de los que tiene a esa distancia o menos, primero a lo ancho y luego a lo alto
function extremos(p, w, al, r, f, nada) {
  const n = 2 * r + 1;
  for (const [largo, otros, paso, salto] of [[w, al, 1, w], [al, w, w, 1]]) {
    const v = new Uint8Array(largo + 2 * r).fill(nada), de = new Uint8Array(v.length), hacia = new Uint8Array(v.length);
    for (let o = 0; o < otros; o++) {
      const k0 = o * salto;
      for (let i = 0; i < largo; i++) v[i + r] = p[k0 + i * paso];
      for (let i = 0; i < v.length; i++) de[i] = i % n ? f(de[i - 1], v[i]) : v[i];
      for (let i = v.length - 1; i >= 0; i--) hacia[i] = i === v.length - 1 || i % n === n - 1 ? v[i] : f(hacia[i + 1], v[i]);
      for (let i = 0; i < largo; i++) p[k0 + i * paso] = f(hacia[i], de[i + n - 1]);
    }
  }
}
const TRAZO = 15; // la mitad de la mitad de lo más grueso que se toma por letra: 60 puntos

// En gris y sin sombras: cada punto se compara con el color del papel que tiene alrededor
function sinSombras(c) {
  const { width: w, height: al } = c, d = c.getContext('2d').getImageData(0, 0, w, al).data, g = new Uint8Array(w * al), todos = new Uint32Array(256);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) todos[g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8]++;
  let medio = 0;
  for (let suma = 0; (suma += todos[medio]) < g.length / 2;) medio++;
  if (medio < 100) for (let i = 0; i < g.length; i++) g[i] = 255 - g[i]; // letras claras sobre fondo oscuro: al revés
  // el papel es lo que queda al borrar todo lo oscuro más fino que TRAZO, así que una sombra de bordes marcados se sigue bien
  const cw = Math.ceil(w / 2), ch = Math.ceil(al / 2), papel = new Uint8Array(cw * ch);
  for (let y = 0, i = 0; y < al; y++) for (let x = 0; x < w; x++, i++) { const k = (y >> 1) * cw + (x >> 1); if (g[i] > papel[k]) papel[k] = g[i]; }
  extremos(papel, cw, ch, TRAZO, Math.max, 0);
  extremos(papel, cw, ch, TRAZO, Math.min, 255);
  const suave = new Float32Array(papel.length);
  for (let y = 0, k = 0; y < ch; y++) for (let x = 0; x < cw; x++, k++) { const i = x ? k - 1 : k, d = x < cw - 1 ? k + 1 : k, s = y ? cw : 0, b = y < ch - 1 ? cw : 0; suave[k] = Math.max(60, (papel[k] * 4 + papel[i] + papel[d] + papel[k - s] + papel[k + b]) / 8); }
  for (let y = 0, i = 0; y < al; y++) for (let x = 0; x < w; x++, i++) {
    const v = (g[i] / suave[(y >> 1) * cw + (x >> 1)] - .6) * 800; // del 60 % al 92 % de lo claro que es el papel: la letra gris de los títulos también cuenta como tinta
    g[i] = v < 0 ? 0 : v > 255 ? 255 : v;
  }
  return { g, w, al };
}
function voltea({ g, w, al }, vueltas) { // cuartos de vuelta, hacia la derecha
  if (!vueltas) return { g, w, al };
  const out = new Uint8Array(g.length), [W, A] = vueltas % 2 ? [al, w] : [w, al];
  for (let y = 0, i = 0; y < al; y++) for (let x = 0; x < w; x++, i++) out[vueltas === 1 ? x * W + al - 1 - y : vueltas === 2 ? g.length - 1 - i : (w - 1 - x) * W + y] = g[i];
  return { g: out, w: W, al: A };
}
function centro({ g, w, al }, W, A) {
  W = Math.min(w, W); A = Math.min(al, A);
  const out = new Uint8Array(W * A), x = (w - W) >> 1, y = (al - A) >> 1;
  for (let j = 0; j < A; j++) out.set(g.subarray((y + j) * w + x, (y + j) * w + x + W), j * W);
  return { g: out, w: W, al: A };
}

// Quita las rayas que miden al menos eso de largo, sin borrar lo que las cruza, que es de una letra
function sinRayas(g, W, A, largo) {
  const raya = new Uint8Array(g.length), negro = k => g[k] <= 160;
  for (let y = 0; y < A; y++) for (let x = 0; x < W; x++) {
    const de = x;
    while (x < W && negro(y * W + x)) x++;
    if (x - de >= largo) raya.fill(1, y * W + de, y * W + x);
  }
  for (let x = 0; x < W; x++) for (let y = 0; y < A; y++) {
    const de = y;
    while (y < A && raya[y * W + x]) y++;
    if (y === de || de > 1 && y < A - 1 && negro((de - 2) * W + x) && negro((y + 1) * W + x)) continue;
    for (let j = Math.max(0, de - 1); j <= Math.min(A - 1, y); j++) g[j * W + x] = 255;
  }
}
// Borra las motas que deja el marco: manchas pequeñas o descentradas (solo donde va un número) y todo lo gris que no roza una letra
function sinMotas(g, W, A, numero) {
  const visto = new Uint8Array(g.length), junto = new Uint8Array(g.length), vecinos = (k, r, di) => {
    const x = k % W, y = (k - x) / W;
    for (let j = Math.max(0, y - r); j <= Math.min(A - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(W - 1, x + r); i++) di(j * W + i);
  };
  for (let k = 0; k < g.length; k++) {
    if (visto[k] || g[k] > 110) continue;
    const mancha = [k];
    let alto = A, bajo = 0;
    visto[k] = 1;
    for (let n = 0; n < mancha.length; n++) {
      const y = Math.floor(mancha[n] / W);
      alto = Math.min(alto, y); bajo = Math.max(bajo, y);
      vecinos(mancha[n], 1, q => { if (!visto[q] && g[q] <= 110) { visto[q] = 1; mancha.push(q); } });
    }
    const medio = (alto + bajo) / 2 / A;
    if (mancha.length < (numero ? 20 : 4) || numero && (medio < .2 || medio > .8)) for (const q of mancha) g[q] = 255;
    else for (const q of mancha) vecinos(q, 2, p => { junto[p] = 1; });
  }
  for (let k = 0; k < g.length; k++) if (!junto[k]) g[k] = 255;
}
// Un recuadro de la foto, enderezado, sin rayas ni trozos de marco y con un margen blanco. null si no hay nada escrito
const MARGEN = 16, HOJA_ALTO = 3600; // lo que mediría de alto la hoja entera
function recuadro({ g, w, al }, [modo, x0, y0, x1, y1, x2, y2, x3, y3], altoHoja) {
  const largo = Math.hypot(x3 - x0, y3 - y0), A = 'ncv'.includes(modo) ? 48 : Math.max(24, Math.round(largo / altoHoja * HOJA_ALTO)), W = Math.max(8, Math.round(A * Math.hypot(x1 - x0, y1 - y0) / largo)), M = MARGEN, out = new Uint8Array(W * A);
  for (let j = 0, k = 0; j < A; j++) for (let i = 0; i < W; i++, k++) {
    const a = (i + .5) / W, b = (j + .5) / A, x = (1 - b) * ((1 - a) * x0 + a * x1) + b * ((1 - a) * x3 + a * x2), y = (1 - b) * ((1 - a) * y0 + a * y1) + b * ((1 - a) * y3 + a * y2), q = Math.floor(x), p = Math.floor(y);
    if (q < 0 || p < 0 || q > w - 2 || p > al - 2) { out[k] = 255; continue; }
    const s = x - q, t = y - p, n = p * w + q;
    out[k] = (g[n] * (1 - s) + g[n + 1] * s) * (1 - t) + (g[n + w] * (1 - s) + g[n + w + 1] * s) * t;
  }
  sinRayas(out, W, A, modo === 'b' || modo === 'l' ? 130 : W * .36);
  const pila = [];
  for (let i = 0; i < W; i++) pila.push(i, (A - 1) * W + i);
  for (let j = 0; j < A; j++) pila.push(j * W, j * W + W - 1);
  while (pila.length) { // lo que toca el borde es del marco
    const k = pila.pop();
    if (out[k] > 110) continue; // una raya gris no lleva hasta las letras que cruza
    out[k] = 255;
    const x = k % W;
    if (x) pila.push(k - 1);
    if (x < W - 1) pila.push(k + 1);
    if (k >= W) pila.push(k - W);
    if (k < W * (A - 1)) pila.push(k + W);
  }
  sinMotas(out, W, A, 'ncv'.includes(modo));
  let tinta = 0;
  for (const v of out) if (v < 110) tinta++;
  if (tinta < 25) return null;
  const con = new Uint8Array((W + 2 * M) * (A + 2 * M)).fill(255);
  for (let j = 0; j < A; j++) con.set(out.subarray(j * W, j * W + W), (j + M) * (W + 2 * M) + M);
  return { g: con, w: W + 2 * M, al: A + 2 * M, modo };
}

// ------------------------------------------------------------ el lector, que trabaja aparte
async function abreLector() {
  const trae = async n => { const r = await fetch(n); if (!r.ok) throw new Error('Falta el lector de letras. Actualiza la app.'); return r.blob(); };
  const [guion, nucleo, wasm, spa] = await Promise.all(['lector.js', 'lector/nucleo.js', 'lector/nucleo.wasm.bin', 'lector/spa.bin'].map(trae));
  const t = new Worker(window.Movil ? URL.createObjectURL(guion) : 'lector.js'), faltan = new Map();
  let n = 0;
  t.onerror = () => faltan.forEach(f => f.no(new Error('El lector de letras no funciona en este aparato. Actualiza el navegador o, en Android, «Android System WebView».')));
  t.onmessage = ({ data: d }) => {
    const f = faltan.get(d.id);
    if (d.parte !== undefined) return f?.di?.(d.parte);
    faltan.delete(d.id);
    if (d.fallo) { console.error(d.fallo); f?.no(new Error('El lector no ha podido con esta foto. Prueba con otra más nítida.')); } else f?.si(d);
  };
  const pideLe = (datos, di, pasa = []) => new Promise((si, no) => { faltan.set(++n, { si, no, di }); t.postMessage({ ...datos, id: n }, pasa); });
  const pgm = ({ g, w, al }) => { // una imagen gris de las más sencillas que hay
    const cabeza = new TextEncoder().encode(`P5\n${w} ${al}\n255\n`), img = new Uint8Array(cabeza.length + g.length);
    img.set(cabeza);
    img.set(g, cabeza.length);
    return img;
  };
  t.lee = (img, di) => pideLe({ img: pgm(img) }, di);
  t.trozos = (imgs, di) => pideLe({ trozos: imgs.map(i => [i.modo, pgm(i)]) }, di); // lo leído en cada recuadro
  const [w, s] = await Promise.all([wasm.arrayBuffer(), spa.arrayBuffer()]);
  await pideLe({ nucleo: window.Movil ? URL.createObjectURL(nucleo) : 'lector/nucleo.js', wasm: w, spa: s }, null, [w, s]);
  return t;
}
// Cuántas letras ha leído con seguridad, en palabras de verdad. Las que van de arriba abajo no cuentan: el lector también las entiende, pero la foto está de lado
const bienLeido = tsv => tsv.split('\n').reduce((a, f) => { const d = f.split('\t'); return a + (d[0] === '5' && +d[10] >= 60 && /\p{L}{3}/u.test(d[11]) && +d[8] > +d[9] ? d[11].length : 0); }, 0);
const todoLeido = tsv => tsv.split('\n').reduce((a, f) => { const d = f.split('\t'); return a + (d[0] === '5' ? d[11].trim().length : 0); }, 0);
async function leePagina(t, lienzo, di) {
  const media = p => di(p / 2);
  let img = sinSombras(lienzo), r = await t.lee(img, media);
  if (bienLeido(r.tsv) < Math.max(40, todoLeido(r.tsv) * .35)) { // casi nada: puede que esté tumbada o del revés
    const trozo = centro(img, 1500, 1500), notas = [bienLeido((await t.lee(trozo)).tsv)];
    for (const v of [1, 2, 3]) notas.push(bienLeido((await t.lee(voltea(trozo, v))).tsv));
    const v = notas.indexOf(Math.max(...notas));
    if (v && notas[v] > Math.max(15, notas[0] * 1.5)) { img = voltea(img, v); r = await t.lee(img, media); }
  }
  const pagina = { ancho: img.w, alto: img.al, tsv: r.tsv }, [huecos] = await pide('foto_huecos', { leido: [pagina] }), ks = Object.keys(huecos);
  if (ks.length) { // es la hoja oficial: recuadro a recuadro se lee mucho mejor
    const { hoja, ...cs } = huecos, cortes = Object.entries(cs).map(([k, c]) => [k, recuadro(img, c, hoja)]), llenos = cortes.filter(([, c]) => c);
    const { tsv } = await t.trozos(llenos.map(([, c]) => c), p => di(.5 + p / 2));
    pagina.trozos = Object.fromEntries(cortes.map(([k, c]) => [k, c && [c.w - 2 * MARGEN, c.al - 2 * MARGEN, MARGEN, tsv.shift()]]));
  }
  return pagina;
}

// ------------------------------------------------------------ mientras lee
const escoge = (titulo, texto, ops) => new Promise(si => { // la que se toca, o -1 si se cierra
  const e = capa(h`${texto && h`<p>${texto}</p>`}<div class="opciones">${ops.map(([i, t, s], n) => opcion('dicho', i, t, s, { n }))}</div>`, { titulo, clase: 'chica' });
  e.alCerrar = () => si(-1);
  $$('[data-a=dicho]', e).forEach(b => { b.onclick = ev => { ev.stopPropagation(); e.alCerrar = null; cierra(e); si(+b.dataset.n); }; });
});
async function noDuermas() { // si se apaga la pantalla, el móvil lo deja a medias
  if (window.Movil?.despierto) { Movil.despierto(true); return () => Movil.despierto(false); }
  const x = await navigator.wakeLock?.request('screen').catch(() => null);
  return () => x?.release();
}
const MUCHAS = 12, SEGUNDOS = 30; // lo que tarda, más o menos, cada página en un móvil

// Lee fotos o páginas escaneadas y devuelve [{ ancho, alto, tsv }], o null si se cancela
async function leeFotos(xs) {
  if (xs.length > MUCHAS) {
    const n = await escoge(`Son ${xs.length} páginas escaneadas`, 'Hay que leerlas como fotos, una a una. Deja la app abierta mientras tanto.', [['fichero', `Las ${MUCHAS} primeras`, `Unos ${Math.ceil(MUCHAS * SEGUNDOS / 60)} minutos`], ['hechizos', 'Todas', `Unos ${Math.ceil(xs.length * SEGUNDOS / 60)} minutos. Puedes parar cuando quieras y usar lo leído`]]);
    if (n < 0) return null;
    if (!n) xs = xs.slice(0, MUCHAS);
  }
  const varias = xs.length > 1, out = [], e = capa(h`<div class="espera ojo"><div class="ojo-foto"></div><p>Abriendo el lector…</p><div class="barra"><i></i></div></div>`, { titulo: varias ? 'Leyendo las fotos' : 'Leyendo la foto', clase: 'chica quieta', pie: h`${varias && boton('ojo_vale', 'ok', 'Usar lo leído', 'suave')}${boton('ojo_para', '', 'Cancelar', 'suave')}` });
  const duerme = await noDuermas(), vale = $('[data-a=ojo_vale]', e);
  let t, fin = false;
  if (vale) vale.disabled = true;
  const lee1 = async () => {
    t = await abreLector();
    for (const [i, x] of xs.entries()) {
      if (fin) return;
      const c = await aLienzo(typeof x === 'function' ? await x() : x), mini = document.createElement('canvas'), k = 420 / Math.max(c.width, c.height);
      mini.width = c.width * k; mini.height = c.height * k;
      mini.getContext('2d').drawImage(c, 0, 0, mini.width, mini.height);
      $('.ojo-foto', e).replaceChildren(mini);
      $('p', e).textContent = varias ? `Página ${i + 1} de ${xs.length}` : 'Buscando las letras…';
      out.push(await leePagina(t, c, p => { $('.barra i', e).style.width = (i + p) / xs.length * 100 + '%'; }));
      if (vale) vale.disabled = false;
    }
  };
  try {
    const para = new Promise(si => { e.para = si; });
    if (await Promise.race([lee1(), para]) === 'nada') return null;
  } finally { fin = true; t?.terminate(); duerme(); cierra(e); }
  return out;
}

// Le pide algo al motor. Si lo que hay que leer son fotos, las lee antes. Devuelve [respuesta, lo que se le ha pasado], o [] si se cancela
async function pideLeyendo(que, datos, dice) {
  if (ES_FOTO.test(datos.b64 || '')) datos = { ...datos, fotos: [deB64(datos.b64, 'image/')] };
  if (datos.fotos) {
    const leido = await leeFotos(datos.fotos);
    if (!leido) return [];
    datos = { ...datos, leido };
    for (const k of ['fotos', 'b64', 'nombre']) delete datos[k];
  }
  const e = esperaCapa(dice);
  let r;
  try { r = await pide(que, datos); } finally { cierra(e); }
  if (r.escaneado) return pideLeyendo(que, { ...datos, fotos: Array.from({ length: r.escaneado }, (_, n) => () => pide('escaneo', { n })) }, dice);
  return [r, datos];
}
const A_OJO = {
  ojo_para(d, b) { b.closest('.capa').para('nada'); },
  ojo_vale(d, b) { b.closest('.capa').para(); },
  leido_corregir(d, b) { const t = b.closest('.capa').leido; cierraTodo(); capa(h`<p class="nota">Arregla lo que esté mal leído y pulsa «Analizar».</p>${area('texto', t, 16)}`, { titulo: 'Lo que he leído', clase: 'alta', pie: boton('importar_pegar_ok', 'ok', 'Analizar') }); },
};
