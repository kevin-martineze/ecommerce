<script lang="ts">
	// Tipos
	import type { DataColumn } from '$lib/components/organisms/DataTable.svelte';
	import type { PageData } from './$types';

	// Iconos
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';

	// App
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import NumberField from '$lib/components/molecules/NumberField.svelte';
	import RowActions from '$lib/components/molecules/RowActions.svelte';
	import ConfirmDeleteDialog from '$lib/components/organisms/ConfirmDeleteDialog.svelte';
	import DataTable from '$lib/components/organisms/DataTable.svelte';
	import PageTemplate from '$lib/components/templates/PageTemplate.svelte';

	// Estado
	import { DeleteConfirm } from '$lib/utils/delete-confirm.svelte';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	type Group = PageData['groups'][number];
	type Row = Group['rows'][number] & { product: Pick<Group, 'id' | 'name'>; units: number };

	const deletion = new DeleteConfirm();
	const onDelete = deletion.enhance();

	// Una fila por variación, en el orden de la API: los productos por agotarse primero.
	const variants = $derived(
		data.groups.flatMap((group): Row[] => {
			const units = group.rows.reduce((sum, row) => sum + row.stock, 0);

			return group.rows.map((row) => ({ ...row, product: group, units }));
		})
	);

	const term = $derived((page.url.searchParams.get('q') ?? '').toLowerCase());
	const rows = $derived(
		variants.filter((row) =>
			[row.product.name, row.label, row.sku ?? ''].some((text) => text.toLowerCase().includes(term))
		)
	);

	const tabs = {
		param: 'low',
		label: 'Qué stock ver',
		options: [
			{ value: '', label: 'Todo' },
			{ value: '1', label: 'Stock bajo' }
		]
	};

	const columns: DataColumn<Row>[] = [
		{ id: 'product', header: 'Producto', cell: productCell },
		{ id: 'variant', header: 'Variación', cell: variantCell },
		{ id: 'sku', header: 'Referencia', cell: skuCell, hideable: true },
		{ id: 'stock', header: 'Stock', cell: stockCell, class: 'md:w-64' },
		{ id: 'actions', header: '', cell: actionsCell, class: 'w-12' }
	];
</script>

<svelte:head>
	<title>Inventario — Globerce</title>
</svelte:head>

{#snippet productCell(row: Row)}
	<span class="min-w-0">
		<a
			href="/admin/products/{row.product.id}"
			class="block truncate font-medium underline-offset-4 hover:underline">{row.product.name}</a
		>
		<span class="text-muted-foreground text-xs">{row.units} unidades en total</span>
	</span>
{/snippet}

{#snippet variantCell(row: Row)}
	<span class="flex items-center gap-2">
		{#if row.hex}
			<span
				class="border-border block size-3.5 flex-none rounded-full border"
				style="background-color: {row.hex}"
			></span>
		{/if}
		{row.label || '—'}
		{#if !row.active}
			<span class="text-muted-foreground text-xs">· inactiva</span>
		{/if}
	</span>
{/snippet}

{#snippet skuCell(row: Row)}
	<span class="text-muted-foreground tabular-nums">{row.sku ?? '—'}</span>
{/snippet}

{#snippet stockCell(row: Row)}
	<div class="flex items-center gap-2">
		<NumberField
			form="stock-{row.id}"
			name="stock"
			value={row.stock}
			invalid={row.stock === 0}
			class="w-32"
			aria-label="Stock de {row.product.name} {row.label}"
		/>
		<Button type="submit" form="stock-{row.id}" size="sm" variant="outline">Guardar</Button>
	</div>
{/snippet}

{#snippet actionsCell(row: Row)}
	<div class="flex justify-end">
		<RowActions label="Acciones de {row.product.name} {row.label}">
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<a {...props} href="/admin/products/{row.product.id}"><Pencil /> Editar producto</a>
				{/snippet}
			</DropdownMenu.Item>
			<DropdownMenu.Separator />
			<DropdownMenu.Item
				variant="destructive"
				onSelect={() =>
					deletion.ask(`borrar-${row.id}`, `¿Borrar ${row.label || 'esta variación'}?`, {
						description:
							'Si ya salió en pedidos no se borra: se desactiva, para conservar el historial.'
					})}
			>
				<Trash2 />
				Borrar variación
			</DropdownMenu.Item>
		</RowActions>
	</div>
{/snippet}

<PageTemplate
	title="Inventario"
	description="Edita el stock de cada variación. Los pedidos lo descuentan solos."
	width="full"
>
	<DataTable
		{rows}
		{columns}
		rowId={(row) => row.id}
		label="Inventario"
		{tabs}
		search={{ placeholder: 'Buscar producto o referencia' }}
		summary={(total) => (total === 1 ? '1 variación' : `${total} variaciones`)}
	>
		{#snippet empty()}
			<p>
				{term
					? 'No hay variaciones con esa búsqueda.'
					: data.onlyLow
						? 'Nada con stock bajo.'
						: 'Todavía no hay variaciones creadas.'}
			</p>
		{/snippet}
	</DataTable>

	<ConfirmDeleteDialog
		bind:open={deletion.open}
		title={deletion.target?.title ?? ''}
		description={deletion.target?.description}
		form={deletion.target?.formId ?? ''}
		confirmLabel={deletion.target?.confirmLabel}
		pendingLabel={deletion.target?.pendingLabel}
		pending={deletion.pending}
	/>

	<!-- El HTML no admite <form> dentro de <tbody>: viven aquí y se referencian por id. -->
	<div hidden>
		{#each variants as row (row.id)}
			<form id="stock-{row.id}" method="POST" action="?/stock" use:enhance>
				<input type="hidden" name="variantId" value={row.id} />
			</form>

			<form id="borrar-{row.id}" method="POST" action="?/delete" use:enhance={onDelete}>
				<input type="hidden" name="variantId" value={row.id} />
			</form>
		{/each}
	</div>
</PageTemplate>
