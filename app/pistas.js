'use strict';
// Pistas: una carta, un cartel o una imagen que quien dirige enseña a todos en grande. Quedan guardadas para volver a verlas.
window.PISTAS = K => {
  const { J, T, D, jefe, nuevoId, guarda } = K;
  const TIPOS = { carta: 'Carta', cartel: 'Cartel', runa: 'Inscripción' };
  let vistas = new Set(), sesion = '';
  const lista = () => (J.s?.pistas || []).slice().reverse();
  function abre(p) {
    $('.j-pista')?.remove(); const im = p.f && T().fotos['pista_' + p.id], e = document.createElement('div');
    e.className = 'j-pista p-' + (TIPOS[p.k] ? p.k : 'carta'); e.dataset.id = p.id;
    e.innerHTML = h`<article>${p.n && h`<h2>${p.n}</h2>`}${im && h`<img src="${im}" alt="${p.n || 'Imagen de la pista'}">`}${p.f && !im && h`<p class="nota">Trayendo la imagen…</p>`}${p.t && h`<p class="texto">${p.t}</p>`}${boton('pt_pista_cierra', 'ok', 'Cerrar', 'suave')}</article>`.t;
    $('#juego')?.append(e); suena('cura');
  }
  function pinta() { // la última se abre sola en la pantalla de cada uno, una vez
    const p = lista()[0], abierta = $('.j-pista');
    if (sesion !== J.s.ini) { sesion = J.s.ini; vistas = new Set(lista().map(y => y.id)); } // las de antes de entrar no saltan
    if (p && !vistas.has(p.id)) { vistas.add(p.id); return abre(p); }
    if (abierta) { const y = lista().find(q => q.id === abierta.dataset.id); if (!y) abierta.remove(); else if (y.f && T().fotos['pista_' + y.id] && !$('img', abierta)) abre(y); }
  }
  async function reduce(g) {
    const im = await createImageBitmap(g).catch(() => null); if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
    for (const lado of [1200, 900, 600]) { const q = Math.min(1, lado / Math.max(im.width, im.height)), [c, x] = lienzo(Math.round(im.width * q), Math.round(im.height * q)); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .72); if (u.length < 5e5) return u; }
    throw new Error('Esa imagen es demasiado grande.');
  }
  const A = {
    pt_pistas() {
      const xs = lista();
      capa(h`${xs.length ? h`<div class="opciones">${xs.map(p => h`<div class="fila entre">${opcion('pt_pista_ve', 'fichero', p.n || TIPOS[p.k], (p.t || 'Una imagen').slice(0, 70), { id: p.id })}${jefe() && boton('pt_pista_quita', 'borrar', 'Quitar', 'suave chico', { id: p.id })}</div>`)}</div>` : h`<p>Todavía no hay ninguna pista.</p>`}`, { titulo: 'Pistas', pie: jefe() && boton('pt_pista_nueva', 'crear', 'Enseñar una nueva') });
    },
    pt_pista_nueva() { cierraTodo(); capa(h`${campo('Qué es', elige('k', Object.entries(TIPOS), 'carta'))}${campo('Título', entrada('n', '', 'maxlength="60" placeholder="Carta encontrada en la mina"'))}${campo('Lo que pone', area('t', '', 6, 'Si lees esto, ya es tarde. No abráis la puerta azul.'))}${campo('Imagen', new Html('<input type="file" name="g" accept="image/*">'), 'Si quieres. La ven todos.')}`, { titulo: 'Enseñar una pista', clase: 'alta', pie: boton('pt_pista_ok', 'ok', 'Enseñar a todos') }); },
    async pt_pista_ok(d, b) {
      const e = b.closest('.capa'), g = $('[name=g]', e).files[0], p = { id: nuevoId(), k: lee(e, 'k'), n: lee(e, 'n').trim(), t: lee(e, 't').trim().slice(0, 900) };
      if (!g && !p.t) throw new Error('Escribe algo o elige una imagen.');
      const { f, M1 } = D(); b.disabled = true;
      try { if (g) { const u = await reduce(g); await f.setDoc(M1(J.c, 'vivo', 'foto-pista_' + p.id), { j: u }); T().fotos['pista_' + p.id] = u; p.f = 1; } } catch (x) { b.disabled = false; throw x; }
      const xs = [...(J.s.pistas || []), p]; for (const y of xs.slice(0, -12)) if (y.f) f.deleteDoc(M1(J.c, 'vivo', 'foto-pista_' + y.id)).catch(x => console.warn(x));
      J.s.pistas = xs.slice(-12); cierraTodo(); guarda();
    },
    pt_pista_ve(d) { const p = lista().find(y => y.id === d.id); cierraTodo(); if (p) abre(p); },
    pt_pista_cierra() { $('.j-pista')?.remove(); },
    async pt_pista_quita(d) { const p = lista().find(y => y.id === d.id), { f, M1 } = D(); J.s.pistas = J.s.pistas.filter(y => y.id !== d.id); if (p?.f) await f.deleteDoc(M1(J.c, 'vivo', 'foto-pista_' + p.id)); cierraTodo(); guarda(); },
  };
  return { A, pinta };
};
