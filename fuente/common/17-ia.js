/* ============================================================
   IA — ayuda para redactar (v189)
   ------------------------------------------------------------
   IA.boton(campo, tarea, opciones) pone debajo de un campo de texto un botón
   «✨ …» que manda lo escrito al servidor (action 'ia'); el servidor llama a
   Claude con la clave que pegó el administrador. La respuesta se MUESTRA y la
   persona decide: «Usar este texto», «Agregar al final» o «Descartar». Nunca
   reemplaza solo. El botón no aparece si la IA no está activada.
   Tareas: redactar · plan · causas · hallazgo. NUNCA se usa en salud.
   opciones: { texto: () => string (qué enviar; por defecto el campo),
               contexto: () => string, destino: campo donde poner el resultado }
   ============================================================ */
const IA = (function () {
  let estado = null, pidiendo = null;
  const ROT = { redactar: '✨ Mejorar la redacción', plan: '✨ Sugerir acciones', causas: '✨ Sugerir causas', hallazgo: '✨ Mejorar la redacción' };
  async function activa() {
    if (estado !== null) return estado;
    if (pidiendo) return pidiendo;
    pidiendo = (async () => {
      try {
        const c = sessionStorage.getItem('ssta-ia');
        if (c === '1' || c === '0') return (estado = c === '1');
      } catch (e) {}
      if (typeof SGSST === 'undefined' || !SGSST.url() || !navigator.onLine || typeof Sesion === 'undefined' || !Sesion.token()) return (estado = false);
      try {
        const r = await SGSST.enviar({ action: 'ia', tarea: 'estado' }, null, { sinCola: true });
        estado = !!(r && r.ok && r.activa);
      } catch (e) {
        estado = false;
      }
      try {
        sessionStorage.setItem('ssta-ia', estado ? '1' : '0');
      } catch (e) {}
      return estado;
    })();
    return pidiendo;
  }
  function olvidar() {
    estado = null;
    pidiendo = null;
    try {
      sessionStorage.removeItem('ssta-ia');
    } catch (e) {}
  }
  async function pedir(tarea, texto, contexto) {
    const r = await SGSST.enviar({ action: 'ia', tarea, texto: String(texto || ''), contexto: String(contexto || '') }, null, { sinCola: true });
    if (r && r.codigoError === 'SIN_IA') olvidar();
    return r || { ok: false, error: 'Sin respuesta.' };
  }
  async function boton(campo, tarea, op) {
    op = op || {};
    if (!campo || campo.dataset.ia) return;
    campo.dataset.ia = '1';
    if (!(await activa())) return;
    const caja = document.createElement('div');
    caja.className = 'ia-caja';
    caja.innerHTML = '<button type="button" class="btn-mini ia-btn">' + ROT[tarea] + '</button><div class="ia-res" hidden></div>';
    campo.insertAdjacentElement('afterend', caja);
    const b = caja.querySelector('.ia-btn'), res = caja.querySelector('.ia-res'), dest = op.destino || campo;
    b.addEventListener('click', async () => {
      const t = op.texto ? op.texto() : campo.value;
      b.disabled = true;
      b.textContent = 'Pensando…';
      const r = await pedir(tarea, t, op.contexto ? op.contexto() : '');
      b.disabled = false;
      b.textContent = ROT[tarea];
      res.hidden = false;
      if (!r.ok) {
        res.innerHTML = '<div class="aviso warn">' + esc(r.error || 'No se pudo.') + '</div>';
        return;
      }
      res.innerHTML =
        '<div class="ia-sug"><div class="ia-tit">Sugerencia de la IA: revísala antes de usarla</div><div class="ia-txt"></div>' +
        '<div class="fila-btn"><button type="button" class="btn-mini" data-ia="usar">Usar este texto</button>' +
        '<button type="button" class="btn-mini gris" data-ia="agregar">Agregar al final</button>' +
        '<button type="button" class="btn-mini gris" data-ia="no">Descartar</button></div></div>';
      res.querySelector('.ia-txt').textContent = r.texto;
      res.onclick = (e) => {
        const k = e.target.closest('[data-ia]');
        if (!k) return;
        if (k.dataset.ia === 'usar') dest.value = r.texto;
        else if (k.dataset.ia === 'agregar') dest.value = (dest.value.trim() ? dest.value.trim() + '\n' : '') + r.texto;
        if (k.dataset.ia !== 'no') dest.dispatchEvent(new Event('input', { bubbles: true }));
        res.hidden = true;
        res.innerHTML = '';
      };
    });
  }
  return { activa, olvidar, pedir, boton };
})();
