// Pruebas del CSS: vive en estilos.css, con los colores del Plano azul y contraste suficiente.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { html } from './helpers/pagina.mjs';

const css = readFileSync(fileURLToPath(new URL('../estilos.css', import.meta.url)), 'utf8');

const tokens = Object.fromEntries([...css.match(/:root\s*\{[^}]*\}/)[0].matchAll(/--([a-z-]+)\s*:\s*(#[0-9A-Fa-f]{6})/g)].map(m => [m[1], m[2]]));
const luz = (hex) => {
  const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('el CSS vive en estilos.css y la página lo enlaza', () => {
  assert.ok(!/<style>/.test(html), 'Todavía hay un bloque <style> en index.html');
  assert.match(html, /<link rel="stylesheet" href="estilos\.css\?v=\d+">/, 'Con versión, para que el navegador no use un CSS viejo');
});

test('estilos.css define los colores del Plano azul', () => {
  for (const t of ['plano', 'plano-linea', 'plano-sombra', 'papel', 'tinta', 'cobre', 'cobre-hondo', 'cian', 'oro', 'lavanda', 'bien', 'mal']) {
    assert.ok(tokens[t], 'Falta --' + t);
  }
});

test('los textos tienen contraste de al menos 4.5 a 1', () => {
  const pares = [
    ['tinta', 'papel'], ['cobre', 'papel'], ['bien', 'papel'], ['mal', 'papel'],
    ['oro', 'plano'], ['lavanda', 'plano'], ['papel', 'plano'], ['tinta', 'cian'], ['tinta', 'oro'],
  ];
  for (const [a, b] of pares) {
    const r = contraste(tokens[a], tokens[b]);
    assert.ok(r >= 4.5, `--${a} sobre --${b}: ${r.toFixed(2)}`);
  }
  assert.ok(contraste('#FFFFFF', tokens.cobre) >= 4.5, 'Texto blanco en el botón principal');
});

test('ya no hay vidrio, violeta ni las fuentes viejas', () => {
  assert.doesNotMatch(css, /backdrop-filter/);
  assert.doesNotMatch(css, /#6C5CE7|#4B3FBF|#8B5CF6/i);
  assert.doesNotMatch(css + html, /family=Sora|family=Nunito/);
  assert.match(css, /Grandstander/);
  assert.match(css, /Lexend/);
  assert.doesNotMatch(css, /Shantell Sans/, 'La letra de mano era difícil de leer: se usa Lexend');
});

test('se respeta reducir movimiento y el foco se ve', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /:focus-visible/);
});

test('no quedan estilos de pantallas viejas', () => {
  for (const viejo of ['.xpbar', '.tuli-panel', '.mision-grande', '.pieza', '.hero', '.aurora', '.nodo', '.misiones-tit']) {
    assert.ok(!css.includes(viejo + '{') && !css.includes(viejo + ' ') && !css.includes(viejo + ','), 'Queda ' + viejo);
  }
});

test('la animación del sello se apaga con movimiento reducido', () => {
  assert.match(css, /@keyframes cae-sello/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.sello-premio\{animation:none/);
});

test('el foco del teclado se distingue de la zona actual y se ve sobre papel', () => {
  const regla = (sel) => (css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\{([^}]*)\\}')) || [])[1] || '';
  assert.doesNotMatch(regla('.zona.actual'), /outline/, 'La zona actual no debe usar el mismo anillo que el foco');
  assert.match(css, /\.charla :focus-visible/);
  assert.match(css, /\.cm-left :focus-visible/);
});

test('el texto secundario sobre el fondo azul se distingue con claridad (7 a 1)', () => {
  for (const t of ['lavanda', 'oro', 'papel']) {
    const r = contraste(tokens[t], tokens.plano);
    assert.ok(r >= 7, `--${t} sobre --plano: ${r.toFixed(2)}`);
  }
  assert.doesNotMatch(css, /body\{[^}]*linear-gradient\(var\(--plano-linea\)/, 'La cuadrícula del fondo debe ser tenue');
});
