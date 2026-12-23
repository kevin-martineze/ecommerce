<!--
@component
Layout de las aplicaciones, el del bloque `dashboard-01` de shadcn: barra
lateral que se oculta y el contenido en un panel blanco con su propio scroll.

Modo app: la ventana nunca hace scroll; solo `main`. La barra lateral se ve
desde `md` y se oculta con el botón de la barra de título (o Ctrl/Cmd + B); en
celular es una hoja que abre el mismo botón. Al navegar, el contenido vuelve
arriba (la ventana no lo hace sola porque ya no es ella la que hace scroll).

La barra de título la pinta cada página (`PageLayout`) con lo que este layout
le deja en `useAppShell`: el botón de la barra lateral y `barEnd`.

Slots: `sidebar` (fijo, scroll propio en su contenido), `banner` (fijo, sobre
el contenido) y `children` (main, scroll).
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	// Svelte
	import { untrack } from 'svelte';

	// App
	import { afterNavigate } from '$app/navigation';

	// Componentes
	import { Separator } from '$lib/components/atoms/separator';
	import * as Sidebar from '$lib/components/atoms/sidebar';
	import SkipLink from './SkipLink.svelte';

	// Utilidades
	import { cn } from '$lib/utils';
	import { provideAppShell } from './app-shell';
	import { provideLayoutScroll } from './layout-scroll';

	interface Props {
		/** El contenido de la barra: `Sidebar.Header`, `Content` y `Footer`. */
		sidebar: Snippet;
		/** Al final de la barra de título de toda página. */
		barEnd?: Snippet;
		/** Avisos que van sobre el contenido y no se van con el scroll. */
		banner?: Snippet;
		children: Snippet;
		/** Cómo arranca la barra lateral: lo que quedó en la cookie. */
		sidebarOpen?: boolean;
		class?: string;
	}

	let { sidebar, barEnd, banner, children, sidebarOpen = true, class: className }: Props = $props();

	let open = $state(untrack(() => sidebarOpen));
	let main = $state<HTMLElement | null>(null);

	provideLayoutScroll(() => main);

	provideAppShell({
		get start() {
			return barStart;
		},
		get end() {
			return barEnd;
		}
	});

	afterNavigate(({ type, to }) => {
		// Atrás y adelante los maneja el navegador; un ancla la maneja el enlace.
		if (type === 'popstate' || to?.url.hash) return;

		main?.scrollTo({ top: 0 });
	});
</script>

{#snippet barStart()}
	<Sidebar.Trigger class="-ml-1" />
	<Separator orientation="vertical" class="mx-2 data-[orientation=vertical]:h-4" />
{/snippet}

<Sidebar.Provider
	bind:open
	data-layout="app-shell"
	class={cn('h-dvh min-h-0 overflow-hidden', className)}
	style="--sidebar-width: calc(var(--spacing) * 72)"
>
	<SkipLink target="main-content" />

	<Sidebar.Root variant="inset" collapsible="offcanvas" data-scroll="fixed">
		{@render sidebar()}
	</Sidebar.Root>

	<Sidebar.Inset>
		{#if banner}
			<div data-slot="banner" data-scroll="fixed">
				{@render banner()}
			</div>
		{/if}

		<main
			bind:this={main}
			id="main-content"
			tabindex="-1"
			data-slot="main"
			data-scroll="scroll"
			class="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none"
		>
			{@render children()}
		</main>
	</Sidebar.Inset>
</Sidebar.Provider>
