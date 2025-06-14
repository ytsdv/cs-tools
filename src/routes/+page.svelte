<script lang="ts">
	import DashboardCard from './DashboardCard.svelte';
	import { PersistedState } from '$lib/persisted-state.svelte';
	import { Trash2, Plus } from 'lucide-svelte';

	interface Card {
		id: number;
		href: string;
		title: string;
		isCustom?: boolean;
	}

	let searchTerm = $state('');
	let showAddForm = $state(false);
	let newCardTitle = $state('');
	let newCardLink = $state('');

	const customCards = new PersistedState<Card[]>('custom-cards', []);

	const handleSearch = () => {
		const url = new URL('https://google.com/search');
		url.searchParams.set('q', searchTerm);
		window.open(url.toString(), '_blank');
	};

	const handleAddCard = () => {
		if (!newCardTitle.trim() || !newCardLink.trim()) return;

		const newCard: Card = {
			id: Date.now(),
			href: newCardLink,
			title: newCardTitle,
			isCustom: true
		};

		customCards.current = [...customCards.current, newCard];

		// Reset form
		newCardTitle = '';
		newCardLink = '';
		showAddForm = false;
	};

	const handleDeleteCard = (cardId: number) => {
		customCards.current = customCards.current.filter((card) => card.id !== cardId);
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

	let defaultCards = $state<Card[]>([
		{
			id: 1,
			href: '/crosshair',
			title: '🎯 Crosshair Vault'
		},
		{
			id: 2,
			href: 'https://csstats.gg',
			title: '📊 CS Stats'
		},
		{
			id: 3,
			href: 'https://faceitfinder.com',
			title: '🔍 FaceitFinder'
		},
		{
			id: 4,
			href: 'https://cybershoke.net/de/cs2/servers/dm',
			title: '🔫 DM Servers'
		},
		...maps.map((map, index) => ({
			id: index + 5,
			href: `https://csnades.gg/${map.name}`,
			title: `${map.emoji} ${map.name.charAt(0).toUpperCase() + map.name.slice(1)}`
		}))
	]);

	// Combine default cards with custom cards
	const allCards = $derived([...defaultCards, ...customCards.current]);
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

		<!-- Add Card Button -->
		<div class="mb-6">
			<button
				class="bg-primary-500 hover:bg-primary-600 focus:ring-primary-500 text-primary-950 flex items-center gap-2 rounded-md px-4 py-2 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:outline-none"
				onclick={() => (showAddForm = !showAddForm)}
			>
				<Plus class="h-4 w-4" />
				Add Custom Card
			</button>
		</div>

		<!-- Add Card Form -->
		{#if showAddForm}
			<div class="mb-6 rounded-lg bg-gray-800 p-6">
				<h3 class="mb-4 text-lg font-semibold text-white">Add Custom Card</h3>
				<form
					onsubmit={(e) => {
						e.preventDefault();
						handleAddCard();
					}}
					class="space-y-4"
				>
					<div>
						<label for="cardTitle" class="mb-1 block text-sm font-medium text-gray-300">
							Title
						</label>
						<input
							type="text"
							id="cardTitle"
							bind:value={newCardTitle}
							class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
							placeholder="Enter card title"
							required
						/>
					</div>
					<div>
						<label for="cardLink" class="mb-1 block text-sm font-medium text-gray-300">
							Link
						</label>
						<input
							type="url"
							id="cardLink"
							bind:value={newCardLink}
							class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
							placeholder="https://example.com"
							required
						/>
					</div>
					<div class="flex gap-2">
						<button
							type="submit"
							class="bg-primary-500 hover:bg-primary-600 focus:ring-primary-500 text-primary-950 rounded-md px-4 py-2 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-none"
						>
							Add Card
						</button>
						<button
							type="button"
							class="rounded-md bg-gray-600 px-4 py-2 text-white transition-colors hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-none"
							onclick={() => (showAddForm = false)}
						>
							Cancel
						</button>
					</div>
				</form>
			</div>
		{/if}

		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each allCards as card}
				<div class="relative">
					<DashboardCard {...card} />
					{#if card.isCustom}
						<button
							class="absolute -top-2 -right-2 rounded-full bg-red-600 p-1 text-white transition-colors hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 focus:outline-none"
							onclick={() => handleDeleteCard(card.id)}
							title="Delete card"
						>
							<Trash2 class="h-4 w-4" />
						</button>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</main>
