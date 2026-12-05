import { Mesh } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { box, cyl, group, label, mat, plane, texture, wire } from './parts.mjs';
import { patchLead, plug } from './network.mjs';

const shelf = 800.1;
const black = '#0a0b0d';
const graphite = mat('#252629', 0.32, 0.36);
const alloy = mat('#b6b8b7', 0.68, 0.31);
const light = mat('#d7efff', 0, 0.28, { emissive: '#aadfff' });

// Different corner radii in each axis preserve the slim edges of the machined
// parts and the much broader curves of the molded access point.
function shell(parent, material, x, y, z, size, radii, segments = 3) {
	const geometry = new RoundedBoxGeometry(
		size[0] / radii[0],
		size[1] / radii[1],
		size[2] / radii[2],
		segments,
		1
	);
	geometry.clearGroups();
	geometry.scale(...radii);
	const mesh = new Mesh(geometry, material);
	mesh.position.set(x, y, z);
	parent.add(mesh);
	return mesh;
}

function printed(width, height, paint, options = {}) {
	return mat('#ffffff', 0.08, 0.44, {
		map: texture(width, height, paint),
		alphaTest: 0.32,
		...options
	});
}

function oval(ctx, color, x, y, rx, ry = rx, angle = 0) {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
	ctx.fill();
}

function usb(parent, x, y, z, typeC = false) {
	const w = typeC ? 9 : 13;
	const h = typeC ? 3.4 : 5.8;
	const corner = typeC ? 1.7 : 0.45;
	box(parent, alloy, x, y, z, w + 0.6, h + 0.6, 0.6);
	shell(parent, mat(black), x, y, z + 0.33, [w, h, 0.45], [corner, corner, 0.16], 1);
	box(
		parent,
		typeC ? '#505155' : '#215b99',
		x,
		y + (typeC ? 0 : 0.85),
		z + 0.58,
		w - 2,
		typeC ? 0.65 : 1.65,
		0.24
	);
}

function ethernet(parent, x, y) {
	box(parent, alloy, x, y, 0, 16, 14, 0.8);
	box(parent, black, x, y, 0.48, 14, 11.3, 0.4);
	box(parent, black, x, y + 5.6, 0.5, 6.4, 1.9, 0.3);
	for (let pin = 0; pin < 8; pin++)
		box(parent, '#cdad61', x - 3.5 + pin, y - 4.9, 0.74, 0.42, 1.1, 0.08);
}

function eero(root) {
	const ap = group(root, 'eero', -135, shelf, -244.65);
	const porcelain = mat('#faf9f5', 0.02, 0.22);
	shell(ap, porcelain, 0, 91.2, 0, [146.6, 178.4, 78.7], [48, 25, 36], 6);
	shell(ap, mat('#bcbdb8'), 0, 1.6, 0, [104, 3.2, 45], [19, 1, 18], 2);
	box(ap, light, 0, 152, 39.44, 1.8, 6, 0.5, 0.2);
	cyl(ap, black, 4.8, 153, 39.55, 3.05, 0.2, 'z', 28);

	// The wordmark uses single, circular strokes, including the open shoulder of the r.
	const wordmark = printed(512, 150, (ctx) => {
		ctx.scale(4, 4);
		ctx.strokeStyle = '#676965';
		ctx.lineWidth = 2.3;
		ctx.lineCap = 'round';
		for (const x of [15, 47]) {
			ctx.beginPath();
			ctx.moveTo(x - 13, 18.5);
			ctx.lineTo(x + 13, 18.5);
			ctx.arc(x, 18.5, 13, 0, -Math.PI * 1.8, true);
			ctx.stroke();
		}
		ctx.beginPath();
		ctx.moveTo(69, 31.5);
		ctx.lineTo(69, 17);
		ctx.quadraticCurveTo(69, 5.5, 80, 5.5);
		ctx.lineTo(85, 5.5);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(104, 18.5, 13, 0, 2 * Math.PI);
		ctx.stroke();
	});
	plane(ap, wordmark, 1, 91, 39.48, 45, 13.2);

	const rear = group(ap, null, 0, 0, -39.35);
	rear.rotation.y = Math.PI;
	const vents = printed(384, 768, (ctx, w, h) => {
		ctx.fillStyle = '#777976';
		for (let y = 10; y < h; y += 15) {
			for (let x = 12; x < w; x += 15) oval(ctx, '#777976', x, y, 3.8);
		}
	});
	plane(rear, vents, 0, 98, 0.09, 48, 104);
	box(rear, '#d8d9d6', 0, 20, -1.2, 68, 24, 2.8, 1.1);
	ethernet(rear, -22, 20);
	ethernet(rear, 22, 20);
	usb(rear, 0, 20, 0.2, true);
}

