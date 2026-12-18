<script lang="ts">
	import { page } from '$app/state';
	import PageShell from '#lib/mosaic/PageShell.svelte';
	import { tr, localizePath } from '#lib/i18n/index.ts';

	const status = $derived(page.status);
	const title = $derived(status === 404 ? tr('Page not found') : tr('Something went wrong'));
	const copy = $derived(
		status === 404 ? tr('Nothing lives at this address.') : tr('Try again in a moment.')
	);
</script>

<svelte:head>
	<title>{status} · {title} · Ben Davis</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PageShell centered>
	<div class="m-grid">
		<section
			class="m-tile m-tile--cream m-span-8 tablet-wide error-tile"
			aria-labelledby="error-title"
		>
			<div class="error-top">
				<span>{status}</span>
				<span>{status === 404 ? tr('Not found') : tr('Error')}</span>
			</div>
			<h1 id="error-title" class="error-title">{title}</h1>
		</section>

		<a
			class="m-tile m-tile-link m-tile--blue m-span-4 tablet-wide error-home"
			href={localizePath('/')}
		>
			<span class="error-home-main">
				<span class="error-home-title">{tr('Home')}</span>
				<span class="error-home-desc">{copy}</span>
			</span>
			<span class="error-arrow m-arrow" aria-hidden="true">→</span>
		</a>
	</div>
</PageShell>

<style>
	.error-tile,
	.error-home {
		min-height: clamp(180px, 16vw, 220px);
		padding: clamp(18px, 2.2vw, 28px);
	}

	.error-tile {
		gap: 24px;
	}

	.error-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-ink);
	}

	.error-title {
		margin: 0;
		font-size: clamp(2.5rem, 5.8vw, 5.4rem);
		font-weight: 600;
		line-height: 0.98;
		letter-spacing: -0.055em;
		text-wrap: balance;
		overflow-wrap: anywhere;
		hyphens: auto;
	}

	.error-home {
		gap: 20px;
	}

	.error-home-main {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.error-home-title {
		font-size: clamp(1.55rem, 2.2vw, 2rem);
		font-weight: 600;
		line-height: 1;
		letter-spacing: -0.04em;
	}

	.error-home-desc {
		max-width: 30ch;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--muted-text);
	}

	.error-arrow {
		align-self: flex-end;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid var(--line);
		color: inherit;
		font-family: var(--font-mono);
		font-size: 1rem;
		transition:
			background-color 160ms ease,
			border-color 160ms ease,
			color 160ms ease,
			transform 180ms ease;
	}

	@media (max-width: 700px) {
		.error-tile,
		.error-home {
			min-height: 0;
		}

		.error-tile {
			min-height: 140px;
		}

		.error-title {
			font-size: clamp(2rem, 11vw, 2.5rem);
		}
	}
</style>
