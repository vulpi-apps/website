import { DEZ_COMPARISON_METRICS } from './benchmarks';
import { SITE_CONFIG } from './site';

export interface BlogPostMeta {
	slug: string;
	date: string;
	readTimeEn: string;
	readTimeEs: string;
	categoryEn: string;
	categoryEs: string;
	titleEn: string;
	titleEs: string;
	summaryEn: string;
	summaryEs: string;
	tags: string[];
}

const MiB = 1024 * 1024;
const GiB = 1024 * 1024 * 1024;

export function fmtBytes(bytes: number): string {
	if (bytes >= GiB) {
		return `${(bytes / GiB).toFixed(2)} GiB`;
	}
	return `${(bytes / MiB).toFixed(2)} MiB`;
}

export function fmtKibAsMib(kib: number): string {
	return `${(kib / 1024).toFixed(2)} MiB`;
}

export function fmtRatio(a: number, b: number): string {
	if (!b) return '—';
	return `${(a / b).toFixed(2)}×`;
}

const t = DEZ_COMPARISON_METRICS.tauri;
const v = DEZ_COMPARISON_METRICS.vulpi;

export const DEZ_BLOG_STATS = {
	vulpiVersion: DEZ_COMPARISON_METRICS.vulpiVersion,
	runId: DEZ_COMPARISON_METRICS.runId,
	runUrl: DEZ_COMPARISON_METRICS.runUrl,
	hostEn: DEZ_COMPARISON_METRICS.hostSummaryEn,
	hostEs: DEZ_COMPARISON_METRICS.hostSummaryEs,
	tauriRef: t.ref,
	tauriCommit: t.commit,
	vulpiCommit: v.commit,
	cleanCacheVulpi: fmtBytes(v.cleanReleaseBuildCacheBytes),
	cleanCacheTauri: fmtBytes(t.cleanReleaseBuildCacheBytes),
	cleanCacheRatio: fmtRatio(t.cleanReleaseBuildCacheBytes, v.cleanReleaseBuildCacheBytes),
	combinedCacheVulpi: fmtBytes(v.combinedBuildCacheBytes),
	combinedCacheTauri: fmtBytes(t.combinedBuildCacheBytes),
	combinedCacheRatio: fmtRatio(t.combinedBuildCacheBytes, v.combinedBuildCacheBytes),
	cleanWorkspaceVulpi: fmtBytes(v.cleanReleaseDevWorkspaceBytes),
	cleanWorkspaceTauri: fmtBytes(t.cleanReleaseDevWorkspaceBytes),
	cleanWorkspaceRatio: fmtRatio(t.cleanReleaseDevWorkspaceBytes, v.cleanReleaseDevWorkspaceBytes),
	combinedWorkspaceVulpi: fmtBytes(v.devAndReleaseWorkspaceBytes),
	combinedWorkspaceTauri: fmtBytes(t.devAndReleaseWorkspaceBytes),
	combinedWorkspaceRatio: fmtRatio(t.devAndReleaseWorkspaceBytes, v.devAndReleaseWorkspaceBytes),
	sharedSidecars: fmtBytes(v.sharedSidecarsAndResourcesBytes),
	binaryVulpi: fmtBytes(v.binarySizeBytes),
	binaryTauri: fmtBytes(t.binarySizeBytes),
	binaryRatio: fmtRatio(t.binarySizeBytes, v.binarySizeBytes),
	cleanBuildVulpi: `${v.cleanBuildS.toFixed(2)} s`,
	cleanBuildTauri: `${t.cleanBuildS.toFixed(2)} s`,
	cleanBuildRatio: fmtRatio(t.cleanBuildS, v.cleanBuildS),
	incrBuildVulpi: `${v.incrementalRebuildS.toFixed(2)} s`,
	incrBuildTauri: `${t.incrementalRebuildS.toFixed(2)} s`,
	incrBuildRatio: fmtRatio(t.incrementalRebuildS, v.incrementalRebuildS),
	pssVulpi: fmtKibAsMib(v.liveWebviewTreePssKib),
	pssTauri: fmtKibAsMib(t.liveWebviewTreePssKib),
	startupVulpi: `${v.startupToVisibleMs.toFixed(1)} ms`,
	startupTauri: `${t.startupToVisibleMs.toFixed(1)} ms`,
	ipcVulpi: `${(v.e2eIpcOpsPerSec ?? 0).toLocaleString('en-US', { maximumFractionDigits: 1 })} ops/s`,
	ipcTauri: `${(t.e2eIpcOpsPerSec ?? 0).toLocaleString('en-US', { maximumFractionDigits: 1 })} ops/s`,
} as const;

export const BLOG_POSTS: BlogPostMeta[] = [
	{
		slug: 'migrating-dez-from-tauri-to-vulpi',
		date: SITE_CONFIG.latestReleaseDate || '2026-12-14',
		readTimeEn: '9 min read',
		readTimeEs: '9 min de lectura',
		categoryEn: 'Engineering Case Study',
		categoryEs: 'Caso de Ingeniería',
		titleEn: 'Migrating Dez from Tauri v2 to Vulpi: A Real-World Production Case Study',
		titleEs: 'Migrando Dez de Tauri v2 a Vulpi: Caso de Estudio Real en Producción',
		summaryEn: `How porting 100% of Dez's Rust/Tauri v2 backend to V/Vulpi cut dev+release build caches from ${DEZ_BLOG_STATS.combinedCacheTauri} to ${DEZ_BLOG_STATS.combinedCacheVulpi} (${DEZ_BLOG_STATS.combinedCacheRatio}), shrank the stripped binary to ${DEZ_BLOG_STATS.binaryVulpi}, passed 6/6 E2E shards, and battle-hardened Vulpi itself.`,
		summaryEs: `Cómo portar el 100% del backend Rust/Tauri v2 de Dez a V/Vulpi redujo el caché dev+release de ${DEZ_BLOG_STATS.combinedCacheTauri} a ${DEZ_BLOG_STATS.combinedCacheVulpi} (${DEZ_BLOG_STATS.combinedCacheRatio}), achicó el binario a ${DEZ_BLOG_STATS.binaryVulpi}, pasó 6/6 shards E2E y endureció al propio Vulpi.`,
		tags: ['Dez', 'Tauri v2', 'Case Study', 'Benchmarks', 'Security'],
	},
];
