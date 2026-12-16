<script lang="ts">
	// Tipos
	import type { SellingCountry } from '$lib/domain/countries';

	// Componentes
	import { Label } from '$lib/components/atoms/label';

	// Dominio
	import { sellingLine } from '$lib/domain/countries';

	// Utilidades
	import { cn } from '$lib/utils';

	/**
	 * El país de la tienda, con la moneda en que va a vender.
	 *
	 * Un `<select>` nativo, como el indicativo de `PhoneField`: el registro
	 * funciona sin JavaScript y el de shadcn no envía nada sin él. Lleva los
	 * tokens del átomo `Input` para que no se note la diferencia.
	 */
	interface Props {
		name: string;
		label: string;
		countries: readonly SellingCountry[];
		/** Código ISO del país elegido. */
		value?: string;
		error?: string | null;
		onchange?: (code: string) => void;
	}

	let { name, label, countries, value = $bindable(''), error = null, onchange }: Props = $props();

	const selected = $derived(countries.find((country) => country.code === value));
	const describedBy = $derived(error ? `${name}-error` : selected ? `${name}-hint` : undefined);
</script>

<div class="space-y-2">
	<Label for={name}>{label}</Label>

	<select
		id={name}
		{name}
		bind:value
		onchange={() => onchange?.(value)}
		aria-invalid={error ? 'true' : undefined}
		aria-describedby={describedBy}
		class={cn(
			'border-input focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 h-8 w-full rounded-lg border bg-transparent px-2.5 py-1 text-base outline-none transition-colors focus-visible:ring-3 md:text-sm'
		)}
	>
		{#each countries as country (country.code)}
			<option value={country.code}>{country.name}</option>
		{/each}
	</select>

	{#if error}
		<p id="{name}-error" class="text-destructive text-xs">{error}</p>
	{:else if selected}
		<p id="{name}-hint" class="text-muted-foreground text-xs">{sellingLine(selected)}</p>
	{/if}
</div>
