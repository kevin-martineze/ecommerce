// Tipos
import type { CurrencyCode, MoneyFormat } from '$lib/domain/money';

// Svelte
import { getContext, setContext } from 'svelte';

// Dominio
import { MONEY_CONTEXT, moneyIn, PLATFORM_MONEY } from '$lib/domain/money';

// Utilidades
import { formatMoney } from '$lib/utils/money';

/**
 * La moneda de la tienda, por contexto.
 *
 * La ponen los layouts de la tienda y del panel con la moneda que manda la
 * API, y la lee cualquier componente que pinte un precio. Así los precios
 * salen en la moneda de la tienda sin pasar un prop por cada componente.
 */
export interface Money {
	/** La moneda, sus decimales y su locale. */
	readonly unit: MoneyFormat;
	/** Un monto en unidad mínima, escrito en la moneda de la tienda: "$89.900". */
	format(value: number): string;
	/** Un monto en otra moneda (la de un pedido), con el locale de la tienda. */
	formatIn(value: number, currency: CurrencyCode): string;
}

type ReadMoney = () => MoneyFormat;

/** Para el layout: se lee con una función para seguir a la tienda si cambia la página. */
export function provideMoney(read: ReadMoney): void {
	setContext(MONEY_CONTEXT, read);
}

/**
 * Para los componentes: se llama al inicializarlos, como todo `getContext`.
 *
 * Fuera de una tienda (sitio comercial, maquetas) no hay contexto, y lo que se
 * pinta son tiendas de ejemplo en pesos colombianos.
 */
export function useMoney(): Money {
	const read = getContext<ReadMoney | undefined>(MONEY_CONTEXT) ?? (() => PLATFORM_MONEY);

	return {
		get unit() {
			return read();
		},
		format: (value) => formatMoney(value, read()),
		formatIn: (value, currency) => formatMoney(value, moneyIn(currency, read()))
	};
}
