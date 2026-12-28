/**
 * Las preguntas de siempre del sitio comercial.
 *
 * Las pinta el acordeón de la portada y las responde Eve en su chat: un solo
 * texto para las dos, así nunca dicen cosas distintas.
 */
export interface FaqItem {
	question: string;
	reply: string;
}

export const MARKETING_FAQ = {
	notClothes: {
		question: '¿Sirve si no vendo ropa?',
		reply:
			'Sí. Cada producto declara cómo se divide: talla y color, molienda y peso, presentación, o nada si no se divide. Globerce empezó con tiendas de ropa y hoy sirve igual para maquillaje, zapatos, café o artesanías.'
	},
	payments: {
		question: '¿Cómo me pagan mis clientes?',
		reply:
			'En línea, con tarjeta, transferencia o billetera: conectas tu cuenta de Wompi desde el panel y la plata llega directo a ti, sin pasar por nosotros. Quien prefiera escribirte por WhatsApp también puede, y el pedido le llega escrito con el total.'
	},
	tech: {
		question: '¿Necesito saber de tecnología?',
		reply:
			'No. Si sabes publicar en Instagram, sabes usar Globerce. Todo se maneja desde el celular.'
	},
	domain: {
		question: '¿Puedo usar mi propio dominio?',
		reply:
			'Tu tienda queda en una dirección propia desde el primer día. Conectar un dominio que ya tengas viene en el plan Pro.'
	},
	stopPaying: {
		question: '¿Qué pasa si dejo de pagar?',
		reply:
			'Te avisamos antes. Tu tienda sigue en línea unos días y, si no se renueva, se pausa: nada se borra y vuelve tal cual al reactivarla.'
	},
	data: {
		question: '¿La información es mía?',
		reply:
			'Sí: tus productos, tus pedidos y tus clientes. Puedes pedir una copia cuando quieras, y los datos de tu tienda no se mezclan con los de ninguna otra.'
	}
} satisfies Record<string, FaqItem>;

export type FaqId = keyof typeof MARKETING_FAQ;

/** En el orden en que se muestran en la portada. */
export const MARKETING_FAQ_LIST: FaqItem[] = Object.values(MARKETING_FAQ);
