<script lang="ts">
	// Tipos
	import type { SellingCountry } from '$lib/domain/countries';

	// Componentes
	import ChoiceTile from '$lib/components/molecules/ChoiceTile.svelte';

	// Dominio
	import { currencyLine } from '$lib/domain/countries';

	/**
	 * El país de la tienda, con la moneda en que va a vender.
	 *
	 * Son pocos países, así que van todos a la vista, como los planes: una
	 * tarjeta por país con su moneda, en vez de un `<select>` que los esconde.
	 * Cada tarjeta es un radio de verdad (`ChoiceTile`): el registro funciona
	 * sin JavaScript y el teclado recorre el grupo con las flechas.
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
</script>

<!-- El `change` de los radios sube hasta aquí cuando `bind:group` ya cambió `value`. -->
<fieldset
	class="space-y-3"
	aria-describedby={error ? `${name}-error` : undefined}
	onchange={() => onchange?.(value)}
>
	<legend class="mb-3 text-sm font-medium">{label}</legend>

	<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
		{#each countries as country (country.code)}
			<ChoiceTile
				{name}
				value={country.code}
				bind:group={value}
				label={country.name}
				hint={currencyLine(country)}
			/>
		{/each}
	</div>

	{#if error}
		<p id="{name}-error" class="text-destructive text-xs">{error}</p>
	{/if}
</fieldset>
