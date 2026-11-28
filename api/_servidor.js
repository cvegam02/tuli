// Piezas que comparten las funciones de Vercel: revisar el código familiar, llamar a Claude y responder.
// (Vercel no publica como función los archivos que empiezan con _ )
import { createHash, timingSafeEqual } from 'node:crypto';

const URL_CLAUDE = 'https://api.anthropic.com/v1/messages';
const MIN_CODIGO_FAMILIA = 8;
const ESPERA_MS = 20000;

export const responder = (status, datos) =>
  Response.json(datos, { status, headers: { 'cache-control': 'no-store' } });

// Compara sin revelar por el tiempo de respuesta cuántas letras coinciden.
const huella = (s) => createHash('sha256').update(String(s)).digest();
const mismoCodigo = (a, b) => timingSafeEqual(huella(a), huella(b));

// Devuelve {clave} si el pedido puede pasar, o {respuesta} con el error para la página.
export function revisarAcceso(request) {
  if (request.method !== 'POST') return { respuesta: responder(405, { error: 'metodo' }) };
  const clave = process.env.ANTHROPIC_API_KEY || '';
  const familia = process.env.CODIGO_FAMILIA || '';
  if (!clave || familia.length < MIN_CODIGO_FAMILIA) return { respuesta: responder(500, { error: 'config' }) };
  if (!mismoCodigo(request.headers.get('x-codigo-familia') || '', familia)) return { respuesta: responder(401, { error: 'codigo' }) };
  return { clave };
}

export async function leerJSON(request) {
  try { return JSON.parse(await request.text()); } catch { return undefined; }
}

function errorDeClaude(status, mensaje) {
  if (status === 401 || status === 403) return { status: 502, error: 'clave' };
  if (status === 429) return { status: 429, error: 'limite' };
  if (status === 400 && /credit/i.test(mensaje)) return { status: 402, error: 'creditos' };
  if (status >= 500) return { status: 503, error: 'ocupado' };
  return { status: 502, error: 'claude' };
}

// Devuelve {status: 200, texto} o {status, error}.
export async function llamarClaude(clave, cuerpo) {
  let res;
  try {
    res = await fetch(URL_CLAUDE, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': clave, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
  } catch (e) {
    console.error('tuli: no hubo conexión con Claude:', e && e.name);
    return { status: 503, error: 'ocupado' };
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const mensaje = (data && data.error && data.error.message) || '';
    console.error('tuli: Claude respondió', res.status, data && data.error && data.error.type);
    return errorDeClaude(res.status, mensaje);
  }
  const texto = ((data && data.content) || [])
    .filter((b) => b && b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
  return texto ? { status: 200, texto } : { status: 502, error: 'vacio' };
}

export const contestar = (r, ok) => (r.texto ? responder(200, ok(r.texto)) : responder(r.status, { error: r.error }));
