#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(REPO_ROOT, 'src', 'data', 'benchmarks-raw');

const RAW_BASE_URL =
	process.env.VULPI_BENCHMARKS_RAW_BASE_URL ||
	'https://raw.githubusercontent.com/vulpi-apps/benchmarks/main/results';

const ARTIFACTS = [
	{
		name: 'head_to_head.json',
		validate: validateHeadToHead,
	},
	{
		name: 'dez_comparison.json',
		validate: validateDezComparison,
	},
	{
		name: 'mobile_head_to_head.json',
		validate: validateMobileHeadToHead,
	},
	{
		name: 'latest.json',
		validate: validateLatest,
	},
	{
		name: 'vulpi-ipc.json',
		validate: validateVulpiIpc,
	},
];

function parseArgs(argv) {
	return {
		offline: argv.includes('--offline'),
		dryRun: argv.includes('--dry-run'),
		check: argv.includes('--check'),
	};
}

function validateHeadToHead(data) {
	if (!data || typeof data !== 'object') {
		throw new Error('head_to_head.json must be a JSON object');
	}
	if (!Array.isArray(data.frameworks) || data.frameworks.length === 0) {
		throw new Error('head_to_head.json is missing non-empty frameworks[]');
	}
	const ids = new Set(data.frameworks.map((f) => f && f.id));
	for (const requiredId of ['vulpi', 'tauri', 'wails', 'electron', 'neutralinojs']) {
		if (!ids.has(requiredId)) {
			throw new Error(`head_to_head.json is missing required framework "${requiredId}"`);
		}
	}
	if (!data.environment || typeof data.environment !== 'object') {
		throw new Error('head_to_head.json is missing environment object');
	}
}

function validateDezComparison(data) {
	if (!data || typeof data !== 'object') {
		throw new Error('dez_comparison.json must be a JSON object');
	}
	const hasTargetsArray = Array.isArray(data.targets) && data.targets.length > 0;
	const hasVulpi =
		(hasTargetsArray && data.targets.some((t) => t && (t.framework === 'vulpi' || t.id === 'dez-vulpi'))) ||
		Boolean(data.vulpi && typeof data.vulpi === 'object');
	const hasTauri =
		(hasTargetsArray && data.targets.some((t) => t && (t.framework === 'tauri' || t.id === 'dez-tauri'))) ||
		Boolean(data.tauri && typeof data.tauri === 'object');
	if (!hasVulpi || !hasTauri) {
		throw new Error('dez_comparison.json must contain both vulpi and tauri targets');
	}
	if (!data.environment || typeof data.environment !== 'object') {
		throw new Error('dez_comparison.json is missing environment object');
	}
}

function validateMobileHeadToHead(data) {
	if (!data || typeof data !== 'object') {
		throw new Error('mobile_head_to_head.json must be a JSON object');
	}
	if (data.schema_version !== '3.0.0') {
		throw new Error(`mobile_head_to_head.json schema_version must be "3.0.0" (got "${data.schema_version}")`);
	}
	if (!data.environment || typeof data.environment !== 'object') {
		throw new Error('mobile_head_to_head.json is missing environment object');
	}
	if (!data.platforms || typeof data.platforms !== 'object') {
		throw new Error('mobile_head_to_head.json is missing platforms object');
	}
	for (const platformName of ['android', 'ios']) {
		const plat = data.platforms[platformName];
		if (!plat || typeof plat !== 'object' || !Array.isArray(plat.frameworks) || plat.frameworks.length === 0) {
			throw new Error(`mobile_head_to_head.json is missing platforms.${platformName}.frameworks[]`);
		}
	}
}

function validateLatest(data) {
	if (!data || typeof data !== 'object') {
		throw new Error('latest.json must be a JSON object');
	}
	if (!data.vulpi_version || !Array.isArray(data.artifacts) || data.artifacts.length === 0) {
		throw new Error('latest.json is missing vulpi_version or artifacts[]');
	}
	if (!data.benchmarks || typeof data.benchmarks !== 'object') {
		throw new Error('latest.json is missing benchmarks object');
	}
	const b = data.benchmarks;
	if (
		!Array.isArray(b.startup_headless) ||
		!Array.isArray(b.webview_process_tree_pss) ||
		!b.ipc_in_process ||
		!b.ipc_e2e_webview ||
		!b.ipc_binary_and_streaming
	) {
		throw new Error('latest.json is missing required benchmark sections');
	}
}

