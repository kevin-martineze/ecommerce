// Librerías
import { describe, expect, it } from 'vitest';

// Servidor
import { paymentLinkSchema } from '$lib/server/api/checkout';

const enlace = {
	url: 'https://checkout.wompi.co/p/?reference=ord-1',
	reference: 'ord-1',
	amount: 45500,
	currency: 'COP'
};

const widget = {
	publicKey: 'pub_test_llave_publica',
	currency: 'COP',
	amountInCents: 4550000,
	reference: 'ord-1',
	integritySignature: 'firma-de-integridad',
	redirectUrl: 'http://localhost:5173/order/1',
	customerEmail: 'clienta@example.com'
};

describe('paymentLinkSchema', () => {
	it('traduce el widget a snake_case cuando viene', () => {
		const parsed = paymentLinkSchema.parse({ ...enlace, widget });

		expect(parsed.widget).toEqual({
			public_key: 'pub_test_llave_publica',
			currency: 'COP',
			amount_in_cents: 4550000,
			reference: 'ord-1',
			integrity_signature: 'firma-de-integridad',
			redirect_url: 'http://localhost:5173/order/1',
			customer_email: 'clienta@example.com'
		});
	});

	it('el widget acepta cualquier moneda del catálogo, y nada más', () => {
		const mexico = { ...enlace, currency: 'MXN', widget: { ...widget, currency: 'MXN' } };

		expect(paymentLinkSchema.parse(mexico).widget?.currency).toBe('MXN');
		expect(paymentLinkSchema.parse(mexico).currency).toBe('MXN');
		expect(
			paymentLinkSchema.safeParse({ ...enlace, widget: { ...widget, currency: 'USD' } }).success
		).toBe(false);
	});

	it('sin email, customer_email es null', () => {
		const parsed = paymentLinkSchema.parse({
			...enlace,
			widget: { ...widget, customerEmail: null }
		});

		expect(parsed.widget?.customer_email).toBeNull();
	});

	it('si la API anterior no manda widget, queda en null', () => {
		const parsed = paymentLinkSchema.parse(enlace);

		expect(parsed.widget).toBeNull();
		expect(parsed.url).toBe(enlace.url);
		expect(parsed.amount).toBe(45500);
		expect(parsed.currency).toBe('COP');
	});

	it('si la pasarela simulada manda widget null, queda en null', () => {
		const parsed = paymentLinkSchema.parse({ ...enlace, widget: null });

		expect(parsed.widget).toBeNull();
	});
});
