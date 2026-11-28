// Pruebas de los intentos fallidos y de las estrellas de cada zona.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });
const buscar = (p, tipo) => copia(p.evaluar(`(() => { for (let i = 0; i < UNIDADES.length; i++) { const j = UNIDADES[i].ejercicios.findIndex(e => e.t === '${tipo}'); if (j >= 0) return [i, j]; } return null; })()`));
const zonaCompleta = (p, i) => {
  const n = p.evaluar(`UNIDADES[${i}].ejercicios.length`);
  const ej = {};
  for (let j = 0; j < n; j++) ej['u' + i + 'e' + j] = true;
  return { ej, n };
};

test('estrellasDe: 80 % o más da 3, 50 % o más da 2 y lo demás 1', () => {
  const p = cargarPagina();
  const casos = [[5, 5, 3], [5, 4, 3], [10, 8, 3], [10, 7, 2], [5, 3, 2], [4, 2, 2], [5, 2, 1], [5, 0, 1]];
  for (const [total, primeros, esperado] of casos) {
    assert.equal(p.evaluar(`estrellasDe(${total}, ${primeros})`), esperado, `${primeros} de ${total}`);
  }
});

test('una zona que no está pasada no tiene estrellas', () => {
  const p = conProgreso({});
  assert.equal(p.evaluar('estrellasZona(0)'), null);
});

test('una zona pasada sin registro de fallos (progreso viejo) tiene 3 estrellas', () => {
  const base = cargarPagina();
  const { ej } = zonaCompleta(base, 0);
  const p = conProgreso({ ej, ev: { u0: { score: 5, total: 5, pasada: true } } });
  assert.equal(p.evaluar('estrellasZona(0)'), 3);
});

test('una zona pasada con fallos en todos los ejercicios tiene 1 estrella', () => {
  const base = cargarPagina();
  const { ej, n } = zonaCompleta(base, 0);
  const fallos = {};
  for (let j = 0; j < n; j++) fallos['u0e' + j] = 1;
  const p = conProgreso({ ej, fallos, ev: { u0: { score: 5, total: 5, pasada: true } } });
  assert.equal(p.evaluar('estrellasZona(0)'), 1);
});

test('cada respuesta equivocada suma un fallo', () => {
  const p = conProgreso({});
  const [i, j] = buscar(p, 'quiz');
  const mal = p.evaluar(`(UNIDADES[${i}].ejercicios[${j}].a + 1) % UNIDADES[${i}].ejercicios[${j}].o.length`);
  p.evaluar(`quizEx(${i}, ${j}, ${mal})`);
  p.evaluar(`quizEx(${i}, ${j}, ${mal})`);
  assert.equal(copia(p.evaluar('S')).fallos['u' + i + 'e' + j], 2);
  assert.equal(JSON.parse(p.almacen.get('escuelita-v2')).fallos['u' + i + 'e' + j], 2, 'Se guarda');
});

test('equivocarse en un ejercicio ya resuelto no suma fallos', () => {
  const p = conProgreso({});
  const [i, j] = buscar(p, 'quiz');
  p.evaluar(`quizEx(${i}, ${j}, UNIDADES[${i}].ejercicios[${j}].a)`);
  p.evaluar(`sumarFallo(${i}, ${j})`);
  assert.equal((copia(p.evaluar('S')).fallos || {})['u' + i + 'e' + j], undefined);
});

test('tocar Revisar sin terminar no cuenta como fallo', () => {
  const p = conProgreso({});
  const clas = buscar(p, 'clasificar') || buscar(p, 'emparejar');
  p.evaluar(`asigRevisar(${clas[0]}, ${clas[1]})`);
  const orden = buscar(p, 'orden');
  p.evaluar(`ordRevisar(${orden[0]}, ${orden[1]})`);
  assert.deepEqual(copia(p.evaluar('S')).fallos || {}, {});
  assert.match(p.elementos['fb-u' + clas[0] + 'e' + clas[1]].innerHTML, /Todavía faltan/);
});

test('una respuesta equivocada de completar suma un fallo', () => {
  const p = conProgreso({});
  const c = buscar(p, 'completar');
  if (!c) return;
  const mal = p.evaluar(`(UNIDADES[${c[0]}].ejercicios[${c[1]}].a + 1) % UNIDADES[${c[0]}].ejercicios[${c[1]}].o.length`);
  p.evaluar(`compElegir(${c[0]}, ${c[1]}, ${mal})`);
  assert.equal(copia(p.evaluar('S')).fallos['u' + c[0] + 'e' + c[1]], 1);
});
