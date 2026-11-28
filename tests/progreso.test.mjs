// Pruebas del nombre de la aprendiz y de pasar el progreso de un aparato a otro.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, html, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, ej: {}, ev: {}, cod: {}, ...estado }) } });
const app = (p) => p.elementos.app.innerHTML;

/* ---------- Nombre ---------- */

test('el nombre de la niña no está escrito en la página', () => {
  assert.ok(!/Ania/.test(html));
});

test('la primera vez Tuli pregunta el nombre y después la saluda', () => {
  const p = cargarPagina();
  assert.match(app(p), /¿Cómo te llamas\?/);
  p.evaluar('guardarNombre("Lucía")');
  assert.doesNotMatch(app(p), /¿Cómo te llamas\?/);
  assert.match(app(p), /Hola, Lucía/);
  assert.equal(p.elementos.nombreTop.textContent, 'planos de Lucía');
  assert.equal(JSON.parse(p.almacen.get('escuelita-v2')).nombre, 'Lucía');
});

test('un nombre vacío no deja pasar', () => {
  const p = cargarPagina();
  p.evaluar('guardarNombre("   ")');
  assert.match(app(p), /¿Cómo te llamas\?/);
});

test('un nombre con símbolos se muestra como texto', () => {
  const p = cargarPagina();
  p.evaluar('guardarNombre("<b>Lu</b>")');
  assert.ok(app(p).includes('&lt;b&gt;Lu&lt;/b&gt;'));
});

test('quien ya tenía su nombre guardado entra directo al taller', () => {
  const p = conProgreso({ nombre: 'Lucía', ej: { u0e0: true } });
  assert.doesNotMatch(app(p), /¿Cómo te llamas\?/);
  assert.match(app(p), /Hola, Lucía/);
});

test('en el Panel para papás se puede cambiar el nombre', () => {
  const p = conProgreso({ nombre: 'Lucía' });
  p.evaluar(`ir('padres')`);
  assert.match(app(p), /guardarNombre\(\$\('nombrePadresIn'\)\.value\)/);
});

/* ---------- Pasar el progreso a otro aparato ---------- */

const PROGRESO = {
  nombre: 'Lucía',
  ej: { u0e0: true, u0e1: true },
  ev: { u0: { score: 4, total: 5, pasada: true } },
  cod: { u0: true },
};

test('el progreso se copia en un aparato y se pega en otro', () => {
  const origen = conProgreso(PROGRESO);
  origen.evaluar(`ir('padres')`);
  const texto = origen.evaluar('codigoProgreso()');
  assert.ok(app(origen).includes('progresoIn'), 'El panel tiene dónde pegar');

  const destino = cargarPagina();
  destino.evaluar(`ir('padres')`);
  destino.evaluar(`cargarProgreso(${JSON.stringify(texto)})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual({ nombre: S.nombre, ej: S.ej, ev: S.ev, cod: S.cod }, PROGRESO);
  assert.equal(JSON.parse(destino.almacen.get('escuelita-v2')).ej.u0e1, true, 'Se guarda en el aparato nuevo');
  assert.match(destino.elementos.progresoFb.innerHTML, /good-text/);
});

test('pegar progreso suma lo que ya había, no borra nada', () => {
  const destino = conProgreso({
    nombre: 'Lu',
    ej: { u1e0: true },
    ev: { u0: { score: 5, total: 5, pasada: true }, u1: { score: 1, total: 5, pasada: false } },
  });
  destino.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 2, nombre: 'Lucía', ej: { u0e0: true }, cod: {},
    ev: { u0: { score: 2, total: 5, pasada: false }, u1: { score: 4, total: 5, pasada: true } },
  }))})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.ej, { u1e0: true, u0e0: true });
  assert.deepEqual(S.ev.u0, { score: 5, total: 5, pasada: true }, 'Se queda el mejor resultado');
  assert.deepEqual(S.ev.u1, { score: 4, total: 5, pasada: true });
  assert.equal(S.nombre, 'Lu', 'El nombre del aparato no cambia');
});

test('un texto que no es progreso se rechaza sin tocar nada', () => {
  const p = conProgreso(PROGRESO);
  const antes = p.almacen.get('escuelita-v2');
  for (const malo of ['hola', '{"v":1}', 'null', '[]']) {
    p.evaluar(`ir('padres')`);
    p.evaluar(`cargarProgreso(${JSON.stringify(malo)})`);
    assert.match(p.elementos.progresoFb.innerHTML, /no es un progreso/, malo);
  }
  assert.equal(p.almacen.get('escuelita-v2'), antes);
});

test('un progreso con datos raros se limpia antes de guardarlo', () => {
  const p = cargarPagina();
  p.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 2, nombre: 'Lucía',
    ej: { u0e0: true, '<img src=x>': true, u0e1: false },
    ev: { u0: { score: '<script>', total: 5, pasada: 'sí' }, malo: { score: 9 } },
    cod: { u0: true, u1: 'sí', '__proto__': true },
  }))})`);
  const S = copia(p.evaluar('S'));
  assert.deepEqual(S.ej, { u0e0: true });
  assert.deepEqual(S.ev, { u0: { score: 0, total: 5, pasada: false } });
  assert.deepEqual(S.cod, { u0: true });
});

