// Librerías
import { describe, expect, it } from 'vitest';

// Dominio
import { moneyOf } from '$lib/domain/money';

describe('moneyOf', () => {
	it('da los decimales y el locale del país de cada moneda', () => {
		expect(moneyOf('COP')).toEqual({ currency: 'COP', decimals: 0, locale: 'es-CO' });
		expect(moneyOf('MXN')).toEqual({ currency: 'MXN', decimals: 2, locale: 'es-MX' });
		expect(moneyOf('PEN')).toEqual({ currency: 'PEN', decimals: 2, locale: 'es-PE' });
		expect(moneyOf('CLP')).toEqual({ currency: 'CLP', decimals: 0, locale: 'es-CL' });
	});
});
