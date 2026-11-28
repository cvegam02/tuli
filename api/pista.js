// Función de Vercel: POST /api/pista — la pista de Tuli cuando un reto de código no sale.
// Guarda la clave de Anthropic en el servidor (variable ANTHROPIC_API_KEY) y solo atiende a quien
// manda el código familiar correcto (variable CODIGO_FAMILIA) en el encabezado x-codigo-familia.
//
// Cuerpo: {reto, codigo, resultado} → {texto}     o     {probar: true} → {ok: true}
// Errores: {error: 'metodo' | 'config' | 'codigo' | 'pedido' | 'clave' | 'creditos' | 'limite' | 'ocupado' | 'vacio' | 'claude'}
import { armarPedido, validarPedido, PEDIDO_PRUEBA } from './_tuli.js';
import { revisarAcceso, leerJSON, llamarClaude, responder, contestar } from './_servidor.js';

export default {
  async fetch(request) {
    const { clave, respuesta } = revisarAcceso(request);
    if (respuesta) return respuesta;

    const datos = await leerJSON(request);
    if (datos && datos.probar === true) return contestar(await llamarClaude(clave, PEDIDO_PRUEBA), () => ({ ok: true }));

    const pedido = validarPedido(datos);
    if (!pedido) return responder(400, { error: 'pedido' });
    return contestar(await llamarClaude(clave, armarPedido(pedido)), (texto) => ({ texto }));
  },
};
