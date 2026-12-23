<script lang="ts">
	// Tipos
	import type { DataColumn } from '$lib/components/organisms/DataTable.svelte';
	import type { Coupon } from '$lib/domain/settings';
	import type { PageData } from './$types';

	// Iconos
	import Plus from '@lucide/svelte/icons/plus';
	import Power from '@lucide/svelte/icons/power';
	import Trash2 from '@lucide/svelte/icons/trash-2';

	// App
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';
	import { Button } from '$lib/components/atoms/button';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import { Input } from '$lib/components/atoms/input';
	import CheckboxField from '$lib/components/molecules/CheckboxField.svelte';
	import FormField from '$lib/components/molecules/FormField.svelte';
	import MoneyField from '$lib/components/molecules/MoneyField.svelte';
	import RowActions from '$lib/components/molecules/RowActions.svelte';
	import SelectField from '$lib/components/molecules/SelectField.svelte';
	import ConfirmDeleteDialog from '$lib/components/organisms/ConfirmDeleteDialog.svelte';
	import DataTable from '$lib/components/organisms/DataTable.svelte';
	import FormSection from '$lib/components/organisms/FormSection.svelte';
	import PreviewTemplate from '$lib/components/templates/PreviewTemplate.svelte';

	// Estado
	import { DeleteConfirm } from '$lib/utils/delete-confirm.svelte';
	import { CouponDraft } from './coupon-draft.svelte';

	// Dominio
	import { CURRENCY_NAME } from '$lib/domain/money';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';
	import { submitForm } from '$lib/utils/submit-form';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();

	const money = useMoney();

	const newCoupon = new CouponDraft(() => data);

	const dateFormatter = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium' });
	const deletion = new DeleteConfirm();
	const onDelete = deletion.enhance();

	const term = $derived((page.url.searchParams.get('q') ?? '').toUpperCase());
	const status = $derived(page.url.searchParams.get('status'));
	const rows = $derived(
		data.coupons.filter(
			(coupon) =>
				coupon.code.toUpperCase().includes(term) &&
				(status === 'active' ? coupon.active : status === 'inactive' ? !coupon.active : true)
		)
	);

	const tabs = {
		param: 'status',
		label: 'Estado del cupón',
		options: [
			{ value: '', label: 'Todos' },
			{ value: 'active', label: 'Activos' },
			{ value: 'inactive', label: 'Inactivos' }
		]
	};

	const columns: DataColumn<Coupon>[] = [
		{ id: 'code', header: 'Código', cell: codeCell },
		{ id: 'discount', header: 'Descuento', cell: discountCell },
		{ id: 'status', header: 'Estado', cell: statusCell, hideable: true },
		{ id: 'minimum', header: 'Mínimo', cell: minimumCell, hideable: true },
		{ id: 'uses', header: 'Usos', cell: usesCell, hideable: true },
		{ id: 'ends', header: 'Vence', cell: endsCell, hideable: true },
		{ id: 'actions', header: '', cell: actionsCell, class: 'w-12' }
	];
</script>

<svelte:head>
	<title>Cupones — Globerce</title>
</svelte:head>

