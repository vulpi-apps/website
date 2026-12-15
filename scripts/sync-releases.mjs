#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const RELEASES_PATH = path.join(REPO_ROOT, 'src', 'data', 'releases.json');

const VULPI_RELEASES_API = 'https://api.github.com/repos/vulpi-apps/vulpi/releases?per_page=30';
const JS_TAGS_API = 'https://api.github.com/repos/vulpi-apps/js/tags?per_page=10';
const NPM_CLI_LATEST_URL = 'https://registry.npmjs.org/@vulpi-apps/cli/latest';

function parseArgs(argv) {
	return {
		offline: argv.includes('--offline'),
		dryRun: argv.includes('--dry-run'),
		check: argv.includes('--check'),
	};
}

function parseSemver(tag) {
	const m = String(tag || '')
		.trim()
		.match(/^v?(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/);
	if (!m) return null;
	return {
		major: Number(m[1]),
		minor: Number(m[2]),
		patch: Number(m[3]),
		pre: m[4] || '',
	};
}

function compareSemverDesc(a, b) {
	const pa = parseSemver(a);
	const pb = parseSemver(b);
	if (!pa || !pb) return String(b).localeCompare(String(a));
	if (pa.major !== pb.major) return pb.major - pa.major;
	if (pa.minor !== pb.minor) return pb.minor - pa.minor;
	if (pa.patch !== pb.patch) return pb.patch - pa.patch;
	if (pa.pre === pb.pre) return 0;
	if (!pa.pre) return -1;
	if (!pb.pre) return 1;
	return pb.pre.localeCompare(pa.pre);
}

function isAtLeastV080(tag) {
	const p = parseSemver(tag);
	if (!p) return false;
	return p.major > 0 || p.minor >= 8;
}

function summarizeReleaseBody(tag, date, body) {
	const cleanedLines = String(body || '')
		.split(/\r?\n/)
		.map((l) => l.trim())
		.filter(
			(l) =>
				l &&
				!l.startsWith('## ') &&
				!l.startsWith('**Full Changelog**') &&
				!l.startsWith('<!--'),
		)
		.map((l) =>
			l
				.replace(/^[-*]\s+/, '')
				.replace(/\s+by\s+@[\w-]+(?:\s+in\s+https?:\/\/\S+)?$/i, '')
				.trim(),
		)
		.filter((l) => l && !/^chore\(release\):/i.test(l));

	if (cleanedLines.length > 0) {
		const joined = cleanedLines.slice(0, 3).join('; ');
		return {
			summaryEn: `${joined}.`,
			summaryEs: `Lanzamiento ${tag} (${date}): ${joined}.`,
		};
	}

	return {
		summaryEn: `Vulpi ${tag} release (${date}).`,
		summaryEs: `Lanzamiento ${tag} de Vulpi (${date}).`,
	};
}

async function fetchJson(url, headers = {}) {
	const resp = await fetch(url, {
		headers: {
			Accept: 'application/json',
			'User-Agent': 'vulpi-website-sync-releases',
			...headers,
		},
		signal: AbortSignal.timeout(10_000),
	});
	if (!resp.ok) {
		throw new Error(`HTTP ${resp.status} ${resp.statusText} (${url})`);
	}
	return resp.json();
}

function validateReleasesShape(data) {
	if (!data || typeof data !== 'object') {
		throw new Error('releases.json must be a JSON object');
	}
	if (!data.latest || !data.latestUrl || !Array.isArray(data.releases) || data.releases.length === 0) {
		throw new Error('releases.json is missing required fields (latest, latestUrl, releases)');
	}
	if (data.releases[0].tag !== data.latest) {
		throw new Error(`releases.json mismatch: latest=${data.latest} != releases[0].tag=${data.releases[0].tag}`);
	}
}

async function main() {
	const opts = parseArgs(process.argv.slice(2));
	const rawExisting = fs.readFileSync(RELEASES_PATH, 'utf8');
	const existing = JSON.parse(rawExisting);
	validateReleasesShape(existing);

	if (opts.offline) {
		console.log(`[sync-releases] Offline mode: validated committed releases.json (latest=${existing.latest}).`);
		return;
	}

	const ghToken = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';
	const ghHeaders = {
		Accept: 'application/vnd.github+json',
		...(ghToken ? { Authorization: `Bearer ${ghToken}` } : {}),
	};

	let ghReleases;
	try {
		ghReleases = await fetchJson(VULPI_RELEASES_API, ghHeaders);
	} catch (err) {
		console.warn(`[sync-releases] GitHub Releases API unavailable (${err.message}); using committed fallback (${existing.latest}).`);
		return;
	}

	const publishedReleases = Array.isArray(ghReleases)
		? ghReleases.filter((r) => r && !r.draft && r.tag_name)
		: [];

	if (publishedReleases.length === 0) {
		console.warn(`[sync-releases] No published releases returned from GitHub; keeping committed fallback (${existing.latest}).`);
		return;
	}

	publishedReleases.sort((a, b) => compareSemverDesc(a.tag_name, b.tag_name));
	const latestGh = publishedReleases[0];
	const latestTag = latestGh.tag_name;
	if (compareSemverDesc(existing.latest, latestTag) < 0) {
		console.log(`[sync-releases] Committed releases.json (${existing.latest}) is ahead of upstream (${latestTag}); preserving committed metadata.`);
		return;
	}
	const latestVersion = latestTag.replace(/^v/, '');
	const latestDate = String(latestGh.published_at || latestGh.created_at || existing.latestDate || '').slice(0, 10);
	const latestUrl = latestGh.html_url || `https://github.com/vulpi-apps/vulpi/releases/tag/${latestTag}`;
	const syncedAt = String(latestGh.published_at || existing.syncedAt || new Date().toISOString());

	let jsLatestTag = existing.jsLatestTag || latestTag;
	try {
		const jsTags = await fetchJson(JS_TAGS_API, ghHeaders);
		if (Array.isArray(jsTags) && jsTags.length > 0) {
			const semverTags = jsTags.map((t) => t.name).filter((n) => parseSemver(n));
			semverTags.sort(compareSemverDesc);
			if (semverTags[0]) jsLatestTag = semverTags[0];
		}
	} catch (err) {
		console.warn(`[sync-releases] GitHub JS tags lookup skipped (${err.message}); keeping jsLatestTag=${jsLatestTag}.`);
	}

	let npmVersion = existing.npmVersion || latestVersion;
	try {
		const npmPkg = await fetchJson(NPM_CLI_LATEST_URL);
		if (npmPkg && typeof npmPkg.version === 'string' && npmPkg.version.trim()) {
			npmVersion = npmPkg.version.trim();
		}
	} catch (err) {
		console.warn(`[sync-releases] npm registry lookup skipped (${err.message}); keeping npmVersion=${npmVersion}.`);
	}

	const existingByTag = new Map(existing.releases.map((r) => [r.tag, r]));
	const mergedByTag = new Map(existingByTag);

	for (const rel of publishedReleases) {
		const tag = rel.tag_name;
		if (!isAtLeastV080(tag) && !existingByTag.has(tag)) {
			continue;
		}
		if (!mergedByTag.has(tag)) {
			const date = String(rel.published_at || rel.created_at || latestDate).slice(0, 10);
			const url = rel.html_url || `https://github.com/vulpi-apps/vulpi/releases/tag/${tag}`;
			const { summaryEn, summaryEs } = summarizeReleaseBody(tag, date, rel.body);
			mergedByTag.set(tag, {
				tag,
				url,
				date,
				summaryEn,
				summaryEs,
			});
		}
	}

	const mergedReleases = Array.from(mergedByTag.values()).sort((a, b) => compareSemverDesc(a.tag, b.tag));
	const latestParsed = parseSemver(latestTag);
	const status = latestGh.prerelease || (latestParsed && latestParsed.major === 0) ? 'pre-release' : 'stable';

	const next = {
		latest: latestTag,
		latestVersion,
		latestUrl,
		latestDate,
		npmVersion,
		jsLatestTag,
		status,
		syncedAt,
		releases: mergedReleases,
	};

	validateReleasesShape(next);
	const nextJson = `${JSON.stringify(next, null, 2)}\n`;
	const changed = nextJson !== `${JSON.stringify(existing, null, 2)}\n`;

	if (opts.check) {
		if (changed) {
			console.error(`[sync-releases] Check FAILED: releases.json is out of date (committed=${existing.latest}, upstream=${next.latest}).`);
			process.exit(1);
		}
		console.log(`[sync-releases] Check PASSED: releases.json matches upstream (${next.latest}, npm=${next.npmVersion}).`);
		return;
	}

	if (!changed) {
		console.log(`[sync-releases] releases.json already up to date (latest=${next.latest}, npm=${next.npmVersion}).`);
		return;
	}

	if (opts.dryRun) {
		console.log(`[sync-releases] Dry-run: would update releases.json from ${existing.latest} to ${next.latest} (npm=${next.npmVersion}).`);
		return;
	}

	fs.writeFileSync(RELEASES_PATH, nextJson, 'utf8');
	console.log(`[sync-releases] Updated src/data/releases.json -> latest=${next.latest}, npm=${next.npmVersion} (${mergedReleases.length} entries).`);
}

main().catch((err) => {
	console.error(`[sync-releases] Unexpected error: ${err.message}`);
	process.exit(1);
});
