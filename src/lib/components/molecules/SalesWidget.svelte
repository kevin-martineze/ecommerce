<script lang="ts">
	// Iconos
	import PackageMinus from '@lucide/svelte/icons/package-minus';
	import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
	import Store from '@lucide/svelte/icons/store';
	import Truck from '@lucide/svelte/icons/truck';

	// Dominio
	import { PLATFORM_MONEY } from '$lib/domain/money';

	// Utilidades
	import { cn } from '$lib/utils';
	import { formatMoney } from '$lib/utils/money';

	/**
	 * La quincena de una tienda, como la ve su dueña en el panel: lo vendido
	 * día por día hasta hoy, una barra por día y un punto por los que faltan,
	 * y lo que tiene pendiente. Los días suman el total a propósito:
	 * $1.240.000.
	 *
	 * Se mueve como un widget que carga, en un ciclo de unos 7 s mientras está
	 * a la vista: primero el esqueleto (`skeleton`), luego el contenido entra
	 * enfocándose y las barras crecen una tras otra (`reveal`), y al final se
	 * apaga (`out`) para volver a empezar. El brillo de la base ondula siempre.
	 * Fuera de la vista no corre nada; con movimiento reducido o sin
	 * JavaScript queda quieto, con el contenido completo.
	 *
	 * Decorativa: lo que dice ya está en el texto de al lado.
	 */
	interface Props {
		class?: string;
	}

	let { class: className }: Props = $props();

	type Phase = 'skeleton' | 'reveal' | 'out';

	/** Lo vendido los diez primeros días; hoy es el día 10 y el mejor. */
	const SOLD = [80000, 145000, 95000, 160000, 70000, 120000, 155000, 90000, 140000, 185000];
	const FORTNIGHT = 15;

	const days = Array.from({ length: FORTNIGHT }, (_, index) => ({
		id: index + 1,
		total: SOLD.at(index) ?? null
	}));

	const total = SOLD.reduce((sum, value) => sum + value, 0);
	const peak = Math.max(...SOLD);
	const today = SOLD.length - 1;

	const pending = [
		{ id: 'pedidos', icon: ShoppingBag, value: '14', label: 'pedidos' },
		{ id: 'despacho', icon: Truck, value: '3', label: 'por despachar' },
		{ id: 'stock', icon: PackageMinus, value: '2', label: 'por reponer' }
	];

	/** Lo que dura cada fase del ciclo, en milisegundos. */
	const CYCLE: [Phase, number][] = [
		['skeleton', 1400],
		['reveal', 5200],
		['out', 600]
	];

	let phase = $state<Phase>('reveal');
	let root = $state<HTMLElement>();

	$effect(() => {
		if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let step = 0;
		let timer: ReturnType<typeof setTimeout> | undefined;

		const run = () => {
			const [next, duration] = CYCLE[step];
			phase = next;
			timer = setTimeout(() => {
				step = (step + 1) % CYCLE.length;
				run();
			}, duration);
		};

		const stop = () => {
			clearTimeout(timer);
			step = 0;
			phase = 'skeleton';
		};

		stop();
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					clearTimeout(timer);
					run();
				} else {
					stop();
				}
			},
			{ threshold: 0.4 }
		);
		observer.observe(root);

		return () => {
			observer.disconnect();
			clearTimeout(timer);
		};
	});
</script>

<div
	bind:this={root}
	aria-hidden="true"
	data-phase={phase}
	class={cn('vitrina-dark text-foreground relative isolate select-none', className)}