{#snippet codeCell(coupon: Coupon)}
	<span class="font-medium">{coupon.code}</span>
{/snippet}

{#snippet discountCell(coupon: Coupon)}
	<span class="tabular-nums">
		{coupon.type === 'percent' ? `${coupon.value}%` : money.format(coupon.value)}
	</span>
{/snippet}

{#snippet statusCell(coupon: Coupon)}
	<Badge variant="outline" class={coupon.active ? 'px-1.5' : 'text-muted-foreground px-1.5'}>
		{coupon.active ? 'Activo' : 'Inactivo'}
	</Badge>
{/snippet}

{#snippet minimumCell(coupon: Coupon)}
	<span class="tabular-nums">
		{coupon.min_subtotal > 0 ? money.format(coupon.min_subtotal) : '—'}
	</span>
{/snippet}

{#snippet usesCell(coupon: Coupon)}
	<span class="tabular-nums">{coupon.uses}{coupon.max_uses ? ` / ${coupon.max_uses}` : ''}</span>
{/snippet}

{#snippet endsCell(coupon: Coupon)}
	<span class="text-muted-foreground">
		{coupon.ends_at ? dateFormatter.format(new Date(coupon.ends_at)) : '—'}
	</span>
{/snippet}

{#snippet actionsCell(coupon: Coupon)}
	<div class="flex justify-end">
		<RowActions label="Acciones del cupón {coupon.code}">
			<DropdownMenu.Item onSelect={() => submitForm(`cambiar-cupon-${coupon.id}`)}>
				<Power />
				{coupon.active ? 'Desactivar' : 'Activar'}
			</DropdownMenu.Item>
			<DropdownMenu.Separator />
			<DropdownMenu.Item
				variant="destructive"
				onSelect={() =>
					deletion.ask(`borrar-cupon-${coupon.id}`, `¿Borrar el cupón ${coupon.code}?`, {
						description: 'Si ya se usó, se desactiva en vez de borrarse.'
					})}
			>
				<Trash2 />
				Borrar
			</DropdownMenu.Item>
		</RowActions>
	</div>
{/snippet}

<PreviewTemplate
	title="Cupones"
	description="El código se valida en el carrito y el descuento lo recalcula el servidor."
	src={newCoupon.src}
	draft={newCoupon.draft}
	previewTitle="Así se ve tu cupón"
>
	{#snippet lead()}
		<DataTable
			{rows}
			{columns}
			rowId={(coupon) => coupon.id}
			label="Cupones"
			{tabs}
			search={{ placeholder: 'Buscar código' }}
			summary={(total) => (total === 1 ? '1 cupón' : `${total} cupones`)}
		>
			{#snippet actions()}
				<Button href="#nuevo-cupon" size="sm">
					<Plus />
					Crear cupón
				</Button>
			{/snippet}
			{#snippet empty()}
				<p>
					{data.coupons.length === 0
						? 'Todavía no hay cupones. Crea el primero aquí abajo.'
						: 'No hay cupones con ese filtro.'}
				</p>
			{/snippet}
		</DataTable>
	{/snippet}

	<FormSection id="nuevo-cupon" title="Nuevo cupón">
		<form
			method="POST"
			action="?/create"
			class="grid gap-4 sm:grid-cols-3"
			use:enhance={newCoupon.create}
		>
			<FormField name="code" label="Código">
				{#snippet children(field)}
					<Input
						{...field}
						required
						placeholder="BIENVENIDA10"
						class="uppercase"
						bind:value={newCoupon.code}
					/>
				{/snippet}
			</FormField>

			<FormField name="type" label="Tipo">
				{#snippet children(field)}
					<SelectField
						id={field.id}
						name={field.name}
						bind:value={newCoupon.type}
						options={[
							{ value: 'percent', label: 'Porcentaje' },
							{ value: 'fixed', label: 'Monto fijo' }
						]}
					/>
				{/snippet}
			</FormField>

			<FormField
				name="value"
				label={newCoupon.type === 'percent'
					? 'Porcentaje (1-100)'
					: `Monto en ${CURRENCY_NAME[money.unit.currency]}`}
			>
				{#snippet children(field)}
					{#if newCoupon.type === 'percent'}
						<Input
							{...field}
							type="number"
							min="1"
							max={100}
							required
							bind:value={newCoupon.value}
						/>
					{:else}
						<MoneyField id={field.id} name={field.name} required bind:value={newCoupon.value} />
					{/if}
				{/snippet}
			</FormField>

			<FormField name="minSubtotal" label="Mínimo de compra">
				{#snippet children(field)}
					<MoneyField id={field.id} name={field.name} bind:value={newCoupon.minSubtotal} />
				{/snippet}
			</FormField>

			<FormField name="maxUses" label="Usos máximos">
				{#snippet children(field)}
					<Input {...field} type="number" min="1" placeholder="Sin límite" />
				{/snippet}
			</FormField>

			<FormField name="endsAt" label="Vence el">
				{#snippet children(field)}
					<Input {...field} type="date" />
				{/snippet}
			</FormField>

			<div class="sm:col-span-3">
				<CheckboxField
					id="active"
					name="active"
					label="Activo desde ya"
					bind:checked={newCoupon.active}
				/>
			</div>

			<div class="sm:col-span-3">
				<Button type="submit" disabled={newCoupon.createForm.pending}>
					{newCoupon.createForm.pending ? 'Creando…' : 'Crear cupón'}
				</Button>
			</div>
		</form>
	</FormSection>
</PreviewTemplate>

<!-- Los envía el menú de cada fila, que se cierra al elegir: el form vive aquí. -->
<div hidden>
	{#each data.coupons as coupon (coupon.id)}
		<form id="cambiar-cupon-{coupon.id}" method="POST" action="?/toggle" use:enhance>
			<input type="hidden" name="id" value={coupon.id} />
			<input type="hidden" name="active" value={String(!coupon.active)} />
		</form>
		<form id="borrar-cupon-{coupon.id}" method="POST" action="?/delete" use:enhance={onDelete}>
			<input type="hidden" name="id" value={coupon.id} />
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
