<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Componentes
	import SectionHeading from '$lib/components/molecules/SectionHeading.svelte';
	import ShareMeta from '$lib/components/molecules/ShareMeta.svelte';
	import TrustStrip from '$lib/components/molecules/TrustStrip.svelte';
	import CollectionBand from '$lib/components/organisms/CollectionBand.svelte';
	import CollectionMosaic from '$lib/components/organisms/CollectionMosaic.svelte';
	import ProductGrid from '$lib/components/organisms/ProductGrid.svelte';
	import ProductMarquee from '$lib/components/organisms/ProductMarquee.svelte';
	import ProductRunway from '$lib/components/organisms/ProductRunway.svelte';
	import ProductShelf from '$lib/components/organisms/ProductShelf.svelte';
	import StoreHero from '$lib/components/organisms/StoreHero.svelte';

	// Estado
	import { storefrontDraft } from '$lib/stores/storefront-draft.svelte';

	// Dominio
	import { storeSharePreview } from '$lib/domain/share-preview';
	import { templateOf } from '$lib/domain/templates';
	import { heroOf } from '$lib/domain/theme';

	// Utilidades
	import { reveal } from '$lib/actions/reveal';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const hero = $derived.by(() => {
		const draft = storefrontDraft.home;

		if (!draft) return data.heroCollection;

		return data.collections.find((collection) => collection.id === draft.heroCollectionId) ?? null;
	});
	/** Con el borrador del editor de diseño, si la tienda se abrió dentro de él. */
	const look = $derived(storefrontDraft.apply(data.settings));
	const heroImage = $derived(
		hero?.hero_image_url ?? data.newest.at(0)?.images.at(0)?.url_card ?? null
	);

	/**
	 * Las fotos de la portada apilada (Moda): la de la portada y la primera de
	 * cada producto destacado o nuevo, sin repetir. Las demás plantillas no
	 * la usan.
	 */
	const heroGallery = $derived.by(() => {
		const photos: { src: string; alt: string }[] = heroImage ? [{ src: heroImage, alt: '' }] : [];

		for (const product of [...data.featured, ...data.newest]) {
			const src = product.images.at(0)?.url_card;
			if (!src || photos.some((photo) => photo.src === src)) continue;

			photos.push({ src, alt: product.name });
		}

		return photos;
	});

	/**
	 * Las pestañas de la portada de Editorial: las colecciones con foto, la de
	 * la portada primero. Las demás plantillas no las usan.
	 */
	const heroSlides = $derived(
		[...data.collections]
			.sort((a, b) => Number(b.id === hero?.id) - Number(a.id === hero?.id))
			.flatMap((collection) =>
				collection.hero_image_url
					? [
							{
								id: collection.id,
								name: collection.name,
								description: collection.description,
								image: collection.hero_image_url,
								slug: collection.slug
							}
						]
					: []
			)
	);

	// Manda la colección elegida; si no hay, los textos de ajustes.
	const heroTitle = $derived.by(() => {
		const draft = storefrontDraft.home;

		if (draft) return hero?.name ?? draft.heroTitle ?? 'Productos que duran más de una temporada';

		return hero?.name ?? data.settings.hero_title ?? 'Productos que duran más de una temporada';
	});

	const heroSubtitle = $derived.by(() => {
		const draft = storefrontDraft.home;

		if (draft) return hero?.description ?? draft.heroSubtitle;

		return hero?.description ?? data.settings.hero_subtitle ?? '';
	});

	/**
	 * Los mensajes que se pintan. Con borrador mandan los del panel —solo los
	 * visibles y en su orden—, así la dueña ve el efecto antes de guardar.
	 */
	const highlights = $derived.by(() => {
		const draft = storefrontDraft.home;

		if (!draft) return data.highlights;

		return draft.highlights
			.filter((highlight) => highlight.active)
			.sort((a, b) => a.sortOrder - b.sortOrder)
			.map((highlight) => ({
				id: highlight.id,
				eyebrow: highlight.eyebrow,
				title: highlight.title,
				body: highlight.body
			}));
	});

	/**
	 * Con `shelves: 'carousel'` (la plantilla Moda) la portada se arma en filas:
	 * un mosaico de colecciones bajo el hero y los productos en carruseles. Con
	 * `grid`, todo sigue como siempre: mismo contenido, otro armado.
	 */
	const carousel = $derived(templateOf(look.template).shelves === 'carousel');
	/** Galería: los destacados en pasarela, una pieza a la vez. */
	const runway = $derived(templateOf(look.template).shelves === 'runway');
	/** Vibrante: la franja de productos que pasa bajo la portada. */
	const marquee = $derived(templateOf(look.template).band === 'marquee');
	const marqueeProducts = $derived.by(() => {
		const shown = new Set(data.featured.map((product) => product.id));
		return [...data.featured, ...data.newest.filter((product) => !shown.has(product.id))];
	});

	// El lookbook no repite la colección que ya encabeza la portada.
	const lookbook = $derived(
		data.collections.filter((collection) => collection.id !== hero?.id).slice(0, 3)
	);

	// En carrusel, el mosaico muestra hasta seis colecciones, incluida la del hero.
	const mosaic = $derived(data.collections.slice(0, 6));

	// Novedades no repite lo que ya salió en la selección: además de aburrir,
	// dos tarjetas de la misma producto comparten nombre de transición y el
	// navegador descarta la animación al abrir la ficha.
	const fresh = $derived.by(() => {
		const shown = new Set(data.featured.map((product) => product.id));
		return data.newest.filter((product) => !shown.has(product.id));
	});

	/**
	 * La tarjeta al compartir la portada: con lo guardado, nunca con el
	 * borrador del editor, que no es lo que ve quien abre el enlace.
	 */
	const share = $derived(
		storeSharePreview({
			storeName: data.settings.store_name,
			publicUrl: data.public_url,
			hero: data.heroCollection,
			heroSubtitle: data.settings.hero_subtitle,
			logoUrl: data.settings.logo_url,
			productImage: data.newest.at(0)?.images.at(0)?.url_card ?? null
		})
	);
