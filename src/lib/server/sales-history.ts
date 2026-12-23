// Tipos
import type { ApiResult } from '$lib/server/api/client';
import type { Order } from '$lib/domain/orders';
import type { SalesHistory } from '$lib/domain/sales';

// Dominio
import { dayIn, monthTrend, SALES_HISTORY_DAYS, salesByDay, shiftDay } from '$lib/domain/sales';

/**
 * Las ventas por día del Resumen.
 *
 * La API no tiene un endpoint de ventas por día: manda los pedidos por
 * páginas, del más nuevo al más viejo. Aquí se leen hasta cubrir el rango, con
 * un tope para no cargar una tienda grande con decenas de peticiones. Si el
 * tope no alcanza, la gráfica empieza en el primer día leído completo.
 */

/** Cuántas páginas se piden a la vez. */
const BATCH = 4;
/** Cuántas páginas se leen como máximo, contando la primera. */
export const MAX_PAGES = 21;

interface OrderPage {
	orders: Order[];
	pageCount: number;
}

interface Options {
	/** La primera página ya la cargó el Resumen para los últimos pedidos. */
	first: OrderPage;
	fetchPage: (page: number) => Promise<ApiResult<OrderPage>>;
	now: Date;
	timeZone: string;
}

export async function loadSalesHistory({
	first,
	fetchPage,
	now,
	timeZone
}: Options): Promise<SalesHistory> {
	const today = dayIn(now, timeZone);
	const from = shiftDay(today, 1 - SALES_HISTORY_DAYS);
	const lastPage = Math.min(first.pageCount, MAX_PAGES);

	// Por id: si entra un pedido mientras se lee, las páginas se corren y uno se repite.
	const orders = new Map(first.orders.map((order) => [order.id, order]));
	const oldestDay = () => {
		const oldest = [...orders.values()].at(-1);

		return oldest ? dayIn(new Date(oldest.created_at), timeZone) : today;
	};

	let page = 2;
	let failed = false;

	while (!failed && page <= lastPage && oldestDay() >= from) {
		const size = Math.min(BATCH, lastPage - page + 1);
		const results = await Promise.all(
			Array.from({ length: size }, (_, index) => fetchPage(page + index))
		);

		for (const result of results) {
			// Con un hueco en la mitad, los días de atrás quedarían a medias.
			if (!result.ok) {
				failed = true;
				break;
			}

			for (const order of result.data.orders) orders.set(order.id, order);
		}

		page += size;
	}

	const oldest = oldestDay();
	const complete = oldest < from || (!failed && lastPage === first.pageCount);
	const days = salesByDay([...orders.values()], {
		// El día más viejo que se leyó puede estar cortado: se empieza en el siguiente.
		from: complete ? from : shiftDay(oldest, 1),
		to: today,
		timeZone
	});

	return { days, complete, trend: monthTrend(days, today) };
}
