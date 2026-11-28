# Rediseño «Plano azul» — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Orden de ejecución:** 1, 2, 3, 4, 5, 6, 6b, 7, 8, 9, 10, 11.

**Goal:** Rediseñar todo el frontend del Taller de Tuli con el estilo «Plano azul», cambiar la historia de mago por 7 mejoras de robot y agregar días de taller y estrellas por zona.

**Architecture:** Página única sin framework. El CSS sale a `estilos.css` y el `<script>` sigue en línea dentro de `index.html`, porque las pruebas lo leen de ahí (`tests/helpers/pagina.mjs`). Las vistas son funciones que devuelven texto HTML (`htmlMapa`, `htmlUnidad`, …) y `render()` las pinta en `#app`. El estado `S` se guarda en `localStorage` con la clave `escuelita-v2` y `v: 2`; los campos nuevos son opcionales.

**Tech Stack:** HTML, CSS y JavaScript sin compilar; CodeMirror 6 por esm.sh; pruebas con `node --test` (Node ≥ 20); funciones de Vercel en `api/`.

**Spec:** `docs/superpowers/specs/2026-11-28-rediseno-plano-azul-design.md`

## Global Constraints

- Las pruebas se corren desde la raíz con `node --test` (no `node --test tests/`).
- El `<script>` de `index.html` sigue en línea; no se crean archivos `.js` para la página.
- El estado guardado mantiene `v: 2` y la clave `escuelita-v2`; solo el texto de «copiar progreso» pasa a `v: 3`.
- Colores: `--plano #26306E`, `--plano-linea #3A4590`, `--plano-sombra #0E1440`, `--papel #F7F4EC`, `--tinta #1F2A44`, `--cobre #A3552B`, `--cobre-hondo #6E3519`, `--cian #3FE0EE`, `--oro #FFD27A`, `--lavanda #A3ACE6`, `--bien #17704C` (la spec decía `#1E8A5E`, que no llega a 4.5:1 sobre papel; la spec pide ajustar el tono), `--mal #C2412B`.
- Contraste de texto ≥ 4.5:1 (lo comprueba `tests/estilos.test.mjs`).
- Fuentes: Grandstander 700/800 (títulos y botones), Lexend 400/600 (texto, 17 px, interlineado 1.5), Shantell Sans 500/700 (solo notas a mano). Se quitan Sora y Nunito.
- Objetivos táctiles de al menos 48 px; foco visible de 3 px; `prefers-reduced-motion` desactiva rotaciones animadas y el sello que cae.
- Sin vidrio (`backdrop-filter`), sin degradados violetas y sin emojis como íconos en botones, insignias ni piezas. Los emojis dentro del contenido de las lecciones se quedan.
- El nombre de la aprendiz nunca se escribe en el código ni se manda a servicios externos.
- Textos de la interfaz en español, en voz activa y en frases normales (sin MAYÚSCULAS en etiquetas).
- Mensajes de commit: `<tipo>: <descripción>` (feat, fix, refactor, docs, test, chore, style) y al final `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- No hacer `git push`: el usuario sube cuando lo pide.

## Review Focus

1. **Progreso guardado antes del cambio** (sin `dias` ni `fallos`): todas las pantallas se pintan y las zonas ya pasadas muestran 3 estrellas. Prueba en la Tarea 3 y en la Tarea 7.
2. **Actividad de noche** (por ejemplo, 23:30): cuenta para ese día local, no para el siguiente en UTC. Prueba de `hoyLocal` en la Tarea 2.
3. **Progreso pegado con datos maliciosos o enormes** en `dias` y `fallos` (HTML, fechas inválidas, miles de fechas, negativos, `__proto__`): se limpia sin romper nada. Prueba en la Tarea 4.
4. **Respuestas que no son un intento fallido**: tocar «Revisar» sin terminar, o equivocarse en un ejercicio ya resuelto, no suma fallos. Prueba en la Tarea 3.
5. **Navegador sin `IntersectionObserver`** (tabletas viejas, pruebas): la misión se pinta y el índice funciona como enlaces normales. Prueba en la Tarea 8.

---

## Mapa de archivos

| Archivo | Qué cambia |
|---|---|
| `index.html` | Se quita `<style>`, se agrega `<link>` a `estilos.css`, nuevas funciones de datos, historia de mejoras, vistas reescritas |
| `estilos.css` (nuevo) | Todo el CSS: tokens, base, hojas y botones, principal, misión, ejercicios, editor, charla, papás, movimiento reducido |
| `api/_tuli.js` | `PERSONALIDAD`: 7 mejoras y descripción nueva del tablero |
| `.vercelignore` | Ya excluye `docs/` y `.superpowers/` (hecho en la spec) |
| `tests/semana.test.mjs` (nuevo) | Días de taller |
| `tests/estrellas.test.mjs` (nuevo) | Fallos y estrellas |
| `tests/progreso.test.mjs` | Progreso v3 |
| `tests/mejoras.test.mjs` (nuevo) | Historia de mejoras |
| `tests/estilos.test.mjs` (nuevo) | CSS fuera de `index.html`, contraste, sin vidrio ni violeta |
| `tests/tablero.test.mjs` (nuevo) | Pantalla principal |
| `tests/mision.test.mjs` (nuevo) | Misión, ejercicios, mejora instalada |
| `tests/charla.test.mjs` | La personalidad ya no habla de XP ni de piezas de mago |
| `img/tuli-0.webp` … `img/tuli-6.webp`, `img/tuli-cara.webp`, `img/tuli-habla.webp`, `video/tuli-completo.mp4` (nuevos, Tarea 6b) | Imágenes de Tuli, cara del chat, Tuli que habla y video final |

---

### Task 1: Subir por separado «Tuli conoce la pantalla»

El repositorio tiene cambios sin commit en `api/_tuli.js`, `index.html` y `tests/charla.test.mjs`, de una sesión anterior. Van en su propio commit antes de empezar.

**Files:**
- Modify (commit only): `api/_tuli.js`, `index.html`, `tests/charla.test.mjs`

- [ ] **Step 1: Correr las pruebas**

Run: `node --test`
Expected: `# pass 120` y `# fail 0`

- [ ] **Step 2: Correr la verificación del proyecto**

Invocar la skill `verify` (regla del usuario: siempre antes de un commit de código). Si encuentra algo, se arregla antes de seguir.

- [ ] **Step 3: Commit**

```bash
git add api/_tuli.js index.html tests/charla.test.mjs
git commit -m "feat: Tuli conoce la pantalla en la que está la aprendiz

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Días de taller

**Files:**
- Modify: `index.html` (sección «ESTADO Y PERSISTENCIA», cerca de `function guardar()`; `quizEx`, `ordRevisar`, `robRun`, `nvHecho`, `codOk`, `evEntregar`)
- Test: `tests/semana.test.mjs` (nuevo)

**Interfaces:**
- Produces:
  - `fechaLocal(d: Date) → 'AAAA-MM-DD'` (fecha local)
  - `hoyLocal(d?: Date) → 'AAAA-MM-DD'`
  - `marcarDia(dias: string[] | undefined, fecha: string) → string[]` (nuevo arreglo, sin repetir, ordenado, máximo 90)
  - `semanaActual(hoy: string, dias: string[] | undefined) → Array<{fecha, letra, hecho, esHoy}>` (7 elementos, lunes a domingo)
  - `completarEj(i: number, j: number) → void` (marca el ejercicio, el día, guarda y pinta)
  - `registrarDia() → void` (agrega hoy a `S.dias`, sin guardar)
  - Constante `MAX_DIAS = 90`

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/semana.test.mjs`:

```js
// Pruebas de los días de taller (los sellos de la semana).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });

test('hoyLocal usa la fecha local aunque sea de noche', () => {
  const p = cargarPagina();
  assert.equal(p.evaluar('hoyLocal(new Date(2026, 10, 28, 23, 30))'), '2026-11-28');
  assert.equal(p.evaluar('hoyLocal(new Date(2026, 0, 5, 0, 5))'), '2026-01-05');
});

test('marcarDia no repite fechas y no cambia el arreglo original', () => {
  const p = cargarPagina();
  const r = copia(p.evaluar(`(() => { const a = ['2026-11-27']; const b = marcarDia(a, '2026-11-27'); const c = marcarDia(b, '2026-11-28'); return {a, b, c}; })()`));
  assert.deepEqual(r.a, ['2026-11-27']);
  assert.deepEqual(r.b, ['2026-11-27']);
  assert.deepEqual(r.c, ['2026-11-27', '2026-11-28']);
});

test('marcarDia acepta que no haya días guardados', () => {
  const p = cargarPagina();
  assert.deepEqual(copia(p.evaluar(`marcarDia(undefined, '2026-11-28')`)), ['2026-11-28']);
});

test('marcarDia conserva solo los 90 días más recientes', () => {
  const p = cargarPagina();
  const r = copia(p.evaluar(`(() => {
    let dias = [];
    for (let k = 0; k < 100; k++) dias = marcarDia(dias, fechaLocal(new Date(2026, 0, 1 + k)));
    return dias;
  })()`));
  assert.equal(r.length, 90);
  assert.equal(r[0], '2026-01-11');
  assert.equal(r[89], '2026-04-10');
});

test('la semana va de lunes a domingo aunque cruce de mes', () => {
  const p = cargarPagina();
  const s = copia(p.evaluar(`semanaActual('2026-12-02', ['2026-11-30', '2026-12-02', '2026-11-20'])`));
  assert.deepEqual(s.map(d => d.fecha), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  assert.deepEqual(s.map(d => d.letra), ['L', 'M', 'M', 'J', 'V', 'S', 'D']);
  assert.deepEqual(s.map(d => d.hecho), [true, false, true, false, false, false, false]);
  assert.deepEqual(s.map(d => d.esHoy), [false, false, true, false, false, false, false]);
});

test('si hoy es domingo, la semana empieza el lunes anterior', () => {
  const p = cargarPagina();
  const s = copia(p.evaluar(`semanaActual('2026-12-06', [])`));
  assert.equal(s[0].fecha, '2026-11-30');
  assert.equal(s[6].esHoy, true);
});

test('sin días guardados la semana sale vacía', () => {
  const p = cargarPagina();
  const s = copia(p.evaluar(`semanaActual('2026-11-28', undefined)`));
  assert.equal(s.length, 7);
  assert.ok(s.every(d => d.hecho === false));
});

test('completar un ejercicio marca el día de hoy', () => {
  const p = conProgreso({});
  const [i, j, a] = copia(p.evaluar(`(() => { for (let i = 0; i < UNIDADES.length; i++) { const j = UNIDADES[i].ejercicios.findIndex(e => e.t === 'quiz'); if (j >= 0) return [i, j, UNIDADES[i].ejercicios[j].a]; } })()`));
  p.evaluar(`quizEx(${i}, ${j}, ${a})`);
  const S = copia(p.evaluar('S'));
  assert.equal(S.ej['u' + i + 'e' + j], true);
  assert.deepEqual(S.dias, [p.evaluar('hoyLocal()')]);
  assert.deepEqual(JSON.parse(p.almacen.get('escuelita-v2')).dias, S.dias, 'Se guarda');
});

test('terminar el reto de código marca el día de hoy', () => {
  const p = conProgreso({});
  p.evaluar('codOk(0)');
  assert.deepEqual(copia(p.evaluar('S')).dias, [p.evaluar('hoyLocal()')]);
});

test('aprobar el reto final marca el día; reprobarlo no', () => {
  const p = conProgreso({});
  p.evaluar(`evState[0] = {sel: UNIDADES[0].evaluacion.map(q => (q.a + 1) % q.o.length), res: null}; evEntregar(0)`);
  assert.equal(copia(p.evaluar('S')).dias, undefined, 'Reprobar no cuenta como día de taller');
  p.evaluar(`evState[0] = {sel: UNIDADES[0].evaluacion.map(q => q.a), res: null}; evEntregar(0)`);
  assert.deepEqual(copia(p.evaluar('S')).dias, [p.evaluar('hoyLocal()')]);
});
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/semana.test.mjs`
Expected: FAIL con `ReferenceError: hoyLocal is not defined` (y similares).

- [ ] **Step 3: Implementar**

En `index.html`, justo después de `function guardar(){ … }`, agregar:

```js
/* ---- Días de taller: una fecha local por cada día en que completó algo ---- */
const MAX_DIAS = 90;
const LETRAS_SEMANA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const dos = n => String(n).padStart(2, '0');
function fechaLocal(d){ return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
function hoyLocal(d = new Date()){ return fechaLocal(d); }
function marcarDia(dias, fecha){
  const lista = Array.isArray(dias) ? dias : [];
  if (lista.includes(fecha)) return lista;
  return [...lista, fecha].sort().slice(-MAX_DIAS);
}
function semanaActual(hoy, dias){
  const [a, m, d] = hoy.split('-').map(Number);
  const base = new Date(a, m - 1, d);
  const desdeLunes = (base.getDay() + 6) % 7;
  const hechos = new Set(Array.isArray(dias) ? dias : []);
  return LETRAS_SEMANA.map((letra, k) => {
    const fecha = fechaLocal(new Date(a, m - 1, d - desdeLunes + k));
    return {fecha, letra, hecho: hechos.has(fecha), esHoy: fecha === hoy};
  });
}
function registrarDia(){ S.dias = marcarDia(S.dias, hoyLocal()); }
function completarEj(i, j){
  S.ej[K(i,j)] = true;
  registrarDia();
  guardar();
  render();
}
```

Cambiar los puntos donde se completa algo:

- En `quizEx`: `S.ej[key] = true; guardar(); render();` → `completarEj(i, j);`
- En `ordRevisar`: `S.ej[key] = true; guardar(); render();` → `completarEj(i, j);`
- En `robRun`: `S.ej[key] = true; guardar(); render(); return;` → `completarEj(i, j); return;`
- `function nvHecho(i,j){ S.ej[K(i,j)] = true; guardar(); render(); }` → `function nvHecho(i,j){ completarEj(i, j); }`
- En `codOk`, después de `S.cod['u'+i] = true;` agregar `registrarDia();`
- En `evEntregar`, antes de `guardar(); render();` agregar `if (pasa) registrarDia();`

- [ ] **Step 4: Correr las pruebas**

Run: `node --test`
Expected: todas pasan (120 + 10 nuevas).

- [ ] **Step 5: Commit**

```bash
git add index.html tests/semana.test.mjs
git commit -m "feat: guardar los días de taller de la aprendiz

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Intentos fallidos y estrellas por zona

**Files:**
- Modify: `index.html` (junto a las funciones de la Tarea 2; `quizEx`, `ordRevisar`, `robRun`, `nvMal`, `asigRevisar`)
- Test: `tests/estrellas.test.mjs` (nuevo)

**Interfaces:**
- Consumes: `K(i,j)`, `unitDone(i)`, `UNIDADES`, `guardar()`
- Produces:
  - `sumarFallo(i: number, j: number) → void` (no hace nada si el ejercicio ya está resuelto)
  - `estrellasDe(total: number, primeros: number) → 1 | 2 | 3`
  - `estrellasZona(i: number) → null | 1 | 2 | 3`
  - `nvAviso(i, j, txt) → void` (mensaje sin contar fallo, para «todavía faltan…»)

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/estrellas.test.mjs`:

