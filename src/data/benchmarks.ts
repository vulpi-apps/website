import { SITE_CONFIG } from './site';

export const RECORDED_BENCHMARKS = {
	version: 'v0.15.0',
	recordedAt: '2026-12-13T00:03:06Z',
	host: 'Linux 7.3.8-arch1-1 x86_64 · Ryzen 9 5900X · V 0.5.3 (4446856)',
	cli: {
		label: 'vulpi-cli',
		defaultSizeMib: '2.987 MiB',
		strippedSizeMib: '2.71 MiB',
		strippedSizeBytes: 2841360,
		coldStartupMs: 1.396,
		warmMedianMs: 0.97,
		warmP95Ms: 1.085,
		peakRssMib: '16.645 MiB',
		runs: 10,
	},
	minimal: {
		label: 'examples/minimal',
		defaultSizeMib: '3.097 MiB',
		strippedSizeMib: '2.80 MiB',
		strippedSizeBytes: 2935536,
		liveWebviewPeakPssMib: '333.9 MiB',
		liveWebviewMedianPssMib: '275.7 MiB',
		processCount: 3,
		processes: [
			{ name: 'vulpi-ex-minima (host)', pssMib: '166.7 MiB', rssMib: '247.7 MiB' },
			{ name: 'WebKitWebProcess', pssMib: '135.6 MiB', rssMib: '213.5 MiB' },
			{ name: 'WebKitNetworkProcess', pssMib: '31.6 MiB', rssMib: '62.5 MiB' },
		],
		scopeEn:
			'Stripped binary size and real Linux /proc/<pid>/smaps_rollup PSS summed across the full live WebKitGTK 4.1 descendant process tree (host + WebKitWebProcess + WebKitNetworkProcess).',
		scopeEs:
			'Tamaño de binario sin símbolos y PSS real en Linux (/proc/<pid>/smaps_rollup) sumado en todo el árbol de procesos vivo de WebKitGTK 4.1 (host + WebKitWebProcess + WebKitNetworkProcess).',
	},
	ipcInProcess: {
		label: 'ipc-in-process',
		totalIterations: 100000,
		elapsedMs: 15.488,
		overallOpsPerSec: '6,456,567.4',
		runtimeDispatchOpsPerSec: '6.57M ops/s',
		runtimeDispatchNs: 152.3,
		scenarios: [
			{
				name: 'runtime_dispatch_command',
				iterations: 50000,
				elapsedMs: 7.613,
				opsPerSec: '6,567,292.2',
				nsPerOp: 152.3,
			},
			{
				name: 'ipc_router_dispatch',
				iterations: 50000,
				elapsedMs: 7.875,
				opsPerSec: '6,349,514.4',
				nsPerOp: 157.5,
			},
		],
		scopeEn:
			'In-process router and command dispatch floor (5,000 warmup + 50,000 timed iterations with checksum verification).',
		scopeEs:
			'Piso de despacho en proceso del router y runtime (5,000 calentamiento + 50,000 iteraciones con verificación).',
	},
	ipcE2eWebview: {
		label: 'live-webview-e2e-ipc',
		iterations: 5000,
		batches: 50,
		batchSize: 100,
		elapsedMs: 508.313,
		opsPerSec: '9,836.5',
		p50Us: 95.86,
		p95Us: 163.87,
		p99Us: 197.51,
		minUs: 76.62,
		scopeEn:
			'Live WebKitGTK 4.1 window.__vulpi__.invoke -> native ipc.Router -> Promise resolve across 5,000 sequential round-trips (50 batches × 100 calls).',
		scopeEs:
			'Ida y vuelta real en WebKitGTK 4.1 vivo: window.__vulpi__.invoke -> ipc.Router nativo -> Promise resolve en 5,000 llamadas secuenciales (50 lotes × 100).',
	},
	binaryAndStreaming: {
		payloads: [
			{
				label: '4 KiB',
				iterations: 2000,
				binaryUs: '1.77 µs',
				binaryMibS: '2,208.23 MiB/s',
				jsonUs: '24.42 µs',
				jsonMibS: '159.99 MiB/s',
				speedup: '13.80x',
				speedupNum: 13.8,
			},
			{
				label: '64 KiB',
				iterations: 500,
				binaryUs: '27.53 µs',
				binaryMibS: '2,270.10 MiB/s',
				jsonUs: '254.76 µs',
				jsonMibS: '245.33 MiB/s',
				speedup: '9.25x',
				speedupNum: 9.25,
			},
			{
				label: '1 MiB',
				iterations: 100,
				binaryUs: '246.7 µs',
				binaryMibS: '4,052.97 MiB/s',
				jsonUs: '3,940.8 µs',
				jsonMibS: '253.76 MiB/s',
				speedup: '15.97x',
				speedupNum: 15.97,
			},
			{
				label: '16 MiB',
				iterations: 10,
				binaryUs: '4,213.9 µs',
				binaryMibS: '3,796.93 MiB/s',
				jsonUs: '65,202.0 µs',
				jsonMibS: '245.39 MiB/s',
				speedup: '15.47x',
				speedupNum: 15.47,
			},
		],
		streaming: {
			fixtureGib: '1.0 GiB',
			chunkSizeKib: '256 KiB',
			chunks: 256,
			bytesStreamedMib: '64.0 MiB',
			elapsedMs: 46.552,
			throughputMibS: '1,374.80 MiB/s',
			peakRssMib: '63.92 MiB',
			rssHwmKb: 65456,
			scopeEn:
				'Disk-backed 206 Partial Content Range streaming over a 1.0 GiB sparse fixture via ProtocolRegistry.register_file_asset with O(1) bounded memory.',
			scopeEs:
				'Streaming 206 Partial Content desde disco sobre un archivo de 1.0 GiB con ProtocolRegistry.register_file_asset y memoria acotada O(1).',
		},
	},
} as const;

