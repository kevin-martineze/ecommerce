<script lang="ts">
	// Tipos
	import type { TemplateHero } from '$lib/domain/templates';

	// Componentes
	import { Button } from '$lib/components/atoms/button';

	// Utilidades
	import { parallax } from '$lib/actions/parallax';
	import { scrollProgress } from '$lib/actions/scroll-progress';
	import { cn } from '$lib/utils';

	/**
	 * La portada de la tienda, en la plantilla que eligió la dueña.
	 *
	 * Todas las variantes muestran lo mismo —etiqueta, título, subtítulo y los
	 * dos botones—: lo que cambia es cómo se arma. Lo decide `hero` en la
	 * ficha de la plantilla (`$lib/domain/templates`), salvo que la dueña haya
	 * elegido otra en sus ajustes (`heroOf` en `$lib/domain/theme`):
	 *
	 * - `cover`: la foto a sangre con el texto encima. Editorial y Noche.
	 * - `split`: la pantalla en dos; el texto sobre el fondo de la tienda, que
	 *   se lee mejor con fotos claras. Cálida.
	 * - `typographic`: sin foto grande. El titular enorme, una regla y ya: los
	 *   productos de abajo son la portada. Galería.
	 * - `centered`: todo centrado y la foto enmarcada. Atelier.
	 * - `block`: un bloque del color de la marca con la foto recortada al lado.
	 *   Vibrante.
	 * - `stack`: las fotos de la tienda apiladas que se abren en abanico al
	 *   bajar. Moda. Con menos de tres fotos no hay pila que abrir y sale la
	 *   portada a sangre.
	 * - `tabs`: la portada a sangre con una pestaña por colección; cada una
	 *   cambia la foto, el título y el enlace. Editorial. Con menos de dos
	 *   colecciones con foto sale la portada a sangre de siempre.
	 */
	interface Props {
		layout: TemplateHero;
		eyebrow: string;
		title: string;
		subtitle: string;
		image: string | null;
		/** Slug de la colección de la portada, si hay. */
		collectionSlug: string | null;
		/** Fotos para la pila de `stack`: la de la portada y las de productos. */
		gallery?: { src: string; alt: string }[];
		/** Colecciones con foto para las pestañas de `tabs`, la de la portada primero. */
		slides?: HeroSlide[];
	}

	interface HeroSlide {
		id: string;
		name: string;
		description: string | null;
		image: string;
		slug: string;
	}

	let {
		layout,
		eyebrow,
		title,
		subtitle,
		image,
		collectionSlug,
		gallery = [],
		slides = []
	}: Props = $props();

	/** Cuatro pestañas caben en una línea de celular sin apretarse. */
	const TABS_MAX = 4;
	const tabs = $derived(slides.slice(0, TABS_MAX));
	const tabbed = $derived(layout === 'tabs' && tabs.length >= 2);
	let activeTab = $state(0);
	const slide = $derived(tabs.at(activeTab) ?? tabs.at(0));

	/** Cinco fotos llenan el abanico sin que se vuelva una fila de miniaturas. */
	const STACK_MAX = 5;
	const stack = $derived(gallery.slice(0, STACK_MAX));
	const stacked = $derived(layout === 'stack' && stack.length >= 3);

	/**
	 * En la portada a sangre el texto va en blanco sobre la foto oscurecida.
	 * Sin foto no hay nada que oscurecer: el fondo es el `muted` de la
	 * plantilla y el texto toma su color normal, si no salía blanco sobre gris.
	 */
	const onPhoto = $derived(image !== null);
</script>

