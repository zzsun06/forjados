// Guarda la app en el aparato para que abra sin internet. VERSION, PIEZAS y CUENTAS las pone publicar_web.py.
const VERSION = '6635e07e7075', PIEZAS = ["./", "actores.js", "album.js", "app.js", "app.webmanifest", "aspectos.js", "aventuras.js", "ayudas.js", "bestiario.js", "campanas.js", "charla.js", "cielo.js", "compania.js", "cosas.js", "crear.js", "cuaderno.js", "cuenta.css", "cuenta.js", "cuerpo.js", "dados.js", "dibujo.js", "efectos.js", "entorno.js", "escenas.js", "estilo.css", "ficheros.js", "firebase.js", "fisica.js", "fondos.js", "forja.js", "fuentes.css", "fuentes/AlegreyaSans-400-latin-ext.woff2", "fuentes/AlegreyaSans-400-latin.woff2", "fuentes/AlegreyaSans-500-latin-ext.woff2", "fuentes/AlegreyaSans-500-latin.woff2", "fuentes/AlegreyaSans-700-latin-ext.woff2", "fuentes/AlegreyaSans-700-latin.woff2", "fuentes/AlegreyaSans-800-latin-ext.woff2", "fuentes/AlegreyaSans-800-latin.woff2", "fuentes/GrenzeGotisch-latin-ext.woff2", "fuentes/GrenzeGotisch-latin.woff2", "grupo.js", "guardar.js", "hazanas.js", "heroe.js", "iconos/192.png", "iconos/512.png", "iconos/mascara.png", "img/enemigos.json", "img/mundos.json", "img/objetos.json", "img/taberna.svg", "laminas.js", "lector.js", "lector/nucleo.js", "lector/nucleo.wasm.bin", "lector/spa.bin", "leyes.js", "magia.js", "mapa.js", "mecanicas.js", "mesa.js", "mesas.js", "motor.json", "mundo.js", "novato.js", "ojo.js", "partida.css", "partida.js", "piezas.js", "pistas.js", "python/pyodide.asm.js", "python/pyodide.asm.wasm.bin", "python/pyodide.js", "python/python_stdlib.zip.bin", "reglas.js", "rodar.js", "saqueo.js", "sonidos.js", "tableros.js", "taller.js", "teatro.js", "trabajo.js", "tutorial.js", "vista.js", "viva.js", "viveza.js", "volumen.js", "zonas.js"], CUENTAS = ["https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js", "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"];
const CAJA = 'forjados-' + VERSION, DIBUJOS = 'forjados-dibujos';
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CAJA);
  for (let i = 0; i < PIEZAS.length; i += 6) await Promise.all(PIEZAS.slice(i, i + 6).map(async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(u); await c.put(u, r); }));
  const d = await caches.open(DIBUJOS); // el programa de las cuentas: en la primera visita se carga antes de que esto mande, así que se guarda aquí
  await Promise.all(CUENTAS.map(async u => { if (!await d.match(u, { ignoreVary: true })) { const r = await fetch(u); if (r.ok) await d.put(u, r); } })).catch(() => {});
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('forjados-') && k !== CAJA && k !== DIBUJOS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), mio = u.origin === location.origin && u.pathname.startsWith(new URL('./', location.href).pathname);
  const google = u.host === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'); // el programa de las cuentas: cada versión no cambia nunca
  if (e.request.method !== 'GET' || !(mio || google)) return;
  e.respondWith((async () => {
    const ya = await (await caches.open(CAJA)).match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    if (ya) return ya;
    const c = await caches.open(DIBUJOS), hay = await c.match(e.request, { ignoreVary: google });
    const pide = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!hay) return pide;
    if (google) return hay;
    e.waitUntil(pide.catch(() => {}));
    return hay;
  })());
});
