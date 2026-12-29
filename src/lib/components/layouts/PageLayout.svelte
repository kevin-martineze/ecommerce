<!--
@component
Layout de una página dentro de otro layout (el del panel, el de la
plataforma): cabecera, contenido y, si hace falta, una columna al lado.

Desde `md` la cabecera se queda arriba mientras el contenido avanza. Sigue
siendo la misma región de scroll del layout padre: no hay una segunda. Lo que
pasa por debajo queda pegado bajo la cabecera, no detrás. Al bajar aparece una
línea inferior; en reposo no hay línea. En celular la cabecera se va con el
scroll. `stickyHeader={false}` la deja en el flujo normal.

Si el layout padre tiene barra que se queda arriba (`StackedLayout`, la de la
plataforma), la cabecera se pega debajo de ella (`--layout-header-h`), no
detrás. Su fondo es el de la superficie del layout padre (`--layout-surface`,
o `--background` si no la define), para no dibujar una caja de otro color.
La altura de la cabecera queda en `--page-header-h`: la columna lateral se
pega bajo las dos.

Dentro del panel (`AppShellLayout`) la cabecera es la barra de título de
shadcn: baja, a todo el ancho, con línea y siempre arriba, también en celular,
porque ahí vive el botón de la barra lateral. Lo largo de la cabecera va en
`intro`, y lo que va a todo el ancho antes de las columnas, en `lead`.

La columna `aside` se queda pegada desde `lg` mientras el contenido avanza; en
celular va debajo, salvo que la página la oculte y la ofrezca de otra forma.
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	// Utilidades
	import { cn } from '$lib/utils';
	import { useAppShell } from './app-shell';
	import { useLayoutScroll } from './layout-scroll';

	interface Props {
		/** La cabecera de la página: título, descripción, acciones. */
		header?: Snippet;
		/** Bajo la cabecera, dentro del contenido: la descripción de la página. */
		intro?: Snippet;
		/** A todo el ancho, antes de las columnas: el listado de un módulo con vista previa. */
		lead?: Snippet;
		children: Snippet;
		/** La columna lateral. */
		aside?: Snippet;
		/**
		 * El ancho de la columna: `sm` para notas y resúmenes, `half` para una
		 * vista previa que necesita casi la mitad de la pantalla.
		 */
		asideWidth?: 'sm' | 'half';
		/** En celular la columna no se pinta: la página la ofrece de otra forma. */
		asideOnMobile?: boolean;
		/**
		 * El ancho máximo de la página. Dentro del panel `default` ocupa todo el
		 * espacio: la barra lateral ya lo acota, y un tope dejaría un vacío al lado.
		 */
		width?: 'default' | 'narrow' | 'full';
		/** La cabecera se queda arriba desde `md`. Una página que no la necesite la apaga. */
		stickyHeader?: boolean;
		class?: string;
	}

	let {
		header,
		intro,
		lead,
		children,
		aside,
		asideWidth = 'sm',
		asideOnMobile = true,
		width = 'default',
		stickyHeader = true,
		class: className
	}: Props = $props();

	// La región de scroll del layout padre: la cabecera se pega dentro de ella.
	const scrollRegion = useLayoutScroll();

	const inShell = useAppShell() !== null;

	let headerHeight = $state(0);
	let stuck = $state(false);

	// La línea de la cabecera aparece solo cuando el contenido ya subió por debajo.
	$effect(() => {
		if (!header || !stickyHeader || inShell) return;

		const region = scrollRegion();
		if (!region) return;

		const onScroll = () => {
			stuck = region.scrollTop > 0;
		};

		// Con la ventana como región (`StackedLayout`), el evento llega a `window`.
		const target = region === document.scrollingElement ? window : region;

		onScroll();
		target.addEventListener('scroll', onScroll, { passive: true });
		return () => target.removeEventListener('scroll', onScroll);
	});
</script>

{#snippet body()}
	{#if intro}
		<div data-slot="intro" class="mb-4 md:mb-6">
			{@render intro()}
		</div>
	{/if}

	{#if lead}
		<div data-slot="lead" class="mb-4 md:mb-6">
			{@render lead()}
		</div>
	{/if}

	{#if aside}
		<div
			class={cn(
				'grid gap-6',
				asideWidth === 'sm' && 'lg:grid-cols-[minmax(0,1fr)_18rem]',
				asideWidth === 'half' && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]'
			)}
		>
			<div data-slot="content" data-scroll="scroll" class="min-w-0">
				{@render children()}
			</div>

			<aside
				data-slot="aside"
				data-scroll="fixed"
				class={cn(
					'lg:sticky lg:top-[calc(var(--layout-header-h,0px)+var(--page-header-h,0px)+1.5rem)] lg:self-start',
					!asideOnMobile && 'hidden lg:block'
				)}
			>
				{@render aside()}
			</aside>
		</div>
	{:else}
		<div data-slot="content" data-scroll="scroll">
			{@render children()}
		</div>
	{/if}
{/snippet}

{#if inShell}
	<div data-layout="page" style="--page-header-h: {headerHeight}px" class={className}>
		{#if header}
			<div
				data-slot="header"
				data-scroll="fixed"
				bind:offsetHeight={headerHeight}
				class="bg-background border-border sticky top-0 z-10 border-b"
			>
				{@render header()}
			</div>
		{/if}

		<div class={cn('px-4 py-4 md:py-6 lg:px-6', width === 'narrow' && 'max-w-3xl')}>
			{@render body()}
		</div>
	</div>
{:else}
	<div
		data-layout="page"
		style={header && stickyHeader ? `--page-header-h: ${headerHeight}px` : undefined}
		class={cn(
			'mx-auto w-full px-4 pb-8 sm:px-6',
			!header && 'pt-8',
			width === 'default' && 'max-w-6xl',
			width === 'narrow' && 'max-w-3xl',
			className
		)}
	>
		{#if header}
			<div
				data-slot="header"
				data-scroll="fixed"
				bind:offsetHeight={headerHeight}
				class={cn(
					'pt-8 pb-6',
					stickyHeader &&
						'bg-[var(--layout-surface,var(--background))] md:sticky md:top-[var(--layout-header-h,0px)] md:z-10 md:border-b',
					stickyHeader && (stuck ? 'md:border-border' : 'md:border-transparent')
				)}
			>
				{@render header()}
			</div>
		{/if}

		{@render body()}
	</div>
{/if}