/* ---------- Progreso v3: días y fallos ---------- */

test('el progreso v3 lleva los días y los fallos a otro aparato', () => {
  const origen = conProgreso({ ...PROGRESO, dias: ['2026-11-27', '2026-11-28'], fallos: { u0e1: 2 } });
  const texto = origen.evaluar('codigoProgreso()');
  assert.equal(JSON.parse(texto).v, 3);
  const destino = cargarPagina();
  destino.evaluar(`cargarProgreso(${JSON.stringify(texto)})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.dias, ['2026-11-27', '2026-11-28']);
  assert.deepEqual(S.fallos, { u0e1: 2 });
});

test('un progreso v2 todavía se puede pegar', () => {
  const destino = cargarPagina();
  destino.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({ v: 2, nombre: 'Lu', ej: { u0e0: true }, ev: {}, cod: {} }))})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.ej, { u0e0: true });
  assert.deepEqual(S.dias, []);
  assert.deepEqual(S.fallos, {});
});

test('al pegar se unen los días y de los fallos se queda el menor', () => {
  const destino = conProgreso({ nombre: 'Lu', dias: ['2026-11-20'], fallos: { u0e0: 3, u0e1: 1 } });
  destino.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 3, nombre: 'Lu', ej: {}, ev: {}, cod: {},
    dias: ['2026-11-21', '2026-11-20'], fallos: { u0e0: 1, u0e2: 4 },
  }))})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.dias, ['2026-11-20', '2026-11-21']);
  assert.deepEqual(S.fallos, { u0e0: 1, u0e1: 1, u0e2: 4 });
});

test('los días y fallos raros se limpian antes de guardarlos', () => {
  const muchos = Array.from({ length: 500 }, (_, k) => '2025-' + String(1 + (k % 12)).padStart(2, '0') + '-' + String(1 + (k % 28)).padStart(2, '0'));
  const p = cargarPagina();
  p.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 3, nombre: 'Lu', ej: {}, ev: {}, cod: {},
    dias: ['<img src=x>', '2026-13-99x', 42, null, '2026-11-28', ...muchos],
    fallos: { u0e0: -1, u0e1: 2.5, u0e2: '3', u0e3: 2, '__proto__': 1, 'malo': 5 },
  }))})`);
  const S = copia(p.evaluar('S'));
  assert.ok(S.dias.length <= 90, 'Máximo 90 días');
  assert.ok(S.dias.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d)), 'Solo fechas');
  assert.ok(S.dias.includes('2026-11-28'));
  assert.deepEqual(S.fallos, { u0e3: 2 });
});

test('al pegar se descartan fechas imposibles o futuras y hoy se sigue marcando', () => {
  const futuras = Array.from({ length: 90 }, (_, k) => '9999-01-' + String(1 + (k % 28)).padStart(2, '0') + '');
  const p = cargarPagina();
  p.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 3, nombre: 'Lu', ej: {}, ev: {}, cod: {},
    dias: ['2026-13-45', '2026-02-30', '2026-11-20', ...futuras, '9999-12-31'],
    fallos: {},
  }))})`);
  const S = copia(p.evaluar('S'));
  assert.deepEqual(S.dias, ['2026-11-20']);
  p.evaluar('registrarDia()');
  assert.ok(copia(p.evaluar('S')).dias.includes(p.evaluar('hoyLocal()')), 'El día de hoy queda marcado');
});

test('al pegar, un ejercicio resuelto al primer intento cuenta como 0 fallos', () => {
  const destino = conProgreso({ nombre: 'Lu', ej: { u0e0: true }, fallos: { u0e1: 2 } });
  destino.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 3, nombre: 'Lu', ej: { u0e1: true }, ev: {}, cod: {}, dias: [],
    fallos: { u0e0: 3 },
  }))})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.fallos, {}, 'Los dos ejercicios se resolvieron al primer intento en algún aparato');
});

test('borrar el progreso pide confirmación, vacía el avance y conserva el nombre', () => {
  const p = cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: { u0e0: true }, ev: { u0: { score: 5, total: 5, pasada: true } }, cod: { u0: true }, dias: ['2026-11-28'] }) } });
  p.evaluar(`ir('padres')`);
  assert.match(p.elementos.app.innerHTML, /Borrar mi progreso/);
  assert.doesNotMatch(p.elementos.app.innerHTML, /Sí, borrar todo/);
  p.evaluar('pedirBorrar(true)');
  assert.match(p.elementos.app.innerHTML, /Sí, borrar todo/);
  p.evaluar('pedirBorrar(false)');
  assert.equal(Object.keys(copia(p.evaluar('S.ej'))).length, 1, 'Cancelar no borra nada');
  p.evaluar('borrarProgreso()');
  const S = copia(p.evaluar('S'));
  assert.deepEqual(S.ej, {});
  assert.deepEqual(S.ev, {});
  assert.deepEqual(S.cod, {});
  assert.equal(S.nombre, 'Lu');
  assert.equal(S.dias, undefined);
  const guardado = JSON.parse(p.almacen.get('escuelita-v2'));
  assert.deepEqual(guardado.ej, {}, 'También se guarda vacío');
});
