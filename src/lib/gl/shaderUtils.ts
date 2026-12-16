export type RenderMode = 'webgl2' | 'canvas2d-fallback';
export type MotionMode = 'active' | 'reduced';
export type ThemeMode = 'light' | 'dark';

export type Vec3 = [number, number, number];
export type Mat4 = Float32Array;
export type RgbTuple = [number, number, number];

export interface StageThemePalette {
	mode: ThemeMode;
	bg: RgbTuple;
	surface: RgbTuple;
	muted: RgbTuple;
	ink: RgbTuple;
	inkSecondary: RgbTuple;
	fox: RgbTuple;
	foxText: RgbTuple;
	cobalt: RgbTuple;
	amber: RgbTuple;
	ok: RgbTuple;
	hairline: RgbTuple;
	css: {
		bg: string;
		surface: string;
		muted: string;
		ink: string;
		inkSecondary: string;
		fox: string;
		foxText: string;
		cobalt: string;
		amber: string;
		ok: string;
		hairline: string;
	};
}

export interface StageFrameContext {
	mode: RenderMode;
	motion: MotionMode;
	theme: StageThemePalette;
	gl: WebGL2RenderingContext | null;
	ctx2d: CanvasRenderingContext2D | null;
	width: number;
	height: number;
	dpr: number;
	timeSec: number;
	dtSec: number;
}

export interface StageLifecycle {
	readonly mode: RenderMode;
	readonly motion: MotionMode;
	readonly theme: StageThemePalette;
	readonly isPaused: boolean;
	getCanvas: () => HTMLCanvasElement | null;
	setPaused: (paused: boolean) => void;
	togglePaused: () => boolean;
	requestRender: () => void;
	destroy: () => void;
}

export interface StageHooks {
	onInit?: (ctx: StageFrameContext) => boolean | void;
	onResize?: (ctx: StageFrameContext) => void;
	onThemeChange?: (ctx: StageFrameContext) => void;
	onMotionChange?: (motion: MotionMode) => void;
	onCanvasReplaced?: (newCanvas: HTMLCanvasElement, oldCanvas: HTMLCanvasElement) => void;
	onRender: (ctx: StageFrameContext) => void;
	onDestroy?: () => void;
}

const LIGHT_DEFAULTS = {
	bg: '#f4f5f7',
	surface: '#ffffff',
	muted: '#e8ebef',
	ink: '#0f141d',
	inkSecondary: '#313d4f',
	fox: '#c23806',
	foxText: '#9e2c03',
	cobalt: '#194b8e',
	amber: '#9a5200',
	ok: '#0c5735',
	hairline: '#d2d8e2',
};

const DARK_DEFAULTS = {
	bg: '#080b10',
	surface: '#0f141d',
	muted: '#141b26',
	ink: '#f1f4f9',
	inkSecondary: '#c1ccd9',
	fox: '#ff7a45',
	foxText: '#ff966b',
	cobalt: '#6eb2ff',
	amber: '#f7b733',
	ok: '#6fe3ac',
	hairline: '#202b3a',
};

export function parseColorToRgb(raw: string, fallback: string): RgbTuple {
	const value = (raw || fallback).trim();
	if (value.startsWith('#')) {
		const hex = value.slice(1);
		if (hex.length === 3) {
			const r = parseInt(hex[0] + hex[0], 16) / 255;
			const g = parseInt(hex[1] + hex[1], 16) / 255;
			const b = parseInt(hex[2] + hex[2], 16) / 255;
			if (!Number.isNaN(r + g + b)) return [r, g, b];
		} else if (hex.length >= 6) {
			const r = parseInt(hex.slice(0, 2), 16) / 255;
			const g = parseInt(hex.slice(2, 4), 16) / 255;
			const b = parseInt(hex.slice(4, 6), 16) / 255;
			if (!Number.isNaN(r + g + b)) return [r, g, b];
		}
	}
	const rgbMatch = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
	if (rgbMatch) {
		return [
			Math.min(1, Math.max(0, Number(rgbMatch[1]) / 255)),
			Math.min(1, Math.max(0, Number(rgbMatch[2]) / 255)),
			Math.min(1, Math.max(0, Number(rgbMatch[3]) / 255)),
		];
	}
	if (value !== fallback) {
		return parseColorToRgb(fallback, '#000000');
	}
	return [0, 0, 0];
}

