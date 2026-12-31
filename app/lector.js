// Lee las letras de una imagen, aparte de la pantalla para que no se congele. Dentro lleva el núcleo de Tesseract 5 en
// WebAssembly (tesseract.js-core 7.0.0) y su diccionario de español (tessdata_fast), los dos con licencia Apache 2.0.
let M, api, id, avisa;

onmessage = async ({ data }) => {
  id = data.id;
  avisa = p => postMessage({ id, parte: Math.max(0, (p - 30) / 70) });
  try {
    if (data.nucleo) {
      importScripts(data.nucleo);
      M = await TesseractCore({ wasmBinary: data.wasm, TesseractProgress: p => avisa(p) });
      M.FS.writeFile('spa.traineddata', new Uint8Array(data.spa));
      api = new M.TessBaseAPI();
      if (api.Init(null, 'spa', 1)) throw new Error('No se abre el diccionario');
      api.SetVariable('tessedit_pageseg_mode', '3'); // que busque él las columnas y los recuadros
      api.SetVariable('user_defined_dpi', '300');
      return postMessage({ id, listo: true });
    }
    const mira = img => { M.FS.writeFile('/input', img); if (api.SetImageFile(1, 0, 0)) throw new Error('No se abre la imagen'); api.Recognize(null); return api.GetTSVText(); };
    if (data.trozos) {
      const cifras = '0123456789+-', letras = { n: cifras, c: cifras + 'CD', v: '0123456789.,mpiesft' }, tsv = [];
      avisa = () => {};
      for (const [i, [modo, img]] of data.trozos.entries()) {
        api.SetVariable('tessedit_pageseg_mode', modo === 'b' ? '6' : '7'); // un bloque de texto o un solo renglón
        api.SetVariable('tessedit_char_whitelist', letras[modo] || '');
        tsv.push(mira(img));
        postMessage({ id, parte: (i + 1) / data.trozos.length });
      }
      api.SetVariable('tessedit_pageseg_mode', '3');
      api.SetVariable('tessedit_char_whitelist', '');
      return postMessage({ id, tsv });
    }
    postMessage({ id, tsv: mira(data.img) });
  } catch (e) { postMessage({ id, fallo: String(e?.message || e) }); }
};
