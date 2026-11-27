// Pruebas de los tipos de ejercicio nuevos: contenido correcto y que se puedan resolver.
// Carga el script completo de index.html en un entorno falso (sin navegador).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));

function cargarPagina() {
  const elementos = {};
  const nuevoEl = () => ({ innerHTML: '', textContent: '', value: '', style: {}, focus() {}, remove() {} });
  const document = {
    getElementById: (id) => (elementos[id] ||= nuevoEl()),
    createElement: nuevoEl,
    body: { appendChild() {} },
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll: () => [],
  };
  const ctx = {
    document, console, setTimeout, Promise,
    localStorage: { getItem: () => null, setItem() {} },
    scrollTo() {},
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(js, ctx);
  const evaluar = (expr) => vm.runInContext(expr, ctx);
  return { ctx, elementos, evaluar };
}

const TIPOS_NUEVOS = ['clasificar', 'emparejar', 'error', 'completar', 'predecir', 'vfrazon'];
const base = cargarPagina();
const UNIDADES = base.evaluar('UNIDADES');
const nuevos = [];
UNIDADES.forEach((U, i) => U.ejercicios.forEach((ex, j) => {
  if (TIPOS_NUEVOS.includes(ex.t)) nuevos.push({ i, j, ex });
}));
const delTipo = (t) => nuevos.filter((n) => n.ex.t === t);

/* ---------- Contenido ---------- */

test('cada zona tiene al menos un ejercicio de tipo nuevo', () => {
  UNIDADES.forEach((U, i) => {
    assert.ok(U.ejercicios.some((ex) => TIPOS_NUEVOS.includes(ex.t)), 'Zona ' + (i + 1));
  });
});

test('aparecen los seis tipos nuevos', () => {
  TIPOS_NUEVOS.forEach((t) => assert.ok(delTipo(t).length > 0, 'Falta el tipo ' + t));
});

test('los ejercicios nuevos van al final, para no mover el progreso guardado', () => {
  UNIDADES.forEach((U, i) => {
    U.ejercicios.slice(0, 5).forEach((ex, j) => {
      assert.ok(['quiz', 'orden', 'robot'].includes(ex.t), 'Zona ' + (i + 1) + ', ejercicio ' + (j + 1));
    });
  });
  assert.equal(UNIDADES[2].ejercicios[0].t, 'robot', 'El reto de código de la zona 3 usa el primer ejercicio');
});

test('clasificar: cada cosa va a un grupo que existe y todos los grupos se usan', () => {
  for (const { ex } of delTipo('clasificar')) {
    assert.ok(ex.grupos.length >= 2 && ex.items.length >= 3);
    ex.items.forEach((it) => assert.ok(it.g >= 0 && it.g < ex.grupos.length, it.x));
    ex.grupos.forEach((_, g) => assert.ok(ex.items.some((it) => it.g === g), 'Grupo sin cosas: ' + ex.grupos[g]));
  }
});

test('emparejar: al menos 3 pares y sin respuestas repetidas', () => {
  for (const { ex } of delTipo('emparejar')) {
    assert.ok(ex.pares.length >= 3);
    assert.equal(new Set(ex.pares.map((p) => p[1])).size, ex.pares.length);
  }
});

test('completar: un solo hueco y la respuesta existe', () => {
  for (const { ex } of delTipo('completar')) {
    assert.equal(ex.lineas.filter((l) => l.includes('___')).length, 1);
    assert.ok(ex.a >= 0 && ex.a < ex.o.length);
  }
});

test('predecir: exactamente una opción es lo que de verdad imprime el programa', () => {
  for (const { ex } of delTipo('predecir')) {
    const r = base.ctx.pyRun(ex.codigo);
    assert.equal(r.error, null);
    const real = r.out.join('\n');
    assert.equal(ex.o.filter((o) => o === real).length, 1, 'Salida real: ' + JSON.stringify(real));
  }
});

test('verdadero/falso con razón: datos completos', () => {
  for (const { ex } of delTipo('vfrazon')) {
    assert.equal(typeof ex.v, 'boolean');
    assert.ok(ex.razones.length >= 2 && ex.a >= 0 && ex.a < ex.razones.length);
  }
});

const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
function simular(ex, prog) {
  const rb = { ...ex.inicio };
  for (const c of prog) {
    if (c === 'avanzar') {
      const nr = rb.r + DIRS[rb.d][0], nc = rb.c + DIRS[rb.d][1];
      if (nr < 0 || nr > 4 || nc < 0 || nc > 4 || ex.muros.some((m) => m[0] === nr && m[1] === nc)) return false;
      rb.r = nr; rb.c = nc;
    } else rb.d = (rb.d + (c === 'derecha' ? 1 : 3)) % 4;
  }
  return rb.r === ex.meta.r && rb.c === ex.meta.c;
}

test('encontrar el error: el programa falla y con el arreglo funciona', () => {
  for (const { ex } of delTipo('error')) {
    assert.ok(ex.e, 'Falta la explicación');
    if (ex.robot) {
      assert.equal(simular(ex, ex.prog), false, 'El programa con error no debería llegar');
      const arreglado = ex.prog.map((c, k) => (k === ex.a ? ex.fix : c));
      assert.equal(simular(ex, arreglado), true, 'El programa arreglado debería llegar');
    } else {
      const corre = (lineas) => base.ctx.pyRun(lineas.join('\n')).out.join('\n');
      assert.notEqual(corre(ex.lineas), ex.esperado);
      assert.equal(corre(ex.lineas.map((l, k) => (k === ex.a ? ex.fix : l))), ex.esperado);
    }
  }
});

/* ---------- Se pueden resolver en la página ---------- */

function enZona(n) {
  const p = cargarPagina();
  p.evaluar(`ir('unidad', ${n.i})`);
  return { ...p, hecho: () => p.evaluar(`!!S.ej[K(${n.i},${n.j})]`), fb: () => p.elementos['fb-u' + n.i + 'e' + n.j]?.innerHTML || '' };
}

test('todas las zonas se dibujan con sus ejercicios nuevos', () => {
  const p = cargarPagina();
  UNIDADES.forEach((U, i) => {
    p.evaluar(`ir('unidad', ${i})`);
    const app = p.elementos.app.innerHTML;
    U.ejercicios.forEach((ex) => assert.ok(app.includes(ex.q), 'Zona ' + (i + 1) + ': ' + ex.q));
  });
});

test('clasificar y emparejar: con errores no se completa; bien, sí', () => {
  for (const n of [...delTipo('clasificar'), ...delTipo('emparejar')]) {
    const p = enZona(n);
    const filas = n.ex.t === 'clasificar' ? n.ex.items.map((it) => it.g) : n.ex.pares.map((_, k) => k);
    const nOps = n.ex.t === 'clasificar' ? n.ex.grupos.length : n.ex.pares.length;
    p.evaluar(`asigRevisar(${n.i},${n.j})`);
    assert.match(p.fb(), /faltan/, 'Sin elegir nada debe avisar');
    filas.forEach((ok, f) => p.evaluar(`asigElegir(${n.i},${n.j},${f},${(ok + 1) % nOps})`));
    p.evaluar(`asigRevisar(${n.i},${n.j})`);
    assert.equal(p.hecho(), false);
    assert.match(p.fb(), /bad-text/);
    filas.forEach((ok, f) => p.evaluar(`asigElegir(${n.i},${n.j},${f},${ok})`));
    p.evaluar(`asigRevisar(${n.i},${n.j})`);
    assert.equal(p.hecho(), true);
  }
});

test('completar: una opción mala no completa; la buena, sí', () => {
  for (const n of delTipo('completar')) {
    const p = enZona(n);
    p.evaluar(`compElegir(${n.i},${n.j},${(n.ex.a + 1) % n.ex.o.length})`);
    assert.equal(p.hecho(), false);
    assert.match(p.elementos.app.innerHTML, /hueco mal/);
    p.evaluar(`compElegir(${n.i},${n.j},${n.ex.a})`);
    assert.equal(p.hecho(), true);
  }
});

test('encontrar el error: tocar una línea buena no completa; la del error, sí', () => {
  for (const n of delTipo('error')) {
    const p = enZona(n);
    p.evaluar(`errElegir(${n.i},${n.j},${n.ex.a === 0 ? 1 : 0})`);
    assert.equal(p.hecho(), false);
    assert.match(p.fb(), /bad-text/);
    p.evaluar(`errElegir(${n.i},${n.j},${n.ex.a})`);
    assert.equal(p.hecho(), true);
    assert.ok(p.elementos.app.innerHTML.includes(n.ex.e), 'Al terminar se ve la explicación');
  }
});

test('predecir: la salida equivocada no completa; la real, sí', () => {
  for (const n of delTipo('predecir')) {
    const p = enZona(n);
    const real = p.ctx.pyRun(n.ex.codigo).out.join('\n');
    const buena = n.ex.o.indexOf(real);
    p.evaluar(`predElegir(${n.i},${n.j},${buena === 0 ? 1 : 0})`);
    assert.equal(p.hecho(), false);
    p.evaluar(`predElegir(${n.i},${n.j},${buena})`);
    assert.equal(p.hecho(), true);
  }
});

test('verdadero/falso con razón: hay que acertar las dos partes', () => {
  for (const n of delTipo('vfrazon')) {
    const p = enZona(n);
    p.evaluar(`vfElegir(${n.i},${n.j},${!n.ex.v})`);
    assert.match(p.fb(), /bad-text/);
    assert.doesNotMatch(p.elementos.app.innerHTML, /¿Por qué\?/);
    p.evaluar(`vfElegir(${n.i},${n.j},${n.ex.v})`);
    assert.match(p.elementos.app.innerHTML, /¿Por qué\?/);
    p.evaluar(`vfRazon(${n.i},${n.j},${(n.ex.a + 1) % n.ex.razones.length})`);
    assert.equal(p.hecho(), false);
    p.evaluar(`vfRazon(${n.i},${n.j},${n.ex.a})`);
    assert.equal(p.hecho(), true);
  }
});