export interface HeadToHeadFramework {
	id: 'vulpi' | 'tauri' | 'wails' | 'electron' | 'neutralinojs';
	name: string;
	version: string;
	coreLanguage: string;
	webviewEngineEn: string;
	webviewEngineEs: string;
	status: 'ok' | 'skipped';
	skipReason: string | null;
	buildCommand: string;
	cleanBuildS: number | null;
	incrementalRebuildS: number | null;
	binarySizeBytes: number;
	distributionSizeBytes: number;
	devWorkspaceBytes: number;
	devBreakdownBytes: {
		targetOrBuildCache: number;
		nodeModules: number;
		sourcesAndAssets: number;
	};
	liveWebviewTreePssKib: number;
	liveWebviewTreeRssKib: number;
	peakPssKib: number;
	peakRssKib: number;
	processCount: number;
	e2eIpcRttP50Us: number | null;
	e2eIpcRttP95Us: number | null;
	e2eIpcOpsPerSec: number | null;
	e2eIpcStatus: 'ok' | 'skipped';
	e2eIpcSkipReason: string | null;
}

/**
 * Verbatim measurements from vulpi-apps/benchmarks/results/head_to_head.json
 * (GitHub Actions run 49255246576 on ubuntu-24.04).
 */
export const HEAD_TO_HEAD_METRICS = {
	schemaVersion: '3.0.0',
	generatedAt: '2026-12-14T09:34:08.471332+00:00',
	runUrl: 'https://github.com/vulpi-apps/benchmarks/actions/runs/49255246576',
	runId: '49255246576',
	benchmarksSha: '9f22871e57c27ee6ac8ebec30f40b69c471582b0',
	vulpiVersion: SITE_CONFIG.latestTag,
	vulpiCommit: '0b37240',
	examplesCommit: '15d87be',
	hostSummaryEn:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 7763 (4 vCPU, 15.6 GiB RAM) · Xvfb :99',
	hostSummaryEs:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 7763 (4 vCPU, 15.6 GiB RAM) · Xvfb :99',
	frameworks: [
		{
			id: 'vulpi',
			name: 'Vulpi',
			version: SITE_CONFIG.latestTag,
			coreLanguage: 'V 0.5.3',
			webviewEngineEn: 'OS system webview (WebKitGTK 4.1)',
			webviewEngineEs: 'WebView del sistema (WebKitGTK 4.1)',
			status: 'ok',
			skipReason: null,
			buildCommand:
				'vulpi build --profile release (v -prod -cflags "-Os -ffunction-sections -fdata-sections -fno-lto" -ldflags "-Wl,--gc-sections" && strip --strip-all)',
			cleanBuildS: 16.611,
			incrementalRebuildS: 13.803,
			binarySizeBytes: 847896,
			distributionSizeBytes: 847896,
			devWorkspaceBytes: 1546922,
			devBreakdownBytes: {
				targetOrBuildCache: 1542419,
				nodeModules: 0,
				sourcesAndAssets: 4503,
			},
			liveWebviewTreePssKib: 294376,
			liveWebviewTreeRssKib: 464600,
			peakPssKib: 309695,
			peakRssKib: 495000,
			processCount: 3,
			e2eIpcRttP50Us: 225.933,
			e2eIpcRttP95Us: 247.839,
			e2eIpcOpsPerSec: 4285.0,
			e2eIpcStatus: 'ok',
			e2eIpcSkipReason: null,
		},
		{
			id: 'tauri',
			name: 'Tauri v2',
			version: '2.13.1',
			coreLanguage: 'Rust 1.100.1',
			webviewEngineEn: 'OS system webview (WebKitGTK 4.1)',
			webviewEngineEs: 'WebView del sistema (WebKitGTK 4.1)',
			status: 'ok',
			skipReason: null,
			buildCommand:
				"cargo build --release (opt-level='s', lto=true, codegen-units=1, strip=true, panic='abort')",
			cleanBuildS: 144.742,
			incrementalRebuildS: 46.651,
			binarySizeBytes: 3596040,
			distributionSizeBytes: 3596040,
			devWorkspaceBytes: 1030153990,
			devBreakdownBytes: {
				targetOrBuildCache: 1029737399,
				nodeModules: 0,
				sourcesAndAssets: 416591,
			},
			liveWebviewTreePssKib: 291299,
			liveWebviewTreeRssKib: 454484,
			peakPssKib: 291489,
			peakRssKib: 454800,
			processCount: 3,
			e2eIpcRttP50Us: 349.879,
			e2eIpcRttP95Us: 371.61,
			e2eIpcOpsPerSec: 2811.6,
			e2eIpcStatus: 'ok',
			e2eIpcSkipReason: null,
		},
		{
			id: 'wails',
			name: 'Wails v2',
			version: 'v2.10.1',
			coreLanguage: 'Go 1.24.13',
			webviewEngineEn: 'OS system webview (WebKitGTK 4.1)',
			webviewEngineEs: 'WebView del sistema (WebKitGTK 4.1)',
			status: 'ok',
			skipReason: null,
			buildCommand:
				'go build -tags "desktop,production,webkit2_41" -ldflags "-s -w" && strip --strip-all',
			cleanBuildS: 46.745,
			incrementalRebuildS: 0.709,
			binarySizeBytes: 8515488,
			distributionSizeBytes: 8515488,
			devWorkspaceBytes: 133305954,
			devBreakdownBytes: {
				targetOrBuildCache: 133296103,
				nodeModules: 0,
				sourcesAndAssets: 9851,
			},
			liveWebviewTreePssKib: 209273,
			liveWebviewTreeRssKib: 369836,
			peakPssKib: 209393,
			peakRssKib: 370196,
			processCount: 3,
			e2eIpcRttP50Us: null,
			e2eIpcRttP95Us: null,
			e2eIpcOpsPerSec: null,
			e2eIpcStatus: 'skipped',
			e2eIpcSkipReason: 'Wails v2 E2E JS->Go IPC probe not instrumented in minimal target',
		},
		{
			id: 'electron',
			name: 'Electron',
			version: '35.7.5',
			coreLanguage: 'C++ / Node.js 24',
			webviewEngineEn: 'Bundled Chromium',
			webviewEngineEs: 'Chromium empaquetado',
			status: 'ok',
			skipReason: null,
			buildCommand: 'npm install --no-audit --no-fund (prebuilt Electron runtime)',
			cleanBuildS: 4.406,
			incrementalRebuildS: null,
			binarySizeBytes: 196249160,
			distributionSizeBytes: 287760375,
			devWorkspaceBytes: 293480539,
			devBreakdownBytes: {
				targetOrBuildCache: 0,
				nodeModules: 293446656,
				sourcesAndAssets: 33883,
			},
			liveWebviewTreePssKib: 264075,
			liveWebviewTreeRssKib: 577608,
			peakPssKib: 271964,
			peakRssKib: 590836,
			processCount: 6,
			e2eIpcRttP50Us: 200.0,
			e2eIpcRttP95Us: 300.0,
			e2eIpcOpsPerSec: 4387.9,
			e2eIpcStatus: 'ok',
			e2eIpcSkipReason: null,
		},
		{
			id: 'neutralinojs',
			name: 'Neutralinojs',
			version: 'neu CLI v11.8.0',
			coreLanguage: 'C++',
			webviewEngineEn: 'OS system webview (WebKitGTK)',
			webviewEngineEs: 'WebView del sistema (WebKitGTK)',
			status: 'ok',
			skipReason: null,
			buildCommand: 'neu update && neu build',
			cleanBuildS: 0.448,
			incrementalRebuildS: null,
			binarySizeBytes: 2905904,
			distributionSizeBytes: 22457879,
			devWorkspaceBytes: 44893432,
			devBreakdownBytes: {
				targetOrBuildCache: 44852911,
				nodeModules: 0,
				sourcesAndAssets: 40521,
			},
			liveWebviewTreePssKib: 282120,
			liveWebviewTreeRssKib: 448792,
			peakPssKib: 285556,
			peakRssKib: 453536,
			processCount: 3,
			e2eIpcRttP50Us: null,
			e2eIpcRttP95Us: null,
			e2eIpcOpsPerSec: null,
			e2eIpcStatus: 'skipped',
			e2eIpcSkipReason: 'Neutralinojs E2E IPC probe not instrumented in minimal target',
		},
	] as HeadToHeadFramework[],
	methodologyNotesEn: [
		'All 5 frameworks were built and executed sequentially on the exact same GitHub Actions runner (ubuntu-24.04, Xvfb :99) with zero concurrent builds.',
		'Vulpi measures examples/minimal built via vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections + strip --strip-all) with decoupled vulpi.plugins.hosts.',
		'Tauri v2 uses its official size-optimized release profile (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'Dev workspace disk usage measures build cache/target/, node_modules, and app sources immediately after a clean release build (excluding .git).',
		'Live GUI memory sums /proc/<pid>/smaps_rollup PSS & RSS across the full descendant process tree after settling 3 seconds (excluding Xvfb).',
		'Wails v2 and Neutralinojs E2E IPC probes are marked skipped rather than extrapolated; Electron IPC uses ipcRenderer.invoke (1,000 calls, 0.1 ms granularity).',
	],
	methodologyNotesEs: [
		'Los 5 frameworks se compilaron y ejecutaron secuencialmente en el mismo runner de GitHub Actions (ubuntu-24.04, Xvfb :99) sin contención.',
		'Vulpi mide examples/minimal compilado con vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections + strip --strip-all) y vulpi.plugins.hosts desacoplado.',
		'Tauri v2 usa su perfil oficial optimizado para tamaño (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'El uso de disco en desarrollo suma target/caché, node_modules y código fuente tras una compilación limpia en release (excluyendo .git).',
		'La memoria GUI viva suma /proc/<pid>/smaps_rollup PSS y RSS en todo el árbol de procesos tras 3 s de estabilización (sin Xvfb).',
		'Las sondas IPC E2E de Wails v2 y Neutralinojs quedan marcadas como omitidas en lugar de extrapolarse; Electron usa ipcRenderer.invoke (1,000 llamadas, resolución 0.1 ms).',
	],
} as const;

