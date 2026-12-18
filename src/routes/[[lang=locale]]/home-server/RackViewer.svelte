<script lang="ts">
	import { tr } from '#lib/i18n/index.ts';
	import { fromPromise } from 'neverthrow';

	import RackMenu from './RackMenu.svelte';
	import { products, priceLabel } from './inventory';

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

	async function loadRack(signal: AbortSignal) {
		const response = await fetch('/home-server/rack.glb.gz?v=2', { signal, priority: 'high' });
		if (!response.ok || !response.body) throw new Error('Unable to load rack');
		let body = response.body;
		// A CDN can use gzip for the file itself or add a second transport layer.
		if (response.headers.has('content-encoding')) {
			const file = await response.arrayBuffer();
			if (new DataView(file).getUint16(0) !== 0x1f8b) return file;
			body = new Blob([file]).stream();
		}
		return new Response(body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
	}

	// A moving pointer can pass through previews. Once the part has settled,
	// let the reader move onto the card and select its text.
	let readable: HTMLElement | undefined;
	function preview(node: HTMLElement) {
		if (selected?.pinned) return;
		const timer = setTimeout(() => {
			readable = node;
			node.classList.add('readable');
		}, 250);
		return () => {
			clearTimeout(timer);
			readable = undefined;
			node.classList.remove('readable');
		};
	}

	// Only protect the diagonal path from the part to the settled card.
	// Bound it to the first 64px and exclude horizontal and vertical sweeps.
	function approachingPreview({ offsetX, offsetY }: PointerEvent) {
		if (!readable || !selected) return false;
		const { x, y } = selected;
		const dx = readable.classList.contains('left') ? x - offsetX : offsetX - x;
		const dy = readable.classList.contains('above') ? y - offsetY : offsetY - y;
		const distance = Math.max(dx, dy);
		return distance > 0 && distance <= 64 && distance <= 4 * Math.min(dx, dy);
	}

	function mount(canvas: HTMLCanvasElement) {
		const controller = new AbortController();
		const { signal } = controller;
		canExpand = !!document.fullscreenEnabled;
		const fail = () => {
			if (signal.aborted) return;
			failed = true;
			selected = null;
			viewer = undefined;
			controller.abort();
		};
		canvas.addEventListener('webglcontextlost', fail, { signal });
		async function load() {
			const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
			if (!context) return fail();
			const [{ createViewer }, bytes] = await Promise.all([import('./viewer'), loadRack(signal)]);
			if (signal.aborted) return;
			const result = await createViewer(
				canvas,
				context,
				bytes,
				signal,
				(value) => (selected = value),
				approachingPreview
			);
			if (signal.aborted) return;
			viewer = result;
			viewer.layout(laptop);
		}
		void fromPromise(load(), (error) => error).mapErr((error) => {
			if (signal.aborted) return;
			console.error('Rack viewer', error);
			fail();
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
		if (!request) return;
		const result = await fromPromise(request, (error) => error);
		if (result.isErr()) canExpand = false;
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
		<div class="shelf">
			<RackMenu
				label={tr('Top shelf')}
				value={laptop ? 'laptop' : 'eero'}
				options={[
					{ value: 'eero', text: tr('eero + hub') },
					{ value: 'laptop', text: tr('Laptop shelf') }
				]}
				onselect={(value) => swap(value === 'laptop')}
			/>
		</div>
		{#if !failed}
			<div class="modes">
				<button type="button" aria-pressed={!photo} onclick={() => (photo = false)}>3D</button>
				<button
					type="button"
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

	<div
		class="viewport"
		role="group"
		aria-label={tr('My home server rack')}
		onpointerleave={() => viewer?.leave()}
	>
		{#if showingPhoto}
			<a
				class="photo"
				href={laptop ? '/home-server/rack-laptop.webp' : '/home-server/rack-photo.webp'}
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
				src="/home-server/rack-poster.webp?v=2"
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
				{@attach preview}
				class={[
					'inspector',
					{
						pinned: selected.pinned,
						left: selected.x > (stage?.clientWidth ?? 0) / 2,
						above: selected.y > (stage?.clientHeight ?? 0) / 2
					}
				]}
				style:--x={selected.x + 'px'}
				style:--y={selected.y + 'px'}
				aria-live="polite"
			>
				{#if selected.pinned}
					<button
						type="button"
						class="close"
						aria-label={tr('Close details')}
						onclick={() => viewer?.dismiss()}
					>
						{@render icon('close')}
					</button>
				{/if}
				<strong>{tr(product.item)}</strong>
				<span class="price">
					{product.price === null ? tr('Price unknown') : priceLabel(product)}{product.reference
						? ' · ' + tr('Reference price')
						: ''}
				</span>
				{#if product.note}<p>{tr(product.note)}</p>{/if}
				{#if selected.pinned}
					<a class="m-link" href={product.href} target="_blank" rel="noopener noreferrer">
						{product.id === 'hub' ? tr('See similar hubs') : tr('View product')}
						<span aria-hidden="true">↗</span>
						<span class="sr-only">{tr('(opens in a new tab)')}</span>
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
				<span class="mouse">
					{tr('Drag to rotate · Scroll to zoom')}<br />{tr('Click a part to inspect')}
				</span>
				<span class="touch">
					{expanded
						? tr('Drag to rotate · Pinch to zoom · Tap a part')
						: tr('Swipe sideways to rotate · Pinch to zoom · Tap a part')}
				</span>
			{:else if !photo}{tr('Loading 3D model…')}{/if}
		</span>
		<div class="buttons">
			{#if !showingPhoto}
				<div class="views">
					<RackMenu
						label={tr('Views')}
						ariaLabel={tr('Camera views')}
						above
						disabled={!viewer}
						options={[
							{ value: 'rack', text: tr('Full rack') },
							{ value: 'top', text: tr('Top shelf') },
							{ value: 'network', text: tr('Networking') },
							{ value: 'compute', text: tr('Compute') },
							{ value: 'storage', text: tr('Storage and power') },
							{ value: 'rear', text: tr('Rear') },
							{ value: 'ArrowLeft', text: tr('Rotate left'), symbol: '←', repeat: true },
							{ value: 'ArrowUp', text: tr('Tilt up'), symbol: '↑', repeat: true },
							{ value: 'ArrowDown', text: tr('Tilt down'), symbol: '↓', repeat: true },
							{ value: 'ArrowRight', text: tr('Rotate right'), symbol: '→', repeat: true }
						]}
						onselect={(view) => viewer?.setView(view)}
					/>
				</div>
				<button
					type="button"
					disabled={!viewer}
					aria-label={tr('Zoom out')}
					title={tr('Zoom out')}
					onclick={() => viewer?.zoom(false)}
				>
					{@render icon('minus')}
				</button>
				<button
					type="button"
					disabled={!viewer}
					aria-label={tr('Zoom in')}
					title={tr('Zoom in')}
					onclick={() => viewer?.zoom(true)}
				>
					{@render icon('plus')}
				</button>
				<button
					type="button"
					disabled={!viewer}
					aria-label={tr('Reset view')}
					title={tr('Reset view')}
					onclick={() => viewer?.setView()}
				>
					{@render icon('reset')}
				</button>
			{/if}
			{#if canExpand}
				<button
					type="button"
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
		isolation: isolate;
		margin-top: 10px;
		height: clamp(30rem, 67svh, 52rem);
		background: radial-gradient(ellipse at 50% 45%, #424245, var(--ink-2) 74%);
		border: 1px solid var(--line-cream);
		color: var(--cream);
		--control: var(--ink);
	}
	.price {
		font: var(--label)/1.5 var(--font-mono);
		color: var(--muted-cream);
	}
	.stage:fullscreen {
		width: 100%;
		height: 100%;
		margin: 0;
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
		background: var(--ink-2);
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
	:is(.switches, .tools):has(:global([aria-expanded='true'])) {
		z-index: 4;
	}
	.shelf {
		min-width: 0;
		pointer-events: auto;
	}
	.views {
		border-inline-end: 1px solid var(--line-cream);
	}
	.buttons,
	.modes {
		display: flex;
		pointer-events: auto;
	}
	.shelf,
	.modes,
	.buttons:not(:empty) {
		background: var(--control);
		border: 1px solid var(--line-cream);
	}
	button {
		background: transparent;
		border: 0;
		color: var(--cream);
		font: var(--label) var(--font-mono);
		cursor: pointer;
		display: grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
	}
	.modes button {
		padding-inline: 0.75rem;
	}
	button[aria-pressed='true'] {
		background: var(--blue);
		color: var(--cream);
		font-weight: 600;
		box-shadow: inset 0 -2px var(--cream);
	}
	button:hover:not(:disabled, [aria-pressed='true']) {
		background: var(--ink-2);
		color: var(--cream);
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	:is(button, canvas, .photo):focus-visible {
		outline: 2px solid var(--cream);
		outline-offset: -3px;
	}
	.hint {
		font: var(--label)/1.5 var(--font-mono);
		max-width: 34ch;
	}
	@media (min-width: 62.501rem) {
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
		border: 1px solid var(--line-cream);
		font-size: 0.875rem;
		line-height: 1.5;
	}
	/* Keep horizontal and vertical sweeps clear of the preview. */
	@media (min-width: 62.501rem) {
		.inspector:not(.pinned) {
			top: calc(var(--y) + 1.15rem);
		}
		.inspector.above:not(.pinned) {
			top: auto;
			bottom: calc(100% - var(--y) + 1.15rem);
		}
	}
	.inspector:not(.pinned, .readable) {
		pointer-events: none;
	}
	.inspector.left {
		left: clamp(0.75rem, calc(var(--x) - 18.65rem), 100% - 18.25rem);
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
		color: var(--cream);
	}
	.shortcut {
		color: var(--muted-cream);
	}
	@media (pointer: coarse) {
		/* OrbitControls sets touch-action inline. Keep vertical page scroll outside fullscreen. */
		.stage:not(:fullscreen) canvas {
			touch-action: pan-y !important;
		}
		.mouse {
			display: none;
		}
		.touch {
			display: inline;
		}
	}
	@media (max-width: 62.5rem) {
		.shelf {
			max-width: 54%;
		}
		.stage {
			margin-top: 8px;
			height: clamp(32rem, 72svh, 47rem);
			display: grid;
			grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr);
			gap: 0.25rem;
			padding-block: 0.6rem;
		}
		.viewport {
			position: relative;
			height: auto;
		}
		.switches,
		.tools {
			position: relative;
			inset: auto;
			margin-inline: 0.6rem;
			min-width: 0;
		}
		.tools {
			flex-direction: column-reverse;
			justify-content: center;
		}
		.buttons {
			max-width: 100%;
		}
		.views {
			min-width: 0;
		}
		.hint {
			max-width: none;
			text-align: center;
			font-size: var(--label);
		}
		.inspector,
		.inspector.left {
			inset: auto 0.75rem 0.25rem;
			width: auto;
			max-height: 100%;
			overflow: auto;
		}
	}
</style>
