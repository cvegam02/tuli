# Rediseño «Plano azul» del Taller de Tuli

Fecha: 2026-11-28 · Estado: en revisión

## Propósito

Rediseñar todo el frontend del Taller de Tuli (pantalla principal, misiones, ejercicios, editor, charla y sección de papás) para una aprendiz de 10 años que lo usa en computadora y en tableta. Debe sentirse infantil y moderno, y **no parecer hecho por IA**.

El estilo actual (tarjetas de vidrio con blur, degradado violeta `#6C5CE7`, Sora + Nunito, emojis como íconos) es el aspecto por defecto de las apps generadas. Se reemplaza por una identidad propia que sale de la historia del taller.

### Criterios de éxito

- La pantalla principal se entiende sin leer: Tuli, qué mejoras tiene, qué sigue y cómo le fue esta semana.
- Ninguna pantalla usa vidrio, degradados violetas ni emojis como íconos.
- Funciona con el dedo en tableta (objetivos de al menos 48 px) y en vertical sin desplazamiento horizontal.
- Las pruebas actuales siguen pasando y hay pruebas nuevas para los datos nuevos.

### Decisiones tomadas con el usuario

| Tema | Decisión |
|---|---|
| Para quién es la pantalla principal | Solo para la aprendiz (sin estadísticas para papás) |
| Dirección visual | «Plano azul»: mezcla de cuaderno de inventos y noche de taller |
| Estadísticas | Plano de Tuli, días de taller de la semana, estrellas por zona |
| Concepto de Tuli | Deja de ser mago: gana mejoras de robot |
| Arte de Tuli | El usuario genera 8 imágenes nuevas (Tuli 0 a 7) |
| Pantalla principal | Opción A: Tuli protagonista |
| Misión | Opción A: una página con índice fijo |
| Ejercicios | Propuesta única aprobada |
| Implementación | Enfoque 2: CSS en `estilos.css`, lógica en `index.html` |

## Sistema visual

### Idea

Tuli es un invento y la aprendiz está armando sus planos. El fondo es un plano de inventor: índigo con cuadrícula. El contenido va en hojas de papel claro pegadas con cinta, con notas escritas a mano. Lo único que brilla es lo que Tuli ya tiene (luces cian).

### Colores (tokens en `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--plano` | `#26306E` | Fondo de toda la app |
| `--plano-linea` | `#3A4590` | Cuadrícula del fondo |
| `--plano-sombra` | `#0E1440` | Sombra dura de las hojas |
| `--papel` | `#F7F4EC` | Hojas (todo el texto largo va sobre papel) |
| `--tinta` | `#1F2A44` | Texto sobre papel, bordes a tinta |
| `--cobre` | `#A3552B` | Botón principal y notas a mano sobre papel |
| `--cobre-hondo` | `#6E3519` | Sombra del botón principal |
| `--cian` | `#3FE0EE` | Mejoras instaladas, zona actual, cinta adhesiva |
| `--oro` | `#FFD27A` | Notas a mano sobre el fondo, estrellas, sellos de días |
| `--lavanda` | `#A3ACE6` | Texto secundario y elementos pendientes sobre el fondo |
| `--bien` | `#1E8A5E` | Respuesta correcta (siempre con ✓ y texto) |
| `--mal` | `#C2412B` | Respuesta incorrecta (siempre con ✗, borde punteado y texto) |

Toda combinación de texto y fondo se verifica en la implementación con contraste de al menos 4.5:1 (3:1 en texto grande). Si un valor no cumple, se ajusta el tono, no se baja el requisito.

No hay modo oscuro aparte: el fondo ya es oscuro y el texto largo va sobre papel claro.

### Tipografía

- **Grandstander** (700–800): títulos, botones y números.
- **Lexend** (400, 600): todo el texto de lectura, base de 17 px con interlineado de 1.5. Está pensada para leer con facilidad.
- **Shantell Sans** (500–700): solo las notas a mano (anotaciones del plano, retroalimentación, etiquetas). Nunca en párrafos largos.
- El código sigue con la fuente monoespaciada actual de CodeMirror.

Se cargan desde Google Fonts con `display=swap`. Se quitan Sora y Nunito.

### Elementos

- **Hoja:** fondo `--papel`, sombra dura `3px 4px 0 var(--plano-sombra)` y una rotación leve alternada (±1°). Las hojas importantes llevan un trozo de cinta cian arriba. Sin rotación en los campos de texto ni en el editor, para no estorbar al escribir.
- **Botón principal:** `--cobre` con texto blanco, sombra dura `--cobre-hondo` y esquinas ligeramente irregulares. Al presionarlo baja 2 px. Solo hay un botón principal por pantalla.
- **Botón secundario:** papel con borde de tinta de 2 px.
- **Íconos:** SVG en línea de trazo uniforme (2.5 px) con tinta, cobre y cian. Los emojis que hoy sirven de ícono se quitan de botones, insignias y piezas.
- **Movimiento:** respuestas a acciones de 150 a 250 ms. Una sola animación grande en toda la app: «mejora instalada». Con `prefers-reduced-motion` no hay rotaciones animadas ni sellos que caen.
- **Foco:** anillo visible de 3 px en `--cian` sobre el fondo y en `--tinta` sobre papel.

