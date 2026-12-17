type SeoConfig = {
	title: string;
	description: string;
	path: string;
	image: string;
	caption: string;
};

const origin = 'https://www.davis7.sh';

const defaultSeo: SeoConfig = {
	title: 'Ben Davis · AI and tech YouTuber',
	description:
		'I make videos about AI and developer tools and co-host the NerdSnipe podcast with Theo. Find my videos, essays, and setups here.',
	path: '/',
	caption: 'AI and tech YouTuber. Co-host of the NerdSnipe podcast.',
	image: '/og/home.png'
};

const seoByPath: Record<string, SeoConfig> = {
	'/': defaultSeo,
	'/executor': {
		title: 'Executor on Nexus',
		description: "Ben Davis's private integration gateway for personal workflows.",
		path: '/executor',
		caption: 'My private integration gateway on Nexus.',
		image: '/og/executor.png'
	},
	'/executor/privacy': {
		title: 'Executor privacy policy',
		description: 'How Executor on Nexus handles connected account data.',
		path: '/executor/privacy',
		caption: 'How Executor on Nexus handles Google account data.',
		image: '/og/executor-privacy.png'
	},
	'/executor/terms': {
		title: 'Executor terms of use',
		description: 'Terms for personal use of Executor on Nexus.',
		path: '/executor/terms',
		caption: 'Terms for personal use of Executor on Nexus.',
		image: '/og/executor-terms.png'
	},
	'/sponsors': {
		title: 'YouTube Sponsors · Ben Davis',
		description:
			'Meet the companies that sponsor my YouTube videos about AI, software, and developer tools.',
		path: '/sponsors',
		caption: 'The companies behind my YouTube videos.',
		image: '/og/sponsors.png'
	},
	'/macos': {
		title: 'My macOS Setup · Ben Davis',
		description:
			'How I use Karabiner, Raycast, and Rectangle to switch apps and manage windows, plus my Ghostty, Cursor, and tmux commands.',
		path: '/macos',
		caption: 'App switching, window management, and terminal shortcuts.',
		image: '/og/macos.png'
	},
	'/home-server': {
		title: 'My Home Server in 3D · Ben Davis',
		description:
			'Explore my 20U rack in 3D, inspect the hardware, and see parts, prices, and network diagrams for both home server setups.',
		path: '/home-server',
		caption: 'An interactive 3D tour of my 20U rack, with parts and prices.',
		image: '/og/home-server.png'
	},
	'/karabiner': {
		title: 'Karabiner Hyper Key Config · Ben Davis',
		description:
			'Turn Caps Lock into a Hyper key with my Karabiner-Elements rule. Browse the shortcuts and download the JSON config.',
		path: '/karabiner',
		caption: 'My Hyper key rule, keybindings, and Raycast shortcuts.',
		image: '/og/karabiner.png'
	},
	'/font': {
		title: 'Berkeley Mono and My Editor Theme · Ben Davis',
		description:
			'See Berkeley Mono in my editor and find the font, theme, and file icons I use in Cursor.',
		path: '/font',
		caption: 'My coding font, Cursor theme, and file icons.',
		image: '/og/font.png'
	},
	'/sv': {
		title: 'SvelteKit Setup Generator · Ben Davis',
		description:
			'Choose your tools and generate a custom prompt for setting up a SvelteKit project.',
		path: '/sv',
		caption: 'Build a custom setup prompt for your next SvelteKit project.',
		image: '/og/sveltekit.png'
	},
	'/og': {
		title: 'Social preview · Ben Davis',
		description: defaultSeo.description,
		path: '/og',
		caption: 'AI and tech YouTuber. Co-host of the NerdSnipe podcast.',
		image: '/og/home.png'
	}
};

export function getSeo(pathname: string) {
	return seoByPath[pathname] ?? defaultSeo;
}

export function absoluteUrl(path: string) {
	return new URL(path, origin).toString();
}
