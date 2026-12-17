<script lang="ts">
	// Tipos
	import type { PageData } from './$types';

	// Svelte
	import { untrack } from 'svelte';

	// Iconos
	import Plus from '@lucide/svelte/icons/plus';

	// App
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import { Input } from '$lib/components/atoms/input';
	import * as Table from '$lib/components/atoms/table';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const money = useMoney();

	// Valor inicial del buscador: la URL manda a partir de aquí.
	let search = $state(untrack(() => data.search ?? ''));

	const statusLabel = {
		draft: 'Borrador',
		active: 'Publicado',
		archived: 'Archivado'
	};

	function submitSearch(event: SubmitEvent) {
		event.preventDefault();

		const url = new URL(page.url);
		const term = search.trim();

		if (term) url.searchParams.set('q', term);
		else url.searchParams.delete('q');

		goto(url, { keepFocus: true, noScroll: true });
	}
</script>

<svelte:head>
	<title>Productos — Globerce</title>
</svelte:head>

<PageTemplate title="Productos" description="{data.products.length} productos.">
	{#snippet actions()}
		<div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
			<form onsubmit={submitSearch} class="flex min-w-0 flex-1 gap-2 sm:flex-none">
				<Input bind:value={search} placeholder="Buscar producto" class="min-w-0 flex-1 sm:w-48" />
				<Button type="submit" variant="outline">Buscar</Button>
			</form>

			<Button href="/admin/products/new" class="w-full sm:w-auto">
				<Plus class="mr-2 size-4" />
				Nuevo producto
			</Button>
		</div>
	{/snippet}

	{#if data.products.length === 0}
		<div
			class="border-border flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-20 text-center"
		>
			<h2 class="text-xl">Todavía no hay productos</h2>
			<p class="text-muted-foreground max-w-sm text-sm">
				Crea la primera: nombre, precio, fotos y las variaciones con su inventario.
			</p>
			<Button href="/admin/products/new">Crear producto</Button>
		</div>
	{:else}
		<div class="border-border bg-card overflow-hidden rounded-lg border">
			<Table.Root class="table-stack">
				<Table.Header>
					<Table.Row>
						<Table.Head class="w-16"></Table.Head>
						<Table.Head>Producto</Table.Head>
						<Table.Head>Categoría</Table.Head>
						<Table.Head>Precio</Table.Head>
						<Table.Head>Stock</Table.Head>
						<Table.Head>Estado</Table.Head>
					</Table.Row>
				</Table.Header>

				<Table.Body>
					{#each data.products as product (product.id)}
						{@const stock = product.total_stock}
						<Table.Row>
							<Table.Cell data-label="">
								{#if product.thumbnail_url}
									<img src={product.thumbnail_url} alt="" class="bg-muted size-12 object-cover" />
								{:else}
									<div class="bg-muted size-12"></div>
								{/if}
							</Table.Cell>

							<Table.Cell data-label="Producto">
								<a href="/admin/products/{product.id}" class="font-medium">{product.name}</a>
								<p class="text-muted-foreground text-xs">/{product.slug}</p>
							</Table.Cell>

							<Table.Cell data-label="Categoría" class="text-muted-foreground text-sm">
								{product.category_name ?? '—'}
							</Table.Cell>

							<Table.Cell data-label="Precio" class="tabular-nums"
								>{money.format(product.base_price)}</Table.Cell
							>

							<Table.Cell data-label="Stock">
								<span class={stock === 0 ? 'text-destructive' : stock <= 5 ? 'text-sale' : ''}>
									{stock}
								</span>
							</Table.Cell>

							<Table.Cell data-label="Estado">
								<Badge variant={product.status === 'active' ? 'secondary' : 'outline'}>
									{statusLabel[product.status]}
								</Badge>
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>
	{/if}
</PageTemplate>
