// All dimensions are in mm. Each machine's local origin is its lower front center.
import * as THREE from 'three';
import { box, cyl, group, label, mat, plane, texture, wire } from './parts.mjs';

const black = mat('#0c0e11', 0.09, 0.65);
const rubber = mat('#202124', 0.05, 0.65);
const aluminum = mat('#d4d3d4', 0.53, 0.33);
const steel = mat('#9ea1a6', 0.72, 0.3);
const gold = mat('#d6b98a', 0.62, 0.32);
const bronze = mat('#b18156', 0.61, 0.33);
const whiteLamp = mat('#f3fdff', 0, 0.2, { emissive: '#efffff', emissiveIntensity: 2 });
const sparkX = [-182, -127, -72, -17];
const deck = 285;
const stackX = 111;
const tau = 2 * Math.PI;

// A milled rectangular case has broad plan-view corners and a much smaller
// fillet at the lid. Separate radii keep the Mac's sidewall straight.
function slab(parent, material, x, y, z, width, height, depth, radius, edge = 0.35, steps = 5) {
	const positions = [],
		normals = [],
		indices = [];
	const ring = 4 * (steps + 1);
	const bevel = Math.min(edge, depth * 0.48, radius * 0.95);
	for (let layer = 0; layer < 6; layer++) {
		const sign = layer < 3 ? -1 : 1;
		const a = ((layer < 3 ? layer - 2 : layer - 3) * Math.PI) / 4;
		const r = radius - bevel * (1 - Math.cos(a));
		const axial = sign * (depth / 2 - bevel) + bevel * Math.sin(a);
		for (let k = 0; k < ring; k++) {
			const side = Math.floor(k / (steps + 1));
			const angle = ((side + (k % (steps + 1)) / steps) * Math.PI) / 2;
			const dx = Math.cos(angle),
				dy = Math.sin(angle);
			const cx = (side === 0 || side === 3 ? 1 : -1) * (width / 2 - radius);
			const cy = (side < 2 ? 1 : -1) * (height / 2 - radius);
			positions.push(cx + r * dx, cy + r * dy, axial);
			normals.push(dx * Math.cos(a), dy * Math.cos(a), Math.sin(a));
			const i = layer * ring + k,
				j = layer * ring + ((k + 1) % ring);
			if (layer < 5) indices.push(i, j, i + ring, i + ring, j, j + ring);
			if (k > 0 && k < ring - 1) {
				if (layer === 0) indices.push(0, j, i);
				if (layer === 5) indices.push(layer * ring, i, j);
			}
		}
	}
	const geom = new THREE.BufferGeometry();
	geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
	geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
	geom.setAttribute(
		'uv',
		new THREE.Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2)
	);
	geom.setIndex(indices);
	const mesh = new THREE.Mesh(geom, material);
	mesh.position.set(x, y, z);
	parent.add(mesh);
	return mesh;
}

function shell(p, finish, y, width, depth, height, radius, bevel) {
	slab(
		p,
		finish,
		0,
		y,
		-depth / 2,
		width,
		depth,
		height,
		radius,
		bevel,
		radius > 12 ? 12 : 5
	).rotation.x = -Math.PI / 2;
}

function print(w, h, draw) {
	return mat('#ffffff', 0.17, 0.48, { map: texture(w, h, draw), alphaTest: 0.35 });
}

function paint(ctx, color, x, y, w, h, r = 0) {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
	ctx.fill();
}

