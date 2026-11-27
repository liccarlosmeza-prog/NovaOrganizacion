'use strict';
/* ==========================================================================
   DICTADO POR VOZ
   --------------------------------------------------------------------------
   Agrega un botón de micrófono a los cuadros de texto (descripciones, notas, comentarios,
   bitácora y textos de formularios). Usa el reconocimiento de voz del propio navegador
   (Web Speech API). IMPORTANTE: en Chrome el audio lo convierte en texto el servicio de
   Google y en Edge el de Microsoft; Nova no guarda ni envía el audio, pero sale del equipo.
   Por eso se pide permiso la primera vez en cada equipo (se guarda sólo en este navegador)
   y se puede desactivar en Ajustes → Seguridad. Si el navegador permite reconocer en el
   propio equipo (processLocally), se usa.
   El texto reconocido se inserta como TEXTO (propiedad value), nunca como HTML.
   ========================================================================== */
const Dictado = {
  CLAVE: 'nova_dictado',      // 'si' | 'no' en localStorage de este equipo
  rec: null, campo: null, base: '', ini: 0, fin: 0, final: '',

  soportado: () => !!(window.SpeechRecognition || window.webkitSpeechRecognition),
  permitido() { try { return localStorage.getItem(this.CLAVE) === 'si'; } catch (e) { return false; } },
  rechazado() { try { return localStorage.getItem(this.CLAVE) === 'no'; } catch (e) { return false; } },
  _pon(v) { try { if (v) localStorage.setItem(this.CLAVE, v); else localStorage.removeItem(this.CLAVE); } catch (e) { /* sin almacenamiento */ } },

  /** Cuadros donde tiene sentido dictar: todo textarea y los textos de formularios, título de nota y alta rápida. */
  _apto(el) {
    if (!el || el.dataset.dict || el.readOnly || el.disabled) return false;
    if (el.tagName === 'TEXTAREA') return true;
    return el.tagName === 'INPUT' && el.type === 'text' && (!!el.closest('.form .campo') || el.classList.contains('tit') || el.id === 'rapida');
  },
  decorar(raiz) {
    if (!this.soportado() || this.rechazado() || !raiz || !raiz.querySelectorAll) return;
    const lista = raiz.matches && raiz.matches('textarea, input') ? [raiz] : [...raiz.querySelectorAll('textarea, input[type=text]')];
    for (const el of lista) {
      if (!this._apto(el)) continue;
      el.dataset.dict = '1';
      const caja = document.createElement('span'); caja.className = 'dict' + (el.tagName === 'TEXTAREA' ? ' area' : '');
      const cs = getComputedStyle(el); if (parseFloat(cs.flexGrow) > 0) caja.style.flex = cs.flex;
      if (el.style.width) { caja.style.width = el.style.width; el.style.width = '100%'; }
      if (el.style.maxWidth) caja.style.maxWidth = el.style.maxWidth;
      el.parentNode.insertBefore(caja, el); caja.appendChild(el);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'mic'; b.title = 'Dictar por voz'; b.setAttribute('aria-label', 'Dictar por voz');
      b.textContent = '🎤'; b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', () => this.alternar(el, b));
      caja.appendChild(b);
    }
  },
  /** Observa la página: cada vez que aparece un cuadro de texto nuevo, le agrega el micrófono. */
  iniciar() {
    if (!this.soportado() || this._obs) return;
    this._obs = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) this.decorar(n); });
    this._obs.observe(document.body, { childList: true, subtree: true });
    this.decorar(document.body);
  },

  alternar(el, b) {
    if (this.rec && this.campo === el) return this.detener();
    if (this.rec) this.detener();
    if (!this.permitido()) return this._consentir(() => this.alternar(el, b));
    this._empezar(el, b);
  },
  _consentir(seguir) {
    Modal.abrir(`<div class="form"><h2>Dictado por voz</h2><div class="campos" style="display:block">
      <p>Al dictar, <b>tu navegador convierte la voz en texto con su propio servicio</b>: en Chrome el audio se envía a Google y en Edge a Microsoft (si el navegador puede hacerlo en el equipo, se hace ahí).</p>
      <p style="margin-top:8px">Nova no guarda ni envía el audio; sólo recibe el texto, que se escribe en el cuadro como si lo teclearas. El navegador te pedirá permiso para usar el micrófono.</p>
      <p class="d" style="margin-top:8px">No dictes contraseñas ni datos muy sensibles. Puedes desactivarlo en Ajustes → Seguridad.</p></div>
      <div class="acciones"><button class="btn" type="button" onclick="Dictado._pon('no');Modal.cerrar();toast('Dictado desactivado en este equipo')">No usar dictado</button><span class="esp"></span>
      <button class="btn" type="button" onclick="Modal.cerrar()">Ahora no</button><button class="btn pri" type="button" id="dictOk">Activar dictado</button></div></div>`, 560);
    $('#dictOk').addEventListener('click', () => { this._pon('si'); Modal.cerrar(); seguir(); });
  },
  _empezar(el, b) {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition, rec = new R();
    rec.lang = 'es-MX'; rec.continuous = true; rec.interimResults = true;
    try { if ('processLocally' in rec) rec.processLocally = true; } catch (e) { /* no disponible: lo hace el servicio del navegador */ }
    this.rec = rec; this.campo = el; this.boton = b; this.final = '';
    // Se inserta donde está el cursor (o al final)
    const v = el.value; this.ini = el.selectionStart ?? v.length; this.fin = el.selectionEnd ?? v.length; this.base = v;
    rec.onresult = e => {
      let fin = '', prov = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else prov += t; }
      if (fin) this.final += (this.final ? ' ' : '') + this._comandos(fin.trim());
      this._escribir(this.final + (prov ? (this.final ? ' ' : '') + prov.trim() : ''));
    };
    rec.onerror = e => {
      const msg = { 'not-allowed': 'El navegador no permitió usar el micrófono. Revisa el permiso del sitio (ícono del candado).', 'service-not-allowed': 'El navegador no permite el reconocimiento de voz aquí. Ábrela desde https (GitHub Pages) en Chrome o Edge.', 'no-speech': 'No se escuchó nada; vuelve a intentar.', 'audio-capture': 'No se encontró un micrófono.', network: 'El reconocimiento de voz necesita internet en este navegador.' }[e.error];
      if (msg) toast(msg, 'err');
    };
    rec.onend = () => { if (this.rec === rec) this.detener(true); };
    try { rec.start(); b.classList.add('on'); b.title = 'Detener dictado'; el.focus(); toast('Dictando… habla con normalidad; pulsa el micrófono para terminar'); }
    catch (e) { this.rec = null; toast('No se pudo iniciar el dictado: ' + e.message, 'err'); }
  },
  /** Palabras de puntuación dichas como comando. */
  _comandos(t) {
    return t.replace(/\s*\b(punto y aparte|nuevo párrafo|nueva línea)\b\s*/gi, '\n').replace(/\s*\bpunto y coma\b/gi, ';').replace(/\s*\bdos puntos\b/gi, ':')
      .replace(/\s*\bcoma\b/gi, ',').replace(/\s*\bpunto\b(?!\s+(de|y|a|en|com)\b)/gi, '.').replace(/\n /g, '\n');
  },
  /** Escribe en el cuadro como texto y avisa a la pantalla (para que se guarde como si se hubiera tecleado). */
  _escribir(txt, el = this.campo) {
    if (!el || !el.isConnected) { if (this.rec) this.detener(); return; }
    const antes = this.base.slice(0, this.ini), despues = this.base.slice(this.fin);
    const sep = antes && !/\s$/.test(antes) && txt ? ' ' : '';
    el.value = antes + sep + txt + despues;
    const pos = (antes + sep + txt).length; try { el.setSelectionRange(pos, pos); } catch (e) { /* algunos tipos no lo permiten */ }
    el.dispatchEvent(new Event('input', { bubbles: true }));
  },
  detener(porFin) {
    const rec = this.rec, el = this.campo; this.rec = null; this.campo = null;
    if (this.boton) { this.boton.classList.remove('on'); this.boton.title = 'Dictar por voz'; }
    if (rec && !porFin) { try { rec.stop(); } catch (e) { /* ya terminó */ } }
    if (el && el.isConnected) { this._escribir(this.final, el); el.dispatchEvent(new Event('change', { bubbles: true })); }
  },
  /** Ajustes → Seguridad */
  vista() {
    if (!this.soportado()) return `<section class="blq"><h3>Dictado por voz</h3><div class="cu d">Este navegador no tiene reconocimiento de voz. Usa Chrome o Edge, o el dictado de Windows (tecla Windows + H).</div></section>`;
    const st = this.permitido() ? '<span class="verde">Activado en este equipo</span>' : this.rechazado() ? 'Desactivado en este equipo' : 'Se pregunta al usar el micrófono por primera vez';
    return `<section class="blq"><h3>Dictado por voz</h3><div class="cu">
      <div class="reng"><label>Estado</label><span>${st}</span>${this.permitido() || this.rechazado() ? `<button class="btn" onclick="Dictado._pon('${this.permitido() ? 'no' : ''}');${this.permitido() ? '' : 'Dictado.decorar(document.body);'}App.pintar()">${this.permitido() ? 'Desactivar' : 'Volver a habilitar'}</button>` : ''}</div>
      <p class="d">El micrófono aparece en los cuadros de texto. El navegador convierte la voz en texto con su propio servicio (Chrome: Google; Edge: Microsoft). Nova no guarda ni envía el audio. Comandos: «coma», «punto», «dos puntos», «nueva línea».</p></div></section>`;
  }
};
