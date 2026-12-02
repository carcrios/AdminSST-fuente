/* ============================================================
   v191 · Recordar la sede, el centro de costos o la obra
   ------------------------------------------------------------
   En campo se llenan muchos formularios seguidos en el mismo frente de obra.
   Un campo cuyo rótulo dice «centro de costos», «sede», «obra» o «frente» se
   llena solo con lo último que se eligió EN ESE MISMO CAMPO de esa página
   (solo si está vacío). Se guarda en este equipo; no es un dato personal.
   ============================================================ */
const RecordarSede = (function () {
  const RE = /^\s*(centro de costos?|sede|obra|frente( de (obra|trabajo))?)\b/i;   // v192: el rótulo debe EMPEZAR así («Mano de obra» no)
  const clave = (el) => 'ssta-ultima-sede:' + (location.pathname.split('/').pop() || 'index') + ':' + (el.id || el.name || '');
  function rotulo(el) {
    const l = el.id && document.querySelector('label[for="' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id) + '"]');
    return ((l && l.textContent) || el.getAttribute('aria-label') || el.placeholder || '').trim();
  }
  function preparar(el) {
    if (el.dataset.recSede || !(el.id || el.name) || !RE.test(rotulo(el))) return;
    el.dataset.recSede = '1';
    if (!el.value) {
      let v = ''; try { v = localStorage.getItem(clave(el)) || ''; } catch (e) {}
      if (v && (el.tagName !== 'SELECT' || [...el.options].some((o) => o.value === v))) { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    el.addEventListener('change', () => { try { if (el.value) localStorage.setItem(clave(el), el.value); } catch (e) {} });
  }
  function revisar(raiz) { (raiz || document).querySelectorAll('input[type=text], input:not([type]), select').forEach(preparar); }
  if (typeof document !== 'undefined') {
    let t = null;
    const iniciar = () => { revisar(document); new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => revisar(document), 300); }).observe(document.body,
        { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  }
  return { revisar };
})();
