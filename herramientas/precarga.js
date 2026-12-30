#!/usr/bin/env node
/* ============================================================
   precarga.js — baja los .js de cada pantalla al mismo tiempo (v201)
   ------------------------------------------------------------
   Con la política de seguridad (CSP) en un <meta>, el navegador deja de
   adelantar descargas: cada <script src> esperaba a que terminara el
   anterior (≈0,3 s de espera por archivo con datos móviles). Aquí se
   escribe, antes del primer script, una línea <link rel="preload"> por
   cada script que bloquea la pantalla; el orden en que CORREN no cambia.

   Uso:  node herramientas/precarga.js              (escribe)
         node herramientas/precarga.js --revisar    (solo avisa; sale con 1 si falta)
   Correrlo después de agregar o quitar un <script src> en un .html.
   ============================================================ */
const fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const LINEA = /^<!-- precarga -->.*\n/m;

/** El HTML con su línea de precarga al día (o igual, si no la necesita). */
function conPrecarga(html) {
  const limpio = html.replace(LINEA, '');
  const primero = limpio.search(/^[ \t]*<script\b[^>]*\bsrc=/m);
  if (primero < 0) return limpio;
  const srcs = [];
  // Solo los que bloquean (sin defer/async) y son del propio sitio; los comentarios y los scripts en línea no cuentan.
  const sinTexto = limpio.replace(/<!--[\s\S]*?-->/g, '').replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1</script>');
  for (const m of sinTexto.matchAll(/<script\b([^>]*)>/g)) {
    const src = (m[1].match(/\bsrc="([^"]+)"/) || [])[1];
    if (src && !/\b(defer|async)\b/.test(m[1]) && /^[\w./-]+\.js$/.test(src) && !srcs.includes(src)) srcs.push(src);
  }
  if (srcs.length < 3) return limpio;   // con uno o dos no hay fila que acortar
  const linea = '<!-- precarga -->' + srcs.map((s) => '<link rel="preload" href="' + s + '" as="script">').join('') + '\n';
  return limpio.slice(0, primero) + linea + limpio.slice(primero);
}

if (require.main === module) {
  const revisar = process.argv.includes('--revisar'), mal = [];
  fs.readdirSync(RAIZ).filter((f) => f.endsWith('.html')).forEach((f) => {
    const p = path.join(RAIZ, f), antes = fs.readFileSync(p, 'utf8'), despues = conPrecarga(antes);
    if (antes === despues) return;
    mal.push(f); if (!revisar) fs.writeFileSync(p, despues);
  });
  console.log(revisar ? (mal.length ? '✗ Precarga desactualizada: ' + mal.join(', ') : 'Precarga al día.') : 'Precarga: ' + mal.length + ' página(s) actualizada(s).');
  if (revisar && mal.length) process.exit(1);
}
module.exports = { conPrecarga };
