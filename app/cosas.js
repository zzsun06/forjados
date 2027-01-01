'use strict';
// El dibujo pintado de cada objeto. Se busca por su nombre: sirve para los de las reglas y para los que inventes.

// clave de la imagen y qué nombres le van. Gana el primero que encaje: primero lo raro y al final lo corriente
const COSAS = [
  // lo que engaña por el nombre
  ['', /para disfrazarse|de herborista|de sanador|bandas de hierro|red$|raciones|pluma y tinta|garfio|de viaje|elegante|municion|flechas? |virotes?/],
  ['botas', /arbol de pluma|babucha/], ['espada-suerte', /filo de la fortuna|espada.*(suerte|fortuna)/], ['jabalina', /jabalina.*(relampago|rayo|trueno)|(lanza|tridente).*(relampago|rayo)/], ['pinceles', /pigmento|pincel|pintura/], ['campanas', /carillon|campan/],
  ['frasco-hierro', /frasco de hierro/], ['jarra', /decantador|jarra|cantimplora|odre|cantaro/], ['botella', /botella|siemprehumeante|lampara maravillosa/], ['brasero', /brasero|incensario/], ['barco', /bote plegable|^barc[oa]/], ['torre', /fortaleza instantanea|^(torre|castillo)/],
  ['estatuilla', /estatuilla|figurilla|^figura/], ['escarabajo', /escarabajo/], ['grilletes', /grillete|esposas/], ['cubo', /^cubo|cubo de/], ['alfombra', /alfombra/], ['escoba', /escoba/], ['baraja', /baraja|cartas|naipe/], ['piedra-ioun', /ioun/],
  // pociones y otras cosas que se gastan
  ['pocion-verde', /^(veneno|ponzona|acido|antidoto|toxina)|^(pocion|frasco|vial|elixir).*(veneno|ponzona|acid|toxic)/], ['pocion-dorada', /disolvente|elixir|filtro|agua bendita|pocion.*(heroismo|invulnerab|gigante|crecimiento|encoger|vitalidad|longevidad|suprema|amistad)|perfume/],
  ['pocion-azul', /pocion.*(velocidad|volar|vuelo|gaseosa|agua|invisib|mente|clarivid|trepar|resisten|mana|frio|hielo|aire)/], ['pocion-roja', /pocion|frasco de curacion|unguento|brebaje/], ['aceite', /aceite|pegamento|fuego de alquimista|unto/], ['polvo', /^polvos?|judias/],
  // joyas
  ['anillo-carnero', /anillo.*(carnero|telequin|fuerza|animal)/], ['anillo-agua', /anillo.*(agua|natacion|hielo|frio|escudo|evasion|pluma|invisib|salto|mar\b)/], ['anillo-estrella', /anillo.*(estrella|deseo|conjuro|djinn|genio|rayos x|elemental|sombra)/], ['anillo', /anillo|sortija|sello/],
  ['collar-fuego', /collar.*(fuego|bola)/], ['talisman', /talisman.*(bien|cerrar|salud)|simbolo sagrado|medalla/], ['amuleto', /amuleto|collar|colgante|medallon|talisman|relicario/], ['broche', /broche|insignia/], ['perla', /^perla/], ['gema', /^(gema|diamante|joya|rubi|zafiro|esmeralda|prisma|piedras?)/],
  // varitas, bastones y cetros
  ['varita-fuego', /varita.*(fuego|llama)/], ['varita-rayo', /varita.*(relampago|rayo|trueno|paralisis|detectar)/], ['varita', /varita/], ['cetro', /cetro|^vara de|vara inamovible/], ['baston-fuego', /(baston|baculo).*(fuego|llama)/], ['baston-hielo', /(baston|baculo).*(escarcha|hielo|frio)/],
  ['baston-serpiente', /(baston|baculo).*(piton|serpiente|vibora|insecto|bosque|marchit|curacion|druid)/], ['baston', /(baston|baculo).*(mago|poder|trueno|relampago|cautiv|acrobata|arcan|hechic|impacto|rayo|magi)/], ['', /baston|baculo|pertiga/],
  // ropa
  ['botas-aladas', /botas?.*(alad|veloc|zancad|levit|volar|vuelo)|sandalia/], ['botas', /\bbotas?\b|zapat/], ['guanteletes', /guantelete|manopla|brazal.*defensa/], ['guantes', /guante|brazal/], ['cinturon', /cinturon|cinto/],
  ['capa-arana', /capa.*(aracnid|arana|proteccion|gris)|manto/], ['capa-noche', /capa.*(murcielago|charlatan|invisib|desplaza|noche|sombra|vampir)|alas de vuelo/], ['capa', /\bcapa\b|\bcapote/], ['tunica-blanca', /(tunica|toga).*(archimago|blanc|sagrad)/], ['tunica', /tunica|toga/],
  ['yelmo-gemas', /yelmo.*(fulgor|gema|brill)|corona/], ['yelmo', /yelmo|casco|celada/], ['sombrero', /sombrero|gorro/], ['diadema', /diadema|tiara/], ['anteojos', /anteojos|gafas|lentes?\b/],
  // escudos y armaduras
  ['escudo-ojo', /escudo.*(centinela|ojo|vigi)/], ['escudo-magico', /escudo.*(animad|atrapa|conjuro|hechizo|magi|\+)|\+\d.*escudo/], ['escudo', /escudo|rodela|broquel/],
  ['placas-demonio', /(armadura|coraza|peto|placas).*(demoni|infern|adamant|oscur|maldit)/], ['mithral', /mithral|mithril|(armadura|coraza|peto).*(etere|hielo|escarcha|invulnerab|resisten)/], ['placas-enanas', /(armadura|placas|coraza|peto).*enan/], ['escamas', /escamas|(armadura|coraza|peto).*dragon/],
  ['malla', /malla|\bcota/], ['cuero', /(armadura|coraza|peto).*(cuero|piel|acolchad)|cuero tachonado/], ['placas', /armadura|coraza|\bpeto\b|\bplacas/],
  // armas
  ['daga', /daga.*(ponzona|veneno|acid)/], ['daga-acero', /daga|punal|cuchillo|estilete/], ['arco-luz', /arco.*(energia|luz|magi|radiante|fuerza|hielo|rayo)/], ['ballesta', /ballesta/], ['arco', /\barco\b/],
  ['hacha-furia', /hacha.*(berserk|furia|sangr|salvaje)|arma feroz/], ['hacha', /hacha|matagigantes/], ['martillo-rayo', /martillo.*(rayo|trueno|relampago)/], ['martillo', /martillo|maza a dos manos/], ['maza-terror', /maza.*(terror|oscur|sombra|necro|disrup)|lucero|mangual/], ['maza', /\bmaza/], ['garrote', /garrote|\bporra\b/],
  ['tridente', /tridente/], ['lanza', /lanza|jabalina|\bpica\b/], ['cimitarra', /cimitarra|sable|alfanje/],
  ['espada-fuego', /lengua de fuego|(espada|espadon|mandoble|estoque).*(fuego|llama|igne|ardi)/], ['espada-hielo', /hierro de escarcha|(espada|espadon|mandoble|estoque).*(hielo|escarcha|frio|gelid)/], ['espada-sol', /(espada|espadon|mandoble|estoque).*(sol\b|solar|luz|radiante)/],
  ['espada-danza', /(espada|espadon|estoque).*(danza|baila|rayo|relampago|magi|fuerza)/], ['espada-vida', /ladrona|(espada|espadon|mandoble).*(vida|hirient|sangr|necro|vampir)/], ['espada-negra', /(espada|espadon|mandoble).*(vorpal|afilad|negr|sombr|oscur)/], ['espada-sagrada', /vengadora|(espada|espadon|mandoble).*(sagrad|divin|celest|angel)/],
  ['espada-dragon', /matadragones|(espada|espadon|mandoble).*drag/], ['espada', /espada|espadon|mandoble|estoque|florete|defensora|arma de advertencia|\+\d.*arma/],
  // lo demás
  ['bola', /bola de cristal|orbe/], ['libro', /\blibro|\btomo|manual|grimorio|diario/], ['pergamino', /pergamino|\bmapa\b/], ['mochila', /mochila|morral|macuto|paquete|aljaba/], ['cofre', /cofre|\bbaul\b|tesoro/], ['bolsa', /bolsa|\bsaco\b|zurron/], ['cuerda', /cuerda|soga/], ['linterna', /linterna|farol|lampara|candil/],
  ['cuerno', /cuerno/], ['flauta', /flauta|instrumento musical|caramillo/],
];
const PINTURAS = {}; // clave: dirección de la imagen. Van todas en un fichero, porque la página publicada no admite muchos sueltos
const pinturasListas = cuandoLibre().then(() => fetch('img/objetos.json')).then(r => r.json()).then(d => { for (const k in d) PINTURAS[k] = URL.createObjectURL(new Blob([Uint8Array.from(atob(d[k]), c => c.charCodeAt(0))], { type: 'image/webp' })); }).catch(() => {});
const claveCosa = nombre => { const n = normal(nombre || ''); return COSAS.find(x => x[1].test(n))?.[0] || ''; };
const pinturaDe = nombre => PINTURAS[claveCosa(nombre)] || '';
// Su dibujo, o el emblema de su tipo si no lo tiene pintado
const TIPO_ICO = o => o.tipo === 'arma' ? 'espada' : /armadura|escudo/.test(o.tipo) ? 'escudo' : o.tipo === 'consumible' ? 'fuego' : 'objetos';
const gemaCosa = (nombre, si) => { const p = pinturaDe(nombre); return p ? h`<b class="gema pintada"><img src="${p}" alt="" loading="lazy" decoding="async"></b>` : h`<b class="gema">${si}</b>`; };
const dibujoCosa = (nombre, si) => { const p = pinturaDe(nombre); return p ? h`<img class="pintura" src="${p}" alt="" loading="lazy" decoding="async">` : ico(si); };
const retratoCosa = nombre => { const p = pinturaDe(nombre); return p && h`<img class="retrato-cosa" src="${p}" alt="">`; };
