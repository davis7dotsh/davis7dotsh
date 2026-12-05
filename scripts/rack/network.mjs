import * as THREE from 'three';
import { box, cyl, group, mat, plane, texture, wire } from './parts.mjs';

const pitch = 44.45;
const row = (u) => (u - 0.5) * pitch;
const dark = '#25272b';
const voidColor = '#070a10';
const cream = '#faf8ee';
const white = '#f4f5f4';
const metal = mat('#c4c1b7', 0.75, 0.3);
const rubber = mat('#20252b', 0.06, 0.54);
const blue = mat('#0581ce', 0.04, 0.36);
const green = mat('#38ba17', 0, 0.3, { emissive: '#45ff10', emissiveIntensity: 2 });
const amber = mat('#d5770c', 0, 0.3, { emissive: '#ff8106', emissiveIntensity: 2 });
const patchX = (i) => -207 + 18 * i;
const tpX = (i) => -87 + 20.5 * i;
const netX = (i) => -30 + 16 * i;
const fireX = (i) => -21 + 21 * i;
const jackX = (i) => 145 + 16 * i;

// Draw silkscreens together in physical units. The texture's origin is the face center.
function print(width, height, draw, density = 6) {
	const map = texture(Math.ceil(width * density), Math.ceil(height * density), (c, w, h) => {
		c.translate(w / 2, h / 2);
		c.scale(w / width, h / height);
		const text = (value, x, y, size, color = white, align = 'left', weight = 400) => {
			c.fillStyle = color;
			c.font = `${weight} ${size}px Arial, sans-serif`;
			c.textBaseline = 'middle';
			c.textAlign = align;
			c.fillText(value, x, -y);
		};
		draw(c, text);
	});
	return mat('#ffffff', 0.16, 0.49, { map, alphaTest: 0.35 });
}

function disc(c, x, y, r, color) {
	c.fillStyle = color;
	c.beginPath();
	c.arc(x, y, r, 0, Math.PI * 2);
	c.fill();
}

// On the braided patch leads each band of blue thread reverses direction
// at the next row. Shade the individual filaments across each chevron.
function wovenSleeve() {
	const map = texture(384, 384, (c, w, h) => {
		const pixels = c.createImageData(w, h);
		for (let y = 0; y < h; y++) {
			const row = (y / h) * 12;
			const slope = Math.abs((row % 2) - 1);
			for (let x = 0; x < w; x++) {
				const crossing = ((9 * x) / w + 0.48 * slope) % 1;
				const blue = crossing < 0.44;
				const u = blue ? crossing / 0.44 : (crossing - 0.44) / 0.56;
				const filaments = 0.87 + 0.13 * Math.cos(8 * Math.PI * u);
				const arc = Math.sin(Math.PI * u) ** 0.3;
				const end = 0.74 + 0.26 * Math.sin(Math.PI * slope);
				const light = (0.25 + 0.75 * arc) * end * filaments;
				const rgb = blue ? [46 + 124 * arc ** 6, 166 + 72 * arc, 305] : [7, 27, 52];
				const i = (y * w + x) * 4;
				for (let j = 0; j < 3; j++) pixels.data[i + j] = rgb[j] * light;
				pixels.data[i + 3] = 255;
			}
		}
		c.putImageData(pixels, 0, 0);
	});
	map.wrapS = map.wrapT = THREE.RepeatWrapping;
	return mat('#ffffff', 0.08, 0.53, { map });
}

let braid;
export function patchLead(parent, points) {
	braid ??= wovenSleeve();
	const radius = 2.95;
	const cord = wire(parent, braid, radius, points, Math.max(32, points.length * 4), 10);
	const { uv } = cord.geometry.attributes;
	const wraps = cord.geometry.parameters.path.getLength() / (2 * Math.PI * radius);
	for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * wraps);
	return cord;
}

