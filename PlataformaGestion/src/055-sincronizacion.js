'use strict';
/* ==========================================================================
   SINCRONIZACIÓN CON UN REPOSITORIO PRIVADO DE GITHUB
   --------------------------------------------------------------------------
   - Única conexión externa de la plataforma: https://api.github.com
   - Los datos y las imágenes se CIFRAN en el navegador (AES-GCM) con una clave derivada
     de la contraseña de sincronización; GitHub sólo recibe contenido ilegible.
   - El token y la clave se guardan sólo en este navegador (IndexedDB, registro "sync");
     nunca entran al estado S, a los respaldos ni a las exportaciones.
   - Cada sincronización reemplaza el contenido del repositorio por una sola versión
     (un commit sin historial), para que el repositorio no crezca sin límite. Los demás
     archivos que existan en el repositorio se conservan.
   ========================================================================== */
/* ==========================================================================
   FUSIÓN POR REGISTRO (tres vías)
   L = este equipo · R = GitHub · B = última versión que ambos compartieron (se guarda en este equipo).
   - Igual en ambos: se queda. Nuevo en cualquiera: aparece. Cambiado en un solo lado: se toma ese cambio.
   - Cambiado en ambos: se combina campo por campo; si es el mismo campo, gana este equipo.
   - Eliminado en un lado y sin cambios en el otro: se elimina. Eliminado en uno y editado en el otro: se conserva.
   - Todo lo que está en la papelera (de cualquiera de los dos) queda eliminado de su lista.
   Sin B (primera fusión) se unen ambos lados sin perder nada.
   ========================================================================== */
const Mezcla = {
  _c(v) { return JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, y) => (o[y] = x[y], o), {}) : x); },
  igual(a, b) { return this._c(a) === this._c(b); },
  /** Objeto campo por campo. */
  campos(l, r, b, n) {
    const out = {}, ks = new Set([...Object.keys(l || {}), ...Object.keys(r || {})]);
    for (const k of ks) {
      if (['__proto__', 'constructor', 'prototype'].includes(k)) continue;
      const lv = l ? l[k] : undefined, rv = r ? r[k] : undefined;
      if (this.igual(lv, rv)) { if (lv !== undefined) out[k] = lv; continue; }
      if (lv === undefined && (!b || b[k] === undefined)) { out[k] = rv; continue; }       // campo nuevo en GitHub
      if (b && this.igual(lv, b[k])) { if (rv !== undefined) out[k] = rv; if (n) n.remotos++; }   // sólo cambió en GitHub
      else if (lv !== undefined) out[k] = lv;                                               // cambió aquí (o en ambos: gana este equipo)
    }
    return out;
  },
  /** Lista de registros con id. */
  lista(L, R, B, n) {
    const mapa = a => new Map((Array.isArray(a) ? a : []).filter(x => x && typeof x === 'object' && x.id).map(x => [x.id, x]));
    const ml = mapa(L), mr = mapa(R), mb = B ? mapa(B) : null, out = [];
    for (const x of (Array.isArray(L) ? L : [])) {
      if (!x || !x.id) { out.push(x); continue; }
      const r = mr.get(x.id), b = mb && mb.get(x.id);
      if (r) { if (this.igual(x, r)) out.push(x); else { out.push(this.campos(x, r, b, n)); if (n) n.combinados++; } }
      else if (b && this.igual(x, b)) { if (n) n.eliminados++; }         // se eliminó en otro equipo y aquí no se tocó
      else out.push(x);                                                    // nuevo aquí, o editado aquí: se conserva
    }
    for (const r of (Array.isArray(R) ? R : [])) {
      if (!r || !r.id || ml.has(r.id)) continue;
      const b = mb && mb.get(r.id);
      if (b && this.igual(r, b)) continue;                                 // se eliminó aquí y en GitHub no se tocó
      out.push(r); if (n) n.nuevos++;                                      // nuevo en GitHub, o editado allá: se conserva
    }
    return out;
  },
  /** Estado completo. Devuelve { estado, n: { nuevos, eliminados, combinados, remotos } }. */
  unir(L, R, B) {
    const n = { nuevos: 0, eliminados: 0, combinados: 0, remotos: 0 }, out = {};
    for (const k of new Set([...Object.keys(L || {}), ...Object.keys(R || {})])) {
      if (['__proto__', 'constructor', 'prototype'].includes(k)) continue;
      const l = L ? L[k] : undefined, r = R ? R[k] : undefined, b = B ? B[k] : undefined;
      if (Array.isArray(l) || Array.isArray(r)) out[k] = this.lista(l, r, b, n);
      else if (k === 'ajustes') out[k] = this.campos(l, r, b, n);
      else out[k] = this.igual(l, r) ? l : (B && this.igual(l, b) ? r : (l !== undefined ? l : r));
    }
    // Lo que está en la papelera queda eliminado de su lista (también lo que se fue con él)
    for (const e of (Array.isArray(out.papelera) ? out.papelera : [])) {
      const quita = (lista, id) => { if (Array.isArray(out[lista])) out[lista] = out[lista].filter(x => !(x && x.id === id)); };
      if (e && e.obj && e.obj.id && e.lista) quita(e.lista, e.obj.id);
      for (const r of (e && Array.isArray(e.rel) ? e.rel : [])) for (const o of (Array.isArray(r.objs) ? r.objs : [])) if (o && o.id) quita(r.lista, o.id);
    }
    return { estado: out, n };
  }
};