{#if stacked}
	<section class="hero-stack overflow-hidden" use:scrollProgress={{ span: 0.4 }}>
		<div class="mx-auto max-w-7xl px-4 pt-10 sm:px-6 md:pt-16">
			<div class="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
				<div class="max-w-3xl space-y-4">
					<p class="eyebrow">{eyebrow}</p>
					<h1 class="text-5xl leading-[0.95] text-balance md:text-7xl">{title}</h1>
				</div>

				<div class="max-w-sm space-y-5 md:pb-2">
					{#if subtitle}
						<p class="text-muted-foreground text-sm leading-relaxed md:text-base">{subtitle}</p>
					{/if}

					<div class="flex flex-wrap gap-3">
						<Button href="/shop" size="lg">Ver la tienda</Button>

						{#if collectionSlug}
							<Button href="/collections/{collectionSlug}" variant="outline" size="lg">
								Ver la colección
							</Button>
						{/if}
					</div>
				</div>
			</div>

			<!-- La pila: todas las fotos en la misma celda de la grilla, corridas
			     según su distancia al centro (`--k`) y lo que se ha bajado
			     (`--progress`, que escribe `scrollProgress`). -->
			<div class="hero-stack-stage grid place-items-center py-12 md:py-16" aria-hidden="true">
				{#each stack as photo, index (photo.src)}
					<img
						src={photo.src}
						alt=""
						class="hero-stack-card aspect-[3/4] rounded-[var(--radius)] object-cover"
						style="--k: {index - (stack.length - 1) / 2}; --z: {stack.length -
							Math.abs(index - (stack.length - 1) / 2)}"
						fetchpriority={index === 0 ? 'high' : undefined}
						loading={index < 3 ? 'eager' : 'lazy'}
					/>
				{/each}
			</div>
		</div>
	</section>
{:else if tabbed && slide}
	<section class="hero-cover hero-tabs relative">
		<div class="relative min-h-[70vh] overflow-hidden md:min-h-[82vh]">
			<!-- Todas las fotos montadas: al cambiar de pestaña solo cambia cuál se
			     ve, sin esperar a que cargue. -->
			{#each tabs as tab, index (tab.id)}
				<img
					src={tab.image}
					alt=""
					class={cn(
						'hero-image absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none',
						index === activeTab ? 'opacity-100' : 'opacity-0'
					)}
					fetchpriority={index === 0 ? 'high' : undefined}
					loading={index === 0 ? 'eager' : 'lazy'}
				/>
			{/each}
			<div class="hero-veil absolute inset-0"></div>

			<div
				class="relative mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-end gap-10 px-4 pb-8 text-white sm:px-6 md:min-h-[82vh] md:pb-10"
			>
				<div class="max-w-2xl space-y-5" aria-live="polite">
					<p class="eyebrow text-white/80">{eyebrow}</p>
					<h1 class="text-5xl leading-[0.95] text-balance md:text-8xl">{slide.name}</h1>

					{#if slide.description}
						<p class="max-w-md text-sm text-white/85 md:text-base">{slide.description}</p>
					{/if}

					<div class="flex flex-wrap gap-3 pt-2">
						<Button
							href="/collections/{slide.slug}"
							size="lg"
							class="bg-white text-black hover:bg-white/90"
						>
							Ver la colección
						</Button>
						<Button
							href="/shop"
							variant="outline"
							size="lg"
							class="border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white"
						>
							Ver la tienda
						</Button>
					</div>
				</div>

				<!-- Una pestaña por colección; la activa lleva la línea encima. -->
				<div
					class="-mx-4 flex gap-6 overflow-x-auto border-t border-white/25 px-4 sm:mx-0 sm:px-0 md:gap-10"
					role="group"
					aria-label="Colecciones"
				>
					{#each tabs as tab, index (tab.id)}
						<button
							type="button"
							onclick={() => (activeTab = index)}
							aria-pressed={index === activeTab}
							class={cn(
								'-mt-px shrink-0 border-t-2 pt-3 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white',
								index === activeTab
									? 'border-white text-white'
									: 'border-transparent text-white/65 hover:text-white'
							)}
						>
							{tab.name}
						</button>
					{/each}
				</div>
			</div>
		</div>
	</section>
{:else if layout === 'split'}
	<section class="bg-secondary/50">
		<div
			class="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:gap-14 md:py-20"
		>
			<div class="order-2 space-y-6 md:order-1">
				<p class="eyebrow">{eyebrow}</p>
				<h1 class="text-4xl leading-[1.05] text-balance md:text-6xl">{title}</h1>

				{#if subtitle}
					<p class="text-muted-foreground max-w-md text-base leading-relaxed">{subtitle}</p>
				{/if}

				<div class="flex flex-wrap gap-3 pt-1">
					<Button href="/shop" size="lg">Ver la tienda</Button>

					{#if collectionSlug}
						<Button href="/collections/{collectionSlug}" variant="outline" size="lg">
							Ver la colección
						</Button>
					{/if}
				</div>
			</div>

			<div class="order-1 md:order-2">
				{#if image}
					<img
						src={image}
						alt=""
						class="aspect-[4/5] w-full rounded-[var(--radius)] object-cover md:aspect-[4/5]"
						fetchpriority="high"
					/>
				{:else}
					<div class="bg-muted aspect-[4/5] w-full rounded-[var(--radius)]"></div>
				{/if}
			</div>
		</div>
	</section>
{:else if layout === 'typographic'}
	<!-- Con foto, el titular comparte la portada con ella: enmarcada en cuadrado
	     y a tamaño completo. -->
	<section class="border-border border-b">
		<div
			class={cn(
				'mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 md:pt-28 md:pb-16',
				image && 'grid items-end gap-10 md:grid-cols-12 md:gap-12 md:pt-20'
			)}
		>
			<div class={cn(image && 'md:col-span-7 md:pb-4')}>
				<div class="rise-clip">
					<p class="eyebrow rise rise-1">{eyebrow}</p>
				</div>

				<div class="rise-clip">
					<h1
						class={cn(
							'rise rise-2 mt-5 max-w-5xl text-5xl leading-[0.98] text-balance',
							image ? 'md:text-7xl lg:text-8xl' : 'md:text-8xl'
						)}
					>
						{title}
					</h1>
				</div>

				<div
					class={cn(
						'rise rise-3 mt-10 flex flex-col gap-6',
						image ? 'md:gap-8' : 'md:flex-row md:items-end md:justify-between'
					)}
				>
					{#if subtitle}
						<p class="text-muted-foreground max-w-md text-sm leading-relaxed md:text-base">
							{subtitle}
						</p>
					{:else}
						<span></span>
					{/if}

					<div class="flex flex-wrap gap-3">
						<Button href="/shop" size="lg">Ver la tienda</Button>

						{#if collectionSlug}
							<Button href="/collections/{collectionSlug}" variant="outline" size="lg">
								Ver la colección
							</Button>
						{/if}
					</div>
				</div>
			</div>

			{#if image}
				<div class="rise rise-3 bg-muted relative aspect-square overflow-hidden md:col-span-5">
					<img
						src={image}
						alt=""
						class="absolute inset-0 h-full w-full object-cover"
						fetchpriority="high"
					/>
				</div>
			{/if}
		</div>
	</section>
{:else if layout === 'centered'}
	<section>
		<div
			class="mx-auto flex max-w-4xl flex-col items-center px-4 pt-16 pb-14 text-center sm:px-6 md:pt-24 md:pb-20"
		>
			<p class="eyebrow rise rise-1">{eyebrow}</p>
			<h1 class="rise rise-2 mt-5 max-w-3xl text-4xl leading-[1.05] text-balance md:text-6xl">
				{title}
			</h1>

			{#if subtitle}
				<p
					class="text-muted-foreground rise rise-3 mt-5 max-w-md text-sm leading-relaxed md:text-base"
				>
					{subtitle}
				</p>
			{/if}

			<!-- La foto va enmarcada por el fondo: un borde y el aire del passe-partout. -->
			<div class="border-border rise rise-3 mt-10 w-full max-w-2xl border p-3 md:p-4">
				{#if image}
					<img src={image} alt="" class="aspect-[4/3] w-full object-cover" fetchpriority="high" />
				{:else}
					<div class="bg-muted aspect-[4/3] w-full"></div>
				{/if}
			</div>

			<div class="mt-10 flex flex-wrap justify-center gap-3">
				<Button href="/shop" size="lg">Ver la tienda</Button>

				{#if collectionSlug}
					<Button href="/collections/{collectionSlug}" variant="outline" size="lg">
						Ver la colección
					</Button>
				{/if}
			</div>
		</div>
	</section>
{:else if layout === 'block'}
	<section class="px-4 pt-4 sm:px-6">
		<div
			class="bg-primary text-primary-foreground mx-auto grid max-w-7xl items-center gap-8 overflow-hidden rounded-[calc(var(--radius)*1.5)] px-6 py-12 md:grid-cols-[1.1fr_1fr] md:gap-12 md:px-12 md:py-16"
		>
			<div class="space-y-6">
				<p class="eyebrow text-primary-foreground/80">{eyebrow}</p>
				<h1 class="text-5xl leading-[0.98] text-balance md:text-7xl">{title}</h1>

				{#if subtitle}
					<p class="text-primary-foreground/85 max-w-md text-base leading-relaxed">{subtitle}</p>
				{/if}

				<div class="flex flex-wrap gap-3 pt-1">
					<Button
						href="/shop"
						size="lg"
						class="bg-secondary text-secondary-foreground hover:bg-secondary/90"
					>
						Ver la tienda
					</Button>

					{#if collectionSlug}
						<Button
							href="/collections/{collectionSlug}"
							variant="outline"
							size="lg"
							class="border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground bg-transparent"
						>
							Ver la colección
						</Button>
					{/if}
				</div>
			</div>

			<div class="md:justify-self-end">
				{#if image}
					<img
						src={image}
						alt=""
						class="aspect-square w-full max-w-md rotate-2 rounded-[var(--radius)] object-cover shadow-2xl"
						fetchpriority="high"
					/>
				{:else}
					<div
						class="bg-secondary aspect-square w-full max-w-md rotate-2 rounded-[var(--radius)]"
					></div>
				{/if}
			</div>
		</div>
	</section>
{:else}
	<section class="hero-cover relative">
		<div class="relative min-h-[70vh] overflow-hidden md:min-h-[82vh]">
			{#if image}
				<img
					src={image}
					alt=""
					class="hero-image absolute inset-0 h-[120%] w-full object-cover"
					fetchpriority="high"
					use:parallax={{ amount: 0.18 }}
				/>
				<!-- `.hero-veil` deja que cada plantilla decida cuánto oscurece la foto. -->
				<div class="hero-veil absolute inset-0"></div>
			{:else}
				<div class="bg-muted absolute inset-0"></div>
			{/if}

			<div
				class="relative mx-auto flex min-h-[70vh] max-w-7xl flex-col justify-end px-4 pb-14 sm:px-6 md:min-h-[82vh] md:pb-20"
			>
				<div class={cn('max-w-2xl space-y-5', onPhoto ? 'text-white' : 'text-foreground')}>
					<div class="rise-clip">
						<p class={cn('eyebrow rise rise-1', onPhoto && 'text-white/80')}>{eyebrow}</p>
					</div>

					<div class="rise-clip">
						<h1 class="rise rise-2 text-5xl leading-[0.95] text-balance md:text-8xl">{title}</h1>
					</div>

					{#if subtitle}
						<div class="rise-clip">
							<p
								class={cn(
									'rise rise-3 max-w-md text-sm md:text-base',
									onPhoto ? 'text-white/85' : 'text-muted-foreground'
								)}
							>
								{subtitle}
							</p>
						</div>
					{/if}

					<div class="rise rise-3 flex flex-wrap gap-3 pt-2">
						<Button
							href="/shop"
							size="lg"
							class={onPhoto ? 'bg-white text-black hover:bg-white/90' : undefined}
						>
							Ver la tienda
						</Button>

						{#if collectionSlug}
							<Button
								href="/collections/{collectionSlug}"
								variant="outline"
								size="lg"
								class={onPhoto
									? 'border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white'
									: undefined}
							>
								Ver la colección
							</Button>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</section>
{/if}
