<script lang="ts">
	// Dominio
	import { PLATFORM_MONEY } from '$lib/domain/money';

	// Utilidades
	import { cn } from '$lib/utils';
	import { formatMoney } from '$lib/utils/money';

	/**
	 * La etiqueta de precio que cuelga de cada foto de la vitrina: la
	 * dirección de la tienda, el producto y lo que cuesta.
	 *
	 * Tiene forma de etiqueta de verdad —la punta y el ojal a la izquierda—
	 * para que se lea como precio antes de leerla. El ojal deja ver la foto:
	 * es un hueco de la máscara, no un círculo pintado encima.
	 *
	 * Papel con letra Botella (`--tag`), como una etiqueta de cartulina. La
	 * separa de la foto una sombra, que va en el envoltorio: `clip-path` y
	 * `mask` recortarían la sombra si fuera en la misma etiqueta. `class` va
	 * al envoltorio, que es lo que se posiciona.
	 */
	interface Props {
		/** La dirección de la tienda, `casaoliva.globerce.store`. */
		host: string;
		product: string;
		/** En pesos. */
		price: number;
		class?: string;
	}

	let { host, product, price, class: className }: Props = $props();
</script>

<div class={cn('hang', className)}>
	<p class="tag bg-tag text-tag-foreground">
		<span class="block text-xs">{host}</span>
		<span class="mt-1 block font-semibold">{product}</span>
		<span class="block text-lg font-semibold tabular-nums"
			>{formatMoney(price, PLATFORM_MONEY)}</span
		>
	</p>
</div>

<style>
	.hang {
		width: max-content;
		filter: drop-shadow(0 8px 16px rgb(0 0 0 / 22%));
		/* Colgada, no pegada: apenas torcida. */
		rotate: -3deg;
	}

	.tag {
		/* La punta mide lo mismo que el margen hasta el ojal. */
		--tip: 0.9rem;
		--eyelet: 0.28rem;

		width: max-content;
		max-width: 15rem;
		padding: 0.7rem 1.1rem 0.75rem calc(var(--tip) + 1.1rem);
		line-height: 1.3;
		clip-path: polygon(var(--tip) 0, 100% 0, 100% 100%, var(--tip) 100%, 0 50%);
		mask: radial-gradient(
			circle at calc(var(--tip) + 0.15rem) 50%,
			transparent var(--eyelet),
			black calc(var(--eyelet) + 0.5px)
		);
	}
</style>