function tux() {
	return printed(192, 256, (ctx) => {
		const yellow = '#edab2c';
		const dark = '#1b1e25';
		// White die-cut border, head, folded wings, belly and webbed feet.
		ctx.strokeStyle = '#fff7e5';
		ctx.lineWidth = 11;
		ctx.lineJoin = 'round';
		ctx.beginPath();
		ctx.moveTo(58, 92);
		ctx.bezierCurveTo(60, 56, 53, 8, 93, 8);
		ctx.bezierCurveTo(143, 8, 129, 66, 143, 96);
		ctx.bezierCurveTo(154, 118, 180, 150, 167, 193);
		ctx.lineTo(185, 213);
		ctx.lineTo(144, 240);
		ctx.lineTo(118, 234);
		ctx.lineTo(79, 234);
		ctx.lineTo(65, 246);
		ctx.lineTo(9, 223);
		ctx.lineTo(20, 192);
		ctx.bezierCurveTo(13, 146, 43, 121, 58, 92);
		ctx.stroke();
		ctx.fillStyle = dark;
		ctx.fill();
		oval(ctx, '#f2f2ea', 96, 162, 49, 65);
		oval(ctx, '#f7f8ef', 94, 113, 28, 40);
		for (const s of [-1, 1]) {
			oval(ctx, '#fafaf7', 94 + 13 * s, 59, 10, 16);
			oval(ctx, dark, 94 + 10 * s, 63, 4.5, 7);
			oval(ctx, dark, 97 + 59 * s, 148, 12, 39, -s * 0.37);
			oval(ctx, yellow, 96 + 49 * s, 212, 23, 32, s * 0.68);
			oval(ctx, yellow, 96 + 61 * s, 218, 24, 12, -s * 0.4);
		}
		oval(ctx, yellow, 94, 81, 27, 13);
		oval(ctx, yellow, 94, 76, 18, 13);
		ctx.strokeStyle = '#995321';
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.moveTo(71, 80);
		ctx.quadraticCurveTo(94, 94, 117, 79);
		ctx.stroke();
	});
}

