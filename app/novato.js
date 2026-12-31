// Ayuda para quien no ha jugado nunca: su turno explicado con sus propios números, y qué es cada cosa de la hoja.
const sumaDe = a => /([+−-]\d+) a impactar/.exec(a)?.[1];
const QUE = {
  'Puntos de golpe': (x, f) => `Tu vida: tienes ${x.estado.pg} de ${f.pg}. Con 0 caes al suelo. Se recuperan descansando o si alguien te cura.`,
  Armadura: (x, f) => `Lo difícil que es darte. Un enemigo te da si su dado de 20, con lo que suma, llega a ${f.ca}.`,
  Iniciativa: (x, f) => `Quién va primero. Al empezar un combate todos tiran 1d20, y tú le sumas ${signo(f.iniciativa)}. Va antes quien saca más.`,
  Velocidad: (x, f) => `Lo que puedes moverte en tu turno: ${f.velocidad}. Puedes andar un poco, atacar y seguir andando.`,
  Competencia: (x, f) => `Lo que sumas en lo que se te da bien: ${signo(f.comp)}. Ya está dentro de los demás números, no lo sumes otra vez.`,
  'Las seis características': (x, f) => `Cómo eres: fuerte, ágil, resistente, listo, sensato o con carisma. Al tirar se usa el número grande. El pequeño solo sirve para sacar el grande.`,
  Habilidades: () => 'Cuando el máster te pida una, tócala y se tira sola. Tienes que igualar o pasar el número que tenga pensado. Las marcadas son las que mejor se te dan.',
  Salvaciones: () => 'Sirven para librarte de algo malo: un veneno, una trampa o un hechizo. El máster te dice cuál tirar.',
  'Percepción pasiva': (x, f) => `Lo que notas sin buscar nada: ${f.pasiva}. La usa el máster para saber si ves una trampa o a alguien escondido.`,
  'CD de salvación': (x, f) => f.magia && `Lo difícil que es librarse de tus hechizos. Al enemigo le tiene que salir ${f.magia.cd} o más.`,
  'Espacios de conjuro': (x, f) => f.magia?.espacios.some(Boolean) && 'La energía para tus hechizos. Cada hechizo de nivel 1 o más gasta un espacio de su nivel o de uno mayor. Los trucos son gratis.',
  Concentración: (x, f) => f.magia && 'Hay hechizos que se mantienen pensando en ellos. Solo puedes tener uno a la vez, y si te hacen daño tiras una salvación de Constitución para no perderlo.',
  'Ventaja y desventaja': () => 'Con ventaja tiras dos dados de 20 y te quedas el mejor. Con desventaja, el peor.',
  '2d6+3': () => 'Se lee «dos dados de seis, más tres». El primer número es cuántos dados tiras y el segundo, de cuántas caras.',
  'Un 20 o un 1': () => 'Si atacas y en el dado sale un 20, aciertas seguro y tiras el doble de dados de daño. Con un 1 fallas seguro.',
  Descansos: (x, f) => `El corto dura 1 hora: puedes gastar dados de golpe (tienes ${f.nivel - x.estado.dados} de d${f.dado}) para curarte. El largo dura 8 horas y te deja como nuevo.`,
};
// lo que cada rasgo deja hacer. a: acción, b: acción adicional, r: reacción, g: gratis en su turno
const RASGOS_TURNO = [
  ['Furia (', 'b', 'Te enfureces: más daño con Fuerza y recibes la mitad de los golpes, cortes y pinchazos.'], ['Ataque temerario', 'g', 'Atacas con ventaja usando Fuerza, pero a ti también te atacan con ventaja hasta tu próximo turno.'],
  ['Inspiración bárdica', 'b', 'Le das un dado a un amigo que te oiga. Lo suma a una tirada que le haya salido mal.'], ['Contraencantamiento', 'r', 'Un amigo cercano que falle contra miedo o hechizo repite la tirada.'],
  ['Canalizar divinidad: ', 'a', 'Curas o haces daño con una chispa divina, o ahuyentas a los muertos vivientes.'], ['Canalizar divinidad', 'b', 'Sientes si hay infernales, celestiales o muertos vivientes cerca.'], ['Intercesión divina', 'a', 'Pides ayuda a tu dios y lanzas un hechizo sin gastar espacio.'],
  ['Forma salvaje', 'b', 'Te conviertes en un animal que conozcas.'], ['Tomar aliento', 'b', 'Recuperas 1d10 + tu nivel puntos de golpe.'], ['Acción súbita', 'g', 'Haces otra acción más este turno. Vuelve al descansar.'], ['Hechicería innata', 'b', 'Durante 1 minuto tus hechizos de hechicero son más difíciles de resistir y aciertas mejor con ellos.'],
  ['Artes marciales', 'b', 'Das un golpe más sin armas.'], ['Concentración de monje', 'b', 'Corres o te retiras. Si gastas un punto, das dos golpes, esquivas o haces las dos cosas.'], ['Desviar ataques', 'r', 'Te dan y quitas parte del daño del golpe.'], ['Caída lenta', 'r', 'Te haces menos daño al caer.'], ['Golpe aturdidor', 'g', 'Al dar un golpe, gastas un punto para intentar aturdir al enemigo.'],
  ['Imponer las manos', 'b', 'Tocas a alguien y lo curas con tu reserva de curación.'], ['Castigo de paladín', 'b', 'Justo después de dar un golpe, le sumas daño radiante.'], ['Abjurar de los enemigos', 'a', 'Asustas a los enemigos que ves.'],
  ['Ataque furtivo', 'g', 'Una vez por turno sumas esos dados al daño, si tienes ventaja o hay un amigo pegado al enemigo. Vale con armas sutiles o a distancia.'], ['Acción astuta', 'b', 'Corres, te retiras o te escondes.'], ['Puntería certera', 'b', 'Si no te has movido, atacas con ventaja. Este turno ya no te mueves.'], ['Esquiva asombrosa', 'r', 'Te dan y recibes la mitad del daño.'],
  ['Enemigo predilecto', 'b', 'Lanzas Marca del cazador sin gastar espacio: más daño contra ese enemigo.'], ['Velo de la naturaleza', 'b', 'Te haces invisible hasta el final de tu próximo turno.'],
  ['Magia de hojalatero', 'a', 'Haces aparecer un objeto corriente que te haga falta: cuerda, antorcha, aceite, abrojos…'], ['Destello de genio', 'r', 'Alguien cercano falla una prueba o una salvación, y tú le sumas tu Inteligencia.'], ['Retocar objetos mágicos', 'b', 'Recargas, deshaces o cambias uno de los objetos que has replicado.'],
  ['Elixir experimental', 'b', 'Te bebes un elixir o se lo das a alguien que tengas al lado.'], ['Modelos de armadura', 'b', 'Con el modelo acorazado creces. Con el guardián, si estás a media vida, ganas puntos de golpe temporales.'], ['Cañón sobrenatural', 'b', 'Tu cañón se mueve y echa fuego, dispara o protege a los tuyos.'], ['Defensor de acero', 'b', 'Le mandas atacar o repararse. Si no le dices nada, solo esquiva.'],
  ['Sacudida arcana', 'g', 'Al dar un golpe con un arma mágica le sumas daño, o curas a alguien.'], ['Sacudida de vida', 'a', 'Levantas a un amigo que ha caído, y la descarga hiere a los que están al lado.'], ['Compañero reanimado', 'b', 'Le mandas atacar.'],
];
const RAPIDOS = { b: /^(Healing Word|Mass Healing Word|Spiritual Weapon|Misty Step|Hunter's Mark|Hex|Divine Smite|Shield of Faith|Divine Favor|Sanctuary|Expeditious Retreat|Shillelagh|Ensnaring Strike|Searing Smite|Shining Smite|Magic Weapon|Flame Blade|Dragon's Breath|Barkskin)$/, r: /^(Shield|Counterspell|Hellish Rebuke|Feather Fall)$/ };
const ACCIONES = [['Atacar', ''], ['Lanzar un conjuro', ''], ['Correr', 'Te mueves otra vez lo mismo.'], ['Retirarte', 'Te alejas sin que te ataquen al irte.'], ['Esquivar', 'Hasta tu próximo turno te atacan con desventaja.'], ['Ayudar', 'Un amigo tira con ventaja.'], ['Esconderte', 'Tiras Sigilo para que no te vean.'], ['Buscar o estudiar', 'Miras bien algo o piensas qué sabes de ello.'], ['Usar un objeto', 'Una poción se bebe o se da con la acción adicional.'], ['Preparar', 'Dices «si pasa esto, hago aquello», y lo haces fuera de tu turno.']];
const CLASE_IDEAL = [['Pegar fuerte sin complicarme', 'Bárbaro', 'Fácil'], ['Luchar bien con cualquier arma', 'Guerrero', 'Fácil'], ['Colarme y atacar por sorpresa', 'Pícaro', 'Fácil'], ['Disparar de lejos y seguir rastros', 'Explorador', 'Normal'], ['Pelear con armadura y luz sagrada', 'Paladín', 'Normal'], ['Dar puñetazos y patadas muy rápido', 'Monje', 'Normal'], ['Curar y proteger a mis amigos', 'Clérigo', 'Normal'], ['Hablar, cantar y liarla', 'Bardo', 'Normal'], ['Hacer explotar cosas con magia', 'Hechicero', 'Normal'], ['Tener un trato con algo oscuro', 'Brujo', 'Normal'], ['Convertirme en animales', 'Druida', 'Con más cosas'], ['Saber muchísimos hechizos', 'Mago', 'Con más cosas'], ['Inventar aparatos y objetos mágicos', 'Artificiero', 'Con más cosas']];

