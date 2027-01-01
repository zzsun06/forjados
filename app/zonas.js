'use strict';
// Hechizos que dan a varios a la vez: dónde caen, a quién pillan y quién se libra.
window.ZONAS = K => {
  const { J, V, ficha1, todas, visible, datos, caido, suceso, entre, efecto, aplica, guarda, elemento } = K;
  const NUM = '(\\d+(?:,\\d+)?) m', cuadros = m => Math.max(1, Math.round(parseFloat(m.replace(',', '.')) / 1.5));
  function lee1(t, igual) { // del texto del hechizo a su forma, en cuadros
    if (!igual && !/salvación/.test(t)) return null;
    for (const [q, re] of [['cono', `cono de ${NUM}`], ['linea', `línea (?:recta )?de ${NUM}`], ['cubo', `cubos? (?:de [a-zé]+ )?de ${NUM}`], ['radio', `${NUM} de radio`], ['radio', `a ${NUM} de ti`]]) { const m = t.match(new RegExp(re, 'i')); if (m) return [q, entre(cuadros(m[1]), 1, 24)]; }
    return null;
  }
  function celdas([q, r], de, p) { // los cuadros a los que llega, sin atravesar muros
    const s = J.s, propio = q === 'cono' || q === 'linea', muro = q === 'muro', o = propio ? de : p, ve = TABLEROS.ve(s.fondo, s.cols, s.filas, o, muro ? r : r + 1, V.cerrada), xs = [], dx = p[0] - de[0], dy = p[1] - de[1], l = Math.hypot(dx, dy) || 1;
    if (propio && !dx && !dy) return xs;
    for (const k of ve) {
      const x = k % s.cols, y = Math.floor(k / s.cols), a = x - o[0], b = y - o[1], va = (a * dx + b * dy) / l, lado = Math.abs(a * dy - b * dx) / l;
      if (muro ? Math.abs((x - p[0]) * dx + (y - p[1]) * dy) / l <= .6 && Math.abs((x - p[0]) * dy - (y - p[1]) * dx) / l <= r / 2 : q === 'radio' ? Math.hypot(a, b) <= r + .3 : q === 'cubo' ? Math.max(Math.abs(a), Math.abs(b)) <= Math.max(0, (r - 1) / 2) : q === 'linea' ? va > 0 && va <= r + .3 && lado <= .6 : va > 0 && Math.hypot(a, b) <= r + .3 && lado <= va / 2 + .3) xs.push([x, y]);
    }
    return xs;
  }
  function pilla(z, de, p) { const xs = new Set(celdas(z, de, p).map(c => c.join())); if (z[0] === 'cubo') xs.delete(de.join()); /* la onda sale de quien la lanza y no le da */ return todas().filter(f => visible(f) && !caido(f) && K.celdasDe(f).some(c => xs.has(c.join()))); }
  const quien = m => ficha1(m.id)?.xy || [0, 0];
  const previa = m => m.p || m.ve ? celdas(m.z, quien(m), m.p || m.ve) : [], pillados = m => m.p || m.ve ? pilla(m.z, quien(m), m.p || m.ve) : [];
  function dice(m) {
    if (!m.p) return `Toca dónde cae ${m.n}${m.z[0] === 'cono' || m.z[0] === 'linea' ? ' o hacia dónde va' : ''}.`;
    const xs = pilla(m.z, quien(m), m.p); return xs.length ? `${m.n} pilla a ${xs.map(f => datos(f).n + (f.t === 'h' ? ' (¡del grupo!)' : '')).join(', ')}.` : `${m.n} no pilla a nadie ahí.`;
  }
  // en el aparato de quien dirige: tira las salvaciones, y él puede cambiar el resultado antes de aplicarlo
  function cumple(ev, d) {
    const a = ficha1(d.de), z = d.z; if (!a || !Array.isArray(d.p) || !Array.isArray(z) || !['cono', 'linea', 'cubo', 'radio', 'muro'].includes(z[0])) return;
    const z1 = [z[0], entre(+z[1] || 1, 1, 24)], p1 = d.p.map(Number), xs = pilla(z1, a.xy, p1); if (d.e) setTimeout(() => { if (!J.s) return; K.alMapa(d.e, celdas(z1, a.xy, p1), z[0] === 'radio' ? p1 : a.xy); guarda(); }, 900); /* el hechizo también toca el mapa */ if (!xs.length || K.efectos().benigno(ev.x, d.fx)) return;
    const tira = {}; for (const f of xs) { const n = 1 + Math.floor(Math.random() * 20) + (f.t === 'h' ? Math.max(0, +K.heroeDe(f.id)?.x.ini || 0) : +J.m.pers[f.id]?.ini || 0); tira[f.id] = [n, !!d.cd && n >= d.cd]; }
    J.porver.push({ n: Math.max(0, +d.n || 0), cd: +d.cd || 0, e: d.e, mitad: d.m, nombre: ev.x, quien: datos(a).n, de: d.de, xs: xs.map(f => f.id), tira, est: V.HECHIZO.find(y => y[0].test(ev.x))?.[1] }); K.luego();
  }
  function reparte(p) {
    const xs = p.xs.map(ficha1).filter(f => f && !caido(f)), ops = p.n ? [['1', 'Todo'], ['.5', 'La mitad'], ['0', 'Nada']] : [['1', 'Le afecta'], ['0', 'Se libra']];
    if (!xs.length) { J.porver = J.porver.filter(y => y !== p); return K.pinta1(); }
    const e = capa(h`<p><b>${p.quien}</b> lanza <b>${p.nombre}</b>${p.n > 0 && h`: ${p.n} de daño${p.e && ` de ${p.e}`}`}. He tirado las salvaciones${p.cd > 0 && ` contra ${p.cd}`}. Cambia lo que quieras.</p><div class="j-reparte">${xs.map(f => { const x = datos(f), [n, ok] = p.tira[f.id]; return h`<label>${foto(x.svg)}<span><b>${x.n}</b><small class="${ok ? 'salva' : 'falla'}">${n}: ${ok ? 'se salva' : 'no se salva'}</small></span>${elige('d-' + f.id, ops, !ok ? '1' : p.n && p.mitad ? '.5' : '0')}</label>`; })}</div>`, { titulo: 'A quién pilla', pie: h`${boton('cerrar', '', 'Luego', 'suave')}${boton('pt_zona_reparte', 'ok', 'Aplicar a todos')}` });
    e.p = p;
  }
  function anima(ev, d) {
    const a = ficha1(d.de); if (!a || !Array.isArray(d.p)) return;
    const c = K.color(d.e), xs = celdas([d.z[0], entre(+d.z[1] || 1, 1, 24)], a.xy, d.p.map(Number)), o = d.z[0] === 'radio' || d.z[0] === 'cubo' ? d.p : a.xy, p = K.medio(a), q = [(d.p[0] + .5) * J.l, (d.p[1] + .5) * J.l];
    if (/meteorit/i.test(ev.x) || d.fx === 'meteoros') setTimeout(() => K.efectos().meteoros(d.p.map(Number), entre(+d.z[1] || 4, 2, 9)), 500); K.magia1().nombre(p, ev.x, c); K.pon1('fx-runa', p, 1100, { '--c': c }); suena('cura'); if (d.z[0] === 'radio' && Math.hypot(q[0] - p[0], q[1] - p[1]) > J.l) K.pon1('fx-orbe', p, 660, { '--c': c })?.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${q[0] - p[0]}px, ${q[1] - p[1]}px)` }], { duration: 620, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => {
      const e = document.createElement('div'); e.className = 'fx-zona e-' + normal(d.e || 'magia'); e.style.setProperty('--c', c);
      e.innerHTML = xs.map(([x, y]) => `<i style="--x:${x};--y:${y};--d:${(Math.hypot(x - o[0], y - o[1]) * .05).toFixed(2)}s"></i>`).join('');
      K.magia1().huella(xs, c, d.e); $('.j-fx')?.append(e); setTimeout(() => e.remove(), 2300); K.chispas(d.z[0] === 'radio' || d.z[0] === 'cubo' ? q : p, c, 30); K.tiembla(true); K.magia(d.z[0] === 'radio' || d.z[0] === 'cubo' ? q : p, d.e, 1); xs.filter((_, i) => i % 4 === 0).forEach(([x, y], i) => setTimeout(() => K.magia2([(x + .5) * J.l, (y + .5) * J.l], d.e), 60 + i * 35));
    }, 650);
  }
  const A = {
    async pt_zona_ya() { const m = J.modo; if (m?.que !== 'zona' || !m.p) return; J.modo = null; K.pinta1(); await K.lanza(m); },
    pt_zona_reparte(d, b) { const e = b.closest('.capa'), p = e.p; J.porver = J.porver.filter(y => y !== p); for (const s of $$('select', e)) { const k = +s.value, id = s.name.slice(2), f = ficha1(id); if (!f) continue; if (!k) { efecto(id, '¡Se libra!', 'falla'); continue; } if (p.n) aplica(id, Math.floor(p.n * k), p.de); if (k === 1 && p.est && !caido(f)) V.pone(f, p.est, 5); } cierra(e); guarda(); if (J.porver.length) K.resuelve(); },
  };
  return { A, lee: lee1, previa, dice, cumple, reparte, anima, celdas, pillados };
};