function frameworkTiles(pc) {
	// Read from the handle down. The white grille runs diagonally and
	// the bottom black tile and top center tile have horizontal louvers.
	const mosaic = ['THA', 'bob', 'bwb', 'wow', 'owo', 'wow', 'oHo'];
	const orange = mat('#ff540d', 0.03, 0.36, { emissive: '#421100' });
	const white = mat('#faf6ec', 0.06, 0.39);
	const tile = mat('#202125', 0.15, 0.42);
	for (let row = 0; row < mosaic.length; row++) {
		for (let col = 0; col < 3; col++) {
			const kind = mosaic[row][col];
			const x = (col - 1) * 29.6;
			const y = 207.9 - row * 29.6;
			const color = kind === 'o' ? orange : kind === 'w' ? white : tile;
			const backing = kind === 'o' ? '#b72e03' : kind === 'w' ? '#8b8880' : '#060709';
			box(pc, backing, x, y, -2, 29.25, 29.25, 2);
			if (kind === 'T' || kind === 'A') {
				box(pc, tile, x, y, -0.55, 29.2, 29.2, 1);
				if (kind === 'T') plane(pc, tux(), x, y, 0.1, 17.3, 23);
				else {
					cyl(pc, '#d4ee30', x, y + 8, 0.05, 3.6, 0.2, 'z', 28);
					label(pc, 'AMD', '#f2f2ec', x - 3, y - 2, 0.1, 15.3, 5.2, 'bold');
					const arrow = printed(64, 64, (ctx) => {
						ctx.fillStyle = '#fafaf8';
						ctx.beginPath();
						for (const [a, b] of [
							[0, 0],
							[64, 0],
							[64, 64],
							[45, 45],
							[45, 19],
							[19, 19]
						])
							ctx.lineTo(a, b);
						ctx.fill();
						ctx.beginPath();
						for (const [a, b] of [
							[0, 64],
							[0, 26],
							[19, 45],
							[38, 45],
							[57, 64]
						])
							ctx.lineTo(a, b);
						ctx.fill();
					});
					plane(pc, arrow, x + 8.3, y - 2, 0.1, 5.8, 5.8);
				}
				continue;
			}
			for (const sign of [-1, 1]) {
				box(pc, color, x + sign * 14.25, y, -0.46, 0.64, 29, 1.1);
				box(pc, color, x, y + sign * 14.25, -0.46, 29, 0.64, 1.1);
			}
			if (kind === 'w') {
				for (let k = -11; k <= 11; k++) {
					const d = k * 1.2;
					const length = Math.SQRT2 * (28.15 - 2 * Math.abs(d));
					box(pc, white, x + d, y - d, -0.46, length, 1.04, 1.1).rotation.z = Math.PI / 4;
				}
			} else {
				for (let k = -6; k <= 6; k++) {
					const offset = k * 2.15;
					if (kind === 'H') box(pc, color, x, y + offset, -0.46, 28, 1, 1.1);
					else box(pc, color, x + offset, y, -0.46, kind === 'o' ? 1.22 : 0.95, 28, 1.1);
				}
			}
		}
	}
}

function sidePanel(clear) {
	return printed(
		768,
		816,
		(ctx, w, h) => {
			// Smoked window on the left, powder-coated vent panel on the right.
			const surface = ctx.createLinearGradient(0, h, w, 0);
			surface.addColorStop(0, clear ? '#15171d' : '#27282a');
			surface.addColorStop(0.58, clear ? '#42464e' : '#2f3033');
			surface.addColorStop(1, clear ? '#656971' : '#36373a');
			ctx.fillStyle = surface;
			ctx.fillRect(0, 0, w, h);
			if (clear) {
				ctx.fillStyle = '#171a21';
				ctx.fillRect(10, 565, w - 20, 225);
				ctx.fillStyle = '#30333a';
				ctx.fillRect(38, 596, w - 76, 60);
				ctx.fillStyle = '#777b83';
				ctx.fillRect(40, 600, w - 80, 3);
				oval(ctx, '#343740', 346, 300, 235);
				oval(ctx, '#17191e', 346, 300, 220);
				for (let i = 0; i < 9; i++) {
					const a = (i * Math.PI * 2) / 9;
					oval(ctx, '#4e5259', 346 + 136 * Math.cos(a), 300 + 136 * Math.sin(a), 85, 36, a + 0.55);
				}
				oval(ctx, '#262932', 346, 300, 68);
			}
			for (let y = clear ? 65 : 17; y < 559; y += 12) {
				for (let x = clear ? 110 : 13; x < (clear ? 623 : w - 13); x += 12) {
					if (clear) {
						oval(ctx, '#a1a5aa', x, y, 4.6);
						oval(ctx, '#17191e', x, y - 1.2, 3.8);
					} else {
						ctx.fillStyle = '#08090c';
						ctx.fillRect(x, y, 9, 9);
						ctx.fillStyle = '#51535b';
						ctx.fillRect(x, y + 9, 9, 1);
					}
				}
			}
			for (let row = -4; row <= 4; row++) {
				const width = 2 * Math.sqrt(40 ** 2 - (row * 8) ** 2);
				ctx.fillStyle = clear ? '#7c8189' : '#101115';
				ctx.fillRect((clear ? w - 95 : 95) - width / 2, h - 76 + row * 8, width, 5);
			}
			ctx.strokeStyle = '#111215';
			ctx.lineWidth = 5;
			ctx.strokeRect(3, 3, w - 6, h - 6);
		},
		{ metalness: clear ? 0.4 : 0.22, roughness: clear ? 0.17 : 0.48 }
	);
}

