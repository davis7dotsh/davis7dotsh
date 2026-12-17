<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import { priceLabel, type Product } from './inventory';

	let { items, offset = 0 }: { items: Product[]; offset?: number } = $props();

	// Native lazy loading alone starts several rows while the 3D rack is downloading.
	let observer: IntersectionObserver | undefined;
	function revealImage(frame: HTMLElement) {
		const images = (observer ??= new IntersectionObserver(
			(entries, self) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					entry.target.classList.add('revealed');
					self.unobserve(entry.target);
				}
			},
			{ rootMargin: '96px' }
		));
		images.observe(frame);
		return () => images.unobserve(frame);
	}

	type Tone = 'cream' | 'ink' | 'blue';
	const tones: Tone[] = ['cream', 'ink', 'blue'];

	function tone(index: number): Tone {
		return tones[index % tones.length] ?? 'cream';
	}
</script>

<ul class="product-grid">
	{#each items as product, i (product.id)}
		<li>
			<a
				class="m-tile m-tile-link m-tile--{tone(i + offset)} product-tile"
				href={product.href}
				target="_blank"
				rel="noopener noreferrer"
			>
				<span class="product-image" {@attach revealImage}>
					<img src={product.image} alt="" loading="lazy" decoding="async" />
				</span>

				<span class="product-main">
					<span class="product-name">{product.item}</span>
					{#if product.note}
						<span class="product-note">{tr(product.note)}</span>
					{/if}
				</span>

				<span class="product-foot">
					<span class="product-price">
						{product.price === null ? tr('Price unknown') : priceLabel(product)}
						{#if product.reference}
							<span class="product-ref">{tr('Reference price')}</span>
						{/if}
					</span>
					<span class="product-arrow m-arrow" aria-hidden="true">↗</span>
				</span>
				<span class="sr-only"> {tr('(opens in a new tab)')}</span>
			</a>
		</li>
	{/each}
</ul>

<style>
	.product-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.product-grid li {
		display: flex;
		min-width: 0;
	}

	.product-tile {
		width: 100%;
		min-height: 300px;
		padding: 12px;
		gap: 13px;
	}

	.product-image {
		display: grid;
		place-items: center;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		aspect-ratio: 1.35;
		padding: 12px;
		background: #fff;
		border: 1px solid var(--line);
		overflow: hidden;
	}

	@media (scripting: enabled) {
		.product-image:not(.revealed) img {
			display: none;
		}
	}

	.product-image img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.product-main {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 6px;
		min-width: 0;
	}

	.product-name {
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}

	.product-note {
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--muted-text);
	}

	.product-foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 10px;
		padding-top: 10px;
		border-top: 1px solid var(--line);
	}

	.product-price {
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1.4;
		color: var(--muted-text);
		font-variant-numeric: tabular-nums;
	}

	.product-ref {
		display: block;
		margin-top: 2px;
		font-size: var(--label);
	}

	.product-arrow {
		display: grid;
		place-items: center;
		width: 1.8rem;
		height: 1.8rem;
		flex-shrink: 0;
		border: 1px solid var(--line);
		font-family: var(--font-mono);
		font-size: 0.7rem;
		line-height: 1;
		transition:
			background-color 160ms ease,
			border-color 160ms ease,
			color 160ms ease;
	}

	@media (max-width: 1100px) {
		.product-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (max-width: 820px) {
		.product-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.product-tile {
			min-height: 260px;
		}
	}

	@media (max-width: 700px) {
		.product-grid {
			gap: 8px;
		}

		.product-tile {
			min-height: 0;
			padding: 10px;
			gap: 10px;
		}

		.product-image {
			padding: 8px;
		}

		.product-name {
			font-size: 0.875rem;
		}

		.product-note {
			line-height: 1.4;
		}

		.product-price {
			font-size: var(--label);
		}

		.product-arrow {
			width: 1.6rem;
			height: 1.6rem;
		}
	}

	@media (max-width: 430px) {
		.product-grid {
			grid-template-columns: 1fr;
		}

		.product-tile {
			padding: 12px;
		}

		.product-image {
			aspect-ratio: 1.6;
		}
	}
</style>