export interface DezComparisonSide {
	label: string;
	ref: string;
	commit: string;
	cleanReleaseDevWorkspaceBytes: number;
	devAndReleaseWorkspaceBytes: number;
	cleanReleaseBuildCacheBytes: number;
	combinedBuildCacheBytes: number;
	nodeModulesBytes: number;
	sharedSidecarsAndResourcesBytes: number;
	sourcesAndDistBytes: number;
	rawBinarySizeBytes: number;
	binarySizeBytes: number;
	bundleFormat: 'deb';
	bundleSizeBytes: number;
	cleanBuildS: number;
	incrementalRebuildS: number;
	debugBuildS: number;
	startupToVisibleMs: number;
	liveWebviewTreePssKib: number;
	liveWebviewTreeRssKib: number;
	peakPssKib: number;
	processCount: number;
	e2eIpcRttP50Us: number | null;
	e2eIpcRttP95Us: number | null;
	e2eIpcOpsPerSec: number | null;
	e2eIpcStatus: 'ok' | 'skipped';
	e2eIpcSkipReason: string | null;
}

export interface DezComparisonMetrics {
	generatedAt: string;
	runUrl: string;
	runId: string;
	benchmarksSha: string;
	vulpiVersion: string;
	vulpiCommit: string;
	hostSummaryEn: string;
	hostSummaryEs: string;
	tauriBaselineCommit: string;
	vulpiMigratedCommit: string;
	tauri: DezComparisonSide;
	vulpi: DezComparisonSide;
	methodologyNotesEn: string[];
	methodologyNotesEs: string[];
}

