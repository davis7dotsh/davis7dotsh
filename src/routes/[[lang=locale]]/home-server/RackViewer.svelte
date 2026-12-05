<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import { products } from './inventory';
	import Price from './Price.svelte';
	import type { Selection, Viewer } from './viewer';

	let { laptop, changeLayout }: { laptop: boolean; changeLayout: (value: boolean) => void } =
		$props();
	let stage = $state<HTMLDivElement>();
	let viewer = $state.raw<Viewer>();
	let selected = $state.raw<Selection | null>(null);
	let failed = $state(false);
	let photo = $state(false);
	let expanded = $state(false);
	let canExpand = $state(false);
	const product = $derived(products.find((p) => p.id === selected?.id));
	const showingPhoto = $derived(photo || failed);

	function mount(canvas: HTMLCanvasElement) {
		const controller = new AbortController();
		const { signal } = controller;
		canExpand = !!document.fullscreenEnabled;
		const fail = () => {
			if (signal.aborted) return;
			failed = true;
			selected = null;
			controller.abort();
		};
		canvas.addEventListener('webglcontextlost', fail, { signal });
		import('./viewer')
			.then(({ createViewer }) => {
				if (!signal.aborted) return createViewer(canvas, signal, (value) => (selected = value));
			})
			.then((result) => {
				if (signal.aborted || !result) return;
				viewer = result;
				viewer.layout(laptop);
			})
			.catch((error) => {
				if (!signal.aborted) {
					console.error('Rack viewer', error);
					fail();
				}
			});
		return () => controller.abort();
	}

	function swap(value: boolean) {
		changeLayout(value);
		viewer?.layout(value);
	}

	async function fullscreen() {
		const request =
			document.fullscreenElement === stage ? document.exitFullscreen() : stage?.requestFullscreen();
		await request?.catch(() => {
			canExpand = false;
		});
	}

	const paths = {
		minus: 'M5 12h14',
		plus: 'M5 12h14M12 5v14',
		reset: 'M3 11a9 9 0 1 1 2.6 7.4M3 4v7h7',
		expand: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
		shrink: 'M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6',
		close: 'm6 6 12 12M18 6 6 18'
	};
</script>

<svelte:document onfullscreenchange={() => (expanded = document.fullscreenElement === stage)} />
<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape') viewer?.dismiss();
	}}
/>

