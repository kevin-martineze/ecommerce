<script lang="ts">
	// Tipos
	import type { DataColumn } from '$lib/components/organisms/DataTable.svelte';
	import type { PageData } from './$types';

	// Iconos
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';

	// App
	import { page } from '$app/state';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import RowActions from '$lib/components/molecules/RowActions.svelte';
	import DataTable from '$lib/components/organisms/DataTable.svelte';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	type Product = PageData['products'][number];

	const money = useMoney();

	const statusLabel = {
		draft: 'Borrador',
		active: 'Publicado',
		archived: 'Archivado'
	};

	const STATUSES: Product['status'][] = ['active', 'draft', 'archived'];

	const status = $derived(page.url.searchParams.get('status'));
	const rows = $derived(
		STATUSES.some((candidate) => candidate === status)
			? data.products.filter((product) => product.status === status)
			: data.products
	);

	const tabs = $derived({
		param: 'status',
		label: 'Estado del producto',
		options: [
			{ value: '', label: 'Todos' },
			{ value: 'active', label: 'Publicados' },
			{
				value: 'draft',
				label: 'Borradores',
				count: data.products.filter((product) => product.status === 'draft').length
			},
			{ value: 'archived', label: 'Archivados' }
		]
	});

	const columns: DataColumn<Product>[] = [
		{ id: 'photo', header: '', cell: photoCell, class: 'w-16' },
		{ id: 'name', header: 'Producto', cell: nameCell },
		{ id: 'category', header: 'Categoría', cell: categoryCell, hideable: true },
		{ id: 'status', header: 'Estado', cell: statusCell, hideable: true },
		{ id: 'stock', header: 'Stock', cell: stockCell, hideable: true, class: 'md:text-right' },
		{ id: 'price', header: 'Precio', cell: priceCell, hideable: true, class: 'md:text-right' },
		{ id: 'actions', header: '', cell: actionsCell, class: 'w-12' }
	];
</script>

<svelte:head>
	<title>Productos — Globerce</title>
</svelte:head>

{#snippet photoCell(product: Product)}
	{#if product.thumbnail_url}
		<img src={product.thumbnail_url} alt="" class="bg-muted size-10 rounded-md object-cover" />
	{:else}
		<div class="bg-muted size-10 rounded-md"></div>
	{/if}
{/snippet}

{#snippet nameCell(product: Product)}
	<span class="min-w-0">
		<a
			href="/admin/products/{product.id}"
			class="block truncate font-medium underline-offset-4 hover:underline">{product.name}</a
		>
		<span class="text-muted-foreground block truncate text-xs">/{product.slug}</span>
	</span>
{/snippet}

{#snippet categoryCell(product: Product)}
	<span class="text-muted-foreground">{product.category_name ?? '—'}</span>
{/snippet}

{#snippet statusCell(product: Product)}
	<Badge
		variant="outline"
		class={product.status === 'active' ? 'px-1.5' : 'text-muted-foreground px-1.5'}
	>
		{statusLabel[product.status]}
	</Badge>
{/snippet}

{#snippet stockCell(product: Product)}
	<span
		class={[
			'tabular-nums',
			product.total_stock === 0 ? 'text-destructive' : product.total_stock <= 5 && 'text-sale'
		]}
	>
		{product.total_stock}
	</span>
{/snippet}

{#snippet priceCell(product: Product)}
	<span class="tabular-nums">{money.format(product.base_price)}</span>
{/snippet}

{#snippet actionsCell(product: Product)}
	<div class="flex justify-end">
		<RowActions label="Acciones de {product.name}">
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<a {...props} href="/admin/products/{product.id}"><Pencil /> Editar</a>
				{/snippet}
			</DropdownMenu.Item>
			{#if product.status === 'active'}
				<DropdownMenu.Item>
					{#snippet child({ props })}
						<a
							{...props}
							href="{data.storeUrl}/shop/{product.slug}"
							target="_blank"
							rel="noopener noreferrer"><ExternalLink /> Ver en la tienda</a
						>
					{/snippet}
				</DropdownMenu.Item>
			{/if}
		</RowActions>
	</div>
{/snippet}

<PageTemplate title="Productos" width="full">
	<DataTable
		{rows}
		{columns}
		rowId={(product) => product.id}
		label="Productos"
		{tabs}
		search={{ placeholder: 'Buscar producto' }}
		summary={(total) => (total === 1 ? '1 producto' : `${total} productos`)}
	>
		{#snippet actions()}
			<Button href="/admin/products/new" size="sm">
				<Plus />
				Crear producto
			</Button>
		{/snippet}
		{#snippet empty()}
			{#if data.search || status}
				<p>No hay productos con ese filtro.</p>
			{:else}
				<h2 class="text-foreground text-base">Todavía no hay productos</h2>
				<p class="max-w-sm">
					Crea el primero: nombre, precio, fotos y las variaciones con su inventario.
				</p>
				<Button href="/admin/products/new">Crear producto</Button>
			{/if}
		{/snippet}
	</DataTable>
</PageTemplate>
