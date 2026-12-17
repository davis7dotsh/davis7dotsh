<script lang="ts">
	import { tr, localizePath } from '#lib/i18n/index.ts';
	import { trackCopy } from '#lib/analytics.ts';
	import { onDestroy } from 'svelte';

	import { karabinerConfigText, karabinerRuleFilename } from './karabiner';

	const bindings = [
		{ from: ['Caps Lock'], to: ['Hyper'] },
		{ from: ['Hyper', 'Tab'], to: ['Control', 'Tab'] },
		{ from: ['Hyper', 'A'], to: ['Cmd', 'A'] },
		{ from: ['Hyper', 'J'], to: ['Page Down'] },
		{ from: ['Hyper', 'K'], to: ['Page Up'] },
		{ from: ['Hyper', 'H'], to: ['Left Arrow'] },
		{ from: ['Hyper', 'L'], to: ['Right Arrow'] },
		{ from: ['Hyper', 'C'], to: ['Cmd', 'C'] },
		{ from: ['Hyper', 'V'], to: ['Cmd', 'V'] },
		{ from: ['Hyper', 'T'], to: ['Cmd', 'T'] },
		{ from: ['Hyper', 'W'], to: ['Cmd', 'W'] }
	] as const;

	const raycastApps = [
		{ key: '1', name: 'Helium' },
		{ key: '2', name: 'Ghostty' },
		{ key: '3', name: 'Cursor' },
		{ key: '4', name: 'Discord' },
		{ key: '7', name: 'Final Cut Pro' },
		{ key: '8', name: 'Affinity Photo' },
		{ key: '9', name: 'Todoist' },
		{ key: '0', name: 'Obsidian' },
		{ key: 'B', name: 'Zen' },
		{ key: 'N', name: 'Notion' },
		{ key: 'M', name: 'Superhuman' },
		{ key: 'Space', name: 'Raycast' }
	] as const;

	let dialogEl: HTMLDialogElement;
	let feedback = $state('Copy rule');
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	function openDialog() {
		dialogEl.showModal();
	}

	function closeDialog() {
		dialogEl.close();
	}

	function handleBackdropClick(event: MouseEvent) {
		if (event.target === dialogEl) closeDialog();
	}

	async function copyConfig() {
		try {
			await navigator.clipboard.writeText(karabinerConfigText);
			trackCopy('Karabiner config');
			feedback = 'Copied';
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				feedback = 'Copy rule';
			}, 2000);
		} catch {
			clearTimeout(copyTimer);
			feedback = 'Retry copy';
		}
	}

	onDestroy(() => clearTimeout(copyTimer));
</script>

