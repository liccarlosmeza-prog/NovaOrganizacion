// Prueba de la FUSIÓN de la sincronización: dos equipos editan sin conexión y al sincronizar no se pierde nada.
// GitHub SIMULADO (no usa la red).   Uso:  node pruebas/fusion.js
const { chromium } = require('playwright'); const crypto = require('crypto'); const path = require('path');
const HTML = 'file://' + path.resolve(__dirname, '..', 'PlataformaGestion.html');
const TOKEN = 'github_pat_' + 'M3z4c5l6a7F8u9s0i1o2n3a4', PASS = 'frase-larga-de-prueba';
const sha = t => crypto.createHash('sha1').update(String(t) + Math.random()).digest('hex');
const G = { blobs: {}, trees: {}, commits: {}, ref: '' };
(() => { const b = sha('r'); G.blobs[b] = '# nova-datos'; const t = sha('t'); G.trees[t] = [{ path: 'README.md', mode: '100644', type: 'blob', sha: b, size: 12 }]; const c = sha('c'); G.commits[c] = { tree: t, parents: [] }; G.ref = c; })();
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS' };
async function api(route) {
  const rq = route.request(), u = new URL(rq.url()), m = rq.method();
  const ok = (o, s = 200) => route.fulfill({ status: s, headers: { ...CORS, 'Content-Type': 'application/json' }, body: JSON.stringify(o) });
  if (m === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
  if (u.host !== 'api.github.com') return route.abort();
  if (rq.headers()['authorization'] !== 'Bearer ' + TOKEN) return ok({ message: 'Bad credentials' }, 401);
  const r = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, ''), cuerpo = rq.postData() ? JSON.parse(rq.postData()) : null; let x;
  if (m === 'GET' && r === '') return ok({ private: true, default_branch: 'main' });
  if (m === 'GET' && r === '/git/ref/heads/main') return ok({ object: { sha: G.ref } });
  if (m === 'GET' && (x = r.match(/^\/git\/commits\/(\w+)$/))) return ok({ tree: { sha: G.commits[x[1]].tree } });
  if (m === 'GET' && (x = r.match(/^\/git\/trees\/(\w+)$/))) return ok({ tree: G.trees[x[1]] });
  if (m === 'GET' && (x = r.match(/^\/git\/blobs\/(\w+)$/))) { const c = G.blobs[x[1]]; return ok({ encoding: 'base64', size: Buffer.byteLength(c), content: Buffer.from(c, 'utf8').toString('base64') }); }
  if (m === 'POST' && r === '/git/blobs') { const s = sha(cuerpo.content); G.blobs[s] = cuerpo.content; return ok({ sha: s }, 201); }
  if (m === 'POST' && r === '/git/trees') { const s = sha('t'); G.trees[s] = cuerpo.tree.map(e => ({ ...e, size: Buffer.byteLength(G.blobs[e.sha] || '') })); return ok({ sha: s }, 201); }
  if (m === 'POST' && r === '/git/commits') { const s = sha('c'); G.commits[s] = { tree: cuerpo.tree, parents: cuerpo.parents }; return ok({ sha: s }, 201); }
  if (m === 'PATCH' && r === '/git/refs/heads/main') { G.ref = cuerpo.sha; return ok({ object: { sha: G.ref } }); }
  return ok({ message: 'Not Found' }, 404);
}
(async () => {
  const b = await chromium.launch(), R = {}, errs = [];
  const equipo = async () => { const c = await b.newContext({ viewport: { width: 1300, height: 850 } }); await c.route(u => !/^(file|blob|data):/.test(String(u)), api);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: new Date(2026, 10, 26, 9, 0) }); await p.goto(HTML); await p.waitForSelector('.cab'); return { c, p }; };
  const conectar = async p => { await p.evaluate(() => { UI.aj.tab = 'sync'; location.hash = '#/ajustes'; App.ruta(); }); await p.fill('#syRepo', 'yo/nova-datos'); await p.fill('#syToken', TOKEN); await p.fill('#syPass', PASS); await p.fill('#syPass2', PASS); await p.click('text=Conectar'); await p.waitForFunction(() => !Sync._ocupado && Sync.activo(), null, { timeout: 30000 }); await p.waitForTimeout(300); };
  const sync = p => p.evaluate(async () => { await Sync.sincronizar(); return Sync.estado; });
  // 1. Computadora (A) con datos y tableta (B) conectada: ambos parten de lo mismo
  const { p: A } = await equipo(); await A.evaluate(() => Datos.demo()); await A.click('#confirma .btn.peligro'); await A.waitForFunction(() => S.frases.length >= 3);
  await conectar(A); const { c: cB, p: B } = await equipo(); await conectar(B);
  const ids = await A.evaluate(() => ({ proy: S.proyectos[0].id, proy2: S.proyectos[1].id, act: S.actividades[0].id, act2: S.actividades[1].id, nota: S.notas[0].id, nota2: S.notas[1].id }));
  // 2. La tableta se queda SIN internet y ahí capturas proyectos, notas y actividades, editas uno y eliminas otro
  await cB.setOffline(true);
  await B.evaluate(i => {
    poner('proyectos', { id: uid(), nombre: 'Proyecto capturado en la tableta', ambito: 'Trabajo', estatus: idInicial(), prioridad: '3' });
    poner('notas', { id: uid(), titulo: 'Nota capturada en la tableta', texto: 'texto importante', proyecto: '', creado: ahoraTxt(), actualizado: ahoraTxt() });
    poner('actividades', { id: uid(), titulo: 'Actividad capturada en la tableta', proyecto: '', categoria: '', estatus: idInicial(), prioridad: '3', limite: hoyISO() });
    por('actividades', i.act).titulo = 'Título cambiado en la tableta'; guardar();
    quitar('notas', i.nota2);                                    // eliminada en la tableta (a la papelera)
  }, ids);
  // 3. Mientras tanto, en la computadora: otra captura, cambia OTRO campo de la misma actividad, elimina un proyecto y edita una nota
  await A.evaluate(async i => {
    poner('notas', { id: uid(), titulo: 'Nota capturada en la computadora', texto: '', proyecto: '', creado: ahoraTxt(), actualizado: ahoraTxt() });
    por('actividades', i.act).prioridad = '1';                    // otro campo de la misma actividad
    por('notas', i.nota).texto = 'editada en la computadora';
    Papelera.mover('proyectos', i.proy2); guardar();
    await new Promise(r => setTimeout(r, 400)); await Sync.sincronizar();
  }, ids);
  // 4. La tableta recupera internet y sincroniza: debe COMBINAR, no reemplazar
  await cB.setOffline(false); R.estadoB = await sync(B);
  const ver = p => p.evaluate(i => ({
    proyTableta: S.proyectos.some(x => x.nombre === 'Proyecto capturado en la tableta'), notaTableta: S.notas.some(x => x.titulo === 'Nota capturada en la tableta' && x.texto === 'texto importante'),
    actTableta: S.actividades.some(x => x.titulo === 'Actividad capturada en la tableta'), notaCompu: S.notas.some(x => x.titulo === 'Nota capturada en la computadora'),
    actCombinada: (a => a && a.titulo === 'Título cambiado en la tableta' && a.prioridad === '1')(por('actividades', i.act)),
    notaEditada: (por('notas', i.nota) || {}).texto === 'editada en la computadora',
    notaEliminadaTableta: !por('notas', i.nota2) && S.papelera.some(e => e.obj.id === i.nota2), proyEliminadoCompu: !por('proyectos', i.proy2) && S.papelera.some(e => e.obj.id === i.proy2),
    intacto: !!por('proyectos', i.proy) && !!por('actividades', i.act2) }), ids);
  R.B = await ver(B);
  // 5. La computadora sincroniza y queda con lo mismo
  R.estadoA = await sync(A); R.A = await ver(A);
  R.mismosDatos = await A.evaluate(() => JSON.stringify(['proyectos', 'actividades', 'notas'].map(k => S[k].map(x => x.id).sort()))) === await B.evaluate(() => JSON.stringify(['proyectos', 'actividades', 'notas'].map(k => S[k].map(x => x.id).sort())));
  // 6. Restaurar en un equipo devuelve el registro en el otro
  await B.evaluate(async i => { Papelera.restaurar(S.papelera.find(e => e.obj.id === i.nota2).id); await new Promise(r => setTimeout(r, 400)); await Sync.sincronizar(); }, ids);
  await sync(A); R.restaurada = await A.evaluate(i => !!por('notas', i.nota2) && !S.papelera.some(e => e.obj.id === i.nota2), ids);
  // 7. Lo eliminado en un equipo sin tocar en el otro desaparece del otro
  await A.evaluate(async i => { quitar('actividades', i.act2); await new Promise(r => setTimeout(r, 400)); await Sync.sincronizar(); }, ids);
  await sync(B); R.eliminadaPropaga = await B.evaluate(i => !por('actividades', i.act2), ids);
  // 8. Motor de fusión: casos directos
  R.motor = await A.evaluate(() => {
    const B0 = { notas: [{ id: 'a', t: 1, x: 1 }, { id: 'b', t: 1 }, { id: 'c', t: 1 }], ajustes: { fondoImg: 'f1', usuario: 'yo' }, papelera: [] };
    const L = { notas: [{ id: 'a', t: 2, x: 1 }, { id: 'c', t: 1 }, { id: 'n1', t: 1 }], ajustes: { fondoImg: 'f1', usuario: 'Carlos' }, papelera: [] };          // a.t cambió, b eliminada, n1 nueva
    const Rm = { notas: [{ id: 'a', t: 1, x: 9 }, { id: 'b', t: 1 }, { id: 'c', t: 5 }, { id: 'n2', t: 1 }], ajustes: { fondoImg: 'f2', usuario: 'yo' }, papelera: [{ id: 'p', lista: 'notas', obj: { id: 'n2' } }] };   // a.x cambió, c cambió, n2 nueva pero en papelera
    const u = Mezcla.unir(L, Rm, B0).estado, nota = id => u.notas.find(x => x.id === id);
    const sinBase = Mezcla.unir({ notas: [{ id: 'a', t: 2 }] }, { notas: [{ id: 'a', t: 3 }, { id: 'z', t: 1 }] }, null).estado;
    return { camposDeAmbos: nota('a').t === 2 && nota('a').x === 9, eliminadaAqui: !nota('b'), cambioRemoto: nota('c').t === 5, nuevaAqui: !!nota('n1'), papeleraGana: !nota('n2'),
      ajustesPorCampo: u.ajustes.fondoImg === 'f2' && u.ajustes.usuario === 'Carlos', sinBaseUne: sinBase.notas.length === 2 && sinBase.notas[0].t === 2,
      prototipo: (Mezcla.unir(JSON.parse('{"__proto__":{"x":1}}'), {}, null), ({}).x === undefined) };
  });
  R.errores = errs;
  const todo = o => Object.values(o).every(v => v === true);
  R.TODO_OK = R.estadoB === 'aldia' && R.estadoA === 'aldia' && todo(R.B) && todo(R.A) && R.mismosDatos && R.restaurada && R.eliminadaPropaga && todo(R.motor) && !errs.length;
  console.log(JSON.stringify(R, null, 1)); console.log(R.TODO_OK ? '\nRESULTADO: CORRECTO' : '\nRESULTADO: CON FALLAS'); await b.close(); process.exit(R.TODO_OK ? 0 : 1);
})();
