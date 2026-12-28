// Tipos
import type { Order } from '$lib/domain/orders';

// Librerías
import { describe, expect, it, vi } from 'vitest';

// Servidor
import { loadSalesHistory, MAX_PAGES } from '$lib/server/sales-history';

const NOW = new Date('2026-12-23T17:00:00Z');

function order(id: number, daysAgo: number): Order {
	return {
		id: String(id),
		number: id,
		public_token: '',
		status: 'confirmed',
		customer_name: '',
		customer_phone: '',
		customer_city: null,
		customer_address: null,
		customer_notes: null,
		shipping_zone_id: null,
		shipping_zone_name: null,
		shipping_cost: 0,
		coupon_code: null,
		subtotal: 1000,
		discount: 0,
		total: 1000,
		whatsapp_opened_at: null,
		admin_notes: null,
		payment_status: 'unpaid',
		paid_at: null,
		created_at: new Date(NOW.getTime() - daysAgo * 86_400_000).toISOString(),
		currency: 'COP'
	};
}

/** Un pedido por página, uno cada `step` días. */
function store(pageCount: number, step: number) {
	const page = (number: number) => ({ orders: [order(number, (number - 1) * step)], pageCount });
	const fetchPage = vi.fn(async (number: number) => ({ ok: true as const, data: page(number) }));

	return { first: page(1), fetchPage, now: NOW, timeZone: 'America/Bogota' };
}

describe('loadSalesHistory', () => {
	it('con todo en la primera página no pide más', async () => {
		const options = store(1, 1);
		const history = await loadSalesHistory(options);

		expect(options.fetchPage).not.toHaveBeenCalled();
		expect(history.complete).toBe(true);
		expect(history.days).toHaveLength(90);
		expect(history.days.at(-1)).toMatchObject({ date: '2026-12-23', total: 1000 });
	});

	it('deja de pedir cuando ya cubrió el rango', async () => {
		const options = store(20, 30);
		const history = await loadSalesHistory(options);

		// Un solo lote: el cuarto pedido ya es de hace 120 días.
		expect(options.fetchPage).toHaveBeenCalledTimes(4);
		expect(history.complete).toBe(true);
	});

	it('si llega al tope, empieza en el primer día completo y lo dice', async () => {
		const options = store(100, 1);
		const history = await loadSalesHistory(options);

		expect(options.fetchPage).toHaveBeenCalledTimes(MAX_PAGES - 1);
		expect(history.complete).toBe(false);
		expect(history.days).toHaveLength(MAX_PAGES - 1);
		expect(history.trend.revenue).toBeNull();
	});

	it('si una página falla, no pinta los días que quedaron a medias', async () => {
		const options = store(5, 1);
		const history = await loadSalesHistory({
			...options,
			fetchPage: async (number) =>
				number === 3
					? { ok: false, status: 503, code: 'down', message: 'Sin conexión', details: null }
					: options.fetchPage(number)
		});

		expect(history.complete).toBe(false);
		expect(history.days).toHaveLength(1);
	});

	it('una tienda sin pedidos sale en cero', async () => {
		const history = await loadSalesHistory({
			...store(1, 1),
			first: { orders: [], pageCount: 0 }
		});

		expect(history.complete).toBe(true);
		expect(history.days.every((day) => day.total === 0)).toBe(true);
	});
});
