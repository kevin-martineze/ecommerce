// Librerías
import { describe, expect, it } from 'vitest';

// Dominio
import { notificationText, parseNotification } from '$lib/domain/notifications';

const ORDER = '44444444-4444-4444-8444-444444444444';

function orderPaid(data: Record<string, unknown>): unknown {
	return {
		id: '11111111-1111-4111-8111-111111111111',
		type: 'ORDER_PAID',
		data: { orderId: ORDER, number: 7, ...data },
		createdAt: '2026-12-17T10:00:00.000Z',
		readAt: null
	};
}

describe('avisos de pedido', () => {
	it('escriben el total en la moneda del pedido', () => {
		const notification = parseNotification(orderPaid({ total: 300140, currency: 'MXN' }));

		expect(notification && notificationText(notification).body).toBe('$3,001.40');
	});

	it('un aviso guardado sin moneda se lee en pesos colombianos', () => {
		const notification = parseNotification(orderPaid({ total: 89900 }));

		expect(notification && notificationText(notification).body).toBe('$89.900');
	});

	it('descartan una moneda que no conocen', () => {
		expect(parseNotification(orderPaid({ total: 89900, currency: 'USD' }))).toBeNull();
	});
});
