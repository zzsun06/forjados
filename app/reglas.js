'use strict';
// El motor de reglas: lo abre aparte y le hace las preguntas con pide().

// ------------------------------------------------------------ el motor de reglas
const M = {
  listo: false, n: 0, faltan: new Map(),
  arranca() {
    return new Promise(async (si, no) => {
      try {
        const r = await fetch('motor.json'), ficheros = await r.json();
        await window.CUENTA?.trae(ficheros); // en la web, lo que solo se ve con cuenta
        let dado = null, guion = 'trabajo.js';
        if (window.Movil) {
          const trae = async n => (await fetch(n)).blob(), ns = ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm.bin', 'python_stdlib.zip.bin'];
          dado = Object.fromEntries(await Promise.all(ns.map(async n => [n, await trae('python/' + n)])));
          dado.base = new URL('python/', location.href).href;
          guion = URL.createObjectURL(await trae('trabajo.js'));
        }
        this.t = new Worker(guion);
        this.t.onerror = e => no(new Error(e.message || 'No se ha podido abrir el motor de reglas.'));
        this.t.onmessage = ({ data: d }) => {
          if (d.etapa) {
            if (d.etapa === 'fallo') return no(new Error(d.dice));
            progreso(d.etapa, d.parte);
            if (d.etapa === 'listo') si();
            return;
          }
          const f = this.faltan.get(d.id);
          this.faltan.delete(d.id);
          f(JSON.parse(d.r));
        };
        this.t.postMessage({ ficheros, dado });
      } catch (e) { no(e); }
    });
  },
  async pide(nombre, datos = {}) {
    if (!this.listo && nombre !== 'cargar') { aviso('Un momento, estoy abriendo el libro de reglas…'); await this.abierto; }
    const id = ++this.n;
    const r = await new Promise(si => { this.faltan.set(id, si); this.t.postMessage({ id, nombre, datos: JSON.stringify(datos) }); });
    if (r.error) console.error(r.error);
    if (!r.bien) throw new Error(r.dice);
    if (r.cambios) { await G.guarda(r.cambios); window.MESAS?.cambio(); }
    return r.r;
  },
};
const hayEjemplos = () => !(window.CUENTA?.web || window.LIBRE) || !!CUENTA.extra; // en la web y en la app que se reparte llegan con la cuenta
const pide = (n, d) => M.pide(n, d);
function progreso(etapa, parte) {
  const x = etapa === 'motor' ? parte * .6 : etapa === 'reglas' ? .62 + parte * .3 : 1;
  const b = $('#carga-barra'), t = $('#carga-texto');
  if (b) b.style.width = x * 100 + '%';
  if (t) t.textContent = window.Movil ? 'Abriendo el libro de reglas…' : etapa === 'motor' ? `Trayendo las reglas: ${(parte * 11).toFixed(1)} de 11 MB`.replace('.', ',') : 'Preparando dados, hechizos y criaturas…';
}