/**
 * Verbatim real-app comparison from vulpi-apps/benchmarks/results/dez_comparison.json
 * (GitHub Actions run 49262315401 on ubuntu-24.04).
 */
export const DEZ_COMPARISON_METRICS: DezComparisonMetrics = {
	generatedAt: '2026-12-14T10:12:58.401198+00:00',
	runUrl: 'https://github.com/vulpi-apps/benchmarks/actions/runs/49262315401',
	runId: '49262315401',
	benchmarksSha: '9f22871e57c27ee6ac8ebec30f40b69c471582b0',
	vulpiVersion: SITE_CONFIG.latestTag,
	vulpiCommit: '0b37240',
	hostSummaryEn:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 7763 (4 vCPU, 15.6 GiB RAM) · Xvfb :99',
	hostSummaryEs:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 7763 (4 vCPU, 15.6 GiB RAM) · Xvfb :99',
	tauriBaselineCommit: '7e9f4a0',
	vulpiMigratedCommit: '83f0dab',
	tauri: {
		label: 'Dez (Tauri v2 baseline)',
		ref: 'baseline-tauri-v0.61.0',
		commit: '7e9f4a0',
		cleanReleaseDevWorkspaceBytes: 2716364038,
		devAndReleaseWorkspaceBytes: 7667610316,
		cleanReleaseBuildCacheBytes: 2192665846,
		combinedBuildCacheBytes: 7143912124,
		nodeModulesBytes: 186322798,
		sharedSidecarsAndResourcesBytes: 317229378,
		sourcesAndDistBytes: 20146016,
		rawBinarySizeBytes: 26134896,
		binarySizeBytes: 17558080,
		bundleFormat: 'deb',
		bundleSizeBytes: 164406144,
		cleanBuildS: 293.533,
		incrementalRebuildS: 92.303,
		debugBuildS: 155.34,
		startupToVisibleMs: 817.288,
		liveWebviewTreePssKib: 406171,
		liveWebviewTreeRssKib: 577052,
		peakPssKib: 430852,
		processCount: 3,
		e2eIpcRttP50Us: 1000.0,
		e2eIpcRttP95Us: 1000.0,
		e2eIpcOpsPerSec: 1612.9,
		e2eIpcStatus: 'ok',
		e2eIpcSkipReason: null,
	},
	vulpi: {
		label: 'Dez (Vulpi)',
		ref: '83f0dab',
		commit: '83f0dab',
		cleanReleaseDevWorkspaceBytes: 523869768,
		devAndReleaseWorkspaceBytes: 545871410,
		cleanReleaseBuildCacheBytes: 18805232,
		combinedBuildCacheBytes: 40806874,
		nodeModulesBytes: 169146205,
		sharedSidecarsAndResourcesBytes: 317229378,
		sourcesAndDistBytes: 18688953,
		rawBinarySizeBytes: 6301272,
		binarySizeBytes: 6301272,
		bundleFormat: 'deb',
		bundleSizeBytes: 2160962,
		cleanBuildS: 85.736,
		incrementalRebuildS: 66.639,
		debugBuildS: 38.883,
		startupToVisibleMs: 743.329,
		liveWebviewTreePssKib: 403841,
		liveWebviewTreeRssKib: 578712,
		peakPssKib: 419765,
		processCount: 3,
		e2eIpcRttP50Us: 1000.0,
		e2eIpcRttP95Us: 1000.0,
		e2eIpcOpsPerSec: 1694.9,
		e2eIpcStatus: 'ok',
		e2eIpcSkipReason: null,
	},
	methodologyNotesEn: [
		'Both Dez targets (baseline-tauri-v0.61.0 src-tauri/ vs main src-vulpi/) ran sequentially on the exact same ubuntu-24.04 CI runner.',
		'Both workspaces include 302.53 MiB (317,229,378 B) of identical bundled sidecars, fonts, and libraries (deno, ffmpeg, ffprobe, skia-canvas, builtin-apps) reported separately from build caches.',
		'Combined dev+release workspace captures running both debug/dev and release builds (capturing Rust incremental/debug/release target/ artifacts vs Vulpi target/ + isolated VTMP/VCACHE).',
		'Apples-to-apples native binary comparison strips symbols: 6.01 MiB (Vulpi) vs 16.74 MiB (Tauri, 2.79x larger). The .deb figures (2.06 MiB vs 156.79 MiB) reflect Tauri bundling the 302.53 MiB shared resources inside .deb whereas vulpi package --format deb currently packages the native binary and desktop metadata.',
	],
	methodologyNotesEs: [
		'Ambas variantes de Dez (baseline-tauri-v0.61.0 src-tauri/ frente a main src-vulpi/) se compilaron y midieron secuencialmente en el mismo runner ubuntu-24.04.',
		'Ambos espacios de trabajo comparten 302.53 MiB (317,229,378 B) de sidecars, fuentes y librerías idénticos (deno, ffmpeg, ffprobe, skia-canvas, builtin-apps) desglosados por separado del caché de compilación.',
		'El modo combinado dev+release mide compilar tanto en debug/dev como en release (capturando target/ de Rust frente a target/ + VTMP/VCACHE en Vulpi).',
		'La comparativa directa de binario nativo sin símbolos es 6.01 MiB (Vulpi) frente a 16.74 MiB (Tauri, 2.79× mayor). Los tamaños .deb (2.06 MiB vs 156.79 MiB) reflejan que Tauri empaqueta los 302.53 MiB compartidos dentro del .deb mientras que vulpi package --format deb empaqueta el binario nativo y metadatos de escritorio.',
	],
};

