// Pruebas de la página de una misión: índice, encabezado, ejercicios y mejora instalada.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });
const app = (p) => p.elementos.app.innerHTML;
// Solo los emojis que se usaban como íconos (piezas, candado, papás); los de las lecciones son contenido y se quedan.
const EMOJIS_ICONO = /🧙|🪄|🦾|🧥|📡|🔒|👪/u;

test('la misión tiene un índice con enlaces a cada sección', () => {
  const p = conProgreso({});
  p.evaluar(`ir('unidad', 0)`);
  for (const id of ['aprende', 'practica', 'programa', 'reto']) {
    assert.match(app(p), new RegExp(`href="#sec-${id}"`), 'Falta el enlace a ' + id);
    assert.match(app(p), new RegExp(`id="sec-${id}"`), 'Falta la sección ' + id);
  }
  assert.match(app(p), /Practica 0\/\d+/);
});

test('una zona sin ejemplo no muestra esa entrada del índice', () => {
  const p = conProgreso({});
  p.evaluar(`EJEMPLOS[0] = ''`);
  p.evaluar(`ir('unidad', 0)`);
  assert.doesNotMatch(app(p), /href="#sec-ejemplo"/);
  assert.doesNotMatch(app(p), /id="sec-ejemplo"/);
});

test('se pinta sin IntersectionObserver (tabletas viejas)', () => {
  const p = conProgreso({});
  assert.equal(p.evaluar('typeof IntersectionObserver'), 'undefined');
  assert.doesNotThrow(() => p.evaluar(`ir('unidad', 0)`));
});

test('el encabezado dice qué mejora se gana', () => {
  const p = conProgreso({});
  p.evaluar(`ir('unidad', 0)`);
  assert.match(app(p), /Al terminar, Tuli gana <b>chip cerebro<\/b>/);
});

test('cada ejercicio dice «reto N de M» y los hechos se marcan', () => {
  const p = conProgreso({ ej: { u0e0: true } });
  p.evaluar(`ir('unidad', 0)`);
  const n = p.evaluar('UNIDADES[0].ejercicios.length');
  assert.match(app(p), new RegExp(`reto 1 de ${n}`));
  assert.match(app(p), /class="hoja ejercicio hecho"/);
});

test('la opción equivocada de un quiz queda marcada', () => {
  const p = conProgreso({});
  const [i, j] = copia(p.evaluar(`(() => { for (let i = 0; i < UNIDADES.length; i++) { const j = UNIDADES[i].ejercicios.findIndex(e => e.t === 'quiz'); if (j >= 0) return [i, j]; } })()`));
  p.evaluar(`ir('unidad', ${i})`);
  const mal = p.evaluar(`(UNIDADES[${i}].ejercicios[${j}].a + 1) % UNIDADES[${i}].ejercicios[${j}].o.length`);
  p.evaluar(`quizEx(${i}, ${j}, ${mal})`);
  assert.match(app(p), new RegExp(`class="mal"[^>]*onclick="quizEx\\(${i},${j},${mal}\\)"`));
  assert.match(p.elementos['fb-u' + i + 'e' + j].innerHTML, /bad-text/);
});

test('la página de la misión no usa emojis como íconos', () => {
  const p = conProgreso({});
  p.evaluar(`ir('unidad', 0)`);
  assert.doesNotMatch(app(p), EMOJIS_ICONO);
  assert.doesNotMatch(app(p), /class="insignia"/);
});
