import {
	createBoxGeometry,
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
	type Mat4,
	type RgbTuple,
	type StageFrameContext,
	type Vec3,
} from './shaderUtils';

export interface ArchLayerSpec {
	id: string;
	shortLabel: string;
	title: string;
	modules: string;
	summary: string;
}

const SLAB_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
layout(location = 1) in vec3 a_norm;

uniform mat4 u_mvp;
uniform mat4 u_model;

out vec3 v_worldPos;
out vec3 v_worldNorm;
out vec3 v_localPos;

void main() {
	vec4 wp = u_model * vec4(a_pos, 1.0);
	v_worldPos = wp.xyz;
	v_worldNorm = normalize(mat3(u_model) * a_norm);
	v_localPos = a_pos;
	gl_Position = u_mvp * vec4(a_pos, 1.0);
}`;

const SLAB_FS = `#version 300 es
precision highp float;

in vec3 v_worldPos;
in vec3 v_worldNorm;
in vec3 v_localPos;
out vec4 outColor;

uniform vec3 u_cameraPos;
uniform vec3 u_baseColor;
uniform vec3 u_edgeColor;
uniform float u_focus;
uniform float u_alpha;

void main() {
	vec3 N = normalize(v_worldNorm);
	vec3 V = normalize(u_cameraPos - v_worldPos);
	vec3 L = normalize(vec3(3.0, 5.0, 4.0));

	float diff = max(dot(N, L), 0.0);
	vec3 H = normalize(L + V);
	float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.45;
	float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

	// Edge highlight along slab perimeter
	vec3 edgeDist = abs(v_localPos);
	float borderX = smoothstep(0.42, 0.495, edgeDist.x);
	float borderZ = smoothstep(0.42, 0.495, edgeDist.z);
	float borderY = smoothstep(0.32, 0.495, edgeDist.y);
	float edgeMask = max(max(borderX * borderY, borderZ * borderY), borderX * borderZ);

	vec3 shaded = u_baseColor * (0.34 + diff * 0.66) + vec3(spec);
	vec3 rim = u_edgeColor * (edgeMask * (0.55 + 0.65 * u_focus) + fresnel * (0.4 + 0.6 * u_focus));
	outColor = vec4(shaded + rim, u_alpha);
}`;

const WIRE_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
uniform mat4 u_vp;
void main() {
	gl_Position = u_vp * vec4(a_pos, 1.0);
}`;

const WIRE_FS = `#version 300 es
precision highp float;
uniform vec3 u_wireColor;
uniform float u_wireAlpha;
out vec4 outColor;
void main() {
	outColor = vec4(u_wireColor, u_wireAlpha);
}`;

function parseLayers(root: HTMLElement): ArchLayerSpec[] {
	try {
		const raw = root.dataset.layers;
		if (raw) {
			const parsed = JSON.parse(raw);
			if (Array.isArray(parsed) && parsed.length > 0) {
				return parsed as ArchLayerSpec[];
			}
		}
	} catch {
		// Fall back cleanly
	}
	return [
		{
			id: 'core',
			shortLabel: 'Core',
			title: 'Core Leaves',
			modules: 'platform, capabilities, ipc, window, updater, bundler, confinement',
			summary: 'Pure V zero-cycle foundation.',
		},
	];
}

function buildCageSegments(sx: number, sy: number, sz: number): number[] {
	const hx = sx * 0.5;
	const hy = sy * 0.5;
	const hz = sz * 0.5;
	const c: Vec3[] = [
		[-hx, -hy, -hz],
		[hx, -hy, -hz],
		[hx, hy, -hz],
		[-hx, hy, -hz],
		[-hx, -hy, hz],
		[hx, -hy, hz],
		[hx, hy, hz],
		[-hx, hy, hz],
	];
	const edges: Array<[number, number]> = [
		[0, 1], [1, 2], [2, 3], [3, 0],
		[4, 5], [5, 6], [6, 7], [7, 4],
		[0, 4], [1, 5], [2, 6], [3, 7],
	];
	const out: number[] = [];
	for (const [a, b] of edges) {
		out.push(c[a][0], c[a][1], c[a][2], c[b][0], c[b][1], c[b][2]);
	}
	return out;
}

