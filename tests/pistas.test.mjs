// Pruebas de la revisión tolerante de los retos de código y de las pistas de Claude.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, html, js, copia } from './helpers/pagina.mjs';

const FAMILIA = 'codigo-de-prueba-123';

/* ---------- Comparar la salida con tolerancia ---------- */

const { ctx } = cargarPagina();
const comparar = (salida, esperado) => ctx.compararSalida(salida, esperado);

test('la salida exacta se acepta sin avisos', () => {
  const r = comparar('Hola, soy Tuli\n¡Vamos a construir!', 'Hola, soy Tuli\n¡Vamos a construir!');
  assert.equal(r.ok, true);
  assert.equal(r.avisos.length, 0);
});

test('mayúsculas, acentos, signos y espacios no importan, pero se avisan', () => {
  const r = comparar('hola soy tuli\n  vamos a construir  ', 'Hola, soy Tuli\n¡Vamos a construir!');
  assert.equal(r.ok, true);
  assert.equal(r.avisos.length, 2);
  assert.equal(r.avisos[1].esperado, '¡Vamos a construir!');
  assert.equal(comparar('Adios, Tuli', 'Adiós, Tuli').ok, true);
});

test('se perdona un error de dedo pequeño', () => {
  assert.equal(comparar('¡Vamos a contruir!', '¡Vamos a construir!').ok, true);
  assert.equal(comparar('Agrega la leche', 'Agregar la leche').ok, true);
});

test('las líneas vacías no cuentan', () => {
  assert.equal(comparar('a uno\n\n\nb dos\n', 'a uno\nb dos').ok, true);
});

test('lo que de verdad está mal no se acepta', () => {
  assert.deepEqual(
    { ok: comparar('Hola, Tuli\nAdiós, Tuli', 'Hola, Tuli\nHola, Tuli').ok, linea: comparar('Hola, Tuli\nAdiós, Tuli', 'Hola, Tuli\nHola, Tuli').linea },
    { ok: false, linea: 2 },
  );
  assert.equal(comparar('Llevo paraguas', 'No llevo paraguas').ok, false);
  assert.equal(comparar('False', 'True').ok, false);
});

test('faltan o sobran líneas', () => {
  assert.equal(comparar('¡Aplaudo!\n¡Aplaudo!\n¡Aplaudo!', '¡Aplaudo!\n'.repeat(5)).motivo, 'faltan');
  assert.equal(comparar('¡Aplaudo!\n'.repeat(6), '¡Aplaudo!\n'.repeat(5)).motivo, 'sobran');
});

/* ---------- El reto de código en la página ---------- */

async function correr(p, i, codigo) {
  p.evaluar(`codEdit[${i}] = ${JSON.stringify(codigo)}`);
  await p.evaluar(`codRun(${i})`);
  return {
    hecho: p.evaluar(`!!(S.cod && S.cod.u${i})`),
    fb: p.elementos['cfb' + i]?.innerHTML || '',
    pista: p.elementos['pista' + i]?.innerHTML || '',
  };
}

test('el reto 1 se completa aunque falten los signos ¡ !', async () => {
  const p = cargarPagina();
  const r = await correr(p, 0, 'print("Hola, soy Tuli")\nprint("vamos a construir")');
  assert.equal(r.hecho, true);
  assert.match(r.fb, /Tuli esperaba «¡Vamos a construir!»/);
  assert.equal(r.pista, '', 'Si salió bien no se ofrece pista');
});

test('si el reto no sale, dice qué línea revisar y ofrece una pista', async () => {
  const p = cargarPagina();
  const r = await correr(p, 6, 'print("Hola, Tuli")\nprint("Adiós, Tuli")');
  assert.equal(r.hecho, false);
  assert.match(r.fb, /línea 2/);
  assert.match(r.pista, /Pídele una pista a Tuli/);
});

test('un error de Python también ofrece pista', async () => {
  const p = cargarPagina();
  const r = await correr(p, 0, 'print("Hola, soy Tuli)');
  assert.equal(r.hecho, false);
  assert.match(r.pista, /Pídele una pista a Tuli/);
});

test('robot: los print de más se ignoran y solo cuentan los comandos', () => {
  const p = cargarPagina();
  assert.deepEqual(
    [...p.evaluar('comandosRobot("hola\\navanzar\\ngirar_derecha\\nadiós")')],
    ['avanzar', 'girar_derecha'],
  );
});

/* ---------- Pistas: la página se las pide al servidor de Tuli en Vercel ---------- */

function conFetch(respuesta, opciones = {}) {
  const llamadas = [];
  const fetch = async (url, op) => {
    llamadas.push({ url, opciones: op, cuerpo: JSON.parse(op.body) });
    if (respuesta instanceof Error) throw respuesta;
    return {
      ok: respuesta.status === 200,
      status: respuesta.status,
      json: async () => { if (respuesta.json === undefined) throw new SyntaxError('no es JSON'); return respuesta.json; },
    };
  };
  return { p: cargarPagina({ fetch, ...opciones }), llamadas };
}
const OK = { status: 200, json: { texto: 'Revisa la línea 2: ¿dice lo mismo que la línea 1?' } };
const MAL = 'print("Hola, Tuli")\nprint("Adiós, Tuli")';
const pistaDe = (p) => p.elementos.pista6.innerHTML;

test('sin código familiar, Tuli pide que un adulto la conecte y no llama a internet', async () => {
  const { p, llamadas } = conFetch(OK);
  await correr(p, 6, MAL);
  await p.evaluar('pedirPista(6)');
  assert.match(pistaDe(p), /adulto/);
  assert.equal(llamadas.length, 0);
});

