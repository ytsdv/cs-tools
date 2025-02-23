<script lang="ts">
	import '../app.css';
	let { children } = $props();
</script>

<svelte:head>
	<script
		defer
		data-domain="cs.dstyv.lol"
		src="/e/js/script.outbound-links.js"
		data-api="/e/api/event"
	></script>
	<script>
		window.plausible =
			window.plausible ||
			function () {
				(window.plausible.q = window.plausible.q || []).push(arguments);
			};
	</script>
</svelte:head>

<div class="min-h-screen bg-gray-900">
	<header class="border-b border-gray-800 bg-gray-900 p-4">
		<div class="mx-auto flex max-w-4xl items-center justify-between">
			<h1 class="text-xl font-bold text-white">
				<a href="/">
					CS<span class="text-primary-500">Tools</span>
				</a>
			</h1>
		</div>
	</header>

	{@render children()}
</div>