export function plug(parent, x, y, z) {
	box(parent, metal, x, y, z + 2, 11.7, 8, 5);
	box(parent, rubber, x, y, z + 10, 11.8, 9.2, 13, 1);
	for (let i = 0; i < 4; i++) {
		box(parent, '#363b42', x, y, z + 8.7 + 2.2 * i, 12.1, 9.7, 0.9);
	}
	box(parent, metal, x, y + 5.7, z + 4, 4, 0.75, 9).rotation.x = -0.24;
	for (const side of [-1, 1]) {
		box(parent, rubber, x + side * 3.85, y + 6.4, z + 7, 1.8, 2.2, 10).rotation.x = 0.36;
	}
	box(parent, rubber, x, y + 7.95, z + 2.7, 8.8, 1.7, 2.5);
	cyl(parent, rubber, x, y, z + 17.1, 3.8, 4, 'z', 10);
}

function networkPorts(parent, x, y, on) {
	box(parent, metal, x, y, 1.1, 15.7, 12.8, 1.5);
	box(parent, voidColor, x, y, 2, 12.9, 9.7, 0.5);
	box(parent, voidColor, x, y + 4.9, 2, 6.8, 2.6, 0.5);
	for (let i = 0; i < 2; i++)
		box(parent, i === 0 && on ? on : '#3b4234', x + (i ? 6.5 : -6.5), y + 4.8, 2.2, 1.6, 2, 0.8);
	if (!on)
		for (let i = 0; i < 8; i++)
			box(parent, '#ae8a46', x + (i - 3.5), y - 2.5, 2.35, 0.36, 3.4, 0.12);
}

function patchPanel(root) {
	const patch = group(root, 'patch', 0, row(15), 0);
	const inserts = group(root, 'couplers', 0, row(15), 0);
	// Gaps in the last nine slots go straight through the sheet metal.
	box(patch, dark, 0, 15.5, -1.2, 482.6, 12.8, 3);
	box(patch, dark, 0, -16.8, -1.2, 482.6, 10.2, 3);
	for (const s of [-1, 1]) {
		box(patch, dark, 228.4 * s, 0, -1.2, 25.8, 29, 3);
		box(patch, dark, 215 * s, -5, -46, 2, 26, 92);
	}
	box(patch, dark, 0, -10.5, -85, 432, 1.8, 20);
	box(patch, dark, 0, -13.5, -94, 432, 6, 1.5);
	const dots = ['#ffdf05', '#ff1675', '#2136ab', '#b4b991', '#adf8dd', '#ff6817', '#caeb22'];
	for (let i = 0; i < 24; i++) {
		const x = patchX(i);
		box(patch, dark, x - 8, -1, -1, 2.5, 22, 3.4);
		box(patch, '#343539', x, 6, -1, 16, 6, 3.4);
		box(patch, voidColor, x, 7, 0.9, 8, 1, 0.6);
		if (i < dots.length) cyl(patch, dots[i], x, 16.2, 1.21, 3.55, 0.4);
		if (i >= 15) continue;
		box(inserts, blue, x, -3.5, -17.5, 15.6, 17.7, 39);
		if (i >= 8) {
			for (let pin = 0; pin < 8; pin++)
				box(inserts, '#91713a', x + pin - 3.5, -0.6, 2.46, 0.3, 1.85, 0.1);
		}
		for (const z of [2.15, -37.1]) {
			box(inserts, voidColor, x, -3.4, z, 12.3, 8.4, 0.42);
			box(inserts, voidColor, x, -7.8, z, 6.6, 3.8, 0.42);
		}
	}
	const ink = print(482, 43, (c, text) => {
		for (let i = 0; i < 24; i++) {
			const x = patchX(i);
			c.fillStyle = white;
			c.beginPath();
			c.roundRect(x - 7.9, -19.5, 15.8, 6.3, 0.7);
			c.fill();
			text(String(i + 1), x, -17.2, 4.3, white, 'center');
		}
		text('CAT.6', 229, 0, 5.6, white, 'center');
		text('Cable Matters', -230, -3, 2.9, white, 'center', 700);
		for (const x of [-232, -228]) {
			disc(c, x, -2.9, 2.4, white);
			disc(c, x, -2.9, 1.45, dark);
			disc(c, x, -2.9, 0.85, white);
		}
	});
	plane(patch, ink, 0, 0, 0.62, 482, 43);
}