</script>

<ShareMeta preview={share} />

<svelte:head>
	<title>{data.settings.store_name} — {heroTitle}</title>
	<meta name="description" content={share.description} />
</svelte:head>

<div data-preview-zone={data.draftPreview ? 'hero' : undefined}>
	<StoreHero
		layout={heroOf(look.template, look.theme)}
		eyebrow={hero ? 'Colección en curso' : data.settings.store_name}
		title={heroTitle}
		subtitle={heroSubtitle}
		image={heroImage}
		collectionSlug={hero?.slug ?? null}
		gallery={heroGallery}
		slides={heroSlides}
	/>
</div>

{#if marquee}
	<ProductMarquee products={marqueeProducts} />
{/if}

<TrustStrip
	storeName={data.settings.store_name}
	whatsappPhone={data.settings.whatsapp_phone}
	freeShippingThreshold={data.settings.free_shipping_threshold}
	onlinePayments={data.settings.online_payments}
/>

{#if carousel && mosaic.length > 0}
	<section
		class="mx-auto max-w-7xl px-4 pt-10 sm:px-6 md:pt-14"
		aria-label="Colecciones"
		data-preview-zone={data.draftPreview ? 'lookbook' : undefined}
	>
		<CollectionMosaic collections={mosaic} />
	</section>
{/if}

{#if data.featured.length > 0}
	<section
		class="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28"
		data-preview-zone={data.draftPreview ? 'featured' : undefined}
	>
		<SectionHeading eyebrow="Selección" title="Lo que más nos piden" href="/shop" />
		{#if runway && data.featured.length > 1}
			<ProductRunway products={data.featured} label="Lo que más nos piden" />
		{:else if carousel}
			<ProductShelf products={data.featured} label="Lo que más nos piden" />
		{:else}
			<ProductGrid products={data.featured} />
		{/if}
	</section>
{/if}

{#if highlights.length > 0}
	<section
		class="home-highlights bg-secondary/60"
		data-preview-zone={data.draftPreview ? 'highlights' : undefined}
	>
		<div class="highlights-grid mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-3">
			{#each highlights as highlight, index (highlight.id)}
				<div
					class="highlight-item border-border space-y-2 border-t pt-6"
					use:reveal={{ delay: index * 80 }}
				>
					<p class="eyebrow">{highlight.eyebrow}</p>
					<h3 class="text-2xl">{highlight.title}</h3>
					<p class="text-muted-foreground text-sm leading-relaxed">{highlight.body}</p>
				</div>
			{/each}
		</div>
	</section>
{/if}

{#if !carousel && lookbook.length > 0}
	<section
		class="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28"
		data-preview-zone={data.draftPreview ? 'lookbook' : undefined}
	>
		<SectionHeading
			eyebrow="Lookbook"
			title="Colecciones"
			href="/collections"
			linkLabel="Ver todas"
		/>

		<div class="space-y-16 md:space-y-24">
			{#each lookbook as collection, index (collection.id)}
				<CollectionBand
					{collection}
					index={String(index + 1).padStart(2, '0')}
					flipped={index % 2 === 1}
				/>
			{/each}
		</div>
	</section>
{/if}

{#if fresh.length > 0}
	<section class="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
		<SectionHeading eyebrow="Recién llegado" title="Novedades" href="/shop" />
		{#if carousel}
			<ProductShelf products={fresh} label="Novedades" />
		{:else}
			<ProductGrid products={fresh} />
		{/if}
	</section>
{/if}
