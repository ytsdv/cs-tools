<script lang="ts">
	import type { SavedCrosshair } from '#lib/types.ts';
	import { Copy, Trash2 } from '@lucide/svelte';
	import CrosshairPreview from './CrosshairPreview.svelte';

	type Props = {
		savedCrosshairs: SavedCrosshair[];
		handleCopy: (code: string) => void;
		handleDelete: (index: number) => void;
	};

	const { savedCrosshairs, handleCopy, handleDelete }: Props = $props();
</script>

{#each savedCrosshairs as crosshair, index (index)}
	<div class="rounded-lg bg-gray-700 p-4 shadow-sm transition-shadow hover:shadow-md">
		<div class="flex items-start justify-between">
			<div>
				<CrosshairPreview {crosshair} />
			</div>
			<div class="min-w-0 flex-1">
				<h3 class="text-lg font-medium text-white">
					{crosshair.name}
				</h3>
				<p class="mt-1 font-mono text-sm break-all text-gray-300">
					{crosshair.code}
				</p>
			</div>
			<div class="flex gap-2">
				<button
					onclick={() => handleCopy(crosshair.code)}
					class="focus:ring-primary-500 cursor-pointer rounded p-2 text-gray-300 hover:bg-gray-600 focus:ring-2 focus:outline-none"
					aria-label="Copy crosshair code"
					title="Copy to clipboard"
				>
					<Copy class="h-5 w-5" />
				</button>
				<button
					onclick={() => handleDelete(index)}
					class="cursor-pointer rounded p-2 text-red-400 hover:bg-red-900/20 focus:ring-2 focus:ring-red-500 focus:outline-none"
					aria-label="Delete crosshair"
					title="Delete"
				>
					<Trash2 class="h-5 w-5" />
				</button>
			</div>
		</div>
	</div>
{/each}