<div class="m-grid karabiner-grid">
	<section class="m-tile m-tile--cream m-span-5 hyper-tile" aria-labelledby="hyper-title">
		<span class="m-eyebrow">Karabiner-Elements</span>
		<div class="hyper-copy">
			<h2 id="hyper-title" class="tile-title">{tr('Caps Lock does double duty.')}</h2>
			<p>
				{tr(
					'Tap Caps Lock for Escape. Hold it with another key for Hyper (Control + Option + Shift + Command).'
				)}
				<a
					class="m-link"
					href="https://karabiner-elements.pqrs.org/"
					target="_blank"
					rel="noopener noreferrer"
				>
					{tr('Get Karabiner-Elements')} <span aria-hidden="true">↗</span>
					<span class="sr-only"> {tr('(opens in a new tab)')}</span>
				</a>
			</p>
		</div>

		<div class="hyper-flow">
			<span class="keycap">Caps Lock</span>
			<span class="key-arrow" aria-hidden="true">→</span>
			<span class="key-cluster">
				<span class="keycap">⌃</span>
				<span class="keycap">⌥</span>
				<span class="keycap">⇧</span>
				<span class="keycap">⌘</span>
			</span>
		</div>

		<div class="hyper-actions">
			<button type="button" class="action-button" onclick={openDialog}>{tr('View rule')}</button>
			<a
				class="download-link"
				href={localizePath('/karabiner/hyper-key-rule.json')}
				download={karabinerRuleFilename}
			>
				{karabinerRuleFilename} <span aria-hidden="true">↓</span>
			</a>
		</div>
	</section>

	<section class="m-tile m-tile--ink m-span-7 bindings-tile" aria-labelledby="bindings-title">
		<div class="bindings-head">
			<div>
				<span class="m-eyebrow">{tr('Keybindings')}</span>
				<h2 id="bindings-title" class="sr-only">{tr('Keybindings')}</h2>
			</div>
			<span class="m-eyebrow">{tr('Hyper = ⌃⌥⇧⌘')}</span>
		</div>

		<div class="binding-labels" aria-hidden="true">
			<span>{tr('From')}</span>
			<span></span>
			<span>{tr('To')}</span>
		</div>

		<ul class="binding-list">
			{#each bindings as binding, i (i)}
				<li class="binding-row">
					<span class="binding-keys">
						{#each binding.from as key (key)}
							<span class="m-kbd">{key}</span>
						{/each}
					</span>
					<span class="binding-arrow" aria-hidden="true">→</span>
					<span class="binding-keys">
						{#each binding.to as key (key)}
							<span class="m-kbd">{key}</span>
						{/each}
					</span>
				</li>
			{/each}
		</ul>
	</section>

	<section class="m-tile m-tile--blue m-span-12 raycast-tile" aria-labelledby="raycast-title">
		<div class="raycast-head">
			<div>
				<span class="m-eyebrow">{tr('Raycast apps')}</span>
				<h2 id="raycast-title" class="tile-title">{tr('App shortcuts')}</h2>
			</div>
			<p class="raycast-note">
				{tr('I set these up separately in Raycast. Hold Hyper and press the indicated key.')}
			</p>
		</div>

		<ul class="app-grid">
			{#each raycastApps as app (app.key)}
				<li>
					<span class="m-kbd">{app.key}</span>
					<span>{app.name}</span>
				</li>
			{/each}
		</ul>
	</section>
</div>

<dialog
	{@attach (node) => {
		dialogEl = node;
	}}
	class="config-dialog"
	aria-labelledby="karabiner-config-title"
	onclick={handleBackdropClick}
>
	<div class="config-dialog-inner">
		<div class="dialog-head">
			<h2 id="karabiner-config-title">{tr('Hyper key rule')}</h2>
			<button type="button" class="dialog-close" onclick={closeDialog} aria-label={tr('Close')}>
				×
			</button>
		</div>

		<div class="dialog-actions">
			<button type="button" class="copy-config" onclick={copyConfig} aria-live="polite">
				{tr(feedback)}
			</button>
			<a
				class="m-link dialog-download"
				href={localizePath('/karabiner/hyper-key-rule.json')}
				download={karabinerRuleFilename}
			>
				{tr('Download JSON')} <span aria-hidden="true">↓</span>
			</a>
		</div>

		<textarea
			class="config-code"
			aria-label={tr('Hyper key rule JSON')}
			readonly
			value={karabinerConfigText}></textarea>
	</div>
</dialog>

<style>
	.karabiner-grid {
		margin-top: 10px;
	}

	.tile-title {
		margin: 0;
		font-size: clamp(1.5rem, 2.2vw, 2rem);
		font-weight: 600;
		line-height: 1;
		letter-spacing: -0.04em;
	}

	.hyper-tile {
		gap: 24px;
	}

	.hyper-copy {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.hyper-copy p {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.55;
	}

	.hyper-flow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.keycap {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.2rem;
		padding: 0 0.6rem;
		border: 1px solid var(--line);
		background: var(--cream);
		color: var(--ink);
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1;
		white-space: nowrap;
	}

	.key-cluster {
		display: inline-flex;
		gap: 4px;
	}

	.key-arrow {
		font-family: var(--font-mono);
		font-size: 0.875rem;
	}

	.hyper-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		padding-top: 16px;
		border-top: 1px solid var(--line);
	}

	.action-button,
	.download-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 13px;
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1;
		text-decoration: none;
		cursor: pointer;
		transition:
			transform 180ms ease,
			box-shadow 180ms ease,
			background-color 160ms ease,
			color 160ms ease;
	}

	.action-button {
		border: 1px solid var(--ink);
		background: var(--ink);
		color: var(--cream);
	}

	.action-button:hover,
	.action-button:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 5px 5px 0 var(--blue);
	}

	.action-button:focus-visible {
		outline: 2px solid var(--blue);
		outline-offset: 3px;
	}

	.download-link {
		border: 1px solid var(--line);
		background: transparent;
		color: var(--ink);
	}

	.download-link:hover,
	.download-link:focus-visible {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--cream);
	}

	.download-link:focus-visible {
		outline: 2px solid var(--blue);
		outline-offset: 3px;
	}

	.bindings-tile {
		gap: 14px;
	}

	.bindings-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px 16px;
		padding-bottom: 14px;
		border-bottom: 1px solid var(--line);
	}

	.binding-labels,
	.binding-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: 12px;
	}

	.binding-labels {
		padding: 0 2px;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.binding-list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.binding-row {
		padding: 9px 2px;
		border-bottom: 1px solid var(--line);
	}

	.binding-row:last-child {
		border-bottom: none;
		padding-bottom: 2px;
	}

	.binding-keys {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}

	.binding-arrow {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--muted-text);
	}

	.raycast-tile {
		gap: 22px;
	}

	.raycast-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 10px 24px;
	}

	.raycast-note {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--label);
		color: var(--muted-text);
	}

	.app-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px 18px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.app-grid li {
		display: flex;
		align-items: center;
		gap: 9px;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.app-grid .m-kbd {
		min-width: 2.2rem;
		background: var(--cream);
		color: var(--ink);
	}

	.config-dialog {
		width: min(64rem, calc(100vw - 2rem));
		max-width: none;
		max-height: min(90vh, 100dvh - 2rem);
		padding: 0;
		border: 1px solid var(--line-cream);
		background: var(--ink-2);
		color: var(--cream);
		box-shadow: 12px 12px 0 var(--blue);
	}

	.config-dialog::backdrop {
		background: rgba(16, 16, 17, 0.74);
	}

	.config-dialog-inner {
		display: flex;
		flex-direction: column;
		height: min(46rem, 100dvh - 2.5rem);
		padding: 22px;
		overflow: hidden;
	}

	.dialog-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding-bottom: 16px;
		border-bottom: 1px solid var(--line-cream);
	}

	.dialog-head h2 {
		margin: 0;
		font-size: clamp(1.2rem, 2vw, 1.6rem);
		font-weight: 600;
		letter-spacing: -0.03em;
	}

	.dialog-close {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		flex-shrink: 0;
		border: 1px solid var(--line-cream);
		background: transparent;
		color: var(--cream);
		font-family: var(--font-mono);
		font-size: 1rem;
		line-height: 1;
		cursor: pointer;
		transition:
			background-color 160ms ease,
			border-color 160ms ease,
			color 160ms ease;
	}

	.dialog-close:hover {
		background: var(--cream);
		border-color: var(--cream);
		color: var(--ink);
	}

	.dialog-close:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	.dialog-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		padding: 16px 0;
	}

	.copy-config {
		padding: 10px 14px;
		border: 1px solid var(--cream);
		background: var(--cream);
		color: var(--ink);
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1;
		cursor: pointer;
		transition:
			transform 180ms ease,
			box-shadow 180ms ease;
	}

	.copy-config:hover,
	.copy-config:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 5px 5px 0 var(--blue);
	}

	.copy-config:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
	}

	.dialog-download {
		font-family: var(--font-mono);
		font-size: var(--label);
	}

	.config-code {
		resize: none;
		flex: 1;
		min-height: 0;
		margin: 0;
		padding: 18px;
		background: var(--ink);
		border: 1px solid var(--line-cream);
		overflow: auto;
		color: var(--cream);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		line-height: 1.6;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	@media (max-width: 1000px) {
		.app-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (max-width: 700px) {
		.karabiner-grid {
			margin-top: 8px;
		}

		.keycap {
			min-height: 2rem;
			padding: 0 0.45rem;
			font-size: var(--label);
		}

		.app-grid {
			grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
		}

		.config-dialog {
			width: calc(100vw - 16px);
			max-height: calc(100dvh - 16px);
			box-shadow: 6px 6px 0 var(--blue);
		}

		.config-dialog-inner {
			padding: 16px;
		}

		.config-code {
			padding: 14px;
			font-size: var(--label);
		}
	}
</style>
