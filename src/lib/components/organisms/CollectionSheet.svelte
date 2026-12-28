<!--
@component
Lo que se edita de una colección ya creada: su foto y los productos etiquetados
encima. Se abre desde la fila, como el panel de detalle del bloque
`dashboard-01` de shadcn. Usa las actions de `/admin/collections`.
-->
<script lang="ts">
	// Tipos
	import type { SelectOption } from '$lib/components/molecules/SelectField.svelte';
	import type { Collection, CollectionLink } from '$lib/domain/settings';

	// Iconos
	import ImagePlus from '@lucide/svelte/icons/image-plus';
	import X from '@lucide/svelte/icons/x';

	// App
	import { enhance } from '$app/forms';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import { Input } from '$lib/components/atoms/input';
	import { Label } from '$lib/components/atoms/label';
	import { Separator } from '$lib/components/atoms/separator';
	import * as Sheet from '$lib/components/atoms/sheet';
	import NumberField from '$lib/components/molecules/NumberField.svelte';
	import SelectField from '$lib/components/molecules/SelectField.svelte';

	// Estado
	import { FormState } from '$lib/utils/form-state.svelte';

	interface Props {
		open: boolean;
		collection: Collection | null;
		links: CollectionLink[];
		productOptions: SelectOption[];
		/** Pide confirmar que se quita un producto. */
		onRemove: (link: CollectionLink) => void;
	}

	let { open = $bindable(false), collection, links, productOptions, onRemove }: Props = $props();

	const photoForm = new FormState();
	const productForm = new FormState();
	const changePhoto = photoForm.submit();
	const addProduct = productForm.submit();
</script>

<Sheet.Root bind:open>
	<Sheet.Content class="overflow-y-auto">
		{#if collection}
			<Sheet.Header>
				<Sheet.Title>{collection.name}</Sheet.Title>
				<Sheet.Description
					>La foto grande y los productos que se etiquetan encima.</Sheet.Description
				>
			</Sheet.Header>

			<div class="flex flex-col gap-6 px-4 pb-6">
				<form
					method="POST"
					action="?/changePhoto"
					enctype="multipart/form-data"
					class="space-y-3"
					use:enhance={changePhoto}
				>
					{#if collection.hero_image_url}
						<img
							src={collection.hero_image_url}
							alt=""
							class="bg-muted aspect-video w-full rounded-lg object-cover"
						/>
					{/if}
					<input type="hidden" name="id" value={collection.id} />
					<Label for="hero-{collection.id}">Foto principal</Label>
					<Input id="hero-{collection.id}" name="file" type="file" accept="image/*" />
					<Button type="submit" size="sm" variant="outline" disabled={photoForm.pending}>
						<ImagePlus />
						{photoForm.pending ? 'Subiendo…' : 'Cambiar foto'}
					</Button>
				</form>

				<Separator />

				<section class="space-y-3">
					<h3 class="font-medium">Productos</h3>
					{#if links.length === 0}
						<p class="text-muted-foreground">Todavía no tiene productos.</p>
					{:else}
						<ul class="divide-border divide-y">
							{#each links as link (link.product_id)}
								<li class="flex items-center gap-3 py-2">
									<span class="min-w-0 flex-1">
										<span class="block truncate">{link.products?.name ?? 'Producto'}</span>
										<span class="text-muted-foreground text-xs">
											{#if link.hotspot_x !== null && link.hotspot_y !== null}
												Etiqueta en {link.hotspot_x}% / {link.hotspot_y}%
											{:else}
												Sin etiquetar
											{/if}
										</span>
									</span>
									<Button
										type="button"
										size="icon-sm"
										variant="ghost"
										aria-label="Quitar {link.products?.name ?? 'producto'}"
										onclick={() => onRemove(link)}
									>
										<X />
									</Button>
								</li>
							{/each}
						</ul>
					{/if}
				</section>

				<form
					method="POST"
					action="?/addProduct"
					class="bg-muted/50 grid grid-cols-2 gap-3 rounded-lg p-4"
					use:enhance={addProduct}
				>
					<input type="hidden" name="collectionId" value={collection.id} />

					<div class="col-span-2 space-y-1.5">
						<Label for="product-{collection.id}">Agregar producto</Label>
						<SelectField
							id="product-{collection.id}"
							name="productId"
							placeholder="Elige un producto"
							options={productOptions}
						/>
					</div>

					<div class="space-y-1.5">
						<Label class="text-xs" for="x-{collection.id}">Posición X (%)</Label>
						<NumberField id="x-{collection.id}" name="hotspotX" value={50} max={100} />
					</div>

					<div class="space-y-1.5">
						<Label class="text-xs" for="y-{collection.id}">Posición Y (%)</Label>
						<NumberField id="y-{collection.id}" name="hotspotY" value={50} max={100} />
					</div>

					<Button
						type="submit"
						size="sm"
						variant="outline"
						class="col-span-2"
						disabled={productForm.pending}
					>
						{productForm.pending ? 'Agregando…' : 'Agregar producto'}
					</Button>
				</form>
			</div>
		{/if}
	</Sheet.Content>
</Sheet.Root>
