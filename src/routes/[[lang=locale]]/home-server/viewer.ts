import * as THREE from 'three';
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

async function loadRack(signal: AbortSignal) {
	const response = await fetch('/home-server/rack.glb.gz', { signal });
	if (!response.ok || !response.body) throw new Error('Unable to load rack');
	// Some static hosts serve .gz with Content-Encoding, so fetch may already have inflated it.
	const file = await response.arrayBuffer();
	const bytes =
		new DataView(file).getUint16(0) === 0x1f8b
			? await new Response(
					new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))
				).arrayBuffer()
			: file;
	return (await new GLTFLoader().parseAsync(bytes, '')).scene;
}

export async function createViewer(
	canvas: HTMLCanvasElement,
	signal: AbortSignal,
	select: (part: Selection | null) => void
) {
	if (
		!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
	) {
		throw new Error('WebGL 2 unavailable');
	}
	const rack = await loadRack(signal);
	if (signal.aborted) {
		disposeMeshes(rack);
		signal.throwIfAborted();
	}
	const renderer = new THREE.WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		powerPreference: 'low-power'
	});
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
	function draw() {
		if (frame) return;
		frame = requestAnimationFrame(() => {
			frame = 0;
			renderer.render(scene, camera);
		});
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
	let hoverTimer: ReturnType<typeof setTimeout> | undefined;
	function highlight(next?: THREE.Object3D) {
		if (next === active) return;
		for (const [mesh, { part, original }] of owners) {
			if (part === active) {
				if (mesh.material instanceof THREE.Material) mesh.material.dispose();
				mesh.material = original;
			}
			if (part === next) {
				const lit = original.clone();
				lit.emissive.add(new THREE.Color(0x566e95));
				lit.color.multiply(new THREE.Color(0xbcdcff));
				mesh.material = lit;
			}
		}
		active = next;
		draw();
	}
	function clear() {
		clearTimeout(hoverTimer);
		highlight();
		pinned = false;
		canvas.style.cursor = 'grab';
		select(null);
	}
	function layout(laptop: boolean) {
		clear();
		for (const part of rack.children) {
			part.visible = !part.userData.layout || part.userData.layout === (laptop ? 'laptop' : 'eero');
		}
		renderer.shadowMap.needsUpdate = true;
		draw();
	}
	const ray = new THREE.Raycaster();
	function hit(event: PointerEvent) {
		const rect = canvas.getBoundingClientRect();
		const x = event.clientX - rect.left,
			y = event.clientY - rect.top;
		// Input can arrive after a camera change but before the next render.
		camera.updateMatrixWorld();
		ray.setFromCamera(
			new THREE.Vector2((2 * x) / rect.width - 1, 1 - (2 * y) / rect.height),
			camera
		);
		const first = ray.intersectObjects(
			rack.children.filter((p) => p.visible),
			true
		)[0];
		const owner = first?.object instanceof THREE.Mesh ? owners.get(first.object)?.part : undefined;
		const product = products.find((p) => p.id === owner?.userData.part);
		return owner && product ? { owner, product, x, y } : null;
	}
	function inspect(event: PointerEvent, pin: boolean) {
		clearTimeout(hoverTimer);
		const found = hit(event);
		if (!pin && dismissed && found?.owner === dismissed) return;
		dismissed = undefined;
		if (pin && found && (event.metaKey || event.ctrlKey)) {
			window.open(found.product.href, '_blank', 'noopener,noreferrer');
			return;
		}
		if (!pin && found?.owner === active) return;
		function show() {
			if (!found || (pin && pinned && found.owner === active)) return clear();
			highlight(found.owner);
			pinned = pin;
			canvas.style.cursor = 'pointer';
			select({ id: found.product.id, x: found.x, y: found.y, pinned });
		}
		// Keep the card still and allow crossing other meshes on the way to it.
		if (!pin && active) hoverTimer = setTimeout(show, 140);
		else show();
	}

	let start: { x: number; y: number; id: number } | undefined;
	const events = { signal };
	canvas.addEventListener(
		'pointerdown',
		(e) => {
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
			} else if (!pinned && e.pointerType !== 'touch') inspect(e, false);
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
	canvas.addEventListener('pointerleave', () => clearTimeout(hoverTimer), events);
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

	function resize() {
		const { clientWidth: w, clientHeight: h } = canvas;
		if (!w || !h) return;
		const previous = distance();
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		camera.position
			.sub(controls.target)
			.multiplyScalar(distance() / previous)
			.add(controls.target);
		controls.update();
		renderer.setPixelRatio(
			Math.min(Math.max(window.devicePixelRatio, 1.5), 2, Math.sqrt(5_000_000 / (w * h)))
		);
		renderer.setSize(w, h, false);
		clear();
		draw();
	}
	const observer = new ResizeObserver(resize);
	observer.observe(canvas);
	resize();
	setView();
	layout(false);
	signal.addEventListener(
		'abort',
		() => {
			clearTimeout(hoverTimer);
			highlight();
			cancelAnimationFrame(frame);
			observer.disconnect();
			controls.dispose();
			disposeLighting();
			disposeMeshes(scene);
			renderer.dispose();
		},
		{ once: true }
	);
	return {
		setView,
		zoom,
		layout,
		clear,
		leave() {
			dismissed = undefined;
			if (!pinned) clear();
		},
		dismiss() {
			dismissed = active;
			clear();
		}
	};
}
