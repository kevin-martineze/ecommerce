/**
 * La misma página con otros parámetros: `null` o vacío quita el parámetro.
 * Devuelve la ruta relativa, lista para un `href` o para `goto`.
 */
export function withParams(url: URL, changes: Record<string, string | null>): string {
	const params = new URLSearchParams(url.searchParams);

	for (const [name, value] of Object.entries(changes)) {
		if (value) params.set(name, value);
		else params.delete(name);
	}

	const query = params.toString();

	return query ? `${url.pathname}?${query}` : url.pathname;
}

/** Un parámetro que cuenta desde 1 (la página). Lo que no sirve vale 1. */
export function readPage(value: string | null): number {
	const page = Number(value ?? '1');

	return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}
