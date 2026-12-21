<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Componentes
	import * as Accordion from '$lib/components/atoms/accordion';
	import { Button } from '$lib/components/atoms/button';
	import PlanCard from '$lib/components/molecules/PlanCard.svelte';
	import SalesWidget from '$lib/components/molecules/SalesWidget.svelte';
	import StoreClip from '$lib/components/molecules/StoreClip.svelte';
	import StoreTour from '$lib/components/molecules/StoreTour.svelte';
	import ProductRail from '$lib/components/organisms/ProductRail.svelte';
	import MarketingTemplate from '$lib/components/templates/MarketingTemplate.svelte';

	// Dominio
	import { CLIP_SHOP } from '$lib/config/clips';
	import { MARKETING_FAQ_LIST } from '$lib/config/faq';
	import { PHOTO_FOUNDER, PHOTO_FOUNDER_PACKING } from '$lib/config/photos';
	import { RAIL_PIECES } from '$lib/config/rail';
	import {
		SCREEN_CART,
		SCREEN_CATALOG,
		SCREEN_COVER,
		SCREEN_PRODUCT
	} from '$lib/config/screenshots';
	import { TRIAL_DAYS } from '$lib/domain/account';

	// Utilidades
	import { velocityBend } from '$lib/actions/velocity-bend';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	/**
	 * La vitrina de la portada: tres tiendas de lo que más se vende por redes
	 * —ropa, belleza y calzado—, cada una en un clip corto, sin nombre ni
	 * dirección: el clip ya dice qué venden.
	 */
	const windows = [
		{ id: 'ropa', clip: CLIP_SHOP.clothing },
		{ id: 'belleza', clip: CLIP_SHOP.beauty },
		{ id: 'calzado', clip: CLIP_SHOP.shoes }
	];

	/**
	 * El recorrido de una compra en una tienda real, en el orden en que lo vive
	 * quien compra: entra, busca, escoge y paga.
	 */
	const tour = [
		{
			id: 'portada',
			title: 'Portada',
			detail:
				'Lo primero que ve quien entra. Hay ocho estilos de tienda y lo cambias cuando quieras, sin rehacer nada.',
			screen: SCREEN_COVER
		},
		{
			id: 'catalogo',
			title: 'Catálogo',
			detail: 'Todos los productos con foto y precio, por categorías y con filtros.',
			screen: SCREEN_CATALOG
		},
		{
			id: 'producto',
			title: 'Producto',
			detail:
				'Fotos, precio y descripción. Si vendes por talla, color o presentación, se escoge ahí mismo.',
			screen: SCREEN_PRODUCT
		},
		{
			id: 'pedido',
			title: 'Pedido',
			detail:
				'Quien compra paga en línea o te manda el pedido por WhatsApp. A ti te llega al panel con sus datos y el total.',
			screen: SCREEN_CART
		}
	];

	/**
	 * Lo que reemplaza al cuaderno. Cuatro y una línea con el resto: ocho
	 * renglones no se leen de un vistazo.
	 */
	const modules = [
		{
			title: 'Catálogo',
			detail: 'Cada producto se divide por lo que tú decidas: talla, color, peso, formato.'
		},
		{ title: 'Inventario', detail: 'Existencias por variación, con aviso cuando queda poco.' },
		{ title: 'Pedidos', detail: 'Pagados en línea o por WhatsApp, cada uno con su estado.' },
		{ title: 'Envíos', detail: 'Zonas con su costo y envío gratis desde un monto.' }
	];

	const guarantees = [
		{
			title: 'Tus datos son tuyos',
			detail:
				'Productos, pedidos y clientes. Pides una copia cuando quieras y no se mezclan con los de ninguna otra tienda.'
		},
		{
			title: 'Sin comisión por venta',
			detail: 'Pagas la mensualidad y nada más. Lo que vendas es tuyo, venda lo que venda.'
		},
		{
			title: 'Cancelas cuando quieras',
			detail: 'Si no renuevas, la tienda se pausa: nada se borra y vuelve tal cual al reactivarla.'
		}
	];

	const questions = MARKETING_FAQ_LIST;
</script>

