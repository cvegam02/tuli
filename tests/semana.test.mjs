// Pruebas de los días de taller (los sellos de la semana).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });

test('hoyLocal usa la fecha local aunque sea de noche', () => {
  const p = cargarPagina();
  assert.equal(p.evaluar('hoyLocal(new Date(2026, 10, 28, 23, 30))'), '2026-11-28');
  assert.equal(p.evaluar('hoyLocal(new Date(2026, 0, 5, 0, 5))'), '2026-01-05');
});

test('marcarDia no repite fechas y no cambia el arreglo original', () => {
  const p = cargarPagina();
  const r = copia(p.evaluar(`(() => { const a = ['2026-11-27']; const b = marcarDia(a, '2026-11-27'); const c = marcarDia(b, '2026-11-28'); return {a, b, c}; })()`));
  assert.deepEqual(r.a, ['2026-11-27']);
  assert.deepEqual(r.b, ['2026-11-27']);
  assert.deepEqual(r.c, ['2026-11-27', '2026-11-28']);
});

test('marcarDia acepta que no haya días guardados', () => {
  const p = cargarPagina();
  assert.deepEqual(copia(p.evaluar(`marcarDia(undefined, '2026-11-28')`)), ['2026-11-28']);
});

test('marcarDia conserva solo los 90 días más recientes', () => {
  const p = cargarPagina();
  const r = copia(p.evaluar(`(() => {
    let dias = [];
    for (let k = 0; k < 100; k++) dias = marcarDia(dias, fechaLocal(new Date(2026, 0, 1 + k)));
    return dias;
  })()`));
  assert.equal(r.length, 90);
  assert.equal(r[0], '2026-01-11');
  assert.equal(r[89], '2026-04-10');
});

test('la semana va de lunes a domingo aunque cruce de mes', () => {
  const p = cargarPagina();
  const s = copia(p.evaluar(`semanaActual('2026-12-02', ['2026-11-30', '2026-12-02', '2026-11-20'])`));
  assert.deepEqual(s.map(d => d.fecha), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  assert.deepEqual(s.map(d => d.letra), ['L', 'M', 'M', 'J', 'V', 'S', 'D']);
  assert.deepEqual(s.map(d => d.hecho), [true, false, true, false, false, false, false]);
  assert.deepEqual(s.map(d => d.esHoy), [false, false, true, false, false, false, false]);
});

test('si hoy es domingo, la semana empieza el lunes anterior', () => {
  const p = cargarPagina();
  const s = copia(p.evaluar(`semanaActual('2026-12-06', [])`));
  assert.equal(s[0].fecha, '2026-11-30');
  assert.equal(s[6].esHoy, true);
});

test('sin días guardados la semana sale vacía', () => {
  const p = cargarPagina();
  const s = copia(p.evaluar(`semanaActual('2026-11-28', undefined)`));
  assert.equal(s.length, 7);
  assert.ok(s.every(d => d.hecho === false));
});

test('completar un ejercicio marca el día de hoy', () => {
  const p = conProgreso({});
  const [i, j, a] = copia(p.evaluar(`(() => { for (let i = 0; i < UNIDADES.length; i++) { const j = UNIDADES[i].ejercicios.findIndex(e => e.t === 'quiz'); if (j >= 0) return [i, j, UNIDADES[i].ejercicios[j].a]; } })()`));
  p.evaluar(`quizEx(${i}, ${j}, ${a})`);
  const S = copia(p.evaluar('S'));
  assert.equal(S.ej['u' + i + 'e' + j], true);
  assert.deepEqual(S.dias, [p.evaluar('hoyLocal()')]);
  assert.deepEqual(JSON.parse(p.almacen.get('escuelita-v2')).dias, S.dias, 'Se guarda');
});

test('terminar el reto de código marca el día de hoy', () => {
  const p = conProgreso({});
  p.evaluar('codOk(0)');
  assert.deepEqual(copia(p.evaluar('S')).dias, [p.evaluar('hoyLocal()')]);
});

test('aprobar el reto final marca el día; reprobarlo no', () => {
  const p = conProgreso({});
  p.evaluar(`evState[0] = {sel: UNIDADES[0].evaluacion.map(q => (q.a + 1) % q.o.length), res: null}; evEntregar(0)`);
  assert.equal(copia(p.evaluar('S')).dias, undefined, 'Reprobar no cuenta como día de taller');
  p.evaluar(`evState[0] = {sel: UNIDADES[0].evaluacion.map(q => q.a), res: null}; evEntregar(0)`);
  assert.deepEqual(copia(p.evaluar('S')).dias, [p.evaluar('hoyLocal()')]);
});
