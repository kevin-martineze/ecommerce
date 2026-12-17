// Tipos
import type { MoneyFormat } from '$lib/domain/money';

// Librerías
import { describe, expect, it } from 'vitest';

// Utilidades
import {
	discountPercent,
	formatAmount,
	formatCompactMoney,
	formatMoney,
	isTypedAmount,
	parseAmount,
	typeAmount
} from '$lib/utils/money';

const COP: MoneyFormat = { currency: 'COP', decimals: 0, locale: 'es-CO' };
const MXN: MoneyFormat = { currency: 'MXN', decimals: 2, locale: 'es-MX' };
const PEN: MoneyFormat = { currency: 'PEN', decimals: 2, locale: 'es-PE' };
const CLP: MoneyFormat = { currency: 'CLP', decimals: 0, locale: 'es-CL' };

describe('formatMoney', () => {
	it('formatea pesos colombianos sin decimales, como siempre', () => {
		expect(formatMoney(89900, COP)).toBe('$89.900');
		expect(formatMoney(1250000, COP)).toBe('$1.250.000');
	});

	it('redondea valores con decimales', () => {
		expect(formatMoney(89900.6, COP)).toBe('$89.901');
	});

	it('maneja el cero y los negativos', () => {
		expect(formatMoney(0, COP)).toBe('$0');
		expect(formatMoney(-5000, COP)).toBe('-$5.000');
	});

	it('escribe pesos mexicanos con centavos', () => {
		expect(formatMoney(129900, MXN)).toBe('$1,299.00');
		expect(formatMoney(4990, MXN)).toBe('$49.90');
	});

	it('escribe soles con su símbolo separado', () => {
		expect(formatMoney(4990, PEN)).toBe('S/ 49.90');
	});

	it('escribe pesos chilenos sin decimales', () => {
		expect(formatMoney(89900, CLP)).toBe('$89.900');
	});
});

describe('formatCompactMoney', () => {
	it('acorta miles y millones para la etiqueta de la barra', () => {
		expect(formatCompactMoney(0, COP)).toBe('$0');
		expect(formatCompactMoney(49000, COP)).toBe('$49k');
		expect(formatCompactMoney(1250000, COP)).toBe('$1,3 M');
	});

	it('deja completo lo que no llega a mil', () => {
		expect(formatCompactMoney(850, COP)).toBe('$850');
	});

	it('cuenta en unidades de la moneda, no en centavos', () => {
		expect(formatCompactMoney(4900000, MXN)).toBe('$49k');
		expect(formatCompactMoney(85050, MXN)).toBe('$850.50');
	});
});

describe('parseAmount', () => {
	it('lee precios escritos con puntos o símbolos', () => {
		expect(parseAmount('89.900', COP)).toBe(89900);
		expect(parseAmount('$ 89 900', COP)).toBe(89900);
		expect(parseAmount('229000', COP)).toBe(229000);
	});

	it('devuelve null cuando no hay dígitos', () => {
		expect(parseAmount('', COP)).toBeNull();
		expect(parseAmount('abc', COP)).toBeNull();
	});

	it('en una moneda con centavos devuelve la unidad mínima', () => {
		expect(parseAmount('1,299.50', MXN)).toBe(129950);
		expect(parseAmount('1299.5', MXN)).toBe(129950);
		expect(parseAmount('1,299', MXN)).toBe(129900);
		expect(parseAmount('.5', MXN)).toBe(50);
	});

	it('rechaza más decimales de los que tiene la moneda', () => {
		expect(parseAmount('12.505', MXN)).toBeNull();
	});
});

