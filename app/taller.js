'use strict';
// El taller de mapas (se dibujan con el dedo) y las aventuras listas para jugar.
window.TALLER = K => {
  const { J, T, D, N, nuevoId, suceso } = K; let W = TABLEROS.W, H = TABLEROS.H; // lo que mide el mapa que se está dibujando
  // ------------------------------------------------------------ dibujar un mapa
  const PINCELES = [['.', 'Suelo', '#0000'], ['#', 'Muro', '#1c1a1f'], [':', 'Camino', '#c9a86a99'], ['a', 'Agua', ''], ['t', 'Árbol', '#2f6a35'], ['P', 'Puerta', '#9a5a24'], ['C', 'Cofre', '#e0a93a'], ['T', 'Trampa', '#d8402c'], ['M', 'Mesa', '#a87444'], ['L', 'Columna', '#c8c4ba'], ['H', 'Hoguera', '#ff8a2c'], ['E', 'Estatua', '#8a96a4'], ['h', 'Loma', '#9a8a4a'], ['j', 'Cima', '#c8b46a']];
  const SIGNO = { t: '♣', P: '▥', C: '◆', T: '!', M: 'M', L: '●', H: '▲', E: '♟', h: '1', j: '2' };
  const O = { g: null, tema: 'pradera', pincel: '#', ancho: 1, l: 22, atras: [], n: '', k: '' };
  const vacio1 = () => Array.from({ length: H }, () => Array(W).fill('.'));
  const guardaPaso = () => { O.atras.push(O.g.map(r => r.join('')).join('')); if (O.atras.length > 40) O.atras.shift(); };
  const deTexto = t => Array.from({ length: H }, (_, y) => [...t.slice(y * W, (y + 1) * W)]);
  function desdeEste() { // parte del mapa en el que estáis
    const p = TABLEROS.plano(J.s?.fondo); if (!p) return vacio1(); [W, H] = [p.cols, p.filas];
    const g = p.g.map(r => r.map(c => c === '=' ? ':' : c === 'c' ? '#' : c === 'o' ? '.' : c)), DE = { cofre: 'C', tesoro: 'C', mesa: 'M', columna: 'L', hoguera: 'H', estatua: 'E' };
    for (const [q, x, y] of p.cosas) if (DE[q] && g[y]?.[x]) g[y][x] = DE[q];
    p.h.forEach((r, y) => r.forEach((v, x) => { if (v && g[y][x] === '.') g[y][x] = v > 1 ? 'j' : 'h'; }));
    for (const c of p.puertas) for (const [x, y] of c) g[y][x] = 'P';
    return g;
  }
  function celda(c, x, y) {
    const l = O.l, q = O.g[y][x], [suelo, agua] = TABLEROS.colores(O.tema);
    c.fillStyle = suelo; c.fillRect(x * l, y * l, l, l);
    if (q !== '.') { c.fillStyle = q === 'a' ? agua : PINCELES.find(z => z[0] === q)[2]; if (q === '#' || q === ':' || q === 'a') c.fillRect(x * l, y * l, l, l); else { c.beginPath(); c.arc((x + .5) * l, (y + .5) * l, l * .42, 0, 7); c.fill(); } }
    if (SIGNO[q]) { c.fillStyle = '#fff'; c.font = `700 ${l * .55}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SIGNO[q], (x + .5) * l, (y + .55) * l); }
    c.strokeStyle = '#00000030'; c.lineWidth = 1; c.strokeRect(x * l + .5, y * l + .5, l, l);
  }
  function pintaTodo() { const e = $('#taller canvas'); if (!e) return; const r = Math.min(2, devicePixelRatio || 1, 5000 / (W * O.l)); e.width = W * O.l * r; e.height = H * O.l * r; e.style.width = W * O.l + 'px'; const c = e.getContext('2d'); c.scale(r, r); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) celda(c, x, y); O.c = c; }
  function pon(x, y, q = O.pincel) { if (x < 0 || y < 0 || x >= W || y >= H || O.g[y][x] === q) return; O.g[y][x] = q; celda(O.c, x, y); }
  const brocha = (x, y) => { const n = /[.#:athj]/.test(O.pincel) ? O.ancho : 1, m = Math.floor((n - 1) / 2); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) pon(x - m + a, y - m + b); };
  function linea([x0, y0], [x1, y1]) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) brocha(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)); }
  function abre(m) {
    cierraTodo(); $('#taller')?.remove(); [W, H] = m?.mide || [TABLEROS.W, TABLEROS.H];
    Object.assign(O, { k: m?.k || '', n: m?.n || '', tema: m?.tema || 'pradera', g: m?.g || vacio1(), atras: [], pincel: '#', ancho: 1 });
    const e = document.createElement('div'); e.id = 'taller';
    e.innerHTML = h`<header><button type="button" class="redondo" data-a="tl_sale" aria-label="Salir sin guardar">${ico('atras')}</button><input name="nombre" maxlength="40" value="${O.n}" placeholder="Nombre del mapa" aria-label="Nombre del mapa">${elige('tema', TABLEROS.TEMAS, O.tema)}<button type="button" class="redondo" data-a="tl_zoom" data-n="-5" aria-label="Alejar">−</button><button type="button" class="redondo" data-a="tl_zoom" data-n="5" aria-label="Acercar">+</button></header><div class="t-lienzo"><canvas></canvas></div>
      <footer><div class="t-pinceles">${[['mover', 'Mover'], ['sala', 'Sala'], ...PINCELES].map(([k, t, c]) => h`<button type="button" data-a="tl_pincel" data-k="${k}" aria-pressed="${k === O.pincel}"><i style="background:${c || (k === 'a' ? '#2f7fb0' : '#0000')}">${SIGNO[k] || { mover: '✋', sala: '▭' }[k] || ''}</i>${t}</button>`)}</div><div class="fila">${[1, 2, 3].map(n => boton('tl_ancho', '', `${n}×${n}`, 'suave chico', { n }))}${boton('tl_deshace', 'atras', 'Deshacer', 'suave chico')}${boton('tl_ver', 'buscar', 'Ver cómo queda', 'suave chico')}${boton('tl_guarda', 'ok', 'Guardar', 'chico')}</div></footer>`.t;
    document.body.append(e); O.l = innerWidth < 700 ? 22 : Math.max(16, Math.min(34, Math.floor((innerWidth - 24) / W))); pintaTodo(); toca(); marca1();
    $('[name=tema]', e).onchange = ev => { O.tema = ev.target.value; pintaTodo(); };
  }
  function marca1() { const l = $('.t-lienzo'); if (!l) return; l.classList.toggle('mueve', O.pincel === 'mover'); for (const b of $$('.t-pinceles button')) b.setAttribute('aria-pressed', b.dataset.k === O.pincel); for (const b of $$('#taller [data-a=tl_ancho]')) b.setAttribute('aria-pressed', +b.dataset.n === O.ancho); }
  function toca() {
    const c = $('#taller canvas'); let de = null, ult = null;
    const en = ev => { const r = c.getBoundingClientRect(); return [Math.floor((ev.clientX - r.left) / O.l), Math.floor((ev.clientY - r.top) / O.l)]; };
    c.onpointerdown = ev => { if (O.pincel === 'mover' || ev.button) return; ev.preventDefault(); c.setPointerCapture?.(ev.pointerId); guardaPaso(); de = ult = en(ev); if (O.pincel !== 'sala') brocha(...de); };
    c.onpointermove = ev => {
      if (!de) return; const a = en(ev); if (a.join() === ult.join()) return;
      if (O.pincel === 'sala') { pintaTodo(); const [x, y] = [Math.min(de[0], a[0]), Math.min(de[1], a[1])]; O.c.strokeStyle = '#ffd479'; O.c.lineWidth = 3; O.c.strokeRect(x * O.l, y * O.l, (Math.abs(a[0] - de[0]) + 1) * O.l, (Math.abs(a[1] - de[1]) + 1) * O.l); } else linea(ult, a);
      ult = a;
    };
    c.onpointerup = c.onpointercancel = () => {
      if (de && O.pincel === 'sala') { const [x0, x1] = [Math.min(de[0], ult[0]), Math.max(de[0], ult[0])], [y0, y1] = [Math.min(de[1], ult[1]), Math.max(de[1], ult[1])]; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (O.g[y]?.[x]) O.g[y][x] = x === x0 || x === x1 || y === y0 || y === y1 ? '#' : '.'; pintaTodo(); }
      de = null;
    };
  }
  const trampasDe = () => { const xs = []; O.g.forEach((r, y) => r.forEach((q, x) => { if (q === 'T') xs.push({ xy: [x, y], t: (x * 7 + y * 3) % 6 }); })); return xs.slice(0, 40); };
  // las trampas no van en el dibujo, que lo reciben los jugadores: van aparte
  const clave = n => TABLEROS.cifra(n, O.tema, O.g.map(r => r.map(q => q === 'T' ? '.' : q).join('')).join(''));
  function revisa() { const id = clave($('#taller [name=nombre]').value.trim() || 'Mi mapa'), p = TABLEROS.plano(id); if (!p?.entrada || p.zona.size < 30) throw new Error('Deja más sitio para andar: hace falta un hueco grande y unido.'); return id; }
  const mapa1 = k => T().mapas[k];
  const lista = () => h`<div class="fila">${boton('tl_nuevo', 'crear', 'Dibujar un mapa')}${TABLEROS.hay(J.s?.fondo) && boton('tl_desde', 'editar', 'Partir de este', 'suave')}</div>${Object.keys(T().mapas).length > 0 ? h`<div class="j-mapas">${Object.entries(T().mapas).map(([k, y]) => h`<div class="j-escena"><button type="button" data-a="pt_fondo" data-v="${y.id}" class="${J.s?.fondo === y.id && 'aqui'}"><span data-mapa="${y.id}"></span><b>${y.n}${J.s?.fondo === y.id ? ' · Estáis aquí' : ''}</b></button><div class="fila">${boton('tl_edita', 'editar', 'Cambiar', 'suave chico', { k })}${boton('tl_borra', 'borrar', 'Borrar', 'suave chico', { k })}</div></div>`)}</div>` : h`<p class="nota">Todavía no has hecho ninguno. Se dibujan con el dedo: muros, puertas, agua, cofres y trampas.</p>`}`;

  // ------------------------------------------------------------ aventuras listas
  async function monta(c, camp, av) { // deja sus escenas en la partida y sus misiones en el diario
    const { f, M1 } = D(), fichas = {};
    for (const [i, s] of av.escenas.entries()) {
      const p = TABLEROS.plano(s.m), zona = [...p.zona].map(q => [q % p.cols, Math.floor(q / p.cols)]).filter(q => !(q.join() in p.techo)), usa = new Set([p.entrada.join()]), ancho = { n: 1 }, y = { n: `${i + 1}. ${s.n}`, fondo: s.m, cols: p.cols, filas: p.filas, niebla: !!s.niebla, fs: [], oc: [], pers: {}, tr: [], tiendas: {}, lee: s.lee, guia: s.guia, av: av.n };
      const sitio = (x, y1) => { const suyos = z => Array.from({ length: ancho.n ** 2 }, (_, i) => [z[0] + i % ancho.n, z[1] + Math.floor(i / ancho.n)]), cabe = z => suyos(z).every(([a, b]) => p.zona.has(b * p.cols + a) && !usa.has(`${a},${b}`)); let q; for (; !q; ancho.n--) { q = zona.filter(cabe).sort((a, b) => Math.hypot(a[0] - x, a[1] - y1) - Math.hypot(b[0] - x, b[1] - y1))[0]; if (q) break; } suyos(q).forEach(z => usa.add(z.join())); return q; }; // las criaturas grandes necesitan más sitio
      for (const [n, base, k, cuantos, d, mas = {}] of s.g) {
        const x = fichas[base] ||= await pide('mesa_ficha', { ident: camp, nombre: base });
        for (let j = 1; j <= cuantos; j++) {
          ancho.n = K.talla({ id: 1, n, f: base, q: String(x.que || '').slice(0, 60) });
          const q = { id: nuevoId(), t: 'n', n: cuantos > 1 ? `${n} ${j}` : n, f: base, q: String(x.que || '').slice(0, 60), k, v: 1, xy: sitio(Math.round(d * (p.cols - 1)) + (j % 2 ? 0 : 2), Math.round(p.filas / 2) - 1 + (j - (cuantos + 1) / 2) * 3) }, v = mas.v || 1;
          y.pers[q.id] = { pg: x.pg * v, max: x.pg * v, ca: x.ca, vel: x.vel, at: x.ataques, ini: x.car?.find(z => z[0] === 'DES')?.[3] || 0 };
          if (mas.jefe) { q.jefe = 1; y.pers[q.id].jefe = { v, fases: true, ayuda: mas.jefe, van: 1 }; y.jefe = { id: q.id, lema: mas.lema }; }
          if (mas.tienda) y.tiendas[q.id] = N.surtido(mas.tienda);
          (mas.oculta ? y.oc : y.fs).push(q);
        }
      }
      ancho.n = 1; for (let j = 0; j < (s.tr || 0); j++) y.tr.push({ xy: sitio(p.cols * (.3 + j * .13), (4 + j * 5 % 14) * p.filas / 22), t: (i + j * 2) % 6 });
      await f.setDoc(M1(c, 'vivo', `escena-${av.k}${i + 1}`), { j: JSON.stringify(y) });
    }
    for (const t of av.misiones) await pide('diario_poner', { ident: camp, que: 'misiones', d: { t, est: 'a' } });
  }
  // ------------------------------------------------------------ las escenas de una campaña propia
  const M2 = { c: null, fichas: [], xs: [] };
  async function propone() {
    const x = D().mesa(T().ver), ca = x && campana(x.camp); if (!ca) throw new Error('Esta partida no tiene una campaña en este aparato.');
    M2.c = await pide('campana', { ident: ca.id }); M2.fichas = await pide('mesa_fichas', { ident: ca.id }); M2.xs = MONTADOR.propone(M2.c, M2.fichas, T().heroes.length);
  }
  const apunta2 = e => { const lim = t => t.trim(); M2.xs = M2.xs.map((y, i) => ({ ...y, n: lim(lee(e, 'n' + i)) || y.n, m: lee(e, 'm' + i), lee: lim(lee(e, 'l' + i)).slice(0, 190), g: MONTADOR.cambia(y, lee(e, 'e' + i), M2.fichas, +M2.c.nivel || 1) })); };
  function ventana() {
    const ops = TABLEROS.LISTA.flatMap(([g, xs]) => xs.map(([k, t]) => [k, `${g} · ${t}`]));
    const e = capa(h`<p>Lo he sacado de los lugares, la gente y los enemigos de «${M2.c.nombre}». Cambia lo que quieras: al guardarlo, cada escena lleva su mapa, sus fichas y su combate.</p>${M2.xs.map((y, i) => h`<section class="panel es-una"><div class="es-mapa"><span data-mapa="${y.m}"></span></div><div>${campo(`Escena ${i + 1}`, entrada('n' + i, y.n, 'maxlength="50"'))}${campo('Mapa', elige('m' + i, ops, y.m))}${campo('Enemigos', entrada('e' + i, MONTADOR.aTexto(y.g), 'maxlength="200" placeholder="Goblin x3, Ogro"'), y.g.some(g => g[2] !== 'enemigo') ? `También están: ${y.g.filter(g => g[2] !== 'enemigo').map(g => g[0]).join(', ')}.` : 'Separados por comas.')}${campo('Lo que lees en voz alta', area('l' + i, y.lee, 3))}<div class="fila">${M2.xs.length > 1 && boton('es_quita', 'borrar', 'Quitar esta', 'suave chico', { i })}</div></div></section>`)}${M2.xs.length < 8 && boton('es_otra', 'crear', 'Añadir una escena', 'suave')}`, { titulo: 'Mapas y combates de tu campaña', clase: 'alta j-ancha', pie: h`${boton('es_rehace', 'azar', 'Otra propuesta', 'suave')}${boton('es_guarda', 'ok', 'Guardar las escenas')}` });
    K.minis(); e.addEventListener('change', ev => { if (/^m\d/.test(ev.target.name)) { const s = $('[data-mapa]', ev.target.closest('.es-una')); const n = document.createElement('span'); n.dataset.mapa = ev.target.value; s.replaceWith(n); K.minis(); } });
  }
  const A = {
    async es_abre() { cierraTodo(); await propone(); ventana(); },
    async es_rehace() { cierraTodo(); await propone(); ventana(); },
    es_quita(d, b) { apunta2(b.closest('.capa')); M2.xs.splice(+d.i, 1); cierraTodo(); ventana(); },
    es_otra(d, b) { apunta2(b.closest('.capa')); const y = MONTADOR.propone({ ...M2.c, lugares: ['A', 'B', 'C', 'D'] }, M2.fichas, T().heroes.length)[1]; M2.xs.splice(M2.xs.length - 1, 0, { ...y, n: 'Otra escena' }); cierraTodo(); ventana(); },
    async es_guarda(d, b) {
      const e = b.closest('.capa'), c = T().ver, viejas = Object.keys(T().escenas).filter(k => /^mia\d+$/.test(k)); apunta2(e);
      if (viejas.length && !await pregunta('¿Cambiar las de antes?', `Ya hay ${plural(viejas.length, 'escena', 'escenas')} de tu campaña. Estas las sustituyen. Las que hayas guardado tú no se tocan.`, 'Cambiarlas')) return;
      b.disabled = true; const { f, M1 } = D(); for (const k of viejas) await f.deleteDoc(M1(c, 'vivo', 'escena-' + k));
      await monta(c, M2.c.id, { k: 'mia', n: M2.c.nombre, escenas: M2.xs, misiones: [] }); cierraTodo();
      capa(h`<p>${plural(M2.xs.length, 'escena lista', 'escenas listas')}. Están en el tablero, en «Más», «Mis escenas».</p><p class="nota">Arriba, en la barra del tablero, verás si cada combate es fácil o peligroso para tu grupo.</p>`, { titulo: 'Hecho', clase: 'chica', pie: h`${boton('cerrar', '', 'Luego', 'suave')}${boton('es_empieza', 'espada', 'Abrir la primera')}` });
    },
    async es_empieza() { cierraTodo(); if (!J.abierta) { if (['juego', 'prepara'].includes(J.s?.fase)) await K.acciones().pt_vuelve(); else await K.acciones().pt_prepara(); } for (let i = 0; i < 20 && !T().escenas.mia1; i++) await new Promise(s => setTimeout(s, 150)); K.acciones().pt_escena_abre({ k: 'mia1' }); },
    tl_nuevo() { cierraTodo(); capa(h`<div class="opciones">${TABLEROS.TAMANOS.map(([k, n, w, h1, para]) => opcion('tl_nuevo_ok', 'campanas', `${n.slice(0, -1)}: ${w} × ${h1} cuadros`, para, { t: k }))}</div>`, { titulo: '¿De qué tamaño?', clase: 'chica' }); },
    tl_nuevo_ok(d) { abre({ mide: TABLEROS.TAMANOS.find(y => y[0] === d.t).slice(2, 4) }); }, tl_desde() { abre({ g: desdeEste(), mide: [W, H], tema: TABLEROS.temaDe(J.s.fondo), n: (TABLEROS.plano(J.s.fondo).n + ' (mío)').slice(0, 40) }); },
    tl_edita(d) { const y = mapa1(d.k), d1 = TABLEROS.descifra(y.id); [W, H] = d1.mide; const g = deTexto(d1.g); for (const t of y.tr) g[t.xy[1]][t.xy[0]] = 'T'; abre({ k: d.k, n: y.n, tema: d1.tema, g, mide: d1.mide }); },
    async tl_borra(d) { if (!await pregunta('¿Borrar el mapa?', mapa1(d.k).n + '.', 'Borrar', true)) return; const { f, M1 } = D(); await f.deleteDoc(M1(J.c, 'vivo', 'mapa-' + d.k)); delete T().mapas[d.k]; K.lugares(); },
    async tl_sale() { if (O.atras.length && !await pregunta('¿Salir sin guardar?', 'Se pierde lo que has dibujado.', 'Salir', true)) return; $('#taller')?.remove(); },
    tl_pincel(d) { O.pincel = d.k; marca1(); }, tl_ancho(d) { O.ancho = +d.n; marca1(); },
    tl_zoom(d) { O.l = Math.max(9, Math.min(48, O.l + +d.n)); pintaTodo(); },
    tl_deshace() { const t = O.atras.pop(); if (t) { O.g = deTexto(t); pintaTodo(); } },
    tl_ver() { const e = capa(h`<div class="t-previa"></div>`, { titulo: 'Así queda', clase: 'alta j-ancha' }), c = TABLEROS.dibuja(revisa(), .4); $('.t-previa', e).append(c); },
    async tl_guarda() {
      const id = revisa(), n = $('#taller [name=nombre]').value.trim() || 'Mi mapa', k = O.k || nuevoId(), { f, M1 } = D();
      if (!O.k && Object.keys(T().mapas).length >= 20) throw new Error('Ya hay 20 mapas. Borra alguno antes.');
      const y = { n, id, tr: trampasDe() }; await f.setDoc(M1(J.c, 'vivo', 'mapa-' + k), { j: JSON.stringify(y) }); T().mapas[k] = y;
      $('#taller').remove(); K.lugares(TABLEROS.LISTA.length); aviso('Mapa guardado. Tócalo para ir.');
    },
    av_lista() { cierraTodo(); capa(h`<p>Mapas, enemigos, personajes, misiones y lo que leer en voz alta, todo montado. Tú solo la diriges.</p><div class="j-aventuras">${AVENTURAS.map(a => h`<button type="button" data-a="av_mira" data-k="${a.k}"><span data-mapa="${a.escenas.at(-1).m}"></span><b>${a.n}</b><em>Nivel ${a.nivel} · ${a.horas}</em><small>${a.lema}.</small></button>`)}</div>`, { titulo: 'Aventuras listas', clase: 'alta j-ancha' }); K.minis(); },
    av_mira(d) { const a = AVENTURAS.find(y => y.k === d.k), x = S.ruta[0] === 'z' && D().mesa(T().ver), aqui = x && D().dirijo(x) && campana(x.camp); cierraTodo(); capa(h`<p>${a.que}</p><ul class="puntos">${a.escenas.map(s => h`<li>${s.n}</li>`)}</ul><p class="nota">Pensada para tres a cinco héroes de nivel ${a.nivel}. Los números de los enemigos se pueden cambiar.</p>`, { titulo: a.n, pie: h`${aqui && boton('av_monta', 'llevar', 'Meterla en esta partida', 'suave', { k: a.k, aqui: 1 })}${boton('av_monta', 'espada', 'Empezar una partida nueva', '', { k: a.k })}` }); },
    async av_monta(d, b) {
      const a = AVENTURAS.find(y => y.k === d.k); let c, camp;
      if (b) b.disabled = true;
      if (d.aqui) { c = T().ver; camp = D().mesa(c).camp; } else {
        camp = (await pide('campana_guardar', { d: { nombre: a.n, descripcion: a.que, nivel: a.nivel, temas: a.temas, lugares: a.lugares, gente: a.gente, enemigos: [...new Set(a.escenas.flatMap(s => s.g.filter(g => g[2] === 'enemigo').map(g => g[0])))] }, dentro: [] })).id;
        await refresca(); await K.crea(camp); c = location.hash.slice(3);
      }
      await monta(c, camp, a); cierraTodo();
      aviso(`«${a.n}» está lista. En el tablero, toca «Mis escenas» y abre la primera.`);
    },
    async av_lee(d) { const y = T().escenas[d.k]; cierraTodo(); await suceso('@habla *', '', y.lee); },
    async av_jefe(d) { const y = T().escenas[d.k]; cierraTodo(); await suceso('@jefe', y.jefe.lema, { a: y.jefe.id }); },
  };
  // al abrir una escena de una aventura, quien dirige lee su guía
  function guion(k) { const y = T().escenas[k]; if (!y?.lee) return; capa(h`<blockquote class="j-lee">${y.lee}</blockquote><p>${y.guia}</p>`, { titulo: y.n, pie: h`${y.jefe && boton('av_jefe', 'master', 'Que aparezca el jefe', 'suave', { k })}${boton('av_lee', 'escribir', 'Leérselo a todos', '', { k })}` }); }
  return { A, lista, guion, trampas: id => JSON.parse(JSON.stringify(Object.values(T().mapas).find(y => y.id === id)?.tr || [])) };
};
