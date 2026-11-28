// Pruebas de la pantalla principal: Tuli en sus planos, la semana y las zonas con estrellas.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });
const app = (p) => p.elementos.app.innerHTML;
const pasada = { score: 5, total: 5, pasada: true };
// Solo los emojis que se usaban como íconos (piezas, candado, papás); los de las lecciones son contenido y se quedan.
const EMOJIS_ICONO = /🧙|🪄|🦾|🧥|📡|🔒|👪/u;

test('el tablero muestra la versión de Tuli y no muestra XP ni nivel', () => {
  const p = conProgreso({ ev: { u0: pasada } });
  assert.match(app(p), /versión 1 de 7/);
  assert.doesNotMatch(app(p), /XP|Nivel \d/);
});

test('las notas del plano señalan las mejoras puestas y la siguiente, no las lejanas', () => {
  const p = conProgreso({ ev: { u0: pasada } });
  assert.match(app(p), /nota-plano[^"]*hecha[^>]*>[\s\S]*?Chip cerebro/);
  assert.match(app(p), /Panel de pasos: zona 2/);
  assert.doesNotMatch(app(p), /Base flotante: zona 3/);
});

test('las zonas pasadas muestran sus estrellas con texto para lectores de pantalla', () => {
  const p = conProgreso({ ev: { u0: pasada } });
  assert.match(app(p), /aria-label="3 de 3 estrellas"/);
});

test('la zona actual muestra cuántos retos lleva y las bloqueadas dicen cuándo se abren', () => {
  const p = conProgreso({ ev: { u0: pasada }, ej: { u1e0: true } });
  assert.match(app(p), /zona actual[\s\S]*?1 de \d+ retos/);
  assert.match(app(p), /Se abre al terminar la 2/);
  assert.match(app(p), /<button class="zona bloq"[^>]*disabled/);
});

test('el botón principal es «Seguir armando» y lleva a la zona actual', () => {
  const p = conProgreso({ ev: { u0: pasada } });
  assert.match(app(p), /onclick="ir\('unidad',1\)"[^>]*>Seguir armando/);
});

test('con las 7 zonas pasadas, Tuli está completo y no hay botón de seguir', () => {
  const ev = {};
  for (let i = 0; i < 7; i++) ev['u' + i] = pasada;
  const p = conProgreso({ ev });
  assert.match(app(p), /Tuli está completo/);
  assert.match(app(p), /<video class="video-tuli" id="videoTablero"/);
  assert.doesNotMatch(app(p), /Seguir armando/);
  assert.match(app(p), /versión 7 de 7/);
});

test('la semana marca los días de taller y cuenta en singular o plural', () => {
  const uno = conProgreso({});
  const hoy = uno.evaluar('hoyLocal()');
  const p1 = conProgreso({ dias: [hoy] });
  assert.match(app(p1), /1 día de taller esta semana/);
  assert.equal((app(p1).match(/class="sello hecho/g) || []).length, 1);
  const p0 = conProgreso({ dias: [] });
  assert.match(app(p0), /0 días de taller esta semana/);
  assert.match(app(p0), /aria-current="date"/);
});

test('un progreso guardado sin días ni fallos se pinta sin errores', () => {
  const p = conProgreso({ ev: { u0: pasada, u1: pasada } });
  assert.match(app(p), /versión 2 de 7/);
  assert.match(app(p), /0 días de taller esta semana/);
});

test('el tablero y la bienvenida no usan emojis como íconos', () => {
  assert.doesNotMatch(app(cargarPagina()), EMOJIS_ICONO);
  assert.doesNotMatch(app(conProgreso({ ev: { u0: pasada } })), EMOJIS_ICONO);
});

test('el nombre se muestra como texto también en el tablero nuevo', () => {
  const p = conProgreso({ nombre: '<i>Lu</i>' });
  assert.ok(app(p).includes('Hola, &lt;i&gt;Lu&lt;/i&gt;'));
});