## La historia: 7 mejoras de robot

Tuli deja de ser mago. Empieza como un robot de cobre de pie, con piernas y pies, sobre un pedestal de taller y con la pantalla de la cara apagada. Cada zona le da una mejora que **hace** lo que la aprendiz acaba de aprender.

| Zona | Tema | Mejora (`k`) | Qué hace Tuli |
|---|---|---|---|
| 1 | ¿Qué es programar? | Chip cerebro (`chip`) | Se enciende la pantalla de la cara: ya entiende instrucciones |
| 2 | Algoritmos | Panel de pasos (`panel`) | Un panel en el pecho con luces 1-2-3 que se encienden en orden |
| 3 | Secuencias | Base flotante (`base`) | El pedestal se vuelve un disco que flota bajo sus pies y lo mueve paso a paso |
| 4 | Si… entonces | Ojos sensores (`ojos`) | Detecta lo que pasa y decide |
| 5 | Repetir | Brazos con pinza (`brazos`) | Repite movimientos sin cansarse |
| 6 | Y / O | Antenas dobles (`antenas`) | Con Y deben encenderse las dos; con O, basta una |
| 7 | Errores | Escáner de errores (`escaner`) | Una lupa-escáner en el hombro que encuentra errores |

Cambios de contenido:

- `PIEZAS` pasa a `MEJORAS`, con los `k`, nombres y descripciones de esta tabla.
- `RELATO`, `TULI_HOLA` y `TULI_PISTA` se reescriben sin sombrero, bastón ni capa.
- `eqActual()` devuelve las claves nuevas.
- La personalidad de Tuli en `api/_tuli.js` (la lista de piezas que menciona) se actualiza a las 7 mejoras.
- Los nombres de las zonas (`ZONAS`) se conservan.

### Imágenes de Tuli

Recursos entregados por el usuario (2026-11-28):

- **Etapas 0 a 6** (1024×1536, fondo transparente, misma pose): base, chip, panel, base flotante, ojos, brazos con pinza y antenas. Se convierten a `img/tuli-0.webp` … `img/tuli-6.webp` (512×768, menos de 150 KB) y se muestran con `<img>` con `alt`, `width` y `height` para no mover el diseño al cargar.
- **No hay imagen de la etapa 7.** El escáner de errores (mejora 7) se celebra con un **video de 5 segundos con sonido** (`video/tuli-completo.mp4`). Se muestra una vez al aprobar el reto final de la zona 7 (empieza solo, salvo con movimiento reducido) y queda en la hoja «Tuli está completo» de la pantalla principal para volver a verlo. Con las 7 zonas pasadas, la imagen de Tuli es la de la etapa 6.
- **Cara de Tuli** (`img/tuli-cara.webp`): botón flotante y mensajes de la charla, y las pistas del editor.
- **Tuli que habla** (`img/tuli-habla.webp`, un Tuli más chico sin pedestal): acompaña sus consejos dentro de las misiones.
- La función `tuliSVG` y la constante `TULI_ARTE` son el único lugar que decide qué imagen se usa.
- Las notas del plano que señalan cada mejora usan coordenadas en porcentaje, en la constante `NOTAS_TULI`, ajustadas a estas imágenes.

## Pantallas

### Bienvenida (sin nombre guardado)

Una hoja grande sobre el plano con Tuli 0, el saludo de Tuli, un campo con etiqueta visible «¿Cómo te llamas?» y el botón «Empezar».

### Pantalla principal: Tuli protagonista

```
┌───────────────────────────────┬──────────────────────────┐
│ planos de Tuli · versión 3/7  │ esta semana              │
│ Hola, <nombre>                │ (L)(M)( )(J)( )( )( )    │
│                               │ 3 días de taller         │
│  base flot. ✓ ─┐ ┌── panel ✓  │                          │
│            [ TULI ]           │ zonas                    │
│   ojos: zona 4 ┘              │ 1 ¿Qué es programar? ★★★ │
│                               │ 2 Algoritmos         ★★☆ │
│ ┌ hoja con cinta ───────────┐ │ 3 Secuencias         ★★★ │
│ │ Siguiente: <zona>         │ │ 4 Si… entonces  2 de 5   │ ← zona actual (borde cian)
│ │ Reto 2 de 5: …            │ │ 5 Repetir (se abre al    │ ← bloqueada (punteada)
│ │ [Seguir armando]          │ │   terminar la 4)         │
│ └───────────────────────────┘ │ 6 …  7 …                 │
└───────────────────────────────┴──────────────────────────┘
```

