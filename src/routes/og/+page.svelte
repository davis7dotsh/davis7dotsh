<script lang="ts">
	import logo from '#lib/svg/my-logo.svg';
</script>

<svelte:head>
	<title>OG Image - Ben Davis</title>
</svelte:head>

<!-- 1200x630 OG card, self-contained -->
<div class="og-card">
	<!-- grid pattern layer, masked to fade diagonally from bottom-right -->
	<div class="og-grid"></div>

	<!-- content -->
	<div class="og-content">
		<!-- top-left: logo + name -->
		<div class="og-top">
			<img src={logo} alt="Ben Davis logo" class="og-logo" />
			<div class="og-text">
				<h1 class="og-name">Ben Davis</h1>
				<p class="og-tagline">AI and tech YouTuber. Co-host of the NerdSnipe podcast.</p>
			</div>
		</div>

		<!-- bottom-right: subtle domain -->
		<div class="og-bottom">
			<span class="og-domain">davis7.sh</span>
		</div>
	</div>
</div>

<style>
	:global(body),
	:global(html) {
		margin: 0;
		padding: 0;
		overflow: hidden;
		background: var(--color-ink);
	}

	/* override the site layout to center the card */
	:global(body > div > div) {
		all: unset;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100vw;
		height: 100vh;
	}

	.og-card {
		width: 1200px;
		height: 630px;
		background: var(--color-ink);
		position: relative;
		overflow: hidden;
		font-family:
			'Geist',
			system-ui,
			-apple-system,
			sans-serif;
	}

	.og-grid {
		position: absolute;
		inset: 0;
		background-image: url('/grid.svg');
		background-repeat: repeat;
		background-size: 24px 24px;
		opacity: 0.9;
		/* diagonal fade: transparent top-left, visible bottom-right */
		mask-image: linear-gradient(
			135deg,
			transparent 20%,
			rgba(0, 0, 0, 0.15) 40%,
			rgba(0, 0, 0, 0.6) 70%,
			rgba(0, 0, 0, 1) 100%
		);
		-webkit-mask-image: linear-gradient(
			135deg,
			transparent 20%,
			rgba(0, 0, 0, 0.15) 40%,
			rgba(0, 0, 0, 0.6) 70%,
			rgba(0, 0, 0, 1) 100%
		);
	}

	.og-content {
		position: relative;
		z-index: 2;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 72px 80px;
		box-sizing: border-box;
	}

	.og-top {
		display: flex;
		align-items: flex-start;
		gap: 28px;
	}

	.og-logo {
		width: 72px;
		height: auto;
		flex-shrink: 0;
		margin-top: 2px;
	}

	.og-text {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.og-name {
		margin: 0;
		font-size: 52px;
		font-weight: 700;
		letter-spacing: 0;
		color: var(--color-paper);
		line-height: 1.1;
	}

	.og-tagline {
		margin: 0;
		font-size: 22px;
		font-weight: 400;
		color: #b8bec7;
		line-height: 1.4;
		letter-spacing: 0;
	}

	.og-bottom {
		display: flex;
		justify-content: flex-end;
	}

	.og-domain {
		font-size: 18px;
		font-weight: 500;
		color: #838b96;
		letter-spacing: 0.02em;
	}
</style>
