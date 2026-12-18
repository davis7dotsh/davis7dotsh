export type Product = {
	id: string;
	item: string;
	note?: string;
	/** Unit price in US cents. Reference listings are excluded from the subtotal. */
	price: number | null;
	reference?: boolean;
	quantity: number;
	image: string;
	href: string;
};

export const products: Product[] = [
	{
		id: 'rack',
		item: 'Echogear 20U rack',
		note: 'Open steel frame with shelves for the desktop hardware.',
		price: 22999,
		quantity: 1,
		image: '/home-server/echogear-20u-rack.webp',
		href: 'https://davis7.link/echogear-20u-rack'
	},
	{
		id: 'framework',
		item: 'Framework Desktop',
		note: 'Ryzen AI Max+ 395, 64 GB of memory and a custom tiled front. I run coding agents here.',
		price: 159900,
		quantity: 1,
		image: '/home-server/rack-framework.webp',
		href: 'https://frame.work/desktop'
	},
	{
		id: 'eero',
		item: 'eero Pro 7',
		note: 'Wi-Fi 7 access point. The Firewalla handles routing.',
		price: 29999,
		quantity: 1,
		image: '/home-server/rack-eero.webp',
		href: 'https://davis7.link/eero-pro-7'
	},
	{
		id: 'hub',
		item: 'USB-C hub',
		note: 'Ethernet, USB and card readers on the top shelf. The link shows similar hubs.',
		price: null,
		quantity: 1,
		image: '/home-server/hub.webp',
		href: 'https://www.amazon.com/s?k=usb+c+hub+ethernet+sd+card+reader+usb+a'
	},
	{
		id: 'laptop',
		item: 'MacBook Pro 14″',
		note: 'The alternate top shelf has an M4 Pro MacBook with 24 GB of memory and a 1 TB SSD. The listing is refurbished.',
		price: 194999,
		reference: true,
		quantity: 1,
		image: '/home-server/macbook-pro-m4.webp',
		href: 'https://www.bestbuy.com/product/apple-macbook-pro-14-inch-laptop-apple-m4-pro-chip-built-for-apple-intelligence-24gb-memory-1tb-ssd-space-black/JJGCQ8T7S8/sku/6611654'
	},
	{
		id: 'firewalla',
		item: 'Firewalla Gold Pro',
		note: 'My router and firewall. It has two 10 GbE ports and two 2.5 GbE ports.',
		price: 92900,
		quantity: 1,
		image: '/home-server/firewalla-gold-pro.webp',
		href: 'https://firewalla.com/collections/firewalla-gold/products/firewalla-gold-pro'
	},
	{
		id: 'netgear',
		item: 'Netgear MS510TXUP',
		note: 'Managed multi-gig switch with PoE and a fiber uplink.',
		price: 68999,
		quantity: 1,
		image: '/home-server/netgear-managed-10g-switch.jpg',
		href: 'https://davis7.link/netgear-ms510txup'
	},
	{
		id: 'tplink',
		item: 'TP-Link TL-SX1008',
		note: 'Eight 10 GbE ports for the wired network.',
		price: 27400,
		quantity: 1,
		image: '/home-server/tp-link-10g-switch.jpg',
		href: 'https://davis7.link/tp-link-tl-sx1008'
	},
	{
		id: 'patch',
		item: 'Cable Matters patch panel',
		note: 'The colored dots on the 24-port panel match the machines below.',
		price: 2999,
		quantity: 1,
		image: '/home-server/cable-matters-patch-panel.webp',
		href: 'https://davis7.link/cable-matters-patch-panel'
	},
	{
		id: 'spark',
		item: 'Nvidia DGX Spark',
		note: 'Four Sparks run local models. Each has a GB10 and 128 GB of unified memory.',
		price: 464999,
		quantity: 4,
		image: '/home-server/rack-spark.webp',
		href: 'https://amzn.to/4bxgOco'
	},
	{
		id: 'desktop-switch',
		item: 'TP-Link TL-SX105',
		note: 'Five-port switch above the Sparks, with its ports facing the back. The linked switch looks like mine, but the exact model is unconfirmed.',
		price: 22999,
		quantity: 1,
		reference: true,
		image: '/home-server/tp-link-tl-sx105.webp',
		href: 'https://www.bhphotovideo.com/c/product/1698888-REG/tp_link_tl_sx105_5_port_10g_desktop.html'
	},
	{
		id: 'mac',
		item: 'Mac mini M4',
		note: 'My macOS server has 16 GB of memory and a 256 GB SSD. Apple lists this model refurbished.',
		price: 79900,
		quantity: 1,
		image: '/home-server/rack-mac.webp',
		href: 'https://www.apple.com/shop/product/fu9d3ll/a/'
	},
	{
		id: 'gmktec',
		item: 'GMKtec K8 Plus',
		note: 'This mini PC runs my model router and tracks usage.',
		price: 80999,
		quantity: 1,
		image: '/home-server/gmktec-k8-plus.webp',
		href: 'https://amzn.to/4b98JKD'
	},
	{
		id: 'minisforum',
		item: 'Minisforum UM870 Slim',
		note: 'Two Linux servers, each with a Ryzen 7 8745H, 32 GB of memory and a 1 TB SSD.',
		price: 91900,
		quantity: 2,
		reference: true,
		image: '/home-server/minisforum-um870-slim.webp',
		href: 'https://store.minisforum.com/products/minisforum-um870-slim-mini-pc?variant=48149509374197'
	},
	{
		id: 'nas',
		item: 'Synology DS1825+',
		note: 'Eight drive bays for video projects, photos, documents and local models.',
		price: 114999,
		quantity: 1,
		image: '/home-server/synology-ds1825.webp',
		href: 'https://davis7.link/synology-ds1825'
	},
	{
		id: 'drives',
		item: 'Seagate Exos 28 TB',
		note: 'Three hard drives give me 84 TB of raw capacity before redundancy. The listing is for a recertified drive.',
		price: 61000,
		quantity: 3,
		image: '/home-server/seagate-exos-28tb.webp',
		href: 'https://shop.app/products/9776353509654/seagate-exos-st28000nm000c-28tb-7-2k-rpm-sata-6gb-s-512e-cmr-3?variantId=49428994588950'
	},
	{
		id: 'ups',
		item: 'CyberPower CP1500PFCRM2U',
		note: 'A 1500 VA battery backup. The NAS signals servers to shut down during a long outage.',
		price: 39995,
		quantity: 1,
		reference: true,
		image: '/home-server/cyberpower-cp1500pfcrm2u.webp',
		href: 'https://www.cyberpowersystems.com/product/ups/pfc-sinewave/cp1500pfcrm2u/'
	},
	{
		id: 'dac',
		item: 'Asus QSFP112 cable',
		note: 'Four direct-attach cables connect the Sparks in a ring. Each link runs at 200 Gb/s.',
		price: 17599,
		quantity: 4,
		image: '/home-server/asus-400g-qsfp112-dac-cable.webp',
		href: 'https://amzn.to/4yZoDBH'
	},
	{
		id: 'cache',
		item: 'Samsung 9100 Pro 1 TB',
		note: 'Two NVMe drives inside the Synology serve as its cache.',
		price: 24999,
		quantity: 2,
		image: '/home-server/nas-cache-ssd.webp',
		href: 'https://davis7.link/samsung-9100-pro-1tb'
	},
	{
		id: 'adapter',
		item: 'Synology E10G30-T1',
		note: 'Adds a 10 GbE port at the back of the NAS.',
		price: 12999,
		quantity: 1,
		image: '/home-server/synology-10gb-adapter.webp',
		href: 'https://davis7.link/synology-10gbe-adapter'
	},
	{
		id: 'onu',
		item: '8311 XGSPON ONU',
		note: 'The fiber connection terminates in this SFP+ module.',
		price: 13500,
		quantity: 1,
		image: '/home-server/modem-spoofing-stick.jpg',
		href: 'https://davis7.link/xgspon-onu-stick'
	},
	{
		id: 'mount',
		item: 'Firewalla rack mount',
		note: 'Holds the firewall and a row of keystone ports in one rack unit.',
		price: 8200,
		quantity: 1,
		image: '/home-server/firewalla-gold-pro-rack-mount.png',
		href: 'https://firewalla.com/products/firewalla-gold-pro-rack-mount?variant=45741344948468'
	},
	{
		id: 'couplers',
		item: 'VCE Cat6a couplers',
		note: 'The blue keystone inserts join Ethernet runs at the patch panel. Sold in packs of 25.',
		price: 2499,
		quantity: 1,
		image: '/home-server/vce-cat6a-couplers.webp',
		href: 'https://davis7.link/vce-cat6a-couplers'
	},
	{
		id: 'cables',
		item: 'Cabneer Cat8, 10-pack',
		note: 'The front patch leads come in ten-packs. Two packs cover the rack.',
		price: 1619,
		quantity: 2,
		image: '/home-server/cabneer-cat8-1ft-10-pack.webp',
		href: 'https://davis7.link/cabneer-cat8-1ft-10-pack'
	}
];

