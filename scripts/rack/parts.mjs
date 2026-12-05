// All dimensions are millimeters. The origin is on the front rail at the base of U1.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createCanvas } from '@napi-rs/canvas';

export function group(parent, id, x = 0, y = 0, z = 0) {
	const node = new THREE.Group();
	node.name = id ?? '';
	node.position.set(x, y, z);
	parent.add(node);
	return node;
}

export function mat(color, metalness = 0.15, roughness = 0.45, extra = {}) {
	return new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
}

function mesh(parent, material, geometry, x, y, z) {
	const node = new THREE.Mesh(geometry, material.isMaterial ? material : mat(material));
	node.position.set(x, y, z);
	parent.add(node);
	return node;
}

export function box(parent, material, x, y, z, width, height, depth, bevel = 0) {
	const geometry = bevel
		? new RoundedBoxGeometry(width, height, depth, bevel > 3 ? 2 : 1, bevel)
		: new THREE.BoxGeometry(width, height, depth);
	return mesh(parent, material, geometry, x, y, z);
}

export function cyl(parent, material, x, y, z, radius, length, axis = 'z', segments = 16) {
	const geometry = new THREE.CylinderGeometry(radius, radius, length, segments);
	if (axis === 'z') geometry.rotateX(Math.PI / 2);
	if (axis === 'x') geometry.rotateZ(-Math.PI / 2);
	return mesh(parent, material, geometry, x, y, z);
}

export function wire(parent, material, radius, points, segments = 40, sides = 8) {
	const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
	return mesh(parent, material, new THREE.TubeGeometry(path, segments, radius, sides), 0, 0, 0);
}

export function texture(width, height, draw) {
	const canvas = createCanvas(width, height);
	draw(canvas.getContext('2d'), width, height);
	const map = new THREE.CanvasTexture(canvas);
	map.colorSpace = THREE.SRGBColorSpace;
	return map;
}

export function plane(parent, material, x, y, z, width, height) {
	return mesh(parent, material, new THREE.PlaneGeometry(width, height), x, y, z);
}

const lettering = new Map();
export function label(parent, text, color, x, y, z, width, height, weight = 'normal') {
	const key = [text, color, width, height, weight].join('/');
	if (!lettering.has(key)) {
		const h = Math.max(32, Math.min(128, Math.ceil(height * 10)));
		const w = Math.max(24, Math.min(1024, Math.ceil((h * width) / height)));
		const map = texture(w, h, (ctx) => {
			ctx.font = weight + ' 96px Arial, sans-serif';
			const m = ctx.measureText(String(text));
			ctx.fillStyle = color;
			ctx.scale(
				(w - 2) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight || m.width),
				(h - 2) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 96)
			);
			ctx.fillText(String(text), m.actualBoundingBoxLeft + 0.5, m.actualBoundingBoxAscent);
		});
		lettering.set(key, mat('#ffffff', 0, 0.6, { map, alphaTest: 0.35 }));
	}
	return plane(parent, lettering.get(key), x, y, z, width, height);
}
