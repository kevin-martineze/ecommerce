// Tipos
import type { SellingCountry } from '$lib/domain/countries';

// Librerías
import { describe, expect, it } from 'vitest';

// Dominio
import { sellingLine, suggestCountry } from '$lib/domain/countries';

const colombia: SellingCountry = {
	code: 'CO',
	name: 'Colombia',
	dial: '57',
	money: { currency: 'COP', decimals: 0, locale: 'es-CO' },
	timeZone: 'America/Bogota',
	providers: ['wompi', 'mercadopago']
};

const mexico: SellingCountry = {
	code: 'MX',
	name: 'México',
	dial: '52',
	money: { currency: 'MXN', decimals: 2, locale: 'es-MX' },
	timeZone: 'America/Mexico_City',
	providers: ['mercadopago']
};

describe('suggestCountry', () => {
	it('sugiere el país de la IP si se abren tiendas allá', () => {
		expect(suggestCountry([colombia, mexico], 'MX')).toBe('MX');
		expect(suggestCountry([colombia, mexico], ' mx ')).toBe('MX');
	});

	it('cae en Colombia si la IP es de otro país o no se sabe', () => {
		expect(suggestCountry([colombia, mexico], 'AR')).toBe('CO');
		expect(suggestCountry([colombia, mexico], null)).toBe('CO');
	});

	it('sin catálogo también es Colombia', () => {
		expect(suggestCountry([], 'MX')).toBe('CO');
	});

	it('si Colombia no está en el catálogo, el primero', () => {
		expect(suggestCountry([mexico], 'AR')).toBe('MX');
	});
});

describe('sellingLine', () => {
	it('dice en qué moneda va a vender', () => {
		expect(sellingLine(mexico)).toBe('Vas a vender en pesos mexicanos (MXN).');
		expect(sellingLine(colombia)).toBe('Vas a vender en pesos colombianos (COP).');
	});
});
