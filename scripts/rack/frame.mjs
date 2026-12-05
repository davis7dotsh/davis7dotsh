import { ExtrudeGeometry, LatheGeometry, Mesh, Path, Shape, Vector2 } from 'three';
import { box, cyl, group, label, mat, plane, texture } from './parts.mjs';

const U = 44.45;
const sides = [-1, 1];
const steel = mat('#272a2e', 0.58, 0.32);
const tray = mat('#202328', 0.52, 0.28);
const rubber = mat('#191a1c', 0.04, 0.78);
const shadow = mat('#08090a', 0.04, 0.9);
const silver = mat('#b8bbc0', 0.77, 0.29);
const plastic = mat('#323336', 0.07, 0.6);
const green = mat('#14db02', 0, 0.29, { emissive: '#1dff00' });
const blue = mat('#096fff', 0, 0.24, { emissive: '#006dff' });
const white = '#e6e5e0';

function ink(w, h, draw) {
	return mat('#ffffff', 0.12, 0.47, { map: texture(w, h, draw), alphaTest: 0.35 });
}

// Punched sheet metal. Keep the openings clear from every viewing angle.
function outline(path, x, y, w, h, radius = 0) {
	const l = x - w / 2,
		r = x + w / 2,
		b = y - h / 2,
		t = y + h / 2;
	const d = Math.min(radius, w / 2, h / 2);
	path.moveTo(l + d, b);
	path.lineTo(r - d, b);
	path.quadraticCurveTo(r, b, r, b + d);
	path.lineTo(r, t - d);
	path.quadraticCurveTo(r, t, r - d, t);
	path.lineTo(l + d, t);
	path.quadraticCurveTo(l, t, l, t - d);
	path.lineTo(l, b + d);
	path.quadraticCurveTo(l, b, l + d, b);
	return path;
}

function sheet(parent, finish, x, y, z, w, h, depth, radius, cuts = [], bevel = 0) {
	const shape = outline(new Shape(), 0, 0, w - bevel * 2, h - bevel * 2, radius);
	for (const cut of cuts) shape.holes.push(outline(new Path(), ...cut));
	const geo = new ExtrudeGeometry(shape, {
		depth: depth - bevel * 2,
		curveSegments: 2,
		bevelEnabled: bevel > 0,
		bevelThickness: bevel,
		bevelSize: bevel,
		bevelSegments: 1
	});
	geo.translate(0, 0, bevel - depth / 2);
	const mesh = new Mesh(geo, finish);
	mesh.position.set(x, y, z);
	parent.add(mesh);
	return mesh;
}

const head = new LatheGeometry(
	[
		[0, 0],
		[6.8, 0],
		[6.8, 0.8],
		[6, 0.95],
		[5.8, 2.8],
		[4.9, 4],
		[3.6, 4.55],
		[0, 4.55]
	].map(([x, y]) => new Vector2(x, y)),
	12
);

function screw(parent, x, y, z, bright = false) {
	const cap = new Mesh(head, bright ? silver : steel);
	cap.position.set(x, y, z);
	cap.rotation.x = Math.PI / 2;
	parent.add(cap);
	for (const angle of [0, Math.PI / 2]) {
		box(parent, shadow, x, y, z + 4.58, 5.3, 1.15, 0.15).rotation.z = angle + 0.017 * y;
	}
}

function uprights(rack) {
	const holes = [],
		slots = [];
	for (let i = 0; i < 20; i++) {
		for (const offset of [6.35, 22.225, 38.1]) {
			const y = i * U + offset - 442;
			holes.push([0, y, 5.7, 5.7, 2.85]);
			slots.push([0, y, 4, 9]);
		}
	}
	const scale = ink(80, 3556, (ctx, w, h) => {
		ctx.fillStyle = '#d2d3cf';
		ctx.font = '19px Arial';
		ctx.textAlign = 'center';
		for (let i = 0; i < 20; i++) {
			const y = h - i * U * 4;
			ctx.fillRect(w / 2 - 13, y - 1, 26, 2);
			ctx.fillText(String(i + 1).padStart(2, '0'), w / 2, y - 114);
		}
	});
	for (const rear of [false, true]) {
		const end = group(rack, null, 0, 0, rear ? -514 : 0);
		if (rear) end.rotation.y = Math.PI;
		for (const side of sides) {
			const x = side * 232.5;
			// The rack ears sit flush with z=0, in front of the threaded rail.
			const face = rear ? 0 : -3.3;
			sheet(
				end,
				steel,
				side * 241,
				442,
				face - 1.2,
				36,
				904,
				2.4,
				1,
				holes.map(([, y, ...size]) => [-side * 8.5, y, ...size])
			);
			plane(end, scale, x, 444.5, face + 0.1, 20, 889);
			sheet(end, steel, side * 258, 442, -15, 30, 904, 2, 1, slots).rotation.y = Math.PI / 2;
			box(end, steel, side * 255, 442, -30, 8, 904, 1.6);
			cyl(end, rubber, side * 239, -34, -21, 19, 12, 'y', 28);
			cyl(end, steel, side * 239, -26, -21, 16, 4, 'y', 24);
			cyl(end, silver, side * 239, -17, -21, 5, 15, 'y');
			box(end, steel, side * 239, -10, -24, 38, 3, 46);
			if (rear) {
				for (const y of [22.225, 866.775]) screw(end, x, y, 0);
			} else {
				for (let i = 14; i < 18; i++) {
					for (const dy of [6.35, 38.1]) screw(end, x, i * U + dy, i === 14 ? 0.32 : 0.02);
				}
			}
		}
	}
}

