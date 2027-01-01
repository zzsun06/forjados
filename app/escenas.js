'use strict';
// Una campaña escrita por cualquiera, convertida en escenas como las de las aventuras listas: de sus lugares salen los mapas,
// de sus enemigos los combates y de su gente los personajes. Propone, y quien dirige cambia lo que quiera antes de guardarlo.
window.MONTADOR = (() => {
  // lo que dice el nombre del sitio: los mapas que le van
  const SITIOS = [[/calaboz|celda/, 'calabozos prision'], [/prision|carcel/, 'prision calabozos'], [/trono|corte|rey\b|reina/, 'trono banquetes'], [/banquete|festin|salon|comedor/, 'banquetes trono'], [/muralla|almena|adarve/, 'murallas patio-armas'], [/patio/, 'patio-armas'], [/torre.*(mag|hechic|bruj)|hechicer|mago|maga|bruj/, 'torre-mago academia'], [/torre/, 'torre-homenaje torre-mago'], [/fortaleza|fortin|bastion/, 'fortaleza castillo'], [/castillo.*(hiel|helad|niev|nevad|inviern)/, 'castillo-nevado'], [/castillo.*(oscur|negr|demon|sombr|sangr)/, 'castillo-oscuro'], [/castillo.*(ruin|abandon|viej|antig|olvid)/, 'castillo-ruinas'], [/castillo.*(mar\b|acantil|costa)/, 'castillo-mar'],
    [/castillo|alcazar|ciudadela|palacio/, 'castillo castillo-mar patio-armas'],
    [/taberna|posada|meson|cantina/, 'gran-taberna'], [/biblioteca|archivo|libreria/, 'biblioteca'], [/academia|escuela|universidad/, 'academia'], [/laborator|alquim/, 'laboratorio'], [/teatro|opera/, 'teatro'], [/cuartel|guardia/, 'cuartel'], [/almacen|contraband|bodega/, 'almacen'], [/mansion|casa|villa|caseron/, 'mansion'],
    [/cementerio|camposanto/, 'cementerio'], [/cripta|tumba|panteon|mausoleo|catacumba/, 'cripta tumba-arena'], [/piramide|faraon/, 'tumba-arena'], [/laberinto/, 'laberinto'], [/alcantarilla|cloaca/, 'alcantarillas'], [/mazmorra|subterran|sotano/, 'mazmorra-larga'], [/mina\b|minas|galeria/, 'mina'], [/nido|telara|arana/, 'nido'], [/cristal/, 'cueva-cristal'], [/volcan|lava|forja/, 'cueva-lava'], [/cueva|gruta|caverna|guarida|madriguera|cubil/, 'guarida cueva-honda'],
    [/templo|iglesia|santuario|capilla|catedral|ermita/, 'templo-luz templo-oscuro'], [/altar|culto|sacrific|sangre/, 'templo-oscuro'], [/infierno|abismo|averno/, 'infierno puente-abismo'], [/sombra|plano/, 'plano-sombra'], [/ruina|antigu|perdid|olvidad/, 'ruinas-bosque castillo-ruinas'], [/hada|encantad|magic/, 'bosque-hadas'], [/selva|jungla/, 'jungla'], [/pantano|cienaga|marisma/, 'pantano'], [/bosque|arboleda|espesura/, 'claro bosque-otonal bosque-hadas'],
    [/desierto|duna|oasis/, 'desierto ruinas-desierto'], [/hielo|helad|glaciar/, 'cueva-hielo lago-helado'], [/nieve|nevad|invierno|norte/, 'paso-nevado pueblo-nevado'], [/canon|desfiladero|barranco/, 'canon'], [/montana|monte|pico|sierra|paso/, 'paso-nevado canon'], [/barco|navio|galeon|abordaje/, 'dos-barcos'], [/puerto|muelle|embarcadero/, 'puerto muelle-niebla'], [/isla/, 'islas'], [/playa|costa|cala|mar\b/, 'playa'], [/rio|puente|vado|lago/, 'rio-y-puentes'],
    [/mercado|plaza|feria/, 'mercado'], [/barrio|suburbio|callejon/, 'bajos-fondos'], [/ciudad|capital|calles/, 'ciudad'], [/aldea|pueblo|villorrio|granja|molino/, 'aldea'], [/campamento|asedio/, 'campamento'], [/batalla|guerra|trinchera/, 'trincheras'], [/coliseo|arena|torneo/, 'coliseo'], [/camino|ruta|senda|sendero|calzada/, 'camino-real'], [/prado|pradera|campo|colina/, 'pradera']];
  const TEMAS = { 'Terror y no muertos': 'cementerio cripta mansion', Desierto: 'desierto pueblo-desierto tumba-arena', 'Hielo y nieve': 'pueblo-nevado paso-nevado castillo-nevado', 'Mar y piratas': 'puerto playa dos-barcos', 'Bosque y selva': 'aldea claro ruinas-bosque', 'Mazmorras y subterráneo': 'aldea mazmorra-larga laberinto', 'Ciudad e intriga': 'ciudad bajos-fondos castillo', Guerra: 'campamento trincheras fortaleza', Dragones: 'aldea canon cueva-lava', Montaña: 'aldea paso-nevado mina', 'Magia y planos': 'academia bosque-hadas torre-mago', 'Infierno y demonios': 'pueblo-quemado infierno castillo-oscuro' };
  const NOMBRE = ['Donde empieza todo', 'Problemas en el camino', 'El sitio de los secretos', 'La guarida'];
  const azar1 = xs => xs[Math.floor(Math.random() * xs.length)], num1 = v => { const [a, b] = String(v ?? '0').split('/').map(Number); return (b ? a / b : a) || 0; }, entre = (n, a, b) => Math.max(a, Math.min(b, n));
  function mapaPara(sitio, temas, usados) {
    const n = normal(sitio), suyos = SITIOS.map((y, i) => [n.search(y[0]), i, y[1]]).filter(y => y[0] >= 0).sort((a, b) => a[0] - b[0] || a[1] - b[1]).flatMap(y => y[2].split(' ')) /* manda lo primero que se nombra: una «cripta del rey» es una cripta */, deTema = (temas || []).flatMap(t => (TEMAS[t] || '').split(' ')).filter(Boolean);
    const vale = xs => xs.filter(k => TABLEROS.hay(k) && !usados.has(k)), k = vale(suyos)[0] || suyos.find(y => TABLEROS.hay(y)) || azar1(vale(deTema)) || azar1(vale(['claro', 'camino-real', 'ruinas-bosque', 'mazmorra-larga', 'guarida', 'castillo'])) || 'claro';
    usados.add(k); return k;
  }
  const SOBRAN = new Set('el la los las de del un una y con jefe capitan rey reina gran señor senor lord'.split(' '));
  function fichaPara(nombre, fichas, tope) { // la que se llama igual, la que comparte una palabra, o una de su altura
    const n = normal(nombre), ps = n.split(/\W+/).filter(p => p.length > 2 && !SOBRAN.has(p)).map(p => p.replace(/(es|s)$/, ''));
    const sola = ps.join(' '), igual = fichas.find(f => normal(f.n) === n) || fichas.find(f => normal(f.n) === sola) || fichas.find(f => ps.length && normal(f.n).startsWith(ps[0] + ' ')) || fichas.map(f => ({ ...f, van: ps.filter(p => new RegExp('\\b' + p.replace(/\W/g, '')).test(normal(f.n))).length })).filter(f => f.van).sort((a, b) => b.van - a.van || Math.abs(num1(a.vd) - tope) - Math.abs(num1(b.vd) - tope))[0];
    return igual || fichas.filter(f => num1(f.vd) <= tope).sort((a, b) => num1(b.vd) - num1(a.vd))[0] || fichas[0];
  }
  const LEE = {
    llega: s => `Llegáis a ${s}. Hay gente, hay ruido, y más de uno se calla al veros pasar. Alguien se acerca: parece que os estaba esperando.`,
    asalto: s => `${s}. Demasiado silencio. Un crujido a un lado, otro detrás… y de pronto no estáis solos.`,
    explora: s => `${s}. El aire está quieto y huele a cerrado. Hay huellas recientes, y no todas son de persona.`,
    jefe: (s, n) => `${s}. Al fondo, algo se mueve despacio, sin prisa. ${n} os estaba esperando.`,
  };
  const corta = t => t.length > 190 ? t.slice(0, 187).replace(/\s+\S*$/, '') + '…' : t;
  // c: la campaña; fichas: las criaturas que conoce; grupo: cuántos héroes
  function propone(c, fichas, grupo) {
    const nivel = entre(+c.nivel || 1, 1, 20), n = entre(grupo || 4, 2, 7), sitios = (c.lugares || []).filter(Boolean).slice(0, 5), usados = new Set();
    while (sitios.length < 3) sitios.push(NOMBRE[sitios.length]); if (sitios.length === 3 && !(c.lugares || [])[3]) sitios.push(NOMBRE[3]);
    const listados = (c.enemigos || []).filter(Boolean).map(e => { const f = fichaPara(e, fichas, nivel); return { n: normal(e).replace(/(es|s)$/, '') === normal(f.n) ? f.n : e.slice(0, 40), f: f.n, vd: num1(f.vd) }; }).sort((a, b) => a.vd - b.vd);
    const flojos = fichas.filter(f => f.de === 'básica' && num1(f.vd) >= nivel / 12 && num1(f.vd) <= Math.max(.25, nivel / 3) && f.n !== 'Plebeyo').map(f => ({ n: f.n, f: f.n, vd: num1(f.vd) }));
    const malo = listados.at(-1) || (() => { const f = fichaPara('', fichas.filter(y => y.de === 'básica'), nivel); return { n: f.n, f: f.n, vd: num1(f.vd) }; })(), tropa = listados.filter(e => e !== malo && e.vd <= nivel); if (!tropa.length) tropa.push(azar1(flojos) || malo);
    const cuantos = (e, peso) => entre(Math.round(n * nivel * peso / Math.max(.25, e.vd) / 2), 1, 6), gente = (c.gente || []).filter(Boolean).slice(0, 6);
    return sitios.map((s, i) => {
      const fin = i === sitios.length - 1, a = tropa[i % tropa.length], b = tropa[(i + 1) % tropa.length], y = { n: s.slice(0, 50), m: mapaPara(s, c.temas, usados), g: [] };
      if (!i) { y.lee = corta(LEE.llega(s)); gente.slice(0, 4).forEach((p, j) => y.g.push([p.slice(0, 40), 'Plebeyo', 'neutral', 1, .2 + j * .12, j === 1 ? { tienda: 'General' } : {}])); if (!gente.length) y.g.push(['Vecino', 'Plebeyo', 'neutral', 2, .3]); y.guia = `Aquí se presenta la historia.${gente[0] ? ` ${gente[0]} puede contar qué pasa y pedir ayuda.` : ''}${c.descripcion ? ` Recuerda: ${corta(c.descripcion)}` : ''}`; }
      else if (fin) { y.niebla = 1; y.lee = corta(LEE.jefe(s, malo.n)); y.g.push([malo.n, malo.f, 'enemigo', 1, .75, { jefe: a.f, lema: 'Aquí acaba el camino' }], [a.n, a.f, 'enemigo', entre(cuantos(a, .25), 1, 4), .55]); y.guia = `${malo.n} es el jefe final: cambia de fase al perder vida y llama refuerzos. Si la pelea se tuerce, puede querer hablar.`; }
      else if (i % 2) { const k = cuantos(a, .55); y.lee = corta(LEE.asalto(s)); y.g.push([a.n, a.f, 'enemigo', Math.ceil(k / 2), .5]); if (k > 1) y.g.push([`${a.n} al acecho`, a.f, 'enemigo', Math.floor(k / 2), .65, { oculta: 1 }]); y.guia = 'Una emboscada: la mitad están escondidos, enséñalos cuando convenga. Si dejan a uno vivo, puede contar lo que sabe.'; }
      else { y.niebla = 1; y.tr = 3; y.lee = corta(LEE.explora(s)); y.g.push([a.n, a.f, 'enemigo', entre(cuantos(a, .3), 1, 4), .45], [b.n, b.f, 'enemigo', entre(cuantos(b, .25), 1, 3), .7]); if (gente[4] || gente[3]) y.g.push([(gente[4] || gente[3]).slice(0, 40), 'Plebeyo', 'neutral', 1, .85]); y.guia = 'Hay trampas y niebla: que exploren despacio. Recuérdales que pueden buscar, romper y quemar lo que vean.'; }
      return y;
    });
  }
  // «Goblin x3, Ogro» ⇄ la lista de enemigos de una escena
  const aTexto = g => { const m = new Map(); for (const [n, , k, q] of g) if (k === 'enemigo') { const b = n.replace(/ al acecho$/, ''); m.set(b, (m.get(b) || 0) + q); } return [...m].map(([n, q]) => q > 1 ? `${n} x${q}` : n).join(', '); };
  const deTexto = t => t.split(/[,\n]/).map(x => x.trim()).filter(Boolean).slice(0, 8).map(x => { const z = x.match(/^(.*?)\s*[x×]\s*(\d+)$/i) || x.match(/^(\d+)\s+(.*)$/); return z ? /^\d+$/.test(z[1]) ? [z[2], entre(+z[1], 1, 12)] : [z[1], entre(+z[2], 1, 12)] : [x, 1]; });
  function cambia(y, texto, fichas, nivel) { // si se han tocado los enemigos, se rehacen; el resto de la gente se queda
    if (texto.trim() === aTexto(y.g)) return y.g;
    const antes = y.g.filter(g => g[2] === 'enemigo'), jefe = antes.find(g => g[5]?.jefe), otros = y.g.filter(g => g[2] !== 'enemigo');
    return [...otros, ...deTexto(texto).map(([n, q], i) => { const ya = antes.find(g => normal(g[0]) === normal(n)); return [n.slice(0, 40), ya?.[1] || fichaPara(n, fichas, nivel).n, 'enemigo', q, .5 + i % 3 * .12, jefe && (ya ? ya[5]?.jefe : !i && !deTexto(texto).some(([m]) => normal(m) === normal(jefe[0]))) ? jefe[5] : {}]; })];
  }
  return { propone, mapaPara, fichaPara, aTexto, cambia };
})();