// Two overlapping layers of open cells approximate the sintered metal used
// on Spark intakes. A shared height field supplies both hue and normal detail.
function sparkFoam() {
	const size = 256,
		cells = 14;
	let seed = 1729;
	const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
	const points = Array.from({ length: cells * cells }, () => [random(), random()]);
	const wrap = (n, period) => (n + period * 4) % period;
	function ridge(x, y) {
		let first = 10,
			second = 10;
		for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) {
			for (let j = Math.floor(y) - 1; j <= Math.floor(y) + 1; j++) {
				const [u, v] = points[wrap(i, cells) + wrap(j, cells) * cells];
				const d = (x - i - u) ** 2 + (y - j - v) ** 2;
				if (d < first) {
					second = first;
					first = d;
				} else if (d < second) second = d;
			}
		}
		return Math.exp(-39 * (Math.sqrt(second) - Math.sqrt(first)) ** 2);
	}
	const height = new Float32Array(size * size);
	for (let y = 0; y < size; y++)
		for (let x = 0; x < size; x++) {
			const u = x / size,
				v = y / size;
			const a = cells * u + 0.09 * Math.sin(tau * (7 * u + 9 * v));
			const b = cells * v + 0.11 * Math.cos(tau * (11 * u - 5 * v));
			height[y * size + x] =
				Math.max(ridge(a, b), 0.56 * ridge(b + 3.7, -a + 7.4), 0.21 * ridge(2 * a, 2 * b)) +
				random() * 0.065;
		}
	function field(normal) {
		const tex = texture(size, size, (ctx) => {
			const image = ctx.createImageData(size, size);
			const at = (x, y) => height[wrap(x, size) + wrap(y, size) * size];
			for (let y = 0; y < size; y++)
				for (let x = 0; x < size; x++) {
					const dx = (at(x - 1, y) - at(x + 1, y)) * 2.8;
					const dy = (at(x, y + 1) - at(x, y - 1)) * 2.8;
					const inv = 1 / Math.hypot(dx, dy, 1);
					const h = Math.min(1, Math.pow(at(x, y), 1.65) * 1.09);
					const rgb = normal
						? [128 + 127 * dx * inv, 128 + 127 * dy * inv, 128 + 127 * inv]
						: [22 + 233 * h, 15 + 209 * h, 10 + 160 * h];
					image.data.set([...rgb, 255], 4 * (x + y * size));
				}
			ctx.putImageData(image, 0, 0);
		});
		tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
		tex.repeat.set(3, 9.4);
		if (normal) tex.colorSpace = THREE.NoColorSpace;
		return tex;
	}
	return mat('#ffffff', 0.48, 0.39, { map: field(false), normalMap: field(true) });
}

function nvidia() {
	return print(512, 128, (ctx) => {
		ctx.fillStyle = '#89c540';
		ctx.fillRect(58, 14, 90, 98);
		for (const [color, x] of [
			['#89c540', 0],
			['#30291d', 58]
		]) {
			ctx.save();
			ctx.beginPath();
			ctx.rect(x, 0, x ? 90 : 58, 128);
			ctx.clip();
			ctx.strokeStyle = color;
			ctx.lineWidth = 10;
			ctx.beginPath();
			ctx.moveTo(137, 43);
			ctx.bezierCurveTo(94, 13, 37, 26, 8, 55);
			ctx.bezierCurveTo(46, 122, 99, 105, 128, 80);
			ctx.moveTo(113, 61);
			ctx.bezierCurveTo(84, 34, 48, 43, 34, 57);
			ctx.bezierCurveTo(57, 90, 85, 91, 111, 60);
			ctx.moveTo(58, 69);
			ctx.quadraticCurveTo(68, 47, 84, 68);
			ctx.stroke();
			ctx.restore();
		}
		ctx.font = 'bold 93px Arial';
		ctx.fillStyle = '#f2ddba';
		ctx.fillText('NVIDIA', 160, 98, 350);
	});
}

function ethernet(p, x, y, z, vertical = false) {
	box(p, steel, x, y, z, vertical ? 13 : 16, vertical ? 16 : 13, 1.2);
	box(p, black, x, y, z + 0.7, vertical ? 11 : 14, vertical ? 14 : 11, 0.5);
	for (const sign of [-1, 1])
		box(p, sign < 0 ? '#e9bd34' : '#9add5b', x + sign * 5.5, y + 5.8, z + 1, 2, 1, 0.25);
}

function jack(p, x, y, z, r = 2.3) {
	cyl(p, steel, x, y, z, r + 0.5, 0.5);
	cyl(p, black, x, y, z + 0.3, r, 0.3);
}