function braces(rack) {
	const slots = [];
	for (const x of [-161, -54, 54, 161]) {
		for (const y of [-15, 15]) slots.push([x, y, 57, 9, 4.5]);
	}
	for (const x of [-108, 0, 108]) slots.push([x, 0, 9, 9]);
	for (const top of [false, true]) {
		const y = top ? 871 : 13;
		for (const side of sides) {
			box(rack, steel, side * 253, y, -257, 2.5, 45, 454, 0.8);
			const holes = [-197, -104, 104, 197].map((z) => [0, z, 6, 6, 3]);
			holes.push([-6, 0, 4, 13], [6, 0, 4, 13]);
			sheet(rack, steel, side * 239, y + (top ? 21 : -21), -257, 30, 454, 2, 1, holes).rotation.x =
				-Math.PI / 2;
			box(rack, steel, side * 242, y + (top ? -21 : 21), -257, 22, 2, 454);
		}
		sheet(rack, steel, 0, y + (top ? -9 : 9), -511, 479, 63, 2.8, 2, slots);
		box(rack, steel, 0, top ? 893 : -9, -501, 448, 2, 20);
	}
	box(rack, steel, 0, -5, -4, 448, 9, 5, 1);
}

function shelf(rack, y, depth, height, bottom) {
	const slots = [];
	for (let x = -190; x <= 190; x += 19) {
		for (const f of [0.128, 0.361]) slots.push([x, depth * (0.5 - f), 8, depth * 0.195, 4]);
	}
	sheet(rack, tray, 0, y - 1, -depth / 2, 444, depth, 2, 0, slots).rotation.x = -Math.PI / 2;
	box(rack, tray, 0, y - 3.5, -1, 443, 7, 2, 0.6);
	const lip = [-170, -85, 0, 85, 170].map((x) => [x, 0, 42, 5, 2.5]);
	sheet(rack, tray, 0, y + 6, -depth + 1, 443, 14, 2, 0, lip);
	for (const side of sides) {
		const flange = group(rack, null, side * 221, y, 0);
		flange.rotation.y = Math.PI / 2;
		const profile = new Shape();
		profile.moveTo(0, -2);
		profile.lineTo(depth, -2);
		profile.lineTo(depth, 14);
		profile.lineTo(0, height);
		profile.closePath();
		for (const z of [90, 180]) profile.holes.push(outline(new Path(), z, 7, 17, 2, 1));
		flange.add(
			new Mesh(
				new ExtrudeGeometry(profile, { depth: 1.6, bevelEnabled: false, curveSegments: 2 }),
				tray
			)
		);
		label(
			flange,
			'ECHOGEAR',
			'#e88235',
			49,
			height * 0.46,
			side === 1 ? -0.12 : 1.72,
			38,
			6,
			'bold'
		).rotation.y = side === 1 ? Math.PI : 0;
		const earHeight = height > 60 ? 88 : 44;
		box(rack, tray, side * 231.5, bottom + earHeight / 2, -0.65, 21, earHeight, 5.3, 0.5);
		for (const dy of [6.35, earHeight - 6.35]) screw(rack, side * 232.5, bottom + dy, 2);
	}
}

function port(parent, x, y, z, w = 14, h = 7, usb = false) {
	box(parent, silver, x, y, z, w + 1.6, h + 1.6, 1);
	box(parent, shadow, x, y, z + 0.55, w, h, 0.3);
	if (usb) box(parent, '#185188', x, y + 0.9, z + 0.8, w - 1.5, 1.6, 0.35);
}

