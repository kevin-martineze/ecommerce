<!--
@component
La persona que entró, en el pie de la barra lateral. Abre el menú de la
cuenta: sus páginas, la plataforma si la administra, y salir.
-->
<script lang="ts">
	// Tipos
	import type { AdminShell, NavLink } from '$lib/config/admin-nav';

	// Iconos
	import EllipsisVertical from '@lucide/svelte/icons/ellipsis-vertical';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Shield from '@lucide/svelte/icons/shield';

	// Componentes
	import * as Avatar from '$lib/components/atoms/avatar';
	import * as DropdownMenu from '$lib/components/atoms/dropdown-menu';
	import * as Sidebar from '$lib/components/atoms/sidebar';

	// Dominio
	import { MEMBER_ROLE_LABEL } from '$lib/domain/account';

	interface Props {
		shell: Pick<AdminShell, 'userName' | 'email' | 'role' | 'isPlatformAdmin'>;
		links: NavLink[];
	}

	let { shell, links }: Props = $props();

	const sidebar = Sidebar.useSidebar();

	// Sin nombre, la línea de arriba dice qué es en la tienda.
	const name = $derived(shell.userName.trim() || MEMBER_ROLE_LABEL[shell.role]);
	const initials = $derived(
		(shell.userName.trim() || shell.email)
			.split(/\s+/)
			.slice(0, 2)
			.map((word) => word.charAt(0).toUpperCase())
			.join('')
	);

	let logoutForm = $state<HTMLFormElement | null>(null);
</script>

{#snippet person()}
	<Avatar.Root class="size-8 rounded-lg after:rounded-lg">
		<Avatar.Fallback class="rounded-lg">{initials}</Avatar.Fallback>
	</Avatar.Root>
	<span class="grid flex-1 text-left text-sm leading-tight">
		<span class="truncate font-medium">{name}</span>
		<span class="text-muted-foreground truncate text-xs">{shell.email}</span>
	</span>
{/snippet}

<Sidebar.Menu>
	<Sidebar.MenuItem>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Sidebar.MenuButton {...props} size="lg" aria-label="Tu cuenta: {name}">
						{@render person()}
						<EllipsisVertical class="ml-auto" />
					</Sidebar.MenuButton>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content
				class="w-(--bits-dropdown-menu-anchor-width) min-w-56"
				side={sidebar.isMobile ? 'top' : 'right'}
				align="end"
				sideOffset={4}
			>
				<DropdownMenu.Label class="p-0 font-normal">
					<div class="text-foreground flex items-center gap-2 px-1 py-1.5">
						{@render person()}
					</div>
				</DropdownMenu.Label>
				<DropdownMenu.Separator />
				<DropdownMenu.Group>
					{#each links as link (link.href)}
						<DropdownMenu.Item>
							{#snippet child({ props })}
								<a {...props} href={link.href}>
									<link.icon />
									{link.label}
								</a>
							{/snippet}
						</DropdownMenu.Item>
					{/each}
					{#if shell.isPlatformAdmin}
						<DropdownMenu.Item>
							{#snippet child({ props })}
								<a {...props} href="/platform">
									<Shield />
									Plataforma
								</a>
							{/snippet}
						</DropdownMenu.Item>
					{/if}
				</DropdownMenu.Group>
				<DropdownMenu.Separator />
				<DropdownMenu.Item onSelect={() => logoutForm?.requestSubmit()}>
					<LogOut />
					Salir
				</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>

		<form bind:this={logoutForm} method="POST" action="/admin/logout" hidden></form>
	</Sidebar.MenuItem>
</Sidebar.Menu>