export const secondary = {
	id: 'parents',
	title: 'Secondary rack',
	image: '/home-server/parents-rack-setup.jpeg',
	width: 1800,
	height: 2400,
	alt: 'Parents rack with a white mini rack, NAS, Firewalla Orange, eero routers, and surge protector',
	note: "The smaller rack at my parents' house runs on 2.5 GbE.",
	diagram: {
		image: '/home-server/secondary-network-diagram.png',
		width: 1848,
		height: 1500,
		alt: 'Secondary network topology showing AT&T connected through Firewalla to a switch, eero access point, and NAS'
	},
	purchases: [
		{
			id: 'secondary-0',
			item: 'Firewalla Orange',
			price: 38900,
			quantity: 1,
			image: '/home-server/firewalla-orange.webp',
			href: 'https://firewalla.com/products/firewalla-orange'
		},
		{
			id: 'secondary-1',
			item: 'eero 7 Routers (2 Pack)',
			price: 27999,
			quantity: 1,
			image: '/home-server/eero-7-2-pack.jpg',
			href: 'https://davis7.link/eero-7-2-pack'
		},
		{
			id: 'secondary-2',
			item: 'Netgear MS308 2.5 GbE switch',
			price: 12999,
			quantity: 1,
			image: '/home-server/netgear-ms308.jpg',
			href: 'https://davis7.link/netgear-ms308'
		},
		{
			id: 'secondary-3',
			item: 'Synology DS225+',
			price: 33999,
			quantity: 1,
			image: '/home-server/synology-ds225.jpg',
			href: 'https://davis7.link/synology-ds225'
		},
		{
			id: 'secondary-4',
			item: 'Seagate Exos 26TB Drives',
			price: 57500,
			quantity: 2,
			image: '/home-server/seagate-exos-26tb.webp',
			href: 'https://serverpartdeals.com/products/seagate-exos-st26000nm000c-26tb-7-2k-rpm-sata-6gb-s-512e-cmr-3-5-recertified-hard-drive'
		},
		{
			id: 'secondary-5',
			item: 'Tecmojo 6U Mini Rack',
			price: 6999,
			quantity: 1,
			image: '/home-server/tecmojo-6u-rack.webp',
			href: 'https://davis7.link/tecmojo-6u-rack'
		},
		{
			id: 'secondary-6',
			item: 'Cabneer Cat8 cables, 5-pack',
			price: 3012,
			quantity: 1,
			image: '/home-server/cabneer-cat8-cables.webp',
			href: 'https://davis7.link/cabneer-cat8-5-pack'
		},
		{
			id: 'secondary-7',
			item: 'Belkin 12-Outlet Surge Protector',
			price: 2899,
			quantity: 1,
			image: '/home-server/belkin-surge-protector.webp',
			href: 'https://davis7.link/belkin-surge-protector'
		},
		{
			id: 'secondary-8',
			item: 'Jueraori WiFi Router Storage Cabinet',
			price: 12399,
			quantity: 1,
			image: '/home-server/router-storage-cabinet.webp',
			href: 'https://davis7.link/router-storage-cabinet'
		}
	]
};

export function subtotal(items: Product[]) {
	return items.reduce((sum, p) => sum + (p.reference ? 0 : (p.price ?? 0) * p.quantity), 0);
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const dollars = (cents: number) => usd.format(cents / 100);

export function priceLabel(product: Product) {
	if (product.price === null) return 'Price unknown';
	const base = dollars(product.price);
	return product.quantity > 1 ? `${base} × ${product.quantity}` : base;
}
