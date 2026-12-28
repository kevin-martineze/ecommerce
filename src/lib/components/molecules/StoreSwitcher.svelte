<!--
@component
La tienda que se administra, arriba de la barra lateral: su logo o su nombre.
Con una sola tienda es el enlace a la vitrina; si la cuenta tiene varias, abre
un menú para cambiar de una a otra.
-->
<script lang="ts">
	// Tipos
	import type { AdminShell } from '$lib/config/admin-nav';

	// Svelte
	import { tick } from 'svelte';

	// Iconos
	import Check from '@lucide/svelte/icons/check';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Store from '@lucide/svelte/icons/store';

	// Componentes
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import * as Sidebar from '$lib/components/atoms/sidebar';
	import StoreBrand from '$lib/components/molecules/StoreBrand.svelte';

	interface Props {
		shell: Pick<AdminShell, 'storeName' | 'storeLogo' | 'storeUrl' | 'otherStores'>;
	}

	let { shell }: Props = $props();

	let form = $state<HTMLFormElement | null>(null);
	let storeId = $state('');

	// El valor llega al input oculto en el siguiente tick: el envío lo espera.
	function switchTo(id: string) {
		storeId = id;
		void tick().then(() => form?.requestSubmit());
	}
</script>

{#snippet brand()}
	{#if !shell.storeLogo}
		<Store class="size-5!" />
	{/if}
	<span class="flex min-w-0 items-center truncate text-base font-semibold">
		<StoreBrand name={shell.storeName} logoUrl={shell.storeLogo} class="h-6 max-w-40 md:h-6" />
	</span>
{/snippet}

<Sidebar.Menu>
	<Sidebar.MenuItem>
		{#if shell.otherStores.length === 0}
			<Sidebar.MenuButton class="data-[slot=sidebar-menu-button]:p-1.5!">
				{#snippet child({ props })}
					<a {...props} href={shell.storeUrl} target="_blank" rel="noopener noreferrer">
						{@render brand()}
						<span class="sr-only">(abre tu tienda en otra pestaña)</span>
					</a>
				{/snippet}
			</Sidebar.MenuButton>
		{:else}
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Sidebar.MenuButton {...props} class="data-[slot=sidebar-menu-button]:p-1.5!">
							{@render brand()}
							<ChevronsUpDown class="text-muted-foreground ml-auto" />
						</Sidebar.MenuButton>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start" class="w-(--bits-dropdown-menu-anchor-width) min-w-56">
					<DropdownMenu.Group>
						<DropdownMenu.GroupHeading>Tus tiendas</DropdownMenu.GroupHeading>
						<DropdownMenu.Item>
							<Store />
							<span class="truncate">{shell.storeName}</span>
							<Check class="ml-auto" />
						</DropdownMenu.Item>
						{#each shell.otherStores as store (store.id)}
							<DropdownMenu.Item onSelect={() => switchTo(store.id)}>
								<Store />
								<span class="truncate">{store.name}</span>
							</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Group>
					<DropdownMenu.Separator />
					<DropdownMenu.Item>
						{#snippet child({ props })}
							<a {...props} href={shell.storeUrl} target="_blank" rel="noopener noreferrer">
								<ExternalLink />
								Ver tienda
							</a>
						{/snippet}
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>

			<form bind:this={form} method="POST" action="/admin/switch-store" hidden>
				<input type="hidden" name="storeId" value={storeId} />
			</form>
		{/if}
	</Sidebar.MenuItem>
</Sidebar.Menu>
