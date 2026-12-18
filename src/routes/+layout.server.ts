import { routeLocale } from '#lib/i18n/config.ts';
import type { LayoutServerLoad } from './$types';

const catalogs = import.meta.glob<Record<string, string>>(
	['#lib/i18n/locales/*.json', '!**/*.metadata.json'],
	{
		import: 'default'
	}
);
export const load = (async ({ params, url }) => {
	const locale = routeLocale(params.lang ?? url.pathname.split('/')[1]);
	const loadCatalog = catalogs[`/src/lib/i18n/locales/${locale}.json`];
	if (locale !== 'en' && !loadCatalog)
		throw new Error(`Missing ${locale} translations. Run pnpm i18n:translate.`);
	return { translations: locale === 'en' ? {} : await loadCatalog() };
}) satisfies LayoutServerLoad;
