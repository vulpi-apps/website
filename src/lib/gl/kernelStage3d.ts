import {
	createBoxGeometry,
	createOctahedronGeometry,
	createProgram,
	createVaoFromMesh,
	initStageRuntime,
	mat4LookAt,
	mat4Model,
	mat4Multiply,
	mat4Perspective,
	mixRgb,
	projectPoint,
	rgbToCss,
	transformVec3,
	type Mat4,
	type RgbTuple,
	type StageFrameContext,
	type Vec3,
} from './shaderUtils';

export interface KernelTargetSpec {
	id: string;
	shortLabel: string;
	title: string;
	engine: string;
	metricPrimary: string;
	metricSecondary: string;
	summary: string;
}

const MESH_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_norm;

uniform mat4 u_mvp;
uniform mat4 u_model;

out vec3 v_worldPos;
out vec3 v_worldNorm;

void main() {
	vec4 wp = u_model * vec4(a_pos, 1.0);
	v_worldPos = wp.xyz;
	v_worldNorm = normalize(mat3(u_model) * a_norm);
	gl_Position = u_mvp * vec4(a_pos, 1.0);
}`;

const MESH_FS = `#version 300 es
precision highp float;

in vec3 v_worldPos;
in vec3 v_worldNorm;
out vec4 outColor;

uniform vec3 u_cameraPos;
uniform vec3 u_baseColor;
uniform vec3 u_rimColor;
uniform float u_rimPower;
uniform float u_rimStrength;
uniform float u_alpha;

void main() {
	vec3 N = normalize(v_worldNorm);
	vec3 V = normalize(u_cameraPos - v_worldPos);
	vec3 L1 = normalize(vec3(3.5, 5.5, 4.5));
	vec3 L2 = normalize(vec3(-4.0, 2.0, -3.5));

	float diff1 = max(dot(N, L1), 0.0);
	float diff2 = max(dot(N, L2), 0.0) * 0.42;

	vec3 H1 = normalize(L1 + V);
	float spec = pow(max(dot(N, H1), 0.0), 36.0) * 0.55;

	float fresnel = pow(1.0 - max(dot(N, V), 0.0), u_rimPower) * u_rimStrength;
	vec3 lit = u_baseColor * (0.28 + diff1 * 0.72 + diff2) + vec3(spec) * mix(u_baseColor, u_rimColor, 0.5) + u_rimColor * fresnel;
	outColor = vec4(lit, u_alpha);
}`;

const LINE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
uniform mat4 u_vp;
void main() {
	gl_Position = u_vp * vec4(a_pos, 1.0);
}`;

const LINE_FS = `#version 300 es
precision highp float;
uniform vec3 u_lineColor;
uniform float u_lineAlpha;
out vec4 outColor;
void main() {
	outColor = vec4(u_lineColor, u_lineAlpha);
}`;

const ORBIT_RADIUS = 2.05;

function parseTargets(root: HTMLElement): KernelTargetSpec[] {
	try {
		const raw = root.dataset.platforms;
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed) && parsed.length > 0) {
				return parsed as KernelTargetSpec[];
			}
		}
	} catch {
		// Fall back cleanly if attribute is malformed
	}
	return [
		{
			id: 'linux',
			shortLabel: 'Linux',
			title: 'Linux · WebKitGTK',
			engine: 'WebKitGTK 4.1',
			metricPrimary: '',
			metricSecondary: '',
			summary: 'Linux WebKitGTK 4.1',
		},
	];
}

