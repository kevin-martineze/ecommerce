// Tipos
import type { SaleOrder } from '$lib/domain/sales';

// Librerías
import { describe, expect, it } from 'vitest';

// Dominio
import { dayIn, monthTrend, readSalesRange, salesByDay, shiftDay } from '$lib/domain/sales';

const BOGOTA = 'America/Bogota';

function order(created_at: string, total: number, patch: Partial<SaleOrder> = {}): SaleOrder {
	return { created_at, total, status: 'confirmed', payment_status: 'unpaid', ...patch };
}

describe('dayIn', () => {
	it('usa el día de la tienda, no el de UTC', () => {
		expect(dayIn(new Date('2026-12-23T03:00:00Z'), BOGOTA)).toBe('2026-12-22');
		expect(dayIn(new Date('2026-12-23T06:00:00Z'), BOGOTA)).toBe('2026-12-23');
	});
});

describe('shiftDay', () => {
	it('cruza meses y años', () => {
		expect(shiftDay('2027-01-01', -1)).toBe('2026-12-31');
		expect(shiftDay('2026-02-28', 1)).toBe('2026-03-01');
	});
});

describe('salesByDay', () => {
	const range = { from: '2026-12-20', to: '2026-12-22', timeZone: BOGOTA };

	it('suma por día y deja en cero los días sin ventas', () => {
		const days = salesByDay(
			[
				order('2026-12-20T15:00:00Z', 1000),
				order('2026-12-20T16:00:00Z', 500, { payment_status: 'paid' }),
				order('2026-12-22T15:00:00Z', 200)
			],
			range
		);

		expect(days).toEqual([
			{ date: '2026-12-20', total: 1500, paid: 500, orders: 2 },
			{ date: '2026-12-21', total: 0, paid: 0, orders: 0 },
			{ date: '2026-12-22', total: 200, paid: 0, orders: 1 }
		]);
	});

	it('no cuenta los cancelados ni lo que está fuera del rango', () => {
		const days = salesByDay(
			[
				order('2026-12-20T15:00:00Z', 1000, { status: 'cancelled' }),
				order('2026-12-01T15:00:00Z', 1000)
			],
			range
		);

		expect(days.every((day) => day.total === 0)).toBe(true);
	});
});

describe('monthTrend', () => {
	const history = (orders: SaleOrder[], from = '2026-10-01') =>
		salesByDay(orders, { from, to: '2026-12-10', timeZone: BOGOTA });

	it('compara con los mismos días del mes pasado', () => {
		const days = history([
			order('2026-12-05T15:00:00Z', 1500),
			order('2026-11-05T15:00:00Z', 1000),
			// Después del día 10: no entra en la comparación.
			order('2026-11-20T15:00:00Z', 9000)
		]);

		expect(monthTrend(days, '2026-12-10')).toEqual({ revenue: 0.5, orders: 0, average: 0.5 });
	});

	it('sin ventas el mes pasado no inventa un porcentaje', () => {
		const days = history([order('2026-12-05T15:00:00Z', 1500)]);

		expect(monthTrend(days, '2026-12-10')).toEqual({ revenue: null, orders: null, average: null });
	});

	it('no compara si el mes pasado no está completo', () => {
		const days = history([order('2026-11-08T15:00:00Z', 1000)], '2026-11-05');

		expect(monthTrend(days, '2026-12-10').revenue).toBeNull();
	});
});

describe('readSalesRange', () => {
	it('un valor desconocido es el rango más largo', () => {
		expect(readSalesRange('7d')).toBe('7d');
		expect(readSalesRange('1y')).toBe('90d');
		expect(readSalesRange(null)).toBe('90d');
	});
});
