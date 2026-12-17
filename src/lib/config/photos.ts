// Dominio
import { shot } from '$lib/config/screenshots';

// Recursos
import customerNight1376 from '$lib/assets/marketing/customer-night-1376.webp';
import customerNight688 from '$lib/assets/marketing/customer-night-688.webp';
import founder464 from '$lib/assets/marketing/founder-workshop-464.webp';
import founder928 from '$lib/assets/marketing/founder-workshop-928.webp';
import industryBooks1024 from '$lib/assets/marketing/industry-books-1024.webp';
import industryBooks512 from '$lib/assets/marketing/industry-books-512.webp';
import industryClothing1024 from '$lib/assets/marketing/industry-clothing-1024.webp';
import industryClothing512 from '$lib/assets/marketing/industry-clothing-512.webp';
import industryCoffee1024 from '$lib/assets/marketing/industry-coffee-1024.webp';
import industryCoffee512 from '$lib/assets/marketing/industry-coffee-512.webp';
import productBlouse400 from '$lib/assets/marketing/product-blouse-400.webp';
import productBlouse800 from '$lib/assets/marketing/product-blouse-800.webp';
import productBook400 from '$lib/assets/marketing/product-book-400.webp';
import productBook800 from '$lib/assets/marketing/product-book-800.webp';
import productCoffee400 from '$lib/assets/marketing/product-coffee-400.webp';
import productCoffee800 from '$lib/assets/marketing/product-coffee-800.webp';
import vitrinaCoffee480 from '$lib/assets/marketing/vitrina/cafe-480.webp';
import vitrinaCoffee960 from '$lib/assets/marketing/vitrina/cafe-960.webp';
import vitrinaBooks480 from '$lib/assets/marketing/vitrina/libros-480.webp';
import vitrinaBooks960 from '$lib/assets/marketing/vitrina/libros-960.webp';
import vitrinaClothing480 from '$lib/assets/marketing/vitrina/ropa-480.webp';
import vitrinaClothing960 from '$lib/assets/marketing/vitrina/ropa-960.webp';

/**
 * Las fotos de ambiente del sitio comercial: productos, rubros y personas.
 *
 * A diferencia de las capturas, no salen de una tienda: son imágenes
 * generadas con Gemini, en una misma paleta (crema, terracota, verde salvia,
 * madera) para que se lean como una sola sesión de fotos. Van en WebP, en dos
 * anchos, recortadas a la proporción en que se pintan.
 *
 * Las que solo ambientan —el fondo de un rubro, la foto del cierre— llevan
 * `alt` vacío: el texto de al lado ya dice lo mismo.
 */

export const PHOTO_PRODUCT = {
	clothing: shot(productBlouse400, productBlouse800, 400, 300, ''),
	coffee: shot(productCoffee400, productCoffee800, 400, 300, ''),
	single: shot(productBook400, productBook800, 400, 300, '')
};

export const PHOTO_INDUSTRY = {
	clothing: shot(industryClothing512, industryClothing1024, 512, 512, ''),
	coffee: shot(industryCoffee512, industryCoffee1024, 512, 512, ''),
	single: shot(industryBooks512, industryBooks1024, 512, 512, '')
};

export const PHOTO_FOUNDER = shot(
	founder464,
	founder928,
	464,
	580,
	'Una emprendedora en su taller de ropa empaca un pedido mientras lo revisa en el celular.'
);

export const PHOTO_CUSTOMER_NIGHT = shot(customerNight688, customerNight1376, 688, 387, '');

/**
 * Las fotos de la vitrina de la portada: tiendas de verdad, de Unsplash
 * (licencia Unsplash: uso comercial, sin pedir permiso ni citar). Por si hay
 * que volver a bajarlas, su identificador en Unsplash:
 *
 * - Ropa: photo-1532453288672-3a27e9be9efd
 * - Café: photo-1736592506186-6bc73c7d1424
 * - Libros: photo-1592188657297-c6473609e988
 *
 * Llevan `alt` porque son la prueba de que sirve para cualquier rubro.
 */
export const PHOTO_SHOP = {
	clothing: shot(
		vitrinaClothing480,
		vitrinaClothing960,
		480,
		600,
		'Blusas de colores colgadas en un perchero, contra una pared verde.'
	),
	coffee: shot(
		vitrinaCoffee480,
		vitrinaCoffee960,
		480,
		720,
		'Un tostador con delantal saca granos de café de un balde, entre costales.'
	),
	books: shot(
		vitrinaBooks480,
		vitrinaBooks960,
		480,
		720,
		'Una lectora con gafas abre un libro entre pilas de libros viejos.'
	)
};
