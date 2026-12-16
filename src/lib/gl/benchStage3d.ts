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

export type BenchMetricKey = 'devWorkspace' | 'binarySize' | 'cleanBuild' | 'dezCache';

export interface BenchFrameworkEntry {
	id: string;
	name: string;
	values: Record<BenchMetricKey, number | null>;
	labels: Record<BenchMetricKey, string>;
	notes: Record<BenchMetricKey, string>;
}

export interface BenchStagePayload {
	metrics: Array<{
		key: BenchMetricKey;
		label: string;
		unitNote: string;
	}>;
	frameworks: BenchFrameworkEntry[];
}

const TOWER_VS = `#version 300 es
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

const TOWER_FS = `#version 300 es
precision highp float;

in vec3 v_worldPos;
in vec3 v_worldNorm;
in vec3 v_localPos;
out vec4 outColor;

uniform vec3 u_cameraPos;
uniform vec3 u_baseColor;
uniform vec3 u_rimColor;
uniform float u_selected;
uniform float u_alpha;

void main() {
	vec3 N = normalize(v_worldNorm);
	vec3 V = normalize(u_cameraPos - v_worldPos);
	vec3 L = normalize(vec3(3.2, 6.0, 4.2));

	float diff = max(dot(N, L), 0.0);
	vec3 H = normalize(L + V);
	float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.45;
	float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

	// Studio height-gradient & top bevel highlight
	float topBand = smoothstep(0.32, 0.5, v_localPos.y);
	vec3 col = u_baseColor * (0.35 + diff * 0.65 + topBand * 0.14) + vec3(spec);
	col += u_rimColor * (fresnel * (0.38 + 0.62 * u_selected) + topBand * 0.16 * u_selected);
	outColor = vec4(col, u_alpha);
}`;

const GRID_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a_pos;
uniform mat4 u_vp;
void main() {
	gl_Position = u_vp * vec4(a_pos, 1.0);
}`;

const GRID_FS = `#version 300 es
precision highp float;
uniform vec3 u_gridColor;
uniform float u_gridAlpha;
out vec4 outColor;
void main() {
	outColor = vec4(u_gridColor, u_gridAlpha);
}`;

function parsePayload(root: HTMLElement): BenchStagePayload {
	try {
		const raw = root.dataset.metrics;
		if (raw) {
			const parsed = JSON.parse(raw) as BenchStagePayload;
			if (parsed && Array.isArray(parsed.frameworks) && Array.isArray(parsed.metrics)) {
				return parsed;
			}
		}
	} catch {
		// Fall back cleanly
	}
	return {
		metrics: [{ key: 'devWorkspace', label: 'Dev Workspace', unitNote: '' }],
		frameworks: [],
	};
}

