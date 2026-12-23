<!--
@component
Un módulo del panel con vista previa en vivo: el formulario a la izquierda y
la tienda de verdad a la derecha, pegada mientras se recorre el formulario.
En celular, un botón abre la tienda en una hoja.

La página pone el formulario (con su `action` y su `use:enhance`) y el
borrador que sale de su ViewModel.
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';
	import type { StorefrontDraft } from '$lib/domain/preview';

	// Componentes
	import { useAppShell } from '$lib/components/layouts/app-shell';
	import PageLayout from '$lib/components/layouts/PageLayout.svelte';
	import PageHeader from '$lib/components/molecules/PageHeader.svelte';
	import PageIntro from '$lib/components/molecules/PageIntro.svelte';
	import PreviewPanel from '$lib/components/organisms/PreviewPanel.svelte';
	import PreviewSheet from '$lib/components/organisms/PreviewSheet.svelte';

	interface Props {
		title: string;
		description?: string;
		back?: { href: string; label: string };
		actions?: Snippet;
		intro?: Snippet;
		/** La página de la tienda que carga el iframe. */
		src: string;
		/** Lo que se le manda a la tienda en cada cambio. */
		draft: StorefrontDraft;
		/** El título del iframe y de la hoja del celular: «Así se ve tu cupón». */
		previewTitle: string;
		/** La cabecera se queda arriba desde `md` (por defecto); `false` la apaga. */
		stickyHeader?: boolean;
		/** A todo el ancho, antes del formulario: el listado del módulo. */
		lead?: Snippet;
		children: Snippet;
	}

	let {
		title,
		description,
		back,
		actions,
		intro,
		src,
		draft,
		previewTitle,
		stickyHeader,
		lead,
		children
	}: Props = $props();

	// En el panel el título va en la barra y la descripción, en el contenido.
	const shell = useAppShell();
	const hasIntro = $derived(Boolean(description || intro));
</script>

{#snippet introBlock()}
	<PageIntro {description} children={intro} />
{/snippet}

<PageLayout
	asideWidth="half"
	asideOnMobile={false}
	{stickyHeader}
	{lead}
	intro={shell && hasIntro ? introBlock : undefined}
>
	{#snippet header()}
		{#if shell}
			<PageHeader variant="bar" {title} {back} {actions} start={shell.start} end={shell.end} />
		{:else}
			<PageHeader {title} {description} {back} {actions} children={intro} />
		{/if}
	{/snippet}

	{#snippet aside()}
		<PreviewPanel {src} {draft} title={previewTitle} />
	{/snippet}

	{@render children()}
</PageLayout>

<PreviewSheet {src} {draft} title={previewTitle} />
