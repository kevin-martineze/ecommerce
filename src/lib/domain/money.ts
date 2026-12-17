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

/**
 * Los decimales de cada moneda, los mismos del catálogo de la API (`§ 1` de
 * `plan-multipais.md`). Hacen falta aquí porque un pedido trae solo su
 * `currency`: el resto de su formato sale de esto y del locale de la tienda.
 */
export const CURRENCY_DECIMALS: Record<CurrencyCode, CurrencyDecimals> = {
	COP: 0,
	MXN: 2,
	PEN: 2,
	CLP: 0
};

/**
 * El locale con que se escribe cada moneda en su país. Para un monto que
 * llega solo con su moneda y sin una tienda alrededor (avisos, pago simulado).
 */
export const CURRENCY_LOCALE: Record<CurrencyCode, string> = {
	COP: 'es-CO',
	MXN: 'es-MX',
	PEN: 'es-PE',
	CLP: 'es-CL'
};

/** Cómo se escribe un monto en `currency` fuera de una tienda: "$3,001.40" en MXN. */
export function moneyOf(currency: CurrencyCode): MoneyFormat {
	return {
		currency,
		decimals: CURRENCY_DECIMALS[currency],
		locale: CURRENCY_LOCALE[currency]
	};
}

/**
 * Cómo se escribe un monto en `currency` dentro de una tienda: los decimales
 * de esa moneda y el locale de la tienda. Para un pedido: su moneda es la de la
 * tienda desde el primer pedido, así que coinciden.
 */
export function moneyIn(currency: CurrencyCode, store: MoneyFormat): MoneyFormat {
	return { currency, decimals: CURRENCY_DECIMALS[currency], locale: store.locale };
}

/**
 * El símbolo con que se escribe el precio. Se pone a mano y no con `Intl`:
 * según el runtime, `Intl` escribe «COP 89.900» o «$ 89.900», y un precio
 * tiene que verse igual en el servidor y en el navegador.
 */
export const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
	COP: '$',
	MXN: '$',
	PEN: 'S/',
	CLP: '$'
};

/**
 * La clave del contexto con la moneda de la tienda. La ponen los layouts de la
 * tienda y del panel; los componentes la leen con `useMoney`.
 */
export const MONEY_CONTEXT = Symbol('money');