export function mountBenchStage3d(root: HTMLElement): () => void {
	const payload = parsePayload(root);
	const metricBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bench-metric]'));
	const fwBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-bench-fw]'));
	const toggleBtn = root.querySelector<HTMLButtonElement>('[data-stage-toggle]');
	const readoutTitle = root.querySelector<HTMLElement>('[data-readout-title]');
	const readoutValue = root.querySelector<HTMLElement>('[data-readout-value]');
	const readoutNote = root.querySelector<HTMLElement>('[data-readout-note]');
	let canvas = root.querySelector<HTMLCanvasElement>('canvas[data-3d-canvas]');

	let activeMetric: BenchMetricKey = payload.metrics[0]?.key ?? 'devWorkspace';
	let activeFwIdx = 0;

	let yaw = 0.48;
	let pitch = 0.36;
	let targetYaw = 0.48;
	let targetPitch = 0.36;
	let isDragging = false;
	let lastX = 0;
	let lastY = 0;

	const currentHeights = payload.frameworks.map(() => 0.4);
	const targetHeights = payload.frameworks.map(() => 0.4);

	let activeGl: WebGL2RenderingContext | null = null;
	let towerProg: WebGLProgram | null = null;
	let gridProg: WebGLProgram | null = null;
	let boxVao: ReturnType<typeof createVaoFromMesh> = null;
	let gridVao: WebGLVertexArrayObject | null = null;
	let gridVbo: WebGLBuffer | null = null;
	let gridVertCount = 0;

	const cleanupGl = () => {
		if (activeGl && !activeGl.isContextLost()) {
			boxVao?.cleanup();
			if (gridVao) activeGl.deleteVertexArray(gridVao);
			if (gridVbo) activeGl.deleteBuffer(gridVbo);
			if (towerProg) activeGl.deleteProgram(towerProg);
			if (gridProg) activeGl.deleteProgram(gridProg);
		}
		boxVao = null;
		gridVao = null;
		gridVbo = null;
		towerProg = null;
		gridProg = null;
		activeGl = null;
	};

	const uTower: Record<string, WebGLUniformLocation | null> = {};
	const uGrid: Record<string, WebGLUniformLocation | null> = {};

	const computeTargetHeights = (metricKey: BenchMetricKey) => {
		const nums = payload.frameworks
			.map((fw) => fw.values[metricKey])
			.filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0);
		const maxVal = nums.length > 0 ? Math.max(...nums) : 1;

		payload.frameworks.forEach((fw, i) => {
			const val = fw.values[metricKey];
			if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
				targetHeights[i] = 0.08;
			} else {
				const norm = Math.max(0.04, val / maxVal);
				targetHeights[i] = 0.18 + norm * 2.55;
			}
		});
	};

	const updateReadout = () => {
		const fw = payload.frameworks[activeFwIdx];
		const metricMeta = payload.metrics.find((m) => m.key === activeMetric);
		if (fw && metricMeta) {
			if (readoutTitle) readoutTitle.textContent = `${fw.name} · ${metricMeta.label}`;
			if (readoutValue) readoutValue.textContent = fw.labels[activeMetric] ?? '';
			if (readoutNote) readoutNote.textContent = fw.notes[activeMetric] || metricMeta.unitNote;
		}
		metricBtns.forEach((btn) => {
			const selected = btn.dataset.benchMetric === activeMetric;
			btn.setAttribute('aria-pressed', String(selected));
			btn.classList.toggle('is-active', selected);
		});
		fwBtns.forEach((btn, i) => {
			const selected = i === activeFwIdx;
			btn.setAttribute('aria-pressed', String(selected));
			btn.classList.toggle('is-active', selected);
		});
	};

	computeTargetHeights(activeMetric);
	for (let i = 0; i < currentHeights.length; i += 1) {
		currentHeights[i] = targetHeights[i];
	}

	const getTowerX = (i: number, count: number): number => {
		const spacing = 1.05;
		const mid = (count - 1) * 0.5;
		return (i - mid) * spacing;
	};

	const selectMetric = (key: BenchMetricKey) => {
		activeMetric = key;
		computeTargetHeights(key);
		if (lifecycle.motion === 'reduced') {
			for (let i = 0; i < currentHeights.length; i += 1) {
				currentHeights[i] = targetHeights[i];
			}
		}
		updateReadout();
		lifecycle.requestRender();
	};

	const selectFramework = (idx: number) => {
		if (payload.frameworks.length === 0) return;
		activeFwIdx = ((idx % payload.frameworks.length) + payload.frameworks.length) % payload.frameworks.length;
		updateReadout();
		lifecycle.requestRender();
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
		targetPitch = Math.max(0.05, Math.min(1.05, targetPitch + dy * 0.008));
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
			selectFramework(activeFwIdx + 1);
		} else if (e.key === 'ArrowLeft') {
			e.preventDefault();
			selectFramework(activeFwIdx - 1);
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

	const lifecycle = initStageRuntime(root, 'bench-stage', {
		onInit(ctx: StageFrameContext) {
			if (ctx.mode !== 'webgl2' || !ctx.gl) return;
			const gl = ctx.gl;
			activeGl = gl;
			towerProg = createProgram(gl, TOWER_VS, TOWER_FS);
			gridProg = createProgram(gl, GRID_VS, GRID_FS);
			if (!towerProg || !gridProg) {
				cleanupGl();
				return false;
			}

			boxVao = createVaoFromMesh(gl, createBoxGeometry());
			gridVao = gl.createVertexArray();
			gridVbo = gl.createBuffer();
			if (!boxVao || !gridVao || !gridVbo) {
				cleanupGl();
				return false;
			}

			const gridLines: number[] = [];
			const extentX = 3.2;
			const extentZ = 1.8;
			for (let gx = -3; gx <= 3; gx += 1) {
				const x = gx * 1.05;
				gridLines.push(x, 0, -extentZ, x, 0, extentZ);
			}
			for (let gz = -2; gz <= 2; gz += 1) {
				const z = gz * 0.9;
				gridLines.push(-extentX, 0, z, extentX, 0, z);
			}
			gridVertCount = gridLines.length / 3;

			gl.bindVertexArray(gridVao);
			gl.bindBuffer(gl.ARRAY_BUFFER, gridVbo);
			gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gridLines), gl.STATIC_DRAW);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
			gl.bindVertexArray(null);

			for (const name of ['u_mvp', 'u_model', 'u_cameraPos', 'u_baseColor', 'u_rimColor', 'u_selected', 'u_alpha']) {
				uTower[name] = gl.getUniformLocation(towerProg, name);
			}
			for (const name of ['u_vp', 'u_gridColor', 'u_gridAlpha']) {
				uGrid[name] = gl.getUniformLocation(gridProg, name);
			}
		},

		onRender(ctx: StageFrameContext) {
			if (ctx.motion === 'active' && !isDragging) {
				targetYaw += ctx.dtSec * 0.08;
			}
			const camLerp = ctx.motion === 'active' ? Math.min(1, (ctx.dtSec || 0.016) * 7) : 1;
			yaw += (targetYaw - yaw) * camLerp;
			pitch += (targetPitch - pitch) * camLerp;

			const heightLerp = ctx.motion === 'active' ? Math.min(1, (ctx.dtSec || 0.016) * 9) : 1;
			for (let i = 0; i < currentHeights.length; i += 1) {
				currentHeights[i] += (targetHeights[i] - currentHeights[i]) * heightLerp;
			}

			const camDist = 6.2;
			const camPos: Vec3 = [
				Math.sin(yaw) * Math.cos(pitch) * camDist,
				Math.sin(pitch) * camDist + 1.25,
				Math.cos(yaw) * Math.cos(pitch) * camDist,
			];
			const view = mat4LookAt(camPos, [0, 0.95, 0], [0, 1, 0]);
			const proj = mat4Perspective(0.68, ctx.width / Math.max(1, ctx.height), 0.1, 40);
			const vp = mat4Multiply(proj, view);

			if (ctx.mode === 'webgl2' && ctx.gl && towerProg && gridProg && boxVao && gridVao) {
				const gl = ctx.gl;
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
				gl.enable(gl.DEPTH_TEST);
				gl.enable(gl.BLEND);
				gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

				// Base measurement grid
				gl.useProgram(gridProg);
				gl.uniformMatrix4fv(uGrid.u_vp, false, vp);
				gl.uniform3fv(uGrid.u_gridColor, ctx.theme.cobalt);
				gl.uniform1f(uGrid.u_gridAlpha, ctx.theme.mode === 'dark' ? 0.34 : 0.24);
				gl.bindVertexArray(gridVao);
				gl.drawArrays(gl.LINES, 0, gridVertCount);

				// 5 Monoliths
				gl.useProgram(towerProg);
				gl.uniform3fv(uTower.u_cameraPos, camPos);
				gl.bindVertexArray(boxVao.vao);

				const count = payload.frameworks.length;
				for (let i = 0; i < count; i += 1) {
					const fw = payload.frameworks[i];
					const h = currentHeights[i];
					const x = getTowerX(i, count);
					const selected = i === activeFwIdx;
					const isVulpi = fw.id === 'vulpi';
					const hasVal = typeof fw.values[activeMetric] === 'number' && (fw.values[activeMetric] ?? 0) > 0;

					const w = selected ? 0.68 : 0.56;
					const model = mat4Model(x, h * 0.5, 0, 0, 0, w, h, w);
					const mvp = mat4Multiply(vp, model);

					const baseCol = isVulpi
						? ctx.theme.fox
						: hasVal
							? mixRgb(ctx.theme.cobalt, ctx.theme.muted, 0.32)
							: ctx.theme.hairline;
					const rimCol = isVulpi || selected ? ctx.theme.amber : ctx.theme.cobalt;

					gl.uniformMatrix4fv(uTower.u_mvp, false, mvp);
					gl.uniformMatrix4fv(uTower.u_model, false, model);
					gl.uniform3fv(uTower.u_baseColor, baseCol);
					gl.uniform3fv(uTower.u_rimColor, rimCol);
					gl.uniform1f(uTower.u_selected, selected ? 1.0 : 0.2);
					gl.uniform1f(uTower.u_alpha, hasVal ? 0.96 : 0.45);
					gl.drawElements(gl.TRIANGLES, boxVao.count, gl.UNSIGNED_SHORT, 0);
				}

				gl.bindVertexArray(null);
				return;
			}

			if (ctx.ctx2d) {
				renderBenchCanvas2d(ctx, vp, payload.frameworks, currentHeights, activeMetric, activeFwIdx, getTowerX);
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
	updateReadout();
	syncToggleLabel();

	const onToggleClick = () => {
		lifecycle.togglePaused();
		syncToggleLabel();
	};
	toggleBtn?.addEventListener('click', onToggleClick);

	const metricHandlers: Array<{ btn: HTMLButtonElement; onClick: () => void }> = [];
	metricBtns.forEach((btn) => {
		const onClick = () => {
			const key = btn.dataset.benchMetric as BenchMetricKey | undefined;
			if (key) selectMetric(key);
		};
		btn.addEventListener('click', onClick);
		metricHandlers.push({ btn, onClick });
	});

	const fwHandlers: Array<{ btn: HTMLButtonElement; onClick: () => void; onKeyDown: (e: KeyboardEvent) => void }> = [];
	fwBtns.forEach((btn, idx) => {
		const onClick = () => selectFramework(idx);
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'ArrowRight') {
				e.preventDefault();
				const next = (idx + 1) % fwBtns.length;
				fwBtns[next]?.focus();
				selectFramework(next);
			} else if (e.key === 'ArrowLeft') {
				e.preventDefault();
				const prev = (idx - 1 + fwBtns.length) % fwBtns.length;
				fwBtns[prev]?.focus();
				selectFramework(prev);
			}
		};
		btn.addEventListener('click', onClick);
		btn.addEventListener('keydown', onKeyDown);
		fwHandlers.push({ btn, onClick, onKeyDown });
	});

	bindCanvasEvents(canvas);

	return () => {
		toggleBtn?.removeEventListener('click', onToggleClick);
		metricHandlers.forEach(({ btn, onClick }) => btn.removeEventListener('click', onClick));
		fwHandlers.forEach(({ btn, onClick, onKeyDown }) => {
			btn.removeEventListener('click', onClick);
			btn.removeEventListener('keydown', onKeyDown);
		});
		unbindCanvasEvents(canvas);
		lifecycle.destroy();
	};
}