function grille(fans, color) {
	return print(150, 39, (c) => {
		c.fillStyle = color;
		c.fillRect(-75, -20, 150, 40);
		for (let y = -15; y <= 15; y += 3) {
			for (let x = -71; x <= 71; x += 3.4) {
				const dx = x + (y % 2 ? 1.7 : 0);
				if (!fans || [-49, 0, 49].some((cx) => Math.hypot(dx - cx, y) < 16)) {
					disc(c, dx, y, 1.18, voidColor);
				}
			}
		}
	});
}

function chassis(root, id, u, width, depth, color, powerX) {
	const body = group(root, id, 0, row(u), 0);
	box(body, mat(color, 0.42, 0.44), 0, 0, -depth / 2, width, 43, depth, 1.1);
	for (const s of [-1, 1]) {
		const span = (482.6 - width) / 2;
		box(
			body,
			id === 'netgear' ? dark : color,
			(s * (width + span)) / 2,
			0,
			-1.5,
			span - 0.45,
			43.5,
			3,
			0.55
		);
		box(body, dark, s * (width / 2 + 1), 0, -13, 1.8, 43, 26);
		for (const y of [-13, 13]) cyl(body, metal, s * (width / 2 + 2.3), y, -17, 2, 1.4, 'x', 8);
		plane(
			body,
			grille(s === -1 && id === 'netgear', color),
			s * (width / 2 + 0.12),
			0,
			-(depth + 28) / 2,
			depth - 34,
			39
		).rotation.y = (s * Math.PI) / 2;
	}
	box(body, voidColor, powerX, 0, -depth, 31, 23, 3);
	box(body, rubber, powerX, 0, -depth - 12, 23, 16, 23, 1.2);
	cyl(body, rubber, powerX, 0, -depth - 28, 5, 11);
	box(body, voidColor, width / 2 - 18, 2, -depth, 7, 3, 1);
	for (const x of [-width / 2 + 7, 0, width / 2 - 7])
		cyl(body, metal, x, 0, -depth, 1.6, 1.5, 'z', 8);
	return body;
}

function tpLink(root) {
	const body = chassis(root, 'tplink', 16, 294, 180, '#424449', -111);
	const ink = print(290, 42, (c, text) => {
		c.strokeStyle = '#26282a';
		c.lineWidth = 0.45;
		c.strokeRect(-140, -19, 280, 38);
		// The two offset pieces of the TP-Link mark.
		disc(c, -128, -11.8, 4.1, white);
		disc(c, -128, -11.8, 2, '#424449');
		c.clearRect(-133, -10.8, 4.4, 5);
		c.fillStyle = white;
		c.fillRect(-134, -10, 4.5, 2);
		c.fillRect(-131.5, -10, 2, 4.5);
		text('tp-link', -122, 10.5, 7.5, white, 'left', 600);
		text('TL-SX1008', 135, 13, 3.6, white, 'right');
		text('8-Port 10G Multi-Gigabit Desktop/Rackmount Switch', 135, 8.5, 2.15, white, 'right');
		text('Power', -110, -15, 2.35, white, 'center');
		for (let i = 0; i < 8; i++) text(String(i + 1), tpX(i), -16, 2.3, white, 'center');
		for (let i = 0; i < 2; i++) {
			const x = 81 + 29 * i;
			text(i ? 'Right LED' : 'Left LED', x, -6, 2, white, 'right');
			text(i ? '2.5G/1G/100M' : '10G/5G', x, -9, 1.9, white, 'right');
			c.fillStyle = white;
			c.fillRect(x + 1, 3, 0.3, 9);
			for (const [j, value] of (i
				? ['2.5Gbps', '1G/100Mbps', 'Activity']
				: ['10Gbps', '5Gbps', 'Activity']
			).entries()) {
				disc(c, x + 3, 4.6 + j * 2.7, 0.55, ['#68b453', '#ee9043', white][j]);
				text(value, x + 4.5, -4.6 - j * 2.7, 1.95);
			}
		}
	});
	plane(body, ink, 0, 0, 0.25, 290, 42);
	box(body, voidColor, -110, -8, 0.6, 6, 3.3, 0.8);
	box(body, green, -110, -8, 1.1, 4.3, 2, 0.7);
	for (let i = 0; i < 8; i++)
		networkPorts(body, tpX(i), -7, [green, green, amber, green, green, amber, green, green][i]);
}

