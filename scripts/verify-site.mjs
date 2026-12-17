#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const distDir = path.resolve(REPO_ROOT, process.argv[2] || 'dist');
const RELEASES_JSON_PATH = path.join(REPO_ROOT, 'src', 'data', 'releases.json');

function loadReleasesData(errors) {
	if (!fs.existsSync(RELEASES_JSON_PATH)) {
		errors.push('Missing src/data/releases.json');
		return null;
	}
	try {
		const data = JSON.parse(fs.readFileSync(RELEASES_JSON_PATH, 'utf8'));
		if (!data.latest || !data.latestUrl || !Array.isArray(data.releases) || data.releases.length === 0) {
			errors.push('src/data/releases.json: missing latest, latestUrl, or releases[]');
			return null;
		}
		const expectedVersion = data.latest.replace(/^v/, '');
		if (data.latestVersion !== expectedVersion) {
			errors.push(`src/data/releases.json: latestVersion (${data.latestVersion}) != ${expectedVersion}`);
		}
		if (data.releases[0].tag !== data.latest) {
			errors.push(`src/data/releases.json: releases[0].tag (${data.releases[0].tag}) != latest (${data.latest})`);
		}
		if (!data.npmVersion) {
			errors.push('src/data/releases.json: missing npmVersion');
		}
		return data;
	} catch (err) {
		errors.push(`src/data/releases.json: invalid JSON (${err.message})`);
		return null;
	}
}

function collectSourceFiles(dir, results = []) {
	const entries = fs.readdirSync(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			collectSourceFiles(full, results);
		} else if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.astro'))) {
			results.push(full);
		}
	}
	return results;
}

const REQUIRED_BRAND_ASSETS = [
	'brand/vulpi-logo.svg',
	'brand/vulpi-logo.png',
	'brand/vulpi-mascot.svg',
	'brand/vulpi-mascot.png',
	'brand/vulpi-icon.svg',
	'brand/vulpi-icon.png',
	'brand/vulpi-banner.svg',
	'brand/vulpi-platforms-banner.jpg',
	'brand/vulpi-3d-hero.jpg',
	'brand/vulpi-3d-architecture.jpg',
	'brand/vulpi-3d-benchmarks.jpg',
	'brand/vulpi-3d-security.jpg',
	'brand/vulpi-3d-mobile.jpg',
	'brand/vulpi-3d-migrate.jpg',
	'favicon.svg',
	'.nojekyll',
];

const SCHEMA_FILES = [
	'vulpi.config.schema.json',
	'capabilities.schema.json',
	'updater.schema.json',
	'resource-manifest.schema.json',
];

const REQUIRED_SCHEMAS = [
	...SCHEMA_FILES.map((f) => `schemas/v1/${f}`),
	...SCHEMA_FILES.map((f) => `schemas/${f}`),
];

const SLUGS = [
	'',
	'getting-started/',
	'installation/',
	'platforms/',
	'architecture/',
	'ecosystem/',
	'docs/',
	'docs/installation/',
	'docs/cli/',
	'docs/architecture/',
	'docs/ipc/',
	'docs/security/',
	'docs/schemas/',
	'docs/plugins/',
	'docs/js-sdk/',
	'docs/bundling/',
	'docs/mobile/',
	'docs/testing/',
	'docs/migration/',
	'blog/',
	'blog/migrating-dez-from-tauri-to-vulpi/',
	'schemas/',
	'examples/',
	'plugins/',
	'templates/',
	'benchmarks/',
	'migrate/',
	'oss-program/',
	'releases/',
	'roadmap/',
	'community/',
	'search/',
];

const REQUIRED_ROUTES = [
	...SLUGS.map((s) => `${s}index.html`),
	...SLUGS.map((s) => `es/${s}index.html`),
	'search-index.en.json',
	'search-index.es.json',
	'docs-search.en.json',
	'docs-search.es.json',
	'sitemap-index.xml',
];

function collectHtmlFiles(dir, results = []) {
	const entries = fs.readdirSync(dir, { withFileTypes: true });
	for (const entry of entries) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			collectHtmlFiles(full, results);
		} else if (entry.isFile() && entry.name.endsWith('.html')) {
			results.push(full);
		}
	}
	return results;
}

function isExternalOrIgnored(url) {
	const t = url.trim();
	return (
		!t ||
		t.startsWith('http://') ||
		t.startsWith('https://') ||
		t.startsWith('mailto:') ||
		t.startsWith('tel:') ||
		t.startsWith('data:') ||
		t.startsWith('javascript:')
	);
}