function slots(p, x, y, z, count, spacing, vertical = false) {
	for (let i = 0; i < count; i++) {
		const px = x + (vertical ? 0 : i * spacing),
			py = y + (vertical ? i * spacing : 0);
		slab(p, black, px, py, z, vertical ? 9 : 3.2, vertical ? 3.2 : 9, 0.45, 1.5, 0.15, 2);
	}
}

function rear(p, depth) {
	const face = group(p, null, 0, 0, -depth);
	face.rotation.y = Math.PI;
	return face;
}

// Curved gold fingers sit inside the dark end recesses. The middle of each
// finger catches a narrow highlight, with the top lip left in deep shadow.
function inset() {
	const finish = print(256, 80, (ctx, w, h) => {
		const ramp = ctx.createLinearGradient(0, 0, 0, h);
		for (const [at, color] of [
			[0, '#17120d'],
			[0.32, '#231a12'],
			[0.49, '#836446'],
			[0.73, '#ffe4ac'],
			[0.94, '#ad8656'],
			[1, '#392c20']
		])
			ramp.addColorStop(at, color);
		paint(ctx, ramp, 0, 0, w, h, h / 2);
	});
	finish.metalness = 0.54;
	finish.roughness = 0.28;
	return finish;
}

function spark(root, x, foam, badge, pocket) {
	const p = group(root, 'spark', x, deck, -29);
	// Turned upright, the normally bottom-facing foot forms the black gap
	// between neighboring machines.
	box(p, gold, -2, 75, -75, 46.5, 150, 149.6, 1.1);
	const foot = slab(p, rubber, 21.9, 75, -75, 114, 114, 6.7, 19, 1.5);
	foot.rotation.y = Math.PI / 2;
	plane(p, foam, -2, 75, -0.08, 45.8, 144.8);
	for (const y of [19.7, 130.3]) {
		const top = y > 75;
		slab(p, top ? bronze : mat('#433120', 0.55, 0.34), -2, y, 0.32, 36, 25.2, 1.0, 5.8, 0.42);
		const slot = y + (top ? 6.4 : -6.4);
		slab(p, black, -2, slot, 0.84, 32.8, 9.7, 0.24, 4.7, 0.1, 3);
		plane(p, pocket, -2, slot - 0.15, 1.06, 32.3, 9.15);
	}
	plane(p, badge, -2, 24.4, 1.14, 28.7, 6.6);
	const back = rear(p, 150);
	plane(back, foam, 2, 75, -0.08, 45.8, 144.8);
	slab(back, gold, -8, 75, 0.3, 17, 129, 1.1, 4, 0.45);
	slots(back, -8, 104, 1, 4, 7.5, true);
	slab(back, steel, -8, 134, 1, 9, 3.5, 0.6, 1.7, 0.23, 2);
	box(back, black, -8, 87, 1, 6.4, 15, 0.6);
	ethernet(back, -8, 67, 1, true);
	for (const y of [44, 24]) box(back, black, -8, y, 1, 11, 19, 1);
}

function interconnect(root) {
	const p = group(root, 'dac');
	const pull = mat('#466982', 0.1, 0.55);
	for (const x of sparkX)
		for (const y of [329, 309]) {
			box(p, steel, x + 8, y, -190, 9.5, 17.4, 22, 0.6);
			box(p, rubber, x + 8, y, -204, 9.5, 15, 8, 0.7);
			cyl(p, rubber, x + 8, y, -213, 4.3, 11);
			wire(
				p,
				pull,
				0.95,
				[
					[x + 3, y + 6, -197],
					[x + 2, y + 6, -225],
					[x + 2, y, -230],
					[x + 2, y - 6, -225],
					[x + 3, y - 6, -197]
				],
				15,
				5
			);
		}
	// Two QSFP ports per machine, with one return cable spanning all four.
	for (const [i, j, ay, by, reach, lift] of [
		[0, 1, 329, 309, 338, 28],
		[1, 2, 329, 329, 368, 37],
		[2, 3, 309, 329, 348, 28],
		[0, 3, 309, 309, 415, 12]
	]) {
		const a = sparkX[i] + 8,
			b = sparkX[j] + 8;
		wire(
			p,
			rubber,
			3.15,
			[
				[a, ay, -216],
				[a, ay, -251],
				[a - 10, ay + lift / 2, 42 - reach],
				[a + 5, ay + lift, -reach],
				[b - 5, by + lift, -reach],
				[b + 10, by + lift / 2, 42 - reach],
				[b, by, -251],
				[b, by, -216]
			],
			54,
			9
		);
	}
}

