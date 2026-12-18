<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';

	const sponsors = [
		{
			name: 'Firecrawl',
			slug: 'firecrawl',
			description: 'Web search and structured data for AI agents.',
			light: false
		},
		{
			name: 'Upsy',
			slug: 'upsy',
			description: 'Connect your AI assistant to the apps you use every day.',
			light: false
		},
		{
			name: 'Greptile',
			slug: 'greptile',
			description: 'AI code reviews that use the context of your codebase.',
			light: true
		},
		{
			name: 'Infisical',
			slug: 'infisical',
			description: 'Secrets management for apps and infrastructure.',
			light: true
		},
		{
			name: 'Railway',
			slug: 'railway',
			description: 'Deploy apps, databases, and services in one place.',
			light: true
		},
		{
			name: 'Grok Bot',
			slug: 'bot',
			description: 'Delegate everyday tasks to Grok.',
			light: true
		},
		{
			name: 'Blacksmith',
			slug: 'blacksmith',
			description: 'Faster runners for GitHub Actions.',
			light: true
		},
		{
			name: 'Encore',
			slug: 'encore',
			description: 'A backend framework with built-in infrastructure.',
			light: false
		},
		{
			name: 'Upstash',
			slug: 'upstash',
			description: 'Serverless Redis, queues, and workflows.',
			light: false
		},
		{
			name: 'WorkOS',
			slug: 'workos',
			description: 'Authentication, single sign-on, and directory sync.',
			light: false
		},
		{
			name: 'Depot',
			slug: 'depot',
			description: 'Faster container builds and GitHub Actions runners.',
			light: false
		},
		{
			name: 'Convex',
			slug: 'convex',
			description: 'A reactive database and backend for TypeScript apps.',
			light: false
		},
		{
			name: 'Daytona',
			slug: 'daytona',
			description: 'Isolated sandboxes for running AI-generated code.',
			light: false
		}
	];
	const tones = ['cream', 'ink', 'blue', 'ink', 'blue', 'cream', 'blue', 'cream', 'ink'];
</script>

<div class="sponsor-grid">
	{#each sponsors as sponsor, i (sponsor.slug)}
		<a
			href={`https://davis7.link/${sponsor.slug}`}
			target="_blank"
			rel="noopener noreferrer"
			class="m-tile m-tile-link m-tile--{tones[i % tones.length]} sponsor-tile"
		>
			<span class={['logo-plate', { light: sponsor.light }]}>
				<img src={`/sponsors/${sponsor.slug}.svg`} alt="" loading="lazy" decoding="async" />
			</span>

			<span class="sponsor-main">
				<span class="m-tile-title">{sponsor.name}</span>
				<span class="sponsor-desc">{tr(sponsor.description)}</span>
			</span>

			<span class="sponsor-cta">
				{tr('Visit sponsor')} <span aria-hidden="true">↗</span>
				<span class="sr-only"> {tr('(opens in a new tab)')}</span>
			</span>
		</a>
	{/each}
</div>

<style>
	.sponsor-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 10px;
		margin-top: 10px;
	}

	.sponsor-tile {
		min-height: 290px;
		gap: 22px;
	}

	/* A leftover tile fills the row instead of sitting in an empty column. */
	.sponsor-tile:last-child:nth-child(3n + 1) {
		grid-column: 1 / -1;
		flex-direction: row;
		align-items: center;
		min-height: 0;
		gap: 24px;
	}

	.sponsor-tile:last-child:nth-child(3n + 1) .logo-plate {
		flex: 0 0 clamp(220px, 26%, 340px);
	}

	.sponsor-tile:last-child:nth-child(3n + 1) .sponsor-main {
		flex: 1;
		min-width: 0;
	}

	.sponsor-tile:last-child:nth-child(3n + 1) .sponsor-cta {
		flex: none;
	}

	.logo-plate {
		display: grid;
		place-items: center;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		height: 96px;
		padding: 16px 18px;
		background: var(--ink);
		border: 1px solid var(--line);
	}

	.logo-plate.light {
		background: white;
	}
	.logo-plate img {
		width: min(100%, 210px);
		height: min(100%, 44px);
		object-fit: contain;
	}

	.sponsor-main {
		display: flex;
		flex-direction: column;
		gap: 9px;
	}

	.sponsor-desc {
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--muted-text);
	}

	.sponsor-cta {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
		transition: color 160ms ease;
	}

	.sponsor-tile:hover .sponsor-cta,
	.sponsor-tile:focus-visible .sponsor-cta {
		color: inherit;
	}

	@media (max-width: 1000px) {
		.sponsor-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.sponsor-tile {
			min-height: 250px;
		}

		/* Two columns leave a different orphan, so re-check it for the row. */
		.sponsor-tile:last-child:nth-child(2n + 1) {
			grid-column: 1 / -1;
			flex-direction: row;
			align-items: center;
			min-height: 0;
			gap: 24px;
		}

		.sponsor-tile:last-child:nth-child(2n + 1) .logo-plate {
			flex: 0 0 clamp(220px, 26%, 340px);
		}

		.sponsor-tile:last-child:nth-child(2n + 1) .sponsor-main {
			flex: 1;
			min-width: 0;
		}

		.sponsor-tile:last-child:nth-child(2n + 1) .sponsor-cta {
			flex: none;
		}
	}
	@media (max-width: 700px) {
		.sponsor-grid {
			grid-template-columns: minmax(0, 1fr);
			gap: 8px;
			margin-top: 8px;
		}
		.sponsor-tile,
		.sponsor-tile:last-child:nth-child(3n + 1),
		.sponsor-tile:last-child:nth-child(2n + 1) {
			min-height: 0;
			flex-direction: column;
			align-items: stretch;
			gap: 22px;
		}
		.sponsor-tile:last-child:nth-child(3n + 1) .logo-plate,
		.sponsor-tile:last-child:nth-child(2n + 1) .logo-plate {
			flex: none;
		}
	}
</style>