export function rgbToCss(rgb: RgbTuple, alpha = 1): string {
	const r = Math.round(Math.min(1, Math.max(0, rgb[0])) * 255);
	const g = Math.round(Math.min(1, Math.max(0, rgb[1])) * 255);
	const b = Math.round(Math.min(1, Math.max(0, rgb[2])) * 255);
	if (alpha >= 0.999) {
		return `rgb(${r}, ${g}, ${b})`;
	}
	return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

export function mixRgb(a: RgbTuple, b: RgbTuple, t: number): RgbTuple {
	const k = Math.min(1, Math.max(0, t));
	return [
		a[0] + (b[0] - a[0]) * k,
		a[1] + (b[1] - a[1]) * k,
		a[2] + (b[2] - a[2]) * k,
	];
}

export function readStageThemePalette(): StageThemePalette {
	const root = document.documentElement;
	const mode: ThemeMode =
		root.dataset.theme === 'dark' || root.classList.contains('dark') ? 'dark' : 'light';
	const defaults = mode === 'dark' ? DARK_DEFAULTS : LIGHT_DEFAULTS;
	const styles = getComputedStyle(root);

	const pick = (varName: string, fb: string): string => {
		const v = styles.getPropertyValue(varName).trim();
		return v || fb;
	};

	const css = {
		bg: pick('--bg-canvas', defaults.bg),
		surface: pick('--bg-surface', defaults.surface),
		muted: pick('--bg-muted', defaults.muted),
		ink: pick('--ink-primary', defaults.ink),
		inkSecondary: pick('--ink-secondary', defaults.inkSecondary),
		fox: pick('--accent-fox', defaults.fox),
		foxText: pick('--accent-fox-text', defaults.foxText),
		cobalt: pick('--accent-v', defaults.cobalt),
		amber: pick('--accent-amber', defaults.amber),
		ok: pick('--status-ok-ink', defaults.ok),
		hairline: pick('--border-hairline', defaults.hairline),
	};

	return {
		mode,
		bg: parseColorToRgb(css.bg, defaults.bg),
		surface: parseColorToRgb(css.surface, defaults.surface),
		muted: parseColorToRgb(css.muted, defaults.muted),
		ink: parseColorToRgb(css.ink, defaults.ink),
		inkSecondary: parseColorToRgb(css.inkSecondary, defaults.inkSecondary),
		fox: parseColorToRgb(css.fox, defaults.fox),
		foxText: parseColorToRgb(css.foxText, defaults.foxText),
		cobalt: parseColorToRgb(css.cobalt, defaults.cobalt),
		amber: parseColorToRgb(css.amber, defaults.amber),
		ok: parseColorToRgb(css.ok, defaults.ok),
		hairline: parseColorToRgb(css.hairline, defaults.hairline),
		css,
	};
}

export function probeWebGL2Silent(canvas: HTMLCanvasElement): WebGL2RenderingContext | null {
	const onCreationError = (ev: Event) => {
		ev.preventDefault();
	};
	canvas.addEventListener('webglcontextcreationerror', onCreationError, { once: true });
	try {
		const gl = canvas.getContext('webgl2', {
			alpha: true,
			antialias: true,
			powerPreference: 'high-performance',
			failIfMajorPerformanceCaveat: false,
		});
		if (!gl) return null;
		return gl;
	} catch {
		return null;
	} finally {
		canvas.removeEventListener('webglcontextcreationerror', onCreationError);
	}
}

export function compileShader(
	gl: WebGL2RenderingContext,
	type: number,
	source: string,
): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}

export function createProgram(
	gl: WebGL2RenderingContext,
	vertexSource: string,
	fragmentSource: string,
): WebGLProgram | null {
	const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
	if (!vs) return null;
	const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
	if (!fs) {
		gl.deleteShader(vs);
		return null;
	}
	const program = gl.createProgram();
	if (!program) {
		gl.deleteShader(vs);
		gl.deleteShader(fs);
		return null;
	}
	gl.attachShader(program, vs);
	gl.attachShader(program, fs);
	gl.linkProgram(program);
	gl.deleteShader(vs);
	gl.deleteShader(fs);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}
	return program;
}

