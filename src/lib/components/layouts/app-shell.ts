// Tipos
import type { Snippet } from 'svelte';

// Svelte
import { getContext, setContext } from 'svelte';

const KEY = Symbol('app-shell');

/** Lo que el cascarón pone en la barra de título de cada página. */
export interface AppShellBar {
	/** Al comienzo: el botón que muestra u oculta la barra lateral. */
	readonly start: Snippet;
	/** Al final, después de las acciones de la página. */
	readonly end: Snippet | undefined;
}

/** Lo llama `AppShellLayout`. */
export function provideAppShell(bar: AppShellBar) {
	setContext(KEY, bar);
}

/**
 * La barra de título del cascarón, o null si la página no vive en uno (la
 * consola de la plataforma). La pinta la página y no el cascarón porque el
 * título es suyo: así sale también en el HTML del servidor.
 */
export function useAppShell(): AppShellBar | null {
	return getContext<AppShellBar | undefined>(KEY) ?? null;
}
