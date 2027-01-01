'use strict';
// Cómo se ve el tablero: la cuadrícula, los nombres, el registro de todo lo que pasa y verlo como lo ve un jugador.
window.VISTA = K => {
  const { J, D, jefe, ficha1, datos } = K, quita = k => localStorage['forjados-' + k] === 'no', R = [];
  const pon = () => { const e = $('#juego'); e?.classList.toggle('sin-cuadricula', quita('cuadricula')); e?.classList.toggle('sin-nombres', quita('nombres')); };
  const n1 = id => { const f = ficha1(id); return f ? datos(f).n : 'Alguien'; }, lee2 = t => { try { return JSON.parse(t) || {}; } catch { return {}; } };
  // de un suceso a una frase. Lo que no cuenta nada (andar, gestos, susurros) no se apunta
  function frase(ev) {
    const que = ev.t.split(' ')[0], d = lee2(ev.d);
    if (!ev.t.startsWith('@')) return ['tira', `${ev.quien} tira ${ev.t}: ${ev.n}${ev.d ? ` (${ev.d})` : ''}`];
    if (que === '@ataque') return ['tira', `${n1(d.de)} ataca a ${n1(d.a)} con ${ev.x}: ${ev.n}${d.r === 20 ? ', ¡crítico!' : d.r === 1 ? ', pifia' : ''}`];
    if (que === '@magia') return ['tira', `${n1(d.de)} lanza ${ev.x} a ${n1(d.a)}`]; if (que === '@zona') return ['tira', `${n1(d.de)} lanza ${ev.x}`];
    if (que === '@efecto' && (d.k === 'dano' || d.k === 'cura')) return [d.k, `${n1(d.a)} ${d.k === 'dano' ? 'pierde' : 'recupera'} ${String(ev.x).replace(/\D/g, '')} de vida`];
    if (que === '@muere') return ['dano', `${n1(d.a)} cae`]; if (que === '@habla') return ['', ev.x ? `${ev.x}: «${ev.d}»` : ev.d]; if (que === '@chat') return ['', `${ev.quien}: ${ev.d}`];
    return null;
  }
  function apunta(ev) { const x = frase(ev); if (!x) return; R.push([ev.cuando?.toMillis?.() || Date.now(), ...x]); R.sort((a, b) => a[0] - b[0]); if (R.length > 250) R.shift(); }
  const A = {
    pt_vista() {
      pon();
      capa(h`<div class="fila">${boton('pt_zoom', 'mas', 'Acercar', 'suave chico', { n: 1 })}${boton('pt_zoom', 'bajar', 'Alejar', 'suave chico', { n: -1 })}</div>${marca('cuadricula', 'Enseñar la cuadrícula', !quita('cuadricula'))}${marca('nombres', 'Enseñar los nombres', !quita('nombres'))}${jefe() && boton('pt_mira_si', 'heroes', 'Ver como un jugador', 'suave')}
        <h3>Registro</h3>${R.length ? h`<ol class="j-registro">${R.slice(-120).reverse().map(([t, k, x]) => h`<li class="${k && 'r-' + k}"><time>${new Date(t).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</time><span>${x}</span></li>`)}</ol>` : h`<p class="nota">Aquí se apuntan las tiradas, los ataques y lo que se dice mientras tienes el tablero abierto.</p>`}`, { titulo: 'Vista y registro', clase: 'alta' });
    },
    pt_mira_si() { cierraTodo(); J.mira = true; J.modo = null; J.nieblaYa = ''; J.cosasYa = ''; K.pinta1(); }, pt_mira_no() { J.mira = false; J.nieblaYa = ''; J.cosasYa = ''; K.pinta1(); },
  };
  document.addEventListener('change', ev => { const n = ev.target.name; if (!['cuadricula', 'nombres'].includes(n) || !J.abierta) return; localStorage['forjados-' + n] = ev.target.checked ? '' : 'no'; pon(); });
  return { A, apunta, pon };
};
