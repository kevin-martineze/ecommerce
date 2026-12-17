<script lang="ts">
	// Tipos
	import type { SaleMoment } from '$lib/components/organisms/HeroCommercial.svelte';
	import type { PageData } from './$types';

	// Componentes
	import * as Accordion from '$lib/components/atoms/accordion';
	import { Button } from '$lib/components/atoms/button';
	import HangTag from '$lib/components/molecules/HangTag.svelte';
	import OrderCard from '$lib/components/molecules/OrderCard.svelte';
	import PlanCard from '$lib/components/molecules/PlanCard.svelte';
	import StoreShowcase from '$lib/components/molecules/StoreShowcase.svelte';
	import HeroCommercial from '$lib/components/organisms/HeroCommercial.svelte';
	import MarketingTemplate from '$lib/components/templates/MarketingTemplate.svelte';

	// Dominio
	import { MOCKUP_HOST, MOCKUP_STORE } from '$lib/config/mockup';
	import {
		PHOTO_CUSTOMER_NIGHT,
		PHOTO_FOUNDER,
		PHOTO_INDUSTRY,
		PHOTO_SHOP
	} from '$lib/config/photos';
	import {
		SHOT_CATALOG_MOBILE,
		SHOT_COVER,
		SHOT_HIGHLIGHTS,
		SHOT_PRODUCT_MOBILE
	} from '$lib/config/screenshots';
	import { TRIAL_DAYS } from '$lib/domain/account';

	// Utilidades
	import { cn } from '$lib/utils';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const DOMAIN = MOCKUP_HOST.slice(MOCKUP_STORE.slug.length + 1);

	/**
	 * La vitrina de la portada: tres tiendas de rubros que se venden distinto,
	 * cada una con su etiqueta. Son las mismas tiendas y los mismos productos
	 * del comercial, para que la página cuente una sola historia.
	 *
	 * Cada etiqueta cuelga donde no tapa a nadie: `tagAt` es su esquina.
	 */
	const windows = [
		{
			id: 'ropa',
			photo: PHOTO_SHOP.clothing,
			host: MOCKUP_HOST,
			product: 'Blusa Vera',
			price: 89900,
			tagAt: 'bottom-4 left-4 origin-bottom-left'
		},
		{
			id: 'cafe',
			photo: PHOTO_SHOP.coffee,
			host: `ladera.${DOMAIN}`,
			product: 'Café de origen 500 g',
			price: 42000,
			tagAt: 'bottom-4 left-4 origin-bottom-left'
		},
		{
			id: 'libros',
			photo: PHOTO_SHOP.books,
			host: `paramo.${DOMAIN}`,
			product: 'Cuaderno de viaje',
			price: 58000,
			// La lectora está abajo, en el centro de la foto.
			tagAt: 'top-4 right-4 origin-top-right'
		}
	];

	/**
	 * La venta del comercial, quieta y con su hora. Es secuencia de verdad
	 * —de noche a la mañana—, por eso va en una lista ordenada. Mientras el
	 * comercial corre, el paso que está contando se marca (`moment`).
	 */
	const sale: { id: SaleMoment; time: string; title: string; detail: string }[] = [
		{
			id: 'enlace',
			time: '23:39',
			title: 'Le comparten tu tienda por chat',
			detail:
				'Valentina abre el enlace y ve fotos, precios y tallas. No tiene que escribirte para preguntar.'
		},
		{
			id: 'pago',
			time: '23:41',
			title: 'Elige talla y color, y paga',
			detail:
				'Con tarjeta, transferencia o billetera, por tu propia cuenta de Wompi. La plata llega directo a ti.'
		},
		{
			id: 'inventario',
			time: '23:41',
			title: 'El inventario se descuenta solo',
			detail: 'La blusa verde en talla M baja a 3. Si se agota, la tienda lo dice por ti.'
		},
		{
			id: 'pedido',
			time: '07:30',
			title: 'Te despiertas con el pedido pagado',
			detail: 'Lo confirmas y lo despachas desde el celular.'
		}
	];

	let moment = $state<SaleMoment | null>(null);

	/**
	 * Lo que se ve en la tienda de ejemplo, en el orden en que está pintado:
	 * el celular de la izquierda, el navegador y el celular de la derecha.
	 */
	const storeNotes = [
		{
			title: 'El catálogo, con filtros',
			detail: 'Para que encuentren rápido lo que buscan, desde el celular.'
		},
		{
			title: 'Una dirección con tu nombre',
			detail: `${MOCKUP_HOST}: la pones en tu bio y la mandas por chat.`
		},
		{
			title: 'Cada producto, completo',
			detail: 'Fotos, tallas y colores, el precio con su descuento y el botón para agregar.'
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

	const questions = [
		{
			question: '¿Sirve si no vendo ropa?',
			reply:
				'Sí. Cada producto declara cómo se divide: talla y color, molienda y peso, presentación, o nada si no se divide. Globerce empezó con tiendas de ropa y hoy sirve igual para café, libros, cosmética o artesanías.'
		},
		{
			question: '¿Cómo me pagan mis clientes?',
			reply:
				'En línea, con tarjeta, transferencia o billetera: conectas tu cuenta de Wompi desde el panel y la plata llega directo a ti, sin pasar por nosotros. Quien prefiera escribirte por WhatsApp también puede, y el pedido le llega escrito con el total.'
		},
		{
			question: '¿Necesito saber de tecnología?',
			reply:
				'No. Si sabes publicar en Instagram, sabes usar Globerce. Todo se maneja desde el celular.'
		},
		{
			question: '¿Puedo usar mi propio dominio?',
			reply:
				'Tu tienda queda en una dirección propia desde el primer día. Conectar un dominio que ya tengas viene en el plan Pro.'
		},
		{
			question: '¿Qué pasa si dejo de pagar?',
			reply:
				'Te avisamos antes. Tu tienda sigue en línea unos días y, si no se renueva, se pausa: nada se borra y vuelve tal cual al reactivarla.'
		},
		{
			question: '¿La información es mía?',
			reply:
				'Sí: tus productos, tus pedidos y tus clientes. Puedes pedir una copia cuando quieras, y los datos de tu tienda no se mezclan con los de ninguna otra.'
		}
	];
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
		content="Crea tu tienda online en minutos, vendas ropa, café o libros. {TRIAL_DAYS} días gratis, sin comisión por venta."
	/>
	<meta property="og:image" content="{data.siteUrl}/og.png" />
	<meta property="og:url" content={data.siteUrl} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<!-- La portada como vitrina: un titular enorme, fotos grandes de tiendas
     reales con su etiqueta de precio, y una sola cosa que se mueve, el
     comercial, en su banda Botella. Todo lo demás está quieto. -->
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
					Tus fotos, tus precios y tu nombre en una tienda que se ve como una marca grande, aunque
					la manejes desde el celular.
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

		<!-- La vitrina. En celular se desliza de lado, una tienda por vez y la
		     siguiente asomando. Sin `tabindex`: Chrome y Firefox ya dejan enfocar
		     con el teclado un carril sin nada enfocable adentro, y moverlo con
		     las flechas. -->
		<div
			role="region"
			aria-label="Tiendas en Globerce"
			class="windows focus-visible:ring-ring mx-auto mt-12 max-w-[88rem] overflow-x-auto outline-none focus-visible:ring-2 md:mt-16 md:overflow-visible md:px-6 lg:px-10"
		>
			<ul class="flex w-max gap-3 px-4 md:grid md:w-auto md:grid-cols-3 md:gap-4 md:px-0">
				{#each windows as shop (shop.id)}
					<li class="relative w-[78vw] flex-none snap-start sm:w-[45vw] md:w-auto">
						<img
							src={shop.photo.src}
							srcset={shop.photo.srcset}
							sizes="(min-width: 768px) 30vw, 78vw"
							width={shop.photo.width}
							height={shop.photo.height}
							alt={shop.photo.alt}
							decoding="async"
							class="aspect-[4/5] w-full rounded-lg object-cover"
						/>
						<HangTag
							host={shop.host}
							product={shop.product}
							price={shop.price}
							class={cn('absolute md:max-lg:scale-[0.85]', shop.tagAt)}
						/>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<!-- La banda Botella: la venta contada dos veces. A la derecha el
	     comercial, alto como una historia de celular; a la izquierda la misma
	     venta en pasos, con su hora, que se marcan a medida que el comercial
	     los cuenta. Quieto, se lee igual.
	     El comercial no va en una caja: la banda es su pizarra, más oscura en
	     los bordes, y detrás de él se aclara (`.escena`). -->
	<section
		id="como-funciona"
		class="pizarra vitrina-dark text-foreground isolate overflow-x-clip py-20 md:py-28"
	>
		<div
			class="mx-auto grid max-w-[88rem] gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-x-20 lg:px-10"
		>
			<div>
				<h2 class="section-title max-w-[14ch]">Una venta mientras duermes</h2>
				<p class="text-muted-foreground mt-5 max-w-[34rem] text-lg text-pretty">
					Así le llega un pedido a una tienda de ropa en Globerce, de la primera visita al despacho.
				</p>
			</div>

			<!-- Angosto, así el comercial compone en vertical. En escritorio
			     toma el alto de la ventana para verse entero. -->
			<div
				class="escena relative mx-auto aspect-[27/44] w-full max-w-[25rem] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:h-[min(46rem,calc(100svh-8rem))] lg:self-center"
			>
				<HeroCommercial onMoment={(next) => (moment = next)} />
			</div>

			<ol class="lg:col-start-1 lg:row-start-2 lg:self-end">
				{#each sale as step (step.id)}
					<li
						class={cn(
							'border-l-2 py-4 pl-5 motion-safe:transition-[opacity,border-color] motion-safe:duration-500',
							moment === step.id ? 'border-primary' : 'border-border',
							moment !== null && moment !== step.id && 'opacity-45'
						)}
					>
						<p class="text-muted-foreground text-sm tabular-nums">{step.time}</p>
						<h3 class="mt-1 text-xl text-balance">{step.title}</h3>
						<p class="text-muted-foreground mt-1.5 max-w-[46ch] text-pretty">{step.detail}</p>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<!-- La tienda terminada, en capturas de una tienda de verdad
	     (`StoreShowcase`), sobre la foto de un perchero: la tienda de
	     siempre, detrás, y la de Globerce, delante. La foto va desenfocada y
	     oscurecida para que mande lo de adelante. -->
	<section id="tu-tienda" class="pt-20 md:pt-28">
		<div
			class="mx-auto grid max-w-[88rem] gap-5 px-4 sm:px-6 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-10"
		>
			<h2 class="section-title text-balance lg:col-span-7">Tu tienda, con tu nombre y tus fotos</h2>
			<p class="text-muted-foreground max-w-[34rem] text-lg text-pretty lg:col-span-5">
				Así se ve {MOCKUP_STORE.name}, una tienda de ropa hecha con Globerce. La tuya lleva tu
				nombre, tus fotos y tus colores.
			</p>
		</div>

		<div class="relative isolate mt-12 overflow-hidden py-14 md:mt-16 md:py-24">
			<img
				src={PHOTO_INDUSTRY.clothing.src}
				srcset={PHOTO_INDUSTRY.clothing.srcset}
				sizes="100vw"
				width={PHOTO_INDUSTRY.clothing.width}
				height={PHOTO_INDUSTRY.clothing.height}
				alt={PHOTO_INDUSTRY.clothing.alt}
				loading="lazy"
				decoding="async"
				class="absolute inset-0 -z-10 size-full scale-110 object-cover object-[center_35%] blur-[3px] brightness-60"
			/>

			<StoreShowcase
				desktop={SHOT_COVER}
				highlights={SHOT_HIGHLIGHTS}
				catalog={SHOT_CATALOG_MOBILE}
				product={SHOT_PRODUCT_MOBILE}
				class="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-10"
			/>
		</div>

		<dl
			class="mx-auto grid max-w-[88rem] gap-8 px-4 py-12 sm:grid-cols-3 sm:gap-6 sm:px-6 md:py-16 lg:gap-10 lg:px-10"
		>
			{#each storeNotes as note (note.title)}
				<div>
					<dt class="font-semibold">{note.title}</dt>
					<dd class="text-muted-foreground mt-1.5 max-w-[36ch] text-pretty">{note.detail}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<!-- Lo que va en el panel, junto a la foto de quien lo usa y el pedido que
	     le acaba de llegar. Sin tarjetas: cada módulo es un renglón. -->
	<section id="incluye" class="py-20 md:py-28">
		<div
			class="mx-auto grid max-w-[88rem] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-10"
		>
			<div class="relative pb-10 sm:max-w-md lg:col-span-5 lg:max-w-none">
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
				<OrderCard class="absolute inset-x-4 bottom-0 sm:right-auto sm:w-72 lg:-left-6" />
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

	<!-- Cierre: la clienta que compra de noche, a sangre. En escritorio la
	     foto llena la banda y se apaga en Botella solo a la izquierda, donde va
	     el texto; en celular va encima del texto, entera. -->
	<section class="vitrina-dark bg-background text-foreground relative isolate overflow-hidden">
		<img
			src={PHOTO_CUSTOMER_NIGHT.src}
			srcset={PHOTO_CUSTOMER_NIGHT.srcset}
			sizes="100vw"
			width={PHOTO_CUSTOMER_NIGHT.width}
			height={PHOTO_CUSTOMER_NIGHT.height}
			alt={PHOTO_CUSTOMER_NIGHT.alt}
			loading="lazy"
			decoding="async"
			class="aspect-video w-full object-cover md:absolute md:inset-0 md:-z-10 md:aspect-auto md:h-full md:object-[center_40%]"
		/>
		<div
			class="md:from-background md:via-background/80 absolute inset-0 -z-10 hidden md:block md:bg-linear-to-r md:via-35% md:to-transparent md:to-55%"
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

	/* Detrás del comercial la pizarra se aclara a Botella y se funde sola. */
	.escena::before {
		content: '';
		position: absolute;
		inset: -20% -70%;
		z-index: -1;
		background: radial-gradient(closest-side, var(--background) 30%, transparent 100%);
		pointer-events: none;
	}
</style>
