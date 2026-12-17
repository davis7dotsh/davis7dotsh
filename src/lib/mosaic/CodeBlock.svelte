<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import { trackCopy } from '#lib/analytics.ts';
	import { onDestroy } from 'svelte';
	let { content, label = 'Config snippet' }: { content: string; label?: string } = $props();

	let feedback = $state('Copy');
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy() {
		try {
			await navigator.clipboard.writeText(content);
			trackCopy(label);
			feedback = 'Copied';
			clearTimeout(timer);
			timer = setTimeout(() => {
				feedback = 'Copy';
			}, 2000);
		} catch {
			clearTimeout(timer);
			feedback = 'Retry copy';
		}
	}

	onDestroy(() => clearTimeout(timer));
</script>

<div class="code-block">
	<div class="code-head">
		<span class="code-label">{label}</span>
		<button type="button" class="copy" onclick={copy} aria-live="polite">
			{tr(feedback)}
		</button>
	</div>
	<pre><code>{content}</code></pre>
</div>

<style>
	.code-block {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 100%;
	}

	.code-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 18px;
		border-bottom: 1px solid var(--line-cream);
	}

	.code-label {
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-cream);
		overflow-wrap: anywhere;
	}

	.copy {
		min-height: 44px;
		flex-shrink: 0;
		padding: 10px 12px;
		border: 1px solid var(--line-cream);
		background: transparent;
		color: var(--cream);
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1;
		cursor: pointer;
		transition:
			background-color 160ms ease,
			border-color 160ms ease,
			color 160ms ease;
	}

	.copy:hover {
		background: var(--blue);
		border-color: var(--blue);
		color: var(--on-blue);
	}

	.copy:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	pre {
		margin: 0;
		padding: 18px;
		overflow: auto;
		color: var(--cream);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.65;
		tab-size: 2;
	}

	code {
		font-family: inherit;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
