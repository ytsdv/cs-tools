<script>
	import DashboardCard from './DashboardCard.svelte';
	let searchTerm = $state('');

	const handleSearch = () => {
		const url = new URL('https://google.com/search');
		url.searchParams.set('q', searchTerm);
		window.open(url.toString(), '_blank');
	};

	const maps = [
		{ name: 'anubis', emoji: '🏺' },
		{ name: 'dust2', emoji: '🏜️' },
		{ name: 'inferno', emoji: '🏰' },
		{ name: 'mirage', emoji: '🌴' },
		{ name: 'nuke', emoji: '☢️' },
		{ name: 'ancient', emoji: '⛩️' },
		{ name: 'train', emoji: '🚂' }
	];

	const cards = [
		{
			href: '/crosshair',
			title: '🎯 Crosshair Vault'
		},
		{
			href: 'https://csstats.gg',
			title: '📊 CS Stats'
		},
		{
			href: 'https://faceitfinder.com',
			title: '🔍 FaceitFinder'
		},
		{
			href: 'https://cybershoke.net/de/cs2/servers/dm',
			title: '🔫 DM Servers'
		},
		...maps.map((map) => ({
			href: `https://csnades.gg/${map.name}`,
			title: `${map.emoji} ${map.name.charAt(0).toUpperCase() + map.name.slice(1)}`
		}))
	];
</script>

<svelte:head>
	<title>CS Tools</title>
</svelte:head>

<main class="min-h-screen bg-gray-900 p-8 text-white">
	<div class="mx-auto max-w-4xl">
		<div class="mb-8 flex gap-2">
			<input
				type="text"
				placeholder="Google"
				bind:value={searchTerm}
				class="focus:ring-primary-500 rounded-md bg-gray-800 p-2 focus:outline-none"
				onkeydown={(e) => {
					if (e.key === 'Enter') {
						handleSearch();
					}
				}}
			/>
			<button
				class="bg-primary-500 hover:bg-primary-600 focus:ring-primary-500 text-primary-950 cursor-pointer rounded-md px-4 py-2 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-none"
				onclick={handleSearch}>Search</button
			>
		</div>

		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each cards as card}
				<DashboardCard {...card} />
			{/each}
		</div>
	</div>
</main>
