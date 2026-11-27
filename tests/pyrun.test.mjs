// Pruebas del intérprete pyRun() que vive dentro de index.html.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');

function extraer(nombre, siguiente) {
  const ini = html.indexOf('function ' + nombre + '(');
  const fin = html.indexOf('\nfunction ' + siguiente + '(', ini);
  assert.ok(ini >= 0 && fin > ini, 'No encontré ' + nombre + '() en index.html');
  return html.slice(ini, fin);
}

const pyRun = new Function(extraer('pyRun', 'htmlCodigo') + '\nreturn pyRun;')();
const CODIGOS = new Function(
  html.slice(html.indexOf('const CODIGOS = ['), html.indexOf('const CODIGO_AYUDA')) + '\nreturn CODIGOS;'
)();

const salida = (src) => {
  const r = pyRun(src);
  assert.equal(r.error, null, 'Error inesperado: ' + r.error);
  return r.out.join('\n');
};
const error = (src) => {
  const r = pyRun(src);
  assert.ok(r.error, 'Se esperaba un error y no hubo');
  return r.error;
};

/* ---------- Los 7 retos de código ---------- */

test('todos los códigos iniciales corren sin error', () => {
  CODIGOS.forEach((C, i) => assert.equal(pyRun(C.inicial).error, null, 'Reto ' + (i + 1)));
});

const SOLUCIONES = [
  CODIGOS[0].inicial + 'print("¡Vamos a construir!")\n',
  CODIGOS[1].inicial.replace('print("Comer")', 'print("Agregar la leche")\nprint("Comer")'),
  null, // reto de robot: se prueba aparte
  CODIGOS[3].inicial.replace('True', 'False'),
  CODIGOS[4].inicial.replace('range(3)', 'range(5)'),
  CODIGOS[5].inicial.replace(' and ', ' or '),
  CODIGOS[6].inicial.replace('Adiós', 'Hola'),
];

SOLUCIONES.forEach((sol, i) => {
  if (sol === null) return;
  test('la solución del reto ' + (i + 1) + ' da la salida esperada', () => {
    assert.equal(salida(sol).trim(), CODIGOS[i].esperado.trim());
  });
});

test('reto 3 (robot): los comandos salen en orden', () => {
  const src = CODIGOS[2].inicial + 'girar_derecha()\n' + 'avanzar()\n'.repeat(4);
  assert.deepEqual(salida(src).split('\n'), [
    'avanzar', 'avanzar', 'avanzar', 'avanzar', 'girar_derecha',
    'avanzar', 'avanzar', 'avanzar', 'avanzar',
  ]);
});

/* ---------- Lo que el intérprete sabe hacer ---------- */

test('print con varios valores, números y booleanos', () => {
  assert.equal(salida('print("a", 2, True)'), 'a 2 True');
  assert.equal(salida('print(2 + 3 * 4)'), '14');
  assert.equal(salida('print(not False)'), 'True');
});

test('for anidado e if/else dentro de un for', () => {
  const src = 'for i in range(3):\n    if i == 1:\n        print("uno")\n    else:\n        print(i)\n';
  assert.equal(salida(src), '0\nuno\n2');
});

test('comentarios y # dentro de comillas', () => {
  assert.equal(salida('print("#1") # comentario'), '#1');
});

test('acepta finales de línea de Windows (\\r\\n)', () => {
  assert.equal(salida('print("a")\r\nprint("b")\r\n'), 'a\nb');
});

test('acepta sangría con tabulador', () => {
  assert.equal(salida('for i in range(2):\n\tprint("x")\n'), 'x\nx');
});

/* ---------- Mensajes de error para la alumna ---------- */

test('comillas sin cerrar', () => {
  assert.match(error('print("Hola)'), /Línea 1: Falta cerrar las comillas/);
});

test('falta la sangría después de los dos puntos', () => {
  assert.match(error('for i in range(2):\nprint("x")'), /Línea 1: Falta la parte de abajo/);
});

test('variable desconocida', () => {
  assert.match(error('print(lluve)'), /No conozco "lluve"/);
});

test('dividir entre cero', () => {
  assert.match(error('print(1 / 0)'), /dividir entre cero/);
});

/* ---------- Teclado de tableta ---------- */

test('tableta: comillas tipográficas dobles “ ”', () => {
  assert.equal(salida('print(“Hola, Tuli”)'), 'Hola, Tuli');
});

test('tableta: comillas tipográficas simples ‘ ’', () => {
  assert.equal(salida('print(‘Hola’)'), 'Hola');
});

test('tableta: espacios duros (NBSP) en la sangría', () => {
  assert.equal(salida('for i in range(2):\n    print("x")'), 'x\nx');
});

test('tableta: Print con mayúscula sugiere print', () => {
  assert.match(error('Print("Hola")'), /¿Quisiste decir print\(\)\?/);
});

test('tableta: Avanzar con mayúscula sugiere avanzar', () => {
  assert.match(error('Avanzar()'), /¿Quisiste decir avanzar\(\)\?/);
});

test('tableta: true/false en minúscula sugiere True/False', () => {
  assert.match(error('llueve = false'), /False/);
  assert.match(error('print(true)'), /True/);
});

test('tableta: If / For / Else con mayúscula sugieren minúscula', () => {
  assert.match(error('If True:\n    print("x")'), /"if" con minúsculas/);
  assert.match(error('For i in range(2):\n    print("x")'), /"for" con minúsculas/);
  assert.match(error('if True:\n    print("x")\nElse:\n    print("y")'), /"else" con minúsculas/);
});

/* ---------- Protección para que la tableta no se congele ---------- */

test('un programa con demasiadas vueltas se detiene con un mensaje', () => {
  const src = 'for a in range(1000):\n    for b in range(1000):\n        x = a\n';
  assert.match(error(src), /demasiadas vueltas/);
});

test('un programa que imprime demasiado se detiene con un mensaje', () => {
  const src = 'for a in range(1000):\n    for b in range(5):\n        print(a)\n';
  assert.match(error(src), /demasiadas líneas/);
});

test('range(1000) con un print sigue funcionando', () => {
  assert.equal(salida('for i in range(1000):\n    print(i)').split('\n').length, 1000);
});