export interface BigNumberCard {
	id: string;
	eyebrowEn: string;
	eyebrowEs: string;
	value: string;
	deltaEn: string;
	deltaEs: string;
	captionEn: string;
	captionEs: string;
	tone: 'fox' | 'ok' | 'info' | 'warn';
}

export const BIG_NUMBERS: BigNumberCard[] = [
	{
		id: 'minimal-dev-disk',
		eyebrowEn: 'Minimal dev workspace',
		eyebrowEs: 'Disco dev (app mínima)',
		value: '1.48 MiB',
		deltaEn: '665.94× smaller than Tauri',
		deltaEs: '665.94× menor que Tauri',
		captionEn: '1,546,922 B total vs 982.43 MiB (Tauri), 279.88 MiB (Electron), 127.13 MiB (Wails), 42.81 MiB (Neutralino).',
		captionEs: '1,546,922 B totales frente a 982.43 MiB (Tauri), 279.88 MiB (Electron), 127.13 MiB (Wails) y 42.81 MiB (Neutralino).',
		tone: 'fox',
	},
	{
		id: 'dez-target-cache',
		eyebrowEn: 'Dez dev+release cache',
		eyebrowEs: 'Caché dev+release en Dez',
		value: '38.92 MiB',
		deltaEn: '175.07× smaller than Tauri (6.65 GiB)',
		deltaEs: '175.07× menor que Tauri (6.65 GiB)',
		captionEn: 'Clean release cache: 17.93 MiB vs 2.04 GiB (116.60×). Combined full workspace: 520.58 MiB vs 7.14 GiB (14.05×).',
		captionEs: 'Caché release limpio: 17.93 MiB vs 2.04 GiB (116.60×). Workspace combinado: 520.58 MiB vs 7.14 GiB (14.05×).',
		tone: 'fox',
	},
	{
		id: 'minimal-binary',
		eyebrowEn: 'Minimal stripped binary',
		eyebrowEs: 'Binario mínimo sin símbolos',
		value: '0.81 MiB',
		deltaEn: '4.24× smaller than Tauri · 339× vs Electron',
		deltaEs: '4.24× menor que Tauri · 339× vs Electron',
		captionEn: '847,896 B shipped binary vs 3.43 MiB (Tauri), 8.12 MiB (Wails), 21.42 MiB (Neutralino dist), 274.43 MiB (Electron).',
		captionEs: '847,896 B frente a 3.43 MiB (Tauri), 8.12 MiB (Wails), 21.42 MiB (Neutralino dist) y 274.43 MiB (Electron).',
		tone: 'ok',
	},
	{
		id: 'clean-build',
		eyebrowEn: 'Clean release build',
		eyebrowEs: 'Compilación limpia release',
		value: '16.61 s',
		deltaEn: '8.71× faster than Tauri (3.42× in Dez)',
		deltaEs: '8.71× más rápida que Tauri (3.42× en Dez)',
		captionEn: 'Minimal: 16.61 s vs 144.74 s Tauri (13.80 s vs 46.65 s incr.). Dez: 85.74 s vs 293.53 s Tauri.',
		captionEs: 'Mínima: 16.61 s vs 144.74 s Tauri (13.80 s vs 46.65 s incr.). Dez: 85.74 s vs 293.53 s Tauri.',
		tone: 'info',
	},
	{
		id: 'dez-binary-ipc',
		eyebrowEn: 'Dez binary & WebDriver IPC',
		eyebrowEs: 'Binario Dez e IPC WebDriver',
		value: '6.01 MiB',
		deltaEn: '2.79× smaller binary · 1,695 ops/s IPC',
		deltaEs: 'Binario 2.79× menor · 1,695 ops/s IPC',
		captionEn: 'Dez stripped binary: 6.01 MiB vs 16.74 MiB Tauri. Startup: 743.3 ms vs 817.3 ms. E2E IPC: 1,694.9 vs 1,612.9 ops/s.',
		captionEs: 'Binario Dez: 6.01 MiB vs 16.74 MiB Tauri. Arranque: 743.3 ms vs 817.3 ms. IPC E2E: 1,694.9 vs 1,612.9 ops/s.',
		tone: 'ok',
	},
	{
		id: 'binary-store-stream',
		eyebrowEn: 'BinaryStore & Range I/O',
		eyebrowEs: 'BinaryStore y streaming Range',
		value: '15.97×',
		deltaEn: '4,052.97 MiB/s IPC · 1,374.8 MiB/s Range',
		deltaEs: '4,052.97 MiB/s IPC · 1,374.8 MiB/s Range',
		captionEn: 'vulpi://ipc-bin/ vs JSON+Base64 at 1 MiB, plus 1.0 GiB 206 Range streaming at 63.92 MiB bounded peak RSS.',
		captionEs: 'vulpi://ipc-bin/ frente a JSON+Base64 en 1 MiB, más streaming 206 Range de 1.0 GiB con 63.92 MiB RSS pico.',
		tone: 'warn',
	},
];

