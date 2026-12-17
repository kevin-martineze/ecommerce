// Tipos
import type { MoneyFormat } from '$lib/domain/money';

// Dominio
import { CURRENCY_SYMBOL } from '$lib/domain/money';

/**
 * Formato de precios en la moneda de la tienda.
 *
 * Todo monto llega como entero en la unidad mínima de la moneda (pesos en COP
 * y CLP, centavos en MXN y PEN) y se escribe con los decimales y el locale de
 * la tienda: `$89.900` en Colombia, `$1,299.00` en México, `S/ 49.90` en Perú.
 * La moneda la da `useMoney` (contexto de la tienda) o, fuera de una tienda,
 * `PLATFORM_MONEY`.
 */

const numberFormats = new Map<string, Intl.NumberFormat>();

/** `Intl.NumberFormat` es caro de crear: uno por locale y decimales. */
function numberFormat(locale: string, decimals: number): Intl.NumberFormat {
	const key = `${locale}:${decimals}`;
	let format = numberFormats.get(key);

	if (!format) {
		format = new Intl.NumberFormat(locale, {
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals
		});
		numberFormats.set(key, format);
	}

	return format;
}

interface Separators {
	group: string;
	decimal: string;
}

/** Cómo separa el locale los miles y los decimales: `.` y `,` en es-CO, `,` y `.` en es-MX. */
function separatorsOf(locale: string): Separators {
	const parts = numberFormat(locale, 1).formatToParts(1234567.5);

	return {
		group: parts.find((part) => part.type === 'group')?.value ?? '.',
		decimal: parts.find((part) => part.type === 'decimal')?.value ?? ','
	};
}

/** Cuántas unidades mínimas tiene una unidad: 1 en COP, 100 en MXN. */
function scaleOf(money: MoneyFormat): number {
	return 10 ** money.decimals;
}

/**
 * "$89.900", "$1,299.00", "S/ 49.90".
 *
 * El símbolo va pegado si es un signo (`$`) y con espacio si son letras
 * (`S/`), como se escribe en cada país.
 */
export function formatMoney(value: number, money: MoneyFormat): string {
	const minor = Math.round(value);
	const symbol = CURRENCY_SYMBOL[money.currency];
	const gap = /\p{L}/u.test(symbol) ? ' ' : '';
	const sign = minor < 0 ? '-' : '';

	return `${sign}${symbol}${gap}${formatAmount(Math.abs(minor), money)}`;
}

/**
 * Versión corta para etiquetas de gráficas: "$49k", "$1,3 M". La completa va
 * en el tooltip.
 */
export function formatCompactMoney(value: number, money: MoneyFormat): string {
	const units = Math.round(value) / scaleOf(money);
	const symbol = CURRENCY_SYMBOL[money.currency];
	const gap = /\p{L}/u.test(symbol) ? ' ' : '';
	const compact = (scaled: number, decimals: number): string =>
		new Intl.NumberFormat(money.locale, { maximumFractionDigits: decimals }).format(scaled);

	if (Math.abs(units) >= 1_000_000) return `${symbol}${gap}${compact(units / 1_000_000, 1)} M`;
	if (Math.abs(units) >= 1_000) return `${symbol}${gap}${compact(units / 1_000, 0)}k`;

	return formatMoney(value, money);
}

/** Versión sin símbolo, para inputs del panel: "89.900", "1,299.50". */
export function formatAmount(value: number, money: MoneyFormat): string {
	return numberFormat(money.locale, money.decimals).format(Math.round(value) / scaleOf(money));
}

/** Tope de dígitos enteros al escribir: más allá ningún precio es real y `Number` pierde precisión. */
const MAX_AMOUNT_DIGITS = 12;

function digitsOf(value: string): string {
	return value.replace(/\D/g, '');
}

interface TypedParts {
	/** Dígitos de la parte entera, sin tope de largo. */
	whole: string;
	/** Dígitos tras el separador decimal; vacío si no hay separador. */
	fraction: string;
	/** Si se escribió el separador decimal de la moneda. */
	hasDecimal: boolean;
}

/**
 * Parte lo escrito en entero y decimales. Solo cuenta como separador decimal
 * el del locale, y solo si la moneda tiene decimales: en COP "89,9" son dos
 * grupos de dígitos, no 89 con 9 décimas.
 */
