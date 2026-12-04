<script lang="ts">
	// Componentes
	import GloberceMark from '$lib/components/molecules/GloberceMark.svelte';

	// Dominio
	import { TRIAL_DAYS } from '$lib/domain/account';

	/**
	 * El pie del sitio comercial: en Botella, como las bandas de la vitrina,
	 * con tres columnas de enlaces y nada más.
	 */
	const año = new Date().getFullYear();

	const columns = [
		{
			title: 'Producto',
			enlaces: [
				{ href: '#como-funciona', label: 'Cómo vende' },
				{ href: '#tu-tienda', label: 'Tu tienda' },
				{ href: '#incluye', label: 'Qué incluye' },
				{ href: '#precios', label: 'Precios' },
				{ href: '#preguntas', label: 'Preguntas' }
			]
		},
		{
			title: 'Tu cuenta',
			enlaces: [
				{ href: '/signup', label: 'Empieza gratis' },
				{ href: '/admin/login', label: 'Entrar' }
			]
		},
		{
			title: 'Globerce',
			enlaces: [
				{ href: '/contact', label: 'Contacto' },
				{ href: '/terms', label: 'Términos' },
				{ href: '/privacy', label: 'Privacidad' }
			]
		}
	];
</script>

<div class="vitrina-dark bg-background text-foreground">
	<div class="mx-auto max-w-[88rem] px-4 pt-20 pb-10 sm:px-6 lg:px-10">
		<div class="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
			<div class="max-w-xs">
				<a href="/" class="flex items-center gap-2" aria-label="Globerce, inicio">
					<GloberceMark size={32} label="" />
					<span class="text-xl font-semibold tracking-tight">Globerce</span>
				</a>
				<p class="text-muted-foreground mt-5 text-sm text-pretty">
					Tu tienda en línea, se venda lo que se venda. {TRIAL_DAYS} días gratis, sin comisión por venta.
				</p>
			</div>

			{#each columns as column (column.title)}
				<nav aria-label={column.title}>
					<p class="text-sm font-semibold">{column.title}</p>
					<ul class="text-muted-foreground mt-4 space-y-2.5 text-sm">
						{#each column.enlaces as enlace (enlace.href)}
							<li>
								<a href={enlace.href} class="hover:text-foreground transition-colors"
									>{enlace.label}</a
								>
							</li>
						{/each}
					</ul>
				</nav>
			{/each}
		</div>

		<div
			class="border-border text-muted-foreground mt-16 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs"
		>
			<p>© {año} Globerce. Todos los derechos reservados.</p>
			<p>Sin comisión por venta. Cancelas cuando quieras.</p>
		</div>
	</div>
</div>