export interface BigFactCard {
	id: string;
	pillEn: string;
	pillEs: string;
	titleEn: string;
	titleEs: string;
	bodyEn: string;
	bodyEs: string;
}

export const BIG_FACTS: BigFactCard[] = [
	{
		id: 'dez-target-savings',
		pillEn: 'Real-App Disk Proof',
		pillEs: 'Prueba en app real (Dez)',
		titleEn: '38.92 MiB vs 6.65 GiB combined dev+release cache in Dez',
		titleEs: '38.92 MiB frente a 6.65 GiB de caché dev+release en Dez',
		bodyEn:
			'Migrating Dez from Tauri v2 to Vulpi cut combined dev+release compiler artifacts by 175.07× (38.92 MiB vs 6.65 GiB) and total workspace size by 14.05× (520.58 MiB vs 7.14 GiB), even with 302.53 MiB of identical sidecars.',
		bodyEs:
			'Migrar Dez de Tauri v2 a Vulpi redujo los artefactos combinados dev+release 175.07× (38.92 MiB vs 6.65 GiB) y el workspace total 14.05× (520.58 MiB vs 7.14 GiB), incluso con 302.53 MiB de sidecars compartidos.',
	},
	{
		id: 'minimal-footprint',
		pillEn: 'Minimal Footprint',
		pillEs: 'Huella mínima',
		titleEn: '0.81 MiB stripped binary and 1.48 MiB dev workspace',
		titleEs: 'Binario de 0.81 MiB y workspace de desarrollo de 1.48 MiB',
		bodyEn:
			'Dead-section stripping (-Wl,--gc-sections) and decoupled vulpi.plugins.hosts shrink the minimal Vulpi app to 847,896 B (4.24× smaller than Tauri, 339.4× smaller dist than Electron) and 665.94× smaller dev disk than Tauri.',
		bodyEs:
			'La eliminación de secciones muertas (-Wl,--gc-sections) y vulpi.plugins.hosts desacoplado reducen la app mínima a 847,896 B (4.24× menor que Tauri, 339.4× menor dist que Electron) y 665.94× menos disco dev que Tauri.',
	},
	{
		id: 'security-not-skipped',
		pillEn: 'Security Intact',
		pillEs: 'Seguridad intacta',
		titleEn: 'Small binaries come from OS WebViews + V, never disabled checks',
		titleEs: 'Menor tamaño por WebView nativo + V, sin desactivar controles',
		bodyEn:
			'Full capability, IPC bridge-token, symlink-escape, SSRF, Landlock/Seccomp/Seatbelt, and Ed25519 tests run in both default and -prod CI builds alongside CodeQL, OpenSSF Scorecard, and SLSA v1 provenance.',
		bodyEs:
			'Las pruebas completas de capacidades, tokens de puente IPC, symlinks, SSRF, Landlock/Seccomp/Seatbelt y Ed25519 corren en CI tanto en debug como en -prod junto a CodeQL, OpenSSF Scorecard y procedencia SLSA v1.',
	},
	{
		id: 'honest-memory',
		pillEn: 'Process-Tree PSS',
		pillEs: 'PSS de árbol completo',
		titleEn: 'Transparent /proc/<pid>/smaps_rollup memory in minimal & Dez',
		titleEs: 'Contabilidad transparente de memoria en app mínima y Dez',
		bodyEn:
			'On Linux Xvfb, shared WebKitGTK 4.1 processes set the baseline: 287.48 MiB PSS (minimal) and 394.38 MiB PSS (Dez) vs Tauri’s 284.47 MiB and 396.65 MiB, while Electron spawns 6 Chromium processes at 564.07 MiB RSS.',
		bodyEs:
			'En Linux Xvfb, WebKitGTK 4.1 fija la base compartida: 287.48 MiB PSS (mínima) y 394.38 MiB PSS (Dez) frente a 284.47 y 396.65 MiB en Tauri; Electron lanza 6 procesos Chromium con 564.07 MiB RSS.',
	},
	{
		id: 'faster-compile',
		pillEn: 'Compile Speed',
		pillEs: 'Velocidad de compilación',
		titleEn: '8.71× faster clean minimal build & 3.42× faster clean Dez build',
		titleEs: 'Compilación limpia 8.71× más rápida (mínima) y 3.42× en Dez',
		bodyEn:
			'Vulpi compiles examples/minimal in 16.61 s vs Tauri’s 144.74 s, and compiles full Dez (with sidecars, confinement, and 37 IPC commands) in 85.74 s clean / 66.64 s incremental vs Tauri’s 293.53 s / 92.30 s.',
		bodyEs:
			'Vulpi compila examples/minimal en 16.61 s frente a 144.74 s de Tauri, y Dez completo (sidecars, confinamiento y 37 comandos IPC) en 85.74 s limpio / 66.64 s incremental frente a 293.53 s / 92.30 s.',
	},
	{
		id: 'zero-copy-io',
		pillEn: 'Bounded I/O',
		pillEs: 'E/S acotada',
		titleEn: 'O(1) Range media streaming & 15.97× BinaryStore IPC',
		titleEs: 'Streaming Range O(1) y BinaryStore IPC 15.97× más rápido',
		bodyEn:
			'Serving a 1.0 GiB sparse asset via 206 Partial Content sustains 1,374.80 MiB/s at 63.92 MiB peak RSS, while BinaryStore reaches 4,052.97 MiB/s and live CI WebKitGTK E2E IPC reaches 4,285.0 ops/s (vs Tauri 2,811.6 ops/s).',
		bodyEs:
			'Servir un archivo de 1.0 GiB vía 206 Partial Content sostiene 1,374.80 MiB/s con 63.92 MiB de RSS pico; BinaryStore alcanza 4,052.97 MiB/s y el IPC E2E en CI logra 4,285.0 ops/s (vs 2,811.6 ops/s Tauri).',
	},
];

