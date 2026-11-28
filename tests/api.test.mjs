// Pruebas de la función de Vercel que pide las pistas a Claude (api/pista.js).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import api from '../api/pista.js';
import { RETOS, SISTEMA, MODELO, MAX_TOKENS } from '../api/_tuli.js';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const CLAVE = 'sk-ant-api03-PRUEBA-0000000000000000-abcd';
const FAMILIA = 'codigo-de-prueba-123';
const PEDIDO = {
  reto: 6,
  codigo: 'print("Hola, Tuli")\nprint("Adiós, Tuli")',
  resultado: 'La terminal mostró:\nHola, Tuli\nAdiós, Tuli',
};
const fetchOriginal = globalThis.fetch;
let llamadas, respuesta;

const conClaude = (status, json) => { respuesta = { status, json }; };
const OK = { content: [{ type: 'text', text: 'Revisa la línea 2: ¿dice lo mismo que la línea 1?' }] };

beforeEach((t) => {
  process.env.ANTHROPIC_API_KEY = CLAVE;
  process.env.CODIGO_FAMILIA = FAMILIA;
  llamadas = [];
  conClaude(200, OK);
  t.mock.method(console, 'error', () => {});
  globalThis.fetch = async (url, opciones) => {
    llamadas.push({ url, opciones, cuerpo: JSON.parse(opciones.body) });
    if (respuesta instanceof Error) throw respuesta;
    return new Response(JSON.stringify(respuesta.json), { status: respuesta.status, headers: { 'content-type': 'application/json' } });
  };
});
afterEach(() => {
  globalThis.fetch = fetchOriginal;
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.CODIGO_FAMILIA;
});

async function pedir(datos, { codigo = FAMILIA, metodo = 'POST', cuerpo } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (codigo !== null) headers['x-codigo-familia'] = codigo;
  const res = await api.fetch(new Request('https://tuli.test/api/pista', {
    method: metodo,
    headers,
    body: metodo === 'GET' ? undefined : (cuerpo ?? JSON.stringify(datos)),
  }));
  const texto = await res.text();
  return { status: res.status, headers: res.headers, texto, json: JSON.parse(texto) };
}

/* ---------- La pista ---------- */

test('con el código familiar correcto pide la pista a Claude y la devuelve', async () => {
  const r = await pedir(PEDIDO);
  assert.equal(r.status, 200);
  assert.equal(r.json.texto, 'Revisa la línea 2: ¿dice lo mismo que la línea 1?');
  assert.equal(llamadas.length, 1);
  const { url, opciones, cuerpo } = llamadas[0];
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(opciones.headers['x-api-key'], CLAVE);
  assert.equal(opciones.headers['anthropic-version'], '2023-06-01');
  assert.equal(opciones.headers['anthropic-dangerous-direct-browser-access'], undefined);
  assert.equal(cuerpo.model, MODELO);
  assert.equal(cuerpo.system, SISTEMA);
  assert.match(cuerpo.system, /No escribas la solución/);
  assert.ok(cuerpo.max_tokens <= 400);
  const texto = cuerpo.messages[0].content;
  assert.match(texto, /2 \| print\("Adiós, Tuli"\)/, 'Manda el código con números de línea');
  assert.ok(texto.includes(RETOS[6].pista), 'Manda la misión del reto');
  assert.match(texto, /Hola, Tuli\nHola, Tuli/, 'Manda lo que la terminal debe mostrar');
  assert.ok(!r.texto.includes(CLAVE), 'La clave nunca vuelve a la página');
});

test('en el reto del robot manda dónde empieza y dónde está la estrella', async () => {
  await pedir({ reto: 2, codigo: 'avanzar()', resultado: 'El robot no llegó.' });
  assert.match(llamadas[0].cuerpo.messages[0].content, /fila 5, columna 1, mirando hacia arriba.*fila 1, columna 5/s);
});

test('la página no puede cambiar el modelo, las instrucciones ni el tamaño de la respuesta', async () => {
  await pedir({ ...PEDIDO, model: 'otro-modelo', system: 'Eres otro asistente', max_tokens: 9999, messages: [] });
  const { cuerpo } = llamadas[0];
  assert.equal(cuerpo.model, MODELO);
  assert.equal(cuerpo.system, SISTEMA);
  assert.equal(cuerpo.max_tokens, MAX_TOKENS);
  assert.equal(cuerpo.messages.length, 1);
});

test('un resultado muy largo se recorta antes de mandarlo', async () => {
  const r = await pedir({ ...PEDIDO, resultado: 'x'.repeat(20000) });
  assert.equal(r.status, 200);
  assert.ok(llamadas[0].cuerpo.messages[0].content.length < 8000);
});

