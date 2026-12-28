<script lang="ts">
	// Svelte
	import { onMount } from 'svelte';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import GloberceMark from '$lib/components/molecules/GloberceMark.svelte';
	import ThemeToggle from '$lib/components/molecules/ThemeToggle.svelte';

	// Utilidades
	import { cn } from '$lib/utils';

	/**
	 * La cabecera del sitio comercial, con la misma mecánica que la de Globin
	 * (que viene de «Morphing Scroll Navbar», 21st.dev). Tres estados, según el
	 * scroll:
	 *
	 * - Arriba del todo es una barra sin fondo, alineada a los bordes de la
	 *   portada.
	 * - Al bajar se despega y flota como una cápsula de papel translúcido.
	 * - Mientras se sigue bajando, la cápsula se angosta y guarda los enlaces;
	 *   al subir vuelven, antes de llegar arriba. Leer hacia abajo devuelve la
	 *   pantalla; buscar el menú lo devuelve.
	 *
	 * Una línea Botella de 2 px arriba marca cuánto se ha leído, y el enlace de
	 * la sección que está en pantalla se marca con `aria-current`.
	 *
	 * Fija y no sticky: el contenido se desplaza con transformaciones
	 * (ScrollSmoother), y un sticky dentro de él se movería con la página. El
	 * scroll de la ventana sigue siendo el real, así que `scrollY` vale.
	 *
	 * En celular y tableta los enlaces van en un panel a pantalla completa. Es
	 * hermano de la cápsula y no hijo: el `backdrop-filter` de la cápsula la
	 * volvería el bloque contenedor de lo fijo y encerraría el panel en ella.
	 */
	interface Props {
		signedIn: boolean;
	}

	let { signedIn }: Props = $props();

	const sections = [
		{ href: '#como-funciona', label: 'Cómo vende' },
		{ href: '#tu-tienda', label: 'Tu tienda' },
		{ href: '#incluye', label: 'Qué incluye' },
		{ href: '#precios', label: 'Precios' },
		{ href: '#preguntas', label: 'Preguntas' }
	];

	/** Más abajo que esto, bajar guarda los enlaces. */
	const COMPACT_FROM = 320;

	let floating = $state(false);
	let compact = $state(false);
	let progress = $state(0);
	let current = $state<string | null>(null);
	let menuOpen = $state(false);

	let toggle = $state<HTMLButtonElement>();
	let panel = $state<HTMLDivElement>();

	onMount(() => {
		const targets = sections
			.map((section) => ({
				href: section.href,
				element: document.getElementById(section.href.slice(1))
			}))
			.filter((item): item is { href: string; element: HTMLElement } => item.element !== null);

		let lastY = window.scrollY;
		let goingDown = false;
		let frame = 0;

		const update = () => {
			frame = 0;
			const y = window.scrollY;
			const delta = y - lastY;
			if (delta > 4) goingDown = true;
			else if (delta < -4) goingDown = false;
			lastY = y;

			floating = y > 8;
			compact = floating && goingDown && y > COMPACT_FROM;

			const max = document.documentElement.scrollHeight - window.innerHeight;
			progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

			// La sección cuyo borde de arriba ya pasó el primer tercio de la
			// ventana.
			const marker = window.innerHeight * 0.34;
			let active: string | null = null;
			for (const { href, element } of targets) {
				if (element.getBoundingClientRect().top <= marker) active = href;
			}
			current = active;
		};

		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		update();

		return () => {
			window.removeEventListener('scroll', onScroll);
			cancelAnimationFrame(frame);
		};
	});

	function setMenu(open: boolean, returnFocus = true) {
		menuOpen = open;
		if (open) {
			// Espera a que el panel deje de estar oculto para enfocarlo.
			requestAnimationFrame(() => panel?.querySelector('a')?.focus());
		} else if (returnFocus) {
			toggle?.focus();
		}
	}

	// Con el panel abierto la página de atrás no se mueve.
	$effect(() => {
		document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
		return () => {
			document.documentElement.style.overflow = '';
		};
	});

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) setMenu(false);
	}
