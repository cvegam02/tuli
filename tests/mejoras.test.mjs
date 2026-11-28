// Pruebas de la historia: Tuli gana 7 mejoras de robot (ya no es mago).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia, js } from './helpers/pagina.mjs';
import { PERSONALIDAD } from '../api/_tuli.js';

const MAGO = /sombrero|bast[oó]n|capa de taller|\bmago\b|placa de engranajes|ojos de cristal/i;

test('Tuli tiene 7 mejoras de robot en orden', () => {
  const p = cargarPagina();
  const M = copia(p.evaluar('MEJORAS'));
  assert.deepEqual(M.map(m => m.k), ['chip', 'panel', 'base', 'ojos', 'brazos', 'antenas', 'escaner']);
  for (const m of M) {
    for (const campo of ['n', 'd', 'logro', 'concepto']) assert.ok(m[campo] && m[campo].length > 5, m.k + ' sin ' + campo);
  }
});

test('eqActual usa las mejoras nuevas', () => {
  const p = cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, cod: {}, ev: { u0: { score: 5, total: 5, pasada: true } } }) } });
  assert.deepEqual(copia(p.evaluar('eqActual()')), { chip: true, panel: false, base: false, ojos: false, brazos: false, antenas: false, escaner: false });
  assert.equal(p.evaluar('mejorasInstaladas()'), 1);
});

test('ya no queda la historia de mago en la página ni en Tuli', () => {
  assert.doesNotMatch(js, MAGO);
  assert.doesNotMatch(PERSONALIDAD, MAGO);
});

test('la personalidad de Tuli conoce sus mejoras', () => {
  for (const m of ['chip cerebro', 'panel de pasos', 'base flotante', 'ojos sensores', 'brazos con pinza', 'antenas dobles', 'escáner de errores']) {
    assert.ok(PERSONALIDAD.toLowerCase().includes(m), 'Falta ' + m);
  }
});