function netgear(root) {
	const body = chassis(root, 'netgear', 17, 330, 206, '#a6a7aa', -130);
	const ink = print(328, 42, (c, text) => {
		c.fillStyle = '#262a39';
		c.beginPath();
		c.roundRect(-129, -15.8, 293, 37, [11, 0, 0, 0]);
		c.fill();
		text('N E T G E A R', -161, 16, 5.25, voidColor, 'left', 800);
		text('MS510TXUP', 163, 18, 3.4, voidColor, 'right', 700);
		for (const [i, t] of ['Power', 'Fan', 'PoE Max', 'Reset'].entries())
			text(t, -148, 5 - i * 5.5, 2.5, voidColor);
		for (let i = 0; i < 8; i++) text(String(i + 1), netX(i), 4.7, 2.3, white, 'center');
		text('SPD Mode', -38, 12, 2.25);
		text('Green=2.5G', -6, 12, 2.1, white, 'center');
		text('Yellow=1000M/100M', -6, 9.2, 2.1, white, 'center');
		text('Green=10G', 49, 12, 2.1, white, 'center');
		text('Yellow=5G/2.5G/1000M/100M', 49, 9.2, 2.1, white, 'center');
		c.strokeStyle = '#9ca4b5';
		c.lineWidth = 0.21;
		for (const x of [-38, 26]) c.strokeRect(x, -7, 63.6, 20.5);
		c.fillStyle = '#2b9fe3';
		c.fillRect(-38, 13.5, 128, 3.5);
		text('PoE 60 watts/port max.', 26, -15.2, 2.15, voidColor, 'center');
		text('Green=10G', 132, 12, 2.1, white, 'center');
		text('Yellow=1G', 132, 9.2, 2.1, white, 'center');
		text('9F', 123, 4, 2.4, white, 'center');
		text('10F', 141, 4, 2.4, white, 'center');
	});
	plane(body, ink, 0, 0, 0.16, 328, 42);
	for (let i = 0; i < 4; i++)
		box(body, i < 2 ? green : voidColor, -152, 5 - i * 5.5, 0.35, i < 3 ? 3.2 : 1.4, 1.8, 0.4);
	for (let i = 0; i < 8; i++)
		networkPorts(body, netX(i), -6.4, [null, amber, green, green, green, green, green, green][i]);
	for (const x of [123, 141]) {
		box(body, metal, x, -7, 0.8, 15.7, 10.1, 1.4);
		box(body, voidColor, x, -7, 1.6, 14, 8.8, 0.6);
		box(body, x === 141 ? green : dark, x, 0, 0.4, 2, 1.7, 0.5);
	}
	const top = print(120, 18, (_, text) =>
		text('N E T G E A R', 0, 0, 15, '#595b61', 'center', 700)
	);
	plane(body, top, 0, 21.62, -100, 120, 18).rotation.x = -Math.PI / 2;
}

