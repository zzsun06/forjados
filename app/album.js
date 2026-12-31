'use strict';
// El álbum del héroe: sus niveles, sus combates y los momentos que apuntes tú. Casi todo se escribe solo.

const cromo = e => CROMOS[e.k] || CROMOS.momento;
const CROMOS = { nace: ['heroes', '#8ab4f8'], nivel: ['subir', '#e8b93f'], camino: ['subclases', '#a985f2'], campana: ['campanas', '#5fc4a8'], combate: ['espada', '#f0643f'], momento: ['corazon', '#ef82b8'] };
TABS.push(['album', 'Álbum']);
T.album = async x => {
  const a = S.al = await pide('album', { ident: x.id }), v = S.q.valb || '', xs = a.entradas.filter(e => !v || (v === 'fav' ? e.fav : e.k === v)), n = S.q.cuantos_album || 30;
  const hay = k => a.entradas.some(e => k === 'fav' ? e.fav : e.k === k);
  return h`<div class="nums cuentas">${a.cuentas.map(([t, c], i) => h`<div class="num">${ico(['espada', 'fuego', 'dados', 'corazon'][i])}<b>${c}</b><small>${t}</small></div>`)}</div>
  <div class="fila entre"><p>Los niveles y los combates se apuntan solos. Añade tú lo que queráis recordar.</p><div class="fila">${boton('album_nuevo', 'crear', 'Apuntar un momento')}${a.entradas.length > 0 && boton('album_pdf', 'pdf', 'Descargar', 'suave')}</div></div>
  ${a.entradas.length > 5 && fichas('valb', [['', 'Todo'], ...[['fav', 'Mejores momentos'], ['nivel', 'Niveles'], ['combate', 'Combates']].filter(y => hay(y[0]))], v)}
  ${xs.length ? h`<ol class="album">${xs.slice(0, n).map(e => h`<li class="cromo ${e.fav && 'fav'}" style="--k:${cromo(e)[1]}"><i>${ico(cromo(e)[0])}</i><div><small>${fechaLarga(e.f)}</small><h3>${e.t}</h3>${e.x && h`<p>${e.x}</p>`}${e.foto && h`<img src="${e.foto}" alt="Foto de ${e.t}" loading="lazy">`}</div><button type="button" class="estrella" data-a="album_fav" data-id="${e.id}" aria-pressed="${e.fav ? 'true' : 'false'}" aria-label="Mejor momento">${new Html('<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.700 5.800 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.800z"/></svg>')}</button><button type="button" class="estrella" data-a="album_ver" data-id="${e.id}" aria-label="Cambiar">${ico('editar')}</button></li>`)}</ol>${xs.length > n && h`<div class="fila centro">${boton('mas_tomo', '', 'Ver más', 'suave', { n: 'album' })}</div>`}` : vacio('Todavía está en blanco', 'Cuando suba de nivel o acabe un combate en la pantalla del máster, saldrá aquí.')}`;
};
const fechaLarga = f => { const [a, m, d] = f.split('-'); return `${+d} de ${'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')[m - 1]} de ${a}`; };

async function fotoAlbum(f) { // la encoge hasta que quepa en su ficha
  const im = await createImageBitmap(f).catch(() => null);
  if (!im) throw new Error('No puedo abrir esa imagen. Prueba con una JPG o PNG.');
  for (const lado of [900, 720, 560, 420]) for (const q of [.82, .66]) {
    const k = Math.min(1, lado / Math.max(im.width, im.height)), [c, g] = lienzo(Math.round(im.width * k), Math.round(im.height * k));
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    const u = c.toDataURL('image/jpeg', q);
    if (u.length < 150000) return u;
  }
  throw new Error('Esa foto no cabe. Prueba con otra.');
}
function formMomento(e = {}) {
  const c = capa(h`${campo('Título', entrada('t', e.t, 'maxlength="120" placeholder="El día que engañó al dragón"'))}${campo('Día', entrada('f', e.f || hoy(), 'type="date"'))}${campo('Qué pasó', area('x', e.x, 6))}<div class="campo"><span>Foto</span><div class="foto-album">${e.foto && h`<img src="${e.foto}" alt="La foto que tiene">`}</div><div class="fila">${boton('album_foto', 'fichero', e.foto ? 'Cambiar la foto' : 'Poner una foto', 'suave chico')}${e.foto && boton('album_sin_foto', 'borrar', 'Quitarla', 'suave chico')}</div></div>`, { titulo: e.id ? 'Cambiar' : 'Un momento para el recuerdo', pie: h`${e.id ? boton('album_quita', 'borrar', 'Borrar', 'suave', { id: e.id }) : boton('cerrar', '', 'Cancelar', 'suave')}${boton('album_ok', 'ok', 'Guardar')}` });
  c.e = e;
}

