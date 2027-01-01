'use strict';
// Dónde se guarda todo: la memoria de este aparato, la cuenta si la hay y la copia de seguridad.

// ------------------------------------------------------------ memoria de este aparato
const local = {
  bd: null,
  abre() {
    return this.bd ||= new Promise(si => {
      try {
        const r = indexedDB.open(window.CUENTA?.bd || 'creador-personajes', 1);
        r.onupgradeneeded = () => { r.result.createObjectStore('d'); r.result.createObjectStore('x'); };
        r.onsuccess = () => si(r.result);
        r.onerror = r.onblocked = () => si(null);
      } catch { si(null); }
    });
  },
  async con(tabla, modo, f) {
    const bd = await this.abre();
    if (!bd) return null;
    return new Promise(si => {
      try {
        const t = bd.transaction(tabla, modo), r = f(t.objectStore(tabla));
        t.oncomplete = () => si(r && 'result' in r ? r.result : true);
        t.onerror = t.onabort = () => si(null);
      } catch { si(null); }
    });
  },
  async todo() {
    const ks = await this.con('d', 'readonly', t => t.getAllKeys()), vs = await this.con('d', 'readonly', t => t.getAll());
    return ks && vs ? Object.fromEntries(ks.map((k, i) => [k, vs[i]])) : {};
  },
  lee: k => local.con('x', 'readonly', t => t.get(k)),
  pon: (k, v) => local.con('x', 'readwrite', t => t.put(v, k)),
  quita: k => local.con('x', 'readwrite', t => t.delete(k)),
};

