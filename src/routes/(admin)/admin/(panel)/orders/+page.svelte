<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Svelte
	import { untrack } from 'svelte';

	// App
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import { Input } from '$lib/components/atoms/input';
	import * as Table from '$lib/components/atoms/table';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Dominio
	import { ORDER_STATUSES, ORDER_STATUS_LABEL } from '$lib/domain/orders';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const money = useMoney();

	// Valor inicial del buscador: la URL manda a partir de aquí.
	let search = $state(untrack(() => data.filters.q ?? ''));

	const dateFormatter = new Intl.DateTimeFormat('es-CO', {
		day: '2-digit',
		month: 'short',
		year: 'numeric'
	});

	function setStatus(status: string | null) {
		const url = new URL(page.url);

		if (status) url.searchParams.set('status', status);
		else url.searchParams.delete('status');

		url.searchParams.delete('page');
		goto(url, { keepFocus: true, noScroll: true });
	}

	function submitSearch(event: SubmitEvent) {
		event.preventDefault();

		const url = new URL(page.url);
		const term = search.trim();

		if (term) url.searchParams.set('q', term);
		else url.searchParams.delete('q');

		url.searchParams.delete('page');
		goto(url, { keepFocus: true, noScroll: true });
	}

	function pageUrl(target: number): string {
		const url = new URL(page.url);
		url.searchParams.set('page', String(target));
		return `${url.pathname}${url.search}`;
	}
</script>

<svelte:head>
	<title>Pedidos — Globerce</title>
</svelte:head>

<PageTemplate title="Pedidos" description="{data.total} en total.">
	<div class="mb-4 flex flex-wrap items-center gap-2">
		<Button
			type="button"
			size="sm"
			variant={data.filters.status === null ? 'default' : 'outline'}
			onclick={() => setStatus(null)}
		>
			Todos
		</Button>

		{#each ORDER_STATUSES as status (status)}
			<Button
				type="button"
				size="sm"
				variant={data.filters.status === status ? 'default' : 'outline'}
				onclick={() => setStatus(status)}
			>
				{ORDER_STATUS_LABEL[status]}
			</Button>
		{/each}

		<form onsubmit={submitSearch} class="ml-auto flex gap-2">
			<Input bind:value={search} placeholder="Buscar #número o nombre" class="w-56" />
			<Button type="submit" variant="outline">Buscar</Button>
		</form>
	</div>

	{#if data.orders.length === 0}
		<p
			class="text-muted-foreground border-border border border-dashed px-6 py-16 text-center text-sm"
		>
			No hay pedidos con ese filtro.
		</p>
	{:else}
		<div class="border-border bg-card overflow-hidden rounded-lg border">
			<Table.Root class="table-stack">
				<Table.Header>
					<Table.Row>
						<Table.Head>Pedido</Table.Head>
						<Table.Head>Cliente</Table.Head>
						<Table.Head>Fecha</Table.Head>
						<Table.Head>Estado</Table.Head>
						<Table.Head class="text-right">Total</Table.Head>
					</Table.Row>
				</Table.Header>

				<Table.Body>
					{#each data.orders as order (order.id)}
						<Table.Row>
							<Table.Cell data-label="Pedido">
								<a href="/admin/orders/{order.id}" class="font-medium">#{order.number}</a>
							</Table.Cell>
							<Table.Cell data-label="Cliente">
								<span class="block">{order.customer_name}</span>
								<span class="text-muted-foreground text-xs">{order.customer_phone}</span>
							</Table.Cell>
							<Table.Cell data-label="Fecha" class="text-muted-foreground text-sm">
								{dateFormatter.format(new Date(order.created_at))}
							</Table.Cell>
							<Table.Cell data-label="Estado">
								<Badge variant={order.status === 'cancelled' ? 'destructive' : 'secondary'}>
									{ORDER_STATUS_LABEL[order.status]}
								</Badge>

								{#if order.payment_status === 'paid'}
									<Badge class="ml-1.5">Pagado</Badge>
								{/if}
							</Table.Cell>
							<Table.Cell data-label="Total" class="text-right tabular-nums"
								>{money.formatIn(order.total, order.currency)}</Table.Cell
							>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>

		{#if data.pageCount > 1}
			<nav class="mt-6 flex justify-center gap-2">
				{#each Array.from({ length: data.pageCount }, (_, index) => index + 1) as target (target)}
					<a
						href={pageUrl(target)}
						class="border-border grid size-9 place-items-center border text-sm {target ===
						data.filters.page
							? 'bg-primary text-primary-foreground'
							: 'hover:bg-accent'}"
					>
						{target}
					</a>
				{/each}
			</nav>
		{/if}
	{/if}
</PageTemplate>