function validateVulpiIpc(data) {
	if (!data || typeof data !== 'object') {
		throw new Error('vulpi-ipc.json must be a JSON object');
	}
	if (!Array.isArray(data.scenarios) || data.scenarios.length === 0) {
		throw new Error('vulpi-ipc.json is missing non-empty scenarios[]');
	}
	const names = new Set(data.scenarios.map((s) => s && s.name));
	for (const required of ['ipc_router_dispatch', 'runtime_dispatch_command']) {
		if (!names.has(required)) {
			throw new Error(`vulpi-ipc.json is missing required scenario "${required}"`);
		}
	}
}

async function fetchJson(url) {
	const resp = await fetch(url, {
		headers: {
			Accept: 'application/json',
			'User-Agent': 'vulpi-website-sync-benchmarks',
		},
		signal: AbortSignal.timeout(10_000),
	});
	if (!resp.ok) {
		throw new Error(`HTTP ${resp.status} ${resp.statusText} (${url})`);
	}
	return resp.json();
}

async function main() {
	const opts = parseArgs(process.argv.slice(2));

	const existingMap = new Map();
	for (const artifact of ARTIFACTS) {
		const filePath = path.join(RAW_DIR, artifact.name);
		if (!fs.existsSync(filePath)) {
			throw new Error(`Missing committed fallback snapshot: ${path.relative(REPO_ROOT, filePath)}`);
		}
		const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
		artifact.validate(parsed);
		existingMap.set(artifact.name, { filePath, parsed });
	}

	if (opts.offline) {
		console.log(`[sync-benchmarks] Offline mode: validated ${ARTIFACTS.length} committed benchmark snapshots.`);
		return;
	}

	let updatedCount = 0;
	let outOfDate = [];

	for (const artifact of ARTIFACTS) {
		const { filePath, parsed: existing } = existingMap.get(artifact.name);
		const url = `${RAW_BASE_URL}/${artifact.name}`;
		let remote;
		try {
			remote = await fetchJson(url);
		} catch (err) {
			console.warn(
				`[sync-benchmarks] Upstream unavailable for ${artifact.name} (${err.message}); keeping committed fallback.`,
			);
			continue;
		}

		try {
			artifact.validate(remote);
		} catch (err) {
			console.warn(
				`[sync-benchmarks] Upstream ${artifact.name} failed validation (${err.message}); keeping committed fallback.`,
			);
			continue;
		}

		const nextJson = `${JSON.stringify(remote, null, 2)}\n`;
		const existingJson = `${JSON.stringify(existing, null, 2)}\n`;
		const changed = nextJson !== existingJson;

		if (!changed) {
			continue;
		}

		if (opts.check) {
			outOfDate.push(artifact.name);
			continue;
		}

		if (opts.dryRun) {
			console.log(`[sync-benchmarks] Dry-run: would update src/data/benchmarks-raw/${artifact.name}`);
			updatedCount += 1;
			continue;
		}

		fs.writeFileSync(filePath, nextJson, 'utf8');
		console.log(`[sync-benchmarks] Updated src/data/benchmarks-raw/${artifact.name}`);
		updatedCount += 1;
	}

	if (opts.check) {
		if (outOfDate.length > 0) {
			console.error(
				`[sync-benchmarks] Check FAILED: out-of-date snapshot(s): ${outOfDate.join(', ')}.`,
			);
			process.exit(1);
		}
		console.log(`[sync-benchmarks] Check PASSED: all ${ARTIFACTS.length} benchmark snapshots match upstream.`);
		return;
	}

	if (updatedCount === 0) {
		console.log(`[sync-benchmarks] All ${ARTIFACTS.length} benchmark snapshots are up to date.`);
	}
}

main().catch((err) => {
	console.error(`[sync-benchmarks] Unexpected error: ${err.message}`);
	process.exit(1);
});
