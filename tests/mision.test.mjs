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

test('al pasar la zona se ve la mejora instalada con su concepto', () => {
  const p = conProgreso({ ev: { u0: { score: 5, total: 5, pasada: true } } });
  p.evaluar(`ir('unidad', 0)`);
  assert.match(app(p), /class="sello-premio">mejora instalada</);
  assert.match(app(p), /¡Tuli encendió su chip cerebro!/);
  assert.match(app(p), /Programar es darle instrucciones a una máquina\./);
  assert.match(app(p), /Sacaste 5 de 5 en el reto final\./);
});

test('al pasar la zona 7 se ve el video de Tuli completo', () => {
  const ev = {};
  for (let i = 0; i < 7; i++) ev['u' + i] = { score: 5, total: 5, pasada: true };
  const p = conProgreso({ ev });
  p.evaluar(`ir('unidad', 6)`);
  assert.match(app(p), /<video class="video-tuli" id="videoPremio"/);
  assert.doesNotThrow(() => p.evaluar(`reproducirVideo('videoPremio')`));
});

test('el resultado del reto final no dice «incorrecta» a secas', () => {
  const p = conProgreso({});
  p.evaluar(`evState[0] = {sel: UNIDADES[0].evaluacion.map(q => (q.a + 1) % q.o.length), res: {score: 0, total: UNIDADES[0].evaluacion.length}}`);
  p.evaluar(`(() => { const n = UNIDADES[0].ejercicios.length; for (let j = 0; j < n; j++) S.ej['u0e' + j] = true; })()`);
  p.evaluar(`ir('unidad', 0)`);
  assert.doesNotMatch(app(p), /Incorrecta/);
  assert.match(app(p), /No era esa/);
});

test('el panel de papás muestra la columna de mejoras', () => {
  const p = conProgreso({ ev: { u0: { score: 5, total: 5, pasada: true } } });
  p.evaluar(`ir('padres')`);
  assert.match(app(p), /<th>Mejora<\/th>/);
  assert.match(app(p), /Chip cerebro/);
  assert.doesNotMatch(app(p), EMOJIS_ICONO);
});
