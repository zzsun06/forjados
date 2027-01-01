'use strict';
// Solo va en la web pública: la puerta de entrada, las cuentas (Firebase) y la nube de cada persona.
// Entra cualquiera. Quien lleva la web decide quién ve además lo de los libros («dentro») y a quién echa («fuera»). Mandan
// las reglas de reglas.firestore: esta pantalla solo las enseña.
window.CUENTA = (() => {
  const VER = '13.5.1', DE = n => import(`https://www.gstatic.com/firebasejs/${VER}/firebase-${n}.js`);
  const MOVIL = !!window.Movil; // en la APK la cuenta es opcional: se abre sin ella y se entra desde Ajustes, con correo y contraseña
  const C = { web: !MOVIL, bd: null, col: null, yo: null, jefe: false, libros: false }, RAIZ = MOVIL ? 'https://zzsun06.github.io/forjados/' : '../';
  let au, fs, auth, db, pasa, oye, instala, modo = 'entrar';
  C.esperan = []; C.fallos = [];
  const visto = []; // los últimos errores, por si alguien pulsa «Algo falla»
  const apunta = x => { visto.push(`${new Date().toLocaleTimeString('es')} ${String(x?.stack || x).slice(0, 600)}`); if (visto.length > 5) visto.shift(); };
  const dicho = console.error.bind(console);
  console.error = (...x) => { x.forEach(apunta); dicho(...x); };
  addEventListener('error', e => apunta(e.error || e.message));
  addEventListener('unhandledrejection', e => apunta(e.reason));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); instala = e; });
  C.lista = new Promise(si => { pasa = si; });
  if (MOVIL) pasa();

  // ------------------------------------------------------------ la pantalla de la puerta
  const puerta = document.createElement('div');
  puerta.id = 'puerta';
  if (!MOVIL) document.body.append(puerta);
  const limpio = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const marco = x => { puerta.innerHTML = `<section>${MOVIL ? '<button type="button" class="cierra">Seguir sin cuenta</button>' : '<a class="volver" href="../">Forjados en la Taberna</a>'}${x}<p class="dice" role="alert"></p><small><a href="${RAIZ}privacidad.html">Qué guardamos de ti</a></small></section>`; alPulsar('.cierra', () => puerta.remove()); };
  const dice = (t, bien) => { const e = puerta.querySelector('.dice'); if (e) { e.textContent = t; e.classList.toggle('bien', !!bien); } };
  const alPulsar = (s, f) => puerta.querySelector(s)?.addEventListener('click', async ev => {
    ev.preventDefault();
    const b = ev.currentTarget;
    if (b.disabled) return;
    b.disabled = true; dice('');
    try { await f(); } catch (e) { dice(enClaro(e)); }
    b.disabled = false;
  });
  const enClaro = e => ({
    'auth/invalid-credential': 'El correo o la contraseña no son correctos.', 'auth/wrong-password': 'El correo o la contraseña no son correctos.', 'auth/user-not-found': 'El correo o la contraseña no son correctos.',
    'auth/invalid-email': 'Ese correo no está bien escrito.', 'auth/missing-password': 'Escribe la contraseña.', 'auth/missing-email': 'Escribe tu correo.',
    'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Pulsa «Ya tengo cuenta».', 'auth/weak-password': 'Pon una contraseña más larga: 8 letras o números, como poco.', 'auth/password-does-not-meet-requirements': 'Pon una contraseña más larga: 8 letras o números, como poco.',
    'auth/popup-closed-by-user': 'Has cerrado la ventana de Google antes de terminar.', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'El navegador ha cerrado la ventana de Google. Permite las ventanas emergentes y prueba otra vez.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.', 'auth/network-request-failed': 'No hay conexión. Prueba otra vez.', 'auth/user-disabled': 'Esta cuenta está cerrada.', 'auth/user-mismatch': 'Esa es otra cuenta. Elige la misma con la que has entrado.',
    unavailable: 'No hay conexión. Prueba otra vez.', 'permission-denied': 'Tu cuenta no tiene permiso para eso.',
  })[e?.code] ?? 'No ha salido bien. Prueba otra vez.';

  const val = n => puerta.querySelector(`[name=${n}]`)?.value.trim() || '';
  function pideEntrar() {
    const nueva = modo === 'nueva';
    marco(`<h1>${nueva ? 'Crear tu cuenta' : 'Entrar'}</h1><p>${nueva ? 'Es gratis y sin anuncios. Con tu cuenta tienes tus héroes en todos tus aparatos y juegas con tus amigos.' : '¿Primera vez? Entra con Google o crea una cuenta: es gratis.'} En este aparato solo tendrás que entrar una vez.</p>${MOVIL ? '<p>Es la misma cuenta que en la web. Si allí entras con Google, escribe tu correo y pulsa «He olvidado la contraseña» para ponerte una.</p>' : ''}
      ${window.CON_GOOGLE && !MOVIL ? '<button type="button" class="google">Seguir con Google</button><p class="o">o con tu correo</p>' : ''}
      <form>${nueva ? '<label>Tu nombre<input name="nombre" maxlength="40" autocomplete="nickname" required></label>' : ''}<label>Correo<input name="correo" type="email" maxlength="200" autocomplete="email" required></label>
      <label>Contraseña<input name="clave" type="password" minlength="8" autocomplete="${nueva ? 'new-password' : 'current-password'}" required></label><button type="submit" class="si">${nueva ? 'Crear la cuenta' : 'Entrar'}</button></form>
      <div class="otros"><button type="button" class="cambia">${nueva ? 'Ya tengo cuenta' : 'Crear una cuenta'}</button>${nueva ? '' : '<button type="button" class="olvido">He olvidado la contraseña</button>'}</div>`);
    alPulsar('.google', () => { const g = new au.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return au.signInWithPopup(auth, g); }); // siempre deja elegir la cuenta, por si el aparato es de varios
    alPulsar('.cambia', () => { modo = nueva ? 'entrar' : 'nueva'; pideEntrar(); });
    alPulsar('.olvido', async () => {
      if (!val('correo')) return dice('Escribe arriba tu correo y vuelve a pulsar.');
      await au.sendPasswordResetEmail(auth, val('correo')).catch(e => { if (e.code !== 'auth/user-not-found') throw e; });
      dice('Si hay una cuenta con ese correo, te llegará un mensaje para cambiarla. Mira también en spam.', true);
    });
    alPulsar('.si', async () => {
      if (!puerta.querySelector('form').reportValidity()) return;
      if (!nueva) return void await au.signInWithEmailAndPassword(auth, val('correo'), puerta.querySelector('[name=clave]').value);
      const nombre = val('nombre');
      const { user } = await au.createUserWithEmailAndPassword(auth, val('correo'), puerta.querySelector('[name=clave]').value);
      await au.updateProfile(user, { displayName: nombre });
      await au.sendEmailVerification(user);
    });
  }
  function pideCorreo(u) {
    marco(`<h1>Confirma tu correo</h1><p>Te hemos mandado un mensaje a <b>${limpio(u.email)}</b>. Abre el enlace que lleva y vuelve aquí. Si no lo ves, mira en spam.</p><button type="button" class="si">Ya lo he abierto</button><div class="otros"><button type="button" class="otra">Mandarlo otra vez</button><button type="button" class="salir">Usar otra cuenta</button></div>`);
    alPulsar('.si', async () => { await u.reload(); if (!auth.currentUser.emailVerified) return dice('Todavía no me consta. Abre el enlace del correo y prueba otra vez.'); await u.getIdToken(true); await comprueba(auth.currentUser); });
    alPulsar('.otra', async () => { await au.sendEmailVerification(u); dice('Mandado.', true); });
    alPulsar('.salir', () => au.signOut(auth));
  }
  function sinAcceso(u) {
    marco(`<h1>Sin acceso</h1><p>La cuenta <b>${limpio(u.email)}</b> no puede entrar. Si crees que es un error, habla con quien lleva la web.</p><div class="otros"><button type="button" class="salir">Usar otra cuenta</button></div>`);
    alPulsar('.salir', () => au.signOut(auth));
  }

  // ------------------------------------------------------------ quién es y si puede pasar
  const recuerdo = 'forjados-dentro', conLibros = 'forjados-libros';
  async function comprueba(u) {
    oye?.(); oye = null;
    if (C.yo) { if (u?.uid !== C.yo.uid) location.reload(); return; } // se ha cambiado de cuenta con la app abierta
    if (!u) return pideEntrar();
    if (!u.emailVerified) return pideCorreo(u);
    if (!navigator.onLine && localStorage[recuerdo] === u.uid) return entra(u, localStorage[conLibros] === u.uid); // sin internet, directamente a lo de este aparato
    const ficha = fs.doc(db, 'gente', u.uid);
    try {
      C.jefe = (await fs.getDoc(fs.doc(db, 'jefes', u.uid))).exists();
      if (C.jefe) return entra(u, true);
      if (!(await fs.getDoc(ficha)).exists()) await fs.setDoc(ficha, { nombre: (u.displayName || '').slice(0, 40), correo: u.email, estado: 'espera', cuando: fs.serverTimestamp() });
    } catch (e) {
      if (e.code === 'unavailable' && localStorage[recuerdo] === u.uid) return entra(u, localStorage[conLibros] === u.uid); // sin conexión se sigue con lo que hay en este aparato
      throw e;
    }
    oye = fs.onSnapshot(ficha, s => {
      const estado = s.data()?.estado;
      if (!estado) return; // se acaba de borrar la cuenta
      if (estado === 'fuera') { if (C.yo) { delete localStorage[recuerdo]; location.reload(); } else sinAcceso(u); return; }
      if (!C.yo) return entra(u, estado === 'dentro');
      if (estado === 'dentro' && !C.libros) { C.libros = true; localStorage[conLibros] = u.uid; bajaLibros().then(() => aviso('Ya tienes el contenido de los libros.', false, { a: 'cuenta_recarga', t: 'Abrirlo' })).catch(e => console.error(e)); }
      else if (estado !== 'dentro' && C.libros) { C.libros = false; delete localStorage[conLibros]; local.quita('libros'); }
    }, e => dice(enClaro(e)));
  }
  function entra(u, libros) {
    if (C.yo) return;
    localStorage[recuerdo] = u.uid;
    C.libros = !!libros; if (libros) localStorage[conLibros] = u.uid; else delete localStorage[conLibros];
    C.yo = u;
    if (!MOVIL) C.bd = 'forjados-' + u.uid; // cada cuenta, su sitio en este aparato
    const mios = fs.collection(db, 'datos', u.uid, 'docs');
    const pronto = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('sin respuesta'), { code: 'unavailable' })), 15000))]);
    C.col = {
      doc: k => ({ set: v => pronto(fs.setDoc(fs.doc(mios, k), v)), delete: () => pronto(fs.deleteDoc(fs.doc(mios, k))) }),
      onSnapshot: (si, no) => fs.onSnapshot(mios, { includeMetadataChanges: true }, si, no),
    };
    C.fs = fs; C.db = db; C.enClaro = enClaro;
    if (C.jefe) vigila1();
    puerta.remove();
    if (MOVIL) return enMovil();
    pasa();
  }

  // Lo que no va en los ficheros de la web, que los puede bajar cualquiera: los resúmenes de los libros y los héroes de ejemplo.
  // Se pide una vez con la cuenta ya aprobada, se guarda en el aparato y después se renueva por detrás para la próxima vez
  // Las cuentas sin aprobar no lo piden. En la APK que se reparte (LIBRE) se baja al entrar en la cuenta y sale la próxima vez que se abre
  const bajaLibros = async () => { const j = (await fs.getDoc(fs.doc(db, 'contenido', 'libros'))).data()?.j; if (j) await local.pon('libros', j); return j; };
  C.trae = async ficheros => {
    if (MOVIL && !window.LIBRE) return;
    const baja = bajaLibros;
    let j = await local.lee('libros');
    if (!MOVIL && !C.libros) { if (j) await local.quita('libros'); return; }
    if (MOVIL) { if (!j || !localStorage[conLibros]) return; }
    else if (j) baja().catch(e => console.warn(e));
    else j = await Promise.race([baja().catch(e => console.warn(e)), new Promise(s => setTimeout(s, 12000))]);
    if (!j) return;
    C.extra = JSON.parse(j);
    for (const f of ficheros) if (C.extra.ficheros[f.nombre]) f.texto = C.extra.ficheros[f.nombre];
  };

  async function enMovil() { // la app ya estaba abierta: ahora se junta lo del móvil con lo de la cuenta
    while (!M.abierto) await new Promise(s => setTimeout(s, 50)); // por si la cuenta contesta antes de que la app arranque
    await M.abierto;
    if (await local.lee('dueno') !== C.yo.uid) { // la primera vez con esta cuenta sube todo lo del móvil, y nada se pierde
      G.pend = new Set(Object.keys(G.docs)); G.quitados = new Set(); G.mezcla = C.yo.uid; // lo que se borró aquí antes de unirse no se borra de la cuenta
      await G.apunta();
    }
    G.conecta(); window.MESAS?.empieza();
    if (window.LIBRE && C.libros) { const habia = !!C.extra; bajaLibros().then(j => { if (j && !habia) aviso('Ya tienes el contenido de los libros.', false, { a: 'cuenta_recarga', t: 'Abrirlo' }); }).catch(e => console.warn(e)); }
    if (!$('.capa')) await pinta(true);
  }
  function vigila1() { // a quien lleva la web se le avisa de las cuentas nuevas y de los fallos que mandan
    const repinta = () => { if (S.r && ['inicio', 'ajustes'].includes(S.ruta?.[0]) && !$('.capa')) pinta(true); };
    let primera = true;
    fs.onSnapshot(fs.query(fs.collection(db, 'gente'), fs.where('estado', '==', 'espera'), fs.limit(200)), s => {
      const antes = new Set(C.esperan.map(x => x.id));
      C.esperan = s.docs.map(d => ({ ...d.data(), id: d.id }));
      const nuevos = C.esperan.filter(x => !antes.has(x.id));
      if (!primera && nuevos.length) aviso(`${nuevos.map(x => x.nombre || x.correo).join(', ')} ha creado una cuenta.`, false, { a: 'cuenta_gente', t: 'Ver' });
      primera = false;
      repinta();
    }, e => console.error(e));
    fs.onSnapshot(fs.query(fs.collection(db, 'fallos'), fs.orderBy('cuando', 'desc'), fs.limit(50)), s => { C.fallos = s.docs.map(d => ({ ...d.data(), id: d.id })); repinta(); }, e => console.error(e));
  }
  C.avisos = () => '';
  const PP = (...x) => fs.collection(db, 'datos', C.yo.uid, 'papelera', ...x);
  C.papelera = {
    mete: ({ id, ...x }) => fs.setDoc(fs.doc(PP(), id), x),
    lista: async () => (await fs.getDocs(PP())).docs.map(d => ({ ...d.data(), id: d.id })),
    saca: id => fs.deleteDoc(fs.doc(PP(), id)),
  };

  // ------------------------------------------------------------ el trozo de Ajustes
  C.panel = () => !C.yo ? h`<section class="panel"><h2>Tu cuenta</h2><p>Entra para tener tus héroes también en la web y jugar con tus amigos. Lo que ya tienes en este móvil se sube y no se pierde.</p>${boton('cuenta_entra', 'ok', 'Entrar en mi cuenta')}</section>` : h`<section class="panel"><h2>Tu cuenta</h2><p>${C.yo.displayName ? C.yo.displayName + ' · ' : ''}${C.yo.email}</p><div class="fila">${instala && boton('cuenta_instala', 'llevar', 'Instalar en este aparato')}${boton('cuenta_fallo', 'ayuda', 'Algo falla', 'suave')}${boton('cuenta_salir', '', 'Salir', 'suave')}${boton('cuenta_borrar', 'borrar', 'Borrar mi cuenta', 'suave')}</div><p class="nota"><a href="${RAIZ}privacidad.html">Qué guardamos de ti</a></p></section>${C.jefe && h`<section class="panel"><h2>Las cuentas</h2><p>Entra quien quiera. Tú decides quién ve además el contenido de los libros de pago, y puedes echar a alguien.</p><div class="fila">${boton('cuenta_gente', 'heroes', C.esperan.length ? `Ver la gente (${C.esperan.length} esperando)` : 'Ver la gente')}${boton('cuenta_fallos', 'ayuda', `Fallos que han mandado (${C.fallos.length})`, 'suave')}</div></section>`}`;
  const fila = x => h`<div class="fila entre persona"><span><b>${x.nombre || 'Sin nombre'}</b><br><small>${x.correo}</small></span><span class="fila">${x.estado === 'fuera' ? boton('cuenta_deja', 'ok', 'Dejar volver', 'chico', { u: x.id, estado: 'espera' }) : h`${x.estado === 'dentro' ? boton('cuenta_deja', '', 'Quitarle los libros', 'suave chico', { u: x.id, estado: 'espera' }) : boton('cuenta_deja', 'ok', 'Darle los libros', 'chico', { u: x.id, estado: 'dentro' })}${boton('cuenta_deja', '', 'Echar', 'suave chico', { u: x.id, estado: 'fuera' })}`}</span></div>`;
  async function lista() {
    const xs = (await fs.getDocs(fs.query(fs.collection(db, 'gente'), fs.orderBy('cuando', 'desc'), fs.limit(300)))).docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => (b.cuando?.seconds || 0) - (a.cuando?.seconds || 0));
    return h`${[['Con cuenta', 'espera'], ['Con los libros', 'dentro'], ['Fuera', 'fuera']].map(([t, k]) => { const ys = xs.filter(x => x.estado === k); return ys.length > 0 && h`<h3>${t}</h3>${ys.map(fila)}`; })}${!xs.length && h`<p>Todavía no hay nadie más. Pásales la dirección de la web.</p>`}`;
  }
  async function otraVez() { // Google y Firebase piden confirmar quién eres antes de borrar una cuenta
    if (C.yo.providerData.some(p => p.providerId === 'google.com')) return au.reauthenticateWithPopup(C.yo, new au.GoogleAuthProvider());
    const clave = await new Promise(si => {
      const e = capa(campo('Tu contraseña', entrada('clave', '', 'type="password"')), { titulo: 'Confirma que eres tú', clase: 'chica', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('dicho', '', 'Seguir')}` });
      e.alCerrar = () => si(null);
      $('[data-a=dicho]', e).onclick = ev => { ev.stopPropagation(); const v = lee(e, 'clave'); e.alCerrar = null; cierra(e); si(v); };
    });
    if (clave === null) return null;
    return au.reauthenticateWithCredential(C.yo, au.EmailAuthProvider.credential(C.yo.email, clave));
  }
  const olvidaAqui = async () => { delete localStorage[recuerdo]; (await local.abre())?.close(); await new Promise(si => { const r = indexedDB.deleteDatabase(C.bd); r.onsuccess = r.onerror = r.onblocked = si; }); };
  const enEspanol = f => async (...x) => { try { return await f(...x); } catch (e) { throw e.code ? new Error(enClaro(e)) : e; } };
  C.A = {
    async cuenta_entra() { document.body.append(puerta); marco('<h1>Un momento</h1><p>Abriendo la puerta de la taberna…</p>'); if (!auth) return arranca(); await comprueba(auth.currentUser); },
    async cuenta_instala() { const e = instala; instala = null; await e.prompt(); await pinta(true); },
    cuenta_fallo() { cierraTodo(); capa(h`<p>Cuenta qué estabas haciendo y qué ha pasado. Con el mensaje van tu nombre, tu navegador y los últimos errores de la app. Tus héroes no se mandan.</p>${area('texto', '', 6, 'He tocado «Subir de nivel» y se ha quedado en blanco')}`, { titulo: 'Algo falla', pie: h`${boton('cerrar', '', 'Cancelar', 'suave')}${boton('cuenta_fallo_ok', 'ok', 'Mandar')}` }); },
    cuenta_fallo_ok: enEspanol(async (d, b) => {
      const texto = lee(b.closest('.capa'), 'texto').trim();
      if (!texto) throw new Error('Escribe qué ha pasado.');
      await fs.addDoc(fs.collection(db, 'fallos'), { de: C.yo.uid, quien: (C.yo.displayName || C.yo.email).slice(0, 80), texto: texto.slice(0, 2000), donde: location.hash.slice(0, 80), aparato: navigator.userAgent.slice(0, 300), errores: visto.join('\n').slice(0, 4000), cuando: fs.serverTimestamp() });
      cierraTodo(); aviso('Mandado. ¡Gracias!');
    }),
    cuenta_fallos() { capa(C.fallos.length ? h`${C.fallos.map(x => h`<div class="persona"><b>${x.quien}</b> <small>${x.cuando?.toDate?.().toLocaleString('es') || ''} · ${x.donde}</small><p>${x.texto}</p>${x.errores && h`<details><summary>Detalles</summary><pre>${x.errores}\n${x.aparato}</pre></details>`}${boton('cuenta_fallo_quita', 'ok', 'Arreglado', 'suave chico', { id: x.id })}</div>`)}` : h`<p>Nadie ha mandado ninguno.</p>`, { titulo: 'Fallos', clase: 'alta' }); },
    cuenta_fallo_quita: enEspanol(async (d, b) => { await fs.deleteDoc(fs.doc(db, 'fallos', d.id)); b.closest('.persona').remove(); }),
    cuenta_gente: enEspanol(async () => { const x = await lista(); capa(x, { titulo: 'Las cuentas', clase: 'alta gente' }); }),
    cuenta_deja: enEspanol(async (d, b) => { await fs.updateDoc(fs.doc(db, 'gente', d.u), { estado: d.estado }); b.closest('.cuerpo').innerHTML = (await lista()).t; aviso({ dentro: 'Ya ve el contenido de los libros.', espera: 'Entra, sin el contenido de los libros.', fuera: 'Ya no puede entrar.' }[d.estado]); }),
    cuenta_salir: enEspanol(async () => {
      const falta = G.pend.size + G.quitados.size, mapas = !MOVIL && ((await local.con('x', 'readonly', t => t.getAllKeys())) || []).some(k => /^(mapa|mundo)-/.test(k)) ? ' Los mapas con tu propia imagen solo están en este aparato: esas imágenes se pierden.' : '';
      if (!await pregunta('¿Salir de tu cuenta?', MOVIL ? 'Tus héroes se quedan en este móvil y en tu cuenta, pero dejan de ponerse al día.' : falta ? 'Hay cambios que todavía no han subido. Si sales ahora, se pierden. Espera a tener conexión.' : 'Tus héroes siguen en tu cuenta. De este aparato se borran.' + mapas, falta && !MOVIL ? 'Salir y perderlos' : 'Salir', falta > 0 && !MOVIL)) return;
      if (MOVIL) delete localStorage[recuerdo]; else await olvidaAqui();
      await au.signOut(auth);
      location.reload();
    }),
    cuenta_borrar: enEspanol(async () => {
      if (!await pregunta('¿Borrar tu cuenta?', MOVIL ? 'Se borran de la nube tu correo, tus héroes y tus campañas. Los de este móvil se quedan. No se puede deshacer.' : 'Se borran tu correo, tus héroes y tus campañas, aquí y en la nube. No se puede deshacer. Si quieres conservarlos, guarda antes una copia en «Llevar y traer».', 'Borrar todo', true)) return;
      if (!await otraVez()) return;
      G.nube = null;
      await window.MESAS?.olvida();
      for (const d of [...(await fs.getDocs(PP())).docs, ...(await fs.getDocs(fs.query(fs.collection(db, 'fallos'), fs.where('de', '==', C.yo.uid)))).docs]) await fs.deleteDoc(d.ref);
      const ds = (await fs.getDocs(fs.collection(db, 'datos', C.yo.uid, 'docs'))).docs;
      for (let i = 0; i < ds.length; i += 400) { const l = fs.writeBatch(db); ds.slice(i, i + 400).forEach(d => l.delete(d.ref)); await l.commit(); }
      await fs.deleteDoc(fs.doc(db, 'gente', C.yo.uid));
      if (MOVIL) { delete localStorage[recuerdo]; await local.quita('dueno'); } else await olvidaAqui();
      await au.deleteUser(C.yo);
      if (MOVIL) location.reload(); else location.href = '../';
    }),
  };

  // ------------------------------------------------------------ sin internet: sw.js guarda la app en el aparato
  if (!MOVIL && 'serviceWorker' in navigator) {
    const habia = navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) setTimeout(() => { if (typeof aviso === 'function' && C.yo) aviso('Hay una versión nueva de la app.', false, { a: 'cuenta_recarga', t: 'Abrirla' }); }, 500); });
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.error(e)));
  }
  C.A.cuenta_recarga = () => location.reload();

  // ------------------------------------------------------------ empezar
  marco('<h1>Un momento</h1><p>Abriendo la puerta de la taberna…</p>');
  async function arranca() {
    try {
      const [app, a, f] = await Promise.all([DE('app'), DE('auth'), DE('firestore')]);
      au = a; fs = f;
      const x = app.initializeApp(window.FIREBASE);
      auth = au.getAuth(x); auth.languageCode = 'es';
      db = fs.getFirestore(x);
      au.onAuthStateChanged(auth, u => comprueba(u).catch(e => { console.error(e); marco('<h1>No he podido abrir</h1><button type="button" class="si">Probar otra vez</button>'); alPulsar('.si', () => location.reload()); dice(enClaro(e)); }));
    } catch (e) {
      console.error(e);
      marco('<h1>No he podido abrir</h1><p>Mira si tienes internet y prueba otra vez.</p><button type="button" class="si">Probar otra vez</button>');
      alPulsar('.si', () => location.reload());
    }
  }
  // en la APK solo se conecta quien ya había entrado; sin internet se sigue igual y se prueba cuando vuelva
  if (!MOVIL) arranca(); else if (localStorage[recuerdo]) { if (navigator.onLine) arranca(); else addEventListener('online', arranca, { once: true }); }
  return C;
})();