export function mountKernelStage3d(root: HTMLElement): () => void {
	const targets = parseTargets(root);
	const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-kernel-target]'));
	const toggleBtn = root.querySelector<HTMLButtonElement>('[data-stage-toggle]');
	const readoutTitle = root.querySelector<HTMLElement>('[data-readout-title]');
	const readoutDetail = root.querySelector<HTMLElement>('[data-readout-detail]');
	const readoutMetrics = root.querySelector<HTMLElement>('[data-readout-metrics]');
	let canvas = root.querySelector<HTMLCanvasElement>('canvas[data-3d-canvas]');

	let activeIndex = 0;
	let yaw = 0.55;
	let pitch = 0.38;
	let targetYaw = 0.55;
	let targetPitch = 0.38;
	let isDragging = false;
	let lastPointerX = 0;
	let lastPointerY = 0;

	let activeGl: WebGL2RenderingContext | null = null;
	let meshProg: WebGLProgram | null = null;
	let lineProg: WebGLProgram | null = null;
	let octVao: ReturnType<typeof createVaoFromMesh> = null;
	let boxVao: ReturnType<typeof createVaoFromMesh> = null;
	let lineVao: WebGLVertexArrayObject | null = null;
	let lineVbo: WebGLBuffer | null = null;

	const cleanupGl = () => {
		if (activeGl && !activeGl.isContextLost()) {
			octVao?.cleanup();
			boxVao?.cleanup();
			if (lineVao) activeGl.deleteVertexArray(lineVao);
			if (lineVbo) activeGl.deleteBuffer(lineVbo);
			if (meshProg) activeGl.deleteProgram(meshProg);
			if (lineProg) activeGl.deleteProgram(lineProg);
		}
		octVao = null;
		boxVao = null;
		lineVao = null;
		lineVbo = null;
		meshProg = null;
		lineProg = null;
		activeGl = null;
	};

	const uMesh: Record<string, WebGLUniformLocation | null> = {};
	const uLine: Record<string, WebGLUniformLocation | null> = {};

	const updateReadout = (idx: number) => {
		const spec = targets[idx] ?? targets[0];
		if (readoutTitle) readoutTitle.textContent = spec.title;
		if (readoutDetail) readoutDetail.textContent = spec.summary;
		if (readoutMetrics) {
			readoutMetrics.textContent = [spec.metricPrimary, spec.metricSecondary].filter(Boolean).join(' · ');
		}
		buttons.forEach((btn, i) => {
			const selected = i === idx;
			btn.setAttribute('aria-pressed', String(selected));
			btn.classList.toggle('is-active', selected);
		});
	};

	const focusTarget = (idx: number) => {
		const normalized = ((idx % targets.length) + targets.length) % targets.length;
		activeIndex = normalized;
		const angle = (normalized / Math.max(1, targets.length)) * Math.PI * 2;
		targetYaw = -angle + 0.35;
		targetPitch = 0.36;
		updateReadout(normalized);
		lifecycle.requestRender();
	};

	const getNodePos = (idx: number, t: number, count: number): Vec3 => {
		const angle = (idx / Math.max(1, count)) * Math.PI * 2 + t * 0.22;
		const bob = Math.sin(t * 1.4 + idx * 1.25) * 0.14;
		return [Math.cos(angle) * ORBIT_RADIUS, bob, Math.sin(angle) * ORBIT_RADIUS];
	};

	const syncToggleLabel = () => {
		if (!toggleBtn) return;
		const paused = lifecycle.isPaused || lifecycle.motion === 'reduced';
		const pauseLabel = toggleBtn.dataset.labelPause || 'Pause 3D';
		const playLabel = toggleBtn.dataset.labelPlay || 'Play 3D';
		toggleBtn.textContent = paused ? playLabel : pauseLabel;
		toggleBtn.setAttribute('aria-pressed', String(paused));
	};

	const onPointerDown = (ev: PointerEvent) => {
		if (!canvas) return;
		isDragging = true;
		lastPointerX = ev.clientX;
		lastPointerY = ev.clientY;
		canvas.setPointerCapture?.(ev.pointerId);
	};
	const onPointerMove = (ev: PointerEvent) => {
		if (!isDragging) return;
		const dx = ev.clientX - lastPointerX;
		const dy = ev.clientY - lastPointerY;
		lastPointerX = ev.clientX;
		lastPointerY = ev.clientY;
		targetYaw -= dx * 0.011;
		targetPitch = Math.max(-0.45, Math.min(1.05, targetPitch + dy * 0.009));
		lifecycle.requestRender();
	};
	const onPointerUp = (ev: PointerEvent) => {
		if (!isDragging) return;
		isDragging = false;
		canvas?.releasePointerCapture?.(ev.pointerId);
	};
	const onCanvasKeyDown = (e: KeyboardEvent) => {
		if (e.key === 'ArrowRight') {
			e.preventDefault();
			focusTarget(activeIndex + 1);
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			focusTarget(activeIndex - 1);
		}
	};

	const bindCanvasEvents = (el: HTMLCanvasElement | null) => {
		if (!el) return;
		el.addEventListener('pointerdown', onPointerDown);
		el.addEventListener('pointermove', onPointerMove);
		el.addEventListener('pointerup', onPointerUp);
		el.addEventListener('pointercancel', onPointerUp);
		el.addEventListener('keydown', onCanvasKeyDown);
	};
	const unbindCanvasEvents = (el: HTMLCanvasElement | null) => {
		if (!el) return;
		el.removeEventListener('pointerdown', onPointerDown);
		el.removeEventListener('pointermove', onPointerMove);
		el.removeEventListener('pointerup', onPointerUp);
		el.removeEventListener('pointercancel', onPointerUp);
		el.removeEventListener('keydown', onCanvasKeyDown);
	};

	const lifecycle = initStageRuntime(root, 'kernel-stage', {
		onInit(ctx: StageFrameContext) {
			if (ctx.mode !== 'webgl2' || !ctx.gl) return;
			const gl = ctx.gl;
			activeGl = gl;
			meshProg = createProgram(gl, MESH_VS, MESH_FS);
			lineProg = createProgram(gl, LINE_VS, LINE_FS);
			if (!meshProg || !lineProg) {
				cleanupGl();
				return false;
			}

			octVao = createVaoFromMesh(gl, createOctahedronGeometry());
			boxVao = createVaoFromMesh(gl, createBoxGeometry());
			lineVao = gl.createVertexArray();
			lineVbo = gl.createBuffer();
			if (!octVao || !boxVao || !lineVao || !lineVbo) {
				cleanupGl();
				return false;
			}

			gl.bindVertexArray(lineVao);
			gl.bindBuffer(gl.ARRAY_BUFFER, lineVbo);
			gl.bufferData(gl.ARRAY_BUFFER, 256 * 3 * 4, gl.DYNAMIC_DRAW);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
			gl.bindVertexArray(null);

			for (const name of ['u_mvp', 'u_model', 'u_cameraPos', 'u_baseColor', 'u_rimColor', 'u_rimPower', 'u_rimStrength', 'u_alpha']) {
				uMesh[name] = gl.getUniformLocation(meshProg, name);
			}
			for (const name of ['u_vp', 'u_lineColor', 'u_lineAlpha']) {
				uLine[name] = gl.getUniformLocation(lineProg, name);
			}
		},

		onRender(ctx: StageFrameContext) {
			if (ctx.motion === 'active' && !isDragging) {
				targetYaw += ctx.dtSec * 0.16;
			}
			const lerp = ctx.motion === 'active' ? Math.min(1, (ctx.dtSec || 0.016) * 7) : 1;
			yaw += (targetYaw - yaw) * lerp;
			pitch += (targetPitch - pitch) * lerp;

			const camDist = 5.45;
			const camPos: Vec3 = [
				Math.sin(yaw) * Math.cos(pitch) * camDist,
				Math.sin(pitch) * camDist + 0.35,
				Math.cos(yaw) * Math.cos(pitch) * camDist,
			];
			const view = mat4LookAt(camPos, [0, 0, 0], [0, 1, 0]);
			const proj = mat4Perspective(0.72, ctx.width / Math.max(1, ctx.height), 0.1, 40);
			const vp = mat4Multiply(proj, view);

			const t = ctx.motion === 'active' ? ctx.timeSec : 0.4;

			if (ctx.mode === 'webgl2' && ctx.gl && meshProg && lineProg && octVao && boxVao && lineVao && lineVbo) {
				const gl = ctx.gl;
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
				gl.enable(gl.DEPTH_TEST);
				gl.enable(gl.BLEND);
				gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

				// 1. Draw orbital ring & IPC link arcs
				gl.useProgram(lineProg);
				gl.uniformMatrix4fv(uLine.u_vp, false, vp);
				gl.bindVertexArray(lineVao);
				gl.bindBuffer(gl.ARRAY_BUFFER, lineVbo);

				const ringPts: number[] = [];
				const segs = 64;
				for (let s = 0; s <= segs; s += 1) {
					const a = (s / segs) * Math.PI * 2;
					ringPts.push(Math.cos(a) * ORBIT_RADIUS, 0, Math.sin(a) * ORBIT_RADIUS);
				}
				gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(ringPts));
				gl.uniform3fv(uLine.u_lineColor, ctx.theme.cobalt);
				gl.uniform1f(uLine.u_lineAlpha, ctx.theme.mode === 'dark' ? 0.36 : 0.28);
				gl.drawArrays(gl.LINE_STRIP, 0, segs + 1);

				// IPC arcs to each platform
				for (let i = 0; i < targets.length; i += 1) {
					const pos = getNodePos(i, t, targets.length);
					const arcPts: number[] = [];
					const arcSegs = 20;
					const selected = i === activeIndex;
					for (let s = 0; s <= arcSegs; s += 1) {
						const k = s / arcSegs;
						const lift = Math.sin(k * Math.PI) * (selected ? 0.72 : 0.45);
						arcPts.push(pos[0] * k, pos[1] * k + lift, pos[2] * k);
					}
					gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(arcPts));
					gl.uniform3fv(uLine.u_lineColor, selected ? ctx.theme.fox : ctx.theme.cobalt);
					gl.uniform1f(uLine.u_lineAlpha, selected ? 0.92 : 0.42);
					gl.drawArrays(gl.LINE_STRIP, 0, arcSegs + 1);
				}

				// 2. Central Vulpi Kernel prism
				gl.useProgram(meshProg);
				gl.uniform3fv(uMesh.u_cameraPos, camPos);
				gl.bindVertexArray(octVao.vao);

				const coreModel = mat4Model(0, Math.sin(t * 1.1) * 0.06, 0, 0.14, t * 0.55, 1.18, 1.24, 1.18);
				const coreMvp = mat4Multiply(vp, coreModel);
				gl.uniformMatrix4fv(uMesh.u_mvp, false, coreMvp);
				gl.uniformMatrix4fv(uMesh.u_model, false, coreModel);
				gl.uniform3fv(uMesh.u_baseColor, mixRgb(ctx.theme.cobalt, ctx.theme.surface, 0.15));
				gl.uniform3fv(uMesh.u_rimColor, ctx.theme.fox);
				gl.uniform1f(uMesh.u_rimPower, 2.1);
				gl.uniform1f(uMesh.u_rimStrength, 1.15);
				gl.uniform1f(uMesh.u_alpha, 0.96);
				gl.drawElements(gl.TRIANGLES, octVao.count, gl.UNSIGNED_SHORT, 0);

				// 3. 5 Platform nodes + IPC pulse beads
				gl.bindVertexArray(boxVao.vao);
				for (let i = 0; i < targets.length; i += 1) {
					const pos = getNodePos(i, t, targets.length);
					const selected = i === activeIndex;
					const scale = selected ? 0.48 : 0.34;
					const nodeModel = mat4Model(
						pos[0],
						pos[1],
						pos[2],
						0.25 + i * 0.1,
						t * 0.7 + i,
						scale,
						scale * 0.78,
						scale,
					);
					const nodeMvp = mat4Multiply(vp, nodeModel);
					gl.uniformMatrix4fv(uMesh.u_mvp, false, nodeMvp);
					gl.uniformMatrix4fv(uMesh.u_model, false, nodeModel);
					gl.uniform3fv(
						uMesh.u_baseColor,
						selected ? ctx.theme.fox : mixRgb(ctx.theme.cobalt, ctx.theme.muted, 0.25),
					);
					gl.uniform3fv(uMesh.u_rimColor, selected ? ctx.theme.amber : ctx.theme.cobalt);
					gl.uniform1f(uMesh.u_rimPower, 2.2);
					gl.uniform1f(uMesh.u_rimStrength, selected ? 1.2 : 0.7);
					gl.uniform1f(uMesh.u_alpha, 0.98);
					gl.drawElements(gl.TRIANGLES, boxVao.count, gl.UNSIGNED_SHORT, 0);

					// Pulsing IPC packet bead travelling along arc
					const pulseK = (t * 0.65 + i * 0.2) % 1;
					const lift = Math.sin(pulseK * Math.PI) * (selected ? 0.72 : 0.45);
					const beadModel = mat4Model(
						pos[0] * pulseK,
						pos[1] * pulseK + lift,
						pos[2] * pulseK,
						0,
						0,
						selected ? 0.11 : 0.075,
						selected ? 0.11 : 0.075,
						selected ? 0.11 : 0.075,
					);
					gl.uniformMatrix4fv(uMesh.u_mvp, false, mat4Multiply(vp, beadModel));
					gl.uniformMatrix4fv(uMesh.u_model, false, beadModel);
					gl.uniform3fv(uMesh.u_baseColor, selected ? ctx.theme.fox : ctx.theme.cobalt);
					gl.uniform3fv(uMesh.u_rimColor, ctx.theme.amber);
					gl.uniform1f(uMesh.u_alpha, 1.0);
					gl.drawElements(gl.TRIANGLES, boxVao.count, gl.UNSIGNED_SHORT, 0);
				}
				gl.bindVertexArray(null);
				return;
			}

			if (ctx.ctx2d) {
				renderKernelCanvas2d(ctx, vp, targets, activeIndex, t, getNodePos);
			}
		},

		onMotionChange() {
			syncToggleLabel();
		},

		onCanvasReplaced(nextCanvas, prevCanvas) {
			unbindCanvasEvents(prevCanvas);
			canvas = nextCanvas;
			bindCanvasEvents(nextCanvas);
		},

		onDestroy() {
			cleanupGl();
		},
	});

	canvas = lifecycle.getCanvas();
	updateReadout(0);
	syncToggleLabel();

	const onToggleClick = () => {
		lifecycle.togglePaused();
		syncToggleLabel();
	};
	toggleBtn?.addEventListener('click', onToggleClick);

	const btnHandlers: Array<{ btn: HTMLButtonElement; onClick: () => void; onKeyDown: (e: KeyboardEvent) => void }> = [];
	buttons.forEach((btn, idx) => {
		const onClick = () => focusTarget(idx);
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
				e.preventDefault();
				const next = (idx + 1) % buttons.length;
				buttons[next]?.focus();
				focusTarget(next);
			} else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
				e.preventDefault();
				const prev = (idx - 1 + buttons.length) % buttons.length;
				buttons[prev]?.focus();
				focusTarget(prev);
			}
		};
		btn.addEventListener('click', onClick);
		btn.addEventListener('keydown', onKeyDown);
		btnHandlers.push({ btn, onClick, onKeyDown });
	});

	bindCanvasEvents(canvas);

	return () => {
		toggleBtn?.removeEventListener('click', onToggleClick);
		btnHandlers.forEach(({ btn, onClick, onKeyDown }) => {
			btn.removeEventListener('click', onClick);
			btn.removeEventListener('keydown', onKeyDown);
		});
		unbindCanvasEvents(canvas);
		lifecycle.destroy();
	};
}

