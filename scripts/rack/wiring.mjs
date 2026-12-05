// The photos establish the front patch order. Runs behind the shelves are illustrative.
import { box, cyl, group, mat, wire } from './parts.mjs';

const green = mat('#00765d', 0.04, 0.52);
const black = mat('#14161b', 0.05, 0.52);
const white = mat('#e5e4df', 0, 0.6);

function plug(part, [x, y, z], width = 12, height = 9) {
	box(part, black, x, y, z - 8, width, height, 17, 1);
	cyl(part, black, x, y, z - 21, 3.8, 10);
	return [x, y, z - 25];
}

export default function build(root) {
	const links = [
		'gmktec',
		'desktop-switch',
		'mac',
		'adapter',
		'minisforum',
		'minisforum',
		'framework',
		'framework'
	];
	const ups = group(root, 'ups');
	const eero = group(root, 'eero');
	const endpoints = [
		[101, 405, -160],
		[-140, 449, -160],
		[132, 465, -165],
		[-150, 208, -274],
		[95, 353, -164],
		[95, 303, -164],
		[108, 900, -341],
		[173, 900, -341]
	];
	for (const [i, end] of endpoints.entries()) {
		const cables = group(root, links[i]);
		if (i >= 6) cables.userData.layout = i === 6 ? 'eero' : 'laptop';
		const x = -207 + Math.min(i, 6) * 18;
		const path = [
			[x, 641, -38],
			[x, 641, -110],
			[x - 5, 605, -156],
			[x - 21, 557 + i * 4, -188]
		];
		if (i === 3) path.push([-219, 490, -324], [-222, 278, -411], [-177, 188, -379]);
		else if (i >= 6)
			path.push([4, 564, -312], [150, 680, -443], [end[0], 847, -456], [end[0], 898, -404]);
		else
			path.push(
				[x + 16, 529 + i * 3, -285],
				[end[0] - 28, end[1] + 24, -319],
				[end[0], end[1], -235]
			);
		wire(cables, green, 2.85, [...path, plug(cables, end)]);
	}
	for (const [i, x] of [-182, -127, -72, -17].entries()) {
		const cables = group(root, 'spark');
		const a = plug(cables, [x + 8, 352, -179], 9, 12);
		const b = plug(cables, [-120 + 20 * i, 449, -160]);
		wire(cables, green, 2.7, [
			a,
			[a[0], 345, -250],
			[a[0] + 6, 347, -281 - i * 6],
			[b[0], 424, -268],
			[b[0], 449, -214],
			b
		]);
	}
	wire(eero, white, 2.6, [
		plug(eero, [-157, 820, -284]),
		[-157, 820, -352],
		[-118, 836, -452],
		[-64, 719, -455],
		[71, 726, -332],
		[145, 776, -108],
		[145, 776, -38]
	]);
	wire(group(root, 'onu'), white, 1.45, [
		[129, 776, -40],
		[129, 776, -148],
		[187, 752, -317],
		[217, 742, -453],
		[229, 783, -493],
		[229, 889, -531]
	]);
	// Power and service loops follow the back left upright, clear of the shelf lips.
	const power = [
		[-111, 689, -213],
		[-130, 733, -239],
		[-170, 777, -180],
		[-207, 435, -260],
		...[-182, -127, -72, -17].map((x) => [x + 8, 411, -179]),
		[158, 303, -164],
		[158, 353, -164],
		[161, 405, -160],
		[151, 465, -165],
		[125, 829, -341],
		[-135, 820, -284],
		[146, 177, -273],
		[60, 829, -341]
	];
	for (const [i, socket] of power.entries()) {
		const part = i === 13 ? eero : i === 12 || i === 15 ? group(root, 'framework') : ups;
		if (i === 12 || i === 15) part.userData.layout = i === 12 ? 'laptop' : 'eero';
		const start = i < 4 ? socket : plug(part, socket, i === 14 ? 22 : 10, i === 14 ? 15 : 7);
		const [x, y, z] = start;
		const rail = -220 + (i % 4) * 6;
		const depth = -461 - Math.floor(i / 4) * 7;
		const points = [start, [x, y, z - 32]];
		if (y > 800) points.push([x, 839, -436], [x - 47, 789, -466]);
		else points.push([x * 0.7, y + (y < 350 ? 18 : -16), -365]);
		points.push([rail + 32, y - 6, depth + 20], [rail, y - 40, depth]);
		if (y > 370) points.push([rail, 298, depth]);
		points.push([rail, 115 + i, depth]);
		if (i < 8) {
			const out = [[-62, -91, -120, -177][i % 4], i < 4 ? 23 : 65, -249];
			points.push([rail + 16, 75, depth + 23], [out[0], out[1], -346], plug(ups, out, 23, 20));
		} else points.push([rail, 60, depth], [rail, 37, -508]);
		wire(part, i === 13 ? white : black, i < 3 || i === 14 ? 3.4 : 2.45, points, 52);
	}
	for (const y of [135, 248, 395, 541, 678]) box(ups, '#26282b', -212, y, -469, 37, 10, 39, 3);
	wire(ups, black, 2.1, [
		plug(ups, [-25, 112, -273]),
		[-25, 112, -375],
		[-22, 71, -394],
		[-18, 20, -336],
		plug(ups, [-18, 20, -248])
	]);
	wire(ups, black, 4.5, [
		[100, 31, -250],
		[100, 31, -340],
		[75, 24, -459],
		[47, 28, -535]
	]);
}
