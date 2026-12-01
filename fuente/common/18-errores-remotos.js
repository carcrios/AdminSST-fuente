/* ============================================================
   v190 · Errores de los celulares, ANÓNIMOS, al servidor de la empresa
   ------------------------------------------------------------
   Un error de JavaScript o un bloqueo de la política de seguridad (CSP) se manda a
   la raíz del servidor único ({ __error: { m, p, v } }): solo el mensaje (sin
   números largos ni correos), la página y la versión. Nada de lo escrito, ni el
   usuario. Máximo 5 por página abierta y no repite el mismo mensaje. El proveedor
   los ve en su consola sin esperar capturas por WhatsApp.
   ============================================================ */
const ErroresRemotos = (function () {
  const vistos = new Set();
  let enviados = 0;
  function raiz() {
    const s = typeof EMPRESA !== 'undefined' && EMPRESA.servidor ? String(EMPRESA.servidor).trim().replace(/\/+$/, '') : '';
    return /^https:\/\//.test(s) ? s : '';
  }
  function limpiar(t) {
    return String(t || '')
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[correo]')
      .replace(/\d{5,}/g, '[número]')
      .replace(/https?:\/\/\S+/g, '[url]')
      .slice(0, 160);
  }
  function anotar(msg) {
    const r = raiz();
    if (!r || !navigator.onLine || enviados >= 5 || typeof fetch === 'undefined') return;
    const m = limpiar(msg);
    if (m.length < 3 || vistos.has(m) || /ResizeObserver loop|Script error\.?$/i.test(m)) return;
    vistos.add(m);
    enviados++;
    const p = (location.pathname.split('/').pop() || 'index.html').slice(0, 40);
    const v = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.VERSION) || (document.querySelector('.version-portal') || {}).textContent || '';
    try {
      fetch(r, { method: 'POST', body: JSON.stringify({ __error: { m, p, v: String(v).replace(/[^\w.]/g, '').slice(-10) } }), keepalive: true }).catch(() => {});
    } catch (e) {}
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (e) => anotar((e && e.message) || 'Error'));
    window.addEventListener('unhandledrejection', (e) => anotar('Promesa: ' + ((e && e.reason && (e.reason.message || e.reason)) || '')));
  }
  if (typeof document !== 'undefined') document.addEventListener('securitypolicyviolation', (e) => anotar('CSP: ' + (e.violatedDirective || '') + ' ' + String(e.blockedURI
      || '').split('?')[0].split('/').pop()));
  return { anotar, limpiar };
})();
