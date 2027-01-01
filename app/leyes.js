'use strict';
// Las reglas de la mesa en el tablero: caer, las tiradas de muerte y volver a la vida; la acción, la adicional y la reacción de cada
// turno; las tiradas de habilidad, sueltas o pedidas por quien dirige; y los secretos del mapa, que salen con una buena percepción.
// f.mu = [aciertos, fallos] de quien ha caído, f.muerto = 1 si ya no respira, f.est1 = 1 si está estable. Ojo: se carga antes que piezas.js
window.REGLAS = K => {
  const { J, V, jefe, mio, lleva, ficha1, datos, heroeDe, todas, visible, caido, lejos, aplica, guarda, suceso, nuevoId, entre, accion, medio, pon1, chispas, suTurno } = K;
  const nom = f => datos(f).n, dice = t => K.dice(t), d1 = n => 1 + Math.floor(Math.random() * n);
  // ------------------------------------------------------------ morir y volver
  const alSuelo = f => f?.t === 'h' && datos(f).pg <= 0;
  function muerte(f, n) { // una tirada de muerte. n: el dado, tal cual
    if (!alSuelo(f) || f.muerto || f.est1) return; f.mu = [...(f.mu || [0, 0])]; f.muR = J.s.turno?.ronda || Date.now();
    if (n === 20) { delete f.mu; aplica(f.id, -1); dice(`¡Un 20! ${nom(f)} abre los ojos y vuelve a la pelea.`); return; }
    f.mu[n >= 10 ? 0 : 1] += n === 1 ? 2 : 1;
    if (f.mu[1] >= 3) { f.muerto = 1; suceso('@rmuere', nom(f), { a: f.id }); dice(`${nom(f)} ha muerto. Todavía se le puede revivir.`); } else if (f.mu[0] >= 3) { f.est1 = 1; dice(`${nom(f)} aguanta: está estable, pero sigue sin conocimiento.`); } else dice(`${nom(f)} ${n >= 10 ? 'se aferra a la vida' : 'se apaga un poco más'}: ${f.mu[0]} de 3 a favor, ${f.mu[1]} de 3 en contra.`);
  }
  function revive(f, todo, quien) { // héroe, aliado o enemigo
    if (!f) return; const x = datos(f); delete f.mu; delete f.muerto; delete f.est1; delete f.lo; f.est = {}; const n = todo ? Math.max(1, x.max) : 1;
    if (f.t === 'h') { if (x.pg <= 0) aplica(f.id, -n); } else { const p = J.m.pers[f.id]; if (!p) return; p.pg = Math.min(p.max, n); f.v = Math.max(.05, p.pg / p.max); f.fuera = false; if (f.masc) f.masc.pg = p.pg; K.alTurno(f.id); }
    suceso('@revive', nom(f), { a: f.id }); dice(`${quien ? `${quien} trae de vuelta a ${nom(f)}.` : `${nom(f)} vuelve a la vida.`}`);
  }
  // antes de aplicar daño o cura. Devuelve false si no tiene efecto
  function antes(f, n) {
    if (f?.t !== 'h' || datos(f).pg > 0) return true; if (n < 0 && f.muerto) { dice(`${nom(f)} ya no respira. Hace falta un hechizo que reviva.`); return false; }
    if (n < 0) { delete f.mu; delete f.est1; return true; } if (!f.muerto) { delete f.est1; f.mu = [...(f.mu || [0, 0])]; f.mu[1]++; if (f.mu[1] >= 3) { f.muerto = 1; suceso('@rmuere', nom(f), { a: f.id }); dice(`El golpe remata a ${nom(f)}.`); } else dice(`Golpean a ${nom(f)} en el suelo: un fallo más.`); } return true;
  }
  const VUELVE = /^(revivir|alzar a los muertos|resurrecci|reencarnar|deseo)/i;
  function hechizo(n, d, a) { // lo que hacen los hechizos de vida y muerte
    const b = ficha1(d.a); if (!b) return; if (VUELVE.test(n) || d.fx === 'revive') { if (caido(b)) revive(b, !/^(revivir|alzar)/i.test(n), nom(a)); else dice(`${nom(b)} está vivo: no hace falta.`); } if (/^piedad con los moribundos/i.test(n) && alSuelo(b) && !b.muerto) { b.est1 = 1; dice(`${nom(a)} estabiliza a ${nom(b)}.`); }
  }
  function ronda() { for (const f of J.s.fs) if (alSuelo(f) && !f.muerto && !f.est1 && f.muR !== (J.s.turno?.ronda || 0) - 1 && J.s.turno && f.muR !== J.s.turno.ronda) muerte(f, d1(20)); } // quien no ha tirado en su ronda, tira solo
  // ------------------------------------------------------------ lo que se gasta cada turno
  const QUE = { a: ['Acción', '●'], b: ['Adicional', '▲'], r: ['Reacción', '◆'] }, gasto = f => { const t = J.s.turno; return t?.acc?.[f.id]?.r0 === t?.ronda ? t.acc[f.id] : {}; };
  function gasta(f, k, n) { const t = J.s.turno; if (!t || !f || f.t !== 'h' && !f.amo) return; const g = { ...gasto(f), r0: t.ronda }; if (k === 'a' && n === 'ataque') { g.at = (g.at || 0) + 1; if (g.a === 'otra') g.b = 1; else g.a = 'ataque'; } else g[k] = k === 'a' ? 'otra' : 1; t.acc = { ...t.acc, [f.id]: g }; }
  async function deja(f, k, n) { // antes de gastar: avisa si ya no le queda, pero no lo impide, que hay rasgos que dan más
    const t = J.s.turno; if (!t || !f || f.t !== 'h' || jefe() && !mio(f.id)) return true; const g = gasto(f), x = +heroeDe(f.id)?.x.nivel || 1; if (k === 'a' && n === 'ataque' && g.a === 'ataque' && g.at < (x >= 5 ? 2 : 1)) return true; if (!g[k]) return true;
    return pregunta(`¿Otra ${QUE[k][0].toLowerCase()}?`, `Este turno ya ha gastado su ${QUE[k][0].toLowerCase()}. Sigue solo si tiene algo que le da más.`, 'Hacerlo');
  }
  const tipo = y => /adicional/i.test(y?.tm || '') ? 'b' : /reacci/i.test(y?.tm || '') ? 'r' : 'a';
  const fichas = f => J.s.turno && f.t === 'h' && !caido(f) ? h`<div class="rg-acc">${Object.entries(QUE).map(([k, [t, s]]) => h`<span class="${gasto(f)[k] && 'ya'}" title="${t}">${s} ${t}</span>`)}</div>` : '';
  // ------------------------------------------------------------ tiradas de habilidad
  const CUAL = ['Percepción', 'Investigación', 'Sigilo', 'Atletismo', 'Acrobacias', 'Persuasión', 'Engaño', 'Intimidación', 'Perspicacia', 'Supervivencia', 'Conocimiento arcano', 'Historia', 'Naturaleza', 'Religión', 'Medicina', 'Juego de manos', 'Trato con animales', 'Interpretación'];
  async function valor(f, n) { if (f.t !== 'h' || !mio(f.id)) return f.t === 'h' ? 2 + Math.ceil((+heroeDe(f.id)?.x.nivel || 1) / 4) : +J.m?.pers[f.id]?.ini || 1; const x = J.fichas[f.id] ||= await pide('ficha', { ident: f.id }); return x.f.hab_valor?.[n] ?? x.f.mods?.[n] ?? 0; }
  async function tira(f, n, cd) { const v = await valor(f, n), r = tirar('1d20' + (v < 0 ? v : '+' + v)); await suceso('@prueba', n, { i: f.id, d: r.xs[0], ...(cd && { cd }) }, r.total); return r.total; }
  function cumple(que, d, ev, suya) {
    if (que === '@muerte') { const f = ficha1(d.i); if (f && suya(d.i)) { muerte(f, entre(+ev.n || 1, 1, 20)); guarda(); } return true; }
    if (que === '@prueba') { const f = ficha1(d.i); if (!f || !suya(d.i) || caido(f)) return true; const n = entre(+ev.n || 0, 0, 45); if (d.cd) dice(`${nom(f)}: ${ev.x} ${n} contra ${d.cd}. ${n >= d.cd ? '¡Lo consigue!' : 'No lo consigue.'}`); if (/^(percepci|investigaci)/i.test(ev.x)) percibe(f, n); else if (/^sigilo/i.test(ev.x) && n >= 12) { V.pone(f, 'invisible', 3); dice(`${nom(f)} se pierde entre las sombras.`); } guarda(); return true; }
    if (que === '@sitio') { const f = ficha1(d.i); if (f && suya(d.i) && !caido(f)) { sitio(f, +d.k); guarda(); } return true; }
    if (que === '@secreto') { const f = ficha1(d.i); if (f && suya(d.i) && !caido(f)) { usa(f, d.k); guarda(); } return true; }
    return ['@rmuere', '@revive', '@pide'].includes(que);
  }
  // ------------------------------------------------------------ secretos: los mismos en todos los aparatos, y nadie los ve hasta que los descubren
  const TIPOS = {
    alijo: ['Un hueco tapado', '✦', 'Detrás de una piedra suelta hay un hueco con algo dentro.'], doble: ['Una losa que suena hueca', '▣', 'Debajo hay un escondite de contrabandista.'], nota: ['Una nota escondida', '✉', ''], tumba1: ['Una tumba sin nombre', '✝', 'Solo hay una fecha y una flor fresca.'],
    hierro: ['Un trozo de hierro enorme', '⚔', 'Más alto que tú y con empuñadura. Cuesta creer que alguien lo blandiera con un solo brazo. Pesa como un caballo.'], brasas: ['Una hoguera con una espada clavada', '🔥', 'La hoja está retorcida y las brasas no se apagan nunca. Te sientas un momento y todo duele menos.'], aro: ['Un anillo liso y frío', '◯', 'Pesa más de lo que debería. Al mirarlo, te parece que él también te mira.'],
    marca: ['Una marca grabada en la piedra', '☽', 'Un trazo torcido que parece un hueso. De noche, dicen, sangra. Mejor no quedarse a comprobarlo.'], risueno: ['Una armadura sentada que se ríe', '☺', 'Está sola junto a un rescoldo. Levanta el pulgar, te da ánimos y vuelve a quedarse quieta.'], puertecilla: ['Una puerta redonda y pequeña', '◍', 'Pintada de verde, en mitad de una loma. Huele a pan y a té. Alguien ha dejado la mesa puesta.'], amigo: ['Unas letras en la pared', '✧', 'Brillan con la luna y piden una palabra amable. Al decirla, algo se abre con un clic.'], campana1: ['Una campana rota', '♜', 'Si la tocas, no suena aquí: suena muy abajo.'], estatua1: ['Una estatua que señala al suelo', '♟', 'Justo donde señala, la tierra está removida.'],
  };
  const NOTAS = ['«No bebáis del tercer barril.»', '«La llave, donde siempre. El perro, suelto.»', '«Si lees esto, yo no pude salir. Ve por la izquierda.»', '«Debo una vida. Pagadla por mí.»', '«Nos vemos cuando se ponga la segunda luna.»', '«El alcalde miente.»', '«Aquí enterré lo que no debí encontrar.»'], listas = {};
  function secretos(id) { // [clase, x, y, dificultad]
    if (listas[id]) return listas[id]; const p = TABLEROS.plano(id); if (!p) return []; const al = semilla('lo escondido en ' + id), z = [...p.zona0].filter(k => { const x = k % p.cols, y = Math.floor(k / p.cols); return Math.hypot(x - p.entrada?.[0], y - p.entrada?.[1]) > 5; }), xs = [], n = Math.max(3, Math.round(z.length / 190)), ks = Object.keys(TIPOS); if (!z.length) return [];
    for (let i = 0; i < 60 && xs.length < n; i++) { const k = z[Math.floor(al() * z.length)], x = k % p.cols, y = Math.floor(k / p.cols), c = al() < .5 ? ['alijo', 'doble', 'nota', 'tumba1'][Math.floor(al() * 4)] : ks[4 + Math.floor(al() * (ks.length - 4))]; if (xs.some(q => Math.hypot(q[1] - x, q[2] - y) < 6 || q[0] === c)) continue; xs.push([c, x, y, 11 + Math.floor(al() * 8)]); } return listas[id] = xs;
  }
  const hallados = () => J.s.cosas?.$e || {}, apunta = (k, v) => { J.s.cosas = { ...J.s.cosas, $e: { ...hallados(), [k]: v } }; };
  function percibe(f, n) {
    const xs = secretos(J.s.fondo).map((s, i) => [s, i]).filter(([s, i]) => !hallados()[i] && lejos(f, { xy: [s[1], s[2]] }) <= 8 && n >= s[3]), tr = (J.m.trampas || []).filter(t => lejos(f, { xy: t.xy }) <= 6 && n >= 11).map(t => t.xy), ya = J.s.cosas?.$t || [], nt = tr.filter(t => !ya.some(c => c.join() === t.join())), oc = (J.m.ocultas || []).filter(o => lejos(f, o) <= 8 && n >= 14);
    for (const [, i] of xs) apunta(i, 1); if (nt.length) J.s.cosas = { ...J.s.cosas, $t: [...ya, ...nt].slice(-40) }; for (const o of oc) { J.m.ocultas = J.m.ocultas.filter(y => y !== o); J.s.fs.push(o); K.alTurno(o.id); }
    const q = [xs.length && (xs.length > 1 ? `${xs.length} cosas escondidas` : 'algo escondido'), nt.length && (nt.length > 1 ? `${nt.length} trampas` : 'una trampa'), oc.length && `a ${oc.map(o => o.n).join(' y ')}, al acecho`].filter(Boolean); dice(q.length ? `${nom(f)} descubre ${q.join(', ')}.` : `${nom(f)} presta atención, pero no nota nada raro.`);
  }
  function usa(f, k) { // tocar un secreto ya descubierto
    const s = secretos(J.s.fondo)[k]; if (!s || hallados()[k] !== 1 || lejos(f, { xy: [s[1], s[2]] }) > 1) return; apunta(k, 2); const da = (que, c = 1) => { if (f.t === 'h') J.s.buzon = [...J.s.buzon, { id: nuevoId(), para: f.id, que: 'da', o: que, c }].slice(-80); }, c = s[0];
    if (['alijo', 'doble', 'amigo', 'estatua1', 'puertecilla'].includes(c)) suceso('@botin', V.daBotin(f, c !== 'alijo'), { p: [s[1], s[2]], a: f.id }); if (c === 'hierro') { da('Hierro descomunal'); dice(`${nom(f)} se lleva el hierro a rastras.`); } if (c === 'aro') { da('Anillo liso y frío'); V.pone(f, 'invisible', 5); dice(`${nom(f)} se pone el anillo y desaparece. Algo, muy lejos, vuelve la cabeza.`); }
    if (c === 'brasas' || c === 'risueno') { for (const h1 of todas().filter(y => (y.t === 'h' || y.k === 'amigo') && !caido(y) && lejos(y, f) <= 3)) { aplica(h1.id, -(c === 'brasas' ? 12 : 4)); if (c === 'risueno') V.pone(h1, 'inspirado', 3); } } if (c === 'marca') V.pone(f, 'asustado', 2); if (c === 'campana1') for (const y of todas()) if (y.k === 'enemigo' && !caido(y)) V.pone(y, 'distraído', 2);
    dice(`${nom(f)} encuentra: ${TIPOS[c][0].toLowerCase()}.`);
  }
  const ENCARGOS = ['Alguien roba las gallinas de noche. No parece un zorro.', 'El molino se para solo cada luna llena.', 'Falta un niño. Le gustaba jugar cerca del pozo.', 'Han visto luces en las ruinas.', 'El puente cruje y nadie quiere mirar debajo.', 'Una tumba ha amanecido abierta. Desde dentro.', 'Hace días que no llega la caravana.'];
  function sitio(f, k) { // lo que ofrece cada casa del pueblo, una vez por visita
    const c = TABLEROS.plano(J.s.fondo)?.casas[k], p = c && TABLEROS.plano(J.s.fondo).puertas[c[5]]?.[0], ya = J.s.cosas?.$v || []; if (!p || lejos(f, { xy: p }) > 2) return; if (ya.includes(k)) return dice(`${nom(f)} vuelve a entrar. Ya no le ofrecen nada más.`); J.s.cosas = { ...J.s.cosas, $v: [...ya, k] };
    const grupo = todas().filter(y => y.t === 'h' || y.k === 'amigo'), vivos = grupo.filter(y => !caido(y)), o = c[6]; ({
      herreria() { for (const y of vivos) V.pone(y, 'bendecido', 8); dice('El herrero afila las armas de todos. Cortan como nunca.'); }, templo() { const m = grupo.filter(caido); if (m.length) for (const y of m) revive(y, false, 'El monasterio'); else for (const y of vivos) aplica(y.id, -15); dice(m.length ? 'Los monjes rezan hasta que alguien tose.' : 'Los monjes curan las heridas del grupo.'); }, taberna() { for (const y of vivos) { aplica(y.id, -8); V.pone(y, 'inspirado', 4); } dice('Un plato caliente, una canción y todos salen con más ganas.'); },
      ayuntamiento() { const t = ENCARGOS[Math.floor(Math.random() * ENCARGOS.length)]; dice(`En el ayuntamiento les hacen un encargo: ${t}`); J.s.misiones = [...(J.s.misiones || []), { id: nuevoId(), t, e: 'a' }].slice(-40); }, tienda() { suceso('@botin', V.daBotin(f, false), { p, a: f.id }); }, biblioteca() { const q = secretos(J.s.fondo).findIndex((_, i) => !hallados()[i]); if (q >= 0) { apunta(q, 1); dice(`En un libro viejo, ${nom(f)} encuentra un mapa con una marca.`); } else dice('Los libros no cuentan nada nuevo.'); }, cuartel() { K.llama(f, 'Guardia', 1, 30); dice('Un guardia se ofrece a acompañaros un rato.'); }, abandonada() { dice(`${nom(f)} llama. Dentro algo se mueve.`); percibe(f, 15); },
    }[o] || (() => dice('Parece una casa normal.')))();
  }
  let ya = '';
  function pinta() {
    const t = $('.j-tab'); if (!t) return; let e = $('.j-secretos', t); if (!e) { e = document.createElement('div'); e.className = 'j-secretos'; $('.j-cosas', t).after(e); ya = ''; } const k = J.s.fondo + JSON.stringify(hallados()) + jefe(); if (k === ya) return; ya = k;
    e.innerHTML = h`${secretos(J.s.fondo).map((s, i) => { const v = hallados()[i]; return (v || jefe()) && h`<button type="button" class="${v === 2 ? 'visto' : v ? '' : 'sin'}" data-a="rg_secreto" data-k="${i}" style="--x:${s[1]};--y:${s[2]}" aria-label="${TIPOS[s[0]][0]}" title="${TIPOS[s[0]][0]}">${TIPOS[s[0]][1]}</button>`; })}`.t;
  }
  function anima(que, d, ev) {
    const f = ficha1(d.a || d.i), q = f && medio(f); if (que === '@rmuere') { if (q) { pon1('fx-calavera', q, 1800, {}, '☠'); V.cartel(`${ev.x} ha muerto`, 'Todavía se le puede revivir', ''); suena('pifia'); } return true; } if (que === '@revive') { if (q) { K.actores().suelto(Math.random() < .5 ? 'alas' : 'fenix', q, '#ffe9a0', 'radiante', 1.2); V.cartel(`¡${ev.x} vuelve a la vida!`, '', 'oro'); suena('nivel'); } return true; }
    if (que === '@prueba') { if (f) { K.rueda(nom(f), ev.x, +d.d, ev.n); K.dadoDe(nom(f), ev.n, ev.x); } return true; } if (que === '@muerte') { if (f) { K.rueda(nom(f), 'tirada de muerte', +ev.n, ev.n); K.dadoDe(nom(f), ev.n, 'Tirada de muerte'); } return true; }
    if (que === '@pide') { K.banda(`Tirada de ${ev.x}${d.cd && jefe() ? ` · ${d.cd}` : ''}`); if (!jefe()) for (const y of J.s.fs) if (y.t === 'h' && mio(y.id) && !caido(y)) { $('.j-contra')?.remove(); const b = document.createElement('button'); b.type = 'button'; b.className = 'j-contra bt'; b.dataset.a = 'rg_tira_ok'; b.dataset.i = y.id; b.dataset.h = ev.x; b.dataset.cd = d.cd || ''; b.textContent = `Tirar ${ev.x}`; $('#juego').append(b); setTimeout(() => b.remove(), 30000); break; } return true; } return que === '@secreto' || que === '@sitio';
  }
  const A = {
    async rg_muerte() { const f = ficha1(J.elegida); if (!f || !alSuelo(f) || f.muerto || f.est1) return; if (J.s.turno && f.muR === J.s.turno.ronda) return aviso('Esta ronda ya ha tirado.'); const r = tirar('1d20'); await suceso('@muerte', '', { i: f.id }, r.total); },
    async rg_revive() { const f = ficha1(J.elegida); if (!f || !jefe() || !caido(f)) return; if (!await pregunta(`¿Revivir a ${nom(f)}?`, 'Vuelve con toda su vida.', 'Revivir')) return; revive(f, true); guarda(); },
    rg_tira() { const f = ficha1(J.elegida); if (!f) return; capa(h`<div class="rg-habs">${CUAL.map(n => h`<button type="button" class="bt suave" data-a="rg_tira_ok" data-i="${f.id}" data-h="${n}">${n}</button>`)}</div><p class="nota">Con Percepción o Investigación se descubren secretos, trampas y a quien esté escondido.</p>`, { titulo: `¿Qué intenta ${nom(f)}?` }); },
    async rg_tira_ok(d, b) { const f = ficha1(d.i); cierraTodo(); if (b?.classList.contains('j-contra')) b.remove(); if (f) await tira(f, d.h, +d.cd || 0); },
    async rg_sitio(d) { const c = TABLEROS.plano(J.s.fondo)?.casas[d.k], s = c && TABLEROS.SENAS[c[6]]; if (!s) return; const p = TABLEROS.plano(J.s.fondo).puertas[c[5]][0], al = J.s.fs.find(f => f.t === 'h' && (jefe() || mio(f.id)) && !caido(f) && lejos(f, { xy: p }) <= 2), ya = (J.s.cosas?.$v || []).includes(+d.k); capa(h`<p>${s[3]}</p>${ya ? h`<p class="nota">Ya habéis pasado por aquí.</p>` : !al && h`<p class="nota">Acerca a un héroe a la puerta para pedirlo.</p>`}`, { titulo: s[2], clase: 'chica', pie: !ya && al && boton('rg_sitio_ok', 'mano', 'Entrar y pedir ayuda', '', { i: al.id, k: d.k }) }); },
    async rg_sitio_ok(d) { cierraTodo(); await suceso('@sitio', '', { i: d.i, k: +d.k }); },
    rg_pide() { capa(h`${campo('Habilidad', elige('h', CUAL, 'Percepción'))}${campo('Dificultad', elige('cd', [['10', '10: fácil'], ['13', '13: normal'], ['15', '15: difícil'], ['18', '18: muy difícil'], ['20', '20: casi imposible']], '13'))}`, { titulo: 'Pedir una tirada', clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('rg_pide_ok', 'dados', 'Pedirla a todos')}` }); },
    async rg_pide_ok(d, b) { const e = b.closest('.capa'), n = lee(e, 'h'), cd = +lee(e, 'cd'); cierraTodo(); await suceso('@pide', n, { cd }); },
    async rg_secreto(d) { const s = secretos(J.s.fondo)[d.k]; if (!s) return; const v = hallados()[d.k], t = TIPOS[s[0]], al = J.s.fs.find(f => f.t === 'h' && (jefe() || mio(f.id)) && !caido(f) && lejos(f, { xy: [s[1], s[2]] }) <= 1); const txt = t[2] || NOTAS[(s[1] * 7 + s[2]) % NOTAS.length];
      if (!v) return void (await pregunta(t[0], `${txt} Solo lo ves tú: sale con una percepción de ${s[3]} o más.`, 'Enseñarlo ya') && (apunta(d.k, 1), guarda())); capa(h`<p class="cuento">${txt}</p>${v === 1 && !al && h`<p class="nota">Acerca a un héroe para cogerlo o tocarlo.</p>`}`, { titulo: t[0], clase: 'chica', pie: v === 1 && al && boton('rg_secreto_ok', 'mano', 'Tocarlo', '', { i: al.id, k: d.k }) }); },
    async rg_secreto_ok(d) { cierraTodo(); await suceso('@secreto', '', { i: d.i, k: +d.k }); },
  };
  const caidoHud = f => alSuelo(f) ? h`<div class="rg-muerte"><p>${f.muerto ? 'Ha muerto. Se le puede revivir con un hechizo.' : f.est1 ? 'Está estable. Que alguien lo cure.' : 'Ha caído. Tira para no morir, o que alguien lo cure.'}</p>${!f.muerto && h`<div><span>A favor ${'●'.repeat(Math.min(3, f.mu?.[0] || 0))}${'○'.repeat(3 - Math.min(3, f.mu?.[0] || 0))}</span><span>En contra ${'●'.repeat(Math.min(3, f.mu?.[1] || 0))}${'○'.repeat(3 - Math.min(3, f.mu?.[1] || 0))}</span></div>`}</div>${!f.muerto && !f.est1 && accion('rg_muerte', 'dados', 'Tirada de muerte', {}, 'ya')}` : '';
  const botones = f => h`${!caido(f) && (jefe() || lleva(f.id)) && accion('rg_tira', 'dados', 'Tirada')}`, botonMaster = f => caido(f) && accion('rg_revive', 'corazon', 'Revivir', {}, 'ya'), rompeTurno = () => suTurno();
  return { A, valor, cumple, anima, pinta, antes, hechizo, ronda, gasta, deja, tipo, fichas, caidoHud, botones, botonMaster, alSuelo, secretos, rompeTurno, revive };
};