>
	<!-- La luz que se derrama por debajo de la tarjeta. -->
	<div class="bloom"></div>

	<div class="card relative overflow-hidden p-5">
		<!-- El brillo de la base: tres manchas que ondulan. -->
		<div class="waves">
			<span class="wave wave-left"></span>
			<span class="wave wave-center"></span>
			<span class="wave wave-right"></span>
		</div>

		<!-- El esqueleto: la misma forma, en gris, mientras "carga". -->
		<div class="skeleton absolute inset-0 p-5">
			<div class="flex items-center gap-3">
				<span class="bg-foreground/8 size-9 rounded-full"></span>
				<div class="space-y-1.5">
					<span class="bg-foreground/8 block h-2.5 w-20 rounded-full"></span>
					<span class="bg-foreground/6 block h-2 w-14 rounded-full"></span>
				</div>
				<span class="bg-foreground/6 ml-auto block h-2 w-12 rounded-full"></span>
			</div>
			<div class="mt-7 flex items-end gap-3">
				<span class="bg-foreground/8 block h-8 w-36 rounded-lg"></span>
				<span class="bg-foreground/6 mb-1 block h-2 w-16 rounded-full"></span>
			</div>
			<div class="mt-5 flex h-24 items-end justify-between">
				{#each days as day (day.id)}
					<span class="bg-foreground/8 block size-2.5 rounded-full"></span>
				{/each}
			</div>
			<div class="mt-6 flex justify-between">
				{#each pending as item (item.id)}
					<div class="flex flex-col items-center gap-1.5">
						<span class="bg-foreground/8 block h-2.5 w-10 rounded-full"></span>
						<span class="bg-foreground/6 block h-2 w-7 rounded-full"></span>
					</div>
				{/each}
			</div>
		</div>

		<!-- El contenido. -->
		<div class="relative">
			<div class="enter flex items-center gap-3">
				<span
					class="bg-foreground/10 flex size-9 flex-none items-center justify-center rounded-full"
				>
					<Store class="size-4" />
				</span>
				<div>
					<p class="text-sm font-semibold">Casa Oliva</p>
					<p class="text-muted-foreground text-xs">Esta quincena</p>
				</div>
				<p class="text-muted-foreground ml-auto self-start pt-1 text-xs">Día {SOLD.length}</p>
			</div>

			<p class="enter mt-6 flex items-baseline gap-2" style:--delay="80ms">
				<span class="text-4xl font-semibold tracking-tight tabular-nums"
					>{formatMoney(total, PLATFORM_MONEY)}</span
				>
				<span class="text-muted-foreground text-sm">en ventas</span>
			</p>

			<ul class="mt-5 flex h-24 items-end justify-between">
				{#each days as day, index (day.id)}
					<li class="flex h-full items-end">
						{#if day.total === null}
							<span class="future bg-foreground/8 block size-2.5 rounded-full"></span>
						{:else}
							<span
								class={cn('bar block w-2.5 rounded-full', index === today && 'bar-today')}
								style:--height="{Math.round((day.total / peak) * 100)}%"
								style:--delay="{300 + index * 60}ms"
							></span>
						{/if}
					</li>
				{/each}
			</ul>

			<ul class="enter mt-6 flex justify-between" style:--delay="760ms">
				{#each pending as item (item.id)}
					<li class="flex flex-col items-center">
						<p class="flex items-center gap-1.5 text-lg font-semibold tabular-nums">
							<item.icon class="text-success size-4" />
							{item.value}
						</p>
						<p class="text-foreground/75 text-xs">{item.label}</p>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>

<style>
	/*
	 * La tarjeta: Botella hundido casi a negro, un poco más claro arriba,
	 * con un filo de luz en el borde superior.
	 */
	.card {
		border-radius: 2.75rem;
		background: linear-gradient(
			to bottom,
			color-mix(in oklab, var(--background) 45%, black),
			color-mix(in oklab, var(--background) 22%, black)
		);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 12%),
			inset 0 0 0 1px rgb(255 255 255 / 5%),
			0 30px 60px -24px rgb(0 0 0 / 55%);
	}

	/* La luz que se derrama debajo, fuera de la tarjeta. */
	.bloom {
		position: absolute;
		inset: auto 10% -9% 10%;
		height: 32%;
		z-index: -1;
		border-radius: 9999px;
		background: var(--glow);
		filter: blur(40px);
		opacity: 0.8;
		pointer-events: none;
	}

	/*
	 * El brillo de la base. Más alto mientras carga, y baja un poco cuando
	 * entra el contenido, para que se lean los números de abajo.
	 */
	.waves {
		position: absolute;
		inset: auto 0 0 0;
		height: 55%;
		pointer-events: none;
		background: linear-gradient(
			to top,
			var(--success),
			color-mix(in oklab, var(--glow) 80%, transparent) 22%,
			color-mix(in oklab, var(--glow-deep) 40%, transparent) 55%,
			transparent 100%
		);
		transform-origin: bottom;
		transition: transform 900ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	[data-phase='reveal'] .waves {
		transform: scaleY(0.82);
	}

	.wave {
		position: absolute;
		bottom: -35%;
		height: 80%;
		border-radius: 50%;
		filter: blur(22px);
		animation: drift 7s ease-in-out infinite alternate;
	}

	.wave-left {
		left: -15%;
		width: 65%;
		background: radial-gradient(closest-side, var(--glow), transparent);
	}

	.wave-center {
		left: 25%;
		width: 50%;
		bottom: -25%;
		background: radial-gradient(closest-side, var(--success), transparent);
		animation-duration: 5.5s;
		animation-delay: -2s;
	}

	.wave-right {
		right: -15%;
		width: 65%;
		background: radial-gradient(closest-side, var(--glow-deep), transparent);
		animation-duration: 8s;
		animation-delay: -4s;
	}

	@keyframes drift {
		from {
			transform: translate3d(-8%, 0, 0) scale(1);
		}
		to {
			transform: translate3d(8%, -12%, 0) scale(1.15);
		}
	}

	/* El esqueleto se ve solo mientras carga. */
	.skeleton {
		transition: opacity 400ms ease;
	}

	[data-phase='reveal'] .skeleton,
	[data-phase='out'] .skeleton {
		opacity: 0;
	}

	/* El contenido entra desenfocado y se enfoca; al apagarse, se va junto. */
	.enter {
		opacity: 0;
		filter: blur(8px);
		transform: translateY(4px);
		transition:
			opacity 400ms ease,
			filter 400ms ease,
			transform 400ms ease;
	}

	[data-phase='reveal'] .enter {
		opacity: 1;
		filter: blur(0);
		transform: none;
		transition-duration: 600ms;
		transition-delay: var(--delay, 0ms);
	}

	/*
	 * Las barras nacen como el punto del esqueleto y crecen a su alto.
	 * Menta arriba y teal abajo, con su propia luz; la de hoy, más fuerte.
	 */
	.bar {
		height: 0.75rem;
		opacity: 0;
		background: linear-gradient(to bottom, var(--success), var(--glow) 75%);
		box-shadow: 0 0 14px color-mix(in oklab, var(--glow) 60%, transparent);
		transition:
			height 650ms cubic-bezier(0.2, 0.8, 0.2, 1),
			opacity 300ms ease;
	}

	.bar-today {
		box-shadow:
			0 0 18px color-mix(in oklab, var(--success) 70%, transparent),
			0 0 4px var(--success);
	}

	[data-phase='reveal'] .bar {
		height: var(--height);
		opacity: 0.9;
		transition-delay: var(--delay);
	}

	/* Los días que faltan: el mismo punto del esqueleto, que se queda. */
	.future {
		opacity: 0;
		transition: opacity 300ms ease;
	}

	[data-phase='reveal'] .future {
		opacity: 1;
	}

	[data-phase='reveal'] .bar-today {
		opacity: 1;
	}

	@media (prefers-reduced-motion: reduce) {
		.wave {
			animation: none;
		}

		.waves,
		.skeleton,
		.enter,
		.bar,
		.future {
			transition: none;
		}
	}
</style>
