<!--
@component
Eve, la etiqueta de precio con cara. Solo el dibujo y su vida propia:
parpadea, mira a los lados de vez en cuando y, según `motion`, cuelga de su
cordel y se mece (`hang`) o flota sin cordel (`float`).

`look` corre los ojos hacia un punto, en unidades del dibujo (±6 se nota).
`poke()` la sacude, para responder a un toque.
-->
<script lang="ts">
	interface Props {
		motion?: 'hang' | 'float';
		look?: { x: number; y: number };
		class?: string;
	}

	let { motion = 'hang', look = { x: 0, y: 0 }, class: className = '' }: Props = $props();

	// Ids propios: puede haber dos Eves en la página y los degradados no se
	// pueden compartir por nombre.
	const uid = $props.id();

	let shake = $state<SVGGElement>();

	export function poke() {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		shake?.animate(
			[
				{ rotate: '0deg' },
				{ rotate: '14deg' },
				{ rotate: '-9deg' },
				{ rotate: '5deg' },
				{ rotate: '0deg' }
			],
			{ duration: 1200, easing: 'cubic-bezier(.3,.7,.3,1)' }
		);
	}
</script>

<svg class="eve {className}" data-motion={motion} viewBox="0 0 170 240" aria-hidden="true">
	<defs>
		<linearGradient
			id="{uid}-gradient"
			x1="85"
			y1="52"
			x2="85"
			y2="224"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#C9C2FF" />
			<stop offset=".42" stop-color="#6E5CFF" />
			<stop offset=".8" stop-color="#4F7BF5" />
			<stop offset="1" stop-color="#5FE3F0" />
		</linearGradient>
		<path
			id="{uid}-shape"
			fill-rule="evenodd"
			d="M85 52C93 52 99 55 105 61L149 103C155 109 159 117 159 127L159 186C159 208 143 224 121 224L49 224C27 224 11 208 11 186L11 127C11 117 15 109 21 103L65 61C71 55 77 52 85 52ZM75 92C75 97.5 79.5 102 85 102C90.5 102 95 97.5 95 92C95 86.5 90.5 82 85 82C79.5 82 75 86.5 75 92Z"
		/>
		<clipPath id="{uid}-clip"><use href="#{uid}-shape" clip-rule="evenodd" /></clipPath>
		<filter id="{uid}-blur-6" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="6" />
		</filter>
		<filter id="{uid}-blur-9" x="-50%" y="-50%" width="200%" height="200%">
			<feGaussianBlur stdDeviation="9" />
		</filter>
	</defs>
	<g class="move">
		<g class="shake" bind:this={shake}>
			{#if motion === 'hang'}
				<path
					d="M85 88C77 66 69 34 77 12C81 2 89 2 93 12C101 34 93 66 85 88"
					fill="none"
					stroke="#CDBB8E"
					stroke-width="5"
					stroke-linecap="round"
				/>
			{/if}
			<g class="body">
				<use href="#{uid}-shape" fill="url(#{uid}-gradient)" />
				<g clip-path="url(#{uid}-clip)">
					<!-- Luz del borde de arriba, reflejo y brillo de la base -->
					<use
						href="#{uid}-shape"
						fill="none"
						stroke="#fff"
						stroke-opacity=".75"
						stroke-width="12"
						filter="url(#{uid}-blur-6)"
						transform="translate(0 6)"
					/>
					<ellipse
						class="sheen"
						cx="75"
						cy="125"
						rx="35"
						ry="13"
						transform="rotate(18 75 125)"
						fill="#fff"
						fill-opacity=".5"
						filter="url(#{uid}-blur-6)"
					/>
					<ellipse
						class="base-glow"
						cx="85"
						cy="208"
						rx="50"
						ry="16"
						fill="#9AF6FF"
						fill-opacity=".85"
						filter="url(#{uid}-blur-9)"
					/>
				</g>
				<g class="look" style:transform="translate({look.x}px, {look.y}px)">
					<g class="glance">
						<rect class="eye" x="65" y="132" width="13" height="26" rx="6.5" fill="#fff" />
						<rect class="eye" x="92" y="132" width="13" height="26" rx="6.5" fill="#fff" />
					</g>
				</g>
			</g>
		</g>
	</g>
</svg>

<style>
	.eve {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	/* Colgada, gira desde la punta del lazo; flotando, desde el centro. */
	.move,
	.shake {
		transform-box: view-box;
		transform-origin: 85px 4px;
	}

	[data-motion='float'] .move,
	[data-motion='float'] .shake {
		transform-origin: 85px 140px;
	}

	[data-motion='hang'] .move {
		animation:
			eve-drop 2.2s cubic-bezier(0.3, 0.7, 0.3, 1) 0.9s both,
			eve-sway 6s ease-in-out 3.1s infinite;
	}

	[data-motion='float'] .move {
		animation: eve-float 3.4s ease-in-out infinite;
	}

	.body {
		filter: drop-shadow(0 10px 18px rgb(95 227 240 / 45%));
	}

	/* El brillo de la base respira, como si tuviera luz propia. */
	.base-glow {
		animation: eve-breathe 3.4s ease-in-out infinite;
	}

	.look {
		transition: transform 0.18s ease-out;
	}

	.glance {
		animation: eve-glance 9s ease-in-out 4s infinite;
	}

	.eye {
		transform-box: fill-box;
		transform-origin: center;
		animation: eve-blink 4.6s 2.5s infinite;
	}

	@keyframes eve-drop {
		0% {
			translate: 0 -60px;
			rotate: 0deg;
		}
		20% {
			translate: 0 0;
			rotate: 14deg;
		}
		38% {
			rotate: -10deg;
		}
		56% {
			rotate: 6deg;
		}
		74% {
			rotate: -3deg;
		}
		90% {
			rotate: 1deg;
		}
		100% {
			translate: 0 0;
			rotate: 0deg;
		}
	}

	@keyframes eve-sway {
		0%,
		100% {
			rotate: 0deg;
		}
		25% {
			rotate: 3deg;
		}
		75% {
			rotate: -3deg;
		}
	}

	@keyframes eve-float {
		0%,
		100% {
			translate: 0 0;
			rotate: -2deg;
		}
		50% {
			translate: 0 -10px;
			rotate: 2deg;
		}
	}

	@keyframes eve-breathe {
		0%,
		100% {
			opacity: 0.75;
		}
		50% {
			opacity: 1;
		}
	}

	/* Mira a un lado, al otro, y vuelve. */
	@keyframes eve-glance {
		0%,
		30%,
		100% {
			transform: translate(0, 0);
		}
		36%,
		46% {
			transform: translate(-7px, 1px);
		}
		52%,
		62% {
			transform: translate(7px, -2px);
		}
		68% {
			transform: translate(0, 0);
		}
	}

	@keyframes eve-blink {
		0%,
		90%,
		94%,
		100% {
			transform: scaleY(1);
		}
		92% {
			transform: scaleY(0.12);
		}
	}

	/* Movimiento reducido: quieta; solo parpadea. */
	@media (prefers-reduced-motion: reduce) {
		.move,
		.glance,
		.base-glow {
			animation: none !important;
		}
	}
</style>
