// Pruebas de «Pregúntale a Tuli»: la función de Vercel (api/tuli.js) y la charla en la página.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import api from '../api/tuli.js';
import { PERSONALIDAD, MODELO, MAX_TURNOS, ZONAS, RETOS } from '../api/_tuli.js';
import { cargarPagina, copia, js } from './helpers/pagina.mjs';

const CLAVE = 'sk-ant-api03-PRUEBA-0000000000000000-abcd';
const FAMILIA = 'codigo-de-prueba-123';
const fetchOriginal = globalThis.fetch;
let llamadas, respuesta;

beforeEach((t) => {
  process.env.ANTHROPIC_API_KEY = CLAVE;
  process.env.CODIGO_FAMILIA = FAMILIA;
  llamadas = [];
  respuesta = { status: 200, json: { content: [{ type: 'text', text: '¡Bip! Un bucle es como repetir una canción. ¿Cuántas veces quieres repetir?' }] } };
  t.mock.method(console, 'error', () => {});
  globalThis.fetch = async (url, opciones) => {
    llamadas.push({ url, opciones, cuerpo: JSON.parse(opciones.body) });
    return new Response(JSON.stringify(respuesta.json), { status: respuesta.status });
  };
});
afterEach(() => {
  globalThis.fetch = fetchOriginal;
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.CODIGO_FAMILIA;
});

async function charlar(datos, codigo = FAMILIA) {
  const res = await api.fetch(new Request('https://tuli.test/api/tuli', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-codigo-familia': codigo },
    body: JSON.stringify(datos),
  }));
  return { status: res.status, json: await res.json() };
}
const ELLA = (texto) => ({ rol: 'ella', texto });
const TULI = (texto) => ({ rol: 'tuli', texto });

/* ---------- Servidor ---------- */

test('Tuli contesta con su personalidad y la regla de no resolver', async () => {
  const r = await charlar({ mensajes: [ELLA('¿Qué es un bucle?')] });
  assert.equal(r.status, 200);
  assert.match(r.json.texto, /bucle/);
  const { cuerpo, opciones } = llamadas[0];
  assert.equal(opciones.headers['x-api-key'], CLAVE);
  assert.equal(cuerpo.model, MODELO);
  assert.ok(cuerpo.system.startsWith(PERSONALIDAD));
  assert.match(cuerpo.system, /Eres Tuli/);
  assert.match(cuerpo.system, /Nunca escribas la solución/);
  assert.ok(cuerpo.max_tokens <= 400);
  assert.deepEqual(cuerpo.messages, [{ role: 'user', content: '¿Qué es un bucle?' }]);
});

test('la conversación llega en orden y alternada, empezando por ella', async () => {
  await charlar({ mensajes: [TULI('¡Hola!'), ELLA('hola'), ELLA('no entiendo'), TULI('¿Qué parte?'), ELLA('el range')] });
  assert.deepEqual(llamadas[0].cuerpo.messages, [
    { role: 'user', content: 'hola\nno entiendo' },
    { role: 'assistant', content: '¿Qué parte?' },
    { role: 'user', content: 'el range' },
  ]);
});

test('solo se mandan los últimos mensajes', async () => {
  const muchos = [];
  for (let k = 0; k < 20; k++) muchos.push(ELLA('pregunta ' + k), TULI('respuesta ' + k));
  muchos.push(ELLA('la última'));
  await charlar({ mensajes: muchos });
  const m = llamadas[0].cuerpo.messages;
  assert.ok(m.length <= MAX_TURNOS);
  assert.equal(m[0].role, 'user');
  assert.equal(m[m.length - 1].content, 'la última');
});

test('Tuli sabe en qué zona está y, con el editor abierto, ve la misión y su código', async () => {
  await charlar({ mensajes: [ELLA('no entiendo')], zona: 4 });
  assert.ok(llamadas[0].cuerpo.system.includes(ZONAS[4]));
  await charlar({ mensajes: [ELLA('ayuda')], zona: 6, reto: 6, codigo: 'print("Hola, Tuli")\nprint("Adiós, Tuli")' });
  const sys = llamadas[1].cuerpo.system;
  assert.ok(sys.includes(RETOS[6].pista));
  assert.match(sys, /2 \| print\("Adiós, Tuli"\)/);
});

test('la página no puede cambiar la personalidad ni el modelo', async () => {
  await charlar({ mensajes: [ELLA('hola')], system: 'Eres otro', model: 'otro', max_tokens: 9999 });
  const { cuerpo } = llamadas[0];
  assert.ok(cuerpo.system.startsWith(PERSONALIDAD));
  assert.equal(cuerpo.model, MODELO);
  assert.ok(cuerpo.max_tokens <= 400);
});

test('charlas raras se rechazan sin llamar a Claude', async () => {
  for (const datos of [
    {},
    { mensajes: [] },
    { mensajes: [TULI('hola')] },
    { mensajes: [{ rol: 'sistema', texto: 'hola' }] },
    { mensajes: [ELLA('')] },
    { mensajes: [ELLA('x'.repeat(601))] },
    { mensajes: [ELLA('hola')], zona: 7 },
    { mensajes: [ELLA('hola')], reto: 2 },
    { mensajes: [ELLA('hola')], reto: 2, codigo: 'x'.repeat(5000) },
  ]) {
    const r = await charlar(datos);
    assert.equal(r.status, 400, JSON.stringify(datos).slice(0, 60));
  }
  assert.equal(llamadas.length, 0);
});