function firewall(root) {
	const tray = group(root, 'mount', 0, row(18), 0);
	const body = group(root, 'firewalla', 0, row(18), 0);
	const inserts = group(root, 'couplers', 0, row(18), 0);
	box(tray, cream, -168.5, 0, -1.6, 145.3, 43.6, 3.2, 0.5);
	box(tray, cream, 0, -21, -83, 435, 1.4, 166);
	box(tray, cream, 181, 15, -1.6, 120.3, 13.5, 3.2);
	box(tray, cream, 181, -15, -1.6, 120.3, 13.5, 3.2);
	box(tray, cream, 228.9, 0, -1.6, 24.3, 17, 3.2);
	for (let i = 0; i < 7; i++) box(tray, cream, 121 + 16 * i, 0, -1.6, 1.9, 17, 3.2);
	plane(
		tray,
		print(82, 8, (_, text) => text('GF · OF · TV · BR', 0, 0, 3.9, dark, 'center', 600)),
		171,
		15,
		0.2,
		82,
		8
	);
	for (let i = 0; i < 5; i++) {
		box(inserts, blue, jackX(i), 0, -17.5, 14.6, 16.5, 39);
		for (const z of [2.14, -37.14]) box(inserts, voidColor, jackX(i), 0, z, 12.5, 9.6, 0.4);
	}
	box(tray, rubber, -170, 0, -84, 55, 34, 151, 2);
	cyl(tray, rubber, -170, 0, -169, 5, 22);
	wire(
		tray,
		rubber,
		2.4,
		[
			[-170, 0, -8],
			[-148, -10, -15],
			[-128, -12, -135],
			[-100, -11, -187],
			[-64, -9, -190],
			[-64, -8, -164]
		],
		24
	);
	box(body, cream, 12.5, 0, -82.5, 216.4, 42.6, 165, 1.2);
	for (const s of [-1, 1]) {
		plane(body, grille(false, '#e2af39'), 12.5 + 108.3 * s, 0, -83, 151, 37).rotation.y =
			(s * Math.PI) / 2;
	}
	const ink = print(216, 42, (c, text) => {
		c.strokeStyle = '#b8b7b5';
		c.lineWidth = 0.35;
		c.beginPath();
		c.roundRect(-103, -15.8, 206, 31.6, 2);
		c.stroke();
		c.strokeStyle = '#f6ac0f';
		c.lineWidth = 1.2;
		c.beginPath();
		c.roundRect(-101, -14, 202, 28, 1.8);
		c.stroke();
		c.fillStyle = '#f9b315';
		c.fillRect(-93, 2, 22, 5.6);
		text('Firewalla', -93, 4.4, 7.2, voidColor, 'left', 700);
		text('Gold PRO', -91, -4.8, 3.6, voidColor, 'left', 600);
		for (let i = 0; i < 4; i++) {
			const x = fireX(i) - 12.5;
			c.fillStyle = '#f8b22b';
			c.fillRect(x - 9, 9.2, 18, 3.9);
			text(i === 0 || i === 3 ? '10G' : '2.5G', x, -11.2, 2.4, voidColor, 'center');
			text(String(i + 1), x, 6, 2.1, voidColor, 'center');
		}
		text('USB', 50, -10.5, 2.15, voidColor, 'center');
		text('CONSOLE', 65, -10.5, 2.15, voidColor, 'center');
		text('HDMI', 77, -10.5, 2.15, voidColor, 'center');
		text('STATUS   REBOOT', 90, 1.8, 1.7, voidColor, 'center');
		text('RESET', 94, -10.5, 1.6, voidColor, 'center');
	});
	plane(body, ink, 12.5, 0, 0.15, 216, 42);
	cyl(body, voidColor, 0, 17.8, 0.4, 3.25, 0.6);
	for (let i = 0; i < 4; i++) networkPorts(body, fireX(i), -2, [green, green, amber, green][i]);
	for (const y of [-5, 3]) {
		box(body, voidColor, 62.5, y, 0.6, 14, 5.8, 1);
		box(body, blue, 62.5, y - 1, 1.3, 11, 1.3, 0.6);
	}
	box(body, '#e91e32', 62.5, 3, 5.7, 14.8, 6.7, 10.5, 0.65);
	box(body, voidColor, 77.5, -4, 0.6, 8.6, 3.2, 1);
	box(body, voidColor, 89.5, 0, 0.6, 5.6, 14.5, 1);
	for (const [x, y] of [
		[98, -1],
		[106, -1],
		[106, -6]
	])
		cyl(body, dark, x, y, 0.5, 0.75, 0.6, 'z', 8);
}

