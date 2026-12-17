<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	// Svelte
	import { onMount } from 'svelte';

	/**
	 * Desplazamiento suavizado, con GSAP.
	 *
	 * Usa ScrollSmoother, que mueve el contenido con transformaciones en vez de
	 * dejar que el navegador desplace la página. Eso da la inercia, pero tiene
	 * tres consecuencias que este componente resuelve:
	 *
	 * - Nada con `position: fixed` o `sticky` puede vivir aquí dentro: se
	 *   movería con el contenido. La cabecera va fuera, fija.
	 * - Los enlaces a `#ancla` saltarían en seco. Se interceptan y se mandan al
	 *   suavizador, descontando lo que tapa la cabecera.
	 * - Quien pidió al sistema reducir el movimiento no recibe inercia. La
	 *   página funciona igual, solo que quieta.
	 *
	 * GSAP se carga dentro de `onMount` y no arriba: así no entra en el
	 * render del servidor ni en el paquete de las páginas que no lo usan.
	 *
	 * Las secciones no entran con animación al bajar: el sitio comercial
	 * guarda el movimiento para un solo momento, el comercial de la portada.
	 */
	interface Props {
		children: Snippet;
		/** Lo que ocupa la cabecera fija, para que un ancla no quede debajo. */
		offset?: number;
	}

	let { children, offset = 72 }: Props = $props();

	let wrapper = $state<HTMLDivElement>();
	let content = $state<HTMLDivElement>();

	onMount(() => {
		if (!wrapper || !content) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// La carga es asíncrona: si la página se abandona antes de que llegue,
		// no hay que montar nada sobre un DOM que ya no está.
		let isCancelled = false;
		let clear = () => {};

		const rootWrapper = wrapper;
		const rootContent = content;

		void (async () => {
			const [{ gsap }, { ScrollTrigger }, { ScrollSmoother }] = await Promise.all([
				import('gsap'),
				import('gsap/ScrollTrigger'),
				import('gsap/ScrollSmoother')
			]);

			if (isCancelled) return;

			gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

			const smoother = ScrollSmoother.create({
				wrapper: rootWrapper,
				content: rootContent,
				// Cuánto tarda en alcanzar la posición real, en segundos. Más
				// de 1.2 empieza a sentirse como que la página no obedece.
				smooth: 1.1,
				// Habilita `data-speed` para el paralaje suave del hero.
				effects: true,
				// En pantallas táctiles el desplazamiento nativo ya tiene
				// inercia; encima de él, la segunda se siente como retraso.
				smoothTouch: false
			});

			function goToAnchor(incomingEvent: MouseEvent) {
				if (!(incomingEvent.target instanceof Element)) return;

				const enlace = incomingEvent.target.closest<HTMLAnchorElement>('a[href^="#"]');

				if (!enlace || enlace.hash.length < 2) return;

				const scrollTarget = document.getElementById(decodeURIComponent(enlace.hash.slice(1)));

				if (!scrollTarget) return;

				incomingEvent.preventDefault();
				smoother.scrollTo(scrollTarget, true, `top ${offset}px`);
				// La dirección conserva el ancla: se puede copiar y compartir.
				history.replaceState(history.state, '', enlace.hash);
			}

			document.addEventListener('click', goToAnchor);

			// Si se llegó con un ancla en la dirección, se va allí una vez que
			// el contenido ya está montado sobre el suavizador.
			if (location.hash.length > 1) {
				const initial = document.getElementById(decodeURIComponent(location.hash.slice(1)));

				if (initial) smoother.scrollTo(initial, false, `top ${offset}px`);
			}

			clear = () => {
				document.removeEventListener('click', goToAnchor);
				ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
				smoother.kill();
			};
		})();

		return () => {
			isCancelled = true;
			clear();
		};
	});
</script>

<div bind:this={wrapper}>
	<div bind:this={content}>
		{@render children()}
	</div>
</div>
