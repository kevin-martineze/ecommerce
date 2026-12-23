// Tipos
import type { PageServerLoad } from './$types';

// Servidor
import { getDashboard, listOrders } from '$lib/server/api/panel-commerce';
import { getSettings } from '$lib/server/api/panel-content';
import { orFail, panelContext } from '$lib/server/context';
import { loadSalesHistory } from '$lib/server/sales-history';

// Dominio
import { COUNTRY_TIME_ZONE, dayIn } from '$lib/domain/sales';

/** Cuántos pedidos muestra la tabla del Resumen. */
const RECENT = 10;

export const load: PageServerLoad = async (event) => {
	const ctx = panelContext(event);
	const orderPage = (page: number) => listOrders(ctx, { status: null, q: null, page });

	// La tienda se pide aquí y no con `event.parent()`: así cambiar el rango de
	// la gráfica, que solo toca la URL, no vuelve a leer todos los pedidos.
	const [stats, recent, settings] = await Promise.all([
		getDashboard(ctx),
		orderPage(1),
		getSettings(ctx)
	]);

	const first = orFail(recent);
	const store = orFail(settings);
	const timeZone = COUNTRY_TIME_ZONE[store.country];
	const now = new Date();

	// Recién creada: se muestra dónde quedó. Solo si es la tienda de la sesión,
	// para que el parámetro no sirva para pintar un enlace cualquiera.
	const welcome = event.url.searchParams.get('welcome');
	const welcomeStore = welcome ? await event.parent() : null;

	return {
		stats: orFail(stats),
		recentOrders: first.orders.slice(0, RECENT),
		today: dayIn(now, timeZone),
		// Sin esperar: la página sale ya y las ventas llegan cuando estén.
		sales: loadSalesHistory({ first, fetchPage: orderPage, now, timeZone }),
		welcomeUrl: welcomeStore && welcome === welcomeStore.storeSlug ? welcomeStore.storeUrl : null
	};
};
