import { execFile } from 'node:child_process';
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { getSeo } from '../src/lib/seo.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'static/og');
const temp = path.join(root, '.tmp/og-render');
const asset = (name) => pathToFileURL(path.join(root, name)).href;
const chrome =
	process.env.CHROME_PATH ??
	(process.platform === 'darwin'
		? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
		: process.platform === 'win32'
			? 'chrome.exe'
			: 'google-chrome');
const run = promisify(execFile);
const logo = `<img class="logo" src="${asset('src/lib/svg/my-logo.svg')}">`;
const icon = (drawing) =>
	`<svg viewBox="0 0 240 240" fill="none" stroke="white" stroke-width="9">${drawing}</svg>`;
const command = icon(
	`<path d="M81 81H52a29 29 0 1 1 29-29v136a29 29 0 1 1-29-29h136a29 29 0 1 1-29 29V52a29 29 0 1 1 29 29H81Z"/>`
);
const bracket = icon('<path d="m79 55-60 65 60 65m82-130 60 65-60 65M140 26l-40 188"/>');
const cards = [
	['/', 'Ben Davis', 148, logo],
	[
		'/sponsors',
		'Sponsors',
		146,
		icon(
			'<path d="M22 22h86v86H22zM132 132h86v86h-86z"/><circle cx="175" cy="65" r="43"/><circle cx="65" cy="175" r="43"/>'
		)
	],
	['/macos', 'macOS<br>Setup', 137, command],
	[
		'/home-server',
		'Home<br>Server',
		137,
		`<img class="rack" src="${asset('static/home-server/rack-poster.webp')}">`
	],
	[
		'/karabiner',
		'Karabiner<br>Config',
		119,
		'<div class="keys"><b>⌃</b><b>⌥</b><b>⇧</b><b>⌘</b></div>'
	],
	['/font', 'Berkeley<br>Mono', 130, '<div class="type">Aa</div>'],
	['/sv', 'SvelteKit<br>Setup', 130, bracket],
	[
		'/executor',
		'Executor<br>on Nexus',
		126,
		icon('<path d="M27 27h65v65H27zM148 148h65v65h-65zM92 60h88v88M148 180H60V92"/>')
	],
	[
		'/executor/privacy',
		'Privacy<br>policy',
		128,
		icon(
			'<rect x="46" y="98" width="148" height="116"/><path d="M76 98V65a44 44 0 1 1 88 0v33m-44 41v34"/>'
		)
	],
	[
		'/executor/terms',
		'Terms<br>of use',
		128,
		icon('<path d="M46 19h99l49 49v153H46zM145 19v49h49M78 103h84m-84 36h84m-84 36h52"/>')
	]
];

function html(route, heading, size, art, caption) {
	return `<!doctype html><meta charset="utf-8"><style>
 @font-face {font-family:Geist;src:url("${asset('static/Geist[wght].woff2')}");font-weight:100 900}
 @font-face {font-family:Mono;src:url("${asset('static/GeistMono[wght].woff2')}");font-weight:100 900}
 * {box-sizing:border-box}
 body {margin:0;width:1200px;height:630px;background:#101011;display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:395px 155px;padding:34px 24px;gap:12px;font:500 34px/1.18 Geist;letter-spacing:-.035em;color:#101011}
 header,footer {background:#f1f1ee;display:flex;justify-content:space-between}
 header {grid-column:span 8;padding:37px 42px 39px;flex-direction:column}
 nav,footer {font:500 25px/1 Mono;letter-spacing:-.045em;display:flex;align-items:center;justify-content:space-between}
 nav span {display:flex;align-items:center;gap:15px}
 nav span:before {content:"";display:block;width:16px;height:16px;background:#2859b1}
 h1 {margin:0 0 0 -6px;font:600 ${size}px/.89 Geist;letter-spacing:-.06em}
 h1:after {content:".";margin-left:.015em;color:#2859b1}
 aside {grid-column:span 4;background:#2859b1;display:grid;place-items:center;color:white}
 aside .logo {width:244px}
 aside svg {width:246px}
 .rack {height:355px}
 .type {font:500 205px/1 Mono;letter-spacing:-.11em;margin-right:19px}
 .keys {display:grid;grid-template-columns:repeat(2,123px);gap:9px}
 b {display:grid;place-items:center;height:123px;border:3px solid white;font:500 70px/1 system-ui}
 article {grid-column:span 9;background:#1a1a1c;color:#f1f1ee;display:flex;align-items:center;padding:0 42px;text-wrap:balance}
 footer {grid-column:span 3;padding:0 35px}
 footer img {width:67px;filter:brightness(0)}
 footer svg {width:48px}
 </style><body>
 <header><nav><span>davis7.sh</span>${route === '/' ? 'San Francisco, CA' : 'Ben Davis'}</nav><h1>${heading}</h1></header>
 <aside>${art}</aside>
 <article>${caption.replace('Co-host', 'Co‑host').replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</article>
 <footer>${route === '/' ? '@davis7' : logo}<svg viewBox="0 0 48 48" fill="none" stroke="#2859b1" stroke-width="4"><path d="M6 42 41 7M9 7h32v32"/></svg></footer>
 </body>`;
}

await mkdir(path.join(out, 'x'), { recursive: true });
await mkdir(temp, { recursive: true });
for (const [route, heading, size, art] of cards) {
	const { image, caption } = getSeo(route);
	const filename = path.basename(image);
	const source = path.join(temp, filename + '.html');
	const screenshot = path.join(temp, filename);
	await writeFile(source, html(route, heading, size, art, caption));
	await rm(screenshot, { force: true });
	await run(
		chrome,
		[
			'--headless=new',
			'--disable-background-networking',
			'--disable-gpu',
			'--hide-scrollbars',
			'--force-device-scale-factor=1',
			'--run-all-compositor-stages-before-draw',
			'--virtual-time-budget=1000',
			'--window-size=1200,750',
			`--user-data-dir=${path.join(temp, 'browser')}`,
			`--screenshot=${screenshot}`,
			pathToFileURL(source).href
		],
		{ timeout: 15000 }
	);
	const shot = await loadImage(screenshot);
	if (shot.width !== 1200 || shot.height < 630) throw new Error('Unexpected screenshot dimensions');
	// Keep the artwork intact and trim only the outer gutter for X's 2:1 large card.
	for (const height of [630, 600]) {
		const canvas = createCanvas(1200, height);
		canvas
			.getContext('2d')
			.drawImage(shot, 0, (630 - height) / 2, 1200, height, 0, 0, 1200, height);
		const data = await canvas.encode('png');
		await writeFile(path.join(out, height === 600 ? 'x' : '', filename), data);
		console.log(filename, height, Math.round(data.length / 1024) + ' KiB');
	}
}
await copyFile(path.join(out, 'home.png'), path.join(root, 'static/og.png'));
