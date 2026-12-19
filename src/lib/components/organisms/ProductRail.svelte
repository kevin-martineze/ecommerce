<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';
	import type { RailPiece } from '$lib/utils/product-rail';

	// Svelte
	import { untrack } from 'svelte';

	// Componentes
	import { RailHanger } from '$lib/components/atoms/rail-hanger';
	import RailDetail from '$lib/components/molecules/RailDetail.svelte';

	// Dominio
	import { PLATFORM_MONEY } from '$lib/domain/money';

	// Utilidades
	import { cn } from '$lib/utils';
	import { formatMoney } from '$lib/utils/money';
	import {
		ASPECT,
		HOOK_TOP,
		PERSPECTIVE,
		RAIL_R,
		REST,
		VB_H,
		clamp,
		footprint,
		lambert,
		railSize,
		railTargets
	} from '$lib/utils/product-rail';

	/**
	 * Un perchero de productos que se puede tocar: Product Rail Gallery
	 * (dhxwhy, 21st.dev) llevado a Svelte, con el mismo comportamiento.
	 *
	 * Las piezas cuelgan de lado; al pasar el cursor (o con las flechas) una
	 * gira de frente y empuja a las vecinas, que se mecen. Se pueden correr
	 * arrastrándolas por el tubo, y al hacer clic la pieza se levanta para
	 * verla de cerca y por detrás (`RailDetail`). En el celular es un carrusel:
	 * un toque la gira y otro la levanta. Con `autoplay` las va girando una a
	 * una hasta que alguien toca algo. Con movimiento reducido todo llega
	 * quieto a su sitio.
	 *
	 * A diferencia del original, cada pieza dice cómo cuelga (`RailHang`): las
	 * prendas traen su gancho en la foto y lo demás cuelga del que se dibuja
	 * aquí. La etiqueta lleva el precio.
	 */
	interface Props {
		pieces: RailPiece[];
		/** Nombre del grupo para lectores de pantalla. */
		label: string;
		/** Lo que se lee debajo cuando ninguna pieza está de frente. */
		caption: string;
		action?: Snippet;
		autoplay?: boolean;
		interval?: number;
		class?: string;
	}

	let {
		pieces,
		label,
		caption,
		action,
		autoplay = false,
		interval = 2600,
		class: className
	}: Props = $props();

	const uid = $props.id();

	interface Sim {
		x: number[];
		vx: number[];
		tx: number[];
		turn: number[];
		vturn: number[];
		tturn: number[];
		swing: number[];
		vswing: number[];
		tag: number[];
		vtag: number[];
		drag: number;
		grab: number;
		free: number;
		last: number;
		raf: number;
	}

	interface Pointer {
		id: number;
		index: number;
		x: number;
		y: number;
		moved: boolean;
		kind: string;
		swipe: number;
		lastX: number;
		lastT: number;
		v: number;
	}

	// La simulación y los nodos que pinta viven fuera de las runes: se tocan
	// a 60 fps y no deben volver a pintar el componente.
	const sim: Sim = {
		x: [],
		vx: [],
		tx: [],
		turn: [],
		vturn: [],
		tturn: [],
		swing: [],
		vswing: [],
		tag: [],
		vtag: [],
		drag: -1,
		grab: 0,
		free: 0,
		last: 0,
		raf: 0
	};
	const slots: (HTMLButtonElement | null)[] = [];
	const swings: (HTMLElement | null)[] = [];
	const turns: (HTMLElement | null)[] = [];
	const drapes: (HTMLElement | null)[] = [];
	const shades: (HTMLElement | null)[] = [];
	const shadows: (HTMLElement | null)[] = [];
	const tags: (HTMLElement | null)[] = [];
	let pointer: Pointer = {
		id: -1,
		index: -1,
		x: 0,
		y: 0,
		moved: false,
		kind: '',
		swipe: 0,
		lastX: 0,
		lastT: 0,
		v: 0
	};
	let pendingOpen = -1;
	let returnFocus: number | null = null;
	let carouselIndex = 0;
	let brushed = false;
	const brush: number[] = [];

	let stage = $state<HTMLDivElement>();
	let size = $state({ width: 0, h: 300, carousel: false });
	let active = $state<number | null>(null);
	let focusIndex = $state(0);
	let openIndex = $state<number | null>(null);
	let lifted = $state<number | null>(null);
	let reduced = $state(false);
	let visible = $state(false);
	let playing = $state(untrack(() => autoplay));

	const count = $derived(pieces.length);
	const current = $derived(active === null ? null : pieces[active]);
	const dot = $derived(size.carousel ? (active ?? carouselIndex) : null);
	const boxW = $derived(size.h * ASPECT);
	const railY = $derived(Math.round(size.h * 0.07) + 10);
	const railR = $derived(Math.max(3, Math.round((RAIL_R / VB_H) * size.h * 10) / 10));
	const stageH = $derived(Math.round(railY + size.h + size.h * 0.05 + 12));

	/** Guarda el nodo `i` de una lista mientras exista. */
	function keep<T extends HTMLElement>(list: (T | null)[], i: number) {
		return (node: T) => {
			list[i] = node;
			return () => {
				if (list[i] === node) list[i] = null;
			};
		};
	}

	function paint(i: number) {
		const s = sim;
		const { h } = size;
		const w = h * ASPECT;
		const slot = slots[i];
		if (!slot) return;
		const angle = s.turn[i] ?? REST;
		const swing = s.swing[i] ?? 0;
		slot.style.transform = `translate3d(${((s.x[i] ?? 0) - w / 2).toFixed(2)}px,0,0)`;
		const sw = swings[i];
		if (sw) sw.style.transform = `rotate(${swing.toFixed(3)}deg)`;
		const tu = turns[i];
		if (tu) tu.style.transform = `perspective(${PERSPECTIVE}px) rotateY(${angle.toFixed(2)}deg)`;
		const lag = clamp(-(s.vswing[i] ?? 0) * 0.018, -5, 5);
		drapes[i]?.style.setProperty('--drape', `${lag.toFixed(3)}deg`);
		shades[i]?.style.setProperty('--shade', (1 - lambert(angle)).toFixed(3));
		const shadow = shadows[i];
		if (shadow) {
			const squash = Math.max(0.12, Math.abs(Math.cos((angle * Math.PI) / 180)));
			shadow.style.transform = `translate3d(${(w * 0.05).toFixed(1)}px, ${(h * 0.035).toFixed(1)}px, 0) scaleX(${squash.toFixed(3)})`;
		}
		const tag = tags[i];
		if (tag) tag.style.transform = `rotate(${(-12 + (s.tag[i] ?? 0)).toFixed(2)}deg)`;
	}

	function step(now: number) {
		const s = sim;
		const n = count;
		const dt = s.last ? Math.min(0.034, (now - s.last) / 1000) : 1 / 60;
		s.last = now;
		const { h, width, carousel } = size;
		let busy = false;
		const sub = 2;
		const sdt = dt / sub;
		for (let k = 0; k < sub; k++) {
			for (let i = 0; i < n; i++) {
				const before = s.vx[i] ?? 0;
				if (i !== s.drag) {
					const restoring = now > s.free;
					const stiff = restoring ? 130 : 0;
					const damp = restoring ? 2 * Math.sqrt(130) * 0.86 : 3.2;
					const ax = -stiff * ((s.x[i] ?? 0) - (s.tx[i] ?? 0)) - damp * before;
					s.vx[i] = before + ax * sdt;
					s.x[i] = (s.x[i] ?? 0) + s.vx[i] * sdt;
				}
				const accel = ((s.vx[i] ?? 0) - before) / sdt;
				const ta =
					-150 * ((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) -
					2 * Math.sqrt(150) * 0.78 * (s.vturn[i] ?? 0);
				s.vturn[i] = (s.vturn[i] ?? 0) + ta * sdt;
				s.turn[i] = (s.turn[i] ?? 0) + s.vturn[i] * sdt;
				const sa =
					-24 * (s.swing[i] ?? 0) - 2.1 * (s.vswing[i] ?? 0) - clamp(accel, -6000, 6000) * 0.0045;
				s.vswing[i] = (s.vswing[i] ?? 0) + sa * sdt;
				s.swing[i] = clamp((s.swing[i] ?? 0) + s.vswing[i] * sdt, -12, 12);
				const tagA =
					-46 * ((s.tag[i] ?? 0) - (s.swing[i] ?? 0) * 0.6) -
					3.4 * (s.vtag[i] ?? 0) -
					(s.vswing[i] ?? 0) * 0.9;
				s.vtag[i] = (s.vtag[i] ?? 0) + tagA * sdt;
				s.tag[i] = clamp((s.tag[i] ?? 0) + s.vtag[i] * sdt, -30, 30);
			}
			// Una pieza no atraviesa a la de al lado: la empuja.
			for (let pass = 0; pass < 2; pass++) {
				for (let i = 0; i < n - 1; i++) {
					const a = s.x[i] ?? 0;
					const b = s.x[i + 1] ?? 0;
					const minGap =
						(footprint(h, s.turn[i] ?? REST) + footprint(h, s.turn[i + 1] ?? REST)) / 2 + h * 0.012;
					const overlap = minGap - (b - a);
					if (overlap <= 0) continue;
					if (i === s.drag) s.x[i + 1] = b + overlap;
					else if (i + 1 === s.drag) s.x[i] = a - overlap;
					else {
						s.x[i] = a - overlap / 2;
						s.x[i + 1] = b + overlap / 2;
					}
					const va = s.vx[i] ?? 0;
					const vb = s.vx[i + 1] ?? 0;
					if (va > vb) {
						const shared = (va + vb) / 2;
						if (i !== s.drag) s.vx[i] = shared;
						if (i + 1 !== s.drag) s.vx[i + 1] = shared;
					}
				}
			}
			// Y no se sale del tubo.
			if (!carousel && n > 0) {
				const edge = h * 0.06;
				const first = edge + footprint(h, s.turn[0] ?? REST) / 2;
				const last = width - edge - footprint(h, s.turn[n - 1] ?? REST) / 2;
				if ((s.x[0] ?? 0) < first) {
					s.x[0] = first;
					s.vx[0] = Math.abs(s.vx[0] ?? 0) * 0.3;
				}
				if ((s.x[n - 1] ?? 0) > last) {
					s.x[n - 1] = last;
					s.vx[n - 1] = -Math.abs(s.vx[n - 1] ?? 0) * 0.3;
				}
			}
		}
		for (let i = 0; i < n; i++) {
			paint(i);
			if (
				Math.abs(s.vx[i] ?? 0) > 0.4 ||
				(now > s.free && Math.abs((s.x[i] ?? 0) - (s.tx[i] ?? 0)) > 0.25) ||
				Math.abs((s.turn[i] ?? 0) - (s.tturn[i] ?? 0)) > 0.05 ||
				Math.abs(s.vturn[i] ?? 0) > 0.05 ||
				Math.abs(s.swing[i] ?? 0) > 0.02 ||
				Math.abs(s.vswing[i] ?? 0) > 0.05 ||
				Math.abs(s.tag[i] ?? 0) > 0.05 ||
				Math.abs(s.vtag[i] ?? 0) > 0.08
			)
				busy = true;
		}
		if (s.drag >= 0 || now < s.free) busy = true;
		if (busy) {
			s.raf = requestAnimationFrame(step);
			return;
		}
		s.raf = 0;
		s.last = 0;
		for (let i = 0; i < n; i++) {
			if (now > s.free) s.x[i] = s.tx[i] ?? 0;
			s.swing[i] = 0;
			s.vswing[i] = 0;
			s.tag[i] = 0;
			s.vtag[i] = 0;
			paint(i);
		}
	}

	function kick() {
		const s = sim;
		if (reduced) {
			for (let i = 0; i < count; i++) {
				s.x[i] = s.tx[i] ?? 0;
				s.turn[i] = s.tturn[i] ?? REST;
				s.vx[i] = 0;
				s.vturn[i] = 0;
				s.swing[i] = 0;
				s.vswing[i] = 0;
				paint(i);
			}
			return;
		}
		if (!s.raf) {
			s.last = 0;
			s.raf = requestAnimationFrame(step);
		}
	}

	function impulse(i: number, amount: number) {
		if (reduced || i < 0 || i >= count) return;
		sim.vswing[i] = (sim.vswing[i] ?? 0) + amount;
		kick();
	}

	function choose(index: number | null) {
		const old = active;
		if (old === index) return;
		if (index !== null) {
			impulse(index - 1, -30);
			impulse(index + 1, 30);
		}
		if (old !== null) {
			impulse(old - 1, 14);
			impulse(old + 1, -14);
		}
		if (index !== null) carouselIndex = index;
		active = index;
	}

	function stop() {
		playing = false;
	}

	function open(index: number) {
		stop();
		active = index;
		openIndex = index;
	}

	function close() {
		const index = openIndex;
		if (index === null) return;
		returnFocus = index;
		openIndex = null;
		impulse(index, (index % 2 ? 1 : -1) * 44);
	}

	$effect(() => {
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const update = () => (reduced = media.matches);
		update();
		media.addEventListener('change', update);
		return () => media.removeEventListener('change', update);
	});

	// El alto de las piezas sale del ancho: lo que quepa, hasta `MAX_H`.
	$effect(() => {
		const node = stage;
		const n = count;
		if (!node) return;
		const measure = (width: number) => {
			const next = railSize(width, n);
			const old = untrack(() => size);
			if (
				Math.abs(old.width - width) < 0.5 &&
				old.carousel === next.carousel &&
				Math.abs(old.h - next.h) < 0.5
			)
				return;
			size = { width, ...next };
		};
		measure(node.clientWidth);
		const observer = new ResizeObserver((entries) => {
			const box = entries[0];
			if (box) measure(box.contentRect.width);
		});
		observer.observe(node);
		return () => observer.disconnect();
	});

	// Solo se anima a la vista: la pasada de entrada y el giro automático
	// esperan a que el perchero aparezca en pantalla.
	$effect(() => {
		const node = stage;
		if (!node) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) visible = entry.isIntersecting;
			},
			{ threshold: 0.35 }
		);
		observer.observe(node);
		return () => observer.disconnect();
	});

	// Cada cambio de tamaño o de pieza al frente mueve los destinos.
	$effect(() => {
		const { width, h, carousel } = size;
		const n = count;
		const still = reduced;
		const front = carousel ? (active ?? untrack(() => carouselIndex)) : active;
		if (!width) return;
		untrack(() => {
			const xs = railTargets(n, h, width, carousel, front);
			const fresh = sim.x.length !== n;
			for (let i = 0; i < n; i++) {
				sim.tx[i] = (xs[i] ?? 0) + (carousel ? pointer.swipe : 0);
				sim.tturn[i] = i === front ? 0 : REST;
				if (fresh || still) {
					sim.x[i] = sim.tx[i];
					sim.vx[i] = 0;
					sim.turn[i] = sim.tturn[i];
					sim.vturn[i] = 0;
					sim.swing[i] = sim.swing[i] ?? 0;
					sim.vswing[i] = sim.vswing[i] ?? 0;
					sim.tag[i] = 0;
					sim.vtag[i] = 0;
				}
			}
			if (fresh) {
				sim.x.length = n;
				for (let i = 0; i < n; i++) paint(i);
			}
			kick();
		});
	});

	// La primera vez que se ve, una mano pasa por el perchero. Sus tiempos
	// no dependen de que siga a la vista: solo se cortan al desmontar.
	$effect(() => {
		if (!size.width || !visible || reduced || brushed) return;
		brushed = true;
		const n = untrack(() => count);
		for (let i = 0; i < n; i++) {
			brush.push(window.setTimeout(() => impulse(i, 46 - i * 2.5), 120 + i * 55));
		}
	});

	$effect(() => {
		return () => {
			brush.forEach((t) => window.clearTimeout(t));
			cancelAnimationFrame(sim.raf);
			sim.raf = 0;
		};
	});

	// Al cerrar el detalle, el foco vuelve a la pieza. Espera un cuadro: la
	// pieza sigue oculta (`lifted`) hasta que Svelte la vuelve a pintar, y un
	// botón oculto no recibe el foco.
	$effect(() => {
		if (openIndex !== null || lifted !== null || returnFocus === null) return;
		const index = returnFocus;
		returnFocus = null;
		const frame = requestAnimationFrame(() => slots[index]?.focus({ preventScroll: true }));
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		if (!playing || !visible || reduced || openIndex !== null || count === 0 || !size.width) return;
		const wait = active === null ? 1100 : interval;
		const every = interval;
		let timer = window.setTimeout(function advance() {
			const now = untrack(() => active);
			choose(now === null ? 0 : (now + 1) % count);
			timer = window.setTimeout(advance, every);
		}, wait);
		return () => window.clearTimeout(timer);
	});

	function nearest(clientX: number, clientY: number): number | null {
		if (!stage) return null;
		const box = stage.getBoundingClientRect();
		const x = clientX - box.left;
		const y = clientY - box.top;
		const { h } = size;
		if (y < 0 || y > h + 46) return null;
		let best: number | null = null;
		let distance = Infinity;
		for (let i = 0; i < count; i++) {
			const half = footprint(h, sim.turn[i] ?? REST) / 2 + 4;
			const d = Math.abs(x - (sim.x[i] ?? 0));
			if (d < half && d < distance) {
				best = i;
				distance = d;
			}
		}
		return best;
	}

	function onpointermove(event: PointerEvent) {
		const p = pointer;
		const s = sim;
		if (p.id === event.pointerId && stage) {
			const dx = event.clientX - p.x;
			const now = performance.now();
			if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y)) {
				p.moved = true;
				stop();
				if (stage.isConnected) stage.setPointerCapture(event.pointerId);
				if (!size.carousel && p.index >= 0) {
					s.drag = p.index;
					s.grab = event.clientX - stage.getBoundingClientRect().left - (s.x[p.index] ?? 0);
				}
			}
			if (p.moved) {
				const v = (event.clientX - p.lastX) / Math.max(1, now - p.lastT);
				p.v = p.v * 0.6 + v * 0.4;
				p.lastX = event.clientX;
				p.lastT = now;
				if (s.drag >= 0) {
					s.vx[s.drag] = p.v * 1000;
					s.x[s.drag] = event.clientX - stage.getBoundingClientRect().left - s.grab;
					s.free = now + 900;
					kick();
				} else if (size.carousel) {
					p.swipe = dx;
					const xs = railTargets(count, size.h, size.width, true, active ?? carouselIndex);
					for (let i = 0; i < count; i++) s.tx[i] = (xs[i] ?? 0) + dx;
					kick();
				}
			}
			return;
		}
		if (event.pointerType !== 'mouse' || size.carousel || openIndex !== null) return;
		const hit = nearest(event.clientX, event.clientY);
		const now = active;
		if (now !== null && hit !== now) {
			const box = stage?.getBoundingClientRect();
			const near = box
				? Math.abs(event.clientX - box.left - (s.x[now] ?? 0)) < footprint(size.h, 0) / 2 + 14
				: false;
			if (near && (hit === null || Math.abs(event.clientY - (box?.top ?? 0)) < size.h + 40)) return;
		}
		if (hit !== null) {
			stop();
			choose(hit);
		}
	}

	function onpointerdown(event: PointerEvent) {
		if (event.button !== 0) return;
		const hit = nearest(event.clientX, event.clientY);
		const now = performance.now();
		pendingOpen = -1;
		pointer = {
			id: event.pointerId,
			index: hit ?? -1,
			x: event.clientX,
			y: event.clientY,
			moved: false,
			kind: event.pointerType,
			swipe: 0,
			lastX: event.clientX,
			lastT: now,
			v: 0
		};
	}

	function finish(event: PointerEvent, cancelled: boolean) {
		const p = pointer;
		if (p.id !== event.pointerId) return;
		if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
		pointer = { ...p, id: -1 };
		if (sim.drag >= 0) {
			sim.drag = -1;
			sim.free = performance.now() + 700;
			kick();
			return;
		}
		if (p.moved && size.carousel) {
			const dx = event.clientX - p.x;
			const from = active ?? carouselIndex;
			const shift = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
			pointer.swipe = 0;
			choose(clamp(from + shift, 0, count - 1));
			for (let i = 0; i < count; i++) impulse(i, clamp(-p.v * 22, -30, 30));
			return;
		}
		if (cancelled || p.moved || p.index < 0) return;
		stop();
		const touch = p.kind !== 'mouse';
		if (touch && active !== p.index) choose(p.index);
		else pendingOpen = p.index;
	}

	function onpointerleave(event: PointerEvent) {
		if (event.pointerType !== 'mouse' || pointer.id >= 0 || size.carousel) return;
		if (document.activeElement?.matches('[data-piece]:focus-visible')) return;
		choose(null);
	}

	function onkeydown(event: KeyboardEvent) {
		const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
		if (!keys.includes(event.key)) return;
		event.preventDefault();
		stop();
		const from = active ?? focusIndex;
		const next =
			event.key === 'Home'
				? 0
				: event.key === 'End'
					? count - 1
					: clamp(from + (event.key === 'ArrowRight' ? 1 : -1), 0, count - 1);
		focusIndex = next;
		choose(next);
		slots[next]?.focus({ preventScroll: true });
	}

	/**
	 * Los gestos van en el grupo y no en cada pieza: el cursor elige la pieza
	 * más cercana aunque pase entre dos, y las flechas llegan desde la pieza
	 * que tiene el foco.
	 */
	function gestures(node: HTMLElement) {
		const up = (event: PointerEvent) => finish(event, false);
		const cancel = (event: PointerEvent) => finish(event, true);
		node.addEventListener('pointermove', onpointermove);
		node.addEventListener('pointerdown', onpointerdown);
		node.addEventListener('pointerup', up);
		node.addEventListener('pointercancel', cancel);
		node.addEventListener('pointerleave', onpointerleave);
		node.addEventListener('keydown', onkeydown);
		return () => {
			node.removeEventListener('pointermove', onpointermove);
			node.removeEventListener('pointerdown', onpointerdown);
			node.removeEventListener('pointerup', up);
			node.removeEventListener('pointercancel', cancel);
			node.removeEventListener('pointerleave', onpointerleave);
			node.removeEventListener('keydown', onkeydown);
		};
	}

	function mask(src: string): string {
		return `url("${src}") top center / contain no-repeat`;
	}
