<script lang="ts">
	type Props = {
		href: string;
		title: string;
	};

	const { href, title }: Props = $props();

	const target = $state(href.startsWith('http') ? '_blank' : '_self');
</script>

<a
	{href}
	{target}
	rel="noopener noreferrer"
	class="block rounded-lg bg-gray-800 p-6 no-underline transition-colors hover:bg-gray-700"
>
	<h2 class="text-xl font-semibold">{title}</h2>
</a>
