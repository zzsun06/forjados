'use strict';
// Cómo se ve el tablero: la cuadrícula, los nombres, el registro, verlo como un jugador, la regla para medir y el modo tele.
window.VISTA = K => {
  const { J, D, jefe, ficha1, datos } = K, quita = k => localStorage['forjados-' + k] === 'no', R = [];
  const pon = () => { const e = $('#juego'); e?.classList.toggle('sin-cuadricula', quita('cuadricula')); e?.classList.toggle('sin-nombres', quita('nombres')); };
  const n1 = id => { const f = ficha1(id); return f ? datos(f).n : 'Alguien'; }, lee2 = t => { try { return JSON.parse(t) || {}; } catch { return {}; } };
  // de un suceso a una frase. Lo que no cuenta nada (andar, gestos, susurros) no se apunta
  function frase(ev) {
    const que = ev.t.split(' ')[0], d = lee2(ev.d);
    if (!ev.t.startsWith('@')) return ['tira', `${ev.quien} tira ${ev.t}: ${ev.n}${ev.d ? ` (${ev.d})` : ''}`];
    if (que === '@ataque') return ['tira', `${n1(d.de)} ataca a ${n1(d.a)} con ${ev.x}: ${ev.n}${d.r === 20 ? ', ¡crítico!' : d.r === 1 ? ', pifia' : ''}`];
    if (que === '@magia') return ['tira', `${n1(d.de)} lanza ${ev.x} a ${n1(d.a)}`]; if (que === '@zona') return ['tira', `${n1(d.de)} lanza ${ev.x}`];
    if (que === '@efecto' && (d.k === 'dano' || d.k === 'cura')) return [d.k, `${n1(d.a)} ${d.k === 'dano' ? 'pierde' : 'recupera'} ${String(ev.x).replace(/\D/g, '')} de vida`];
    if (que === '@muere') return ['dano', `${n1(d.a)} cae`]; if (que === '@habla') return ['', ev.x ? `${ev.x}: «${ev.d}»` : ev.d]; if (que === '@chat') return ['', `${ev.quien}: ${ev.d}`];
    return null;
  }
  function apunta(ev) { const x = frase(ev); if (!x) return; R.push([ev.cuando?.toMillis?.() || Date.now(), ...x]); R.sort((a, b) => a[0] - b[0]); if (R.length > 250) R.shift(); }
  // ------------------------------------------------------------ la regla: de dónde a dónde, y qué llega
  const TIRO = [[/arco largo/, 45], [/arco/, 24], [/ballesta de mano/, 9], [/ballesta pesada/, 30], [/ballesta/, 24], [/jabalina|honda/, 9], [/dardo/, 6], [/cerbatana/, 7.5], [/mosquet/, 12], [/pistola/, 9]];
  const enM = t => +(String(t || '').match(/^(\d+(?:,\d+)?) m\b/)?.[1] || '').replace(',', '.') || 0, hechizo = n => S.t.hechizos.find(y => y.k === n);
  function alcances(f) { // [nombre, metros] de lo que puede hacer la ficha elegida, si es de quien mide
    const fi = J.fichas[f.id]?.f, suya = f.t === 'h' ? K.mio(f.id) && fi : jefe() && J.m.pers[f.id]; if (!suya) return [];
    const at = (f.t === 'h' ? fi.ataques : suya.at || []).map(t => t.split(':')[0]), de = n => { const h = hechizo(n); return [n, h ? (h.al === 'Toque' ? 1.5 : enM(h.al)) : K.LEJOS.test(n) ? TIRO.find(y => y[0].test(normal(n)))?.[1] || 0 : 3]; };
    return [...new Set([...at, ...(f.t === 'h' ? (fi.conjuros_lista || []).filter(n => /\d+d\d+|salvación|ataque/i.test(hechizo(n)?.t || '')) : [])])].map(de).filter(y => y[1]);
  }
  const largo = m => Math.max(Math.abs(m.a[0] - m.b[0]), Math.abs(m.a[1] - m.b[1]));
  function dice(m) {
    if (!m.a) return 'Arrastra de un cuadro a otro para medir.'; if (!m.b) return 'Toca hasta dónde quieres medir, o arrastra de un sitio a otro.';
    const n = largo(m), f = ficha1(J.elegida), xs = f && f.xy.join() === m.a.join() && n ? alcances(f) : [], si = xs.filter(y => y[1] >= n * 1.5).map(y => y[0]), no = xs.filter(y => y[1] < n * 1.5).map(y => y[0]), lista = ys => ys.slice(0, 4).join(', ') + (ys.length > 4 ? ` y ${ys.length - 4} más` : '');
    const sube = TABLEROS.alto(J.s.fondo, ...m.b) - TABLEROS.alto(J.s.fondo, ...m.a);
    return h`<b>${metros(n)}</b>${sube ? ` Está ${Math.abs(sube) * 1.5} m más ${sube > 0 ? 'alto' : 'bajo'}.`.replace('.5', ',5') : ''}${si.length > 0 && ` Llega: ${lista(si)}.`}${no.length > 0 && ` No llega: ${lista(no)}.`}`;
  }
  const linea = m => { if (!m.a) return '<svg class="j-regla"></svg>'; /* con ella puesta, el dedo mide y no mueve el mapa */ const [x, y] = m.a, [c, d] = m.b || m.a; return h`<svg class="j-regla" viewBox="0 0 ${J.s.cols} ${J.s.filas}" aria-hidden="true"><line x1="${x + .5}" y1="${y + .5}" x2="${c + .5}" y2="${d + .5}"/><circle cx="${x + .5}" cy="${y + .5}" r=".2"/><circle cx="${c + .5}" cy="${d + .5}" r=".2"/></svg>${m.b && h`<b class="j-metros" style="--x:${c};--y:${d}">${metros(largo(m))}</b>`}`.t; };
  function monta(e) {
    const t = $('.j-tab', e), donde = ev => { const r = t.getBoundingClientRect(), p = [Math.floor((ev.clientX - r.left) / J.l), Math.floor((ev.clientY - r.top) / J.l)]; return p[0] < 0 || p[1] < 0 || p[0] >= J.s.cols || p[1] >= J.s.filas ? null : p; };
    const pinta = () => { K.pintaPasos(); const s = $('.j-modo span'); if (s) s.innerHTML = val(dice(J.modo)); };
    let baja = null;
    t.addEventListener('pointerdown', ev => { if (J.modo?.que !== 'regla') return; const p = donde(ev); if (!p) return; baja = p; t.setPointerCapture?.(ev.pointerId); if (!J.modo.a) J.modo.a = p; else J.modo.b = p; pinta(); });
    t.addEventListener('pointermove', ev => { if (!baja || J.modo?.que !== 'regla') return; const p = donde(ev); if (!p || p.join() === (J.modo.b || []).join()) return; if (p.join() !== baja.join()) J.modo.a = baja; J.modo.b = p; pinta(); });
    for (const n of ['pointerup', 'pointercancel']) t.addEventListener(n, () => { baja = null; });
  }
  // ------------------------------------------------------------ el modo tele: una pantalla que solo enseña el tablero
  // Vale con la cuenta de quien dirige en otra ventana o en otro aparato: ahí no manda ni guarda nada, solo mira
  const q = new URLSearchParams(location.search).get('tele');
  if (/^[A-Z2-9]{8}$/.test(q || '')) { sessionStorage['forjados-tele'] = '1'; history.replaceState(null, '', location.pathname + '#z-' + q); }
  J.tele = sessionStorage['forjados-tele'] === '1';
  addEventListener('resize', () => { if (J.tele && J.abierta) K.pinta1(); });
  function encuadre() { // con niebla, solo lo que el grupo ya ha descubierto; sin ella, el mapa entero
    const { cols, filas, visto, niebla } = J.s; let a = 0, b = 0, c = cols, d = filas;
    if (niebla && visto?.includes('1')) {
      a = cols; b = filas; c = d = 0;
      for (let i = visto.indexOf('1'); i >= 0; i = visto.indexOf('1', i + 1)) { const x = i % cols, y = Math.floor(i / cols); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); }
      a = Math.max(0, a - 1); b = Math.max(0, b - 1); c = Math.min(cols, c + 1); d = Math.min(filas, d + 1);
    }
    return [a, b, c, d];
  }
  const cabe = () => { const [a, b, c, d] = encuadre(); return Math.max(10, Math.min(120, Math.floor(Math.min((innerWidth - 30) / (c - a), (innerHeight - 100) / (d - b))))); };
  function enfoca() { const e = $('.j-campo'), t = $('.j-tab'), [a, b, c, d] = encuadre(); if (e && t) e.scrollTo({ left: t.offsetLeft + (a + c) / 2 * J.l - innerWidth / 2, top: t.offsetTop + (b + d) / 2 * J.l - (innerHeight + 70) / 2 }); }
  const mandoTele = () => { $('#juego').classList.add('tele'); return h`<div class="j-tele">${!document.fullscreenElement && boton('pt_tele_llena', 'mas', 'Pantalla completa', 'chico')}${boton('pt_sale', 'cerrar', 'Salir', 'suave chico')}</div>`; };
  const esperaTele = va => h`<section class="panel j-llama"><h2>${va ? 'La partida está en marcha' : 'Lista para la tele'}</h2><p>${va ? 'Aquí se ve el tablero sin botones y sin los secretos de quien dirige.' : 'Déjala puesta. Cuando quien dirige empiece, el tablero se abre solo.'}</p>${va && boton('pt_vuelve', 'espada', 'Ver el tablero', 'grande')}${boton('pt_tele_no', 'cerrar', 'Dejar el modo tele', 'suave')}</section>`;
  const enlace = () => `https://zzsun06.github.io/forjados/app/?tele=${J.c}`;
  const A = {
    async pt_regla() { if (J.modo?.que === 'regla') { J.modo = null; return K.pinta1(); } const f = ficha1(J.elegida); cierraTodo(); if (f?.t === 'h' && K.mio(f.id)) J.fichas[f.id] ||= await pide('ficha', { ident: f.id }); J.modo = { que: 'regla', a: f ? [...f.xy] : null, b: null }; K.pinta1(); },
    pt_tele() { capa(h`<p>El tablero en grande, para que lo vea todo el mundo. No salen los botones, ni las trampas, ni los números de los enemigos.</p><div class="opciones">${!window.Movil && opcion('pt_tele_abre', 'juego', 'Abrirla en otra ventana', 'Para un ordenador conectado a la tele: llévala a esa pantalla')}${opcion('pt_tele_copia', 'copiar', 'Copiar el enlace', 'Para abrirlo en el navegador de la tele o en otro aparato')}</div><p class="nota">En el otro aparato hay que entrar con una cuenta que esté en la partida. Vale la tuya.</p>`, { titulo: 'Ver en la tele', clase: 'chica' }); },
    pt_tele_abre() { const v = window.open(location.pathname + '?tele=' + J.c, '_blank'); cierraTodo(); if (!v) aviso('El navegador no ha dejado abrir la ventana. Copia el enlace y ábrelo tú.', true); },
    async pt_tele_copia() { try { await navigator.clipboard.writeText(enlace()); cierraTodo(); aviso('Enlace copiado.'); } catch { const e = $('.capa .cuerpo'); if (e) e.insertAdjacentHTML('beforeend', h`<p class="clave chica">${enlace()}</p>`.t); } },
    async pt_tele_llena() { await document.documentElement.requestFullscreen?.(); await navigator.wakeLock?.request('screen').catch(() => null); K.pinta1(); },
    pt_tele_no() { delete sessionStorage['forjados-tele']; location.reload(); },
    pt_vista() {
      pon();
      capa(h`<div class="fila">${boton('pt_zoom', 'mas', 'Acercar', 'suave chico', { n: 1 })}${boton('pt_zoom', 'bajar', 'Alejar', 'suave chico', { n: -1 })}</div>${marca('cuadricula', 'Enseñar la cuadrícula', !quita('cuadricula'))}${marca('nombres', 'Enseñar los nombres', !quita('nombres'))}${marca('3d', 'Árboles, muros y muebles en 3D', !quita('3d'))}<div class="fila">${boton('pt_regla', 'regla', 'Medir', 'suave')}${jefe() && boton('pt_mira_si', 'heroes', 'Ver como un jugador', 'suave')}${boton('pt_tele', 'juego', 'Ver en la tele', 'suave')}</div>
        <h3>Registro</h3>${R.length ? h`<ol class="j-registro">${R.slice(-120).reverse().map(([t, k, x]) => h`<li class="${k && 'r-' + k}"><time>${new Date(t).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</time><span>${x}</span></li>`)}</ol>` : h`<p class="nota">Aquí se apuntan las tiradas, los ataques y lo que se dice mientras tienes el tablero abierto.</p>`}`, { titulo: 'Vista y registro', clase: 'alta' });
    },
    pt_mira_si() { cierraTodo(); J.mira = true; J.modo = null; J.nieblaYa = ''; J.cosasYa = ''; K.pinta1(); }, pt_mira_no() { J.mira = false; J.nieblaYa = ''; J.cosasYa = ''; K.pinta1(); },
  };
  document.addEventListener('change', ev => { const n = ev.target.name; if (!['cuadricula', 'nombres', '3d'].includes(n) || !J.abierta) return; localStorage['forjados-' + n] = ev.target.checked ? '' : 'no'; pon(); if (n === '3d') K.pinta1(); });
  document.addEventListener('fullscreenchange', () => { if (J.tele && J.abierta) K.pinta1(); });
  return { A, apunta, pon, monta, linea, dice, cabe, enfoca, mandoTele, esperaTele };
};
