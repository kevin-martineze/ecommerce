<!--
@component
La descripción de una página del panel, al comienzo del contenido. El título
va en la barra de arriba (`PageHeader` con `variant="bar"`).
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	interface Props {
		eyebrow?: string;
		description?: string;
		/** Texto de ayuda largo, debajo de la descripción. */
		children?: Snippet;
	}

	let { eyebrow, description, children }: Props = $props();
</script>

<div class="text-muted-foreground max-w-2xl space-y-1 text-sm">
	{#if eyebrow}
		<p class="text-foreground font-medium">{eyebrow}</p>
	{/if}
	{#if description}
		<p>{description}</p>
	{/if}
	{#if children}{@render children()}{/if}
</div>
