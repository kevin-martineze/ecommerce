<script lang="ts">
	// Tipos
	import type { RailHang } from '$lib/utils/product-rail';

	// Utilidades
	import { VB_H, VB_W } from '$lib/utils/product-rail';

	/**
	 * El gancho de una pieza del perchero (`ProductRail`), dibujado sobre su
	 * lienzo de 200 × 310: el gancho cromado de Product Rail Gallery y, si la
	 * pieza lo pide, una correa hasta su asa. Las prendas traen su propio gancho
	 * en la foto y no dibujan nada.
	 */
	interface Props {
		hang: RailHang;
	}

	let { hang }: Props = $props();

	const uid = $props.id();

	const HOOK = 'M100,36 L100,-0.4 C100,-3.4 102.2,-4.2 103.9,-2.8 C104.9,-2 105.4,-1.2 105.6,-0.2';
	const HOOK_HI = 'M99.5,30 L99.5,-0.2 C99.5,-2.4 101,-3.2 102.4,-2.6';
</script>

{#if hang.kind !== 'own'}
	<svg
		aria-hidden="true"
		viewBox="0 0 {VB_W} {VB_H}"
		preserveAspectRatio="xMidYMin meet"
		class="absolute inset-0 size-full overflow-visible"
	>
		<defs>
			<linearGradient
				id="{uid}-chrome"
				gradientUnits="userSpaceOnUse"
				x1="98.5"
				x2="101.7"
				y1="0"
				y2="0"
			>
				<stop offset="0" stop-color="color-mix(in oklab, white 45%, gray)" />
				<stop offset="0.35" stop-color="white" />
				<stop offset="0.78" stop-color="color-mix(in oklab, gray 65%, black)" />
				<stop offset="1" stop-color="color-mix(in oklab, gray 75%, white)" />
			</linearGradient>
		</defs>
		{#if hang.kind === 'strap'}
			<path
				d="M{hang.left[0]},{hang.left[1]} L100,34 L{hang.right[0]},{hang.right[1]}"
				fill="none"
				stroke="black"
				stroke-opacity="0.3"
				stroke-width="3.4"
				stroke-linejoin="round"
				transform="translate(0.8 1.2)"
			/>
			<path
				d="M{hang.left[0]},{hang.left[1]} L100,34 L{hang.right[0]},{hang.right[1]}"
				fill="none"
				stroke="color-mix(in oklab, tan 55%, white)"
				stroke-width="2.6"
				stroke-linejoin="round"
			/>
		{/if}
		<path
			d={HOOK}
			fill="none"
			stroke="black"
			stroke-opacity="0.28"
			stroke-width="3.4"
			stroke-linecap="round"
			transform="translate(0.9 1.1)"
		/>
		<path
			d={HOOK}
			fill="none"
			stroke="url(#{uid}-chrome)"
			stroke-width="2.6"
			stroke-linecap="round"
		/>
		<path
			d={HOOK_HI}
			fill="none"
			stroke="white"
			stroke-opacity="0.6"
			stroke-width="0.6"
			stroke-linecap="round"
		/>
		<ellipse cx="105.9" cy="0.6" rx="1.9" ry="0.9" fill="black" fill-opacity="0.4" />
		<rect x="96" y="27" width="8" height="9" rx="2" fill="url(#{uid}-chrome)" />
		<rect x="97.2" y="28.2" width="2" height="6.6" rx="1" fill="white" fill-opacity="0.5" />
	</svg>
{/if}
