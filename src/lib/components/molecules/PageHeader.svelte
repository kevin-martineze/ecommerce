<!--
@component
La cabecera de una página: volver, título, descripción y acciones. Un solo
`h1` por página, siempre aquí.

Con `variant="bar"` es la barra de título del panel (`site-header` de shadcn):
una línea baja con lo que pone el cascarón a cada lado. Ahí la descripción no
cabe: la pinta `PageIntro` en el contenido.
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	// Iconos
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';

	// Componentes
	import { Button } from '$lib/components/atoms/button';

	// Utilidades
	import { cn } from '$lib/utils';

	interface Props {
		title: string;
		/** Una línea corta debajo del título. Para más texto, `children`. */
		description?: string;
		/** Una palabra encima del título: «Primer paso». */
		eyebrow?: string;
		/** El enlace para volver al listado. */
		back?: { href: string; label: string };
		/** Algo pegado al título: el estado de una tienda, de un pedido. */
		badge?: Snippet;
		/** Botones y filtros a la derecha del título. */
		actions?: Snippet;
		/** Texto de ayuda largo, debajo de la descripción. */
		children?: Snippet;
		variant?: 'page' | 'bar';
		/** Solo en la barra: el botón de la barra lateral. */
		start?: Snippet;
		/** Solo en la barra: lo que va después de las acciones. */
		end?: Snippet;
		class?: string;
	}

	let {
		title,
		description,
		eyebrow,
		back,
		badge,
		actions,
		children,
		variant = 'page',
		start,
		end,
		class: className
	}: Props = $props();
</script>

{#if variant === 'bar'}
	<header
		class={cn(
			'flex min-h-12 flex-wrap items-center gap-x-1 gap-y-2 px-4 py-1.5 lg:gap-x-2 lg:px-6',
			className
		)}
	>
		{#if start}{@render start()}{/if}
		{#if back}
			<Button href={back.href} variant="ghost" size="icon-sm" aria-label={back.label}>
				<ArrowLeft />
			</Button>
		{/if}
		<h1 class="flex min-w-0 flex-1 items-center gap-2 text-base font-medium tracking-normal">
			<span class="truncate">{title}</span>
			{#if badge}{@render badge()}{/if}
		</h1>
		{#if actions}
			<div class="flex flex-wrap items-center gap-2 max-sm:order-last max-sm:w-full">
				{@render actions()}
			</div>
		{/if}
		{#if end}{@render end()}{/if}
	</header>
{:else}
	<header class={cn('flex flex-wrap items-start justify-between gap-3', className)}>
		<div class="min-w-0 space-y-1">
			{#if back}
				<a
					href={back.href}
					class="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
				>
					<ArrowLeft class="size-3" />
					{back.label}
				</a>
			{/if}
			{#if eyebrow}
				<p class="eyebrow">{eyebrow}</p>
			{/if}
			<h1 class="flex flex-wrap items-center gap-3 text-3xl">
				{title}
				{#if badge}{@render badge()}{/if}
			</h1>
			{#if description}
				<p class="text-muted-foreground max-w-2xl text-sm">{description}</p>
			{/if}
			{#if children}
				<div class="text-muted-foreground max-w-2xl space-y-1 text-sm">
					{@render children()}
				</div>
			{/if}
		</div>

		{#if actions}
			<div class="flex flex-wrap items-center gap-2">
				{@render actions()}
			</div>
		{/if}
	</header>
{/if}
