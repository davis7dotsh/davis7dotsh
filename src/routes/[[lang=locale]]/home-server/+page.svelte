<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';

	import RackViewer from './RackViewer.svelte';
	import ProductGrid from './ProductGrid.svelte';
	import { products, secondary, subtotal, dollars } from './inventory';

	let laptop = $state(false);
	const items = $derived(
		products.filter((p) => (laptop ? !['eero', 'hub'].includes(p.id) : p.id !== 'laptop'))
	);
</script>

<RackViewer {laptop} changeLayout={(value) => (laptop = value)} />
<section class="m-tile m-tile--cream stats-tile" aria-labelledby="stats-title">
	<h2 id="stats-title" class="sr-only">{tr('Rack stats')}</h2>
	<dl class="stats">
		<div>
			<dt>{tr('Rack size')}</dt>
			<dd>20U</dd>
		</div>
		<div>
			<dt>{tr('Network')}</dt>
			<dd>10 GbE</dd>
		</div>
		<div>
			<dt>{tr('Raw storage')}</dt>
			<dd>84 TB</dd>
		</div>
		<div>
			<dt>{tr('Spark memory')}</dt>
			<dd>512 GB</dd>
		</div>
		<div>
			<dt>{tr('Parts subtotal')}</dt>
			<dd>{dollars(subtotal(items))}</dd>
		</div>
	</dl>
	<div class="rack-links">
		<a class="m-link" href="/home-server/main-rack-setup.jpeg"> {tr('Rack photo →')} </a>
		<a class="m-link" href="/home-server/main-network-diagram.png"> {tr('Network diagram →')} </a>
	</div>
</section>

<div class="m-section-head">
	<div class="m-section-title">
		<span class="m-section-index">01</span>
		<h2>{laptop ? tr('Rack with laptop shelf') : tr('Main rack')}</h2>
	</div>
	<p class="m-section-note">
		{tr('{count} items · {total}', { count: items.length, total: dollars(subtotal(items)) })}
	</p>
</div>

<ProductGrid {items} />

<div class="m-tile m-tile--ink fine-print">
	<p>{tr('Prices are in US dollars. The subtotal excludes unknown and reference prices.')}</p>
	<p>{tr('Rear cable routing is approximate. Some links are Amazon affiliate links.')}</p>
</div>

<div class="m-section-head">
	<div class="m-section-title">
		<span class="m-section-index">02</span>
		<h2>{tr(secondary.title)}</h2>
	</div>
	<p class="m-section-note">
		{tr("Parents' house · 2.5 GbE ·")}
		{dollars(subtotal(secondary.purchases))}
	</p>
</div>

<div class="m-grid secondary-row">
	<section
		class="m-tile m-tile--cream m-span-4 tablet-wide secondary-info"
		aria-labelledby="secondary-title"
	>
		<span class="m-eyebrow">{tr('Secondary rack')}</span>
		<div class="secondary-copy">
			<h3 id="secondary-title" class="m-tile-title">{tr('6U mini rack')}</h3>
			<p>{tr(secondary.note)}</p>
		</div>
		<dl class="secondary-stats">
			<div>
				<dt>{tr('Network')}</dt>
				<dd>2.5 GbE</dd>
			</div>
			<div>
				<dt>{tr('Parts subtotal')}</dt>
				<dd>{dollars(subtotal(secondary.purchases))}</dd>
			</div>
		</dl>
	</section>

	<a class="m-tile m-tile-link m-tile--ink m-span-4 media-tile" href={secondary.image}>
		<span class="m-eyebrow">{tr('Photo')}</span>
		<span class="media-frame">
			<img
				src={secondary.image}
				width={secondary.width}
				height={secondary.height}
				alt={tr(secondary.alt)}
				loading="lazy"
				decoding="async"
			/>
		</span>
		<span class="media-caption">
			{tr('Rack setup')} <span aria-hidden="true">→</span>
		</span>
	</a>

	<a class="m-tile m-tile-link m-tile--blue m-span-4 media-tile" href={secondary.diagram.image}>
		<span class="m-eyebrow">{tr('Network diagram')}</span>
		<span class="media-frame media-frame--diagram">
			<img
				src={secondary.diagram.image}
				width={secondary.diagram.width}
				height={secondary.diagram.height}
				alt={tr(secondary.diagram.alt)}
				loading="lazy"
				decoding="async"
			/>
		</span>
		<span class="media-caption">
			{tr('Topology')} <span aria-hidden="true">→</span>
		</span>
	</a>
</div>

<div class="secondary-grid">
	<ProductGrid items={secondary.purchases} offset={1} />
</div>

<style>
	.rack-links {
		display: flex;
		gap: 12px 24px;
		flex-wrap: wrap;
		font: var(--label) var(--font-mono);
		border-top: 1px solid var(--line);
		padding-top: 16px;
	}
	.rack-links a {
		display: inline-block;
		min-height: 24px;
		line-height: 24px;
	}
	.stats-tile {
		margin-top: 10px;
		gap: 26px;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0;
		margin: 0;
	}

	.stats div {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-inline: clamp(10px, 2vw, 24px);
		border-left: 1px solid var(--line);
	}

	.stats div:first-child {
		padding-left: 0;
		border-left: 0;
	}

	.stats div:last-child {
		padding-right: 0;
	}

	.stats dt,
	.secondary-stats dt {
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.stats dd,
	.secondary-stats dd {
		margin: 0;
		font-family: var(--font-mono);
		font-size: clamp(1.15rem, 1.9vw, 1.75rem);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.045em;
		white-space: nowrap;
	}

	.fine-print {
		margin-top: 10px;
		gap: 6px;
	}

	.fine-print p {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1.55;
		color: var(--muted-text);
	}

	.secondary-row {
		align-items: stretch;
	}

	.secondary-info {
		gap: 22px;
	}

	.secondary-copy {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.secondary-copy p {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.5;
	}

	.secondary-stats {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		margin: 0;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.secondary-stats div {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.media-tile {
		min-height: 300px;
		gap: 12px;
	}

	.media-frame {
		display: grid;
		place-items: center;
		flex: 1;
		min-height: 0;
		padding: 12px;
		background: #fff;
		border: 1px solid var(--line);
		overflow: hidden;
	}

	.media-frame img {
		width: 100%;
		height: 100%;
		max-height: 230px;
		object-fit: contain;
	}

	.media-frame--diagram img {
		max-height: 210px;
	}

	.media-caption {
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.secondary-grid {
		margin-top: 10px;
	}

	@media (max-width: 1000px) {
		.stats {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 18px 0;
		}

		.stats div:nth-child(4) {
			padding-left: 0;
			border-left: 0;
		}

		.media-tile {
			min-height: 260px;
		}
	}

	@media (max-width: 700px) {
		.stats-tile {
			margin-top: 8px;
			gap: 20px;
		}

		.stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 16px 0;
		}

		.stats div {
			padding-inline: 12px;
		}

		.stats div:nth-child(odd) {
			padding-left: 0;
			border-left: 0;
		}

		.stats div:nth-child(4) {
			padding-left: 12px;
			border-left: 1px solid var(--line);
		}

		.stats div:last-child {
			grid-column: 1 / -1;
			padding: 14px 0 0;
			border-left: 0;
			border-top: 1px solid var(--line);
		}

		.fine-print {
			margin-top: 8px;
		}

		.secondary-row {
			gap: 8px;
		}

		.media-tile {
			min-height: 0;
		}

		.media-frame img {
			max-height: 260px;
		}

		.secondary-grid {
			margin-top: 8px;
		}
	}
</style>
