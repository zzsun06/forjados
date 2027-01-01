'use strict';
// Más de la partida con amigos: dados que ruedan para todos, chat y susurros, la dificultad del combate y la fecha.
window.CHARLA = K => {
  const { J, T, D, jefe, suceso, repinta } = K;
  // ------------------------------------------------------------ dados a la vista de todos
  function rueda(quien, titulo, ds, total, q) { // q: a quién se ataca, para no taparlo
    if (!J.abierta || !ds?.length || ds.length > 12 || !ds.every(([c, v]) => [4, 6, 8, 10, 12, 20, 100].includes(c) && Number.isInteger(v) && v >= 1 && v <= c)) return false;
    $('.j-rueda')?.remove();
    const e = document.createElement('div'); e.className = 'j-rueda tirada rodando'; e.nace = Date.now();
    e.innerHTML = h`<div class="tapete ${ds.length > 2 && 'varios'} ${ds.length > 6 && 'muchos'}"></div><p><b>${quien}</b> ${titulo}</p><strong>${total}</strong>`.t;
    const y = q && $('.j-tab') ? $('.j-tab').getBoundingClientRect().top + q[1] : null; if (y != null) { e.classList.add('aparte'); e.style.top = y > innerHeight * .4 ? '20%' : '62%'; }
    $('#juego').append(e); const su = T().heroes.find(y => y.x.nombre === quien || y.quien === quien)?.x.dd, malo = !su && J.s.fs.some(f => f.n === quien && f.k === 'enemigo'); rodar($('.tapete', e), ds, null, PIEL.lee(su) || (malo ? PIEL.lee(PIEL.HECHOS.Demoníacos[2][1]) : undefined)); suena('dados', ds.length);
    setTimeout(() => e.classList.add('sale'), 3300); setTimeout(() => e.remove(), 3800);
    return true;
  }
  // ------------------------------------------------------------ chat y susurros
  let con = '', visto = Date.now();
  const leidos = {}, uid = () => D().yo.uid, cuando = m => m.cuando?.toMillis?.() || Date.now();
  const gente = () => { const m = new Map(); if (jefe()) for (const y of T().heroes) if (y.de !== uid() && !m.has(y.de)) m.set(y.de, y.x.nombre); if (!jefe()) m.set(D().mesa(J.c).jefe, D().mesa(J.c).quien || 'Quien dirige'); return [...m]; };
  const otro = m => m.entre.find(u => u !== uid());
  const mensajes = c => (c ? T().susurros.filter(m => otro(m) === c).map(m => ({ de: m.entre[0], quien: m.quien, x: m.x, t: cuando(m) })) : T().tiradas.filter(m => m.t === '@chat').map(m => ({ de: m.de, quien: m.quien, x: m.d, t: cuando(m) }))).sort((a, b) => a.t - b.t);
  const nuevos = c => mensajes(c).filter(m => m.de !== uid() && m.t > (leidos[c] || visto)).length;
  const sinLeer = () => ['', ...gente().map(y => y[0])].reduce((a, c) => a + nuevos(c), 0);
  function lista() {
    const e = $('.j-charla');
    if (!e) return;
    const xs = mensajes(con), abajo = e.scrollHeight - e.scrollTop - e.clientHeight < 60 || !e.children.length;
    leidos[con] = Date.now() + 1500;
    e.innerHTML = h`${xs.length ? xs.map(m => h`<p class="${m.de === uid() && 'mio'}"><b>${m.quien}</b>${m.x}</p>`) : h`<p class="nota">${con ? 'Lo que escribas aquí solo lo veis vosotros dos.' : 'Aquí escribís todos.'}</p>`}`.t;
    if (abajo) e.scrollTop = e.scrollHeight;
    for (const b of $$('.j-con button')) { const n = b.dataset.u !== con && nuevos(b.dataset.u); b.setAttribute('aria-pressed', b.dataset.u === con); $('i', b).textContent = n || ''; }
  }
  let ultimo = 0;
  function llegaSusurro() {
    const m = T().susurros.filter(y => y.entre[0] !== uid()).sort((a, b) => cuando(b) - cuando(a))[0], t = m ? cuando(m) : 0;
    if (J.abierta && t > Math.max(ultimo, visto) && !(con === m.entre[0] && $('.j-charla'))) {
      $('.j-susurro')?.remove(); const e = document.createElement('button'); e.type = 'button'; e.className = 'j-susurro'; e.dataset.a = 'pt_chat'; e.dataset.u = m.entre[0];
      e.innerHTML = h`<small>${m.quien} te susurra</small><span>${m.x}</span>`.t; $('#juego')?.append(e); suena('cura'); setTimeout(() => e.remove(), 8000);
    }
    ultimo = Math.max(ultimo, t); lista(); if (J.abierta) K.pinta1();
  }
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.name === 'charla') { ev.preventDefault(); $('[data-a=pt_mandar]')?.click(); } });
  // ------------------------------------------------------------ cuánto aprieta el combate
  let clave = '', dif = null;
  function dificultad() {
    if (!jefe() || !J.s) return null;
    const malos = [...J.s.fs, ...J.m.ocultas].filter(f => f.k === 'enemigo' && !f.fuera), hs = T().heroes.filter(y => J.s.fs.some(f => f.id === y.id)), camp = D().mesa(J.c)?.camp;
    const nombres = malos.flatMap(f => Array(J.m.pers[f.id]?.jefe?.v || 1).fill(f.f || f.n)).slice(0, 80), niveles = hs.map(y => +y.x.nivel || 1), q = JSON.stringify([niveles, nombres]);
    if (!malos.length || !hs.length || !campana(camp)) return null;
    if (q !== clave) { clave = q; pide('mesa_dificultad', { ident: camp, niveles, nombres }).then(r => { if (q === clave) { dif = r; K.pinta1(); } }).catch(e => console.warn(e)); }
    return dif;
  }
  const NIVELES = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil', mortal: 'Mortal' };
  const barra = accion => { const d = dificultad(); return d && NIVELES[d.clave] && accion('pt_dificil', 'espada', `Combate: ${NIVELES[d.clave]}`, {}, 'dif d-' + d.clave); };
  async function seguro() { const d = dificultad(); return d?.clave !== 'mortal' || await pregunta('Este combate es muy peligroso', d.texto + ' ¿Empezamos igualmente?', 'Empezar', true); }
  // ------------------------------------------------------------ la próxima partida, en la sala
  const DICE = { si: 'Puede', no: 'No puede', quiza: 'Quizá' };
  const faltan = ms => { const d = Math.floor(ms / 864e5), x = Math.floor(ms / 36e5); return ms < 0 ? 'Ya es la hora' : d > 1 ? `Faltan ${d} días` : x > 1 ? `Faltan ${x} horas` : 'Falta muy poco'; };
  function cita(x) {
    const c = T().cita, yo = uid(), soyJefe = D().dirijo(x), hay = Number.isFinite(c?.t) && c.t > Date.now() - 36e5 * 6, xs = hay ? T().citas.filter(y => y.v.endsWith('|' + c.t)).map(y => ({ u: y.id, quien: y.quien, v: y.v.split('|')[0] })).filter(y => DICE[y.v]) : [], mia = xs.find(y => y.u === yo)?.v;
    if (!hay && !soyJefe) return '';
    return h`<section class="panel j-cita"><div class="fila entre"><h2>La próxima partida</h2>${soyJefe && boton('mz_fecha', 'editar', hay ? 'Cambiar' : 'Poner fecha', 'suave chico')}</div>${hay ? h`<p class="dia"><b>${new Date(c.t).toLocaleString('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</b><span>${faltan(c.t - Date.now())}</span></p>${c.n && h`<p>${c.n}</p>`}
      <div class="fila">${boton('mz_calendario', 'campanas', 'Apuntarla en mi calendario', 'suave chico')}</div>
      ${!soyJefe && h`<div class="fichas suelta">${Object.entries({ si: 'Puedo ir', quiza: 'No lo sé', no: 'No puedo' }).map(([k, t]) => h`<button type="button" data-a="mz_voy" data-v="${k}" aria-pressed="${mia === k ? 'true' : 'false'}">${t}</button>`)}</div>`}
      ${xs.length > 0 ? h`<ul class="puntos">${xs.map(y => h`<li class="v-${y.v}"><b>${y.quien}</b>: ${DICE[y.v]}</li>`)}</ul>` : h`<p class="nota">Todavía no ha contestado nadie.</p>`}` : h`<p class="nota">Pon el día y la hora, y cada jugador te dice aquí si puede.</p>`}</section>`;
  }
  const A = {
    pt_chat(d) {
      cierraTodo(); $('.j-susurro')?.remove();
      const g = gente(); con = g.some(y => y[0] === d.u) ? d.u : '';
      capa(h`<div class="fichas j-con"><button type="button" data-a="pt_charla" data-u="">Todos<i></i></button>${g.map(([u, n]) => h`<button type="button" data-a="pt_charla" data-u="${u}">Susurrar a ${n}<i></i></button>`)}</div><div class="j-charla" aria-live="polite"></div><div class="j-dice"><input name="charla" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Mensaje" placeholder="Escribe aquí…">${boton('pt_mandar', 'ok', 'Mandar')}</div>`, { titulo: 'Chat', clase: 'alta j-chat' });
      lista(); K.pinta1();
    },
    pt_charla(d) { con = d.u; $('.j-charla').innerHTML = ''; lista(); },
    async pt_mandar() {
      const i = $('.capa [name=charla]'), t = i.value.trim().slice(0, 200);
      if (!t) return;
      i.value = '';
      try { if (con) { const { f, MC, quienSoy } = D(); await f.addDoc(MC(J.c, 'susurros'), { quien: quienSoy(), entre: [uid(), con], x: t, cuando: f.serverTimestamp() }); } else await suceso('@chat', '', t); } catch (e) { i.value = t; throw e; }
      if (i.isConnected) i.focus();
    },
    pt_dificil() { const d = dificultad(), tope = Math.max(d.dificil * 1.5, d.px, 1); capa(h`<section class="medidor d-${d.clave}"><p><b>${d.texto}</b></p><div class="j-medida"><i style="width:${d.px / tope * 100}%"></i>${[['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil']].map(([k, t]) => h`<u style="left:${d[k] / tope * 100}%"><small>${t}</small></u>`)}</div></section><p class="nota">Cuenta los enemigos en pie, también los escondidos, y los héroes del tablero. Es una guía: el terreno y las trampas no entran.</p>`, { titulo: 'Cuánto aprieta este combate', clase: 'chica' }); },
    mz_fecha() { const c = T().cita, p = n => String(n).padStart(2, '0'), d = new Date(Number.isFinite(c?.t) && c.t > Date.now() ? c.t : Date.now() + 7 * 864e5); if (!(c?.t > Date.now())) d.setHours(21, 0); capa(h`${campo('Día y hora', new Html(`<input type="datetime-local" name="t" value="${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}">`))}${campo('Algo que añadir', entrada('n', c?.n || '', 'maxlength="140" placeholder="En casa de Leo, traed dados"'))}`, { titulo: 'La próxima partida', clase: 'chica', pie: h`${c && boton('mz_fecha_no', 'borrar', 'Quitarla', 'suave')}${boton('mz_fecha_ok', 'ok', 'Guardar')}` }); },
    async mz_fecha_ok(d, b) { const e = b.closest('.capa'), t = new Date(lee(e, 't')).getTime(); if (!Number.isFinite(t) || t < Date.now()) throw new Error('Elige un día que no haya pasado.'); const { f, M1 } = D(); await f.setDoc(M1(T().ver, 'vivo', 'cita'), { j: JSON.stringify({ t, n: lee(e, 'n').trim() }) }); cierraTodo(); repinta(); },
    async mz_calendario() { // un fichero de calendario corriente: lo abren Google, Apple y Outlook, y avisa un día y una hora antes
      const c = T().cita, x = D().mesa(T().ver), z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), li = t => String(t).replace(/([\\;,])/g, '\\$1').replace(/\s*\n\s*/g, '\\n');
      if (window.Movil?.calendario?.('Partida: ' + x.nombre, c.n || '', String(c.t), String(c.t + 3 * 36e5))) return; // en la app se abre el calendario del móvil; si no tiene, se guarda el fichero
      const avisa = (t, n) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${n}`, `TRIGGER:${t}`, 'END:VALARM'];
      const ls = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Forjados en la Taberna//ES', 'BEGIN:VEVENT', `UID:${x.id}@forjados`, `DTSTAMP:${z(Date.now())}`, `SEQUENCE:${Math.floor(Date.now() / 6e4) % 1e6}`, `DTSTART:${z(c.t)}`, `DTEND:${z(c.t + 3 * 36e5)}`, `SUMMARY:${li('Partida: ' + x.nombre)}`, c.n && `DESCRIPTION:${li(c.n)}`, ...avisa('-P1D', 'Mañana hay partida'), ...avisa('-PT1H', 'La partida empieza en una hora'), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean);
      const dobla = l => { const b = new TextEncoder().encode(l); if (b.length <= 74) return l; let o = '', n = 0; for (const ch of l) { const k = new TextEncoder().encode(ch).length; if (n + k > 73) { o += '\r\n '; n = 1; } o += ch; n += k; } return o; }; // las líneas largas van partidas
      await descarga(`Partida ${x.nombre}.ics`, new Blob([ls.map(dobla).join('\r\n') + '\r\n'], { type: 'text/calendar' }));
    },
    async mz_fecha_no() { const { f, M1 } = D(); await f.deleteDoc(M1(T().ver, 'vivo', 'cita')); cierraTodo(); repinta(); },
    async mz_voy(d) { const { f, M1, quienSoy } = D(); await f.setDoc(M1(T().ver, 'citas', uid()), { v: `${d.v}|${T().cita.t}`, quien: quienSoy() }); },
  };
  return { A, rueda, barra, seguro, cita, sinLeer, llegaSusurro, lista };
};
