// El motor de reglas (Python) trabaja aquí, aparte de la pantalla, para que nunca se congele.
// El intérprete es Pyodide 0.28.3 (licencia MPL 2.0). La página publicada solo puede pedir datos a sus propios
// ficheros, así que las dos piezas grandes van con ella, en python/, y se le dan a Pyodide desde aquí.
let BASE = new URL('python/', location.href).href;
const PIEZAS = { 'pyodide.asm.wasm': [8645967, 'application/wasm'], 'python_stdlib.zip': [2416866, 'application/zip'] };
const TODO = Object.values(PIEZAS).reduce((a, [n]) => a + n, 0);
const di = (etapa, parte) => postMessage({ etapa, parte });
let llamar, listo, bajado = 0;

async function pieza(nombre, dado) {
  if (dado) return dado[nombre + '.bin'];
  let r = await fetch('python/' + nombre + '.bin').catch(() => null);
  if (!r?.ok) r = await fetch(BASE + nombre); // solo sirve al probar la app fuera de Claude
  if (!r.ok) throw new Error('Falta una pieza del motor: ' + nombre);
  const l = r.body.getReader(), trozos = [];
  for (;;) {
    const { done, value } = await l.read();
    if (done) break;
    trozos.push(value);
    bajado += value.length;
    di('motor', Math.min(1, bajado / TODO));
  }
  return new Blob(trozos);
}

// dado: en la app instalada en Android la página ya trae todas las piezas, y aquí no se pide nada
async function arranca(ficheros, dado) {
  di('motor', 0);
  if (dado) {
    const pon = self.importScripts.bind(self);
    self.importScripts = u => { const n = String(u).split('/').pop(); pon(dado[n] ? URL.createObjectURL(dado[n]) : u); };
    BASE = dado.base;
  }
  const nombres = Object.keys(PIEZAS), datos = await Promise.all(nombres.map(n => pieza(n, dado))), pide = self.fetch.bind(self);
  self.fetch = (u, ...x) => {
    const n = String(u?.url || u).split('/').pop(), i = nombres.indexOf(n);
    if (i >= 0) return Promise.resolve(new Response(datos[i], { headers: { 'content-type': PIEZAS[n][1] } }));
    if (n === 'pyodide-lock.json') return Promise.resolve(new Response(JSON.stringify({ info: { abi_version: '2025_0', arch: 'wasm32', platform: 'emscripten_4_0_9', python: '3.13.2', version: '0.28.3' }, packages: {} }), { headers: { 'content-type': 'application/json' } })); // no hace falta ningún paquete
    return pide(u, ...x);
  };
  di('reglas', 0);
  importScripts(BASE + 'pyodide.js');
  const py = await loadPyodide({ indexURL: BASE });
  self.fetch = pide;
  py.FS.mkdirTree('/motor');
  for (const f of ficheros) py.FS.writeFile('/motor/' + f.nombre, f.texto);
  di('reglas', .5);
  py.runPython("import sys; sys.path.insert(0, '/motor'); import puente");
  llamar = py.runPython('puente.llamar');
  di('listo', 1);
}

onmessage = async ({ data }) => {
  if (data.ficheros) {
    listo = arranca(data.ficheros, data.dado);
    try { await listo; } catch (e) { postMessage({ etapa: 'fallo', dice: String(e && e.message || e) }); }
    return;
  }
  try {
    await listo;
    postMessage({ id: data.id, r: llamar(data.nombre, data.datos) });
  } catch (e) {
    postMessage({ id: data.id, r: JSON.stringify({ bien: false, dice: 'El motor de reglas no ha podido con eso. Vuelve a abrir la app.', error: String(e) }) });
  }
};