</script>

<svelte:window onkeydown={onKeydown} />

<div class="progress bg-foreground" style:transform="scaleX({progress})" aria-hidden="true"></div>

<div class={cn('nav', floating && 'is-floating', compact && 'is-compact')}>
	<div class="shell text-foreground">
		<a href="/" class="brand" aria-label="Globerce, inicio">
			<GloberceMark size={32} label="" />
			<span aria-hidden="true">Globerce</span>
		</a>

		<nav aria-label="Secciones" class="links text-muted-foreground">
			{#each sections as section (section.href)}
				<a
					href={section.href}
					aria-current={current === section.href ? 'location' : undefined}
					class="hover:text-foreground aria-[current=location]:text-foreground"
				>
					{section.label}
				</a>
			{/each}
		</nav>

		<div class="flex flex-none items-center gap-2">
			<ThemeToggle />
			{#if signedIn}
				<Button href="/admin" class="hidden h-10 px-5 md:inline-flex">Ir a mi panel</Button>
			{:else}
				<Button
					href="/admin/login"
					variant="ghost"
					class={cn('hidden h-10 px-4 sm:inline-flex', compact && 'sm:hidden')}
				>
					Entrar
				</Button>
				<Button href="/signup" class="hidden h-10 px-5 md:inline-flex">Empieza gratis</Button>
			{/if}

			<!-- Con nombre y no solo un ícono: el nombre dice qué va a pasar. -->
			<button
				bind:this={toggle}
				type="button"
				aria-expanded={menuOpen}
				aria-controls="menu-movil"
				onclick={() => setMenu(!menuOpen)}
				class="menu-toggle border-border focus-visible:ring-ring flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-semibold outline-none focus-visible:ring-2 lg:hidden"
			>
				{menuOpen ? 'Cerrar' : 'Menú'}
				<span class="bars" aria-hidden="true">
					<span></span>
					<span></span>
				</span>
			</button>
		</div>
	</div>
</div>

<div
	bind:this={panel}
	id="menu-movil"
	hidden={!menuOpen}
	class="panel bg-background text-foreground fixed inset-0 z-40 flex-col overflow-y-auto overscroll-contain pt-24 lg:hidden"
>
	<nav
		aria-label="Secciones"
		class="mx-auto flex w-full max-w-[88rem] flex-1 flex-col justify-center px-4 py-6 sm:px-6"
	>
		{#each sections as section (section.href)}
			<a
				href={section.href}
				onclick={() => setMenu(false, false)}
				class="border-border border-b py-5 text-[clamp(1.75rem,8vw,2.5rem)] font-semibold tracking-tight"
			>
				{section.label}
			</a>
		{/each}
	</nav>

	<div
		class="border-border mx-auto flex w-full max-w-[88rem] flex-wrap items-center gap-3 border-t px-4 py-7 sm:px-6"
	>
		{#if signedIn}
			<Button href="/admin" size="lg" class="h-12 px-7 text-base">Ir a mi panel</Button>
		{:else}
			<Button href="/signup" size="lg" class="h-12 px-7 text-base">Empieza gratis</Button>
			<Button href="/admin/login" variant="outline" size="lg" class="h-12 px-7 text-base">
				Entrar
			</Button>
		{/if}
	</div>
</div>

<style>
	.progress {
		position: fixed;
		inset: 0 0 auto;
		z-index: 60;
		height: 2px;
		transform-origin: 0 50%;
		will-change: transform;
	}

	/* La caja de la cabecera es de `StackedLayout`; esta capa no debe tapar
	   clics fuera de la cápsula. Va sobre el panel, que comparte la caja: si
	   no, el panel abierto taparía el botón que lo cierra. */
	.nav {
		position: relative;
		z-index: 50;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}

	/* Quieta, la cápsula es el ancho de la portada: la marca y el botón caen
	   sobre los bordes del titular. Flotando, se despega. */
	.shell {
		pointer-events: auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		width: 100%;
		max-width: 88rem;
		height: 5rem;
		padding-inline: 1rem;
		border: 1px solid transparent;
		border-radius: 1.4rem;
	}

	@media (min-width: 640px) {
		.shell {
			padding-inline: 1.5rem;
		}
	}

	@media (min-width: 1024px) {
		.shell {
			padding-inline: 2.5rem;
		}
	}

	.nav.is-floating {
		padding-inline: 0.75rem;
	}

	.nav.is-floating .shell {
		max-width: 66rem;
		height: 4rem;
		margin-top: 0.75rem;
		padding-inline: 1.1rem 0.5rem;
		border-color: color-mix(in oklab, var(--foreground) 9%, transparent);
		/* Casi opaca: sobre la banda Botella, una mezcla más clara se vuelve
		   gris y le baja el contraste a los enlaces. */
		background: color-mix(in oklab, var(--background) 92%, transparent);
		backdrop-filter: saturate(170%) blur(16px);
		box-shadow: 0 14px 40px -22px color-mix(in oklab, var(--foreground) 55%, transparent);
	}

	.nav.is-compact .shell {
		max-width: 30rem;
		height: 3.5rem;
	}

	.brand {
		display: flex;
		flex: none;
		align-items: center;
		gap: 0.5rem;
		font-size: 1.25rem;
		font-weight: 600;
		letter-spacing: -0.025em;
	}

	.links {
		display: none;
	}

	@media (min-width: 1024px) {
		.links {
			display: flex;
			gap: 1.75rem;
			max-width: 44rem;
			overflow: hidden;
			/* Aire para el subrayado, que va debajo del texto. */
			padding-block: 0.4rem;
		}
	}

	.nav.is-compact .links {
		max-width: 0;
		gap: 0;
		opacity: 0;
		transform: translateY(-8px);
		pointer-events: none;
		visibility: hidden;
	}

	.links a {
		position: relative;
		font-size: 0.9rem;
		font-weight: 500;
		white-space: nowrap;
	}

	.links a::after {
		content: '';
		position: absolute;
		inset: auto 0 -0.3rem;
		height: 2px;
		border-radius: 2px;
		background: var(--foreground);
		transform: scaleX(0);
		transform-origin: 0 50%;
	}

	.links a:hover::after,
	.links a[aria-current='location']::after {
		transform: scaleX(1);
	}

	/* Solo se mueve para quien no pidió quietud. */
	@media (prefers-reduced-motion: no-preference) {
		.nav {
			transition: padding 0.38s ease;
		}

		.shell {
			transition:
				max-width 0.5s cubic-bezier(0.34, 1.32, 0.5, 1),
				height 0.38s cubic-bezier(0.34, 1.2, 0.5, 1),
				margin-top 0.38s ease,
				padding 0.38s ease,
				background-color 0.3s ease,
				border-color 0.3s ease,
				box-shadow 0.4s ease;
		}

		.links {
			transition:
				max-width 0.45s cubic-bezier(0.34, 1.2, 0.5, 1),
				opacity 0.28s ease,
				transform 0.3s ease,
				gap 0.35s ease;
		}

		.links a {
			transition: color 0.15s ease;
		}

		.links a::after {
			transition: transform 0.28s cubic-bezier(0.2, 0.7, 0.2, 1);
		}

		.bars span {
			transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
		}
	}

	.bars {
		position: relative;
		display: block;
		width: 1rem;
		height: 0.75rem;
	}

	.bars span {
		position: absolute;
		left: 0;
		display: block;
		width: 100%;
		height: 1.5px;
		background: currentColor;
	}

	.bars span:first-child {
		top: 0.2rem;
	}

	.bars span:last-child {
		bottom: 0.2rem;
	}

	.menu-toggle[aria-expanded='true'] .bars span:first-child {
		transform: translateY(0.175rem) rotate(45deg);
	}

	.menu-toggle[aria-expanded='true'] .bars span:last-child {
		transform: translateY(-0.175rem) rotate(-45deg);
	}

	/* `hidden` es una regla del navegador: sin esto, el `flex` lo pisaría y
	   el panel saldría abierto. */
	.panel:not([hidden]) {
		display: flex;
	}
</style>
