/**
 * Las monedas en que venden las tiendas.
 *
 * Cada tienda vende en UNA moneda, la de su país, y todo monto que viaja con
 * la API es un entero en la unidad mínima de esa moneda: pesos en COP y CLP,
 * centavos en MXN y PEN. Cuántos decimales tiene cada una y con qué locale se
 * escribe lo dice la API (`GET /public/countries`, y cada tienda trae los
 * suyos); aquí solo vive lo que la API no manda: el nombre para decirlo en una
 * frase.
 */
export const CURRENCY_CODES = ['COP', 'MXN', 'PEN', 'CLP'] as const;

export type CurrencyCode = (typeof CURRENCY_CODES)[number];

/** Decimales de la unidad mínima. COP queda en 0 aunque ISO 4217 le dé 2: nadie cobra centavos de peso. */
export type CurrencyDecimals = 0 | 2;

/** Cómo se escribe el dinero de una tienda. */
export interface MoneyFormat {
	currency: CurrencyCode;
	decimals: CurrencyDecimals;
	/** BCP 47, p. ej. `es-MX`: decide los separadores de miles y de decimales. */
	locale: string;
}

/**
 * El dinero de Globerce: el plan se cobra en pesos colombianos.
 *
 * Es también lo que se muestra fuera de una tienda (sitio comercial, maquetas,
 * consola de la plataforma). Lo de una tienda sale de la tienda, nunca de aquí.
 */
export const PLATFORM_MONEY: MoneyFormat = { currency: 'COP', decimals: 0, locale: 'es-CO' };

/** El nombre de la moneda en plural, para decirlo en una frase. */
export const CURRENCY_NAME: Record<CurrencyCode, string> = {
	COP: 'pesos colombianos',
	MXN: 'pesos mexicanos',
	PEN: 'soles',
	CLP: 'pesos chilenos'
};

export function isCurrencyCode(value: string): value is CurrencyCode {
	return CURRENCY_CODES.some((code) => code === value);
}