function diskStation(root) {
	const nas = group(root, 'nas', 0, 96, -30);
	const body = mat('#303134', 0.1, 0.51);
	const door = mat('#3a393a', 0.12, 0.48);
	for (const x of [-145, 145]) for (const z of [-35, -210]) cyl(nas, rubber, x, 3, z, 10, 6, 'y');
	box(nas, body, 0, 85.5, -133, 343, 161, 220, 6);
	box(nas, shadow, 0, 86, -23.5, 337, 153, 3, 1.4);
	// The fascia projects past the tray handles. A chamfer catches the shelf light.
	sheet(nas, body, 0, 89, -11.8, 343, 154, 23.6, 8, [[0, -1, 277, 128, 5]], 2.2);
	box(nas, shadow, 0, 88, -21, 280, 133, 4, 2);
	box(nas, body, 0, 10, -17, 336, 8, 19, 1);
	port(nas, 153, 10, -7, 12, 5, true);
	for (const side of sides)
		label(nas, 'Synology', '#08090b', side * 171.63, 88, -133, 145, 36, 'bold').rotation.y =
			(side * Math.PI) / 2;
	const legend = ink(1360, 72, (ctx) => {
		ctx.fillStyle = white;
		ctx.font = 'bold 23px Arial';
		ctx.fillText('Synology', 104, 43);
		ctx.font = '10px Arial';
		for (const [x, name] of [
			[-56, 'STATUS'],
			[-32, 'ALERT'],
			[37, 'LAN 1'],
			[62, 'LAN 2']
		])
			ctx.fillText(name, 680 + (x + 3) * 4, 40);
	});
	plane(nas, legend, 0, 158, 0.13, 340, 18);
	for (const x of [-56, -32, 37, 62])
		cyl(nas, x === -56 ? green : shadow, x, 158, 0.18, 1.55, 0.48);
	box(nas, shadow, 0, 158, 0, 22, 9, 1);
	box(nas, steel, 0, 158, 0.6, 18, 7, 1);
	cyl(nas, blue, 0, 158, 1.25, 2.4, 0.45);
	cyl(nas, steel, 0, 158, 1.53, 1.45, 0.15);
	box(nas, blue, 0, 159.55, 1.7, 0.9, 2.9, 0.16);
	cyl(nas, '#ffdc00', 23, 158, 0.22, 3.5, 0.4);
	label(nas, 'DS1825+', white, 136, 18, 0.14, 17, 3);
	const numbers = ink(1060, 24, (ctx) => {
		ctx.fillStyle = '#919193';
		ctx.font = '12px Arial';
		for (let i = 0; i < 8; i++) ctx.fillText(String(i + 1), 64 + i * 132.5, 16);
	});
	plane(nas, numbers, 0, 18, 0.12, 265, 6);
	for (let i = 0; i < 8; i++) {
		const x = (i - 3.5) * 33.125;
		// The lit trays double as the picking surface for the disks behind them.
		const bay = i < 3 ? group(root, 'drives', x, 96, -30) : group(nas, null, x, 0, 0);
		box(bay, rubber, 0, 88, -16, 32, 123, 9, 1.2);
		sheet(bay, door, 0, 88, -9, 30, 121, 10, 1.7, [], 1.8);
		cyl(bay, shadow, 0, 44, -3.99, 4.65, 0.4);
		cyl(bay, plastic, 0, 44, -3.75, 3.8, 0.3);
		cyl(bay, shadow, 0, 44, -3.54, 2.6, 0.2, 'z', 6);
		box(bay, plastic, 0, 42, -3.36, 0.95, 2.7, 0.2);
		box(bay, shadow, 0, 36, -3.95, 0.6, 2.4, 0.25);
		cyl(bay, i < 3 ? green : shadow, 0, 144, -3.95, 2.1, 0.45, 'z', 3);
	}
	nasBack(root, nas);
}

