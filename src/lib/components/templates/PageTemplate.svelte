<!--
@component
Una página del panel o de la plataforma: `PageLayout` con la cabecera armada
(volver, título, descripción, acciones). La página pone el contenido y, si la
necesita, una columna al lado.
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	// Componentes
	import { useAppShell } from '$lib/components/layouts/app-shell';
	import PageLayout from '$lib/components/layouts/PageLayout.svelte';
	import PageHeader from '$lib/components/molecules/PageHeader.svelte';
	import PageIntro from '$lib/components/molecules/PageIntro.svelte';

	interface Props {
		title: string;
		description?: string;
		eyebrow?: string;
		back?: { href: string; label: string };
		/** Algo pegado al título: el estado de una tienda, de un pedido. */
		badge?: Snippet;
		/** Botones y filtros a la derecha del título. */
		actions?: Snippet;
		/** Texto de ayuda largo, bajo la descripción. */
		intro?: Snippet;
		children: Snippet;
		aside?: Snippet;
		width?: 'default' | 'narrow' | 'full';
		/** La cabecera se queda arriba desde `md` (por defecto); `false` la apaga. */
		stickyHeader?: boolean;
	}

	let {
		title,
		description,
		eyebrow,
		back,
		badge,
		actions,
		intro,
		children,
		aside,
		width,
		stickyHeader
	}: Props = $props();

	// En el panel el título va en la barra y la descripción, en el contenido.
	const shell = useAppShell();
	const hasIntro = $derived(Boolean(description || eyebrow || intro));
</script>

{#snippet introBlock()}
	<PageIntro {eyebrow} {description} children={intro} />
{/snippet}

<PageLayout {aside} {width} {stickyHeader} intro={shell && hasIntro ? introBlock : undefined}>
	{#snippet header()}
		{#if shell}
			<PageHeader
				variant="bar"
				{title}
				{back}
				{badge}
				{actions}
				start={shell.start}
				end={shell.end}
			/>
		{:else}
			<PageHeader {title} {description} {eyebrow} {back} {badge} {actions} children={intro} />
		{/if}
	{/snippet}

	{@render children()}
</PageLayout>
