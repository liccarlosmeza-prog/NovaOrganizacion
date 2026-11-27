// Prueba: notas dentro de un proyecto se expanden y contraen (una o todas) y el texto largo se desplaza.
// Uso:  node pruebas/notas-proyecto.js
const { chromium } = require('playwright'); const path = require('path');
const APP = 'file://' + path.resolve(__dirname, '..', 'PlataformaGestion.html');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1300, height: 850 } })).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.goto(APP); await p.waitForSelector('.cab');
  const pid = await p.evaluate(() => { const pr = { id: uid(), nombre: 'Proyecto con notas', ambito: 'Trabajo', estatus: idInicial(), prioridad: '3' }; S.proyectos.push(pr);
    S.notas.push({ id: uid(), titulo: 'Nota corta', texto: 'Una línea', proyecto: pr.id, creado: ahoraTxt(), actualizado: ahoraTxt() },
      { id: uid(), titulo: 'Nota larga', texto: Array.from({ length: 80 }, (_, i) => 'Renglón ' + (i + 1)).join('\n'), proyecto: pr.id, creado: ahoraTxt(), actualizado: ahoraTxt() }); guardar(); UI.proy.tab = 'notas'; return pr.id; });
  await p.evaluate(id => App.ir('proyecto', id), pid); await p.waitForSelector('.nproy');
  const R = {};
  R.inicial = await p.evaluate(() => document.querySelectorAll('.nproy .ntxt').length === 0);
  await p.click('.nproy li >> text=Nota larga'); 
  R.expandeUna = await p.evaluate(() => { const t = document.querySelectorAll('.nproy .ntxt'); return t.length === 1 && /Renglón 80/.test(t[0].textContent); });
  R.desplaza = await p.evaluate(() => { const t = document.querySelector('.nproy .ntxt'); return t.scrollHeight > t.clientHeight && getComputedStyle(t).overflowY === 'auto'; });
  await p.click('text=Expandir todas'); R.expandeTodas = await p.evaluate(() => document.querySelectorAll('.nproy .ntxt').length === 2 && /Una línea/.test(document.body.textContent));
  await p.click('text=Contraer todas'); R.contraeTodas = await p.evaluate(() => document.querySelectorAll('.nproy .ntxt').length === 0);
  await p.click('.nproy li >> text=Nota corta'); await p.click('.nproy li >> text=Nota corta'); R.contraeUna = await p.evaluate(() => document.querySelectorAll('.nproy .ntxt').length === 0);
  await p.click('.nproy li:has-text("Nota corta") >> text=Abrir'); await p.waitForTimeout(200); R.abreEnNotas = await p.evaluate(() => App.vista === 'notas' && (Notas.actual() || {}).titulo === 'Nota corta');
  R.errores = errs; R.TODO_OK = Object.entries(R).every(([k, v]) => k === 'errores' ? !v.length : v === true);
  console.log(JSON.stringify(R, null, 1)); console.log(R.TODO_OK ? '\nRESULTADO: CORRECTO' : '\nRESULTADO: CON FALLAS'); await b.close(); process.exit(R.TODO_OK ? 0 : 1);
})();