function fiber(root) {
	const transceiver = group(root, 'onu', 141, row(17) - 7, 0);
	box(transceiver, metal, 0, 0, 17, 13.9, 10, 32, 0.5);
	box(transceiver, metal, 0, -10, 17, 15, 11, 20);
	for (let i = 0; i < 6; i++) box(transceiver, metal, i * 2.7 - 6.75, -10.8, 30, 1.2, 13, 8);
	box(transceiver, '#18ae68', 0, 0, 38, 10, 8, 12, 0.45);
	cyl(transceiver, '#13ad63', 0, 0, 48, 3.5, 10);
	wire(
		transceiver,
		cream,
		1.75,
		[
			[0, 0, 52],
			[3, -1, 62],
			[11, -13, 65],
			[24, -40, 62],
			[36, -50, 55],
			[40, -42, 52],
			[31, -5, 41],
			[9, 36, 27],
			[-7, 48, 21],
			[-12, 50, 12],
			[-12, 50, 0],
			[-12, 50, -40]
		],
		54
	);
}

function jumpers(root) {
	const patch = (i) => [patchX(i), row(15) - 3.5, 2];
	const tp = (i) => [tpX(i), row(16) - 7, 2];
	const net = (i) => [netX(i), row(17) - 6.4, 2];
	const fire = (i) => [fireX(i), row(18) - 2, 2];
	const jack = (i) => [jackX(i), row(18), 2];
	function connect(start, path, end) {
		const leads = group(root, 'cables');
		for (const p of [start, end]) plug(leads, ...p);
		patchLead(leads, [[start[0], start[1], 20], ...path, [end[0], end[1], 20]]);
	}
	// Keep the seven long loops staggered in depth where the two runs cross.
	for (let i = 0; i < 7; i++) {
		const x = patchX(i),
			dx = tpX(i) - x;
		const y = [574, 570, 568, 570, 571, 574, 581][i];
		const z = 92 - i * 6;
		connect(
			patch(i),
			[
				[x + 2, 637, 31],
				[x + 12, 618, 45],
				[x + dx * 0.31, y + 14, z - 12],
				[x + dx * 0.55, y, z],
				[x + dx * 0.81, y + 9, z + 6],
				[x + dx, y + 40, z],
				[x + dx + 4, 656, 53],
				[x + dx, 680, 32]
			],
			tp(i)
		);
	}
	connect(
		patch(7),
		[
			[-77, 636, 30],
			[-38, 594, 37],
			[12, 582, 39],
			[45, 606, 47],
			[41, 648, 76],
			[13, 687, 64],
			[-10, 716, 47],
			[-14, 725, 31]
		],
		net(1)
	);
	connect(
		tp(7),
		[
			[58, 681, 30],
			[71, 673, 41],
			[80, 674, 34],
			[82, 693, 30],
			[82, 716, 29],
			[82, 725, 24]
		],
		net(7)
	);
	connect(
		fire(0),
		[
			[-18, 775, 30],
			[3, 757, 50],
			[36, 734, 56],
			[51, 727, 43],
			[50, 727, 31]
		],
		net(5)
	);
	connect(
		fire(2),
		[
			[23, 775, 33],
			[39, 750, 47],
			[58, 729, 46],
			[66, 727, 32]
		],
		net(6)
	);
	connect(
		fire(1),
		[
			[3, 775, 33],
			[22, 772, 44],
			[82, 774, 53],
			[139, 773, 43],
			[145, 777, 31]
		],
		jack(0)
	);
	connect(
		fire(3),
		[
			[43, 775, 31],
			[69, 769, 41],
			[131, 764, 40],
			[160, 769, 36],
			[161, 777, 30]
		],
		jack(1)
	);
	for (let i = 0; i < 3; i++) {
		const x = netX(i + 2),
			end = jackX(4 - i),
			z = 82 - 9 * i;
		connect(
			net(i + 2),
			[
				[x + 3, 726, 32],
				[x + 23, 719, z - 9],
				[x + 66, [710, 716, 728][i], z],
				[end - 49, [721, 738, 757][i], z + 5],
				[end - 9, [751, 757, 763][i], z - 9 - i * 3],
				[end, 776, 31]
			],
			jack(4 - i)
		);
	}
}

export default function build(root) {
	patchPanel(root);
	tpLink(root);
	netgear(root);
	firewall(root);
	fiber(root);
	jumpers(root);
}
