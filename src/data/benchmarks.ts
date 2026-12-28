import { SITE_CONFIG } from './site';
import headToHeadRaw from './benchmarks-raw/head_to_head.json';
import dezComparisonRaw from './benchmarks-raw/dez_comparison.json';
import mobileHeadToHeadRaw from './benchmarks-raw/mobile_head_to_head.json';
import latestRaw from './benchmarks-raw/latest.json';
import vulpiIpcRaw from './benchmarks-raw/vulpi-ipc.json';

const KiB = 1024;
const MiB = 1024 * 1024;
const GiB = 1024 * 1024 * 1024;

function fmtMib(bytes: number, digits = 2): string {
	return `${(bytes / MiB).toFixed(digits)} MiB`;
}

function fmtBytesMibOrGib(bytes: number, digits = 2): string {
	return bytes >= GiB ? `${(bytes / GiB).toFixed(digits)} GiB` : `${(bytes / MiB).toFixed(digits)} MiB`;
}

function fmtKibAsMib(kib: number, digits = 2): string {
	return `${(kib / KiB).toFixed(digits)} MiB`;
}

function fmtNum(val: number, digits = 1): string {
	return val.toLocaleString('en-US', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
	});
}

function fmtInt(val: number): string {
	return Math.round(val).toLocaleString('en-US');
}

function fmtRatio(a: number, b: number, digits = 2): string {
	if (!b) return '-';
	return `${(a / b).toFixed(digits)}×`;
}

function fmtUs(us: number): string {
	const digits = us >= 100 ? 1 : 2;
	return `${fmtNum(us, digits)} µs`;
}

function fmtPayloadLabel(rawLabel: string): string {
	return rawLabel.replace(/^(\d+(?:\.\d+)?)([A-Za-z]+)$/, '$1 $2');
}

function shortCpuModel(cpuModel: string): string {
	return cpuModel
		.replace(/\(R\)/g, '')
		.replace(/\(TM\)/g, '')
		.replace(/\s+\d+-Core Processor$/i, '')
		.replace(/\s+Processor$/i, '')
		.replace(/^AMD\s+/i, (m) => (cpuModel.includes('EPYC') ? m : ''))
		.replace(/\s+/g, ' ')
		.trim();
}

function normalizeProcessName(comm: string): string {
	if (comm.startsWith('vulpi')) return `${comm} (host)`;
	if (comm === 'WebKitWebProces') return 'WebKitWebProcess';
	if (comm === 'WebKitNetworkPr') return 'WebKitNetworkProcess';
	return comm;
}

function normalizeFrameworkVersion(id: string, rawVersion: string): string {
	if (id === 'neutralinojs') {
		const m = rawVersion.match(/v[\d.]+/);
		return m ? `neu CLI ${m[0]}` : rawVersion;
	}
	return rawVersion;
}

function formatHostSummary(env: {
	os: string;
	os_release: string;
	arch: string;
	cpu_model: string;
	cpu_count: number;
	ram_total_bytes: number;
	display?: { display?: string | null };
}): string {
	const ramGib = (env.ram_total_bytes / GiB).toFixed(1);
	const displayTag = env.display?.display ? `Xvfb ${env.display.display}` : 'Xvfb';
	const osLabel = env.os_release.includes('azure') || env.os_release.includes('aws') ? 'Ubuntu 24.04' : env.os;
	return `${osLabel} (${env.os} ${env.os_release} ${env.arch}) · ${shortCpuModel(env.cpu_model)} (${env.cpu_count} vCPU, ${ramGib} GiB RAM) · ${displayTag} · v -prod self`;
}

function buildCoreLanguageLabel(
	id: string,
	rawLang: string,
	versions: Record<string, string | undefined>,
): string {
	if (id === 'vulpi') {
		return `${versions.v ?? rawLang} (v -prod self)`;
	}
	if (id === 'tauri') {
		const m = (versions.rustc ?? '').match(/rustc\s+([\d.]+)/);
		return m ? `Rust ${m[1]}` : rawLang;
	}
	if (id === 'wails') {
		const m = (versions.go ?? '').match(/go([\d.]+)/);
		return m ? `Go ${m[1]}` : rawLang;
	}
	if (id === 'electron') {
		const m = (versions.node ?? '').match(/v(\d+)/);
		return m ? `C++ / Node.js ${m[1]}` : rawLang;
	}
	return rawLang;
}

function translateWebviewEngineEs(en: string): string {
	if (en === 'Bundled Chromium') return 'Chromium empaquetado';
	return en.replace(/^OS system webview/i, 'WebView del sistema');
}

// ---------------------------------------------------------------------------
// 1. RECORDED_BENCHMARKS: derived 100% from src/data/benchmarks-raw/latest.json
// ---------------------------------------------------------------------------

const cliArtifact = latestRaw.artifacts.find((a) => a.name === 'vulpi-cli')!;
const minimalArtifact = latestRaw.artifacts.find((a) => a.name === 'examples-minimal')!;
const cliStartup = latestRaw.benchmarks.startup_headless.find((s) => s.label === 'vulpi-cli')!;
const minimalWebview = latestRaw.benchmarks.webview_process_tree_pss.find(
	(w) => w.label === 'vulpi-examples-minimal-webview',
)!;
const ipcInProcRaw = latestRaw.benchmarks.ipc_in_process;
const ipcE2eRaw = latestRaw.benchmarks.ipc_e2e_webview;
const binStreamRaw = latestRaw.benchmarks.ipc_binary_and_streaming;
const largeStreamRaw = binStreamRaw.large_asset_streaming;

const runtimeDispatchScenario =
	ipcInProcRaw.scenarios.find((s) => s.name === 'runtime_dispatch_command') ?? ipcInProcRaw.scenarios[0];
const ipcRouterScenario =
	ipcInProcRaw.scenarios.find((s) => s.name === 'ipc_router_dispatch') ?? ipcInProcRaw.scenarios[1];
const orderedIpcScenarios = [runtimeDispatchScenario, ipcRouterScenario].filter(Boolean);

const latestRuntimeDispatchScenario =
	vulpiIpcRaw.scenarios.find((s) => s.name === 'runtime_dispatch_command') ?? vulpiIpcRaw.scenarios[1];
const latestIpcRouterScenario =
	vulpiIpcRaw.scenarios.find((s) => s.name === 'ipc_router_dispatch') ?? vulpiIpcRaw.scenarios[0];

const runtimeDispatchSpeedupVsV15 = runtimeDispatchScenario.ns_per_op / latestRuntimeDispatchScenario.ns_per_op;
const ipcRouterSpeedupVsV15 = ipcRouterScenario.ns_per_op / latestIpcRouterScenario.ns_per_op;

export const HOT_PATH_BENCHMARKS = {
	vulpiVersion: headToHeadRaw.environment.versions.vulpi || SITE_CONFIG.latestTag,
	vulpiCommit: headToHeadRaw.environment.versions.vulpi_commit || 'dc9006d',
	vulpiPrUrl: 'https://github.com/vulpi-apps/vulpi/pull/314',
	benchmarksPrUrl: 'https://github.com/vulpi-apps/benchmarks/pull/35',
	benchmarksCommit: 'a83924ea',
	minimalHeadlessMib: '1.12 MiB',
	inProcess: {
		label: vulpiIpcRaw.label,
		totalIterations: vulpiIpcRaw.iterations,
		iterationsPerScenario: vulpiIpcRaw.iterations_per_scenario,
		warmupIterationsPerScenario: vulpiIpcRaw.warmup_iterations_per_scenario,
		elapsedMs: vulpiIpcRaw.elapsed_ms,
		overallOpsPerSec: fmtNum(vulpiIpcRaw.ops_per_sec, 1),
		vVersion: vulpiIpcRaw.environment.v_version,
		host: `${vulpiIpcRaw.environment.os} ${vulpiIpcRaw.environment.os_release} ${vulpiIpcRaw.environment.arch} · ${vulpiIpcRaw.environment.v_version}`,
		baselineVersion: latestRaw.vulpi_version,
		runtimeDispatch: {
			name: latestRuntimeDispatchScenario.name,
			iterations: latestRuntimeDispatchScenario.iterations,
			opsPerSec: fmtNum(latestRuntimeDispatchScenario.ops_per_sec, 1),
			opsPerSecM: `${(latestRuntimeDispatchScenario.ops_per_sec / 1_000_000).toFixed(2)}M ops/s`,
			nsPerOp: latestRuntimeDispatchScenario.ns_per_op,
			baselineNsPerOp: runtimeDispatchScenario.ns_per_op,
			speedupVsBaseline: `${runtimeDispatchSpeedupVsV15.toFixed(2)}×`,
		},
		ipcRouter: {
			name: latestIpcRouterScenario.name,
			iterations: latestIpcRouterScenario.iterations,
			opsPerSec: fmtNum(latestIpcRouterScenario.ops_per_sec, 1),
			opsPerSecM: `${(latestIpcRouterScenario.ops_per_sec / 1_000_000).toFixed(2)}M ops/s`,
			nsPerOp: latestIpcRouterScenario.ns_per_op,
			baselineNsPerOp: ipcRouterScenario.ns_per_op,
			speedupVsBaseline: `${ipcRouterSpeedupVsV15.toFixed(2)}×`,
		},
	},
	binaryAndStreaming: {
		binary64kMibS: '5,909-6,543 MiB/s',
		binary1mMibS: '4,027 MiB/s',
		range1gMibS: '1,126 MiB/s',
		range1gRssDelta: '+24 MiB',
	},
} as const;

const latestHostV = (() => {
	const parts = String(latestRaw.environment.toolchains.v || '').trim().split(/\s+/);
	if (parts.length >= 3) {
		return `${parts[0]} ${parts[1]} (${parts[2]})`;
	}
	return String(latestRaw.environment.toolchains.v || 'V');
})();

