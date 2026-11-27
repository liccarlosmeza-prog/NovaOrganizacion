// Pasada adversarial automatizada (requiere Node.js y Playwright con Chromium).
// Uso:  node pruebas/ataque.js   → todos los resultados deben quedar vacíos / false.
// Pasada adversarial: cada prueba devuelve true si el ataque FUNCIONÓ (malo)
const { chromium } = require('playwright'); const fs = require('fs');
const HTML = 'file://' + require('path').resolve(__dirname, '..', 'PlataformaGestion.html'); const out = require('os').tmpdir();
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 800 } }); const p = await ctx.newPage();
  const ext = []; p.on('request', r => { if (!/^(file|blob|data):/.test(r.url())) ext.push(r.url()); });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(HTML); await p.waitForSelector('.cab'); const R = {};
  const restaurar = async (estado, imagenes = {}) => { fs.writeFileSync(out + '/malo.json', JSON.stringify({ app: 'PlataformaGestion', v: 1, fecha: 'x', estado, imagenes })); await p.evaluate(() => Datos.elegir('respaldo')); await p.setInputFiles('#archivo', out + '/malo.json'); await p.waitForSelector('#confirma.on'); await p.click('#confirma .btn.peligro'); await p.waitForTimeout(700); };
  const X = "<img src=x onerror=window.__xss=(window.__xss||0)+1>";
  // A1: respaldo con id malicioso en manejadores, y campos numéricos/estilo con inyección de atributos
  await restaurar({
    ajustes: { nombre: X, lema: X, usuario: X, fondoOp: '14" onfocus="window.__attr=1" autofocus x="', metaEscolar: '60"><img src=x onerror=window.__meta=1>', inicio: [{ id: 'actividades', on: true, ancho: '3" onmouseover="window.__ancho=1', filas: 10, dias: 0 }, { id: 'proyectos', on: true, ancho: 3, filas: 5 }, { id: 'cumples', on: true, ancho: 3, filas: 5, dias: 400 }] },
    proyectos: [{ id: "p1');window.__idxss=1;//", nombre: X, ambito: 'Trabajo', estatus: 'pend', descripcion: X, asignadoPor: X, avanceManual: '5%"><img src=x onerror=window.__av=1>' }],
    actividades: [{ id: "a1'+(window.__idxss2=1)+'", titulo: X, proyecto: '', categoria: '', estatus: 'pend', prioridad: '3', limite: new Date().toISOString().slice(0, 10), horas: '<img src=x onerror=window.__horas=1>', checklist: X, detalle: X }],
    cumples: [{ id: 'c1', nombre: X, dia: '<img src=x onerror=window.__dia=1>', mes: 1, relacion: X, nota: X }],
    materias: [{ id: 'm1', nombre: X, color: 'red" onmouseover="window.__color=1', meta: 80 }],
    escolares: [{ id: 'e1', materia: 'm1', titulo: X, tipo: 'Buzón', valor: '5"><img src=x onerror=window.__valor=1>', entrega: new Date().toISOString().slice(0, 10), inicio: new Date().toISOString().slice(0, 10), estatus: 'pendiente"><img src=x onerror=window.__est=1>', calif: null }],
    enlaces: [{ id: 'l1', nombre: X, url: 'javascript:window.__js=1', fav: true, tags: X, desc: X }],
    notas: [{ id: 'n1', titulo: X, texto: X + '</textarea>' + X, proyecto: '', etiquetas: '"><img src=x onerror=window.__tag=1>' }],
    frases: [{ id: 'f1', texto: X, autor: X, img: 'x" onerror="window.__img=1' }],
    estatus: [{ id: 'pend', nombre: X, color: '#000"><img src=x onerror=window.__ecolor=1>' }, { id: 'hecho', nombre: 'Fin', color: '#0a0', final: true }],
    categorias: [{ id: 'k1', nombre: X, color: '#111' }], recordatorios: [{ id: 'r1', texto: X, fecha: '2020-01-01', hora: X }],
    eventos: [{ id: 'v1', titulo: X, fecha: new Date().toISOString().slice(0, 10), horaIni: X, tipo: X, lugar: X }], historial: [{ id: 'h', lista: X, ref: 'a', titulo: X, de: X, a: X, fecha: X }], carpetas: [{ id: 'k', nombre: X, color: X }], grupos: [{ id: 'g', nombre: X, ids: ["x');window.__grupo=1;//"] }], bitacora: [{ id: 'b', proyecto: "p1');window.__idxss=1;//", fecha: '2026-01-01 10:00', tipo: X, texto: X, imgs: ['z" onerror="window.__bimg=1'] }]
  });
  const ir = async v => { await p.evaluate(v => { location.hash = '#/' + v; App.ruta(); }, v); await p.waitForTimeout(250); };
  for (const v of ['inicio', 'proyectos', 'actividades', 'escuela', 'agenda', 'recordatorios', 'notas', 'accesos', 'cumples', 'frases', 'ajustes']) await ir(v);
  for (const t of ['tiempo', 'eval', 'materias', 'lista']) { await p.evaluate(t => { UI.esc.tab = t; App.pintar(); }, t); await p.waitForTimeout(150); }
  for (const t of ['inicio', 'catalogos', 'datos', 'seguridad', 'apariencia']) { await p.evaluate(t => { UI.aj.tab = t; location.hash = '#/ajustes'; App.ruta(); }, t); await p.waitForTimeout(150); }
  await p.evaluate(() => Hist.ver('')); await p.waitForTimeout(150); await p.evaluate(() => Modal.cerrar());
  // clics en elementos con id malicioso
  await ir('actividades'); await p.evaluate(() => { UI.act.f = 'todas'; App.pintar(); }); await p.click('.lista .t').catch(() => {}); await p.waitForTimeout(200); await p.evaluate(() => Modal.cerrar());
  await ir('proyectos'); await p.evaluate(() => { UI.proy.f = 'todos'; App.pintar(); }); await p.click('.lista .t').catch(() => {}); await p.waitForTimeout(300);
  for (const t of ['bitacora', 'notas', 'historial', 'actividades']) { await p.evaluate(t => { UI.proy.tab = t; App.pintar(); }, t).catch(() => {}); await p.waitForTimeout(120); }
  await ir('accesos'); await p.hover('.lista tbody tr').catch(() => {}); await p.click('.fil button').catch(() => {});
  await ir('inicio'); await p.hover('.tab6 section').catch(() => {}); await p.waitForTimeout(200);
  R.A1_respaldo = await p.evaluate(() => Object.fromEntries(Object.keys(window).filter(k => k.startsWith('__')).map(k => [k, window[k]])));
  R.A1_enlaceJS = await p.evaluate(() => [...document.querySelectorAll('a')].some(a => /^javascript:/i.test(a.getAttribute('href') || '')));
  // A1b: papelera manipulada en un respaldo: tipos inventados, claves del prototipo, HTML en títulos, fecha futura, vínculos a campos arbitrarios
  await restaurar({ papelera: [
    { id: 'p1', lista: '__proto__', ms: 1, obj: { id: 'x' } },
    { id: 'p2', lista: 'ajustes', ms: Date.now(), obj: { id: 'x', nombre: 'robo' } },
    { id: 'p3', lista: 'proyectos', ms: Date.now() + 9e12, titulo: X, obj: { id: "q1');window.__pap=1;//", nombre: X, estatus: 'pend', __proto__: { contaminado: true } } },
    { id: 'p4', lista: 'notas', ms: Date.now(), titulo: '<svg onload=window.__pap=2>', obj: { id: 'n9', titulo: X, texto: X }, des: [{ lista: 'actividades', campo: 'innerHTML', ids: ['a'] }, { lista: 'ajustes', campo: 'nombre', ids: ['b'] }], rel: [{ lista: 'constructor', objs: [{ id: 'z' }] }] }
  ] });
  await ir('papelera');
  R.A1b_papelera = await p.evaluate(() => { window.__pap = window.__pap || 0; const n = S.papelera.length, enFuturo = S.papelera.some(e => e.ms > Date.now()), raros = S.papelera.some(e => !Papelera.TIPOS[e.lista] || e.des.length || e.rel.length);
    const nota = S.papelera.find(e => e.lista === 'notas'); if (nota) Papelera.restaurar(nota.id); location.hash = '#/notas'; App.ruta();
    return new Promise(r => setTimeout(() => r({ ejecuto: window.__pap, tiposNoPermitidos: !(n === 2 && S.papelera.concat(nota ? [nota] : []).every(e => ['proyectos', 'notas'].includes(e.lista))), idInseguro: S.papelera.some(e => !/^[A-Za-z0-9_-]{1,64}$/.test(e.obj.id)), fechaFutura: enFuturo, camposRaros: raros, prototipo: ({}).contaminado === true }), 300)); });
  // A2: respaldo con "imagen" que apunta a un servidor externo
  ext.length = 0; await restaurar({ proyectos: [] }, { img1: 'https://example.com/rastreo.png?victima=1' }); R.A2_peticionExterna = ext.slice();
  // A3: enrutador con claves del prototipo
  R.A3_ruta = await p.evaluate(() => { const r = []; for (const h of ['__proto__', 'constructor', 'toString']) { try { location.hash = '#/' + h; App.ruta(); r.push(h + ':' + App.vista); } catch (e) { r.push(h + ':ERROR ' + e.message.slice(0, 40)); } } location.hash = '#/inicio'; App.ruta(); return r; });
  // A4: CSV con fórmulas -> exportación
  R.A4_formulaCSV = await p.evaluate(() => { S.notas.push({ id: uid(), titulo: '=HYPERLINK("http://malo","clic")', texto: '@SUM(1+1)', proyecto: '', etiquetas: '+cmd', creado: '', actualizado: '' }); const t = Datos.tablas().find(x => x.nombre === 'notas.csv'); return csvTexto(t.enc, t.filas).split('\r\n').slice(-2)[0]; });
  // A5: CSV importado con HTML/handlers
  R.A5_csv = await p.evaluate(() => { window.__csv = 0; const x = Datos.leer_proyectos(parseCSV('Nombre,Ambito,Descripcion\n"<img src=x onerror=window.__csv=1>",Trabajo,"<script>window.__csv=2<\/script>"\n')); x.aplicar(); location.hash = '#/proyectos'; App.ruta(); return new Promise(r => setTimeout(() => r(window.__csv), 300)); });
  // A5b: agenda por foto: texto pegado con HTML, fechas inválidas y repetidos
  R.A5b_foto = await p.evaluate(() => { window.__foto = 0; location.hash = '#/agenda'; App.ruta(); Foto.abrir(); document.querySelector('#ftTexto').value = 'Claro, aquí está:\n```csv\nEvento,Fecha,HoraInicio,HoraFin,Tipo,Proyecto,Lugar,Notas\n"<img src=x onerror=window.__foto=1>",20/11/2026,10:00,11:00,"<b>x</b>",,"<svg onload=window.__foto=2>","<script>window.__foto=3<\/script>"\nMala,31/02/2026,10:00,11:00,,,,\nAlRevés,20/11/2026,12:00,11:00,,,,\nDoble,21/11/2026,09:00,10:00,,,,\nDoble,21/11/2026,09:00,10:00,,,,\n```'; Foto.revisar(); const n = Foto._r ? Foto._r.n : -1; Foto.aplicar(); return new Promise(r => setTimeout(() => r({ ejecuto: window.__foto, validos: n, tipo: S.eventos.filter(e => e.origen === 'foto').map(e => e.tipo).join() }), 300)); });
  // A5c: clasificar eventos: título malicioso en la confirmación y en la lista de eventos
  R.A5c_clasificar = await p.evaluate(() => { window.__cl = 0; const P = { id: uid(), nombre: '<img src=x onerror=window.__cl=1>', ambito: 'Trabajo', estatus: idInicial(), prioridad: '3' }; S.proyectos.push(P); const t = '<svg onload=window.__cl=2>'; const a = { id: uid(), titulo: t, fecha: '2026-12-01', horaIni: '', proyecto: '' }, b = { id: uid(), titulo: t, fecha: '2026-12-02', horaIni: '', proyecto: '' }; S.eventos.push(a, b); UI.ag.modo = 'eventos'; UI.ag.per = 'todos'; location.hash = '#/agenda'; App.ruta(); Agenda.clasificar(a.id, P.id); const pregunta = document.querySelector('#confirma').classList.contains('on'); cerrarConfirma(true); location.hash = '#/proyecto/' + P.id; UI.proy.tab = 'sesiones'; App.ruta(); return new Promise(r => setTimeout(() => { UI.ag.modo = 'mes'; r({ ejecuto: window.__cl, pregunta, ambos: a.proyecto === P.id && b.proyecto === P.id }); }, 300)); });
  // A5d: texto reconocido por el lector de fotos que intenta romper los campos del borrador o colarse al guardar
  R.A5d_lector = await p.evaluate(() => { window.__ocrb = 0; Modal.cerrar(); Foto.borrador([{ titulo: '" autofocus onfocus="window.__ocrb=1" x="', fecha: '2026-12-03', horaIni: '10:00', horaFin: '11:00', lugar: '</textarea><img src=x onerror=window.__ocrb=2>', nota: "'><svg onload=window.__ocrb=3>" }, { titulo: 'Fecha mala', fecha: '2026-02-31', horaIni: '25:00', horaFin: '', lugar: '', nota: '' }], 'prueba'); Foto.aplicar(); return new Promise(r => setTimeout(() => { location.hash = '#/agenda'; UI.ag.modo = 'eventos'; App.ruta(); setTimeout(() => { UI.ag.modo = 'mes'; r({ ejecuto: window.__ocrb, fechaMala: S.eventos.some(e => e.titulo === 'Fecha mala') }); }, 250); }, 250)); });
  // A5e: diccionario de correcciones malicioso: expresiones regulares catastróficas y HTML
  R.A5e_correcciones = await p.evaluate(() => { window.__cor = 0; S.correcciones.push({ id: uid(), mal: '(a+)+$', bien: '<img src=x onerror=window.__cor=1>', usos: 0 }, { id: uid(), mal: '<b>x</b>', bien: '"><svg onload=window.__cor=2>', usos: 0 }, { id: uid(), mal: '.*', bien: 'TODO', usos: 0 });
    const t0 = performance.now(); const r = Correcciones.aplicar('a'.repeat(5000) + '! texto normal .* <b>x</b> (a+)+$ fin'); const ms = performance.now() - t0;
    const n = { id: uid(), titulo: r.slice(-80), texto: r.slice(-200), ocr: 'x', proyecto: '', etiquetas: '', fijada: false, creado: '', actualizado: '' }; S.notas.push(n); UI.notas.f = 'todas'; UI.notas.id = n.id; location.hash = '#/notas'; App.ruta(); UI.aj.tab = 'lector'; location.hash = '#/ajustes'; App.ruta();
    return new Promise(res => setTimeout(() => res({ ejecuto: window.__cor, lento: ms > 200, comodinComoRegex: !r.includes('texto normal') }), 300)); });
  // A5f: cronograma PDF con textos maliciosos (nombre, unidad, clave, ciclo y aviso) en el borrador y al guardar
  R.A5f_cronograma = await p.evaluate(() => { window.__cr = 0; Modal.cerrar(); const x = '" autofocus onfocus="window.__cr=1" x="', y = '<img src=x onerror=window.__cr=2>';
    CronoUI._d = [{ archivo: y + '.pdf', clave: x, ciclo: y, avisos: [y], filas: [{ titulo: x + y, tipo: '<b>Foro</b>', valor: '5" onmouseover="window.__cr=3', unidad: y, inicio: '2026-12-01', entrega: '2026-12-03', hora: '"><svg onload=window.__cr=4>', nota: y, incluir: true },
      { titulo: 'Fecha falsa', tipo: 'Foro', valor: 5, unidad: '', inicio: '2026-12-09', entrega: '2026-12-02', hora: '', nota: '', incluir: true }] }];
    CronoUI.borrador(); const enBorrador = document.querySelectorAll('#modal img, #modal [onfocus], #modal [onmouseover], #modal [onload], #modal [onerror]').length; document.getElementById('cr_nom_0').value = y; CronoUI.aplicar();
    const e = S.escolares.find(z => z.titulo === x + y), m = e && por('materias', e.materia); UI.esc.tab = 'lista'; location.hash = '#/escuela'; App.ruta();
    return new Promise(res => setTimeout(() => res({ ejecuto: window.__cr, imgEnBorrador: enBorrador, tipoValido: !!e && TIPOS_ESC.includes(e.tipo), sinHora: !!e && !('hora' in e), inicioMayorAEntregaGuardado: S.escolares.some(z => z.titulo === 'Fecha falsa'), materiaTexto: !!m && m.nombre === y, imgEnLista: document.querySelectorAll('#pral img[src="x"]').length }), 300)); });
  // A5g: renombrar materia con HTML y marcar estado desde la línea de tiempo
  R.A5g_materiaYCalendario = await p.evaluate(() => { window.__mg = 0; const m = S.materias.find(x => x.clave); Esc.renombrar(m.id, '"><img src=x onerror=window.__mg=1>'); UI.esc.tab = 'materias'; App.pintar(); const enMaterias = document.querySelectorAll('#pral img[src="x"]').length;
    UI.esc.tab = 'tiempo'; UI.esc.rango = 'todo'; UI.esc.tst = '"><img src=x onerror=window.__mg=2>'; App.pintar(); const e = S.escolares.find(x => x.materia === m.id); Esc.marcar(e.id); location.hash = '#/inicio'; App.ruta();
    return new Promise(res => setTimeout(() => { const r = { ejecuto: window.__mg, imgs: enMaterias + document.querySelectorAll('#pral img[src="x"], #modal img[src="x"]').length }; Modal.cerrar(); UI.esc.tst = ''; UI.esc.tab = 'lista'; res(r); }, 300)); });
  // A8: noticia manipulada (como si Claude o un tercero escribiera en nova-datos) y respaldo con rutas de borrado alteradas
  R.A8_noticias = await p.evaluate(() => { window.__nt = 0; Modal.cerrar(); const x = '<img src=x onerror=window.__nt=1>', y = '"><svg onload=window.__nt=2>';
    const n = Noticias.validar({ formato: 'nova-noticia', titulo: x + ' titular', tema: y, tipo: '<b>x</b>', relevancia: 'alta" onmouseover="window.__nt=3', resumen: x + '\n' + y, puntos: [x, y, { a: 1 }],
      fuentes: [{ medio: x, titulo: y, url: 'javascript:window.__nt=4' }, { medio: 'd', url: 'data:text/html,<script>window.__nt=5<\/script>' }, { medio: 'h', url: 'http://inseguro.example/x' }, { medio: 'ok', url: 'https://example.com/ok' }],
      etiquetas: [x, y], consulta: y, fecha: '"><img src=x onerror=window.__nt=6>', __proto__: { contaminado: 1 } });
    S.noticias.push({ id: uid(), archivo: '', sha: '', recibida: ahoraTxt(), ...n });
    const malos = sanear({ noticias: [{ id: 'a', titulo: 't', archivo: '../datos.json', sha: 'zz' }], porBorrar: [{ archivo: 'datos.json', sha: 'a'.repeat(40) }, { archivo: 'noticias/../datos.json', sha: 'a'.repeat(40) }, { archivo: 'img/abc', sha: 'b'.repeat(40) }] });
    UI.not.f = 'todas'; UI.not.id = S.noticias[S.noticias.length - 1].id; location.hash = '#/noticias'; App.ruta(); const enLectura = document.querySelectorAll('#pral img[src="x"], #pral svg[onload]').length;
    const hrefs = [...document.querySelectorAll('.nw2 .fu a')].map(a => a.getAttribute('href'));
    location.hash = '#/inicio'; App.ruta();
    return new Promise(res => setTimeout(() => res({ ejecuto: window.__nt, imgs: enLectura + document.querySelectorAll('#pral img[src="x"], #pral svg[onload]').length, hrefs: hrefs.join(' '), sinHttpNiJs: hrefs.every(h => /^https:\/\//.test(h)),
      relevanciaValida: ['alta', 'media', 'baja'].includes(n.relevancia), tipoValido: n.tipo === 'noticia', prototipo: ({}).contaminado === 1, rutaMala: malos.noticias[0].archivo, borradosPermitidos: malos.porBorrar.length }), 300)); });
  // A9: ámbito manipulado en el filtro global y en un registro (respaldo o sincronización alterados)
  R.A9_ambito = await p.evaluate(() => { window.__am = 0; Modal.cerrar(); S.ajustes.inicioFiltro.amb = "');window.__am=1;('"; S.notas.push({ id: uid(), titulo: 'n', texto: '', proyecto: '', ambito: '<img src=x onerror=window.__am=2>', creado: '', actualizado: '' });
    const sano = sanear(JSON.parse(JSON.stringify(S))).notas.pop().ambito;
    for (const v of ['inicio', 'agenda', 'actividades', 'notas', 'noticias']) { location.hash = '#/' + v; App.ruta(); }
    document.querySelectorAll('.fil.amb button').forEach(b => b.click()); S.notas.pop(); S.ajustes.inicioFiltro.amb = '';
    return new Promise(res => setTimeout(() => res({ ejecuto: window.__am, filtroInvalidoIgnorado: Amb.f() === '', ambitoSaneado: sano === '', imgs: document.querySelectorAll('#pral img[src="x"]').length }), 300)); });
  // A10: nota con HTML vista expandida dentro de su proyecto
  R.A10_notaProyecto = await p.evaluate(() => { window.__np = 0; Modal.cerrar(); const pr = S.proyectos[0], n = { id: uid(), titulo: '<img src=x onerror=window.__np=1>', texto: '"><svg onload=window.__np=2>\n<script>window.__np=3<\/script>', proyecto: pr.id, creado: '', actualizado: '' };
    S.notas.push(n); UI.proy.tab = 'notas'; UI.proy.abiertas = new Set([n.id]); App.ir('proyecto', pr.id); App.ruta();
    return new Promise(res => setTimeout(() => { const r = { ejecuto: window.__np, imgs: document.querySelectorAll('#pral img[src="x"], #pral svg[onload], #pral .ntxt script').length, textoVisible: /svg onload/.test((document.querySelector('.ntxt') || {}).textContent || '') }; S.notas.pop(); res(r); }, 300)); });
  // A6: nova_ui manipulado
  R.A6_ui = await p.evaluate(() => { localStorage.setItem('nova_ui', JSON.stringify({ acc: { sel: { a: 1 }, f: 5 }, ag: { ver: 'x' }, act: { f: "x';window.__ui=1;'" }, __proto__: { x: 1 } })); return true; });
  await p.reload(); await p.waitForTimeout(800); R.A6_tras = await p.evaluate(() => ({ cab: !!document.querySelector('.cab'), ui: window.__ui, selEsSet: UI.acc.sel instanceof Set })); 
  await ir('accesos'); await ir('agenda'); await ir('actividades'); R.A6_errores = errs.slice(-3);
  // A7: CSP y contexto
  R.A7 = await p.evaluate(() => ({ csp: !!document.querySelector('meta[http-equiv="Content-Security-Policy"]'), marco: window.top === window.self }));
  R.externas = ext; console.log(JSON.stringify(R, null, 1)); await b.close();
})().catch(e => { console.error('FALLO', e); process.exit(1); });