describe('isTypedAmount', () => {
	it.each(['89.900', '$ 89900', '89 900', '1.250.000'])('«%s» es un monto en COP', (text) => {
		expect(isTypedAmount(text, COP)).toBe(true);
	});

	it.each(['-5', '8.9', '8,5', 'abc'])('«%s» no es un monto en COP', (text) => {
		expect(isTypedAmount(text, COP)).toBe(false);
	});

	it.each(['1,299.50', '$1,299.5', '49', '49.90'])('«%s» es un monto en MXN', (text) => {
		expect(isTypedAmount(text, MXN)).toBe(true);
	});

	it.each(['12.505', '1.299,50', '-5'])('«%s» no es un monto en MXN', (text) => {
		expect(isTypedAmount(text, MXN)).toBe(false);
	});

	it('acepta el símbolo del sol', () => {
		expect(isTypedAmount('S/ 49.90', PEN)).toBe(true);
	});
});

describe('formatAmount', () => {
	it('formatea sin símbolo para inputs del panel', () => {
		expect(formatAmount(89900, COP)).toBe('89.900');
		expect(formatAmount(129950, MXN)).toBe('1,299.50');
	});
});

describe('typeAmount', () => {
	it('pone los puntos de miles mientras se escribe', () => {
		expect(typeAmount('23000', 5, COP)).toEqual({ text: '23.000', value: 23000, caret: 6 });
		expect(typeAmount('1250000', 7, COP)).toEqual({
			text: '1.250.000',
			value: 1250000,
			caret: 9
		});
	});

	it('deja el cursor junto al mismo dígito al editar en medio', () => {
		// "23.000" con un 5 escrito después del 2: "253.000" → "253.000", cursor tras el 5.
		expect(typeAmount('253.000', 2, COP)).toEqual({ text: '253.000', value: 253000, caret: 2 });
		// Borrar el 3 de "23.000" deja "2.000" → "2.000", cursor tras el 2.
		expect(typeAmount('2.000', 1, COP)).toEqual({ text: '2.000', value: 2000, caret: 1 });
	});

	it('ignora letras y símbolos', () => {
		expect(typeAmount('$89a900', 7, COP)).toEqual({ text: '89.900', value: 89900, caret: 6 });
	});

	it('quita los ceros a la izquierda sin perder el cursor', () => {
		expect(typeAmount('05', 2, COP)).toEqual({ text: '5', value: 5, caret: 1 });
	});

	it('deja el campo vacío cuando no hay dígitos', () => {
		expect(typeAmount('', 0, COP)).toEqual({ text: '', value: null, caret: 0 });
	});

	it('no deja escribir más de 12 dígitos', () => {
		expect(typeAmount('1234567890123', 13, COP).value).toBe(123456789012);
	});

	it('en COP una coma no es decimal', () => {
		expect(typeAmount('89,9', 4, COP)).toEqual({ text: '899', value: 899, caret: 3 });
	});

	it('en MXN deja escribir centavos y guarda la unidad mínima', () => {
		expect(typeAmount('1299', 4, MXN)).toEqual({ text: '1,299', value: 129900, caret: 5 });
		expect(typeAmount('1,299.', 6, MXN)).toEqual({ text: '1,299.', value: 129900, caret: 6 });
		expect(typeAmount('1,299.5', 7, MXN)).toEqual({ text: '1,299.5', value: 129950, caret: 7 });
	});

	it('en MXN corta los decimales de más', () => {
		expect(typeAmount('1,299.505', 9, MXN)).toEqual({
			text: '1,299.50',
			value: 129950,
			caret: 8
		});
	});

	it('en MXN un punto solo empieza en cero', () => {
		expect(typeAmount('.5', 2, MXN)).toEqual({ text: '0.5', value: 50, caret: 3 });
	});
});

describe('discountPercent', () => {
	it('calcula el porcentaje de rebaja', () => {
		expect(discountPercent(179000, 199000)).toBe(10);
	});

	it('ignora precios tachados que no son rebaja', () => {
		expect(discountPercent(199000, 199000)).toBeNull();
		expect(discountPercent(199000, 150000)).toBeNull();
		expect(discountPercent(199000, null)).toBeNull();
	});
});
