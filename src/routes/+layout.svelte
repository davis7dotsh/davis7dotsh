<script>
	import '../app.css';
	import '../mosaic.css';
	import PageShell from '#lib/mosaic/PageShell.svelte';
	import { resources } from '#lib/mosaic/content.ts';

	import { tr, localizePath, currentLocale } from '#lib/i18n/index.ts';
	import { locales, openGraphLocales, stripLocale, withLocale } from '#lib/i18n/config.ts';
	import { page } from '$app/state';
	import Analytics from '#lib/components/Analytics.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { absoluteUrl, getSeo } from '#lib/seo.ts';

	let { children } = $props();
	const seo = $derived(getSeo(stripLocale(page.url.pathname)));
	const isLocalizedPage = $derived(page.route.id?.startsWith('/[[lang=locale]]'));
	const isErrorPage = $derived(page.status >= 400);
	const index = $derived(resources.findIndex((item) => item.href === seo.path));
	const resource = $derived(resources[index]);
	const canonicalUrl = $derived(absoluteUrl(isLocalizedPage ? localizePath(seo.path) : seo.path));
	const title = $derived(tr(seo.title));
	const description = $derived(tr(seo.description));
	const imageUrl = $derived(absoluteUrl(seo.image + '?v=mosaic'));
	const xImageUrl = $derived(absoluteUrl(seo.image.replace('/og/', '/og/x/')));
	const imageAlt = $derived(`${title}. ${tr(seo.caption)}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta name="author" content="Ben Davis" />
	<link rel="canonical" href={canonicalUrl} />
	<meta property="og:locale" content={openGraphLocales[currentLocale()]} />
	{#if isLocalizedPage}
		{#each locales as locale (locale)}
			<link rel="alternate" hreflang={locale} href={absoluteUrl(withLocale(seo.path, locale))} />
		{/each}
		<link rel="alternate" hreflang="x-default" href={absoluteUrl(seo.path)} />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Ben Davis" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonicalUrl} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={imageAlt} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:site" content="@davis7" />
	<meta name="twitter:creator" content="@davis7" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={xImageUrl} />
	<meta name="twitter:image:alt" content={imageAlt} />
	<meta name="color-scheme" content="dark light" />
</svelte:head>

{#if isErrorPage}
	<div class="mosaic-site">
		<a class="skip-link" href="#main">{tr('Skip to content')}</a>
		{@render children()}
	</div>
{:else if isLocalizedPage && (seo.path === '/' || resource)}
	<div class="mosaic-site">
		<a class="skip-link" href="#main">{tr('Skip to content')}</a>
		{#if resource}
			<PageShell {resource} {index} {children} />
		{:else}
			{@render children()}
		{/if}
	</div>
{:else}
	<div class="relative min-h-screen w-full">
		<div
			class="grid-pattern fixed inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,transparent_0%,transparent_35%,rgba(0,0,0,0.5)_70%,black_100%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,transparent_0%,transparent_35%,rgba(0,0,0,0.5)_70%,black_100%)]"
		></div>

		<div class="relative z-10 flex h-full w-full justify-center overflow-auto p-4 sm:p-8">
			<div class="animate-fade-in-up w-full max-w-6xl">
				{@render children()}
			</div>
		</div>
	</div>

	<ThemeToggle />
{/if}
<Analytics />
