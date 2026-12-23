// Librerías
import { describe, expect, it } from 'vitest';

// Utilidades
import { readPage, withParams } from '$lib/utils/url-params';

describe('withParams', () => {
	const url = new URL('https://tienda.test/admin/orders?status=pending&page=3');

	it('cambia unos y conserva los demás', () => {
		expect(withParams(url, { q: 'ana', page: null })).toBe('/admin/orders?status=pending&q=ana');
	});

	it('sin parámetros deja la ruta limpia', () => {
		expect(withParams(url, { status: null, page: '' })).toBe('/admin/orders');
	});
});

describe('readPage', () => {
	it('lo que no es una página vale 1', () => {
		expect(readPage(null)).toBe(1);
		expect(readPage('-2')).toBe(1);
		expect(readPage('hola')).toBe(1);
		expect(readPage('2.7')).toBe(2);
	});
});
