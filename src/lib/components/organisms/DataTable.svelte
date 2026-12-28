<!--
@component
La tabla de los listados del panel, con la forma del bloque `dashboard-01` de
shadcn: pestañas para filtrar, buscador, elegir columnas y páginas abajo.

El filtro, la búsqueda y la página viven en la URL. Si la API ya pagina, la
página manda `server`; si no, manda todas las filas y la tabla las reparte. Las
celdas son snippets que reciben la fila. En celular cada fila se lee como una
ficha (`table-stack`), con el nombre de la columna delante del dato.
-->
<script lang="ts" module>
	// Tipos
	import type { Snippet } from 'svelte';

	export interface DataColumn<TRow> {
		id: string;
		/** El encabezado. Vacío en la columna de la foto y en la de acciones. */
		header: string;
		cell: Snippet<[TRow]>;
		/** Se puede ocultar desde «Columnas». */
		hideable?: boolean;
		class?: string;
	}

	export interface DataTabs {
		/** El parámetro de la URL. */
		param: string;
		/** Para lectores de pantalla: «Estado». */
		label: string;
		/** `value` vacío es «Todos»: sin parámetro. */
		options: { value: string; label: string; count?: number }[];
	}

	const PAGE_SIZES = [10, 20, 50];
	const DEFAULT_SIZE = 10;
	/** El valor de la pestaña «Todos»: las pestañas no admiten uno vacío. */
	const ALL = 'all';
</script>

<script lang="ts" generics="TRow">
	// Tipos
	import type { ColumnDef, VisibilityState } from '@tanstack/table-core';

	// Svelte
	import { untrack } from 'svelte';

	// Librerías
	import { getCoreRowModel, getPaginationRowModel } from '@tanstack/table-core';

	// Iconos
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Columns3 from '@lucide/svelte/icons/columns-3';
	import Search from '@lucide/svelte/icons/search';

	// App
	import { goto } from '$app/navigation';
	import { page } from '$app/state';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import { createSvelteTable } from '$lib/components/atoms/data-table';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import * as InputGroup from '$lib/components/atoms/input-group';
	import * as Table from '$lib/components/atoms/table';
	import * as Tabs from '$lib/components/atoms/tabs';
	import SelectField from '$lib/components/molecules/SelectField.svelte';
	import TablePagination from '$lib/components/molecules/TablePagination.svelte';

	// Utilidades
	import { cn } from '$lib/utils';
	import { readPage, withParams } from '$lib/utils/url-params';

	interface Props {
		rows: TRow[];
		columns: DataColumn<TRow>[];
		rowId: (row: TRow) => string;
		/** Qué lista la tabla, para lectores de pantalla. */
		label: string;
		/** El conteo del pie: «68 pedidos». Recibe el total. */
		summary?: (total: number) => string;
		tabs?: DataTabs;
		/** El buscador: escribe el parámetro `q`. */
		search?: { placeholder: string };
		/** Un título en vez de pestañas, cuando la tabla va dentro de otra página. */
		heading?: string;
		/** Botones al final de la barra. */
		actions?: Snippet;
		/** Lo que se ve sin filas. */
		empty: Snippet;
		/** La API ya paginó: `rows` es solo la página actual. */
		server?: { page: number; pageCount: number; total: number };
	}

	let {
		rows,
		columns,
		rowId,
		label,
		summary,
		tabs,
		search,
		heading,
		actions,
		empty,
		server
	}: Props = $props();

	let term = $state(untrack(() => page.url.searchParams.get('q') ?? ''));
	let columnVisibility = $state<VisibilityState>({});

	const activeTab = $derived.by(() => {
		const value = tabs ? page.url.searchParams.get(tabs.param) : null;

		return tabs?.options.find((option) => option.value === value)?.value || ALL;
	});

	const sizeParam = $derived(Number(page.url.searchParams.get('size')));
	const pageSize = $derived(PAGE_SIZES.includes(sizeParam) ? sizeParam : DEFAULT_SIZE);
	const total = $derived(server?.total ?? rows.length);
	const pageCount = $derived(server?.pageCount ?? Math.max(1, Math.ceil(rows.length / pageSize)));
	// Al borrar la última fila de la última página, se queda en la que sí existe.
	const current = $derived(
		server?.page ?? Math.min(readPage(page.url.searchParams.get('page')), pageCount)
	);

	const cells = $derived(new Map(columns.map((column) => [column.id, column])));

	const table = createSvelteTable<TRow>({
		get data() {
			return rows;
		},
		get columns(): ColumnDef<TRow>[] {
			return columns.map((column) => ({
				id: column.id,
				header: column.header,
				enableHiding: column.hideable ?? false
			}));
		},
		getRowId: (row) => rowId(row),
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		get manualPagination() {
			return server !== undefined;
		},
		state: {
			get pagination() {
				return { pageIndex: server ? 0 : current - 1, pageSize };
			},
			get columnVisibility() {
				return columnVisibility;
			}
		},
		onColumnVisibilityChange: (updater) => {
			columnVisibility = typeof updater === 'function' ? updater(columnVisibility) : updater;
		}
	});

	const hideable = $derived(table.getAllColumns().filter((column) => column.getCanHide()));

	/** Cambia la URL sin saltar: el filtro y la búsqueda vuelven a la primera página. */
	function navigate(changes: Record<string, string | null>) {
		void goto(withParams(page.url, { page: null, ...changes }), {
			keepFocus: true,
			noScroll: true
		});
	}

	function setTab(value: string) {
		if (tabs && value !== activeTab) navigate({ [tabs.param]: value === ALL ? null : value });
	}

	function submitSearch(event: SubmitEvent) {
		event.preventDefault();
		navigate({ q: term.trim() });
	}
