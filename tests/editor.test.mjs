// Pruebas del editor de código: colores, errores en vivo, autocompletado, sangría y pares automáticos.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia, js } from './helpers/pagina.mjs';

const p = cargarPagina();
const llamar = (fn, ...args) => copia(p.evaluar(fn + '(' + args.map((a) => JSON.stringify(a)).join(',') + ')'));

/* ---------- Errores en vivo ---------- */

test('los errores en vivo dicen la línea y qué pasa', () => {
  assert.equal(llamar('errorEnVivo', 'print("Hola")'), null);
  assert.deepEqual(
    { ...llamar('errorEnVivo', 'print("Hola")\nprint("Adiós)'), mensaje: undefined },
    { linea: 2, mensaje: undefined },
  );
  assert.match(llamar('errorEnVivo', 'print("Hola)').mensaje, /comillas/);
  assert.equal(llamar('errorEnVivo', 'for i in range(2):\nprint("x")').linea, 1);
  assert.equal(llamar('errorEnVivo', 'x = 1\nprint(y)').linea, 2);
});

/* ---------- Autocompletado ---------- */

const nombres = (s) => (s ? s.lista.map((x) => x.t) : []);

test('sugiere print al escribir "pr" y reemplaza lo escrito', () => {
  const s = llamar('sugerencias', 'pr', 2, false);
  assert.equal(nombres(s)[0], 'print');
  assert.deepEqual([s.desde, s.hasta], [0, 2]);
  assert.equal(s.lista[0].ins, 'print("")');
  assert.equal(s.lista[0].ins.slice(0, s.lista[0].cur), 'print("', 'El cursor queda entre las comillas');
});

test('sugiere aunque empiece con mayúscula, con la forma correcta', () => {
  assert.equal(nombres(llamar('sugerencias', 'Pri', 3, false))[0], 'print');
});

test('no sugiere dentro de comillas, comentarios, a media palabra ni con una sola letra', () => {
  assert.equal(llamar('sugerencias', 'print("pr', 9, false), null);
  assert.equal(llamar('sugerencias', '# pr', 4, false), null);
  assert.equal(llamar('sugerencias', 'prx', 2, false), null);
  assert.equal(llamar('sugerencias', 'p', 1, false), null);
});

test('los comandos del robot solo se sugieren en el reto del robot', () => {
  assert.deepEqual(nombres(llamar('sugerencias', 'av', 2, true)), ['avanzar']);
  assert.equal(llamar('sugerencias', 'av', 2, false), null);
  assert.deepEqual(nombres(llamar('sugerencias', 'gi', 2, true)).sort(), ['girar_derecha', 'girar_izquierda']);
});

test('sugiere las variables de su propio código', () => {
  const src = 'llueve = True\nfor vuelta in range(2):\n    print(ll';
  assert.ok(nombres(llamar('sugerencias', src, src.length, false)).includes('llueve'));
  const src2 = 'for vuelta in range(2):\n    print(vu';
  assert.ok(nombres(llamar('sugerencias', src2, src2.length, false)).includes('vuelta'));
});

test('una palabra ya completa sin nada que agregar no se sugiere', () => {
  assert.ok(!nombres(llamar('sugerencias', 'x = True', 8, false)).includes('True'));
});

/* ---------- Comillas de la tableta ---------- */

test('las comillas tipográficas de la tableta se vuelven comillas de Python', () => {
  assert.equal(llamar('normalizarComillas', 'print(“Hola”) ‘a’'), 'print("Hola") \'a\'');
});

/* ---------- CodeMirror ---------- */

