// Función de Vercel: POST /api/tuli — la charla «Pregúntale a Tuli».
// Mismo acceso que /api/pista: clave de Anthropic en el servidor y código familiar en x-codigo-familia.
//
// Cuerpo: {mensajes: [{rol: 'ella' | 'tuli', texto}], zona?, reto?, codigo?} → {texto}
import { armarCharla, validarCharla } from './_tuli.js';
import { revisarAcceso, leerJSON, llamarClaude, responder, contestar } from './_servidor.js';

export default {
  async fetch(request) {
    const { clave, respuesta } = revisarAcceso(request);
    if (respuesta) return respuesta;

    const charla = validarCharla(await leerJSON(request));
    if (!charla) return responder(400, { error: 'pedido' });
    return contestar(await llamarClaude(clave, armarCharla(charla)), (texto) => ({ texto }));
  },
};
