// La web se ha mudado. Quien tenía la app guardada en el aparato recibe esto: borra la copia vieja, se quita y lo lleva a la dirección nueva.
const VIEJA = new URL('../', location.href).pathname, NUEVA = '/forjados_en_la_taberna/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('forjados-')) { // la web nueva guarda lo suyo en el mismo sitio: solo se borra lo de la vieja
    const c = await caches.open(k);
    for (const r of await c.keys()) if (new URL(r.url).pathname.startsWith(VIEJA)) await c.delete(r);
  }
  await self.clients.claim();
  for (const c of await self.clients.matchAll({ type: 'window' })) { const u = new URL(c.url); if (u.pathname.startsWith(VIEJA)) await c.navigate(NUEVA + u.pathname.slice(VIEJA.length) + u.search + u.hash).catch(() => {}); }
  await self.registration.unregister();
})()));
