<!--
@component
La barra lateral del panel, con la forma del bloque `dashboard-01` de shadcn:
la tienda, «Crear producto» con las notificaciones al lado, la navegación y la
persona en el pie. Va dentro del slot `sidebar` de `AppShellLayout`.
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';
	import type { AdminShell, NavGroup } from '$lib/config/admin-nav';

	// Iconos
	import CirclePlus from '@lucide/svelte/icons/circle-plus';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';

	// App
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';

	// Componentes
	import * as Sidebar from '$lib/components/atoms/sidebar';
	import NavMenu from '$lib/components/molecules/NavMenu.svelte';
	import StoreSwitcher from '$lib/components/molecules/StoreSwitcher.svelte';
	import NavUser from '$lib/components/organisms/NavUser.svelte';

	// Dominio
	import { isActiveLink, navLinks } from '$lib/config/admin-nav';

	interface Props {
		shell: AdminShell;
		groups: NavGroup[];
		/** Lo que va junto a «Crear producto»: la campana de avisos. */
		actions?: Snippet;
	}

	let { shell, groups, actions }: Props = $props();

	/** Cuántos enlaces de «Tienda» se ven sin abrir «Más». */
	const STORE_VISIBLE = 4;

	const sidebar = Sidebar.useSidebar();

	let expanded = $state(false);

	const storeGroup = $derived(groups.find((group) => group.area === 'store'));
	const storeLinks = $derived(navLinks(groups, 'store'));
	const hiddenLinks = $derived(storeLinks.slice(STORE_VISIBLE));

	// Si la página actual está bajo «Más», su enlace se tiene que ver.
	const hiddenActive = $derived(
		hiddenLinks.some((link) => isActiveLink(page.url.pathname, link.href))
	);
	const showAll = $derived(expanded || hiddenActive);

	// En celular la barra es una hoja: al elegir una página, se cierra.
	afterNavigate(() => sidebar.setOpenMobile(false));
</script>

<Sidebar.Header>
	<StoreSwitcher {shell} />
</Sidebar.Header>

<Sidebar.Content>
	<nav aria-label="Panel" class="flex flex-1 flex-col">
		<Sidebar.Group>
			<Sidebar.GroupContent class="flex flex-col gap-2">
				<Sidebar.Menu>
					<Sidebar.MenuItem class="flex items-center gap-2">
						<!-- La acción rápida: lo que más se crea es un producto. -->
						<Sidebar.MenuButton
							class="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground min-w-8 duration-200 ease-linear"
						>
							{#snippet child({ props })}
								<a {...props} href="/admin/products/new">
									<CirclePlus />
									<span>Crear producto</span>
								</a>
							{/snippet}
						</Sidebar.MenuButton>
						{@render actions?.()}
					</Sidebar.MenuItem>
				</Sidebar.Menu>
				<NavMenu links={navLinks(groups, 'main')} counters={shell.counters} />
			</Sidebar.GroupContent>
		</Sidebar.Group>

		{#if storeGroup}
			<Sidebar.Group>
				<Sidebar.GroupLabel>{storeGroup.title}</Sidebar.GroupLabel>
				<NavMenu
					links={showAll ? storeLinks : storeLinks.slice(0, STORE_VISIBLE)}
					counters={shell.counters}
				/>
				{#if hiddenLinks.length > 0 && !hiddenActive}
					<Sidebar.Menu>
						<Sidebar.MenuItem>
							<Sidebar.MenuButton class="text-sidebar-foreground/70">
								{#snippet child({ props })}
									<button
										{...props}
										type="button"
										aria-expanded={expanded}
										onclick={() => (expanded = !expanded)}
									>
										<Ellipsis />
										<span>{expanded ? 'Menos' : 'Más'}</span>
									</button>
								{/snippet}
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					</Sidebar.Menu>
				{/if}
			</Sidebar.Group>
		{/if}

		<Sidebar.Group class="mt-auto">
			<Sidebar.GroupContent>
				<NavMenu links={navLinks(groups, 'help')} counters={shell.counters} />
			</Sidebar.GroupContent>
		</Sidebar.Group>
	</nav>
</Sidebar.Content>

<Sidebar.Footer>
	<NavUser {shell} links={navLinks(groups, 'account')} />
</Sidebar.Footer>
