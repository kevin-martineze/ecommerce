// Librerías
import { describe, expect, it } from 'vitest';

// Dominio
import { MARKETING_FAQ } from '$lib/config/faq';
import { EVE_SUGGESTIONS, eveReply } from '$lib/domain/eve';

describe('eveReply', () => {
	it('responde los pagos con la pregunta frecuente', () => {
		expect(eveReply('¿Cómo me pagan mis clientes?').text).toBe(MARKETING_FAQ.payments.reply);
	});

	it('no confunde dejar de pagar con los pagos', () => {
		expect(eveReply('¿Qué pasa si dejo de pagar?').text).toBe(MARKETING_FAQ.stopPaying.reply);
	});

	it('ignora tildes y mayúsculas', () => {
		expect(eveReply('CUÁNTO CUESTA').action?.href).toBe('#precios');
		expect(eveReply('necesito saber de tecnologia').text).toBe(MARKETING_FAQ.tech.reply);
	});

	it('lleva a crear la tienda cuando preguntan cómo empezar', () => {
		expect(eveReply('¿Cómo creo mi tienda?').action?.href).toBe('/signup');
	});

	it('no inventa: lo que no reconoce lo manda a escribirnos', () => {
		const reply = eveReply('¿Hacen envíos a Marte?');
		expect(reply.action?.href).toBe('/contact');
	});

	it('tiene respuesta propia para cada sugerencia', () => {
		for (const suggestion of EVE_SUGGESTIONS) {
			expect(eveReply(suggestion).action?.href).not.toBe('/contact');
		}
	});
});