```js
// Pruebas de los intentos fallidos y de las estrellas de cada zona.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });
const buscar = (p, tipo) => copia(p.evaluar(`(() => { for (let i = 0; i < UNIDADES.length; i++) { const j = UNIDADES[i].ejercicios.findIndex(e => e.t === '${tipo}'); if (j >= 0) return [i, j]; } return null; })()`));
const zonaCompleta = (p, i) => {
  const n = p.evaluar(`UNIDADES[${i}].ejercicios.length`);
  const ej = {};
  for (let j = 0; j < n; j++) ej['u' + i + 'e' + j] = true;
  return { ej, n };
};

test('estrellasDe: 80 % o más da 3, 50 % o más da 2 y lo demás 1', () => {
  const p = cargarPagina();
  const casos = [[5, 5, 3], [5, 4, 3], [10, 8, 3], [10, 7, 2], [5, 3, 2], [4, 2, 2], [5, 2, 1], [5, 0, 1]];
  for (const [total, primeros, esperado] of casos) {
    assert.equal(p.evaluar(`estrellasDe(${total}, ${primeros})`), esperado, `${primeros} de ${total}`);
  }
});

test('una zona que no está pasada no tiene estrellas', () => {
  const p = conProgreso({});
  assert.equal(p.evaluar('estrellasZona(0)'), null);
});

test('una zona pasada sin registro de fallos (progreso viejo) tiene 3 estrellas', () => {
  const base = cargarPagina();
  const { ej } = zonaCompleta(base, 0);
  const p = conProgreso({ ej, ev: { u0: { score: 5, total: 5, pasada: true } } });
  assert.equal(p.evaluar('estrellasZona(0)'), 3);
});

test('una zona pasada con fallos en todos los ejercicios tiene 1 estrella', () => {
  const base = cargarPagina();
  const { ej, n } = zonaCompleta(base, 0);
  const fallos = {};
  for (let j = 0; j < n; j++) fallos['u0e' + j] = 1;
  const p = conProgreso({ ej, fallos, ev: { u0: { score: 5, total: 5, pasada: true } } });
  assert.equal(p.evaluar('estrellasZona(0)'), 1);
});

test('cada respuesta equivocada suma un fallo', () => {
  const p = conProgreso({});
  const [i, j] = buscar(p, 'quiz');
  const mal = p.evaluar(`(UNIDADES[${i}].ejercicios[${j}].a + 1) % UNIDADES[${i}].ejercicios[${j}].o.length`);
  p.evaluar(`quizEx(${i}, ${j}, ${mal})`);
  p.evaluar(`quizEx(${i}, ${j}, ${mal})`);
  assert.equal(copia(p.evaluar('S')).fallos['u' + i + 'e' + j], 2);
  assert.equal(JSON.parse(p.almacen.get('escuelita-v2')).fallos['u' + i + 'e' + j], 2, 'Se guarda');
});

test('equivocarse en un ejercicio ya resuelto no suma fallos', () => {
  const p = conProgreso({});
  const [i, j] = buscar(p, 'quiz');
  p.evaluar(`quizEx(${i}, ${j}, UNIDADES[${i}].ejercicios[${j}].a)`);
  p.evaluar(`sumarFallo(${i}, ${j})`);
  assert.equal((copia(p.evaluar('S')).fallos || {})['u' + i + 'e' + j], undefined);
});

test('tocar Revisar sin terminar no cuenta como fallo', () => {
  const p = conProgreso({});
  const clas = buscar(p, 'clasificar') || buscar(p, 'emparejar');
  p.evaluar(`asigRevisar(${clas[0]}, ${clas[1]})`);
  const orden = buscar(p, 'orden');
  p.evaluar(`ordRevisar(${orden[0]}, ${orden[1]})`);
  assert.deepEqual(copia(p.evaluar('S')).fallos || {}, {});
  assert.match(p.elementos['fb-u' + clas[0] + 'e' + clas[1]].innerHTML, /Todavía faltan/);
});

test('una respuesta equivocada de completar suma un fallo', () => {
  const p = conProgreso({});
  const c = buscar(p, 'completar');
  if (!c) return;
  const mal = p.evaluar(`(UNIDADES[${c[0]}].ejercicios[${c[1]}].a + 1) % UNIDADES[${c[0]}].ejercicios[${c[1]}].o.length`);
  p.evaluar(`compElegir(${c[0]}, ${c[1]}, ${mal})`);
  assert.equal(copia(p.evaluar('S')).fallos['u' + c[0] + 'e' + c[1]], 1);
});
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/estrellas.test.mjs`
Expected: FAIL con `ReferenceError: estrellasDe is not defined`.

- [ ] **Step 3: Implementar**

En `index.html`, después de `completarEj`, agregar:

```js
/* ---- Intentos fallidos y estrellas: ★★★ si resolvió al primer intento el 80 % o más ---- */
function sumarFallo(i, j){
  const key = K(i,j);
  if (S.ej[key]) return;
  const fallos = S.fallos || {};
  S.fallos = Object.assign({}, fallos, {[key]: (fallos[key] || 0) + 1});
  guardar();
}
function estrellasDe(total, primeros){
  const r = total ? primeros / total : 1;
  return r >= 0.8 ? 3 : (r >= 0.5 ? 2 : 1);
}
function estrellasZona(i){
  if (!unitDone(i)) return null;
  const ejs = UNIDADES[i].ejercicios, fallos = S.fallos || {};
  const primeros = ejs.filter((_, j) => !(fallos[K(i,j)] > 0)).length;
  return estrellasDe(ejs.length, primeros);
}
```

Cambiar los fallos:

- En `quizEx`, dentro del `else`, antes de `const fb = …`, agregar `sumarFallo(i, j);`
- En `ordRevisar`, el último `else if (fb) { … }` queda así:

```js
  } else {
    sumarFallo(i, j);
    if (fb) fb.innerHTML = '<span class="bad-text">Algo quedó fuera de orden. Pulsa Borrar y vuelve a intentarlo.</span>';
  }
```

- En `robRun`, después de `botonesRob(key, false);` agregar `sumarFallo(i, j);`
- Reemplazar `nvMal` por dos funciones:

```js
function nvAviso(i,j,txt){ render(); const fb = $('fb-'+K(i,j)); if (fb) fb.innerHTML = '<span class="bad-text">' + txt + '</span>'; }
function nvMal(i,j,txt){ sumarFallo(i, j); nvAviso(i, j, txt); }
```

- En `asigRevisar`: `return nvMal(i,j,'Todavía faltan por elegir.');` → `return nvAviso(i,j,'Todavía faltan por elegir.');`

- [ ] **Step 4: Correr las pruebas**

Run: `node --test`
Expected: todas pasan.

- [ ] **Step 5: Commit**

```bash
git add index.html tests/estrellas.test.mjs
git commit -m "feat: contar intentos fallidos y calcular estrellas por zona

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Progreso para copiar, versión 3

**Files:**
- Modify: `index.html` (`codigoProgreso`, `limpiarProgreso`, `cargarProgreso`)
- Test: `tests/progreso.test.mjs`

**Interfaces:**
- Consumes: `marcarDia`, `MAX_DIAS`, `soloClaves`
- Produces: `codigoProgreso()` devuelve JSON con `v: 3, dias, fallos`; `limpiarProgreso(p)` acepta `v` 2 o 3 y devuelve `{nombre, ej, cod, ev, dias: string[], fallos: {}}`; `unirFallos(a, b)` toma el menor por clave.

- [ ] **Step 1: Escribir las pruebas que fallan**

Agregar al final de `tests/progreso.test.mjs`:

```js
/* ---------- Progreso v3: días y fallos ---------- */

test('el progreso v3 lleva los días y los fallos a otro aparato', () => {
  const origen = conProgreso({ ...PROGRESO, dias: ['2026-11-27', '2026-11-28'], fallos: { u0e1: 2 } });
  const texto = origen.evaluar('codigoProgreso()');
  assert.equal(JSON.parse(texto).v, 3);
  const destino = cargarPagina();
  destino.evaluar(`cargarProgreso(${JSON.stringify(texto)})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.dias, ['2026-11-27', '2026-11-28']);
  assert.deepEqual(S.fallos, { u0e1: 2 });
});

test('un progreso v2 todavía se puede pegar', () => {
  const destino = cargarPagina();
  destino.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({ v: 2, nombre: 'Lu', ej: { u0e0: true }, ev: {}, cod: {} }))})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.ej, { u0e0: true });
  assert.deepEqual(S.dias, []);
  assert.deepEqual(S.fallos, {});
});

test('al pegar se unen los días y de los fallos se queda el menor', () => {
  const destino = conProgreso({ nombre: 'Lu', dias: ['2026-11-20'], fallos: { u0e0: 3, u0e1: 1 } });
  destino.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 3, nombre: 'Lu', ej: {}, ev: {}, cod: {},
    dias: ['2026-11-21', '2026-11-20'], fallos: { u0e0: 1, u0e2: 4 },
  }))})`);
  const S = copia(destino.evaluar('S'));
  assert.deepEqual(S.dias, ['2026-11-20', '2026-11-21']);
  assert.deepEqual(S.fallos, { u0e0: 1, u0e1: 1, u0e2: 4 });
});

test('los días y fallos raros se limpian antes de guardarlos', () => {
  const muchos = Array.from({ length: 500 }, (_, k) => '2025-' + String(1 + (k % 12)).padStart(2, '0') + '-' + String(1 + (k % 28)).padStart(2, '0'));
  const p = cargarPagina();
  p.evaluar(`cargarProgreso(${JSON.stringify(JSON.stringify({
    v: 3, nombre: 'Lu', ej: {}, ev: {}, cod: {},
    dias: ['<img src=x>', '2026-13-99x', 42, null, '2026-11-28', ...muchos],
    fallos: { u0e0: -1, u0e1: 2.5, u0e2: '3', u0e3: 2, '__proto__': 1, 'malo': 5 },
  }))})`);
  const S = copia(p.evaluar('S'));
  assert.ok(S.dias.length <= 90, 'Máximo 90 días');
  assert.ok(S.dias.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d)), 'Solo fechas');
  assert.ok(S.dias.includes('2026-11-28'));
  assert.deepEqual(S.fallos, { u0e3: 2 });
});
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/progreso.test.mjs`
Expected: FAIL (`v` es 2 y no hay `dias`).

- [ ] **Step 3: Implementar**

Reemplazar `codigoProgreso` y `limpiarProgreso` en `index.html`:

```js
function codigoProgreso(){ return JSON.stringify({v: 3, nombre: S.nombre, ej: S.ej, ev: S.ev, cod: S.cod, dias: S.dias || [], fallos: S.fallos || {}}); }
```

```js
const FECHA_RE = /^\d{4}-\d{2}-\d{2}$/;
function limpiarDias(dias){
  if (!Array.isArray(dias)) return [];
  return dias.filter(d => typeof d === 'string' && FECHA_RE.test(d)).reduce(marcarDia, []);
}
function unirFallos(a, b){
  const fuera = Object.assign({}, a);
  for (const k of Object.keys(b)) fuera[k] = k in fuera ? Math.min(fuera[k], b[k]) : b[k];
  return fuera;
}
function limpiarProgreso(p){
  if (!p || typeof p !== 'object' || (p.v !== 2 && p.v !== 3)) return null;
  const si = v => v === true ? true : null;
  return {
    nombre: typeof p.nombre === 'string' ? p.nombre.trim().slice(0, 30) : '',
    ej: soloClaves(p.ej, /^u\d+e\d+$/, si),
    cod: soloClaves(p.cod, /^u\d+$/, si),
    ev: soloClaves(p.ev, /^u\d+$/, v => v && typeof v === 'object' ? {score: entero(v.score), total: entero(v.total), pasada: v.pasada === true} : null),
    dias: limpiarDias(p.dias),
    fallos: soloClaves(p.fallos, /^u\d+e\d+$/, v => Number.isInteger(v) && v >= 0 ? v : null)
  };
}
```

Nota: `limpiarDias` usa `reduce(marcarDia, [])`, que ordena, quita repetidos y deja los 90 más recientes. `marcarDia` recibe `(dias, fecha)`, que coincide con `(acumulado, elemento)` de `reduce`; el tercer y cuarto argumento se ignoran.

En `cargarProgreso`, dentro de `S = Object.assign({}, S, { … })`, agregar dos campos después de `ev`:

```js
    ev,
    dias: limpiarDias([...(S.dias || []), ...p.dias]),
    fallos: unirFallos(S.fallos || {}, p.fallos)
```

- [ ] **Step 4: Correr las pruebas**

Run: `node --test`
Expected: todas pasan. La prueba existente «el progreso se copia en un aparato y se pega en otro» sigue pasando porque compara solo `nombre`, `ej`, `ev` y `cod`.

- [ ] **Step 5: Commit**

```bash
git add index.html tests/progreso.test.mjs
git commit -m "feat: el progreso para copiar incluye días y fallos (v3)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: La historia de las 7 mejoras

**Files:**
- Modify: `index.html` (`RELATO`, `PIEZAS` → `MEJORAS`, `TULI_HOLA`, `eqActual`, usos de `PIEZAS` en `htmlMapa`, `htmlEval` y `htmlPadres`)
- Modify: `api/_tuli.js` (`PERSONALIDAD`, líneas de las piezas y del tablero)
- Test: `tests/mejoras.test.mjs` (nuevo), `tests/charla.test.mjs`

**Interfaces:**
- Produces: `MEJORAS: Array<{k, n, d, logro, concepto}>` con `k` en orden `chip, panel, base, ojos, brazos, antenas, escaner`; `eqActual()` devuelve `{chip, panel, base, ojos, brazos, antenas, escaner}` con booleanos; `mejorasInstaladas() → number`.

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/mejoras.test.mjs`:

```js
// Pruebas de la historia: Tuli gana 7 mejoras de robot (ya no es mago).
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia, js } from './helpers/pagina.mjs';
import { PERSONALIDAD } from '../api/_tuli.js';

const MAGO = /sombrero|bast[oó]n|capa de taller|\bmago\b|placa de engranajes|ojos de cristal/i;

test('Tuli tiene 7 mejoras de robot en orden', () => {
  const p = cargarPagina();
  const M = copia(p.evaluar('MEJORAS'));
  assert.deepEqual(M.map(m => m.k), ['chip', 'panel', 'base', 'ojos', 'brazos', 'antenas', 'escaner']);
  for (const m of M) {
    for (const campo of ['n', 'd', 'logro', 'concepto']) assert.ok(m[campo] && m[campo].length > 5, m.k + ' sin ' + campo);
  }
});

test('eqActual usa las mejoras nuevas', () => {
  const p = cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, cod: {}, ev: { u0: { score: 5, total: 5, pasada: true } } }) } });
  assert.deepEqual(copia(p.evaluar('eqActual()')), { chip: true, panel: false, base: false, ojos: false, brazos: false, antenas: false, escaner: false });
  assert.equal(p.evaluar('mejorasInstaladas()'), 1);
});