function drawProjectedBox2d(
	g: CanvasRenderingContext2D,
	mvp: Mat4,
	width: number,
	height: number,
	baseColor: RgbTuple,
	strokeColor: RgbTuple,
	alpha = 0.95,
) {
	const corners: Vec3[] = [
		[-0.5, -0.5, -0.5],
		[0.5, -0.5, -0.5],
		[0.5, 0.5, -0.5],
		[-0.5, 0.5, -0.5],
		[-0.5, -0.5, 0.5],
		[0.5, -0.5, 0.5],
		[0.5, 0.5, 0.5],
		[-0.5, 0.5, 0.5],
	];
	const pts = corners.map((c) => projectPoint(mvp, c, width, height));
	const faces = [
		{ idx: [0, 1, 2, 3], shade: 0.72 },
		{ idx: [4, 5, 6, 7], shade: 1.0 },
		{ idx: [3, 2, 6, 7], shade: 1.12 },
		{ idx: [0, 1, 5, 4], shade: 0.65 },
		{ idx: [1, 2, 6, 5], shade: 0.88 },
		{ idx: [0, 3, 7, 4], shade: 0.78 },
	];
	const sorted = faces
		.map((f) => ({
			...f,
			z: f.idx.reduce((acc, i) => acc + pts[i].z, 0) / 4,
		}))
		.sort((a, b) => b.z - a.z);

	for (const f of sorted) {
		const p0 = pts[f.idx[0]];
		if (!p0.visible) continue;
		g.beginPath();
		g.moveTo(p0.x, p0.y);
		for (let i = 1; i < f.idx.length; i += 1) {
			const pi = pts[f.idx[i]];
			g.lineTo(pi.x, pi.y);
		}
		g.closePath();
		const shaded: RgbTuple = [
			Math.min(1, baseColor[0] * f.shade),
			Math.min(1, baseColor[1] * f.shade),
			Math.min(1, baseColor[2] * f.shade),
		];
		g.fillStyle = rgbToCss(shaded, alpha);
		g.fill();
		g.strokeStyle = rgbToCss(strokeColor, 0.55);
		g.lineWidth = 1;
		g.stroke();
	}
}