function desktopSwitch(root) {
	const p = group(root, 'desktop-switch', -100, 435, -29);
	const finish = mat('#333538', 0.43, 0.4);
	box(p, finish, 0, 17.5, -65.5, 226, 35, 131, 1.2);
	box(p, black, 0, 17.1, -0.11, 224, 33, 0.28);
	box(p, finish, 0, 17.1, 0.1, 223.2, 32.4, 0.24);
	box(p, black, -87, 17, 0.3, 3.3, 6, 0.5);
	label(p, '▣', '#ebebeb', -87, 10, 0.6, 3, 3);
	cyl(p, '#ff2486', -67, 17, 0.4, 3.7, 0.35);
	label(p, '12V ⎓ 2.5A', '#e9e9e9', 69, 23, 0.5, 12, 1.7);
	box(p, black, 69, 14, 0.4, 10, 12, 0.6);
	cyl(p, rubber, 69, 14, 9.5, 4.1, 18);
	for (let i = 0; i < 4; i++) cyl(p, black, 69, 14, 20 + i * 2, 3.1, 1);
	wire(
		p,
		rubber,
		1.75,
		[
			[69, 14, 17],
			[69, 14, 27],
			[68, 10, 38],
			[65, -11, 43],
			[63, -37, 37],
			[66, -54, 30],
			[74, -60, 24],
			[87, -56, 18],
			[114, -34, 7],
			[121, -15, -52],
			[115, -4, -158],
			[8, -13, -210],
			[-107, 0, -231]
		],
		108
	);
	const back = rear(p, 131);
	for (let i = 0; i < 5; i++) ethernet(back, 40 - i * 20, 14, 0);
	const printwork = print(1536, 240, (ctx) => {
		ctx.fillStyle = '#ebebec';
		ctx.font = 'bold 44px Arial';
		ctx.fillText('tp-link', 24, 57);
		ctx.font = '20px Arial';
		ctx.fillText('TL-SX105', 24, 191);
		ctx.font = '15px Arial';
		ctx.fillText('5-Port 10G Multi-Gigabit Desktop Switch', 24, 213);
		ctx.fillText('Power', 349, 207);
		for (let i = 0; i < 5; i++) ctx.fillText(String(i + 1), 490 + i * 136, 206);
		for (const [i, rate] of ['10 Gbps', '5 Gbps', '2.5 Gbps', '1 Gbps'].entries()) {
			paint(ctx, i % 2 ? '#ecaf39' : '#88cb56', 1270, 80 + i * 21, 10, 10, 5);
			ctx.fillStyle = '#ebebec';
			ctx.fillText(rate, 1290, 90 + i * 21);
		}
	});
	plane(back, printwork, 0, 17.5, 0.16, 225.5, 35);
	box(back, mat('#6cdd47', 0, 0.35, { emissive: '#46b219' }), -60, 12, 0.3, 4, 2.1, 0.5);
	const vents = grille(32, 2, true);
	for (const sign of [-1, 1])
		plane(p, vents, sign * 113.1, 17, -65, 96, 23).rotation.y = (sign * Math.PI) / 2;
}

function grille(cols, rows, slit = false) {
	return print(768, 256, (ctx, w, h) => {
		if (!slit) paint(ctx, '#afb2b8', 0, 0, w, h);
		const dx = w / cols,
			dy = h / rows;
		for (let i = 0; i < cols; i++)
			for (let j = 0; j < rows; j++) {
				if (slit)
					paint(ctx, '#0c0e10', (i + 0.22) * dx, (j + 0.06) * dy, dx * 0.56, dy * 0.88, dx * 0.28);
				else {
					const x = (i + 0.5 + (j % 2) * 0.5) * dx,
						y = (j + 0.5) * dy;
					ctx.fillStyle = '#13161a';
					ctx.beginPath();
					for (let k = 0; k < 6; k++) {
						const a = (tau * k) / 6 + Math.PI / 6;
						ctx.lineTo(x + dx * 0.48 * Math.cos(a), y + dy * 0.55 * Math.sin(a));
					}
					ctx.fill();
				}
			}
	});
}

