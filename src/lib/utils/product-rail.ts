/**
 * La física y las medidas del perchero de la portada (`ProductRail`).
 *
 * Basado en Product Rail Gallery (dhxwhy, 21st.dev): cada pieza es una foto
 * recortada sobre un lienzo de 200 × 310 unidades que cuelga de un tubo. En
 * reposo está de lado (girada `REST` grados); al elegirla gira de frente y
 * empuja a las vecinas. Aquí vive lo que no toca el DOM, para poder probarlo.
 */

/** Cómo cuelga una pieza del tubo. */
export type RailHang =
	/** La foto ya trae su gancho (una prenda en su gancho de madera). */
	| { kind: 'own' }
	/** Un gancho cromado; la pieza cuelga de su asa o sus cordones. */
	| { kind: 'hook' }
	/** Un gancho con una correa hasta dos puntos de la pieza, en unidades. */
	| { kind: 'strap'; left: [number, number]; right: [number, number] };

export interface RailPiece {
	id: string;
	/** Nombre accesible, pie y título del detalle. */
	name: string;
	description: string;
	/** En pesos, sin decimales. Va en la etiqueta que cuelga del gancho. */
	price: number;
	/** Datos cortos para el detalle: tallas, existencias. */
	details: string[];
	/** Recorte transparente sobre el lienzo de 200 × 310, a 2x. */
	image: string;
	hang: RailHang;
}

/** El lienzo de cada pieza, en unidades. */
export const VB_W = 200;
export const VB_H = 310;
export const ASPECT = VB_W / VB_H;
/** Dónde toca el tubo el gancho, en unidades desde arriba. */
export const HOOK_TOP = 4;
export const RAIL_R = 4.6;
/** El giro en reposo: de lado. */
export const REST = -70;
export const PERSPECTIVE = 1100;
/** Aire entre piezas, en fracción del alto. */
export const GAP = 0.035;
/** Alto máximo de una pieza, en px. */
export const MAX_H = 400;
/** Por debajo de este alto el perchero no cabe y pasa a carrusel. */
export const MIN_WIDE_H = 200;
export const CAROUSEL_H = 340;
/** Ancho de una foto de lado, en fracción de su ancho de frente. */
export const SIDE_WIDTH = 0.4;

export function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

/** Cuánto ocupa a lo ancho una pieza de alto `h` girada `angle` grados. */
export function footprint(h: number, angle: number, sideW = SIDE_WIDTH): number {
	const e = clamp(1 - angle / REST, 0, 1);
	const ease = e * e * (3 - 2 * e);
	return h * ASPECT * (sideW + (0.94 - sideW) * ease);
}

/** La luz sobre la cara según el giro: de frente, más clara. */
export function lambert(angle: number): number {
	const r = (angle * Math.PI) / 180;
	const diffuse = Math.max(0, Math.sin(r) * 0.42 + Math.cos(r) * 0.91);
	return 0.66 + 0.34 * diffuse;
}

/** El alto de las piezas para un ancho dado, y si va como carrusel. */
export function railSize(width: number, count: number): { h: number; carousel: boolean } {
	const restK = footprint(1, REST) + GAP;
	const activeK = footprint(1, 0) + GAP;
	const fit = (width - 24) / (count * restK + (activeK - restK));
	const carousel = fit < MIN_WIDE_H;
	const h = carousel ? Math.min(CAROUSEL_H, Math.max(220, width * 0.86)) : Math.min(MAX_H, fit);
	return { h: Math.round(h), carousel };
}

/**
 * Dónde descansa el centro de cada pieza. En perchero van juntas y centradas;
 * en carrusel la de frente va al centro y las demás a lado y lado.
 */
export function railTargets(
	count: number,
	h: number,
	width: number,
	carousel: boolean,
	front: number | null
): number[] {
	const feet = Array.from(
		{ length: count },
		(_, i) => footprint(h, i === front ? 0 : REST) + h * GAP
	);
	if (carousel) {
		const centre = front ?? 0;
		const xs = feet.map(() => 0);
		xs[centre] = width / 2;
		for (let i = centre + 1; i < count; i++) xs[i] = xs[i - 1] + (feet[i - 1] + feet[i]) / 2;
		for (let i = centre - 1; i >= 0; i--) xs[i] = xs[i + 1] - (feet[i + 1] + feet[i]) / 2;
		return xs;
	}
	const total = feet.reduce((sum, f) => sum + f, 0);
	let cursor = (width - total) / 2;
	return feet.map((f) => {
		const x = cursor + f / 2;
		cursor += f;
		return x;
	});
}
