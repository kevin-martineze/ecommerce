/**
 * Envía el form con ese id, con su validación y su `use:enhance`.
 *
 * Para los menús de una fila: el menú se desmonta al elegir, así que el form
 * no puede vivir dentro. Vive en la página y se envía por id.
 */
export function submitForm(id: string): void {
	const form = document.getElementById(id);

	if (form instanceof HTMLFormElement) form.requestSubmit();
}