// The stamped fan guards sit over a separate blade layer, preserving parallax.
function fans(back) {
	const guard = ink(512, 512, (ctx, w) => {
		ctx.translate(w / 2, w / 2);
		ctx.strokeStyle = '#34363a';
		ctx.fillStyle = '#34363a';
		ctx.lineWidth = 12;
		for (const r of [77, 135, 189, 244]) {
			ctx.beginPath();
			ctx.arc(0, 0, r, 0, Math.PI * 2);
			ctx.stroke();
		}
		ctx.fillRect(-60, -60, 120, 120);
		for (let i = 0; i < 8; i++) {
			ctx.fillRect(-78, -5, 314, 10);
			ctx.rotate(Math.PI / 4);
		}
	});
	const blades = ink(384, 384, (ctx, w) => {
		ctx.translate(w / 2, w / 2);
		for (let i = 0; i < 7; i++) {
			const shade = ctx.createLinearGradient(0, 0, 170, 58);
			shade.addColorStop(0, '#0e1013');
			shade.addColorStop(0.8, '#27292c');
			shade.addColorStop(1, '#121318');
			ctx.fillStyle = shade;
			ctx.beginPath();
			ctx.moveTo(28, 20);
			ctx.bezierCurveTo(65, -107, 148, -120, 174, -62);
			ctx.quadraticCurveTo(194, -15, 177, 32);
			ctx.quadraticCurveTo(80, -16, 28, 20);
			ctx.fill();
			ctx.rotate((2 * Math.PI) / 7);
		}
	});
	for (const x of [-58, 63]) {
		cyl(back, shadow, x, 90, 1.15, 59, 1.1, 'z', 48);
		plane(back, blades, x, 90, 1.9, 116, 116);
		plane(back, guard, x, 90, 4, 122, 122);
		for (const dx of [-52, 52])
			for (const dy of [-52, 52]) cyl(back, steel, x + dx, 90 + dy, 1.35, 3.2, 1.5, 'z', 8);
	}
}

function nasBack(root, nas) {
	const back = group(nas, null, 0, 0, -243);
	back.rotation.y = Math.PI;
	box(back, steel, 3, 90, 0.3, 257, 125, 1, 0.4);
	fans(back);
	box(back, plastic, -146, 81, 0.9, 40, 32, 2, 0.6);
	box(back, shadow, -146, 81, 2, 32, 22, 0.6);
	for (const x of [-57, -22]) port(back, x, 18, 0.5, 14, 12);
	for (const x of [25, 55]) port(back, x, 16, 0.5, 12, 5, true);
	for (const x of [-107, 88]) port(back, x, 16, 0.5, 9, 3);
	const card = group(root, 'adapter', -150, 208, -273);
	card.rotation.y = Math.PI;
	box(card, silver, 0, -23, 1, 20, 100, 2);
	port(card, 0, 0, 2.2, 14, 12);
	cyl(card, green, -6, 7, 3, 0.8, 0.6);
	for (const y of [22, -68]) cyl(card, steel, 0, y, 2.4, 2.4, 1);
}

function upsBack(ups) {
	const rear = group(ups, null, 0, 0, -247);
	rear.rotation.y = Math.PI;
	for (const x of [62, 91, 120, 177]) {
		for (const y of [23, 65]) {
			const up = y > 44 ? 1 : -1;
			box(rear, '#e7e7e3', x, y, 1.1, 24, 28, 2.6, 0.8);
			for (const dx of [-6.35, 6.35]) box(rear, shadow, x + dx, y - 4 * up, 2.5, 2.4, 8, 0.45);
			cyl(rear, shadow, x, y + 6.2 * up, 2.52, 2.9, 0.45, 'z', 12);
		}
	}
	const fan = ink(320, 320, (ctx, w) => {
		ctx.translate(w / 2, w / 2);
		ctx.strokeStyle = '#393b40';
		ctx.lineWidth = 7;
		for (let r = 31; r < 165; r += 25) {
			ctx.beginPath();
			for (let i = 0; i <= 6; i++)
				ctx.lineTo(r * Math.cos((i * Math.PI) / 3), r * Math.sin((i * Math.PI) / 3));
			ctx.stroke();
		}
		for (let i = 0; i < 6; i++) {
			ctx.beginPath();
			ctx.moveTo(0, 0);
			ctx.lineTo(160, 0);
			ctx.stroke();
			ctx.rotate(Math.PI / 3);
		}
	});
	cyl(rear, shadow, -157, 44, 0.4, 40, 1, 'z', 6).rotation.z = Math.PI / 2;
	plane(rear, fan, -157, 44, 1.1, 80, 80);
	cyl(rear, steel, -100, 31, 1, 8, 3);
	cyl(rear, rubber, -100, 31, 3, 6, 4);
	cyl(rear, shadow, -100, 60, 1, 10, 3);
	cyl(rear, '#e12d41', -100, 60, 3, 4, 2);
	box(rear, plastic, -55, 60, 1, 55, 25, 2, 0.6);
	label(rear, 'Expansion Port', white, -55, 60, 2.16, 27, 3.5);
	for (const x of [-10, 10]) port(rear, x, 65, 0.6, 14, 12);
	port(rear, 18, 20, 0.6, 10, 10);
	port(rear, -6, 20, 0.6, 17, 8);
	const words = ink(1024, 180, (ctx) => {
		ctx.fillStyle = white;
		ctx.font = '13px Arial';
		ctx.textAlign = 'center';
		for (const [x, y, name] of [
			[-100, 44, 'CIRCUIT BREAKER'],
			[0, 76, 'NETWORK'],
			[-10, 53, 'IN'],
			[10, 53, 'OUT'],
			[-6, 29, 'SERIAL'],
			[18, 29, 'USB'],
			[147, 45, 'SURGE +'],
			[147, 40, 'BATTERY']
		])
			ctx.fillText(name, ((x + 117) * 1024) / 281, ((79 - y) * 180) / 50);
	});
	plane(rear, words, 23.5, 54, 0.18, 281, 50);
	for (const x of [-205, -106, 37, 205])
		for (const y of [13, 76]) cyl(rear, steel, x, y, 0.7, 3, 1.7, 'z', 10);
}

