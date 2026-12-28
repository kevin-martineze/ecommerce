<!--
@component
Una lista de enlaces de la barra lateral, con su contador y la página actual
marcada.
-->
<script lang="ts">
	// Tipos
	import type { NavCounter, NavLink } from '$lib/config/admin-nav';

	// App
	import { page } from '$app/state';

	// Componentes
	import * as Sidebar from '$lib/components/atoms/sidebar';

	// Dominio
	import { isActiveLink } from '$lib/config/admin-nav';

	interface Props {
		links: NavLink[];
		counters: Record<NavCounter, number>;
	}

	let { links, counters }: Props = $props();
</script>

<Sidebar.Menu>
	{#each links as link (link.href)}
		{@const active = isActiveLink(page.url.pathname, link.href)}
		{@const count = link.counter ? counters[link.counter] : 0}
		<Sidebar.MenuItem>
			<Sidebar.MenuButton isActive={active}>
				{#snippet child({ props })}
					<a {...props} href={link.href} aria-current={active ? 'page' : undefined}>
						<link.icon />
						<span>{link.label}</span>
					</a>
				{/snippet}
			</Sidebar.MenuButton>
			{#if count > 0}
				<Sidebar.MenuBadge>{count}</Sidebar.MenuBadge>
			{/if}
		</Sidebar.MenuItem>
	{/each}
</Sidebar.Menu>
