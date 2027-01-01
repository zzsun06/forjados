'use strict';
// La magia en el tablero: quién puede lanzar y qué, lo que hacen los hechizos que no son solo daño y cómo se ven.
// Los héroes usan los suyos y gastan espacios. A los demás los maneja quien dirige: eligen del libro entero, sin gastar.
// Ojo: este fichero se carga antes que piezas.js
window.MAGIA = K => {
  const { J, V, jefe, mio, ficha1, datos, heroeDe, caido, cabeEn, lejos, guarda, entre, medio, pon1, chispas, brota } = K;
  const LIBROS = [
    [/liche|necromante|nigromante/, 'Rayo de escarcha|Toque helado|Proyectil mágico|Bola de fuego|Relámpago|Marchitar|Dedo de la muerte|Círculo de muerte|Palabra de poder: matar|Inmovilizar monstruo|Escudo|Puerta dimensional'],
    [/sacerdote|acolito|clerig|druid|chaman|angel|exarca/, 'Llama sagrada|Saeta guía|Infligir heridas|Inmovilizar persona|Golpe flamígero|Espíritus guardianes|Curar heridas|Palabra de curación|Bendición|Santuario|Escudo de fe'],
    [/brujo|bruja|cultista|vampiro|demoni|diablo|arpia|sombra|fantasma/, 'Descarga sobrenatural|Toque helado|Susurros discordantes|Dormir|Terror|Toque vampírico|Inmovilizar persona|Nube apestosa|Invisibilidad|Paso brumoso'],
    [/./, 'Descarga de fuego|Rayo de escarcha|Proyectil mágico|Rayo abrasador|Manos ardientes|Bola de fuego|Relámpago|Cono de frío|Dormir|Telaraña|Escudo|Curar heridas|Invisibilidad|Paso brumoso'],
  ];
  // Hechizos que dejan algo puesto en quien los recibe. «invisib» solo al principio: «Ver invisibilidad» no vuelve invisible a nadie
  for (const y of V.HECHIZO) if (y[1] === 'invisible') y[0] = /^invisib/i;
  V.HECHIZO.push([/^(escudo|armadura de mago|santuario|piel (robliza|p.trea)|protecci.n|contorno borroso|desplazamiento$|imagen m.ltiple|caparaz.n|globo de|aura sagrada|resistencia)/i, 'en guardia'], [/^(hero.smo|auxilio|gu.a$|favor divino|acelerar|arma m.gica|potenciar|impacto certero|presciencia|se.al de esperanza)/i, 'inspirado'], [/^(sordera|rociada de color|explosi.n solar)/i, 'cegado'], [/^(mal de ojo|asesino fantasmal)/i, 'asustado'], [/^(palabra de poder: aturdir|patr.n hipn.tico|laberinto)/i, 'aturdido']);
  const estadoDe = n => V.HECHIZO.find(y => y[0].test(n))?.[1], VIAJA = /^(paso brumoso|puerta dimensional|teletransporte|paso arb.reo)/i, MALOS = ['envenenado', 'dormido', 'aturdido', 'asustado', 'apresado', 'cegado', 'en llamas', 'sangrando'];
  const viaja = n => VIAJA.test(n), puede = f => f.t === 'h' ? jefe() || mio(f.id) && (heroeDe(f.id)?.x.mag !== 0 || heroeDe(f.id)?.x.pod > 0) : jefe() && !f.masc, libre = f => f.t !== 'h' || !mio(f.id);
  function fuerza(f) { const n = f.t === 'h' ? 11 + Math.ceil((+heroeDe(f.id)?.x.nivel || 1) / 3) : 12 + Math.floor((+J.m?.pers[f.id]?.max || 10) / 30), cd = entre(n, 11, 20); return { cd, ataque: cd - 8 }; } // lo que cuesta librarse, según lo duro que sea
  // ------------------------------------------------------------ elegir
  const fila = y => h`<button type="button" class="hoja-libro e${y.n}" data-a="pt_lanza" data-k="${y.k}" data-libre="1"><b class="gema">${y.n || '•'}</b><span><b>${y.k}</b><small>${y.t}</small></span></button>`;
  function libro(f) {
    const t = normal(`${f.f || ''} ${f.n || ''}`), suyos = LIBROS.find(y => y[0].test(t))[1].split('|').map(k => S.t.hechizos.find(y => y.k === k)).filter(Boolean);
    const lista = b => { const q = normal(b.trim()), xs = q ? S.t.hechizos.filter(y => normal(`${y.k} ${y.t}`).includes(q)).sort((a, b) => normal(b.k).includes(q) - normal(a.k).includes(q) || a.n - b.n).slice(0, 30) : suyos; return xs.length ? h`<div class="tomo">${xs.map(fila)}</div>` : h`<p class="centrada">No hay ninguno así.</p>`; };
    const e = capa(h`${campo('Buscar en todos', entrada('busca', '', 'placeholder="Bola de fuego, curar, hielo…"'))}<div class="mg-lista">${lista('')}</div>`, { titulo: `Qué lanza ${datos(f).n}`, clase: 'alta' });
    $('[name=busca]', e).addEventListener('input', ev => { $('.mg-lista', e).innerHTML = val(lista(ev.target.value)); });
  }
  // ------------------------------------------------------------ lo que hacen, en el aparato de quien dirige
  function cumple(ev, d) {
    const a = ficha1(d.de), b = ficha1(d.a); if (!a || caido(a)) return;
    if (Array.isArray(d.p) && viaja(ev.x)) { const p = d.p.map(Number); if (p.every(Number.isInteger) && cabeEn(a, p) && !J.s.fs.some(y => y !== a && !y.fuera && lejos(y, { ...a, xy: p }) < 1)) a.xy = p; }
    if (b && /^(restablecimiento|curar$|levantar maldici.n)/i.test(ev.x)) for (const e of MALOS) if (V.tiene(b, e)) V.pone(b, e, 0);
  }
  // ------------------------------------------------------------ cómo se ven, en todos los aparatos
  const nombre = (p, t, c) => pon1('fx-nombre', [p[0], p[1] - J.l * .75], 1900, { '--c': c }).textContent = t;
  function estilo(x, d) {
    const n = normal(x), e = estadoDe(x);
    if (TARDA[d.v]) return d.v; if (viaja(x)) return 'salto'; if (d.k === 'cura') return 'columna'; if (['en guardia', 'inspirado', 'bendecido', 'invisible'].includes(e)) return 'burbuja';
    if (/proyectil magico|rayo abrasador|meteoritos/.test(n)) return 'dardos'; if (d.e === 'radiante' || /llama sagrada|golpe flamigero|rayo de luna/.test(n)) return 'columna';
    if (/^rayo|^descarga|desintegrar|^saeta/.test(n)) return 'haz'; if (d.e === 'necrótico' || /palabra de poder|dedo de la muerte|maldicion|maleficio/.test(n)) return 'garra'; return '';
  }
  const TARDA = { salto: 500, columna: 450, burbuja: 300, dardos: 900, haz: 380, garra: 450 };
  async function lanza(tipo, p, q, c, e, cura) { // devuelve cuando el hechizo llega
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), espera = ms => new Promise(s => setTimeout(s, ms));
    if (tipo === 'dardos') { for (let i = 0; i < 3; i++) { const lado = (i - 1) * J.l * 1.3, o = pon1('fx-orbe chico', p, 760, { '--c': c, '--g': Math.atan2(dy, dx) + 'rad' }, '<i></i><i></i>'); o?.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx / 2 - dy / (l || 1) * lado}px, ${dy / 2 + dx / (l || 1) * lado}px)`, offset: .5 }, { transform: `translate(${dx}px, ${dy}px)` }], { duration: 560, delay: i * 150, easing: 'ease-in', fill: 'both' }); setTimeout(() => { if (J.abierta) brota(e, q, .5); }, 560 + i * 150); } return espera(TARDA.dardos); }
    if (tipo === 'haz' && l > 4) { pon1('fx-haz', p, 620, { '--c': c, '--g': Math.atan2(dy, dx) + 'rad', '--n': l + 'px' }); return espera(TARDA.haz); }
    if (tipo === 'columna') { pon1('fx-columna', q, 1300, { '--c': c }); if (cura) brota('cura', q, 1.4); return espera(TARDA.columna); }
    if (tipo === 'burbuja') { pon1('fx-burbuja', q, 1700, { '--c': c }); return espera(TARDA.burbuja); }
    if (tipo === 'garra') { pon1('fx-garra', q, 1100, { '--c': c }, '<i></i><i></i><i></i>'); return espera(TARDA.garra); }
    if (tipo === 'salto') { for (const [o, ms] of [[p, 0], [q, 350]]) setTimeout(() => { if (J.abierta) { pon1('fx-portal', o, 1000, { '--c': c }); chispas(o, c, 16); } }, ms); return espera(TARDA.salto); }
  }
  function huella(xs, c, e) { // lo que queda un rato en el suelo después de un hechizo de zona
    const q = document.createElement('div'); q.className = 'fx-huella e-' + normal(e || 'magia'); q.style.setProperty('--c', c); q.innerHTML = xs.map(([x, y]) => `<i style="--x:${x};--y:${y}"></i>`).join(''); $('.j-fx')?.append(q); setTimeout(() => q.remove(), 7000); K.volumen().abre(xs, 3200);
  }
  // ------------------------------------------------------------ toda la información antes de lanzar
  function tope(y) { const t = String(y?.al || ''); if (/lanzador/i.test(t)) return 0; if (/toque/i.test(t)) return 1; const m = t.match(/([\d,]+) (km|m)\b/); return m ? m[2] === 'km' ? 200 : Math.max(1, Math.round(parseFloat(m[1].replace(',', '.')) / 1.5)) : null; } // en cuadros
  const deQuien = m => m?.id && ficha1(m.id), propio = m => m?.z && ['cono', 'linea'].includes(m.z[0]);
  function rango(m) { if (!m || !m.h && m.que !== 'ataque') return null; if (propio(m)) return m.z[1]; if (m.h) { const r = tope(m.h); return r === 0 ? m.z ? m.z[1] : null : r; } return m.k === 'golpe' ? 1 : null; }
  function aro(m) { const f = deQuien(m), r = rango(m); return f && r != null && r < 60 ? `<b class="aro" style="--x:${f.xy[0]};--y:${f.xy[1]};--r:${r}"></b>` : ''; }
  function info(m) {
    if (!m?.h) return ''; const y = m.h, r = tope(y), fo = m.z && { radio: 'Radio', cubo: 'Cubo de', cono: 'Cono de', linea: 'Línea de', muro: 'Muro de' }[m.z[0]], da = (y.t.match(/\d+d\d+(?: ?\+ ?\d+)?/) || [])[0], cd = +(y.t.match(/CD (\d+)/) || [])[1] || (/salvación/.test(y.t) && (m.libre ? fuerza(deQuien(m) || {}).cd : J.fichas[m.id]?.f.magia?.cd)), de = K.efectos().dejaDe(y.k), c = de && K.efectos().CLASES[de[1]];
    return [r == null ? y.al : r === 0 ? 'Sale de quien lo lanza' : `Alcance ${y.al}`, fo && `${fo} ${K.metros(m.z[1])}`, da && `${da}${y.t.match(/de (fuego|frío|relámpago|trueno|ácido|veneno|fuerza)|necrótico|radiante|psíquico/)?.[0].replace(/^(?!de)/, ' ').replace(/^de/, ' de') || ''}`, cd && `Se libra con ${cd}`, y.c && 'Concentración', c && K.efectos().que({ k: de[1], ...de[2] })].filter(Boolean).join(' · ');
  }
  function llega(m, xy) { // ¿llega hasta ahí? Quien dirige puede saltárselo
    const f = deQuien(m), r = m.h ? tope(m.h) : null; if (!f || r == null || propio(m) || r === 0 && !m.z) return true; const n = lejos(f, { id: 1, t: 'h', xy }), max = r === 0 ? 1 : r; if (n <= max) return true;
    if (jefe()) { aviso(`Está a ${K.metros(n)} y llega a ${K.metros(max)}. Como diriges, te dejo.`); return true; } aviso(`Está a ${K.metros(n)}. ${m.n} llega hasta ${K.metros(max)}.`); return false;
  }
  const dos = y => y.fx === 'portal' || /^(portal$|c.rculo de teletransportaci)/i.test(y.k), punto = y => !!K.efectos().dejaDe(y.k) || !!y.fx || /^(disipar|campo antimagia|taumaturgia|estallido|hacer a|prestidigitaci|elementalismo|mano de mago|boca m)/i.test(y.k);
  // los poderes que se inventa la gente, como si fueran hechizos
  const poderes = x => (x?.poderes || []).filter(p => !/siempre/i.test(p.datos?.tiempo || '')).map(p => ({ k: p.nombre, n: 0, pod: 1, linea: p.linea, t: `${String(p.linea || '').split(': ').slice(1).join(': ')}. ${p.texto || ''}`, al: p.datos?.alcance || '18 m', fx: p.datos?.efecto || '', v: p.datos?.anima || '' }));
  // ------------------------------------------------------------ contrahechizo: unos segundos para responder a lo que lanza un rival
  const sabe = id => J.fichas[id]?.f.conjuros_lista?.includes('Contrahechizo'), rival = f => J.s.fs.filter(y => y.t === 'h' && !caido(y) && (f.k === 'enemigo') && lejos(y, f) <= 12 && heroeDe(y.id)?.x.mag !== 0);
  let ult = null; const espera = () => ult && rival(ficha1(ult.de) || {}).length ? 5200 : 2100;
  function reaccion(que, d, ev) { if (que !== '@magia' && que !== '@zona') return; const f = ficha1(d.de); if (!f) return; ult = { de: d.de, t: Date.now() }; if (f.k !== 'enemigo') return; for (const y of rival(f)) if (mio(y.id)) { const va = () => { if (!sabe(y.id) || V.quieto(y) || !J.abierta) return; $('.j-contra')?.remove(); const b = document.createElement('button'); b.type = 'button'; b.className = 'j-contra bt'; b.dataset.a = 'mg_contra'; b.dataset.i = y.id; b.dataset.de = d.de; b.textContent = `¡Contrahechizo a ${ev.x}!`; $('#juego').append(b); setTimeout(() => b.remove(), 4300); }; J.fichas[y.id] ? va() : pide('ficha', { ident: y.id }).then(x => { J.fichas[y.id] = x; va(); }).catch(() => {}); } }
  function contra(que, d, ev, suya) {
    if (que !== '@contra') return false; const a = ficha1(d.i), b = ficha1(d.de); if (!a || !b || !suya(d.i) || caido(a)) return true; const n = entre(+ev.n || 0, 0, 40), p = J.porver.filter(y => y.de === d.de).at(-1), z = K.efectos().zonas().filter(y => y.de === d.de).at(-1);
    if (n < 11) { K.efectos().dice(`${datos(a).n} intenta anular el hechizo de ${datos(b).n}, pero no le da tiempo.`); return true; } if (p) J.porver = J.porver.filter(y => y !== p); if (z && z.t >= 8) K.efectos().quita([z.id]); K.efectos().dice(p || z ? `¡Contrahechizo! ${datos(a).n} deshace la magia de ${datos(b).n}.` : `${datos(a).n} lanza un contrahechizo, pero tarde.`); guarda(); return true;
  }
  // ------------------------------------------------------------ los enemigos que juegan solos también lanzan
  async function solo(f, r) {
    const t = normal(`${f.f || ''} ${f.n || ''}`), l = LIBROS.slice(0, 3).find(y => y[0].test(t)) || (/\bmag[oa]\b|hechicer|arcan|dragon|genio|aldari/.test(t) ? LIBROS[3] : null); if (!l || Math.random() > .55 || K.efectos().clase(f, 'silencio')) return false;
    const pg = J.m.pers[f.id] || {}, n = lejos(f, r), xs = l[1].split('|').map(k => S.t.hechizos.find(y => y.k === k)).filter(y => y && /\d+d\d+/.test(y.t) && !/recupera/i.test(y.t) && y.n <= Math.max(1, Math.ceil((pg.max || 10) / 18)) && (tope(y) || 6) >= n); const y = pg.pg < pg.max / 2 && /cura/i.test(l[1]) && Math.random() < .4 ? S.t.hechizos.find(q => q.k === 'Curar heridas') : xs[Math.floor(Math.random() * xs.length)]; if (!y) return false;
    const cura = /recupera/i.test(y.t), z = cura ? null : K.zona(y.t), m = { id: f.id, n: y.k, h: y, libre: 1, ...(z && { z, p: r.xy }) }; await K.lanza(m, cura ? f.id : r.id).catch(e => console.error(e)); return true;
  }
  const A = { async mg_contra(d, b) { b.remove(); const x = J.fichas[d.i], hay = (x?.f.magia?.espacios || []).map((n, i) => n - (x.estado.espacios[i + 1] || 0)), i = hay.findIndex((n, j) => j >= 2 && n > 0); if (i < 0) return aviso('No le quedan espacios de nivel 3.'); await pide('partida', { ident: d.i, que: 'espacio', i: i + 1, n: (x.estado.espacios[i + 1] || 0) + 1 }); delete J.fichas[d.i]; await K.suceso('@contra', 'Contrahechizo', { i: d.i, de: d.de }, tirar('1d20+5').total); } };
  return { A, aro, info, llega, dos, punto, poderes, espera, reaccion, contra, solo, puede, libre, libro, fuerza, viaja, estadoDe, cumple, nombre, estilo, lanza, huella, TARDA };
};