function frameworkRear(pc) {
	const back = group(pc, null, 0, 0, -205.5);
	back.rotation.y = Math.PI;
	const grille = printed(320, 640, (ctx) => {
		for (let y = 0; y < 10; y++) {
			for (let x = 0; x < 5; x++) {
				if (x === 2 || (x < 2 && y > 4)) continue;
				ctx.fillStyle = '#151619';
				ctx.fillRect(64 * x, 64 * y, 55, 55);
				for (let j = 4; j <= 51; j += 7) {
					for (let i = 4; i <= 51; i += 7) oval(ctx, '#030405', 64 * x + i, 64 * y + j, 2.75);
				}
			}
		}
	});
	box(back, black, -20, 143, 0, 46, 155, 0.8);
	box(back, graphite, -20, 143, 0.43, 44, 153, 0.2);
	plane(back, grille, 3.5, 140, 0.64, 73, 158);
	for (const [x, y] of [
		[-36, 197],
		[-36, 126],
		[-20, 126]
	]) {
		box(back, alloy, x, y, 0.7, 6.9, 15.5, 0.6);
		box(back, black, x, y, 1.1, 5.7, 14.4, 0.35);
		box(back, '#68615e', x, y, 1.28, 1.1, 12.1, 0.3);
	}
	for (const y of [173, 154]) {
		const port = group(back, null, -36, y, 0.6);
		port.rotation.z = Math.PI / 2;
		usb(port, 0, 0, 0, true);
	}
	ethernet(back, -28, 100);
	for (const x of [-14, -5.5]) {
		const port = group(back, null, x, 100, 0.6);
		port.rotation.z = Math.PI / 2;
		usb(port, 0, 0, 0);
	}
	cyl(back, alloy, -36, 77, 3, 1.7);
	cyl(back, black, -36, 77, 2.1, 1.9);
	box(back, black, 0, 28, 0, 81, 36, 1.2);
	const exhaust = printed(320, 192, (ctx, w, h) => {
		ctx.fillStyle = '#42444a';
		ctx.fillRect(0, 0, w, h);
		for (let j = 0; j < 17; j++) {
			for (let i = 0; i < 24; i++) oval(ctx, '#08090b', i * 14 + (j % 2) * 7, j * 12, 5.5);
		}
	});
	plane(back, exhaust, -15, 28, 0.69, 50, 33);
	box(back, '#37393d', 20, 29, 0.9, 24, 30, 1.2, 0.5);
	box(back, black, 20, 29, 1.6, 19, 25, 0.7);
	for (const [x, y] of [
		[15, 29],
		[24, 23],
		[24, 35]
	])
		box(back, alloy, x, y, 2, 2, 4, 0.35);
	for (const x of [-42, 42]) {
		for (const y of [14, 222]) {
			cyl(back, graphite, x, y, 2.2, 1.8);
			box(back, black, x, y, 0.97, 2.7, 0.5, 0.22).rotation.z = 0.7;
		}
	}
}

