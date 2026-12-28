<!--
@component
Una cifra del Resumen, como las `section-cards` de shadcn: el nombre, el
número, cuánto cambió y una línea que lo explica. Sin `trend` no hay
insignia: solo se compara cuando hay con qué.
-->
<script lang="ts">
	// Iconos
	import TrendingDown from '@lucide/svelte/icons/trending-down';
	import TrendingUp from '@lucide/svelte/icons/trending-up';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import * as Card from '$lib/components/atoms/card';

	// Utilidades
	import { cn } from '$lib/utils';

	interface Props {
		label: string;
		value: string;
		/** El cambio como fracción: 0.12 es 12 % más. */
		trend?: number | null;
		headline: string;
		detail: string;
		/** Pide atención: la línea va en el color de alerta. */
		alert?: boolean;
		href?: string;
	}

	let { label, value, trend = null, headline, detail, alert = false, href }: Props = $props();

	const TrendIcon = $derived(trend !== null && trend < 0 ? TrendingDown : TrendingUp);

	const percent = new Intl.NumberFormat('es-CO', {
		style: 'percent',
		maximumFractionDigits: 1,
		signDisplay: 'exceptZero'
	});
</script>

<Card.Root
	class="@container/card from-primary/5 to-card bg-gradient-to-t shadow-xs [--card-spacing:--spacing(6)]"
>
	<Card.Header>
		<Card.Description>{label}</Card.Description>
		<Card.Title class="col-span-full text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
			{value}
		</Card.Title>
		{#if trend !== null}
			<Card.Action class="row-span-1">
				<Badge variant="outline">
					<TrendIcon />
					{percent.format(trend)}
				</Badge>
			</Card.Action>
		{/if}
	</Card.Header>
	<Card.Footer
		class="flex-col items-start gap-1.5 border-t-0 bg-transparent pt-0 text-sm @[250px]/card:pt-0"
	>
		<div class={cn('flex gap-2 font-medium', alert && 'text-sale')}>
			{#if href}
				<a {href} class="underline-offset-4 hover:underline">{headline}</a>
			{:else}
				{headline}
			{/if}
			{#if trend !== null}<TrendIcon class="size-4 flex-none" aria-hidden="true" />{/if}
		</div>
		<div class="text-muted-foreground">{detail}</div>
	</Card.Footer>
</Card.Root>
