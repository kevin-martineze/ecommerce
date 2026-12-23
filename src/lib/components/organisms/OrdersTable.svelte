<!--
@component
Los pedidos en tabla: la página de Pedidos y los últimos del Resumen usan las
mismas columnas.
-->
<script lang="ts">
	// Tipos
	import type { ComponentProps, Snippet } from 'svelte';
	import type { DataColumn } from '$lib/components/organisms/DataTable.svelte';
	import type { Order } from '$lib/domain/orders';

	// Iconos
	import Eye from '@lucide/svelte/icons/eye';
	import Phone from '@lucide/svelte/icons/phone';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import OrderStatusBadge from '$lib/components/molecules/OrderStatusBadge.svelte';
	import RowActions from '$lib/components/molecules/RowActions.svelte';
	import DataTable from '$lib/components/organisms/DataTable.svelte';

	// Dominio
	import { ORDER_PAYMENT_LABEL } from '$lib/domain/orders';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	type TableProps = ComponentProps<typeof DataTable<Order>>;

	interface Props extends Pick<
		TableProps,
		'tabs' | 'search' | 'heading' | 'actions' | 'server' | 'summary'
	> {
		orders: Order[];
		label: string;
		empty: Snippet;
	}

	let { orders, ...rest }: Props = $props();

	const money = useMoney();

	const dateFormatter = new Intl.DateTimeFormat('es-CO', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});

	const columns: DataColumn<Order>[] = [
		{ id: 'number', header: 'Pedido', cell: numberCell },
		{ id: 'customer', header: 'Cliente', cell: customerCell },
		{ id: 'date', header: 'Fecha', cell: dateCell, hideable: true },
		{ id: 'status', header: 'Estado', cell: statusCell, hideable: true },
		{ id: 'payment', header: 'Pago', cell: paymentCell, hideable: true },
		{ id: 'total', header: 'Total', cell: totalCell, class: 'md:text-right' },
		{ id: 'actions', header: '', cell: actionsCell, class: 'w-12' }
	];
</script>

{#snippet numberCell(order: Order)}
	<a
		href="/admin/orders/{order.id}"
		class="font-medium tabular-nums underline-offset-4 hover:underline">#{order.number}</a
	>
{/snippet}

{#snippet customerCell(order: Order)}
	<span class="min-w-0">
		<span class="block truncate">{order.customer_name}</span>
		<span class="text-muted-foreground text-xs">{order.customer_phone}</span>
	</span>
{/snippet}

{#snippet dateCell(order: Order)}
	<span class="text-muted-foreground">{dateFormatter.format(new Date(order.created_at))}</span>
{/snippet}

{#snippet statusCell(order: Order)}
	<OrderStatusBadge status={order.status} />
{/snippet}

{#snippet paymentCell(order: Order)}
	<Badge
		variant={order.payment_status === 'failed' ? 'destructive' : 'outline'}
		class={order.payment_status === 'paid' ? 'px-1.5' : 'text-muted-foreground px-1.5'}
	>
		{ORDER_PAYMENT_LABEL[order.payment_status]}
	</Badge>
{/snippet}

{#snippet totalCell(order: Order)}
	<span class="tabular-nums">{money.formatIn(order.total, order.currency)}</span>
{/snippet}

{#snippet actionsCell(order: Order)}
	<div class="flex justify-end">
		<RowActions label="Acciones del pedido {order.number}">
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<a {...props} href="/admin/orders/{order.id}"><Eye /> Ver pedido</a>
				{/snippet}
			</DropdownMenu.Item>
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<a {...props} href="tel:{order.customer_phone}"><Phone /> Llamar al cliente</a>
				{/snippet}
			</DropdownMenu.Item>
		</RowActions>
	</div>
{/snippet}

<DataTable rows={orders} {columns} rowId={(order) => order.id} {...rest} />
