<script lang="ts">
	import { decodeCrosshairShareCode } from '#lib/crosshair/sharecode.ts';
	import { PersistedState } from '#lib/persisted-state.svelte.ts';
	import type { SavedCrosshair } from '#lib/types.ts';
	import SavedCrosshairList from './SavedCrosshairList.svelte';
	import { resolve } from '$app/paths';

	const savedCrosshairs = new PersistedState<SavedCrosshair[]>('saved-crosshairs', []);

	let crosshairCode = '';
	let crosshairName = '';
	let errorMessage = '';

	const handleSubmit = () => {
		errorMessage = '';

		if (!crosshairCode.trim() || !crosshairName.trim()) return;

		try {
			decodeCrosshairShareCode(crosshairCode);
		} catch {
			errorMessage = 'Invalid crosshair code';
			return;
		}

		// Add new crosshair to saved list
		savedCrosshairs.current = [
			...savedCrosshairs.current,
			{ name: crosshairName, code: crosshairCode }
		];

		// Reset form
		crosshairCode = '';
		crosshairName = '';
	};

	const handleDelete = (index: number) => {
		savedCrosshairs.current = savedCrosshairs.current.filter((_, i) => i !== index);
	};

	const handleCopy = async (code: string) => {
		await navigator.clipboard.writeText(code);
	};
</script>

<svelte:head>
	<title>CS Tools - Crosshair</title>
</svelte:head>

<main class="min-h-screen bg-gray-900 px-4 py-12 sm:px-6 lg:px-8">
	<div class="mx-auto max-w-md">
		<a href={resolve('/')} class="mb-4 flex items-center gap-2 text-gray-400 hover:text-gray-300">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="h-5 w-5"
			>
				<path d="M19 12H5M12 19l-7-7 7-7" />
			</svg>
			<span>Back</span>
		</a>
		<div class="mx-auto max-w-md">
			<div class="rounded-lg bg-gray-800 p-6 shadow-md">
				<h1 class="mb-6 text-center text-2xl font-bold text-white">Save Crosshair Code</h1>

				<form on:submit|preventDefault={handleSubmit} class="space-y-4">
					<div>
						<label for="crosshairCode" class="mb-1 block text-sm font-medium text-gray-300">
							Crosshair Code
						</label>
						<input
							type="text"
							id="crosshairCode"
							bind:value={crosshairCode}
							class="focus:ring-primary-500 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:border-transparent focus:ring-2 focus:outline-none"
							placeholder="Enter crosshair code"
							aria-label="Crosshair code input"
							required
						/>
					</div>

					{#if errorMessage}
						<p class="text-sm text-red-400" role="alert">{errorMessage}</p>
					{/if}

					<div>
						<label for="crosshairName" class="mb-1 block text-sm font-medium text-gray-300">
							Save As
						</label>
						<input
							type="text"
							id="crosshairName"
							bind:value={crosshairName}
							class="focus:ring-primary-500 w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:border-transparent focus:ring-2 focus:outline-none"
							placeholder="Enter a name for this crosshair"
							aria-label="Crosshair name input"
							required
						/>
					</div>

					<button
						type="submit"
						class="bg-primary-500 hover:bg-primary-600 focus:ring-primary-500 text-primary-950 w-full cursor-pointer rounded-md px-4 py-2 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-none"
						aria-label="Save crosshair"
					>
						Save Crosshair
					</button>
				</form>

				<div class="mt-8">
					<h2 class="mb-4 text-xl font-semibold text-white">Saved Crosshairs</h2>
					<div class="space-y-3">
						{#if savedCrosshairs.current.length > 0}
							<SavedCrosshairList
								savedCrosshairs={savedCrosshairs.current}
								{handleCopy}
								{handleDelete}
							/>
						{:else}
							<p class="text-gray-400">No crosshairs saved yet.</p>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</div>
</main>
