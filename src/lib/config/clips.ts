// Recursos
import beautyPoster from '$lib/assets/marketing/vitrina/belleza-poster.webp';
import beautyVideo from '$lib/assets/marketing/vitrina/belleza.mp4';
import shoesPoster from '$lib/assets/marketing/vitrina/calzado-poster.webp';
import shoesVideo from '$lib/assets/marketing/vitrina/calzado.mp4';
import clothingPoster from '$lib/assets/marketing/vitrina/ropa-poster.webp';
import clothingVideo from '$lib/assets/marketing/vitrina/ropa.mp4';

export interface Clip {
	src: string;
	/** El primer cuadro: se ve mientras carga y con movimiento reducido. */
	poster: string;
	width: number;
	height: number;
}

/**
 * Los clips de la vitrina de la portada: gente que vende lo que más se vende
 * por redes en Colombia —ropa, belleza y calzado— y se nota que lleva su
 * negocio: el portátil, las cajas, el celular con que graba o fotografía.
 * Son de Pexels (licencia Pexels: uso comercial, sin atribución) y van en su
 * versión SD vertical, tal cual la entrega Pexels. Por si hay que volver a
 * bajarlos, su identificador:
 *
 * - Ropa: 8938253
 * - Belleza: 8154855
 * - Calzado: 7287523
 */
export const CLIP_SHOP = {
	clothing: { src: clothingVideo, poster: clothingPoster, width: 540, height: 960 },
	beauty: { src: beautyVideo, poster: beautyPoster, width: 506, height: 960 },
	shoes: { src: shoesVideo, poster: shoesPoster, width: 540, height: 960 }
} satisfies Record<string, Clip>;