export const RECORDED_BENCHMARKS = {
	version: latestRaw.vulpi_version,
	recordedAt: latestRaw.generated_at,
	host: `${latestRaw.environment.os} ${latestRaw.environment.os_release} ${latestRaw.environment.arch} · ${shortCpuModel(latestRaw.environment.cpu_model)} · ${latestHostV}`,
	cli: {
		label: cliArtifact.name,
		defaultSizeMib: `${cliArtifact.default.size_mib.toFixed(3)} MiB`,
		strippedSizeMib: `${cliArtifact.stripped.size_mib.toFixed(2)} MiB`,
		strippedSizeBytes: cliArtifact.stripped.size_bytes,
		coldStartupMs: cliStartup.startup_cold.median_ms,
		warmMedianMs: cliStartup.startup_warm.median_ms,
		warmP95Ms: cliStartup.startup_warm.p95_ms,
		peakRssMib: `${cliStartup.rss.peak_rss_mib.toFixed(3)} MiB`,
		runs: cliStartup.startup_warm.n,
	},
	minimal: {
		label: 'examples/minimal',
		defaultSizeMib: `${minimalArtifact.default.size_mib.toFixed(3)} MiB`,
		strippedSizeMib: `${minimalArtifact.stripped.size_mib.toFixed(2)} MiB`,
		strippedSizeBytes: minimalArtifact.stripped.size_bytes,
		liveWebviewPeakPssMib: `${minimalWebview.process_tree.peak_pss_mib.toFixed(1)} MiB`,
		liveWebviewMedianPssMib: `${minimalWebview.process_tree.median_pss_mib.toFixed(1)} MiB`,
		processCount: minimalWebview.process_tree.process_count,
		processes: [...minimalWebview.process_tree.processes]
			.sort((a, b) => b.pss_kb - a.pss_kb)
			.map((p) => ({
				name: normalizeProcessName(p.comm),
				pssMib: fmtKibAsMib(p.pss_kb, 1),
				rssMib: fmtKibAsMib(p.rss_kb, 1),
			})),
		scopeEn:
			'Stripped binary size and real Linux /proc/<pid>/smaps_rollup PSS summed across the full live WebKitGTK 4.1 descendant process tree (host + WebKitWebProcess + WebKitNetworkProcess).',
		scopeEs:
			'Tamaño de binario sin símbolos y PSS real en Linux (/proc/<pid>/smaps_rollup) sumado en todo el árbol de procesos vivo de WebKitGTK 4.1 (host + WebKitWebProcess + WebKitNetworkProcess).',
	},
	ipcInProcess: {
		label: ipcInProcRaw.label,
		totalIterations: ipcInProcRaw.iterations,
		elapsedMs: ipcInProcRaw.elapsed_ms,
		overallOpsPerSec: fmtNum(ipcInProcRaw.ops_per_sec, 1),
		runtimeDispatchOpsPerSec: `${(runtimeDispatchScenario.ops_per_sec / 1_000_000).toFixed(2)}M ops/s`,
		runtimeDispatchNs: runtimeDispatchScenario.ns_per_op,
		scenarios: orderedIpcScenarios.map((s) => ({
			name: s.name,
			iterations: s.iterations,
			elapsedMs: s.elapsed_ms,
			opsPerSec: fmtNum(s.ops_per_sec, 1),
			nsPerOp: s.ns_per_op,
		})),
		scopeEn: `In-process router and command dispatch floor (${fmtInt(ipcInProcRaw.warmup_iterations_per_scenario)} warmup + ${fmtInt(ipcInProcRaw.iterations_per_scenario)} timed iterations with checksum verification).`,
		scopeEs: `Piso de despacho en proceso del router y runtime (${fmtInt(ipcInProcRaw.warmup_iterations_per_scenario)} calentamiento + ${fmtInt(ipcInProcRaw.iterations_per_scenario)} iteraciones con verificación).`,
	},
	ipcE2eWebview: {
		label: ipcE2eRaw.label,
		iterations: ipcE2eRaw.iterations,
		batches: ipcE2eRaw.batches,
		batchSize: ipcE2eRaw.batch_size,
		elapsedMs: ipcE2eRaw.elapsed_ms,
		opsPerSec: fmtNum(ipcE2eRaw.ops_per_sec, 1),
		p50Us: Number(ipcE2eRaw.rtt_us.p50_us.toFixed(2)),
		p95Us: Number(ipcE2eRaw.rtt_us.p95_us.toFixed(2)),
		p99Us: Number(ipcE2eRaw.rtt_us.p99_us.toFixed(2)),
		minUs: Number(ipcE2eRaw.rtt_us.min_us.toFixed(2)),
		scopeEn: `Live WebKitGTK 4.1 window.__vulpi__.invoke -> native ipc.Router -> Promise resolve across ${fmtInt(ipcE2eRaw.iterations)} sequential round-trips (${ipcE2eRaw.batches} batches × ${ipcE2eRaw.batch_size} calls).`,
		scopeEs: `Ida y vuelta real en WebKitGTK 4.1 vivo: window.__vulpi__.invoke -> ipc.Router nativo -> Promise resolve en ${fmtInt(ipcE2eRaw.iterations)} llamadas secuenciales (${ipcE2eRaw.batches} lotes × ${ipcE2eRaw.batch_size}).`,
	},
	binaryAndStreaming: {
		payloads: binStreamRaw.payload_comparison.map((p) => ({
			label: fmtPayloadLabel(p.label),
			iterations: p.iterations,
			binaryUs: fmtUs(p.binary_store.mean_us),
			binaryMibS: `${fmtNum(p.binary_store.throughput_mib_s, 2)} MiB/s`,
			jsonUs: fmtUs(p.json_base64.mean_us),
			jsonMibS: `${fmtNum(p.json_base64.throughput_mib_s, 2)} MiB/s`,
			speedup: `${p.speedup_binary_store_over_json_base64.toFixed(2)}x`,
			speedupNum: p.speedup_binary_store_over_json_base64,
		})),
		streaming: {
			fixtureGib: `${largeStreamRaw.fixture_size_gib.toFixed(1)} GiB`,
			chunkSizeKib: `${Math.round(largeStreamRaw.chunk_size_bytes / KiB)} KiB`,
			chunks: largeStreamRaw.chunks_streamed,
			bytesStreamedMib: `${(largeStreamRaw.bytes_streamed / MiB).toFixed(1)} MiB`,
			elapsedMs: largeStreamRaw.elapsed_ms,
			throughputMibS: `${fmtNum(largeStreamRaw.throughput_mib_s, 2)} MiB/s`,
			peakRssMib: fmtKibAsMib(largeStreamRaw.rss_hwm_kb, 2),
			rssHwmKb: largeStreamRaw.rss_hwm_kb,
			scopeEn: `Disk-backed 206 Partial Content Range streaming over a ${largeStreamRaw.fixture_size_gib.toFixed(1)} GiB sparse fixture via ProtocolRegistry.register_file_asset with O(1) bounded memory.`,
			scopeEs: `Streaming 206 Partial Content desde disco sobre un archivo de ${largeStreamRaw.fixture_size_gib.toFixed(1)} GiB con ProtocolRegistry.register_file_asset y memoria acotada O(1).`,
		},
	},
} as const;

// ---------------------------------------------------------------------------
// 2. HEAD_TO_HEAD_METRICS: derived 100% from benchmarks-raw/head_to_head.json
// ---------------------------------------------------------------------------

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

const h2hDisplayNames: Record<HeadToHeadFramework['id'], string> = {
	vulpi: 'Vulpi',
	tauri: 'Tauri v2',
	wails: 'Wails v2',
	electron: 'Electron',
	neutralinojs: 'Neutralinojs',
};

const h2hHostSummary = formatHostSummary(headToHeadRaw.environment);
const h2hFrameworks: HeadToHeadFramework[] = headToHeadRaw.frameworks.map((fw) => {
	const id = fw.id as HeadToHeadFramework['id'];
	return {
		id,
		name: h2hDisplayNames[id] ?? fw.name,
		version: normalizeFrameworkVersion(id, fw.version),
		coreLanguage: buildCoreLanguageLabel(id, fw.core_language, headToHeadRaw.environment.versions),
		webviewEngineEn: fw.webview_engine,
		webviewEngineEs: translateWebviewEngineEs(fw.webview_engine),
		status: fw.status as 'ok' | 'skipped',
		skipReason: fw.skip_reason,
		buildCommand: fw.build_command,
		cleanBuildS: fw.clean_build_s,
		incrementalRebuildS: fw.incremental_rebuild_s,
		binarySizeBytes: fw.binary_size_bytes,
		distributionSizeBytes: fw.distribution_size_bytes,
		devWorkspaceBytes: fw.dev_workspace_bytes,
		devBreakdownBytes: {
			targetOrBuildCache: fw.dev_breakdown_bytes.target_or_build_cache,
			nodeModules: fw.dev_breakdown_bytes.node_modules,
			sourcesAndAssets: fw.dev_breakdown_bytes.sources_and_assets,
		},
		liveWebviewTreePssKib: fw.live_webview_tree_pss_kib,
		liveWebviewTreeRssKib: fw.live_webview_tree_rss_kib,
		peakPssKib: fw.process_tree_details.peak_pss_kib,
		peakRssKib: fw.process_tree_details.peak_rss_kib,
		processCount: fw.process_count,
		e2eIpcRttP50Us: fw.e2e_ipc_rtt_p50_us,
		e2eIpcRttP95Us: fw.e2e_ipc_rtt_p95_us,
		e2eIpcOpsPerSec: fw.e2e_ipc_ops_per_sec,
		e2eIpcStatus: fw.e2e_ipc_details.status as 'ok' | 'skipped',
		e2eIpcSkipReason: fw.e2e_ipc_details.skip_reason,
	};
});

const h2hSettleS = Math.round(headToHeadRaw.environment.sample_sizes.gui_settle_ms / 1000);
const h2hElectronRaw = headToHeadRaw.frameworks.find((f) => f.id === 'electron')!;
const h2hElectronIpcIter = h2hElectronRaw.e2e_ipc_details.iterations ?? 0;

