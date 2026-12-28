<script lang="ts">
	// Tipos
	import type { PublicProductImage as ProductImageType } from '$lib/domain/catalog';

	// Componentes
	import ProductImage from '$lib/components/molecules/ProductImage.svelte';

	// Utilidades
	import { cn } from '$lib/utils';

	interface Props {
		images: ProductImageType[];
		productName: string;
		/** Slug de el producto: nombra la transición compartida con la grilla. */
		productSlug?: string;
		/** Al elegir color se salta a la primera foto de ese color. */
		activeValueId: string | null;
		/**
		 * En computador, todas las fotos una debajo de otra mientras la
		 * información queda fija al lado, como las páginas de una revista.
		 * Atelier y Maison. En celular sigue la foto grande con miniaturas.
		 */
		stacked?: boolean;
	}

	let { images, productName, productSlug, activeValueId, stacked = false }: Props = $props();

	const transitionName = $derived(
		productSlug ? `producto-${productSlug.replace(/[^a-z0-9]/g, '-')}` : 'none'
	);

	// Fotos del color elegido; si ese color no tiene fotos propias, se muestran todas.
	const visible = $derived.by(() => {
		if (!activeValueId) return images;

		const filtered = images.filter((image) => image.option_value_id === activeValueId);
		return filtered.length > 0 ? filtered : images;
	});

	let selected = $state(0);

	// Al cambiar el set de fotos volvemos a la primera para no quedar fuera de rango.
	$effect(() => {
		void visible;
		selected = 0;
	});

	const current = $derived(visible.at(selected) ?? visible.at(0) ?? null);
</script>

<!-- `product-gallery` es el gancho con que una plantilla viste las fotos desde
     `app.css`, igual que `product-card` en la tarjeta. -->
{#if stacked && visible.length > 1}
	<!-- Solo en computador: la galería de abajo se esconde ahí. -->
	<div class="product-gallery hidden gap-4 lg:grid">
		{#each visible as image, index (image.id)}
			<div style={index === 0 ? `view-transition-name: ${transitionName}` : undefined}>
				<ProductImage
					src={image.url_full}
					srcset="{image.url_card} 800w, {image.url_full} 1600w"
					sizes="55vw"
					alt={image.alt ?? productName}
					lqip={image.lqip}
					eager={index === 0}
					ratio="portrait"
				/>
			</div>
		{/each}
	</div>
{/if}

<div
	class={cn(
		'product-gallery grid gap-4 md:grid-cols-[auto_1fr]',
		stacked && visible.length > 1 && 'lg:hidden'
	)}
>
	{#if visible.length > 1}
		<div class="order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col md:overflow-visible">
			{#each visible as image, index (image.id)}
				<button
					type="button"
					onclick={() => (selected = index)}
					aria-label="Ver foto {index + 1}"
					aria-current={index === selected}
					class={cn(
						'w-16 flex-none border transition-colors md:w-20',
						index === selected ? 'border-foreground' : 'border-transparent hover:border-border'
					)}
				>
					<ProductImage src={image.url_thumb} alt="" lqip={image.lqip} ratio="portrait" />
				</button>
			{/each}
		</div>
	{/if}

	<div class="order-1 md:order-2" style="view-transition-name: {transitionName}">
		{#if current}
			<ProductImage
				src={current.url_full}
				srcset="{current.url_card} 800w, {current.url_full} 1600w"
				sizes="(min-width: 1024px) 45vw, 100vw"
				alt={current.alt ?? productName}
				lqip={current.lqip}
				eager
				ratio="portrait"
			/>
		{:else}
			<div class="bg-muted aspect-[3/4]"></div>
		{/if}
	</div>
</div>
