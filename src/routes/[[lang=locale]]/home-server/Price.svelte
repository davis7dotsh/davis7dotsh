<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import { dollars, type Product } from './inventory';

	let { product }: { product: Product } = $props();
</script>

<span class="price">
	{product.price === null
		? tr('Price unknown')
		: dollars(product.price) + (product.quantity > 1 ? ' × ' + product.quantity : '')}
	{#if product.reference}<small>{tr('Reference price')}</small>{/if}
</span>

<style>
	small {
		display: block;
		font: 0.8125rem/1.5 var(--font-family-geist);
		color: var(--color-text-subtle);
	}
	.price {
		font: 0.8125rem/1.5 var(--font-family-geist-mono);
		color: var(--color-text-muted);
		font-variant-numeric: tabular-nums;
	}
</style>
