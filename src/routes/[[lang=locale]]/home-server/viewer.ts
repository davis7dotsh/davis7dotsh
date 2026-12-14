import * as THREE from 'three';
import { MeshBVH, acceleratedRaycast } from 'three-mesh-bvh';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { lighting } from './lighting';
import { products } from './inventory';

export type Selection = { id: string; x: number; y: number; pinned: boolean };
export type Viewer = Awaited<ReturnType<typeof createViewer>>;

function disposeMeshes(root: THREE.Object3D) {
	const textures = new Set<THREE.Texture>();
	root.traverse((node) => {
		if (!(node instanceof THREE.Mesh || node instanceof THREE.Sprite)) return;
		if (node instanceof THREE.Mesh) node.geometry.dispose();
		for (const material of [node.material].flat()) {
			for (const value of Object.values(material))
				if (value instanceof THREE.Texture) textures.add(value);
			material.dispose();
		}
	});
	for (const texture of textures) {
		if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap)
			texture.image.close();
		texture.dispose();
	}
}

export async function createViewer(
	canvas: HTMLCanvasElement,
	context: WebGL2RenderingContext,
	bytes: ArrayBuffer,
	signal: AbortSignal,
	select: (part: Selection | null) => void,
	approachingPreview: (event: PointerEvent) => boolean
) {
	const rack = (await new GLTFLoader().parseAsync(bytes, '')).scene;
	if (signal.aborted) {
		disposeMeshes(rack);
		signal.throwIfAborted();
	}
	const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.08;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;
	renderer.shadowMap.autoUpdate = false;
	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(24, 1, 0.018, 16);
	scene.add(rack);
	const disposeLighting = lighting(renderer, scene, rack.userData.indicators);
	const controls = new OrbitControls(camera, canvas);
	controls.minDistance = 0.33;
	controls.maxDistance = 7;
	controls.zoomToCursor = true;
	controls.rotateSpeed = 0.72;
	controls.zoomSpeed = 0.85;
	// Render only on input. The model, light and shadows are stationary.
	let frame = 0;
	let dirty = false;
	let hover: PointerEvent | undefined;
	function schedule() {
		if (frame) return;
		frame = requestAnimationFrame(() => {
			if (hover) inspect(hover, false);
			if (dirty) renderer.render(scene, camera);
			dirty = false;
			frame = 0;
		});
	}
	function draw() {
		dirty = true;
		schedule();
	}
	controls.addEventListener('change', draw);
	// Each preset fits the selected shelf in both portrait and landscape.
	const views = new Map([
		['rack', [0.488, -0.195, -0.36, 0.26, 1, 3.1, 1.84]],
		['top', [0.91, -0.17, -0.31, 0.29, 1, 1.15, 1.65]],
		['network', [0.7, 0, -0.12, 0.14, 1, 0.89, 1.37]],
		['compute', [0.389, -0.07, -0.2, 0.19, 1, 0.92, 1.32]],
		['storage', [0.147, -0.06, -0.24, 0.18, 1, 1.03, 1.49]],
		['rear', [0.488, -0.21, 0.36, 0.26, -1, 3.12, 1.84]]
	]);
	let view = views.get('rack')!;
	function distance() {
		return Math.max(view[5], view[6] / camera.aspect);
	}
	const step = Math.PI / 12;
	const turns = new Map([
		['ArrowLeft', () => controls.rotateLeft(step)],
		['ArrowRight', () => controls.rotateLeft(-step)],
		['ArrowUp', () => controls.rotateUp(step)],
		['ArrowDown', () => controls.rotateUp(-step)]
	]);
	function setView(name = 'rack') {
		clear();
		const turn = turns.get(name);
		if (turn) return turn();
		view = views.get(name) ?? views.get('rack')!;
		const [y, z, dx, dy, dz] = view;
		controls.target.set(0, y, z);
		camera.position
			.copy(controls.target)
			.addScaledVector(new THREE.Vector3(dx, dy, dz).normalize(), distance());
		controls.update();
		draw();
	}

	const highlights = new Map<THREE.MeshStandardMaterial, THREE.MeshStandardMaterial>();
	const owners = new Map<
		THREE.Mesh,
		{ part: THREE.Object3D; original: THREE.MeshStandardMaterial }
	>();
	for (const part of rack.children) {
		part.traverse((node) => {
			if (!(node instanceof THREE.Mesh) || !(node.material instanceof THREE.MeshStandardMaterial))
				return;
			node.castShadow = node.receiveShadow = true;
			for (const texture of [node.material.map, node.material.normalMap]) {
				if (texture) texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
			}
			owners.set(node, { part, original: node.material });
		});
	}
	let active: THREE.Object3D | undefined;
	let pinned = false;
	let dismissed: THREE.Object3D | undefined;
	function highlight(next?: THREE.Object3D) {
		if (next === active) return;
		for (const [mesh, { part, original }] of owners) {
			if (part === active) mesh.material = original;
			if (part === next) {
				let lit = highlights.get(original);
				if (!lit) {
					lit = original.clone();
					lit.emissive.add(new THREE.Color(0x566e95));
					lit.color.multiply(new THREE.Color(0xbcdcff));
					highlights.set(original, lit);
				}
				mesh.material = lit;
			}
		}
		active = next;
		draw();
	}
	let gapTimer: ReturnType<typeof setTimeout> | undefined;
	function cancelHover() {
		hover = undefined;
		clearTimeout(gapTimer);
	}
	function clear() {
		cancelHover();
		dismissed = undefined;
		highlight();
		pinned = false;
		canvas.style.cursor = 'grab';
		select(null);
	}
	let visibleParts: THREE.Object3D[] = [];
	function layout(laptop: boolean) {
		clear();
		for (const part of rack.children) {
			part.visible = !part.userData.layout || part.userData.layout === (laptop ? 'laptop' : 'eero');
		}
		visibleParts = rack.children.filter((part) => part.visible);
		renderer.shadowMap.needsUpdate = true;
		draw();
	}
	const ray = new THREE.Raycaster();
	ray.firstHitOnly = true;
	const pointer = new THREE.Vector2();
	function hit(event: PointerEvent) {
		const rect = canvas.getBoundingClientRect();
		const x = event.clientX - rect.left,
			y = event.clientY - rect.top;
		// Input can arrive after a camera change but before the next render.
		camera.updateMatrixWorld();
		ray.setFromCamera(pointer.set((2 * x) / rect.width - 1, 1 - (2 * y) / rect.height), camera);
		const first = ray.intersectObjects(visibleParts)[0];
		const owner = first?.object instanceof THREE.Mesh ? owners.get(first.object)?.part : undefined;
		const product = products.find((p) => p.id === owner?.userData.part);
		return owner && product ? { owner, product, x, y } : null;
	}
	function inspect(event: PointerEvent, pin: boolean, allowGrace = true) {
		hover = undefined;
		if (!pin && allowGrace && approachingPreview(event)) {
			gapTimer = setTimeout(() => inspect(event, false, false), 160);
			return;
		}
		const found = hit(event);
		if (!pin && dismissed && found?.owner === dismissed) return;
		dismissed = undefined;
		if (pin && found && (event.metaKey || event.ctrlKey)) {
			window.open(found.product.href, '_blank', 'noopener,noreferrer');
			return;
		}
		if (!pin && found?.owner === active) return;
		if (!found || (pin && pinned && found.owner === active)) return clear();
		highlight(found.owner);
		pinned = pin;
		canvas.style.cursor = 'pointer';
		select({ id: found.product.id, x: found.x, y: found.y, pinned });
	}

	let start: { x: number; y: number; id: number } | undefined;
	const events = { signal };
	canvas.addEventListener(
		'pointerdown',
		(e) => {
			cancelHover();
			start =
				e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : undefined;
		},
		events
	);
	canvas.addEventListener(
		'pointermove',
		(e) => {
			if (e.buttons) {
				if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4) start = undefined;
				if (!start) clear();
				canvas.style.cursor = 'grabbing';
			} else if (!pinned && e.pointerType !== 'touch') {
				clearTimeout(gapTimer);
				hover = e;
				schedule();
			}
		},
		events
	);
	canvas.addEventListener(
		'pointerup',
		(e) => {
			if (start?.id === e.pointerId && Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 4)
				inspect(e, true);
			else canvas.style.cursor = 'grab';
			start = undefined;
		},
		events
	);
	canvas.addEventListener(
		'pointercancel',
		() => {
			start = undefined;
			clear();
		},
		events
	);
	function leave() {
		if (!pinned) clear();
	}
	canvas.addEventListener('pointerleave', cancelHover, events);
	window.addEventListener('blur', leave, events);
	canvas.addEventListener('wheel', clear, { ...events, passive: true });
	function zoom(inward: boolean) {
		clear();
		if (inward) controls.dollyIn(0.78);
		else controls.dollyOut(0.78);
	}
	canvas.addEventListener(
		'keydown',
		(e) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			if (turns.has(e.key)) setView(e.key);
			else if (e.key === 'Home') setView();
			else if (['+', '=', '-'].includes(e.key)) zoom(e.key !== '-');
			else return;
			e.preventDefault();
		},
		events
	);

	let width = 0,
		height = 0;
	function resize() {
		const { clientWidth: w, clientHeight: h } = canvas;
		if (!w || !h || (w === width && h === height)) return;
		width = w;
		height = h;
		const previous = distance();
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		camera.position
			.sub(controls.target)
			.multiplyScalar(distance() / previous)
			.add(controls.target);
		controls.update();
		const ratio = Math.min(window.devicePixelRatio, 2, Math.sqrt(2_000_000 / (w * h)));
		renderer.setDrawingBufferSize(w, h, ratio);
		clear();
		draw();
	}
	const observer = new ResizeObserver(resize);
	signal.addEventListener(
		'abort',
		() => {
			cancelHover();
			highlight();
			cancelAnimationFrame(frame);
			observer.disconnect();
			controls.dispose();
			disposeLighting();
			for (const material of highlights.values()) material.dispose();
			disposeMeshes(scene);
			renderer.dispose();
		},
		{ once: true }
	);
	// Index dense meshes while the GPU compiles shaders. Preserve the model's
	// triangle order so picking doesn't change how overlapping surfaces render.
	const compiled = renderer.compileAsync(scene, camera);
	for (const mesh of owners.keys()) {
		const { geometry } = mesh;
		if ((geometry.index?.count ?? 0) < 3000) continue;
		geometry.boundsTree ??= new MeshBVH(geometry, { indirect: true, targetLeafSize: 32 });
		mesh.raycast = acceleratedRaycast;
	}
	await compiled;
	signal.throwIfAborted();
	observer.observe(canvas);
	resize();
	setView();
	return {
		setView,
		zoom,
		layout,
		clear,
		leave,
		dismiss() {
			const previous = active;
			clear();
			dismissed = previous;
		}
	};
}