export function initStageRuntime(
	root: HTMLElement,
	sceneName: string,
	hooks: StageHooks,
): StageLifecycle {
	if (!root.dataset['3dStage']) {
		root.dataset['3dStage'] = sceneName;
	}
	const initialCanvas = root.querySelector<HTMLCanvasElement>('canvas[data-3d-canvas]');
	if (!initialCanvas) {
		const fallbackTheme = readStageThemePalette();
		return {
			mode: 'canvas2d-fallback',
			motion: 'reduced',
			theme: fallbackTheme,
			isPaused: true,
			getCanvas: () => null,
			setPaused: () => {},
			togglePaused: () => true,
			requestRender: () => {},
			destroy: () => {},
		};
	}

	let canvas: HTMLCanvasElement = initialCanvas;
	let destroyed = false;
	let gl = probeWebGL2Silent(canvas);
	let mode: RenderMode = gl ? 'webgl2' : 'canvas2d-fallback';
	let ctx2d: CanvasRenderingContext2D | null = gl ? null : canvas.getContext('2d');
	let theme = readStageThemePalette();

	const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
	let userPaused = false;
	let isVisible = true;
	let needsRender = true;
	let rafId = 0;
	let lastTimestamp = 0;
	let simTimeSec = 0;
	let width = 1;
	let height = 1;
	let dpr = 1;

	const getMotionMode = (): MotionMode => (reducedMq.matches || userPaused ? 'reduced' : 'active');

	const syncDatasetAttrs = () => {
		canvas.dataset.renderMode = mode;
		canvas.dataset.motion = getMotionMode();
	};

	const syncCanvasSize = (): boolean => {
		const rect = canvas.getBoundingClientRect();
		const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
		const nextW = Math.max(1, Math.round(rect.width || canvas.clientWidth || root.clientWidth || 320));
		const nextH = Math.max(1, Math.round(rect.height || canvas.clientHeight || 240));
		const pixelW = Math.max(1, Math.round(nextW * nextDpr));
		const pixelH = Math.max(1, Math.round(nextH * nextDpr));
		const changed =
			canvas.width !== pixelW ||
			canvas.height !== pixelH ||
			width !== nextW ||
			height !== nextH ||
			dpr !== nextDpr;
		if (changed) {
			canvas.width = pixelW;
			canvas.height = pixelH;
			width = nextW;
			height = nextH;
			dpr = nextDpr;
		}
		return changed;
	};

	const buildFrameContext = (dtSec: number): StageFrameContext => ({
		mode,
		motion: getMotionMode(),
		theme,
		gl,
		ctx2d,
		width,
		height,
		dpr,
		timeSec: simTimeSec,
		dtSec,
	});

	let resizeObserver: ResizeObserver | null = null;

	const replaceBoundCanvas = (): HTMLCanvasElement => {
		const prevCanvas = canvas;
		const replacement = document.createElement('canvas');
		for (const attr of Array.from(prevCanvas.attributes)) {
			replacement.setAttribute(attr.name, attr.value);
		}
		replacement.width = prevCanvas.width;
		replacement.height = prevCanvas.height;
		prevCanvas.removeEventListener('webglcontextlost', onContextLost);
		prevCanvas.replaceWith(replacement);
		if (resizeObserver) {
			resizeObserver.unobserve(prevCanvas);
			resizeObserver.observe(replacement);
		}
		canvas = replacement;
		hooks.onCanvasReplaced?.(replacement, prevCanvas);
		return replacement;
	};

	const switchToCanvas2dFallback = () => {
		if (mode === 'canvas2d-fallback' && ctx2d) return;
		const hadWebglBound = gl !== null || mode === 'webgl2';
		gl = null;
		mode = 'canvas2d-fallback';
		if (hadWebglBound) {
			replaceBoundCanvas();
		}
		ctx2d = canvas.getContext('2d');
		syncDatasetAttrs();
		if (hooks.onInit) {
			hooks.onInit(buildFrameContext(0));
		}
		needsRender = true;
	};

	function onContextLost(ev: Event) {
		ev.preventDefault();
		if (rafId) {
			window.cancelAnimationFrame(rafId);
			rafId = 0;
		}
		switchToCanvas2dFallback();
		renderSingleFrame();
	}

	syncCanvasSize();
	syncDatasetAttrs();

	if (hooks.onInit) {
		const initOk = hooks.onInit(buildFrameContext(0));
		if (initOk === false && mode === 'webgl2') {
			switchToCanvas2dFallback();
		}
	}

	if (mode === 'webgl2') {
		canvas.addEventListener('webglcontextlost', onContextLost);
	}

	function renderSingleFrame(dtSec = 0) {
		if (destroyed) return;
		const resized = syncCanvasSize();
		const frameCtx = buildFrameContext(dtSec);
		if (resized && hooks.onResize) {
			hooks.onResize(frameCtx);
		}
		if (frameCtx.mode === 'webgl2' && frameCtx.gl) {
			frameCtx.gl.viewport(0, 0, canvas!.width, canvas!.height);
		} else if (frameCtx.ctx2d) {
			frameCtx.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
		hooks.onRender(frameCtx);
		needsRender = false;
	}

	function tick(now: number) {
		rafId = 0;
		if (destroyed) return;
		const motion = getMotionMode();
		if (motion === 'reduced' || !isVisible) {
			if (needsRender) {
				renderSingleFrame(0);
			}
			return;
		}
		const dtSec = lastTimestamp > 0 ? Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000)) : 1 / 60;
		lastTimestamp = now;
		simTimeSec += dtSec;
		renderSingleFrame(dtSec);
		rafId = window.requestAnimationFrame(tick);
	}

	function scheduleFrame(forceRender = false) {
		if (destroyed) return;
		if (forceRender) needsRender = true;
		const motion = getMotionMode();
		syncDatasetAttrs();
		if (motion === 'reduced' || !isVisible) {
			if (rafId) {
				window.cancelAnimationFrame(rafId);
				rafId = 0;
			}
			if (forceRender || needsRender) {
				renderSingleFrame(0);
			}
			return;
		}
		if (!rafId) {
			lastTimestamp = 0;
			rafId = window.requestAnimationFrame(tick);
		}
	}

	const mutationObserver = new MutationObserver(() => {
		const nextTheme = readStageThemePalette();
		theme = nextTheme;
		if (hooks.onThemeChange) {
			hooks.onThemeChange(buildFrameContext(0));
		}
		scheduleFrame(true);
	});
	mutationObserver.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-theme', 'class'],
	});

	const onReducedMotionChange = () => {
		syncDatasetAttrs();
		hooks.onMotionChange?.(getMotionMode());
		scheduleFrame(true);
	};
	reducedMq.addEventListener('change', onReducedMotionChange);

	if (typeof ResizeObserver !== 'undefined') {
		resizeObserver = new ResizeObserver(() => {
			if (syncCanvasSize() && hooks.onResize) {
				hooks.onResize(buildFrameContext(0));
			}
			scheduleFrame(true);
		});
		resizeObserver.observe(canvas);
	}

	let intersectionObserver: IntersectionObserver | null = null;
	if (typeof IntersectionObserver !== 'undefined') {
		intersectionObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.target === root || entry.target === canvas) {
						isVisible = entry.isIntersecting;
						if (isVisible) {
							scheduleFrame(true);
						} else if (rafId) {
							window.cancelAnimationFrame(rafId);
							rafId = 0;
						}
					}
				}
			},
			{ threshold: 0.01 },
		);
		intersectionObserver.observe(root);
	}

	// Render initial crisp frame synchronously so reduced-motion & initial paint are immediate
	renderSingleFrame(0);
	if (getMotionMode() === 'active' && isVisible) {
		scheduleFrame(false);
	}

	return {
		get mode() {
			return mode;
		},
		get motion() {
			return getMotionMode();
		},
		get theme() {
			return theme;
		},
		get isPaused() {
			return userPaused;
		},
		getCanvas() {
			return canvas;
		},
		setPaused(paused: boolean) {
			userPaused = paused;
			scheduleFrame(true);
			hooks.onMotionChange?.(getMotionMode());
		},
		togglePaused() {
			userPaused = !userPaused;
			scheduleFrame(true);
			hooks.onMotionChange?.(getMotionMode());
			return userPaused;
		},
		requestRender() {
			scheduleFrame(true);
		},
		destroy() {
			destroyed = true;
			if (rafId) {
				window.cancelAnimationFrame(rafId);
				rafId = 0;
			}
			canvas.removeEventListener('webglcontextlost', onContextLost);
			reducedMq.removeEventListener('change', onReducedMotionChange);
			mutationObserver.disconnect();
			resizeObserver?.disconnect();
			intersectionObserver?.disconnect();
			hooks.onDestroy?.();
		},
	};
}

