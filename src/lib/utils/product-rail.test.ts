// Librerías
import { describe, expect, it } from 'vitest';

// Utilidades
import { ASPECT, MAX_H, REST, footprint, railSize, railTargets } from '$lib/utils/product-rail';

describe('footprint', () => {
	it('de frente ocupa casi todo su ancho y de lado mucho menos', () => {
		expect(footprint(100, 0)).toBeCloseTo(100 * ASPECT * 0.94);
		expect(footprint(100, REST)).toBeCloseTo(100 * ASPECT * 0.4);
	});
});

describe('railSize', () => {
	it('en escritorio no pasa del alto máximo', () => {
		expect(railSize(1400, 7)).toEqual({ h: MAX_H, carousel: false });
	});

	it('en celular pasa a carrusel', () => {
		expect(railSize(375, 7).carousel).toBe(true);
	});
});

describe('railTargets', () => {
	it('centra el perchero y deja más espacio a la pieza de frente', () => {
		const xs = railTargets(3, 100, 1000, false, 1);
		expect(xs[0] + xs[2]).toBeCloseTo(1000);
		expect(xs[1] - xs[0]).toBeGreaterThan(footprint(100, REST));
	});

	it('en carrusel pone la pieza de frente en el centro', () => {
		const xs = railTargets(5, 300, 375, true, 2);
		expect(xs[2]).toBe(375 / 2);
		expect(xs[1]).toBeLessThan(xs[2]);
		expect(xs[3]).toBeGreaterThan(xs[2]);
	});
});
