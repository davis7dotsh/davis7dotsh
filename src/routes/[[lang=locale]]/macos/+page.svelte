<script lang="ts">
	import RichText from '#lib/components/RichText.svelte';
	import { tr, localizePath } from '#lib/i18n/index.ts';

	import CodeBlock from '#lib/mosaic/CodeBlock.svelte';

	const inlineKey = { tag: 'code', attributes: { class: 'keycap keycap--inline' } } as const;

	const ghosttyContent = `---
description: Help make changes to my terminal emulator
agent: build
---

Run "ghostty +show-config --default --docs" and check the relevant settings before editing my Ghostty config at "~/Library/Application Support/com.mitchellh.ghostty/config".`;

	const cursorContent = `---
description: Help fine-tune my Cursor keybindings
agent: build
---

Update my Cursor keybindings in "~/Library/Application Support/Cursor/User/keybindings.json" as requested.`;

	const tmuxContent = `---
description: Help fine-tune tmux config
agent: build
---

Edit ~/.tmux.conf as requested. After each change, give me the command to reload the configuration in my current session.`;

	const configs = [
		{
			name: 'Ghostty',
			path: '~/.opencode/command/ghostty.md',
			content: ghosttyContent
		},
		{
			name: 'Cursor',
			path: '~/.opencode/command/cursor.md',
			content: cursorContent
		},
		{
			name: 'tmux',
			path: '~/.opencode/command/tmux.md',
			content: tmuxContent
		}
	] as const;
</script>

<div class="m-grid mac-grid">
	<section class="m-tile m-tile--cream m-span-7 intro-tile" aria-labelledby="intro-title">
		<span class="m-eyebrow">{tr('01 / Apps')}</span>
		<div class="intro-copy">
			<h2 id="intro-title" class="m-tile-title">{tr('Keyboard shortcuts')}</h2>
			<p>
				{tr(
					'I wanted to move around my Mac as quickly as I could on Linux. These are the three apps I use most.'
				)}
			</p>
			<ul class="tool-list">
				<li>
					<a
						class="m-link"
						href="https://karabiner-elements.pqrs.org/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Karabiner-Elements <span aria-hidden="true">↗</span>
						<span class="sr-only"> {tr('(opens in a new tab)')}</span>
					</a>
					<span class="tool-note">
						<a class="m-link" href={localizePath('/karabiner')}>{tr('My config →')}</a>
					</span>
				</li>
				<li>
					<a
						class="m-link"
						href="https://www.raycast.com/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Raycast <span aria-hidden="true">↗</span>
						<span class="sr-only"> {tr('(opens in a new tab)')}</span>
					</a>
				</li>
				<li>
					<a
						class="m-link"
						href="https://rectangleapp.com/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Rectangle <span aria-hidden="true">↗</span>
						<span class="sr-only"> {tr('(opens in a new tab)')}</span>
					</a>
				</li>
			</ul>
		</div>
		<p class="tile-foot">
			{tr(
				'Rectangle handles windows. Karabiner gives me a Hyper key. Raycast is the launcher for everything else.'
			)}
		</p>
	</section>

	<section class="m-tile m-tile--blue m-span-5 key-tile" aria-label={tr('Hyper key diagram')}>
		<span class="m-eyebrow">{tr('Shortcut / Hyper key')}</span>
		<div class="key-flow">
			<span class="keycap">Caps Lock</span>
			<span class="key-arrow" aria-hidden="true">→</span>
			<span class="key-cluster">
				<span class="keycap">⌃</span>
				<span class="keycap">⌥</span>
				<span class="keycap">⇧</span>
				<span class="keycap">⌘</span>
			</span>
		</div>
		<div class="key-notes">
			<p><strong>{tr('Tap')}</strong> {tr('= Escape')}</p>
			<p><strong>{tr('Hold')}</strong> {tr('= Control + Option + Shift + Command')}</p>
		</div>
		<p class="key-foot">
			<RichText
				message="In Rectangle, <s0>⌃⌥↩</s0> maximizes and centers a window."
				elements={[inlineKey]}
			/>
		</p>
	</section>

	<section
		class="m-tile m-tile--cream m-span-5 tablet-wide quote-tile"
		aria-label={tr('Window management')}
	>
		<span class="m-eyebrow">{tr('Window management')}</span>
		<p class="pull-quote">
			<RichText
				message="I skip Spaces and native full screen. I maximize windows with Rectangle and switch apps with <s0>Cmd + Tab</s0> or Raycast."
				elements={[{ tag: 'code', attributes: { class: 'keycap' } }]}
			/>
		</p>
	</section>

	<section class="m-tile m-tile--ink m-span-4 karabiner-tile" aria-labelledby="karabiner-title">
		<span class="m-eyebrow">Karabiner-Elements</span>
		<div class="body-copy">
			<h2 id="karabiner-title" class="m-tile-title">{tr('The Hyper key')}</h2>
			<p>
				{tr(
					'Hyper gives me a set of shortcuts that rarely overlap with an app’s own bindings. I use Hyper + J and Hyper + K to page down and up.'
				)}
			</p>
		</div>
		<a class="m-link tile-link" href={localizePath('/karabiner')}>
			{tr('View the rule')} <span aria-hidden="true">→</span>
		</a>
	</section>

	<section class="m-tile m-tile--blue m-span-3 raycast-tile" aria-labelledby="raycast-title">
		<span class="m-eyebrow">Raycast</span>
		<div class="body-copy">
			<h2 id="raycast-title" class="m-tile-title">{tr('Hyper + Space')}</h2>
			<p>
				{tr(
					'I press Caps Lock + Space to open Raycast. For apps I use all day, I assign shortcuts in Raycast so I can jump straight to them.'
				)}
			</p>
		</div>
		<a class="m-link tile-link" href={localizePath('/karabiner')}>
			{tr('App shortcuts')} <span aria-hidden="true">→</span>
		</a>
	</section>