function usbA(p, x, y, z = 0, blue = true) {
	box(p, steel, x, y, z + 0.1, 14, 6.2, 0.5);
	box(p, black, x, y, z + 0.42, 13.2, 5.5, 0.35);
	box(p, blue ? '#20589a' : '#414449', x, y - 0.7, z + 0.68, 11.6, 1.9, 0.25);
}

function feet(p, finish = black) {
	for (const x of [-52, 52]) for (const z of [-12, -113]) cyl(p, finish, x, 1.65, z, 6, 3.3, 'y');
}

function powerGlyph(color) {
	const m = print(96, 96, (ctx) => {
		ctx.strokeStyle = '#fff';
		ctx.lineWidth = 12;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.arc(48, 53, 33, -Math.PI / 3, (4 * Math.PI) / 3);
		ctx.moveTo(48, 10);
		ctx.lineTo(48, 49);
		ctx.stroke();
	});
	m.emissive.set(color);
	m.emissiveIntensity = 3;
	return m;
}

function minisforum(root, index, vent, exhaust, power) {
	const p = group(root, 'minisforum', stackX, deck + index * 50.4, -37.5);
	feet(p, steel);
	shell(p, aluminum, 25.2, 130, 126.5, 43.8, 7, 0.8);
	shell(p, steel, 47.2, 129.8, 126.5, 0.35, 7, 0.12);
	shell(p, aluminum, 48.85, 130, 126.5, 3.1, 7, 0.4);
	for (const sign of [-1, 1])
		plane(p, vent, 65.12 * sign, 25.3, -63, 92, 32).rotation.y = (sign * Math.PI) / 2;
	// The brushed front recess is framed by a fine dark lip and a polished lower edge.
	box(p, steel, 0, 30, 0.14, 101, 0.55, 0.28);
	box(p, '#f7f8ff', 0, 13.8, 0.14, 101, 0.68, 0.28);
	for (const x of [-41, 41]) cyl(p, black, x, 23, 0.2, 0.8, 0.4);
	cyl(p, index ? '#a2ebdf' : '#ff6522', 53, 40, 0.3, 3.7, 0.5);
	box(p, steel, -31, 22, 0.2, 10.6, 10.6, 0.4);
	box(p, mat('#1d4aba', 0.12, 0.32, { emissive: '#003bff' }), -31, 22, 0.48, 9.7, 9.7, 0.25);
	plane(p, power, -31, 22, 0.7, 8.7, 8.7);
	for (const x of [-15, 3]) {
		usbA(p, x, 23);
		label(p, 'SS', '#4c5057', x, 17, 0.16, 3.1, 1.6);
	}
	jack(p, 31, 23, 0, 2.9);
	const back = rear(p, 126.5);
	plane(back, exhaust, 0, 36.5, 0.15, 109, 13);
	ethernet(back, 16, 18, 0);
	jack(back, -47, 18, 0, 3.5);
	slots(back, -29, 18, 0.2, 1, 0, true);
	for (const y of [14, 21]) box(back, black, -11, y, 0.18, 15, 5.3, 0.36);
	usbA(back, 40, 14, 0, false);
	usbA(back, 40, 22, 0, false);
}

