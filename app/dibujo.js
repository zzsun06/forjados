// Dibujos propios de la app: la escena de la portada, los iconos y los dados.
const ICONOS = {
  inicio: '<path d="M4 21V9l2-1V5h3v2l3-2 3 2V5h3v3l2 1v12h-6v-5a2 2 0 0 0-4 0v5z"/>',
  heroes: '<path d="M12 3c4 0 6.5 2.6 6.5 7v4.5L15 19v2H9v-2l-3.5-4.5V10C5.500 5.600 8 3 12 3zM12 3v7M7.500 11.500h9M12 11.500V17"/>',
  crear: '<path d="M12 4v16M4 12h16"/>', empuja: '<path d="M3 12h11M10 8l4 4-4 4M18 5v14M21 5v14"/>', salto: '<path d="M4 18c2-9 12-9 15-2M19 10v6h-6M3 20h4"/>', mano: '<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.500z"/>', huella: '<path d="M12 12c-3 0-5.500 3-5.500 5.500S9 20.500 12 19.500s5.500.500 5.500-2S15 12 12 12zM5 11.500a1.500 2 0 1 0 .100-4 1.500 2 0 1 0-.100 4M19 11.500a1.500 2 0 1 0-.100-4 1.500 2 0 1 0 .100 4M9.500 8a1.500 2.200 0 1 0-.100-4.400 1.500 2.200 0 1 0 .100 4.400M14.500 8a1.500 2.200 0 1 0-.100-4.400 1.500 2.200 0 1 0 .100 4.400"/>', escalera: '<path d="M3 20v-4h4.500v-4H12V8h4.500V4H21"/>', regla: '<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l3 3M13 6l2 2"/>', volver: '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 12h-4"/>',
  campanas: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  hechizos: '<path d="M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13M15.500 9l1 2 2 .5-1.500 1.500"/>',
  objetos: '<path d="M7 9V7a5 5 0 0 1 10 0v2M5 9h14l1 11H4zM9 13h6v3H9z"/>',
  subclases: '<path d="M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM12 8l1.300 2.700 2.900.400-2.100 2 .500 2.900-2.600-1.400-2.600 1.400.500-2.900-2.100-2 2.900-.400z"/>',
  master: '<path d="M3 8l5 4 4-7 4 7 5-4-2 11H5zM5 19h14"/>',
  dados: '<path d="M12 2.500l8.500 5v9L12 21.500l-8.500-5v-9zM12 2.500L7.500 9h9zM3.500 7.500l4 1.500L12 17l4.500-8 4-1.500M12 17v4.500M3.500 16.500L12 17l8.500-.5"/>',
  llevar: '<path d="M7 4v13M7 17l-3-3M7 17l3-3M17 20V7M17 7l-3 3M17 7l3 3"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4"/>',
  ayuda: '<path d="M9 9a3 3 0 1 1 4 2.800c-.700.300-1 .900-1 1.700M12 17v.500M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/>',
  creditos: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>', cerrar: '<path d="M6 6l12 12M18 6L6 18"/>', mas: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.500"/>',
  subir: '<path d="M12 20V5M6 11l6-6 6 6"/>', bajar: '<path d="M12 4v15M6 13l6 6 6-6"/>', editar: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>', borrar: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  copiar: '<path d="M8 8h11v12H8zM5 16V4h11"/>', pdf: '<path d="M12 4v11M8 11l4 4 4-4M5 20h14"/>', buscar: '<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4"/>', azar: '<path d="M4 7h4l8 10h4M17 14l3 3-3 3M4 17h4l2-2.500M14 9.500L16 7h4M17 4l3 3-3 3"/>',
  espada: '<path d="M19 4l-9 10M19 4l-1 5-7 6M19 4l-5 1-6 7M7 12l5 5M9 15l-5 5"/>', escudo: '<path d="M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/>', corazon: '<path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500c0 3-2 6.500-9 11.500z"/>',
  bota: '<path d="M7 4h6v8l6 3v4H7z"/>', rayo: '<path d="M13 3L6 13h5l-1 8 8-11h-5z"/>', luna: '<path d="M19 14A8 8 0 0 1 10 5a8 8 0 1 0 9 9z"/>', fuego: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2.500 1.500 2.500C12 9 11 6 12 3z"/>',
  sonido: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>',
  juego: '<path d="M3 9h18M5 9l-1 11M19 9l1 11M8 9V5h8v4"/><path d="M12 13l3 2v3l-3 2-3-2v-3z"/>', biblioteca: '<path d="M4 4h4v16H4zM8 6h4v14H8zM13.500 6.500l3.800-1 3.700 14-3.800 1z"/>', plegar: '<path d="M4 5h16v14H4zM9 5v14M16 9l-3 3 3 3"/>', gota: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', escribir: '<path d="M4 20c6 0 8-3 9-6M8 14C9 8 13 4 20 4c0 7-4 11-10 11"/>', fichero: '<path d="M4 6h6l2 2h8v11H4z"/>', ok: '<path d="M5 13l4 4L19 7"/>',
};
const ico = n => new Html(`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`);

const escena = () => '<img class="escena" src="img/taberna.svg" alt="">';

// Un dado de veinte caras visto de frente. n: lo que marca.
const dado = (n, caras = 20, clase = '') => `<svg class="dado ${clase}" viewBox="0 0 120 120" aria-hidden="true"><path fill="#d2d2d2" d="M60 6l48 27v54l-48 27-48-27V33z"/><path fill="#ececec" d="M60 6l48 27-22 6H34L12 33z"/><path fill="#a6a6a6" d="M12 87l22-48-22-6zM108 87L86 39l22-6z"/><path fill="#868686" d="M12 87l48-4 48 4-48 27z"/><path fill="#ffffff" d="M34 39h52L60 83z"/><path fill="none" stroke="#1a1a1a" stroke-width="2.500" stroke-linejoin="round" d="M60 6l48 27v54l-48 27-48-27V33zM60 6L34 39h52zM12 33l22 6L12 87l48-4zM108 33l-22 6 22 48-48-4zM34 39l26 44 26-44M60 83v31"/><text x="60" y="${String(n).length > 2 ? 62 : 64}" text-anchor="middle" font-size="${String(n).length > 2 ? 17 : 23}">${n}</text></svg>`;