</div>

<div class="m-section-head">
	<div class="m-section-title">
		<span class="m-section-index">02</span>
		<h2>{tr('OpenCode commands')}</h2>
	</div>
	<p class="m-section-note">{configs.length} {tr('Markdown files')}</p>
</div>

<div class="m-tile m-tile--ink config-intro">
	<p>
		{tr(
			'I use these OpenCode commands to edit my Ghostty, Cursor, and tmux settings. Save each Markdown file at the path shown.'
		)}
	</p>
</div>

<div class="config-rows">
	{#each configs as config, i (config.name)}
		<div class="m-grid config-row">
			<section class="m-tile m-tile--cream m-span-4 config-meta" aria-labelledby={`config-${i}`}>
				<span class="m-eyebrow">{String(i + 1).padStart(2, '0')} {tr('/ Command file')}</span>
				<div class="config-meta-main">
					<h3 id={`config-${i}`} class="config-name">{config.name}</h3>
					<p class="config-path">{config.path}</p>
				</div>
				<span class="config-arrow" aria-hidden="true">↘</span>
			</section>

			<section
				class="m-tile m-tile--ink m-span-8 config-code"
				aria-label={tr('{name} config snippet', { name: config.name })}
			>
				<CodeBlock content={config.content} label={config.name} />
			</section>
		</div>
	{/each}
</div>

<div class="m-tile m-tile--blue closing-tile">
	<p>
		<RichText
			message="In OpenCode, run <s0>/tmux</s0> and describe the tmux setting you want to change."
			elements={[inlineKey]}
		/>
	</p>
</div>

<style>
	.mac-grid {
		margin-top: 10px;
	}

	.intro-tile {
		gap: 26px;
	}

	.intro-copy {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.intro-copy p,
	.body-copy p,
	.config-intro p,
	.closing-tile p {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.55;
	}

	.tool-list {
		display: flex;
		flex-direction: column;
		gap: 4px;
		margin: 2px 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.9375rem;
		font-weight: 500;
	}

	.tool-list a {
		display: inline-block;
		min-height: 24px;
		line-height: 24px;
	}

	.tool-list li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 6px;
	}

	.tool-note {
		font-size: 0.875rem;
		color: var(--muted-text);
	}

	.tile-foot {
		margin: 0;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1.55;
		color: var(--muted-text);
	}

	.key-tile {
		gap: 24px;
	}

	.key-flow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.mac-grid :global(.keycap),
	.closing-tile :global(.keycap) {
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

	.key-notes {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-size: 0.875rem;
		line-height: 1.4;
	}

	.key-notes p {
		margin: 0;
	}

	.key-foot {
		margin: 0;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--muted-text);
	}

	.mac-grid :global(.keycap--inline),
	.closing-tile :global(.keycap--inline) {
		display: inline-flex;
		min-height: 1.7rem;
		padding: 0 0.4rem;
		vertical-align: baseline;
		color: inherit;
		background: transparent;
	}

	.quote-tile {
		gap: 14px;
		justify-content: flex-start;
	}

	.pull-quote {
		margin: 0;
		font-size: clamp(1.15rem, 1.6vw, 1.45rem);
		font-weight: 500;
		line-height: 1.3;
		letter-spacing: -0.02em;
		text-wrap: pretty;
	}

	.karabiner-tile,
	.raycast-tile {
		gap: 18px;
	}

	.body-copy {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.tile-link {
		align-self: flex-start;
		display: inline-block;
		min-height: 24px;
		line-height: 24px;
		font-family: var(--font-mono);
		font-size: var(--label);
	}

	.config-intro {
		padding: clamp(18px, 2.2vw, 28px);
		margin-bottom: 10px;
	}

	.config-rows {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.config-row {
		align-items: stretch;
	}

	.config-meta {
		min-height: 200px;
	}

	.config-meta-main {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.config-name {
		margin: 0;
		font-size: clamp(2rem, 3.4vw, 3rem);
		font-weight: 600;
		line-height: 0.9;
		letter-spacing: -0.06em;
	}

	.config-path {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--label);
		line-height: 1.5;
		color: var(--muted-text);
		overflow-wrap: anywhere;
	}

	.config-arrow {
		align-self: flex-end;
		font-family: var(--font-mono);
		font-size: 1.5rem;
		line-height: 1;
	}

	.config-code {
		padding: 0;
		gap: 0;
	}

	.closing-tile {
		margin-top: 10px;
	}

	.closing-tile p {
		max-width: 65ch;
	}

	@media (max-width: 1000px) {
		.config-meta {
			min-height: 0;
		}
	}

	@media (max-width: 700px) {
		.mac-grid {
			margin-top: 8px;
		}

		.key-flow {
			gap: 6px;
		}

		.mac-grid :global(.keycap),
		.closing-tile :global(.keycap) {
			min-height: 2rem;
			padding: 0 0.45rem;
			font-size: var(--label);
		}

		.config-intro {
			margin-bottom: 8px;
		}

		.config-rows {
			gap: 8px;
		}

		.config-code {
			min-width: 0;
		}
	}
</style>