// ---------------------------------------------------------------------------
// Minimal Zero-Dependency 3D Matrix & Geometry Utilities
// ---------------------------------------------------------------------------

export function mat4Identity(): Mat4 {
	const m = new Float32Array(16);
	m[0] = 1;
	m[5] = 1;
	m[10] = 1;
	m[15] = 1;
	return m;
}

export function mat4Multiply(a: Mat4, b: Mat4): Mat4 {
	const out = new Float32Array(16);
	for (let col = 0; col < 4; col += 1) {
		const b0 = b[col * 4];
		const b1 = b[col * 4 + 1];
		const b2 = b[col * 4 + 2];
		const b3 = b[col * 4 + 3];
		out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
		out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
		out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
		out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
	}
	return out;
}

export function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Mat4 {
	const f = 1.0 / Math.tan(fovRad / 2);
	const nf = 1 / (near - far);
	const out = new Float32Array(16);
	out[0] = f / Math.max(0.01, aspect);
	out[5] = f;
	out[10] = (far + near) * nf;
	out[11] = -1;
	out[14] = 2 * far * near * nf;
	return out;
}

export function mat4LookAt(eye: Vec3, center: Vec3, up: Vec3): Mat4 {
	let zx = eye[0] - center[0];
	let zy = eye[1] - center[1];
	let zz = eye[2] - center[2];
	let len = Math.hypot(zx, zy, zz) || 1;
	zx /= len;
	zy /= len;
	zz /= len;

	let xx = up[1] * zz - up[2] * zy;
	let xy = up[2] * zx - up[0] * zz;
	let xz = up[0] * zy - up[1] * zx;
	len = Math.hypot(xx, xy, xz) || 1;
	xx /= len;
	xy /= len;
	xz /= len;

	const yx = zy * xz - zz * xy;
	const yy = zz * xx - zx * xz;
	const yz = zx * xy - zy * xx;

	const out = new Float32Array(16);
	out[0] = xx;
	out[1] = yx;
	out[2] = zx;
	out[3] = 0;
	out[4] = xy;
	out[5] = yy;
	out[6] = zy;
	out[7] = 0;
	out[8] = xz;
	out[9] = yz;
	out[10] = zz;
	out[11] = 0;
	out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
	out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
	out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
	out[15] = 1;
	return out;
}