{#snippet icon(name: keyof typeof paths)}
	<svg
		width="19"
		height="19"
		viewBox="0 0 24 24"
		aria-hidden="true"
		fill="none"
		stroke="currentColor"
		stroke-width="1.65"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d={paths[name]} />
	</svg>
{/snippet}

<div
	class="stage"
	{@attach (node) => {
		stage = node;
		return () => {
			stage = undefined;
		};
	}}
>
	<div class="switches">
		<label>
			<span class="shelf-label">{tr('Top shelf')}</span>
			<select
				value={laptop ? 'laptop' : 'eero'}
				onchange={(e) => swap(e.currentTarget.value === 'laptop')}
			>
				<option value="eero">{tr('eero and hub')}</option>
				<option value="laptop">MacBook Pro</option>
			</select>
		</label>
		{#if !failed}
			<div class="modes">
				<button aria-pressed={!photo} onclick={() => (photo = false)}>3D</button>
				<button
					aria-pressed={photo}
					onclick={() => {
						viewer?.clear();
						photo = true;
					}}
				>
					{tr('Photo')}
				</button>
			</div>
		{/if}
	</div>

	<div class="viewport">
		{#if showingPhoto}
			<a
				class="photo"
				href={laptop ? '/home-server/rack-laptop.webp' : '/home-server/rack-photo.webp'}
				target="_blank"
				rel="noopener noreferrer"
			>
				<img
					src={laptop ? '/home-server/rack-laptop.webp' : '/home-server/rack-photo.webp'}
					alt={tr(
						'My 20U rack with networking gear, four DGX Sparks, mini PCs, storage and battery backup.'
					)}
				/>
			</a>
		{:else if !viewer}
			<img
				class="poster"
				src="/home-server/rack-poster.webp"
				alt={tr('My home server rack')}
				fetchpriority="high"
			/>
		{/if}
		<canvas
			{@attach mount}
			class={{ concealed: showingPhoto || !viewer }}
			tabindex={showingPhoto || !viewer ? -1 : 0}
			aria-label={tr(
				'Interactive server rack. Use the arrow keys to rotate, plus and minus to zoom, and Home to reset. All parts are listed below.'
			)}
		></canvas>
		{#if selected && product && !showingPhoto}
			<aside
				class={[
					'inspector',
					{ pinned: selected.pinned, left: selected.x > (stage?.clientWidth ?? 0) / 2 }
				]}
				style:--x={selected.x + 'px'}
				style:--y={selected.y + 'px'}
				aria-live="polite"
			>
				{#if selected.pinned}
					<button class="close" aria-label={tr('Close details')} onclick={() => viewer?.dismiss()}>
						{@render icon('close')}
					</button>
				{/if}
				<strong>{product.item}</strong>
				<Price {product} />
				{#if product.note}<p>{tr(product.note)}</p>{/if}
				{#if selected.pinned}
					<a class="brand-link" href={product.href} target="_blank" rel="noopener noreferrer">
						{product.id === 'hub' ? tr('See similar hubs') : tr('View product')} ↗
					</a>
				{:else}
					<span class="shortcut">{tr('⌘ or Ctrl + click to open')}</span>
				{/if}
			</aside>
		{/if}
	</div>

	<div class="tools">
		<span class="hint">
			{#if failed}{tr('3D unavailable. Showing the rack photo.')}
			{:else if !photo && viewer}
				<span class="mouse">{tr('Drag to rotate · Scroll to zoom · Click a part to inspect')}</span>
				<span class="touch">{tr('Drag to rotate · Pinch to zoom · Tap a part')}</span>
			{:else if !photo}{tr('Loading 3D model…')}{/if}
		</span>
		<div class="buttons">
			{#if !showingPhoto}
				<select
					class="views"
					value=""
					aria-label={tr('Camera views')}
					disabled={!viewer}
					onchange={(e) => {
						viewer?.reset(e.currentTarget.value);
						e.currentTarget.value = '';
					}}
				>
					<option value="" disabled>{tr('Views')}</option>
					<option value="rack">{tr('Full rack')}</option>
					<option value="top">{tr('Top shelf')}</option>
					<option value="network">{tr('Networking')}</option>
					<option value="compute">{tr('Compute')}</option>
					<option value="storage">{tr('Storage and power')}</option>
					<option value="rear">{tr('Rear')}</option>
				</select>
				<button
					disabled={!viewer}
					aria-label={tr('Zoom out')}
					title={tr('Zoom out')}
					onclick={() => viewer?.zoom(false)}
				>
					{@render icon('minus')}
				</button>
				<button
					disabled={!viewer}
					aria-label={tr('Zoom in')}
					title={tr('Zoom in')}
					onclick={() => viewer?.zoom(true)}
				>
					{@render icon('plus')}
				</button>
				<button
					disabled={!viewer}
					aria-label={tr('Reset view')}
					title={tr('Reset view')}
					onclick={() => viewer?.reset()}
				>
					{@render icon('reset')}
				</button>
			{/if}
			{#if canExpand}
				<button
					aria-label={expanded ? tr('Exit fullscreen') : tr('Fullscreen')}
					title={expanded ? tr('Exit fullscreen') : tr('Fullscreen')}
					onclick={fullscreen}
				>
					{@render icon(expanded ? 'shrink' : 'expand')}
				</button>
			{/if}
		</div>
	</div>
</div>

<style>
	.stage {
		position: relative;
		height: clamp(34rem, 76svh, 56rem);
		isolation: isolate;
		border: 1px solid var(--color-border);
		background: radial-gradient(
			ellipse at 50% 44%,
			#454b54 0%,
			#282d35 47%,
			var(--color-bg-soft) 94%
		);
		color: var(--color-text);
		--control: color-mix(in srgb, var(--color-bg) 86%, var(--color-surface));
	}
	:global(html[data-theme='light']) .stage {
		background: radial-gradient(
			ellipse at 50% 42%,
			#fff 0%,
			var(--color-bg-soft) 60%,
			var(--color-surface-hover) 100%
		);
	}
	.stage:fullscreen {
		width: 100%;
		height: 100%;
		border: 0;
	}
	.viewport,
	canvas,
	.photo,
	.poster {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	canvas {
		display: block;
		cursor: grab;
		touch-action: none;
	}
	.concealed {
		visibility: hidden;
	}
	.poster,
	.photo img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.photo {
		display: block;
		background: var(--color-bg-soft);
	}
	.switches,
	.tools {
		position: absolute;
		inset-inline: 1rem;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		pointer-events: none;
	}
	.switches {
		top: 1rem;
	}
	.tools {
		bottom: 1rem;
	}
	.switches label {
		align-items: center;
		padding-inline-start: 0.8rem;
		background: var(--control);
		border: 1px solid var(--color-border-strong);
		gap: 0.25rem;
		font-size: 0.875rem;
		color: var(--color-text-muted);
	}
	.switches select {
		border: 0;
	}
	.views {
		width: 6rem;
		border: 0;
		border-right: 1px solid var(--color-border);
		padding-inline: 0.4rem;
	}
	.switches label,
	.buttons,
	.modes {
		display: flex;
		pointer-events: auto;
	}
	.modes,
	.buttons:not(:empty),
	select {
		background: var(--control);
		border: 1px solid var(--color-border-strong);
	}
	button,
	select {
		color: var(--color-text-muted);
		font-size: 0.875rem;
		cursor: pointer;
	}
	select {
		padding: 0 0.65rem;
		min-height: 44px;
	}
	button {
		display: grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
	}
	.modes button {
		padding-inline: 0.9rem;
	}
	button[aria-pressed='true'] {
		background: var(--color-surface-hover);
		color: var(--color-text);
		font-weight: 600;
		box-shadow: inset 0 -2px var(--color-text);
	}
	button:hover:not(:disabled),
	select:hover {
		background: var(--color-surface-elevated);
		color: var(--color-text);
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	:is(button, select, canvas, .photo):focus-visible {
		outline: 2px solid var(--color-focus);
		outline-offset: 2px;
	}
	.hint {
		font-size: 0.875rem;
		color: var(--color-text-muted);
		max-width: 42%;
	}
	@media (min-width: 48.001rem) {
		.hint:not(:empty) {
			background: color-mix(in srgb, var(--control) 90%, transparent);
			padding: 0.45rem 0.65rem;
		}
	}
	.touch {
		display: none;
	}
	.inspector {
		position: absolute;
		z-index: 3;
		width: min(17.5rem, calc(100% - 1.5rem));
		left: clamp(0.75rem, calc(var(--x) + 1.15rem), 100% - 18.25rem);
		top: clamp(0.75rem, calc(var(--y) - 3rem), 100% - 15rem);
		padding: 1rem;
		background: var(--control);
		border: 1px solid var(--color-border-strong);
		font-size: 0.875rem;
		line-height: 1.5;
		pointer-events: none;
	}
	.inspector.left {
		left: clamp(0.75rem, calc(var(--x) - 18.65rem), 100% - 18.25rem);
	}
	.inspector.pinned {
		pointer-events: auto;
	}
	strong {
		display: block;
		font-weight: 550;
		font-size: 1rem;
	}
	.pinned strong {
		padding-right: 1.4rem;
	}
	.close {
		position: absolute;
		right: 0.15rem;
		top: 0.15rem;
	}
	p {
		margin: 0.65rem 0;
		color: var(--color-text-muted);
	}
	.shortcut {
		color: var(--color-text-subtle);
	}
	@media (pointer: coarse) {
		.mouse {
			display: none;
		}
		.touch {
			display: inline;
		}
	}
	@media (max-width: 48rem) {
		.switches label {
			padding: 0;
			max-width: 54%;
		}
		.switches select {
			min-width: 0;
			max-width: 100%;
		}
		.shelf-label {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.views {
			width: 5rem;
		}
		.stage {
			height: clamp(32rem, 75svh, 47rem);
		}
		.viewport {
			top: 3.75rem;
			height: calc(100% - 8.75rem);
		}
		.switches,
		.tools {
			inset-inline: 0.6rem;
		}
		.switches {
			top: 0.6rem;
		}
		.tools {
			bottom: 0.6rem;
			flex-direction: column-reverse;
			justify-content: center;
		}
		.hint {
			max-width: none;
			text-align: center;
			font-size: 0.8125rem;
		}
		.inspector,
		.inspector.left {
			inset: auto 0.75rem 0.25rem;
			width: auto;
		}
	}
</style>
