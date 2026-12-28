// Tipos
import type { EveAction } from '$lib/domain/eve';

// Dominio
import { eveReply } from '$lib/domain/eve';

export interface EveMessage {
	id: number;
	from: 'you' | 'eve';
	text: string;
	action: EveAction | null;
}

/**
 * La tarjeta de Eve: abierta o no, en qué paso va (saludo o chat), la
 * conversación y lo que se está escribiendo. La vista solo pinta y llama.
 *
 * Eve «escribe» un momento antes de responder: una respuesta instantánea se
 * lee como un error, y los puntos dicen que la pregunta llegó.
 */
export class EveChat {
	open = $state(false);
	step = $state<'hello' | 'chat'>('hello');
	messages = $state<EveMessage[]>([]);
	draft = $state('');
	typing = $state(false);

	canSend = $derived(this.draft.trim().length > 0 && !this.typing);
	/** Al volver a abrir con una conversación, el saludo ofrece seguirla. */
	hasConversation = $derived(this.messages.length > 0);

	readonly #replyDelayMs: number;
	#nextId = 1;
	#timer: ReturnType<typeof setTimeout> | null = null;

	constructor(replyDelayMs = 900) {
		this.#replyDelayMs = replyDelayMs;
	}

	/** Abre en el saludo; la conversación de antes sigue ahí al volver al chat. */
	show() {
		this.step = 'hello';
		this.open = true;
	}

	start() {
		this.step = 'chat';
	}

	close() {
		this.open = false;
	}

	ask(question: string) {
		const text = question.trim();
		if (!text || this.typing) return;

		this.#push('you', text, null);
		this.draft = '';
		this.typing = true;

		this.#timer = setTimeout(() => {
			const reply = eveReply(text);
			this.#push('eve', reply.text, reply.action);
			this.typing = false;
			this.#timer = null;
		}, this.#replyDelayMs);
	}

	/** Al desmontar: una respuesta pendiente no debe llegar a una vista que ya no existe. */
	dispose() {
		if (this.#timer) clearTimeout(this.#timer);
		this.#timer = null;
		this.typing = false;
	}

	#push(from: EveMessage['from'], text: string, action: EveAction | null) {
		this.messages.push({ id: this.#nextId++, from, text, action });
	}
}