export function mat4Translation(x: number, y: number, z: number): Mat4 {
	const out = mat4Identity();
	out[12] = x;
	out[13] = y;
	out[14] = z;
	return out;
}

export function mat4Scale(x: number, y: number, z: number): Mat4 {
	const out = mat4Identity();
	out[0] = x;
	out[5] = y;
	out[10] = z;
	return out;
}

export function mat4RotationY(rad: number): Mat4 {
	const c = Math.cos(rad);
	const s = Math.sin(rad);
	const out = mat4Identity();
	out[0] = c;
	out[2] = -s;
	out[8] = s;
	out[10] = c;
	return out;
}

export function mat4RotationX(rad: number): Mat4 {
	const c = Math.cos(rad);
	const s = Math.sin(rad);
	const out = mat4Identity();
	out[5] = c;
	out[6] = s;
	out[9] = -s;
	out[10] = c;
	return out;
}

export function mat4Model(
	tx: number,
	ty: number,
	tz: number,
	rx: number,
	ry: number,
	sx: number,
	sy: number,
	sz: number,
): Mat4 {
	const t = mat4Translation(tx, ty, tz);
	const r = mat4Multiply(mat4RotationY(ry), mat4RotationX(rx));
	const s = mat4Scale(sx, sy, sz);
	return mat4Multiply(t, mat4Multiply(r, s));
}

export function transformVec3(m: Mat4, v: Vec3): Vec3 {
	const w = m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15] || 1;
	return [
		(m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12]) / w,
		(m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13]) / w,
		(m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]) / w,
	];
}

export interface ProjectedPoint {
	x: number;
	y: number;
	z: number;
	visible: boolean;
}

export function projectPoint(mvp: Mat4, p: Vec3, width: number, height: number): ProjectedPoint {
	const cx = mvp[0] * p[0] + mvp[4] * p[1] + mvp[8] * p[2] + mvp[12];
	const cy = mvp[1] * p[0] + mvp[5] * p[1] + mvp[9] * p[2] + mvp[13];
	const cz = mvp[2] * p[0] + mvp[6] * p[1] + mvp[10] * p[2] + mvp[14];
	const cw = mvp[3] * p[0] + mvp[7] * p[1] + mvp[11] * p[2] + mvp[15];
	if (cw <= 0.05) {
		return { x: 0, y: 0, z: 999, visible: false };
	}
	const ndcX = cx / cw;
	const ndcY = cy / cw;
	const ndcZ = cz / cw;
	return {
		x: (ndcX * 0.5 + 0.5) * width,
		y: (1 - (ndcY * 0.5 + 0.5)) * height,
		z: ndcZ,
		visible: true,
	};
}

