// Tipos
import type { MoneyFormat } from '$lib/domain/money';

// Librerías
import { describe, expect, it } from 'vitest';

// Dominio
import {
	couponSchema,
	priceOverrideSchema,
	productSchema,
	adjustmentsSchema,
	storeSchema,
	shippingZoneSchema
} from '$lib/schemas/admin';

const COP: MoneyFormat = { currency: 'COP', decimals: 0, locale: 'es-CO' };
const MXN: MoneyFormat = { currency: 'MXN', decimals: 2, locale: 'es-MX' };

/** Un producto válido, con los campos que cada prueba quiera cambiar. */
function product(extra: Record<string, unknown> = {}) {
	return { name: 'Blusa', slug: 'blusa', basePrice: '89.900', status: 'active', ...extra };
}

/** Un cupón fijo válido, con los campos que cada prueba quiera cambiar. */
function coupon(extra: Record<string, unknown> = {}) {
	return { code: 'BIENVENIDA10', type: 'fixed', value: '10', minSubtotal: '0', ...extra };
}

describe('precios escritos con puntos', () => {
	it('"89.900" llega como 89900', () => {
		expect(productSchema(COP).safeParse(product()).data?.basePrice).toBe(89900);
	});

	it('se acepta con signo y espacios', () => {
		expect(
			productSchema(COP).safeParse(product({ basePrice: '$ 1.250.000' })).data?.basePrice
		).toBe(1250000);
	});

	it('un precio vacío dice que falta, en español', () => {
		const outcome = productSchema(COP).safeParse(product({ basePrice: '' }));

		expect(outcome.success).toBe(false);
		expect(outcome.error?.issues.at(0)?.message).toBe('Escribe un precio.');
	});

	it.each(['-5', '8.9', '8,5', 'abc'])('«%s» no es un monto y se rechaza', (text) => {
		const outcome = productSchema(COP).safeParse(product({ basePrice: text }));

		expect(outcome.success).toBe(false);
		expect(outcome.error?.issues.at(0)?.message).toBe('Escribe un precio válido.');
	});

	it('el precio tachado se compara como número', () => {
		const mayor = productSchema(COP).safeParse(product({ compareAtPrice: '120.000' }));

		expect(mayor.data?.compareAtPrice).toBe(120000);

		const smaller = productSchema(COP).safeParse(product({ compareAtPrice: '80.000' }));

		expect(smaller.error?.issues.at(0)?.message).toBe(
			'El precio tachado debe ser mayor que el precio actual.'
		);
	});

	it('el precio tachado vacío es ausencia de precio tachado', () => {
		expect(productSchema(COP).safeParse(product({ compareAtPrice: null })).success).toBe(true);
	});
});

describe('precio propio de una variante', () => {
	it('vacío es el precio del producto', () => {
		expect(priceOverrideSchema(COP).safeParse(null).data).toBeNull();
	});

	it('se lee con puntos', () => {
		expect(priceOverrideSchema(COP).safeParse('89.900').data).toBe(89900);
	});

	it('un texto que no es monto no se guarda', () => {
		expect(priceOverrideSchema(COP).safeParse('abc').success).toBe(false);
	});
});

describe('cupones', () => {
	it('un monto fijo con puntos se lee', () => {
		expect(couponSchema(COP).safeParse(coupon({ value: '89.000' })).data?.value).toBe(89000);
	});

	it('un porcentaje sigue siendo un número simple', () => {
		expect(couponSchema(COP).safeParse(coupon({ type: 'percent', value: '10' })).data?.value).toBe(
			10
		);
	});

	it('el valor vacío dice qué falta', () => {
		const outcome = couponSchema(COP).safeParse(coupon({ value: '' }));

		expect(outcome.error?.issues.at(0)?.message).toBe('Escribe el valor del cupón.');
	});

	it('sin mínimo de compra, el mínimo es cero', () => {
		expect(couponSchema(COP).safeParse(coupon({ minSubtotal: undefined })).data?.minSubtotal).toBe(
			0
		);
	});

	it('el mínimo de compra con puntos se lee', () => {
		expect(couponSchema(COP).safeParse(coupon({ minSubtotal: '150.000' })).data?.minSubtotal).toBe(
			150000
		);
	});
});

describe('otros montos del panel', () => {
	it('el costo de envío con puntos se lee', () => {
		expect(shippingZoneSchema(COP).safeParse({ name: 'Bogotá', cost: '8.000' }).data?.cost).toBe(
			8000
		);
	});

	it('el envío gratis desde se lee con puntos, y vacío es sin envío gratis', () => {
		const adjustments = { whatsappPhone: '573001234567' };

		expect(
			adjustmentsSchema(COP).safeParse({ ...adjustments, freeShippingThreshold: '250.000' }).data
				?.freeShippingThreshold
		).toBe(250000);
		expect(
			adjustmentsSchema(COP).safeParse({ ...adjustments, freeShippingThreshold: null }).data
				?.freeShippingThreshold
		).toBeNull();
	});
});

describe('precios en una moneda con centavos (MXN)', () => {
	it('"1,299.50" llega como 129950 centavos', () => {
		expect(productSchema(MXN).safeParse(product({ basePrice: '1,299.50' })).data?.basePrice).toBe(
			129950
		);
	});

	it('sin centavos también es unidad mínima', () => {
		expect(productSchema(MXN).safeParse(product({ basePrice: '89' })).data?.basePrice).toBe(8900);
	});

	it('más decimales de los que tiene la moneda no es un monto', () => {
		const outcome = productSchema(MXN).safeParse(product({ basePrice: '12.505' }));

		expect(outcome.error?.issues.at(0)?.message).toBe('Escribe un precio válido.');
	});

	it('un cupón fijo se lee en centavos y un porcentaje sigue entero', () => {
		expect(couponSchema(MXN).safeParse(coupon({ value: '50.00' })).data?.value).toBe(5000);
		expect(couponSchema(MXN).safeParse(coupon({ type: 'percent', value: '10' })).data?.value).toBe(
			10
		);
	});

	it('un porcentaje de más de 100 se rechaza', () => {
		const outcome = couponSchema(MXN).safeParse(coupon({ type: 'percent', value: '150' }));

		expect(outcome.error?.issues.at(0)?.message).toBe('Un porcentaje no puede pasar de 100.');
	});

	it('el envío y el envío gratis desde también van en centavos', () => {
		expect(shippingZoneSchema(MXN).safeParse({ name: 'CDMX', cost: '99.90' }).data?.cost).toBe(
			9990
		);
		expect(
			adjustmentsSchema(MXN).safeParse({
				whatsappPhone: '525512345678',
				freeShippingThreshold: '1,500'
			}).data?.freeShippingThreshold
		).toBe(150000);
	});
});

describe('marca de la tienda (Diseño)', () => {
	it('el nombre se pide y se valida en español', () => {
		const outcome = storeSchema.safeParse({ storeName: 'A' });

		expect(outcome.error?.issues.at(0)?.message).toBe('Escribe el nombre de la tienda.');
	});

	it('el anuncio vacío es sin anuncio', () => {
		expect(storeSchema.safeParse({ storeName: 'Mi tienda' }).data?.announcement).toBe('');
	});

	it('el anuncio pasa de 160 caracteres se rechaza', () => {
		const outcome = storeSchema.safeParse({
			storeName: 'Mi tienda',
			announcement: 'x'.repeat(161)
		});

		expect(outcome.error?.issues.at(0)?.message).toBe('Máximo 160 caracteres.');
	});
});