- **Plano de Tuli (el gráfico principal):** la imagen de Tuli según las mejoras ganadas, con notas a mano unidas por líneas finas. Mejoras instaladas: texto claro con ✓. Mejora siguiente: lavanda con línea punteada y «zona N». No se muestran notas de mejoras más lejanas, para no saturar. Debajo, en texto, «versión N de 7» para lectores de pantalla.
- **Siguiente misión:** zona, número de reto, la pregunta y el único botón principal, «Seguir armando». Si ya terminó todo: «Tuli está completo» y no hay botón principal.
- **Esta semana:** 7 círculos de lunes a domingo. Los días con taller llevan un sello oro ligeramente girado; los demás, un círculo punteado. Debajo, «N días de taller esta semana». No hay contador de racha consecutiva ni mensajes por días perdidos. El día de hoy se distingue con un subrayado.
- **Zonas:** una fila por zona con número, título, la mejora que da y su estado. Las terminadas muestran sus estrellas (★ llena oro, ☆ vacía) con `aria-label` «2 de 3 estrellas». La actual muestra «N de M retos» y un borde cian. Las bloqueadas son punteadas, con «Se abre al terminar la N» y `disabled`.
- **Responsivo:** a partir de 900 px hay dos columnas (1.1fr / 1fr). Por debajo, una sola columna en este orden: saludo, Tuli, siguiente misión, semana, zonas.
- **Se quitan** el XP, el nivel y la barra de XP.

### Misión: una página con índice

- Arriba, el botón «← Taller».
- Un índice fijo a la izquierda (desde 900 px) con 5 entradas: Aprende, Ejemplo, Practica (N/M), Programa y Reto final. Cada una es un enlace a su sección; la sección visible se marca en oro y las completadas con una línea cian. En pantallas angostas el índice es una barra horizontal fija arriba, desplazable si no cabe.
- Encabezado en una hoja: «zona N · <nombre>» como nota a mano, el título, el relato y la mejora que se gana («Al terminar, Tuli gana ojos sensores»).
- La ilustración, las secciones de la lección, el ejemplo resuelto y el video van en hojas.
- Cada ejercicio es una hoja con «reto N de M». Los completados se reducen a una línea con ✓ y la explicación.
- El editor de código y el reto final se muestran como en la sección siguiente.
- Las entradas del índice que no existen en una zona (por ejemplo, sin video o sin ejemplo) no se muestran.

### Ejercicios (todos los tipos)

Todas las opciones son botones grandes sobre papel: al menos 48 px de alto, borde de tinta de 2 px y radio de 12 px.

- **Acierto:** borde y fondo `--bien`, un ✓ y una nota a mano que explica por qué.
- **Fallo:** borde punteado `--mal`, un ✗ y una pista de Tuli. Nunca dice «incorrecto» a secas.
- **Quiz, completar, predecir, verdadero/falso con razón, clasificar y emparejar:** mismos botones; las respuestas elegidas se marcan con el estilo de selección.
- **Ordenar:** los pasos elegidos aparecen como fichas numeradas en una caja de papel.
- **Robot:** cuadrícula a tinta con Tuli en cian, la meta en oro y los muros en gris lavanda; los comandos son fichas de código.
- **Encontrar el error:** líneas numeradas como en el editor.

### Editor de código

Se conserva CodeMirror, `pyRun`, las sugerencias y las pistas. Solo cambia la apariencia: fondo índigo profundo, números de línea en lavanda, palabras clave en oro, textos en verde menta, y la línea con error resaltada con borde cobre. El aviso de error va como nota a mano debajo y se puede tocar para ir a la línea.

### Reto final y «mejora instalada»

- El reto final usa los mismos estilos de pregunta.
- Al pasar la zona se muestra una hoja central con la imagen nueva de Tuli, un sello «mejora instalada» que cae girando, el título «¡Tuli tiene <mejora>!», la explicación del concepto y el botón «Volver al taller». Es la única animación grande de la app y con movimiento reducido aparece sin animación.

### Charla con Tuli

Mismo funcionamiento. El botón flotante muestra la cara de Tuli en un círculo de papel. El panel es una hoja: los mensajes de Tuli van sobre papel con su cara y los de la aprendiz en cian claro. Los atajos son botones secundarios.

### Papás

Mismo contenido (código familiar, nombre, copiar y pegar el progreso), presentado en hojas. Sin estadísticas nuevas.

## Datos nuevos

El estado `S` (en `localStorage`, clave `escuelita-v2`) gana dos campos opcionales. Si faltan, la app funciona como siempre.

```js
S.dias  // ['2026-11-24', '2026-11-25', ...]  fechas locales con actividad, sin repetir, máximo 90 (las más recientes)
S.fallos // {u3e1: 2, ...}  intentos fallidos antes de resolver cada ejercicio
```