export const HEAD_TO_HEAD_METRICS = {
	schemaVersion: headToHeadRaw.schema_version,
	generatedAt: headToHeadRaw.generated_at,
	runUrl: headToHeadRaw.environment.github_actions.run_url,
	runId: headToHeadRaw.environment.github_actions.run_id,
	benchmarksSha: headToHeadRaw.environment.github_actions.sha,
	vulpiVersion: headToHeadRaw.environment.versions.vulpi || SITE_CONFIG.latestTag,
	vulpiCommit: headToHeadRaw.environment.versions.vulpi_commit,
	examplesCommit: headToHeadRaw.environment.versions.examples_commit,
	hostSummaryEn: h2hHostSummary,
	hostSummaryEs: h2hHostSummary,
	frameworks: h2hFrameworks,
	methodologyNotesEn: [
		`All ${h2hFrameworks.length} frameworks were built and executed sequentially on the exact same GitHub Actions runner (${h2hHostSummary}) with zero concurrent builds.`,
		'Vulpi measures examples/minimal built via vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections,--no-export-dynamic,--as-needed + strip --strip-all) using the production-compiled V compiler (`v -prod self` in CI, matching release-built rustc/go).',
		'Tauri v2 uses its official size-optimized release profile (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'Dev workspace disk usage measures build cache/target/, node_modules, and app sources immediately after a clean release build (excluding .git).',
		`Live GUI memory sums /proc/<pid>/smaps_rollup PSS & RSS across the full descendant process tree after settling ${h2hSettleS} seconds (excluding Xvfb).`,
		`Wails v2 and Neutralinojs E2E IPC probes are marked skipped rather than extrapolated; Electron IPC uses ipcRenderer.invoke (${fmtInt(h2hElectronIpcIter)} calls).`,
	],
	methodologyNotesEs: [
		`Los ${h2hFrameworks.length} frameworks se compilaron y ejecutaron secuencialmente en el mismo runner de GitHub Actions (${h2hHostSummary}) sin contención.`,
		'Vulpi mide examples/minimal compilado con vulpi build --profile release (-prod -Os -ffunction-sections -fdata-sections -fno-lto -Wl,--gc-sections,--no-export-dynamic,--as-needed + strip --strip-all) usando el compilador V compilado en modo producción (`v -prod self` en CI, al igual que rustc/go).',
		'Tauri v2 usa su perfil oficial optimizado para tamaño (opt-level="s", lto=true, codegen-units=1, strip=true, panic="abort").',
		'El uso de disco en desarrollo suma target/caché, node_modules y código fuente tras una compilación limpia en release (excluyendo .git).',
		`La memoria GUI viva suma /proc/<pid>/smaps_rollup PSS y RSS en todo el árbol de procesos tras ${h2hSettleS} s de estabilización (sin Xvfb).`,
		`Las sondas IPC E2E de Wails v2 y Neutralinojs quedan marcadas como omitidas en lugar de extrapolarse; Electron usa ipcRenderer.invoke (${fmtInt(h2hElectronIpcIter)} llamadas).`,
	],
} as const;

// ---------------------------------------------------------------------------
// 3. DEZ_COMPARISON_METRICS: derived 100% from benchmarks-raw/dez_comparison.json
// ---------------------------------------------------------------------------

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

const dezTauriRaw = dezComparisonRaw.targets.find((t) => t.framework === 'tauri')!;
const dezVulpiRaw = dezComparisonRaw.targets.find((t) => t.framework === 'vulpi')!;

function mapDezSide(raw: typeof dezTauriRaw | typeof dezVulpiRaw): DezComparisonSide {
	const cleanBreakdown = raw.clean_release_breakdown as Record<string, number>;
	const combinedBreakdown = raw.dev_and_release_breakdown as Record<string, number>;
	const cleanCache = cleanBreakdown.rust_target_bytes ?? cleanBreakdown.vulpi_build_bytes ?? 0;
	const combinedCache = combinedBreakdown.rust_target_bytes ?? combinedBreakdown.vulpi_build_bytes ?? 0;
	return {
		label: raw.name,
		ref: raw.ref,
		commit: raw.commit,
		cleanReleaseDevWorkspaceBytes: raw.clean_release_dev_workspace_bytes,
		devAndReleaseWorkspaceBytes: raw.dev_and_release_workspace_bytes,
		cleanReleaseBuildCacheBytes: cleanCache,
		combinedBuildCacheBytes: combinedCache,
		nodeModulesBytes: raw.clean_release_breakdown.node_modules_bytes,
		sharedSidecarsAndResourcesBytes: raw.clean_release_breakdown.bundled_sidecars_and_resources_bytes,
		sourcesAndDistBytes: raw.clean_release_breakdown.sources_and_dist_bytes,
		rawBinarySizeBytes: raw.raw_binary_size_bytes,
		binarySizeBytes: raw.binary_size_bytes,
		bundleFormat: raw.bundle_format as 'deb',
		bundleSizeBytes: raw.bundle_size_bytes,
		cleanBuildS: raw.clean_build_s,
		incrementalRebuildS: raw.incremental_rebuild_s,
		debugBuildS: raw.debug_build_s,
		startupToVisibleMs: raw.startup_to_visible_ms,
		liveWebviewTreePssKib: raw.live_webview_tree_pss_kib,
		liveWebviewTreeRssKib: raw.live_webview_tree_rss_kib,
		peakPssKib: raw.process_tree_details.peak_pss_kib,
		processCount: raw.process_count,
		e2eIpcRttP50Us: raw.e2e_ipc_rtt_p50_us,
		e2eIpcRttP95Us: raw.e2e_ipc_rtt_p95_us,
		e2eIpcOpsPerSec: raw.e2e_ipc_ops_per_sec,
		e2eIpcStatus: raw.e2e_ipc_details.status as 'ok' | 'skipped',
		e2eIpcSkipReason: raw.e2e_ipc_details.skip_reason,
	};
}

const dezTauri = mapDezSide(dezTauriRaw);
const dezVulpi = mapDezSide(dezVulpiRaw);
const dezHostSummary = formatHostSummary(dezComparisonRaw.environment);
const dezSharedSidecarsMib = fmtMib(dezVulpi.sharedSidecarsAndResourcesBytes);
const dezSharedSidecarsBytes = fmtInt(dezVulpi.sharedSidecarsAndResourcesBytes);
const dezBinaryRatioStr = fmtRatio(dezTauri.binarySizeBytes, dezVulpi.binarySizeBytes);

export const DEZ_COMPARISON_METRICS: DezComparisonMetrics = {
	generatedAt: dezComparisonRaw.generated_at,
	runUrl: dezComparisonRaw.environment.github_actions.run_url,
	runId: dezComparisonRaw.environment.github_actions.run_id,
	benchmarksSha: dezComparisonRaw.environment.github_actions.sha,
	vulpiVersion: dezComparisonRaw.environment.versions.vulpi || SITE_CONFIG.latestTag,
	vulpiCommit: dezComparisonRaw.environment.versions.vulpi_commit,
	hostSummaryEn: dezHostSummary,
	hostSummaryEs: dezHostSummary,
	tauriBaselineCommit: dezTauri.commit,
	vulpiMigratedCommit: dezVulpi.commit,
	tauri: dezTauri,
	vulpi: dezVulpi,
	methodologyNotesEn: [
		`Both Dez targets (${dezTauri.ref} src-tauri/ vs main src-vulpi/) ran sequentially on the exact same CI runner (${dezHostSummary}), with V compiled in production mode (\`v -prod self\`) before timing \`npx vulpi build --profile release\`.`,
		`Both workspaces include ${dezSharedSidecarsMib} (${dezSharedSidecarsBytes} B) of identical bundled sidecars, fonts, and libraries (deno, ffmpeg, ffprobe, skia-canvas, builtin-apps) reported separately from build caches.`,
		'Combined dev+release workspace captures running both debug/dev and release builds (capturing Rust incremental/debug/release target/ artifacts vs Vulpi target/ + isolated VTMP/VCACHE).',
		`Apples-to-apples native binary comparison strips symbols: ${fmtMib(dezVulpi.binarySizeBytes)} (Vulpi) vs ${fmtMib(dezTauri.binarySizeBytes)} (Tauri, ${dezBinaryRatioStr} larger). The .deb figures (${fmtMib(dezVulpi.bundleSizeBytes)} vs ${fmtMib(dezTauri.bundleSizeBytes)}) reflect Tauri bundling the ${dezSharedSidecarsMib} shared resources inside .deb whereas vulpi package --format deb currently packages the native binary and desktop metadata.`,
	],
	methodologyNotesEs: [
		`Ambas variantes de Dez (${dezTauri.ref} src-tauri/ frente a main src-vulpi/) se compilaron y midieron secuencialmente en el mismo runner (${dezHostSummary}), compilando V en modo producción (\`v -prod self\`) antes de medir \`npx vulpi build --profile release\`.`,
		`Ambos espacios de trabajo comparten ${dezSharedSidecarsMib} (${dezSharedSidecarsBytes} B) de sidecars, fuentes y librerías idénticos (deno, ffmpeg, ffprobe, skia-canvas, builtin-apps) desglosados por separado del caché de compilación.`,
		'El modo combinado dev+release mide compilar tanto en debug/dev como en release (capturando target/ de Rust frente a target/ + VTMP/VCACHE en Vulpi).',
		`La comparativa directa de binario nativo sin símbolos es ${fmtMib(dezVulpi.binarySizeBytes)} (Vulpi) frente a ${fmtMib(dezTauri.binarySizeBytes)} (Tauri, ${dezBinaryRatioStr} mayor). Los tamaños .deb (${fmtMib(dezVulpi.bundleSizeBytes)} vs ${fmtMib(dezTauri.bundleSizeBytes)}) reflejan que Tauri empaqueta los ${dezSharedSidecarsMib} compartidos dentro del .deb mientras que vulpi package --format deb empaqueta el binario nativo y metadatos de escritorio.`,
	],
};

// ---------------------------------------------------------------------------
// 4. Derived KPI cards (BIG_NUMBERS), BIG_FACTS, and COMPETITOR_BASELINES
// ---------------------------------------------------------------------------

