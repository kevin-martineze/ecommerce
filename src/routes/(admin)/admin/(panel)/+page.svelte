<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Iconos
	import PartyPopper from '@lucide/svelte/icons/party-popper';

	// Componentes
	import * as Alert from '$lib/components/atoms/alert';
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import * as Card from '$lib/components/atoms/card';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Dominio
	import { ORDER_STATUS_LABEL } from '$lib/domain/orders';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const money = useMoney();

	const stats = $derived(data.stats);

	const dateFormatter = new Intl.DateTimeFormat('es-CO', {
		day: '2-digit',
		month: 'short',
		hour: '2-digit',
		minute: '2-digit'
	});
</script>

<svelte:head>
	<title>Resumen — Globerce</title>
</svelte:head>

<PageTemplate title="Resumen" description="Lo que necesita atención hoy.">
	{#if data.welcomeUrl}
		<Alert.Root class="mb-6">
			<PartyPopper class="size-4" />
			<Alert.Title>Tu tienda está lista</Alert.Title>
			<Alert.Description>
				<p>
					Quedó en
					<a
						href={data.welcomeUrl}
						target="_blank"
						rel="noopener noreferrer"
						class="font-medium underline underline-offset-4"
					>
						{data.welcomeUrl.replace(/^https?:\/\//, '')}
					</a>. Empieza creando tus productos en
					<a href="/admin/products/new" class="underline underline-offset-4">Productos</a>: se
					publican cuando las marques como activas.
				</p>
			</Alert.Description>
		</Alert.Root>
	{/if}

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Description>Pedidos pendientes</Card.Description>
				<Card.Title class="font-sans text-3xl tabular-nums">{stats.pendingOrders}</Card.Title>
			</Card.Header>
			<Card.Content>
				{#if stats.stalePendingOrders > 0}
					<p class="text-sale text-xs">
						{stats.stalePendingOrders} llevan más de 24 h reteniendo stock.
					</p>
				{:else if stats.pendingOrders > 0}
					<p class="text-muted-foreground text-xs">Ninguno lleva más de 24 h esperando.</p>
				{:else}
					<p class="text-muted-foreground text-xs">Todo al día.</p>
				{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Description>Ventas del mes</Card.Description>
				<Card.Title class="font-sans text-3xl tabular-nums">
					{money.format(stats.monthRevenue)}
				</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="text-muted-foreground text-xs">{stats.monthOrders} pedidos sin cancelar.</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Description>Stock bajo</Card.Description>
				<Card.Title class="font-sans text-3xl tabular-nums">{stats.lowStock.length}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="text-muted-foreground text-xs">Variantes con 3 unidades o menos.</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="pb-2">
				<Card.Description>Avisos pendientes</Card.Description>
				<Card.Title class="font-sans text-3xl tabular-nums">{stats.pendingRestock}</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="text-muted-foreground text-xs">Clientes esperando reposición.</p>
			</Card.Content>
		</Card.Root>
	</div>

	<div class="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
		<Card.Root>
			<Card.Header>
				<div class="flex items-center justify-between gap-3">
					<Card.Title>Últimos pedidos</Card.Title>
					<Button href="/admin/orders" variant="ghost" size="sm">Ver todos</Button>
				</div>
			</Card.Header>

			<Card.Content>
				{#if data.recentOrders.length === 0}
					<p class="text-muted-foreground text-sm">Todavía no hay pedidos.</p>
				{:else}
					<ul class="divide-border divide-y">
						{#each data.recentOrders as order (order.id)}
							<li class="flex items-center justify-between gap-3 py-3">
								<div class="min-w-0">
									<a href="/admin/orders/{order.id}" class="text-sm font-medium">
										#{order.number} · {order.customer_name}
									</a>
									<p class="text-muted-foreground text-xs">
										{dateFormatter.format(new Date(order.created_at))}
									</p>
								</div>

								<div class="flex items-center gap-3">
									<span class="text-sm tabular-nums"
										>{money.formatIn(order.total, order.currency)}</span
									>
									<Badge variant={order.status === 'cancelled' ? 'destructive' : 'secondary'}>
										{ORDER_STATUS_LABEL[order.status]}
									</Badge>
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header>
				<div class="flex items-center justify-between gap-3">
					<Card.Title>Reponer pronto</Card.Title>
					<Button href="/admin/inventory" variant="ghost" size="sm">Inventario</Button>
				</div>
			</Card.Header>

			<Card.Content>
				{#if stats.lowStock.length === 0}
					<p class="text-muted-foreground text-sm">Nada por debajo del mínimo.</p>
				{:else}
					<ul class="divide-border divide-y">
						{#each stats.lowStock as item (item.id)}
							<li class="flex items-center justify-between gap-3 py-2.5 text-sm">
								<span class="min-w-0 truncate">
									{item.productName}
									<span class="text-muted-foreground text-xs">
										· {item.variantLabel}
									</span>
								</span>
								<span class={item.stock === 0 ? 'text-destructive' : 'text-sale'}>
									{item.stock}
								</span>
							</li>
						{/each}
					</ul>
				{/if}
			</Card.Content>
		</Card.Root>
	</div>
</PageTemplate>