- **`marcarDia()`** agrega la fecha local de hoy (`AAAA-MM-DD`) cuando se completa un ejercicio, un reto de código o un reto final. Es una función pura más su llamada en esos tres puntos.
- **`sumarFallo(i, j)`** se llama en cada respuesta incorrecta de un ejercicio que aún no está completado.
- **`semanaActual(hoy, dias)`** es una función pura que devuelve los 7 días de lunes a domingo con `{fecha, letra, hecho, esHoy}`.
- **`estrellasZona(i)`** es una función pura: si la zona no está pasada devuelve `null`. Si está pasada, calcula la proporción de ejercicios con 0 fallos: 0.8 o más da 3 estrellas, 0.5 o más da 2, y lo demás da 1. Los ejercicios sin registro en `S.fallos` (hechos antes de este cambio) cuentan como resueltos al primer intento.
- **Progreso para copiar:** `codigoProgreso()` exporta `v: 3` con `dias` y `fallos`. `limpiarProgreso()` acepta `v: 2` y `v: 3`, valida las fechas (`/^\d{4}-\d{2}-\d{2}$/`) y los fallos (enteros ≥ 0 con claves `u\d+e\d+`). Al combinar, los días se unen y de los fallos se toma el menor.

## Arquitectura

- **`estilos.css`** (nuevo): todo el CSS, organizado en este orden: tokens, base, hojas y botones, principal, misión, ejercicios, editor, charla, papás, utilidades y movimiento reducido. Lo carga `<link rel="stylesheet" href="estilos.css">`. Se quita el bloque `<style>` de `index.html`.
- **`index.html`**: conserva el `<script>` en línea, que es donde lo leen las pruebas (`tests/helpers/pagina.mjs`). Cambian las funciones de vista (`htmlBienvenida`, `htmlMapa`, `htmlUnidad`, `htmlEj` y las de cada tipo, `htmlCodigo`, `htmlEval`, la charla y papás), los datos de la historia y las funciones nuevas de datos. La lógica de revisión, `pyRun`, CodeMirror, las pistas y la API no cambian.
- **Íconos:** una constante `ICONOS` con los SVG en línea, y una función `icono(nombre)` que los inserta con `aria-hidden="true"` (el texto al lado da el significado).
- `htmlMapa` se divide en funciones pequeñas (`htmlPlanoTuli`, `htmlSiguiente`, `htmlSemana`, `htmlZonas`) de menos de 50 líneas cada una.
- `.vercelignore` excluye `docs/` y `.superpowers/`.

## Pruebas

- Las pruebas existentes (`node --test` desde la raíz) siguen pasando. Solo se ajustan las que comprueban textos de la historia de mago o clases de CSS que cambian.
- Pruebas nuevas, escritas antes del código:
  - `semanaActual`: semana que cruza un cambio de mes, hoy en domingo, sin días registrados.
  - `marcarDia`: no repite fechas y conserva como máximo 90.
  - `sumarFallo` y `estrellasZona`: 3, 2 y 1 estrella en los límites (0.8 y 0.5), zona no pasada y ejercicios sin registro.
  - `limpiarProgreso` y `cargarProgreso`: importan v2 y v3, rechazan fechas y fallos inválidos, y combinan correctamente.
  - Las vistas: la principal muestra «versión N de 7», las estrellas con `aria-label` y no muestra XP; la misión muestra el índice solo con las secciones que existen.
  - `api/_tuli.js`: la personalidad menciona las mejoras nuevas y no el sombrero ni el bastón.
- Revisión visual en el navegador a 1280 px (computadora), 1024×768 y 768×1024 (tableta) y 375 px. Se comprueban el contraste, el foco con teclado y el movimiento reducido.

## Fuera de alcance

- Estadísticas para papás.
- Navegación paso a paso dentro de la misión.
- Cambios en los ejercicios, en la revisión de respuestas, en `pyRun` o en la API (salvo el texto de la personalidad).
- Generar las imágenes de Tuli (las entrega el usuario).
- Modo oscuro aparte.

## Orden de trabajo sugerido

1. Subir el cambio pendiente «Tuli conoce la pantalla» por separado.
2. Datos nuevos (días, fallos, estrellas, progreso v3) con sus pruebas.
3. Historia de las 7 mejoras (`MEJORAS`, textos y `api/_tuli.js`).
4. `estilos.css` con los tokens y los elementos base; quitar el estilo viejo. Después, integrar las imágenes nuevas, la cara del chat y el video.
5. Pantalla principal.
6. Misión con índice y ejercicios.
7. Editor, reto final, «mejora instalada», charla y papás.
8. Revisión visual en el navegador y ajustes, incluidas las notas del plano (`NOTAS_TULI`).