function battery(root) {
	const ups = group(root, 'ups');
	const fascia = mat('#36383e', 0.13, 0.42);
	box(ups, steel, 0, 44.45, -123.5, 432, 86, 247, 3);
	for (const side of sides) {
		box(ups, steel, side * 228, 44.45, -0.55, 27, 87, 5.5, 0.6);
		for (const y of [6.35, 82.55]) screw(ups, side * 232.5, y, 2.2, true);
	}
	// The front louvres are staggered. Their dark backing is recessed so the
	// upper rim stays lit while the opening falls into shadow at grazing angles.
	box(ups, shadow, 0, 44.45, 8.2, 431, 85, 16.4, 4);
	for (const [x, width, count] of [
		[-119, 193, 9],
		[29, 102, 4]
	]) {
		const vents = [];
		for (let i = 0; i < count; i++) {
			for (let j = 0; j < 8; j++)
				vents.push([
					(i - (count - 1) / 2) * 21,
					(j - 3.5) * 9.55 + (i % 2 ? 2 : -2),
					17.4,
					5.6,
					2.8
				]);
		}
		sheet(ups, fascia, x, 44.45, 18, width, 83, 4, 3, vents, 0.35);
	}
	box(ups, rubber, -150, 44, 20.35, 72, 14, 1.3, 0.4);
	label(ups, 'CyberPower', white, -150, 44, 21.2, 68, 12, 'bold');
	box(ups, fascia, 148, 44.45, 16.9, 135, 84, 6.2, 2);
	box(ups, shadow, 124, 44.45, 20, 77, 73, 1);
	box(ups, mat('#151719', 0.34, 0.12), 124, 44.45, 20.55, 71, 69, 0.6);
	label(ups, 'CP1500PFCRM2U', '#adaeb0', 136, 14, 21.02, 34, 2.7);
	box(ups, steel, 179, 44.45, 20.12, 24, 80, 0.6);
	cyl(ups, shadow, 179, 65, 20.8, 6.5, 1.3);
	cyl(ups, blue, 179, 65, 21.52, 4.9, 0.6);
	cyl(ups, plastic, 179, 65, 21.9, 3.5, 0.3);
	box(ups, blue, 179, 68, 22.1, 1.5, 5, 0.2);
	for (const [y, name] of [
		[49, 'DISPLAY'],
		[34, 'MUTE'],
		[19, 'SETUP']
	]) {
		box(ups, plastic, 179, y, 21, 10, 7, 1);
		label(ups, name, white, 179, y - 6, 20.6, 10, 2);
		if (y !== 19)
			cyl(ups, white, 179, y, 21.56, 2.25, 0.2, 'z', 3).rotation.z = y === 49 ? Math.PI : 0;
		else box(ups, white, 179, y, 21.56, 4, 1.7, 0.2);
	}
	for (const x of [-207, 206]) for (const y of [14, 75]) cyl(ups, shadow, x, y, 20.04, 4.4, 0.3);
	upsBack(ups);
}

export default function build(root) {
	const rack = group(root, 'rack');
	uprights(rack);
	braces(rack);
	shelf(rack, 96, 350, 37, 2 * U);
	shelf(rack, 285, 350, 26, 6 * U);
	// Recess the tray just behind the white rack ears.
	shelf(group(rack, null, 0, 0, -4), 800.1, 410, 88, 18 * U);
	diskStation(root);
	battery(root);
}
