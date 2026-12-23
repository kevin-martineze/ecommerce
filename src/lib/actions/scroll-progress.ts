// Tipos
import type { Action } from 'svelte/action';

interface ScrollProgressOptions {
	/**
	 * Cuánto scroll, en altos del propio elemento, lleva de 0 a 1. Con 0.6 el
	 * recorrido termina cuando ya pasó un poco más de la mitad del bloque.
	 */
	span?: number;
}

/**
 * Escribe en `--progress` (de 0 a 1) cuánto se ha bajado desde que el
 * elemento llegó arriba de la ventana. El CSS decide qué hacer con el número;
 * así la animación vive en la hoja de estilos y no en JavaScript.
 *
 * Con movimiento reducido el valor queda fijo en 1: se ve el estado final,
 * sin animar.
 */
export const scrollProgress: Action<HTMLElement, ScrollProgressOptions | undefined> = (
	node,
	options
) => {
	const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');

	if (reduced?.matches) {
		node.style.setProperty('--progress', '1');
		return;
	}

	const span = options?.span ?? 0.6;
	let frame = 0;

	function update() {
		frame = 0;
		const rect = node.getBoundingClientRect();
		const travel = Math.max(rect.height * span, 1);
		const progress = Math.min(Math.max(-rect.top / travel, 0), 1);

		node.style.setProperty('--progress', progress.toFixed(3));
	}

	function onScroll() {
		if (frame) return;
		frame = requestAnimationFrame(update);
	}

	update();
	window.addEventListener('scroll', onScroll, { passive: true });
	window.addEventListener('resize', onScroll, { passive: true });

	return {
		destroy() {
			if (frame) cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
		}
	};
};
