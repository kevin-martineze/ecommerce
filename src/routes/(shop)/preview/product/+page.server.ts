// Tipos
import type { ProductDetail } from '$lib/domain/catalog';
import type { PageServerLoad } from './$types';

// Svelte
import { error } from '@sveltejs/kit';

// Servidor
import { getProductPreview } from '$lib/server/api/panel-catalog';
import { getHome, getProduct } from '$lib/server/api/storefront';
import { orFail, panelContext, publicContext } from '$lib/server/context';

/** Lo que se pinta mientras la tienda no tiene productos: solo se ve el borrador. */
const EMPTY_PRODUCT: ProductDetail = {
	id: 'borrador',
	slug: '',
	name: '',
	description: null,
	basePrice: 0,
	compareAtPrice: null,
	categoryName: null,
	categorySlug: null,
	images: [],
	options: [],
	attributes: [],
	variants: []
};

export const load: PageServerLoad = async (event) => {
	const { draftPreview, categories } = await event.parent();
	const destination = event.request.headers.get('sec-fetch-dest');

	// Solo se entra desde el `iframe` del editor, con el borrador encendido.
	// Si alguien abre la URL a mano, la página no existe.
	if (!draftPreview || (destination !== null && destination !== 'iframe')) {
		error(404, 'Esta página no existe.');
	}

	const ctx = publicContext(event);
	const requested = event.url.searchParams.get('product');

	if (requested) {
		const published = await getProduct(ctx, requested);

		// Un producto en borrador no está en la tienda pública, pero la dueña lo
		// está editando: se le pide al panel con su sesión, que la cookie
		// comparte con el subdominio de la tienda.
		const id = event.url.searchParams.get('id');

		if (!published.ok && published.status === 404 && id && event.locals.session?.storeId) {
			return {
				product: orFail(await getProductPreview(panelContext(event), id, categories))
			};
		}

		return { product: orFail(published) };
	}

	// Sin producto elegido se muestra el más reciente: sirve para ver cómo cae
	// la ficha mientras se edita, sin tener que escribir un slug.
	const home = orFail(await getHome(ctx));
	const newest = home.newest.at(0) ?? home.featured.at(0);

	// La primera ficha de una tienda nueva se ve vacía, no como un error.
	if (!newest) return { product: EMPTY_PRODUCT };

	return { product: orFail(await getProduct(ctx, newest.slug)) };
};
