'use strict';
// Registrar a los caídos: lo que lleva encima cada enemigo sale de quién es y de con qué atacaba. La primera vez que alguien mira,
// el aparato de quien dirige decide lo que hay y lo apunta en la ficha: f.lo = { m: monedas, o: [[id, nombre, cuántos]] }. Cuando no
// queda nada, f.sq = 1. Quien dirige puede ponerlo a mano antes (J.m.pers[id].lleva). Ojo: este fichero se carga antes que piezas.js
window.SAQUEO = K => {
  const { J, V, jefe, mio, ficha1, datos, heroeDe, visible, caido, lejos, guarda, suceso, nuevoId, entre, accion, dice } = K;
  const d1 = n => 1 + Math.floor(Math.random() * n), dados = (n, c) => Array.from({ length: n }, () => d1(c)).reduce((a, b) => a + b, 0), azar1 = xs => xs[Math.floor(Math.random() * xs.length)], nom = f => datos(f).n;
  const ARMA = /\b(cimitarra|ballesta|lanza|daga|honda|espada|espadon|arco|hacha|jabalina|garrote|maza|lucero|martillo|alabarda|estoque|baston|tridente|latigo|mayal|guadana|hoz|katana|sable|cuchillo|machete|pistola|mosquete|rifle|escopeta|red)\b/;
  const BESTIA = /\b(lobos?|ratas?|osos?|jabali|murcielagos?|serpientes?|cuervos?|raptor|perros?|gatos?|caballos?|leon|tigres?|aguilas?|halcon|buhos?|lagartos?|cocodrilos?|ciervos?|monos?|jerbos?|basilisco|quimera|hidra|arpia)\b/;
  // [cómo se reconoce, lo que puede llevar, monedas: sí o no]. La primera que encaje
  const CLASES = [
    [/\bdrag(on|ones|ona)\b/, ['Escama de dragón', 'Escama de dragón', 'Colmillo de dragón', 'Frasco de sangre de dragón', 'Gema engullida'], 1],
    [/\b(esqueletos?|zombis?|necrofagos?|fantasmas?|liche|vampiros?|sombras?|momias?|espectros?)\b/, ['Hueso grabado', 'Anillo de quien fue', 'Moneda muy antigua', 'Jirón de mortaja', 'Medallón ennegrecido', 'Diente de oro'], 1],
    [/\b(aranas?|escorpion(es)?|ciempies)\b/, ['Glándula de veneno', 'Ovillo de seda', 'Pata quitinosa'], 0],
    [/\b(elemental(es)?|cubo|limo|gargolas?|golem|mimico|armadura animada)\b/, ['Núcleo que aún palpita', 'Cristal tibio', 'Cosa a medio digerir', 'Fragmento de piedra viva'], 0],
    [/\bhombre (lobo|lagarto|rata|oso)\b/, ['Amuleto de hueso', 'Mechón de pelo', 'Bolsa de hierbas', 'Talismán de la tribu'], 1],
    [BESTIA, ['Piel en buen estado', 'Colmillos', 'Carne para dos días', 'Garra afilada'], 0],
    [/\b(mago|maga|brujo|bruja|hechicer[oa]|cultista|acolito|sacerdote)\b/, ['Pergamino antiguo', 'Componentes de conjuro', 'Símbolo sagrado', 'Cuaderno de notas', 'Frasco de tinta', 'Poción de curación'], 1],
  ];
  const GENTE = ['Poción de curación', 'Antorcha', 'Cuerda de cáñamo', 'Llave oxidada', 'Raciones de viaje', 'Carta arrugada', 'Dados trucados', 'Anillo de plata', 'Odre de vino', 'Mapa roto', 'Ganzúas', 'Colgante con un retrato', 'Frasco de aceite'];
  const JOYAS = ['Poción de curación superior', 'Diamante', 'Espada con runas', 'Cáliz de oro', 'Varita sin nombre', 'Capa bordada', 'Llave con un sello', 'Rubí pequeño', 'Anillo con blasón', 'Bolsa de gemas'];
  const sinNada = f => !!f.sq || !!f.lo && !f.lo.m && !f.lo.o.length, cuerpo1 = f => f && f.t !== 'h' && !f.amo && caido(f) && visible(f);
  const limpia = (m, o) => ({ m: entre(Math.round(+m) || 0, 0, 99999), o: o.filter(y => y[0]).slice(0, 14).map(([n, c]) => [nuevoId(), String(n).trim().slice(0, 60), entre(Math.round(+c) || 1, 1, 99)]) });
  function inventa(f) { // solo en el aparato de quien dirige
    const p = J.m.pers[f.id] || {}, t = normal(`${f.f || ''} ${f.n || ''}`), max = +p.max || 8, c = CLASES.find(y => y[0].test(t)), o = [], mete = (n, v = 1) => { const ya = o.find(y => y[0] === n); if (ya) ya[1] += v; else o.push([n, v]); };
    if (p.lleva) return limpia(p.lleva.m, p.lleva.o);
    if (!c || c[2]) (p.at || []).forEach((a, i) => { const n = String(a).split(':')[0].trim(), q = normal(n); if (!ARMA.test(q) || i && Math.random() < .35) return; mete(n); if (/\barco\b/.test(q)) mete('Flecha', 4 + d1(8)); if (/ballesta/.test(q)) mete('Virote', 4 + d1(8)); });
    for (let i = 0; i < (max > 40 ? 2 : 1); i++) if (Math.random() < .75) mete(azar1(c ? c[1] : GENTE));
    if (f.jefe || p.jefe || max > 100) mete(azar1(JOYAS));
    const m = c && !c[2] ? 0 : max <= 20 ? dados(2, 6) : max <= 60 ? dados(5, 8) : max <= 120 ? dados(10, 10) : dados(20, 12);
    return limpia(m * (f.jefe || p.jefe ? 2 : 1), o);
  }
  const gasta1 = h1 => { const t = J.s.turno; if (!t) return true; if (K.suTurno() !== h1.id || t.toca?.[h1.id] === t.ronda) return false; t.toca = { ...t.toca, [h1.id]: t.ronda }; return true; };
  const da = (id, que, c) => { J.s.buzon = [...J.s.buzon, { id: nuevoId(), para: id, que: 'da', o: que, c }].slice(-80); V.cuenta(id, que === '¤' ? 'm' : 'o', c); };
  const lista = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`, cosa = ([, n, c]) => c > 1 ? `${n} ×${c}` : n, monedas = m => `${m} ${m === 1 ? 'moneda' : 'monedas'}`;
  function cumple(que, d, ev, suya) {
    if (que === '@abre' && d.b) d = { ...d, q: 'todo' }; else if (que !== '@saquea') return false; // «@abre» es como lo piden las versiones anteriores
    const h1 = ficha1(d.i), f = ficha1(d.b); if (!h1 || h1.t !== 'h' || caido(h1) || !suya(d.i) || V.quieto(h1) || !cuerpo1(f) || lejos(h1, f) > 1 || f.sq) return true;
    if (J.s.turno && K.suTurno() !== h1.id) return true;
    if (!f.lo) { // abrirlo es lo que gasta la acción: después, cada uno coge lo que quiera en su turno
      if (!gasta1(h1)) return true;
      f.lo = inventa(f); const n = entre(+ev.n || 0, 0, 40); if (n >= 15 && f.lo.o.length < 14) { f.lo.o.push([nuevoId(), azar1(GENTE), 1]); dice(`${nom(h1)} registra a ${f.n} y encuentra algo que llevaba escondido.`); } else dice(`${nom(h1)} registra a ${f.n}${f.lo.m || f.lo.o.length ? '' : ' y no lleva nada'}.`);
    }
    const lo = f.lo;
    if (d.q === 'uno') { const o = lo.o.find(y => y[0] === d.o); if (o) { lo.o = lo.o.filter(y => y !== o); da(h1.id, o[1], o[2]); dice(`${nom(h1)} se queda con ${cosa(o)}.`); } }
    else if (d.q === 'monedas' && lo.m) { da(h1.id, '¤', lo.m); dice(`${nom(h1)} se queda con ${monedas(lo.m)}.`); lo.m = 0; }
    else if (d.q === 'reparte' && lo.m) { const xs = J.s.fs.filter(y => y.t === 'h' && heroeDe(y.id)), orden = [h1, ...xs.filter(y => y.id !== h1.id)], c = Math.floor(lo.m / orden.length); orden.forEach((y, i) => { const v = c + (i < lo.m % orden.length ? 1 : 0); if (v) da(y.id, '¤', v); }); dice(`${nom(h1)} reparte ${monedas(lo.m)} entre todos.`); lo.m = 0; }
    else if (d.q === 'todo' && (lo.m || lo.o.length)) { for (const o of lo.o) da(h1.id, o[1], o[2]); if (lo.m) da(h1.id, '¤', lo.m); suceso('@botin', lista([...lo.o.map(cosa), ...(lo.m ? [monedas(lo.m)] : [])]), { p: f.xy, a: h1.id }); lo.o = []; lo.m = 0; }
    if (sinNada(f)) { f.sq = 1; delete f.lo; }
    guarda(); return true;
  }
  const anima = (que, d) => { if (que !== '@saquea') return false; const f = ficha1(d.b); if (f && d.q === 'mira') { K.pon1('fx-tesoro', K.medio(f), 1500, {}, '<i></i>'.repeat(8)); suena('dado'); } return true; };
  // ------------------------------------------------------------ lo que se ve
  const puede1 = h1 => h1.t === 'h' && !caido(h1) && (jefe() || mio(h1.id)), heroeCerca = f => { const xs = J.s.fs.filter(y => puede1(y) && lejos(y, f) <= 1), t = J.s.turno && K.suTurno(); return xs.find(y => y.id === t) || xs.find(y => y.id === J.quien1) || xs[0]; };
  const cercaDe = h1 => J.s.fs.filter(f => cuerpo1(f) && !sinNada(f) && lejos(h1, f) <= 1);
  function dentro(f, h1) {
    if (sinNada(f)) return h`<p class="centrada">Ya no queda nada.</p>`; const lo = f.lo; if (!lo) return h`<p class="centrada">Registrando…</p>`;
    const dt = { i: h1.id, b: f.id }, varios = J.s.fs.filter(y => y.t === 'h' && heroeDe(y.id)).length > 1;
    return h`<p>${nom(h1)} registra el cuerpo. Toca lo que quieras coger.</p>${lo.o.length > 0 && h`<div class="bolsa">${lo.o.map(o => h`<button type="button" class="cosa" data-a="sa_coge" data-q="uno" data-o="${o[0]}" data-i="${h1.id}" data-b="${f.id}">${dibujoCosa(o[1], 'objetos')}${o[2] > 1 && h`<i>${o[2]}</i>`}<b>${o[1]}</b></button>`)}</div>`}${lo.m > 0 && h`<div class="opciones">${opcion('sa_coge', 'llevar', `Coger ${monedas(lo.m)}`, 'A la bolsa', { ...dt, q: 'monedas' })}${varios && opcion('sa_coge', 'heroes', 'Repartir las monedas', 'A partes iguales entre los héroes', { ...dt, q: 'reparte' })}</div>`}${lo.o.length + (lo.m ? 1 : 0) > 1 && h`<div class="fila">${boton('sa_coge', 'objetos', 'Cogerlo todo', '', { ...dt, q: 'todo' })}</div>`}`;
  }
  let abierto = null;
  function pinta() { // la ventana cambia sola si otro coge algo
    const e = $('.capa.j-saqueo'); if (!e || !abierto) return; const f = ficha1(abierto.b), h1 = ficha1(abierto.i); if (!f || !h1 || !caido(f)) return cierraTodo();
    const t = JSON.stringify([f.lo, f.sq]); if (t === abierto.t) return; abierto.t = t; $('.cuerpo', e).innerHTML = val(dentro(f, h1));
  }
  async function abre(f, h1) {
    if (sinNada(f)) return aviso(`${f.n} ya no lleva nada.`); const t = J.s.turno;
    if (t && K.suTurno() !== h1.id) return aviso('En combate, en su turno.'); if (V.quieto(h1)) return aviso('Ahora no puede.');
    if (!f.lo && t?.toca?.[h1.id] === t?.ronda && t) return aviso('Este turno ya ha hecho otra cosa. Podrá en el siguiente.');
    abierto = { b: f.id, i: h1.id, t: JSON.stringify([f.lo, f.sq]) }; capa(dentro(f, h1), { titulo: f.n, clase: 'chica j-saqueo' });
    if (!f.lo) await suceso('@saquea', '', { i: h1.id, b: f.id, q: 'mira' }, tirar('1d20+2').total);
  }
  const A = {
    async sa_mira(d) { // desde el héroe o desde el cuerpo
      const x = ficha1(d.b || J.elegida); if (!x) return; cierraTodo();
      if (x.t !== 'h') { const h1 = heroeCerca(x); return h1 ? abre(x, h1) : aviso('Acerca a un héroe para registrarlo.'); }
      J.quien1 = x.id; const xs = cercaDe(x); if (!xs.length) return aviso('No hay ningún cuerpo al lado.'); if (xs.length === 1) return abre(xs[0], x);
      capa(h`<div class="opciones">${xs.map(f => opcion('sa_mira', 'buscar', f.n, f.lo ? 'Ya está abierto' : '', { b: f.id }))}</div>`, { titulo: '¿A quién registras?', clase: 'chica' });
    },
    async sa_coge(d) { const e = $('.capa.j-saqueo'); if (e?.dataset.va) return; if (e) { e.dataset.va = 1; setTimeout(() => delete e.dataset.va, 350); } await suceso('@saquea', '', { i: d.i, b: d.b, q: d.q, ...(d.o && { o: d.o }) }); if (d.q === 'todo') cierraTodo(); },
    sa_pon() { // quien dirige decide lo que lleva alguien
      const f = ficha1(J.elegida), p = f && J.m.pers[f.id]; if (!p) return; const lo = f.lo ? { m: f.lo.m, o: f.lo.o.map(y => [y[1], y[2]]) } : p.lleva || { m: '', o: [] };
      capa(h`<p class="nota">Lo que encontrarán al registrarlo. Si no escribes nada, sale solo según quién sea.</p>${campo('Cosas, separadas por comas', entrada('o', lo.o.map(([n, c]) => c > 1 ? `${n} x${c}` : n).join(', '), 'maxlength="400" placeholder="Llave de la cripta, Poción de curación x2"'))}${campo('Monedas', entrada('m', lo.m, 'inputmode="numeric" maxlength="5" placeholder="0"'))}`, { titulo: `Lo que lleva ${f.n}`, clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('sa_pon_ok', 'ok', 'Guardar', '', { id: f.id })}` });
    },
    sa_pon_ok(d, b) {
      const e = b.closest('.capa'), f = ficha1(d.id), p = f && J.m.pers[f.id]; if (!p) return cierraTodo(); const o = lee(e, 'o').split(',').map(y => y.trim()).filter(Boolean).slice(0, 14).map(y => { const q = /^(.*\S)\s*[x×]\s*(\d{1,2})$/i.exec(y); return q ? [q[1].slice(0, 60), entre(+q[2], 1, 99)] : [y.slice(0, 60), 1]; }), m = entre(parseInt(lee(e, 'm')) || 0, 0, 99999);
      cierraTodo(); if (o.length || m) { p.lleva = { m, o }; delete f.sq; if (f.lo) f.lo = limpia(m, o); } else { delete p.lleva; delete f.lo; delete f.sq; } guarda(); aviso(o.length || m ? 'Guardado. Solo lo sabes tú.' : 'Saldrá solo al registrarlo.');
    },
  };
  // el botón del héroe que tiene un cuerpo al lado, el del propio cuerpo, y el de quien dirige
  const boton1 = f => puede1(f) && cercaDe(f).length > 0 && accion('sa_mira', 'buscar', 'Registrar', {}, 'ya'), botonCuerpo = f => cuerpo1(f) && !sinNada(f) && (jefe() || J.s.fs.some(y => y.t === 'h' && mio(y.id))) && accion('sa_mira', 'buscar', 'Registrar', { b: f.id }, 'ya'), botonMaster = f => f.t !== 'h' && !f.amo && accion('sa_pon', 'objetos', 'Lo que lleva');
  const toca = f => { if (jefe() || !cuerpo1(f) || sinNada(f)) return false; const h1 = heroeCerca(f); if (!h1) return false; abre(f, h1).catch(e => aviso(e.message, true)); return true; }; // un jugador que toca un cuerpo que tiene al lado
  const quedan = () => J.s.fs.filter(f => cuerpo1(f) && f.k === 'enemigo' && !sinNada(f)).length;
  return { A, cumple, anima, pinta, boton: boton1, botonCuerpo, botonMaster, toca, quedan, brilla: f => cuerpo1(f) && !sinNada(f), inventa };
};
