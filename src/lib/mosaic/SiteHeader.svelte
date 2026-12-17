<script lang="ts">
	import { tr, localizePath } from '#lib/i18n/index.ts';
	import Monogram from './Monogram.svelte';
	import { site } from './content.ts';
</script>

<header class="site-head">
	<a class="brand" href={localizePath('/')}>
		<span class="brand-mark"><Monogram /></span>
		<span class="brand-text">
			<span class="brand-name">{site.name}</span>
			<span class="brand-path">davis7.sh</span>
		</span>
	</a>

	<a class="index-link" href={localizePath('/')}>
		<span aria-hidden="true">←</span>
		{tr('Home')}
	</a>
</header>

<style>
	.site-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 16px 0 0;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		color: var(--cream);
		text-decoration: none;
	}

	.brand-mark {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		background: var(--cream);
		color: var(--ink);
	}

	.brand-mark :global(svg) {
		width: 18px;
		height: auto;
	}

	.brand-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
		line-height: 1;
	}

	.brand-name {
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.brand-path {
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-cream);
	}

	.index-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 11px 14px;
		border: 1px solid var(--line-cream);
		color: var(--cream);
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1;
		text-decoration: none;
		transition:
			background-color 160ms ease,
			border-color 160ms ease,
			color 160ms ease;
	}

	.index-link:hover {
		background: var(--blue);
		border-color: var(--blue);
		color: var(--on-blue);
	}

	.index-link:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}
</style>
