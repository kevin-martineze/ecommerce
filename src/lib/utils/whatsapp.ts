// Tipos
import type { MoneyFormat } from '$lib/domain/money';
import type { PublicOrderView } from '$lib/domain/orders';

// Utilidades
import { formatMoney } from '$lib/utils/money';

/** Margen de seguridad: wa.me tolera más, pero los enlaces largos se rompen al compartirse. */
const MAX_MESSAGE_LENGTH = 1800;

export interface OrderMessageOptions {
	storeName: string;
	orderUrl: string;
	/** La moneda de la tienda: el mensaje lleva los precios como los ve la clienta. */
	money: MoneyFormat;
}

/** Deja solo dígitos: wa.me no acepta "+", espacios ni guiones. */
export function normalizePhone(phone: string): string {
	return phone.replace(/\D/g, '');
}

function line(item: PublicOrderView['items'][number], money: MoneyFormat): string {
	return `• ${item.qty}x ${item.product_name} — ${item.variant_label} — ${formatMoney(item.line_total, money)}`;
}

export function buildOrderMessage(order: PublicOrderView, options: OrderMessageOptions): string {
	const price = (value: number) => formatMoney(value, options.money);
	const header = [
		`Hola ${options.storeName}, quiero confirmar este pedido.`,
		'',
		`Pedido #${order.number}`,
		''
	];

	const totals = [
		'',
		`Subtotal: ${price(order.subtotal)}`,
		...(order.discount > 0
			? [
					`Descuento${order.coupon_code ? ` (${order.coupon_code})` : ''}: -${price(order.discount)}`
				]
			: []),
		`Envío${order.shipping_zone_name ? ` (${order.shipping_zone_name})` : ''}: ${
			order.shipping_cost > 0 ? price(order.shipping_cost) : 'Gratis'
		}`,
		`Total: ${price(order.total)}`,
		'',
		`Nombre: ${order.customer_name}`,
		`Teléfono: ${order.customer_phone}`,
		...(order.customer_city ? [`Ciudad: ${order.customer_city}`] : []),
		...(order.customer_address ? [`Dirección: ${order.customer_address}`] : []),
		...(order.customer_notes ? [`Notas: ${order.customer_notes}`] : []),
		'',
		`Detalle: ${options.orderUrl}`
	];

	const full = [...header, ...order.items.map((item) => line(item, options.money)), ...totals].join(
		'\n'
	);
	if (full.length <= MAX_MESSAGE_LENGTH) return full;

	// Pedido largo: se resume y el detalle completo queda en el enlace.
	const totalUnits = order.items.reduce((sum, item) => sum + item.qty, 0);
	const summary = [`• ${totalUnits} productos (${order.items.length} referencias)`];

	return [...header, ...summary, ...totals].join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
	return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

/** Mensaje corto para consultar por un producto concreta desde su ficha. */
export function buildProductInquiryUrl(
	phone: string,
	storeName: string,
	productName: string,
	productUrl: string
): string {
	const message = `Hola ${storeName}, tengo una pregunta sobre "${productName}".\n${productUrl}`;
	return buildWhatsAppUrl(phone, message);
}

/** Aviso que la administradora envía cuando vuelve a haber stock. */
export function buildRestockUrl(
	phone: string,
	storeName: string,
	productName: string,
	sizeLabel: string,
	productUrl: string
): string {
	const message = `Hola, te escribimos de ${storeName}. Ya volvió a haber "${productName}" en variación ${sizeLabel}.\n${productUrl}`;
	return buildWhatsAppUrl(phone, message);
}