// ------------------------------------------------------------ guardar: siempre aquí y, si se puede, también en la nube privada de la cuenta
const G = {
  docs: {}, pend: new Set(), quitados: new Set(), nube: null, estado: 'aqui', marcha: false,
  async abre() {
    this.docs = await local.todo();
    const p = await local.lee('pendiente') || {};
    this.pend = new Set(p.pend || Object.keys(this.docs));
    this.quitados = new Set(p.quitados || []);
    await COPIA.abre();
  },
  apunta() { return local.pon('pendiente', { pend: [...this.pend], quitados: [...this.quitados] }); },
  async guarda({ poner = {}, quitar = [] } = {}) {
    const ks = Object.keys(poner);
    if (!ks.length && !quitar.length) return;
    for (const k of ks) { this.docs[k] = poner[k]; this.pend.add(k); this.quitados.delete(k); }
    for (const k of quitar) { delete this.docs[k]; this.pend.delete(k); this.quitados.add(k); }
    const bien = await local.con('d', 'readwrite', t => { ks.forEach(k => t.put(poner[k], k)); quitar.forEach(k => t.delete(k)); });
    await this.apunta();
    COPIA.cambia([...ks, ...quitar]);
    if (!bien && !this.nube) aviso('Este navegador no deja guardar. Haz una copia desde Menú, Llevar y traer.', true);
    this.sube();
  },
  async sube() {
    if (!this.nube || this.marcha) return;
    this.marcha = true;
    let fallos = 0;
    while (this.nube && (this.pend.size || this.quitados.size) && fallos < 3) {
      const quita = !this.pend.size, k = quita ? [...this.quitados][0] : [...this.pend][0], v = this.docs[k];
      try {
        if (quita) await this.nube.doc(k).delete(); else await this.nube.doc(k).set({ j: v });
        if (quita) this.quitados.delete(k); else if (this.docs[k] === v) this.pend.delete(k);
        fallos = 0;
      } catch (e) {
        fallos++;
        if (['invalid_argument', 'revoked', 'not_granted', 'quota_exceeded', 'capability_disabled', 'permission-denied', 'resource-exhausted', 'invalid-argument'].includes(e?.code)) { this.nube = null; this.estado = 'aqui'; break; }
        await new Promise(s => setTimeout(s, 1200 * fallos));
      }
    }
    await this.apunta();
    this.marcha = false;
    if (this.nube) { this.estado = this.pend.size || this.quitados.size ? 'espera' : 'nube'; if (fallos) setTimeout(() => this.sube(), 30000); }
    pintaNube();
  },
  oye(col) { col.onSnapshot(s => { if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) this.llega(col, s); }, () => { this.nube = null; this.estado = 'aqui'; pintaNube(); }); },
  async conecta() {
    if (window.CUENTA) { if (CUENTA.col) this.oye(CUENTA.col); return; } // la web pública y la APK, con cuentas
    if (!window.claude?.use) return;
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = await user?.id();
      if (!db || !id) return;
      this.oye(db.collection('data/users/' + id));
    } catch { /* sin nube se sigue igual, guardando aquí */ }
  },
  // Al unir un móvil a una cuenta, si un héroe o una campaña está en los dos sitios y no es igual, se queda lo del móvil: lo de la cuenta va a la papelera, con otra clave
  async aparta(alla) {
    const ordena = x => JSON.stringify(x, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v), igual = (a, b) => a === b || ordena(JSON.parse(a)) === ordena(JSON.parse(b));
    for (const k in alla) {
      if (k.startsWith('c-') && this.docs[k]) { // una campaña va en varias fichas: la suya, su texto y sus listas
        try {
          const id = k.slice(2), suyas = Object.fromEntries(Object.entries(alla).filter(([q]) => q === k || q.slice(1).startsWith(`-${id}-`)));
          if (Object.keys(suyas).every(q => !this.docs[q] || igual(suyas[q], this.docs[q]))) continue;
          const nombre = `${JSON.parse(alla[k]).nombre} (la de la cuenta)`;
          await PAPELERA.mete('campana', nombre, await pide('apartar', { docs: suyas, ident: id, nombre }));
        } catch (e) { console.error(e); }
        continue;
      }
      if (!k.startsWith('p-') || !this.docs[k] || this.docs[k] === alla[k]) continue;
      try {
        if (igual(alla[k], this.docs[k])) continue;
        const p = JSON.parse(alla[k]), nombre = `${p.nombre} (el de la cuenta)`;
        await PAPELERA.mete('heroe', nombre, JSON.stringify({ app: 'Creador de personajes', version: 4, personajes: [{ ...p, id: crypto.randomUUID().replace(/-/g, ''), nombre, campana: null }], campanas: [] }));
      } catch (e) { console.error(e); }
    }
  },
  async llega(col, s) {
    const alla = Object.fromEntries(s.docs.map(d => [d.id, d.data().j]).filter(x => typeof x[1] === 'string'));
    const primera = !this.nube, nuevo = {}, fuera = [];
    this.nube = col;
    const une = this.mezcla;
    this.mezcla = false;
    if (une && alla.o && this.docs.o && alla.o !== this.docs.o) nuevo.o = juntaAjustes(alla.o, this.docs.o); // móvil recién unido a una cuenta que ya tenía cosas
    if (une) await this.aparta(alla);
    for (const k in alla) if (alla[k] !== this.docs[k] && !this.pend.has(k) && !this.quitados.has(k)) nuevo[k] = alla[k];
    for (const k in this.docs) if (!(k in alla) && !this.pend.has(k)) fuera.push(k);
    if (primera && this.pend.has('o') && alla.o && Object.keys(this.docs).length <= 1) { this.pend.delete('o'); nuevo.o = alla.o; } // aparato recién estrenado
    if (Object.keys(nuevo).length || fuera.length) {
      Object.assign(this.docs, nuevo);
      fuera.forEach(k => delete this.docs[k]);
      await local.con('d', 'readwrite', t => { for (const k in nuevo) t.put(nuevo[k], k); fuera.forEach(k => t.delete(k)); });
      if (M.listo) { clearTimeout(this.luego); this.luego = setTimeout(recarga, 250); }
    }
    if (une) await local.pon('dueno', une); // hasta aquí no está unido del todo
    this.estado = 'nube';
    $('.reclamo.copia')?.remove();
    pintaNube();
    this.sube();
    window.MESAS?.cambio();
  },
};
addEventListener('online', () => G.sube()); // al volver internet se sube en el momento, sin esperar al siguiente intento
// Los ajustes llevan también lo inventado (objetos, subclases): al unir dos aparatos se queda lo de los dos
function juntaAjustes(a, b) {
  const clave = x => x && typeof x === 'object' ? x.id || [x.clase, x.nombre].join('·') : x;
  const junta = (x, y) => Array.isArray(x) && Array.isArray(y) ? [...y, ...x.filter(q => !y.some(z => clave(z) === clave(q)))] : x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y) ? Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(k => [k, k in x && k in y ? junta(x[k], y[k]) : k in y ? y[k] : x[k]])) : y;
  return JSON.stringify(junta(JSON.parse(a), JSON.parse(b)));
}
const NUBE = { nube: ['Guardado en tu cuenta', 'Lo tienes en todos tus aparatos.'], espera: ['Guardado aquí', 'Se subirá a tu cuenta cuando haya conexión.'], aqui: ['Guardado en este aparato', 'Para llevarlo a otro, usa Llevar y traer.'] };
const pintaNube = () => $$('.nube').forEach(e => { e.innerHTML = h`<i class="n-${G.estado}"></i><span><b>${NUBE[G.estado][0]}</b><small>${NUBE[G.estado][1]}</small></span>`.t; });

