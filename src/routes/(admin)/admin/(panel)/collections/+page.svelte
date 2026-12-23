<script lang="ts">
	// Tipos
	import type { DataColumn } from '$lib/components/organisms/DataTable.svelte';
	import type { Collection } from '$lib/domain/settings';
	import type { PageData } from './$types';

	// Iconos
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import Trash2 from '@lucide/svelte/icons/trash-2';

	// App
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import * as Card from '$lib/components/atoms/card';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import { Input } from '$lib/components/atoms/input';
	import { Label } from '$lib/components/atoms/label';
	import { Textarea } from '$lib/components/atoms/textarea';
	import CheckboxField from '$lib/components/molecules/CheckboxField.svelte';
	import RowActions from '$lib/components/molecules/RowActions.svelte';
	import CollectionSheet from '$lib/components/organisms/CollectionSheet.svelte';
	import ConfirmDeleteDialog from '$lib/components/organisms/ConfirmDeleteDialog.svelte';
	import DataTable from '$lib/components/organisms/DataTable.svelte';
	import PreviewTemplate from '$lib/components/templates/PreviewTemplate.svelte';

	// Estado
	import { DeleteConfirm } from '$lib/utils/delete-confirm.svelte';
	import { CollectionDraft } from './collection-draft.svelte';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const productOptions = $derived(
		data.products.map((product) => ({ value: product.id, label: product.name }))
	);

	const newCollection = new CollectionDraft(() => data);

	function linksOf(collectionId: string) {
		return data.links.filter((link) => link.collection_id === collectionId);
	}
	const deletion = new DeleteConfirm();
	const onDelete = deletion.enhance();

	// La hoja muestra la colección por id: al guardar, los datos nuevos se ven sin cerrarla.
	let sheetOpen = $state(false);
	let selectedId = $state<string | null>(null);
	const selected = $derived(
		data.collections.find((collection) => collection.id === selectedId) ?? null
	);

	function openSheet(id: string) {
		selectedId = id;
		sheetOpen = true;
	}

	const term = $derived((page.url.searchParams.get('q') ?? '').toLowerCase());
	const status = $derived(page.url.searchParams.get('status'));
	const rows = $derived(
		data.collections.filter(
			(collection) =>
				collection.name.toLowerCase().includes(term) &&
				(status === 'active' ? collection.active : status === 'hidden' ? !collection.active : true)
		)
	);

	const tabs = {
		param: 'status',
		label: 'Estado de la colección',
		options: [
			{ value: '', label: 'Todas' },
			{ value: 'active', label: 'Publicadas' },
			{ value: 'hidden', label: 'Ocultas' }
		]
	};

	const columns: DataColumn<Collection>[] = [
		{ id: 'photo', header: '', cell: photoCell, class: 'w-16' },
		{ id: 'name', header: 'Colección', cell: nameCell },
		{ id: 'status', header: 'Estado', cell: statusCell, hideable: true },
		{ id: 'products', header: 'Productos', cell: productsCell, hideable: true },
		{ id: 'actions', header: '', cell: actionsCell, class: 'w-12' }
	];
</script>

<svelte:head>
	<title>Colecciones — Globerce</title>
</svelte:head>

