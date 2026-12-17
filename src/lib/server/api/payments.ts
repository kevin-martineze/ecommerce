// Tipos
import type { ApiResult } from '$lib/server/api/client';
import type { CurrencyCode } from '$lib/domain/money';

// Librerías
import { z } from 'zod';

// Servidor
import { apiRequest } from '$lib/server/api/client';

/**
 * El aviso de que un pago se aprobó.
 *
 * Con Wompi lo manda Wompi directamente a la API, firmado, y este archivo no
 * interviene. Esto existe solo para la pasarela simulada, donde quien hace de
 * pasarela es nuestra propia página de prueba.
 *
 * El monto va en la unidad mínima de `currency`, la moneda en que se armó el
 * cobro: la API no da por pagado un pedido en MXN con un aviso en COP.
 */
export function approveSimulatedPayment(
	reference: string,
	amount: number,
	currency: CurrencyCode,
	clientIp: string | null
): Promise<ApiResult<{ received: boolean }>> {
	return apiRequest('/payments/events', z.object({ received: z.boolean() }), {
		method: 'POST',
		body: { reference, amount, currency },
		clientIp
	});
}