test('ya no queda la historia de mago en la página ni en Tuli', () => {
  assert.doesNotMatch(js, MAGO);
  assert.doesNotMatch(PERSONALIDAD, MAGO);
});

test('la personalidad de Tuli conoce sus mejoras', () => {
  for (const m of ['chip cerebro', 'panel de pasos', 'base flotante', 'ojos sensores', 'brazos con pinza', 'antenas dobles', 'escáner de errores']) {
    assert.ok(PERSONALIDAD.toLowerCase().includes(m), 'Falta ' + m);
  }
});
```

En `tests/charla.test.mjs`, agregar dentro del test que contiene `assert.match(sys, /Pantalla de inicio \(el tablero\)/, …)` (línea 85), justo debajo:

```js
  assert.doesNotMatch(sys, /XP/, 'El tablero ya no tiene XP');
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/mejoras.test.mjs tests/charla.test.mjs`
Expected: FAIL (`MEJORAS is not defined`, aparece «sombrero», aparece «XP»).

- [ ] **Step 3: Implementar en `index.html`**

Reemplazar `RELATO`, `PIEZAS` y `TULI_HOLA` por:

```js
const RELATO = [
  "Tuli está de pie en su pedestal, con la pantalla apagada. Aquí aprenderás qué es programar y le encenderás el chip cerebro.",
  "Tuli necesita un panel de pasos en el pecho. Para armarlo, aprende a ordenar los pasos de un algoritmo.",
  "El pedestal de Tuli puede volverse una base flotante. Para activarla, dale órdenes en secuencia, una por una.",
  "Tuli todavía no ve lo que pasa a su alrededor. Para darle ojos sensores, aprende a decidir: si pasa algo, entonces…",
  "Tuli todavía no tiene brazos. Para ponerle brazos con pinza, aprende a repetir sin cansarte.",
  "Tuli necesita antenas dobles. Para encenderlas, mira si las dos partes son verdaderas, o si basta con una.",
  "Falta el escáner de errores. Para instalarlo, aprende a encontrar y arreglar los errores."
];
const MEJORAS = [
  {k:'chip', n:'Chip cerebro', d:'Se enciende la pantalla de Tuli: ya entiende instrucciones.', logro:'¡Tuli encendió su chip cerebro!', concepto:'Programar es darle instrucciones a una máquina.'},
  {k:'panel', n:'Panel de pasos', d:'Un panel en el pecho con luces que se encienden en orden: 1, 2, 3.', logro:'¡Tuli tiene panel de pasos!', concepto:'Un algoritmo es una lista de pasos en orden.'},
  {k:'base', n:'Base flotante', d:'Su pedestal ahora es un disco que flota bajo sus pies y lo mueve paso a paso.', logro:'¡Tuli ya flota en su base!', concepto:'Una secuencia de órdenes mueve al robot paso a paso.'},
  {k:'ojos', n:'Ojos sensores', d:'Detecta lo que pasa y decide qué hacer.', logro:'¡Tuli tiene ojos sensores!', concepto:'Con «si…» el robot decide según lo que percibe.'},
  {k:'brazos', n:'Brazos con pinza', d:'Repite movimientos las veces que haga falta, sin cansarse.', logro:'¡Tuli tiene brazos con pinza!', concepto:'Un bucle repite una acción sin escribirla muchas veces.'},
  {k:'antenas', n:'Antenas dobles', d:'Con Y deben encenderse las dos; con O, basta con una.', logro:'¡Tuli tiene antenas dobles!', concepto:'Combinar condiciones: las dos, o al menos una.'},
  {k:'escaner', n:'Escáner de errores', d:'Una lupa-escáner en el hombro que encuentra los errores.', logro:'¡Tuli tiene escáner de errores!', concepto:'Depurar es buscar el error y corregirlo.'}
];
const TULI_HOLA = '¡Hola! Soy Tuli. Estoy en el taller y me faltan mejoras. Completa una zona y me instalas una nueva.';
```

Reemplazar `eqActual` y agregar `mejorasInstaladas`:

```js
function eqActual(){
  return Object.fromEntries(MEJORAS.map((m, i) => [m.k, unitDone(i)]));
}
function mejorasInstaladas(){ return UNIDADES.filter((_, i) => unitDone(i)).length; }
```

Cambios de nombre que mantienen la página funcionando hasta que las Tareas 7 y 10 reescriban esas vistas:

- En `htmlMapa`: `PIEZAS.map(` → `MEJORAS.map(` y `const pieza = PIEZAS[i].n;` → `const pieza = MEJORAS[i].n;`. El texto `'¡Gracias! Ya tengo todas mis piezas.'` → `'¡Gracias! Ya tengo mis siete mejoras.'`. En la lista de emojis de las piezas, `'🧙'` → `'💡'` (la Tarea 7 quita esa lista).
- En `htmlEval`: `PIEZAS[i].n` → `MEJORAS[i].n` y `PIEZAS[i].d` → `MEJORAS[i].d`; `Pieza instalada` → `Mejora instalada`.
- En `htmlPadres`: el encabezado `<th>Pieza</th>` → `<th>Mejora</th>` y `PIEZAS[i].n` → `MEJORAS[i].n`.
- En `htmlMapa`, `'Pieza instalada'` → `'Mejora instalada'`.

Comprobar que no queda ningún uso:

Run: `grep -n "PIEZAS\|sombrero\|bastón\|mago" index.html`
Expected: sin resultados.

- [ ] **Step 4: Implementar en `api/_tuli.js`**

En `PERSONALIDAD`, reemplazar la primera línea:

```js
  'Eres Tuli, un pequeño robot de cobre que vive en un taller de programación. Te faltan siete mejoras (chip cerebro, panel de pasos, base flotante, ojos sensores, brazos con pinza, antenas dobles y escáner de errores) y la aprendiz te instala una cada vez que termina una zona del taller.',
```

y la línea del tablero:

```js
  '- Pantalla de inicio (el tablero): te ve a ti en tus planos, con notas que señalan tus mejoras; su siguiente misión; los días de taller de esta semana; y las 7 zonas con sus estrellas (de 1 a 3 según cuántos retos resolvió al primer intento). Las zonas se desbloquean en orden.',
```

y en la línea del reto final: `te devuelve una pieza` → `te instala una mejora`.

- [ ] **Step 5: Correr las pruebas**

Run: `node --test`
Expected: todas pasan.

- [ ] **Step 6: Commit**

```bash
git add index.html api/_tuli.js tests/mejoras.test.mjs tests/charla.test.mjs
git commit -m "feat: Tuli gana 7 mejoras de robot en lugar de piezas de mago

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: `estilos.css`, tokens, encabezado, íconos e imagen de Tuli

Mueve el CSS a su archivo sin cambiar cómo se ve nada (las tareas siguientes reemplazan cada sección), agrega la base del Plano azul y las piezas compartidas: íconos SVG y una sola función para la imagen de Tuli.

**Files:**
- Create: `estilos.css`
- Modify: `index.html` (`<head>`, `<header class="top">`, `tuliSVG`, constantes nuevas `ICONOS`, `TULI_ARTE`)
- Test: `tests/estilos.test.mjs` (nuevo), `tests/pagina.test.mjs`

**Interfaces:**
- Produces:
  - `icono(nombre: string, clase?: string) → string` (SVG con `aria-hidden="true"`); nombres: `check`, `cruz`, `estrella`, `estrella-vacia`, `candado`, `volver`, `familia`, `foco`, `ejecutar`, `reiniciar`, `aviso`, y los de las mejoras: `chip`, `panel`, `base`, `ojos`, `brazos`, `antenas`, `escaner`.
  - `TULI_ARTE = {ruta(n), tresVistas: boolean}`; `tuliSVG(estado, eq, clase)` conserva su firma.
  - Clases CSS compartidas: `.hoja`, `.hoja.cinta`, `.nota-mano`, `.btn`, `.btn.sec`, `.btn.big`, `.campo`, `.fb`, `.good-text`, `.bad-text`.

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/estilos.test.mjs`:

```js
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
  assert.match(html, /<link rel="stylesheet" href="estilos\.css">/);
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
  assert.match(css, /Shantell Sans/);
});

