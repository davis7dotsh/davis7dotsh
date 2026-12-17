export type Resource = {
	title: string;
	description: string;
	href: string;
	category: string;
	external?: boolean;
};

export type SocialIconName =
	'youtube' | 'x' | 'substack' | 'discord' | 'github' | 'twitch' | 'instagram' | 'briefcase';

export type Social = {
	name: string;
	handle: string;
	href: string;
	icon: SocialIconName;
	featured?: boolean;
};

export const site = {
	name: 'Ben Davis',
	location: 'San Francisco, CA'
};

export const youtube = 'https://www.youtube.com/@bmdavis419';
export const podcast = 'https://www.youtube.com/@nerd-snipe';
export const substack = 'https://davis7.substack.com/';

export const socials: Social[] = [
	{
		name: 'YouTube',
		handle: '@bmdavis419',
		href: youtube,
		icon: 'youtube',
		featured: true
	},
	{
		name: 'NerdSnipe',
		handle: '@nerd-snipe',
		href: podcast,
		icon: 'youtube',
		featured: true
	},
	{
		name: 'X',
		handle: '@davis7',
		href: 'https://x.com/davis7',
		icon: 'x'
	},
	{
		name: 'Substack',
		handle: '@davis7',
		href: substack,
		icon: 'substack',
		featured: true
	},
	{
		name: 'Twitch',
		handle: '@bmdavis419',
		href: 'https://www.twitch.tv/bmdavis419',
		icon: 'twitch'
	},
	{
		name: 'GitHub',
		handle: '@bmdavis419',
		href: 'https://github.com/bmdavis419',
		icon: 'github'
	},
	{
		name: 'Discord',
		handle: 'community',
		href: 'https://discord.gg/q2eARhxwMV',
		icon: 'discord'
	},
	{
		name: 'Instagram',
		handle: '@davis7dotsh',
		href: 'https://www.instagram.com/davis7dotsh/',
		icon: 'instagram'
	},
	{
		name: '10xn',
		handle: '10xn.dev',
		href: 'https://10xn.dev/',
		icon: 'briefcase'
	}
];

export const elsewhere = socials.filter((social) => !social.featured);

export const resources: Resource[] = [
	{
		title: 'YouTube',
		description: 'My videos on AI, software, and developer tools.',
		href: youtube,
		category: 'Videos',
		external: true
	},
	{
		title: 'NerdSnipe',
		description: 'Theo and I yell at each other every week',
		href: podcast,
		category: 'Podcast',
		external: true
	},
	{
		title: 'Substack',
		description: 'My AI rankings and longer essays on tech.',
		href: substack,
		category: 'Writing',
		external: true
	},
	{
		title: 'Sponsors',
		description: 'Companies that have sponsored my YouTube videos.',
		href: '/sponsors',
		category: 'Work'
	},
	{
		title: 'macOS Setup',
		description: 'How I switch apps, manage windows, and configure my Mac.',
		href: '/macos',
		category: 'Setup'
	},
	{
		title: 'Home Server',
		description: 'Explore my rack in 3D, with parts, prices, and network diagrams.',
		href: '/home-server',
		category: 'Setup'
	},
	{
		title: 'Karabiner Config',
		description: 'My Hyper key rule, keybindings, and Raycast shortcuts.',
		href: '/karabiner',
		category: 'Config'
	},
	{
		title: 'Berkeley Mono',
		description: 'My coding font, Cursor theme, and file icons.',
		href: '/font',
		category: 'Type'
	}
];