export function mountArchScene3d(root: HTMLElement): () => void {
	const layers = parseLayers(root);
	const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-arch-layer]'));
	const toggleBtn = root.querySelector<HTMLButtonElement>('[data-stage-toggle]');
	const readoutTitle = root.querySelector<HTMLElement>('[data-readout-title]');
	const readoutModules = root.querySelector<HTMLElement>('[data-readout-modules]');
	const readoutSummary = root.querySelector<HTMLElement>('[data-readout-summary]');
	let canvas = root.querySelector<HTMLCanvasElement>('canvas[data-3d-canvas]');

	let activeLayer = 0;
	let yaw = 0.62;
	let pitch = 0.42;
	let targetYaw = 0.62;
	let targetPitch = 0.42;
	let isDragging = false;
	let lastX = 0;
	let lastY = 0;

	let activeGl: WebGL2RenderingContext | null = null;
	let slabProg: WebGLProgram | null = null;
	let wireProg: WebGLProgram | null = null;
	let boxVao: ReturnType<typeof createVaoFromMesh> = null;
	let wireVao: WebGLVertexArrayObject | null = null;
	let wireVbo: WebGLBuffer | null = null;

	const cleanupGl = () => {
		if (activeGl && !activeGl.isContextLost()) {
			boxVao?.cleanup();
			if (wireVao) activeGl.deleteVertexArray(wireVao);
			if (wireVbo) activeGl.deleteBuffer(wireVbo);
			if (slabProg) activeGl.deleteProgram(slabProg);
			if (wireProg) activeGl.deleteProgram(wireProg);
		}
		boxVao = null;
		wireVao = null;
		wireVbo = null;
		slabProg = null;
		wireProg = null;
		activeGl = null;
	};

	const uSlab: Record<string, WebGLUniformLocation | null> = {};
	const uWire: Record<string, WebGLUniformLocation | null> = {};

	const updateReadout = (idx: number) => {
		const spec = layers[idx] ?? layers[0];
		if (readoutTitle) readoutTitle.textContent = spec.title;
		if (readoutModules) readoutModules.textContent = spec.modules;
		if (readoutSummary) readoutSummary.textContent = spec.summary;
		buttons.forEach((btn, i) => {
			const selected = i === idx;
			btn.setAttribute('aria-pressed', String(selected));
			btn.classList.toggle('is-active', selected);
		});
	};

	const focusLayer = (idx: number) => {
		const normalized = ((idx % layers.length) + layers.length) % layers.length;
		activeLayer = normalized;
		targetPitch = 0.25 + (normalized / Math.max(1, layers.length - 1)) * 0.28;
		updateReadout(normalized);
		lifecycle.requestRender();
	};

	const getLayerY = (idx: number, count: number): number => {
		const mid = (count - 1) * 0.5;
		return (idx - mid) * 0.58;
	};

	const syncToggleLabel = () => {
		if (!toggleBtn) return;
		const paused = lifecycle.isPaused || lifecycle.motion === 'reduced';
		toggleBtn.textContent = paused
			? toggleBtn.dataset.labelPlay || 'Play 3D'
			: toggleBtn.dataset.labelPause || 'Pause 3D';
		toggleBtn.setAttribute('aria-pressed', String(paused));
	};

	const onPointerDown = (ev: PointerEvent) => {
		if (!canvas) return;
		isDragging = true;
		lastX = ev.clientX;
		lastY = ev.clientY;
		canvas.setPointerCapture?.(ev.pointerId);
	};
	const onPointerMove = (ev: PointerEvent) => {
		if (!isDragging) return;
		const dx = ev.clientX - lastX;
		const dy = ev.clientY - lastY;
		lastX = ev.clientX;
		lastY = ev.clientY;
		targetYaw -= dx * 0.011;
		targetPitch = Math.max(-0.35, Math.min(1.0, targetPitch + dy * 0.009));
		lifecycle.requestRender();
	};
	const onPointerUp = (ev: PointerEvent) => {
		if (!isDragging) return;
		isDragging = false;
		canvas?.releasePointerCapture?.(ev.pointerId);
	};
	const onCanvasKeyDown = (e: KeyboardEvent) => {
		if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
			e.preventDefault();
			focusLayer(activeLayer + 1);
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
			e.preventDefault();
			focusLayer(activeLayer - 1);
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

	const lifecycle = initStageRuntime(root, 'arch-scene', {
		onInit(ctx: StageFrameContext) {
			if (ctx.mode !== 'webgl2' || !ctx.gl) return;
			const gl = ctx.gl;
			activeGl = gl;
			slabProg = createProgram(gl, SLAB_VS, SLAB_FS);
			wireProg = createProgram(gl, WIRE_VS, WIRE_FS);
			if (!slabProg || !wireProg) {
				cleanupGl();
				return false;
			}

			boxVao = createVaoFromMesh(gl, createBoxGeometry());
			wireVao = gl.createVertexArray();
			wireVbo = gl.createBuffer();
			if (!boxVao || !wireVao || !wireVbo) {
				cleanupGl();
				return false;
			}

			gl.bindVertexArray(wireVao);
			gl.bindBuffer(gl.ARRAY_BUFFER, wireVbo);
			gl.bufferData(gl.ARRAY_BUFFER, 256 * 3 * 4, gl.DYNAMIC_DRAW);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
			gl.bindVertexArray(null);

			for (const name of ['u_mvp', 'u_model', 'u_cameraPos', 'u_baseColor', 'u_edgeColor', 'u_focus', 'u_alpha']) {
				uSlab[name] = gl.getUniformLocation(slabProg, name);
			}
			for (const name of ['u_vp', 'u_wireColor', 'u_wireAlpha']) {
				uWire[name] = gl.getUniformLocation(wireProg, name);
			}
		},

		onRender(ctx: StageFrameContext) {
			if (ctx.motion === 'active' && !isDragging) {
				targetYaw += ctx.dtSec * 0.14;
			}
			const lerp = ctx.motion === 'active' ? Math.min(1, (ctx.dtSec || 0.016) * 7) : 1;
			yaw += (targetYaw - yaw) * lerp;
			pitch += (targetPitch - pitch) * lerp;

			const camDist = 5.6;
			const camPos: Vec3 = [
				Math.sin(yaw) * Math.cos(pitch) * camDist,
				Math.sin(pitch) * camDist + 0.15,
				Math.cos(yaw) * Math.cos(pitch) * camDist,
			];
			const view = mat4LookAt(camPos, [0, 0, 0], [0, 1, 0]);
			const proj = mat4Perspective(0.7, ctx.width / Math.max(1, ctx.height), 0.1, 40);
			const vp = mat4Multiply(proj, view);
			const t = ctx.motion === 'active' ? ctx.timeSec : 0.25;

			if (ctx.mode === 'webgl2' && ctx.gl && slabProg && wireProg && boxVao && wireVao && wireVbo) {
				const gl = ctx.gl;
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
				gl.enable(gl.DEPTH_TEST);
				gl.enable(gl.BLEND);
				gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

				// 1. Draw OS Confinement Cage wireframe + vertical acyclic DAG edges
				gl.useProgram(wireProg);
				gl.uniformMatrix4fv(uWire.u_vp, false, vp);
				gl.bindVertexArray(wireVao);
				gl.bindBuffer(gl.ARRAY_BUFFER, wireVbo);

				const cagePts = buildCageSegments(3.05, 3.25, 2.55);
				gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(cagePts));
				gl.uniform3fv(uWire.u_wireColor, ctx.theme.cobalt);
				gl.uniform1f(uWire.u_wireAlpha, ctx.theme.mode === 'dark' ? 0.42 : 0.34);
				gl.drawArrays(gl.LINES, 0, cagePts.length / 3);

				// Acyclic dependency pillars between layers
				const dagPts: number[] = [];
				const anchors: Array<[number, number]> = [
					[-0.78, -0.52],
					[0.78, -0.52],
					[-0.78, 0.52],
					[0.78, 0.52],
				];
				for (let i = 0; i < layers.length - 1; i += 1) {
					const y0 = getLayerY(i, layers.length);
					const y1 = getLayerY(i + 1, layers.length);
					for (const [ax, az] of anchors) {
						dagPts.push(ax, y0, az, ax, y1, az);
					}
				}
				gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(dagPts));
				gl.uniform3fv(uWire.u_wireColor, ctx.theme.fox);
				gl.uniform1f(uWire.u_wireAlpha, 0.58);
				gl.drawArrays(gl.LINES, 0, dagPts.length / 3);

				// 2. Draw 5 stacked module slabs (bottom-to-top, active slab emphasized)
				gl.useProgram(slabProg);
				gl.uniform3fv(uSlab.u_cameraPos, camPos);
				gl.bindVertexArray(boxVao.vao);

				for (let i = 0; i < layers.length; i += 1) {
					const selected = i === activeLayer;
					const y = getLayerY(i, layers.length) + (selected ? Math.sin(t * 2.0) * 0.03 : 0);
					const w = 2.35 - i * 0.14;
					const d = 1.75 - i * 0.1;
					const h = selected ? 0.24 : 0.18;
					const model = mat4Model(0, y, 0, 0, 0, selected ? w * 1.07 : w, h, selected ? d * 1.07 : d);
					const mvp = mat4Multiply(vp, model);

					gl.uniformMatrix4fv(uSlab.u_mvp, false, mvp);
					gl.uniformMatrix4fv(uSlab.u_model, false, model);
					gl.uniform3fv(
						uSlab.u_baseColor,
						selected
							? mixRgb(ctx.theme.fox, ctx.theme.surface, 0.15)
							: mixRgb(ctx.theme.cobalt, ctx.theme.muted, 0.35),
					);
					gl.uniform3fv(uSlab.u_edgeColor, selected ? ctx.theme.amber : ctx.theme.cobalt);
					gl.uniform1f(uSlab.u_focus, selected ? 1.0 : 0.15);
					gl.uniform1f(uSlab.u_alpha, selected ? 0.94 : 0.62);
					gl.drawElements(gl.TRIANGLES, boxVao.count, gl.UNSIGNED_SHORT, 0);
				}

				gl.bindVertexArray(null);
				return;
			}

			if (ctx.ctx2d) {
				renderArchCanvas2d(ctx, vp, layers, activeLayer, getLayerY);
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
		const onClick = () => focusLayer(idx);
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
				e.preventDefault();
				const next = (idx + 1) % buttons.length;
				buttons[next]?.focus();
				focusLayer(next);
			} else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
				e.preventDefault();
				const prev = (idx - 1 + buttons.length) % buttons.length;
				buttons[prev]?.focus();
				focusLayer(prev);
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

function renderArchCanvas2d(
	ctx: StageFrameContext,
	vp: Mat4,
	layers: ArchLayerSpec[],
	activeLayer: number,
	getLayerY: (idx: number, count: number) => number,
) {
	const g = ctx.ctx2d;
	if (!g) return;
	const { width, height, theme } = ctx;
	g.clearRect(0, 0, width, height);

	// Outer OS confinement cage
	const cageSegs = buildCageSegments(3.05, 3.25, 2.55);
	g.save();
	g.strokeStyle = rgbToCss(theme.cobalt, 0.35);
	g.lineWidth = 1;
	g.setLineDash([4, 4]);
	for (let i = 0; i < cageSegs.length; i += 6) {
		const a = projectPoint(vp, [cageSegs[i], cageSegs[i + 1], cageSegs[i + 2]], width, height);
		const b = projectPoint(vp, [cageSegs[i + 3], cageSegs[i + 4], cageSegs[i + 5]], width, height);
		if (a.visible && b.visible) {
			g.beginPath();
			g.moveTo(a.x, a.y);
			g.lineTo(b.x, b.y);
			g.stroke();
		}
	}
	g.restore();

	// Draw slabs bottom-to-top or sorted by center Z
	const slabs = layers.map((layer, i) => {
		const y = getLayerY(i, layers.length);
		const selected = i === activeLayer;
		const w = (2.35 - i * 0.14) * (selected ? 1.07 : 1.0);
		const d = (1.75 - i * 0.1) * (selected ? 1.07 : 1.0);
		const h = selected ? 0.24 : 0.18;
		const model = mat4Model(0, y, 0, 0, 0, w, h, d);
		const mvp = mat4Multiply(vp, model);
		const center = projectPoint(vp, [0, y, 0], width, height);
		return { layer, i, selected, mvp, z: center.z };
	});
	slabs.sort((a, b) => b.z - a.z);

	for (const slab of slabs) {
		const corners: Vec3[] = [
			[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
			[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
		];
		const pts = corners.map((c) => projectPoint(slab.mvp, c, width, height));
		const faces = [
			{ idx: [0, 1, 2, 3], shade: 0.72 },
			{ idx: [4, 5, 6, 7], shade: 0.98 },
			{ idx: [3, 2, 6, 7], shade: 1.12 },
			{ idx: [0, 1, 5, 4], shade: 0.66 },
			{ idx: [1, 2, 6, 5], shade: 0.88 },
			{ idx: [0, 3, 7, 4], shade: 0.8 },
		].sort(
			(a, b) =>
				b.idx.reduce((acc, id) => acc + pts[id].z, 0) / 4 -
				a.idx.reduce((acc, id) => acc + pts[id].z, 0) / 4,
		);

		const base = slab.selected ? theme.fox : theme.cobalt;
		const edge = slab.selected ? theme.amber : theme.ink;
		const alpha = slab.selected ? 0.94 : 0.55;

		for (const f of faces) {
			const p0 = pts[f.idx[0]];
			if (!p0.visible) continue;
			g.beginPath();
			g.moveTo(p0.x, p0.y);
			for (let k = 1; k < f.idx.length; k += 1) {
				g.lineTo(pts[f.idx[k]].x, pts[f.idx[k]].y);
			}
			g.closePath();
			const shaded: RgbTuple = [
				Math.min(1, base[0] * f.shade),
				Math.min(1, base[1] * f.shade),
				Math.min(1, base[2] * f.shade),
			];
			g.fillStyle = rgbToCss(shaded, alpha);
			g.fill();
			g.strokeStyle = rgbToCss(edge, slab.selected ? 0.95 : 0.45);
			g.lineWidth = slab.selected ? 1.5 : 1;
			g.stroke();
		}
	}
}
