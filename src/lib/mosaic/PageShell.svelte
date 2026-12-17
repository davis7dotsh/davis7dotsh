<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import SiteHeader from './SiteHeader.svelte';
	import SiteFooter from './SiteFooter.svelte';

	import PageHeader from './PageHeader.svelte';
	import type { Resource } from './content.ts';
	import type { Snippet } from 'svelte';
	let { resource, index, children }: { resource: Resource; index: number; children: Snippet } =
		$props();
</script>

<svelte:head>
	<title>{tr(resource.title)} · Ben Davis</title>
	<meta name="description" content={tr(resource.description)} />
</svelte:head>

<div class="site">
	<div class="shell">
		<SiteHeader />
		<main id="main" class="site-main">
			<PageHeader {resource} {index} />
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
</style>
