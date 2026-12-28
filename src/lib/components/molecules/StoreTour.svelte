<script lang="ts" module>
	// Tipos
	import type { ScreenPair } from '$lib/config/screenshots';

	/** Una pestaña del recorrido. */
	export interface TourStep {
		/** Lo que distingue la pestaña. */
		id: string;
		title: string;
		detail: string;
		screen: ScreenPair;
	}
</script>

<script lang="ts">
	// Componentes
	import * as Tabs from '$lib/components/atoms/tabs';

	// Utilidades
	import { cn } from '$lib/utils';

	/**
	 * El recorrido de una compra en una tienda Globerce de verdad, pantalla por
	 * pantalla: portada, catálogo, ficha y carrito. Una pestaña por pantalla y,
	 * al lado, lo que hace esa pantalla en una o dos líneas.
	 *
	 * Es una sección para entender el producto, no para lucirse: el único
	 * movimiento es el fundido corto al cambiar de pestaña, y se apaga con
	 * `prefers-reduced-motion`. Las capturas son de una tienda real sin su
	 * nombre (ver `scripts/marketing-screenshots.mjs`): en pantalla ancha van
	 * en un navegador sin dirección y en el celular, en un teléfono.
	 *
	 * En pantalla ancha las pestañas van en columna con su explicación debajo
	 * del título; en el celular van en fila (se deslizan si no caben) y la
	 * explicación de la activa queda bajo la fila.
	 */

	interface Props {
		steps: TourStep[];
		class?: string;
	}

	let { steps, class: className }: Props = $props();

	let active = $state('');
	const current = $derived(steps.find((step) => step.id === active) ?? steps[0]);
</script>

<Tabs.Root
	value={current?.id}
	onValueChange={(value) => (active = value)}
	class={cn('grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10', className)}
>
	<!-- `min-w-0` en las dos columnas: sin él, la fila de pestañas del celular
	     (más ancha que la pantalla, para deslizarla) estira la columna de la
	     grilla, desborda la página y el celular la aleja para que quepa. -->
	<div class="min-w-0 lg:col-span-4">
		<Tabs.List
			aria-label="Pantallas de la tienda"
			class="-mx-4 flex h-auto w-auto justify-start gap-2 overflow-x-auto bg-transparent p-0 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:items-stretch lg:gap-1 lg:overflow-visible lg:px-0"
		>
			{#each steps as step (step.id)}
				<Tabs.Trigger
					value={step.id}
					class="border-border data-[state=active]:border-foreground data-[state=active]:bg-foreground data-[state=active]:text-background h-auto flex-none rounded-full border px-4 py-2 text-base whitespace-nowrap shadow-none after:hidden lg:flex-col lg:items-start lg:gap-1 lg:rounded-none lg:border-0 lg:border-l-2 lg:px-5 lg:py-4 lg:text-left lg:whitespace-normal lg:data-[state=active]:bg-transparent lg:data-[state=active]:text-foreground"
				>
					<span class="text-lg font-semibold">{step.title}</span>
					<span
						class="text-muted-foreground hidden max-w-[38ch] text-base font-normal text-pretty lg:block"
					>
						{step.detail}
					</span>
				</Tabs.Trigger>
			{/each}
		</Tabs.List>

		{#if current}
			<p class="text-muted-foreground mt-4 max-w-[38ch] text-pretty lg:hidden">
				{current.detail}
			</p>
		{/if}
	</div>

	{#each steps as step (step.id)}
		<Tabs.Content
			value={step.id}
			class="motion-safe:animate-in motion-safe:fade-in min-w-0 lg:col-span-8 motion-safe:duration-300"
		>
			<div class="device-browser hidden md:block">
				<div class="device-browser-bar">
					<i></i>
					<i></i>
					<i></i>
				</div>
				<img
					src={step.screen.desktop.src}
					srcset={step.screen.desktop.srcset}
					sizes="(min-width: 1024px) 56rem, 92vw"
					width={step.screen.desktop.width}
					height={step.screen.desktop.height}
					alt={step.screen.desktop.alt}
					loading="lazy"
					decoding="async"
					class="block h-auto w-full"
				/>
			</div>

			<div class="device-phone mx-auto w-[min(17rem,78%)] md:hidden">
				<img
					src={step.screen.mobile.src}
					srcset={step.screen.mobile.srcset}
					sizes="17rem"
					width={step.screen.mobile.width}
					height={step.screen.mobile.height}
					alt={step.screen.mobile.alt}
					loading="lazy"
					decoding="async"
				/>
			</div>
		</Tabs.Content>
	{/each}
</Tabs.Root>
