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
 * (GitHub Actions run 49376233892 on ubuntu-24.04 with production-built `v -prod self`).
 */
export const HEAD_TO_HEAD_METRICS = {
	schemaVersion: '3.0.0',
	generatedAt: '2026-12-14T19:52:19.078280+00:00',
	runUrl: 'https://github.com/vulpi-apps/benchmarks/actions/runs/49376233892',
	runId: '49376233892',
	benchmarksSha: '5fa20b0fddf262b6d44de0db275c654b960d0527',
	vulpiVersion: SITE_CONFIG.latestTag,
	vulpiCommit: '7ee9135',
	examplesCommit: '15d87be',
	hostSummaryEn:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 9V74 (4 vCPU, 15.6 GiB RAM) · Xvfb :99 · v -prod self',
	hostSummaryEs:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 9V74 (4 vCPU, 15.6 GiB RAM) · Xvfb :99 · v -prod self',
	frameworks: [
		{
			id: 'vulpi',
			name: 'Vulpi',
			version: SITE_CONFIG.latestTag,
			coreLanguage: 'V 0.5.3 (v -prod self)',
			webviewEngineEn: 'OS system webview (WebKitGTK 4.1)',
			webviewEngineEs: 'WebView del sistema (WebKitGTK 4.1)',
			status: 'ok',
			skipReason: null,
			buildCommand:
				'vulpi build --profile release (v -prod -cflags "-Os -ffunction-sections -fdata-sections -fno-lto" -ldflags "-Wl,--gc-sections" && strip --strip-all)',
			cleanBuildS: 9.955,
			incrementalRebuildS: 8.266,
			binarySizeBytes: 1019928,
			distributionSizeBytes: 1019928,
			devWorkspaceBytes: 1747484,
			devBreakdownBytes: {
				targetOrBuildCache: 1742981,
				nodeModules: 0,
				sourcesAndAssets: 4503,
			},
			liveWebviewTreePssKib: 294901,
			liveWebviewTreeRssKib: 465500,
			peakPssKib: 310878,
			peakRssKib: 494624,
			processCount: 3,
			e2eIpcRttP50Us: 124.062,
			e2eIpcRttP95Us: 162.66,
			e2eIpcOpsPerSec: 7845.9,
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
			cleanBuildS: 113.278,
			incrementalRebuildS: 39.704,
			binarySizeBytes: 3596040,
			distributionSizeBytes: 3596040,
			devWorkspaceBytes: 1030153990,
			devBreakdownBytes: {
				targetOrBuildCache: 1029737399,
				nodeModules: 0,
				sourcesAndAssets: 416591,
			},
			liveWebviewTreePssKib: 290729,
			liveWebviewTreeRssKib: 455076,
			peakPssKib: 290834,
			peakRssKib: 455340,
			processCount: 3,
			e2eIpcRttP50Us: 257.722,
			e2eIpcRttP95Us: 285.782,
			e2eIpcOpsPerSec: 3773.7,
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
			cleanBuildS: 39.329,
			incrementalRebuildS: 0.764,
			binarySizeBytes: 8515488,
			distributionSizeBytes: 8515488,
			devWorkspaceBytes: 133305954,
			devBreakdownBytes: {
				targetOrBuildCache: 133296103,
				nodeModules: 0,
				sourcesAndAssets: 9851,
			},
			liveWebviewTreePssKib: 208752,
			liveWebviewTreeRssKib: 369264,
			peakPssKib: 209206,
			peakRssKib: 369288,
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
			cleanBuildS: 4.725,
			incrementalRebuildS: null,
			binarySizeBytes: 196249160,
			distributionSizeBytes: 287760375,
			devWorkspaceBytes: 293480539,
			devBreakdownBytes: {
				targetOrBuildCache: 0,
				nodeModules: 293446656,
				sourcesAndAssets: 33883,
			},
			liveWebviewTreePssKib: 263980,
			liveWebviewTreeRssKib: 575932,
			peakPssKib: 271556,
			peakRssKib: 591768,
			processCount: 6,
			e2eIpcRttP50Us: 100.0,
			e2eIpcRttP95Us: 200.0,
			e2eIpcOpsPerSec: 7067.1,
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
			cleanBuildS: 0.366,
			incrementalRebuildS: null,
			binarySizeBytes: 2905904,
			distributionSizeBytes: 22457881,
			devWorkspaceBytes: 44893436,
			devBreakdownBytes: {
				targetOrBuildCache: 44852913,
				nodeModules: 0,
				sourcesAndAssets: 40523,
			},
			liveWebviewTreePssKib: 282296,
			liveWebviewTreeRssKib: 449376,
			peakPssKib: 285041,
			peakRssKib: 453124,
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
		'Vulpi measures examples/minimal built via vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections + strip --strip-all) using the production-compiled V compiler (`v -prod self` in CI, matching release-built rustc/go).',
		'Tauri v2 uses its official size-optimized release profile (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'Dev workspace disk usage measures build cache/target/, node_modules, and app sources immediately after a clean release build (excluding .git).',
		'Live GUI memory sums /proc/<pid>/smaps_rollup PSS & RSS across the full descendant process tree after settling 3 seconds (excluding Xvfb).',
		'Wails v2 and Neutralinojs E2E IPC probes are marked skipped rather than extrapolated; Electron IPC uses ipcRenderer.invoke (1,000 calls, 0.1 ms granularity).',
	],
	methodologyNotesEs: [
		'Los 5 frameworks se compilaron y ejecutaron secuencialmente en el mismo runner de GitHub Actions (ubuntu-24.04, Xvfb :99) sin contención.',
		'Vulpi mide examples/minimal compilado con vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections + strip --strip-all) usando el compilador V compilado en modo producción (`v -prod self` en CI, al igual que rustc/go).',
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
 * (GitHub Actions run 49405656706 on ubuntu-24.04 with `v -prod self`).
 */
export const DEZ_COMPARISON_METRICS: DezComparisonMetrics = {
	generatedAt: '2026-12-14T22:18:49.127568+00:00',
	runUrl: 'https://github.com/vulpi-apps/benchmarks/actions/runs/49405656706',
	runId: '49405656706',
	benchmarksSha: '5fa20b0fddf262b6d44de0db275c654b960d0527',
	vulpiVersion: SITE_CONFIG.latestTag,
	vulpiCommit: '7ee9135',
	hostSummaryEn:
		'Ubuntu 24.04 (Linux 7.0.0-1018-aws x86_64) · Intel Xeon 6975P-C (4 vCPU, 15.3 GiB RAM) · Xvfb :99 · v -prod self',
	hostSummaryEs:
		'Ubuntu 24.04 (Linux 7.0.0-1018-aws x86_64) · Intel Xeon 6975P-C (4 vCPU, 15.3 GiB RAM) · Xvfb :99 · v -prod self',
	tauriBaselineCommit: '7e9f4a0',
	vulpiMigratedCommit: 'dfa204a',
	tauri: {
		label: 'Dez (Tauri v2 baseline)',
		ref: 'baseline-tauri-v0.61.0',
		commit: '7e9f4a0',
		cleanReleaseDevWorkspaceBytes: 2716364050,
		devAndReleaseWorkspaceBytes: 7667610313,
		cleanReleaseBuildCacheBytes: 2192665858,
		combinedBuildCacheBytes: 7143912121,
		nodeModulesBytes: 186322798,
		sharedSidecarsAndResourcesBytes: 317229378,
		sourcesAndDistBytes: 20146016,
		rawBinarySizeBytes: 26134896,
		binarySizeBytes: 17558080,
		bundleFormat: 'deb',
		bundleSizeBytes: 164405982,
		cleanBuildS: 224.929,
		incrementalRebuildS: 69.888,
		debugBuildS: 109.023,
		startupToVisibleMs: 605.047,
		liveWebviewTreePssKib: 406445,
		liveWebviewTreeRssKib: 576168,
		peakPssKib: 407925,
		processCount: 3,
		e2eIpcRttP50Us: 0.0,
		e2eIpcRttP95Us: 1000.0,
		e2eIpcOpsPerSec: 2564.1,
		e2eIpcStatus: 'ok',
		e2eIpcSkipReason: null,
	},
	vulpi: {
		label: 'Dez (Vulpi)',
		ref: 'dfa204a',
		commit: 'dfa204a',
		cleanReleaseDevWorkspaceBytes: 524255199,
		devAndReleaseWorkspaceBytes: 546321274,
		cleanReleaseBuildCacheBytes: 19124032,
		combinedBuildCacheBytes: 41190107,
		nodeModulesBytes: 169176880,
		sharedSidecarsAndResourcesBytes: 317229378,
		sourcesAndDistBytes: 18724909,
		rawBinarySizeBytes: 6381816,
		binarySizeBytes: 6381816,
		bundleFormat: 'deb',
		bundleSizeBytes: 2042416,
		cleanBuildS: 49.598,
		incrementalRebuildS: 40.774,
		debugBuildS: 21.46,
		startupToVisibleMs: 533.66,
		liveWebviewTreePssKib: 408387,
		liveWebviewTreeRssKib: 582104,
		peakPssKib: 416400,
		processCount: 3,
		e2eIpcRttP50Us: 0.0,
		e2eIpcRttP95Us: 1000.0,
		e2eIpcOpsPerSec: 3636.4,
		e2eIpcStatus: 'ok',
		e2eIpcSkipReason: null,
	},
	methodologyNotesEn: [
		'Both Dez targets (baseline-tauri-v0.61.0 src-tauri/ vs main src-vulpi/) ran sequentially on the exact same ubuntu-24.04 CI runner, with V compiled in production mode (`v -prod self`) before timing `npx vulpi build --profile release`.',
		'Both workspaces include 302.53 MiB (317,229,378 B) of identical bundled sidecars, fonts, and libraries (deno, ffmpeg, ffprobe, skia-canvas, builtin-apps) reported separately from build caches.',
		'Combined dev+release workspace captures running both debug/dev and release builds (capturing Rust incremental/debug/release target/ artifacts vs Vulpi target/ + isolated VTMP/VCACHE).',
		'Apples-to-apples native binary comparison strips symbols: 6.09 MiB (Vulpi) vs 16.74 MiB (Tauri, 2.75× larger). The .deb figures (1.95 MiB vs 156.79 MiB) reflect Tauri bundling the 302.53 MiB shared resources inside .deb whereas vulpi package --format deb currently packages the native binary and desktop metadata.',
	],
	methodologyNotesEs: [
		'Ambas variantes de Dez (baseline-tauri-v0.61.0 src-tauri/ frente a main src-vulpi/) se compilaron y midieron secuencialmente en el mismo runner ubuntu-24.04, compilando V en modo producción (`v -prod self`) antes de medir `npx vulpi build --profile release`.',
		'Ambos espacios de trabajo comparten 302.53 MiB (317,229,378 B) de sidecars, fuentes y librerías idénticos (deno, ffmpeg, ffprobe, skia-canvas, builtin-apps) desglosados por separado del caché de compilación.',
		'El modo combinado dev+release mide compilar tanto en debug/dev como en release (capturando target/ de Rust frente a target/ + VTMP/VCACHE en Vulpi).',
		'La comparativa directa de binario nativo sin símbolos es 6.09 MiB (Vulpi) frente a 16.74 MiB (Tauri, 2.75× mayor). Los tamaños .deb (1.95 MiB vs 156.79 MiB) reflejan que Tauri empaqueta los 302.53 MiB compartidos dentro del .deb mientras que vulpi package --format deb empaqueta el binario nativo y metadatos de escritorio.',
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
		id: 'minimal-clean-build',
		eyebrowEn: 'Minimal clean build (v -prod self)',
		eyebrowEs: 'Compilación limpia (v -prod self)',
		value: '9.96 s',
		deltaEn: '11.38× faster than Tauri (4.54× in Dez)',
		deltaEs: '11.38× más rápida que Tauri (4.54× en Dez)',
		captionEn: 'Minimal: 9.96 s vs 113.28 s Tauri (8.27 s vs 39.70 s incr.). Dez: 49.60 s vs 224.93 s Tauri.',
		captionEs: 'Mínima: 9.96 s vs 113.28 s Tauri (8.27 s vs 39.70 s incr.). Dez: 49.60 s vs 224.93 s Tauri.',
		tone: 'info',
	},
	{
		id: 'minimal-dev-disk',
		eyebrowEn: 'Minimal dev workspace',
		eyebrowEs: 'Disco dev (app mínima)',
		value: '1.67 MiB',
		deltaEn: '589.51× smaller than Tauri',
		deltaEs: '589.51× menor que Tauri',
		captionEn: '1,747,484 B total vs 982.43 MiB (Tauri), 279.88 MiB (Electron), 127.13 MiB (Wails), 42.81 MiB (Neutralino).',
		captionEs: '1,747,484 B totales frente a 982.43 MiB (Tauri), 279.88 MiB (Electron), 127.13 MiB (Wails) y 42.81 MiB (Neutralino).',
		tone: 'fox',
	},
	{
		id: 'dez-target-cache',
		eyebrowEn: 'Dez dev+release cache',
		eyebrowEs: 'Caché dev+release en Dez',
		value: '39.28 MiB',
		deltaEn: '173.44× smaller than Tauri (6.65 GiB)',
		deltaEs: '173.44× menor que Tauri (6.65 GiB)',
		captionEn: 'Clean release cache: 18.24 MiB vs 2.04 GiB (114.65×). Combined full workspace: 521.01 MiB vs 7.14 GiB (14.03×).',
		captionEs: 'Caché release limpio: 18.24 MiB vs 2.04 GiB (114.65×). Workspace combinado: 521.01 MiB vs 7.14 GiB (14.03×).',
		tone: 'fox',
	},
	{
		id: 'minimal-binary',
		eyebrowEn: 'Minimal stripped binary',
		eyebrowEs: 'Binario mínimo sin símbolos',
		value: '0.97 MiB',
		deltaEn: '3.53× smaller than Tauri · 282× vs Electron',
		deltaEs: '3.53× menor que Tauri · 282× vs Electron',
		captionEn: '1,019,928 B shipped binary (<1 MiB) vs 3.43 MiB (Tauri), 8.12 MiB (Wails), 21.42 MiB (Neutralino), 274.43 MiB (Electron).',
		captionEs: '1,019,928 B (<1 MiB) frente a 3.43 MiB (Tauri), 8.12 MiB (Wails), 21.42 MiB (Neutralino) y 274.43 MiB (Electron).',
		tone: 'ok',
	},
	{
		id: 'live-e2e-ipc',
		eyebrowEn: 'Live E2E IPC (fastest of 5)',
		eyebrowEs: 'IPC E2E vivo (el más rápido de 5)',
		value: '7,845.9 ops/s',
		deltaEn: '124.1 µs p50 · 2.08× faster than Tauri',
		deltaEs: '124.1 µs p50 · 2.08× más rápido que Tauri',
		captionEn: 'Beats Electron (7,067.1 ops/s) and Tauri (3,773.7 ops/s) in 5-way CI; Dez WebDriver IPC: 3,636.4 vs 2,564.1 ops/s.',
		captionEs: 'Supera a Electron (7,067.1 ops/s) y Tauri (3,773.7 ops/s) en CI 5-way; IPC Dez WebDriver: 3,636.4 vs 2,564.1 ops/s.',
		tone: 'ok',
	},
	{
		id: 'dez-binary-and-io',
		eyebrowEn: 'Dez binary & BinaryStore',
		eyebrowEs: 'Binario Dez y BinaryStore',
		value: '6.09 MiB',
		deltaEn: '2.75× smaller binary · 15.97× BinaryStore',
		deltaEs: 'Binario 2.75× menor · 15.97× BinaryStore',
		captionEn: 'Dez stripped binary: 6.09 MiB vs 16.74 MiB Tauri; startup 533.7 ms vs 605.0 ms; 1.0 GiB Range at 1,374.8 MiB/s.',
		captionEs: 'Binario Dez: 6.09 MiB vs 16.74 MiB Tauri; arranque 533.7 ms vs 605.0 ms; Range 1.0 GiB a 1,374.8 MiB/s.',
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
		titleEn: '39.28 MiB vs 6.65 GiB combined dev+release cache in Dez',
		titleEs: '39.28 MiB frente a 6.65 GiB de caché dev+release en Dez',
		bodyEn:
			'Migrating Dez from Tauri v2 to Vulpi cut combined dev+release compiler artifacts by 173.44× (39.28 MiB vs 6.65 GiB) and total workspace size by 14.03× (521.01 MiB vs 7.14 GiB), even with 302.53 MiB of identical sidecars.',
		bodyEs:
			'Migrar Dez de Tauri v2 a Vulpi redujo los artefactos combinados dev+release 173.44× (39.28 MiB vs 6.65 GiB) y el workspace total 14.03× (521.01 MiB vs 7.14 GiB), incluso con 302.53 MiB de sidecars compartidos.',
	},
	{
		id: 'fastest-e2e-ipc',
		pillEn: 'Synchronous Bridge Replies',
		pillEs: 'Respuestas síncronas',
		titleEn: '7,845.9 ops/s E2E WebView IPC — fastest of all 5 frameworks',
		titleEs: '7,845.9 ops/s en IPC E2E WebView — líder entre los 5 frameworks',
		bodyEn:
			`52 performance optimizations in ${SITE_CONFIG.latestTag} (synchronous native replies across WebKitGTK/WKWebView/WebView2, fast-path JSON literal reuse, single-lookup dispatch) pushed live CI E2E IPC to 7,845.9 ops/s (124.1 µs p50), surpassing Electron (7,067.1 ops/s) and Tauri (3,773.7 ops/s).`,
		bodyEs:
			`52 optimizaciones en ${SITE_CONFIG.latestTag} (respuestas síncronas nativas, reutilización de literales JSON y despacho en búsqueda única) llevaron el IPC E2E en CI a 7,845.9 ops/s (124.1 µs p50), superando a Electron (7,067.1 ops/s) y Tauri (3,773.7 ops/s).`,
	},
	{
		id: 'faster-compile',
		pillEn: 'v -prod self Compile Speed',
		pillEs: 'Velocidad con v -prod self',
		titleEn: '9.96 s clean minimal build (11.38× vs Tauri) & 49.60 s Dez build (4.54×)',
		titleEs: '9.96 s en app mínima (11.38× vs Tauri) y 49.60 s en Dez (4.54×)',
		bodyEn:
			'With production-compiled V (`v -prod self`) and -O1 Linux flags, Vulpi compiles examples/minimal in 9.96 s clean / 8.27 s incremental (vs Tauri 113.28 s / 39.70 s) and full Dez in 49.60 s clean / 40.77 s incremental (vs Tauri 224.93 s / 69.89 s).',
		bodyEs:
			'Con V compilado en modo producción (`v -prod self`) y -O1 en Linux, Vulpi compila examples/minimal en 9.96 s limpio / 8.27 s incremental (vs Tauri 113.28 s / 39.70 s) y Dez completo en 49.60 s / 40.77 s (vs Tauri 224.93 s / 69.89 s).',
	},
	{
		id: 'minimal-footprint',
		pillEn: 'Sub-1 MiB Binary',
		pillEs: 'Binario menor a 1 MiB',
		titleEn: '0.97 MiB stripped binary and 1.67 MiB dev workspace',
		titleEs: 'Binario de 0.97 MiB y workspace de desarrollo de 1.67 MiB',
		bodyEn:
			'Dead-section stripping (-Wl,--gc-sections) and decoupled vulpi.plugins.hosts shrink the minimal Vulpi app to 1,019,928 B (3.53× smaller than Tauri, 282.14× smaller dist than Electron) and 589.51× smaller dev disk than Tauri.',
		bodyEs:
			'La eliminación de secciones muertas (-Wl,--gc-sections) y vulpi.plugins.hosts desacoplado dejan la app mínima en 1,019,928 B (3.53× menor que Tauri, 282.14× menor dist que Electron) y 589.51× menos disco dev que Tauri.',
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
			'On Linux Xvfb, shared WebKitGTK 4.1 processes set the baseline: 287.99 MiB PSS (minimal) and 398.82 MiB PSS (Dez) vs Tauri’s 283.92 MiB and 396.92 MiB, while Electron spawns 6 Chromium processes at 562.43 MiB RSS.',
		bodyEs:
			'En Linux Xvfb, WebKitGTK 4.1 fija la base compartida: 287.99 MiB PSS (mínima) y 398.82 MiB PSS (Dez) frente a 283.92 y 396.92 MiB en Tauri; Electron lanza 6 procesos Chromium con 562.43 MiB RSS.',
	},
];

export const COMPETITOR_BASELINES = [
	{
		name: 'Vulpi',
		core: 'V 0.5.3 (v -prod self) + C / ObjC / C++ shims',
		renderer: 'OS WebView (WebKitGTK / WKWebView / WebView2); optional CEF',
		securityEn: 'Deny-by-default per window, command & origin + OS confinement',
		securityEs: 'Denegación por defecto por ventana, comando y origen + confinamiento SO',
		license: 'MIT',
		version: `${SITE_CONFIG.latestTag} (${SITE_CONFIG.releaseStatus})`,
		measurementStatusEn:
			`5-way & Dez CI (${SITE_CONFIG.latestTag}): 0.97 MiB bin, 9.96 s build, 7,845.9 ops/s IPC; Dez 39.28 MiB cache vs 6.65 GiB Tauri`,
		measurementStatusEs:
			`CI 5-way y Dez (${SITE_CONFIG.latestTag}): 0.97 MiB bin, 9.96 s build, 7,845.9 ops/s IPC; Dez 39.28 MiB caché vs 6.65 GiB Tauri`,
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
			'Measured on ubuntu-24.04 CI: 982.43 MiB dev disk, 3.43 MiB bin, 113.28 s build, 3,773.7 ops/s IPC; Dez 6.65 GiB dev+rel cache',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 982.43 MiB disco dev, 3.43 MiB bin, 113.28 s build, 3,773.7 ops/s IPC; Dez 6.65 GiB caché dev+rel',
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
			'Measured on ubuntu-24.04 CI: 127.13 MiB dev disk, 8.12 MiB bin, 39.33 s build, 203.86 MiB PSS (IPC skipped)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 127.13 MiB disco dev, 8.12 MiB bin, 39.33 s build, 203.86 MiB PSS (IPC omitido)',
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
			'Measured on ubuntu-24.04 CI: 279.88 MiB dev disk, 274.43 MiB dist, 7,067.1 ops/s IPC, 257.79 MiB PSS / 562.43 MiB RSS (6 procs)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 279.88 MiB disco dev, 274.43 MiB dist, 7,067.1 ops/s IPC, 257.79 MiB PSS / 562.43 MiB RSS (6 procs)',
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
			'Measured on ubuntu-24.04 CI: 42.81 MiB dev disk, 2.77 MiB bin / 21.42 MiB dist, 275.68 MiB PSS (IPC skipped)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 42.81 MiB disco dev, 2.77 MiB bin / 21.42 MiB dist, 275.68 MiB PSS (IPC omitido)',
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