{#snippet photoCell(collection: Collection)}
	{#if collection.hero_image_url}
		<img src={collection.hero_image_url} alt="" class="bg-muted size-10 rounded-md object-cover" />
	{:else}
		<div class="bg-muted size-10 rounded-md"></div>
	{/if}
{/snippet}

{#snippet nameCell(collection: Collection)}
	<span class="min-w-0">
		<button
			type="button"
			class="block max-w-full truncate text-left font-medium underline-offset-4 hover:underline"
			onclick={() => openSheet(collection.id)}
		>
			{collection.name}
		</button>
		<span class="text-muted-foreground block truncate text-xs">
			/collections/{collection.slug}
		</span>
	</span>
{/snippet}

{#snippet statusCell(collection: Collection)}
	<Badge variant="outline" class={collection.active ? 'px-1.5' : 'text-muted-foreground px-1.5'}>
		{collection.active ? 'Publicada' : 'Oculta'}
	</Badge>
{/snippet}

{#snippet productsCell(collection: Collection)}
	<span class="tabular-nums">{linksOf(collection.id).length}</span>
{/snippet}

{#snippet actionsCell(collection: Collection)}
	<div class="flex justify-end">
		<RowActions label="Acciones de {collection.name}">
			<DropdownMenu.Item onSelect={() => openSheet(collection.id)}>
				<Pencil />
				Foto y productos
			</DropdownMenu.Item>
			<DropdownMenu.Item>
				{#snippet child({ props })}
					<a
						{...props}
						href="{data.storeUrl}/collections/{collection.slug}"
						target="_blank"
						rel="noopener noreferrer"><ExternalLink /> Ver en la tienda</a
					>
				{/snippet}
			</DropdownMenu.Item>
			<DropdownMenu.Separator />
			<DropdownMenu.Item
				variant="destructive"
				onSelect={() =>
					deletion.ask(
						`borrar-coleccion-${collection.id}`,
						`¿Borrar la colección ${collection.name}?`,
						{
							description: 'Los productos no se borran; solo deja de existir esta colección.'
						}
					)}
			>
				<Trash2 />
				Borrar
			</DropdownMenu.Item>
		</RowActions>
	</div>
{/snippet}

<PreviewTemplate
	title="Colecciones"
	description="Páginas editoriales con una foto grande y productos etiquetados encima."
	src={newCollection.src}
	draft={newCollection.draft}
	previewTitle="Así se ve tu colección"
>
	{#snippet lead()}
		<DataTable
			{rows}
			{columns}
			rowId={(collection) => collection.id}
			label="Colecciones"
			{tabs}
			search={{ placeholder: 'Buscar colección' }}
			summary={(total) => (total === 1 ? '1 colección' : `${total} colecciones`)}
		>
			{#snippet actions()}
				<Button href="#nueva-coleccion" size="sm">
					<Plus />
					Crear colección
				</Button>
			{/snippet}
			{#snippet empty()}
				<p>
					{data.collections.length === 0
						? 'Todavía no hay colecciones. Crea la primera aquí abajo.'
						: 'No hay colecciones con ese filtro.'}
				</p>
			{/snippet}
		</DataTable>
	{/snippet}

	<Card.Root id="nueva-coleccion" class="scroll-mt-16">
		<Card.Header>
			<Card.Title>Nueva colección</Card.Title>
		</Card.Header>

		<Card.Content>
			<form
				method="POST"
				action="?/create"
				enctype="multipart/form-data"
				class="grid gap-4 sm:grid-cols-2"
				use:enhance={newCollection.create}
			>
				<div class="space-y-2">
					<Label for="name">Nombre</Label>
					<Input
						id="name"
						name="name"
						required
						placeholder="Temporada clara"
						bind:value={newCollection.name}
					/>
				</div>

				<div class="space-y-2">
					<Label for="slug">Slug (opcional)</Label>
					<Input
						id="slug"
						name="slug"
						placeholder="temporada-clara"
						pattern="[a-z0-9-]+"
						bind:value={newCollection.slug}
					/>
				</div>

				<div class="space-y-2 sm:col-span-2">
					<Label for="file">Foto principal</Label>
					<Input
						id="file"
						name="file"
						type="file"
						accept="image/*"
						onchange={(event) => (newCollection.image = event.currentTarget.files?.[0] ?? null)}
					/>
					<p class="text-muted-foreground text-xs">
						Se guarda en tres tamaños para que cargue rápido. Máximo 12 MB.
					</p>
				</div>

				<div class="space-y-2 sm:col-span-2">
					<Label for="description">Descripción</Label>
					<Textarea
						id="description"
						name="description"
						rows={2}
						bind:value={newCollection.description}
					/>
				</div>

				<div class="sm:col-span-2">
					<CheckboxField
						id="active"
						name="active"
						label="Publicada"
						bind:checked={newCollection.active}
					/>
				</div>

				<div class="sm:col-span-2">
					<Button type="submit" disabled={newCollection.createForm.pending}>
						{newCollection.createForm.pending ? 'Creando…' : 'Crear colección'}
					</Button>
				</div>
			</form>
		</Card.Content>
	</Card.Root>
</PreviewTemplate>

<CollectionSheet
	bind:open={sheetOpen}
	collection={selected}
	links={selected ? linksOf(selected.id) : []}
	{productOptions}
	onRemove={(link) =>
		deletion.ask(
			`quitar-${link.collection_id}-${link.product_id}`,
			'¿Quitar este producto de la colección?',
			{
				description: 'El producto sigue en la tienda; solo deja de salir en esta colección.',
				confirmLabel: 'Quitar',
				pendingLabel: 'Quitando…'
			}
		)}
/>

<!-- Los confirma el diálogo de abajo: los menús y la hoja se cierran, el form no. -->
<div hidden>
	{#each data.collections as collection (collection.id)}
		<form
			id="borrar-coleccion-{collection.id}"
			method="POST"
			action="?/delete"
			use:enhance={onDelete}
		>
			<input type="hidden" name="id" value={collection.id} />
		</form>
	{/each}
	{#each data.links as link (`${link.collection_id}-${link.product_id}`)}
		<form
			id="quitar-{link.collection_id}-{link.product_id}"
			method="POST"
			action="?/removeProduct"
			use:enhance={onDelete}
		>
			<input type="hidden" name="collectionId" value={link.collection_id} />
			<input type="hidden" name="productId" value={link.product_id} />
		</form>
	{/each}
</div>

<ConfirmDeleteDialog
	bind:open={deletion.open}
	title={deletion.target?.title ?? ''}
	description={deletion.target?.description}
	form={deletion.target?.formId ?? ''}
	confirmLabel={deletion.target?.confirmLabel}
	pendingLabel={deletion.target?.pendingLabel}
	pending={deletion.pending}
/>
