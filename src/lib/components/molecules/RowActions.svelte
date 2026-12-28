<!--
@component
El menú de tres puntos al final de una fila. Los ítems van como hijos
(`DropdownMenu.Item`).
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';

	// Iconos
	import EllipsisVertical from '@lucide/svelte/icons/ellipsis-vertical';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';

	interface Props {
		/** Para lectores de pantalla: «Acciones de BIENVENIDA10». */
		label: string;
		children: Snippet;
	}

	let { label, children }: Props = $props();
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				type="button"
				variant="ghost"
				size="icon-sm"
				class="text-muted-foreground data-[state=open]:bg-muted"
				aria-label={label}
			>
				<EllipsisVertical />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end" class="w-48">
		{@render children()}
	</DropdownMenu.Content>
</DropdownMenu.Root>
