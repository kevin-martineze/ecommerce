<!--
@component
Las ventas por día del Resumen: el área interactiva del bloque `dashboard-01`
de shadcn, con el rango a la derecha. Dos áreas: lo vendido y, si la tienda ya
tiene pagos registrados, lo que de eso está pagado.
-->
<script lang="ts">
	// Tipos
	import type { SalesHistory, SalesRange } from '$lib/domain/sales';

	// Librerías
	import { scaleUtc } from 'd3-scale';
	import { curveMonotoneX } from 'd3-shape';
	import { Area, AreaChart } from 'layerchart';

	// Componentes
	import * as Card from '$lib/components/atoms/card';
	import * as Chart from '$lib/components/atoms/chart';
	import * as ToggleGroup from '$lib/components/atoms/toggle-group';
	import SelectField from '$lib/components/molecules/SelectField.svelte';

	// Dominio
	import { SALES_RANGE_DAYS, SALES_RANGE_LABEL, SALES_RANGES } from '$lib/domain/sales';

	// Utilidades
	import { useMoney } from '$lib/utils/money-context';

	interface Props {
		history: SalesHistory;
		range: SalesRange;
		onRangeChange: (range: string) => void;
	}

	let { history, range, onRangeChange }: Props = $props();

	const money = useMoney();
	const uid = $props.id();

	// La fecha va a medianoche UTC y se escribe en UTC: el día ya es el de la tienda.
	const days = $derived(
		history.days
			.slice(-SALES_RANGE_DAYS[range])
			.map((day) => ({ ...day, day: new Date(`${day.date}T00:00:00Z`) }))
	);

	const total = $derived(days.reduce((sum, day) => sum + day.total, 0));
	const hasPaid = $derived(days.some((day) => day.paid > 0));
	const shortened = $derived(!history.complete && days.length < SALES_RANGE_DAYS[range]);

	const config = {
		total: { label: 'Vendido', color: 'var(--primary)' },
		paid: { label: 'Pagado', color: 'var(--primary)' }
	} satisfies Chart.ChartConfig;

	const series = $derived([
		{ key: 'total', label: config.total.label, color: config.total.color },
		...(hasPaid ? [{ key: 'paid', label: config.paid.label, color: config.paid.color }] : [])
	]);

	const dayFormatter = new Intl.DateTimeFormat('es-CO', {
		day: 'numeric',
		month: 'short',
		timeZone: 'UTC'
	});

	const formatDay = (value: unknown) => (value instanceof Date ? dayFormatter.format(value) : '');

	const options = SALES_RANGES.map((value) => ({ value, label: SALES_RANGE_LABEL[value] }));
</script>

<Card.Root class="@container/card shadow-xs [--card-spacing:--spacing(6)]">
	<Card.Header>
		<Card.Title>Ventas por día</Card.Title>
		<Card.Description>
			{#if shortened && days.length > 0}
				{money.format(total)} desde el {formatDay(days[0].day)}: hay más pedidos de los que caben
				aquí
			{:else}
				{money.format(total)} en pedidos sin cancelar
			{/if}
		</Card.Description>
		<Card.Action>
			<ToggleGroup.Root
				type="single"
				value={range}
				onValueChange={(value) => onRangeChange(value || range)}
				variant="outline"
				aria-label="Rango de la gráfica"
				class="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
			>
				{#each options as option (option.value)}
					<ToggleGroup.Item value={option.value}>{option.label}</ToggleGroup.Item>
				{/each}
			</ToggleGroup.Root>
			<SelectField
				name="range"
				value={range}
				{options}
				onValueChange={onRangeChange}
				align="end"
				aria-label="Rango de la gráfica"
				class="w-40 @[767px]/card:hidden"
			/>
		</Card.Action>
	</Card.Header>
	<Card.Content class="px-2 pt-4 sm:px-6">
		{#if total === 0}
			<p class="text-muted-foreground flex h-62.5 items-center justify-center text-sm">
				No hay ventas en este rango.
			</p>
		{:else}
			<Chart.Container {config} class="aspect-auto h-62.5 w-full">
				<AreaChart
					data={days}
					x="day"
					xScale={scaleUtc()}
					{series}
					seriesLayout="overlap"
					props={{
						xAxis: { ticks: range === '7d' ? 7 : undefined, format: formatDay },
						yAxis: { format: () => '' }
					}}
				>
					{#snippet marks({ context })}
						<defs>
							<linearGradient id="{uid}-total" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%" stop-color="var(--color-total)" stop-opacity={0.8} />
								<stop offset="95%" stop-color="var(--color-total)" stop-opacity={0.1} />
							</linearGradient>
							<linearGradient id="{uid}-paid" x1="0" y1="0" x2="0" y2="1">
								<stop offset="5%" stop-color="var(--color-paid)" stop-opacity={1} />
								<stop offset="95%" stop-color="var(--color-paid)" stop-opacity={0.1} />
							</linearGradient>
						</defs>
						{#each context.series.visibleSeries as item (item.key)}
							<Area
								seriesKey={item.key}
								curve={curveMonotoneX}
								fillOpacity={0.4}
								line={{ class: 'stroke-1' }}
								{...item.props}
								fill="url(#{uid}-{item.key})"
							/>
						{/each}
					{/snippet}
					{#snippet tooltip()}
						<Chart.Tooltip labelFormatter={formatDay} indicator="line">
							{#snippet formatter({ name, value })}
								<div class="flex flex-1 items-center justify-between gap-4 leading-none">
									<span class="text-muted-foreground">{name}</span>
									<span class="text-foreground font-medium tabular-nums">
										{money.format(Number(value))}
									</span>
								</div>
							{/snippet}
						</Chart.Tooltip>
					{/snippet}
				</AreaChart>
			</Chart.Container>
		{/if}
	</Card.Content>
</Card.Root>
