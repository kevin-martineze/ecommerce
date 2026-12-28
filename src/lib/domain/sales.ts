// Tipos
import type { CountryCode } from '$lib/domain/countries';
import type { Order } from '$lib/domain/orders';

/**
 * Las ventas por día que se ven en el Resumen, sacadas de los pedidos.
 *
 * Una venta es un pedido sin cancelar, igual que las «ventas del mes» que
 * manda la API. El día es el de la tienda, no el del servidor.
 */

/** Los rangos de la gráfica, por el valor que llevan en la URL. */
export const SALES_RANGES = ['90d', '30d', '7d'] as const;

export type SalesRange = (typeof SALES_RANGES)[number];

export const SALES_RANGE_DAYS: Record<SalesRange, number> = { '90d': 90, '30d': 30, '7d': 7 };

export const SALES_RANGE_LABEL: Record<SalesRange, string> = {
	'90d': 'Últimos 3 meses',
	'30d': 'Últimos 30 días',
	'7d': 'Últimos 7 días'
};

/** Lo que se carga: el rango más largo. Alcanza para comparar con el mes pasado. */
export const SALES_HISTORY_DAYS = SALES_RANGE_DAYS['90d'];

export function readSalesRange(value: string | null): SalesRange {
	return SALES_RANGES.find((range) => range === value) ?? '90d';
}

/** La zona horaria de cada país: a qué día pertenece un pedido de medianoche. */
export const COUNTRY_TIME_ZONE: Record<CountryCode, string> = {
	CO: 'America/Bogota',
	MX: 'America/Mexico_City',
	PE: 'America/Lima',
	CL: 'America/Santiago'
};

export type SaleOrder = Pick<Order, 'created_at' | 'total' | 'status' | 'payment_status'>;

export interface SalesDay {
	/** `2026-12-23`. */
	date: string;
	/** Lo vendido, en la unidad mínima de la moneda. */
	total: number;
	/** De lo vendido, lo que ya está pagado. */
	paid: number;
	orders: number;
}

/** El día de un instante en una zona horaria: `2026-12-23`. */
export function dayIn(date: Date, timeZone: string): string {
	return new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).format(date);
}

/** Un día corrido `amount` días. Cuenta en UTC: sin horarios de verano de por medio. */
export function shiftDay(day: string, amount: number): string {
	const date = new Date(`${day}T00:00:00Z`);

	date.setUTCDate(date.getUTCDate() + amount);

	return date.toISOString().slice(0, 10);
}

/** Lo vendido cada día de `from` a `to`, los dos incluidos. Un día sin ventas va en cero. */
export function salesByDay(
	orders: readonly SaleOrder[],
	{ from, to, timeZone }: { from: string; to: string; timeZone: string }
): SalesDay[] {
	const days = new Map<string, SalesDay>();

	for (let day = from; day <= to; day = shiftDay(day, 1)) {
		days.set(day, { date: day, total: 0, paid: 0, orders: 0 });
	}

	for (const order of orders) {
		if (order.status === 'cancelled') continue;

		const day = days.get(dayIn(new Date(order.created_at), timeZone));

		if (!day) continue;

		day.total += order.total;
		day.orders += 1;
		if (order.payment_status === 'paid') day.paid += order.total;
	}

	return [...days.values()];
}

/** Cuánto cambió cada cifra frente al mes pasado: 0.12 es 12 % más. Null: no hay con qué comparar. */
export interface MonthTrend {
	revenue: number | null;
	orders: number | null;
	average: number | null;
}

export const NO_TREND: MonthTrend = { revenue: null, orders: null, average: null };

function change(current: number, previous: number): number | null {
	return previous > 0 ? (current - previous) / previous : null;
}

/**
 * El mes en curso contra los mismos días del mes pasado: el 10 de diciembre
 * compara del 1 al 10 de los dos. Contra el mes completo, todo mes empezaría
 * perdiendo.
 *
 * Sin el mes pasado completo en `days`, no compara.
 */
export function monthTrend(days: readonly SalesDay[], today: string): MonthTrend {
	const monthStart = `${today.slice(0, 7)}-01`;
	const lastMonth = shiftDay(monthStart, -1).slice(0, 7);
	const previousStart = `${lastMonth}-01`;
	const previousEnd = `${lastMonth}-${today.slice(8)}`;
	const first = days.at(0);

	if (!first || first.date > previousStart) return NO_TREND;

	const sum = (from: string, to: string) => {
		const range = days.filter((day) => day.date >= from && day.date <= to);
		const revenue = range.reduce((total, day) => total + day.total, 0);
		const orders = range.reduce((total, day) => total + day.orders, 0);

		return { revenue, orders, average: orders > 0 ? revenue / orders : 0 };
	};

	const current = sum(monthStart, today);
	const previous = sum(previousStart, previousEnd);

	return {
		revenue: change(current.revenue, previous.revenue),
		orders: change(current.orders, previous.orders),
		average: current.orders > 0 ? change(current.average, previous.average) : null
	};
}

/** Lo que el Resumen pinta de las ventas. */
export interface SalesHistory {
	days: SalesDay[];
	/** Falso si hay más pedidos de los que se alcanzaron a leer: la gráfica empieza después. */
	complete: boolean;
	trend: MonthTrend;
}
