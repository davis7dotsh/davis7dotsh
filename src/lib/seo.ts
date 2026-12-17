type SeoConfig = {
	title: string;
	description: string;
	path: string;
	image: string;
};

const origin = 'https://www.davis7.sh';

const defaultSeo: SeoConfig = {
	title: 'Ben Davis',
	description: 'AI and tech YouTuber. Co-host of the NerdSnipe podcast.',
	path: '/',
	image: '/og/home.png'
};

const seoByPath: Record<string, SeoConfig> = {
	'/': defaultSeo,
	'/executor': {
		title: 'Executor on Nexus',
		description: "Ben Davis's private integration gateway for personal workflows.",
		path: '/executor',
		image: '/og/home.png'
	},
	'/executor/privacy': {
		title: 'Executor privacy policy',
		description: 'How Executor on Nexus handles connected account data.',
		path: '/executor/privacy',
		image: '/og/home.png'
	},
	'/executor/terms': {
		title: 'Executor terms of use',
		description: 'Terms for personal use of Executor on Nexus.',
		path: '/executor/terms',
		image: '/og/home.png'
	},
	'/sponsors': {
		title: 'Sponsors - Ben Davis',
		description: 'The companies backing my work and videos.',
		path: '/sponsors',
		image: '/og/sponsors.png'
	},
	'/macos': {
		title: 'macOS Power User Setup - Ben Davis',
		description: 'Karabiner, Raycast, Rectangle, and small config commands for a faster Mac.',
		path: '/macos',
		image: '/og/macos.png'
	},
	'/home-server': {
		title: 'My Home Server - Ben Davis',
		description: 'Explore my home server rack in 3D, with parts, prices and links.',
		path: '/home-server',
		image: '/og/home-server.png'
	},
	'/karabiner': {
		title: 'Karabiner Config - Ben Davis',
		description: 'My Hyper key rule, keybindings, and Raycast shortcuts.',
		path: '/karabiner',
		image: '/og/karabiner.png'
	},
	'/font': {
		title: 'Font - Ben Davis',
		description: 'The font, theme, and icon setup I use in Cursor and the terminal.',
		path: '/font',
		image: '/og/font.png'
	},
	'/sv': {
		title: 'SvelteKit Setup - Ben Davis',
		description: 'A small prompt generator for setting up a SvelteKit project.',
		path: '/sv',
		image: '/og/sveltekit.png'
	},
	'/og': {
		title: 'OG Image - Ben Davis',
		description: defaultSeo.description,
		path: '/og',
		image: '/og/home.png'
	}
};

export function getSeo(pathname: string) {
	return seoByPath[pathname] ?? defaultSeo;
}

export function absoluteUrl(path: string) {
	return new URL(path, origin).toString();
}
