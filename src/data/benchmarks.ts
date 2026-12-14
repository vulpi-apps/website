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
 * (GitHub Actions run 49188808391 on ubuntu-24.04).
 */
export const HEAD_TO_HEAD_METRICS = {
	schemaVersion: '3.0.0',
	generatedAt: '2026-12-14T01:02:55.171489+00:00',
	runUrl: 'https://github.com/vulpi-apps/benchmarks/actions/runs/49188808391',
	benchmarksSha: 'f6f96849fe1292061e0ca4e6af9383face133696',
	vulpiVersion: 'v0.16.5',
	vulpiCommit: '1d176ee',
	examplesCommit: '15d87be',
	hostSummaryEn:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 7763 (4 vCPU, 15.6 GiB RAM) · Xvfb :99',
	hostSummaryEs:
		'Ubuntu 24.04 (Linux 7.0.0-1020-azure x86_64) · AMD EPYC 7763 (4 vCPU, 15.6 GiB RAM) · Xvfb :99',
	frameworks: [
		{
			id: 'vulpi',
			name: 'Vulpi',
			version: 'v0.16.5',
			coreLanguage: 'V 0.5.3',
			webviewEngineEn: 'OS system webview (WebKitGTK 4.1)',
			webviewEngineEs: 'WebView del sistema (WebKitGTK 4.1)',
			status: 'ok',
			skipReason: null,
			buildCommand:
				'vulpi build --profile release (v -prod -cflags "-Os -ffunction-sections -fdata-sections -fno-lto" -ldflags "-Wl,--gc-sections" && strip --strip-all)',
			cleanBuildS: 57.187,
			incrementalRebuildS: 24.381,
			binarySizeBytes: 2495616,
			distributionSizeBytes: 2495616,
			devWorkspaceBytes: 12511277,
			devBreakdownBytes: {
				targetOrBuildCache: 12506774,
				nodeModules: 0,
				sourcesAndAssets: 4503,
			},
			liveWebviewTreePssKib: 292504,
			liveWebviewTreeRssKib: 460500,
			peakPssKib: 307960,
			peakRssKib: 483184,
			processCount: 3,
			e2eIpcRttP50Us: 215.241,
			e2eIpcRttP95Us: 241.792,
			e2eIpcOpsPerSec: 4475.3,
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
			cleanBuildS: 137.303,
			incrementalRebuildS: 45.82,
			binarySizeBytes: 3596408,
			distributionSizeBytes: 3596408,
			devWorkspaceBytes: 1030163399,
			devBreakdownBytes: {
				targetOrBuildCache: 1029746808,
				nodeModules: 0,
				sourcesAndAssets: 416591,
			},
			liveWebviewTreePssKib: 288009,
			liveWebviewTreeRssKib: 449984,
			peakPssKib: 291178,
			peakRssKib: 454280,
			processCount: 3,
			e2eIpcRttP50Us: 342.483,
			e2eIpcRttP95Us: 361.125,
			e2eIpcOpsPerSec: 2873.7,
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
			cleanBuildS: 46.197,
			incrementalRebuildS: 0.708,
			binarySizeBytes: 8515488,
			distributionSizeBytes: 8515488,
			devWorkspaceBytes: 133305954,
			devBreakdownBytes: {
				targetOrBuildCache: 133296103,
				nodeModules: 0,
				sourcesAndAssets: 9851,
			},
			liveWebviewTreePssKib: 209119,
			liveWebviewTreeRssKib: 370616,
			peakPssKib: 209462,
			peakRssKib: 371096,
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
			cleanBuildS: 4.995,
			incrementalRebuildS: null,
			binarySizeBytes: 196249160,
			distributionSizeBytes: 287760375,
			devWorkspaceBytes: 293480539,
			devBreakdownBytes: {
				targetOrBuildCache: 0,
				nodeModules: 293446656,
				sourcesAndAssets: 33883,
			},
			liveWebviewTreePssKib: 265730,
			liveWebviewTreeRssKib: 579932,
			peakPssKib: 272061,
			peakRssKib: 589872,
			processCount: 6,
			e2eIpcRttP50Us: 200.0,
			e2eIpcRttP95Us: 300.0,
			e2eIpcOpsPerSec: 4761.9,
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
			cleanBuildS: 0.447,
			incrementalRebuildS: null,
			binarySizeBytes: 2905904,
			distributionSizeBytes: 22457879,
			devWorkspaceBytes: 44893432,
			devBreakdownBytes: {
				targetOrBuildCache: 44852911,
				nodeModules: 0,
				sourcesAndAssets: 40521,
			},
			liveWebviewTreePssKib: 282111,
			liveWebviewTreeRssKib: 449636,
			peakPssKib: 282626,
			peakRssKib: 450088,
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
		'Vulpi measures examples/minimal built via vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections + strip --strip-all).',
		'Tauri v2 uses its official size-optimized release profile (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'Dev workspace disk usage measures build cache/target/, node_modules, and app sources immediately after a clean release build (excluding .git).',
		'Live GUI memory sums /proc/<pid>/smaps_rollup PSS & RSS across the full descendant process tree after settling 3 seconds (excluding Xvfb).',
		'Wails v2 and Neutralinojs E2E IPC probes are marked skipped rather than extrapolated; Electron IPC uses ipcRenderer.invoke (1,000 calls, 0.1 ms granularity).',
	],
	methodologyNotesEs: [
		'Los 5 frameworks se compilaron y ejecutaron secuencialmente en el mismo runner de GitHub Actions (ubuntu-24.04, Xvfb :99) sin contención.',
		'Vulpi mide examples/minimal compilado con vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections + strip --strip-all).',
		'Tauri v2 usa su perfil oficial optimizado para tamaño (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'El uso de disco en desarrollo suma target/caché, node_modules y código fuente tras una compilación limpia en release (excluyendo .git).',
		'La memoria GUI viva suma /proc/<pid>/smaps_rollup PSS y RSS en todo el árbol de procesos tras 3 s de estabilización (sin Xvfb).',
		'Las sondas IPC E2E de Wails v2 y Neutralinojs quedan marcadas como omitidas en lugar de extrapolarse; Electron usa ipcRenderer.invoke (1,000 llamadas, resolución 0.1 ms).',
	],
} as const;

export interface DezComparisonSide {
	label: string;
	versionOrRef: string;
	cleanReleaseDevWorkspaceBytes: number;
	devAndReleaseWorkspaceBytes: number;
	buildOutputBytes: number;
	nodeModulesBytes: number;
	sharedSidecarsAndResourcesBytes: number;
	binarySizeBytes: number;
	bundleSizeBytes: number;
	cleanBuildS: number;
	incrementalRebuildS: number;
	liveWebviewTreePssKib: number;
	liveWebviewTreeRssKib: number;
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
	hostSummaryEn: string;
	hostSummaryEs: string;
	tauriBaselineCommit: string;
	vulpiMigratedCommit: string;
	tauri: DezComparisonSide;
	vulpi: DezComparisonSide;
}

/**
 * Populated verbatim once M5 (`bench_dez.py` in `vulpi-apps/benchmarks`) publishes
 * `results/dez_comparison.json`. Remains strictly null until CI artifact exists.
 */
export const DEZ_COMPARISON_METRICS: DezComparisonMetrics | null = null;

export const DEZ_COMPARISON_STATUS = {
	status: 'pending' as const,
	sourceArtifact: 'results/dez_comparison.json',
	tauriBaselineRef: '7e9f4a0a (v0.61.0)',
	noteEn:
		'Awaiting final Dez CI benchmark run (`bench_dez.py` in `vulpi-apps/benchmarks` comparing Tauri v2 `7e9f4a0a` vs migrated Vulpi `main`). Zero numbers are fabricated prior to CI publication.',
	noteEs:
		'A la espera de la ejecución final del benchmark de Dez en CI (`bench_dez.py` en `vulpi-apps/benchmarks`, comparando Tauri v2 `7e9f4a0a` frente a Vulpi `main`). No se fabrican cifras antes de la publicación en CI.',
} as const;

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
		id: 'dev-disk',
		eyebrowEn: 'Dev workspace disk',
		eyebrowEs: 'Disco en desarrollo',
		value: '11.93 MiB',
		deltaEn: '82.34× smaller than Tauri',
		deltaEs: '82.34× menor que Tauri',
		captionEn: 'Full workspace after release build vs 982.44 MiB (Tauri), 279.88 MiB (Electron), 127.13 MiB (Wails).',
		captionEs: 'Espacio completo tras compilar release frente a 982.44 MiB (Tauri), 279.88 MiB (Electron) y 127.13 MiB (Wails).',
		tone: 'fox',
	},
	{
		id: 'stripped-binary',
		eyebrowEn: 'Stripped release binary',
		eyebrowEs: 'Binario release sin símbolos',
		value: '2.38 MiB',
		deltaEn: '115.3× smaller dist than Electron',
		deltaEs: '115.3× menor distribución que Electron',
		captionEn: '2,495,616 bytes shipped binary/dist vs 3.43 MiB (Tauri), 8.12 MiB (Wails), and 274.43 MiB (Electron).',
		captionEs: '2,495,616 bytes en binario/distribución frente a 3.43 MiB (Tauri), 8.12 MiB (Wails) y 274.43 MiB (Electron).',
		tone: 'ok',
	},
	{
		id: 'clean-build',
		eyebrowEn: 'Clean release build',
		eyebrowEs: 'Compilación limpia release',
		value: '57.19 s',
		deltaEn: '2.40× faster than Tauri',
		deltaEs: '2.40× más rápida que Tauri',
		captionEn: '57.187 s clean / 24.381 s incremental vs Tauri 137.303 s clean / 45.820 s incremental on same runner.',
		captionEs: '57.187 s limpia / 24.381 s incremental frente a 137.303 s / 45.820 s de Tauri en el mismo runner.',
		tone: 'info',
	},
	{
		id: 'e2e-ipc',
		eyebrowEn: 'Live WebKitGTK E2E IPC',
		eyebrowEs: 'IPC E2E en WebKitGTK vivo',
		value: '215.2 µs',
		deltaEn: '1.59× lower latency than Tauri',
		deltaEs: '1.59× menor latencia que Tauri',
		captionEn: '4,475.3 ops/s on CI EPYC (vs Tauri 342.5 µs / 2,873.7 ops/s); 95.86 µs / 9,836.5 ops/s on Ryzen 9.',
		captionEs: '4,475.3 ops/s en EPYC de CI (vs Tauri 342.5 µs / 2,873.7 ops/s); 95.86 µs / 9,836.5 ops/s en Ryzen 9.',
		tone: 'info',
	},
	{
		id: 'binary-store',
		eyebrowEn: 'BinaryStore vs JSON+B64',
		eyebrowEs: 'BinaryStore vs JSON+B64',
		value: '15.97×',
		deltaEn: '4,052.97 MiB/s at 1 MiB',
		deltaEs: '4,052.97 MiB/s en 1 MiB',
		captionEn: 'Zero-copy raw []u8 staging over vulpi://ipc-bin/ avoiding Base64 wire expansion and JSON parsing.',
		captionEs: 'Transferencia directa []u8 sobre vulpi://ipc-bin/ evitando expansión Base64 y parseo JSON.',
		tone: 'ok',
	},
	{
		id: 'range-streaming',
		eyebrowEn: '1.0 GiB 206 Range stream',
		eyebrowEs: 'Streaming 206 Range 1.0 GiB',
		value: '1,374.8 MiB/s',
		deltaEn: '63.92 MiB bounded peak RSS',
		deltaEs: '63.92 MiB RSS pico acotado',
		captionEn: 'Disk-backed 256 KiB Range slices via ProtocolRegistry.register_file_asset with O(1) memory.',
		captionEs: 'Segmentos Range de 256 KiB desde disco vía ProtocolRegistry.register_file_asset con memoria O(1).',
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
		id: 'no-target-bloat',
		pillEn: 'Disk Hygiene',
		pillEs: 'Higiene de disco',
		titleEn: 'No multi-GB Rust target/ or node_modules sprawl',
		titleEs: 'Sin directorios target/ ni node_modules de gigabytes',
		bodyEn:
			'Vulpi’s full post-release dev workspace takes 11.93 MiB (12.5 MB) — 82.34× smaller than Tauri v2 (982.44 MiB), 23.46× smaller than Electron (279.88 MiB), and 10.65× smaller than Wails v2 (127.13 MiB).',
		bodyEs:
			'El espacio completo de desarrollo en Vulpi tras compilar release ocupa 11.93 MiB — 82.34× menor que Tauri v2 (982.44 MiB), 23.46× menor que Electron (279.88 MiB) y 10.65× menor que Wails v2 (127.13 MiB).',
	},
	{
		id: 'no-chromium',
		pillEn: 'OS-Native WebView',
		pillEs: 'WebView del SO',
		titleEn: '2.38 MiB binary with zero bundled Chromium',
		titleEs: 'Binario de 2.38 MiB sin Chromium empaquetado',
		bodyEn:
			'Vulpi delegates rendering to WebKitGTK 4.1, WKWebView, or WebView2 already on the host instead of bundling a 187.16 MiB Chromium binary (274.43 MiB Electron dist across 6 processes).',
		bodyEs:
			'Vulpi delega el renderizado a WebKitGTK 4.1, WKWebView o WebView2 del sistema en lugar de distribuir un binario Chromium de 187.16 MiB (274.43 MiB en Electron repartidos en 6 procesos).',
	},
	{
		id: 'honest-memory',
		pillEn: 'Process-Tree PSS',
		pillEs: 'PSS de árbol completo',
		titleEn: 'Transparent /proc/<pid>/smaps_rollup accounting',
		titleEs: 'Contabilidad transparente con /proc/<pid>/smaps_rollup',
		bodyEn:
			'On Linux Xvfb, WebKitGTK 4.1 accounts for the baseline across Vulpi (285.65 MiB PSS / 449.71 MiB RSS, 3 procs), Tauri (281.26 MiB PSS, 3 procs), and Neutralino (275.50 MiB PSS, 3 procs), while Electron spawns 6 processes at 566.34 MiB RSS.',
		bodyEs:
			'En Linux Xvfb, WebKitGTK 4.1 domina la línea base en Vulpi (285.65 MiB PSS / 449.71 MiB RSS, 3 procesos), Tauri (281.26 MiB PSS) y Neutralino (275.50 MiB PSS), mientras Electron lanza 6 procesos con 566.34 MiB RSS.',
	},
	{
		id: 'faster-compile',
		pillEn: 'Native Build Speed',
		pillEs: 'Velocidad de compilación',
		titleEn: '2.40× faster clean & 1.88× faster incremental builds vs Rust',
		titleEs: 'Compilación 2.40× más rápida en limpio y 1.88× incremental vs Rust',
		bodyEn:
			'Even with -prod -Os -ffunction-sections -fdata-sections -Wl,--gc-sections + strip, Vulpi builds in 57.19 s clean and 24.38 s incremental versus Tauri’s 137.30 s clean and 45.82 s incremental.',
		bodyEs:
			'Incluso con -prod -Os -ffunction-sections -fdata-sections -Wl,--gc-sections + strip, Vulpi compila en 57.19 s en limpio y 24.38 s incremental frente a 137.30 s y 45.82 s de Tauri.',
	},
	{
		id: 'kernel-confinement',
		pillEn: 'Kernel Confinement',
		pillEs: 'Confinamiento en kernel',
		titleEn: 'Deny-by-default capabilities + Landlock, Seccomp & Seatbelt',
		titleEs: 'Capacidades denegadas por defecto + Landlock, Seccomp y Seatbelt',
		bodyEn:
			'IPC calls are gated per window, origin, and command via PermissionSet + GrantRegistry, while sidecars run under Linux Landlock/Seccomp-BPF, macOS Seatbelt SBPL, and Windows Job Objects.',
		bodyEs:
			'Las llamadas IPC se filtran por ventana, origen y comando con PermissionSet + GrantRegistry, y los sidecars corren bajo Landlock/Seccomp-BPF en Linux, Seatbelt en macOS y Job Objects en Windows.',
	},
	{
		id: 'zero-copy-io',
		pillEn: 'Bounded I/O',
		pillEs: 'E/S acotada',
		titleEn: 'O(1) Range media streaming & zero-copy BinaryStore',
		titleEs: 'Streaming Range O(1) y BinaryStore sin copias Base64',
		bodyEn:
			'Serving a 1.0 GiB sparse asset via 206 Partial Content sustains 1,374.80 MiB/s at 63.92 MiB peak RSS, while BinaryStore reaches 4,052.97 MiB/s (15.97× faster than JSON+Base64).',
		bodyEs:
			'Servir un archivo de 1.0 GiB vía 206 Partial Content sostiene 1,374.80 MiB/s con 63.92 MiB de RSS pico, y BinaryStore alcanza 4,052.97 MiB/s (15.97× más rápido que JSON+Base64).',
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
			`5-way CI head-to-head (${HEAD_TO_HEAD_METRICS.vulpiVersion}): 11.93 MiB dev disk, 2.38 MiB binary, 57.19 s build, 215.2 µs E2E IPC`,
		measurementStatusEs:
			`Comparativa CI 5-way (${HEAD_TO_HEAD_METRICS.vulpiVersion}): 11.93 MiB disco dev, 2.38 MiB binario, 57.19 s build, 215.2 µs IPC E2E`,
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
			'Measured on ubuntu-24.04 CI: 982.44 MiB dev disk, 3.43 MiB binary, 137.30 s build, 342.5 µs E2E IPC',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 982.44 MiB disco dev, 3.43 MiB binario, 137.30 s build, 342.5 µs IPC E2E',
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
			'Measured on ubuntu-24.04 CI: 127.13 MiB dev disk, 8.12 MiB binary, 46.20 s build, 204.22 MiB PSS (IPC skipped)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 127.13 MiB disco dev, 8.12 MiB binario, 46.20 s build, 204.22 MiB PSS (IPC omitido)',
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
			'Measured on ubuntu-24.04 CI: 279.88 MiB dev disk, 274.43 MiB dist, 259.50 MiB PSS / 566.34 MiB RSS (6 procs)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 279.88 MiB disco dev, 274.43 MiB dist, 259.50 MiB PSS / 566.34 MiB RSS (6 procs)',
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
			'Measured on ubuntu-24.04 CI: 42.81 MiB dev disk, 2.77 MiB bin / 21.42 MiB dist, 275.50 MiB PSS (IPC skipped)',
		measurementStatusEs:
			'Medido en CI ubuntu-24.04: 42.81 MiB disco dev, 2.77 MiB bin / 21.42 MiB dist, 275.50 MiB PSS (IPC omitido)',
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
