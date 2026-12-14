// Offline only. All renderable parts become individually pickable glTF nodes.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import * as THREE from 'three';
import { Document, NodeIO, VertexLayout } from '@gltf-transform/core';
import { EXTTextureWebP, KHRMeshQuantization } from '@gltf-transform/extensions';
import { dedup, quantize, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import frame from './frame.mjs';
import network from './network.mjs';
import compute from './compute.mjs';
import roof from './roof.mjs';
import wiring from './wiring.mjs';

const root = new THREE.Group();
for (const build of [frame, network, compute, roof, wiring]) build(root);
root.updateMatrixWorld();

// Register WebP before dedup() checks image dimensions. Separate streams keep
// Three from uploading a copy of the mixed buffer for each component type.
const io = new NodeIO()
	.registerExtensions([KHRMeshQuantization, EXTTextureWebP])
	.setVertexLayout(VertexLayout.SEPARATE);
const doc = new Document();
const scene = doc.createScene();
const buffer = doc.createBuffer();
doc.createExtension(EXTTextureWebP).setRequired(true);
const textures = new Map();
function image(map) {
	if (!textures.has(map.image)) {
		// Repeated grilles and other flat artwork often compress better losslessly.
		const lossless = map.image.toBuffer('image/webp', 100);
		const lossy = map.image.toBuffer('image/webp', 88);
		const bytes = lossless.length <= lossy.length ? lossless : lossy;
		textures.set(map.image, doc.createTexture().setImage(bytes).setMimeType('image/webp'));
	}
	return textures.get(map.image);
}

const materials = new Map();
function surface(m) {
	const base = m.map && image(m.map);
	const normal = m.normalMap && image(m.normalMap);
	const glow = m.emissiveMap && image(m.emissiveMap);
	const emission = m.emissive.toArray().map((c) => Math.min(1, c * m.emissiveIntensity));
	// Batch different paint colors with the same finish using vertex colors.
	const key = [
		m.metalness,
		m.roughness,
		m.alphaTest,
		m.side,
		...emission,
		m.map?.image && texturesIndex(base),
		normal && texturesIndex(normal),
		glow && texturesIndex(glow)
	].join('/');
	if (!materials.has(key)) {
		const material = doc
			.createMaterial()
			.setMetallicFactor(m.metalness)
			.setRoughnessFactor(m.roughness)
			.setDoubleSided(m.side === THREE.DoubleSide)
			.setEmissiveFactor(emission);
		if (m.alphaTest) material.setAlphaMode('MASK').setAlphaCutoff(m.alphaTest);
		if (base) material.setBaseColorTexture(base);
		if (normal) material.setNormalTexture(normal).setNormalScale(m.normalScale.x);
		if (glow) material.setEmissiveTexture(glow);
		materials.set(key, material);
	}
	return materials.get(key);
}
function texturesIndex(t) {
	return doc.getRoot().listTextures().indexOf(t);
}

const batches = new Map();
function batchFor(owner, material) {
	if (!batches.has(owner)) batches.set(owner, new Map());
	const parts = batches.get(owner);
	if (!parts.has(material))
		parts.set(material, {
			points: [],
			normals: [],
			colors: [],
			uv: [],
			faces: [],
			vertices: new Map()
		});
	return parts.get(material);
}

// Split large panels to sample baked shadows across their interiors, including
// contact shadows on shelves. Splitting only long, broad triangles keeps small
// fittings and narrow bevels cheap.
function triangle(batch, a, b, c) {
	const lengths = [
		a.p.distanceToSquared(b.p),
		b.p.distanceToSquared(c.p),
		c.p.distanceToSquared(a.p)
	];
	const longest = Math.max(...lengths);
	if (longest > 28 ** 2 && new THREE.Triangle(a.p, b.p, c.p).getArea() > 54) {
		const i = lengths.indexOf(longest);
		const [u, v, w] = [
			[a, b, c],
			[b, c, a],
			[c, a, b]
		][i];
		const mid = {
			p: u.p.clone().lerp(v.p, 0.5),
			n: u.n.clone().lerp(v.n, 0.5).normalize(),
			uv: u.uv.clone().lerp(v.uv, 0.5),
			color: u.color
		};
		triangle(batch, u, mid, w);
		triangle(batch, mid, v, w);
		return;
	}
	for (const { p, n, uv, color } of [a, b, c]) {
		const key = [...p, ...n, ...uv, ...color].map(Math.fround).join(',');
		if (!batch.vertices.has(key)) {
			batch.vertices.set(key, batch.points.length / 3);
			batch.points.push(...p);
			batch.normals.push(...n);
			batch.uv.push(...uv);
			batch.colors.push(...color);
		}
		batch.faces.push(batch.vertices.get(key));
	}
}

const indicators = [];
root.traverse((mesh) => {
	if (!mesh.isMesh) return;
	let owner = mesh.parent;
	while (owner && !owner.name) owner = owner.parent;
	if (!owner) throw new Error('Mesh without a product');
	const m = mesh.material;
	const batch = batchFor(owner, surface(m));
	const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
	// Record front status lamps for small additive halos without a full-screen bloom pass.
	if (!m.map && Math.max(...m.emissive) > 0.35) {
		geometry.computeBoundingBox();
		const bounds = geometry.boundingBox;
		const size = bounds.getSize(new THREE.Vector3());
		const center = bounds.getCenter(new THREE.Vector3());
		if (size.x < 14 && size.y < 14 && center.z > -50) {
			indicators.push([
				center.x,
				center.y,
				bounds.max.z + 1,
				Math.max(size.x, size.y),
				m.emissive.getHex()
			]);
		}
	}
	const { position, normal, uv } = geometry.attributes;
	const map = m.map ?? m.normalMap ?? m.emissiveMap;
	map?.updateMatrix();
	const vertices = Array.from({ length: position.count }, (_, i) => {
		const tex = new THREE.Vector2();
		if (map && uv) {
			tex.fromBufferAttribute(uv, i).applyMatrix3(map.matrix);
			if (map.flipY) tex.y = 1 - tex.y;
		}
		return {
			p: new THREE.Vector3().fromBufferAttribute(position, i),
			n: new THREE.Vector3().fromBufferAttribute(normal, i).normalize(),
			uv: tex,
			color: m.color
		};
	});
	const index = geometry.index?.array;
	for (let i = 0; i < (index?.length ?? vertices.length); i += 3) {
		triangle(
			batch,
			vertices[index?.[i] ?? i],
			vertices[index?.[i + 1] ?? i + 1],
			vertices[index?.[i + 2] ?? i + 2]
		);
	}
});

function layoutOf(owner) {
	return (
		owner.userData.layout ??
		(owner.name === 'laptop' ? 'laptop' : ['hub', 'eero'].includes(owner.name) ? 'eero' : undefined)
	);
}
const all = [...batches].flatMap(([owner, parts]) =>
	[...parts.values()].map((batch) => ({ owner, batch }))
);
const vertexCount = all.reduce((sum, { batch }) => sum + batch.points.length / 3, 0);
const triangles = all.reduce((sum, { batch }) => sum + batch.faces.length / 3, 0);
console.log({
	vertexCount,
	triangles,
	parts: batches.size,
	draws: all.length,
	textures: textures.size
});

if (process.argv[2] === '--bake-input') {
	const dir = process.argv[3];
	mkdirSync(dir, { recursive: true });
	const positions = new Float32Array(vertexCount * 3);
	const normals = new Float32Array(vertexCount * 3);
	const indices = new Uint32Array(triangles * 3);
	const variants = new Uint8Array(vertexCount);
	let v = 0,
		i = 0;
	for (const { owner, batch } of all) {
		positions.set(batch.points, v * 3);
		normals.set(batch.normals, v * 3);
		indices.set(
			batch.faces.map((j) => j + v),
			i
		);
		const end = v + batch.points.length / 3;
		variants.fill(layoutOf(owner) === 'laptop' ? 2 : layoutOf(owner) === 'eero' ? 1 : 0, v, end);
		v = end;
		i += batch.faces.length;
	}
	writeFileSync(
		join(dir, 'surface.bin'),
		Buffer.concat(
			[new Uint32Array([v, i / 3]), positions, normals, indices, variants].map((a) =>
				Buffer.from(a.buffer)
			)
		)
	);
	copyFileSync(new URL('./occlusion.py', import.meta.url), join(dir, 'occlusion.py'));
	process.exit(0);
}

const ao = process.argv[2] ? readFileSync(process.argv[2]) : null;
if (ao && ao.length !== vertexCount) throw new Error('Rebake shadows after geometry changes');
let offset = 0;
function attribute(type, array) {
	return doc.createAccessor().setType(type).setArray(array).setBuffer(buffer);
}

// Reduce subdivisions after the bake. Constrain edge collapses to 0.05 mm,
// preserving borders, bevel normals and the shading on dark panels.
await MeshoptSimplifier.ready;
function simplify(indices, positions, normals, colors) {
	const attributes = new Float32Array(normals.length * 2);
	for (let i = 0; i < normals.length; i += 3) {
		for (let j = 0; j < 3; j++) {
			attributes[2 * i + j] = normals[i + j];
			attributes[2 * i + 3 + j] = Math.sqrt(colors[i + j]);
		}
	}
	const [faces] = MeshoptSimplifier.simplifyWithAttributes(
		indices,
		positions,
		3,
		attributes,
		6,
		[0.1, 0.1, 0.1, 1, 1, 1],
		null,
		0,
		0.00005,
		['LockBorder', 'ErrorAbsolute']
	);
	return faces;
}

for (const [owner, parts] of batches) {
	const mesh = doc.createMesh();
	for (const [material, batch] of parts) {
		const positions = Float32Array.from(batch.points, (x) => x / 1000);
		const indices = new Uint32Array(batch.faces);
		const colors = batch.colors.map((c, i) => c * (ao ? ao[offset + Math.floor(i / 3)] / 255 : 1));
		offset += batch.points.length / 3;
		const primitive = doc
			.createPrimitive()
			.setMaterial(material)
			.setAttribute('POSITION', attribute('VEC3', positions))
			.setAttribute('NORMAL', attribute('VEC3', new Float32Array(batch.normals)))
			.setAttribute('COLOR_0', attribute('VEC3', new Float32Array(colors)));
		if (
			material.getBaseColorTexture() ||
			material.getNormalTexture() ||
			material.getEmissiveTexture()
		) {
			primitive.setAttribute('TEXCOORD_0', attribute('VEC2', new Float32Array(batch.uv)));
			primitive.setIndices(attribute('SCALAR', indices));
		} else {
			const faces = simplify(indices, positions, batch.normals, colors);
			primitive.setIndices(attribute('SCALAR', faces));
		}
		mesh.addPrimitive(primitive);
	}
	scene.addChild(
		doc
			.createNode(owner.name)
			.setExtras({ part: owner.name, layout: layoutOf(owner) })
			.setMesh(mesh)
	);
}
scene.setExtras({ indicators });
await MeshoptEncoder.ready;
await doc.transform(
	dedup(),
	reorder({ encoder: MeshoptEncoder }),
	quantize({
		quantizePosition: 16,
		quantizeNormal: 8,
		quantizeColor: 12,
		quantizeTexcoord: 16,
		quantizationVolume: 'scene'
	})
);
const glb = await io.writeBinary(doc);
const compressed = gzipSync(glb, { level: 9 });
writeFileSync('static/home-server/rack.glb.gz', compressed);
console.log('Rack model', compressed.length, 'bytes');
