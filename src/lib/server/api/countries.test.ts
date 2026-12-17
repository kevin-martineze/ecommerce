// Librerías
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Servidor
import { apiRequest } from '$lib/server/api/client';
import { listCountries } from '$lib/server/api/countries';

vi.mock('$lib/server/api/client', () => ({ apiRequest: vi.fn() }));

const mexico = {
	code: 'MX',
	name: 'México',
	dial: '52',
	currency: 'MXN',
	currencyDecimals: 2,
	locale: 'es-MX',
	timeZone: 'America/Mexico_City',
	providers: ['mercadopago']
};

async function readSchema() {
	await listCountries('203.0.113.7');

	return vi.mocked(apiRequest).mock.calls[0];
}

describe('listCountries', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(apiRequest).mockResolvedValue({ ok: true, data: [] });
	});

	it('consulta el catálogo público con la IP de la visitante', async () => {
		const [path, , options] = await readSchema();

		expect(path).toBe('/public/countries');
		expect(options).toEqual({ clientIp: '203.0.113.7' });
	});

	it('traduce cada país al dominio, con su moneda', async () => {
		const [, schema] = await readSchema();

		expect(schema.parse([mexico])).toEqual([
			{
				code: 'MX',
				name: 'México',
				dial: '52',
				money: { currency: 'MXN', decimals: 2, locale: 'es-MX' },
				timeZone: 'America/Mexico_City',
				providers: ['mercadopago']
			}
		]);
	});

	it('salta los países que este frontend aún no sabe pintar, sin tumbar la lista', async () => {
		const [, schema] = await readSchema();
		const brasil = { ...mexico, code: 'BR', currency: 'BRL', locale: 'pt-BR' };

		expect(schema.parse([brasil, mexico])).toHaveLength(1);
	});

	it('salta un país sin pasarela: no se puede vender allá', async () => {
		const [, schema] = await readSchema();

		expect(schema.parse([{ ...mexico, providers: [] }])).toEqual([]);
	});
});