function gmktec(root) {
	const p = group(root, 'gmktec', stackX, deck + 100.8, -35);
	const body = mat('#30323a', 0.47, 0.38);
	feet(p);
	shell(p, body, 29, 132, 125, 51.4, 5.1, 1.1);
	shell(p, black, 54.9, 132, 125, 0.8, 5.1, 0.28);
	shell(p, mat('#15161b', 0.25, 0.15), 56.6, 132, 125, 2.8, 5.1, 0.5);
	const vent = grille(23, 2, true);
	for (const sign of [-1, 1])
		plane(p, vent, 66.1 * sign, 29, -62.5, 91, 29).rotation.y = (sign * Math.PI) / 2;
	cyl(p, '#e6da7f', 55, 43, 0.24, 3.7, 0.45);
	box(p, black, -46, 27, 0.19, 14.5, 3.2, 0.38);
	slots(p, -27, 27, 0.24, 1, 0, true);
	usbA(p, -8, 27);
	usbA(p, 12, 27);
	jack(p, 28, 27, 0);
	cyl(p, steel, 43, 27, 0.32, 6.7, 0.6);
	cyl(p, mat('#47cba2', 0.15, 0.3, { emissive: '#28bb87' }), 43, 27, 0.77, 5.8, 0.45);
	plane(p, powerGlyph('#aefff0'), 43, 27, 1.13, 8, 8);
	for (const [x, text] of [
		[-46, 'OCuLink'],
		[-27, 'USB4'],
		[-8, 'SS'],
		[12, 'SS']
	])
		label(p, text, '#b4b7bd', x, 20, 0.2, text.length + 2, 1.6);
	const back = rear(p, 125);
	plane(back, grille(36, 1, true), 0, 40, 0.18, 110, 14);
	jack(back, -50, 19.2, 0, 3.6);
	slots(back, -35, 19.2, 0.2, 1, 0, true);
	for (const x of [-9, 10]) ethernet(back, x, 19.2, 0);
	for (const y of [15.2, 23.2]) {
		box(back, black, 28, y, 0.18, 15, 5.4, 0.36);
		usbA(back, 48, y, 0, false);
	}
}

function apple() {
	return print(192, 224, (ctx) => {
		ctx.fillStyle = '#141518';
		ctx.beginPath();
		ctx.moveTo(97, 55);
		ctx.bezierCurveTo(96, 31, 118, 5, 142, 3);
		ctx.bezierCurveTo(142, 29, 121, 53, 97, 55);
		ctx.moveTo(171, 86);
		ctx.bezierCurveTo(146, 48, 116, 59, 97, 67);
		ctx.bezierCurveTo(79, 73, 65, 51, 37, 67);
		ctx.bezierCurveTo(-18, 97, 17, 183, 42, 210);
		ctx.bezierCurveTo(63, 235, 76, 210, 99, 210);
		ctx.bezierCurveTo(125, 210, 132, 233, 152, 211);
		ctx.bezierCurveTo(165, 197, 174, 182, 180, 165);
		ctx.bezierCurveTo(144, 151, 140, 107, 171, 86);
		ctx.fill();
	});
}

function mac(root) {
	const p = group(root, 'mac', stackX, deck + 158.8, -38);
	cyl(p, rubber, 0, 3.6, -63.5, 49, 7.2, 'y', 48);
	shell(p, aluminum, 28, 127, 127, 44, 22.8, 0.9);
	plane(p, apple(), 0, 50.14, -63.5, 31, 33).rotation.x = -Math.PI / 2;
	slots(p, -25, 22, 0.18, 2, 14.8);
	cyl(p, whiteLamp, 24, 22, 0.16, 0.9, 0.3);
	jack(p, 36, 22, 0, 2);
	cyl(p, '#173795', 40, 38, 0.24, 3.7, 0.48);
	const back = rear(p, 127);
	slab(back, black, -40, 21.2, 0.18, 14.4, 8.3, 0.45, 4, 0.18, 3);
	ethernet(back, -21, 21.2, 0);
	box(back, black, -1, 21.2, 0.18, 15, 6.1, 0.36);
	slots(back, 16, 21.2, 0.18, 3, 13);
}

export default function build(root) {
	const foam = sparkFoam(),
		badge = nvidia(),
		pocket = inset();
	for (const x of sparkX) spark(root, x, foam, badge, pocket);
	interconnect(root);
	desktopSwitch(root);
	const vent = grille(38, 15),
		exhaust = grille(36, 1, true),
		power = powerGlyph('#76deff');
	for (const i of [0, 1]) minisforum(root, i, vent, exhaust, power);
	gmktec(root);
	mac(root);
}
