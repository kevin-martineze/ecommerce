// Tipos
import type { MoneyFormat } from '$lib/domain/money';

// Dominio
import { CURRENCY_NAME } from '$lib/domain/money';
import { DEFAULT_COUNTRY } from '$lib/domain/phone';

/**
 * Los países donde se puede abrir una tienda.
 *
 * El catálogo vive en la API (`GET /public/countries`) y llega solo con los
 * países que tienen al menos una pasarela: un país sin forma de cobrar no se
 * ofrece. Del país salen la moneda, el locale y la zona horaria de la tienda.
 */
export const COUNTRY_CODES = ['CO', 'MX', 'PE', 'CL'] as const;

export type CountryCode = (typeof COUNTRY_CODES)[number];

export type PaymentProvider = 'wompi' | 'mercadopago';

export interface SellingCountry {
	code: CountryCode;
	name: string;
	/** Indicativo telefónico, sin `+`. */
	dial: string;
	money: MoneyFormat;
	/** IANA, p. ej. `America/Mexico_City`. */
	timeZone: string;
	providers: PaymentProvider[];
}

/**
 * El país que se le sugiere a quien se registra: el de su IP si se abren
 * tiendas allá, si no Colombia. Es solo una sugerencia: la dueña lo confirma.
 *
 * Sin catálogo (la API no respondió) también es Colombia: no poder mostrar los
 * países no puede ser motivo para no dejar abrir la tienda.
 */
export function suggestCountry(
	countries: readonly SellingCountry[],
	ipCountry: string | null
): string {
	const fromIp = countries.find((country) => country.code === ipCountry?.trim().toUpperCase());

	if (fromIp) return fromIp.code;

	if (countries.length === 0 || countries.some((country) => country.code === DEFAULT_COUNTRY)) {
		return DEFAULT_COUNTRY;
	}

	return countries[0]?.code ?? DEFAULT_COUNTRY;
}

/** La moneda en que vende un país: "En pesos mexicanos (MXN)". */
export function currencyLine(country: SellingCountry): string {
	const { currency } = country.money;

	return `En ${CURRENCY_NAME[currency]} (${currency})`;
}
