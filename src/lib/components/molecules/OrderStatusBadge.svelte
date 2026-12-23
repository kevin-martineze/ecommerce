<!--
@component
El estado de un pedido en una tabla: el icono dice de un vistazo si ya
terminó, si va en camino o si se canceló.
-->
<script lang="ts">
	// Tipos
	import type { Component } from 'svelte';
	import type { OrderStatus } from '$lib/domain/orders';

	// Iconos
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CircleX from '@lucide/svelte/icons/circle-x';
	import Clock from '@lucide/svelte/icons/clock';
	import PackageCheck from '@lucide/svelte/icons/package-check';
	import Truck from '@lucide/svelte/icons/truck';

	// Componentes
	import { Badge } from '$lib/components/atoms/badge';

	// Dominio
	import { ORDER_STATUS_LABEL } from '$lib/domain/orders';

	interface Props {
		status: OrderStatus;
	}

	let { status }: Props = $props();

	const ICON: Record<OrderStatus, Component> = {
		pending: Clock,
		confirmed: PackageCheck,
		shipped: Truck,
		delivered: CircleCheck,
		cancelled: CircleX
	};

	const Icon = $derived(ICON[status]);
</script>

<Badge variant="outline" class="text-muted-foreground px-1.5">
	<Icon
		class={status === 'delivered'
			? 'text-success'
			: status === 'cancelled'
				? 'text-destructive'
				: undefined}
	/>
	{ORDER_STATUS_LABEL[status]}
</Badge>
