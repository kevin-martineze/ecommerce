<script lang="ts">
	// Tipos
	import type { HTMLInputAttributes } from 'svelte/elements';
	import type { MoneyFormat } from '$lib/domain/money';

	// Componentes
	import * as InputGroup from '$lib/components/atoms/input-group';

	// Dominio
	import { CURRENCY_SYMBOL } from '$lib/domain/money';

	// Utilidades
	import { formatAmount, typeAmount } from '$lib/utils/money';
	import { useMoney } from '$lib/utils/money-context';

	/**
	 * Campo de precio en la moneda de la tienda: se ve "$ 89.900" en COP y
	 * "$ 1,299.50" en MXN mientras se escribe. Acepta decimales solo si la
	 * moneda los tiene, y el valor queda en unidad mínima (centavos en MXN).
	 *
	 * Úsalo en todo input de dinero del panel, en lugar de `type="number"`.
	 *
	 * Envía el texto con los separadores tal cual ("89.900") y el servidor lo
	 * lee con `parseAmount` en la moneda de la tienda (`priceSchemas` de
	 * `$lib/schemas/admin`). Así el
	 * formulario funciona sin JavaScript y no hace falta un input oculto.
	 */
	interface Props {
		name: string;
		id?: string;
		/** Unidad mínima de la moneda; `null` es campo vacío. */
		value?: number | null;
		/** Otra moneda que la de la tienda: la consola registra pagos del plan de Globerce. */
		money?: MoneyFormat;
		/** Id del formulario al que pertenece, cuando el campo vive fuera de él. */
		form?: string;
		placeholder?: string;
		required?: boolean;
		invalid?: boolean;
		class?: string;
		/** Avisa el valor mientras se escribe, para la vista previa. */
		onchange?: (value: number | null) => void;
		onfocusin?: HTMLInputAttributes['onfocusin'];
		'aria-label'?: string;
	}

	let {
		name,
		id,
		value = $bindable(null),
		money: fixedMoney,
		form,
		placeholder,
		required = false,
		invalid = false,
		class: className,
		onchange,
		onfocusin,
		'aria-label': ariaLabel
	}: Props = $props();

	const storeMoney = useMoney();
	const unit = $derived(fixedMoney ?? storeMoney.unit);

	/**
	 * Lo que se está escribiendo, tal cual: "1,299.5" no se vuelve "1,299.50"
	 * a mitad de camino. Al salir del campo se suelta y se ve el monto completo.
	 */
	let typing = $state<string | null>(null);

	const text = $derived(typing ?? (typeof value === 'number' ? formatAmount(value, unit) : ''));

	function reformat(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		const typed = typeAmount(input.value, input.selectionStart ?? input.value.length, unit);

		// Se escribe en el DOM antes de avisar: así Svelte encuentra el mismo
		// texto y no mueve el cursor al final.
		input.value = typed.text;
		input.setSelectionRange(typed.caret, typed.caret);

		typing = typed.text;
		value = typed.value;
		onchange?.(typed.value);
	}
</script>

<InputGroup.Root class={className}>
	<InputGroup.Addon>{CURRENCY_SYMBOL[unit.currency]}</InputGroup.Addon>
	<InputGroup.Input
		{id}
		{name}
		{form}
		{placeholder}
		{required}
		{onfocusin}
		value={text}
		oninput={reformat}
		onblur={() => (typing = null)}
		inputmode={unit.decimals > 0 ? 'decimal' : 'numeric'}
		autocomplete="off"
		aria-label={ariaLabel}
		aria-invalid={invalid ? 'true' : undefined}
		class="tabular-nums"
	/>
</InputGroup.Root>
