<script lang="ts">
	import { flushSync } from 'svelte';
	import Icon from './Icon.svelte';

	let {
		label,
		ariaLabel = label,
		options,
		value,
		disabled = false,
		above = false,
		onselect
	}: {
		label: string;
		ariaLabel?: string;
		options: { value: string; text: string; symbol?: string; repeat?: boolean }[];
		value?: string;
		disabled?: boolean;
		above?: boolean;
		onselect: (value: string) => void;
	} = $props();

	const id = $props.id();
	let root: HTMLDivElement;
	let open = $state(false);
	const selected = $derived(options.findIndex((item) => item.value === value));

	function focusItem(index: number) {
		const items = root.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]');
		items[(index + items.length) % items.length]?.focus();
	}

	function show(index = Math.max(0, selected)) {
		// Move focus in the same event so the next keystroke reaches the menu.
		flushSync(() => (open = true));
		focusItem(index);
	}

	function close() {
		open = false;
		root.querySelector('button')?.focus({ preventScroll: true });
	}

	function dismissOutside(event: Event) {
		if (open && !event.composedPath().includes(root)) open = false;
	}

	function triggerKey(event: KeyboardEvent) {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		show(event.key === 'ArrowDown' ? 0 : options.length - 1);
	}

	function itemKey(event: KeyboardEvent, index: number) {
		if (event.key === 'Tab') return close();
		if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			return close();
		}
		const targets: Record<string, number> = {
			ArrowDown: index + 1,
			ArrowUp: index - 1,
			Home: 0,
			End: options.length - 1
		};
		if (event.key in targets) {
			event.preventDefault();
			focusItem(targets[event.key]);
		} else if (
			event.key.length === 1 &&
			event.key !== ' ' &&
			!event.metaKey &&
			!event.ctrlKey &&
			!event.altKey
		) {
			for (let offset = 1; offset <= options.length; offset++) {
				const next = (index + offset) % options.length;
				if (options[next].text.toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase())) {
					focusItem(next);
					break;
				}
			}
		}
	}
</script>

<svelte:document onpointerdown={dismissOutside} onfocusin={dismissOutside} />

<div
	class="dropdown"
	{@attach (node) => {
		root = node;
	}}
>
	<button
		type="button"
		class="trigger"
		{disabled}
		aria-label={value === undefined ? ariaLabel : undefined}
		aria-haspopup="menu"
		aria-expanded={open}
		aria-controls={open ? id : undefined}
		onclick={() => (open ? close() : show())}
		onkeydown={triggerKey}
	>
		<span class={{ prefix: value !== undefined }}>{label}</span>
		{#if value !== undefined}
			<!-- Stack the labels so switching options never changes the trigger width. -->
			<span class="value">
				{#each options as item (item.value)}
					<span aria-hidden={item.value !== value}>{item.text}</span>
				{/each}
			</span>
		{/if}
		<svg class="caret" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path
				d="m4 6 4 4 4-4"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</button>

	{#if open}
		<div {id} class={['menu', { above }]} role="menu" aria-label={ariaLabel}>
			{#each options as item, index (item.value)}
				<button
					type="button"
					class={{ symbol: !!item.symbol }}
					title={item.symbol ? item.text : undefined}
					aria-label={item.symbol ? item.text : undefined}
					role={value === undefined ? 'menuitem' : 'menuitemradio'}
					aria-checked={value === undefined ? undefined : item.value === value}
					tabindex="-1"
					onkeydown={(event) => itemKey(event, index)}
					onclick={() => {
						if (!item.repeat) close();
						onselect(item.value);
					}}
				>
					{item.symbol ?? item.text}
					{#if item.value === value}<Icon name="check" />{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.dropdown {
		position: relative;
		min-width: 0;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--color-text);
	}
	button {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		min-height: 44px;
		padding: 0.5rem 0.8rem;
		text-align: start;
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	button:focus-visible {
		outline: 1px solid var(--color-focus);
		outline-offset: 3px;
	}
	.trigger {
		font-weight: 500;
	}
	.trigger > span:not(.prefix) {
		min-width: 0;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.prefix {
		color: var(--color-text-subtle);
		font-weight: 400;
	}
	.value {
		display: grid;
		min-width: 0;
	}
	.value span {
		grid-area: 1 / 1;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.value [aria-hidden='true'] {
		visibility: hidden;
	}
	.caret {
		flex: none;
		margin-inline-start: auto;
		color: var(--color-text-muted);
	}
	.trigger[aria-expanded='true'] .caret {
		transform: rotate(180deg);
	}
	.trigger:is(:hover:not(:disabled), [aria-expanded='true']) {
		background: var(--color-surface-elevated);
	}
	.menu {
		position: absolute;
		z-index: 1;
		inset-inline-start: -1px;
		top: calc(100% + 0.375rem);
		width: max-content;
		min-width: calc(100% + 2px);
		max-width: calc(100vw - 3rem);
		max-height: min(70svh, 24rem);
		overflow: auto;
		overscroll-behavior: contain;
		padding: 0.25rem;
		border: 1px solid var(--color-border-strong);
		background: var(--color-surface);
	}
	.menu.above {
		top: auto;
		bottom: calc(100% + 0.375rem);
	}
	.menu:has(.symbol) {
		display: grid;
		grid-template-columns: repeat(4, minmax(44px, 1fr));
	}
	.menu button {
		grid-column: 1 / -1;
		justify-content: space-between;
		padding-inline: 0.55rem;
	}
	.menu button.symbol {
		grid-column: auto;
		justify-content: center;
		border-top: 1px solid var(--color-border);
		font-size: 1.125rem;
	}
	.menu button[aria-checked='true'] {
		font-weight: 600;
		background: var(--color-surface-elevated);
	}
	.menu button:is(:hover, :focus-visible) {
		background: var(--color-surface-hover);
		outline-offset: -1px;
	}
	@media (max-width: 48rem) {
		.prefix {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.trigger {
			gap: 0.5rem;
			padding-inline: 0.55rem;
		}
		.menu button {
			gap: 0.5rem;
			padding-inline: 0.3rem;
		}
	}
</style>