function resolveDistTarget(fromHtmlFile, rawUrl) {
	const [withoutHash, fragment] = rawUrl.trim().split('#', 2);
	const [cleanPath] = withoutHash.split('?', 2);

	let targetFsPath;
	if (!cleanPath) {
		targetFsPath = fromHtmlFile;
	} else if (cleanPath.startsWith('/')) {
		targetFsPath = path.join(distDir, cleanPath.slice(1));
	} else {
		targetFsPath = path.resolve(path.dirname(fromHtmlFile), cleanPath);
	}

	if (!targetFsPath.startsWith(distDir)) {
		return { exists: false, reason: 'escapes dist root', targetFsPath, fragment };
	}

	if (fs.existsSync(targetFsPath)) {
		const stat = fs.statSync(targetFsPath);
		if (stat.isDirectory()) {
			const idx = path.join(targetFsPath, 'index.html');
			return { exists: fs.existsSync(idx), targetFsPath: idx, fragment };
		}
		return { exists: true, targetFsPath, fragment };
	}

	const idxFallback = path.join(targetFsPath, 'index.html');
	if (fs.existsSync(idxFallback)) {
		return { exists: true, targetFsPath: idxFallback, fragment };
	}

	return { exists: false, reason: 'missing file', targetFsPath, fragment };
}