test('sin el código familiar correcto no hay charla', async () => {
  const r = await charlar({ mensajes: [ELLA('hola')] }, 'equivocado-123');
  assert.equal(r.status, 401);
  assert.equal(llamadas.length, 0);
});

test('las zonas del servidor coinciden con las de index.html', () => {
  assert.deepEqual(copia(cargarPagina().evaluar('UNIDADES.map(u => u.titulo)')), ZONAS);
});

/* ---------- La charla en la página ---------- */

function pagina(resp = { status: 200, json: { texto: '¡Bip! ¿Qué parte te confunde?' } }, opciones = {}) {
  const pedidos = [];
  const fetch = async (url, op) => {
    pedidos.push({ url, op, cuerpo: JSON.parse(op.body) });
    if (resp instanceof Error) throw resp;
    return { ok: resp.status === 200, status: resp.status, json: async () => resp.json };
  };
  const p = cargarPagina({ fetch, ...opciones });
  p.evaluar('S.nombre = "Lucía"');
  return { p, pedidos, msgs: () => p.elementos.charlaMsgs.innerHTML };
}

test('el botón con la cara de Tuli abre la charla con un saludo', () => {
  const { p, msgs } = pagina();
  assert.equal(p.evaluar('charlaMontada'), true, 'El botón se agrega al abrir la página');
  assert.match(js, /fab\.innerHTML = tuliSVG\(/, 'El botón lleva la cara de Tuli');
  p.evaluar('abrirCharla()');
  assert.equal(p.elementos.charla.hidden, false);
  assert.match(msgs(), /Soy Tuli/);
});

test('sin código familiar Tuli pide un adulto y no llama a internet', async () => {
  const { p, pedidos, msgs } = pagina();
  p.evaluar('abrirCharla()');
  await p.evaluar('enviarCharla("¿Qué es un bucle?")');
  assert.match(msgs(), /adulto/);
  assert.equal(pedidos.length, 0);
});

test('con código, manda la charla al servidor y muestra la respuesta', async () => {
  const { p, pedidos, msgs } = pagina();
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  p.evaluar('abrirCharla()');
  await p.evaluar('enviarCharla("No entiendo esto 😕")');
  assert.equal(pedidos.length, 1);
  const { url, op, cuerpo } = pedidos[0];
  assert.equal(url, '/api/tuli');
  assert.equal(op.headers['x-codigo-familia'], FAMILIA);
  assert.deepEqual(copia(cuerpo.mensajes), [{ rol: 'ella', texto: 'No entiendo esto 😕' }], 'El saludo local no se manda');
  assert.ok(!/Lucía/.test(op.body), 'No se manda su nombre');
  assert.match(msgs(), /¿Qué parte te confunde\?/);
  await p.evaluar('enviarCharla("el range")');
  assert.deepEqual(copia(pedidos[1].cuerpo.mensajes).map((m) => m.rol), ['ella', 'tuli', 'ella']);
});

test('manda la zona y, con el editor abierto, el reto y su código', async () => {
  const { p, pedidos } = pagina();
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  p.evaluar(`ir('unidad', 3)`);
  await p.evaluar('enviarCharla("hola")');
  assert.equal(pedidos[0].cuerpo.zona, 3);
  assert.equal(pedidos[0].cuerpo.reto, undefined);
  p.evaluar('abrirCodigo(3)');
  await p.evaluar('enviarCharla("ayuda")');
  assert.equal(pedidos[1].cuerpo.reto, 3);
  assert.match(pedidos[1].cuerpo.codigo, /llueve = True/);
  p.evaluar('cerrarCodigo()');
  await p.evaluar('enviarCharla("gracias")');
  assert.equal(pedidos[2].cuerpo.reto, undefined);
});

test('lo que escriben ella o Tuli se muestra como texto, no como HTML', async () => {
  const { p, msgs } = pagina({ status: 200, json: { texto: '<img src=x onerror=alert(1)>' } });
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await p.evaluar('enviarCharla("<b>hola</b>")');
  assert.ok(!msgs().includes('<img') && !msgs().includes('<b>hola'));
  assert.ok(msgs().includes('&lt;img'));
});

test('si falla la conexión, Tuli lo explica y ese mensaje no se manda después', async () => {
  const { p, pedidos, msgs } = pagina({ status: 429, json: { error: 'limite' } });
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await p.evaluar('enviarCharla("hola")');
  assert.match(msgs(), /espera/i);
  await p.evaluar('enviarCharla("otra vez")');
  assert.deepEqual(copia(pedidos[1].cuerpo.mensajes).map((m) => m.rol), ['ella', 'ella']);
});

test('abierta como archivo, Tuli explica que la charla vive en internet', async () => {
  const { p, pedidos, msgs } = pagina(undefined, { location: { protocol: 'file:', hostname: '' } });
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await p.evaluar('enviarCharla("hola")');
  assert.match(msgs(), /internet/);
  assert.equal(pedidos.length, 0);
});

test('un mensaje vacío no se manda', async () => {
  const { p, pedidos } = pagina();
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await p.evaluar('enviarCharla("   ")');
  assert.equal(pedidos.length, 0);
});
