<script lang="ts">
	// Tipos
	import type { MonthTrend } from '$lib/domain/sales';
	import type { PageData } from './$types';

	// Iconos
	import PartyPopper from '@lucide/svelte/icons/party-popper';

	// App
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	// Componentes
	import * as Alert from '$lib/components/atoms/alert';
	import { Button } from '$lib/components/atoms/button';
	import * as Card from '$lib/components/atoms/card';
	import { Skeleton } from '$lib/components/atoms/skeleton';
	import StatCard from '$lib/components/molecules/StatCard.svelte';
	import OrdersTable from '$lib/components/organisms/OrdersTable.svelte';
	import SalesChart from '$lib/components/organisms/SalesChart.svelte';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Dominio
	import { NO_TREND, readSalesRange, shiftDay } from '$lib/domain/sales';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';
	import { withParams } from '$lib/utils/url-params';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const money = useMoney();

	const stats = $derived(data.stats);
	const range = $derived(readSalesRange(page.url.searchParams.get('range')));

	const monthName = (day: string) =>
		new Intl.DateTimeFormat('es-CO', { month: 'long', timeZone: 'UTC' }).format(
			new Date(`${day}T00:00:00Z`)
		);

	const month = $derived(monthName(data.today));
	const lastMonth = $derived(monthName(shiftDay(`${data.today.slice(0, 7)}-01`, -1)));

	function setRange(value: string) {
		void goto(withParams(page.url, { range: value === '90d' ? null : value }), {
			keepFocus: true,
			noScroll: true,
			replaceState: true
		});
	}

	/** La línea que explica una cifra del mes: contra qué se compara, o qué cuenta. */
	function versus(trend: number | null, fallback: string): string {
		if (trend === null) return fallback;
		if (trend === 0) return `Igual que en ${lastMonth}`;

		return trend > 0 ? `Más que en ${lastMonth}` : `Menos que en ${lastMonth}`;
	}
</script>

<svelte:head>
	<title>Resumen — Globerce</title>
</svelte:head>

{#snippet cards(trend: MonthTrend)}
	<div class="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
		<StatCard
			label="Ventas de {month}"
			value={money.format(stats.monthRevenue)}
			trend={trend.revenue}
			headline={versus(trend.revenue, 'Lo que va del mes')}
			detail={trend.revenue === null ? 'Pedidos sin cancelar' : 'Comparado a la misma fecha'}
		/>
		<StatCard
			label="Pedidos de {month}"
			value={String(stats.monthOrders)}
			trend={trend.orders}
			headline={versus(trend.orders, 'Lo que va del mes')}
			detail={trend.orders === null ? 'Sin contar los cancelados' : 'Comparado a la misma fecha'}
		/>
		<StatCard
			label="Compra promedio"
			value={stats.monthOrders > 0
				? money.format(Math.round(stats.monthRevenue / stats.monthOrders))
				: '—'}
			trend={trend.average}
			headline={versus(trend.average, 'Lo que gasta cada cliente')}
			detail={trend.average === null
				? 'Ventas entre pedidos del mes'
				: 'Comparado a la misma fecha'}
		/>
		<StatCard
			label="Pedidos pendientes"
			value={String(stats.pendingOrders)}
			headline={stats.stalePendingOrders > 0
				? `${stats.stalePendingOrders} con más de 24 h`
				: stats.pendingOrders > 0
					? 'Ninguno pasa de 24 h'
					: 'Todo al día'}
			detail={stats.stalePendingOrders > 0
				? 'Están reteniendo inventario'
				: 'Esperan que los confirmes'}
			alert={stats.stalePendingOrders > 0}
			href={stats.pendingOrders > 0 ? '/admin/orders?status=pending' : undefined}
		/>
	</div>
{/snippet}

<PageTemplate title="Resumen" width="full">
	<div class="@container/main flex flex-col gap-4 md:gap-6">
		{#if data.welcomeUrl}
			<Alert.Root>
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

		{#await data.sales}
			{@render cards(NO_TREND)}
			<Skeleton class="h-96 rounded-xl" />
		{:then sales}
			{@render cards(sales.trend)}
			<SalesChart history={sales} {range} onRangeChange={setRange} />
		{/await}

		<OrdersTable orders={data.recentOrders} heading="Últimos pedidos" label="Últimos pedidos">
			{#snippet actions()}
				<Button href="/admin/orders" variant="outline" size="sm">Ver todos</Button>
			{/snippet}
			{#snippet empty()}
				<p>Todavía no hay pedidos. Comparte el enlace de tu tienda para recibir el primero.</p>
			{/snippet}
		</OrdersTable>

		<Card.Root class="shadow-xs [--card-spacing:--spacing(6)]">
			<Card.Header>
				<Card.Title>Reponer pronto</Card.Title>
				<Card.Description>
					Variaciones con 3 unidades o menos.
					{#if stats.pendingRestock > 0}
						<a href="/admin/restock-alerts" class="text-foreground underline underline-offset-4">
							{stats.pendingRestock === 1
								? '1 cliente espera aviso'
								: `${stats.pendingRestock} clientes esperan aviso`}
						</a>.
					{/if}
				</Card.Description>
				<Card.Action>
					<Button href="/admin/inventory?low=1" variant="outline" size="sm">Ver inventario</Button>
				</Card.Action>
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
