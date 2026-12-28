<!--
@component
La franja de Vibrante: las fotos de los productos pasando de lado a lado bajo
la portada, cada una con su precio como sticker. Es el único movimiento de la
portada.

La lista va dos veces seguidas: al llegar a la mitad, la animación vuelve al
principio sin que se note el salto. Se detiene con el cursor encima o con el
foco dentro, para que se pueda leer y entrar. Con movimiento reducido no se
mueve: queda una fila que se desliza con el dedo.
-->
<script lang="ts">
	// Tipos
	import type { ProductCard } from '$lib/domain/catalog';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		products: ProductCard[];
	}

	let { products }: Props = $props();

	const money = useMoney();

	const shown = $derived(products.filter((product) => product.images.length > 0));
	const loops = [0, 1];
</script>

{#if shown.length >= 4}
	<section class="product-marquee overflow-hidden py-10 md:py-14" aria-label="Productos">
		<div class="product-marquee-track flex w-max gap-4 md:gap-6">
			{#each loops as loop (loop)}
				{#each shown as product (product.id)}
					<a
						href="/shop/{product.slug}"
						class="group relative block w-40 shrink-0 md:w-56"
						aria-hidden={loop === 1 ? 'true' : undefined}
						tabindex={loop === 1 ? -1 : undefined}
					>
						<img
							src={product.images[0].url_thumb}
							alt={loop === 0 ? product.name : ''}
							class="aspect-[4/5] w-full rounded-[var(--radius)] object-cover"
							loading="lazy"
						/>
						<span
							class="bg-background text-foreground absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-semibold"
						>
							{money.format(product.price)}
						</span>
					</a>
				{/each}
			{/each}
		</div>
	</section>
{/if}
