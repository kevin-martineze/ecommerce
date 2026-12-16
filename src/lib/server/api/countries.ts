// Tipos
import type { ApiResult } from '$lib/server/api/client';
import type { SellingCountry } from '$lib/domain/countries';
import type { MoneyFormat } from '$lib/domain/money';

// Librerías
import { z } from 'zod';

// Servidor
import { apiRequest } from '$lib/server/api/client';

// Dominio
import { COUNTRY_CODES } from '$lib/domain/countries';
import { CURRENCY_CODES } from '$lib/domain/money';

/**
 * El catálogo de países (`GET /public/countries`) y los campos de país y
 * moneda que la API pone en cada tienda: en la tienda pública, en los ajustes
 * del panel y en las tiendas de la sesión.
 */

export const countryCodeSchema = z.enum(COUNTRY_CODES);
export const currencySchema = z.enum(CURRENCY_CODES);
const decimalsSchema = z.union([z.literal(0), z.literal(2)]);

/** Los cuatro campos que la API agrega a toda tienda. Se mezclan en el objeto de cada esquema. */
export const storeMoneyShape = {
	country: countryCodeSchema,
	currency: currencySchema,
	currencyDecimals: decimalsSchema,
	locale: z.string().min(2)
};

type StoreMoneyFields = Omit<z.infer<z.ZodObject<typeof storeMoneyShape>>, 'country'>;

export function toMoney(store: StoreMoneyFields): MoneyFormat {
	return { currency: store.currency, decimals: store.currencyDecimals, locale: store.locale };
}

const countrySchema = z
	.object({
		code: countryCodeSchema,
		name: z.string(),
		dial: z.string(),
		currency: currencySchema,
		currencyDecimals: decimalsSchema,
		locale: z.string().min(2),
		timeZone: z.string(),
		providers: z.array(z.enum(['wompi', 'mercadopago']))
	})
	.transform((country): SellingCountry => ({
		code: country.code,
		name: country.name,
		dial: country.dial,
		money: toMoney(country),
		timeZone: country.timeZone,
		providers: country.providers
	}));

/**
 * Un país que este frontend aún no sabe pintar (un código o una moneda
 * nuevos) se salta en vez de tumbar la lista: el registro sigue abierto para
 * los demás, y ese país aparece cuando se agrega aquí.
 */
const countriesSchema = z.array(z.unknown()).transform((items) =>
	items.flatMap((item) => {
		const parsed = countrySchema.safeParse(item);

		return parsed.success && parsed.data.providers.length > 0 ? [parsed.data] : [];
	})
);

/** Sin sesión y sin tienda, como los planes: lo usa el registro. */
export function listCountries(clientIp: string | null): Promise<ApiResult<SellingCountry[]>> {
	return apiRequest('/public/countries', countriesSchema, { clientIp });
}
