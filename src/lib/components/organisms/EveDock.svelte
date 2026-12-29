<!--
@component
Eve, la etiqueta de precio con cara que acompaña el sitio comercial. Vive fija
abajo a la derecha y al tocarla se abre, desde el mismo botón, una tarjeta de
vidrio en dos pasos:

1. Saludo: Eve sale del botón, flota en el centro y se presenta.
2. Chat: al tocar «Empecemos» el saludo se desenfoca, las luces estallan y se
   reacomodan, Eve vuela a la esquina como avatar y entran, una a una, las
   preguntas sugeridas y el campo para escribir. Eve responde con las
   preguntas frecuentes del sitio (`eveReply`).

Fija y fuera de `SmoothScroll`: el contenido se mueve con transformaciones y
algo fijo dentro de él se movería con la página. Por eso la pone el template,
como hermana del layout. Con movimiento reducido no hay vuelos ni luces que se
muevan: todo cambia sin animación y Eve solo parpadea.
-->
<script lang="ts">
	// Tipos
	import type { TransitionConfig } from 'svelte/transition';

	// Svelte
	import { tick } from 'svelte';
	import { quintOut } from 'svelte/easing';
	import { blur } from 'svelte/transition';

	// Iconos
	import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
	import XIcon from '@lucide/svelte/icons/x';

	// Componentes
	import EveFigure from '$lib/components/molecules/EveFigure.svelte';

	// Estado
	import { EveChat } from '$lib/stores/eve-chat.svelte';

	// Dominio
	import { EVE_SUGGESTIONS } from '$lib/domain/eve';

	const chat = new EveChat();

	let look = $state({ x: 0, y: 0 });
	let reducedMotion = $state(false);

	let fab = $state<HTMLButtonElement>();
	let helloHeading = $state<HTMLHeadingElement>();
	let input = $state<HTMLInputElement>();
	let thread = $state<HTMLDivElement>();
	let dockEve = $state<EveFigure>();

	/** Con movimiento reducido, las transiciones de Svelte duran cero. */
	const motion = (ms: number) => (reducedMotion ? 0 : ms);

	/**
	 * La tarjeta crece desde el botón: un recorte del tamaño del botón, pegado a
	 * la esquina de abajo a la derecha, que se abre hasta ocuparla entera. Al
	 * cerrar hace lo mismo al revés.
	 */
	function morph(node: HTMLElement, { from }: { from: number }): TransitionConfig {
		const width = node.offsetWidth;
		const height = node.offsetHeight;
		return {
			duration: motion(620),
			easing: quintOut,
			css: (t) => {
				const rest = 1 - t;
				return `clip-path: inset(${rest * (height - from)}px 0 0 ${rest * (width - from)}px round ${32 + 40 * t}px);`;
			}
		};
	}

	async function openPanel() {
		chat.show();
		dockEve?.poke();
		await tick();
		helloHeading?.focus();
	}

	async function startChat() {
		chat.start();
		await tick();
		input?.focus();
	}

	function closePanel(refocus: boolean) {
		chat.close();
		if (refocus) fab?.focus();
	}

	function toggle() {
		if (chat.open) closePanel(false);
		else void openPanel();
	}

	function send(event: SubmitEvent) {
		event.preventDefault();
		chat.ask(chat.draft);
	}

	/** Un enlace a una sección de la portada cierra la tarjeta para dejarla ver. */
	function follow(href: string) {
		if (href.startsWith('#')) chat.close();
	}

	// Los ojos siguen el puntero (no en pantallas táctiles), Esc cierra y se
	// respeta «reducir movimiento» aunque cambie con la página abierta.
	$effect(() => {
		const query = matchMedia('(prefers-reduced-motion: reduce)');
		const syncMotion = () => (reducedMotion = query.matches);
		syncMotion();

		const onMove = (event: PointerEvent) => {
			if (event.pointerType === 'touch' || !fab) return;
			const box = fab.getBoundingClientRect();
			const dx = event.clientX - (box.left + box.width / 2);
			const dy = event.clientY - (box.top + box.height / 2);
			const distance = Math.hypot(dx, dy) || 1;
			const reach = Math.min(distance / 300, 1) * 6;
			look = { x: (dx / distance) * reach, y: (dy / distance) * reach };
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && chat.open) closePanel(true);
		};

		query.addEventListener('change', syncMotion);
		addEventListener('pointermove', onMove);
		addEventListener('keydown', onKey);
		return () => {
			query.removeEventListener('change', syncMotion);
			removeEventListener('pointermove', onMove);
			removeEventListener('keydown', onKey);
			chat.dispose();
		};
	});

	// Cada mensaje nuevo (y los puntos de «escribiendo») baja la conversación.
	$effect(() => {
		const pending = chat.messages.length + (chat.typing ? 1 : 0);
		if (pending > 0 && thread) {
			thread.scrollTo({ top: thread.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' });
		}
	});
</script>

<!-- `marketing`: la fuente y los tokens del sitio comercial, que Eve no hereda por
     vivir fuera del layout. -->
<div class="eve-dock marketing">
	<button
		class="eve-fab"
		type="button"
		aria-label={chat.open ? 'Cerrar a Eve' : 'Abrir a Eve, tu ayuda para crear la tienda'}
		aria-expanded={chat.open}
		bind:this={fab}
		onclick={toggle}
	>
		<span class="fab-figure">
			<EveFigure motion="hang" {look} bind:this={dockEve} />
		</span>
	</button>

	{#if chat.open}
		<div
			class="eve-panel"
			data-step={chat.step}
			role="dialog"
			aria-label="Eve, tu ayuda en Globerce"
			transition:morph={{ from: fab?.offsetWidth ?? 92 }}
		>
			<div class="lights" aria-hidden="true">
				<span class="light light-teal"><span></span></span>
				<span class="light light-pine"><span></span></span>
				<span class="light light-mint"><span></span></span>
			</div>

			<div class="avatar">
				<EveFigure motion="float" {look} />
			</div>

			<button class="eve-close" type="button" aria-label="Cerrar" onclick={() => closePanel(true)}>
				<XIcon size={18} aria-hidden="true" />
			</button>

			<div class="hello" inert={chat.step !== 'hello'}>
				<h2 tabindex="-1" bind:this={helloHeading}>Hola, soy Eve</h2>
				<p>Te ayudo a montar tu tienda en línea.</p>
				<button class="eve-cta" type="button" onclick={startChat}>
					{chat.hasConversation ? 'Seguir hablando' : 'Empecemos'}
				</button>
			</div>

			<div class="chat" inert={chat.step !== 'chat'}>
				<p class="who"><strong>Eve</strong><span>Tu ayuda en Globerce</span></p>

				<div class="thread" role="log" aria-live="polite" bind:this={thread}>
					{#if chat.messages.length === 0}
						<div class="intro" out:blur={{ duration: motion(240), amount: 8 }}>
							<h2>¿En qué te ayudo hoy?</h2>
							<ul class="chips">
								{#each EVE_SUGGESTIONS as suggestion, index (suggestion)}
									<li style:--i={index + 2}>
										<button class="chip" type="button" onclick={() => chat.ask(suggestion)}>
											{suggestion}
										</button>
									</li>
								{/each}
							</ul>
						</div>
					{/if}

					{#each chat.messages as message (message.id)}
						<div class="msg" data-from={message.from}>
							<p>{message.text}</p>
							{#if message.action}
								{@const action = message.action}
								<a class="msg-action" href={action.href} onclick={() => follow(action.href)}>
									{action.label}
								</a>
							{/if}
						</div>
					{/each}

					{#if chat.typing}
						<div class="msg typing" data-from="eve">
							<span class="sr-only">Eve está escribiendo</span>
							<i></i><i></i><i></i>
						</div>
					{/if}
				</div>

				<form class="composer" onsubmit={send}>
					<label class="sr-only" for="eve-input">Escríbele a Eve</label>
					<input
						id="eve-input"
						bind:this={input}
						bind:value={chat.draft}
						placeholder="Pregúntale a Eve…"
						autocomplete="off"
						maxlength="200"
					/>
					<button class="send" type="submit" disabled={!chat.canSend} aria-label="Enviar">
						<ArrowUpIcon size={18} aria-hidden="true" />
					</button>
				</form>
			</div>
		</div>
	{/if}
</div>

<style>
	/* La paleta de Eve son los verdes de Globerce: vidrio Botella casi negro
	   con luz Teal Globin y Teal Claro. Son fijos y viven aquí porque la
	   tarjeta es oscura en los dos temas y los tokens del sitio cambian. */
	.eve-dock {
		--eve-glass: #0a1716;
		--eve-teal: #1e6f6b; /* Teal Globin */
		--eve-pine: #174740;
		--eve-jade: #22716a;
		--eve-mint: #2a7b73;
		--eve-glow: #48a79c; /* Teal Claro */
		--eve-ink: #0f3a35; /* Botella */
		--eve-focus: #a3d9c9;
		--eve-ease: cubic-bezier(0.65, 0, 0.2, 1);
		--eve-spring: cubic-bezier(0.2, 0.9, 0.3, 1.2);

		/* `.marketing` pinta el fondo de la página; aquí no debe pintar nada. */
		background: none;

		position: fixed;
		right: max(24px, env(safe-area-inset-right));
		bottom: max(24px, env(safe-area-inset-bottom));
		z-index: 30;
	}

	/* Botón flotante ------------------------------------------------------- */

	.eve-fab {
		position: relative;
		display: block;
		width: 92px;
		height: 92px;
		padding: 0;
		border: 0;
		border-radius: 32px;
		cursor: pointer;
		overflow: hidden;
		isolation: isolate;
		background: var(--eve-glass);
		box-shadow:
			inset 0 0 0 1.5px rgb(255 255 255 / 12%),
			0 16px 32px -8px rgb(6 26 23 / 45%),
			0 18px 40px -12px color-mix(in srgb, var(--eve-glow) 55%, transparent);
		animation: eve-arrive 0.5s var(--eve-spring) 0.8s backwards;
		transition:
			scale 0.18s var(--eve-spring),
			box-shadow 0.18s ease;
		-webkit-tap-highlight-color: transparent;
	}

	/* Al presionar se hunde y Eve se aplasta un poco; al soltar rebota. */
	.eve-fab:hover {
		scale: 1.04;
	}

	.eve-fab:active {
		scale: 0.9;
		box-shadow:
			inset 0 0 0 1.5px rgb(255 255 255 / 20%),
			0 8px 16px -6px rgb(6 26 23 / 45%),
			0 10px 30px -8px color-mix(in srgb, var(--eve-glow) 80%, transparent);
	}

	/* Con la tarjeta abierta, el botón se esconde debajo: su esquina asomaría
	   por la curva de la tarjeta. Vuelve cuando ella termina de encogerse. */
	.eve-fab[aria-expanded='true'] {
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.1s ease 0.15s;
	}

	.eve-fab[aria-expanded='false'] {
		transition:
			scale 0.18s var(--eve-spring),
			box-shadow 0.18s ease,
			opacity 0.15s ease 0.5s;
	}

	.eve-fab:active .fab-figure {
		scale: 1.08 0.86;
	}

	.eve-fab::before {
		content: '';
		position: absolute;
		inset: -40%;
		z-index: -1;
		background:
			radial-gradient(35% 35% at 30% 30%, var(--eve-teal), transparent 70%),
			radial-gradient(30% 30% at 70% 75%, var(--eve-mint), transparent 70%),
			radial-gradient(25% 25% at 75% 30%, var(--eve-pine), transparent 70%);
		animation: eve-spin 14s linear infinite;
	}

	.eve-fab::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(rgb(255 255 255 / 14%), rgb(255 255 255 / 0%) 45%);
	}

	.fab-figure {
		position: absolute;
		left: 50%;
		top: -6px;
		width: 60px;
		translate: -50% 0;
		transform-origin: 50% 100%;
		transition: scale 0.18s var(--eve-spring);
	}

	.eve-fab:focus-visible,
	.eve-close:focus-visible,
	.eve-cta:focus-visible,
	.chip:focus-visible,
	.msg-action:focus-visible,
	.send:focus-visible {
		outline: 3px solid var(--eve-focus);
		outline-offset: 3px;
	}

	/* Tarjeta: encima del botón, con su esquina sobre la de él. ----------- */

	/* Casi negra, con relieve: el borde de arriba recoge luz y los costados se
	   hunden, como una pieza inflada. El color lo ponen solo las luces. */
	.eve-panel {
		position: absolute;
		right: 0;
		bottom: 0;
		z-index: 1;
		box-sizing: border-box;
		width: min(360px, calc(100vw - 32px));
		height: min(440px, calc(100dvh - 48px));
		border-radius: 72px;
		/* `clip` y no `hidden`: al enfocar el campo, el navegador desplazaría
		   la tarjeta por dentro y escondería el encabezado. */
		overflow: hidden;
		overflow: clip;
		isolation: isolate;
		color: #fff;
		background: var(--eve-glass);
		box-shadow:
			0 26px 50px -22px rgb(6 26 23 / 55%),
			0 34px 70px -26px color-mix(in srgb, var(--eve-glow) 75%, transparent);
	}

	/* El relieve va encima de las luces: una sombra interior del propio panel
	   quedaría debajo de ellas. */
	.eve-panel::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		pointer-events: none;
		box-shadow:
			inset 0 2px 0 rgb(255 255 255 / 18%),
			inset 0 22px 30px -14px rgb(255 255 255 / 24%),
			inset 0 0 26px rgb(255 255 255 / 7%),
			inset 0 -26px 40px -18px rgb(0 0 0 / 70%);
	}

	/* Luces ---------------------------------------------------------------
	   Cada una se ubica por su centro (left/top) y su tamaño. En el saludo
	   arropan a Eve; al empezar el chat giran por el borde, dejan el centro
	   oscuro y se asientan abajo, detrás de las preguntas. */
	.lights {
		position: absolute;
		inset: 0;
		z-index: -3;
	}

	.light {
		position: absolute;
		translate: -50% -50%;
		border-radius: 50%;
		filter: blur(44px);
	}

	.light > span {
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: inherit;
	}

	.light-teal {
		left: 58%;
		top: 32%;
		width: 88%;
		height: 46%;
		background: var(--eve-teal);
	}

	.light-pine {
		left: 80%;
		top: 50%;
		width: 50%;
		height: 38%;
		background: var(--eve-pine);
		opacity: 0.8;
	}

	.light-mint {
		left: 24%;
		top: 60%;
		width: 86%;
		height: 42%;
		background: var(--eve-jade);
	}

	.light-teal > span {
		animation: eve-drift-a 9s ease-in-out infinite alternate;
	}

	.light-pine > span {
		animation: eve-drift-b 7s ease-in-out infinite alternate;
	}

	.light-mint > span {
		animation: eve-drift-c 11s ease-in-out infinite alternate;
	}

	/* Donde quedan en el chat (y donde aparecen sin animación). */
	[data-step='chat'] .light-teal {
		left: 30%;
		top: 74%;
		width: 115%;
		height: 32%;
		animation: eve-orbit-teal 1s var(--eve-ease) both;
	}

	[data-step='chat'] .light-pine {
		left: 78%;
		top: 80%;
		width: 70%;
		height: 30%;
		opacity: 0.9;
		animation: eve-orbit-pine 1s var(--eve-ease) both;
	}

	[data-step='chat'] .light-mint {
		left: 55%;
		top: 102%;
		width: 100%;
		height: 36%;
		background: var(--eve-mint);
		animation: eve-orbit-mint 1s var(--eve-ease) both;
	}

	/* Mientras giran, brillan más. */
	[data-step='chat'] .lights {
		animation: eve-flare 1s ease-out;
	}

	/* Eve ---------------------------------------------------------------
	   En el saludo flota arriba al centro. Al empezar el chat se queda quieta
	   mientras las luces giran y luego vuela, encogiéndose, a la esquina. */
	.avatar {
		position: absolute;
		left: calc(50% - 42px);
		top: 52px;
		width: 84px;
		animation: eve-pop-out 0.75s var(--eve-spring) 0.08s backwards;
		transition:
			left 0.5s var(--eve-ease),
			top 0.5s var(--eve-ease),
			width 0.5s var(--eve-ease);
	}

	[data-step='chat'] .avatar {
		left: 30px;
		top: 26px;
		width: 30px;
		transition-delay: 0.18s;
	}

	.hello,
	.chat {
		position: absolute;
		inset: 0;
		box-sizing: border-box;
		padding: 28px 30px 30px;
	}

	.hello {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		padding-bottom: 58px;
		text-align: center;
	}

	/* Entrada del saludo: cada pieza llega desenfocada y se aclara. */
	.hello > * {
		animation: eve-focus-in 0.6s var(--eve-ease) backwards;
		transition:
			opacity 0.22s ease,
			filter 0.22s ease;
	}

	.hello > :nth-child(1) {
		animation-delay: 0.22s;
	}

	.hello > :nth-child(2) {
		animation-delay: 0.3s;
	}

	.hello > :nth-child(3) {
		animation-delay: 0.38s;
	}

	/* Salida del saludo: el texto se desenfoca en su sitio; el botón se queda
	   un instante como vidrio y luego se va. */
	[data-step='chat'] .hello > * {
		opacity: 0;
		filter: blur(12px);
	}

	[data-step='chat'] .hello > .eve-cta {
		transition-delay: 0.1s;
	}

	.eve-panel h2 {
		margin: 0;
		font-family: var(--font-title);
		font-weight: 500;
		letter-spacing: -0.025em;
		line-height: 1.12;
		outline: none;
	}

	.hello h2 {
		font-size: 1.875rem;
	}

	.hello p {
		margin: 8px 0 26px;
		font-size: 1rem;
		color: rgb(255 255 255 / 85%);
	}

	/* El botón claro: al presionarlo se vuelve vidrio, y así se queda mientras
	   la tarjeta cambia. */
	.eve-cta {
		padding: 15px 30px;
		border: 0;
		border-radius: 999px;
		background: linear-gradient(#fff, #d0dcd8);
		color: var(--eve-ink);
		font: inherit;
		font-weight: 500;
		font-size: 1rem;
		cursor: pointer;
		box-shadow:
			0 10px 22px rgb(0 0 0 / 35%),
			inset 0 2px 2px rgb(255 255 255 / 90%);
		transition:
			scale 0.18s var(--eve-spring),
			background 0.15s ease,
			color 0.15s ease,
			box-shadow 0.15s ease,
			opacity 0.22s ease,
			filter 0.22s ease;
	}

	.eve-cta:active,
	[data-step='chat'] .eve-cta {
		scale: 0.96;
		background: rgb(255 255 255 / 20%);
		color: #fff;
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 35%);
	}

	/* Chat ---------------------------------------------------------------- */

	.chat {
		display: flex;
		flex-direction: column;
		pointer-events: none;
	}

	[data-step='chat'] .chat {
		pointer-events: auto;
	}

	/* Piezas del chat: llegan desenfocadas cuando Eve ya está en su esquina.
	   Primero la pregunta, luego el nombre, las sugerencias y el campo. Los
	   mensajes de una conversación anterior también se esconden en el saludo
	   y vuelven con el resto. */
	.who,
	.intro h2,
	.chips > li,
	.thread > .msg,
	.composer {
		opacity: 0;
		filter: blur(10px);
		translate: 0 8px;
		transition:
			opacity 0.4s ease,
			filter 0.4s ease,
			translate 0.5s var(--eve-ease);
	}

	.composer {
		translate: 0 18px;
	}

	[data-step='chat'] :is(.who, .intro h2, .chips > li, .thread > .msg, .composer) {
		opacity: 1;
		filter: blur(0);
		translate: 0 0;
	}

	[data-step='chat'] .intro h2 {
		transition-delay: 0.44s;
	}

	[data-step='chat'] .who {
		transition-delay: 0.52s;
	}

	[data-step='chat'] .chips > li {
		transition-delay: calc(0.5s + var(--i, 0) * 0.06s);
	}

	[data-step='chat'] .thread > .msg {
		transition-delay: 0.48s;
	}

	[data-step='chat'] .composer {
		transition-delay: 0.74s;
	}

	.who {
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 42px;
		margin: 0 44px 0 42px;
		font-size: 0.9375rem;
		line-height: 1.25;
	}

	.who strong {
		font-weight: 500;
	}

	.who span {
		color: rgb(255 255 255 / 55%);
		font-size: 0.8125rem;
	}

	.thread {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 10px;
		min-height: 0;
		margin: 10px -6px 14px;
		padding: 0 6px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}

	/* Lo primero de la conversación se apoya abajo, cerca del campo. */
	.thread > :first-child {
		margin-top: auto;
	}

	.intro h2 {
		max-width: 11ch;
		font-size: 1.75rem;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
	}

	.chip {
		padding: 8px 13px;
		border: 0;
		border-radius: 999px;
		color: rgb(255 255 255 / 92%);
		font: inherit;
		font-size: 0.875rem;
		text-align: left;
		cursor: pointer;
		background: rgb(255 255 255 / 6%);
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 28%);
		backdrop-filter: blur(8px);
		transition:
			background 0.2s ease,
			scale 0.18s var(--eve-spring);
	}

	.chip:hover {
		background: rgb(255 255 255 / 14%);
	}

	.chip:active {
		scale: 0.95;
	}

	.msg {
		max-width: 86%;
		padding: 10px 14px;
		font-size: 0.9375rem;
		line-height: 1.4;
		animation: eve-focus-in 0.45s var(--eve-ease) backwards;
	}

	.msg p {
		margin: 0;
	}

	.msg[data-from='you'] {
		align-self: flex-end;
		border-radius: 18px 18px 4px 18px;
		background: linear-gradient(#fff, #dfe8e5);
		color: var(--eve-ink);
	}

	.msg[data-from='eve'] {
		align-self: flex-start;
		border-radius: 18px 18px 18px 4px;
		background: rgb(255 255 255 / 9%);
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 18%);
		backdrop-filter: blur(8px);
	}

	.msg-action {
		display: inline-block;
		margin-top: 10px;
		padding: 7px 14px;
		border-radius: 999px;
		background: linear-gradient(#fff, #d0dcd8);
		color: var(--eve-ink);
		font-size: 0.875rem;
		font-weight: 500;
		text-decoration: none;
	}

	.typing {
		display: flex;
		gap: 5px;
		padding: 14px 16px;
	}

	.typing i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: rgb(255 255 255 / 85%);
		animation: eve-dot 1s ease-in-out infinite;
	}

	.typing i:nth-of-type(2) {
		animation-delay: 0.15s;
	}

	.typing i:nth-of-type(3) {
		animation-delay: 0.3s;
	}

	.composer {
		display: flex;
		gap: 10px;
		align-items: center;
	}

	/* Vidrio claro sobre la luz teal de abajo. */
	.composer input {
		flex: 1;
		min-width: 0;
		height: 52px;
		padding: 0 20px;
		border: 0;
		border-radius: 999px;
		color: #fff;
		font: inherit;
		font-size: 1rem;
		background: linear-gradient(rgb(255 255 255 / 12%), rgb(255 255 255 / 4%));
		box-shadow:
			inset 0 0 0 1px rgb(255 255 255 / 32%),
			inset 0 1px 1px rgb(255 255 255 / 30%);
		backdrop-filter: blur(10px);
		outline: none;
		transition: box-shadow 0.2s ease;
	}

	.composer input::placeholder {
		color: rgb(255 255 255 / 95%);
	}

	.composer input:focus-visible {
		box-shadow: inset 0 0 0 2px var(--eve-focus);
	}

	.send {
		display: grid;
		flex: none;
		place-items: center;
		width: 52px;
		height: 52px;
		border: 0;
		border-radius: 50%;
		background: linear-gradient(#fff, #d0dcd8);
		color: var(--eve-ink);
		cursor: pointer;
		box-shadow:
			0 10px 20px rgb(0 0 0 / 35%),
			inset 0 2px 2px rgb(255 255 255 / 90%);
		transition:
			scale 0.18s var(--eve-spring),
			opacity 0.2s ease;
	}

	.send:active {
		scale: 0.9;
	}

	.send:disabled {
		opacity: 0.55;
		cursor: default;
	}

	.eve-close {
		position: absolute;
		top: 26px;
		right: 26px;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border: 0;
		border-radius: 50%;
		background: rgb(255 255 255 / 9%);
		color: rgb(255 255 255 / 85%);
		cursor: pointer;
		transition: scale 0.18s var(--eve-spring);
	}

	.eve-close:active {
		scale: 0.88;
	}

	/* Animaciones -------------------------------------------------------- */

	/* Solo `from` y relleno `backwards`: al terminar no retiene la opacidad,
	   que debe poder esconder el botón con la tarjeta abierta. */
	@keyframes eve-arrive {
		from {
			opacity: 0;
			transform: translateY(24px) scale(0.8);
		}
	}

	/* Desde donde está el botón (abajo a la derecha) hasta su sitio. */
	@keyframes eve-pop-out {
		from {
			translate: 120px 300px;
			scale: 0.45;
		}
	}

	@keyframes eve-focus-in {
		from {
			opacity: 0;
			filter: blur(10px);
			translate: 0 10px;
		}
	}

	/* El recorrido de cada luz al empezar el chat: del saludo, por el borde,
	   hasta abajo. El claro sube por la izquierda y baja por la derecha; el
	   teal baja por la derecha y cruza por abajo. */
	@keyframes eve-orbit-mint {
		0% {
			left: 24%;
			top: 60%;
			width: 86%;
			height: 42%;
			background: var(--eve-jade);
		}
		22% {
			left: 10%;
			top: 14%;
			width: 62%;
			height: 40%;
			background: var(--eve-jade);
		}
		45% {
			left: 90%;
			top: 22%;
			width: 56%;
			height: 40%;
			background: var(--eve-jade);
		}
		70% {
			left: 84%;
			top: 84%;
			width: 70%;
			height: 38%;
		}
	}

	@keyframes eve-orbit-teal {
		0% {
			left: 58%;
			top: 32%;
			width: 88%;
			height: 46%;
		}
		22% {
			left: 94%;
			top: 50%;
			width: 56%;
			height: 50%;
		}
		45% {
			left: 78%;
			top: 94%;
			width: 64%;
			height: 40%;
		}
		70% {
			left: 40%;
			top: 86%;
			width: 105%;
			height: 38%;
		}
	}

	@keyframes eve-orbit-pine {
		0% {
			left: 80%;
			top: 50%;
			width: 50%;
			height: 38%;
		}
		22% {
			left: 6%;
			top: 72%;
			width: 44%;
			height: 36%;
		}
		45% {
			left: 22%;
			top: 96%;
			width: 54%;
			height: 34%;
		}
	}

	@keyframes eve-flare {
		30%,
		55% {
			filter: brightness(1.15) saturate(1.15);
		}
	}

	@keyframes eve-dot {
		0%,
		60%,
		100% {
			translate: 0 0;
			opacity: 0.5;
		}
		30% {
			translate: 0 -5px;
			opacity: 1;
		}
	}

	@keyframes eve-spin {
		to {
			rotate: 360deg;
		}
	}

	@keyframes eve-drift-a {
		to {
			translate: 12% 8%;
		}
	}

	@keyframes eve-drift-b {
		to {
			translate: -20% 14%;
		}
	}

	@keyframes eve-drift-c {
		to {
			translate: -10% -12%;
		}
	}

	@media (max-width: 480px) {
		.eve-dock {
			right: max(16px, env(safe-area-inset-right));
			bottom: max(16px, env(safe-area-inset-bottom));
		}

		.eve-fab {
			width: 76px;
			height: 76px;
			border-radius: 26px;
		}

		.fab-figure {
			width: 50px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.eve-fab,
		.eve-fab::before,
		.light,
		.light > span,
		.lights,
		.avatar,
		.hello > *,
		.msg,
		.typing i {
			animation: none !important;
		}

		.eve-fab,
		.fab-figure,
		.avatar,
		.hello > *,
		.eve-cta,
		.who,
		.intro h2,
		.chips > li,
		.thread > .msg,
		.composer {
			transition-duration: 0.01s !important;
			transition-delay: 0s !important;
		}
	}
</style>
