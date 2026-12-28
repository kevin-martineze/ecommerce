<!--
@component
La franja de confianza bajo la portada: envío, pago y a quién preguntar.

Solo dice lo que la tienda cumple de verdad, leído de sus ajustes: el envío
gratis sale si la dueña puso un mínimo, y el pago en línea si tiene la
pasarela activa. Nada de promesas que la tienda no configuró.
-->
<script lang="ts">
	// Iconos
	import CreditCard from '@lucide/svelte/icons/credit-card';
	import MessageCircle from '@lucide/svelte/icons/message-circle';
	import Truck from '@lucide/svelte/icons/truck';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';
	import { buildWhatsAppUrl } from '$lib/utils/whatsapp';

	interface Props {
		storeName: string;
		whatsappPhone: string;
		/** Mínimo para el envío gratis, en la unidad menor de la moneda. */
		freeShippingThreshold: number | null;
		onlinePayments: boolean;
	}

	let { storeName, whatsappPhone, freeShippingThreshold, onlinePayments }: Props = $props();

	const money = useMoney();

	const whatsappUrl = $derived(
		buildWhatsAppUrl(whatsappPhone, `Hola, ${storeName}. Tengo una pregunta sobre la tienda.`)
	);
</script>

<section aria-label="Cómo compras" class="border-border border-y">
	<ul
		class="mx-auto grid max-w-7xl gap-x-10 gap-y-3 px-4 py-5 text-sm sm:px-6 md:flex md:items-center md:justify-center"
	>
		{#if freeShippingThreshold}
			<li class="flex items-center gap-2.5">
				<Truck class="text-muted-foreground size-4 shrink-0" />
				<span>Envío gratis desde {money.format(freeShippingThreshold)}</span>
			</li>
		{/if}

		<li class="flex items-center gap-2.5">
			<CreditCard class="text-muted-foreground size-4 shrink-0" />
			<span>
				{onlinePayments
					? 'Pagas en línea al hacer tu pedido'
					: 'Confirmas tu pedido y el pago por WhatsApp'}
			</span>
		</li>

		<li class="flex items-center gap-2.5">
			<MessageCircle class="text-muted-foreground size-4 shrink-0" />
			<a
				href={whatsappUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="underline-offset-4 hover:underline"
			>
				¿Dudas? Escríbenos por WhatsApp
			</a>
		</li>
	</ul>
</section>