function framework(root, layout) {
	const pc = group(root, 'framework', layout === 'laptop' ? 145 : 80, shelf, -135);
	pc.userData.layout = layout;
	for (const x of [-38, 38]) {
		for (const z of [-14, -191]) box(pc, black, x, 1.5, z, 11, 3, 13, 1);
	}
	box(pc, alloy, 0, 7.3, -102.75, 96.8, 8.6, 205.5, 0.7);
	box(pc, graphite, 0, 118.85, -104.3, 96.8, 214.5, 202.4, 0.75);
	for (const x of [-23, 23]) {
		box(pc, '#72757b', x, 7.1, 0, 31.5, 7.2, 0.4);
		box(pc, alloy, x, 7.1, 0.22, 31, 6.9, 0.32);
		usb(pc, x, 7.1, 0.45, true);
	}
	for (const sign of [-1, 1]) {
		plane(pc, sidePanel(sign < 0), sign * 48.48, 118.7, -103, 202.5, 212.7).rotation.y =
			(sign * Math.PI) / 2;
	}
	box(pc, black, 0, 118.7, -3.05, 94.7, 214, 0.25);
	box(pc, graphite, 0, 15.6, -1.55, 96.7, 7.9, 3);
	box(pc, graphite, 0, 224.4, -1.55, 96.7, 3.3, 3);
	for (const x of [-46.4, 46.4]) box(pc, graphite, x, 121.2, -1.55, 3.8, 203.2, 3);
	frameworkTiles(pc);
	label(pc, '⚙ Framework', '#4c4d50', -30, 15.8, 0.2, 22, 2.6);
	box(pc, black, 30, 15.8, 0, 18, 6.3, 0.5);
	for (let x = 23; x <= 36; x += 2) box(pc, graphite, x, 15.8, 0.35, 1.45, 5.8, 0.5);
	box(pc, light, 37.5, 15.8, 0.4, 1.4, 5.8, 0.36);
	frameworkRear(pc);

	const grip = mat('#222327', 0.42, 0.36);
	box(pc, '#191a1e', 0, 226.3, -103, 29, 0.6, 163);
	for (const z of [-39, -167]) {
		cyl(pc, graphite, 0, 227.2, z, 10, 2.4, 'y', 28);
		cyl(pc, grip, 0, 233, z, 6.7, 12, 'y', 24);
	}
	wire(
		pc,
		grip,
		5.4,
		[
			[0, 229, -39],
			[0, 248, -39],
			[0, 255.5, -42],
			[0, 258.5, -50],
			[0, 258.5, -80],
			[0, 258.5, -126],
			[0, 258.5, -156],
			[0, 255.5, -164],
			[0, 248, -167],
			[0, 229, -167]
		],
		48,
		16
	);
}

function hub(root) {
	const assembly = group(root, 'hub');
	const dock = group(assembly, null, -15, shelf + 7.5, -65);
	dock.rotation.y = -0.3;
	shell(dock, mat('#73777c', 0.62, 0.33), 0, 0, 0, [121, 15, 48], [1, 3, 5]);
	for (const sign of [-1, 1]) box(dock, graphite, 60.5 * sign, 0, 0, 1, 14, 45, 0.48);
	usb(dock, -4, 0, 24);
	usb(dock, 18, 0, 24);
	usb(dock, 41, 0, 24, true);
	box(dock, black, -35, 1.9, 24, 25, 2.7, 0.3);
	box(dock, black, -40, -2.6, 24, 14, 1.8, 0.3);
	const port = group(dock, null, -61, 0, 0);
	port.rotation.y = -Math.PI / 2;
	ethernet(port, 0, 0);
	plug(port, 0, 0, 0);
	cyl(dock, black, 63, 0, 0, 3.6, 6, 'x');
	wire(dock, graphite, 2.4, [
		[65, 0, 0],
		[82, -2, 0],
		[116, -5, -9],
		[133, -5, -33],
		[139, -4, -62]
	]);
	box(dock, graphite, 139, -4, -73, 12, 7, 23, 1.4);
	box(dock, alloy, 139, -4, -87, 8.4, 2.5, 7, 0.8);

	plug(assembly, -30, 727, 3);
	patchLead(assembly, [
		[-30, 727, 21],
		[-31, 727, 31],
		[-51, 733, 48],
		[-120, 760, 52],
		[-168, 786, 39],
		[-181, 807, 13],
		[-176, 829, -15],
		[-157, 838, -34],
		[-111, 819, -53],
		[-85, 808, -83],
		[-110, 803.6, -117],
		[-166, 803.6, -128],
		[-193, 803.6, -103],
		[-176, 803.6, -72],
		[-124, 803.6, -64],
		[-87, 810, -87],
		[-109, 810, -119],
		[-164, 810, -128],
		[-192, 810, -103],
		[-173, 811, -82],
		[-135, 810, -81],
		[-111, 808, -89],
		[-96, 807.6, -90],
		[-90, 807.6, -88.2]
	]);
}