const Sync = {
  API: 'https://api.github.com',
  cfg: null,            // { owner, repo, token, clave, sal, iter, commit, sucio, ultima }
  estado: 'apagado',    // apagado | aldia | pendiente | trabajando | conflicto | error
  detalle: '', _t: null, _tCfg: null, _silencio: false, _ocupado: false, _previo: null,

  activo() { return !!(this.cfg && this.cfg.token && this.cfg.clave); },
  texto() {
    return { apagado: 'Guardado en este equipo', aldia: 'Sincronizado con GitHub', pendiente: 'Cambios por sincronizar', trabajando: 'Sincronizando…', conflicto: 'Conflicto de sincronización', error: 'Error de sincronización' }[this.estado];
  },
  _pinta() { const p = $('.lat .pie'); if (p) { p.classList.toggle('pend', !['apagado', 'aldia'].includes(this.estado)); p.lastChild.textContent = this.texto(); } },
  _pon(estado, detalle = '') { this.estado = estado; this.detalle = detalle; this._pinta(); if (App.vista === 'ajustes' && UI.aj.tab === 'sync' && !$('#modal').classList.contains('on') && !$('#syToken')) App.pintar(); },

  /* ---------- Configuración local ---------- */
  async cargar() {
    if (!DB.idb) return;
    try { this.cfg = (await DB._op('kv', 'readonly', s => s.get('sync'))) || null; } catch (e) { this.cfg = null; }
    if (this.activo()) this.estado = this.cfg.sucio ? 'pendiente' : 'aldia';
  },
  _guardarCfg() { return DB._op('kv', 'readwrite', s => this.cfg ? s.put(this.cfg, 'sync') : s.delete('sync')); },
  /** Última versión compartida con GitHub (para la fusión). Sólo vive en este equipo; nunca se sube. */
  async _base() { try { return (await DB._op('kv', 'readonly', s => s.get('syncBase'))) || null; } catch (e) { return null; } },
  _ponBase(estado) { return DB._op('kv', 'readwrite', s => estado ? s.put(JSON.parse(JSON.stringify(estado)), 'syncBase') : s.delete('syncBase')).catch(() => {}); },

  /* ---------- Llamadas a GitHub ---------- */
  async _gh(metodo, ruta, cuerpo) {
    const c = this.cfg;
    const r = await fetch(`${this.API}/repos/${c.owner}/${c.repo}${ruta}`, {
      method: metodo, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
      headers: { 'Authorization': 'Bearer ' + c.token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    if (!r.ok) {
      const e = new Error({ 401: 'El token no es válido o ya venció.', 403: 'GitHub rechazó la operación: revisa los permisos del token (Contents: lectura y escritura) o espera unos minutos.', 404: 'No se encontró el repositorio, o el token no tiene acceso a él.', 409: 'El repositorio está vacío: créalo con un archivo README.', 422: 'GitHub rechazó los datos enviados.' }[r.status] || `GitHub respondió con el error ${r.status}.`);
      e.status = r.status; throw e;
    }
    return r.json();
  },
  /** Un identificador de Git sólo puede ser hexadecimal: evita que una respuesta alterada desvíe la petición a otra ruta. */
  _sha(v) { if (!/^[0-9a-f]{40,64}$/.test(String(v))) throw new Error('GitHub devolvió un identificador no válido.'); return String(v); },
  /** Lee qué hay en el repositorio: rama, versión (commit), archivo de datos e imágenes. */
  async _remoto() {
    const repo = await this._gh('GET', '');
    if (repo.private !== true) throw new Error('El repositorio es público. Por seguridad, la sincronización sólo funciona con un repositorio privado.');
    const rama = String(repo.default_branch || 'main');
    const ref = await this._gh('GET', `/git/ref/heads/${encodeURIComponent(rama)}`);
    const commit = this._sha(ref && ref.object && ref.object.sha), cm = await this._gh('GET', `/git/commits/${commit}`);
    const arbol = await this._gh('GET', `/git/trees/${this._sha(cm && cm.tree && cm.tree.sha)}?recursive=1`);
    const m = { rama, commit, datos: null, imgs: {}, otros: [], tam: {} };
    for (const e of arbol.tree || []) {
      if (e.type !== 'blob' || typeof e.path !== 'string') continue;
      const sha = this._sha(e.sha); if (Number.isFinite(e.size)) m.tam[e.path] = e.size;   // tamaño informado por GitHub (las noticias se filtran antes de descargarlas)
      if (e.path === 'datos.json') m.datos = sha;
      else if (/^img\/[A-Za-z0-9_-]{1,64}$/.test(e.path)) m.imgs[e.path.slice(4)] = sha;
      else if (!e.path.startsWith('img/')) m.otros.push({ path: e.path, mode: /^100(644|755)$/.test(e.mode) ? e.mode : '100644', type: 'blob', sha });   // otros archivos del repositorio se conservan
    }
    return m;
  },
  async _leerBlob(sha) { const b = await this._gh('GET', `/git/blobs/${this._sha(sha)}`); return JSON.parse(new TextDecoder().decode(deB64(String(b.content).replace(/\s/g, '')))); },
  async _crearBlob(obj) { return (await this._gh('POST', '/git/blobs', { content: JSON.stringify(obj), encoding: 'utf-8' })).sha; },

  /* ---------- Cifrado ---------- */
  async _cifrar(bytes) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.cfg.clave, bytes)) }; },
  async _descifrar(o, clave) {
    try { return await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(o.iv) }, clave || this.cfg.clave, deB64(o.ct)); }
    catch (e) { throw new Error('No se pudo descifrar: la contraseña de sincronización no coincide o el archivo fue alterado.'); }
  },

  /* ---------- Subir (este equipo → GitHub) ---------- */
  /**
   * ¿Cambiaron en GitHub los datos de Nova desde la última sincronización? Se compara el archivo datos.json
   * (no el commit): así los archivos que agrega Claude (noticias/) no se confunden con cambios de otro equipo.
   */
  _cambioDatos(m) { return !!m.datos && (this.cfg.datos ? m.datos !== this.cfg.datos : m.commit !== this.cfg.commit); },
  async subir(forzar) {
    for (let intento = 1; ; intento++) {
      if (await this._subirUna(forzar)) return;
      if (intento >= 3) throw new Error('El repositorio cambió varias veces mientras se sincronizaba; se reintentará en un momento.');
    }
  },
  /** Una subida. Devuelve false si el repositorio cambió (p. ej. llegó una noticia) antes de mover la rama: se rehace. */
  async _subirUna(forzar) {
    const m = await this._remoto();
    if (!forzar && (m.datos || this.cfg.commit) && this._cambioDatos(m)) { const e = new Error('conflicto'); e.conflicto = true; throw e; }
    this.cfg.sucio = false;
    try {
      const subido = JSON.parse(JSON.stringify(S));
      const datos = await this._crearBlob({ app: 'NovaSync', v: 1, sal: this.cfg.sal, iter: this.cfg.iter, fecha: ahoraTxt(), ...(await this._cifrar(new TextEncoder().encode(JSON.stringify(subido)))) });
      const arbol = [...m.otros, { path: 'datos.json', mode: '100644', type: 'blob', sha: datos }];
      for (const [id, blob] of Img.blobs) {     // las imágenes que ya están en GitHub no se vuelven a subir
        if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) continue;
        const sha = m.imgs[id] || await this._crearBlob({ tipo: blob.type, ...(await this._cifrar(await blob.arrayBuffer())) });
        arbol.push({ path: 'img/' + id, mode: '100644', type: 'blob', sha });
      }
      const t = await this._gh('POST', '/git/trees', { tree: arbol });
      const c = await this._gh('POST', '/git/commits', { message: 'Nova Organización: sincronización', tree: t.sha, parents: [] });
      // Justo antes de mover la rama se vuelve a leer: si cambió, se rehace incluyendo lo nuevo (una sola versión, sin historial)
      const ref = await this._gh('GET', `/git/ref/heads/${encodeURIComponent(m.rama)}`);
      if (this._sha(ref && ref.object && ref.object.sha) !== m.commit) { this.cfg.sucio = true; return false; }
      await this._gh('PATCH', `/git/refs/heads/${encodeURIComponent(m.rama)}`, { sha: c.sha, force: true });
      this.cfg.commit = c.sha; this.cfg.datos = datos; this.cfg.auto = false; this.cfg.ultima = ahoraTxt(); await this._ponBase(subido);
      return true;
    } catch (e) { this.cfg.sucio = true; throw e; }
    finally { await this._guardarCfg(); }
  },

  /* ---------- Traer (GitHub → este equipo) ---------- */
  /**
   * Trae lo de GitHub. combinar = true (lo normal): se fusiona registro por registro con lo de este equipo.
   * combinar = false: lo de este equipo se reemplaza (sólo cuando el usuario lo elige expresamente).
   * Devuelve true si después de combinar hay algo de este equipo que todavía falta subir.
   */
  async traer(combinar = false, base = undefined) {
    const m = await this._remoto();
    if (!m.datos) throw new Error('El repositorio todavía no tiene datos de Nova.');
    const f = await this._leerBlob(m.datos);
    if (!f || f.app !== 'NovaSync') throw new Error('El archivo del repositorio no es de Nova Organización.');
    if (f.sal !== this.cfg.sal) throw new Error('La contraseña de sincronización se cambió desde otro equipo. Desconecta y vuelve a conectar este equipo.');
    const estado = JSON.parse(new TextDecoder().decode(await this._descifrar(f)));
    for (const [id, sha] of Object.entries(m.imgs)) {
      if (Img.blobs.has(id)) continue;
      const j = await this._leerBlob(sha);
      if (!/^image\/(png|jpeg|gif|webp|bmp|avif|svg\+xml)$/.test(String(j.tipo))) continue;
      const blob = new Blob([await this._descifrar(j)], { type: j.tipo }); await DB.imgPoner(id, blob); Img._reg(id, blob);
    }
    const R = fusionar(estado);   // fusionar() sanea lo recibido
    let nuevo = R, falta = false, n = null;
    if (combinar) {
      const B = base === undefined ? await this._base() : base, u = Mezcla.unir(S, R, B ? fusionar(B) : null);
      nuevo = fusionar(u.estado); n = u.n; falta = !Mezcla.igual(nuevo, R);
    }
    // Imágenes: se quitan sólo las que ya no usa ningún registro (ni la papelera)
    const usadas = Papelera._imagenes(nuevo);
    for (const id of [...Img.blobs.keys()]) if (!m.imgs[id] && !usadas.has(id)) await Img.quitar(id);
    this._silencio = true;
    const privAbierta = Boveda.abierta() && Mezcla.igual(S.boveda, nuevo.boveda);
    try { S = nuevo; if (!privAbierta) Boveda.cerrar(); await DB.escribirEstado(S); } finally { this._silencio = false; }
    this.cfg.commit = m.commit; this.cfg.datos = m.datos; this.cfg.sucio = falta; this.cfg.auto = false; this.cfg.ultima = ahoraTxt(); await this._guardarCfg();
    await this._ponBase(R);   // lo que ya está en GitHub es la nueva versión compartida
    this.ultimaFusion = n;
    aplicarTema(); if (!$('#modal').classList.contains('on')) App.pintar();
    return falta;
  },

  /* ---------- Ciclo automático ---------- */
  /** Se llama en cada guardar(): marca que hay cambios y programa la subida. */
  cambio(auto = false) {
    if (!this.activo() || this._silencio) return;
    // Un cambio automático no se considera «cambio local»: si GitHub trae algo nuevo, se trae y el cambio se recalcula
    if (auto) { if (!this.cfg.sucio) this.cfg.auto = true; } else this.cfg.sucio = true;
    if (!['conflicto', 'trabajando'].includes(this.estado)) { this.estado = 'pendiente'; this._pinta(); }
    clearTimeout(this._tCfg); this._tCfg = setTimeout(() => this._guardarCfg().catch(() => {}), 1500);
    clearTimeout(this._t); this._t = setTimeout(() => this.sincronizar(), 90 * 1000);
  },
  async sincronizar(manual) {
    if (!this.activo() || this._ocupado) return;
    if (!navigator.onLine) { this._pon(this.cfg.sucio ? 'pendiente' : 'aldia', 'Sin conexión a internet.'); return; }
    this._ocupado = true; clearTimeout(this._t); this._pon('trabajando');
    try {
      let combinado = null;
      for (let intento = 1; intento <= 3; intento++) {
        const m = await this._remoto();
        // Lo de GitHub cambió: se trae y se combina con lo de este equipo (nunca se reemplaza)
        if (this._cambioDatos(m)) { const falta = await this.traer(true); combinado = this.ultimaFusion; if (!falta) break; }
        else if (!(this.cfg.sucio || this.cfg.auto || !m.datos)) break;
        try { await this.subir(false); break; }
        catch (e) { if (!e.conflicto || intento === 3) throw e; }   // llegó otra versión mientras subía: se vuelve a combinar
      }
      this._pon(this.cfg.sucio ? 'pendiente' : 'aldia');
      const c = combinado, nc = c ? c.nuevos + c.combinados + c.eliminados : 0;
      if (nc) toast(`Sincronizado: se combinaron los cambios de otro equipo con los de este (${c.nuevos} nuevo(s), ${c.combinados} actualizado(s), ${c.eliminados} eliminado(s))`);
      else if (manual) toast('Sincronización completa');
    } catch (e) {
      if (e.conflicto) this._pon('conflicto', 'Hay cambios en este equipo y también en GitHub.');
      else { console.error(e); this._pon('error', e.message); if (manual) toast(e.message, 'err'); }
    } finally { this._ocupado = false; if (this.activo() && this.cfg.sucio && this.estado === 'pendiente') { clearTimeout(this._t); this._t = setTimeout(() => this.sincronizar(), 90 * 1000); } }
  },
  /** Resuelve un conflicto conservando un lado. */
  async resolver(lado) {
    if (this._ocupado) return; this._ocupado = true; this._pon('trabajando');
    try {
      if (lado === 'combinar') { if (await this.traer(true)) await this.subir(false); }
      else if (lado === 'github') await this.traer(false); else await this.subir(true);
      this._pon(this.cfg.sucio ? 'pendiente' : 'aldia'); toast({ combinar: 'Se combinó lo de GitHub con lo de este equipo', github: 'Se trajo la versión de GitHub', equipo: 'Se subió la versión de este equipo' }[lado] || 'Listo');
    }
    catch (e) { console.error(e); this._pon('error', e.message); toast(e.message, 'err'); }
    finally { this._ocupado = false; App.pintar(); }
  },

  /* ---------- Conectar / desconectar ---------- */
  hayDatos: () => ['proyectos', 'actividades', 'notas', 'notasPriv', 'eventos', 'recordatorios', 'cumples', 'materias', 'escolares', 'enlaces', 'frases'].some(k => S[k].length),
  async conectar(modo) {
    if (!Boveda.disponible() || !DB.idb) return toast('Este navegador no permite la sincronización (requiere HTTPS e IndexedDB).', 'err');
    const v = modo ? this._previo : { repo: $('#syRepo').value.trim(), token: $('#syToken').value.trim(), pass: $('#syPass').value, pass2: $('#syPass2').value };
    if (!v) return;
    const r = String(v.repo).replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '').match(/^([A-Za-z0-9-]{1,39})\/([A-Za-z0-9._-]{1,100})$/);
    if (!r) return toast('Escribe el repositorio como usuario/nombre, por ejemplo: miusuario/nova-datos', 'err');
    if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,255}$/.test(v.token)) return toast('El token no tiene el formato de GitHub (empieza con github_pat_).', 'err');
    if (v.pass.length < 10) return toast('La contraseña de sincronización debe tener al menos 10 caracteres.', 'err');
    if (v.pass !== v.pass2) return toast('Las contraseñas no coinciden.', 'err');
    if (this._ocupado) return; this._ocupado = true; this._pon('trabajando');
    const anterior = this.cfg;
    try {
      this.cfg = { owner: r[1], repo: r[2], token: v.token, clave: null, sal: '', iter: Boveda.ITER, commit: '', sucio: false, ultima: '' };
      const m = await this._remoto();
      if (m.datos) {   // el repositorio ya tiene datos: la contraseña debe ser la misma con la que se cifraron
        const f = await this._leerBlob(m.datos);
        if (!f || f.app !== 'NovaSync' || typeof f.sal !== 'string') throw new Error('El archivo del repositorio no es de Nova Organización.');
        this.cfg.sal = f.sal; this.cfg.iter = Math.min(2000000, Math.max(100000, Number(f.iter) || 600000));
        this.cfg.clave = await Boveda._derivar(v.pass, deB64(f.sal), this.cfg.iter);
        try { await this._descifrar(f); } catch (e) { throw new Error('La contraseña de sincronización no es la que se usó en este repositorio.'); }
        if (this.hayDatos() && !modo) {   // hay información en ambos lados: el usuario decide
          this._previo = v; this.cfg = anterior; this._ocupado = false; this._pon(anterior ? this.estado : 'apagado'); this._elegir(); return;
        }
        if (modo === 'equipo') await this.subir(true);
        else if (modo === 'combinar') { if (await this.traer(true, null)) await this.subir(false); }   // sin versión compartida: se unen ambos lados
        else await this.traer(false);
      } else {         // repositorio nuevo: se crea la clave y se sube lo de este equipo
        const sal = crypto.getRandomValues(new Uint8Array(16)); this.cfg.sal = b64(sal);
        this.cfg.clave = await Boveda._derivar(v.pass, sal, this.cfg.iter);
        await this.subir(true);
      }
      this._previo = null; await this._guardarCfg(); this._pon('aldia'); Modal.cerrar(); App.pintar(); toast('Sincronización activada');
    } catch (e) { console.error(e); this.cfg = anterior; this._pon(anterior ? 'error' : 'apagado', e.message); toast(e.message, 'err'); }
    finally { this._ocupado = false; }
  },
  _elegir() {
    Modal.abrir(`<div class="form"><h2>Hay información en los dos lados</h2><div class="campos" style="display:block">
      <p>Este equipo ya tiene datos y el repositorio de GitHub también.</p>
      <p style="margin-top:8px"><b>Combinar (recomendado):</b> se juntan los registros de ambos lados sin perder ninguno; lo que esté en la papelera de cualquiera de los dos queda eliminado.</p>
      <p class="d" style="margin-top:8px">Las otras dos opciones <b>reemplazan</b> un lado con el otro. Si dudas, cancela y descarga antes un respaldo en Ajustes → Datos.</p></div>
      <div class="acciones"><button class="btn" onclick="Sync._previo=null;Modal.cerrar()">Cancelar</button><span class="esp"></span>
      <button class="btn" onclick="Modal.cerrar();Sync.conectar('equipo')">Reemplazar GitHub con este equipo</button><button class="btn" onclick="Modal.cerrar();Sync.conectar('github')">Reemplazar este equipo con GitHub</button><button class="btn pri" onclick="Modal.cerrar();Sync.conectar('combinar')">Combinar</button></div></div>`, 720);
  },
  desconectar() {
    confirmar('Este equipo dejará de sincronizarse y se borrarán de aquí el token y la clave. Tus datos locales y los de GitHub no se tocan. ¿Continuar?', async () => {
      clearTimeout(this._t); this.cfg = null; await this._guardarCfg(); await this._ponBase(null); this._pon('apagado'); App.pintar(); toast('Sincronización desactivada en este equipo');
    }, 'Desconectar');
  },

  /** En github.io todas las páginas de la misma cuenta comparten el almacenamiento del navegador. */
  _avisoOrigen() { return /\.github\.io$/i.test(location.hostname) ? `<p class="ambar">• Estás en <b>${esc(location.hostname)}</b>: cualquier otra página publicada en esa misma cuenta de GitHub Pages podría leer el token guardado aquí. No publiques otras páginas en esta cuenta mientras uses la sincronización.</p>` : ''; },

  /* ---------- Pantalla (Ajustes → Sincronización) ---------- */
  vista() {
    if (!this.activo()) return `
      <section class="blq"><h3>Sincronizar con un repositorio privado de GitHub</h3><div class="cu">
        <p class="d" style="margin-bottom:10px">Tus datos e imágenes se cifran en este navegador con tu contraseña antes de subirse; GitHub sólo guarda contenido ilegible. El token y la clave se quedan en este equipo.</p>
        <div class="reng"><label for="syRepo">Repositorio privado</label><input type="text" id="syRepo" placeholder="usuario/nova-datos" autocomplete="off" style="width:300px"></div>
        <div class="reng"><label for="syToken">Token de acceso</label><input type="password" id="syToken" placeholder="github_pat_…" autocomplete="off" style="width:300px"><span class="d">Sólo con permiso «Contents: Read and write» sobre ese repositorio.</span></div>
        <div class="reng"><label for="syPass">Contraseña de sincronización</label><input type="password" id="syPass" autocomplete="new-password" style="width:300px"><span class="d">Mínimo 10 caracteres. Es la misma en todos tus equipos.</span></div>
        <div class="reng"><label for="syPass2">Repetir contraseña</label><input type="password" id="syPass2" autocomplete="new-password" style="width:300px" onkeydown="if(event.key==='Enter')Sync.conectar()"></div>
        <button class="btn pri" onclick="Sync.conectar()">Conectar</button>${this.estado === 'error' ? `<span class="rojo" style="margin-left:10px">${esc(this.detalle)}</span>` : ''}</div></section>
      <section class="blq"><h3>Antes de conectar</h3><div class="cu d">
        <p>• <b>Si olvidas la contraseña de sincronización, los datos de GitHub no se pueden recuperar</b> (los de este equipo sí siguen aquí).</p>
        <p>• En el primer equipo se sube lo que tengas. En los siguientes, usa el mismo repositorio, un token y la misma contraseña.</p>
        <p>• Pasos para crear el repositorio y el token: <b>docs/SINCRONIZACION_GITHUB.md</b> en el repositorio del proyecto.</p>
        ${this._avisoOrigen()}</div></section>`;
    const c = this.cfg, color = { aldia: 'verde', pendiente: 'ambar', trabajando: 'ambar', conflicto: 'rojo', error: 'rojo' }[this.estado] || '';
    return `
      <section class="blq"><h3>Sincronización con GitHub</h3><div class="cu">
        <div class="reng"><label>Repositorio</label><b>${esc(c.owner)}/${esc(c.repo)}</b><span class="d">privado · contenido cifrado</span></div>
        <div class="reng"><label>Estado</label><b class="${color}">${esc(this.texto())}</b>${this.detalle ? `<span class="d">${esc(this.detalle)}</span>` : ''}</div>
        <div class="reng"><label>Última sincronización</label><span>${esc(c.ultima || 'Aún no')}</span></div>
        ${this.estado === 'conflicto' ? `<div class="reng"><label>Resolver conflicto</label><button class="btn pri" onclick="Sync.resolver('combinar')">Combinar ambos</button><button class="btn" onclick="Sync.resolver('github')">Conservar lo de GitHub</button><button class="btn" onclick="Sync.resolver('equipo')">Conservar lo de este equipo</button><span class="d">El otro lado se reemplaza. Si dudas, descarga antes un respaldo.</span></div>` : ''}
        <div class="reng"><label>Acciones</label><button class="btn pri" onclick="Sync.sincronizar(true)" ${this.estado === 'trabajando' ? 'disabled' : ''}>Sincronizar ahora</button><button class="btn peligro" onclick="Sync.desconectar()">Desconectar este equipo</button></div></div></section>
      <section class="blq"><h3>Cómo funciona</h3><div class="cu d">
        <p>• Al abrir la plataforma se revisa si hay una versión más nueva en GitHub y se trae. Tus cambios se suben solos unos 90 segundos después de dejar de editar, y cada 5 minutos se vuelve a revisar.</p>
        <p>• Si editas en dos equipos, al sincronizar se <b>combinan</b> registro por registro: lo nuevo de ambos aparece, lo cambiado se actualiza (si cambiaste el mismo dato en los dos, gana el equipo que sincroniza) y lo que enviaste a la papelera en cualquiera de los dos queda eliminado.</p>
        <p>• El repositorio guarda una sola versión (sin historial). Para conservar copias anteriores usa el respaldo .json.</p>
        ${this._avisoOrigen()}</div></section>`;
  }
};
