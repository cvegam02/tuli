// Pruebas de estructura de index.html (contenido y piezas de la página).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { cargarPagina } from './helpers/pagina.mjs';
import { fileURLToPath } from 'node:url';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');
const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));

const constante = (nombre) => {
  const ini = js.indexOf('const ' + nombre + ' = [');
  assert.ok(ini >= 0, 'No encontré ' + nombre);
  const fin = js.indexOf('\n];', ini) + 3;
  return new Function(js.slice(ini, fin) + '\nreturn ' + nombre + ';')();
};

test('el script de la página compila sin errores de sintaxis', () => {
  assert.doesNotThrow(() => new Function(js));
});

test('cada una de las 7 zonas tiene al menos un video', () => {
  const VIDEOS = constante('VIDEOS');
  assert.equal(VIDEOS.length, 7);
  VIDEOS.forEach((v, i) => assert.match(v, /<a href="https:\/\//, 'Zona ' + (i + 1) + ' sin video'));
});

test('los enlaces de video abren en otra pestaña', () => {
  const VIDEOS = constante('VIDEOS');
  const enlaces = VIDEOS.join('').match(/<a [^>]*>/g);
  enlaces.forEach((a) => assert.match(a, /target="_blank"/, a));
});

test('la página no depende de window.claude ni de la voz', () => {
  for (const s of ["use('sample')", "use('tts')", "use('dictation')", 'htmlTutor', 'enviarTutor', 'PROMPT_TUTOR']) {
    assert.ok(!js.includes(s), 'Todavía aparece: ' + s);
  }
  const css = readFileSync(fileURLToPath(new URL('../estilos.css', import.meta.url)), 'utf8');
  assert.ok(!/\.chat\{/.test(html + css), 'Quedan estilos del chat');
});

test('Tuli da una pista en cada zona y saluda en el tablero', () => {
  assert.equal(constante('TULI_PISTA').length, 7);
  assert.ok(js.includes('tuliHTML(TULI_PISTA[i])'), 'La zona no muestra la pista de Tuli');
  assert.match(js, /\? TULI_HOLA\s*:/, 'El tablero no usa TULI_HOLA');
});

test('los íconos son SVG con aria-hidden y existen todos los que usa la página', () => {
  const ini = js.indexOf('const ICONOS = {');
  assert.ok(ini >= 0, 'No encontré ICONOS');
  const usados = [...js.matchAll(/icono\('([a-z-]+)'/g)].map(m => m[1]);
  const definidos = [...js.slice(ini, js.indexOf('\n};', ini)).matchAll(/^\s*'?([a-z-]+)'?\s*:/gm)].map(m => m[1]);
  for (const u of usados) assert.ok(definidos.includes(u), 'Falta el ícono ' + u);
  assert.match(js, /function icono\(nombre, clase = ''\)\{\s*return `<svg[^`]*aria-hidden="true"/);
});

const raiz = (r) => fileURLToPath(new URL('../' + r, import.meta.url));

test('las imágenes de Tuli son WebP livianas y ya no quedan las de mago', () => {
  for (const r of ['img/tuli-0.webp', 'img/tuli-1.webp', 'img/tuli-2.webp', 'img/tuli-3.webp', 'img/tuli-4.webp', 'img/tuli-5.webp', 'img/tuli-6.webp', 'img/tuli-cara.webp', 'img/tuli-habla.webp']) {
    assert.ok(existsSync(raiz(r)), 'Falta ' + r);
    assert.ok(statSync(raiz(r)).size < 150 * 1024, r + ' pesa demasiado');
  }
  for (let n = 0; n <= 6; n++) assert.ok(!existsSync(raiz(`img/tuli-${n}.png`)), 'Queda img/tuli-' + n + '.png');
  assert.match(js, /tresVistas: false/);
  assert.doesNotMatch(js, /tuli-7/);
});

test('el video final existe y se descarga solo al verlo', () => {
  assert.ok(existsSync(raiz('video/tuli-completo.mp4')));
  assert.match(js, /preload="metadata"/);
  assert.match(js, /playsinline/);
});

test('la charla usa la cara de Tuli', () => {
  const p = cargarPagina();
  const cara = p.evaluar('tuliCara()');
  assert.match(cara, /src="img\/tuli-cara\.webp"/);
  assert.match(cara, /alt=""/);
});