test('se respeta reducir movimiento y el foco se ve', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /:focus-visible/);
});
```

En `tests/pagina.test.mjs`, en el test «la página no depende de window.claude ni de la voz», cambiar la última línea para revisar también el CSS:

```js
  const css = readFileSync(fileURLToPath(new URL('../estilos.css', import.meta.url)), 'utf8');
  assert.ok(!/\.chat\{/.test(html + css), 'Quedan estilos del chat');
```

Y agregar al final de `tests/pagina.test.mjs`:

```js
test('los íconos son SVG con aria-hidden y existen todos los que usa la página', () => {
  const ini = js.indexOf('const ICONOS = {');
  assert.ok(ini >= 0, 'No encontré ICONOS');
  const usados = [...js.matchAll(/icono\('([a-z-]+)'/g)].map(m => m[1]);
  const definidos = [...js.slice(ini, js.indexOf('\n};', ini)).matchAll(/^\s*'?([a-z-]+)'?\s*:/gm)].map(m => m[1]);
  for (const u of usados) assert.ok(definidos.includes(u), 'Falta el ícono ' + u);
  assert.match(js, /function icono\(nombre, clase = ''\)\{\s*return `<svg[^`]*aria-hidden="true"/);
});
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/estilos.test.mjs tests/pagina.test.mjs`
Expected: FAIL (`ENOENT: estilos.css`).

- [ ] **Step 3: Mover el CSS a `estilos.css`**

```bash
node -e '
const fs = require("fs");
const h = fs.readFileSync("index.html", "utf8");
const ini = h.indexOf("<style>"), fin = h.indexOf("</style>");
fs.writeFileSync("estilos.css", h.slice(ini + 7, fin).trim() + "\n");
fs.writeFileSync("index.html", h.slice(0, ini) + "<link rel=\"stylesheet\" href=\"estilos.css\">" + h.slice(fin + 8));
'
```

Después, en `estilos.css`, borrar la línea `@import url('https://fonts.googleapis.com/css2?family=Sora…');` y, en `index.html`, poner antes del `<link>` de `estilos.css`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Grandstander:wght@700;800&family=Lexend:wght@400;600&family=Shantell+Sans:wght@500;700&display=swap">
```

Cambiar el `<title>` a `<title>Taller de Tuli</title>`.

- [ ] **Step 4: Reemplazar la base del CSS**

En `estilos.css`, reemplazar desde `:root{` hasta la regla `.btn:disabled{…}` incluida (los selectores `:root`, `*`, `body`, `h1,h2,h3`, `h1`, `h2`, `h3`, `p`, `.top`, `.top .marca`, `.top .marca svg`, `main`, `.card`, `.sub`, `.num`, `.ej`, `.ilus`, `.ilus svg`, `.relato`, `.btn`, `.btn:active`, `.btn.sec`, `.btn.big`, `.btn:disabled`) y las reglas `.fb`, `.good-text, .bad-text`, `.top-der`, `.padres-btn`, `.fila-clave` y `.campo` por:

```css
/* ===== Tokens ===== */
:root{
  --plano:#26306E; --plano-linea:#3A4590; --plano-sombra:#0E1440;
  --papel:#F7F4EC; --tinta:#1F2A44; --cobre:#A3552B; --cobre-hondo:#6E3519;
  --cian:#3FE0EE; --oro:#FFD27A; --lavanda:#A3ACE6; --bien:#17704C; --mal:#C2412B;
  --gris-papel:#5A6380; --linea-papel:#D9D4C7;
  --f-titulo:'Grandstander',system-ui,sans-serif;
  --f-texto:'Lexend',system-ui,sans-serif;
  --f-nota:'Shantell Sans','Comic Sans MS',cursive;
  --sombra-hoja:3px 4px 0 var(--plano-sombra);
  --radio:12px; --t-rapido:150ms; --t-normal:220ms;
}

/* ===== Base ===== */
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;min-height:100dvh;background-color:var(--plano);
  background-image:linear-gradient(var(--plano-linea) 1px,transparent 1px),linear-gradient(90deg,var(--plano-linea) 1px,transparent 1px);
  background-size:24px 24px;color:var(--papel);font-family:var(--f-texto);font-size:17px;line-height:1.5}
h1,h2,h3{font-family:var(--f-titulo);font-weight:800;line-height:1.15;margin:0 0 8px}
h1{font-size:22px} h2{font-size:28px} h3{font-size:20px}
p{margin:6px 0}
a{color:inherit}
button{font:inherit;touch-action:manipulation}
:focus-visible{outline:3px solid var(--cian);outline-offset:3px}
.hoja :focus-visible{outline-color:var(--tinta)}
main{max-width:1120px;margin:0 auto;padding:20px 16px 72px}

/* ===== Encabezado ===== */
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 20px;background:var(--plano);border-bottom:2px solid var(--plano-linea);position:sticky;top:0;z-index:20}
.top .marca{display:flex;align-items:center;gap:10px;color:var(--papel)}
.top .marca svg{width:36px;height:36px}
.top-der{display:flex;align-items:center;gap:12px}
.nombre-top{font-family:var(--f-nota);color:var(--oro)}
.padres-btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 14px;border-radius:var(--radio);border:2px solid var(--lavanda);background:transparent;color:var(--papel);font-family:var(--f-titulo);font-weight:700;cursor:pointer}
.padres-btn:hover{border-color:var(--papel)}

/* ===== Hojas de papel ===== */
.hoja,.card{background:var(--papel);color:var(--tinta);box-shadow:var(--sombra-hoja);padding:18px 20px;margin:0 0 20px;position:relative;border-radius:3px}
.hoja h2,.hoja h3,.card h2,.card h3{color:var(--tinta)}
.hoja.cinta::before{content:"";position:absolute;top:-10px;left:42%;width:64px;height:20px;background:rgba(63,224,238,.55);transform:rotate(3deg)}
.hoja.ladeada{transform:rotate(-.7deg)}
.hoja.ladeada.der{transform:rotate(.6deg)}
.nota-mano{font-family:var(--f-nota);font-weight:500;color:var(--cobre);font-size:16px;margin:0 0 2px}
.plano-nota{font-family:var(--f-nota);color:var(--oro);font-size:16px}
.relato{color:var(--gris-papel)}
.num{font-family:var(--f-nota);color:var(--cobre);font-size:15px;margin-bottom:2px}
.sub{box-shadow:var(--sombra-hoja)}
.ej{border-left:4px solid var(--cian);background:#fff;padding:10px 14px;margin:10px 0}
.ilus{background:#fff;border:2px solid var(--tinta);padding:10px;margin:12px 0}
.ilus svg{width:100%;height:auto;display:block}

/* ===== Botones y campos ===== */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 18px;margin:4px 8px 4px 0;font-family:var(--f-titulo);font-weight:700;font-size:17px;color:#fff;background:var(--cobre);border:0;border-radius:10px 14px 10px 12px;box-shadow:0 4px 0 var(--cobre-hondo);cursor:pointer;transition:transform var(--t-rapido) ease-out,box-shadow var(--t-rapido) ease-out}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--cobre-hondo)}
.btn.sec{background:#fff;color:var(--tinta);border:2px solid var(--tinta);box-shadow:0 3px 0 var(--tinta)}
.btn.big{font-size:19px;padding:12px 22px}
.btn:disabled{opacity:.45;box-shadow:none;cursor:not-allowed;transform:none}
.campo{font:inherit;min-height:48px;padding:10px 12px;border:2px solid var(--tinta);border-radius:var(--radio);background:#fff;color:var(--tinta);width:100%}
.fila-clave{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.fila-clave .campo{flex:1 1 220px}
.fb{min-height:24px;margin-top:10px;font-family:var(--f-nota);font-size:16px}
.good-text{color:var(--bien)}
.bad-text{color:var(--mal)}
.bad-text::before{content:"✗ ";font-family:var(--f-titulo)}
.icono{width:1.2em;height:1.2em;flex:0 0 auto;vertical-align:-.2em}
```

Al final de `estilos.css` agregar:

```css
/* ===== Movimiento reducido ===== */
@media (prefers-reduced-motion: reduce){
  *,*::before,*::after{animation-duration:1ms !important;animation-iteration-count:1 !important;transition-duration:1ms !important;scroll-behavior:auto !important}
  .hoja.ladeada,.hoja.ladeada.der{transform:none}
}
```

- [ ] **Step 5: Íconos y la imagen de Tuli en `index.html`**

Antes de `function eqActual()`, agregar:

```js
/* =========================================================
   ÍCONOS: SVG de trazo uniforme. El texto de al lado da el significado.
   ========================================================= */
const ICONOS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cruz: '<path d="M6 6l12 12M18 6L6 18"/>',
  estrella: '<path d="M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z" fill="currentColor"/>',
  'estrella-vacia': '<path d="M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z"/>',
  candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  volver: '<path d="M15 5l-7 7 7 7"/>',
  familia: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.3 2.2-6 5-6s5 2.7 5 6M13 20c0-2.6 1.8-4.6 4-4.6s4 2 4 4.6"/>',
  foco: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  ejecutar: '<path d="M7 5l12 7-12 7z" fill="currentColor"/>',
  reiniciar: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>',
  aviso: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" fill="currentColor"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  panel: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="8" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="16" cy="12" r="1.8"/>',
  base: '<ellipse cx="12" cy="16" rx="9" ry="3"/><path d="M8 13V7M16 13V7M6 21l1.5-2M18 21l-1.5-2M12 21v-2"/>',
  ojos: '<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="9" cy="12" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/>',
  brazos: '<path d="M4 20l6-6 4 2 4-7"/><circle cx="10" cy="14" r="1.6"/><circle cx="14" cy="16" r="1.6"/><path d="M16 6l2 3 3-2"/>',
  antenas: '<path d="M9 21V10M15 21V10M9 10L6 4M15 10l3-6M7 21h10"/><circle cx="6" cy="4" r="1.8" fill="currentColor"/><circle cx="18" cy="4" r="1.8"/>',
  escaner: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21"/><path d="M8 9.5c.6-1.2 2-1.8 3.3-1.2"/>'
};
function icono(nombre, clase = ''){
  return `<svg class="icono ${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre] || ''}</svg>`;
}

/* Imagen de Tuli: provisional (hoja de tres vistas, 0 a 6); la Tarea 6b la cambia por las imágenes nuevas */
const TULI_ARTE = {ruta: n => 'img/tuli-' + Math.min(n, 6) + '.png', tresVistas: true};
```

Reemplazar `tuliSVG`:

```js
function tuliSVG(estado = 'idle', eq = {}, clase = ''){
  const cls = estado === 'feliz' ? 't-cheer' : (estado === 'pensar' ? 't-shake' : 't-bob');
  const n = Math.min(7, Object.values(eq).filter(Boolean).length);
  const alt = 'Tuli con ' + n + ' de 7 mejoras';
  if (TULI_ARTE.tresVistas){
    return `<div class="tuli-svg tuli-img ${cls} ${clase}" role="img" aria-label="${alt}" style="background-image:url('${TULI_ARTE.ruta(n)}')"></div>`;
  }
  return `<img class="tuli-svg tuli-foto ${cls} ${clase}" src="${TULI_ARTE.ruta(n)}" alt="${alt}" width="512" height="512" decoding="async">`;
}
```

En el `<header class="top">`, reemplazar el botón de papás:

```html
<div class="top-der"><span class="nombre-top" id="nombreTop"></span><button class="padres-btn" onclick="ir('padres')"><svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.3 2.2-6 5-6s5 2.7 5 6M13 20c0-2.6 1.8-4.6 4-4.6s4 2 4 4.6"/></svg>Papás</button></div>
```

(Es el mismo dibujo de `ICONOS.familia`, escrito a mano porque el encabezado no lo pinta el script.)

En `render()`, cambiar `'Aprendiz: ' + S.nombre` por `'planos de ' + S.nombre`, y en `tests/progreso.test.mjs` la línea `assert.equal(p.elementos.nombreTop.textContent, 'Aprendiz: Lucía');` por `assert.equal(p.elementos.nombreTop.textContent, 'planos de Lucía');`.

- [ ] **Step 6: Correr las pruebas**

Run: `node --test`
Expected: todas pasan. Si falla el contraste de algún par, se ajusta el tono del token en `estilos.css` (nunca se quita el par de la prueba) y se anota el valor nuevo en la sección «Colores» de la spec.

- [ ] **Step 7: Mirar la página**

Run: `python3 -m http.server 8765` (en segundo plano) y abrir `http://localhost:8765/` en el navegador.
Expected: fondo índigo cuadriculado, tarjetas como hojas de papel, fuentes nuevas y la app funcionando como antes. Se cierra el servidor al terminar.

- [ ] **Step 8: Commit**

```bash
git add estilos.css index.html tests/estilos.test.mjs tests/pagina.test.mjs tests/progreso.test.mjs
git commit -m "style: base del Plano azul en estilos.css, íconos SVG e imagen de Tuli

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6b: Imágenes de Tuli, cara del chat y video final

El usuario entregó los recursos en `/home/cvega/Descargas/tuli/convertidos/`, fuera del repositorio. Son datos descargados: se abren como imágenes y video, y no se ejecuta nada de esa carpeta.

| Archivo de origen | Uso | Destino |
|---|---|---|
| `tuli stage 0.webp` … `tuli stage 6.webp` (1024×1536) | Tuli con 0 a 6 mejoras | `img/tuli-0.webp` … `img/tuli-6.webp` (512×768) |
| `chatbot icon.webp` | Cara de Tuli: botón y mensajes de la charla, pistas del editor | `img/tuli-cara.webp` (256×256) |
| `tuli 1.webp` | Tuli que habla dentro de las misiones (`tuliHTML`) | `img/tuli-habla.webp` (384×576) |
| `tuli full.mp4` (5 s, 768×1152, con sonido, 5.8 MB) | Mejora 7: se ve al aprobar el reto final de la zona 7 y en «Tuli está completo» | `video/tuli-completo.mp4` |

Decisiones del usuario: no hay imagen de la etapa 7; **el video es la mejora 7**. Con las 7 zonas pasadas, Tuli se muestra con la imagen de la etapa 6.

**Files:**
- Create: `img/tuli-0.webp` … `img/tuli-6.webp`, `img/tuli-cara.webp`, `img/tuli-habla.webp`, `video/tuli-completo.mp4`
- Delete: `img/tuli-0.png` … `img/tuli-6.png`
- Modify: `index.html` (`TULI_ARTE`, `tuliSVG`; nuevas `tuliCara`, `tuliHabla`, `VIDEO_TULI`, `htmlVideoTuli`; `tuliHTML`, `montarCharla`, `pintarCharla`, `globoPista`)
- Modify: `estilos.css`
- Test: `tests/pagina.test.mjs`

**Interfaces:**
- Consumes: `tuliSVG` y `TULI_ARTE` de la Tarea 6
- Produces:
  - `TULI_ARTE = {ruta: n => 'img/tuli-' + Math.min(n, 6) + '.webp', tresVistas: false}`
  - `tuliCara(clase?: string) → string` (`<img>` de la cara con `alt=""`, porque siempre va junto al nombre «Tuli»)
  - `tuliHabla() → string` (`<img>` de `img/tuli-habla.webp`)
  - `VIDEO_TULI = 'video/tuli-completo.mp4'` y `htmlVideoTuli(id: string) → string` (`<video>` con controles, `playsinline`, `preload="metadata"` y `poster` de la etapa 6)
- Las Tareas 7 y 10 usan `htmlVideoTuli` en el tablero completo y en la mejora instalada de la zona 7.

- [ ] **Step 1: Escribir las pruebas que fallan**

Agregar a `tests/pagina.test.mjs`. Juntar `existsSync` y `statSync` con el `import` de `node:fs` que ya existe, e importar `cargarPagina` de `./helpers/pagina.mjs`:

```js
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
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test`
Expected: FAIL con `Falta img/tuli-0.webp`.

- [ ] **Step 3: Convertir y copiar los recursos**

Guardar este script en la carpeta temporal de la sesión (`$SCRATCH`, no dentro de la carpeta descargada) como `conv_tuli.py`:

```python
import sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(dst, 'img'), exist_ok=True)
def guardar(im, ruta, calidad=80):
    im.save(ruta, 'WEBP', quality=calidad, method=6)
    print(ruta, im.size, os.path.getsize(ruta) // 1024, 'KB')
for n in range(7):
    im = Image.open(os.path.join(src, f'tuli stage {n}.webp')).convert('RGBA').resize((512, 768), Image.LANCZOS)
    guardar(im, os.path.join(dst, 'img', f'tuli-{n}.webp'))
cara = Image.open(os.path.join(src, 'chatbot icon.webp')).convert('RGBA')
x0, y0, x1, y1 = cara.getbbox()
lado = max(x1 - x0, y1 - y0)
cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
cuadro = cara.crop((cx - lado // 2, cy - lado // 2, cx + lado // 2, cy + lado // 2))
guardar(cuadro.resize((256, 256), Image.LANCZOS), os.path.join(dst, 'img', 'tuli-cara.webp'), 85)
habla = Image.open(os.path.join(src, 'tuli 1.webp')).convert('RGBA').resize((384, 576), Image.LANCZOS)
guardar(habla, os.path.join(dst, 'img', 'tuli-habla.webp'))
```

`crop` con coordenadas fuera de la imagen rellena con transparente, así que la cara queda centrada en un cuadrado.

```bash
python3 -I "$SCRATCH/conv_tuli.py" /home/cvega/Descargas/tuli/convertidos .
mkdir -p video && cp "/home/cvega/Descargas/tuli/convertidos/tuli full.mp4" video/tuli-completo.mp4
git rm -q img/tuli-0.png img/tuli-1.png img/tuli-2.png img/tuli-3.png img/tuli-4.png img/tuli-5.png img/tuli-6.png
ls -l img video
```

Expected: 9 archivos `.webp` de menos de 150 KB y `video/tuli-completo.mp4` (5.8 MB). No hay `ffmpeg` en esta máquina, así que el video se deja como está: con `preload="metadata"` solo se descarga cuando se va a ver. Si después se instala `ffmpeg`, se puede bajar a unos 2 MB con `ffmpeg -i video/tuli-completo.mp4 -vf scale=480:-2 -c:v libx264 -crf 28 -c:a aac -b:a 96k -movflags +faststart salida.mp4`.

- [ ] **Step 4: Usar las imágenes nuevas en `index.html`**

Reemplazar `TULI_ARTE`:

```js
const TULI_ARTE = {ruta: n => 'img/tuli-' + Math.min(n, 6) + '.webp', tresVistas: false};
```

En `tuliSVG`, la rama `<img>` queda en formato 2:3. El texto alternativo cuenta las 7 mejoras aunque la imagen sea la 6:

```js
  return `<img class="tuli-svg tuli-foto ${cls} ${clase}" src="${TULI_ARTE.ruta(n)}" alt="${alt}" width="512" height="768" decoding="async">`;
```

Debajo de `tuliSVG`, agregar:

```js
function tuliCara(clase = ''){ return `<img class="tuli-cara ${clase}" src="img/tuli-cara.webp" alt="" width="256" height="256" decoding="async">`; }
function tuliHabla(){ return '<img class="tuli-habla" src="img/tuli-habla.webp" alt="" width="384" height="576" decoding="async">'; }
const VIDEO_TULI = 'video/tuli-completo.mp4';
function htmlVideoTuli(id){
  return `<video class="video-tuli" id="${id}" src="${VIDEO_TULI}" poster="img/tuli-6.webp" controls playsinline preload="metadata" width="768" height="1152" aria-label="Tuli completo con sus siete mejoras"></video>`;
}
```

Cambios de uso:
- En `tuliHTML`, `tuliSVG(estado, eqActual(), 'mini')` → `tuliHabla()`.
- En `montarCharla`, `fab.innerHTML = tuliSVG('idle', eqActual(), 'mini');` → `fab.innerHTML = tuliCara();`, y en el encabezado del panel `${tuliSVG('idle', eqActual(), 'mini')}` → `${tuliCara()}`.
- En `pintarCharla` y `globoPista`, `tuliSVG('idle', eqActual(), 'mini')` → `tuliCara()`.

Comprobar que no queda ninguna imagen chica de la etapa:

Run: `grep -c "'mini')" index.html`
Expected: `0`

En `estilos.css`, quitar la regla `.tuli-img{…}` del recorte de tres vistas y la de `.tuli-img.mini`, y agregar:

```css
.tuli-foto{display:block;width:100%;height:auto;aspect-ratio:2/3}
.tuli-cara{display:block;width:100%;height:auto;aspect-ratio:1}
.tuli-habla{display:block;width:100%;height:auto;aspect-ratio:2/3}
.video-tuli{display:block;width:min(100%,360px);height:auto;aspect-ratio:2/3;margin:12px auto;border:3px solid var(--tinta);background:var(--plano-sombra)}
```

- [ ] **Step 5: Correr las pruebas**

Run: `node --test`
Expected: todas pasan.

- [ ] **Step 6: Commit**

```bash
git add img/ video/ index.html estilos.css tests/
git commit -m "feat: imágenes nuevas de Tuli, cara para la charla y video final

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Pantalla principal (Tuli protagonista)

**Files:**
- Modify: `index.html` (`siguienteMision`, `htmlBienvenida`, `htmlMapa`; nuevas `htmlPlanoTuli`, `htmlSiguiente`, `htmlSemana`, `htmlZonas`, `NOTAS_TULI`)
- Modify: `estilos.css` (sección «Principal»)
- Test: `tests/tablero.test.mjs` (nuevo)

**Interfaces:**
- Consumes: `semanaActual`, `hoyLocal`, `estrellasZona`, `mejorasInstaladas`, `MEJORAS`, `icono`, `tuliSVG`, `eqActual`, `htmlVideoTuli` (Tarea 6b)
- Produces: `siguienteMision() → {i, j, txt} | null` (`j` = índice del reto pendiente o `-1` si toca el reto final); `NOTAS_TULI: {[k]: {x, y, lado}}`

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/tablero.test.mjs`:

```js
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
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/tablero.test.mjs`
Expected: FAIL (aparece «XP», no hay «versión 1 de 7»).

- [ ] **Step 3: Implementar las vistas**

En `index.html`, reemplazar `siguienteMision`, `htmlBienvenida` y `htmlMapa` por:

```js
function siguienteMision(){
  for (let i = 0; i < UNIDADES.length; i++){
    if (unitDone(i)) continue;
    if (!unlocked(i)) return null;
    const j = UNIDADES[i].ejercicios.findIndex((_,j) => !S.ej[K(i,j)]);
    return j >= 0
      ? {i, j, txt: 'Reto ' + (j+1) + ' de ' + UNIDADES[i].ejercicios.length + ': ' + UNIDADES[i].ejercicios[j].q}
      : {i, j: -1, txt: 'Reto final de la zona: demuestra lo que aprendiste.'};
  }
  return null;
}
function htmlBienvenida(){
  return `<div class="bienvenida">
    <div class="bienvenida-tuli">${tuliSVG('idle', {}, 'grande')}</div>
    <div class="hoja cinta"><p class="nota-mano">${escapar('¡Hola! Soy Tuli, un robot al que le faltan mejoras. ¿Me ayudas a armarme?')}</p>
      <label class="etiqueta-campo" for="nombreIn"><h2>¿Cómo te llamas?</h2></label>
      <div class="fila-clave"><input id="nombreIn" class="campo" maxlength="30" autocomplete="off" placeholder="Tu nombre" onkeydown="if (event.key === 'Enter') guardarNombre(this.value)">
        <button class="btn big" onclick="guardarNombre($('nombreIn').value)">Empezar</button></div></div></div>`;
}

/* ---- Tablero: Tuli protagonista ---- */
// Dónde señala cada nota del plano, en % de las imágenes img/tuli-N.webp (2:3). Se afinan en la Tarea 11.
const NOTAS_TULI = {
  chip:    {x: 46, y: 9,  lado: 'izq'},
  panel:   {x: 56, y: 47, lado: 'der'},
  base:    {x: 30, y: 90, lado: 'izq'},
  ojos:    {x: 60, y: 23, lado: 'der'},
  brazos:  {x: 14, y: 70, lado: 'izq'},
  antenas: {x: 70, y: 4,  lado: 'der'},
  escaner: {x: 76, y: 36, lado: 'der'}
};
function htmlPlanoTuli(){
  const sig = MEJORAS.findIndex((_, i) => !unitDone(i));
  const notas = MEJORAS.map((m, i) => {
    const hecha = unitDone(i);
    if (!hecha && i !== sig) return '';
    const p = NOTAS_TULI[m.k];
    const texto = hecha ? icono('check') + escapar(m.n) : escapar(m.n) + ': zona ' + (i+1);
    return `<span class="nota-plano ${p.lado} ${hecha ? 'hecha' : 'proxima'}" style="left:${p.x}%;top:${p.y}%">${texto}</span>`;
  }).join('');
  return `<div class="plano-tuli">
    <p class="plano-nota">planos de Tuli, versión ${mejorasInstaladas()} de 7</p>
    <div class="tuli-lienzo">${tuliSVG('idle', eqActual(), 'grande')}${notas}</div></div>`;
}
function htmlSiguiente(sig){
  if (!sig) return `<div class="hoja cinta siguiente"><p class="nota-mano">taller completo</p>
    <h2>Tuli está completo</h2><p>Terminaste las siete zonas y Tuli tiene todas sus mejoras.</p>
    ${htmlVideoTuli('videoTablero')}</div>`;
  return `<div class="hoja cinta siguiente"><p class="nota-mano">siguiente misión</p>
    <h2>${escapar(ZONAS[sig.i])}</h2><p>${escapar(sig.txt)}</p>
    <p class="gana">Al terminar la zona, Tuli gana ${icono(MEJORAS[sig.i].k)} <b>${escapar(MEJORAS[sig.i].n.toLowerCase())}</b>.</p>
    <button class="btn big" onclick="ir('unidad',${sig.i})">Seguir armando</button></div>`;
}
function htmlSemana(){
  const semana = semanaActual(hoyLocal(), S.dias);
  const n = semana.filter(d => d.hecho).length;
  const sellos = semana.map(d => `<li class="sello${d.hecho ? ' hecho' : ''}${d.esHoy ? ' hoy' : ''}"${d.esHoy ? ' aria-current="date"' : ''} aria-label="${d.fecha}${d.hecho ? ', con taller' : ''}">${d.letra}</li>`).join('');
  return `<section class="semana" aria-label="Esta semana"><p class="plano-nota">esta semana</p>
    <ol class="sellos">${sellos}</ol>
    <p>${n} ${n === 1 ? 'día' : 'días'} de taller esta semana</p></section>`;
}
function htmlEstrellas(n){
  return `<span class="estrellas" aria-label="${n} de 3 estrellas">${[1,2,3].map(k => icono(k <= n ? 'estrella' : 'estrella-vacia')).join('')}</span>`;
}
function htmlZonas(sig){
  const filas = UNIDADES.map((U, i) => {
    const hecha = unitDone(i), abierta = unlocked(i), actual = sig && sig.i === i;
    const clase = 'zona' + (hecha ? ' hecha' : '') + (actual ? ' actual' : '') + (abierta ? '' : ' bloq');
    const estado = hecha ? htmlEstrellas(estrellasZona(i))
      : (!abierta ? `<span class="zona-estado">${icono('candado')}Se abre al terminar la ${i}</span>`
      : `<span class="zona-estado">${actual ? '<span class="sr">zona actual, </span>' : ''}${hechos(i)} de ${U.ejercicios.length} retos</span>`);
    return `<li><button class="${clase}" ${abierta ? `onclick="ir('unidad',${i})"` : 'disabled'}>
      <span class="zona-n">${i+1}</span>
      <span class="zona-t"><b>${escapar(U.titulo)}</b><small>${icono(MEJORAS[i].k)}${escapar(MEJORAS[i].n)}</small></span>
      ${estado}</button></li>`;
  }).join('');
  return `<section aria-label="Zonas"><p class="plano-nota">zonas</p><ol class="zonas">${filas}</ol></section>`;
}
function htmlMapa(){
  const nombre = S.nombre || '';
  if (!nombre) return htmlBienvenida();
  const pasadas = mejorasInstaladas();
  const sig = siguienteMision();
  const saludoTuli = pasadas === 0 ? TULI_HOLA : (sig ? TULI_PISTA[sig.i] : '¡Gracias! Ya tengo mis siete mejoras.');
  return `<div class="tablero">
    <div class="tablero-izq">
      <h2 class="saludo">Hola, ${escapar(nombre)}</h2>
      <p class="dice-tuli">${escapar(saludoTuli)}</p>
      ${htmlPlanoTuli()}
      ${htmlSiguiente(sig)}
    </div>
    <div class="tablero-der">${htmlSemana()}${htmlZonas(sig)}</div>
  </div>`;
}
```

Notas para quien implementa:
- La prueba de `pagina.test.mjs` exige que el código tenga `? TULI_HOLA :`, y esa forma se conserva.
- `contextoCharla` usa `sig.txt`, que ahora dice «Reto 2 de 5: …» y sigue funcionando.
- El texto «zona actual» de la prueba sale del `<span class="sr">`, que se oculta visualmente con la clase `.sr` del CSS de abajo.
- En `htmlBienvenida`, el texto de `<p class="nota-mano">` pasa por `escapar` como antes, y el `aria-label` viejo del campo se reemplaza por la etiqueta visible.

- [ ] **Step 4: CSS de la pantalla principal**

En `estilos.css`, borrar las reglas de los selectores viejos del tablero: `.saludo`, `.saludo h2`, `.saludo p`, `.tablero`, `.tuli-panel`, `.placa`, `.escena`, `.nivel-row`, `.nivel`, `.xpbar`, `.xpbar div`, `.xptxt`, `.piezas`, `.pieza` (todas sus variantes), `.pico`, `.ptxt` (y variantes), `.acciones-panel`, `.mision-grande` (y variantes), `.misiones-tit`, `.mis` (y variantes), `.ruta`, `.ruta::before`, `.nodo` (y variantes), `.sello`, `.sello .mn`, `.pz` (y variantes), `.bienvenida`, `.bienvenida h2`, `.tuli-svg`, `.tuli-img`, `.tuli-img.mini`, sus `@keyframes` exclusivos y las reglas de `.tablero` y `.tuli-panel` dentro de los `@media`. Después agregar:

```css
/* ===== Principal ===== */
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.tablero{display:grid;gap:28px}
@media (min-width:900px){.tablero{grid-template-columns:1.1fr 1fr;align-items:start}}
.saludo{font-size:34px;color:#fff;margin:0}
.dice-tuli{font-family:var(--f-nota);color:var(--lavanda);margin:4px 0 8px;max-width:46ch}
.plano-tuli{position:relative}
.tuli-lienzo{position:relative;width:min(100%,340px);margin:0 auto}
.tuli-svg.grande{width:100%}
.tuli-svg{width:180px;height:auto;display:block}
.nota-plano{position:absolute;display:inline-flex;align-items:center;gap:4px;font-family:var(--f-nota);font-size:15px;white-space:nowrap;color:var(--papel)}
.nota-plano::after{content:"";width:40px;border-top:2px solid currentColor}
.nota-plano.izq{transform:translate(-100%,-50%)}
.nota-plano.der{transform:translate(0,-50%);flex-direction:row-reverse}
.nota-plano.proxima{color:var(--lavanda)}
.nota-plano.proxima::after{border-top-style:dashed}
.nota-plano.hecha .icono{color:var(--cian)}
@media (max-width:520px){.nota-plano{font-size:13px}.nota-plano::after{width:18px}}
.siguiente h2{font-size:24px}
.gana{display:flex;align-items:center;gap:6px;flex-wrap:wrap;color:var(--gris-papel)}
.gana .icono{color:var(--cobre)}
.sellos{list-style:none;display:flex;gap:8px;padding:0;margin:8px 0}
.sello{width:40px;height:40px;border-radius:50%;border:2px dashed var(--lavanda);color:var(--lavanda);display:grid;place-items:center;font-family:var(--f-titulo);font-weight:700}
.sello.hecho{border:2px solid var(--oro);background:var(--oro);color:var(--plano);transform:rotate(-8deg)}
.sello.hoy{box-shadow:0 5px 0 -2px var(--cian)}
.semana{margin-bottom:22px}
.zonas{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:10px}
.zona{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px;text-align:left;font:inherit;cursor:pointer;background:var(--papel);color:var(--tinta);border:0;box-shadow:var(--sombra-hoja);border-radius:3px;transition:transform var(--t-rapido) ease-out}
.zona:hover{transform:translateX(3px)}
.zona.actual{outline:3px solid var(--cian);outline-offset:2px}
.zona.bloq{background:transparent;color:var(--lavanda);box-shadow:none;border:2px dashed var(--plano-linea);cursor:not-allowed}
.zona.bloq:hover{transform:none}
.zona-n{width:30px;height:30px;flex:0 0 auto;border-radius:50%;border:2px solid currentColor;display:grid;place-items:center;font-family:var(--f-titulo);font-weight:800}
.zona-t{flex:1;display:grid}
.zona-t b{font-family:var(--f-titulo);font-size:17px}
.zona-t small{display:inline-flex;gap:6px;align-items:center;color:var(--gris-papel)}
.zona.bloq .zona-t small{color:var(--lavanda)}
.zona-estado{display:inline-flex;gap:6px;align-items:center;font-family:var(--f-nota);font-size:14px;text-align:right}
.estrellas{display:inline-flex;color:#B07800}
.estrellas .icono{width:22px;height:22px}
.bienvenida{display:grid;gap:20px;max-width:640px;margin:20px auto;justify-items:center}
.bienvenida-tuli{width:min(70vw,260px)}
.bienvenida .hoja{width:100%}
```

`#B07800` en las estrellas sobre papel: el contraste solo aplica a texto; las estrellas son gráficos y además llevan `aria-label`.

- [ ] **Step 5: Correr las pruebas**

Run: `node --test`
Expected: todas pasan.

- [ ] **Step 6: Mirar la página a 1280 px y 768 px**

Con el servidor de la Tarea 6, revisar que las notas del plano no se salgan del lienzo ni tapen a Tuli. Si se salen, ajustar `x` en `NOTAS_TULI`. El ajuste final se hace con las imágenes nuevas.

- [ ] **Step 7: Commit**

```bash
git add index.html estilos.css tests/tablero.test.mjs
git commit -m "feat: pantalla principal con Tuli protagonista, semana y estrellas

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 8: Misión con índice y ejercicios

**Files:**
- Modify: `index.html` (`render`, `htmlUnidad`, `htmlEj`, `quizEx`, `htmlCompletar`, `htmlPredecir`, `predElegir`, `htmlVF`, `vfRazon`, `queVe`; nuevas `seccionesUnidad`, `htmlIndice`, `observarIndice`, objeto `elegidaMal`)
- Modify: `estilos.css` (sección «Misión» y «Ejercicios»)
- Test: `tests/mision.test.mjs` (nuevo)

**Interfaces:**
- Consumes: `MEJORAS`, `icono`, `hechos`, `exDone`, `unitDone`, `CODIGOS`, `EJEMPLOS`, `VIDEOS`, `sumarFallo`, `nvMal`
- Produces: `seccionesUnidad(i) → Array<{id, n, hecha}>` (ids `aprende`, `ejemplo`, `practica`, `programa`, `reto`; los elementos llevan `id="sec-<id>"`); `elegidaMal: {[key]: number}`

- [ ] **Step 1: Escribir las pruebas que fallan**

Crear `tests/mision.test.mjs`:

```js
// Pruebas de la página de una misión: índice, encabezado, ejercicios y mejora instalada.
// Ejecutar desde la raíz del proyecto con:  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarPagina, copia } from './helpers/pagina.mjs';

const conProgreso = (estado) => cargarPagina({ guardado: { 'escuelita-v2': JSON.stringify({ v: 2, nombre: 'Lu', ej: {}, ev: {}, cod: {}, ...estado }) } });
const app = (p) => p.elementos.app.innerHTML;
// Solo los emojis que se usaban como íconos (piezas, candado, papás); los de las lecciones son contenido y se quedan.
const EMOJIS_ICONO = /🧙|🪄|🦾|🧥|📡|🔒|👪/u;

test('la misión tiene un índice con enlaces a cada sección', () => {
  const p = conProgreso({});
  p.evaluar(`ir('unidad', 0)`);
  for (const id of ['aprende', 'practica', 'programa', 'reto']) {
    assert.match(app(p), new RegExp(`href="#sec-${id}"`), 'Falta el enlace a ' + id);
    assert.match(app(p), new RegExp(`id="sec-${id}"`), 'Falta la sección ' + id);
  }
  assert.match(app(p), /Practica 0\/\d+/);
});

test('una zona sin ejemplo no muestra esa entrada del índice', () => {
  const p = conProgreso({});
  p.evaluar(`EJEMPLOS[0] = ''`);
  p.evaluar(`ir('unidad', 0)`);
  assert.doesNotMatch(app(p), /href="#sec-ejemplo"/);
  assert.doesNotMatch(app(p), /id="sec-ejemplo"/);
});

test('se pinta sin IntersectionObserver (tabletas viejas)', () => {
  const p = conProgreso({});
  assert.equal(p.evaluar('typeof IntersectionObserver'), 'undefined');
  assert.doesNotThrow(() => p.evaluar(`ir('unidad', 0)`));
});

test('el encabezado dice qué mejora se gana', () => {
  const p = conProgreso({});
  p.evaluar(`ir('unidad', 0)`);
  assert.match(app(p), /Al terminar, Tuli gana <b>chip cerebro<\/b>/);
});

test('cada ejercicio dice «reto N de M» y los hechos se marcan', () => {
  const p = conProgreso({ ej: { u0e0: true } });
  p.evaluar(`ir('unidad', 0)`);
  const n = p.evaluar('UNIDADES[0].ejercicios.length');
  assert.match(app(p), new RegExp(`reto 1 de ${n}`));
  assert.match(app(p), /class="hoja ejercicio hecho"/);
});

test('la opción equivocada de un quiz queda marcada', () => {
  const p = conProgreso({});
  const [i, j] = copia(p.evaluar(`(() => { for (let i = 0; i < UNIDADES.length; i++) { const j = UNIDADES[i].ejercicios.findIndex(e => e.t === 'quiz'); if (j >= 0) return [i, j]; } })()`));
  p.evaluar(`ir('unidad', ${i})`);
  const mal = p.evaluar(`(UNIDADES[${i}].ejercicios[${j}].a + 1) % UNIDADES[${i}].ejercicios[${j}].o.length`);
  p.evaluar(`quizEx(${i}, ${j}, ${mal})`);
  assert.match(app(p), new RegExp(`class="mal"[^>]*onclick="quizEx\\(${i},${j},${mal}\\)"`));
  assert.match(p.elementos['fb-u' + i + 'e' + j].innerHTML, /bad-text/);
});

test('la página de la misión no usa emojis como íconos', () => {
  const p = conProgreso({});
  p.evaluar(`ir('unidad', 0)`);
  assert.doesNotMatch(app(p), EMOJIS_ICONO);
  assert.doesNotMatch(app(p), /class="insignia"/);
});
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/mision.test.mjs`
Expected: FAIL (no hay `href="#sec-aprende"`).

- [ ] **Step 3: Implementar la misión**

Reemplazar `htmlUnidad` por:

```js
/* ---- Una misión (zona): una sola página con índice ---- */
function seccionesUnidad(i){
  const n = UNIDADES[i].ejercicios.length;
  return [
    {id: 'aprende', n: 'Aprende', hay: true, hecha: false},
    {id: 'ejemplo', n: 'Ejemplo', hay: !!EJEMPLOS[i], hecha: false},
    {id: 'practica', n: 'Practica ' + hechos(i) + '/' + n, hay: n > 0, hecha: exDone(i)},
    {id: 'programa', n: 'Programa', hay: !!CODIGOS[i], hecha: !!(S.cod && S.cod['u'+i])},
    {id: 'reto', n: 'Reto final', hay: true, hecha: unitDone(i)}
  ].filter(s => s.hay);
}
function htmlIndice(i){
  return `<nav class="indice" aria-label="Partes de la misión"><ol>${seccionesUnidad(i).map(s =>
    `<li><a href="#sec-${s.id}" data-sec="${s.id}"${s.hecha ? ' class="hecha"' : ''}>${s.hecha ? icono('check') : ''}${escapar(s.n)}</a></li>`).join('')}</ol></nav>`;
}
function htmlUnidad(i){
  const U = UNIDADES[i], M = MEJORAS[i];
  const ejemplo = EJEMPLOS[i] ? `<section id="sec-ejemplo" class="hoja"><p class="nota-mano">ejemplo resuelto</p>${EJEMPLOS[i]}</section>` : '';
  const video = VIDEOS[i] ? `<div class="hoja video"><p class="nota-mano">video recomendado</p>${VIDEOS[i]}</div>` : '';
  return `<div class="volver"><button class="btn sec" onclick="ir('mapa')">${icono('volver')}Taller</button></div>
    <div class="mision">
      ${htmlIndice(i)}
      <div class="mision-cuerpo">
        <section id="sec-aprende" class="leccion">
          <header class="hoja cinta mision-cabeza">
            <div class="mision-tuli">${tuliSVG('idle', eqActual())}</div>
            <div><p class="nota-mano">zona ${i+1}: ${escapar(ZONAS[i].replace(/^Zona \d+ · /, ''))}</p>
              <h2>${U.titulo}</h2><p class="relato">${RELATO[i]}</p>
              <p class="gana">${icono(M.k)} Al terminar, Tuli gana <b>${escapar(M.n.toLowerCase())}</b>.</p></div>
          </header>
          <div class="hoja">${U.svg ? '<div class="ilus">' + U.svg + '</div>' : ''}${U.secciones.join('')}</div>
          ${video}
        </section>
        ${ejemplo}
        ${tuliHTML(TULI_PISTA[i])}
        <section id="sec-practica" class="practica"><h3 class="titulo-plano">Practica</h3>
          ${U.ejercicios.map((ex,j) => htmlEj(i,j,ex)).join('')}</section>
        <section id="sec-programa">${htmlCodigo(i)}</section>
        <section id="sec-reto">${htmlEval(i)}</section>
      </div>
    </div>`;
}
```

En `render()`, después de los `if/else` que pintan `app.innerHTML`, agregar `if (vista.tipo === 'unidad') observarIndice();` y debajo de `render` la función:

```js
let observador = null;
function observarIndice(){
  if (observador){ observador.disconnect(); observador = null; }
  if (typeof IntersectionObserver === 'undefined') return;
  const enlaces = document.querySelectorAll('.indice a');
  observador = new IntersectionObserver(entradas => {
    for (const e of entradas){
      if (!e.isIntersecting) continue;
      const id = e.target.id.replace('sec-', '');
      enlaces.forEach(a => a.classList.toggle('activa', a.dataset.sec === id));
    }
  }, {rootMargin: '-40% 0px -55% 0px'});
  document.querySelectorAll('.mision-cuerpo > section[id^="sec-"]').forEach(s => observador.observe(s));
}
```

En `ir()`, para que al cambiar de vista no quede un observador viejo, no hace falta nada más: `observarIndice` desconecta el anterior en cada `render` de una misión y la pantalla principal no tiene secciones observadas.

En `queVe()`, cambiar `const tarjeta = el.closest('.card');` por `const tarjeta = el.closest('.hoja, .card');`.

- [ ] **Step 4: Implementar los ejercicios**

Reemplazar `htmlEj`:

```js
function htmlEj(i,j,ex){
  const key = K(i,j), n = UNIDADES[i].ejercicios.length;
  if (S.ej[key]){
    return `<article class="hoja ejercicio hecho" id="ej-${key}"><p class="nota-mano">reto ${j+1} de ${n}</p>
      <p class="hecho-linea">${icono('check')}<b>${ex.q}</b></p>${ex.e ? '<p class="relato">' + ex.e + '</p>' : ''}</article>`;
  }
  let body;
  if (ex.t === 'quiz') body = `<div class="opts">${ex.o.map((t,k) => `<button${elegidaMal[key] === k ? ' class="mal"' : ''} onclick="quizEx(${i},${j},${k})">${escapar(t)}</button>`).join('')}</div><div class="fb" id="fb-${key}" aria-live="polite"></div>`;
  else if (ex.t === 'orden') body = htmlOrden(i,j,ex);
  else if (ex.t === 'robot') body = htmlRobot(i,j,ex);
  else body = HTML_NUEVOS[ex.t](i,j,ex);
  return `<article class="hoja ejercicio" id="ej-${key}"><p class="nota-mano">reto ${j+1} de ${n}</p><h3>${ex.q}</h3>${body}</article>`;
}
```

Antes de `function quizEx`, agregar `const elegidaMal = {};` y reemplazar `quizEx`:

```js
function quizEx(i,j,k){
  const key = K(i,j), ex = UNIDADES[i].ejercicios[j];
  if (k === ex.a) return completarEj(i, j);
  elegidaMal[key] = k;
  nvMal(i, j, 'Casi. Piénsalo otra vez.');
}
```

(`nvMal` ya suma el fallo y vuelve a pintar; por eso se quita el `sumarFallo` que la Tarea 3 puso en `quizEx`.)

En `htmlPredecir`, el botón queda `<button${elegidaMal[K(i,j)] === k ? ' class="mal"' : ''} onclick="predElegir(${i},${j},${k})">`, y en `predElegir`, antes de `nvMal(…)`, agregar `elegidaMal[K(i,j)] = k;`.

En `htmlVF`, los botones de razones quedan `<button${elegidaMal[K(i,j)] === k ? ' class="mal"' : ''} onclick="vfRazon(${i},${j},${k})">`, y en `vfRazon`, antes de `nvMal(…)`, agregar `elegidaMal[K(i,j)] = k;`.

En `fbDiv`, agregar `aria-live="polite"`: ``const fbDiv = (i,j) => `<div class="fb" id="fb-${K(i,j)}" aria-live="polite"></div>`;``

- [ ] **Step 5: CSS de la misión y los ejercicios**

En `estilos.css`, borrar las reglas viejas: `.hero` (y variantes, incluidas `.hero .aurora`, `.hero .estrellas`, `.estrellas i` y sus `nth-child`, y los `@keyframes` que solo usan esas), `.insignia`, `.bloque` (y variantes), `.progreso-ej` (y variantes), `.barra`, `.barra div`, `.volver`, `.cabecera-unidad` (y variantes), `.opts`, `.opts button`, `.opts button.sel`, `.box`, `.chip`, `details`, `summary`, `.asig` (y variantes), `.op` (y variantes), `.pasos-lista` (y variantes), `.hueco` (y variantes), `.lineas`, `.linea` (y variantes), `.opts.vf`, `.opts.predecir` (y variantes), `.mini-term`, `.video`, `.video a`. Agregar:

```css
/* ===== Misión ===== */
.volver{margin-bottom:12px}
.mision{display:grid;gap:20px}
@media (min-width:900px){.mision{grid-template-columns:170px 1fr;align-items:start}}
.indice{position:sticky;top:72px;z-index:10}
.indice ol{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.indice a{display:flex;align-items:center;gap:6px;min-height:44px;padding:8px 12px;border-left:3px solid var(--plano-linea);color:var(--lavanda);font-family:var(--f-titulo);font-weight:700;text-decoration:none}
.indice a.hecha{color:var(--papel);border-color:var(--cian)}
.indice a.activa{background:var(--oro);color:var(--plano);border-color:var(--oro)}
@media (max-width:899px){
  .indice{top:62px;background:var(--plano);margin:0 -16px;padding:6px 16px;border-bottom:2px solid var(--plano-linea)}
  .indice ol{display:flex;overflow-x:auto;gap:6px;scrollbar-width:none}
  .indice ol::-webkit-scrollbar{display:none}
  .indice a{border-left:0;border-bottom:3px solid var(--plano-linea);white-space:nowrap}
  .indice a.hecha{border-color:var(--cian)}
}
.mision-cuerpo > section{scroll-margin-top:130px}
.mision-cabeza{display:flex;gap:16px;align-items:flex-start}
.mision-tuli{width:90px;flex:0 0 auto}
.mision-tuli .tuli-svg{width:100%}
@media (max-width:520px){.mision-cabeza{flex-direction:column}}
.titulo-plano{color:#fff;margin:28px 0 14px}
.hoja.video a{color:var(--cobre);font-weight:600}

/* ===== Ejercicios ===== */
.ejercicio h3{font-size:20px}
.ejercicio.hecho{padding:12px 18px}
.hecho-linea{display:flex;gap:8px;align-items:center;margin:0}
.hecho-linea .icono{color:var(--bien)}
.opts{display:grid;gap:10px;margin:10px 0;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}
.opts button,.op{display:flex;align-items:center;gap:8px;min-height:52px;padding:10px 14px;text-align:left;font:inherit;font-weight:600;color:var(--tinta);background:#fff;border:2px solid var(--tinta);border-radius:var(--radio);cursor:pointer;transition:transform var(--t-rapido) ease-out,background var(--t-rapido)}
.opts button:hover,.op:hover{background:#FFF7DD}
.opts button:active,.op:active{transform:scale(.98)}
.opts button.sel,.op.sel{background:#DDF8FB;border-color:var(--tinta);box-shadow:inset 0 0 0 2px var(--cian)}
.opts button.mal,.op.mal{border-style:dashed;border-color:var(--mal);background:#FCE9E4}
.opts button.mal::before,.op.mal::before{content:"✗";font-family:var(--f-titulo);color:var(--mal)}
.opts.vf{grid-template-columns:1fr 1fr}
.opts.predecir button{font-family:ui-monospace,Menlo,Consolas,monospace}
.mini-term{margin:0;white-space:pre-wrap;font-size:15px}
.box{min-height:56px;padding:10px;border:2px dashed var(--linea-papel);background:#fff;margin:10px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.chip{display:inline-flex;align-items:center;padding:6px 10px;border-radius:8px;background:var(--plano);color:#fff;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px}
details{margin:8px 0} summary{cursor:pointer;font-family:var(--f-nota);color:var(--cobre);min-height:44px;display:flex;align-items:center}
.asig{display:grid;gap:10px;margin:10px 0}
.asig-fila{display:grid;gap:8px;padding-bottom:10px;border-bottom:1.5px dashed var(--linea-papel)}
.asig-fila:last-child{border-bottom:0}
.asig-txt{font-weight:600}
.asig-ops{display:flex;flex-wrap:wrap;gap:8px}
.pasos-lista{padding-left:22px}
.pasos-lista li{margin:4px 0}
.hueco{display:inline-block;min-width:60px;padding:2px 10px;border-bottom:3px solid var(--cobre);font-weight:700;text-align:center}
.hueco.mal{border-bottom-style:dashed;color:var(--mal)}
.lineas{display:grid;gap:6px;margin:10px 0}
.linea{display:flex;align-items:center;gap:12px;min-height:48px;padding:8px 12px;font:inherit;text-align:left;background:#fff;border:2px solid var(--tinta);border-radius:8px;cursor:pointer;color:var(--tinta)}
.linea .ln{font-family:var(--f-titulo);color:var(--gris-papel);width:20px}
.lineas.codigo .lc{font-family:ui-monospace,Menlo,Consolas,monospace}
.linea.revisada{border-style:dashed;opacity:.7}
.linea.revisada .lc{text-decoration:line-through}
```

- [ ] **Step 6: Correr las pruebas**

Run: `node --test`
Expected: todas pasan. Si alguna prueba de `ejercicios.test.mjs` o `pistas.test.mjs` buscaba la clase `card sub` del ejercicio, se cambia a `hoja ejercicio` (solo la clase; la lógica que prueba no cambia).

- [ ] **Step 7: Commit**

```bash
git add index.html estilos.css tests/mision.test.mjs tests/
git commit -m "feat: misión con índice y ejercicios en hojas de papel

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 9: Robot, ordenar y editor de código

**Files:**
- Modify: `index.html` (`gridHTML`, `htmlRobot`, `htmlOrden`, `htmlCodigo`, `abrirCodigo`, `extensionesTuli`, `cargarCM`, `pintarAviso`, `mostrarBotonPista`, `codOk`)
- Modify: `estilos.css` (secciones «Robot» y «Editor»)
- Test: `tests/editor.test.mjs`

**Interfaces:**
- Consumes: `icono`, `CM_VERSIONES` (incluye `@lezer/highlight`)
- Produces: `cargarCM()` resuelve también `hl` (el módulo `@lezer/highlight`); `estiloCodigo(cm)` → extensión de resaltado del Plano azul.

- [ ] **Step 1: Escribir la prueba que falla**

Agregar a `tests/editor.test.mjs`:

```js
test('el editor usa el resaltado del Plano azul y botones con íconos SVG', () => {
  assert.match(js, /function estiloCodigo\(cm\)/);
  assert.match(js, /HighlightStyle\.define/);
  assert.match(js, /import\('@lezer\/highlight'\)/);
  assert.doesNotMatch(js, />▶ Ejecutar<|>↺ Reiniciar<|>⚠ /);
});
```

(Si `js` no está importado en ese archivo, agregar `js` al `import { … } from './helpers/pagina.mjs';` existente.)

- [ ] **Step 2: Correr la prueba para ver que falla**

Run: `node --test tests/editor.test.mjs`
Expected: FAIL (`estiloCodigo` no existe).

- [ ] **Step 3: Implementar el robot y ordenar**

En `gridHTML`, cambiar el contenido de las celdas para que no dependa de emojis ni del triángulo de texto:

```js
    if (p.r===r && p.c===c) d = `<span class="rob" style="transform:rotate(${p.d*90}deg)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 17-8-4-8 4z" fill="currentColor"/></svg></span>`;
    else if (ex.meta.r===r && ex.meta.c===c) d = icono('estrella', 'meta');
```

En `htmlRobot`, la última línea de botones queda:

```js
    <div><button class="btn" data-rob="${key}" onclick="robRun(${i},${j})">${icono('ejecutar')}Ejecutar</button><button class="btn sec" data-rob="${key}" onclick="robBorrar(${i},${j})">Borrar</button></div>
```

y la caja vacía: `'<em>Tu programa está vacío. Toca los comandos de abajo.</em>'`.

- [ ] **Step 4: Implementar el editor**

En `htmlCodigo`, cambiar `class="card sub bloque codigo"` por `class="hoja codigo"`, `<div class="num">Reto de código</div>` por `<p class="nota-mano">reto de código</p>`, y `'<span class="good-text">✔ Completado</span>'` por `'<span class="good-text">' + icono('check') + ' Completado</span>'`.

En `abrirCodigo`, en el HTML del modal:
- `✕ Cerrar` → `${icono('cruz')}Cerrar`
- `▶ Ejecutar` → `${icono('ejecutar')}Ejecutar`
- `↺ Reiniciar` → `${icono('reiniciar')}Reiniciar`
- `<span class="num">${ZONAS[i]}</span>` → `<span class="nota-mano">${escapar(ZONAS[i])}</span>`

En `pintarAviso`, `⚠ ` → `${icono('aviso')} ` (dentro del botón `cm-aviso-btn`).

En `mostrarBotonPista`, `💡 Pídele una pista a Tuli` → `${icono('foco')}Pídele una pista a Tuli`.

En `codOk`, `'✔ ¡Código completado! Tuli está feliz.'` → `icono('check') + ' ¡Código completado! Tuli está feliz.'` (las dos apariciones de `✔` en esa función).

En `cargarCM`, después de `cmPromesa = Promise.all(piezas.map(x => import('@codemirror/' + x)));`, cambiar esa línea por:

```js
      cmPromesa = Promise.all([...piezas.map(x => import('@codemirror/' + x)), import('@lezer/highlight')]);
```

y el `.then` por:

```js
      .then(([state, view, commands, language, autocomplete, lint, py, hl]) => ({state, view, commands, language, autocomplete, lint, py, hl}))
```

Antes de `function extensionesTuli`, agregar:

```js
function estiloCodigo(cm){
  const t = cm.hl.tags;
  return cm.language.syntaxHighlighting(cm.language.HighlightStyle.define([
    {tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword], color: '#FFD27A', fontWeight: '600'},
    {tag: [t.string, t.special(t.string)], color: '#8FEAC9'},
    {tag: [t.number, t.bool, t.null], color: '#FFB38A'},
    {tag: [t.comment, t.lineComment], color: '#A3ACE6', fontStyle: 'italic'},
    {tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#7FE3F0'},
    {tag: [t.variableName, t.propertyName], color: '#F7F4EC'},
    {tag: [t.operator, t.punctuation, t.paren, t.bracket], color: '#D6DAF5'}
  ]));
}
```

En `extensionesTuli`, cambiar `syntaxHighlighting(defaultHighlightStyle, {fallback: true}),` por `estiloCodigo(cm),` (y quitar `syntaxHighlighting, defaultHighlightStyle` de la desestructuración si ya no se usan), y reemplazar el bloque `EditorView.theme({ … })` por:

```js
    EditorView.theme({
      '&': {flex: '1', minWidth: '0', height: '100%', fontSize: '16px', backgroundColor: '#1B2257', color: '#F7F4EC'},
      '.cm-scroller': {fontFamily: 'ui-monospace,Menlo,Consolas,monospace', lineHeight: '26px'},
      '.cm-content': {padding: '12px 0', caretColor: '#3FE0EE'},
      '.cm-cursor, .cm-dropCursor': {borderLeftColor: '#3FE0EE', borderLeftWidth: '2px'},
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {backgroundColor: 'rgba(63,224,238,.28)'},
      '.cm-gutters': {backgroundColor: '#161C49', color: '#A3ACE6', borderRight: '2px solid #3A4590'},
      '.cm-activeLine': {backgroundColor: 'rgba(255,210,122,.08)'},
      '.cm-activeLineGutter': {backgroundColor: 'rgba(255,210,122,.16)', color: '#FFD27A'},
      '.cm-lintRange-error': {backgroundImage: 'none', borderBottom: '2px wavy #E0663A'},
      '.cm-tooltip': {backgroundColor: '#F7F4EC', color: '#1F2A44', border: '2px solid #1F2A44', borderRadius: '8px'},
      '.cm-tooltip.cm-tooltip-autocomplete > ul': {fontFamily: 'ui-monospace,Menlo,Consolas,monospace', maxHeight: '14em'},
      '.cm-tooltip.cm-tooltip-autocomplete > ul > li': {padding: '6px 10px', lineHeight: '24px'},
      '.cm-tooltip-autocomplete ul li[aria-selected]': {backgroundColor: '#26306E', color: '#FFFFFF'},
      '.cm-completionDetail': {fontFamily: "'Lexend',sans-serif", fontStyle: 'normal', marginLeft: '10px', color: '#5A6380'},
      '.cm-tooltip-autocomplete ul li[aria-selected] .cm-completionDetail': {color: '#D6DAF5'},
      '.cm-tooltip-lint': {fontFamily: "'Lexend',sans-serif", fontSize: '15px'}
    }, {dark: true})
```

- [ ] **Step 5: CSS del robot y el editor**

En `estilos.css`, borrar las reglas viejas de `.grid`, `.cell`, `.cell.muro`, `.rob`, `.cm-pista` (y variantes), `.cm-overlay`, `.cm-win`, `.cm-left` (y variantes), `.cm-lefthead`, `.cm-tips` (y variantes), `.cm-ejemplo`, `.cm-grid`, `.cm-right`, `.cm-pane`, `.cm-tabs`, `.cm-tab`, `.cm-spacer`, `.cm-btn` (y variantes), `.cm-code`, `.ed-numeros` (y variantes), `.cm-area`, `.cm-aviso:empty`, `.cm-aviso-btn`, `.cm-teclas` (y variantes), `.cm-term` (y variantes), `.cm-termbar`, `.cm-out`, `.nota-com`, y las de `.cm-win`, `.cm-left` y `.cm-right` dentro de los `@media`. Agregar:

```css
/* ===== Robot ===== */
.grid{display:grid;grid-template-columns:repeat(5,minmax(40px,56px));gap:3px;padding:3px;background:var(--tinta);width:max-content;max-width:100%;margin:10px 0}
.cell{aspect-ratio:1;background:var(--papel);display:grid;place-items:center;color:var(--tinta)}
.cell.muro{background:repeating-linear-gradient(45deg,#C9CEE6 0 6px,#B4BAD8 6px 12px)}
.cell .meta{color:#B07800;width:70%;height:70%}
.rob{display:grid;place-items:center;width:78%;height:78%;background:var(--cian);border-radius:50%;color:var(--tinta);transition:transform var(--t-normal) ease-out}
.rob svg{width:60%;height:60%}

/* ===== Editor de código (ventana) ===== */
.hoja.codigo{border-left:6px solid var(--plano)}
.cm-overlay{position:fixed;inset:0;z-index:50;background:rgba(14,20,64,.72);display:grid;place-items:center;padding:16px}
.cm-win{width:min(1180px,100%);height:min(760px,100%);display:grid;grid-template-columns:minmax(280px,380px) 1fr;background:var(--plano);box-shadow:6px 8px 0 var(--plano-sombra);border:2px solid var(--plano-linea);overflow:hidden}
.cm-left{background:var(--papel);color:var(--tinta);padding:18px;overflow:auto}
.cm-left h2,.cm-left h3{color:var(--tinta)}
.cm-lefthead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
.cm-tips{padding-left:20px} .cm-tips li{margin:6px 0}
.cm-ejemplo{background:#1B2257;color:var(--papel);padding:12px;border-radius:8px;font-size:15px;overflow:auto}
.nota-com{font-size:15px;color:var(--gris-papel)}
.cm-right{display:grid;grid-template-rows:1fr minmax(160px,34%);min-height:0}
.cm-pane{display:flex;flex-direction:column;min-height:0}
.cm-tabs{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#161C49;border-bottom:2px solid var(--plano-linea)}
.cm-tab{font-family:ui-monospace,Menlo,Consolas,monospace;color:var(--oro);padding:4px 10px;border-bottom:2px solid var(--oro)}
.cm-spacer{flex:1}
.cm-btn{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;font-family:var(--f-titulo);font-weight:700;color:#fff;background:var(--cobre);border:0;border-radius:10px;box-shadow:0 3px 0 var(--cobre-hondo);cursor:pointer}
.cm-btn.cm-sec{background:transparent;border:2px solid var(--lavanda);box-shadow:none}
.cm-code{flex:1;display:flex;min-height:0;background:#1B2257}
.ed-numeros{padding:12px 8px;color:var(--lavanda);background:#161C49;font-family:ui-monospace,Menlo,Consolas,monospace;text-align:right;line-height:26px}
.ed-numeros div.err{color:#FFB38A;font-weight:700}
.cm-area{flex:1;border:0;resize:none;padding:12px;background:#1B2257;color:var(--papel);font-family:ui-monospace,Menlo,Consolas,monospace;font-size:16px;line-height:26px}
.cm-teclas{display:flex;gap:6px;flex-wrap:wrap;padding:8px;background:#161C49}
.cm-teclas button{min-width:48px;min-height:44px;font-family:ui-monospace,Menlo,Consolas,monospace;background:var(--papel);color:var(--tinta);border:2px solid var(--tinta);border-radius:8px}
.cm-aviso:empty{display:none}
.cm-aviso-btn{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:8px 12px;text-align:left;font-family:var(--f-nota);font-size:16px;color:var(--tinta);background:var(--oro);border:0;cursor:pointer}
.cm-term{background:#0E1440;color:var(--papel);border-top:2px solid var(--plano-linea)}
.cm-termbar{padding:6px 12px;font-family:var(--f-titulo);color:var(--lavanda)}
.cm-out{flex:1;margin:0;padding:8px 12px;overflow:auto;font-family:ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap}
.cm-term .fb{padding:0 12px}
.cm-term .good-text{color:#8FEAC9} .cm-term .bad-text{color:#FFB38A}
.cm-term .nota-term{color:var(--lavanda)}
.cm-pista{display:flex;gap:10px;align-items:flex-start;padding:8px 12px}
.cm-pista:empty{display:none}
.cm-pista-txt{background:var(--papel);color:var(--tinta);padding:8px 12px;border-radius:8px;font-family:var(--f-nota)}
@media (max-width:899px){
  .cm-overlay{padding:0}
  .cm-win{grid-template-columns:1fr;grid-template-rows:auto 1fr;height:100%;overflow:auto}
  .cm-left{max-height:40vh}
}
```

- [ ] **Step 6: Correr las pruebas**

Run: `node --test`
Expected: todas pasan, incluida `editor.test.mjs:125` (`<div class="err">2</div>` en el cuadro de texto simple).

- [ ] **Step 7: Probar el editor en el navegador**

Con el servidor local, abrir un reto de código, escribir una línea con error y comprobar: resaltado con colores del Plano azul, aviso de error en la nota amarilla, botón de pista con el foco SVG y terminal legible.

- [ ] **Step 8: Commit**

```bash
git add index.html estilos.css tests/editor.test.mjs
git commit -m "style: robot, ordenar y editor de código con el Plano azul

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 10: Reto final, «mejora instalada», charla y papás

**Files:**
- Modify: `index.html` (`htmlEval`, `tuliHTML`, `montarCharla`, `pintarCharla`, `htmlPadres`, `htmlConexionTuli`, `htmlNombrePadres`, `htmlProgresoPadres`)
- Modify: `estilos.css` (secciones «Reto final», «Charla» y «Papás»; limpieza final)
- Test: `tests/mision.test.mjs`, `tests/estilos.test.mjs`

**Interfaces:**
- Consumes: `MEJORAS[i].logro`, `MEJORAS[i].concepto`, `icono`, `tuliSVG`
- Produces: la vista «mejora instalada» con `class="hoja premio"` y `class="sello-premio"`.

- [ ] **Step 1: Escribir las pruebas que fallan**

Agregar a `tests/mision.test.mjs`:

```js
test('al pasar la zona se ve la mejora instalada con su concepto', () => {
  const p = conProgreso({ ev: { u0: { score: 5, total: 5, pasada: true } } });
  p.evaluar(`ir('unidad', 0)`);
  assert.match(app(p), /class="sello-premio">mejora instalada</);
  assert.match(app(p), /¡Tuli encendió su chip cerebro!/);
  assert.match(app(p), /Programar es darle instrucciones a una máquina\./);
  assert.match(app(p), /Sacaste 5 de 5 en el reto final\./);
});

test('al pasar la zona 7 se ve el video de Tuli completo', () => {
  const ev = {};
  for (let i = 0; i < 7; i++) ev['u' + i] = { score: 5, total: 5, pasada: true };
  const p = conProgreso({ ev });
  p.evaluar(`ir('unidad', 6)`);
  assert.match(app(p), /<video class="video-tuli" id="videoPremio"/);
  assert.doesNotThrow(() => p.evaluar(`reproducirVideo('videoPremio')`));
});

test('el resultado del reto final no dice «incorrecta» a secas', () => {
  const p = conProgreso({});
  p.evaluar(`evState[0] = {sel: UNIDADES[0].evaluacion.map(q => (q.a + 1) % q.o.length), res: {score: 0, total: UNIDADES[0].evaluacion.length}}`);
  p.evaluar(`(() => { const n = UNIDADES[0].ejercicios.length; for (let j = 0; j < n; j++) S.ej['u0e' + j] = true; })()`);
  p.evaluar(`ir('unidad', 0)`);
  assert.doesNotMatch(app(p), /Incorrecta/);
  assert.match(app(p), /No era esa/);
});

test('el panel de papás muestra la columna de mejoras', () => {
  const p = conProgreso({ ev: { u0: { score: 5, total: 5, pasada: true } } });
  p.evaluar(`ir('padres')`);
  assert.match(app(p), /<th>Mejora<\/th>/);
  assert.match(app(p), /Chip cerebro/);
  assert.doesNotMatch(app(p), EMOJIS_ICONO);
});
```

Agregar a `tests/estilos.test.mjs`:

```js
test('no quedan estilos de pantallas viejas', () => {
  for (const viejo of ['.xpbar', '.tuli-panel', '.mision-grande', '.pieza', '.hero', '.aurora', '.nodo', '.misiones-tit']) {
    assert.ok(!css.includes(viejo + '{') && !css.includes(viejo + ' ') && !css.includes(viejo + ','), 'Queda ' + viejo);
  }
});

test('la animación del sello se apaga con movimiento reducido', () => {
  assert.match(css, /@keyframes cae-sello/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.sello-premio\{animation:none/);
});
```

- [ ] **Step 2: Correr las pruebas para ver que fallan**

Run: `node --test tests/mision.test.mjs tests/estilos.test.mjs`
Expected: FAIL (no existe `sello-premio`; quedan estilos viejos).

- [ ] **Step 3: Implementar el reto final y la mejora instalada**

En `htmlEval`, reemplazar el bloque `if (ev.pasada){ … }`:

```js
  if (ev.pasada){
    const M = MEJORAS[i], ultima = i === UNIDADES.length - 1;
    const imagen = ultima ? htmlVideoTuli('videoPremio') : `<div class="premio-tuli">${tuliSVG('feliz', eqActual(), 'grande')}</div>`;
    return `<div class="hoja premio">
      ${imagen}
      <span class="sello-premio">mejora instalada</span>
      <h2>${escapar(M.logro)}</h2>
      <p>${escapar(M.d)} ${escapar(M.concepto)}</p>
      <p class="relato">Sacaste ${ev.score} de ${ev.total} en el reto final.</p>
      <button class="btn big" onclick="ir('mapa')">Volver al taller</button></div>`;
  }
```

En `evEntregar`, para que el video de la zona 7 empiece solo al aprobar (el toque en «Entregar» permite reproducir con sonido), justo después de `guardar(); render();` agregar:

```js
  if (pasa && i === UNIDADES.length - 1 && !(prev && prev.pasada)) reproducirVideo('videoPremio');
```

y debajo de `evEntregar`:

```js
function reproducirVideo(id){
  const v = $(id);
  const quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!v || quieto || typeof v.play !== 'function') return;
  try { const r = v.play(); if (r && r.catch) r.catch(() => {}); } catch(e){}
}
```

Con movimiento reducido no se reproduce solo; queda con sus controles para que ella lo inicie.

La línea del candado: `` `<div class="card sub"><p>🔒 Completa…` `` → `` `<div class="hoja bloqueado"><p>${icono('candado')} Completa todos los ejercicios para desbloquear el reto final.</p></div>` ``.

En los resultados, `'<span class="good-text">✔ Correcta</span>'` → `'<span class="good-text">' + icono('check') + ' Correcta</span>'` y `'<span class="bad-text">✘ Incorrecta</span>'` → `'<span class="bad-text">No era esa</span>'`. Las tarjetas `class="card sub"` de esta función pasan a `class="hoja"`. Los dos `<h3 style="margin-top:20px">` pasan a `<h3 class="titulo-plano">`.

En `tuliHTML`:

```js
function tuliHTML(texto, estado = 'idle'){
  return '<div class="tuli"><div class="tcara">' + tuliSVG(estado, eqActual(), 'mini') + '</div><p class="tglobo">' + escapar(texto) + '</p></div>';
}
```

- [ ] **Step 4: Charla y papás**

En `pintarCharla`, `'Tuli está pensando… ⚙️'` → `'Tuli está pensando…'`.

En `htmlPadres`, `<div class="volver"><button class="btn sec" onclick="ir('mapa')">← Volver al taller</button></div>` → `<div class="volver"><button class="btn sec" onclick="ir('mapa')">${icono('volver')}Taller</button></div>`, el `<div class="card">` → `<div class="hoja">`, y en la columna de la mejora `'✔ ' + MEJORAS[i].n` → `MEJORAS[i].n`.

En `htmlConexionTuli`, `htmlNombrePadres` y `htmlProgresoPadres`, cambiar `class="card"` (y `class="card sub"`) por `class="hoja"`. En `htmlConexionTuli`, `'✔ Conexión correcta…'` → `icono('check') + ' Conexión correcta. Tuli ya puede dar pistas.'`.

Comprobar que no quedan emojis de ícono:

Run: `grep -n -P "🧙|⚙️|🪄|👁️|🦾|🧥|📡|🧠|🥣|🤖|🔀|🔁|🧩|🐛|🔒|👪|💡|✔|✘|▶|↺|⚠|✕" index.html`
Expected: solo aparecen dentro de `UNIDADES` (contenido de las lecciones), `ATAJOS_CHARLA` o mensajes de la terminal. Cualquier otro se cambia por `icono(…)`.

- [ ] **Step 5: CSS del reto final, la charla y papás, y limpieza**

En `estilos.css`, borrar: `.recompensa` (y variantes), `.pieza-nueva`, `.pieza-pop`, los `@keyframes` que solo usaban esas, `.tuli`, `.tcara`, `.tglobo`, `.panel-globo`, `.tuli-fab` (y variantes), `.charla` (y todas sus variantes: `.charla-top`, `.charla-x`, `.charla-msgs`, `.msg…`, `.charla-atajos…`, `.charla-form…`), `.tabla` (y variantes), `.area-progreso`, y cualquier selector que quede de la lista de la prueba «no quedan estilos de pantallas viejas». Conservar los `@keyframes` de `.t-bob`, `.t-cheer`, `.t-shake` y `.ojo` si `tuliSVG` todavía usa esas clases. Agregar:

```css
/* ===== Tuli que habla ===== */
.tuli{display:flex;gap:12px;align-items:flex-start;margin:0 0 20px}
.tcara{width:56px;flex:0 0 auto;background:var(--papel);border-radius:50%;padding:4px;box-shadow:var(--sombra-hoja)}
.tglobo{margin:0;background:var(--papel);color:var(--tinta);padding:10px 14px;font-family:var(--f-nota);font-size:16px;box-shadow:var(--sombra-hoja);border-radius:3px 12px 12px 12px;max-width:60ch}

/* ===== Reto final y mejora instalada ===== */
.hoja.bloqueado p{display:flex;gap:8px;align-items:center;color:var(--gris-papel)}
.premio{text-align:center;padding:28px 20px}
.premio-tuli{width:min(60vw,220px);margin:0 auto}
.sello-premio{display:inline-block;margin:10px 0 6px;padding:6px 16px;font-family:var(--f-titulo);font-weight:800;font-size:20px;color:var(--cobre);border:3px solid var(--cobre);border-radius:8px;transform:rotate(-6deg);animation:cae-sello 420ms cubic-bezier(.2,1.6,.4,1) 200ms both}
@keyframes cae-sello{from{opacity:0;transform:translateY(-40px) rotate(-30deg) scale(1.6)}to{opacity:1;transform:rotate(-6deg)}}
.premio h2{font-size:28px}

/* ===== Charla con Tuli ===== */
.tuli-fab{position:fixed;right:16px;bottom:16px;z-index:40;width:68px;height:68px;border-radius:50%;padding:6px;background:var(--papel);border:3px solid var(--tinta);box-shadow:var(--sombra-hoja);cursor:pointer}
.tuli-fab[hidden],.charla[hidden]{display:none}
.charla{position:fixed;right:16px;bottom:16px;z-index:45;width:min(400px,calc(100vw - 32px));height:min(560px,calc(100dvh - 96px));display:flex;flex-direction:column;background:var(--papel);color:var(--tinta);box-shadow:6px 8px 0 var(--plano-sombra);border:2px solid var(--tinta)}
.charla-top{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:2px solid var(--tinta)}
.charla-top .tcara{width:40px;box-shadow:none}
.charla-top b{flex:1;font-family:var(--f-titulo);font-size:18px}
.charla-x{min-width:44px;min-height:44px;border:2px solid var(--tinta);background:#fff;border-radius:10px;font-size:20px;cursor:pointer}
.charla-msgs{flex:1;overflow:auto;padding:12px;display:grid;gap:10px;align-content:start}
.msg{display:flex;gap:8px;align-items:flex-start}
.msg p{margin:0;padding:8px 12px;border-radius:12px;max-width:85%}
.msg.tuli .tcara{width:32px;padding:2px;box-shadow:none;border:1.5px solid var(--tinta)}
.msg.tuli p{background:#fff;border:2px solid var(--tinta);border-radius:3px 12px 12px 12px}
.msg.ella{justify-content:flex-end}
.msg.ella p{background:#DDF8FB;border:2px solid var(--tinta);border-radius:12px 3px 12px 12px}
.msg.pensando p{font-family:var(--f-nota);color:var(--gris-papel)}
.charla-atajos{display:flex;gap:8px;overflow-x:auto;padding:8px 12px;scrollbar-width:none}
.charla-atajos::-webkit-scrollbar{display:none}
.charla-atajos button{flex:0 0 auto;min-height:44px;padding:6px 12px;border:2px solid var(--tinta);border-radius:999px;background:#fff;color:var(--tinta);font:inherit;cursor:pointer}
.charla-form{display:flex;gap:8px;padding:10px 12px;border-top:2px solid var(--tinta)}
.charla-form .btn{margin:0}

/* ===== Papás ===== */
.tabla{width:100%;border-collapse:collapse;margin:10px 0}
.tabla td,.tabla th{padding:10px 8px;border-bottom:1.5px dashed var(--linea-papel);text-align:left}
.tabla th{font-family:var(--f-titulo)}
.area-progreso{min-height:120px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px}
@media (max-width:600px){.tabla{font-size:15px}.tabla td,.tabla th{padding:8px 4px}}
```

Y dentro del bloque `@media (prefers-reduced-motion: reduce)` agregar:

```css
  .sello-premio{animation:none}
```

Por último, borrar `.card` del selector `.hoja,.card` si ya nada usa `class="card"`:

Run: `grep -n 'class="card' index.html`
Expected: sin resultados. Entonces `.hoja,.card{…}` → `.hoja{…}` y `.hoja h2,.hoja h3,.card h2,.card h3` → `.hoja h2,.hoja h3`; también quitar `.sub` y `.card` de `queVe` (`el.closest('.hoja')`). Si quedan usos, cambiarlos a `class="hoja"` antes.

- [ ] **Step 6: Correr las pruebas**

Run: `node --test`
Expected: todas pasan.

- [ ] **Step 7: Commit**

```bash
git add index.html estilos.css tests/mision.test.mjs tests/estilos.test.mjs
git commit -m "feat: mejora instalada, charla y papás con el Plano azul

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 11: Revisión visual y de accesibilidad en el navegador

**Files:**
- Modify: `estilos.css`, `index.html` (solo los ajustes que salgan de la revisión)

- [ ] **Step 1: Levantar el servidor local**

Run: `python3 -m http.server 8765` (en segundo plano, desde la raíz)

- [ ] **Step 2: Revisar cada pantalla en cuatro tamaños**

Con Claude in Chrome (o el navegador del usuario), en 1280×800, 1024×768, 768×1024 y 375×812, revisar y tomar captura de:
1. Bienvenida (sin progreso: borrar `localStorage`).
2. Pantalla principal con 0, 3 y 7 zonas pasadas (cargar estados pegando progreso en Papás).
3. Misión de la zona 1, con el índice al desplazarse.
4. Un ejercicio de cada tipo, fallando y acertando.
5. El editor de código con un error.
6. La mejora instalada de una zona y la de la zona 7 con el video (se reproduce al aprobar, con sonido).
7. La charla abierta.
8. Papás.

Para cada captura, comprobar:
- No hay desplazamiento horizontal.
- Las notas del plano no tapan a Tuli ni se salen.
- Todo lo que se toca mide al menos 48 px.
- El foco con Tab se ve en todos los botones, enlaces y campos.
- El texto se lee bien sobre su fondo.
- No aparecen vidrio, violeta ni emojis como íconos.

- [ ] **Step 3: Revisar movimiento reducido**

En DevTools, emular `prefers-reduced-motion: reduce` y comprobar que el sello aparece sin caer y que las hojas no están giradas.

- [ ] **Step 4: Corregir lo que salga y volver a mirar**

Cada ajuste se hace en `estilos.css` o en la vista correspondiente; después se repite la captura de esa pantalla.

- [ ] **Step 5: Correr las pruebas**

Run: `node --test`
Expected: todas pasan.

- [ ] **Step 6: Commit**

```bash
git add estilos.css index.html
git commit -m "style: ajustes de la revisión visual en computadora y tableta

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Cobertura de la spec

| Sección de la spec | Tarea |
|---|---|
| Colores, tipografía, elementos, movimiento, foco | 6 (base), 7–10 (cada pantalla), 11 (revisión) |
| Historia de las 7 mejoras, `api/_tuli.js` | 5 |
| Imágenes de Tuli, cara del chat, video final, `TULI_ARTE`, `NOTAS_TULI` | 6, 6b, 7, 10, 11 |
| Bienvenida y pantalla principal | 7 |
| Misión con índice | 8 |
| Ejercicios (acierto y fallo) | 3 (fallos), 8 (vista) |
| Editor de código | 9 |
| Reto final y mejora instalada | 10 |
| Charla y papás | 10 |
| Días de taller | 2 |
| Fallos y estrellas | 3 |
| Progreso v3 | 4 |
| Arquitectura (`estilos.css`, script en línea, íconos) | 6 |
| Pruebas y revisión visual | todas, 11 |
| Cambio pendiente por separado | 1 |

Nota: la spec llama `imagenTuli(n)` a la función única de la imagen. En el plan ese papel lo hace `TULI_ARTE.ruta(n)` dentro de `tuliSVG`, que ya usan todas las vistas.
