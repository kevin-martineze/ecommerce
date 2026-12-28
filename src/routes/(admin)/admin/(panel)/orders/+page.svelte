<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Componentes
	import OrdersTable from '$lib/components/organisms/OrdersTable.svelte';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Dominio
	import { ORDER_STATUS_LABEL, ORDER_STATUSES } from '$lib/domain/orders';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const filtered = $derived(data.filters.status !== null || Boolean(data.filters.q));

	const tabs = $derived({
		param: 'status',
		label: 'Estado del pedido',
		options: [
			{ value: '', label: 'Todos' },
			...ORDER_STATUSES.map((status) => ({
				value: status,
				label: ORDER_STATUS_LABEL[status],
				count: status === 'pending' ? data.pendingOrders : undefined
			}))
		]
	});
</script>

<svelte:head>
	<title>Pedidos — Globerce</title>
</svelte:head>

<PageTemplate title="Pedidos" width="full">
	<OrdersTable
		orders={data.orders}
		label="Pedidos"
		{tabs}
		search={{ placeholder: 'Buscar #número o nombre' }}
		summary={(total) => (total === 1 ? '1 pedido' : `${total} pedidos`)}
		server={{ page: data.filters.page, pageCount: data.pageCount, total: data.total }}
	>
		{#snippet empty()}
			<p>{filtered ? 'No hay pedidos con ese filtro.' : 'Todavía no hay pedidos.'}</p>
		{/snippet}
	</OrdersTable>
</PageTemplate>
