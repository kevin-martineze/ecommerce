<!--
@component
El pie de una tabla: cuántas filas hay, cuántas se ven y los botones de
página. Los botones son enlaces: la página vive en la URL.
-->
<script lang="ts">
	// Iconos
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ChevronsLeft from '@lucide/svelte/icons/chevrons-left';
	import ChevronsRight from '@lucide/svelte/icons/chevrons-right';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import { Label } from '$lib/components/atoms/label';
	import SelectField from '$lib/components/molecules/SelectField.svelte';

	interface Props {
		page: number;
		pageCount: number;
		/** El conteo de la izquierda: «68 pedidos». */
		summary: string;
		hrefFor: (page: number) => string;
		/** Filas por página. Sin esto (lo pagina la API) no se ofrece cambiarlas. */
		pageSize?: { value: number; options: number[]; onChange: (size: string) => void };
	}

	let { page, pageCount, summary, hrefFor, pageSize }: Props = $props();

	const uid = $props.id();

	const isFirst = $derived(page <= 1);
	const isLast = $derived(page >= pageCount);
</script>

<div class="flex items-center justify-between gap-4 px-4">
	<p class="text-muted-foreground flex-1 text-sm">{summary}</p>

	<div class="flex items-center gap-4 lg:gap-8">
		{#if pageSize}
			<div class="hidden items-center gap-2 lg:flex">
				<Label for="{uid}-size" class="text-sm font-medium whitespace-nowrap">
					Filas por página
				</Label>
				<SelectField
					id="{uid}-size"
					name="size"
					value={String(pageSize.value)}
					options={pageSize.options.map((size) => ({ value: String(size), label: String(size) }))}
					onValueChange={pageSize.onChange}
					class="w-20 data-[size=default]:h-8"
				/>
			</div>
		{/if}

		{#if pageCount > 1}
			<p class="text-sm font-medium whitespace-nowrap">Página {page} de {pageCount}</p>
			<nav class="flex items-center gap-2" aria-label="Páginas">
				<Button
					href={hrefFor(1)}
					disabled={isFirst}
					variant="outline"
					size="icon-sm"
					class="hidden aria-disabled:pointer-events-none aria-disabled:opacity-50 lg:flex"
					aria-label="Primera página"
				>
					<ChevronsLeft />
				</Button>
				<Button
					href={hrefFor(page - 1)}
					disabled={isFirst}
					variant="outline"
					size="icon-sm"
					class="aria-disabled:pointer-events-none aria-disabled:opacity-50"
					aria-label="Página anterior"
				>
					<ChevronLeft />
				</Button>
				<Button
					href={hrefFor(page + 1)}
					disabled={isLast}
					variant="outline"
					size="icon-sm"
					class="aria-disabled:pointer-events-none aria-disabled:opacity-50"
					aria-label="Página siguiente"
				>
					<ChevronRight />
				</Button>
				<Button
					href={hrefFor(pageCount)}
					disabled={isLast}
					variant="outline"
					size="icon-sm"
					class="hidden aria-disabled:pointer-events-none aria-disabled:opacity-50 lg:flex"
					aria-label="Última página"
				>
					<ChevronsRight />
				</Button>
			</nav>
		{/if}
	</div>
</div>
