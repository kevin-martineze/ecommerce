<script lang="ts">
	// Utilidades
	import { cn } from '$lib/utils';
	import { discountPercent } from '$lib/utils/money';
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		price: number;
		compareAtPrice?: number | null;
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	}

	let { price, compareAtPrice = null, size = 'md', class: className }: Props = $props();

	const money = useMoney();

	const percent = $derived(discountPercent(price, compareAtPrice));

	const sizeClass = {
		sm: 'text-sm',
		md: 'text-base',
		lg: 'text-xl'
	};
</script>

<div class={cn('price-tag flex flex-wrap items-baseline gap-2', sizeClass[size], className)}>
	<span class="tabular-nums">{money.format(price)}</span>

	{#if percent !== null && compareAtPrice !== null}
		<span class="text-muted-foreground text-xs line-through tabular-nums">
			{money.format(compareAtPrice)}
		</span>
		<span class="text-sale text-xs font-medium">-{percent}%</span>
	{/if}
</div>
