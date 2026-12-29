interface ZonePosition {
	/** Dónde empieza la zona, contado desde lo alto de la ventana. */
	top: number;
	height: number;
	scrollY: number;
	viewportHeight: number;
	/** Lo que tapa la cabecera pegada de la tienda. */
	headerHeight: number;
}

/** Lo que sobresale la etiqueta por encima de la zona. */
const LABEL_OVERHANG = 32;

/**
 * Hasta dónde baja la vista previa para mostrar la zona que se edita. Lo que
 * cabe queda centrado bajo la cabecera; lo que no cabe se ve desde su inicio,
 * y si ese inicio ya está a la vista no se mueve nada.
 */
export function zoneScrollTop(zone: ZonePosition): number {
	const { top, height, scrollY, viewportHeight, headerHeight } = zone;
	const available = viewportHeight - headerHeight;

	if (height > available) {
		const startVisible = top >= headerHeight && top < headerHeight + available / 2;

		return startVisible ? scrollY : Math.max(0, scrollY + top - headerHeight);
	}

	return Math.max(0, scrollY + top - headerHeight - (available - height) / 2);
}

/** Si la etiqueta, puesta sobre el borde de la zona, quedaría detrás de la cabecera. */
export function isLabelCovered(zone: ZonePosition): boolean {
	const settledTop = zone.top + zone.scrollY - zoneScrollTop(zone);

	return settledTop - zone.headerHeight < LABEL_OVERHANG;
}
