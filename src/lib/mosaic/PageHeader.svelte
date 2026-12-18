<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import type { Resource } from './content.ts';
	let { resource, index }: { resource: Resource; index: number } = $props();
</script>

<section class="page-head" aria-labelledby="page-title">
	<div class="head-main">
		<div class="head-top">
			<span>{String(index + 1).padStart(2, '0')}</span>
			<span>{tr(resource.category)}</span>
		</div>
		<h1 id="page-title" class="head-title">{tr(resource.title)}</h1>
	</div>

	<div class="head-aside m-tile--blue">
		<p class="head-desc">{tr(resource.description)}</p>
		<span class="head-arrow" aria-hidden="true">↘</span>
	</div>
</section>

<style>
	.page-head {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 10px;
	}

	.head-main,
	.head-aside {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 24px;
		min-height: clamp(180px, 16vw, 220px);
		padding: clamp(18px, 2.2vw, 28px);
	}

	.head-main {
		grid-column: span 8;
		background: var(--cream);
		color: var(--ink);
	}

	.head-aside {
		grid-column: span 4;
	}

	.head-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-ink);
	}

	.head-title {
		margin: 0;
		font-size: clamp(2.5rem, 5.8vw, 5.4rem);
		font-weight: 600;
		line-height: 0.98;
		letter-spacing: -0.055em;
		text-wrap: balance;
		overflow-wrap: anywhere;
		hyphens: auto;
	}

	.head-desc {
		max-width: 32ch;
		margin: 0;
		font-size: clamp(1rem, 1.25vw, 1.125rem);
		font-weight: 500;
		line-height: 1.45;
		letter-spacing: -0.01em;
	}

	.head-arrow {
		align-self: flex-end;
		font-family: var(--font-mono);
		font-size: 1.5rem;
		line-height: 1;
	}

	@media (max-width: 700px) {
		.page-head {
			grid-template-columns: minmax(0, 1fr);
			gap: 8px;
		}

		.head-main,
		.head-aside {
			grid-column: 1;
			min-height: 0;
		}

		.head-main {
			min-height: 140px;
		}
		.head-aside {
			flex-direction: row;
			gap: 12px;
		}
		.head-title {
			font-size: clamp(2rem, 11vw, 2.5rem);
		}
	}
</style>
