<script lang="ts">
	// Tipos
	import type { HTMLAttributes } from 'svelte/elements';

	// Utilidades
	import { cn } from '$lib/utils';

	let { class: className, children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
	data-slot="sidebar-inset"
	class={cn(
		'bg-background relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
		'md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</div>