// ------------------------------------------------------------ copia de seguridad: cuándo fue la última y qué ha cambiado desde entonces
const DIA = 864e5;
const COPIA = {
  hecha: 0, luego: 0, cambios: new Set(),
  async abre() { const c = await local.lee('copia') || {}; this.hecha = c.hecha || 0; this.luego = c.luego || 0; this.cambios = new Set(c.cambios || []); },
  apunta() { return local.pon('copia', { hecha: this.hecha, luego: this.luego, cambios: [...this.cambios] }); },
  cambia(ks) { ks.filter(k => k !== 'o').forEach(k => this.cambios.add(k)); return this.apunta(); }, // «o» son solo los ajustes
  lista(cambios) { this.hecha = Date.now(); this.luego = 0; this.cambios = new Set([...this.cambios].filter(k => !cambios.has(k))); return this.apunta(); },
  aplaza() { this.luego = Date.now() + 3 * DIA; return this.apunta(); },
  toca() { // si ya se guarda en la cuenta, no hace falta avisar
    if (G.estado === 'nube' || !S.r.personajes.length || Date.now() < this.luego) return false;
    return !this.hecha || (this.cambios.size > 0 && Date.now() - this.hecha > 7 * DIA);
  },
  cuando() {
    if (!this.hecha) return 'Todavía no has hecho ninguna copia.';
    const f = new Date(this.hecha), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(this.hecha).setHours(0, 0, 0, 0)) / DIA);
    return `Última copia: ${n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'el ' + f.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}.${this.cambios.size ? ' Desde entonces has cambiado cosas.' : ' Está al día.'}`;
  },
};

// ------------------------------------------------------------ papelera: lo borrado se queda 30 días, en la cuenta si la hay y si no aquí
const PAPELERA = {
  async aqui() { return await local.lee('papelera') || []; },
  async mete(que, nombre, j) {
    const x = { id: crypto.randomUUID?.() || String(Date.now()), que, nombre: String(nombre).slice(0, 120), j, cuando: Date.now() };
    if (window.CUENTA?.yo && j.length < 9e5) try { await CUENTA.papelera.mete(x); return x.id; } catch (e) { console.error(e); }
    await local.pon('papelera', [...await this.aqui(), x]);
    return x.id;
  },
  async lista() {
    const vale = x => Date.now() - x.cuando < 30 * DIA, aqui = await this.aqui(), alla = window.CUENTA?.yo ? await CUENTA.papelera.lista().catch(() => []) : [];
    if (aqui.some(x => !vale(x))) await local.pon('papelera', aqui.filter(vale));
    for (const x of alla) if (!vale(x)) CUENTA.papelera.saca(x.id).catch(() => {});
    return [...aqui, ...alla].filter(vale).sort((a, b) => b.cuando - a.cuando);
  },
  async saca(id) { const xs = await this.aqui(); if (xs.some(x => x.id === id)) return local.pon('papelera', xs.filter(x => x.id !== id)); if (window.CUENTA?.yo) await CUENTA.papelera.saca(id); },
};
