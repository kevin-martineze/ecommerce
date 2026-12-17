// Librerías
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Servidor
import { apiRequest } from '$lib/server/api/client';
import { findMovedStore, findStoreByDomain, getStorefront } from '$lib/server/api/storefront';

vi.mock('$lib/server/api/client', () => ({ apiRequest: vi.fn() }));

const notFound = {
	ok: false as const,
	status: 404,
	code: 'not_found',
	message: 'Esta tienda no existe.',
	details: undefined
};

describe('findStoreByDomain', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(apiRequest).mockResolvedValue(notFound);
	});

	it('consulta la ruta del host con la IP de la visitante, sin el slug de la tienda', async () => {
		const result = await findStoreByDomain('sutienda.com', '203.0.113.7');

		const [path, , options] = vi.mocked(apiRequest).mock.calls[0];

		expect(path).toBe('/store-domains/sutienda.com');
		expect(options).toEqual({ clientIp: '203.0.113.7' });
		expect(result).toEqual(notFound);
	});

	it('la respuesta acepta los cuatro estados del dominio', async () => {
		await findStoreByDomain('sutienda.com', null);

		const [, schema] = vi.mocked(apiRequest).mock.calls[0];

		for (const status of ['pending', 'active', 'failed', 'disabled']) {
			expect(schema.safeParse({ slug: 'boutique', status }).success).toBe(true);
		}
		expect(schema.safeParse({ slug: 'boutique', status: 'paused' }).success).toBe(false);
		expect(schema.safeParse({ status: 'active' }).success).toBe(false);
	});
});

describe('findMovedStore', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(apiRequest).mockResolvedValue(notFound);
	});

	it('pregunta por el subdominio anterior, sin el slug de una tienda', async () => {
		const result = await findMovedStore('perfumeria', '203.0.113.7');

		const [path, schema, options] = vi.mocked(apiRequest).mock.calls[0];

		expect(path).toBe('/store-slugs/perfumeria');
		expect(options).toEqual({ clientIp: '203.0.113.7' });
		expect(schema.safeParse({ slug: 'marte' }).success).toBe(true);
		expect(schema.safeParse({}).success).toBe(false);
		expect(result).toEqual(notFound);
	});
});

describe('getStorefront: logo de la tienda', () => {
	const vitrina = {
		store: {
			name: 'Boutique',
			publicUrl: 'https://boutique.globerce.store',
			country: 'CO',
			currency: 'COP',
			currencyDecimals: 0,
			locale: 'es-CO'
		},
		settings: {
			whatsappPhone: '573001234567',
			instagramUrl: null,
			announcement: null,
			freeShippingThreshold: null,
			heroCollectionId: null,
			heroTitle: null,
			heroSubtitle: null,
			template: 'editorial',
			theme: { accent: null, fonts: null, corners: null, hero: null },
			assistant: false,
			onlinePayments: false
		},
		categories: [],
		collections: []
	};

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(apiRequest).mockResolvedValue(notFound);
	});

	async function readSchema() {
		await getStorefront({ storeSlug: 'boutique', clientIp: null });

		const [, schema] = vi.mocked(apiRequest).mock.calls[0];

		return schema;
	}

	it('acepta la vitrina con logo y la expone como logo_url', async () => {
		const schema = await readSchema();
		const logoUrl = 'https://cdn.globerce.store/stores/x/branding/logo/abc.webp';

		const result = schema.safeParse({ ...vitrina, settings: { ...vitrina.settings, logoUrl } });

		expect(result).toMatchObject({ success: true, data: { settings: { logo_url: logoUrl } } });
	});

	it('acepta la vitrina sin logoUrl (API anterior) y deja logo_url en null', async () => {
		const schema = await readSchema();

		const result = schema.safeParse(vitrina);

		expect(result).toMatchObject({ success: true, data: { settings: { logo_url: null } } });
	});
});

describe('getStorefront: país y moneda de la tienda', () => {
	const store = {
		name: 'Boutique',
		publicUrl: 'https://boutique.globerce.store'
	};
	const settings = {
		whatsappPhone: '525512345678',
		instagramUrl: null,
		announcement: null,
		freeShippingThreshold: 50000,
		heroCollectionId: null,
		heroTitle: null,
		heroSubtitle: null,
		template: 'editorial',
		theme: { accent: null, fonts: null, corners: null, hero: null },
		assistant: false,
		onlinePayments: false
	};

	async function readSchema() {
		vi.mocked(apiRequest).mockResolvedValue(notFound);
		await getStorefront({ storeSlug: 'boutique', clientIp: null });

		return vi.mocked(apiRequest).mock.calls[0][1];
	}

	beforeEach(() => vi.clearAllMocks());

	it('lleva el país y la moneda de la tienda a los ajustes', async () => {
		const schema = await readSchema();
		const mexico = { country: 'MX', currency: 'MXN', currencyDecimals: 2, locale: 'es-MX' };

		const result = schema.safeParse({
			store: { ...store, ...mexico },
			settings,
			categories: [],
			collections: []
		});

		expect(result).toMatchObject({
			success: true,
			data: {
				settings: { country: 'MX', money: { currency: 'MXN', decimals: 2, locale: 'es-MX' } }
			}
		});
	});

	it('sin moneda no hay vitrina: son campos obligatorios del contrato', async () => {
		const schema = await readSchema();

		expect(schema.safeParse({ store, settings, categories: [], collections: [] }).success).toBe(
			false
		);
	});
});
