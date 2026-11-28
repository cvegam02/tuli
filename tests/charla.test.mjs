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

test('Tuli sabe qué hay en su pantalla: inicio, zona o editor', async () => {
  await charlar({ mensajes: [ELLA('¿qué hago?')], pantalla: { tipo: 'inicio', zonasCompletas: 2, siguiente: 'Zona 3 · La mesa de los robots · Reto 1: Lleva al robot a la estrella', viendo: 'Siguiente misión ¡Vamos!' } });
  let sys = llamadas[0].cuerpo.system;
  assert.match(sys, /pantalla de inicio/);
  assert.match(sys, /NO dentro de una zona/);
  assert.match(sys, /Lleva al robot a la estrella/);
  assert.match(sys, /2 de 7 zonas/);
  assert.match(sys, /Pantalla de inicio \(el tablero\)/, 'Conoce cómo es el taller');
  assert.doesNotMatch(sys, /XP/, 'El tablero ya no tiene XP');

  await charlar({ mensajes: [ELLA('no entiendo')], pantalla: { tipo: 'zona', zona: 4, hechos: 2, totalEj: 6, falta: '¿Cuántas veces aplaude?', retoFinal: 'bloqueado', viendo: 'range(5) repite 5 veces' } });
  sys = llamadas[1].cuerpo.system;
  assert.ok(sys.includes(ZONAS[4]));
  assert.match(sys, /2 de 6 ejercicios/);
  assert.match(sys, /¿Cuántas veces aplaude\?/);
  assert.match(sys, /range\(5\) repite 5 veces/);
  assert.match(sys, /sigue bloqueado/);

  await charlar({ mensajes: [ELLA('ayuda')], pantalla: { tipo: 'editor', zona: 6, reto: 6, codigo: 'print("Hola, Tuli")\nprint("Adiós, Tuli")', terminal: '$ python3 reto.py Hola, Tuli Adiós, Tuli' } });
  sys = llamadas[2].cuerpo.system;
  assert.ok(sys.includes(RETOS[6].pista));
  assert.match(sys, /2 \| print\("Adiós, Tuli"\)/);
  assert.match(sys, /La terminal muestra: «\$ python3 reto\.py/);
});

test('sin pantalla, Tuli sabe que no sabe y pregunta', async () => {
  await charlar({ mensajes: [ELLA('hola')] });
  assert.match(llamadas[0].cuerpo.system, /No sabes qué tiene en pantalla/);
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
    { mensajes: [ELLA('hola')], pantalla: 'inicio' },
    { mensajes: [ELLA('hola')], pantalla: { tipo: 'cocina' } },
    { mensajes: [ELLA('hola')], pantalla: { tipo: 'zona', zona: 7, hechos: 0, totalEj: 6, retoFinal: 'bloqueado' } },
    { mensajes: [ELLA('hola')], pantalla: { tipo: 'zona', zona: 1, hechos: 0, totalEj: 6, retoFinal: 'quizás' } },
    { mensajes: [ELLA('hola')], pantalla: { tipo: 'editor', zona: 2, reto: 2 } },
    { mensajes: [ELLA('hola')], pantalla: { tipo: 'editor', zona: 2, reto: 2, codigo: 'x'.repeat(5000) } },
    { mensajes: [ELLA('hola')], pantalla: { tipo: 'inicio', viendo: 'x'.repeat(401) } },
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
  assert.match(js, /fab\.innerHTML = tuliCara\(/, 'El botón lleva la cara de Tuli');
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

test('manda qué hay en pantalla: inicio, zona, editor y panel', async () => {
  const { p, pedidos } = pagina();
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  p.evaluar(`ir('mapa')`);
  await p.evaluar('enviarCharla("hola")');
  let pant = copia(pedidos[0].cuerpo.pantalla);
  assert.equal(pant.tipo, 'inicio');
  assert.match(pant.siguiente, /Zona 1/);
  assert.equal(pant.zonasCompletas, 0);

  p.evaluar(`S.ej.u3e0 = true; ir('unidad', 3)`);
  await p.evaluar('enviarCharla("no entiendo")');
  pant = copia(pedidos[1].cuerpo.pantalla);
  assert.deepEqual([pant.tipo, pant.zona, pant.hechos, pant.retoFinal], ['zona', 3, 1, 'bloqueado']);
  assert.equal(pant.falta, p.evaluar('UNIDADES[3].ejercicios[1].q').replace(/\s+/g, ' ').trim().slice(0, 300));

  p.evaluar('abrirCodigo(3)');
  p.evaluar('document.getElementById("term3").textContent = "$ python3 reto.py\\nLlevo paraguas"');
  await p.evaluar('enviarCharla("ayuda")');
  pant = copia(pedidos[2].cuerpo.pantalla);
  assert.deepEqual([pant.tipo, pant.reto], ['editor', 3]);
  assert.match(pant.codigo, /llueve = True/);
  assert.match(pant.terminal, /Llevo paraguas/);

  p.evaluar(`cerrarCodigo(); ir('padres')`);
  await p.evaluar('enviarCharla("gracias")');
  assert.equal(pedidos[3].cuerpo.pantalla.tipo, 'papas');
});

test('lo que la página manda de la pantalla lo acepta el servidor', async () => {
  const { p, pedidos } = pagina();
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  for (const paso of [`ir('mapa')`, `ir('unidad', 2)`, 'abrirCodigo(2)', `cerrarCodigo(); ir('padres')`]) {
    p.evaluar(paso);
    await p.evaluar('enviarCharla("hola")');
  }
  for (const { cuerpo } of pedidos) {
    const r = await charlar(copia(cuerpo));
    assert.equal(r.status, 200, cuerpo.pantalla.tipo);
  }
});

test('lo que escriben ella o Tuli se muestra como texto, no como HTML', async () => {
  const { p, msgs } = pagina({ status: 200, json: { texto: '<img src=x onerror=alert(1)>' } });
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await p.evaluar('enviarCharla("<b>hola</b>")');
  assert.ok(!msgs().includes('<img src=x') && !msgs().includes('<b>hola'));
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
