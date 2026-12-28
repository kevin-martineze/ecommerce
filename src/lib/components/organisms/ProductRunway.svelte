<!--
@component
La pasarela de productos de Galería: una pieza grande al centro y las
vecinas asomando a los lados, como objetos en una sala. Se desliza con el
dedo o con las flechas, y el contador dice en cuál vas.

Las medidas van en `cqw` contra el propio carril: el relleno de los lados es
justo el que deja la primera y la última pieza en el centro.
-->
<script lang="ts">
	// Tipos
	import type { ProductCard } from '$lib/domain/catalog';

	// Iconos
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import ProductCardItem from '$lib/components/molecules/ProductCardItem.svelte';

	interface Props {
		products: ProductCard[];
		/** Lo que anuncia el lector de pantalla al entrar a la pasarela. */
		label: string;
	}

	let { products, label }: Props = $props();

	let track = $state<HTMLDivElement | null>(null);
	let current = $state(0);

	/** El paso entre piezas: el ancho de una más el espacio entre ellas. */
	function stepOf(node: HTMLDivElement): number {
		const [first, second] = node.children;
		if (!(first instanceof HTMLElement)) return node.clientWidth;
		if (!(second instanceof HTMLElement)) return first.offsetWidth;

		return second.offsetLeft - first.offsetLeft;
	}

	function onScroll() {
		if (!track) return;

		const index = Math.round(track.scrollLeft / stepOf(track));
		current = Math.min(Math.max(index, 0), products.length - 1);
	}

	function go(direction: 1 | -1) {
		if (!track) return;

		track.scrollBy({ left: direction * stepOf(track), behavior: 'smooth' });
	}

	/** "03 / 08": con dos cifras el contador no salta de ancho al pasar de 9 a 10. */
	const pad = (value: number) => String(value).padStart(2, '0');
</script>

<section class="product-runway" aria-label={label}>
	<div
		bind:this={track}
		onscroll={onScroll}
		class="product-runway-track flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 motion-reduce:scroll-auto md:gap-12"
	>
		{#each products as product (product.id)}
			<div class="product-runway-item shrink-0 snap-center">
				<ProductCardItem {product} />
			</div>
		{/each}
	</div>

	<div class="mt-6 flex items-center justify-between gap-4">
		<p class="text-muted-foreground text-xs tracking-widest tabular-nums" aria-live="polite">
			{pad(current + 1)} / {pad(products.length)}
		</p>

		<div class="flex gap-2">
			<Button
				type="button"
				variant="outline"
				size="icon"
				aria-label="Ver la anterior"
				disabled={current === 0}
				onclick={() => go(-1)}
			>
				<ChevronLeft class="size-4" />
			</Button>
			<Button
				type="button"
				variant="outline"
				size="icon"
				aria-label="Ver la siguiente"
				disabled={current === products.length - 1}
				onclick={() => go(1)}
			>
				<ChevronRight class="size-4" />
			</Button>
		</div>
	</div>
</section>
