// Librerías
import { describe, expect, it } from 'vitest';

// Utilidades
import { isLabelCovered, zoneScrollTop } from './preview-scroll';

const base = { scrollY: 0, viewportHeight: 900, headerHeight: 100 };

describe('zoneScrollTop', () => {
	it('centra bajo la cabecera la zona que cabe', () => {
		expect(zoneScrollTop({ ...base, top: 1000, height: 200 })).toBe(600);
	});

	it('cuenta lo que ya se había bajado', () => {
		expect(zoneScrollTop({ ...base, scrollY: 300, top: 700, height: 200 })).toBe(600);
	});

	it('no se mueve si la zona alta ya empieza a la vista', () => {
		expect(zoneScrollTop({ ...base, top: 130, height: 1000 })).toBe(0);
	});

	it('lleva la zona alta a su inicio, sin que la tape la cabecera', () => {
		expect(zoneScrollTop({ ...base, top: 1000, height: 1000 })).toBe(900);
	});

	it('nunca pide subir más allá del comienzo', () => {
		expect(zoneScrollTop({ ...base, top: 100, height: 50 })).toBe(0);
	});
});

describe('isLabelCovered', () => {
	it('la tapa si la zona queda pegada a la cabecera', () => {
		expect(isLabelCovered({ ...base, top: 100, height: 600 })).toBe(true);
		expect(isLabelCovered({ ...base, top: 1000, height: 1000 })).toBe(true);
	});

	it('no la tapa si hay aire encima', () => {
		expect(isLabelCovered({ ...base, top: 1000, height: 200 })).toBe(false);
	});
});