const vulpiFw = HEAD_TO_HEAD_METRICS.frameworks.find((f) => f.id === 'vulpi')!;
const tauriFw = HEAD_TO_HEAD_METRICS.frameworks.find((f) => f.id === 'tauri')!;
const wailsFw = HEAD_TO_HEAD_METRICS.frameworks.find((f) => f.id === 'wails')!;
const electronFw = HEAD_TO_HEAD_METRICS.frameworks.find((f) => f.id === 'electron')!;
const neuFw = HEAD_TO_HEAD_METRICS.frameworks.find((f) => f.id === 'neutralinojs')!;

const maxBinaryStoreSpeedup = Math.max(
	...RECORDED_BENCHMARKS.binaryAndStreaming.payloads.map((p) => p.speedupNum),
);
const vulpiCleanBuild = (vulpiFw.cleanBuildS ?? 0).toFixed(2);
const vulpiIncrBuild = (vulpiFw.incrementalRebuildS ?? 0).toFixed(2);
const tauriCleanBuild = (tauriFw.cleanBuildS ?? 0).toFixed(2);
const tauriIncrBuild = (tauriFw.incrementalRebuildS ?? 0).toFixed(2);
const wailsCleanBuild = (wailsFw.cleanBuildS ?? 0).toFixed(2);

const cleanBuildRatioVsTauri = fmtRatio(tauriFw.cleanBuildS ?? 0, vulpiFw.cleanBuildS ?? 1);
const cleanBuildRatioVsWails = fmtRatio(wailsFw.cleanBuildS ?? 0, vulpiFw.cleanBuildS ?? 1);
const incrBuildRatioVsTauri = fmtRatio(tauriFw.incrementalRebuildS ?? 0, vulpiFw.incrementalRebuildS ?? 1);
const dezCleanBuildRatio = fmtRatio(dezTauri.cleanBuildS, dezVulpi.cleanBuildS);
const devDiskRatioVsTauri = fmtRatio(tauriFw.devWorkspaceBytes, vulpiFw.devWorkspaceBytes);
const devDiskRatioVsTauriRounded = `${Math.round(tauriFw.devWorkspaceBytes / vulpiFw.devWorkspaceBytes)}×`;
const dezCombinedCacheRatio = fmtRatio(dezTauri.combinedBuildCacheBytes, dezVulpi.combinedBuildCacheBytes);
const dezCleanCacheRatio = fmtRatio(dezTauri.cleanReleaseBuildCacheBytes, dezVulpi.cleanReleaseBuildCacheBytes);
const dezCombinedWsRatio = fmtRatio(dezTauri.devAndReleaseWorkspaceBytes, dezVulpi.devAndReleaseWorkspaceBytes);
const binRatioVsTauri = fmtRatio(tauriFw.binarySizeBytes, vulpiFw.binarySizeBytes);
const binRatioVsWails = fmtRatio(wailsFw.binarySizeBytes, vulpiFw.binarySizeBytes);
const distRatioVsNeu = fmtRatio(neuFw.distributionSizeBytes, vulpiFw.distributionSizeBytes, 1);
const distRatioVsElectronRounded = `${Math.floor(electronFw.distributionSizeBytes / vulpiFw.distributionSizeBytes)}×`;
const distRatioVsElectronExact = fmtRatio(electronFw.distributionSizeBytes, vulpiFw.distributionSizeBytes);
const ipcRatioVsTauri = fmtRatio(vulpiFw.e2eIpcOpsPerSec ?? 0, tauriFw.e2eIpcOpsPerSec ?? 1);
const ipcP50RatioVsTauri = fmtRatio(tauriFw.e2eIpcRttP50Us ?? 0, vulpiFw.e2eIpcRttP50Us ?? 1);
const ipcP50LowerVsElectronPct = `${((1 - (vulpiFw.e2eIpcRttP50Us ?? 0) / (electronFw.e2eIpcRttP50Us ?? 1)) * 100).toFixed(1)}%`;

