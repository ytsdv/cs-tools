<script lang="ts">
	import { drawCrosshair } from '#lib/crosshair/crosshair.ts';
	import { decodeCrosshairShareCode, type Crosshair } from '#lib/crosshair/sharecode.ts';
	import type { SavedCrosshair } from '#lib/types.ts';

	type Props = {
		crosshair: SavedCrosshair;
	};

	const { crosshair }: Props = $props();

	let canvas = $state<HTMLCanvasElement | null>(null);

	function decodeSaved(code: string): Crosshair | null {
		try {
			return decodeCrosshairShareCode(code);
		} catch {
			return null;
		}
	}

	const decodedCrosshair = $derived(decodeSaved(crosshair.code));

	$effect(() => {
		const currentCrosshair = decodedCrosshair;

		if (!canvas || !currentCrosshair) return;

		const dpr = window.devicePixelRatio || 1;
		const pixels = Math.max(1, Math.round(80 * dpr));
		canvas.width = pixels;
		canvas.height = pixels;

		drawCrosshair(currentCrosshair, canvas);
	});
</script>

{#if decodedCrosshair}
	<canvas id="crosshair-canvas" width="80" height="80" class="h-20 w-20" bind:this={canvas}
	></canvas>
{:else}
	<span class="text-sm text-red-400">Invalid code</span>
{/if}