const AN = {
  hoja_explica() {
    const x = S.f, f = x.f;
    capa(h`<div class="glosario">${Object.entries(QUE).map(([k, v]) => [k, v(x, f)]).filter(y => y[1]).map(([k, t]) => h`<p><b>${k}</b>${t}</p>`)}</div>`, { titulo: 'Qué significa cada cosa', clase: 'alta' });
  },
  que_es(d) { const t = QUE[d.v]?.(S.f, S.f.f); if (t) capa(h`<p>${t}</p>`, { titulo: d.v, clase: 'chica' }); },
  turno() {
    const x = S.f, f = x.f, lista = { a: [], b: [], r: [], g: [] }, visto = new Set();
    const mete = (k, n, t) => { if (!visto.has(n)) { visto.add(n); lista[k].push([n, t]); } };
    for (const [, r] of f.rasgos) { const y = RASGOS_TURNO.find(z => r.startsWith(z[0])); if (y) mete(y[1], r.replace(/: .*/, ''), y[2]); }
    for (const r of f.de_hoja) { const k = /(reacci[oó]n)|acci[oó]n (?:adicional|bonus|bonificada)/i.exec(r.t); if (k) mete(k[1] ? 'r' : 'b', r.n, r.t.length > 170 ? r.t.slice(0, 160).replace(/\s\S*$/, '') + '…' : r.t); }
    for (const r of f.rasgos_raza) if (/acción adicional|reacción/.test(r)) { const [n, ...t] = r.split(': '); mete(/reacción/.test(r) ? 'r' : 'b', n, t.join(': ')); }
    const suyos = S.t.hechizos.filter(s => f.conjuros_lista.includes(s.k)), rapido = s => RAPIDOS.b.test(s.en) ? 'b' : RAPIDOS.r.test(s.en) ? 'r' : '';
    for (const s of suyos) if (rapido(s)) mete(rapido(s), s.k, f.conjuros_hoja[s.k] || s.t);
    mete('r', 'Ataque de oportunidad', 'Si un enemigo que tienes pegado se aleja, le das un golpe.');
    const normales = suyos.filter(s => !rapido(s) && !f.ataques.some(a => a.startsWith(s.k + ':'))), s1 = sumaDe(f.ataques.find(sumaDe) || '');
    const trozo = xs => h`<ul class="puntos">${xs.map(([n, t]) => h`<li><b>${n}.</b> ${t}</li>`)}</ul>`;
    capa(h`<div class="turno-guia"><section><h3>1. Muévete</h3><p>Hasta ${f.velocidad}. Puedes repartirlo antes y después de lo demás.</p></section>
    <section><h3>2. Haz una acción</h3>${f.ataques.length > 0 && h`<p><b>Atacar</b> es lo más normal.${s1 && ` Toca un ataque: se tira 1d20 y se suma ${s1}. Di el total al máster, y si llega a la armadura del enemigo, le das.`}</p>${f.ataques.slice(0, 3).map(ataque)}`}${normales.length > 0 && h`<p><b>O lanza un conjuro.</b> Los trucos son gratis; los demás gastan un espacio.</p><div class="nombres">${normales.map(s => h`<button type="button" data-a="hechizo" data-k="${s.k}">${s.k}${s.n > 0 && h` <small>nv ${s.n}</small>`}</button>`)}</div>`}${lista.a.length > 0 && trozo(lista.a)}<details><summary>Otras cosas que puedes hacer</summary>${trozo(ACCIONES.slice(2))}</details></section>
    ${lista.b.length > 0 && h`<section><h3>3. Y una acción adicional</h3><p>Es una cosa rápida, además de tu acción. Solo una por turno.</p>${trozo(lista.b)}</section>`}
    ${lista.g.length > 0 && h`<section><h3>También puedes</h3>${trozo(lista.g)}</section>`}
    <section><h3>Cuando no te toca</h3><p>Tienes una reacción hasta tu próximo turno.</p>${trozo(lista.r)}</section></div>`, { titulo: '¿Qué hago en mi turno?', clase: 'alta' });
  },
  clase_ayuda() { capa(h`<p>¿Qué te apetece hacer en la partida?</p><div class="opciones">${CLASE_IDEAL.map(([t, k, n]) => opcion('clase_esta', 'crear', t, `${k}. ${n}.`, { v: k }))}</div>`, { titulo: 'Te ayudo a elegir', clase: 'alta' }); },
  clase_esta(d) { cierraTodo(); return A.crear_pon({ k: 'clase', v: d.v }); },
};