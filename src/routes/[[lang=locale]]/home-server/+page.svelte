<script lang="ts">
	import { tr, localizePath } from '#lib/i18n/index.ts';
	import SocialLinks from '#lib/components/SocialLinks.svelte';
	import RackViewer from './RackViewer.svelte';
	import Price from './Price.svelte';
	import { products, secondary, subtotal, dollars, type Product } from './inventory';

	let laptop = $state(false);
	const items = $derived(
		products.filter((p) => (laptop ? !['eero', 'hub'].includes(p.id) : p.id !== 'laptop'))
	);

	// Native lazy loading can fetch the entire grid while the rack is downloading.
	function revealImages(grid: HTMLUListElement) {
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				grid.classList.add('visible-images');
				observer.disconnect();
			},
			{ rootMargin: '48px' }
		);
		observer.observe(grid);
		return () => observer.disconnect();
	}
</script>

<svelte:head>
	<title>{tr('My Home Server - Ben Davis')}</title>
	<meta
		name="description"
		content={tr('Explore my home server rack in 3D, with parts, prices and links.')}
	/>
</svelte:head>

{#snippet grid(list: Product[])}
	<ul class="products" {@attach revealImages}>
		{#each list as product (product.id)}
			<li>
				<a class="product" href={product.href} target="_blank" rel="noopener noreferrer">
					<div class="image">
						<img src={product.image} alt="" loading="lazy" decoding="async" />
						{#if product.note}<span class="note">{tr(product.note)}</span>{/if}
					</div>
					<div class="caption">
						<span class="name">{product.item}<span aria-hidden="true">↗</span></span>
						<Price {product} />
					</div>
				</a>
			</li>
		{/each}
	</ul>
{/snippet}

<main>
	<header>
		<a href={localizePath('/')} class="back-link">← {tr('Back')}</a>
		<div class="heading">
			<h1 class="headline-text text-4xl font-semibold tracking-tight">{tr('My Home Server')}</h1>
			<a href="#parts" class="back-link">{tr('Parts')} ↓</a>
		</div>
	</header>

	<RackViewer {laptop} changeLayout={(value) => (laptop = value)} />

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

	<section aria-labelledby="parts">
		<h2 id="parts">{tr('In the rack')}</h2>
		{@render grid(items)}
		<div class="fine-print">
			<p>{tr('Prices are in US dollars. The subtotal excludes unknown and reference prices.')}</p>
			<p>{tr('Rear cable routing is approximate. Some links are Amazon affiliate links.')}</p>
		</div>
	</section>

	<details>
		<summary>{tr(secondary.title)} <span>{dollars(subtotal(secondary.purchases))}</span></summary>
		<p>{tr(secondary.note)}</p>
		<div class="secondary">
			{#each [secondary, secondary.diagram] as figure (figure.image)}
				<a href={figure.image} target="_blank" rel="noopener noreferrer">
					<img src={figure.image} alt={tr(figure.alt)} loading="lazy" />
				</a>
			{/each}
		</div>
		{@render grid(secondary.purchases)}
	</details>
</main>
<SocialLinks />

<style>
	main {
		color: var(--color-text);
		margin-bottom: 3rem;
	}
	header {
		margin-bottom: 1.4rem;
	}
	.heading {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		margin-top: 1.25rem;
	}
	h2,
	summary {
		font-weight: 500;
		font-size: 1.25rem;
		letter-spacing: -0.02em;
	}
	h2 {
		scroll-margin-top: 1.5rem;
		margin-bottom: 1rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		padding: 1.5rem 0;
		border-bottom: 1px solid var(--color-border);
		margin-bottom: 2.5rem;
	}
	.stats div {
		display: flex;
		flex-direction: column-reverse;
		gap: 0.3rem;
		padding-inline: clamp(1rem, 3vw, 2.5rem);
		border-inline-start: 1px solid var(--color-border);
	}
	.stats div:first-child {
		padding-left: 0;
		border: 0;
	}
	.stats div:last-child {
		padding-right: 0;
	}
	dt,
	.fine-print,
	details p {
		color: var(--color-text-subtle);
		font-size: 0.875rem;
	}
	dd {
		font: 500 clamp(1.125rem, 2.1vw, 1.6rem)/1.25 var(--font-family-geist-mono);
		letter-spacing: -0.045em;
		white-space: nowrap;
	}
	.products {
		list-style: none;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		grid-auto-rows: 1fr;
		gap: 1rem;
	}
	.product {
		display: flex;
		height: 100%;
		flex-direction: column;
		border: 1px solid var(--color-border);
		background: var(--color-bg-soft);
		color: var(--color-text);
	}
	.product:hover,
	.product:focus-visible {
		border-color: var(--color-link-hover);
		background: var(--color-surface);
	}
	.product:focus-visible,
	summary:focus-visible,
	.secondary a:focus-visible {
		outline: 2px solid var(--color-focus);
		outline-offset: 3px;
	}
	.image {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 1.52;
		background: white;
	}
	@media (scripting: enabled) {
		.products:not(.visible-images) .image img {
			display: none;
		}
	}
	.image img {
		position: absolute;
		width: 100%;
		height: 100%;
		object-fit: contain;
		padding: 1rem;
	}
	.note {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		padding: 0.9rem;
		background: var(--color-surface);
		font-size: 0.875rem;
		line-height: 1.4;
		opacity: 0;
		overflow: auto;
	}
	.product:is(:hover, :focus-visible) .note {
		opacity: 1;
	}
	.caption {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.65rem;
		padding: 0.85rem;
	}
	.name {
		display: flex;
		justify-content: space-between;
		gap: 0.35rem;
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1.3;
	}
	.name span {
		color: var(--color-text-subtle);
		font-weight: 400;
	}
	.product:hover .name span {
		color: var(--color-link-hover);
	}
	.fine-print {
		margin-top: 1.2rem;
		line-height: 1.65;
	}
	details {
		margin-top: 2.5rem;
		border-block: 1px solid var(--color-border);
	}
	summary {
		padding: 1.25rem 0;
		cursor: pointer;
	}
	summary span {
		float: right;
		font: 0.875rem/2 var(--font-family-geist-mono);
		color: var(--color-text-muted);
	}
	.secondary {
		display: grid;
		grid-template-columns: 1fr 2fr;
		gap: 1rem;
		margin: 1.25rem 0;
	}
	.secondary img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	details[open] {
		padding-bottom: 1.5rem;
	}
	@media (max-width: 65rem) {
		.products {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@media (max-width: 50rem) {
		.products {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.stats div {
			padding-inline: 0.65rem;
		}
	}
	@media (max-width: 42rem) {
		h1 {
			font-size: 1.875rem;
		}
		.stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 1.2rem 1rem;
			margin-bottom: 1.75rem;
		}
		.stats div {
			padding: 0;
			border: 0;
		}
		.stats div:last-child {
			grid-column: 1/-1;
			flex-direction: row;
			align-items: baseline;
			justify-content: space-between;
		}
		.products {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.65rem;
		}
		.image {
			aspect-ratio: 1.2;
		}
		.image img {
			padding: 0.75rem;
		}
		.caption {
			padding: 0.7rem;
		}
		.note {
			align-items: safe center;
			padding: 0.6rem;
		}
		.secondary {
			grid-template-columns: 1fr;
		}
	}
</style>