const vulpiIpcOps = fmtNum(vulpiFw.e2eIpcOpsPerSec ?? 0, 1);
const vulpiIpcP50 = (vulpiFw.e2eIpcRttP50Us ?? 0).toFixed(1);
const electronIpcOps = fmtNum(electronFw.e2eIpcOpsPerSec ?? 0, 1);
const electronIpcP50 = (electronFw.e2eIpcRttP50Us ?? 0).toFixed(1);
const tauriIpcOps = fmtNum(tauriFw.e2eIpcOpsPerSec ?? 0, 1);
const tauriIpcP50 = (tauriFw.e2eIpcRttP50Us ?? 0).toFixed(1);
const dezVulpiIpcOps = fmtNum(dezVulpi.e2eIpcOpsPerSec ?? 0, 1);
const dezTauriIpcOps = fmtNum(dezTauri.e2eIpcOpsPerSec ?? 0, 1);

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
		value: `${vulpiCleanBuild} s`,
		deltaEn: `${cleanBuildRatioVsTauri} faster than Tauri · ${cleanBuildRatioVsWails} vs Wails`,
		deltaEs: `${cleanBuildRatioVsTauri} más rápida que Tauri · ${cleanBuildRatioVsWails} vs Wails`,
		captionEn: `Minimal: ${vulpiCleanBuild} s vs ${tauriCleanBuild} s Tauri and ${wailsCleanBuild} s Wails (${vulpiIncrBuild} s vs ${tauriIncrBuild} s incr., ${incrBuildRatioVsTauri}). Dez: ${dezVulpi.cleanBuildS.toFixed(2)} s vs ${dezTauri.cleanBuildS.toFixed(2)} s Tauri.`,
		captionEs: `Mínima: ${vulpiCleanBuild} s vs ${tauriCleanBuild} s Tauri y ${wailsCleanBuild} s Wails (${vulpiIncrBuild} s vs ${tauriIncrBuild} s incr., ${incrBuildRatioVsTauri}). Dez: ${dezVulpi.cleanBuildS.toFixed(2)} s vs ${dezTauri.cleanBuildS.toFixed(2)} s Tauri.`,
		tone: 'info',
	},
	{
		id: 'minimal-dev-disk',
		eyebrowEn: 'Minimal dev workspace',
		eyebrowEs: 'Disco dev (app mínima)',
		value: fmtMib(vulpiFw.devWorkspaceBytes),
		deltaEn: `${devDiskRatioVsTauriRounded} smaller than Tauri`,
		deltaEs: `${devDiskRatioVsTauriRounded} menor que Tauri`,
		captionEn: `${fmtInt(vulpiFw.devWorkspaceBytes)} B total vs ${fmtMib(tauriFw.devWorkspaceBytes)} (Tauri), ${fmtMib(electronFw.devWorkspaceBytes)} (Electron), ${fmtMib(wailsFw.devWorkspaceBytes)} (Wails), ${fmtMib(neuFw.devWorkspaceBytes)} (Neutralino).`,
		captionEs: `${fmtInt(vulpiFw.devWorkspaceBytes)} B totales frente a ${fmtMib(tauriFw.devWorkspaceBytes)} (Tauri), ${fmtMib(electronFw.devWorkspaceBytes)} (Electron), ${fmtMib(wailsFw.devWorkspaceBytes)} (Wails) y ${fmtMib(neuFw.devWorkspaceBytes)} (Neutralino).`,
		tone: 'fox',
	},
	{
		id: 'dez-target-cache',
		eyebrowEn: 'Dez dev+release cache',
		eyebrowEs: 'Caché dev+release en Dez',
		value: fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes),
		deltaEn: `${dezCombinedCacheRatio} smaller than Tauri (${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)})`,
		deltaEs: `${dezCombinedCacheRatio} menor que Tauri (${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)})`,
		captionEn: `Clean release cache: ${fmtBytesMibOrGib(dezVulpi.cleanReleaseBuildCacheBytes)} vs ${fmtBytesMibOrGib(dezTauri.cleanReleaseBuildCacheBytes)} (${dezCleanCacheRatio}). Combined full workspace: ${fmtBytesMibOrGib(dezVulpi.devAndReleaseWorkspaceBytes)} vs ${fmtBytesMibOrGib(dezTauri.devAndReleaseWorkspaceBytes)} (${dezCombinedWsRatio}).`,
		captionEs: `Caché release limpio: ${fmtBytesMibOrGib(dezVulpi.cleanReleaseBuildCacheBytes)} vs ${fmtBytesMibOrGib(dezTauri.cleanReleaseBuildCacheBytes)} (${dezCleanCacheRatio}). Workspace combinado: ${fmtBytesMibOrGib(dezVulpi.devAndReleaseWorkspaceBytes)} vs ${fmtBytesMibOrGib(dezTauri.devAndReleaseWorkspaceBytes)} (${dezCombinedWsRatio}).`,
		tone: 'fox',
	},
	{
		id: 'minimal-binary',
		eyebrowEn: 'Minimal stripped binary',
		eyebrowEs: 'Binario mínimo sin símbolos',
		value: fmtMib(vulpiFw.binarySizeBytes),
		deltaEn: `${binRatioVsTauri} smaller than Tauri · ${distRatioVsElectronRounded} vs Electron`,
		deltaEs: `${binRatioVsTauri} menor que Tauri · ${distRatioVsElectronRounded} vs Electron`,
		captionEn: `${fmtInt(vulpiFw.binarySizeBytes)} B GUI binary (${HOT_PATH_BENCHMARKS.minimalHeadlessMib} headless) vs ${fmtMib(tauriFw.binarySizeBytes)} (Tauri), ${fmtMib(wailsFw.binarySizeBytes)} (Wails), ${fmtMib(neuFw.distributionSizeBytes)} (Neutralino), ${fmtMib(electronFw.distributionSizeBytes)} (Electron).`,
		captionEs: `${fmtInt(vulpiFw.binarySizeBytes)} B GUI (${HOT_PATH_BENCHMARKS.minimalHeadlessMib} headless) frente a ${fmtMib(tauriFw.binarySizeBytes)} (Tauri), ${fmtMib(wailsFw.binarySizeBytes)} (Wails), ${fmtMib(neuFw.distributionSizeBytes)} (Neutralino) y ${fmtMib(electronFw.distributionSizeBytes)} (Electron).`,
		tone: 'ok',
	},
	{
		id: 'live-e2e-ipc',
		eyebrowEn: `Live E2E IPC (lowest p50 of ${HEAD_TO_HEAD_METRICS.frameworks.length})`,
		eyebrowEs: `IPC E2E vivo (menor p50 de ${HEAD_TO_HEAD_METRICS.frameworks.length})`,
		value: `${vulpiIpcP50} µs p50`,
		deltaEn: `${vulpiIpcOps} ops/s · ${ipcP50LowerVsElectronPct} lower p50 than Electron`,
		deltaEs: `${vulpiIpcOps} ops/s · ${ipcP50LowerVsElectronPct} menos p50 que Electron`,
		captionEn: `${ipcP50RatioVsTauri} lower p50 and ${ipcRatioVsTauri} higher throughput than Tauri (${tauriIpcP50} µs, ${tauriIpcOps} ops/s); Electron p50 is ${electronIpcP50} µs. In-process floor: ${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.nsPerOp} ns/op (${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.opsPerSecM}).`,
		captionEs: `p50 ${ipcP50RatioVsTauri} menor y ${ipcRatioVsTauri} más rendimiento que Tauri (${tauriIpcP50} µs, ${tauriIpcOps} ops/s); Electron marca ${electronIpcP50} µs p50. Piso en proceso: ${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.nsPerOp} ns/op (${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.opsPerSecM}).`,
		tone: 'ok',
	},
	{
		id: 'dez-binary-and-io',
		eyebrowEn: 'BinaryStore & 1 GiB Range I/O',
		eyebrowEs: 'BinaryStore y Range 1 GiB',
		value: HOT_PATH_BENCHMARKS.binaryAndStreaming.binary64kMibS,
		deltaEn: `64 KiB raw IPC · ${HOT_PATH_BENCHMARKS.binaryAndStreaming.binary1mMibS} at 1 MiB`,
		deltaEs: `IPC binario 64 KiB · ${HOT_PATH_BENCHMARKS.binaryAndStreaming.binary1mMibS} en 1 MiB`,
		captionEn: `1 GiB disk-backed 206 Range streaming hits ${HOT_PATH_BENCHMARKS.binaryAndStreaming.range1gMibS} with ${HOT_PATH_BENCHMARKS.binaryAndStreaming.range1gRssDelta} bounded RSS. Dez stripped binary: ${fmtMib(dezVulpi.binarySizeBytes)} vs ${fmtMib(dezTauri.binarySizeBytes)} Tauri (${dezBinaryRatioStr}).`,
		captionEs: `Streaming 206 Range en disco de 1 GiB alcanza ${HOT_PATH_BENCHMARKS.binaryAndStreaming.range1gMibS} con ${HOT_PATH_BENCHMARKS.binaryAndStreaming.range1gRssDelta} RSS acotado. Binario Dez: ${fmtMib(dezVulpi.binarySizeBytes)} vs ${fmtMib(dezTauri.binarySizeBytes)} Tauri (${dezBinaryRatioStr}).`,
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
		titleEn: `${fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes)} vs ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)} combined dev+release cache in Dez`,
		titleEs: `${fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes)} frente a ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)} de caché dev+release en Dez`,
		bodyEn: `Migrating Dez from Tauri v2 to Vulpi cut combined dev+release compiler artifacts by ${dezCombinedCacheRatio} (${fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes)} vs ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)}) and total workspace size by ${dezCombinedWsRatio} (${fmtBytesMibOrGib(dezVulpi.devAndReleaseWorkspaceBytes)} vs ${fmtBytesMibOrGib(dezTauri.devAndReleaseWorkspaceBytes)}), even with ${dezSharedSidecarsMib} of identical sidecars.`,
		bodyEs: `Migrar Dez de Tauri v2 a Vulpi redujo los artefactos combinados dev+release ${dezCombinedCacheRatio} (${fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes)} vs ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)}) y el workspace total ${dezCombinedWsRatio} (${fmtBytesMibOrGib(dezVulpi.devAndReleaseWorkspaceBytes)} vs ${fmtBytesMibOrGib(dezTauri.devAndReleaseWorkspaceBytes)}), incluso con ${dezSharedSidecarsMib} de sidecars compartidos.`,
	},
	{
		id: 'fastest-e2e-ipc',
		pillEn: 'Synchronous Bridge Replies',
		pillEs: 'Respuestas síncronas',
		titleEn: `${vulpiIpcP50} µs p50 E2E WebView IPC & ${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.nsPerOp} ns/op in-process floor`,
		titleEs: `IPC E2E de ${vulpiIpcP50} µs p50 y despacho en proceso de ${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.nsPerOp} ns/op`,
		bodyEn: `Direct sync dispatch, single-pass bridge replies, and BinaryStore fast paths in ${HEAD_TO_HEAD_METRICS.vulpiVersion} hit ${vulpiIpcP50} µs p50 (${vulpiIpcOps} ops/s) in live WebKitGTK CI: ${ipcP50LowerVsElectronPct} lower p50 than Electron (${electronIpcP50} µs) and ${ipcP50RatioVsTauri} lower p50 (${ipcRatioVsTauri} throughput) than Tauri (${tauriIpcP50} µs, ${tauriIpcOps} ops/s). In-process dispatch reaches ${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.opsPerSecM} (${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.speedupVsBaseline} faster than ${HOT_PATH_BENCHMARKS.inProcess.baselineVersion}).`,
		bodyEs: `El despacho síncrono directo, las respuestas en una pasada y la ruta rápida de BinaryStore en ${HEAD_TO_HEAD_METRICS.vulpiVersion} logran ${vulpiIpcP50} µs p50 (${vulpiIpcOps} ops/s) en WebKitGTK vivo: ${ipcP50LowerVsElectronPct} menos p50 que Electron (${electronIpcP50} µs) y p50 ${ipcP50RatioVsTauri} menor (${ipcRatioVsTauri} rendimiento) que Tauri (${tauriIpcP50} µs, ${tauriIpcOps} ops/s). En proceso alcanza ${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.opsPerSecM} (${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.speedupVsBaseline} más rápido que ${HOT_PATH_BENCHMARKS.inProcess.baselineVersion}).`,
	},
	{
		id: 'faster-compile',
		pillEn: 'v -prod self Compile Speed',
		pillEs: 'Velocidad con v -prod self',
		titleEn: `${vulpiCleanBuild} s clean minimal build (${cleanBuildRatioVsTauri} vs Tauri, ${cleanBuildRatioVsWails} vs Wails)`,
		titleEs: `${vulpiCleanBuild} s en app mínima (${cleanBuildRatioVsTauri} vs Tauri, ${cleanBuildRatioVsWails} vs Wails)`,
		bodyEn: `With production-compiled V (\`v -prod self\`) and release size flags, Vulpi compiles examples/minimal in ${vulpiCleanBuild} s clean / ${vulpiIncrBuild} s incremental (vs Tauri ${tauriCleanBuild} s / ${tauriIncrBuild} s, ${incrBuildRatioVsTauri}, and Wails ${wailsCleanBuild} s) and full Dez in ${dezVulpi.cleanBuildS.toFixed(2)} s clean / ${dezVulpi.incrementalRebuildS.toFixed(2)} s incremental (vs Tauri ${dezTauri.cleanBuildS.toFixed(2)} s / ${dezTauri.incrementalRebuildS.toFixed(2)} s).`,
		bodyEs: `Con V compilado en modo producción (\`v -prod self\`) y banderas release, Vulpi compila examples/minimal en ${vulpiCleanBuild} s limpio / ${vulpiIncrBuild} s incremental (vs Tauri ${tauriCleanBuild} s / ${tauriIncrBuild} s, ${incrBuildRatioVsTauri}, y Wails ${wailsCleanBuild} s) y Dez completo en ${dezVulpi.cleanBuildS.toFixed(2)} s / ${dezVulpi.incrementalRebuildS.toFixed(2)} s (vs Tauri ${dezTauri.cleanBuildS.toFixed(2)} s / ${dezTauri.incrementalRebuildS.toFixed(2)} s).`,
	},
	{
		id: 'minimal-footprint',
		pillEn: `${fmtMib(vulpiFw.binarySizeBytes)} Binary`,
		pillEs: `Binario de ${fmtMib(vulpiFw.binarySizeBytes)}`,
		titleEn: `${fmtMib(vulpiFw.binarySizeBytes)} stripped binary (${HOT_PATH_BENCHMARKS.minimalHeadlessMib} headless) and ${fmtMib(vulpiFw.devWorkspaceBytes)} dev workspace`,
		titleEs: `Binario de ${fmtMib(vulpiFw.binarySizeBytes)} (${HOT_PATH_BENCHMARKS.minimalHeadlessMib} headless) y workspace de ${fmtMib(vulpiFw.devWorkspaceBytes)}`,
		bodyEn: `Dead-section stripping (-Wl,--gc-sections,--no-export-dynamic,--as-needed) and decoupled vulpi.plugins.hosts keep examples/minimal at ${fmtInt(vulpiFw.binarySizeBytes)} B (${binRatioVsTauri} smaller than Tauri, ${binRatioVsWails} vs Wails, ${distRatioVsNeu} vs Neutralinojs dist, ${distRatioVsElectronExact} vs Electron dist) and ${devDiskRatioVsTauriRounded} smaller dev disk than Tauri.`,
		bodyEs: `La eliminación de secciones muertas (-Wl,--gc-sections,--no-export-dynamic,--as-needed) y vulpi.plugins.hosts desacoplado dejan examples/minimal en ${fmtInt(vulpiFw.binarySizeBytes)} B (${binRatioVsTauri} menor que Tauri, ${binRatioVsWails} vs Wails, ${distRatioVsNeu} vs dist Neutralinojs, ${distRatioVsElectronExact} vs dist Electron) y ${devDiskRatioVsTauriRounded} menos disco dev que Tauri.`,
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
		bodyEn: `On Linux Xvfb, shared WebKitGTK 4.1 processes set the baseline: ${fmtKibAsMib(vulpiFw.liveWebviewTreePssKib)} PSS (minimal) and ${fmtKibAsMib(dezVulpi.liveWebviewTreePssKib)} PSS (Dez) vs Tauri's ${fmtKibAsMib(tauriFw.liveWebviewTreePssKib)} and ${fmtKibAsMib(dezTauri.liveWebviewTreePssKib)}, while Electron spawns ${electronFw.processCount} Chromium processes at ${fmtKibAsMib(electronFw.liveWebviewTreeRssKib)} RSS.`,
		bodyEs: `En Linux Xvfb, WebKitGTK 4.1 fija la base compartida: ${fmtKibAsMib(vulpiFw.liveWebviewTreePssKib)} PSS (mínima) y ${fmtKibAsMib(dezVulpi.liveWebviewTreePssKib)} PSS (Dez) frente a ${fmtKibAsMib(tauriFw.liveWebviewTreePssKib)} y ${fmtKibAsMib(dezTauri.liveWebviewTreePssKib)} en Tauri; Electron lanza ${electronFw.processCount} procesos Chromium con ${fmtKibAsMib(electronFw.liveWebviewTreeRssKib)} RSS.`,
	},
];