export interface MeshGeometry {
	positions: Float32Array;
	normals: Float32Array;
	indices: Uint16Array;
}

export function createBoxGeometry(): MeshGeometry {
	// 24 vertices (4 per face, flat normals for crisp stylized studio shading)
	const positions = new Float32Array([
		// +Z front
		-0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
		// -Z back
		0.5, -0.5, -0.5, -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5,
		// +Y top
		-0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, -0.5, -0.5, 0.5, -0.5,
		// -Y bottom
		-0.5, -0.5, -0.5, 0.5, -0.5, -0.5, 0.5, -0.5, 0.5, -0.5, -0.5, 0.5,
		// +X right
		0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5, 0.5, 0.5,
		// -X left
		-0.5, -0.5, -0.5, -0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5, -0.5,
	]);

	const normals = new Float32Array([
		0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
		0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1,
		0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
		0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0,
		1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
		-1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0, 0,
	]);

	const indices = new Uint16Array([
		0, 1, 2, 0, 2, 3,
		4, 5, 6, 4, 6, 7,
		8, 9, 10, 8, 10, 11,
		12, 13, 14, 12, 14, 15,
		16, 17, 18, 16, 18, 19,
		20, 21, 22, 20, 22, 23,
	]);

	return { positions, normals, indices };
}

export function createOctahedronGeometry(): MeshGeometry {
	const top: Vec3 = [0, 0.68, 0];
	const bot: Vec3 = [0, -0.68, 0];
	const ring: Vec3[] = [
		[0.54, 0, 0],
		[0, 0, 0.54],
		[-0.54, 0, 0],
		[0, 0, -0.54],
	];

	const posList: number[] = [];
	const normList: number[] = [];
	const idxList: number[] = [];
	let vIdx = 0;

	const pushTri = (a: Vec3, b: Vec3, c: Vec3) => {
		const ux = b[0] - a[0];
		const uy = b[1] - a[1];
		const uz = b[2] - a[2];
		const vx = c[0] - a[0];
		const vy = c[1] - a[1];
		const vz = c[2] - a[2];
		let nx = uy * vz - uz * vy;
		let ny = uz * vx - ux * vz;
		let nz = ux * vy - uy * vx;
		const len = Math.hypot(nx, ny, nz) || 1;
		nx /= len;
		ny /= len;
		nz /= len;

		posList.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
		normList.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
		idxList.push(vIdx, vIdx + 1, vIdx + 2);
		vIdx += 3;
	};

	for (let i = 0; i < 4; i += 1) {
		const next = (i + 1) % 4;
		pushTri(top, ring[next], ring[i]);
		pushTri(bot, ring[i], ring[next]);
	}

	return {
		positions: new Float32Array(posList),
		normals: new Float32Array(normList),
		indices: new Uint16Array(idxList),
	};
}

export function createVaoFromMesh(
	gl: WebGL2RenderingContext,
	mesh: MeshGeometry,
): { vao: WebGLVertexArrayObject; count: number; cleanup: () => void } | null {
	const vao = gl.createVertexArray();
	const posBuf = gl.createBuffer();
	const normBuf = gl.createBuffer();
	const idxBuf = gl.createBuffer();
	if (!vao || !posBuf || !normBuf || !idxBuf) {
		if (vao) gl.deleteVertexArray(vao);
		if (posBuf) gl.deleteBuffer(posBuf);
		if (normBuf) gl.deleteBuffer(normBuf);
		if (idxBuf) gl.deleteBuffer(idxBuf);
		return null;
	}

	gl.bindVertexArray(vao);

	gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
	gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

	gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
	gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(1);
	gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

	gl.bindVertexArray(null);

	return {
		vao,
		count: mesh.indices.length,
		cleanup: () => {
			gl.deleteVertexArray(vao);
			gl.deleteBuffer(posBuf);
			gl.deleteBuffer(normBuf);
			gl.deleteBuffer(idxBuf);
		},
	};
}
