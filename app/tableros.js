'use strict';
// Los mapas de la partida en vivo. Cada uno sale siempre igual a partir de su nombre: primero se decide qué hay en cada
// cuadro (suelo, muro, agua, árbol, mueble…) y luego se dibuja. Así todos los aparatos saben por dónde no se puede pasar
// sin mandar ninguna imagen por la nube.
window.TABLEROS = (() => {
  // Los cuatro tamaños: [nombre, cuadros de ancho, de alto, para qué]. Un mapa de siempre en otro tamaño es su nombre con «~p», «~m» o «~x» detrás
  const TAM = { p: ['Pequeños', 20, 14, 'Para una pelea rápida'], m: ['Medianos', 32, 18, 'Para un combate con sitio para moverse'], g: ['Grandes', 44, 22, 'Los de siempre'], x: ['Gigantes', 72, 36, 'Para explorar toda la tarde'] };
  const W = 44, H = 22, MEDIDA = [W, H], ENORME = [72, 36], Q = 64; // cuadros de ancho y de alto, y puntos de cada cuadro al dibujar
  const SUELO = { // color de base, manchas, briznas (si es campo) y losas (si es de piedra)
    hierba: ['#4c6a35', ['#33501f', '#6c8f42', '#7d8443', '#3a5a26'], ['#8fb356', '#5d8439', '#38561f']], bosque: ['#34502b', ['#22391c', '#4a6b35', '#5b6532', '#263d20'], ['#6c9446', '#466b2e', '#2b471c']],
    jungla: ['#2c5230', ['#1b3a20', '#3f7a3c', '#4d6b2a', '#1f4a2c'], ['#5fae4c', '#3a7a35', '#1f4a22']], seca: ['#8f8145', ['#73662f', '#a89a5c', '#7d6a35', '#9c8a48'], ['#c2b06a', '#8a7a3c', '#6b5d2c']],
    otono: ['#6b5a30', ['#54451f', '#8a6a35', '#7a4a24', '#5f6030'], ['#c98a3a', '#a85a2a', '#8a7a3a']], arena: ['#cdb27a', ['#b89a60', '#e0c892', '#bfa36c', '#d8bd84']], nieve: ['#d5e0ea', ['#f4f9fd', '#b6c7d8', '#c4d3e2', '#ffffff']],
    hielo: ['#a9cfe2', ['#d4eef8', '#86b4cd', '#bfe0ee', '#93c2da']], barro: ['#5a4b30', ['#453820', '#6f5d3a', '#4a4a2a', '#66552f'], ['#7a7a3c', '#565a2a', '#3f4420']], ceniza: ['#3f3a39', ['#2a2626', '#554d4a', '#4a3a34', '#33302f']],
    roca: ['#57504a', ['#3b3531', '#6f665c', '#4a4038', '#7a6a58']], oscura: ['#35343c', ['#232229', '#47454f', '#2c2b33', '#504a58']], coral: ['#2f7f92', ['#1f6276', '#4aa5b2', '#2a6f86', '#63bcc0']],
    losa: ['#6a665e', 0, 0, '#1d1b19'], marmol: ['#cfc9bd', 0, 0, '#8f887b'], negra: ['#3b3942', 0, 0, '#131217'], azul: ['#4d6078', 0, 0, '#1b2430'], arenisca: ['#b89a68', 0, 0, '#5f4b2c'], sangre: ['#5a3a38', 0, 0, '#1c0f0f'], jade: ['#4a7566', 0, 0, '#17302a'], madera: ['#855632', 0, 1], tablas: ['#a07448', 0, 1],
  };
  const AGUA = { rio: ['#2f7288', '#5fb0c4', '#5b4c2e'], mar: ['#1f5a86', '#4a9ac4', '#d8c48c'], pantano: ['#3f4f2c', '#6f7f3c', '#2f3320'], lava: ['#d8431a', '#ffc13a', '#1f1412'], hielo: ['#7fb8d8', '#d8f2fc', '#eef8fd'], acido: ['#5a9a2a', '#b8f04a', '#2a3a1a'], vacio: ['#0b0a14', '#3a2f6a', '#1c1a26'], oscura: ['#12303c', '#2f7a88', '#1f1d1b'], sangre: ['#6a1218', '#b83038', '#241010'], nube: ['#8fb4dc', '#ffffff', '#e8f0fa'] };
  const ARBOL = { hierba: ['#2d4a22', '#456b30', '#5f8a40', '#7ba354'], bosque: ['#1f3a1e', '#2d5429', '#3f7035', '#568a45'], jungla: ['#12381f', '#1f6a34', '#36944a', '#6fc060'], otono: ['#5a2a14', '#a84a1e', '#d07a2a', '#e8a840'], nieve: ['#24443e', '#3a6258', '#a8c4cc', '#f4fafd'], muerto: ['#2a2420', '#3d342d', '#564a40', '#6a5d50'], cerezo: ['#7a3a5a', '#c26a94', '#e89abc', '#fbd0e0'], palma: ['#2a5a2a', '#4a8a3a', '#7ab04a', '#a8d060'], hongo: ['#4a2a6a', '#8a4ab0', '#c07ae0', '#ecc0ff'], azul: ['#1a3a6a', '#2f6aa8', '#5aa0dc', '#a8dcff'] };

  // tipo de mapa, suelo y lo que lleva. a: líquido, arb: árboles, m: color de los muros, c: cosas que se reparten
  const LISTA = [
    ['Naturaleza', [
      ['claro', 'Claro del bosque', 'campo', { s: 'bosque', arb: 'bosque', n: 95, camino: 1, c: 'roca8 tronco5 seta8' }], ['camino-real', 'Camino real', 'campo', { s: 'hierba', arb: 'hierba', n: 50, camino: 2, c: 'roca7 carro2 valla6' }], ['rio-y-puentes', 'Río con dos puentes', 'rio', { s: 'hierba', a: 'rio', arb: 'hierba', n: 45, c: 'roca8 tronco3' }],
      ['bosque-otonal', 'Bosque de otoño', 'campo', { s: 'otono', arb: 'otono', n: 85, camino: 1, c: 'roca6 tronco6' }], ['jungla', 'Jungla cerrada', 'rio', { s: 'jungla', a: 'rio', arb: 'jungla', n: 110, c: 'roca6 estatua2 tronco4' }], ['pantano', 'Pantano de las brumas', 'charcas', { s: 'barro', a: 'pantano', arb: 'muerto', n: 45, c: 'tronco6 hueso5 seta6' }],
      ['paso-nevado', 'Paso nevado', 'canon', { s: 'nieve', arb: 'nieve', n: 22, m: '#8f9aa6', c: 'roca6 hueso3' }], ['lago-helado', 'Lago helado', 'charcas', { s: 'nieve', a: 'hielo', arb: 'nieve', n: 50, c: 'roca9 tronco3' }], ['desierto', 'Dunas y oasis', 'charcas', { s: 'arena', a: 'rio', arb: 'palma', n: 26, pocas: 1, c: 'roca10 hueso7 cactus9' }],
      ['canon', 'Cañón rojo', 'canon', { s: 'seca', arb: 'muerto', n: 9, m: '#a8623c', c: 'roca9 hueso4 cactus4' }], ['cerezos', 'Valle de los cerezos', 'rio', { s: 'hierba', a: 'rio', arb: 'cerezo', n: 50, c: 'roca5 estatua2 farol5' }], ['pradera', 'Pradera de los menhires', 'campo', { s: 'seca', arb: 'hierba', n: 18, camino: 0, circulo: 1, c: 'roca8 estatua3' }]]],
    ['Pueblos y ciudades', [
      ['aldea', 'Aldea tranquila', 'pueblo', { s: 'hierba', arb: 'hierba', n: 20, c: 'pozo1 barril6 carro2 valla6' }], ['ciudad', 'Calles de la ciudad', 'pueblo', { s: 'losa', juntas: 1, c: 'barril8 caja7 farol8 fuente1' }], ['mercado', 'Plaza del mercado', 'plaza', { s: 'arenisca', c: 'puesto12 barril7 caja8 fuente1 carro2' }],
      ['pueblo-nevado', 'Pueblo nevado', 'pueblo', { s: 'nieve', arb: 'nieve', n: 18, c: 'pozo1 barril5 hoguera3 tronco4' }], ['pueblo-quemado', 'Pueblo arrasado', 'pueblo', { s: 'ceniza', arb: 'muerto', n: 14, rotas: 1, c: 'hoguera7 hueso8 carro3 barril4' }], ['puerto', 'El puerto', 'puerto', { s: 'tablas', a: 'mar', c: 'barril9 caja12 farol6' }],
      ['pueblo-desierto', 'Villa del desierto', 'pueblo', { s: 'arena', arb: 'palma', n: 14, c: 'pozo1 puesto5 barril5' }], ['bajos-fondos', 'Los bajos fondos', 'pueblo', { s: 'negra', juntas: 1, c: 'barril10 caja10 hoguera3' }]]],
    ['Interiores', [
      ['gran-taberna', 'La gran taberna', 'interior', { s: 'madera', m: '#6f4a2a', cuartos: 4, c: 'mesa16 barril9 chimenea2', barra: 1 }], ['mansion', 'Mansión señorial', 'interior', { s: 'tablas', m: '#7a6a58', cuartos: 8, c: 'mesa6 cama5 estante8 alfombra5 estatua3' }], ['biblioteca', 'Biblioteca prohibida', 'interior', { s: 'madera', m: '#5a4a42', cuartos: 3, filas: 'estante', c: 'mesa7 farol5 alfombra2' }],
      ['trono', 'Salón del trono', 'nave', { s: 'marmol', m: '#8f887b', trono: 1, c: 'estatua4 farol6' }], ['templo-luz', 'Templo de la luz', 'nave', { s: 'marmol', m: '#a89c84', bancos: 1, altar: 1, c: 'farol8 estatua2' }], ['templo-oscuro', 'Templo de la sangre', 'nave', { s: 'sangre', a: 'sangre', m: '#4a3a3c', altar: 1, foso: 1, c: 'hoguera6 hueso8 estatua4' }],
      ['cuartel', 'Cuartel de la guardia', 'interior', { s: 'losa', m: '#6d6860', cuartos: 6, c: 'cama12 mesa6 armas6 barril5' }], ['academia', 'Academia de magia', 'interior', { s: 'azul', m: '#5a6480', cuartos: 6, c: 'mesa6 estante8 runa4 cristal5 caldero3' }], ['almacen', 'Almacén de contrabando', 'interior', { s: 'tablas', m: '#5f4a34', cuartos: 2, filas: 'caja', c: 'caja14 barril12 carro1' }], ['teatro', 'El viejo teatro', 'nave', { s: 'madera', m: '#6a3a34', bancos: 1, escena: 1, c: 'farol6 caja5' }]]],
    ['Mazmorras', [
      ['mazmorra-larga', 'Mazmorra olvidada', 'salas', { s: 'losa', m: '#6d6860', c: 'columna8 hueso8 cofre2 farol8 barril4' }], ['cripta', 'Cripta de los reyes', 'salas', { s: 'negra', m: '#4f4d58', c: 'tumba16 estatua5 farol7 hueso7' }], ['prision', 'La prisión', 'celdas', { s: 'losa', m: '#5f5b55', c: 'cama9 barril4 farol6 mesa2 armas2' }],
      ['alcantarillas', 'Alcantarillas', 'canales', { s: 'losa', a: 'acido', m: '#565c4c', c: 'barril6 hueso6 caja4' }], ['laberinto', 'El laberinto', 'laberinto', { s: 'arenisca', m: '#9a7f52', c: 'farol6 hueso8 cofre2' }], ['tumba-arena', 'Tumba del faraón', 'salas', { s: 'arenisca', m: '#a88a5a', c: 'tumba7 estatua9 cofre4 farol8 columna6' }],
      ['fortaleza', 'Fortaleza enemiga', 'salas', { s: 'sangre', m: '#5a4644', c: 'armas8 hoguera5 mesa5 barril6 cofre2' }], ['laboratorio', 'Laboratorio del loco', 'salas', { s: 'jade', a: 'acido', m: '#44584f', c: 'caldero7 mesa6 cristal6 estante6 hueso5' }], ['acueducto', 'Acueducto enano', 'canales', { s: 'azul', a: 'rio', m: '#56606e', c: 'estatua6 farol8 columna6' }]]],
    ['Cuevas', [
      ['cueva-honda', 'Cueva honda', 'cueva', { s: 'roca', a: 'oscura', c: 'roca12 hueso6 seta5' }], ['mina', 'Mina abandonada', 'cueva', { s: 'roca', carril: 1, m: '#5a524a', c: 'caja7 barril5 carro4 farol8 cristal4' }], ['cueva-cristal', 'Gruta de cristal', 'cueva', { s: 'oscura', a: 'oscura', c: 'cristal24 roca5' }],
      ['cueva-hielo', 'Caverna de hielo', 'cueva', { s: 'hielo', a: 'hielo', m: '#7fa8c0', c: 'cristal10 hueso6 roca6' }], ['cueva-lava', 'Corazón del volcán', 'cueva', { s: 'ceniza', a: 'lava', m: '#3a2c28', c: 'roca12 hueso6' }], ['nido', 'Nido de arañas', 'cueva', { s: 'oscura', m: '#33313a', c: 'telarana16 hueso12 huevo9' }], ['jardin-hongos', 'Jardín de hongos', 'cueva', { s: 'oscura', a: 'oscura', arb: 'hongo', n: 22, c: 'seta24 roca4' }], ['guarida', 'Guarida del dragón', 'cueva', { s: 'roca', a: 'lava', ancha: 1, m: '#4a3c34', c: 'tesoro9 hueso14 roca6 cofre5' }]]],
    ['Ruinas y campos de batalla', [
      ['ruinas-bosque', 'Ruinas en el bosque', 'ruinas', { s: 'bosque', arb: 'bosque', n: 45, m: '#7a7a6a', c: 'columna7 estatua3 roca5' }], ['templo-hundido', 'Templo hundido', 'ruinas', { s: 'coral', a: 'mar', m: '#4a7f88', charcas: 1, c: 'columna10 estatua5 cofre2' }], ['ruinas-desierto', 'Ciudad enterrada', 'ruinas', { s: 'arena', arb: 'palma', n: 6, m: '#b0905c', c: 'columna12 estatua4 hueso5' }], ['cementerio', 'Cementerio viejo', 'cementerio', { s: 'barro', arb: 'muerto', n: 18, m: '#5f5d5a', c: 'estatua3 farol5 hueso6' }],
      ['campamento', 'Campamento de guerra', 'campamento', { s: 'seca', arb: 'hierba', n: 14, c: 'tienda11 hoguera4 armas6 barril5 caja5' }], ['trincheras', 'Campo de batalla', 'trincheras', { s: 'barro', arb: 'muerto', n: 12, m: '#5c4a30', c: 'hueso12 armas6 hoguera4 carro2' }], ['coliseo', 'El coliseo', 'arena', { s: 'arena', m: '#a8895c', c: 'columna6 hueso5 armas4' }]]],
    ['Castillos', [
      ['castillo', 'Castillo con foso', 'castillo', { s: 'hierba', a: 'rio', m: '#77746c', arb: 'hierba', n: 6, c: 'barril6 caja5 armas4 carro1 pozo1 farol6 mesa3 cama3' }], ['castillo-nevado', 'Castillo de invierno', 'castillo', { s: 'nieve', a: 'hielo', m: '#8a95a3', arb: 'nieve', n: 6, c: 'barril5 caja4 armas4 hoguera3 farol6 mesa3 cama3' }], ['castillo-oscuro', 'Castillo del señor oscuro', 'castillo', { s: 'ceniza', a: 'lava', m: '#3d3a42', arb: 'muerto', n: 5, c: 'hueso10 armas5 hoguera5 estatua3 cristal4 mesa2' }],
      ['castillo-mar', 'Castillo del acantilado', 'castillo', { s: 'seca', a: 'mar', m: '#8b8474', arb: 'hierba', n: 5, c: 'barril7 caja6 armas3 carro1 farol6 mesa3 cama2' }], ['castillo-ruinas', 'Castillo en ruinas', 'castillo', { s: 'bosque', a: 'pantano', m: '#6c6f60', arb: 'bosque', n: 12, rota: 1, c: 'roca9 hueso6 columna4 telarana5 cofre2' }],
      ['patio-armas', 'Patio de armas', 'patio', { s: 'losa', m: '#77746c', c: 'armas8 barril7 caja6 carro2 farol8 valla6' }], ['torre-homenaje', 'Torre del homenaje', 'interior', { s: 'losa', m: '#6d6860', cuartos: 8, c: 'mesa6 cama5 estante5 armas4 chimenea2 alfombra5 barril5 farol5' }], ['banquetes', 'Salón de banquetes', 'nave', { s: 'tablas', m: '#7a6a58', trono: 1, mesas: 1, c: 'chimenea2 farol8 barril4 armas2' }],
      ['murallas', 'Sobre las murallas', 'murallas', { s: 'losa', a: 'vacio', m: '#77746c', c: 'armas6 barril5 caja4 farol8 hoguera3' }], ['calabozos', 'Calabozos del castillo', 'celdas', { s: 'negra', m: '#4f4d58', c: 'cama10 hueso8 farol6 barril3 armas2' }]]],
    ['Mar y costa', [
      ['playa', 'Playa de los naufragios', 'costa', { s: 'arena', a: 'mar', arb: 'palma', n: 18, c: 'roca8 caja6 barril5 tronco5' }], ['dos-barcos', 'Abordaje: dos barcos', 'barcos', { s: 'tablas', a: 'mar', c: 'barril8 caja8' }], ['islas', 'Islas unidas', 'islas', { s: 'hierba', a: 'mar', arb: 'palma', n: 18, c: 'roca8 cofre2 tronco3' }], ['muelle-niebla', 'Muelle de contrabandistas', 'puerto', { s: 'madera', a: 'oscura', c: 'barril8 caja14 hoguera2 carro2' }]]],
    ['Sitios extraordinarios', [
      ['puente-abismo', 'Puentes sobre el abismo', 'puentes', { s: 'negra', a: 'vacio', c: 'columna6 farol8 runa4' }], ['infierno', 'Puertas del infierno', 'puentes', { s: 'ceniza', a: 'lava', c: 'hoguera6 hueso10 estatua4' }], ['islas-cielo', 'Islas del cielo', 'islas', { s: 'hierba', a: 'nube', arb: 'cerezo', n: 16, c: 'cristal6 estatua3 runa3' }], ['torre-mago', 'Torre del archimago', 'arena', { s: 'azul', m: '#5a6480', c: 'runa6 cristal8 estante8 caldero3 mesa3' }],
      ['bosque-hadas', 'Bosque de las hadas', 'rio', { s: 'jungla', a: 'rio', arb: 'azul', n: 60, c: 'seta18 runa4 cristal7' }], ['plano-sombra', 'Plano de las sombras', 'ruinas', { s: 'oscura', a: 'vacio', arb: 'muerto', n: 20, m: '#3a3844', charcas: 1, c: 'columna6 cristal6 hueso6 tumba4' }], ['ciudad-enana', 'Ciudad enana', 'salas', { s: 'azul', a: 'lava', m: '#5c5650', ancha: 1, c: 'columna12 estatua6 armas4 cofre3 farol8' }]]],
  ];
  // los que solo existen en gigante
  const GIGANTES = {
    'Naturaleza': [['bosque-inmenso', 'Bosque inmenso', 'campo', { tam: ENORME, s: 'bosque', arb: 'bosque', n: 330, camino: 2, c: 'roca20 tronco12 seta18 menhir3 pozo2 hoguera2' }], ['pantano-enorme', 'Pantano sin fin', 'charcas', { tam: ENORME, s: 'barro', a: 'pantano', arb: 'muerto', n: 90, c: 'tronco12 seta16 hueso10 roca8 pozo1' }]],
    'Pueblos y ciudades': [['gran-ciudad', 'La gran ciudad', 'ciudad', { tam: ENORME, s: 'losa', juntas: 1, c: 'barril16 caja14 farol18 puesto7 pozo3 carro4' }], ['comarca', 'Comarca de las granjas', 'comarca', { tam: ENORME, s: 'hierba', arb: 'hierba', n: 130, c: 'roca10 valla14 carro4 barril8 pozo3 tronco5' }], ['comarca-nevada', 'Comarca nevada', 'comarca', { tam: ENORME, s: 'nieve', arb: 'nieve', n: 150, c: 'roca12 tronco8 hoguera4 barril6 pozo2' }]],
    'Mazmorras': [['mazmorra-inmensa', 'Mazmorra inmensa', 'salas', { tam: ENORME, s: 'losa', m: '#6d6860', c: 'columna16 hueso16 cofre5 farol16 barril10 mesa6 tumba6' }], ['laberinto-enorme', 'Laberinto enorme', 'laberinto', { tam: ENORME, s: 'negra', m: '#4f4d58', c: 'hueso16 farol14 cofre4 estatua4' }]],
    'Cuevas': [['cueva-colosal', 'Cueva colosal', 'cueva', { tam: ENORME, ancha: 1, s: 'roca', a: 'oscura', c: 'roca20 cristal14 hueso12 seta14 cofre2' }]],
  };
  for (const [g, xs] of LISTA) xs.push(...(GIGANTES[g] || []));
  const POR = Object.fromEntries(LISTA.flatMap(([g, xs]) => xs.map(([id, n, t, p]) => [id, { id, n, t, p, g }])));

  const NO_CABE = { castillo: 'p', murallas: 'p' }, suyo = d => d.p.tam ? 'x' : 'g', cabe = (d, t) => t === suyo(d) || !d.p.tam && !NO_CABE[d.t]?.includes(t);
  function deLista(id) { // uno de los de siempre, en su tamaño o en otro
    if (Object.hasOwn(POR, id)) return POR[id]; const [b, t, mas] = String(id).split('~'), d = Object.hasOwn(POR, b) ? POR[b] : null;
    return d && mas == null && Object.hasOwn(TAM, t) && t !== suyo(d) && cabe(d, t) ? { ...d, id, mide: TAM[t].slice(1, 3) } : null;
  }
  const enTam = (id, t) => { const b = String(id).split('~')[0], d = Object.hasOwn(POR, b) && POR[b]; return !d || !Object.hasOwn(TAM, t) || !cabe(d, t) ? '' : t === suyo(d) ? b : `${b}~${t}`; }; // ese mismo mapa en otro tamaño, o '' si no lo hay
  const tallaDe = id => { const d = deLista(id) || descifra(id), w = d && (d.mide || d.p.tam || MEDIDA)[0]; return Object.keys(TAM).find(k => TAM[k][1] === w) || ''; };

  // ------------------------------------------------------------ qué hay en cada cuadro
  // '.' suelo, ':' camino, '=' puente, '#' muro, 'a' líquido, 't' árbol, 'c' casa, 'o' cosa que estorba. Lo que se pisa: . : =
  const PISA = '.:=', hechos = {};
  // Los mapas que dibuja quien dirige caben en su propio nombre: «mio|nombre|tema|cuadros», así les llegan a todos sin subir nada
  const TEMAS = { pradera: ['Pradera', { s: 'hierba', a: 'rio', arb: 'hierba' }], bosque: ['Bosque', { s: 'bosque', a: 'rio', arb: 'bosque' }], nieve: ['Nieve', { s: 'nieve', a: 'hielo', arb: 'nieve' }], desierto: ['Desierto', { s: 'arena', a: 'rio', arb: 'palma' }], pantano: ['Pantano', { s: 'barro', a: 'pantano', arb: 'muerto' }], mazmorra: ['Mazmorra', { s: 'losa', a: 'oscura', arb: 'muerto' }], cueva: ['Cueva', { s: 'roca', a: 'oscura', arb: 'muerto' }], volcan: ['Volcán', { s: 'ceniza', a: 'lava', arb: 'muerto' }], casa: ['Casa de madera', { s: 'madera', a: 'rio', arb: 'hierba' }] };
  const PIEZA = { C: 'cofre', M: 'mesa', L: 'columna', H: 'hoguera', E: 'estatua' }, leidos = {};
  const cifra = (n, tema, g) => `mio|${n.replace(/[|\x00-\x1f]/g, ' ').slice(0, 40)}|${tema}|${g.replace(/(.)\1{0,998}/g, m => m[0] + (m.length > 1 ? m.length : ''))}`;
  function descifra(id) { // null si no es uno de esos o está mal
    if (typeof id !== 'string' || !id.startsWith('mio|') || id.length > 4000) return null;
    if (id in leidos) return leidos[id];
    const [, n, tema, q = ''] = id.split('|'); let g = '';
    if (/^(?:[.:#atPCMLHEhj]\d{0,3})+$/.test(q)) for (const [, c, k] of q.matchAll(/(\D)(\d*)/g)) g += c.repeat(k === '' ? 1 : +k);
    const mide = Object.values(TAM).find(z => z[1] * z[2] === g.length)?.slice(1, 3); // por los cuadros que trae se sabe cuál de los cuatro tamaños es
    return leidos[id] = Object.hasOwn(TEMAS, tema) && mide ? { id, n: n || 'Mi mapa', t: 'propio', tema, p: TEMAS[tema][1], g, mide } : null;
  }
  const temaDe = id => { const p = plano(id); return p.tema || Object.keys(TEMAS).find(k => TEMAS[k][1].s === p.p.s) || { salas: 'mazmorra', celdas: 'mazmorra', nave: 'mazmorra', cueva: 'cueva', interior: 'casa' }[p.t] || 'pradera'; };
  function plano(id) {
    if (Object.hasOwn(hechos, id)) return hechos[id];
    let m = null; for (let i = 0; i < 8; i++) { m = genera(id, i); if (!m?.mide || !/^(salas|cueva)$/.test(m.t) || m.zona.size > m.cols * m.filas * .34) break; } // si en otro tamaño sale una cueva muy cerrada, se prueba otra. En todos los aparatos sale la misma
    return m && (hechos[id] = m);
  }
  function genera(id, vez) {
    const d = deLista(id) || descifra(id);
    if (!d) return null;
    const [W, H] = d.mide || d.p.tam || MEDIDA, al = semilla('tablero nuevo ' + id + (vez ? '·' + vez : '')), p = d.p, g = Array.from({ length: H }, () => Array(W).fill('.')), cosas = [], casas = [];
    const en = (x, y) => x >= 0 && y >= 0 && x < W && y < H, ver = (x, y) => en(x, y) ? g[y][x] : '#', pon = (x, y, c) => { if (en(x, y)) g[y][x] = c; }, ent = (a, b) => a + Math.floor(al() * (b - a + 1));
    const caja = (x, y, w, h, c) => { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) pon(a, b, c); }, borde = (x, y, w, h, c) => { caja(x, y, w, 1, c); caja(x, y + h - 1, w, 1, c); caja(x, y, 1, h, c); caja(x + w - 1, y, 1, h, c); };
    const cada = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y, g[y][x]); };
    const disco = (cx, cy, rx, ry, c, si = () => true) => cada((x, y, q) => { const k = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (k <= 1 - al() * .22 && si(q)) g[y][x] = c; });
    const onda = (base, alto, f = al() * 6) => t => base + alto * Math.sin(t * .23 + f) + alto * .45 * Math.sin(t * .51 + f * 2);
    const pasillo = (x0, y0, x1, y1, w = 2, c = '.') => { const t = al() > .5, q = (a, b, l, v) => { for (let i = 0; i <= l; i++) for (let k = 0; k < w; k++) v ? pon(a + k, b + i, c) : pon(a + i, b + k, c); }; const xa = Math.min(x0, x1), ya = Math.min(y0, y1); if (t) { q(xa, y0, Math.abs(x1 - x0) + w - 1, 0); q(x1, ya, Math.abs(y1 - y0) + w - 1, 1); } else { q(x0, ya, Math.abs(y1 - y0) + w - 1, 1); q(xa, y1, Math.abs(x1 - x0) + w - 1, 0); } };
    const senda = (f, ancho, c = ':') => { for (let x = 0; x < W; x++) for (let k = 0; k < ancho; k++) { const y = Math.round(f(x)) + k; if (ver(x, y) !== 'a') pon(x, y, c); } };
    const hazCasa = (x, y, w, h, rota) => { if (rota) { borde(x, y, w, h, '#'); for (let i = 0; i < 7; i++) { const l = ent(0, 3); pon(l < 2 ? ent(x, x + w - 1) : l === 2 ? x : x + w - 1, l > 1 ? ent(y, y + h - 1) : l ? y : y + h - 1, '.'); } } else { caja(x, y, w, h, 'c'); casas.push([x, y, w, h, Math.floor(al() * 5)]); } };
    // Para los otros tamaños: X e Y llevan un sitio del mapa de 44 × 22 al suyo, y «cu» cuántas cosas tocan. En los de siempre no cambian nada
    const v = !!d.mide, sx = v ? W / 44 : 1, sy = v ? H / 22 : 1, kk = v ? W * H / 968 : 1, X = n => Math.round(n * sx), Y = n => Math.round(n * sy), cu = (n, min = 1) => Math.max(min, Math.round(n * kk)), rr = v ? Math.max(.6, Math.min(sx, sy)) : 1, yc = H / 2, cx0 = (W - 1) / 2, cy0 = (H - 1) / 2;
    const e4 = (x, y, w, h2) => [X(x), Y(y), X(x + w - 1) - X(x) + 1, Y(y + h2 - 1) - Y(y) + 1], cj = (x, y, w, h2, c) => caja(...e4(x, y, w, h2), c), bd = (x, y, w, h2, c) => borde(...e4(x, y, w, h2), c);
    const suyas = [], salones = []; // cuartos con suelo de piedra dentro de un sitio al aire libre
    const T = {
      propio() { cada((x, y) => { const q = d.g[y * W + x]; g[y][x] = PIEZA[q] || 'Phj'.includes(q) ? '.' : q; if (PIEZA[q]) cosas.push([PIEZA[q], x, y, al()]); if (q === 'P') suyas.push([[x, y]]); }); },
      campo() {
        if (p.camino) { senda(onda(H / 2 - 1, 3), p.camino + 1); if (p.camino > 1) { const cx = ent(X(16), X(27)); for (let y = 0; y < H; y++) for (let k = 0; k < 2; k++) pon(cx + k + Math.round(Math.sin(y * .5)), y, ':'); } }
        if (p.circulo) for (const [cx, r] of [[X(11), 5 * rr], [X(30), 7 * rr]]) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; if (i % 4) cosas.push(['menhir', Math.round(cx + r * Math.cos(a)), Math.round(H / 2 + r * .9 * Math.sin(a))]); }
      },
      rio() { const f = onda(ent(X(17), X(25)), 3); for (let y = 0; y < H; y++) for (let k = 0; k < 4; k++) pon(Math.round(f(y)) + k, y, 'a'); senda(onda(H / 2 - 1, 2), 2); for (const y of [ent(Y(3), Y(5)), Math.round(H / 2) - 1, ent(Y(16), Y(18))].slice(0, p.arb === 'jungla' ? 3 : 2)) for (let x = 0; x < W; x++) for (let k = 0; k < 2; k++) if (ver(x, y + k) === 'a') pon(x, y + k, '='); },
      charcas() { const n = p.pocas ? cu(3) : p.tam ? 26 : cu(10); for (let i = 0; i < n; i++) disco(ent(4, W - 5), ent(3, H - 4), ent(2, p.pocas ? 5 : 4), ent(1, 3), 'a'); senda(onda(H / 2 - 1, 3), 2); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (ver(x, y) === 'a' && (ver(x - 1, y) === ':' || ver(x + 1, y) === ':')) pon(x, y, '.'); },
      canon() { const a = onda(4 * sy, 2.2 * sy), b = onda(H - 1 - 4 * sy, 2.2 * sy); cada((x, y) => { if (y < a(x) || y > b(x)) g[y][x] = '#'; }); for (const x of [X(13), X(29)]) { const arriba = al() > .5; for (let k = 0; k < 2; k++) for (let y = 0; y < H; y++) if (arriba ? y < H / 2 - 1 : y > H / 2) pon(x + k, y, '#'); } },
      pueblo() {
        const calles = v && H > 30 ? [6, 26] : [Math.floor(H / 2) - 2], cruces = [ent(X(12), X(14)), ent(X(28), X(31))]; for (const calle of calles) caja(0, calle, W, 4, ':'); for (const x of W < 28 ? [] : cruces) caja(x, 0, 3, H, ':');
        for (const calle of calles) for (const [y0, abajo] of [[1, 0], [calle + 5, 1]]) for (let x = 1; x < W - 5;) { const w = ent(5, 8), h2 = Math.min(H < 16 ? 4 : 9, ent(4, 6)), y = abajo ? Math.min(y0 + ent(0, 1), H - h2) : calle - 1 - h2; let ok = x + w < W; for (let a = x - 1; a <= x + w; a++) if (ver(a, y) === ':') ok = false; if (ok && y >= 0 && y + h2 <= H) { hazCasa(x, y, w, h2, p.rotas && al() > .25); x += w + ent(1, 2); } else x++; }
      },
      ciudad() { // manzanas de casas entre calles, una plaza en medio
        caja(0, 0, W, H, ':'); for (let y = 1; y + 6 < H; y += 9) for (let x = 2; x + 9 < W; x += 11) { if (Math.abs(x + 4 - W / 2) < 6 && Math.abs(y + 3 - H / 2) < 6) continue; const w = ent(7, 9), h2 = ent(5, 6); hazCasa(x + ent(0, 9 - w), y + ent(0, 6 - h2), w, h2); } cosas.push(['fuente', Math.floor(W / 2), Math.floor(H / 2)]);
      },
      comarca() { // caminos que se cruzan y granjas repartidas
        senda(onda(H / 2 - 1, 4), 3); for (const cx of [ent(16, 22), ent(48, 54)]) for (let y = 0; y < H; y++) for (let k = 0; k < 2; k++) pon(cx + k + Math.round(Math.sin(y * .4) * 1.5), y, ':');
        for (let i = 0; i < 900 && casas.length < 13; i++) { const w = ent(6, 9), h2 = ent(5, 7), x = ent(2, W - w - 2), y = ent(1, H - h2 - 2); let ok = true; for (let b = y - 1; b <= y + h2 && ok; b++) for (let a = x - 1; a <= x + w; a++) if (ver(a, b) !== '.') { ok = false; break; } if (ok && casas.every(c => Math.abs(c[0] - x) > 9 || Math.abs(c[1] - y) > 8)) hazCasa(x, y, w, h2); }
      },
      plaza() { caja(0, 0, W, H, ':'); for (let x = 0; x < W; x += 9) { const w = ent(6, 7); if (x + w <= W && Math.abs(x + 3 - W / 2) > 3) { hazCasa(x, 0, w, 4); hazCasa(x, H - 4, w, 4); } } cosas.push(['fuente', Math.floor(W / 2) - 1, Math.floor(H / 2) - 1]); },
      puerto() { cada((x, y) => { g[y][x] = y < 7 ? '.' : 'a'; }); for (const x of [4, 15, 26, 37, 48, 59].filter(x => x <= W - 7)) { caja(x, 7, 3, H - 10, '='); if (al() > .3) caja(x - 2, H - 6, 7, 3, '='); } caja(4, 10, W - 8, 2, '='); for (const x of [0, 9, 19, 30, 41, 52, 62].filter(x => x + 8 <= W)) hazCasa(x, 0, ent(6, 8), 3); },
      interior() {
        borde(0, 0, W, H, '#'); const cs = W < 28 ? Math.min(p.cuartos, 4) : W < 44 ? Math.min(p.cuartos, 6) : W > 44 ? Math.round(p.cuartos * 1.7) : p.cuartos, xs = [0]; const cols = Math.max(2, Math.ceil(cs / 2)); for (let i = 1; i < cols; i++) xs.push(Math.round(i * (W - 1) / cols) + ent(-2, 2)); xs.push(W - 1); const m = Math.floor(H / 2) + ent(-2, 1);
        for (let i = 1; i < xs.length - 1; i++) { caja(xs[i], 0, 1, H, '#'); caja(xs[i], ent(2, 5), 1, 3, '.'); caja(xs[i], ent(H - 8, H - 5), 1, 3, '.'); }
        if (cs > 3) for (let i = 0; i < xs.length - 1; i++) { if (i % 2 && cs < 6) continue; caja(xs[i], m, xs[i + 1] - xs[i], 1, '#'); caja(ent(xs[i] + 2, xs[i + 1] - 5), m, 3, 1, '.'); }
        caja(ent(X(18), X(22)), H - 1, 3, 1, '.'); caja(0, ent(Y(4), Y(6)), 1, 2, '.');
        if (p.barra) { for (let x = 4; x < Math.max(8, X(13)); x++) cosas.push(['barra', x, 4]); }
        if (p.filas) for (let x = 3; x < W - 3; x += 3) for (let y = 3; y < H - 3; y++) if (y % 6 && (y + 1) % 6 && ver(x, y) === '.' && ver(x - 1, y) === '.' && ver(x + 1, y) === '.') cosas.push([p.filas, x, y]);
      },
      nave() {
        borde(0, 0, W, H, '#'); caja(0, yc - 2, 1, 4, '.'); for (let x = 5; x < W - 7; x += 5) for (const y of [4, H - 5]) cosas.push(['columna', x, y]); for (let x = 1; x < W - 6; x++) for (const y of [yc - 1, yc]) cosas.push(['alfombra1', x, y]);
        for (const x of [X(12), X(26)]) { caja(x, 0, 1, 3, '#'); caja(x, H - 3, 1, 3, '#'); }
        if (p.mesas) for (let x = X(7); x < W - X(10); x++) for (const y of [yc - 4, yc + 3]) if (x % 7) cosas.push(['mesa', x, y]);
        if (p.bancos) for (let x = X(8); x < W - X(13); x += 3) for (const y of [yc - 5, yc - 4, yc - 3, yc + 2, yc + 3, yc + 4]) cosas.push(['banco', x, y]);
        if (p.foso) for (const y of [yc - 6, yc + 3]) caja(X(17), y, X(9), 3, 'a');
        if (p.trono) { cosas.push(['trono', W - 4, yc - 1]); cosas.push(['estatua', W - 4, yc - 4]); cosas.push(['estatua', W - 4, yc + 3]); } if (p.altar) { cosas.push(['altar', W - 5, yc - 1]); cosas.push(['altar', W - 5, yc]); cosas.push(['runa', W - 9, yc - 1]); } if (p.escena) { for (let y = 3; y < H - 3; y++) if (y < yc - 2 || y > yc + 1) cosas.push(['barra', W - 11, y]); }
      },
      salas() {
        caja(0, 0, W, H, '#'); const rs = []; for (let i = 0; i < (p.tam || kk > 1 ? 1200 : 260) && rs.length < (p.ancha ? cu(9, 4) : p.tam ? 30 : cu(12, 4)); i++) { const w = p.ancha ? ent(7, 12) : ent(5, 10), h2 = p.ancha ? ent(5, 9) : ent(4, 7), x = ent(1, W - w - 1), y = ent(1, H - h2 - 1); if (rs.every(r => x > r[0] + r[2] || r[0] > x + w || y > r[1] + r[3] || r[1] > y + h2)) rs.push([x, y, w, h2]); }
        rs.sort((a, b) => a[0] - b[0]); rs.forEach(([x, y, w, h2]) => caja(x, y, w, h2, '.')); const m = r => [r[0] + Math.floor(r[2] / 2), r[1] + Math.floor(r[3] / 2)]; for (let i = 1; i < rs.length; i++) pasillo(...m(rs[i - 1]), ...m(rs[i])); for (let i = 3; i < rs.length; i += 3) pasillo(...m(rs[i - 3]), ...m(rs[i]));
        const f = rs[0]; caja(0, f[1] + 1, f[0] + 1, 2, '.'); if (p.a) for (const r of rs.filter((_, i) => i % 3 === 1)) if (r[2] > 6 && r[3] > 5) caja(r[0] + 2, r[1] + 2, r[2] - 5, 1 + (r[3] > 6), 'a');
      },
      castillo() { // foso, puente, murallas con cuatro torres, cuartos pegados al muro y la torre del señor al fondo
        caja(X(4), 0, W - X(4), H, 'a'); cj(6, 2, 36, 18, '.'); cj(0, 10, 28, 2, ':'); cj(4, 10, 2, 2, '='); bd(6, 2, 36, 18, '#'); cj(6, 10, 1, 2, ':');
        for (const [x, y, px, py] of [[6, 2, 10, 4], [6, 15, 10, 17], [37, 2, 37, 4], [37, 15, 37, 17]]) { bd(x, y, 5, 5, '#'); pon(X(px), Y(py), '.'); }
        for (const [x, y, py] of [[13, 2, 7], [13, 14, 14]]) { bd(x, y, 11, 6, '#'); cj(x + 4, py, 2, 1, '.'); }
        bd(27, 6, 11, 10, '#'); cj(27, 10, 1, 2, '.'); cj(32, 6, 1, 10, '#'); cj(32, 8, 1, 2, '.'); cosas.push(['trono', X(36), Y(11)], ['estatua', X(36), Y(9)], ['estatua', X(36), Y(13)], ['alfombra1', X(34), Y(11)], ['alfombra1', X(35), Y(11)]);
        if (!p.rota) salones.push(...[[6, 2, 5, 5], [6, 15, 5, 5], [37, 2, 5, 5], [37, 15, 5, 5], [13, 2, 11, 6], [13, 14, 11, 6], [27, 6, 11, 10]].map(z => e4(...z)));
        if (p.rota) for (let i = 0; i < cu(46); i++) { const x = ent(X(6), X(41)), y = ent(Y(2), Y(19)); if (g[y][x] === '#') { g[y][x] = '.'; if (al() > .6) cosas.push(['roca', x, y]); } }
      },
      patio() {
        borde(0, 0, W, H, '#'); caja(0, yc - 2, 1, 4, '.'); caja(W - 1, yc - 2, 1, 4, '.'); for (const [x, y, px, py] of [[0, 0, 4, 3], [0, H - 5, 4, H - 3], [W - 5, 0, W - 5, 3], [W - 5, H - 5, W - 5, H - 3]]) { borde(x, y, 5, 5, '#'); pon(px, py, '.'); }
        for (const [x, w] of [[8, 9], [26, 9], [44, 9]].filter(([x, w]) => x + w <= W - 6)) { borde(x, 0, w, 5, '#'); caja(x + 3, 4, 3, 1, '.'); } for (let x = 8; x < W - 9; x += 4) { caja(x, H - 4, 1, 3, '#'); } cosas.push(['fuente', Math.floor(W / 2) - 1, Math.floor(H / 2) - 1]);
      },
      murallas() {
        const y1 = Y(3), y2 = Y(15), l = Y(7) - y1; caja(0, 0, W, H, 'a'); for (const y of [y1, y2]) caja(0, y, W, l, '.'); for (const x of [X(9), X(31)]) caja(x, y1, 4, y2 + l - y1, '.'); caja(X(17), Y(8), X(27) - X(17), Y(14) - Y(8), '.'); caja(X(9) + 4, yc - 1, X(17) - X(9) - 4, 2, '='); caja(X(27), yc - 1, X(31) - X(27), 2, '=');
        for (const [x, y] of [[4, 5], [11, 5], [22, 5], [33, 5], [40, 5], [4, 17], [11, 17], [22, 17], [33, 17], [40, 17]]) disco(X(x), y < 9 ? y1 + 2 : y2 + 2, 3 * Math.max(1, sx), 2.9 * Math.max(1, sy), '.'); for (let x = 1; x < W; x += 3) { if (ver(x, y1 - 1) === 'a') pon(x, y1, '#'); if (ver(x, y2 + l) === 'a') pon(x, y2 + l - 1, '#'); } caja(0, y1 + 1, 2, 2, '.');
      },
      celdas() {
        if (v) { // un pasillo con celdas a los dos lados; en los gigantes, dos
          caja(0, 0, W, H, '#'); for (const y0 of H > 30 ? [0, 18] : [0]) { const c = y0 + (H > 30 ? 9 : yc), l = Math.min(5, c - y0 - 4); caja(0, c - 2, W, 4, '.'); for (let x = 1; x < W - 5; x += 6) for (const [y, py] of [[c - 3 - l, c - 3], [c + 3, c + 2]]) { caja(x, y, 5, l, '.'); pon(x + 2, py, '.'); } } caja(W - 7, 2, 6, H - 4, '.'); return;
        }
        caja(0, 0, W, H, '#'); caja(0, 9, W, 4, '.'); for (let x = 1; x < W - 5; x += 6) for (const [y, py] of [[2, 7], [15, 14]]) { caja(x, y, 5, 5, '.'); caja(x + 2, py, 1, 2, '.'); if (py === 14) caja(x + 2, 13, 1, 2, '.'); } caja(W - 7, 2, 6, 18, '.'); },
      canales() { const fs = H < 16 ? [1, 8] : [2, 9, 16, 23, 30].filter(y => y + 5 < H), cs = [8, 21, 34, 47, 60].filter(x => x + 4 <= W - 6); caja(0, 0, W, H, '#'); for (const y of fs) { caja(0, y, W, 5, '.'); caja(0, y + 2, W, 1, 'a'); for (let x = 5; x < W; x += 9) caja(x, y + 2, 2, 1, '='); } for (const x of cs) { caja(x, 2, 4, H - 4, '.'); } for (const y of fs) for (const x of cs) caja(x + 1, y + 2, 2, 1, '='); if (H > 16) for (const x of cs) caja(x, 13, 1, 3, 'a'); },
      laberinto() { // celdas de 2 cuadros: pasillos anchos, con atajos para que no sea un suplicio
        caja(0, 0, W, H, '#'); const cw = Math.floor((W - 1) / 3), ch = Math.floor((H - 1) / 3), v = new Set(['0,0']), pila = [[0, 0]]; const abre = (a, b) => caja(1 + a * 3, 1 + b * 3, 2, 2, '.'); abre(0, 0);
        const une = (a, b, dx, dy) => caja(1 + a * 3 + (dx > 0 ? 2 : dx < 0 ? -1 : 0), 1 + b * 3 + (dy > 0 ? 2 : dy < 0 ? -1 : 0), dx ? 1 : 2, dy ? 1 : 2, '.');
        while (pila.length) { const [a, b] = pila.at(-1), xs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => a + x >= 0 && b + y >= 0 && a + x < cw && b + y < ch && !v.has(`${a + x},${b + y}`)); if (!xs.length) { pila.pop(); continue; } const [x, y] = xs[Math.floor(al() * xs.length)]; une(a, b, x, y); abre(a + x, b + y); v.add(`${a + x},${b + y}`); pila.push([a + x, b + y]); }
        for (let i = 0; i < cu(26); i++) { const a = ent(0, cw - 2), b = ent(0, ch - 2); al() > .5 ? une(a, b, 1, 0) : une(a, b, 0, 1); } W < 28 ? caja((W - 5) >> 1, (H - 4) >> 1, 5, 4, '.') : caja(d.mide ? (W - 9) >> 1 : 17, d.mide ? (H - 6) >> 1 : 8, 9, 6, '.'); caja(0, 1, 1, 2, '.');
      },
      cueva() {
        cada((x, y) => { g[y][x] = x < 1 || y < 1 || x > W - 2 || y > H - 2 || al() < (p.ancha ? .36 : W < 28 ? .37 : .43) ? '#' : '.'; });
        for (let k = 0; k < 5; k++) { const c = g.map(r => r.slice()); cada((x, y) => { let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!en(x + a, y + b) || c[y + b][x + a] === '#') n++; g[y][x] = n >= 5 ? '#' : '.'; }); }
        const f = onda(H / 2 - 1, 5); for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) pon(x, Math.max(1, Math.min(H - 2, Math.round(f(x)) + k)), p.carril && k === 1 ? ':' : '.');
        if (p.a) for (let i = 0; i < cu(5); i++) disco(ent(6, W - 7), ent(4, H - 5), ent(2, 4), ent(1, 2), 'a', q => q === '.'); for (let x = 0; x < W; x++) { const y = Math.max(1, Math.min(H - 2, Math.round(f(x)) + 1)); if (ver(x, y) === 'a') pon(x, y, '='); }
      },
      ruinas() { if (p.charcas) for (let i = 0; i < cu(6); i++) disco(ent(5, W - 6), ent(3, H - 4), ent(2, 4), ent(1, 2), 'a'); const px = W < 28 ? 9 : 11, py = H < 16 ? 7 : H < 20 ? 9 : 11, nx = Math.floor((W + 2) / px), ny = Math.floor((H + 1) / py); for (let i = 0; i < nx * ny; i++) hazCasa(2 + (i % nx) * px + ent(0, 2), 1 + Math.floor(i / nx) * py + ent(0, 2), ent(6, 8), ent(5, 7), 1); senda(() => H / 2 - 1, 2); },
      cementerio() { borde(1, 1, W - 2, H - 2, '#'); const y2 = Math.max(H - 7, yc + 2); caja(1, yc - 1, 1, 2, '.'); caja(W - 2, yc - 1, 1, 2, '.'); caja(0, yc - 1, W, 2, ':'); caja(W / 2 - 1, 1, 2, H - 2, ':'); hazCasa(W / 2 - 5, 2, 4, Math.min(5, yc - 3)); hazCasa(W / 2 + 2, y2, 6, Math.min(5, H - 2 - y2)); for (let y = 4; y < H - 3; y += 3) for (let x = 4; x < W - 3; x += 3) if (ver(x, y) === '.' && al() > .22) cosas.push(['tumba', x, y]); },
      campamento() { borde(0, 0, W, H, 'e'); for (const [x, y, w, h2] of [[0, yc - 1, 1, 3], [W - 1, yc - 1, 1, 3]]) caja(x, y, w, h2, '.'); cada((x, y, q) => { if (q === 'e') { g[y][x] = '.'; cosas.push(['estaca', x, y]); } }); senda(() => H / 2, 2); },
      trincheras() { for (const x of (W < 28 ? [9, 26] : [9, 17, 26, 34]).map(X)) { const f = onda(x, 1.3); for (let y = 0; y < H; y++) if (!(y % 7 === 2 || y % 7 === 3)) pon(Math.round(f(y)), y, '#'); } for (let i = 0; i < cu(6); i++) disco(ent(4, W - 5), ent(3, H - 4), 2, 1.6, ':'); },
      arena() { caja(0, 0, W, H, '#'); cada((x, y) => { const k = ((x - cx0) / (W / 2 - 3)) ** 2 + ((y - cy0) / (yc - 1.5)) ** 2; if (k < 1) g[y][x] = '.'; }); caja(0, yc - 2, 4, 4, '.'); caja(W - 4, yc - 2, 4, 4, '.'); caja(W / 2 - 2, 0, 4, 3, '.'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; cosas.push(['columna', Math.round(cx0 + W / 4 * Math.cos(a)), Math.round(cy0 + H / 4 * Math.sin(a))]); } },
      costa() { const f = onda(14 * sy, 1.8); cada((x, y) => { if (y > f(x)) g[y][x] = 'a'; }); disco(X(33), Y(17), 7 * rr, 2.2 * rr, '='); caja(X(30), Y(13), 3, Y(17) - Y(13), '='); },
      barcos() { caja(0, 0, W, H, 'a'); const solo1 = H < 16, c1 = solo1 ? yc : Y(5), c2 = H - 1 - c1, l = solo1 ? W - 5 : W - 9; for (const [cy, da] of solo1 ? [[c1, 0]] : [[c1, 0], [c2, 4]]) for (let x = 2 + da; x <= 2 + da + l; x++) { const k = (x - 2 - da) / l, r = Math.round(4.4 * (solo1 ? 1 : sy) * Math.min(1, Math.sin(Math.min(1, k * 1.7 + .32) * Math.PI / 2) * Math.min(1, (1 - k) * 4 + .25))); for (let y = cy - r; y <= cy + r; y++) pon(x, y, y === cy - r || y === cy + r ? '#' : '.'); } if (!solo1) for (const x of [X(14), X(24), X(33)]) for (let y = Y(7); y < Y(15); y++) if (ver(x, y) === 'a' || ver(x, y) === '#') caja(x, y, 2, 1, '='); for (const [x, y] of [[12, c1], [27, c1], ...(solo1 ? [] : [[17, c2], [31, c2]])]) cosas.push(['mastil', X(x), y]); },
      islas() { caja(0, 0, W, H, 'a'); const cs = [[6, 6], [7, 16], [17, 11], [27, 5], [28, 16], [38, 10]].map(([x, y]) => [X(x), Y(y)]); for (const [x, y] of cs) disco(x, y, ent(5, 6) * (v ? Math.max(.5, sx) : 1), ent(4, 5) * (v ? Math.max(.6, sy) : 1), '.'); for (const [a, b] of [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]]) { const [x0, y0] = cs[a], [x1, y1] = cs[b], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) for (let k = 0; k < 2; k++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), v = Math.abs(x1 - x0) > Math.abs(y1 - y0); const [q, r] = v ? [x, y + k] : [x + k, y]; if (ver(q, r) === 'a') pon(q, r, '='); } } },
      puentes() { const e5 = ([x, y, w, h2]) => [X(x), Y(y), Math.max(1, X(x + w) - X(x)), Math.max(1, Y(y + h2) - Y(y))]; caja(0, 0, W, H, 'a'); for (const [x, y, w, h2] of [[0, 7, 8, 8], [13, 1, 9, 7], [13, 14, 9, 7], [27, 6, 8, 10], [38, 1, 6, 7], [38, 14, 6, 7]].map(e5)) caja(x, y, w, h2, '.'); for (const [x, y, w, h2] of [[8, 7, 6, 2], [13, 7, 2, 2], [8, 13, 6, 2], [16, 8, 2, 6], [22, 6, 5, 2], [22, 14, 5, 2], [35, 6, 4, 2], [35, 14, 4, 2], [41, 8, 2, 6]].map(e5)) for (let a = x; a < x + w; a++) for (let b = y; b < y + h2; b++) if (ver(a, b) === 'a') pon(a, b, '='); },
    };
    T[d.t]();
    // árboles: más juntos en los bordes, y nunca en el camino
    if (p.arb) for (let i = 0, n = 0; i < 3000 && n < p.n * kk; i++) { const x = ent(0, W - 1), y = ent(0, H - 1), lejos = Math.min(y, H - 1 - y) / (H / 2); if (g[y][x] === '.' && !salones.some(([a, b, w, h2]) => x >= a && y >= b && x < a + w && y < b + h2) && al() > lejos * (d.t === 'campo' || d.t === 'rio' ? 1.05 : .3) && solo(x, y)) { g[y][x] = 't'; n++; } }
    // un estorbo solo se pone si alrededor se puede pasar: así ninguno corta el paso
    function solo(x, y) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!en(x + a, y + b) || !PISA.includes(g[y + b][x + a])) return al() < .5 && (d.t === 'campo' || d.t === 'rio') && en(x + a, y + b) && g[y + b][x + a] === 't'; return true; }
    const BLANDAS = /^(seta|hueso|alfombra|alfombra1|runa|telarana)$/;
    for (const c of cosas) { if (BLANDAS.test(c[0]) || c[0] === 'altar' && !PISA.includes(ver(c[1], c[2]))) continue; if (PISA.includes(ver(c[1], c[2]))) g[c[2]][c[1]] = 'o'; else c[0] = ''; }
    for (const q of (p.c || '').split(' ').filter(Boolean)) {
      const [, que, n] = q.match(/([a-z]+)(\d+)/), gorda = que === 'tienda' || que === 'carro' || que === 'fuente' && !cosas.some(c => c[0] === 'fuente');
      for (let i = 0, k = 0; i < 500 && k < cu(+n); i++) {
        const x = ent(1, W - 2), y = ent(1, H - 2);
        if (BLANDAS.test(que) ? g[y][x] !== '.' : g[y][x] !== '.' && !(g[y][x] === ':' && (d.t === 'plaza' || d.t === 'ciudad')) || !solo(x, y)) continue;
        if (gorda && !(solo(x + 1, y) && x < W - 3)) continue;
        cosas.push([que, x, y, al()]); k++;
        if (!BLANDAS.test(que)) { g[y][x] = 'o'; if (gorda) g[y][x + 1] = 'o'; }
      }
    }
    // la zona principal: lo que se queda aislado no cuenta como sitio al que ir
    let mejor = new Set(); const visto = new Set();
    cada((x, y, q) => { if (!PISA.includes(q) || visto.has(y * W + x)) return; const z = new Set([y * W + x]), cola = [[x, y]]; while (cola.length) { const [a, b] = cola.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (b + j) * W + a + i; if (en(a + i, b + j) && !z.has(k) && PISA.includes(g[b + j][a + i])) { z.add(k); cola.push([a + i, b + j]); } } } z.forEach(k => visto.add(k)); if (z.size > mejor.size) mejor = z; });
    if (['cueva', 'salas', 'laberinto'].includes(d.t)) cada((x, y, q) => { if (PISA.includes(q) && !mejor.has(y * W + x)) g[y][x] = '#'; });
    let entrada = null; for (let x = 1; x < W && !entrada; x++) for (const y of Array.from({ length: H }, (_, i) => i).sort((a, b) => Math.abs(a - H / 2 + .5) - Math.abs(b - H / 2 + .5)).slice(0, 12)) if (mejor.has(y * W + x)) { entrada = [x, y]; break; } // por la izquierda, a media altura
    const alturas = relieve();
    // puertas: huecos estrechos en un muro que dan a un sitio más ancho
    const puertas = suyas;
    if (['salas', 'interior', 'celdas', 'castillo', 'patio'].includes(d.t)) {
      const prueba = (celdas, lados) => { if (puertas.length < 9 && celdas.every(([x, y]) => ver(x, y) === '.' && x > 0 && x < W - 1 && y > 0 && y < H - 1) && lados.every(xs => xs.every(([x, y]) => PISA.includes(ver(x, y)))) && puertas.every(q => q.every(([a, b]) => celdas.every(([x, y]) => Math.abs(a - x) + Math.abs(b - y) > 4)))) puertas.push(celdas); };
      for (let x = 2; x < W - 2; x++) for (let y = 1; y < H - 1; y++) for (const n of [1, 2, 3]) {
        const col = Array.from({ length: n }, (_, i) => [x, y + i]), fila = Array.from({ length: n }, (_, i) => [x + i, y]);
        if (ver(x, y - 1) === '#' && ver(x, y + n) === '#' && (PISA.includes(ver(x + 1, y - 1)) || PISA.includes(ver(x - 1, y - 1)))) prueba(col, [col.map(([a, b]) => [a - 1, b]), col.map(([a, b]) => [a + 1, b])]);
        if (ver(x - 1, y) === '#' && ver(x + n, y) === '#' && (PISA.includes(ver(x - 1, y + 1)) || PISA.includes(ver(x - 1, y - 1)))) prueba(fila, [fila.map(([a, b]) => [a, b - 1]), fila.map(([a, b]) => [a, b + 1])]);
      }
    }
    // El relieve: de 0 a 3 niveles. Subir uno cuesta el doble; dos de golpe son un barranco, que ni se sube ni se baja andando.
    // Va con su propia suerte, para que los mapas de siempre sigan teniendo cada cosa en su sitio
    function relieve() {
      const a1 = semilla('relieve ' + id), e = (a, b) => a + Math.floor(a1() * (b - a + 1)), z0 = () => Array.from({ length: H }, () => Array(W).fill(0)), tierra = (x, y) => !'#ac='.includes(ver(x, y)); let hs = z0();
      if (d.t === 'propio') { cada((x, y) => { const q = d.g[y * W + x]; if (q === 'h') hs[y][x] = 1; if (q === 'j') hs[y][x] = 2; }); return hs; }
      if (d.t === 'nave') { cada((x, y) => { if (x >= W - 7 && tierra(x, y)) hs[y][x] = 1; }); return hs; }
      if (d.t === 'castillo') { cada((x, y) => { if (x > X(32) && x < X(37) && y > Y(6) && y < Y(15) && tierra(x, y)) hs[y][x] = 1; }); return hs; }
      if (d.t === 'arena') { cada((x, y) => { const r = Math.hypot(x - cx0, (y - cy0) * 1.2) / rr; if (tierra(x, y)) hs[y][x] = r < 2.2 ? 2 : r < 4.4 ? 1 : 0; }); return hs; }
      const n = { campo: 6, rio: 5, charcas: 5, canon: 4, ruinas: 4, cueva: 5, costa: 3, islas: 6, campamento: 3, cementerio: 3, trincheras: 5, pueblo: 2, comarca: 5 }[d.t] * (p.tam ? 2 : v ? Math.max(.34, kk) : 1) || 0; if (!n || !entrada) return hs;
      const llega = q => { const v = new Set([entrada[1] * W + entrada[0]]), cola = [entrada]; while (cola.length) { const [x, y] = cola.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + j) * W + x + i; if (en(x + i, y + j) && !v.has(k) && mejor.has(k) && Math.abs(q[y + j][x + i] - q[y][x]) < 2) { v.add(k); cola.push([x + i, y + j]); } } } return v.size === mejor.size; };
      const sitios = [...mejor];
      for (let i = 0; i < n; i++) {
        const k = sitios[e(0, sitios.length - 1)], cx = k % W, cy = Math.floor(k / W), alta = Math.min(W < 28 ? 2 : 3, e(1, 3)), rx = alta * 2 + e(1, 3), ry = Math.min(7, alta * 2 + e(0, 1)), giro = a1() * 6.28, corte = alta > 1 && a1() < .7;
        for (const con of corte ? [true, false] : [false]) {
          const q = hs.map(r => r.slice()); cada((x, y) => { if (!tierra(x, y) || Math.hypot(x - entrada[0], y - entrada[1]) < 4) return; const r = Math.hypot((x - cx) / rx, (y - cy) / ry), cara = (x - cx) * Math.cos(giro) + (y - cy) * Math.sin(giro) > .4; const v = con && cara ? r < .62 ? alta : 0 : r < 1 ? Math.ceil(alta * (1 - r)) : 0; q[y][x] = Math.max(q[y][x], v); });
          if (llega(q)) { hs = q; break; }
        }
      }
      return hs;
    }
    // pozos en los pueblos que no tenían, y las casas por dentro. Con su propia suerte y al final, para no mover lo que ya había
    const a2 = semilla('por dentro ' + id), e2 = (a, b) => a + Math.floor(a2() * (b - a + 1)), techo = {};
    if (['pueblo', 'plaza', 'cementerio', 'campamento', 'patio'].includes(d.t) && !cosas.some(c => c[0] === 'pozo')) for (let i = 0; i < 300; i++) { const x = e2(3, W - 4), y = e2(2, H - 3); if (!PISA.includes(g[y][x]) || Math.hypot(x - entrada?.[0], y - entrada?.[1]) < 4 || !solo(x, y) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !PISA.includes(ver(x + a, y + b)))) continue; cosas.push(['pozo', x, y, a2()]); g[y][x] = 'o'; mejor.delete(y * W + x); break; }
    casas.forEach((c, i) => {
      const [x, y, w, h2] = c; if (w < 4 || h2 < 3) return; const ops = [];
      for (let a = x + 1; a < x + w - 1; a++) ops.push([a, y + h2 - 1, a, y + h2, a, y + h2 - 2], [a, y, a, y - 1, a, y + 1]); for (let b = y + 1; b < y + h2 - 1; b++) ops.push([x, b, x - 1, b, x + 1, b], [x + w - 1, b, x + w, b, x + w - 2, b]);
      const bien = ops.filter(([, , a, b]) => mejor.has(b * W + a) && en(a, b) && alturas[b][a] < 2), calle = bien.filter(([, , a, b]) => g[b][a] === ':'), de = calle.length ? calle : bien, o = de[e2(0, de.length - 1)]; if (!o) return;
      const [px, py, , , dx, dy] = o; caja(x + 1, y + 1, w - 2, h2 - 2, '.'); pon(px, py, '.'); c[5] = puertas.length; puertas.push([[px, py]]);
      const suelo = []; for (let b = y + 1; b < y + h2 - 1; b++) for (let a = x + 1; a < x + w - 1; a++) { techo[`${a},${b}`] = i; suelo.push([a, b]); }
      const unido = () => { const v = new Set([`${dx},${dy}`]), cola = [[dx, dy]]; while (cola.length) { const [a, b] = cola.pop(); for (const [q, r] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${a + q},${b + r}`; if (techo[k] === i && g[b + r][a + q] === '.' && !v.has(k)) { v.add(k); cola.push([a + q, b + r]); } } } return suelo.every(([a, b]) => g[b][a] === 'o' || v.has(`${a},${b}`)); };
      const resto = ['estante', 'chimenea', 'barril', 'caja', 'banco', 'caldero', 'armas', 'estante'].map(k => [a2(), k]).sort((a, b) => a[0] - b[0]).map(k => k[1]), que = [...(a2() < .5 ? ['cofre'] : []), 'cama', 'mesa', ...resto].slice(0, Math.max(1, Math.min(6, Math.floor(suelo.length / 3))));
      for (const k of que) for (let t = 0; t < 14; t++) { const [a, b] = suelo[e2(0, suelo.length - 1)]; if (g[b][a] !== '.' || a === dx && b === dy || k !== 'mesa' && a > x + 1 && a < x + w - 2 && b > y + 1 && b < y + h2 - 2) continue; g[b][a] = 'o'; if (!unido()) { g[b][a] = '.'; continue; } cosas.push([k, a, b, a2()]); break; }
      mejor.add(py * W + px); for (const [a, b] of suelo) if (g[b][a] === '.') mejor.add(b * W + a);
    });
    return { ...d, techo, h: alturas, salones, g0: g.map(r => r.slice()), zona0: new Set(mejor), puertas, g, cosas: cosas.filter(c => c[0]), casas, zona: mejor, entrada, cols: W, filas: H };
  }
  // Lo que se rompe deja pasar. «g0» es el mapa entero, que es el que se dibuja
  const alto = (id, x, y) => plano(id)?.h?.[y]?.[x] || 0;
  function rompe(id, xs, mas = []) { // «mas»: lo que se pone encima, como una caja movida ('o') o un puente ('=')
    const p = plano(id); if (!p) return; const W = p.cols, H = p.filas;
    p.g.forEach((r, y) => r.forEach((_, x) => { r[x] = p.g0[y][x]; })); p.zona = new Set(p.zona0); for (const [x, y] of xs) if (p.g[y]?.[x] && !PISA.includes(p.g[y][x])) p.g[y][x] = '.';
    for (const [x, y, q] of mas) if (p.g[y]?.[x]) { p.g[y][x] = q; if (q === 'o') p.zona.delete(y * W + x); }
    const cola = [...xs, ...mas.filter(c => c[2] !== 'o')].filter(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => p.zona.has((y + b) * W + x + a))); // por lo roto se puede llegar a sitios nuevos
    while (cola.length) { const [x, y] = cola.pop(), k = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || p.zona.has(k) || !PISA.includes(p.g[y][x])) continue; p.zona.add(k); cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  }
  const libre = (id, x, y) => { const p = plano(id); return !p || PISA.includes(p.g[y]?.[x] ?? '#'); };

  // ------------------------------------------------------------ dibujarlo
  const hex = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''); // más oscuro, y en #rrggbb, que es lo que entiende muro()
  // «ventana»: solo ese trozo [x, y, ancho, alto]; «faltan»: cosas que ya no están; «solo»: una cosa suelta, sin fondo
  // «abiertas»: las casas sin tejado, como se ven al entrar
  function dibuja(id, k = .75, { ventana, faltan, solo, abiertas } = {}) {
    const { cols: W, filas: H, techo } = plano(id); ventana ||= [0, 0, W, H];
    const m = { ...plano(id), g: plano(id).g0 }, p = m.p, al = semilla('dibujo ' + id), [c, g] = lienzo(Math.round(ventana[2] * Q * k), Math.round(ventana[3] * Q * k)), an = W * Q, alto = H * Q, S1 = SUELO[p.s], ver = (x, y) => m.g[y]?.[x];
    g.scale(k, k); g.translate(-ventana[0] * Q, -ventana[1] * Q);
    const fuera = (x, y, f) => { if (!faltan?.has(`${x},${y}`) && (abiertas || !(`${x},${y}` in techo))) return f(); g.save(); g.translate(1e5, 0); f(); g.restore(); }; // se dibuja lejos, para no cambiar la suerte de lo que viene detrás
    const cada = f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y, m.g[y][x]); }, tono = (q, v = .14) => mezcla(q, al() > .5 ? '#ffffff' : '#000000', 1 - al() * v), sombra = (x, y, r) => solo || mancha(g, x + r * .2, y + r * .3, r * 1.4, '#000', .6);
    const tablones = (x0, y0, w, h2, base) => { for (let x = x0; x < x0 + w; x += 32) for (let y = y0 - al() * 150; y < y0 + h2;) { const l = 110 + al() * 150, a = Math.max(y0, y), b = Math.min(y0 + h2, y + l); if (b > a) { g.fillStyle = tono(base, .22); g.fillRect(x, a, 32, b - a); g.strokeStyle = '#2e1b0daa'; g.lineWidth = 1.5; g.strokeRect(x, a, 32, b - a); } y += l; } };
    // el suelo
    if (S1[1]) { terreno(g, al, an, alto, S1[0], S1[1], 420); if (S1[2]) brizna(g, al, an, alto, S1[2], 2600); motas(g, al, an, alto, [S1[1][1], S1[1][0]], 700, 3); }
    else if (S1[2]) tablones(0, 0, an, alto, S1[0]);
    else { losas(g, al, 0, 0, an, alto, Q, S1[0], S1[3]); for (let i = 0; i < 90; i++) mancha(g, al() * an, al() * alto, 40 + al() * 130, al() > .35 ? '#000' : S1[0], .22); }
    for (const [x, y, w, h2] of m.salones) losas(g, al, x * Q, y * Q, w * Q, h2 * Q, Q, '#6a665e', '#1d1b19');
    // los caminos
    if (S1[1] || p.juntas) { const col = p.juntas ? '#8a847a' : { nieve: '#a8b4c0', arena: '#b0915a', ceniza: '#5a504c', barro: '#75613c', roca: '#6f665c' }[p.s] || '#a08656'; if (!p.carril) for (const [r, a, z] of [[50, .55, mezcla(col, '#000000', .72)], [38, .9, col]]) { g.fillStyle = z; g.globalAlpha = a; cada((x, y, q) => { if (q === ':' || q === '=' && p.a !== 'lava' && ver(x - 1, y) === ':') { g.beginPath(); g.arc((x + .5) * Q + (al() - .5) * 14, (y + .5) * Q + (al() - .5) * 14, r, 0, 7); g.fill(); if (q === ':' && ver(x + 1, y) === ':' && ver(x, y + 1) === ':') g.fillRect((x + .5) * Q, (y + .5) * Q, Q, Q); } }); } g.globalAlpha = 1; }
    if (p.carril) cada((x, y, q) => { if (q !== ':') return; g.fillStyle = '#5a3a1c'; for (let i = 0; i < 3; i++) g.fillRect(x * Q + 5 + i * 21, y * Q + 12, 11, 40); g.fillStyle = '#a8a8b0'; g.fillRect(x * Q, y * Q + 17, Q, 5); g.fillRect(x * Q, y * Q + 42, Q, 5); });
    // el agua, la lava o el vacío
    if (p.a) {
      const [hondo, claro, orilla] = AGUA[p.a], agua = (x, y) => ['a', '='].includes(ver(x, y));
      for (const [r, z] of [[47, orilla], [38, hondo]]) { g.fillStyle = z; cada((x, y, q) => { if (!agua(x, y)) return; g.beginPath(); g.arc((x + .5) * Q, (y + .5) * Q, r, 0, 7); g.fill(); if (agua(x + 1, y)) g.fillRect((x + .5) * Q, (y + .5) * Q - r, Q, 2 * r); if (agua(x, y + 1)) g.fillRect((x + .5) * Q - r, (y + .5) * Q, 2 * r, Q); if (agua(x + 1, y + 1) && agua(x + 1, y) && agua(x, y + 1)) g.fillRect((x + .5) * Q, (y + .5) * Q, Q, Q); }); }
      cada((x, y, q) => { if (!agua(x, y)) return; const a = (x + al()) * Q, b = (y + al()) * Q; if (al() > .45) mancha(g, a, b, 34 + al() * 26, claro, p.a === 'lava' ? .8 : p.a === 'nube' ? .7 : .3); if (al() > .55 && p.a !== 'vacio') { g.strokeStyle = claro; g.globalAlpha = .45; g.lineWidth = 2.5; g.beginPath(); g.arc(a, b, 9 + al() * 13, 3.6, 5.8); g.stroke(); g.globalAlpha = 1; } if (p.a === 'vacio' && al() > .6) { g.fillStyle = '#ffffff'; g.globalAlpha = al(); g.fillRect(a, b, 2.5, 2.5); g.globalAlpha = 1; } });
    }
    cada((x, y, q) => { if (q !== '=') return; const v = ver(x, y - 1) === '=' || ver(x, y + 1) === '=', h2 = ver(x - 1, y) === '=' || ver(x + 1, y) === '='; const largo = h2 && (ver(x - 2, y) !== 'a' || !v), base = p.a === 'vacio' || p.a === 'lava' ? '#77736c' : '#8f6236'; for (let i = 0; i < 4; i++) { g.fillStyle = tono(base, .2); largo ? g.fillRect(x * Q + i * 16, y * Q, 14.5, Q) : g.fillRect(x * Q, y * Q + i * 16, Q, 14.5); } g.strokeStyle = '#2a1a0c'; g.lineWidth = 5; for (const [a, b, u, w2] of [[0, 0, 0, -1], [0, 1, 0, 1]]) if (ver(x, y + w2) === 'a') { g.beginPath(); g.moveTo(x * Q, (y + b) * Q); g.lineTo((x + 1) * Q, (y + b) * Q); g.stroke(); } for (const [a, u] of [[0, -1], [1, 1]]) if (ver(x + u, y) === 'a') { g.beginPath(); g.moveTo((x + a) * Q, y * Q); g.lineTo((x + a) * Q, (y + 1) * Q); g.stroke(); } });
    if (!solo) relieve1(g, c, m.h, k, cada, semilla('terraplen ' + id));
    // los muros
    const natural = m.t === 'cueva' || m.t === 'canon', cm = p.m || S1[0], toca = (x, y) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = ver(x + a, y + b); if (q && q !== '#') return true; } return false; };
    if (natural) { g.fillStyle = mezcla(cm, '#000000', .3); cada((x, y, q) => { if (q === '#') { g.beginPath(); g.arc((x + .5) * Q, (y + .5) * Q, 44, 0, 7); g.fill(); g.fillRect(x * Q, y * Q, Q, Q); } }); cada((x, y, q) => { if (q === '#' && toca(x, y)) { roca(g, al, (x + .3 + al() * .4) * Q, (y + .3 + al() * .4) * Q, 34 + al() * 12, tono(cm, .2), mezcla(cm, '#000000', .42)); if (al() > .5) roca(g, al, (x + al()) * Q, (y + al()) * Q, 15 + al() * 9, tono(cm, .25), mezcla(cm, '#000000', .5)); } }); }
    else { cada((x, y, q) => { if (q === '#' && !toca(x, y)) { g.fillStyle = '#0d0c0c'; g.fillRect(x * Q, y * Q, Q + 1, Q + 1); } }); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (ver(x, y) !== '#' || !toca(x, y)) continue; let n = 1; while (ver(x + n, y) === '#' && toca(x + n, y)) n++; g.fillStyle = '#00000059'; g.fillRect(x * Q - 6, y * Q + Q, n * Q + 18, 18); muro(g, al, x * Q, y * Q, n * Q, Q, hex(cm, p.s === 'marmol' ? .85 : .78)); x += n; } }
    const interior = (x, y, w, h2, pu) => { // suelo de tablas y paredes de madera
      const a3 = semilla(`casa ${id}${x},${y}`), [px, py] = m.puertas[pu][0], tabla = (a, b) => { for (let i = 0; i < 4; i++) { g.fillStyle = mezcla('#94683e', a3() > .5 ? '#ffffff' : '#000000', 1 - a3() * .16); g.fillRect(a * Q, b * Q + i * 16, Q + 1, 15); g.fillStyle = '#2e1b0d88'; g.fillRect(a * Q, b * Q + i * 16 + 15, Q + 1, 1.5); if (a3() > .6) g.fillRect((a + a3()) * Q, b * Q + i * 16, 1.5, 15); } };
      g.fillStyle = '#00000066'; g.fillRect(x * Q + 8, y * Q + 10, w * Q, h2 * Q); for (let b = y; b < y + h2; b++) for (let a = x; a < x + w; a++) { if (ver(a, b) !== 'c') { tabla(a, b); continue; } g.fillStyle = mezcla('#6a4a2c', '#000000', .82 + a3() * .18); g.fillRect(a * Q, b * Q, Q + 1, Q + 1); const tumbado = b === y || b === y + h2 - 1; g.fillStyle = '#2a1a0c'; for (let i = 0; i < 4; i++) tumbado ? g.fillRect(a * Q, b * Q + i * 16, Q + 1, 2) : g.fillRect(a * Q + i * 16, b * Q, 2, Q + 1); }
      g.fillStyle = '#00000055'; g.fillRect((x + 1) * Q, (y + 1) * Q, (w - 2) * Q, 9); g.fillRect((x + 1) * Q, (y + 1) * Q, 9, (h2 - 2) * Q); g.fillStyle = '#b5894f'; g.fillRect(px * Q + 9, py * Q + 9, Q - 18, Q - 18);
    };
    // las casas, vistas desde arriba
    for (const [x, y, w, h2, t, pu] of m.casas) { const dentro = abiertas && pu != null; if (dentro) { g.save(); g.translate(1e5, 0); } const a = x * Q, b = y * Q, l = w * Q, z = h2 * Q, col = (p.s === 'nieve' ? ['#e4edf5', '#d5e2ee', '#eef4f9', '#c8d8e6', '#dfe9f2'] : p.s === 'arena' || p.s === 'arenisca' ? ['#c9a468', '#b88a50', '#d8b880', '#a87a48', '#c0935a'] : ['#8a4a34', '#6a5a44', '#7a3f3a', '#4f5f6a', '#8f6a3a'])[t]; g.fillStyle = '#00000077'; g.fillRect(a + 10, b + 14, l, z); const tumbado = w >= h2; for (const lado of [0, 1]) { g.fillStyle = mezcla(col, '#000000', lado ? .72 : 1); tumbado ? g.fillRect(a, b + lado * z / 2, l, z / 2) : g.fillRect(a + lado * l / 2, b, l / 2, z); } g.strokeStyle = '#00000038'; g.lineWidth = 3; for (let i = 14; i < (tumbado ? z : l); i += 14) { g.beginPath(); if (tumbado) { g.moveTo(a, b + i); g.lineTo(a + l, b + i); } else { g.moveTo(a + i, b); g.lineTo(a + i, b + z); } g.stroke(); } for (let i = 0; i < w * h2 * 2; i++) { g.fillStyle = al() > .5 ? '#ffffff18' : '#00000022'; g.fillRect(a + al() * (l - 24), b + Math.floor(al() * (z / 14 - 1)) * 14, 22, 13); } g.strokeStyle = mezcla(col, '#000000', .4); g.lineWidth = 7; g.strokeRect(a, b, l, z); g.lineWidth = 9; g.beginPath(); if (tumbado) { g.moveTo(a, b + z / 2); g.lineTo(a + l, b + z / 2); } else { g.moveTo(a + l / 2, b); g.lineTo(a + l / 2, b + z); } g.stroke(); g.fillStyle = '#5f5a54'; g.fillRect(a + l * .72, b + z * .2, 30, 30); g.fillStyle = '#1a1614'; g.fillRect(a + l * .72 + 7, b + z * .2 + 7, 16, 16); if (dentro) { g.restore(); interior(x, y, w, h2, pu); } }
    // las cosas
    const redondo = (x, y, r, z, b = '#2a1c10') => { g.fillStyle = z; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = b; g.lineWidth = 3; g.stroke(); }, cuadro = (x, y, w, h2, z, b = '#2a1c10') => { g.fillStyle = z; caja2(g, x - w / 2, y - h2 / 2, w, h2, 5); g.fill(); g.strokeStyle = b; g.lineWidth = 3; g.stroke(); };
    const luz = (x, y, z, r = 150) => solo || mancha(g, x, y, r, z, .42);
    const C = {
      roca: (x, y) => roca(g, al, x, y, 20 + al() * 9, tono('#8d8c86'), '#4c4b48'), menhir: (x, y) => { sombra(x, y, 26); cuadro(x, y, 34, 50, tono('#9a988f'), '#3a3834'); }, tronco: (x, y) => { sombra(x, y, 24); g.save(); g.translate(x, y); g.rotate(al() * 3); cuadro(0, 0, 54, 20, '#6a4a2a'); redondo(27, 0, 9, '#c29a64'); g.restore(); },
      seta: (x, y) => { for (let i = 0; i < 3; i++) { const a = x + (al() - .5) * 36, b = y + (al() - .5) * 36, z = p.s === 'oscura' || p.s === 'jungla' ? ['#6fe0d0', '#c07ae0', '#7fb0ff'][i] : ['#c2402f', '#d8a060', '#a8583a'][i]; if (p.s === 'oscura' || p.s === 'jungla') luz(a, b, z, 46); redondo(a, b, 6 + al() * 6, z, '#00000066'); g.fillStyle = '#ffffffaa'; g.fillRect(a - 2, b - 3, 3, 3); } },
      hueso: (x, y) => { g.strokeStyle = '#e4dcc4'; g.lineWidth = 5; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = al() * 3, l = 9 + al() * 9; g.beginPath(); g.moveTo(x - l * Math.cos(a), y - l * Math.sin(a) + i * 6); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a) + i * 6); g.stroke(); } if (al() > .5) { redondo(x + 13, y - 10, 8, '#e4dcc4', '#6a6250'); g.fillStyle = '#2a2620'; g.fillRect(x + 9, y - 12, 3, 4); g.fillRect(x + 14, y - 12, 3, 4); } },
      cactus: (x, y) => { sombra(x, y, 20); for (const [a, b, r] of [[0, 0, 17], [16, 8, 10], [-14, -9, 9]]) redondo(x + a, y + b, r, '#4a8a4a', '#1f4a24'); }, barril: (x, y) => { sombra(x, y, 22); redondo(x, y, 22, '#8a5a30'); redondo(x, y, 14, '#a87440', '#3a3a3a'); }, caja: (x, y) => { sombra(x, y, 24); cuadro(x, y, 46, 46, tono('#a07040')); g.strokeStyle = '#5a3a1c'; g.beginPath(); g.moveTo(x - 20, y - 20); g.lineTo(x + 20, y + 20); g.moveTo(x + 20, y - 20); g.lineTo(x - 20, y + 20); g.stroke(); },
      carro: (x, y) => { sombra(x + 32, y, 46); cuadro(x + 32, y, 96, 50, '#8a5f36'); g.fillStyle = '#3b2412'; for (const a of [4, 60]) for (const b of [-32, 24]) g.fillRect(x + a - 6, y + b, 26, 9); g.fillStyle = '#d8b860'; for (let i = 0; i < 14; i++) g.fillRect(x - 6 + al() * 74, y - 17 + al() * 30, 13, 4); }, valla: (x, y) => { g.fillStyle = '#00000055'; g.fillRect(x - 30, y + 2, 64, 10); g.fillStyle = '#8a6238'; g.fillRect(x - 32, y - 5, 64, 8); for (const a of [-26, 0, 26]) g.fillRect(x + a - 4, y - 12, 8, 24); },
      estatua: (x, y) => { sombra(x, y, 27); cuadro(x, y, 52, 52, '#77736c', '#2a2826'); redondo(x, y, 18, '#b0aca2', '#4a4742'); redondo(x, y - 3, 9, '#d0ccc2', '#4a4742'); }, columna: (x, y) => { mancha(g, x + 8, y + 12, 46, '#000', .8); redondo(x, y, 27, mezcla(cm, '#ffffff', .72), '#1d1b19'); redondo(x - 3, y - 4, 17, mezcla(cm, '#ffffff', .5), '#00000044'); }, farol: (x, y) => { luz(x, y, '#ffb04a', 190); redondo(x, y, 10, '#3a3430'); redondo(x, y, 5, '#fff3c0', '#ffb04a'); }, pozo: (x, y) => { sombra(x, y, 30); redondo(x, y, 30, '#8a857a', '#2a2826'); redondo(x, y, 18, '#12222c', '#2a2826'); },
      fuente: (x, y) => { sombra(x + 32, y + 6, 62); redondo(x + 32, y, 62, '#a8a294', '#4a463e'); redondo(x + 32, y, 48, '#4a9ab8', '#6f6a60'); redondo(x + 32, y, 17, '#c8c2b4', '#4a463e'); g.strokeStyle = '#d8f4f8'; for (const r of [26, 36]) { g.beginPath(); g.arc(x + 32, y, r, 0, 7); g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; } }, puesto: (x, y, v) => { sombra(x, y, 34); const z = ['#b83a34', '#3a6ab0', '#3f8a4a', '#c08a2a'][Math.floor((v || 0) * 4)]; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f0e8d8' : z; g.fillRect(x - 33 + i * 11, y - 27, 11, 54); } g.strokeStyle = '#3b2412'; g.lineWidth = 3; g.strokeRect(x - 33, y - 27, 66, 54); },
      hoguera: (x, y) => { luz(x, y, '#ff8a2c', 210); for (let i = 0; i < 8; i++) redondo(x + 21 * Math.cos(i * .785), y + 21 * Math.sin(i * .785), 7, '#77736c', '#2a2826'); mancha(g, x, y, 26, '#ff7a1f', 1); mancha(g, x, y, 14, '#fff0a0', 1); }, mesa: (x, y, v) => mesa1(g, al, x, y, 25, (v || 0) > .5), cama: (x, y) => { sombra(x, y, 26); cuadro(x, y, 40, 56, '#6a4526'); cuadro(x, y + 7, 34, 38, ['#a83a3a', '#3a5a8a', '#4a7a4a'][Math.floor(al() * 3)]); cuadro(x, y - 18, 28, 13, '#f0ead8'); },
      estante: (x, y) => { sombra(x, y, 28); cuadro(x, y, 58, 58, '#5a3a20'); for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) { g.fillStyle = ['#a83a34', '#3a6a9a', '#c09a3a', '#4a7a4a', '#7a4a8a'][Math.floor(al() * 5)]; g.fillRect(x - 25 + i * 5.6, y - 25 + f * 17, 4.6, 14); } }, alfombra: (x, y) => { g.fillStyle = '#8a2f2a'; g.fillRect(x - 60, y - 40, 120, 80); g.strokeStyle = '#d8a84a'; g.lineWidth = 4; g.strokeRect(x - 52, y - 32, 104, 64); }, alfombra1: (x, y) => { g.fillStyle = p.s === 'sangre' ? '#3a1014' : p.bancos && p.altar ? '#b8963a' : '#8a2f2a'; g.fillRect(x - 32, y - 32, 64, 64); g.fillStyle = '#d8a84a'; g.fillRect(x - 32, y / Q % 2 < 1 === (Math.floor(y / Q) === 10) ? y - 32 : y + 26, 64, 6); },
      chimenea: (x, y) => { luz(x, y, '#ff8a2c', 230); cuadro(x, y, 60, 60, '#77736c', '#2a2826'); cuadro(x, y, 38, 38, '#1c0f08'); mancha(g, x, y, 22, '#ff8a2c', 1); }, barra: (x, y) => { g.fillStyle = '#00000066'; g.fillRect(x - 32, y - 14, 64, 48); g.fillStyle = '#a06a38'; g.fillRect(x - 32, y - 24, 64, 44); g.fillStyle = '#6a3f1e'; g.fillRect(x - 32, y + 14, 64, 10); if (al() > .5) redondo(x + (al() - .5) * 34, y - 6, 7, '#d8b060'); }, banco: (x, y) => { g.fillStyle = '#00000055'; g.fillRect(x - 14, y - 28, 34, 64); g.fillStyle = '#7a4e28'; g.fillRect(x - 18, y - 32, 30, 64); g.fillStyle = '#5a3a1c'; g.fillRect(x - 18, y - 32, 8, 64); },
      trono: (x, y) => { luz(x, y + 32, '#ffd46a', 170); cuadro(x, y + 32, 60, 84, '#c09a3a', '#5a4010'); cuadro(x - 4, y + 32, 42, 56, '#8a1f2a'); }, altar: (x, y) => { cuadro(x, y, 58, 64, '#b0a898', '#4a463e'); luz(x, y, p.s === 'sangre' ? '#ff3a3a' : '#ffe9a0', 120); redondo(x, y, 9, p.s === 'sangre' ? '#8a1018' : '#fff3c0'); }, armas: (x, y) => { sombra(x, y, 25); cuadro(x, y, 56, 28, '#6a4526'); g.strokeStyle = '#c8ccd4'; g.lineWidth = 4; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(x + i * 10, y - 24); g.lineTo(x + i * 10, y + 20); g.stroke(); } },
      runa: (x, y) => { const z = p.s === 'ceniza' || p.s === 'sangre' ? '#ff5a3a' : '#6fd0ff'; luz(x, y, z, 90); g.strokeStyle = z; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, 42, 0, 7); g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + 42 * Math.sin(i * 2.513), y - 42 * Math.cos(i * 2.513)); g.stroke(); }, cristal: (x, y) => { const z = p.s === 'hielo' ? '#c8f0ff' : ['#7fe0c0', '#a98af0', '#7fd0f0', '#e08ad0'][Math.floor(al() * 4)]; luz(x, y, z, 100); for (let j = 0; j < 5; j++) { const a = -1.57 + (j - 2) * .55, q = 20 + al() * 18; g.fillStyle = mezcla(z, '#ffffff', .75); g.beginPath(); g.moveTo(x - 7, y + 10); g.lineTo(x + q * Math.cos(a), y + 10 + q * Math.sin(a)); g.lineTo(x + 7, y + 10); g.fill(); g.strokeStyle = '#ffffff88'; g.lineWidth = 1.5; g.stroke(); } },
      caldero: (x, y) => { sombra(x, y, 26); luz(x, y, '#8af04a', 95); redondo(x, y, 25, '#2a2a30', '#101014'); redondo(x, y, 17, '#6ac03a', '#2f5a1a'); for (let i = 0; i < 4; i++) redondo(x + (al() - .5) * 20, y + (al() - .5) * 20, 3, '#c8f08a', '#6ac03a'); }, cofre: (x, y) => { luz(x, y, '#ffd46a', 80); cuadro(x, y, 48, 34, '#8a5a28'); g.fillStyle = '#d8a83a'; g.fillRect(x - 24, y - 3, 48, 6); cuadro(x, y, 11, 13, '#f0cc5a'); }, tumba: (x, y) => { sombra(x, y, 25); cuadro(x, y, 38, 54, tono('#8a8780'), '#2f2d2a'); g.strokeStyle = '#4a4742'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 17); g.lineTo(x, y + 12); g.moveTo(x - 10, y - 7); g.lineTo(x + 10, y - 7); g.stroke(); },
      telarana: (x, y) => { g.strokeStyle = '#e8e8f0'; g.globalAlpha = .5; g.lineWidth = 1.8; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 46 * Math.cos(i * .785), y + 46 * Math.sin(i * .785)); g.stroke(); } for (const r of [14, 27, 40]) { g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(x + r * Math.cos(i * .785), y + r * Math.sin(i * .785)); g.stroke(); } g.globalAlpha = 1; }, huevo: (x, y) => { sombra(x, y, 22); for (const [a, b] of [[-11, 5], [11, 7], [0, -9]]) { g.fillStyle = '#e4e0d0'; g.beginPath(); g.ellipse(x + a, y + b, 11, 15, 0, 0, 7); g.fill(); g.strokeStyle = '#8a8674'; g.lineWidth = 2; g.stroke(); } }, tesoro: (x, y) => { luz(x, y, '#ffd46a', 120); for (let i = 0; i < 60; i++) { const a = al() * 6.28, r = Math.sqrt(al()) * 30; g.fillStyle = ['#ffd84a', '#e8b02a', '#fff0a0', '#c88a1a'][i % 4]; g.beginPath(); g.arc(x + r * Math.cos(a), y + r * Math.sin(a) * .85, 4, 0, 7); g.fill(); } redondo(x + 9, y - 6, 5, '#e0405a'); redondo(x - 11, y + 6, 5, '#4a9ae0'); },
      tienda: (x, y) => { sombra(x + 32, y, 54); const z = ['#b8a070', '#a85a3a', '#6a7a5a'][Math.floor(al() * 3)]; g.fillStyle = z; g.beginPath(); g.moveTo(x - 24, y + 36); g.lineTo(x + 32, y - 36); g.lineTo(x + 88, y + 36); g.closePath(); g.fill(); g.fillStyle = '#00000044'; g.beginPath(); g.moveTo(x + 32, y - 36); g.lineTo(x + 88, y + 36); g.lineTo(x + 32, y + 36); g.fill(); g.fillStyle = '#1c1410'; g.beginPath(); g.moveTo(x + 18, y + 36); g.lineTo(x + 32, y - 4); g.lineTo(x + 46, y + 36); g.fill(); }, estaca: (x, y) => { redondo(x - 16, y, 14, '#7a5530'); redondo(x + 16, y, 14, '#8a6238'); redondo(x - 16, y, 5, '#c29a64', '#7a5530'); redondo(x + 16, y, 5, '#c29a64', '#8a6238'); }, mastil: (x, y) => { sombra(x, y, 40); g.strokeStyle = '#f0e8d4'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 170); g.lineTo(x, y + 170); g.stroke(); redondo(x, y, 22, '#8a5a30'); redondo(x, y, 11, '#c29a64', '#8a5a30'); },
    };
    const unArbol = (x, y) => { const cx = (x + .5) * Q, cy = (y + .5) * Q; if (p.arb === 'muerto') { sombra(cx, cy, 24); g.strokeStyle = '#3a3028'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = al() * 6.28, l = 24 + al() * 24; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + l * .6 * Math.cos(a), cy + l * .6 * Math.sin(a)); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(cx + l * .6 * Math.cos(a), cy + l * .6 * Math.sin(a)); g.lineTo(cx + l * Math.cos(a + .4), cy + l * Math.sin(a + .4)); g.stroke(); } } else if (p.arb === 'palma') { sombra(cx, cy, 34); for (let i = 0; i < 9; i++) { g.save(); g.translate(cx, cy); g.rotate(i * .7 + al() * .2); g.fillStyle = ARBOL.palma[i % 4]; g.beginPath(); g.ellipse(25, 0, 27, 8, 0, 0, 7); g.fill(); g.restore(); } redondo(cx, cy, 7, '#7a5530'); } else if (p.arb === 'hongo') { luz(cx, cy, '#c07ae0', 120); redondo(cx, cy, 34 + al() * 8, '#8a4ab0', '#3a1f55'); for (let i = 0; i < 7; i++) redondo(cx + (al() - .5) * 42, cy + (al() - .5) * 42, 3 + al() * 4, '#f0d0ff', '#8a4ab0'); } else arbol(g, al, cx, cy, 34 + al() * 13, ARBOL[p.arb]); };
    if (solo) { g.clearRect(-4 * Q, -4 * Q, (W + 8) * Q, (H + 8) * Q); if (solo === 'arbol') unArbol(.5, .5); else C[solo]?.(Q, Q, .3); return c; }
    for (const blanda of [1, 0]) for (const [que, x, y, v] of m.cosas) if (/^(alfombra1?|runa|telarana|hueso|seta)$/.test(que) === !!blanda) fuera(x, y, () => C[que]?.((x + .5) * Q, (y + .5) * Q, v));
    // los árboles, por encima de todo
    if (p.arb) cada((x, y, q) => { if (q === 't') fuera(x, y, () => unArbol(x, y)); });
    // el ambiente
    const v = g.createRadialGradient(an / 2, alto / 2, alto * .55, an / 2, alto / 2, an * .62), noche = /cueva|salas|canales|celdas|laberinto|puentes/.test(m.t); v.addColorStop(0, 'transparent'); v.addColorStop(1, noche ? '#000000a0' : '#00000060'); g.fillStyle = v; g.fillRect(0, 0, an, alto);
    return c;
  }
  function relieve1(g, c, hs, k, cada, al) { // cada nivel, el mismo suelo más claro, con su sombra y su canto de tierra
    const tope = Math.max(0, ...hs.flat()); if (!tope) return;
    for (let n = 1; n <= tope; n++) {
      const [foto] = lienzo(c.width, c.height); foto.getContext('2d').drawImage(c, 0, 0);
      const ruta = () => { g.beginPath(); cada((x, y) => { if (hs[y][x] < n) return; if (g.roundRect) g.roundRect(x * Q - 4, y * Q - 4, Q + 8, Q + 8, 30); else g.rect(x * Q - 4, y * Q - 4, Q + 8, Q + 8); if (hs[y][x + 1] >= n) g.rect((x + .5) * Q, y * Q - 4, Q, Q + 8); if (hs[y + 1]?.[x] >= n) g.rect(x * Q - 4, (y + .5) * Q, Q + 8, Q); }); };
      g.save(); g.shadowColor = '#000000c0'; g.shadowBlur = 15 * k; g.shadowOffsetX = 7 * k; g.shadowOffsetY = 14 * k; g.fillStyle = '#3a3020'; ruta(); g.fill(); g.restore();
      cada((x, y) => { if (hs[y][x] < n) return; const baja = hs[y + 1]?.[x] ?? hs[y][x]; if (baja >= n) return; const barranco = hs[y][x] - baja > 1, l = barranco ? 26 : 9; g.fillStyle = '#4a3b28'; g.fillRect(x * Q - 3, (y + 1) * Q, Q + 6, l); g.strokeStyle = '#00000066'; g.lineWidth = 2.5; for (let i = 0; i < (barranco ? 7 : 3); i++) { const a = (x + al()) * Q; g.beginPath(); g.moveTo(a, (y + 1) * Q + 2); g.lineTo(a + (al() - .5) * 9, (y + 1) * Q + l - 2); g.stroke(); } });
      g.save(); ruta(); g.clip(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(foto, 0, 0); g.restore(); g.fillStyle = '#fff3cf1a'; g.fillRect(0, 0, hs[0].length * Q, hs.length * Q); g.restore();
      cada((x, y) => { if (hs[y][x] < n) return; const q = (a, b) => (hs[y + b]?.[x + a] ?? 9) < n; g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#fff6d844'; if (q(0, -1)) { g.beginPath(); g.moveTo(x * Q + 4, y * Q - 1); g.lineTo((x + 1) * Q - 4, y * Q - 1); g.stroke(); } if (q(-1, 0)) { g.beginPath(); g.moveTo(x * Q - 1, y * Q + 4); g.lineTo(x * Q - 1, (y + 1) * Q - 4); g.stroke(); } g.strokeStyle = '#00000055'; if (q(0, 1)) { g.beginPath(); g.moveTo(x * Q + 4, (y + 1) * Q + 2); g.lineTo((x + 1) * Q - 4, (y + 1) * Q + 2); g.stroke(); } if (q(1, 0)) { g.beginPath(); g.moveTo((x + 1) * Q + 2, y * Q + 4); g.lineTo((x + 1) * Q + 2, (y + 1) * Q - 4); g.stroke(); } });
    }
  }
  // «ancha»: cuatro cuadros de lado en vez de dos, para lo que se sale del suyo (carros, fuentes, camas)
  const piezas = {}, pieza = (id, que, ancha) => { const k = plano(id).p.s + plano(id).p.arb + que + (ancha ? '|a' : ''); return piezas[k] ||= dibuja(id, 1, { ventana: ancha ? [-1, -1, 4, 4] : [0, 0, 2, 2], solo: que }).toDataURL(); };
  const listos = {};
  const escala = id => ((devicePixelRatio || 1) > 1.4 && innerWidth > 700 ? 1.5 : 1.1) * (plano(id)?.cols > 60 ? .68 : 1); // los enormes, con menos puntos: si no, un móvil no puede con ellos
  // «llano»: el suelo sin lo que el tablero en 3D levanta por su cuenta
  const ALTAS = new Set('columna estatua menhir estante barril caja mesa cama banco barra altar trono armas caldero carro tienda puesto pozo fuente roca tronco tumba cristal farol chimenea cactus valla estaca cofre huevo'.split(' '));
  function altas(id) { const p = plano(id), xs = new Set(); if (!p) return xs; /* una foto propia no tiene plano */ p.g0.forEach((r, y) => r.forEach((q, x) => { if (q === 't') xs.add(`${x},${y}`); })); for (const [k, x, y] of p.cosas) if (ALTAS.has(k)) xs.add(`${x},${y}`); return xs; }
  async function imagen(id, llano) { return listos[id + (llano ? '|llano' : '')] ||= await enUrl(await enBlob(dibuja(id, escala(id), { abiertas: true, ...(llano && { faltan: altas(id) }) }))) /* con los puntos que tiene la pantalla, para que no salga borroso */; }

  const conTecho = id => !!plano(id)?.casas.some(c => c[5] != null); // los tejados van aparte, para poder quitarlos
  async function tejados(id) { return listos[id + '|tejados'] ||= await enUrl(await enBlob(dibuja(id, escala(id)))); }
  // Algunos pozos dan a una cueva, y siempre a la misma
  const CUEVAS = ['cueva-honda', 'mina', 'cueva-cristal', 'nido', 'cueva-hielo', 'cueva-colosal', 'cripta', 'acueducto'];
  function tunel(id, x, y) { const al = semilla(`al fondo del pozo ${id} ${x},${y}`); al(); al(); const n = al(), xs = CUEVAS.filter(k => k !== id && Object.hasOwn(POR, k)); if (n >= .6) return ''; const k = xs[Math.floor(al() * xs.length)], t = tallaDe(id); return (t === 'p' || t === 'm') && enTam(k, t) || k; }

  // ------------------------------------------------------------ hasta dónde llega alguien andando
  // Devuelve {«x,y»: pasos}. ocupado(x, y): dónde no puede acabar ni pasar. No se cuela entre dos esquinas
  let cuesta = null; // lo pone el tablero: dónde cuesta más andar por algo que no es del mapa
  function alcance(id, cols, filas, [x0, y0], n, ocupado, padres = {}) { // cuesta 1 por cuadro, y 2 si se sube
    const out = { [`${x0},${y0}`]: 0 }, cola = Array.from({ length: n + 3 }, () => []); cola[0].push([x0, y0]);
    const pasa = (x, y) => x >= 0 && y >= 0 && x < cols && y < filas && libre(id, x, y) && !ocupado(x, y), deAgua = !libre(id, x0, y0); // quien está en el agua sale por donde puede
    for (let k = 0; k <= n; k++) for (const [x, y] of cola[k]) {
      if (out[`${x},${y}`] < k) continue; const h0 = alto(id, x, y);
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        if (!a && !b || !pasa(x + a, y + b) || a && b && !libre(id, x + a, y) && !libre(id, x, y + b)) continue;
        const sube = alto(id, x + a, y + b) - h0; if (Math.abs(sube) > 1 && !(deAgua && !k)) continue;
        const q = `${x + a},${y + b}`, c = k + 1 + (sube > 0 ? 1 : 0) + (cuesta ? cuesta(x + a, y + b) : 0); if (c > n || out[q] <= c) continue; out[q] = c; padres[q] = [x, y]; cola[c].push([x + a, y + b]);
      }
    }
    return out;
  }
  // Por dónde ha ido de un sitio a otro: los cuadros, en orden, sin contar el de salida
  function camino(id, cols, filas, de, a, ocupado) {
    const padres = {}, out = alcance(id, cols, filas, de, 60, ocupado, padres); if (!out[a.join()]) return [a];
    const xs = []; for (let c = a; c && c.join() !== de.join() && xs.length < 200; c = padres[c.join()]) xs.unshift(c); return xs;
  }
  // Lo que se ve desde un cuadro, hasta r de distancia: los muros, las casas y lo que diga «tapa» cortan la vista
  function ve(id, cols, filas, [x0, y0], r, tapa) {
    const p = plano(id), xs = new Set(), h0 = alto(id, x0, y0), corta = (x, y) => { const q = p?.g[y]?.[x]; return q === '#' || q === 'c' || (p?.h[y]?.[x] || 0) > h0 + 1 || tapa(x, y); };
    for (let y = Math.max(0, y0 - r); y <= Math.min(filas - 1, y0 + r); y++) for (let x = Math.max(0, x0 - r); x <= Math.min(cols - 1, x0 + r); x++) {
      if ((x - x0) ** 2 + (y - y0) ** 2 > (r + .5) ** 2) continue;
      const n = Math.max(Math.abs(x - x0), Math.abs(y - y0)); let bien = true;
      for (let i = 1; i < n && bien; i++) if (corta(Math.round(x0 + (x - x0) * i / n), Math.round(y0 + (y - y0) * i / n))) bien = false;
      if (bien) xs.add(y * cols + x);
    }
    return xs;
  }
  return { camino, ve, LISTA: LISTA.map(([g, xs]) => [g, xs.map(([id, n]) => [id, n])]), hay: id => !!deLista(id) || !!descifra(id), TAMANOS: Object.entries(TAM).map(([k, x]) => [k, ...x]), enTam, tallaDe, ponCuesta: g => { cuesta = g; }, TEMAS: Object.entries(TEMAS).map(([k, x]) => [k, x[0]]), colores: k => [SUELO[TEMAS[k][1].s][0], AGUA[TEMAS[k][1].a][0]], cifra, descifra, temaDe, plano, libre, rompe, suelo: id => SUELO[plano(id)?.p.s]?.[0] || '#5a5248', dibuja, escala, altas, conTecho, tejados, tunel, pieza, alto, imagen, alcance, W, H };
})();
