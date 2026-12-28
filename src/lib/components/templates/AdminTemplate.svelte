<!--
@component
El panel de una tienda: `AppShellLayout` con la barra lateral, «Ver tienda» y
el aviso de la suscripción fijos. Lo usa el layout de
`(panel)`; cada página pone su contenido con `PageTemplate`.
-->
<script lang="ts">
	// Tipos
	import type { Snippet } from 'svelte';
	import type { AdminShell } from '$lib/config/admin-nav';
	import type { SubscriptionNotice } from '$lib/domain/account';
	import type { NotificationInbox } from '$lib/domain/notifications';

	// Componentes
	import { Button } from '$lib/components/atoms/button';
	import AppShellLayout from '$lib/components/layouts/AppShellLayout.svelte';
	import ActionToasts from '$lib/components/molecules/ActionToasts.svelte';
	import SubscriptionBanner from '$lib/components/molecules/SubscriptionBanner.svelte';
	import ThemeToggle from '$lib/components/molecules/ThemeToggle.svelte';
	import AdminSidebar from '$lib/components/organisms/AdminSidebar.svelte';
	import NotificationBell from '$lib/components/organisms/NotificationBell.svelte';

	// Estado
	import { liveNotifications } from '$lib/stores/live-notifications.svelte';

	// Dominio
	import { ADMIN_NAV, navFor } from '$lib/config/admin-nav';

	interface Props {
		shell: AdminShell;
		/** El aviso del plan (vencido, por vencer), o null. */
		notice: SubscriptionNotice | null;
		/** Los últimos avisos y el total sin leer, de la carga del layout. */
		notifications: NotificationInbox;
		/** Cómo arranca la barra lateral: lo que quedó en la cookie. */
		sidebarOpen?: boolean;
		children: Snippet;
	}

	let { shell, notice, notifications, sidebarOpen, children }: Props = $props();

	const BASE_PATH = '/admin/notifications';

	// Una sola conexión aunque la campana se pinte en la barra y en el celular.
	const center = liveNotifications({ inbox: () => notifications, basePath: BASE_PATH });

	const groups = $derived(navFor(ADMIN_NAV, shell.role));
</script>

<AppShellLayout class="admin-shell" {sidebarOpen}>
	{#snippet sidebar()}
		<AdminSidebar {shell} {groups}>
			{#snippet actions()}
				<ThemeToggle />
				<NotificationBell {center} basePath={BASE_PATH} align="start" variant="outline" />
			{/snippet}
		</AdminSidebar>
	{/snippet}

	{#snippet barEnd()}
		<Button
			href={shell.storeUrl}
			target="_blank"
			rel="noopener noreferrer"
			variant="ghost"
			size="sm"
			class="hidden sm:flex"
		>
			Ver tienda
		</Button>
		<!-- En celular la barra lateral está cerrada: el tema y la campana van a la vista. -->
		<div class="md:hidden">
			<ThemeToggle />
		</div>
		<NotificationBell {center} basePath={BASE_PATH} class="md:hidden" />
	{/snippet}

	{#snippet banner()}
		{#if notice}
			<div class="px-4 pt-4 lg:px-6">
				<SubscriptionBanner {notice} />
			</div>
		{/if}
	{/snippet}

	{@render children()}
</AppShellLayout>

<ActionToasts />