test('con código familiar, pide la pista al servidor de Tuli y la muestra', async () => {
  const { p, llamadas } = conFetch(OK);
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  p.evaluar('S.nombre = "Lucía"');
  await correr(p, 6, MAL);
  await p.evaluar('pedirPista(6)');
  assert.equal(llamadas.length, 1);
  const { url, opciones, cuerpo } = llamadas[0];
  assert.equal(url, '/api/pista');
  assert.equal(opciones.method, 'POST');
  assert.equal(opciones.headers['x-codigo-familia'], FAMILIA);
  assert.deepEqual(Object.keys(cuerpo).sort(), ['codigo', 'resultado', 'reto']);
  assert.equal(cuerpo.reto, 6);
  assert.equal(cuerpo.codigo, MAL);
  assert.match(cuerpo.resultado, /Adiós, Tuli/);
  assert.ok(!opciones.body.includes(FAMILIA), 'El código familiar no va en el mensaje');
  assert.ok(!/Lucía/.test(opciones.body), 'No se manda el nombre de la niña');
  assert.match(pistaDe(p), /Revisa la línea 2/);
});

test('si el código no cambió, no vuelve a pedir la pista', async () => {
  const { p, llamadas } = conFetch(OK);
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await correr(p, 6, MAL);
  await p.evaluar('pedirPista(6)');
  await correr(p, 6, MAL);
  await p.evaluar('pedirPista(6)');
  assert.equal(llamadas.length, 1);
  assert.match(pistaDe(p), /ya te la di/);
});

test('los errores del servidor se explican sin asustar', async () => {
  for (const [respuesta, patron] of [
    [{ status: 401, json: { error: 'codigo' } }, /código familiar/],
    [{ status: 500, json: { error: 'config' } }, /adulto/],
    [{ status: 502, json: { error: 'clave' } }, /adulto/],
    [{ status: 402, json: { error: 'creditos' } }, /créditos/],
    [{ status: 429, json: { error: 'limite' } }, /espera/i],
    [{ status: 503, json: { error: 'ocupado' } }, /ocupado/],
    [{ status: 404 }, /adulto/],
    [new Error('offline'), /internet/],
  ]) {
    const { p } = conFetch(respuesta);
    p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
    await correr(p, 6, MAL);
    await p.evaluar('pedirPista(6)');
    assert.match(pistaDe(p), patron, JSON.stringify(respuesta.json || respuesta.message));
  }
});

test('abierta como archivo, explica que las pistas viven en internet y no llama', async () => {
  const { p, llamadas } = conFetch(OK, { location: { protocol: 'file:', hostname: '' } });
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await correr(p, 6, MAL);
  await p.evaluar('pedirPista(6)');
  assert.match(pistaDe(p), /internet/);
  assert.equal(llamadas.length, 0);
  p.evaluar(`ir('padres')`);
  assert.match(p.elementos.app.innerHTML, /Vercel/);
});

test('la página ya no habla directo con Anthropic ni guarda claves', () => {
  for (const s of ['api.anthropic.com', 'x-api-key', 'anthropic-dangerous-direct-browser-access', 'sk-ant-']) {
    assert.ok(!js.includes(s), 'Todavía aparece: ' + s);
  }
});

/* ---------- El código familiar en el Panel para papás ---------- */

test('el encabezado tiene un botón al Panel para papás', () => {
  assert.match(html, /onclick="ir\('padres'\)"/);
});

test('el código familiar se guarda aparte del progreso y nunca se muestra', () => {
  const p = cargarPagina();
  p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  p.evaluar('S.ej.u0e0 = true; guardar()');
  assert.equal(p.evaluar('leerCodigo()'), FAMILIA);
  assert.ok(!(p.almacen.get('escuelita-v2') || '').includes(FAMILIA), 'El código no va en el progreso');
  p.evaluar(`ir('padres')`);
  assert.ok(!p.elementos.app.innerHTML.includes(FAMILIA));
  assert.match(p.elementos.app.innerHTML, /Código guardado/);
  p.evaluar('borrarCodigo()');
  assert.equal(p.evaluar('leerCodigo()'), '');
});

test('un código familiar muy corto no se guarda', () => {
  const p = cargarPagina();
  p.evaluar('guardarCodigo("abc")');
  assert.equal(p.evaluar('leerCodigo()'), '');
  assert.match(p.elementos.codigoFb.innerHTML, /8/);
});

test('probar la conexión desde el panel', async () => {
  const bien = conFetch({ status: 200, json: { ok: true } });
  bien.p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await bien.p.evaluar('probarCodigo()');
  assert.deepEqual(copia(bien.llamadas[0].cuerpo), { probar: true });
  assert.match(bien.p.elementos.codigoFb.innerHTML, /Conexión correcta/);
  const mal = conFetch({ status: 401, json: { error: 'codigo' } });
  mal.p.evaluar(`guardarCodigo(${JSON.stringify(FAMILIA)})`);
  await mal.p.evaluar('probarCodigo()');
  assert.match(mal.p.elementos.codigoFb.innerHTML, /código familiar/);
});

test('la clave de Anthropic que quedó de la versión anterior se borra del navegador', () => {
  const p = cargarPagina({ guardado: { 'tuli-clave-claude': 'sk-ant-api03-VIEJA-000000000000000000' } });
  assert.equal(p.almacen.has('tuli-clave-claude'), false);
});