</script>

<div
	data-mode={size.carousel ? 'carousel' : 'rail'}
	class={cn('relative isolate w-full overflow-hidden', className)}
>
	<div
		bind:this={stage}
		role="group"
		aria-label={label}
		aria-roledescription="perchero"
		class="relative w-full touch-pan-y overflow-x-clip select-none"
		style:height="{stageH}px"
		{@attach gestures}
	>
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-x-0 z-0"
			style:top="{railY - railR}px"
			style:height="{railR * 2}px"
		>
			<div
				class="bg-foreground/10 absolute inset-x-0 h-3 rounded-full blur-xs"
				style:top="{railR * 2 + 1}px"
			></div>
			<div class="tube absolute inset-0 rounded-full"></div>
			<div class="tube-grain absolute inset-0 rounded-full opacity-40 mix-blend-overlay"></div>
			{#each ['left', 'right'] as end (end)}
				<div
					class="bracket absolute top-1/2 h-7 w-4 -translate-y-1/2 rounded-sm"
					style:left={end === 'left' ? '6px' : undefined}
					style:right={end === 'right' ? '6px' : undefined}
				>
					<span
						class="bg-foreground/35 absolute top-1 left-1/2 size-1 -translate-x-1/2 rounded-full"
					></span>
					<span
						class="bg-foreground/35 absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full"
					></span>
				</div>
			{/each}
		</div>

		{#each pieces as piece, i (piece.id)}
			{@const turned = active === i}
			<button
				{@attach keep(slots, i)}
				type="button"
				data-piece={i}
				data-front={turned || undefined}
				tabindex={i === (active ?? focusIndex) ? 0 : -1}
				aria-label="{piece.name}, {formatMoney(piece.price, PLATFORM_MONEY)}"
				aria-describedby="{uid}-caption"
				aria-pressed={turned}
				class="focus-visible:outline-ring absolute left-0 cursor-pointer rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4"
				style:top="{railY - (HOOK_TOP / VB_H) * size.h}px"
				style:width="{boxW}px"
				style:height="{size.h}px"
				style:z-index={turned ? 30 : 10 + i}
				style:visibility={lifted === i ? 'hidden' : undefined}
				style:transform="translate3d({((sim.x[i] ?? 0) - boxW / 2).toFixed(2)}px,0,0)"
				onfocus={() => {
					focusIndex = i;
					if (pointer.id < 0) {
						stop();
						choose(i);
					}
				}}
				onclick={(event) => {
					const pending = pendingOpen;
					pendingOpen = -1;
					if (event.detail === 0 || pending === i) open(i);
				}}
			>
				<span
					{@attach keep(swings, i)}
					class="absolute inset-0"
					style:transform-origin="50% {(HOOK_TOP / VB_H) * 100}%"
				>
					<span
						aria-hidden="true"
						class="pointer-events-none absolute inset-0"
						style:filter="blur({Math.max(3, size.h * 0.022).toFixed(1)}px)"
					>
						<span
							{@attach keep(shadows, i)}
							class="absolute inset-0 block bg-black opacity-60"
							style:mask={mask(piece.image)}
						></span>
					</span>
					<span
						{@attach keep(turns, i)}
						class="absolute inset-0 rounded-lg [transform-style:preserve-3d]"
						style:transform="perspective({PERSPECTIVE}px) rotateY({REST}deg)"
					>
						{#each ['front', 'back'] as side (side)}
							<span
								class="absolute inset-0 [backface-visibility:hidden]"
								style:transform={side === 'back' ? 'rotateY(180deg)' : undefined}
							>
								<RailHanger hang={piece.hang} />
								{#if side === 'front'}
									<span {@attach keep(drapes, i)} class="drape absolute inset-0 origin-top">
										<img
											src={piece.image}
											alt=""
											draggable="false"
											class="pointer-events-none absolute inset-0 size-full object-contain object-top select-none"
										/>
										<span
											{@attach keep(shades, i)}
											class="shade pointer-events-none absolute inset-0 bg-black"
											style:mask={mask(piece.image)}
										></span>
									</span>
								{:else}
									<span class="drape-back absolute inset-0 origin-top">
										<img
											src={piece.image}
											alt=""
											draggable="false"
											class="pointer-events-none absolute inset-0 size-full object-contain object-top select-none"
										/>
									</span>
								{/if}
							</span>
						{/each}
					</span>
					<span
						{@attach keep(tags, i)}
						aria-hidden="true"
						class="pointer-events-none absolute left-1/2 origin-top"
						style:top="{(32 / VB_H) * size.h}px"
						style:transform="rotate(-12deg)"
					>
						<span class="bg-foreground/35 block h-3.5 w-px translate-x-0.75"></span>
						<span
							class="bg-tag text-tag-foreground relative block translate-x-0.75 rounded-sm px-2 pt-2.5 pb-1 text-xs leading-none font-semibold whitespace-nowrap tabular-nums shadow-md"
						>
							<span
								class="bg-tag-foreground/30 absolute top-1 left-1/2 size-1 -translate-x-1/2 rounded-full"
							></span>
							{formatMoney(piece.price, PLATFORM_MONEY)}
						</span>
					</span>
				</span>
			</button>
		{/each}
	</div>

	{#if size.carousel && count > 1}
		<div class="relative z-10 mt-1 flex justify-center gap-1.5" role="group" aria-label="Ver">
			{#each pieces as piece, i (piece.id)}
				<button
					type="button"
					aria-label="Ver {piece.name}"
					aria-current={dot === i}
					onclick={() => {
						stop();
						choose(i);
					}}
					class={cn(
						'focus-visible:ring-ring h-1.5 rounded-full outline-none transition-[width,background-color] duration-300 focus-visible:ring-2 motion-reduce:transition-none',
						dot === i ? 'bg-foreground w-6' : 'bg-foreground/25 hover:bg-foreground/45 w-1.5'
					)}
				></button>
			{/each}
		</div>
	{/if}

	<div class="relative z-10 flex flex-col items-center gap-4 px-6 pt-4 pb-2 text-center">
		<div id="{uid}-caption" aria-live="polite" class="min-h-13">
			{#key current?.id}
				<p
					class="animate-in fade-in text-base font-medium [animation-duration:300ms] motion-reduce:animate-none"
				>
					{current ? current.name : caption}
				</p>
				{#if current}
					<p class="text-muted-foreground mx-auto mt-1 max-w-[42ch] text-sm leading-relaxed">
						{current.description}
					</p>
				{/if}
			{/key}
		</div>
		{@render action?.()}
	</div>

	{#if openIndex !== null && pieces[openIndex]}
		{@const index = openIndex}
		<RailDetail
			{uid}
			piece={pieces[index]}
			{index}
			total={count}
			{reduced}
			source={() => turns[index]?.getBoundingClientRect() ?? null}
			onlift={(up) => (lifted = up ? index : null)}
			onclose={close}
		/>
	{/if}
</div>

<style>
	/* El tubo cromado y sus soportes. */
	.tube {
		background: linear-gradient(
			to bottom,
			color-mix(in oklab, var(--muted-foreground) 35%, white) 0%,
			white 18%,
			color-mix(in oklab, var(--muted-foreground) 70%, white) 38%,
			var(--muted-foreground) 62%,
			color-mix(in oklab, var(--muted-foreground) 55%, black) 100%
		);
		box-shadow: 0 1px 0 color-mix(in oklab, var(--foreground) 18%, transparent);
	}

	.tube-grain {
		background: repeating-linear-gradient(
			90deg,
			transparent 0 2px,
			color-mix(in oklab, white 40%, transparent) 2px 3px,
			transparent 3px 7px
		);
	}

	.bracket {
		background: linear-gradient(
			to right,
			color-mix(in oklab, var(--muted-foreground) 60%, white),
			var(--muted-foreground) 55%,
			color-mix(in oklab, var(--muted-foreground) 60%, black)
		);
		box-shadow: 0 3px 6px color-mix(in oklab, var(--foreground) 18%, transparent);
	}

	/* La tela se queda atrás cuando el gancho se mece (`--drape`), y la luz
	   cae según el giro (`--shade`). */
	.drape {
		transform: skewX(var(--drape, 0deg));
	}

	.drape-back {
		transform: skewX(calc(var(--drape, 0deg) * -1));
	}

	.shade {
		opacity: var(--shade, 0.2);
	}
</style>