function renderBenchCanvas2d(
	ctx: StageFrameContext,
	vp: Mat4,
	frameworks: BenchFrameworkEntry[],
	heights: number[],
	activeMetric: BenchMetricKey,
	activeFwIdx: number,
	getTowerX: (i: number, count: number) => number,
) {
	const g = ctx.ctx2d;
	if (!g) return;
	const { width, height, theme } = ctx;
	g.clearRect(0, 0, width, height);

	// Floor grid
	g.strokeStyle = rgbToCss(theme.cobalt, 0.28);
	g.lineWidth = 1;
	for (let gx = -3; gx <= 3; gx += 1) {
		const a = projectPoint(vp, [gx * 1.05, 0, -1.8], width, height);
		const b = projectPoint(vp, [gx * 1.05, 0, 1.8], width, height);
		if (a.visible && b.visible) {
			g.beginPath();
			g.moveTo(a.x, a.y);
			g.lineTo(b.x, b.y);
			g.stroke();
		}
	}
	for (let gz = -2; gz <= 2; gz += 1) {
		const a = projectPoint(vp, [-3.2, 0, gz * 0.9], width, height);
		const b = projectPoint(vp, [3.2, 0, gz * 0.9], width, height);
		if (a.visible && b.visible) {
			g.beginPath();
			g.moveTo(a.x, a.y);
			g.lineTo(b.x, b.y);
			g.stroke();
		}
	}

	const count = frameworks.length;
	const sorted = frameworks
		.map((fw, i) => {
			const x = getTowerX(i, count);
			const h = heights[i] ?? 0.2;
			const center = projectPoint(vp, [x, h * 0.5, 0], width, height);
			return { fw, i, x, h, z: center.z };
		})
		.sort((a, b) => b.z - a.z);

	for (const item of sorted) {
		const selected = item.i === activeFwIdx;
		const isVulpi = item.fw.id === 'vulpi';
		const hasVal = typeof item.fw.values[activeMetric] === 'number' && (item.fw.values[activeMetric] ?? 0) > 0;
		const w = selected ? 0.68 : 0.56;
		const model = mat4Model(item.x, item.h * 0.5, 0, 0, 0, w, item.h, w);
		const mvp = mat4Multiply(vp, model);

		const corners: Vec3[] = [
			[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
			[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
		];
		const pts = corners.map((c) => projectPoint(mvp, c, width, height));
		const faces = [
			{ idx: [0, 1, 2, 3], shade: 0.72 },
			{ idx: [4, 5, 6, 7], shade: 1.0 },
			{ idx: [3, 2, 6, 7], shade: 1.14 },
			{ idx: [0, 1, 5, 4], shade: 0.65 },
			{ idx: [1, 2, 6, 5], shade: 0.88 },
			{ idx: [0, 3, 7, 4], shade: 0.8 },
		].sort(
			(a, b) =>
				b.idx.reduce((acc, id) => acc + pts[id].z, 0) / 4 -
				a.idx.reduce((acc, id) => acc + pts[id].z, 0) / 4,
		);

		const base = isVulpi ? theme.fox : hasVal ? theme.cobalt : theme.hairline;
		const stroke = selected || isVulpi ? theme.amber : theme.ink;
		const alpha = hasVal ? 0.94 : 0.45;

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
			g.strokeStyle = rgbToCss(stroke, selected ? 0.95 : 0.45);
			g.lineWidth = selected ? 1.5 : 1;
			g.stroke();
		}

		// Label above tower
		const topPt = projectPoint(vp, [item.x, item.h + 0.25, 0], width, height);
		if (topPt.visible) {
			g.font = selected ? '700 11px "JetBrains Mono", monospace' : '600 10px "JetBrains Mono", monospace';
			g.textAlign = 'center';
			g.fillStyle = rgbToCss(isVulpi ? theme.foxText : theme.ink, selected ? 1 : 0.85);
			g.fillText(item.fw.name, topPt.x, topPt.y);
		}
	}
}