<svelte:head>
	<title>Globerce — Una tienda a la altura de lo que haces</title>
	<meta
		name="description"
		content="Crea tu tienda online en minutos: subes tus fotos, pones precios y compartes el enlace. Pagos en línea directo a tu cuenta, {TRIAL_DAYS} días gratis y sin comisión por venta."
	/>

	<!-- Lo que se ve cuando alguien comparte el enlace por WhatsApp, que es por
	     donde va a llegar casi todo el mundo. -->
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Globerce" />
	<meta property="og:title" content="Una tienda a la altura de lo que haces" />
	<meta
		property="og:description"
		content="Crea tu tienda online en minutos, vendas ropa, maquillaje o zapatos. {TRIAL_DAYS} días gratis, sin comisión por venta."
	/>
	<meta property="og:image" content="{data.siteUrl}/og.png" />
	<meta property="og:url" content={data.siteUrl} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<!-- La portada como vitrina: un titular enorme y clips cortos de gente
     vendiendo lo suyo. Más abajo se mueven el comercial, en su
     banda Botella, y el widget de ventas. Todo lo demás está quieto. -->
<MarketingTemplate signedIn={data.signedIn}>
	<!-- Portada: el titular a todo el ancho y debajo la vitrina. -->
	<section class="pt-28 pb-20 md:pt-36 md:pb-28">
		<div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
			<h1 class="headline">
				Una tienda a la altura <span class="md:block">de lo que haces</span>
			</h1>

			<div
				class="mt-8 flex flex-col gap-8 md:mt-12 lg:flex-row lg:items-end lg:justify-between lg:gap-16"
			>
				<p class="text-muted-foreground max-w-[34rem] text-lg text-pretty md:text-xl">
					Para negocios que ya venden por Instagram y WhatsApp y se cansaron de mandar fotos y
					precios uno por uno.
				</p>

				<div class="flex flex-col gap-3 lg:items-end">
					<div class="flex flex-col gap-3 sm:flex-row">
						<Button href="/signup" size="lg" class="h-12 px-7 text-base">
							Crea tu tienda gratis
						</Button>
						{#if data.demoUrl}
							<Button href={data.demoUrl} variant="outline" size="lg" class="h-12 px-7 text-base">
								Ver una tienda
							</Button>
						{:else}
							<Button href="#precios" variant="outline" size="lg" class="h-12 px-7 text-base">
								Ver precios
							</Button>
						{/if}
					</div>
					<p class="text-muted-foreground text-sm">
						{TRIAL_DAYS} días gratis, sin comisión por venta.
					</p>
				</div>
			</div>
		</div>

		<!-- La vitrina. Los clips se doblan si bajas rápido (`velocityBend`) y
		     se asientan al parar. En celular se desliza de lado, una tienda por
		     vez y la siguiente asomando. Sin `tabindex`: Chrome y Firefox ya dejan enfocar
		     con el teclado un carril sin nada enfocable adentro, y moverlo con
		     las flechas. -->
		<div class="relative mt-12 md:mt-16" use:velocityBend>
			<div
				role="region"
				aria-label="Tiendas en Globerce"
				class="windows focus-visible:ring-ring mx-auto max-w-[88rem] overflow-x-auto outline-none focus-visible:ring-2 md:overflow-visible md:px-6 lg:px-10"
			>
				<ul class="flex w-max gap-3 px-4 md:grid md:w-auto md:grid-cols-3 md:gap-4 md:px-0">
					{#each windows as shop (shop.id)}
						<li class="w-[78vw] flex-none snap-start sm:w-[45vw] md:w-auto">
							<StoreClip clip={shop.clip} class="aspect-[4/5] w-full rounded-lg" />
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<!-- La banda Botella: le habla a quien vende cualquier cosa, y se lo
	     muestra colgado en un perchero. Cada producto lleva su precio en la etiqueta
	     y se puede girar, correr y levantar para verlo por detrás, como en
	     una tienda de Globerce (`ProductRail`). Cuelga de todo, no solo
	     ropa. La banda es su pizarra, más oscura en los bordes. -->
	<section
		id="como-funciona"
		class="pizarra vitrina-dark text-foreground isolate overflow-x-clip py-20 md:py-28"
	>
		<div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
			<h2 class="section-title max-w-[16ch] text-balance">¿Vendes algo? Esto es para ti</h2>
			<p class="text-muted-foreground mt-5 max-w-[34rem] text-lg text-pretty">
				Da igual si es ropa, tenis o maquillaje: en Globerce cada producto se muestra con su precio
				y se compra sin escribirte por interno.
			</p>
		</div>

		<ProductRail
			pieces={RAIL_PIECES}
			label="Perchero de productos de ejemplo"
			caption="Pasa por el perchero, corre una pieza o levántala para verla por detrás."
			autoplay
			class="mx-auto mt-10 max-w-[88rem] md:mt-14"
		>
			{#snippet action()}
				<Button href="/signup" size="lg" class="h-12 px-7 text-base">Crea tu tienda gratis</Button>
			{/snippet}
		</ProductRail>
	</section>

	<!-- Lo que recibe quien abre su tienda, enseñado desde el lado de quien
	     compra: cuatro pantallas de una tienda real (`StoreTour`), sin su
	     nombre. Sección sobria: el efecto fuerte ya lo tiene el perchero. -->
	<section id="tu-tienda" class="py-20 md:py-28">
		<div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
			<div class="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10">
				<h2 class="section-title text-balance lg:col-span-7">Lo que ve quien te compra</h2>
				<p class="text-muted-foreground max-w-[34rem] text-lg text-pretty lg:col-span-5">
					Una tienda de perfumes hecha con Globerce, de la portada al pago. Toca cada pantalla para
					verla.
				</p>
			</div>

			<StoreTour steps={tour} class="mt-12 md:mt-16" />
		</div>
	</section>

	<!-- Lo que va en el panel, junto a la foto de quien lo usa y su semana de
	     ventas (`SalesWidget`). Sin tarjetas: cada módulo es un renglón. -->
	<section id="incluye" class="py-20 md:py-28">
		<div
			class="mx-auto grid max-w-[88rem] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10"
		>
			<div class="relative sm:max-w-md sm:pb-24 lg:col-span-5 lg:max-w-none">
				<img
					src={PHOTO_FOUNDER.src}
					srcset={PHOTO_FOUNDER.srcset}
					sizes="(min-width: 1024px) 38vw, 100vw"
					width={PHOTO_FOUNDER.width}
					height={PHOTO_FOUNDER.height}
					alt={PHOTO_FOUNDER.alt}
					loading="lazy"
					decoding="async"
					class="aspect-[4/5] w-full rounded-lg object-cover"
				/>
				<SalesWidget
					class="mx-4 -mt-24 sm:absolute sm:bottom-0 sm:mx-0 sm:mt-0 sm:w-80 lg:-left-8"
				/>
			</div>

			<div class="lg:col-span-6 lg:col-start-7">
				<h2 class="section-title text-balance">
					Todo lo que hoy llevas en cuadernos, en un solo lugar
				</h2>

				<dl class="border-border mt-10 border-t">
					{#each modules as item (item.title)}
						<div class="border-border grid gap-1 border-b py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
							<dt class="text-xl font-semibold tracking-tight">{item.title}</dt>
							<dd class="text-muted-foreground text-pretty sm:pt-0.5">{item.detail}</dd>
						</div>
					{/each}
				</dl>

				<p class="text-muted-foreground mt-6 text-pretty">
					Y también cupones, colecciones, avisos de reposición y equipo con permisos.
				</p>
			</div>
		</div>
	</section>

	<!-- Precios en Niebla: los planes, del panel, y debajo lo que no cambia
	     con ninguno. -->
	<section id="precios" class="bg-secondary py-20 md:py-28">
		<div class="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
			<div class="mb-12 max-w-3xl">
				<h2 class="section-title text-balance">Una mensualidad, sin comisión por venta</h2>
				<p class="text-muted-foreground mt-5 max-w-lg text-lg text-pretty">
					Empiezas con {TRIAL_DAYS} días gratis. Lo que vendas es tuyo.
				</p>
			</div>

			{#if data.plans.length === 0}
				<p
					class="text-muted-foreground border-border bg-background rounded-lg border border-dashed px-6 py-12 text-center"
				>
					No pudimos cargar los precios. Escríbenos y te los contamos.
				</p>
			{:else}
				<div class="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each data.plans as plan, index (plan.code)}
						<PlanCard {plan} featured={index === data.plans.length - 1} />
					{/each}
				</div>
			{/if}

			<p class="text-muted-foreground mt-6 text-sm">
				Al llegar a un límite no se borra nada: solo no puedes crear más hasta cambiar de plan.
			</p>

			<div class="border-border mt-16 grid gap-8 border-t pt-10 lg:grid-cols-[16rem_1fr] lg:gap-12">
				<h3 class="text-2xl text-balance">Lo que no cambia con el plan</h3>
				<ul class="grid gap-8 sm:grid-cols-3">
					{#each guarantees as guarantee (guarantee.title)}
						<li>
							<p class="font-semibold">{guarantee.title}</p>
							<p class="text-muted-foreground mt-2 text-pretty">{guarantee.detail}</p>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>

	<!-- Preguntas: el titular a la izquierda, el acordeón a la derecha. -->
	<section id="preguntas" class="py-20 md:py-28">
		<div class="mx-auto grid max-w-[88rem] gap-12 px-4 sm:px-6 md:grid-cols-[1fr_1.4fr] lg:px-10">
			<div>
				<h2 class="section-title text-balance">Lo que nos preguntan siempre</h2>
				<p class="text-muted-foreground mt-5 text-lg text-pretty">
					¿Te queda alguna? Escríbenos antes de crear la tienda.
				</p>
				<Button href="/contact" variant="outline" size="lg" class="mt-8 h-12 px-7 text-base">
					Escríbenos
				</Button>
			</div>

			<Accordion.Root type="single" class="border-border border-t">
				{#each questions as item (item.question)}
					<Accordion.Item value={item.question}>
						<Accordion.Trigger class="py-5 text-base font-medium hover:no-underline">
							{item.question}
						</Accordion.Trigger>
						<Accordion.Content class="text-muted-foreground pb-5 text-base text-pretty">
							{item.reply}
						</Accordion.Content>
					</Accordion.Item>
				{/each}
			</Accordion.Root>
		</div>
	</section>

	<!-- Cierre: una emprendedora despachando un pedido. En escritorio la foto
	     ocupa los tres quintos de la derecha y se funde en Botella hacia el
	     texto; en celular va encima del texto, entera. -->
	<section class="vitrina-dark bg-background text-foreground relative isolate overflow-hidden">
		<img
			src={PHOTO_FOUNDER_PACKING.src}
			srcset={PHOTO_FOUNDER_PACKING.srcset}
			sizes="(min-width: 768px) 60vw, 100vw"
			width={PHOTO_FOUNDER_PACKING.width}
			height={PHOTO_FOUNDER_PACKING.height}
			alt={PHOTO_FOUNDER_PACKING.alt}
			loading="lazy"
			decoding="async"
			class="aspect-[3/2] w-full object-cover md:absolute md:inset-y-0 md:right-0 md:-z-10 md:aspect-auto md:h-full md:w-3/5"
		/>
		<div
			class="from-background absolute inset-y-0 right-0 -z-10 hidden w-3/5 bg-linear-to-r to-transparent to-40% md:block"
			aria-hidden="true"
		></div>

		<div class="mx-auto max-w-[88rem] px-4 py-16 sm:px-6 md:py-40 lg:px-10">
			<!-- Angosto: así el texto queda sobre la parte oscura y la clienta
			     se ve sin velo. -->
			<div>
				<h2 class="section-title">Abre tu tienda hoy</h2>
				<p class="text-muted-foreground mt-5 max-w-md text-lg text-pretty md:text-xl">
					Subes tus fotos hoy y mañana ya tienes dónde mandar a quien te pregunte.
				</p>
				<Button href="/signup" size="lg" class="mt-8 h-12 px-7 text-base">
					Crea tu tienda gratis
				</Button>
			</div>
		</div>
	</section>
</MarketingTemplate>

<style>
	/*
	 * El titular de la portada es lo único grande de verdad: a todo el ancho,
	 * apretado, en dos renglones desde `md`. Lo demás de la página es
	 * tranquilo para que esto se note.
	 */
	.headline {
		font-size: clamp(3rem, 7.6vw, 8.25rem);
		line-height: 0.92;
		letter-spacing: -0.05em;
	}

	.section-title {
		font-size: clamp(2.25rem, 4.4vw, 4rem);
		line-height: 1;
		letter-spacing: -0.04em;
	}

	/* La vitrina se desliza de a una tienda en celular. */
	.windows {
		scroll-snap-type: x mandatory;
		scroll-padding-inline: 1rem;
		scrollbar-width: none;
	}

	.windows::-webkit-scrollbar {
		display: none;
	}

	/*
	 * La pizarra del comercial, a lo ancho de la banda: Botella hundido hacia
	 * negro, el mismo fondo que antes pintaba el comercial dentro de su caja.
	 */
	.pizarra {
		background: color-mix(in oklab, var(--background) 58%, black);
	}
</style>