export const COMPETITOR_BASELINES = [
	{
		name: 'Vulpi',
		core: `${vulpiFw.coreLanguage} + C / ObjC / C++ shims`,
		renderer: 'OS WebView (WebKitGTK / WKWebView / WebView2); optional CEF',
		securityEn: 'Deny-by-default per window, command & origin + OS confinement',
		securityEs: 'Denegación por defecto por ventana, comando y origen + confinamiento SO',
		license: 'MIT',
		version: `${HEAD_TO_HEAD_METRICS.vulpiVersion} (${SITE_CONFIG.releaseStatus})`,
		measurementStatusEn: `${HEAD_TO_HEAD_METRICS.frameworks.length}-way & Dez CI (${HEAD_TO_HEAD_METRICS.vulpiVersion}): ${fmtMib(vulpiFw.binarySizeBytes)} bin, ${vulpiCleanBuild} s build, ${vulpiIpcOps} ops/s IPC; Dez ${fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes)} cache vs ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)} Tauri`,
		measurementStatusEs: `CI ${HEAD_TO_HEAD_METRICS.frameworks.length}-way y Dez (${HEAD_TO_HEAD_METRICS.vulpiVersion}): ${fmtMib(vulpiFw.binarySizeBytes)} bin, ${vulpiCleanBuild} s build, ${vulpiIpcOps} ops/s IPC; Dez ${fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes)} caché vs ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)} Tauri`,
	},
	{
		name: 'Tauri',
		core: `${tauriFw.coreLanguage} (wry / tao)`,
		renderer: 'OS WebView',
		securityEn: 'Capability ACL manifests',
		securityEs: 'Manifiestos ACL de capacidades',
		license: 'Apache-2.0 OR MIT',
		version: tauriFw.version.startsWith('v') ? tauriFw.version : `v${tauriFw.version}`,
		measurementStatusEn: `Measured on ubuntu-24.04 CI: ${fmtMib(tauriFw.devWorkspaceBytes)} dev disk, ${fmtMib(tauriFw.binarySizeBytes)} bin, ${tauriCleanBuild} s build, ${tauriIpcOps} ops/s IPC; Dez ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)} dev+rel cache`,
		measurementStatusEs: `Medido en CI ubuntu-24.04: ${fmtMib(tauriFw.devWorkspaceBytes)} disco dev, ${fmtMib(tauriFw.binarySizeBytes)} bin, ${tauriCleanBuild} s build, ${tauriIpcOps} ops/s IPC; Dez ${fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes)} caché dev+rel`,
	},
	{
		name: 'Wails',
		core: wailsFw.coreLanguage,
		renderer: 'OS WebView',
		securityEn: 'Bound Go service structs',
		securityEs: 'Servicios Go enlazados por reflexión',
		license: 'MIT',
		version: wailsFw.version.startsWith('v') ? wailsFw.version : `v${wailsFw.version}`,
		measurementStatusEn: `Measured on ubuntu-24.04 CI: ${fmtMib(wailsFw.devWorkspaceBytes)} dev disk, ${fmtMib(wailsFw.binarySizeBytes)} bin, ${wailsCleanBuild} s build, ${fmtKibAsMib(wailsFw.liveWebviewTreePssKib)} PSS (IPC skipped)`,
		measurementStatusEs: `Medido en CI ubuntu-24.04: ${fmtMib(wailsFw.devWorkspaceBytes)} disco dev, ${fmtMib(wailsFw.binarySizeBytes)} bin, ${wailsCleanBuild} s build, ${fmtKibAsMib(wailsFw.liveWebviewTreePssKib)} PSS (IPC omitido)`,
	},
	{
		name: 'Electron',
		core: `${electronFw.coreLanguage} / Chromium`,
		renderer: `Bundled Chromium (${fmtMib(electronFw.binarySizeBytes)} binary)`,
		securityEn: 'Context isolation + preload script',
		securityEs: 'Aislamiento de contexto + script preload',
		license: 'MIT',
		version: electronFw.version.startsWith('v') ? electronFw.version : `v${electronFw.version}`,
		measurementStatusEn: `Measured on ubuntu-24.04 CI: ${fmtMib(electronFw.devWorkspaceBytes)} dev disk, ${fmtMib(electronFw.distributionSizeBytes)} dist, ${electronIpcOps} ops/s IPC, ${fmtKibAsMib(electronFw.liveWebviewTreePssKib)} PSS / ${fmtKibAsMib(electronFw.liveWebviewTreeRssKib)} RSS (${electronFw.processCount} procs)`,
		measurementStatusEs: `Medido en CI ubuntu-24.04: ${fmtMib(electronFw.devWorkspaceBytes)} disco dev, ${fmtMib(electronFw.distributionSizeBytes)} dist, ${electronIpcOps} ops/s IPC, ${fmtKibAsMib(electronFw.liveWebviewTreePssKib)} PSS / ${fmtKibAsMib(electronFw.liveWebviewTreeRssKib)} RSS (${electronFw.processCount} procs)`,
	},
	{
		name: 'Neutralinojs',
		core: neuFw.coreLanguage,
		renderer: 'OS WebView / browser mode',
		securityEn: 'Token + native API allowlist',
		securityEs: 'Token + lista blanca de API nativa',
		license: 'MIT',
		version: neuFw.version,
		measurementStatusEn: `Measured on ubuntu-24.04 CI: ${fmtMib(neuFw.devWorkspaceBytes)} dev disk, ${fmtMib(neuFw.binarySizeBytes)} bin / ${fmtMib(neuFw.distributionSizeBytes)} dist, ${fmtKibAsMib(neuFw.liveWebviewTreePssKib)} PSS (IPC skipped)`,
		measurementStatusEs: `Medido en CI ubuntu-24.04: ${fmtMib(neuFw.devWorkspaceBytes)} disco dev, ${fmtMib(neuFw.binarySizeBytes)} bin / ${fmtMib(neuFw.distributionSizeBytes)} dist, ${fmtKibAsMib(neuFw.liveWebviewTreePssKib)} PSS (IPC omitido)`,
	},
] as const;

// ---------------------------------------------------------------------------
// 5. MOBILE_BENCHMARK_METRICS: derived 100% from benchmarks-raw/mobile_head_to_head.json
// ---------------------------------------------------------------------------

export type MobileFrameworkId = 'vulpi' | 'tauri' | 'capacitor' | 'react-native' | 'flutter';

export interface MobileFrameworkMetric {
	id: MobileFrameworkId;
	name: string;
	platform: 'android' | 'ios';
	version: string;
	coreLanguage: string;
	renderer: string;
	status: 'ok' | 'skipped';
	skipReason: string | null;
	shortSkipReasonEn: string | null;
	shortSkipReasonEs: string | null;
	buildCommand: string;
	cleanBuildS: number | null;
	incrementalRebuildS: number | null;
	artifactPath: string | null;
	artifactType: string | null;
	artifactSizeBytes: number | null;
	artifactVariants: Record<string, number>;
	ipaUnsignedBytes: number | null;
	devWorkspaceBytes: number | null;
	devBreakdownBytes: {
		targetOrBuildCache: number;
		nodeModules: number;
		podsOrDartTool: number;
		sourcesAndAssets: number;
	} | null;
	runtimeStatus: 'ok' | 'skipped';
	runtimeSkipReason: string | null;
	runtimeShortSkipReasonEn: string | null;
	runtimeShortSkipReasonEs: string | null;
	coldLaunchMedianMs: number | null;
	coldLaunchP95Ms: number | null;
	memoryFootprintKib: number | null;
	memoryRssKib: number | null;
}

export interface MobilePlatformMetrics {
	platform: 'android' | 'ios';
	status: 'ok' | 'skipped';
	skipReason: string | null;
	generatedAt: string;
	runnerOs: string;
	runUrl: string;
	runId: string;
	hostSummaryEn: string;
	hostSummaryEs: string;
	frameworks: MobileFrameworkMetric[];
}

const mobileDisplayNames: Record<MobileFrameworkId, string> = {
	vulpi: 'Vulpi',
	tauri: 'Tauri v2',
	capacitor: 'Capacitor',
	'react-native': 'React Native',
	flutter: 'Flutter',
};

function normalizeMobileVersion(id: MobileFrameworkId, raw: string): string {
	if (id === 'flutter') {
		const m = raw.match(/Flutter\s+[\d.]+/);
		return m ? m[0] : raw;
	}
	if (id === 'capacitor' || id === 'react-native') {
		return raw.startsWith('v') ? raw : `v${raw}`;
	}
	return raw;
}

