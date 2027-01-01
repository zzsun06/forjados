'use strict';
// Mecánicas de combate: las maniobras que elige cada uno, las reglas que saltan solas y lo que puede soltar quien dirige.
// Como el resto del tablero, lo resuelve el aparato de quien dirige. Ojo: este fichero se carga antes que piezas.js
window.MECANICAS = K => {
  const { J, V, E, F, jefe, lleva, ficha1, datos, heroeDe, todas, visible, caido, lejos, celdasDe, talla, guarda, suceso, aplica, nuevoId, entre, accion } = K;
  const d1 = n => 1 + Math.floor(Math.random() * n), dados = (n, c) => Array.from({ length: n }, () => d1(c)).reduce((a, b) => a + b, 0), nom = f => datos(f).n, dice = t => E.dice(t), azar1 = xs => xs[Math.floor(Math.random() * xs.length)];
  const aliados = (a, b) => (a.k === 'enemigo') === (b.k === 'enemigo'), vivas = () => todas().filter(f => visible(f) && !caido(f)), nivelDe = f => +heroeDe(f.id)?.x.nivel || 1;
  const BESTIA = /lobo|rata|arana|oso|jabali|murcielago|serpiente|cuervo|raptor|perro|gato|caballo|leon|tigre|aguila|halcon|buho|lagarto|cocodrilo|ciervo|mono|jerbo/;
  // [nombre, qué hace, a quién: '' (nadie), 'e' enemigo al lado, 'a' aliado al lado, 'l' enemigo a distancia]
  const MANI = {
    guardia: ['Defenderse', 'Cuesta darle hasta su próximo turno', ''], retirada: ['Retirarse con cuidado', 'Se aleja sin que le peguen por la espalda', ''], levanta: ['Levantarse', 'Se pone en pie', ''], apunta: ['Apuntar', 'El próximo ataque, con ventaja', ''], furia: ['Atacar a lo loco', 'Ventaja al atacar, pero también para quien le ataque', ''], esconde: ['Esconderse', 'Si sale bien, cuesta darle', ''], antorcha: ['Encender una antorcha', 'Ve más lejos en la niebla y de noche', ''], grito: ['Grito de guerra', 'Anima a los que estén cerca. Una vez por combate', ''], heroico: ['Momento heroico', 'Ventaja y recupera vida. Una vez por partida', ''], rastrea: ['Buscar trampas', 'Descubre las que haya a seis metros', ''],
    derriba: ['Derribar', 'Lo tira al suelo', 'e'], agarra: ['Agarrar', 'No puede moverse de ahí', 'e'], desarma: ['Desarmar', 'Ataca peor dos turnos', 'e'], finta: ['Hacer una finta', 'Será más fácil darle', 'e'], arena: ['Echarle arena a los ojos', 'No ve: ataca mal y es fácil darle', 'e'], asusta: ['Intimidar', 'Lo asusta y ataca peor', 'l'], provoca: ['Provocar', 'Irá a por quien le provoca', 'l'], carga: ['Cargar', 'Corre en línea recta, golpea y empuja', 'l'], rinde: ['Pedir que se rinda', 'Si está malherido, puede dejar de pelear', 'l'], doma: ['Domar', 'Una bestia malherida puede unirse a ti', 'e'],
    ayuda: ['Ayudar', 'Su próximo ataque, con ventaja', 'a'], cura: ['Primeros auxilios', 'Levanta a un caído o corta veneno y sangre', 'a'], cambia: ['Cambiar de sitio', 'Se cruzan las posiciones', 'a'],
  };
  const ESTADOS = { 'en guardia': ['🛡️', '#9fd0ff', 'Cuesta darle'], inspirado: ['⭐', '#ffe45c', 'Su próximo ataque va con ventaja'], apuntando: ['🎯', '#ff9a7a', 'Su próximo ataque va con ventaja'], furia: ['😤', '#ff6a4a', 'Ventaja al atacar, y también para quien le ataca'], retirada: ['💨', '#cfe8ff', 'Nadie le pega al alejarse'], agarrado: ['🤼', '#d8b080', 'No puede moverse'], desarmado: ['✋', '#d0d0d0', 'Ataca con desventaja'], distraído: ['❓', '#ffd9a0', 'Es más fácil darle'], cegado: ['🙈', '#c0b090', 'Ataca mal y es fácil darle'], provocado: ['💢', '#ff7a7a', 'Va a por quien le provocó'], antorcha: ['🔦', '#ffc86a', 'Ve más lejos'] };
  Object.assign(V.ESTADO, ESTADOS);

  // ------------------------------------------------------------ las reglas que saltan solas
  const dir = (a, b) => [0, 1].map(i => Math.sign(b.xy[i] + (talla(b) - 1) / 2 - a.xy[i] - (talla(a) - 1) / 2));
  function flanquea(a, b) { if (lejos(a, b) > 1) return false; const [x, y] = dir(a, b); return vivas().some(c => c.id !== a.id && c.id !== b.id && aliados(a, c) && !aliados(c, b) && lejos(c, b) <= 1 && !V.quieto(c) && dir(b, c)[0] === x && dir(b, c)[1] === y); }
  function ventaja(a, b) { // 1 con ventaja, -1 con desventaja. Una de cada se anulan
    const bien = K.cuerpo().ventaja(a, b) > 0 || V.tiene(a, 'inspirado', 'apuntando', 'furia') || V.tiene(b, 'dormido', 'aturdido', 'apresado', 'derribado', 'agarrado', 'distraído', 'cegado', 'furia') || flanquea(a, b);
    const mal = V.tiene(a, 'envenenado', 'asustado', 'derribado', 'desarmado', 'cegado', 'agarrado') || V.tiene(b, 'invisible', 'en guardia') || K.efectos().ciego(a) || K.efectos().ciego(b) || K.efectos().deNoche() && lejos(a, b) > 5 && !K.efectos().alumbrado(b) || J.s.tiempo === 'tormenta' && lejos(a, b) > 2; return (bien ? 1 : 0) - (mal ? 1 : 0);
  }
  function cobertura(a, b) { // algo que estorba pegado a quien recibe, en la línea del disparo
    const n = Math.max(Math.abs(a.xy[0] - b.xy[0]), Math.abs(a.xy[1] - b.xy[1])); if (n < 2 || K.cuerpo().H(a) > K.cuerpo().H(b) || b.al) return 0; const g = TABLEROS.plano(J.s.fondo)?.g; if (!g) return 0;
    for (let i = Math.max(1, n - 2); i < n; i++) { const x = Math.round(a.xy[0] + (b.xy[0] - a.xy[0]) * i / n), y = Math.round(a.xy[1] + (b.xy[1] - a.xy[1]) * i / n); if ('ot'.includes(g[y]?.[x] || '.')) return 2; } return 0;
  }
  function trasAtaque(a, b, d, da) { // a ha atacado a b
    for (const e of ['inspirado', 'apuntando']) if (a?.est?.[e]) V.pone(a, e, 0); if (!a || !b) return; const t = J.s.turno;
    if (d.r === 1) { const k = d1(3); if (k === 1) { V.pone(a, 'derribado', 1); dice(`¡Pifia! ${nom(a)} tropieza y acaba en el suelo.`); } else if (k === 2) { V.pone(a, 'desarmado', 1); dice(`¡Pifia! A ${nom(a)} se le escurre el arma.`); } else { V.pone(a, 'distraído', 1); dice(`¡Pifia! ${nom(a)} se queda al descubierto.`); } return; }
    if (!da || caido(b)) return;
    if (d.r === 20) { const [e, n, x] = azar1([['sangrando', 3, 'empieza a sangrar'], ['derribado', 1, 'cae de espaldas'], ['aturdido', 1, 've las estrellas'], ['desarmado', 2, 'pierde el arma']]); V.pone(b, e, n); dice(`¡Golpe crítico! ${nom(b)} ${x}.`); }
    if (t && !aliados(a, b) && a.k !== 'enemigo') { const c = t.combo?.a === b.id && t.combo.r === t.ronda ? t.combo : { a: b.id, r: t.ronda, q: [] }; if (!c.q.includes(a.id)) { c.q = [...c.q, a.id]; t.combo = c; if (c.q.length > 1) { const n = dados(c.q.length - 1, 4); aplica(b.id, n, a.id); suceso('@combo', '', { a: b.id, n: c.q.length }); } } }
  }
  function oportunidad(f, de) { // se aleja de alguien que podía pegarle
    const t = J.s.turno; if (!t || V.tiene(f, 'retirada', 'invisible')) return; const antes = { ...f, ...(Array.isArray(de) ? { xy: de } : de) };
    for (const q of vivas()) {
      if (q.id === f.id || aliados(q, f) || q.k === 'neutral' || lejos(q, antes) > 1 || lejos(q, f) <= 1 || V.quieto(q) || V.tiene(q, 'derribado', 'cegado', 'asustado') || t.reac?.[q.id] === t.ronda) continue;
      t.reac = { ...t.reac, [q.id]: t.ronda }; const at = (J.m.pers[q.id]?.at || []).find(x => !K.LEJOS.test(x.split(':')[0])), z = at?.match(/([+-]\d+) a impactar(?:, (\d+)d(\d+)([+-]\d+)?)?/), r = d1(20), total = r + (z ? +z[1] : 3 + Math.ceil(nivelDe(q) / 4));
      if (r === 20 || r > 1 && total >= (+datos(f).ca || 10)) { const n = Math.max(1, z?.[2] ? dados(Math.min(6, +z[2]), +z[3]) + (+z[4] || 0) : d1(8) + 2); dice(`${nom(f)} le da la espalda a ${nom(q)}, que aprovecha y le alcanza.`); aplica(f.id, n, q.id); } else dice(`${nom(f)} se aleja y ${nom(q)} falla por poco.`);
      if (caido(f)) return;
    }
  }
  function alMorir(f) { // si cae el jefe, los suyos se asustan
    if (f.k !== 'enemigo' || !f.jefe) return; const xs = vivas().filter(y => y.k === 'enemigo' && y.id !== f.id); for (const y of xs) V.pone(y, 'asustado', 3); if (xs.length) dice(`Ha caído ${nom(f)}. Los suyos se miran sin saber qué hacer.`);
  }
  function ronda() { const r = J.s.reloj; if (!r || r.n < 1) return; r.n--; if (r.n < 1) { suceso('@reloj', r.t, {}); } J.s.reloj = { ...r }; }
  const vision = f => { const n = J.s.tiempo === 'bruma' ? 5 : J.s.hora === 'noche' && !K.efectos().alumbrado(f) ? 7 : 9; return n + (V.tiene(f, 'antorcha') ? 4 : 0) - (V.tiene(f, 'cegado') ? n - 1 : 0); };
  const objetivo = (f, xs) => { const p = f.est?.provocado && xs.find(y => y.id === f.prov); return p ? [p, ...xs.filter(y => y !== p)] : xs; };

  // ------------------------------------------------------------ las maniobras
  const marca1 = f => { const t = J.s.turno; if (!t || f.t !== 'h' && !f.amo) return true; if (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda) return false; t.toca = { ...t.toca, [f.id]: t.ronda }; return true; };
  const aguanta = f => f.t === 'h' ? 12 : 9 + Math.min(9, Math.round((J.m.pers[f.id]?.max || 8) / 14)) + (f.jefe ? 3 : 0), malherido = f => { const x = datos(f); return x.pg / x.max <= .5; };
  const trampasV = () => J.s.cosas?.$t || [], ponV = xs => { J.s.cosas = { ...J.s.cosas, $t: xs }; }, quitaTrampa = xy => { if (trampasV().length) ponV(trampasV().filter(c => c.join() !== xy.join())); };
  function hace(f, k, b, n) { // en el aparato de quien dirige. Devuelve si se ha podido hacer
    const [, , a] = MANI[k] || []; if (a == null || caido(f) || V.tiene(f, 'dormido', 'aturdido') || a && (!b || b === f)) return false; const yo = nom(f), el = b && nom(b), ok = b && n >= aguanta(b);
    if ((a === 'e' || a === 'l') && (caido(b) || aliados(f, b) && b.k !== 'neutral') || (a === 'e' || a === 'a') && lejos(f, b) > 1 || a === 'a' && !aliados(f, b) || a === 'l' && lejos(f, b) > 8) return false;
    if (!marca1(f)) return false; const falla = t => dice(`${yo} ${t}, pero no le sale.`);
    ({
      guardia() { V.pone(f, 'en guardia', 1); dice(`${yo} se pone en guardia.`); }, retirada() { V.pone(f, 'retirada', 1); dice(`${yo} se retira sin bajar la guardia.`); }, levanta() { V.pone(f, 'derribado', 0); V.pone(f, 'agarrado', 0); dice(`${yo} se pone en pie.`); },
      apunta() { V.pone(f, 'apuntando', 2); dice(`${yo} respira hondo y apunta.`); }, furia() { V.pone(f, 'furia', 1); dice(`${yo} se lanza sin pensar en defenderse.`); }, antorcha() { V.pone(f, 'antorcha', 20); dice(`${yo} enciende una antorcha.`); },
      esconde() { if (n >= 12) { V.pone(f, 'invisible', 2); dice(`${yo} desaparece entre las sombras.`); } else falla('intenta esconderse'); },
      grito() { const t = J.s.turno; if (t?.grito?.includes(f.id)) return dice(`${yo} grita otra vez, pero ya no impresiona.`); if (t) t.grito = [...(t.grito || []), f.id]; const xs = vivas().filter(y => aliados(f, y) && y.k !== 'neutral' && lejos(f, y) <= 4); for (const y of xs) V.pone(y, 'bendecido', 2); dice(`${yo} lanza un grito de guerra. ¡Arriba todos!`); },
      heroico() { if (J.s.heroicos?.includes(f.id)) return dice(`${yo} ya ha tenido su momento en esta partida.`); J.s.heroicos = [...(J.s.heroicos || []), f.id]; V.pone(f, 'inspirado', 3); for (const e of ['asustado', 'aturdido', 'derribado', 'cegado']) V.pone(f, e, 0); aplica(f.id, -(d1(8) + 2)); suceso('@heroico', yo, { a: f.id }); },
      rastrea() { const xs = (J.m.trampas || []).filter(t => lejos(f, { xy: t.xy }) <= 4).map(t => t.xy), ve = n >= 10 ? xs.filter(x => !trampasV().some(c => c.join() === x.join())) : []; if (ve.length) { ponV([...trampasV(), ...ve].slice(-40)); dice(`${yo} descubre ${ve.length > 1 ? `${ve.length} trampas` : 'una trampa'}. ¡Quietos!`); } else dice(`${yo} mira bien el suelo y no ve nada raro.`); },
      derriba() { ok && talla(b) - talla(f) < 2 ? (V.pone(b, 'derribado', 1), dice(`${yo} tira a ${el} al suelo.`)) : falla(`intenta derribar a ${el}`); }, agarra() { ok && talla(b) - talla(f) < 2 ? K.cuerpo().atrapa(f, b) ? dice(`${yo} agarra a ${el} y lo levanta del suelo.`) : (V.pone(b, 'agarrado', 2), dice(`${yo} agarra a ${el} y no lo suelta.`)) : falla(`intenta agarrar a ${el}`); }, desarma() { ok ? (V.pone(b, 'desarmado', 2), dice(`${yo} le quita el arma de un golpe a ${el}.`)) : falla(`intenta desarmar a ${el}`); },
      finta() { ok ? (V.pone(b, 'distraído', 1), dice(`${el} cae en la finta de ${yo}.`)) : falla('hace una finta'); }, arena() { ok ? (V.pone(b, 'cegado', 1), dice(`${yo} le echa arena a los ojos a ${el}.`)) : falla(`le tira arena a ${el}`); }, asusta() { ok ? (V.pone(b, 'asustado', 2), dice(`${el} ve la cara de ${yo} y retrocede.`)) : falla(`intenta asustar a ${el}`); },
      provoca() { if (n >= 8) { b.prov = f.id; V.pone(b, 'provocado', 2); dice(`${yo} se ríe de ${el}, que solo tiene ojos para ${yo}.`); } else falla(`intenta provocar a ${el}`); },
      rinde() { if (b.jefe || !malherido(b)) dice(`${el} se ríe de la idea de rendirse.`); else if (ok) { b.k = 'neutral'; b.est = {}; const t = J.s.turno; if (t && K.suTurno() !== b.id) { const ya = K.suTurno(); t.orden = t.orden.filter(i => i !== b.id); t.i = Math.max(0, t.orden.indexOf(ya)); } dice(`${el} tira el arma y se rinde.`); } else falla(`pide a ${el} que se rinda`); },
      doma() { const p = J.m.pers[b.id]; if (!BESTIA.test(normal(`${b.f} ${b.n}`)) || b.jefe) dice(`${el} no es una bestia que se pueda domar.`); else if (!malherido(b)) dice(`${el} todavía tiene demasiadas fuerzas.`); else if (f.t === 'h' && J.s.fs.filter(y => y.amo === f.id).length >= 3) dice(`${yo} ya lleva demasiados animales.`); else if (ok && p) { Object.assign(b, { k: 'amigo', est: {}, sq: 1 }, f.t === 'h' ? { amo: f.id, masc: { pg: p.pg, max: p.max, ca: p.ca, vel: p.vel, at: p.at } } : {}); dice(`${yo} le tiende la mano a ${el}. ¡Ahora está de vuestro lado!`); } else falla(`intenta calmar a ${el}`); },
      carga() { const dx = b.xy[0] - f.xy[0], dy = b.xy[1] - f.xy[1], d = lejos(f, b), u = [Math.sign(dx), Math.sign(dy)]; if (d < 2 || dx && dy && Math.abs(dx) !== Math.abs(dy) || talla(f) > 1) return dice(`${yo} no tiene sitio para cargar: hace falta ir en línea recta.`); const de = [...f.xy]; for (let i = 1; i < d; i++) { const q = [f.xy[0] + u[0], f.xy[1] + u[1]]; if (!K.cabeEn(f, q) || Math.abs(F.alt(q) - F.alt(f.xy)) > 1 || vivas().some(y => y !== f && celdasDe(y).some(c => c.join() === q.join()))) break; f.xy = q; } F.cruza(f, de); if (lejos(f, b) > 1) return dice(`${yo} carga, pero algo le corta el paso.`); if (n < aguanta(b) - 2) return dice(`${yo} carga contra ${el}, que se aparta a tiempo.`); dice(`${yo} arrolla a ${el}.`); aplica(b.id, dados(2, 6), f.id); if (!caido(b) && talla(b) - talla(f) < 2) F.desliza(b, u, 2); },
      ayuda() { V.pone(b, 'inspirado', 2); dice(`${yo} le echa una mano a ${el}.`); }, cura() { for (const e of ['envenenado', 'sangrando', 'en llamas']) if (b.est?.[e]) V.pone(b, e, 0); if (caido(b)) { if (b.t === 'h') { aplica(b.id, -1); dice(`${yo} consigue que ${el} abra los ojos.`); } else dice(`${yo} ya no puede hacer nada por ${el}.`); } else dice(`${yo} le venda las heridas a ${el}.`); },
      cambia() { if (talla(f) !== talla(b)) return dice(`${yo} y ${el} no caben.`); [f.xy, b.xy] = [[...b.xy], [...f.xy]]; dice(`${yo} y ${el} se cambian de sitio.`); },
    })[k]();
    return true;
  }
  function enemigo(f, r) { if (lejos(f, r) > 1 || Math.random() > .18 || V.tiene(r, 'derribado', 'agarrado', 'desarmado')) return false; return hace(f, azar1(['derriba', 'agarra', 'desarma', 'finta']), r, d1(20) + 2 + talla(f)); } // los que juegan solos también tienen trucos

  // ------------------------------------------------------------ lo que puede soltar quien dirige
  const SUCESOS = {
    terremoto: ['Terremoto', 'Tira a la gente al suelo y derriba lo que esté de pie', () => { let n = 0; for (const f of vivas()) if (talla(f) < 3 && d1(20) < 11) V.pone(f, 'derribado', 1); for (const c of TABLEROS.plano(J.s.fondo)?.cosas || []) if (n < 4 && ['columna', 'estatua', 'estante'].includes(c[0]) && E.que(c[1], c[2]) === c[0] && Math.random() < .4) { n++; E.dana(c[1], c[2], 99, null); } return 'El suelo tiembla bajo vuestros pies.'; }],
    piedras: ['Lluvia de piedras', 'Caen rocas cerca del grupo', () => { for (const f of vivas().filter(f => f.t === 'h').slice(0, 5)) { if (d1(20) < 11) aplica(f.id, dados(2, 6)); } return 'Caen piedras del cielo. ¡Cubríos!'; }], flechas: ['Lluvia de flechas', 'Desde algún sitio os disparan', () => { for (const f of vivas().filter(f => f.t === 'h')) if (d1(20) + 4 >= (+datos(f).ca || 10)) aplica(f.id, d1(6)); return 'Una nube de flechas cae sobre el grupo.'; }],
    estampida: ['Estampida', 'Arrolla a quien esté en campo abierto', () => { const u = azar1([[1, 0], [-1, 0]]); for (const f of vivas().filter(f => talla(f) < 2 && d1(20) < 12)) { aplica(f.id, d1(6)); if (!caido(f)) F.desliza(f, u, 2); } return 'Una estampida cruza a toda velocidad.'; }], fuego: ['Se declara un incendio', 'Arden varias cosas del mapa', () => { const p = TABLEROS.plano(J.s.fondo); let n = 0; for (let i = 0; i < 400 && n < 4; i++) if (E.prende(Math.floor(Math.random() * J.s.cols), Math.floor(Math.random() * J.s.filas))) n++; return n && p ? 'Huele a humo. ¡Fuego!' : 'Huele a humo, pero no se ve nada arder.'; }],
    refuerzos: ['Llegan refuerzos', 'Dos enemigos más, como los que ya hay', () => { const y = azar1(vivas().filter(f => f.k === 'enemigo' && !f.jefe)); if (!y) return 'Se oyen pasos a lo lejos, pero no viene nadie.'; for (let i = 0; i < 2; i++) { const p = J.m.pers[y.id], f = { id: nuevoId(), t: 'n', n: `${y.n.replace(/ \d+$/, '')} ${7 + i + d1(40)}`, f: y.f, q: y.q, k: 'enemigo', v: 1, xy: K.hueco(J.s.cols - 3, Math.floor(J.s.filas / 2) + i * 2, talla(y)), ...(y.z ? { z: y.z } : {}) }; J.m.pers[f.id] = { ...p, pg: p.max, jefe: undefined }; J.s.fs.push(f); K.alTurno(f.id); } return '¡Llegan refuerzos enemigos!'; }],
    apagon: ['Se va la luz', 'Cae la noche y baja la niebla', () => { J.s.hora = 'noche'; J.s.niebla = true; return 'De golpe, todo se queda a oscuras.'; }], calma: ['Una luz que cura', 'El grupo recupera algo de vida', () => { for (const f of vivas().filter(f => f.t === 'h')) aplica(f.id, -dados(2, 4)); return 'Una luz cálida os envuelve un instante.'; }], valor: ['El grupo se crece', 'Todos los héroes, con ventaja', () => { for (const f of vivas().filter(f => f.t === 'h')) V.pone(f, 'inspirado', 3); return 'Por un momento, todo parece posible.'; }], miedo: ['Un rugido lejano', 'Algunos se asustan', () => { for (const f of vivas()) if (!f.jefe && d1(20) < 9) V.pone(f, 'asustado', 2); return 'Un rugido hace temblar las paredes.'; }],
  };
  const A = {
    me_abre() {
      const f = ficha1(J.elegida); if (!f) return; const al = vivas().concat(todas().filter(y => caido(y) && y.t === 'h')), hay = { e: al.some(y => !caido(y) && y.id !== f.id && !aliados(f, y) && lejos(f, y) <= 1), a: al.some(y => y.id !== f.id && aliados(f, y) && lejos(f, y) <= 1), l: al.some(y => !caido(y) && !aliados(f, y) && lejos(f, y) <= 8) };
      const sale = ([k, [, , a]]) => (!a || hay[a]) && (k !== 'levanta' || V.tiene(f, 'derribado', 'agarrado')) && (!['retirada', 'furia', 'apunta', 'guardia', 'grito'].includes(k) || J.s.turno) && (k !== 'heroico' || f.t === 'h' && !J.s.heroicos?.includes(f.id)) && (k !== 'doma' || al.some(y => !aliados(f, y) && lejos(f, y) <= 1 && BESTIA.test(normal(`${y.f} ${y.n}`)))), xs = Object.entries(MANI).filter(sale);
      const grupo = (t, q) => { const ys = xs.filter(([, m]) => q.includes(m[2] || '-')); return ys.length > 0 && h`<h3>${t}</h3><div class="maniobras">${ys.map(([k, [n, s]]) => h`<button type="button" data-a="me_hace" data-k="${k}"><b>${n}</b><small>${s}</small></button>`)}</div>`; };
      capa(h`${J.s.turno && h`<p class="nota">En combate, una por turno, contando empujar y tocar cosas.</p>`}${grupo('Contra alguien', 'el')}${grupo('Con un compañero', 'a')}${grupo('Por su cuenta', '-')}`, { titulo: `Maniobras de ${nom(f)}`, clase: 'alta' });
    },
    async me_hace(d) { const f = ficha1(J.elegida), m = MANI[d.k]; cierraTodo(); if (!f || !m) return; const t = J.s.turno; if (t && (f.t === 'h' || f.amo) && (K.suTurno() !== f.id || t.toca?.[f.id] === t.ronda)) return aviso(K.suTurno() !== f.id ? 'Espera a su turno.' : 'Este turno ya ha hecho una maniobra.'); if (!m[2]) return manda(f, d.k); J.modo = { que: 'mani', id: f.id, k: d.k, n: m[0] }; K.pinta1(); },
    async me_toca(m, id) { const f = ficha1(m.id), b = ficha1(id), a = MANI[m.k][2]; if (!f || !b || f === b) return; if (a !== 'l' && lejos(f, b) > 1) return aviso('Tiene que estar al lado.'); if (a === 'a' ? !aliados(f, b) : aliados(f, b)) return aviso(a === 'a' ? 'Elige a un compañero.' : 'Elige a un rival.'); await manda(f, m.k, b.id); },
    me_sucesos() { capa(h`<p>Lo ven todos al momento. Se puede deshacer.</p><div class="maniobras">${Object.entries(SUCESOS).map(([k, [n, s]]) => h`<button type="button" data-a="me_suceso" data-k="${k}"><b>${n}</b><small>${s}</small></button>`)}</div>${boton('me_suceso', 'azar', 'Uno al azar', 'suave', { k: '?' })}`, { titulo: 'Que pase algo', clase: 'alta' }); },
    me_suceso(d) { if (!jefe()) return; cierraTodo(); const k = d.k === '?' ? azar1(Object.keys(SUCESOS)) : d.k, t = SUCESOS[k]?.[2](); if (!t) return; suceso('@fis', '', { k: k === 'fuego' ? 'fuego' : 'derrumbe', p: vivas()[0]?.xy || [5, 5] }); dice(t); guarda(); },
    me_reloj() { const r = J.s.reloj; capa(h`${campo('Qué pasa al llegar a cero', entrada('t', r?.t || '', 'maxlength="60" placeholder="El ritual termina"'))}${campo('Cuántas rondas quedan', entrada('n', r?.n || 5, 'inputmode="numeric" maxlength="2"'), 'Baja una al empezar cada ronda. Fuera de combate, tócalo para bajarlo tú.')}`, { titulo: 'Cuenta atrás', clase: 'chica', pie: h`${r && boton('me_reloj_no', 'borrar', 'Quitarla', 'suave')}${boton('me_reloj_ok', 'ok', 'Ponerla')}` }); },
    me_reloj_ok(d, b) { const e = b.closest('.capa'), t = lee(e, 't').trim() || 'Se acaba el tiempo'; J.s.reloj = { t, n: entre(parseInt(lee(e, 'n')) || 5, 1, 99) }; cierraTodo(); guarda(); }, me_reloj_no() { J.s.reloj = null; cierraTodo(); guarda(); }, me_reloj_baja() { if (!jefe() || !J.s.reloj) return; if (J.s.reloj.n < 1) J.s.reloj = null; else ronda(); guarda(); },
    async me_trampa(d) { const xy = [+d.x, +d.y], f = J.s.fs.find(y => (jefe() ? y.t === 'h' : lleva(y.id)) && !caido(y) && lejos(y, { xy }) <= 1); if (!f) return aviso('Acerca a un héroe para desactivarla.'); await suceso('@mani', '', { i: f.id, k: 'desactiva', p: xy }, tirar('1d20+3').total); },
  };
  const manda = (f, k, a) => suceso('@mani', '', { i: f.id, k, a }, tirar(`1d20+${f.t === 'h' ? 4 + Math.floor(nivelDe(f) / 4) : 3 + talla(f)}`).total);
  function cumple(que, d, ev, suya) {
    if (['@combo', '@heroico', '@reloj'].includes(que)) return true; if (que !== '@mani') return false; const f = ficha1(d.i); if (!f || caido(f) || !suya(d.i)) return true; const n = entre(+ev.n || 0, 0, 45);
    if (d.k === 'desactiva') { const xy = (d.p || []).map(Number), t = (J.m.trampas || []).find(q => q.xy.join() === xy.join()); if (lejos(f, { xy }) > 1) return true; if (!t) quitaTrampa(xy); else if (n >= 11) { J.m.trampas = J.m.trampas.filter(q => q !== t); quitaTrampa(xy); dice(`${nom(f)} desactiva la trampa.`); } else if (n <= 6) { dice(`${nom(f)} toca lo que no debe. ¡Clic!`); const de = f.xy; f.xy = xy; V.salta1(f); if (!caido(f)) f.xy = de; } else dice(`${nom(f)} no consigue desactivar la trampa.`); }
    else if (Object.hasOwn(MANI, d.k)) hace(f, d.k, d.a ? ficha1(d.a) : null, n);
    guarda(); return true;
  }
  function anima(que, d, ev) {
    if (que === '@mani') { const f = ficha1(d.i); if (f) K.actores().maniobra(d); if (f) K.dadoDe(nom(f), ev.n || '✦', MANI[d.k]?.[0] || 'Desactiva la trampa'); return true; }
    if (que === '@combo') { const f = ficha1(d.a); if (f) { K.banda(`¡Combo × ${entre(+d.n || 2, 2, 9)}!`, true); K.brota('oro', K.medio(f), { mas: 1.5 }); } return true; }
    if (que === '@heroico') { V.cartel(`${ev.x}`, 'Momento heroico', 'oro'); const f = ficha1(d.a); if (f) K.brota('oro', K.medio(f), { mas: 2 }); return true; }
    if (que === '@reloj') { V.cartel('¡Se acabó el tiempo!', ev.x, ''); K.tiembla(true); return true; }
    return false;
  }
  function pinta() {
    const g = $('#juego'); if (!g) return; let e = $('.j-reloj', g); const r = J.s.reloj;
    if (r) { if (!e) { e = document.createElement('button'); e.type = 'button'; e.className = 'j-reloj'; e.dataset.a = 'me_reloj_baja'; g.append(e); } e.classList.toggle('poco', r.n < 3); e.innerHTML = h`<b>${r.n}</b><span>${r.t}</span>`.t; } else e?.remove();
    const t = $('.j-tab', g); let c = $('.j-avisos', t); if (!c) { c = document.createElement('div'); c.className = 'j-avisos'; $('.j-cosas', t)?.after(c); } const x = trampasV().map(([a, b]) => `<button type="button" data-a="me_trampa" data-x="${+a}" data-y="${+b}" style="--x:${+a};--y:${+b}" aria-label="Trampa descubierta">⚠️</button>`).join(''); if (c.dataset.ya !== x) { c.dataset.ya = x; c.innerHTML = x; }
  }
  const boton1 = f => (jefe() || lleva(f.id)) && !caido(f) && accion('me_abre', 'master', 'Maniobras');
  return { A, cumple, anima, pinta, boton: boton1, ventaja, cobertura, trasAtaque, oportunidad, alMorir, ronda, vision, objetivo, enemigo, quitaTrampa, flanquea };
};
