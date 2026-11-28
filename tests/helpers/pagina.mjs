// Carga el script de index.html en un entorno falso (sin navegador) para probarlo con node --test.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const html = readFileSync(fileURLToPath(new URL('../../index.html', import.meta.url)), 'utf8');
export const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));

export function cargarPagina({ fetch } = {}) {
  const elementos = {};
  const almacen = new Map();
  const nuevoEl = () => ({ innerHTML: '', textContent: '', value: '', style: {}, focus() {}, remove() {} });
  const document = {
    getElementById: (id) => (elementos[id] ||= nuevoEl()),
    createElement: nuevoEl,
    body: { appendChild() {} },
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll: () => [],
  };
  const localStorage = {
    getItem: (k) => (almacen.has(k) ? almacen.get(k) : null),
    setItem: (k, v) => { almacen.set(k, String(v)); },
    removeItem: (k) => { almacen.delete(k); },
  };
  const ctx = {
    document, localStorage, console, setTimeout, clearTimeout, AbortController,
    scrollTo() {},
    fetch: fetch || (async () => { throw new Error('Sin red en las pruebas'); }),
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(js, ctx);
  return { ctx, elementos, almacen, evaluar: (expr) => vm.runInContext(expr, ctx) };
}
