// Prueba del dictado por voz con un reconocimiento SIMULADO (no usa micrófono ni red).
// Uso:  node pruebas/dictado.js
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.resolve(__dirname, '..', 'PlataformaGestion.html');
// Reconocimiento falso: window.__habla(frases[]) emite resultados como el del navegador
const SIMULADOR = () => {
  class Falso { constructor() { window.__rec = this; this.lang = ''; } start() { window.__inicios = (window.__inicios || 0) + 1; setTimeout(() => this.onstart && this.onstart(), 0); } stop() { setTimeout(() => this.onend && this.onend(), 0); } }
  window.SpeechRecognition = Falso; window.webkitSpeechRecognition = Falso;   // el Chromium de pruebas trae el reconocimiento real: se reemplaza
  window.__habla = (partes, final = true) => { const r = window.__rec; const results = partes.map(t => Object.assign([{ transcript: t }], { isFinal: final })); r.onresult({ resultIndex: 0, results }); };
};
(async () => {
  const b = await chromium.launch(), R = {}, errs = [], ext = [];
  const ctx = await b.newContext({ viewport: { width: 1300, height: 850 } }); ctx.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) ext.push(r.url()); });
  await ctx.addInitScript(SIMULADOR);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(APP); await p.waitForSelector('.cab');
  // 1. Formulario de actividad: micrófono en el detalle (textarea) y en el título
  await p.evaluate(() => Act.nueva()); await p.waitForTimeout(100);
  R.micEnFormulario = await p.evaluate(() => !!document.querySelector('#f_detalle').closest('.dict').querySelector('.mic') && !!document.querySelector('#f_titulo').closest('.dict'));
  R.sinMicEnNumeros = await p.evaluate(() => [...document.querySelectorAll('#modal input[type=number], #modal input[type=date]')].every(i => !i.closest('.dict')));
  // 2. Primera vez: pide permiso; al aceptar empieza a escuchar
  await p.click('#f_detalle ~ .mic'); R.pidePermiso = await p.evaluate(() => document.querySelector('#confirma').classList.contains('on') && /Dictado por voz/.test(document.querySelector('#confirma').textContent));
  await p.click('#confirma .btn.peligro'); await p.waitForTimeout(100);
  R.escucha = await p.evaluate(() => window.__inicios === 1 && window.__rec.lang === 'es-MX' && Dictado.permitido() && !('processLocally' in window.__rec && window.__rec.processLocally));
  // El formulario sigue abierto después de aceptar (antes el aviso lo cerraba) y se dicta en el mismo cuadro
  R.formularioSigue = await p.evaluate(() => !!document.querySelector('#modal.on #f_detalle') && Dictado.campo === document.querySelector('#f_detalle'));
  await p.evaluate(() => window.__habla(['revisar el reporte'], false));
  R.provisional = await p.inputValue('#f_detalle');
  await p.evaluate(() => window.__habla(['revisar el reporte coma enviar al área punto nueva línea llamar al proveedor']));
  await p.click('#f_detalle ~ .mic'); await p.waitForTimeout(50);
  R.textoFinal = await p.inputValue('#f_detalle');
  R.textoOk = R.provisional === 'revisar el reporte' && R.textoFinal === 'revisar el reporte, enviar al área.\nllamar al proveedor';
  // Silencio: Chrome termina la escucha; se reanuda sola y lo dictado después se agrega
  await p.fill('#f_detalle', ''); await p.click('#f_detalle ~ .mic'); await p.evaluate(() => window.__habla(['primera parte']));
  await p.evaluate(() => { window.__rec.onend(); }); await p.waitForTimeout(50);
  R.reanuda = await p.evaluate(() => !!Dictado.rec && document.querySelector('#f_detalle ~ .mic').classList.contains('on'));
  await p.evaluate(() => window.__habla(['segunda parte'])); await p.click('#f_detalle ~ .mic'); await p.waitForTimeout(50);
  R.textoReanudado = (await p.inputValue('#f_detalle')) === 'primera parte segunda parte';
  // Error desconocido: se avisa y no reintenta
  await p.click('#f_detalle ~ .mic'); await p.evaluate(() => { const r = window.__rec; r.onerror({ error: 'language-not-supported' }); r.onend(); }); await p.waitForTimeout(100);
  R.errorVisible = await p.evaluate(() => /language-not-supported/.test(document.querySelector('#avisos').textContent) && !Dictado.rec && !document.querySelector('#f_detalle ~ .mic').classList.contains('on'));
  // 3. Se inserta donde está el cursor, sin borrar lo escrito
  await p.fill('#f_titulo', 'Inicio fin'); await p.evaluate(() => { const t = document.querySelector('#f_titulo'); t.focus(); t.setSelectionRange(6, 6); });
  await p.click('#f_titulo ~ .mic'); await p.evaluate(() => window.__habla(['medio'])); await p.click('#f_titulo ~ .mic');
  R.enCursor = (await p.inputValue('#f_titulo')) === 'Inicio medio fin';
  // 4. Lo dictado se guarda como si se tecleara (pantalla Notas)
  await p.evaluate(() => Modal.cerrar()); await p.evaluate(() => Notas.nueva()); await p.waitForSelector('.nt textarea');
  await p.click('.nt .dict.area .mic'); await p.evaluate(() => window.__habla(['idea para el proyecto'])); await p.click('.nt .dict.area .mic'); await p.waitForTimeout(100);
  R.notaGuardada = await p.evaluate(() => (Notas.actual() || {}).texto === 'idea para el proyecto');
  R.editorLleno = await p.evaluate(() => document.querySelector('.nt textarea').getBoundingClientRect().height > 200);
  R.unMicPorNota = await p.evaluate(() => document.querySelectorAll('.nt .mic').length === 1 && !document.querySelector('.nt input.tit').closest('.dict'));
  // 5. Texto con HTML: entra como texto, no se ejecuta
  await p.click('.nt .dict.area .mic'); await p.evaluate(() => { window.__x = 0; window.__habla(['<img src=x onerror=window.__x=1>']); }); await p.click('.nt .dict.area .mic'); await p.waitForTimeout(200);
  R.htmlComoTexto = await p.evaluate(() => window.__x === 0 && !document.querySelector('#pral img[src="x"]') && /<img src=x/.test(Notas.actual().texto));
  // 6. Desactivar en Ajustes → Seguridad
  await p.evaluate(() => { UI.aj.tab = 'seguridad'; location.hash = '#/ajustes'; App.ruta(); }); R.ajustes = await p.evaluate(() => /Activado en este equipo/.test(document.querySelector('#pral').textContent));
  await p.click('.blq:has-text("Dictado por voz") >> text=Desactivar'); await p.evaluate(() => Act.nueva()); R.desactivado = await p.evaluate(() => !document.querySelector('#modal .mic') && Dictado.rechazado());
  // 7. Navegador sin reconocimiento de voz: no aparece el micrófono y Ajustes lo explica
  const c2 = await b.newContext(); await c2.addInitScript(() => { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; window.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined; });
  const p2 = await c2.newPage(); await p2.goto(APP); await p2.waitForSelector('.cab');
  R.sinSoporte = await p2.evaluate(() => { Act.nueva(); const sin = !document.querySelector('.mic'); Modal.cerrar(); UI.aj.tab = 'seguridad'; location.hash = '#/ajustes'; App.ruta(); return sin && /Windows \+ H/.test(document.querySelector('#pral').textContent); });
  R.externas = ext; R.errores = errs;
  R.TODO_OK = R.micEnFormulario && R.sinMicEnNumeros && R.pidePermiso && R.escucha && R.formularioSigue && R.textoOk && R.reanuda && R.textoReanudado && R.errorVisible && R.enCursor && R.notaGuardada && R.editorLleno && R.unMicPorNota && R.htmlComoTexto && R.ajustes && R.desactivado && R.sinSoporte && !ext.length && !errs.length;
  console.log(JSON.stringify(R, null, 1)); console.log(R.TODO_OK ? '\nRESULTADO: CORRECTO' : '\nRESULTADO: CON FALLAS'); await b.close(); process.exit(R.TODO_OK ? 0 : 1);
})();
