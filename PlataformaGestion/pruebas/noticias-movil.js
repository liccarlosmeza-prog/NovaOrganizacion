// Prueba: pasar entre noticias sin desplazarse (teléfono y computadora).
// Uso:  node pruebas/noticias-movil.js
const { chromium, devices } = require('playwright'); const path = require('path');
const APP = 'file://' + path.resolve(__dirname, '..', 'PlataformaGestion.html');
const cargar = () => { for (let i = 1; i <= 5; i++) S.noticias.push({ id: uid(), archivo: '', sha: '', recibida: ahoraTxt(), ...Noticias.validar({ formato: 'nova-noticia', titulo: 'Noticia ' + i, tema: 'Seguridad', resumen: 'Resumen largo '.repeat(80), puntos: ['uno', 'dos'], fecha: `2026-11-30T0${9 - i}:00:00` }) }); guardar(); location.hash = '#/noticias'; App.ruta(); };
(async () => {
  const b = await chromium.launch(), R = {}, errs = [];
  // --- Teléfono ---
  const m = await (await b.newContext({ ...devices['iPhone 13'] })).newPage(); m.on('pageerror', e => errs.push(e.message));
  await m.goto(APP); await m.waitForSelector('.cab'); await m.evaluate(cargar); await m.waitForSelector('.nw2 .it');
  R.listaSola = await m.evaluate(() => getComputedStyle(document.querySelector('.nw2 .der')).display === 'none' && document.querySelectorAll('.nw2 .it').length === 5);
  await m.tap('.nw2 .it >> text=Noticia 1'); await m.waitForTimeout(150);
  const barra = () => m.evaluate(() => { const n = document.querySelector('.navn'), r = n.getBoundingClientRect(); return { visible: getComputedStyle(n).position === 'fixed' && r.bottom <= innerHeight + 1 && r.top > innerHeight / 2, texto: n.textContent.replace(/\s+/g, ' ').trim(), titulo: document.querySelector('.nw2 h2').textContent, listaOculta: getComputedStyle(document.querySelector('.nw2 .izq')).display === 'none' }; });
  R.lectura1 = await barra();
  await m.tap('.navn >> text=Siguiente'); await m.waitForTimeout(150); R.lectura2 = await barra();
  // Deslizar el dedo a la izquierda = siguiente; a la derecha = anterior
  const desliza = (x0, x1) => m.evaluate(([a, z]) => { const el = document.querySelector('.nw2 .der h2'), t = (x) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 });
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [t(a)], changedTouches: [t(a)] })); el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [t(z)] })); }, [x0, x1]);
  await desliza(300, 100); await m.waitForTimeout(150); R.deslizaSiguiente = (await barra()).titulo;
  await desliza(100, 300); await m.waitForTimeout(150); R.deslizaAnterior = (await barra()).titulo;
  R.leidas = await m.evaluate(() => S.noticias.filter(n => n.leida).length);
  await m.tap('.navn >> text=Lista'); await m.waitForTimeout(100);
  R.vuelveLista = await m.evaluate(() => getComputedStyle(document.querySelector('.nw2 .der')).display === 'none' && getComputedStyle(document.querySelector('.nw2 .izq')).display !== 'none');
  // --- Computadora: barra arriba de la lectura y flechas del teclado ---
  const d = await (await b.newContext({ viewport: { width: 1400, height: 900 } })).newPage(); d.on('pageerror', e => errs.push(e.message));
  await d.goto(APP); await d.waitForSelector('.cab'); await d.evaluate(cargar); await d.click('.nw2 .it >> text=Noticia 1');
  await d.keyboard.press('ArrowRight'); await d.keyboard.press('ArrowRight');
  R.teclado = await d.evaluate(() => document.querySelector('.nw2 h2').textContent + ' | ' + document.querySelector('.navn .d').textContent);
  await d.keyboard.press('ArrowLeft'); R.tecladoAtras = await d.evaluate(() => document.querySelector('.nw2 h2').textContent);
  R.barraEscritorio = await d.evaluate(() => getComputedStyle(document.querySelector('.navn')).position !== 'fixed' && getComputedStyle(document.querySelector('.navn .solo-movil')).display === 'none');
  await d.evaluate(() => { for (let i = 0; i < 6; i++) Noticias.mover(1); }); R.alFinal = await d.evaluate(() => document.querySelector('.navn .btn.pri').disabled && /Ya no hay más/.test(document.querySelector('#avisos').textContent));
  R.errores = errs;
  R.TODO_OK = R.listaSola && R.lectura1.visible && R.lectura1.listaOculta && R.lectura1.titulo === 'Noticia 1' && /1 de 5/.test(R.lectura1.texto) && R.lectura2.titulo === 'Noticia 2' && /2 de 5/.test(R.lectura2.texto)
    && R.deslizaSiguiente === 'Noticia 3' && R.deslizaAnterior === 'Noticia 2' && R.leidas === 3 && R.vuelveLista && R.teclado === 'Noticia 3 | 3 de 5' && R.tecladoAtras === 'Noticia 2' && R.barraEscritorio && R.alFinal && !errs.length;
  console.log(JSON.stringify(R, null, 1)); console.log(R.TODO_OK ? '\nRESULTADO: CORRECTO' : '\nRESULTADO: CON FALLAS'); await b.close(); process.exit(R.TODO_OK ? 0 : 1);
})();
