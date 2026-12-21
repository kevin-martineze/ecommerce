// Recursos
import cart1920 from '$lib/assets/marketing/store-cart-1920.webp';
import cart960 from '$lib/assets/marketing/store-cart-960.webp';
import cartMobile300 from '$lib/assets/marketing/store-cart-mobile-300.webp';
import cartMobile600 from '$lib/assets/marketing/store-cart-mobile-600.webp';
import catalog1920 from '$lib/assets/marketing/store-catalog-1920.webp';
import catalog960 from '$lib/assets/marketing/store-catalog-960.webp';
import catalogMobile300 from '$lib/assets/marketing/store-catalog-mobile-300.webp';
import catalogMobile600 from '$lib/assets/marketing/store-catalog-mobile-600.webp';
import cover1920 from '$lib/assets/marketing/store-cover-1920.webp';
import cover960 from '$lib/assets/marketing/store-cover-960.webp';
import coverMobile300 from '$lib/assets/marketing/store-cover-mobile-300.webp';
import coverMobile600 from '$lib/assets/marketing/store-cover-mobile-600.webp';
import product1920 from '$lib/assets/marketing/store-product-1920.webp';
import product960 from '$lib/assets/marketing/store-product-960.webp';
import productMobile300 from '$lib/assets/marketing/store-product-mobile-300.webp';
import productMobile600 from '$lib/assets/marketing/store-product-mobile-600.webp';

/**
 * Las capturas de la tienda de ejemplo que enseña el sitio comercial.
 *
 * Salen de `scripts/marketing-screenshots.mjs`: si se regeneran con otros
 * tamaños, se ajustan aquí `width` y `height`, que son los del archivo
 * pequeño (el grande es el doble). Se toman de una tienda real de
 * producción, sin su nombre ni su dirección.
 */
export interface Shot {
	src: string;
	srcset: string;
	width: number;
	height: number;
	alt: string;
}

export function shot(
	small: string,
	large: string,
	width: number,
	height: number,
	alt: string
): Shot {
	return { src: small, srcset: `${small} ${width}w, ${large} ${width * 2}w`, width, height, alt };
}

/** Una pantalla de la tienda, en escritorio y en celular. */
export interface ScreenPair {
	desktop: Shot;
	mobile: Shot;
}

function pair(desktop: [string, string], mobile: [string, string], alt: string): ScreenPair {
	return {
		desktop: shot(desktop[0], desktop[1], 960, 600, alt),
		mobile: shot(mobile[0], mobile[1], 300, 649, alt)
	};
}

export const SCREEN_COVER = pair(
	[cover960, cover1920],
	[coverMobile300, coverMobile600],
	'Portada de una tienda Globerce de perfumes, con una foto grande y sus botones.'
);

export const SCREEN_CATALOG = pair(
	[catalog960, catalog1920],
	[catalogMobile300, catalogMobile600],
	'El catálogo de la tienda: perfumes con foto y precio, y filtros por categoría y precio.'
);

export const SCREEN_PRODUCT = pair(
	[product960, product1920],
	[productMobile300, productMobile600],
	'La ficha de un perfume: foto grande, precio, botón para agregar y su descripción.'
);

export const SCREEN_CART = pair(
	[cart960, cart1920],
	[cartMobile300, cartMobile600],
	'El carrito con dos perfumes, el resumen con el total y los datos de entrega.'
);
