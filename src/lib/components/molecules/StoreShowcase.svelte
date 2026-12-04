<script lang="ts">
	// Tipos
	import type { Shot } from '$lib/config/screenshots';

	// Dominio
	import { MOCKUP_HOST } from '$lib/config/mockup';

	// Utilidades
	import { cn } from '$lib/utils';

	/**
	 * Una tienda de Globerce de verdad, de cuerpo entero: la portada en un
	 * navegador, el catálogo y la ficha de un producto en dos celulares, uno a
	 * cada lado, y la franja de destacados asomada debajo como otra página de
	 * la misma tienda.
	 *
	 * A diferencia de las tarjetas de la portada (`OrderCard`), estas son fotos.
	 * Para el panel una maqueta basta, pero «así se ve tu tienda terminada»
	 * convence más con una tienda real, con sus fotos y sus precios. Para que no
	 * envejezcan sin remedio salen de `scripts/marketing-screenshots.mjs`, que
	 * las vuelve a tomar.
	 *
	 * En pantalla ancha las piezas se montan unas sobre otras en una misma
	 * rejilla, así se superponen sin medidas absolutas. En el celular van en
	 * fila: el navegador arriba y los dos celulares debajo; los destacados no
	 * caben y se quedan fuera.
	 *
	 * Cada foto llega en dos anchos (`srcset`) y con su tamaño, así la página no
	 * salta mientras cargan. Las fotos y sus textos alternativos están en
	 * `$lib/config/screenshots`.
	 */

	interface Props {
		/** La portada, en el navegador. */
		desktop: Shot;
		/** La franja de destacados, bajo el navegador. */
		highlights: Shot;
		/** El catálogo, en el celular de la izquierda. */
		catalog: Shot;
		/** La ficha de un producto, en el celular de la derecha. */
		product: Shot;
		/** Lo que se lee en la barra del navegador. */
		address?: string;
		class?: string;
	}

	let {
		desktop,
		highlights,
		catalog,
		product,
		address = MOCKUP_HOST,
		class: className
	}: Props = $props();
</script>

<figure
	class={cn(
		'grid grid-cols-2 items-start gap-x-4 gap-y-8 md:grid-cols-12 md:gap-x-6 md:gap-y-0',
		className
	)}
>
	<div class="device-browser col-span-2 md:col-[2/12] md:row-start-1">
		<div class="device-browser-bar">
			<i></i>
			<i></i>
			<i></i>
			<span
				class="device-browser-url ml-3 hidden max-w-xs flex-1 truncate px-2.5 py-0.5 text-xs sm:block"
			>
				{address}
			</span>
		</div>

		<img
			src={desktop.src}
			srcset={desktop.srcset}
			sizes="(min-width: 1024px) 64rem, 92vw"
			width={desktop.width}
			height={desktop.height}
			alt={desktop.alt}
			loading="lazy"
			decoding="async"
			class="block h-auto w-full"
		/>
	</div>

	<div class="device-browser hidden md:col-[3/11] md:row-start-2 md:-mt-[14%] md:block">
		<img
			src={highlights.src}
			srcset={highlights.srcset}
			sizes="(min-width: 1024px) 52rem, 66vw"
			width={highlights.width}
			height={highlights.height}
			alt={highlights.alt}
			loading="lazy"
			decoding="async"
			class="block h-auto w-full"
		/>
	</div>

	<div
		class="device-phone relative mx-auto w-[72%] md:col-[1/3] md:row-[1/3] md:mx-0 md:w-full md:self-center"
	>
		<img
			src={catalog.src}
			srcset={catalog.srcset}
			sizes="(min-width: 1024px) 13rem, 34vw"
			width={catalog.width}
			height={catalog.height}
			alt={catalog.alt}
			loading="lazy"
			decoding="async"
		/>
	</div>

	<div
		class="device-phone relative mx-auto w-[72%] md:col-[11/13] md:row-[1/3] md:mx-0 md:mt-[18%] md:w-full md:self-start"
	>
		<img
			src={product.src}
			srcset={product.srcset}
			sizes="(min-width: 1024px) 13rem, 34vw"
			width={product.width}
			height={product.height}
			alt={product.alt}
			loading="lazy"
			decoding="async"
		/>
	</div>
</figure>
