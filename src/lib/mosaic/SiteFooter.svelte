<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import SocialIcon from './SocialIcon.svelte';
	import { site, socials } from './content.ts';
</script>

<footer class="site-foot">
	<div class="foot-top">
		<span class="foot-label">{tr('Elsewhere')}</span>
		<ul class="socials">
			{#each socials as social (social.href)}
				<li>
					<a href={social.href} target="_blank" rel="noopener noreferrer">
						<span class="social-icon"><SocialIcon name={social.icon} /></span>
						<span>{social.name}</span>
						<span class="sr-only"> {tr('(opens in a new tab)')}</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>

	<div class="foot-meta">
		<span>{site.name} · {site.location}</span>
	</div>
</footer>

<style>
	.site-foot {
		--icon-knockout: var(--bg);
		margin-top: 40px;
		padding: 22px 4px 28px;
		border-top: 1px solid var(--line-cream);
	}

	.foot-top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 10px 24px;
	}

	.foot-label {
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-cream);
	}

	.socials {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 18px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.socials a {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		color: var(--cream);
		font-size: 0.875rem;
		font-weight: 500;
		text-decoration: none;
		transition: color 160ms ease;
	}

	.socials a:hover {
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

	.socials a:hover .social-icon {
		color: white;
	}

	.socials a:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	.foot-meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px 24px;
		margin-top: 22px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-cream);
	}
</style>
