<!--
@component
El interruptor de modo claro y oscuro de las barras de Globerce. Cambia el
modo elegido por la persona (ver `mode-watcher`); mientras no elige, sigue al
sistema. No pinta nada fuera de Globerce: la tienda de cada cliente no lo
tiene.
-->
<script lang="ts">
	// Librerías
	import { mode, toggleMode } from 'mode-watcher';

	// Iconos
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';

	// Componentes
	import { Button } from '$lib/components/atoms/button';

	// En el servidor `mode.current` no existe: se pinta como claro y el
	// navegador corrige el ícono al montar.
	const dark = $derived(mode.current === 'dark');
	const label = $derived(dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
</script>

<Button
	type="button"
	variant="ghost"
	size="icon"
	aria-label={label}
	title={label}
	onclick={() => toggleMode()}
>
	{#if dark}
		<Sun />
	{:else}
		<Moon />
	{/if}
</Button>
