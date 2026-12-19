// Tipos
import type { RailPiece } from '$lib/utils/product-rail';

// Recursos
import bagPalm from '$lib/assets/marketing/rail/bag-palm.webp';
import blouseFloralBlack from '$lib/assets/marketing/rail/blouse-floral-black.webp';
import blouseFloralPink from '$lib/assets/marketing/rail/blouse-floral-pink.webp';
import dressRed from '$lib/assets/marketing/rail/dress-red.webp';
import dressSequin from '$lib/assets/marketing/rail/dress-sequin.webp';
import pouchMakeup from '$lib/assets/marketing/rail/pouch-makeup.webp';
import sneakers from '$lib/assets/marketing/rail/sneakers.webp';

/**
 * Lo que cuelga del perchero de la portada: ropa, un bolso, tenis y un
 * neceser de maquillaje, para que se vea que en Globerce se exhibe cualquier
 * producto, no solo ropa.
 *
 * Fotos de Pexels (licencia Pexels: uso comercial, sin atribución),
 * recortadas con la separación de sujeto de macOS y llevadas al lienzo de
 * 200 × 310 a 2x. Las prendas traen su propio gancho; lo demás cuelga del
 * gancho que dibuja el perchero, a la altura de su asa o sus cordones. Por si
 * hay que volver a bajarlas, su identificador:
 *
 * - Blusas y vestidos: 19895953, 19895956, 19895950, 19895955 (una sola serie)
 * - Bolso de palma: 4819387
 * - Neceser con brochas: 6624063
 * - Tenis: 8813317
 */
export const RAIL_PIECES: RailPiece[] = [
	{
		id: 'blusa-negra',
		name: 'Blusa campesina de flores',
		description: 'Manga acampanada y estampado de flores sobre fondo negro.',
		price: 89900,
		details: ['Tallas S a L', 'Quedan 4'],
		image: blouseFloralBlack,
		hang: { kind: 'own' }
	},
	{
		id: 'bolso-palma',
		name: 'Bolso de palma',
		description: 'Tejido a mano, con asas y ribete de cuero.',
		price: 120000,
		details: ['Hecho a mano', 'Quedan 2'],
		image: bagPalm,
		hang: { kind: 'hook' }
	},
	{
		id: 'vestido-rojo',
		name: 'Vestido rojo de boleros',
		description: 'Corto, con boleros en el ruedo.',
		price: 149900,
		details: ['Tallas S y M', 'Quedan 3'],
		image: dressRed,
		hang: { kind: 'own' }
	},
	{
		id: 'neceser',
		name: 'Neceser con brochas',
		description: 'Neceser brillante con cuatro brochas de maquillaje.',
		price: 65000,
		details: ['Cuatro brochas', 'Quedan 6'],
		image: pouchMakeup,
		hang: { kind: 'strap', left: [56, 99], right: [144, 99] }
	},
	{
		id: 'blusa-rosada',
		name: 'Blusa de flores rosada',
		description: 'Fresca, de manga larga con vuelo.',
		price: 89900,
		details: ['Tallas S a XL', 'Quedan 5'],
		image: blouseFloralPink,
		hang: { kind: 'own' }
	},
	{
		id: 'tenis',
		name: 'Tenis de lona',
		description: 'Lona azul noche con suela blanca.',
		price: 139900,
		details: ['Tallas 35 a 42', 'Quedan 7'],
		image: sneakers,
		hang: { kind: 'hook' }
	},
	{
		id: 'vestido-lentejuelas',
		name: 'Vestido de lentejuelas',
		description: 'Negro, con escote y tirantes de tul.',
		price: 189900,
		details: ['Tallas S a L', 'Queda 1'],
		image: dressSequin,
		hang: { kind: 'own' }
	}
];