const idCache = new Map();
function getHtmlIds(filePath) {
	if (idCache.has(filePath)) return idCache.get(filePath);
	const html = fs.readFileSync(filePath, 'utf8');
	const ids = new Set();
	for (const m of html.matchAll(/\b(?:id|name)=(["'])([^"']+)\1/gi)) {
		ids.add(m[2]);
		try {
			ids.add(decodeURIComponent(m[2]));
		} catch {
			// ignore
		}
	}
	idCache.set(filePath, ids);
	return ids;
}

function verify() {
	const errors = [];

	if (!fs.existsSync(distDir)) {
		console.error(`Error: dist directory not found at ${distDir}`);
		process.exit(1);
	}

	for (const rel of [...REQUIRED_BRAND_ASSETS, ...REQUIRED_SCHEMAS, ...REQUIRED_ROUTES]) {
		const full = path.join(distDir, rel);
		if (!fs.existsSync(full)) {
			errors.push(`Missing required artifact: ${rel}`);
		} else if (rel !== '.nojekyll' && fs.statSync(full).size === 0) {
			errors.push(`Required artifact is empty: ${rel}`);
		}
	}

	for (const rel of REQUIRED_SCHEMAS) {
		const full = path.join(distDir, rel);
		if (fs.existsSync(full)) {
			try {
				const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
				if (!String(parsed.$schema || '').includes('2020-12')) {
					errors.push(`${rel}: missing Draft 2020-12 $schema`);
				}
			} catch (err) {
				errors.push(`${rel}: invalid JSON (${err.message})`);
			}
		}
	}

	const releasesData = loadReleasesData(errors);

	// Verify canonical URL and latest release link derived from src/data/releases.json
	const rootHtmlPath = path.join(distDir, 'index.html');
	if (fs.existsSync(rootHtmlPath)) {
		const rootHtml = fs.readFileSync(rootHtmlPath, 'utf8');
		if (!rootHtml.includes('<link rel="canonical" href="https://vulpi-apps.github.io/">')) {
			errors.push('index.html: missing <link rel="canonical" href="https://vulpi-apps.github.io/">');
		}
		if (releasesData) {
			if (!rootHtml.includes(`href="${releasesData.latestUrl}"`)) {
				errors.push(`index.html: missing ${releasesData.latest} release link (${releasesData.latestUrl})`);
			}
			if (!rootHtml.includes(releasesData.latest)) {
				errors.push(`index.html: missing latest tag ${releasesData.latest}`);
			}
		}
		if (!rootHtml.includes('btn-github-hero') || !rootHtml.includes('href="https://github.com/vulpi-apps/vulpi"')) {
			errors.push('index.html: missing prominent hero GitHub CTA link to https://github.com/vulpi-apps/vulpi');
		}
	}

	const esHomePath = path.join(distDir, 'es', 'index.html');
	if (fs.existsSync(esHomePath)) {
		const esHtml = fs.readFileSync(esHomePath, 'utf8');
		if (!esHtml.includes('btn-github-hero') || !esHtml.includes('href="https://github.com/vulpi-apps/vulpi"')) {
			errors.push('es/index.html: missing prominent hero GitHub CTA link to https://github.com/vulpi-apps/vulpi');
		}
	}

	const scorecardBadgeUrl = 'https://api.securityscorecards.dev/projects/github.com/vulpi-apps/vulpi/badge';
	const scorecardViewerUrl = 'https://securityscorecards.dev/viewer/?uri=github.com/vulpi-apps/vulpi';
	const bestPracticesBadgeUrl = 'https://www.bestpractices.dev/projects/18268/badge';
	const bestPracticesProjectUrl = 'https://www.bestpractices.dev/projects/18268';
	for (const secPage of ['index.html', 'es/index.html', 'docs/security/index.html', 'es/docs/security/index.html']) {
		const secPath = path.join(distDir, secPage);
		if (fs.existsSync(secPath)) {
			const html = fs.readFileSync(secPath, 'utf8');
			if (!html.includes(scorecardBadgeUrl) || !html.includes(scorecardViewerUrl)) {
				errors.push(`${secPage}: missing OpenSSF Scorecard badge or viewer link`);
			}
			if (!html.includes(bestPracticesBadgeUrl) || !html.includes(bestPracticesProjectUrl)) {
				errors.push(`${secPage}: missing OpenSSF Best Practices badge or project link`);
			}
			if (secPage.includes('docs/security/')) {
				if (!html.includes('gh attestation verify') || !html.includes('cosign verify-blob')) {
					errors.push(`${secPage}: missing gh attestation verify or cosign verify-blob commands`);
				}
				if (!html.includes('data-copy-anchor') || !html.includes('heading-anchor')) {
					errors.push(`${secPage}: missing universal deep-link .heading-anchor attributes`);
				}
			}
		}
	}

	// Verify key stable deep-link IDs are preserved in static HTML across EN & ES pages
	const requiredPageIds = [
		['index.html', ['bench-heading', 'pillars-heading', 'security-trust-heading', 'workbench-heading']],
		['es/index.html', ['bench-heading', 'pillars-heading', 'security-trust-heading', 'workbench-heading']],
		['benchmarks/index.html', ['charts-heading', 'bench-mobile', 'mobile-benchmarks', 'workstation-baseline']],
		['es/benchmarks/index.html', ['charts-heading', 'bench-mobile', 'mobile-benchmarks', 'workstation-baseline']],
		['docs/security/index.html', ['openssf-scorecard', 'known-limitations']],
		['es/docs/security/index.html', ['openssf-scorecard', 'known-limitations']],
		['docs/installation/index.html', ['os-webviews']],
		['es/docs/installation/index.html', ['os-webviews']],
		['architecture/index.html', ['security-posture', 'module-dag', 'security-pillars']],
		['migrate/index.html', ['ai-agent-skills', 'from-electron', 'from-tauri']],
		['platforms/index.html', ['maturity-matrix']],
	];
	for (const [relPage, expectedIds] of requiredPageIds) {
		const pagePath = path.join(distDir, relPage);
		if (fs.existsSync(pagePath)) {
			const pageIds = getHtmlIds(pagePath);
			for (const expectedId of expectedIds) {
				if (!pageIds.has(expectedId)) {
					errors.push(`${relPage}: missing required stable deep-link id="${expectedId}"`);
				}
			}
		}
	}

	// Verify 3D/shader stage markers are present in static HTML across primary 3D routes (EN & ES)
	const STAGE_3D_PAGES = [
		'index.html',
		'es/index.html',
		'architecture/index.html',
		'es/architecture/index.html',
		'benchmarks/index.html',
		'es/benchmarks/index.html',
		'platforms/index.html',
		'es/platforms/index.html',
	];
	for (const stagePage of STAGE_3D_PAGES) {
		const stagePath = path.join(distDir, stagePage);
		if (fs.existsSync(stagePath)) {
			const html = fs.readFileSync(stagePath, 'utf8');
			if (!html.includes('data-3d-stage') || !html.includes('data-3d-canvas')) {
				errors.push(`${stagePage}: missing data-3d-stage or data-3d-canvas 3D/shader markers`);
			}
		}
	}

	if (releasesData) {
		for (const relPage of ['es/index.html', 'releases/index.html', 'es/releases/index.html']) {
			const pagePath = path.join(distDir, relPage);
			if (fs.existsSync(pagePath)) {
				const html = fs.readFileSync(pagePath, 'utf8');
				if (!html.includes(`href="${releasesData.latestUrl}"`) || !html.includes(releasesData.latest)) {
					errors.push(`${relPage}: missing canonical latest release ${releasesData.latest} (${releasesData.latestUrl})`);
				}
			}
		}
		for (const instPage of ['installation/index.html', 'es/installation/index.html']) {
			const pagePath = path.join(distDir, instPage);
			if (fs.existsSync(pagePath)) {
				const html = fs.readFileSync(pagePath, 'utf8');
				if (!html.includes(releasesData.latest) || !html.includes(releasesData.npmVersion)) {
					errors.push(`${instPage}: missing ${releasesData.latest} or npm ${releasesData.npmVersion}`);
				}
			}
		}

		// Ensure no .ts/.astro source file (including src/lib/gl/*.ts) duplicates the current version literal
		const srcFiles = collectSourceFiles(path.join(REPO_ROOT, 'src'));
		const libDir = path.join(REPO_ROOT, 'src', 'lib');
		if (fs.existsSync(libDir)) {
			for (const libFile of collectSourceFiles(libDir)) {
				if (!srcFiles.includes(libFile)) {
					srcFiles.push(libFile);
				}
			}
		}
		const glFiles = srcFiles.filter((f) => f.includes(`${path.sep}src${path.sep}lib${path.sep}gl${path.sep}`));
		if (glFiles.length === 0) {
			errors.push('src/lib/gl: expected WebGL2/shader TypeScript modules, found 0');
		}
		for (const srcFile of srcFiles) {
			const relSrc = path.relative(REPO_ROOT, srcFile);
			const srcText = fs.readFileSync(srcFile, 'utf8');
			if (srcText.includes(releasesData.latestVersion)) {
				errors.push(`${relSrc}: hardcoded current version literal "${releasesData.latestVersion}" found; derive from src/data/releases.json`);
			}
		}
	}

	// Verify SVGs are transparent and accessible
	for (const svgRel of ['brand/vulpi-logo.svg', 'brand/vulpi-mascot.svg']) {
		const svgPath = path.join(distDir, svgRel);
		if (fs.existsSync(svgPath)) {
			const svg = fs.readFileSync(svgPath, 'utf8');
			if (!svg.includes('viewBox="0 0 512 512"')) {
				errors.push(`${svgRel}: missing viewBox="0 0 512 512"`);
			}
			if (!svg.includes('<title') || !svg.includes('<desc')) {
				errors.push(`${svgRel}: missing <title> or <desc> accessibility metadata`);
			}
		}
	}

	const htmlFiles = collectHtmlFiles(distDir);
	let checkedRefs = 0;

	for (const htmlFile of htmlFiles) {
		const relHtml = path.relative(distDir, htmlFile);
		const content = fs.readFileSync(htmlFile, 'utf8');

		const expectedLang = relHtml.startsWith('es/') ? 'lang="es"' : 'lang="en"';
		if (!content.includes(expectedLang)) {
			errors.push(`${relHtml}: missing ${expectedLang} on <html>`);
		}

		const sanitized = content
			.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (tag) => {
				const srcMatch = tag.match(/\bsrc=(["'])([^"']+)\1/i);
				return srcMatch ? `<script src="${srcMatch[2]}"></script>` : '';
			})
			.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

		const attrRegex = /<(a|img|link|script|source)\b[^>]*?\b(href|src)=(["'])([^"']*)\3/gi;
		for (const match of sanitized.matchAll(attrRegex)) {
			const tag = match[1].toLowerCase();
			const attr = match[2].toLowerCase();
			const rawUrl = match[4];

			if (tag === 'a' && attr !== 'href') continue;
			if ((tag === 'img' || tag === 'script' || tag === 'source') && attr !== 'src') continue;
			if (tag === 'link' && attr !== 'href') continue;

			if (isExternalOrIgnored(rawUrl)) continue;
			checkedRefs += 1;

			const resolved = resolveDistTarget(htmlFile, rawUrl);
			if (!resolved.exists) {
				errors.push(`${relHtml}: broken ${tag}[${attr}]="${rawUrl}" (${resolved.reason})`);
				continue;
			}

			if (resolved.fragment && resolved.targetFsPath.endsWith('.html')) {
				const ids = getHtmlIds(resolved.targetFsPath);
				let decodedFrag = resolved.fragment;
				try {
					decodedFrag = decodeURIComponent(resolved.fragment);
				} catch {
					// ignore
				}
				if (!ids.has(resolved.fragment) && !ids.has(decodedFrag)) {
					errors.push(
						`${relHtml}: broken anchor #${resolved.fragment} on ${path.relative(distDir, resolved.targetFsPath)}`,
					);
				}
			}
		}
	}

	if (errors.length > 0) {
		console.error(`Verification FAILED with ${errors.length} error(s):`);
		for (const err of errors.slice(0, 100)) {
			console.error(`  - ${err}`);
		}
		process.exit(1);
	}

	console.log(
		`Verification PASSED: ${htmlFiles.length} HTML files checked, ${REQUIRED_SCHEMAS.length} schemas verified, ${checkedRefs} internal references verified, 0 errors.`,
	);
}

verify();
