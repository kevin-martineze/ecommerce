// Átomo de marca sobre la primitiva shadcn-svelte.
// Los consumidores importan desde aquí, nunca desde $lib/components/ui.
// Cualquier override de marca (tokens, tamaños, animaciones) va en este archivo.
export * from '$lib/components/ui/sidebar/index.js';

// El `Inset` de shadcn es un `<main>`; aquí el `main` lo pone el layout, porque
// solo él hace scroll y la cabecera queda fuera.
export { default as Inset } from './sidebar-inset.svelte';