</script>

{#snippet columnsMenu()}
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} type="button" variant="outline" size="sm" class="max-md:hidden">
					<Columns3 />
					Columnas
					<ChevronDown />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="w-48">
			{#each hideable as column (column.id)}
				<DropdownMenu.CheckboxItem
					checked={column.getIsVisible()}
					onCheckedChange={(value) => column.toggleVisibility(value)}
				>
					{cells.get(column.id)?.header}
				</DropdownMenu.CheckboxItem>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>
{/snippet}

<div class="@container/table flex flex-col gap-4">
	<div class="flex flex-wrap items-center gap-2">
		{#if heading}
			<h2 class="text-base font-medium">{heading}</h2>
		{/if}

		{#if tabs}
			<Tabs.Root value={activeTab} onValueChange={setTab} class="hidden @3xl/table:flex">
				<Tabs.List aria-label={tabs.label}>
					{#each tabs.options as option (option.value)}
						<Tabs.Trigger value={option.value || ALL} class="px-2.5">
							{option.label}
							{#if option.count}
								<Badge variant="secondary" class="bg-muted-foreground/30 min-w-5 px-1">
									{option.count}
								</Badge>
							{/if}
						</Tabs.Trigger>
					{/each}
				</Tabs.List>
			</Tabs.Root>
			<SelectField
				name={tabs.param}
				value={activeTab}
				options={tabs.options.map((option) => ({
					value: option.value || ALL,
					label: option.label
				}))}
				onValueChange={setTab}
				align="start"
				aria-label={tabs.label}
				class="w-fit data-[size=default]:h-8 @3xl/table:hidden"
			/>
		{/if}

		<div class="ml-auto flex min-w-0 flex-wrap items-center gap-2">
			{#if search}
				<form onsubmit={submitSearch} role="search" class="min-w-0">
					<InputGroup.Root class="h-8 w-44 sm:w-56">
						<InputGroup.Input
							bind:value={term}
							type="search"
							name="q"
							placeholder={search.placeholder}
							aria-label={search.placeholder}
						/>
						<InputGroup.Addon>
							<Search />
						</InputGroup.Addon>
					</InputGroup.Root>
				</form>
			{/if}
			{#if hideable.length > 0}{@render columnsMenu()}{/if}
			{@render actions?.()}
		</div>
	</div>

	{#if rows.length === 0}
		<div
			class="text-muted-foreground border-border flex flex-col items-center gap-3 rounded-lg border border-dashed px-6 py-16 text-center text-sm"
		>
			{@render empty()}
		</div>
	{:else}
		<div class="border-border overflow-hidden rounded-lg md:border">
			<Table.Root class="table-stack" aria-label={label}>
				<Table.Header>
					{#each table.getHeaderGroups() as group (group.id)}
						<Table.Row class="hover:bg-transparent">
							{#each group.headers as header (header.id)}
								{@const column = cells.get(header.column.id)}
								<Table.Head class={cn('first:pl-4 last:pr-4', column?.class)}>
									{#if column?.header}
										{column.header}
									{:else}
										<span class="sr-only"
											>{header.column.id === 'actions' ? 'Acciones' : 'Foto'}</span
										>
									{/if}
								</Table.Head>
							{/each}
						</Table.Row>
					{/each}
				</Table.Header>
				<Table.Body>
					{#each table.getRowModel().rows as row (row.id)}
						<Table.Row class="relative">
							{#each row.getVisibleCells() as cell (cell.id)}
								{@const column = cells.get(cell.column.id)}
								<Table.Cell
									data-label={column?.header ?? ''}
									class={cn(
										'md:first:pl-4 md:last:pr-4',
										cell.column.id === 'actions' &&
											'max-md:absolute max-md:top-2 max-md:right-2 max-md:w-auto max-md:p-0',
										column?.class
									)}
								>
									{@render column?.cell(row.original)}
								</Table.Cell>
							{/each}
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>

		{#if summary}
			<TablePagination
				page={current}
				{pageCount}
				summary={summary(total)}
				hrefFor={(target) => withParams(page.url, { page: target > 1 ? String(target) : null })}
				pageSize={server || total <= PAGE_SIZES[0]
					? undefined
					: {
							value: pageSize,
							options: PAGE_SIZES,
							onChange: (size) => navigate({ size: size === String(DEFAULT_SIZE) ? null : size })
						}}
			/>
		{/if}
	{/if}
</div>