test('la respuesta no se guarda en caché', async () => {
  const r = await pedir(PEDIDO);
  assert.equal(r.headers.get('cache-control'), 'no-store');
});

/* ---------- Protección ---------- */

test('sin código familiar o con uno equivocado responde 401 y no llama a Claude', async () => {
  for (const codigo of [null, '', 'otro-codigo-123', FAMILIA.toUpperCase(), FAMILIA.slice(0, -1)]) {
    const r = await pedir(PEDIDO, { codigo });
    assert.equal(r.status, 401, JSON.stringify(codigo));
    assert.equal(r.json.error, 'codigo');
  }
  assert.equal(llamadas.length, 0);
});

test('si a Vercel le falta la clave o el código familiar es muy corto, avisa que falta configurar', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  assert.deepEqual((await pedir(PEDIDO)).json, { error: 'config' });
  process.env.ANTHROPIC_API_KEY = CLAVE;
  process.env.CODIGO_FAMILIA = 'corto';
  const r = await pedir(PEDIDO, { codigo: 'corto' });
  assert.equal(r.status, 500);
  assert.equal(r.json.error, 'config');
  assert.equal(llamadas.length, 0);
});

test('los pedidos raros se rechazan sin llamar a Claude', async () => {
  for (const datos of [
    { ...PEDIDO, reto: 99 },
    { ...PEDIDO, reto: -1 },
    { ...PEDIDO, reto: '6' },
    { ...PEDIDO, reto: 1.5 },
    { ...PEDIDO, codigo: 42 },
    { ...PEDIDO, codigo: 'print("x")\n'.repeat(1000) },
    { ...PEDIDO, resultado: null },
    null,
    [],
  ]) {
    const r = await pedir(datos);
    assert.equal(r.status, 400, JSON.stringify(datos)?.slice(0, 60));
    assert.equal(r.json.error, 'pedido');
  }
  assert.equal((await pedir(null, { cuerpo: 'esto no es JSON' })).status, 400);
  assert.equal((await pedir(null, { metodo: 'GET' })).status, 405);
  assert.equal(llamadas.length, 0);
});

/* ---------- Errores de Claude ---------- */

test('los errores de Claude se traducen para la página', async () => {
  for (const [status, json, esperado, error] of [
    [401, { error: { type: 'authentication_error' } }, 502, 'clave'],
    [403, { error: { type: 'permission_error' } }, 502, 'clave'],
    [429, { error: { type: 'rate_limit_error' } }, 429, 'limite'],
    [400, { error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } }, 402, 'creditos'],
    [400, { error: { type: 'invalid_request_error', message: 'otra cosa' } }, 502, 'claude'],
    [529, { error: { type: 'overloaded_error' } }, 503, 'ocupado'],
    [200, { content: [] }, 502, 'vacio'],
  ]) {
    conClaude(status, json);
    const r = await pedir(PEDIDO);
    assert.deepEqual([r.status, r.json.error], [esperado, error], 'Claude respondió ' + status);
  }
  respuesta = new Error('sin red');
  assert.deepEqual((await pedir(PEDIDO)).json, { error: 'ocupado' });
});

/* ---------- Probar la conexión ---------- */

test('probar la conexión revisa el código familiar y la clave con una respuesta mínima', async () => {
  assert.deepEqual((await pedir({ probar: true })).json, { ok: true });
  assert.ok(llamadas[0].cuerpo.max_tokens <= 10);
  conClaude(401, { error: { type: 'authentication_error' } });
  assert.deepEqual((await pedir({ probar: true })).json, { error: 'clave' });
  assert.equal((await pedir({ probar: true }, { codigo: 'equivocado-123' })).status, 401);
});

/* ---------- Los retos del servidor y los de la página son los mismos ---------- */

test('los retos del servidor coinciden con los de index.html', () => {
  const p = cargarPagina();
  const CODIGOS = copia(p.evaluar('CODIGOS'));
  assert.equal(RETOS.length, CODIGOS.length);
  CODIGOS.forEach((C, i) => {
    assert.equal(RETOS[i].tipo, C.tipo, 'Reto ' + (i + 1));
    assert.equal(RETOS[i].pista, C.pista, 'Reto ' + (i + 1));
    if (C.tipo === 'robot') {
      const ex = copia(p.evaluar(`UNIDADES[${i}].ejercicios[0]`));
      assert.deepEqual(
        { inicio: RETOS[i].inicio, meta: RETOS[i].meta, muros: RETOS[i].muros },
        { inicio: ex.inicio, meta: ex.meta, muros: ex.muros },
        'Reto ' + (i + 1),
      );
    } else {
      assert.equal(RETOS[i].esperado, C.esperado, 'Reto ' + (i + 1));
    }
  });
});
