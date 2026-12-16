import { createProgram, initStageRuntime, rgbToCss, type StageFrameContext } from './shaderUtils';

const VERTEX_SHADER = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_pos;
out vec2 v_uv;
void main() {
	v_uv = a_pos * 0.5 + 0.5;
	gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 outColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_parallax;
uniform vec3 u_fox;
uniform vec3 u_cobalt;
uniform vec3 u_gridInk;
uniform float u_isDark;
uniform float u_intensity;

vec2 hash22(vec2 p) {
	p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
	return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise2d(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = dot(hash22(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
	float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
	float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
	float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float causticLayer(vec2 uv, float t) {
	float n1 = noise2d(uv * 2.4 + vec2(t * 0.08, -t * 0.06));
	float n2 = noise2d(uv * 4.1 - vec2(t * 0.05, t * 0.07));
	float ridge = 1.0 - abs(n1 * 0.65 + n2 * 0.35);
	return pow(clamp(ridge, 0.0, 1.0), 3.2);
}

float gridFactor(vec2 coord, float widthScale) {
	vec2 deriv = fwidth(coord) * widthScale;
	vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(deriv, vec2(0.0001));
	float line = min(grid.x, grid.y);
	return 1.0 - min(line, 1.0);
}

void main() {
	vec2 uv = v_uv + u_parallax;
	float aspect = u_resolution.x / max(1.0, u_resolution.y);

	// Perspective blueprint coordinate plane receding toward upper horizon
	vec2 centered = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
	float horizon = 0.68;
	float depth = max(0.18, horizon - centered.y);
	vec2 planeUv = vec2(centered.x / depth, 1.0 / depth);
	planeUv *= 1.65;
	planeUv.y += u_time * 0.045;

	float minorGrid = gridFactor(planeUv * 2.0, 1.05);
	float majorGrid = gridFactor(planeUv * 0.5, 1.35);

	// Fade grid smoothly at edges and near top copy zone for >= 12:1 text contrast
	float verticalMask = smoothstep(0.95, 0.15, uv.y) * smoothstep(0.0, 0.18, uv.y);
	float radialMask = 1.0 - smoothstep(0.35, 1.15, length((v_uv - 0.5) * vec2(1.0, 0.85)));
	float gridAlpha = (minorGrid * 0.28 + majorGrid * 0.62) * verticalMask * (0.45 + 0.55 * radialMask);

	// Dual Foxfire & Cobalt soft procedural caustics
	vec2 causticUv = vec2(centered.x * 1.15, centered.y * 1.15);
	float cFox = causticLayer(causticUv + vec2(0.35, -0.15), u_time);
	float cCob = causticLayer(causticUv * 1.1 - vec2(0.45, 0.25), u_time * 0.85);

	float foxGlow = exp(-dot(v_uv - vec2(0.84, 0.78), v_uv - vec2(0.84, 0.78)) * 3.4);
	float cobGlow = exp(-dot(v_uv - vec2(0.14, 0.22), v_uv - vec2(0.14, 0.22)) * 3.0);

	// Subtle retrofuturistic floating cyan/amber energy particles
	vec2 pGrid = v_uv * vec2(18.0 * aspect, 18.0) - vec2(0.0, u_time * 0.24);
	vec2 pCell = floor(pGrid);
	vec2 pFrac = fract(pGrid) - 0.5;
	vec2 pSeed = hash22(pCell);
	vec2 pOff = pSeed * 0.32;
	float pDist = length(pFrac - pOff);
	float pPulse = 0.55 + 0.45 * sin(u_time * 1.4 + pSeed.x * 6.2831);
	float pDot = smoothstep(0.085, 0.012, pDist) * step(0.42, fract(pSeed.y * 19.37)) * pPulse;
	vec3 pColor = mix(u_fox, u_cobalt, step(0.0, pSeed.x));

	vec3 causticColor = u_fox * (cFox * 0.55 + foxGlow * 0.45) + u_cobalt * (cCob * 0.55 + cobGlow * 0.45);
	float causticStrength = mix(0.055, 0.12, u_isDark) * u_intensity;
	float lineStrength = mix(0.085, 0.16, u_isDark) * u_intensity;
	float particleStrength = mix(0.12, 0.26, u_isDark) * u_intensity * verticalMask;

	vec3 color = u_gridInk * (gridAlpha * lineStrength) + causticColor * causticStrength + pColor * (pDot * particleStrength);
	float alpha = clamp(gridAlpha * lineStrength + (cFox + cCob + foxGlow + cobGlow) * 0.25 * causticStrength + pDot * particleStrength * 0.85, 0.0, 0.24);

	outColor = vec4(color, alpha);
}`;

export function mountShaderBackdrop(root: HTMLElement): () => void {
	const variant = root.dataset.variant === 'subpage' ? 'subpage' : 'hero';
	const intensity = variant === 'hero' ? 1.0 : 0.62;

	let activeGl: WebGL2RenderingContext | null = null;
	let program: WebGLProgram | null = null;
	let vao: WebGLVertexArrayObject | null = null;
	let vbo: WebGLBuffer | null = null;

	const cleanupGl = () => {
		if (activeGl && !activeGl.isContextLost()) {
			if (vao) activeGl.deleteVertexArray(vao);
			if (vbo) activeGl.deleteBuffer(vbo);
			if (program) activeGl.deleteProgram(program);
		}
		vao = null;
		vbo = null;
		program = null;
		activeGl = null;
	};

	let uResolution: WebGLUniformLocation | null = null;
	let uTime: WebGLUniformLocation | null = null;
	let uParallax: WebGLUniformLocation | null = null;
	let uFox: WebGLUniformLocation | null = null;
	let uCobalt: WebGLUniformLocation | null = null;
	let uGridInk: WebGLUniformLocation | null = null;
	let uIsDark: WebGLUniformLocation | null = null;
	let uIntensity: WebGLUniformLocation | null = null;

	let targetParallaxX = 0;
	let targetParallaxY = 0;
	let currentParallaxX = 0;
	let currentParallaxY = 0;

	const lifecycle = initStageRuntime(root, 'shader-backdrop', {
		onInit(ctx: StageFrameContext) {
			if (ctx.mode !== 'webgl2' || !ctx.gl) return;
			const gl = ctx.gl;
			activeGl = gl;
			program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
			if (!program) {
				cleanupGl();
				return false;
			}

			vao = gl.createVertexArray();
			vbo = gl.createBuffer();
			if (!vao || !vbo) {
				cleanupGl();
				return false;
			}

			gl.bindVertexArray(vao);
			gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
			gl.bufferData(
				gl.ARRAY_BUFFER,
				new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
				gl.STATIC_DRAW,
			);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
			gl.bindVertexArray(null);

			uResolution = gl.getUniformLocation(program, 'u_resolution');
			uTime = gl.getUniformLocation(program, 'u_time');
			uParallax = gl.getUniformLocation(program, 'u_parallax');
			uFox = gl.getUniformLocation(program, 'u_fox');
			uCobalt = gl.getUniformLocation(program, 'u_cobalt');
			uGridInk = gl.getUniformLocation(program, 'u_gridInk');
			uIsDark = gl.getUniformLocation(program, 'u_isDark');
			uIntensity = gl.getUniformLocation(program, 'u_intensity');
		},

		onRender(ctx: StageFrameContext) {
			const blend = ctx.motion === 'active' ? Math.min(1, ctx.dtSec * 6 || 0.1) : 1;
			if (ctx.motion === 'active') {
				currentParallaxX += (targetParallaxX - currentParallaxX) * blend;
				currentParallaxY += (targetParallaxY - currentParallaxY) * blend;
			} else {
				currentParallaxX = 0;
				currentParallaxY = 0;
			}

			if (ctx.mode === 'webgl2' && ctx.gl && program && vao) {
				const gl = ctx.gl;
				gl.enable(gl.BLEND);
				gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);

				gl.useProgram(program);
				gl.uniform2f(uResolution, ctx.width * ctx.dpr, ctx.height * ctx.dpr);
				gl.uniform1f(uTime, ctx.timeSec);
				gl.uniform2f(uParallax, currentParallaxX, currentParallaxY);
				gl.uniform3fv(uFox, ctx.theme.fox);
				gl.uniform3fv(uCobalt, ctx.theme.cobalt);
				gl.uniform3fv(uGridInk, ctx.theme.mode === 'dark' ? ctx.theme.cobalt : ctx.theme.inkSecondary);
				gl.uniform1f(uIsDark, ctx.theme.mode === 'dark' ? 1.0 : 0.0);
				gl.uniform1f(uIntensity, intensity);

				gl.bindVertexArray(vao);
				gl.drawArrays(gl.TRIANGLES, 0, 6);
				gl.bindVertexArray(null);
				return;
			}

			if (ctx.ctx2d) {
				renderCanvas2dBackdrop(ctx, currentParallaxX, currentParallaxY, intensity);
			}
		},

		onDestroy() {
			cleanupGl();
		},
	});

	const onPointerMove = (ev: PointerEvent) => {
		if (lifecycle.motion !== 'active') return;
		const nx = ev.clientX / Math.max(1, window.innerWidth) - 0.5;
		const ny = ev.clientY / Math.max(1, window.innerHeight) - 0.5;
		// Clamped <= 1.5% UV shift
		targetParallaxX = Math.max(-0.015, Math.min(0.015, nx * 0.024));
		targetParallaxY = Math.max(-0.015, Math.min(0.015, -ny * 0.024));
	};

	window.addEventListener('pointermove', onPointerMove, { passive: true });

	return () => {
		window.removeEventListener('pointermove', onPointerMove);
		lifecycle.destroy();
	};
}

function renderCanvas2dBackdrop(
	ctx: StageFrameContext,
	px: number,
	py: number,
	intensity: number,
) {
	const g = ctx.ctx2d;
	if (!g) return;
	const { width, height, theme, timeSec } = ctx;
	g.clearRect(0, 0, width, height);

	const isDark = theme.mode === 'dark';
	const ox = px * width;
	const oy = py * height;

	// Subtle dual radial caustic wash
	const foxAlpha = (isDark ? 0.095 : 0.05) * intensity;
	const cobAlpha = (isDark ? 0.09 : 0.045) * intensity;

	const foxGrad = g.createRadialGradient(
		width * 0.84 + ox,
		height * 0.2 + oy,
		0,
		width * 0.84 + ox,
		height * 0.2 + oy,
		Math.max(width, height) * 0.55,
	);
	foxGrad.addColorStop(0, rgbToCss(theme.fox, foxAlpha));
	foxGrad.addColorStop(1, rgbToCss(theme.fox, 0));
	g.fillStyle = foxGrad;
	g.fillRect(0, 0, width, height);

	const cobGrad = g.createRadialGradient(
		width * 0.14 + ox,
		height * 0.82 + oy,
		0,
		width * 0.14 + ox,
		height * 0.82 + oy,
		Math.max(width, height) * 0.5,
	);
	cobGrad.addColorStop(0, rgbToCss(theme.cobalt, cobAlpha));
	cobGrad.addColorStop(1, rgbToCss(theme.cobalt, 0));
	g.fillStyle = cobGrad;
	g.fillRect(0, 0, width, height);

	// Perspective blueprint coordinate grid
	const vanishX = width * 0.5 + ox * 1.4;
	const vanishY = height * -0.18 + oy * 1.4;
	const lineColor = isDark ? theme.cobalt : theme.inkSecondary;
	const lineAlpha = (isDark ? 0.11 : 0.065) * intensity;

	g.save();
	g.strokeStyle = rgbToCss(lineColor, lineAlpha);
	g.lineWidth = 1;

	const rays = 14;
	for (let i = -rays; i <= rays; i += 1) {
		const bottomX = width * 0.5 + i * (width / 10) + ox;
		g.beginPath();
		g.moveTo(vanishX + i * 14, Math.max(0, height * 0.08));
		g.lineTo(bottomX, height);
		g.stroke();
	}

	const phase = (timeSec * 0.06) % 1;
	const rows = 9;
	for (let r = 0; r <= rows; r += 1) {
		const t = Math.pow((r + phase) / (rows + 1), 1.65);
		const y = height * 0.12 + t * height * 0.88;
		g.beginPath();
		g.moveTo(0, y);
		g.lineTo(width, y);
		g.stroke();
	}
	g.restore();
}
