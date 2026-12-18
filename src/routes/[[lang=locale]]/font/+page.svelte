<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
</script>

<div class="m-grid font-grid">
	<section
		class="m-tile m-tile--cream m-span-8 tablet-wide showcase-tile"
		aria-labelledby="showcase-title"
	>
		<div class="showcase-top">
			<span class="m-eyebrow">{tr('Editor preview')}</span>
			<span class="m-eyebrow">Cursor</span>
		</div>
		<figure class="showcase-figure">
			<img
				src="/font-showcase.png"
				width="3832"
				height="1936"
				alt={tr('Berkeley Mono font showcase')}
				loading="eager"
				decoding="async"
			/>
			<figcaption>
				<a class="m-link" href="/font-showcase.png">
					{tr('Open full image')} <span aria-hidden="true">→</span>
				</a>
			</figcaption>
		</figure>
		<h2 id="showcase-title" class="sr-only">{tr('Berkeley Mono showcase')}</h2>
	</section>

	<aside class="m-tile m-tile--blue m-span-4 tablet-wide font-side" aria-labelledby="font-title">
		<span class="m-eyebrow">{tr('The font')}</span>
		<h2 id="font-title" class="font-title">
			Berkeley<br />Mono
		</h2>
		<p class="font-desc">{tr('I use Berkeley Mono in both Cursor and my terminal.')}</p>
		<a
			class="font-button"
			href="https://usgraphics.com/products/berkeley-mono"
			target="_blank"
			rel="noopener noreferrer"
		>
			{tr('Get Berkeley Mono')} <span aria-hidden="true">↗</span>
			<span class="sr-only"> {tr('(opens in a new tab)')}</span>
		</a>
	</aside>

	<section class="m-tile m-tile--ink m-span-6 theme-tile" aria-labelledby="theme-title">
		<span class="m-eyebrow">{tr('Theme')}</span>
		<div class="meta-main">
			<h2 id="theme-title" class="m-tile-title">GitHub Dark Default</h2>
			<p class="meta-desc">{tr('The editor theme in the preview.')}</p>
		</div>
		<a
			class="m-link meta-link"
			href="https://open-vsx.org/extension/GitHub/github-vscode-theme"
			target="_blank"
			rel="noopener noreferrer"
		>
			{tr('View theme')} <span aria-hidden="true">↗</span>
			<span class="sr-only"> {tr('(opens in a new tab)')}</span>
		</a>
	</section>

	<section class="m-tile m-tile--cream m-span-6 icons-tile" aria-labelledby="icons-title">
		<span class="m-eyebrow">{tr('Icons')}</span>
		<div class="meta-main">
			<h2 id="icons-title" class="m-tile-title">vscode-icons</h2>
			<p class="meta-desc">{tr('The file icons in the preview.')}</p>
		</div>
		<a
			class="m-link meta-link"
			href="https://open-vsx.org/extension/vscode-icons-team/vscode-icons"
			target="_blank"
			rel="noopener noreferrer"
		>
			{tr('View icons')} <span aria-hidden="true">↗</span>
			<span class="sr-only"> {tr('(opens in a new tab)')}</span>
		</a>
	</section>
</div>

<style>
	.font-grid {
		margin-top: 10px;
	}

	.showcase-tile {
		gap: 18px;
	}

	.showcase-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
	}

	.showcase-figure {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin: 0;
	}

	.showcase-figure img {
		width: 100%;
		height: auto;
		border: 1px solid var(--line);
	}

	.showcase-figure figcaption {
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.showcase-figure figcaption a {
		display: inline-block;
		min-height: 24px;
		line-height: 24px;
	}

	.font-side {
		gap: 22px;
	}

	.font-title {
		margin: 0;
		font-size: clamp(2.6rem, 4.4vw, 4rem);
		font-weight: 600;
		line-height: 0.97;
		letter-spacing: -0.07em;
	}

	.font-desc {
		max-width: 24ch;
		margin: 0;
		font-size: clamp(1rem, 1.25vw, 1.125rem);
		font-weight: 500;
		line-height: 1.4;
		letter-spacing: -0.01em;
	}

	.font-button {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		width: 100%;
		padding: 12px 14px;
		background: var(--ink);
		border: 1px solid var(--ink);
		color: var(--cream);
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1;
		text-decoration: none;
		transition:
			transform 180ms ease,
			box-shadow 180ms ease,
			background-color 160ms ease;
	}

	.font-button:hover,
	.font-button:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 6px 6px 0 var(--cream);
	}

	.font-button:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	.theme-tile,
	.icons-tile {
		min-height: 200px;
	}

	.meta-main {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.meta-desc {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.45;
		color: var(--muted-text);
	}

	.meta-link {
		align-self: flex-start;
		display: inline-block;
		min-height: 24px;
		line-height: 24px;
		font-family: var(--font-mono);
		font-size: var(--label);
	}

	@media (max-width: 1000px) {
		.theme-tile,
		.icons-tile {
			min-height: 0;
		}
	}

	@media (max-width: 700px) {
		.font-grid {
			margin-top: 8px;
		}

		.showcase-top {
			flex-direction: column;
			gap: 4px;
		}
	}
</style>
