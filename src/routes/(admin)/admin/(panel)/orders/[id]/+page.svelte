<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Svelte
	import { untrack } from 'svelte';

	// Iconos
	import MessageCircle from '@lucide/svelte/icons/message-circle';

	// App
	import { enhance } from '$app/forms';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import * as Card from '$lib/components/atoms/card';
	import { Separator } from '$lib/components/atoms/separator';
	import { Textarea } from '$lib/components/atoms/textarea';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Estado
	import { FormState } from '$lib/utils/form-state.svelte';

	// Dominio
	import { ORDER_PAYMENT_LABEL, ORDER_STATUSES, ORDER_STATUS_LABEL } from '$lib/domain/orders';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const money = useMoney();

	const order = $derived(data.order);

	// Copia editable de la nota guardada; no se sincroniza sola.
	let adminNotes = $state(untrack(() => data.order.admin_notes ?? ''));
	const submission = new FormState();

	const dateFormatter = new Intl.DateTimeFormat('es-CO', {
		dateStyle: 'long',
		timeStyle: 'short'
	});
</script>

<svelte:head>
	<title>Pedido #{order.number} — Globerce</title>
</svelte:head>

<PageTemplate title="Pedido #{order.number}" back={{ href: '/admin/orders', label: 'Pedidos' }}>
	{#snippet intro()}
		<p>
			{dateFormatter.format(new Date(order.created_at))}
			{#if order.whatsapp_opened_at}
				· el cliente abrió el chat
			{:else}
				· todavía no abrió el chat
			{/if}
		</p>
	{/snippet}

	{#snippet actions()}
		<Badge variant={order.status === 'cancelled' ? 'destructive' : 'secondary'}>
			{ORDER_STATUS_LABEL[order.status]}
		</Badge>

		{#if order.payment_status !== 'unpaid'}
			<!-- El cobro va aparte del pedido: una venta contra entrega está
			     confirmada y sin pagar. -->
			<Badge variant={order.payment_status === 'failed' ? 'destructive' : 'default'}>
				{ORDER_PAYMENT_LABEL[order.payment_status]}
			</Badge>
		{/if}

		<Button
			href={data.customerChatUrl}
			target="_blank"
			rel="noopener noreferrer"
			variant="outline"
			size="sm"
		>
			<MessageCircle />
			Escribirle
		</Button>
	{/snippet}

	<div class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
		<div class="space-y-6">
			<Card.Root>
				<Card.Header>
					<Card.Title>Productos</Card.Title>
				</Card.Header>

				<Card.Content>
					<ul class="divide-border divide-y">
						{#each order.items as item (item.id)}
							<li class="flex justify-between gap-4 py-3 text-sm">
								<div>
									<a
										href="{data.storeUrl}/shop/{item.product_slug}"
										target="_blank"
										rel="noopener noreferrer"
										class="font-medium">{item.product_name}</a
									>
									<p class="text-muted-foreground text-xs">
										{item.variant_label}
										{#if item.sku}· {item.sku}{/if}
									</p>
								</div>
								<div class="text-right">
									<p class="tabular-nums">{money.formatIn(item.line_total, order.currency)}</p>
									<p class="text-muted-foreground text-xs tabular-nums">
										{item.qty} × {money.formatIn(item.unit_price, order.currency)}
									</p>
								</div>
							</li>
						{/each}
					</ul>

					<Separator class="my-4" />

					<dl class="space-y-2 text-sm">
						<div class="flex justify-between">
							<dt class="text-muted-foreground">Subtotal</dt>
							<dd class="tabular-nums">{money.formatIn(order.subtotal, order.currency)}</dd>
						</div>

						{#if order.discount > 0}
							<div class="flex justify-between">
								<dt class="text-muted-foreground">
									Descuento {order.coupon_code ? `(${order.coupon_code})` : ''}
								</dt>
								<dd class="tabular-nums">-{money.formatIn(order.discount, order.currency)}</dd>
							</div>
						{/if}

						<div class="flex justify-between">
							<dt class="text-muted-foreground">
								Envío {order.shipping_zone_name ? `· ${order.shipping_zone_name}` : ''}
							</dt>
							<dd class="tabular-nums">{money.formatIn(order.shipping_cost, order.currency)}</dd>
						</div>

						<Separator />

						<div class="flex justify-between font-medium">
							<dt>Total</dt>
							<dd class="tabular-nums">{money.formatIn(order.total, order.currency)}</dd>
						</div>
					</dl>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Nota interna</Card.Title>
					<Card.Description>Solo la ves tú. Útil para acuerdos hechos por chat.</Card.Description>
				</Card.Header>

				<Card.Content>
					<form
						method="POST"
						action="?/notes"
						class="space-y-3"
						use:enhance={submission.submit({ reset: false })}
					>
						<Textarea name="adminNotes" bind:value={adminNotes} rows={3} />
						<Button type="submit" variant="outline" size="sm" disabled={submission.pending}>
							{submission.pending ? 'Guardando…' : 'Guardar nota'}
						</Button>
					</form>
				</Card.Content>
			</Card.Root>
		</div>

		<div class="space-y-6">
			<Card.Root>
				<Card.Header>
					<Card.Title>Cliente</Card.Title>
				</Card.Header>

				<Card.Content class="space-y-1 text-sm">
					<p class="font-medium">{order.customer_name}</p>
					<p class="text-muted-foreground">{order.customer_phone}</p>
					{#if order.customer_city}<p class="text-muted-foreground">{order.customer_city}</p>{/if}
					{#if order.customer_address}<p class="text-muted-foreground">
							{order.customer_address}
						</p>{/if}
					{#if order.customer_notes}
						<p class="border-border mt-3 border-l-2 pl-3 text-xs">{order.customer_notes}</p>
					{/if}
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Estado</Card.Title>
					<Card.Description>
						Cancelar devuelve el stock al inventario y libera el uso del cupón.
					</Card.Description>
				</Card.Header>

				<Card.Content>
					<div class="grid gap-2">
						{#each ORDER_STATUSES as status (status)}
							<form method="POST" action="?/status" use:enhance>
								<input type="hidden" name="status" value={status} />
								<Button
									type="submit"
									variant={order.status === status ? 'default' : 'outline'}
									size="sm"
									class="w-full justify-start"
									disabled={order.status === status}
								>
									{ORDER_STATUS_LABEL[status]}
								</Button>
							</form>
						{/each}
					</div>
				</Card.Content>
			</Card.Root>

			<Card.Root>
				<Card.Header>
					<Card.Title>Enlace del pedido</Card.Title>
				</Card.Header>
				<Card.Content>
					<p class="text-muted-foreground text-xs break-all">{data.orderUrl}</p>
				</Card.Content>
			</Card.Root>
		</div>
	</div>
</PageTemplate>
