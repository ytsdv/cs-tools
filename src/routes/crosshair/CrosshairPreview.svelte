<script lang="ts">
	import { drawCrosshair } from '#lib/crosshair/crosshair.ts';
	import { decodeCrosshairShareCode } from '#lib/crosshair/sharecode.ts';
	import type { SavedCrosshair } from '#lib/types.ts';
	import { onMount } from 'svelte';

	type Props = {
		crosshair: SavedCrosshair;
	};

	const { crosshair }: Props = $props();

	let canvas = $state<HTMLCanvasElement | null>(null);

	const decodedCrosshair = decodeCrosshairShareCode(crosshair.code);

	onMount(() => {
		if (canvas) {
			drawCrosshair(decodedCrosshair, canvas);
		}
	});
</script>

<canvas id="crosshair-canvas" width="80" height="80" bind:this={canvas}></canvas>