function splitTyped(raw: string, money: MoneyFormat): TypedParts {
	const decimal = separatorsOf(money.locale).decimal;
	const at = money.decimals > 0 ? raw.indexOf(decimal) : -1;

	if (at < 0) return { whole: digitsOf(raw), fraction: '', hasDecimal: false };

	return {
		whole: digitsOf(raw.slice(0, at)),
		fraction: digitsOf(raw.slice(at + decimal.length)),
		hasDecimal: true
	};
}

/**
 * Lee un precio escrito por la administradora y lo devuelve en unidad mínima:
 * "89.900" → 89900 en COP; "1,299.5" → 129950 en MXN. `null` si no hay
 * dígitos o si trae más decimales de los que tiene la moneda.
 */
export function parseAmount(raw: string, money: MoneyFormat): number | null {
	const { whole, fraction } = splitTyped(raw, money);

	if (whole === '' && fraction === '') return null;
	if (fraction.length > money.decimals) return null;

	const value =
		Number(whole || '0') * scaleOf(money) + Number(fraction.padEnd(money.decimals, '0'));

	return Number.isFinite(value) ? value : null;
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

/**
 * Si lo escrito tiene forma de monto en esta moneda: "89.900", "$ 89900" y
 * "89 900" en COP; además "1,299.50" en MXN. Lo que no (signo, letra,
 * decimales de más, un decimal en COP) no pasa, así "-5" no se vuelve 5 y
 * "8.9" no se vuelve 89.
 */
export function isTypedAmount(raw: string, money: MoneyFormat): boolean {
	const { group, decimal } = separatorsOf(money.locale);
	const symbol = escapeRegExp(CURRENCY_SYMBOL[money.currency]);
	const whole = `(?:\\d+|\\d{1,3}(?:[${escapeRegExp(group)}\\s]\\d{3})+)`;
	const fraction =
		money.decimals > 0 ? `(?:${escapeRegExp(decimal)}\\d{1,${money.decimals}})?` : '';

	return new RegExp(`^\\s*(?:${symbol})?\\s*${whole}${fraction}\\s*$`, 'u').test(raw);
}

export interface TypedAmount {
	/** Lo que debe quedar escrito en el campo ("89.900", "1,299.5"). */
	text: string;
	/** El valor en unidad mínima, o `null` si el campo quedó vacío. */
	value: number | null;
	/** Dónde dejar el cursor para que no salte al final al reformatear. */
	caret: number;
}

/**
 * Reformatea un precio mientras se escribe: "89900" → "89.900" en COP,
 * "1299.5" → "1,299.5" en MXN. Los decimales se dejan como se escribieron
 * (hasta los que tenga la moneda); el campo los completa al salir.
 *
 * El cursor se ubica contando dígitos, no caracteres: si estaba después del
 * tercer dígito, queda después del tercer dígito aunque se agreguen puntos.
 */
export function typeAmount(raw: string, caret: number, money: MoneyFormat): TypedAmount {
	const parts = splitTyped(raw, money);
	const whole = parts.whole.slice(0, MAX_AMOUNT_DIGITS);
	const fraction = parts.fraction.slice(0, money.decimals);

	if (whole === '' && !parts.hasDecimal) return { text: '', value: null, caret: 0 };

	const { decimal } = separatorsOf(money.locale);
	const wholeValue = Number(whole || '0');
	const wholeText = numberFormat(money.locale, 0).format(wholeValue);
	const text = parts.hasDecimal ? `${wholeText}${decimal}${fraction}` : wholeText;
	const value = wholeValue * scaleOf(money) + Number(fraction.padEnd(money.decimals, '0'));

	// Dónde estaba el cursor: en la parte entera (cuántos dígitos antes) o en
	// los decimales (cuántos decimales antes).
	const before = splitTyped(raw.slice(0, caret), money);

	if (before.hasDecimal) {
		const fractionStart = wholeText.length + decimal.length;

		return {
			text,
			value,
			caret: fractionStart + Math.min(before.fraction.length, fraction.length)
		};
	}

	// Los ceros a la izquierda desaparecen: el cursor no puede pasar del total de dígitos.
	const target = Math.min(before.whole.length, digitsOf(wholeText).length);
	let position = 0;
	let seen = 0;

	while (position < wholeText.length && seen < target) {
		if (/\d/.test(wholeText.charAt(position))) seen += 1;
		position += 1;
	}

	return { text, value, caret: position };
}

export function discountPercent(price: number, compareAt: number | null): number | null {
	if (compareAt === null || compareAt <= price) return null;
	return Math.round(((compareAt - price) / compareAt) * 100);
}