function appleMark() {
	return printed(192, 224, (ctx) => {
		ctx.fillStyle = '#ffffff';
		ctx.beginPath();
		ctx.moveTo(96, 45);
		ctx.bezierCurveTo(95, 22, 112, 4, 137, 1);
		ctx.bezierCurveTo(137, 23, 119, 45, 96, 45);
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(173, 74);
		ctx.bezierCurveTo(146, 40, 115, 54, 96, 62);
		ctx.bezierCurveTo(82, 62, 66, 48, 47, 55);
		ctx.bezierCurveTo(-7, 73, 1, 146, 32, 192);
		ctx.bezierCurveTo(65, 245, 71, 207, 99, 207);
		ctx.bezierCurveTo(128, 207, 134, 239, 164, 193);
		ctx.quadraticCurveTo(176, 176, 182, 155);
		ctx.bezierCurveTo(143, 138, 139, 96, 173, 74);
		ctx.fill();
	});
}

function keyboard() {
	const rows = [
		['esc', '☀', '☀', '▤', '⌕', '◉', '☾', '◀', '▶', '▶▶', '◌', '−', '+', '●'],
		['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '−', '=', 'delete'],
		['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
		['caps lock', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'return'],
		['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'shift'],
		['fn', 'control', 'option', '⌘', '', '⌘', 'option', '◀', '▲', '▶']
	];
	return printed(1536, 632, (ctx, w, h) => {
		ctx.fillStyle = '#090a0d';
		ctx.fillRect(0, 0, w, h);
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		const units = {
			esc: 1.48,
			delete: 1.5,
			tab: 1.5,
			'caps lock': 1.8,
			return: 1.8,
			shift: 2.3,
			'⌘': 1.28,
			'': 5.5
		};
		for (const [row, keys] of rows.entries()) {
			const pitch = (w - 14) / keys.reduce((n, key) => n + (units[key] ?? 1), 0);
			const y = 6 + row * 103;
			let x = 7;
			for (const key of keys) {
				const width = (units[key] ?? 1) * pitch;
				ctx.beginPath();
				ctx.roundRect(x + 4, y + 4, width - 8, 95, 14);
				ctx.fillStyle = '#1d1e23';
				ctx.fill();
				ctx.lineWidth = 1.6;
				ctx.strokeStyle = '#44454c';
				ctx.stroke();
				ctx.fillStyle = '#e7edf9';
				ctx.font = (key.length > 1 ? '20px' : '32px') + ' Arial';
				ctx.fillText(key, x + width / 2, y + 51);
				x += width;
			}
		}
	});
}

function laptop(root) {
	const mac = group(root, 'laptop', -61.5, shelf, -122);
	const aluminum = mat('#414249', 0.72, 0.35);
	for (const x of [-135, 135]) {
		for (const z of [-89, 89]) cyl(mac, black, x, 0.95, z, 7, 1.9, 'y');
	}
	shell(mac, aluminum, 0, 7.3, 0, [312.6, 11.2, 221.2], [14, 4.4, 14]);
	shell(mac, mat('#16171b'), 0, 12.8, 0, [312.5, 0.5, 221], [14, 0.2, 14]);
	shell(mac, aluminum, 0, 13.04, 0, [312.3, 0.34, 220.9], [14, 0.12, 14]);
	shell(mac, mat('#23242a'), 0, 13.21, 59, [130, 0.2, 82], [5, 0.09, 5]);
	shell(mac, mat('#46464d', 0.59, 0.43), 0, 13.33, 59, [128.6, 0.2, 80.6], [4.4, 0.09, 4.4]);
	shell(mac, mat('#74767a', 0.55, 0.33), 0, 10.7, 110.18, [54, 4.3, 1.1], [6, 2, 0.4]);
	plane(mac, keyboard(), 0, 13.36, -43, 272, 112).rotation.x = -Math.PI / 2;
	const perforations = printed(56, 512, (ctx, w, h) => {
		for (let y = 3; y < h; y += 4) {
			for (let x = 3; x < w; x += 4) oval(ctx, '#08090a', x, y, 1.35);
		}
	});
	for (const sign of [-1, 1]) {
		plane(mac, perforations, sign * 145.5, 13.36, -43, 10, 105).rotation.x = -Math.PI / 2;
		const edge = group(mac, null, sign * 156.3, 7, 0);
		edge.rotation.y = (sign * Math.PI) / 2;
		usb(edge, sign * 62, 0, 0, true);
		if (sign < 0) {
			usb(edge, -43, 0, 0, true);
			box(edge, black, -85, 0, 0, 18, 4.5, 0.4);
			cyl(edge, black, -22, 0, 0, 1.9, 0.5);
		} else {
			box(edge, black, 84, 0, 0, 15, 5, 0.4);
			box(edge, black, 29, 0, 0, 26, 2.3, 0.4);
		}
	}
	cyl(mac, black, 0, 13, -106, 4, 268, 'x');
	const lid = group(mac, null, 0, 13, -106);
	lid.rotation.x = -0.13;
	shell(lid, aluminum, 0, 110, 0, [312.6, 221.2, 4.9], [13, 13, 2.2]);
	shell(lid, mat('#0a0c12', 0.28, 0.16), 0, 110, 2.2, [311, 219, 1.2], [12, 12, 0.4]);
	const screen = printed(
		640,
		420,
		(ctx, w, h) => {
			const reflection = ctx.createLinearGradient(10, 0, w, h);
			reflection.addColorStop(0, '#24354b');
			reflection.addColorStop(0.51, '#101829');
			reflection.addColorStop(0.52, '#0b1120');
			reflection.addColorStop(1, '#080e17');
			ctx.fillStyle = reflection;
			ctx.beginPath();
			ctx.roundRect(0, 0, w, h, 16);
			ctx.fill();
		},
		{ roughness: 0.2 }
	);
	plane(lid, screen, 0, 114.5, 2.9, 304, 204);
	box(lid, black, 0, 212, 3, 31, 10, 0.15);
	cyl(lid, '#1c2738', 0, 212, 3.1, 1.5, 0.16);
	const logo = appleMark();
	plane(
		lid,
		mat('#a7e2ff', 0, 0.32, { map: logo.map, alphaTest: 0.4, emissive: '#8dd4ff' }),
		0,
		113,
		3.1,
		17.8,
		20.8
	);
	plane(
		lid,
		mat('#0f1012', 0.53, 0.13, { map: logo.map, alphaTest: 0.4 }),
		0,
		110,
		-2.55,
		39,
		45.5
	).rotation.y = Math.PI;
	box(lid, '#36445c', 0, 36, 3.1, 48, 1.7, 0.3);
	box(lid, light, -15, 36, 3.28, 18, 1.7, 0.2);
}

export default function build(root) {
	framework(root, 'eero');
	framework(root, 'laptop');
	eero(root);
	hub(root);
	laptop(root);
}