// ------------------------------------------------------------ el álbum en PDF
async function paginasAlbum(x, a) {
  await letras();
  const col = /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#8ab4f8', cab = await cabeceraHoja(x), paginas = [], M = 100, AN = 1654, AL = 2339;
  let g, y;
  const nueva = () => { const [c, q] = lienzo(AN, AL); paginas.push(c); g = q; g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, AN, AL); g.textAlign = 'left'; if (paginas.length === 1) { g.drawImage(cab, 0, 0, AN, 417); y = 470; } else { g.fillStyle = col; g.fillRect(0, 0, AN, 24); y = 90; } g.textAlign = 'right'; g.fillStyle = '#8a8478'; g.font = `500 26px ${TEXTO}`; g.fillText(`Álbum de ${x.nombre} · ${paginas.length}`, AN - M, AL - 50); g.textAlign = 'left'; };
  nueva();
  const an = (AN - 2 * M - 60) / 4;
  a.cuentas.forEach(([t, n], i) => { const q = M + i * (an + 20); g.fillStyle = mezcla(col, '#ffffff', .2); caja2(g, q, y, an, 150, 18); g.fill(); g.fillStyle = mezcla(col, '#101018', .55); g.textAlign = 'center'; g.font = `700 78px ${TITULO}`; g.fillText(n, q + an / 2, y + 84); g.fillStyle = '#4a4640'; g.font = `700 27px ${TEXTO}`; g.fillText(t, q + an / 2, y + 126, an - 20); });
  g.textAlign = 'left'; y += 210;
  for (const e of a.entradas.slice().reverse()) {
    const f = e.foto && await imagen(e.foto).catch(() => null), k = f ? Math.min(430 / f.naturalWidth, 360 / f.naturalHeight) : 0, fa = f ? f.naturalWidth * k : 0, fl = f ? f.naturalHeight * k : 0, ancho = AN - 2 * M - 110 - (f ? fa + 40 : 0);
    g.font = `800 40px ${TEXTO}`; const ts = parte(g, e.t, ancho); g.font = `500 32px ${TEXTO}`; const xs = e.x ? parte(g, e.x, ancho) : [];
    let hecho = 0;
    const alto = Math.max(96, 46 + ts.length * 46 + Math.min(xs.length, 40) * 42, fl) + 44;
    if (y + Math.min(alto, 700) > AL - 110) nueva();
    const color = cromo(e)[1], y0 = y;
    g.fillStyle = mezcla(color, '#101010', .85); g.beginPath(); g.arc(M + 40, y + 44, 40, 0, 7); g.fill(); trazo(g, cromo(e)[0], M + 40, y + 44, 46, '#fff', 2);
    if (e.fav) { g.fillStyle = '#e8b93f'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 19, z = i * .628 - 1.571; g.lineTo(M + 74 + r * Math.cos(z), y + 12 + r * Math.sin(z)); } g.fill(); }
    if (f) g.drawImage(f, AN - M - fa, y, fa, fl);
    g.fillStyle = '#7a7468'; g.font = `700 26px ${TEXTO}`; g.fillText(fechaLarga(e.f), M + 110, y + 24); y += 34;
    g.fillStyle = '#1c1812'; g.font = `800 40px ${TEXTO}`; ts.forEach(l => { g.fillText(l, M + 110, y + 36); y += 46; });
    g.font = `500 32px ${TEXTO}`; g.fillStyle = '#3a352c'; for (const l of xs) { if (y > AL - 120) { nueva(); hecho = 1; g.font = `500 32px ${TEXTO}`; g.fillStyle = '#3a352c'; } g.fillText(l, M + 110, y + 32); y += 42; }
    y = hecho ? y + 40 : Math.max(y, y0 + 96, y0 + fl) + 40;
  }
  return paginas;
}

const A_ALBUM = {
  album_nuevo() { formMomento(); },
  album_ver(d) { formMomento(S.al.entradas.find(e => e.id === d.id)); },
  async album_fav(d) { const e = S.al.entradas.find(y => y.id === d.id); await cambia(pide('album_poner', { ident: id(), eid: d.id, d: { fav: !e.fav } }), false); },
  async album_foto(d, b) { const e = b.closest('.capa'), [f] = await eligeFichero(false, 'image/*'); if (!f) return; e.foto = await fotoAlbum(f); $('.foto-album', e).innerHTML = h`<img src="${e.foto}" alt="La foto nueva">`.t; },
  album_sin_foto(d, b) { const e = b.closest('.capa'); e.foto = ''; $('.foto-album', e).innerHTML = ''; },
  async album_ok(d, b) {
    const e = b.closest('.capa'), x = { t: lee(e, 't'), f: lee(e, 'f') || hoy(), x: lee(e, 'x') };
    if (e.foto != null) x.foto = e.foto;
    const r = await pide('album_poner', { ident: id(), d: x, eid: e.e.id || null });
    cierra(e); await cambia(r);
  },
  async album_quita(d) { if (!await pregunta('¿Borrarlo del álbum?', 'No se puede deshacer.', 'Borrar', true)) return; const r = await pide('album_quitar', { ident: id(), eid: d.id }); cierraTodo(); await cambia(r); },
  async album_pdf() { const x = S.f, a = S.al, b = await esperando('Preparando el álbum…', async () => pdfDePaginas(await paginasAlbum(x, a))); await descarga(`Álbum de ${x.nombre}.pdf`, b); },
};
