'use strict';
// Los dados.

// ------------------------------------------------------------ dados
function tirar(t) { // '2d6+3' -> {total, detalle, caras}
  const s = t.replace(/\s/g, '').toLowerCase().replace(/−/g, '-');
  if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(s)) throw new Error('No entiendo esa tirada. Prueba con 2d6+3.');
  let total = 0, caras = 0;
  const det = [], xs0 = [], ds = [];
  for (const [, sg, x] of s.matchAll(/([+-]?)(\d*d\d+|\d+)/g)) {
    const k = sg === '-' ? -1 : 1;
    if (x.includes('d')) {
      const [n, c] = [+(x.split('d')[0] || 1), +x.split('d')[1]];
      if (n < 1 || n > 100 || c < 1 || c > 1000) throw new Error('Demasiados dados.');
      const xs = Array.from({ length: n }, () => 1 + crypto.getRandomValues(new Uint32Array(1))[0] % c);
      total += k * xs.reduce((a, b) => a + b, 0);
      caras ||= c;
      xs0.push(...xs);
      ds.push(...xs.map(v => [c, v]));
      det.push((k < 0 ? '−' : det.length ? '+' : '') + '[' + xs.join(', ') + ']');
    } else { total += k * +x; det.push((k < 0 ? '−' : '+') + x); }
  }
  return { total, detalle: det.join(' '), caras, xs: xs0, ds };
}
function muestra(titulo, r, extra) {
  const nat = r.caras === 20 && r.xs.length === 1 ? r.xs[0] : 0;
  S.dados.unshift({ t: titulo, n: r.total, d: r.detalle });
  S.dados.length = Math.min(S.dados.length, 12);
  $('.tirada')?.closest('.capa') && cierra($('.tirada').closest('.capa'));
  const rueda = r.ds.length > 0 && r.ds.length <= 12 && r.ds.every(piezasDado);
  const e = capa(h`<div class="tirada ${nat === 20 && 'critico'} ${nat === 1 && 'pifia'} ${rueda && 'rodando'}">${rueda ? h`<div class="tapete ${r.ds.length > 2 && 'varios'} ${r.ds.length > 6 && 'muchos'}" aria-hidden="true"></div>` : new Html(dado(r.total, r.caras, 'rueda'))}<b class="total">${r.total}</b><p>${titulo}</p><small>${nat === 20 ? '¡Crítico! ' : nat === 1 ? 'Pifia. ' : ''}${r.detalle}</small>${extra}</div>`, { titulo: 'Tirada', clase: 'chica dadera', pie: h`${boton('otra', 'dados', 'Otra vez', 'suave')}${boton('cerrar', '', 'Hecho')}` });
  if (rueda) rodar($('.tapete', e), r.ds);
  if (r.ds.length) suena('dados', r.ds.length);
  if (nat === 20 || nat === 1) { suena(nat === 20 ? 'critico' : 'pifia', 0, rueda ? .95 : .3); setTimeout(() => e.isConnected && TEATRO.fiesta(nat === 20 ? ['fuegos', 'estrellas', 'runas'][Math.floor(Math.random() * 3)] : 'pifia'), rueda ? 950 : 250); }
  window.MESAS?.tirada(titulo, r, extra);
  const v = $('#ultimas');
  if (v) v.innerHTML = val(ultimas());
  return e;
}
const ultimas = () => S.dados.map(d => h`<li><b>${d.n}</b><span>${d.t}</span><small>${d.d}</small></li>`);
const mesaDados = () => h`<button type="button" class="pi-entrada" data-a="pi_abre">${new Html(PIEL.quieto(PIEL.mia().t))}<span><b>Cambia tus dados</b><small>Oro, gemas, demoníacos… o los que inventes tú</small></span></button><div class="mesa">${[4, 6, 8, 10, 12, 20, 100].map(n => h`<button type="button" data-a="tira" data-t="1d${n}" data-f="1d${n}" class="d${n}">${new Html(dado(n))}<b>d${n}</b></button>`)}</div><section class="panel" id="f-dados">${campo('A tu medida', entrada('formula', S.q.formula || '2d6+3', 'placeholder="2d6+3" enterkeyhint="go"'))}${boton('tira_formula', 'dados', 'Tirar')}</section>${h`<section class="panel"><h2>Últimas tiradas</h2><ol id="ultimas" class="ultimas">${ultimas()}</ol></section>`}`;

const A_DADOS = {
  ...PIEL.A,
  // tiradas
  tira(d) {
    const r = tirar(d.f);
    if (d.v === 'ventaja' || d.v === 'desventaja') { const s = tirar(d.f), mejor = (d.v === 'ventaja') === s.total > r.total ? s : r; mejor.detalle = `Con ${d.v}: ${r.xs[0]} y ${s.xs[0]}. ${mejor.detalle}`; mejor.ds = [r, s].flatMap(y => y.ds.map(([c, v]) => [c, v, y !== mejor])); S.otra = [d, 'tira']; return muestra(d.t, mejor); }
    S.otra = [d, 'tira'];
    muestra(d.t, r);
  },
  otra() { const [d, a] = S.otra; return A[a](d); },
  tira_formula() { const f = lee($('#f-dados'), 'formula'); S.q.formula = f; return A.tira({ t: f, f }); },
  dados() { capa(mesaDados(), { titulo: 'Dados' }); },
  ataca(d) {
    const t = d.v, n = t.split(': ')[0], m = t.match(/([+-]\d+) a impactar(?:, (\d+d\d+(?:[+-]\d+)?|\d+))?([^·(]*)/), dm = t.match(/\d+d\d+(?:[+-]\d+)?/);
    S.otra = [d, 'ataca'];
    if (!m) { if (!dm) return aviso('Este ataque no lleva tirada.'); const cd = t.match(/salvación de (\w+) CD (\d+)/), r = tirar(dm[0]); return muestra(n, r, cd && h`<p class="dano">Se salva con ${S.t.caract[cd[1]] || cd[1]} ${cd[2]} o más</p>`); }
    const r = tirar('1d20' + m[1]), crit = r.xs[0] === 20;
    let x;
    if (m[2]) { const ex = m[3].match(/\+ (\d+d\d+)/); let f = m[2] + (ex ? '+' + ex[1] : ''); if (crit) f = f.replace(/(\d+)d/g, (_, k) => 2 * k + 'd'); const y = tirar(f); r.ds.push(...y.ds); x = h`<p class="dano"><b>${y.total}</b> de daño <small>${f}${/d/.test(f) && `: ${y.detalle}`}</small></p>`; }
    muestra(n + ', para impactar', r, x);
  },
};