test('CodeMirror se carga con versiones fijas y las mismas dependencias para todas las piezas', () => {
  const V = copia(p.evaluar('CM_VERSIONES'));
  for (const [paquete, version] of Object.entries(V)) assert.match(version, /^\d+\.\d+\.\d+$/, paquete);
  const mapa = copia(p.evaluar('mapaCM()')).imports;
  assert.deepEqual(Object.keys(mapa).sort(), Object.keys(V).sort(), 'Todas las piezas están en el mapa');
  const vista = mapa['@codemirror/view'];
  assert.ok(vista.startsWith('https://esm.sh/@codemirror/view@' + V['@codemirror/view'] + '?external='));
  for (const paquete of ['@codemirror/state', '@codemirror/language', '@lezer/common']) {
    assert.ok(vista.includes(paquete), 'La vista debe usar la copia compartida de ' + paquete);
  }
});

test('el autocompletado de CodeMirror usa las sugerencias del taller', () => {
  const ctx = '({state: {doc: {toString: () => "pr"}}, pos: 2})';
  const r = p.evaluar(`fuenteTuli(${ctx}, 0)`);
  assert.deepEqual([r.from, r.to, r.options[0].label], [0, 2, 'print']);
  assert.equal(typeof r.options[0].apply, 'function');
  assert.equal(p.evaluar('fuenteTuli({state: {doc: {toString: () => "x = 1"}}, pos: 5}, 0)'), null);
});

test('CodeMirror marca el error en la línea que dice el intérprete', () => {
  const q = cargarPagina();
  q.evaluar('abrirCodigo(0)');
  const doc = `(() => {
    const t = 'print("Hola")\\n    print("Adiós)';
    const ls = t.split('\\n');
    return {toString: () => t, lines: ls.length,
      line: (n) => { const from = ls.slice(0, n - 1).reduce((a, l) => a + l.length + 1, 0); return {from, to: from + ls[n - 1].length, text: ls[n - 1]}; }};
  })()`;
  const d = copia(q.evaluar(`diagnosticosTuli(${doc}, 0)`));
  assert.equal(d.length, 1);
  assert.equal(d[0].severity, 'error');
  assert.equal(d[0].from, 'print("Hola")\n    '.length, 'Empieza donde empieza el texto, sin la sangría');
  assert.match(d[0].message, /^Línea 2:/);
  assert.match(q.elementos.aviso0.innerHTML, /Línea 2/, 'También se ve en el aviso de abajo (en tableta no hay mouse)');
});

/* ---------- El cuadro de texto simple (si CodeMirror no carga) ---------- */

test('el reto abre con el aviso de errores y las teclas rápidas', () => {
  const q = cargarPagina();
  q.evaluar('abrirCodigo(0)');
  const modal = q.elementos['cod-modal'].innerHTML;
  for (const id of ['edcaja0', 'gut0', 'ed0', 'aviso0', 'teclas0']) assert.ok(modal.includes('id="' + id + '"'), 'Falta ' + id);
  assert.match(modal, /autocapitalize="off"/);
  assert.equal(q.elementos.aviso0.innerHTML, '', 'El código inicial no tiene errores');
});

test('sin CodeMirror, el error se marca en el número de línea y en el aviso', () => {
  const q = cargarPagina();
  q.evaluar('abrirCodigo(0)');
  q.evaluar('codEdit[0] = \'print("Hola")\\nprint("Adiós)\'; ed0 = document.getElementById("ed0"); ed0.value = codEdit[0]; codRevisar(0)');
  assert.match(q.elementos.aviso0.innerHTML, /Línea 2/);
  assert.match(q.elementos.aviso0.innerHTML, /comillas/);
  assert.match(q.elementos.gut0.innerHTML, /<div class="err">2<\/div>/);
  q.evaluar('codReset(0)');
  assert.equal(q.elementos.aviso0.innerHTML, '', 'Reiniciar quita el error');
});

test('el editor usa el resaltado del Plano azul y botones con íconos SVG', () => {
  assert.match(js, /function estiloCodigo\(cm\)/);
  assert.match(js, /HighlightStyle\.define/);
  assert.match(js, /import\('@lezer\/highlight'\)/);
  assert.doesNotMatch(js, />▶ Ejecutar<|>↺ Reiniciar<|>⚠ /);
});
