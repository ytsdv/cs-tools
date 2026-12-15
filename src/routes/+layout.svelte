<script lang="ts">
	import { dev } from '$app/env';
	import { resolve } from '$app/paths';
import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	{#if !dev}
		<script
			defer
			src="/e/js/script.js"
			data-website-id="0b7d54f8-323b-430b-8ffa-3405467ebb93"
		></script>
	{/if}
</svelte:head>

<div class="min-h-screen bg-gray-900 text-white">
	<header class="border-b border-gray-800 bg-gray-900 p-4">
		<div class="mx-auto flex max-w-4xl items-center justify-between">
			<h1 class="text-xl font-bold">
				<a href={resolve('/')}>
					CS<span class="text-primary-500">Tools</span>
				</a>
			</h1>
		</div>
	</header>

	{@render children()}
</div>
