// Dominio
import { MARKETING_FAQ } from '$lib/config/faq';
import { TRIAL_DAYS } from '$lib/domain/account';

/**
 * Lo que responde Eve, la ayuda del sitio comercial.
 *
 * No es un asistente con IA: reconoce de qué habla la pregunta por palabras
 * clave y contesta con los mismos textos de las preguntas frecuentes. Lo que
 * no reconoce lo manda a escribirnos, en vez de inventar.
 */
export interface EveAction {
	href: string;
	label: string;
}

export interface EveReply {
	text: string;
	action: EveAction | null;
}

const SIGNUP: EveAction = { href: '/signup', label: 'Crear mi tienda gratis' };
const PRICING: EveAction = { href: '#precios', label: 'Ver precios' };
const CONTACT: EveAction = { href: '/contact', label: 'Escríbenos' };

interface Topic {
	/** Trozos de palabra ya sin tildes y en minúscula. */
	keywords: string[];
	reply: EveReply;
}

/**
 * En orden: si dos temas empatan gana el primero. Por eso «dejo de pagar» va
 * antes que los pagos.
 */
const TOPICS: Topic[] = [
	{
		keywords: ['dejo de pagar', 'deje de pagar', 'no pago', 'cancel', 'renov', 'pausa', 'vence'],
		reply: { text: MARKETING_FAQ.stopPaying.reply, action: null }
	},
	{
		keywords: ['precio', 'cuesta', 'cuanto', 'vale', 'plan', 'costo', 'mensual', 'comision'],
		reply: {
			text: `Todos los planes empiezan con ${TRIAL_DAYS} días gratis. Después pagas una mensualidad fija y no cobramos comisión por venta.`,
			action: PRICING
		}
	},
	{
		keywords: ['pag', 'wompi', 'tarjeta', 'transferencia', 'nequi', 'billetera', 'plata', 'cobr'],
		reply: { text: MARKETING_FAQ.payments.reply, action: null }
	},
	{
		keywords: ['ropa', 'cafe', 'libro', 'cosmetic', 'artesan', 'vendo', 'producto', 'joya'],
		reply: { text: MARKETING_FAQ.notClothes.reply, action: SIGNUP }
	},
	{
		keywords: ['tecnolog', 'dificil', 'facil', 'complicad', 'celular', 'saber', 'aprend'],
		reply: { text: MARKETING_FAQ.tech.reply, action: SIGNUP }
	},
	{
		keywords: ['dominio', 'direccion', 'url', '.com'],
		reply: { text: MARKETING_FAQ.domain.reply, action: PRICING }
	},
	{
		keywords: ['informacion', 'datos', 'privacidad', 'copia'],
		reply: { text: MARKETING_FAQ.data.reply, action: null }
	},
	{
		keywords: ['crear', 'creo', 'empez', 'empiez', 'registr', 'abrir', 'montar', 'comenz'],
		reply: {
			text: `Te registras con tu correo, subes tus fotos y pones tus precios. Tienes ${TRIAL_DAYS} días gratis para probarla.`,
			action: SIGNUP
		}
	},
	{
		keywords: ['hola', 'buenas', 'buenos dias', 'hey'],
		reply: {
			text: '¡Hola! Pregúntame por los precios, los pagos o cómo montar tu tienda.',
			action: null
		}
	}
];

const FALLBACK: EveReply = {
	text: 'Esa todavía no me la sé. Escríbenos y te respondemos.',
	action: CONTACT
};

/** Las preguntas que Eve ofrece antes de que escribas nada. */
export const EVE_SUGGESTIONS = [
	'¿Cuánto cuesta?',
	'¿Cómo me pagan?',
	'¿Sirve para café?',
	'¿Cómo empiezo?'
];

/** Minúsculas y sin tildes, para comparar sin importar cómo se escribió. */
function normalize(text: string): string {
	return text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '');
}

export function eveReply(question: string): EveReply {
	const text = normalize(question);
	let best: Topic | null = null;
	let bestHits = 0;
	for (const topic of TOPICS) {
		const hits = topic.keywords.filter((keyword) => text.includes(keyword)).length;
		if (hits > bestHits) {
			best = topic;
			bestHits = hits;
		}
	}
	return best ? best.reply : FALLBACK;
}