function summarizeSkipReason(raw: string | null | undefined, lang: 'en' | 'es'): string | null {
	if (!raw) return null;
	if (raw.includes('/dev/kvm') || raw.toLowerCase().includes('no booted android emulator')) {
		return lang === 'es' ? 'Omitido (sin /dev/kvm ni emulador)' : 'Skipped (no /dev/kvm / emulator)';
	}
	if (raw.includes('Flutter CLI disallows --release for simulators')) {
		return lang === 'es' ? 'Omitido (Flutter bloquea --release en Simulator)' : 'Skipped (Flutter disallows --release on Simulator)';
	}
	if (raw.includes('tauri mobile build failed')) {
		return lang === 'es' ? 'Omitido (falló build Xcode iOS Release)' : 'Skipped (Xcode iOS Release build failed)';
	}
	return raw.length > 72 ? `${raw.slice(0, 69)}…` : raw;
}

function formatMobileHostSummary(
	env: {
		os: string;
		arch: string;
		cpu_model: string;
		cpu_count: number;
		ram_total_bytes: number;
	},
	runnerOs: string,
	lang: 'en' | 'es',
): string {
	const ramGib = (env.ram_total_bytes / GiB).toFixed(1);
	const osLabel = env.os === 'Darwin' ? `macOS (${runnerOs}, ${env.arch})` : `${runnerOs} (${env.arch})`;
	const cpuLabel = shortCpuModel(env.cpu_model);
	const ramLabel = lang === 'es' ? `${ramGib} GiB RAM` : `${ramGib} GiB RAM`;
	return `${osLabel} · ${cpuLabel} (${env.cpu_count} vCPU, ${ramLabel})`;
}

type RawMobilePlatform = (typeof mobileHeadToHeadRaw.platforms)['android'] | (typeof mobileHeadToHeadRaw.platforms)['ios'];

function mapMobilePlatform(platKey: 'android' | 'ios', rawPlat: RawMobilePlatform): MobilePlatformMetrics {
	const rawEnv = mobileHeadToHeadRaw.environment[platKey];
	const frameworks: MobileFrameworkMetric[] = rawPlat.frameworks.map((fw) => {
		const id = fw.id as MobileFrameworkId;
		const variants = (fw.artifact_variants ?? {}) as Record<string, number>;
		const breakdown = fw.dev_breakdown_bytes
			? {
					targetOrBuildCache: fw.dev_breakdown_bytes.target_or_build_cache ?? 0,
					nodeModules: fw.dev_breakdown_bytes.node_modules ?? 0,
					podsOrDartTool: fw.dev_breakdown_bytes.pods_or_dart_tool ?? 0,
					sourcesAndAssets: fw.dev_breakdown_bytes.sources_and_assets ?? 0,
				}
			: null;
		const cold = fw.cold_launch_ms as { median_ms?: number; p95_ms?: number } | null;
		const mem = fw.memory_kib as { footprint_kib?: number; rss_kib?: number } | null;
		return {
			id,
			name: mobileDisplayNames[id] ?? fw.name,
			platform: platKey,
			version: normalizeMobileVersion(id, fw.version),
			coreLanguage: fw.core_language,
			renderer: fw.renderer,
			status: fw.status as 'ok' | 'skipped',
			skipReason: fw.skip_reason ?? null,
			shortSkipReasonEn: summarizeSkipReason(fw.skip_reason, 'en'),
			shortSkipReasonEs: summarizeSkipReason(fw.skip_reason, 'es'),
			buildCommand: fw.build_command,
			cleanBuildS: fw.clean_build_s ?? null,
			incrementalRebuildS: fw.incremental_rebuild_s ?? null,
			artifactPath: fw.artifact_path ?? null,
			artifactType: fw.artifact_type ?? null,
			artifactSizeBytes: fw.artifact_size_bytes ?? null,
			artifactVariants: variants,
			ipaUnsignedBytes: typeof variants.ipa_unsigned === 'number' ? variants.ipa_unsigned : null,
			devWorkspaceBytes: fw.dev_workspace_bytes ?? null,
			devBreakdownBytes: breakdown,
			runtimeStatus: (fw.runtime_status ?? 'skipped') as 'ok' | 'skipped',
			runtimeSkipReason: fw.runtime_skip_reason ?? null,
			runtimeShortSkipReasonEn: summarizeSkipReason(fw.runtime_skip_reason, 'en'),
			runtimeShortSkipReasonEs: summarizeSkipReason(fw.runtime_skip_reason, 'es'),
			coldLaunchMedianMs: cold?.median_ms ?? null,
			coldLaunchP95Ms: cold?.p95_ms ?? null,
			memoryFootprintKib: mem?.footprint_kib ?? null,
			memoryRssKib: mem?.rss_kib ?? null,
		};
	});

	return {
		platform: platKey,
		status: rawPlat.status as 'ok' | 'skipped',
		skipReason: rawPlat.skip_reason ?? null,
		generatedAt: rawPlat.generated_at,
		runnerOs: rawPlat.runner_os,
		runUrl: rawPlat.run_url,
		runId: rawPlat.run_id,
		hostSummaryEn: formatMobileHostSummary(rawEnv, rawPlat.runner_os, 'en'),
		hostSummaryEs: formatMobileHostSummary(rawEnv, rawPlat.runner_os, 'es'),
		frameworks,
	};
}

const androidPlatform = mapMobilePlatform('android', mobileHeadToHeadRaw.platforms.android);
const iosPlatform = mapMobilePlatform('ios', mobileHeadToHeadRaw.platforms.ios);

export const MOBILE_BENCHMARK_METRICS = {
	schemaVersion: mobileHeadToHeadRaw.schema_version,
	generatedAt: mobileHeadToHeadRaw.generated_at,
	vulpiVersion: mobileHeadToHeadRaw.environment.android.mobile_toolchains.vulpi || SITE_CONFIG.latestTag,
	runUrl: mobileHeadToHeadRaw.run_url,
	runId: mobileHeadToHeadRaw.run_id,
	android: androidPlatform,
	ios: iosPlatform,
	methodologyNotesEn: mobileHeadToHeadRaw.methodology_notes,
	methodologyNotesEs: [
		'Todos los frameworks móviles de Android se compilaron secuencialmente en el mismo runner (ubuntu-24.04) y los de iOS en el mismo runner (macos-26).',
		'El tamaño de workspace (`dev_workspace_bytes`) se midió justo tras cada compilación limpia en release antes de purgar cachés (`target/`, `.gradle/`, `DerivedData/`, `.dart_tool/`, `Pods/`, `node_modules/`) para no agotar el disco del runner.',
		'Las sondas sin emulador KVM, compilaciones fallidas de terceros o restricciones del CLI se reportan de forma transparente como `skipped` con su razón exacta; cero cifras inventadas.',
	],
} as const;

const mobAndVulpi = androidPlatform.frameworks.find((f) => f.id === 'vulpi')!;
const mobAndTauri = androidPlatform.frameworks.find((f) => f.id === 'tauri')!;
const mobAndCap = androidPlatform.frameworks.find((f) => f.id === 'capacitor')!;
const mobAndRn = androidPlatform.frameworks.find((f) => f.id === 'react-native')!;
const mobAndFlutter = androidPlatform.frameworks.find((f) => f.id === 'flutter')!;

const mobIosVulpi = iosPlatform.frameworks.find((f) => f.id === 'vulpi')!;
const mobIosCap = iosPlatform.frameworks.find((f) => f.id === 'capacitor')!;
const mobIosRn = iosPlatform.frameworks.find((f) => f.id === 'react-native')!;
const mobIosFlutter = iosPlatform.frameworks.find((f) => f.id === 'flutter')!;

