<script lang="ts">
	import SiteHeader from './SiteHeader.svelte';
	import SiteFooter from './SiteFooter.svelte';

	import PageHeader from './PageHeader.svelte';
	import type { Resource } from './content.ts';
	import type { Snippet } from 'svelte';
	let {
		resource,
		index,
		children,
		centered = false
	}: {
		resource?: Resource;
		index?: number;
		children: Snippet;
		centered?: boolean;
	} = $props();
</script>

<div class="site" class:centered>
	<div class="shell">
		<SiteHeader />
		<main id="main" class="site-main">
			{#if resource && index !== undefined}
				<PageHeader {resource} {index} />
			{/if}
			{@render children()}
		</main>
		<SiteFooter />
	</div>
</div>

<style>
	.site {
		min-height: 100vh;

		background: var(--bg);
		color: var(--cream);
		font-family: var(--font-sans);
	}

	.shell {
		width: 100%;
		max-width: 1320px;
		margin: 0 auto;
		padding: 0 clamp(12px, 2vw, 20px);
	}

	.site-main {
		margin-top: 14px;
	}

	.site.centered {
		display: flex;
		flex-direction: column;
	}

	.site.centered .shell {
		display: flex;
		flex: 1;
		flex-direction: column;
	}

	.site.centered .site-main {
		display: grid;
		flex: 1;
		align-content: center;
	}
</style>
