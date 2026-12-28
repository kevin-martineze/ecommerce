<script lang="ts">
	// Tipos
	import type { Clip } from '$lib/config/clips';

	// Utilidades
	import { cn } from '$lib/utils';

	/**
	 * Un clip corto de una tienda trabajando, sin sonido y en bucle.
	 *
	 * Solo corre mientras se ve; fuera de la vista se pausa. No carga nada hasta que hace falta (`preload="none"`): mientras
	 * tanto, y con movimiento reducido, se ve su primer cuadro.
	 *
	 * Decorativo: el nombre de la tienda va al pie, en texto.
	 */
	interface Props {
		clip: Clip;
		class?: string;
	}

	let { clip, class: className }: Props = $props();

	let video = $state<HTMLVideoElement>();
	let visible = $state(false);

	const reduced = $derived(
		typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);

	$effect(() => {
		if (!video) return;
		const observer = new IntersectionObserver(
			(entries) => {
				visible = entries.some((entry) => entry.isIntersecting);
			},
			{ threshold: 0.3 }
		);
		observer.observe(video);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (!video) return;
		if (visible && !reduced) {
			// El navegador puede negarse (ahorro de datos): queda el primer cuadro.
			video.play().catch(() => {});
		} else {
			video.pause();
		}
	});
</script>

<video
	bind:this={video}
	src={clip.src}
	poster={clip.poster}
	width={clip.width}
	height={clip.height}
	muted
	loop
	playsinline
	preload="none"
	aria-hidden="true"
	class={cn('bg-muted object-cover', className)}
></video>