export const MOBILE_BIG_NUMBERS: BigNumberCard[] = [
	{
		id: 'android-apk-size',
		eyebrowEn: 'Android release .apk',
		eyebrowEs: 'APK Android en release',
		value: fmtMib(mobAndVulpi.artifactSizeBytes ?? 0),
		deltaEn: `${fmtRatio(mobAndTauri.artifactSizeBytes ?? 0, mobAndVulpi.artifactSizeBytes ?? 1)} smaller than Tauri · ${fmtRatio(mobAndRn.artifactSizeBytes ?? 0, mobAndVulpi.artifactSizeBytes ?? 1)} vs RN`,
		deltaEs: `${fmtRatio(mobAndTauri.artifactSizeBytes ?? 0, mobAndVulpi.artifactSizeBytes ?? 1)} menor que Tauri · ${fmtRatio(mobAndRn.artifactSizeBytes ?? 0, mobAndVulpi.artifactSizeBytes ?? 1)} vs RN`,
		captionEn: `${fmtMib(mobAndVulpi.artifactSizeBytes ?? 0)} arm64 APK vs ${fmtMib(mobAndCap.artifactSizeBytes ?? 0)} Capacitor, ${fmtMib(mobAndTauri.artifactSizeBytes ?? 0)} Tauri, ${fmtMib(mobAndFlutter.artifactSizeBytes ?? 0)} Flutter, ${fmtMib(mobAndRn.artifactSizeBytes ?? 0)} RN.`,
		captionEs: `APK arm64 de ${fmtMib(mobAndVulpi.artifactSizeBytes ?? 0)} frente a ${fmtMib(mobAndCap.artifactSizeBytes ?? 0)} Capacitor, ${fmtMib(mobAndTauri.artifactSizeBytes ?? 0)} Tauri, ${fmtMib(mobAndFlutter.artifactSizeBytes ?? 0)} Flutter y ${fmtMib(mobAndRn.artifactSizeBytes ?? 0)} RN.`,
		tone: 'fox',
	},
	{
		id: 'android-dev-disk',
		eyebrowEn: 'Android dev workspace',
		eyebrowEs: 'Disco dev en Android',
		value: fmtMib(mobAndVulpi.devWorkspaceBytes ?? 0),
		deltaEn: `${fmtRatio(mobAndTauri.devWorkspaceBytes ?? 0, mobAndVulpi.devWorkspaceBytes ?? 1)} smaller than Tauri (${fmtBytesMibOrGib(mobAndTauri.devWorkspaceBytes ?? 0)})`,
		deltaEs: `${fmtRatio(mobAndTauri.devWorkspaceBytes ?? 0, mobAndVulpi.devWorkspaceBytes ?? 1)} menor que Tauri (${fmtBytesMibOrGib(mobAndTauri.devWorkspaceBytes ?? 0)})`,
		captionEn: `Clean APK build in ${(mobAndVulpi.cleanBuildS ?? 0).toFixed(2)} s (${fmtRatio(mobAndTauri.cleanBuildS ?? 0, mobAndVulpi.cleanBuildS ?? 1)} faster than Tauri ${(mobAndTauri.cleanBuildS ?? 0).toFixed(2)} s).`,
		captionEs: `Build APK limpio en ${(mobAndVulpi.cleanBuildS ?? 0).toFixed(2)} s (${fmtRatio(mobAndTauri.cleanBuildS ?? 0, mobAndVulpi.cleanBuildS ?? 1)} más rápido que Tauri ${(mobAndTauri.cleanBuildS ?? 0).toFixed(2)} s).`,
		tone: 'info',
	},
	{
		id: 'ios-ipa-and-launch',
		eyebrowEn: 'iOS .ipa / Simulator .app',
		eyebrowEs: 'iOS .ipa / Simulator .app',
		value: fmtMib(mobIosVulpi.ipaUnsignedBytes ?? mobIosVulpi.artifactSizeBytes ?? 0),
		deltaEn: `${fmtMib(mobIosVulpi.artifactSizeBytes ?? 0)} .app · ${(mobIosVulpi.cleanBuildS ?? 0).toFixed(2)} s clean build`,
		deltaEs: `${fmtMib(mobIosVulpi.artifactSizeBytes ?? 0)} .app · ${(mobIosVulpi.cleanBuildS ?? 0).toFixed(2)} s build limpio`,
		captionEn: `${fmtMib(mobIosVulpi.devWorkspaceBytes ?? 0)} workspace vs ${fmtMib(mobIosCap.devWorkspaceBytes ?? 0)} Capacitor & ${fmtBytesMibOrGib(mobIosRn.devWorkspaceBytes ?? 0)} RN; ${fmtKibAsMib(mobIosVulpi.memoryFootprintKib ?? 0, 1)} Simulator footprint.`,
		captionEs: `Workspace ${fmtMib(mobIosVulpi.devWorkspaceBytes ?? 0)} vs ${fmtMib(mobIosCap.devWorkspaceBytes ?? 0)} Capacitor y ${fmtBytesMibOrGib(mobIosRn.devWorkspaceBytes ?? 0)} RN; huella ${fmtKibAsMib(mobIosVulpi.memoryFootprintKib ?? 0, 1)} en Simulator.`,
		tone: 'ok',
	},
];

export const ECOSYSTEM_NUMBERS = {
	desktop: {
		vulpiBinaryMib: fmtMib(vulpiFw.binarySizeBytes),
		minimalHeadlessMib: HOT_PATH_BENCHMARKS.minimalHeadlessMib,
		vulpiDevDiskMib: fmtMib(vulpiFw.devWorkspaceBytes),
		vulpiCleanBuildS: `${vulpiCleanBuild} s`,
		vulpiIncrBuildS: `${vulpiIncrBuild} s`,
		vulpiIpcOps: `${vulpiIpcOps} ops/s`,
		vulpiIpcP50Us: `${vulpiIpcP50} µs`,
		electronIpcP50Us: `${electronIpcP50} µs`,
		tauriIpcP50Us: `${tauriIpcP50} µs`,
		tauriCleanBuildS: `${tauriCleanBuild} s`,
		wailsCleanBuildS: `${wailsCleanBuild} s`,
		tauriDevDiskMib: fmtMib(tauriFw.devWorkspaceBytes),
		tauriDevDiskBytesFormatted: fmtBytesMibOrGib(tauriFw.devWorkspaceBytes),
		electronDistMib: fmtMib(electronFw.distributionSizeBytes),
		cleanBuildRatioVsTauri,
		cleanBuildRatioVsWails,
		incrBuildRatioVsTauri,
		devDiskRatioVsTauri,
		devDiskRatioVsTauriRounded,
		binRatioVsTauri,
		binRatioVsWails,
		distRatioVsNeu,
		distRatioVsElectronRounded,
		ipcRatioVsTauri,
		ipcP50RatioVsTauri,
		ipcP50LowerVsElectronPct,
		runtimeDispatchNs: `${HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.nsPerOp} ns/op`,
		runtimeDispatchOpsM: HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.opsPerSecM,
		runtimeDispatchSpeedup: HOT_PATH_BENCHMARKS.inProcess.runtimeDispatch.speedupVsBaseline,
		ipcRouterNs: `${HOT_PATH_BENCHMARKS.inProcess.ipcRouter.nsPerOp} ns/op`,
		ipcRouterOpsM: HOT_PATH_BENCHMARKS.inProcess.ipcRouter.opsPerSecM,
		ipcRouterSpeedup: HOT_PATH_BENCHMARKS.inProcess.ipcRouter.speedupVsBaseline,
		binary64kMibS: HOT_PATH_BENCHMARKS.binaryAndStreaming.binary64kMibS,
		binary1mMibS: HOT_PATH_BENCHMARKS.binaryAndStreaming.binary1mMibS,
		range1gMibS: HOT_PATH_BENCHMARKS.binaryAndStreaming.range1gMibS,
		range1gRssDelta: HOT_PATH_BENCHMARKS.binaryAndStreaming.range1gRssDelta,
		vulpiTreePssMib: fmtKibAsMib(vulpiFw.liveWebviewTreePssKib),
		electronTreeRssMib: fmtKibAsMib(electronFw.liveWebviewTreeRssKib),
		dezCleanBuildVulpi: `${dezVulpi.cleanBuildS.toFixed(2)} s`,
		dezCleanBuildTauri: `${dezTauri.cleanBuildS.toFixed(2)} s`,
		dezCleanBuildRatio,
		dezCombinedCacheVulpi: fmtBytesMibOrGib(dezVulpi.combinedBuildCacheBytes),
		dezCombinedCacheTauri: fmtBytesMibOrGib(dezTauri.combinedBuildCacheBytes),
		dezCombinedCacheRatio,
		dezBinaryVulpi: fmtMib(dezVulpi.binarySizeBytes),
		dezBinaryTauri: fmtMib(dezTauri.binarySizeBytes),
		dezBinaryRatio: dezBinaryRatioStr,
		streamingThroughput: RECORDED_BENCHMARKS.binaryAndStreaming.streaming.throughputMibS,
		streamingFixtureGib: RECORDED_BENCHMARKS.binaryAndStreaming.streaming.fixtureGib,
		binaryStoreMaxSpeedup: `${maxBinaryStoreSpeedup.toFixed(2)}×`,
		frameworkCount: HEAD_TO_HEAD_METRICS.frameworks.length,
	},
	mobile: {
		androidApkMib: fmtMib(mobAndVulpi.artifactSizeBytes ?? 0),
		androidCleanBuildS: `${(mobAndVulpi.cleanBuildS ?? 0).toFixed(2)} s`,
		androidDevDiskMib: fmtMib(mobAndVulpi.devWorkspaceBytes ?? 0),
		androidTauriApkMib: fmtMib(mobAndTauri.artifactSizeBytes ?? 0),
		androidTauriCleanBuildS: `${(mobAndTauri.cleanBuildS ?? 0).toFixed(2)} s`,
		androidTauriDevDisk: fmtBytesMibOrGib(mobAndTauri.devWorkspaceBytes ?? 0),
		androidTauriDevDiskRatio: fmtRatio(mobAndTauri.devWorkspaceBytes ?? 0, mobAndVulpi.devWorkspaceBytes ?? 1, 0),
		androidTauriBuildRatio: fmtRatio(mobAndTauri.cleanBuildS ?? 0, mobAndVulpi.cleanBuildS ?? 1, 1),
		androidTauriApkRatio: fmtRatio(mobAndTauri.artifactSizeBytes ?? 0, mobAndVulpi.artifactSizeBytes ?? 1, 1),
		androidRnApkMib: fmtMib(mobAndRn.artifactSizeBytes ?? 0),
		androidRnApkRatio: fmtRatio(mobAndRn.artifactSizeBytes ?? 0, mobAndVulpi.artifactSizeBytes ?? 1, 0),
		androidRnDevDisk: fmtBytesMibOrGib(mobAndRn.devWorkspaceBytes ?? 0),
		androidFlutterApkMib: fmtMib(mobAndFlutter.artifactSizeBytes ?? 0),
		androidCapApkMib: fmtMib(mobAndCap.artifactSizeBytes ?? 0),
		iosAppMib: fmtMib(mobIosVulpi.artifactSizeBytes ?? 0),
		iosIpaMib: fmtMib(mobIosVulpi.ipaUnsignedBytes ?? 0),
		iosCleanBuildS: `${(mobIosVulpi.cleanBuildS ?? 0).toFixed(2)} s`,
		iosDevDiskMib: fmtMib(mobIosVulpi.devWorkspaceBytes ?? 0),
		iosLaunchMs: `${Math.round(mobIosVulpi.coldLaunchMedianMs ?? 0).toLocaleString('en-US')} ms`,
		iosFootprintMib: fmtKibAsMib(mobIosVulpi.memoryFootprintKib ?? 0, 1),
		iosCapCleanBuildS: `${(mobIosCap.cleanBuildS ?? 0).toFixed(2)} s`,
		iosCapAppMib: fmtMib(mobIosCap.artifactSizeBytes ?? 0),
		iosRnAppMib: fmtMib(mobIosRn.artifactSizeBytes ?? 0),
		iosRnDevDisk: fmtBytesMibOrGib(mobIosRn.devWorkspaceBytes ?? 0),
		iosFlutterAppMib: fmtMib(mobIosFlutter.artifactSizeBytes ?? 0),
	},
} as const;