function renderKernelCanvas2d(
	ctx: StageFrameContext,
	vp: Mat4,
	targets: KernelTargetSpec[],
	activeIndex: number,
	t: number,
	getNodePos: (idx: number, t: number, count: number) => Vec3,
) {
	const g = ctx.ctx2d;
	if (!g) return;
	const { width, height, theme } = ctx;
	g.clearRect(0, 0, width, height);

	// Orbital ring
	g.beginPath();
	const ringSteps = 48;
	for (let s = 0; s <= ringSteps; s += 1) {
		const a = (s / ringSteps) * Math.PI * 2;
		const p = projectPoint(vp, [Math.cos(a) * ORBIT_RADIUS, 0, Math.sin(a) * ORBIT_RADIUS], width, height);
		if (s === 0) g.moveTo(p.x, p.y);
		else g.lineTo(p.x, p.y);
	}
	g.strokeStyle = rgbToCss(theme.cobalt, 0.35);
	g.lineWidth = 1.25;
	g.stroke();

	// Sort objects back-to-front
	type DrawItem = { z: number; draw: () => void };
	const items: DrawItem[] = [];

	// Central octahedron faces
	const coreModel = mat4Model(0, Math.sin(t * 1.1) * 0.06, 0, 0.14, t * 0.55, 1.18, 1.24, 1.18);
	const coreMvp = mat4Multiply(vp, coreModel);
	const coreCenter = projectPoint(vp, [0, 0, 0], width, height);
	items.push({
		z: coreCenter.z,
		draw: () => {
			const top = projectPoint(coreMvp, [0, 0.68, 0], width, height);
			const bot = projectPoint(coreMvp, [0, -0.68, 0], width, height);
			const ring: Vec3[] = [
				[0.54, 0, 0],
				[0, 0, 0.54],
				[-0.54, 0, 0],
				[0, 0, -0.54],
			];
			const rPts = ring.map((v) => projectPoint(coreMvp, v, width, height));
			const tris: Array<{ pts: [typeof top, typeof top, typeof top]; shade: number }> = [];
			for (let i = 0; i < 4; i += 1) {
				const n = (i + 1) % 4;
				tris.push({ pts: [top, rPts[n], rPts[i]], shade: 0.92 + i * 0.05 });
				tris.push({ pts: [bot, rPts[i], rPts[n]], shade: 0.68 + i * 0.04 });
			}
			tris.sort((a, b) => (b.pts[0].z + b.pts[1].z + b.pts[2].z) - (a.pts[0].z + a.pts[1].z + a.pts[2].z));
			for (const tri of tris) {
				g.beginPath();
				g.moveTo(tri.pts[0].x, tri.pts[0].y);
				g.lineTo(tri.pts[1].x, tri.pts[1].y);
				g.lineTo(tri.pts[2].x, tri.pts[2].y);
				g.closePath();
				const c: RgbTuple = [
					Math.min(1, theme.cobalt[0] * tri.shade),
					Math.min(1, theme.cobalt[1] * tri.shade),
					Math.min(1, theme.cobalt[2] * tri.shade),
				];
				g.fillStyle = rgbToCss(c, 0.92);
				g.fill();
				g.strokeStyle = rgbToCss(theme.fox, 0.85);
				g.lineWidth = 1.5;
				g.stroke();
			}
		},
	});

	for (let i = 0; i < targets.length; i += 1) {
		const pos = getNodePos(i, t, targets.length);
		const selected = i === activeIndex;
		const pProj = projectPoint(vp, pos, width, height);
		const scale = selected ? 0.48 : 0.34;
		const nodeModel = mat4Model(pos[0], pos[1], pos[2], 0.25 + i * 0.1, t * 0.7 + i, scale, scale * 0.78, scale);
		const nodeMvp = mat4Multiply(vp, nodeModel);
		const targetSpec = targets[i];

		// IPC arc
		g.beginPath();
		for (let s = 0; s <= 16; s += 1) {
			const k = s / 16;
			const lift = Math.sin(k * Math.PI) * (selected ? 0.72 : 0.45);
			const pt = projectPoint(vp, [pos[0] * k, pos[1] * k + lift, pos[2] * k], width, height);
			if (s === 0) g.moveTo(pt.x, pt.y);
			else g.lineTo(pt.x, pt.y);
		}
		g.strokeStyle = rgbToCss(selected ? theme.fox : theme.cobalt, selected ? 0.9 : 0.42);
		g.lineWidth = selected ? 2.2 : 1.25;
		g.stroke();

		items.push({
			z: pProj.z,
			draw: () => {
				drawProjectedBox2d(
					g,
					nodeMvp,
					width,
					height,
					selected ? theme.fox : theme.cobalt,
					selected ? theme.amber : theme.ink,
					0.96,
				);
				// Crisp studio label badge next to projected node
				const labelPos = transformVec3(mat4Model(pos[0], pos[1] + 0.42, pos[2], 0, 0, 1, 1, 1), [0, 0, 0]);
				const lp = projectPoint(vp, labelPos, width, height);
				if (lp.visible) {
					g.font = selected ? '700 11px "JetBrains Mono", monospace' : '600 10px "JetBrains Mono", monospace';
					g.textAlign = 'center';
					g.fillStyle = rgbToCss(selected ? theme.foxText : theme.ink, selected ? 1 : 0.85);
					g.fillText(targetSpec.shortLabel, lp.x, lp.y);
				}
			},
		});
	}

	items.sort((a, b) => b.z - a.z);
	for (const item of items) {
		item.draw();
	}
}
