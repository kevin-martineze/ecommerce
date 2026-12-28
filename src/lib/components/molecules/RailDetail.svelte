<script lang="ts">
	// Tipos
	import type { RailPiece } from '$lib/utils/product-rail';

	// Svelte
	import { untrack } from 'svelte';

	// Iconos
	import X from '@lucide/svelte/icons/x';

	// Componentes
	import { RailHanger } from '$lib/components/atoms/rail-hanger';

	// Dominio
	import { PLATFORM_MONEY } from '$lib/domain/money';

	// Utilidades
	import { formatMoney } from '$lib/utils/money';
	import { HOOK_TOP, VB_H, clamp } from '$lib/utils/product-rail';

	/**
	 * Una pieza del perchero vista de cerca: se levanta del tubo hasta el
	 * centro, gira para verla por detrás (con los botones, las flechas o
	 * arrastrándola) y vuelve a su lugar al cerrar. Es el detalle de Product
	 * Rail Gallery (dhxwhy, 21st.dev), con el precio a la vista.
	 *
	 * Va pegado a `body`: dentro de ScrollSmoother lo fijo se movería con la
	 * página. Atrapa el foco, cierra con Escape y devuelve el foco a la pieza.
	 */
	interface Props {
		uid: string;
		piece: RailPiece;
		index: number;
		total: number;
		reduced: boolean;
		/** Dónde está la pieza en el perchero, para salir y volver de ahí. */
		source: () => DOMRect | null;
		onlift: (lifted: boolean) => void;
		onclose: () => void;
	}

	let { uid, piece, index, total, reduced, source, onlift, onclose }: Props = $props();

	type Face = 'front' | 'back';
	const FACES: Face[] = ['front', 'back'];
	const FACE_LABEL: Record<Face, string> = { front: 'Frente', back: 'Detrás' };

	let dialog = $state<HTMLDivElement>();
	let figure = $state<HTMLDivElement>();
	let spinner = $state<HTMLDivElement>();
	let closeButton = $state<HTMLButtonElement>();
	let side = $state<Face>('front');
	let shown = $state(false);

	const angle = {
		value: 0,
		target: 0,
		velocity: 0,
		raf: 0,
		last: 0,
		dragging: false,
		startX: 0,
		startAngle: 0
	};
	let closing = false;
	const titleId = $derived(`${uid}-detail-title`);

	function setSpin(value: number) {
		if (spinner) spinner.style.transform = `rotateY(${value.toFixed(2)}deg)`;
	}

	function spin() {
		const a = angle;
		if (reduced) {
			a.value = a.target;
			setSpin(a.value);
			return;
		}
		const loop = (now: number) => {
			const dt = a.last ? Math.min(0.034, (now - a.last) / 1000) : 1 / 60;
			a.last = now;
			const accel = -90 * (a.value - a.target) - 2 * Math.sqrt(90) * 0.82 * a.velocity;
			a.velocity += accel * dt;
			a.value += a.velocity * dt;
			setSpin(a.value);
			if (Math.abs(a.value - a.target) < 0.05 && Math.abs(a.velocity) < 0.05) {
				a.value = a.target;
				setSpin(a.value);
				a.raf = 0;
				a.last = 0;
				return;
			}
			a.raf = requestAnimationFrame(loop);
		};
		if (!a.raf) a.raf = requestAnimationFrame(loop);
	}

	function turnTo(next: Face) {
		const a = angle;
		const base = Math.round(a.value / 360) * 360;
		a.target = base + (next === 'back' ? 180 : 0);
		if (Math.abs(a.target - a.value) > 180) a.target -= 360 * Math.sign(a.target - a.value);
		side = next;
		spin();
	}

	/** Pega el diálogo a `body` mientras exista. */
	function portal(node: HTMLElement) {
		document.body.append(node);
		return () => node.remove();
	}

	// Al abrir: la pieza sale de su lugar en el perchero, se levanta y llega
	// al centro.
	$effect(() => {
		return untrack(() => {
			const from = source();
			closeButton?.focus({ preventScroll: true });
			const overflow = document.body.style.overflow;
			document.body.style.overflow = 'hidden';
			let animation: Animation | null = null;
			if (figure && from && !reduced && from.width > 0) {
				const to = figure.getBoundingClientRect();
				const scale = from.height / to.height;
				const dx = from.left + from.width / 2 - (to.left + to.width / 2);
				const dy = from.top - to.top;
				const lift = Math.min(90, Math.abs(dy) * 0.25 + 30);
				onlift(true);
				animation = figure.animate(
					[
						{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
						{
							transform: `translate(${dx * 0.4}px, ${dy * 0.4 - lift}px) scale(${((scale + 1) / 2) * 1.03}) rotate(${dx > 0 ? -2.5 : 2.5}deg)`,
							offset: 0.5
						},
						{ transform: 'none' }
					],
					{ duration: 680, easing: 'cubic-bezier(.22,.85,.3,1)' }
				);
			}
			const raf = requestAnimationFrame(() => (shown = true));
			return () => {
				cancelAnimationFrame(raf);
				animation?.cancel();
				document.body.style.overflow = overflow;
				cancelAnimationFrame(angle.raf);
				onlift(false);
			};
		});
	});

	function dismiss() {
		if (closing) return;
		closing = true;
		shown = false;
		const to = source();
		if (!figure || !to || reduced || to.width === 0) {
			onclose();
			return;
		}
		const from = figure.getBoundingClientRect();
		const scale = to.height / from.height;
		const dx = to.left + to.width / 2 - (from.left + from.width / 2);
		const dy = to.top - from.top;
		const animation = figure.animate(
			[
				{ transform: 'none' },
				{
					transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 30}px) scale(${(scale + 1) / 2})`,
					offset: 0.55
				},
				{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }
			],
			{ duration: 560, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }
		);
		animation.onfinish = () => onclose();
	}

	// Teclas que llegan con el foco fuera del diálogo.
	$effect(() => {
		const current = side;
		const onKey = (event: KeyboardEvent) => {
			if (!dialog || (event.target instanceof Node && dialog.contains(event.target))) return;
			if (event.key === 'Escape') {
				event.preventDefault();
				dismiss();
			} else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
				turnTo(current === 'front' ? 'back' : 'front');
			} else if (event.key === 'Tab') {
				const first = dialog.querySelector('button');
				if (first) {
					event.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	});

	function onkeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			dismiss();
			return;
		}
		if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
			turnTo(side === 'front' ? 'back' : 'front');
			return;
		}
		if (event.key !== 'Tab' || !dialog) return;
		const controls = [...dialog.querySelectorAll('button')].filter((node) => !node.disabled);
		const first = controls[0];
		const last = controls.at(-1);
		if (!first || !last) return;
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	function grab(event: PointerEvent) {
		const a = angle;
		a.dragging = true;
		a.startX = event.clientX;
		a.startAngle = a.value;
		cancelAnimationFrame(a.raf);
		a.raf = 0;
		a.last = 0;
		if (event.currentTarget instanceof HTMLElement)
			event.currentTarget.setPointerCapture(event.pointerId);
	}

	function drag(event: PointerEvent) {
		const a = angle;
		if (!a.dragging) return;
		a.value = clamp(
			a.startAngle + (event.clientX - a.startX) * 0.45,
			a.startAngle - 220,
			a.startAngle + 220
		);
		setSpin(a.value);
	}

	function cancelDrag() {
		angle.dragging = false;
		turnTo(side);
	}

	/** Arrastrar la pieza la gira; los botones y las flechas hacen lo mismo. */
	function spinByHand(node: HTMLElement) {
		node.addEventListener('pointerdown', grab);
		node.addEventListener('pointermove', drag);
		node.addEventListener('pointerup', release);
		node.addEventListener('pointercancel', cancelDrag);
		return () => {
			node.removeEventListener('pointerdown', grab);
			node.removeEventListener('pointermove', drag);
			node.removeEventListener('pointerup', release);
			node.removeEventListener('pointercancel', cancelDrag);
		};
	}

	function release() {
		const a = angle;
		if (!a.dragging) return;
		a.dragging = false;
		const facing = ((a.value % 360) + 360) % 360;
		turnTo(facing > 90 && facing < 270 ? 'back' : 'front');
	}
</script>

<div
	{@attach portal}
	bind:this={dialog}
	role="dialog"
	aria-modal="true"
	aria-labelledby={titleId}
	tabindex="-1"
	class="vitrina-dark text-foreground fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-6"
	{onkeydown}
>
	<!-- El fondo cierra con un clic; con teclado se cierra con Escape o el botón. -->
	<div
		aria-hidden="true"
		class="bg-background/90 absolute inset-0 backdrop-blur-xl transition-opacity duration-300 motion-reduce:transition-none {shown
			? 'opacity-100'
			: 'opacity-0'}"
		onclick={dismiss}
	></div>
	<button
		bind:this={closeButton}
		type="button"
		onclick={dismiss}
		class="text-muted-foreground hover:text-foreground focus-visible:ring-ring absolute top-5 right-5 z-10 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium outline-none transition-[opacity,color] duration-300 focus-visible:ring-2 motion-reduce:transition-none {shown
			? 'opacity-100'
			: 'opacity-0'}"
	>
		Cerrar
		<X class="size-4" aria-hidden="true" />
	</button>
	<div
		class="relative grid w-full max-w-5xl items-center gap-10 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]"
	>
		<div bind:this={figure} class="figure relative mx-auto aspect-[200/310] max-h-full origin-top">
			<div
				aria-hidden="true"
				class="wire absolute left-1/2 h-[40vh] w-[3px] -translate-x-1/2 rounded-full"
				style:top="calc(-40vh + {(HOOK_TOP / VB_H) * 100}%)"
			></div>
			<div
				class="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
				style:perspective="1400px"
				{@attach spinByHand}
			>
				<div bind:this={spinner} class="absolute inset-0 [transform-style:preserve-3d]">
					{#each FACES as face (face)}
						<div
							class="absolute inset-0 [backface-visibility:hidden]"
							style:transform={face === 'back' ? 'rotateY(180deg)' : undefined}
						>
							<!-- Por detrás la foto va en espejo: así se ve el revés. -->
							<div
								class="absolute inset-0"
								style:transform={face === 'back' ? 'scaleX(-1)' : undefined}
							>
								<RailHanger hang={piece.hang} />
								<img
									src={piece.image}
									alt={face === 'front' ? piece.name : ''}
									draggable="false"
									class="pointer-events-none absolute inset-0 size-full object-contain object-top select-none"
								/>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
		<div
			class="flex flex-col gap-4 text-center transition-[opacity,transform] delay-150 duration-500 motion-reduce:transition-none md:text-left {shown
				? 'translate-y-0 opacity-100'
				: 'translate-y-2 opacity-0'}"
		>
			<p class="text-muted-foreground text-sm tabular-nums">{index + 1} de {total}</p>
			<h3 id={titleId} class="text-2xl font-medium tracking-tight sm:text-3xl">{piece.name}</h3>
			<p class="text-xl font-semibold tabular-nums">{formatMoney(piece.price, PLATFORM_MONEY)}</p>
			<p class="text-muted-foreground text-sm leading-relaxed">{piece.description}</p>
			{#if piece.details.length > 0}
				<ul class="flex flex-wrap justify-center gap-2 md:justify-start">
					{#each piece.details as detail (detail)}
						<li class="border-border text-muted-foreground rounded-full border px-3 py-1 text-xs">
							{detail}
						</li>
					{/each}
				</ul>
			{/if}
			<div
				role="group"
				aria-label="Frente o detrás"
				class="mt-2 inline-flex justify-center gap-6 md:justify-start"
			>
				{#each FACES as face (face)}
					<button
						type="button"
						aria-pressed={side === face}
						onclick={() => turnTo(face)}
						class="focus-visible:ring-ring relative pb-1.5 text-sm outline-none transition-colors focus-visible:ring-2 {side ===
						face
							? 'text-foreground'
							: 'text-muted-foreground hover:text-foreground'}"
					>
						{FACE_LABEL[face]}
						<span
							aria-hidden="true"
							class="bg-foreground absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-300 motion-reduce:transition-none {side ===
							face
								? 'scale-x-100'
								: 'scale-x-0'}"
						></span>
					</button>
				{/each}
			</div>
		</div>
	</div>
</div>

<style>
	.figure {
		height: min(62vh, 560px);
	}

	/* El alambre del que cuelga la pieza, del techo al gancho. */
	.wire {
		background: linear-gradient(
			to right,
			color-mix(in oklab, var(--muted-foreground) 50%, white),
			var(--muted-foreground),
			color-mix(in oklab, var(--muted-foreground) 50%, black)
		);
	}
</style>
