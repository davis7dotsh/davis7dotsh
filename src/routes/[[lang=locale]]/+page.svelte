<script lang="ts">
	import { tr, localizePath } from '#lib/i18n/index.ts';
	import RichText from '#lib/components/RichText.svelte';
	import Monogram from '#lib/mosaic/Monogram.svelte';
	import SocialIcon from '#lib/mosaic/SocialIcon.svelte';
	import { elsewhere, podcast, resources, site } from '#lib/mosaic/content.ts';

	const tileClasses = [
		'm-tile--blue span-4 featured',
		'm-tile--cream span-4 featured',
		'm-tile--ink span-4 featured',
		'm-tile--cream span-5',
		'm-tile--ink span-3',
		'm-tile--blue span-4',
		'm-tile--ink span-6',
		'm-tile--cream span-6'
	];
</script>

<svelte:head>
	<title>{tr('Ben Davis · davis7.sh')}</title>
	<meta
		name="description"
		content={tr('AI and tech YouTuber. Co-host of the NerdSnipe podcast.')}
	/>
</svelte:head>

<div class="page">
	<div class="shell">
		<main id="main">
			<div class="mosaic">
				<section class="m-tile m-tile--cream tile-name" aria-labelledby="name-title">
					<div class="name-top">
						<span class="name-meta">
							<span class="name-square" aria-hidden="true"></span>{site.location}
						</span>
						<span class="name-meta">davis7.sh</span>
					</div>
					<h1 id="name-title" class="name">
						{site.name}<span class="name-dot" aria-hidden="true">.</span>
					</h1>
				</section>

				<section class="m-tile m-tile--blue tile-bio" aria-label={tr('About')}>
					<p class="bio">
						{tr('AI and tech YouTuber.')}<br /><RichText
							message="Co-host of the <s0>NerdSnipe podcast</s0>."
							elements={[
								{
									tag: 'a',
									attributes: {
										href: podcast,
										target: '_blank',
										rel: 'noopener noreferrer',
										class: 'm-link'
									}
								}
							]}
						/>
					</p>
					<div class="bio-foot">
						<span class="bio-mark"><Monogram /></span>
						<span class="bio-arrow" aria-hidden="true">↘</span>
					</div>
				</section>

				<section class="m-tile m-tile--ink tile-socials" aria-labelledby="socials-title">
					<h2 id="socials-title" class="tile-kicker">{tr('Elsewhere')}</h2>
					<ul class="social-grid">
						{#each elsewhere as social (social.href)}
							<li>
								<a
									href={social.href}
									target="_blank"
									rel="noopener noreferrer"
									class="elsewhere-link"
								>
									<span class="social-icon"><SocialIcon name={social.icon} /></span>
									<span>{social.name}</span>
									<span class="sr-only"> {tr('(opens in a new tab)')}</span>
								</a>
							</li>
						{/each}
					</ul>
				</section>

				{#each resources as resource, i (resource.href)}
					<a
						href={resource.external ? resource.href : localizePath(resource.href)}
						target={resource.external ? '_blank' : undefined}
						rel={resource.external ? 'noopener noreferrer' : undefined}
						class="m-tile m-tile-link tile-resource {tileClasses[i]}"
					>
						<span class="resource-top">
							<span class="resource-index">{String(i + 1).padStart(2, '0')}</span>
							<span class="resource-cat">{tr(resource.category)}</span>
						</span>

						<span class="resource-main">
							<span class="resource-title">{tr(resource.title)}</span>
							<span class="resource-desc">{tr(resource.description)}</span>
						</span>

						<span class="resource-arrow m-arrow" aria-hidden="true">
							{resource.external ? '↗' : '→'}
						</span>
						{#if resource.external}
							<span class="sr-only"> {tr('(opens in a new tab)')}</span>
						{/if}
					</a>
				{/each}
			</div>
		</main>

		<footer class="colophon">
			<span>{site.name} · {site.location}</span>
		</footer>
	</div>
</div>

<style>
	.page {
		min-height: 100vh;

		background: var(--bg);
		color: var(--cream);
		font-family: var(--font-sans);
	}

	.shell {
		width: 100%;
		max-width: 1320px;
		margin: 0 auto;
		padding: 16px clamp(12px, 2vw, 20px) 0;
	}

	.mosaic {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 10px;
	}

	.tile-name {
		grid-column: span 8;
		grid-row: span 2;
		min-height: 360px;
	}

	.name-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.name-meta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.name-square {
		width: 8px;
		height: 8px;
		background: var(--blue);
	}

	.name {
		margin: 0;
		font-size: clamp(3.2rem, 10vw, 8.75rem);
		font-weight: 600;
		line-height: 0.9;
		letter-spacing: -0.06em;
	}

	.name-dot {
		color: var(--blue);
	}

	.tile-bio {
		grid-column: span 4;
		min-height: 160px;
	}

	.bio {
		max-width: 100%;
		text-wrap: pretty;
		margin: 0;
		font-size: clamp(1.2rem, 1.48vw, 1.28rem);
		font-weight: 500;
		line-height: 1.45;
		letter-spacing: -0.01em;
	}

	.bio-foot {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}

	.bio-mark {
		display: block;
		width: 34px;
		color: inherit;
	}

	.bio-mark :global(svg) {
		width: 100%;
		height: auto;
	}

	.bio-arrow {
		font-family: var(--font-mono);
		font-size: 1.5rem;
		line-height: 1;
	}

	.tile-socials {
		grid-column: span 4;
		min-height: 160px;
		gap: 12px;
	}

	.tile-kicker {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--label);
		font-weight: 400;
		color: var(--muted-cream);
	}

	.social-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2px 16px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.elsewhere-link {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 5px 0;
		min-height: 44px;
		color: var(--cream);
		text-decoration: none;
		font-size: 0.875rem;
		font-weight: 500;
		transition: color 160ms ease;
	}

	.elsewhere-link:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
		color: white;
	}

	.social-icon {
		width: 13px;
		height: 13px;
		flex-shrink: 0;
		color: rgba(241, 241, 238, 0.7);
		transition: color 160ms ease;
	}

	.social-icon :global(svg) {
		width: 100%;
		height: 100%;
	}

	.elsewhere-link:hover .social-icon {
		color: white;
	}

	.tile-resource {
		min-height: clamp(218px, 17vw, 250px);
	}

	.resource-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.resource-index {
		font-variant-numeric: tabular-nums;
	}

	.resource-main {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.resource-title {
		font-size: clamp(1.4rem, 2vw, 1.9rem);
		font-weight: 600;
		line-height: 1;
		letter-spacing: -0.04em;
	}

	.span-5 .resource-title {
		font-size: clamp(1.7rem, 2.5vw, 2.3rem);
	}

	.span-4 .resource-title {
		font-size: clamp(1.55rem, 2.2vw, 2rem);
	}

	.span-3 .resource-title {
		font-size: clamp(1.35rem, 1.8vw, 1.65rem);
	}

	.span-6 .resource-title {
		font-size: clamp(1.8rem, 2.6vw, 2.4rem);
	}

	.tile-resource.featured .resource-title {
		font-size: clamp(2.2rem, 3.6vw, 3.4rem);
		letter-spacing: -0.055em;
	}
	.resource-desc {
		max-width: 38ch;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--muted-text);
	}

	.resource-arrow {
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

	.span-3 {
		grid-column: span 3;
	}

	.span-4 {
		grid-column: span 4;
	}

	.span-5 {
		grid-column: span 5;
	}

	.span-6 {
		grid-column: span 6;
	}

	.colophon {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		margin-top: 10px;
		padding: 22px 4px 28px;
		border-top: 1px solid var(--line-cream);
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-cream);
	}

	@media (max-width: 1000px) {
		.mosaic {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.tile-name {
			grid-column: span 2;
			grid-row: auto;
			min-height: 300px;
		}

		.tile-bio,
		.tile-socials {
			grid-column: span 1;
			min-height: 200px;
		}

		.span-3,
		.span-4,
		.span-5,
		.span-6 {
			grid-column: span 1;
		}

		.tile-resource {
			min-height: 230px;
		}
	}

	@media (max-width: 700px) {
		.mosaic {
			grid-template-columns: 1fr;
			gap: 8px;
		}

		.tile-name,
		.tile-bio,
		.tile-socials,
		.span-3,
		.span-4,
		.span-5,
		.span-6 {
			grid-column: span 1;
		}

		.tile-name {
			min-height: clamp(170px, 43vw, 230px);
		}

		.tile-bio,
		.tile-socials {
			min-height: 0;
		}

		.tile-resource {
			min-height: 0;
			padding: 20px;
		}

		.tile-resource.featured {
			display: grid;
			grid-template-columns: 1fr auto;
			gap: 16px;
		}
		.featured .resource-top {
			grid-column: 1/-1;
		}
		.featured .resource-arrow {
			align-self: center;
		}
		.name {
			font-size: clamp(3rem, 17vw, 6rem);
		}
	}
</style>
