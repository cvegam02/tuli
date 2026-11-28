// Pruebas de la revisión tolerante de los retos de código y de las pistas de Claude.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, html } from './helpers/pagina.mjs';

const CLAVE = 'sk-ant-api03-PRUEBA-0000000000000000-abcd';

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

/* ---------- Pistas de Claude ---------- */

function conFetch(respuesta) {
  const llamadas = [];
  const fetch = async (url, opciones) => {
    llamadas.push({ url, opciones, cuerpo: JSON.parse(opciones.body) });
    if (respuesta instanceof Error) throw respuesta;
    return { ok: respuesta.status === 200, status: respuesta.status, json: async () => respuesta.json };
  };
  return { p: cargarPagina({ fetch }), llamadas };
}
const OK = { status: 200, json: { content: [{ type: 'text', text: 'Revisa la línea 2: ¿dice lo mismo que la línea 1?' }] } };

test('sin clave, Tuli pide que un adulto la conecte y no llama a internet', async () => {
  const { p, llamadas } = conFetch(OK);
  await correr(p, 6, 'print("Hola, Tuli")\nprint("Adiós, Tuli")');
  await p.evaluar('pedirPista(6)');
  assert.match(p.elementos.pista6.innerHTML, /adulto/);
  assert.equal(llamadas.length, 0);
});

test('con clave, pide la pista a Claude y la muestra', async () => {
  const { p, llamadas } = conFetch(OK);
  p.evaluar(`guardarClave(${JSON.stringify(CLAVE)})`);
  await correr(p, 6, 'print("Hola, Tuli")\nprint("Adiós, Tuli")');
  await p.evaluar('pedirPista(6)');
  assert.equal(llamadas.length, 1);
  const { url, opciones, cuerpo } = llamadas[0];
  assert.equal(url, 'https://api.anthropic.com/v1/messages');
  assert.equal(opciones.headers['x-api-key'], CLAVE);
  assert.equal(opciones.headers['anthropic-version'], '2023-06-01');
  assert.equal(opciones.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.equal(cuerpo.model, p.evaluar('MODELO_PISTAS'));
  assert.ok(cuerpo.max_tokens <= 400);
  assert.match(cuerpo.system, /No escribas la solución/);
  const texto = cuerpo.messages[0].content;
  assert.match(texto, /2 \| print\("Adiós, Tuli"\)/, 'Manda el código con números de línea');
  assert.match(texto, /Compara las dos líneas/, 'Manda la misión del reto');
  assert.ok(!opciones.body.includes(CLAVE), 'La clave no va en el mensaje');
  assert.ok(!/Ania/.test(opciones.body), 'No se manda el nombre de la niña');
  assert.match(p.elementos.pista6.innerHTML, /Revisa la línea 2/);
});

test('si el código no cambió, no vuelve a llamar a Claude', async () => {
  const { p, llamadas } = conFetch(OK);
  p.evaluar(`guardarClave(${JSON.stringify(CLAVE)})`);
  await correr(p, 6, 'print("Hola, Tuli")\nprint("Adiós, Tuli")');
  await p.evaluar('pedirPista(6)');
  await correr(p, 6, 'print("Hola, Tuli")\nprint("Adiós, Tuli")');
  await p.evaluar('pedirPista(6)');
  assert.equal(llamadas.length, 1);
  assert.match(p.elementos.pista6.innerHTML, /ya te la di/);
});

test('errores de conexión se explican sin asustar', async () => {
  for (const [respuesta, patron] of [
    [{ status: 401, json: {} }, /adulto/],
    [{ status: 429, json: {} }, /espera/i],
    [new Error('offline'), /internet/],
  ]) {
    const { p } = conFetch(respuesta);
    p.evaluar(`guardarClave(${JSON.stringify(CLAVE)})`);
    await correr(p, 6, 'print("Hola, Tuli")\nprint("Adiós, Tuli")');
    await p.evaluar('pedirPista(6)');
    assert.match(p.elementos.pista6.innerHTML, patron);
  }
});

/* ---------- La clave en el Panel para papás ---------- */

test('el encabezado tiene un botón al Panel para papás', () => {
  assert.match(html, /onclick="ir\('padres'\)"/);
});

test('la clave se guarda aparte del progreso y nunca se muestra completa', () => {
  const p = cargarPagina();
  p.evaluar(`guardarClave(${JSON.stringify(CLAVE)})`);
  p.evaluar('S.ej.u0e0 = true; guardar()');
  assert.equal(p.evaluar('leerClave()'), CLAVE);
  assert.ok(!(p.almacen.get('escuelita-v2') || '').includes('sk-ant'), 'La clave no va en el progreso');
  p.evaluar(`ir('padres')`);
  const panel = p.elementos.app.innerHTML;
  assert.match(panel, /…abcd/);
  assert.ok(!panel.includes(CLAVE));
  p.evaluar('borrarClave()');
  assert.equal(p.evaluar('leerClave()'), '');
});

test('una clave que no parece de Anthropic no se guarda', () => {
  const p = cargarPagina();
  p.evaluar('guardarClave("hola123")');
  assert.equal(p.evaluar('leerClave()'), '');
  assert.match(p.elementos.claveFb.innerHTML, /sk-ant-/);
});
