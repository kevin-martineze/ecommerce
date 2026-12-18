// Librerías
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Estado
import { EveChat } from '$lib/stores/eve-chat.svelte';

describe('EveChat', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('abre siempre en el saludo', () => {
		const chat = new EveChat();
		chat.show();
		chat.start();
		chat.close();
		chat.show();

		expect(chat.open).toBe(true);
		expect(chat.step).toBe('hello');
	});

	it('escribe un momento y luego responde', () => {
		const chat = new EveChat(500);
		chat.ask('¿Cuánto cuesta?');

		expect(chat.messages).toHaveLength(1);
		expect(chat.messages[0].from).toBe('you');
		expect(chat.typing).toBe(true);
		expect(chat.canSend).toBe(false);

		vi.advanceTimersByTime(500);

		expect(chat.typing).toBe(false);
		expect(chat.messages).toHaveLength(2);
		expect(chat.messages[1].from).toBe('eve');
		expect(chat.messages[1].action?.href).toBe('#precios');
	});

	it('limpia lo escrito y no manda preguntas vacías', () => {
		const chat = new EveChat();
		chat.draft = '   ';
		expect(chat.canSend).toBe(false);

		chat.ask(chat.draft);
		expect(chat.messages).toHaveLength(0);

		chat.draft = 'hola';
		chat.ask(chat.draft);
		expect(chat.draft).toBe('');
	});

	it('no acepta otra pregunta mientras responde', () => {
		const chat = new EveChat();
		chat.ask('hola');
		chat.ask('otra');

		expect(chat.messages).toHaveLength(1);
	});

	it('al volver a abrir saluda, pero guarda la conversación', () => {
		const chat = new EveChat(500);
		chat.show();
		chat.start();
		chat.ask('¿Cuánto cuesta?');
		vi.advanceTimersByTime(500);
		chat.close();
		chat.show();

		expect(chat.step).toBe('hello');
		expect(chat.hasConversation).toBe(true);
		expect(chat.messages).toHaveLength(2);
	});

	it('dispose cancela la respuesta pendiente', () => {
		const chat = new EveChat(500);
		chat.ask('hola');
		chat.dispose();
		vi.advanceTimersByTime(1000);

		expect(chat.messages).toHaveLength(1);
		expect(chat.typing).toBe(false);
	});
});