export const COMPETITOR_BASELINES = [
	{
		name: 'Vulpi',
		core: 'V 0.5.3 + C / ObjC / C++ shims',
		renderer: 'OS WebView (WebKitGTK / WKWebView / WebView2); optional CEF',
		securityEn: 'Deny-by-default per window, command & origin + OS confinement',
		securityEs: 'Denegación por defecto por ventana, comando y origen + confinamiento SO',
		license: 'MIT',
		version: `${SITE_CONFIG.latestTag} (${SITE_CONFIG.releaseStatus})`,
		measurementStatusEn:
			`5-way & Dez CI (${SITE_CONFIG.latestTag}): 0.81 MiB bin / 1.48 MiB dev disk; Dez 38.92 MiB cache vs 6.65 GiB Tauri`,
		measurementStatusEs:
			`CI 5-way y Dez (${SITE_CONFIG.latestTag}): 0.81 MiB bin / 1.48 MiB disco dev; Dez 38.92 MiB caché vs 6.65 GiB Tauri`,
	},
	{
		name: 'Tauri',
		core: 'Rust (wry / tao)',
		renderer: 'OS WebView',
		securityEn: 'Capability ACL manifests',
		securityEs: 'Manifiestos ACL de capacidades',
		license: 'Apache-2.0 OR MIT',
		version: 'v2.13.1',
		measurementStatusEn:
			'Measured on ubuntu-24.04 CI: 982.43 MiB dev disk, 3.43 MiB bin, 144.74 s build; Dez 6.65 GiB dev+rel cache',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 982.43 MiB disco dev, 3.43 MiB bin, 144.74 s build; Dez 6.65 GiB caché dev+rel',
	},
	{
		name: 'Wails',
		core: 'Go 1.24',
		renderer: 'OS WebView',
		securityEn: 'Bound Go service structs',
		securityEs: 'Servicios Go enlazados por reflexión',
		license: 'MIT',
		version: 'v2.10.1',
		measurementStatusEn:
			'Measured on ubuntu-24.04 CI: 127.13 MiB dev disk, 8.12 MiB bin, 46.75 s build, 204.37 MiB PSS (IPC skipped)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 127.13 MiB disco dev, 8.12 MiB bin, 46.75 s build, 204.37 MiB PSS (IPC omitido)',
	},
	{
		name: 'Electron',
		core: 'C++ / Node.js / Chromium',
		renderer: 'Bundled Chromium (~187 MiB runtime)',
		securityEn: 'Context isolation + preload script',
		securityEs: 'Aislamiento de contexto + script preload',
		license: 'MIT',
		version: 'v35.7.5',
		measurementStatusEn:
			'Measured on ubuntu-24.04 CI: 279.88 MiB dev disk, 274.43 MiB dist, 257.89 MiB PSS / 564.07 MiB RSS (6 procs)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 279.88 MiB disco dev, 274.43 MiB dist, 257.89 MiB PSS / 564.07 MiB RSS (6 procs)',
	},
	{
		name: 'Neutralinojs',
		core: 'C++',
		renderer: 'OS WebView / browser mode',
		securityEn: 'Token + native API allowlist',
		securityEs: 'Token + lista blanca de API nativa',
		license: 'MIT',
		version: 'neu CLI v11.8.0',
		measurementStatusEn:
			'Measured on ubuntu-24.04 CI: 42.81 MiB dev disk, 2.77 MiB bin / 21.42 MiB dist, 275.51 MiB PSS (IPC skipped)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 42.81 MiB disco dev, 2.77 MiB bin / 21.42 MiB dist, 275.51 MiB PSS (IPC omitido)',
	},
	{
		name: 'Electrobun',
		core: 'Bun (TS) + Zig + ObjC/C++',
		renderer: 'OS WebView / optional CEF',
		securityEn: 'Typed RPC over WebView/Bun bridge',
		securityEs: 'RPC tipado sobre puente WebView/Bun',
		license: 'MIT',
		version: 'v2.0.8',
		measurementStatusEn: 'Tracked baseline; equivalent same-host CI capture pending',
		measurementStatusEs: 'Referencia seguida; captura equivalente en CI pendiente',
	},
] as const;
