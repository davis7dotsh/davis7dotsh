import * as THREE from 'three';

// The dark gaps between the softboxes give the steel and aluminum different
// reflections as the camera moves. Only the key light needs a shadow map.
function softboxes(renderer: THREE.WebGLRenderer) {
	const room = new THREE.Scene();
	room.background = new THREE.Color(0x272934);
	const plane = new THREE.PlaneGeometry();
	function panel(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		tint: number,
		power: number
	) {
		const light = new THREE.Mesh(
			plane,
			new THREE.MeshBasicMaterial({
				color: new THREE.Color(tint).multiplyScalar(power)
			})
		);
		light.position.set(x, y, z);
		light.scale.set(w, h, 1);
		light.lookAt(0, 0, 0);
		room.add(light);
		return light.material;
	}
	const panels = [
		panel(-4, 2, 2, 2.7, 6, 0xffeed9, 4.8),
		panel(4, 0.7, 1, 0.85, 5, 0xd1e2ff, 6),
		panel(0.7, 4, 0.3, 3.2, 1.4, 0xfff5e5, 4),
		panel(-2, 2, -4, 1.2, 5, 0xcbdcff, 5),
		panel(1, 0.4, 4, 2.2, 3, 0xfffaf3, 0.72)
	];
	const pmrem = new THREE.PMREMGenerator(renderer);
	const studio = pmrem.fromScene(room, 0.065);
	pmrem.dispose();
	plane.dispose();
	for (const material of panels) material.dispose();
	return studio;
}

function falloff(stops: number[][]) {
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = 128;
	const ctx = canvas.getContext('2d')!;
	const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
	for (const [radius, alpha] of stops) gradient.addColorStop(radius, `rgba(255,255,255,${alpha})`);
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 128, 128);
	return new THREE.CanvasTexture(canvas);
}

export function lighting(
	renderer: THREE.WebGLRenderer,
	scene: THREE.Scene,
	indicators: number[][]
) {
	const studio = softboxes(renderer);
	scene.environment = studio.texture;
	const key = new THREE.DirectionalLight(0xfff1e2, 2.5);
	key.position.set(-2, 3.6, 2.5);
	key.target.position.set(0, 0.5, -0.2);
	key.castShadow = true;
	key.shadow.mapSize.set(2048, 2048);
	Object.assign(key.shadow.camera, {
		left: -0.86,
		right: 0.86,
		top: 0.86,
		bottom: -0.86,
		near: 0.1,
		far: 9
	});
	key.shadow.camera.updateProjectionMatrix();
	key.shadow.bias = -0.00012;
	key.shadow.normalBias = 0.001;
	key.shadow.radius = 4;
	const rim = new THREE.DirectionalLight(0xcbdcff, 1.65);
	rim.position.set(2, 2, -2);
	scene.add(key, key.target, rim);

	const shadow = new THREE.MeshBasicMaterial({
		color: 0x000000,
		transparent: true,
		depthWrite: false,
		map: falloff([
			[0, 0.54],
			[0.42, 0.26],
			[1, 0]
		])
	});
	function contact(x: number, z: number, width: number, depth: number) {
		const patch = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), shadow);
		patch.rotation.x = -Math.PI / 2;
		patch.position.set(x, -0.041, z);
		scene.add(patch);
	}
	contact(0, -0.25, 1.1, 0.97);
	for (const x of [-0.239, 0.239]) for (const z of [-0.021, -0.493]) contact(x, z, 0.14, 0.14);

	const halo = falloff([
		[0, 1],
		[0.07, 0.72],
		[0.17, 0.24],
		[0.38, 0.06],
		[1, 0]
	]);
	for (const [x, y, z, size, color] of indicators) {
		const lamp = new THREE.Sprite(
			new THREE.SpriteMaterial({
				map: halo,
				color,
				transparent: true,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
				toneMapped: false
			})
		);
		lamp.position.set(x / 1000, y / 1000, z / 1000);
		lamp.scale.setScalar(Math.max(0.017, size * 0.005));
		scene.add(lamp);
	}
	return () => {
		key.shadow.dispose();
		studio.dispose();
	};
}
