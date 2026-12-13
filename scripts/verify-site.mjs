#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const distDir = path.resolve(REPO_ROOT, process.argv[2] || 'dist');

const REQUIRED_BRAND_ASSETS = [
	'brand/vulpi-logo.svg',
	'brand/vulpi-logo.png',
	'brand/vulpi-mascot.svg',
	'brand/vulpi-mascot.png',
	'brand/vulpi-icon.svg',
	'brand/vulpi-icon.png',
	'brand/vulpi-banner.svg',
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
	'schemas/',
	'examples/',
	'plugins/',
	'templates/',
	'benchmarks/',
	'migrate/',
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

	// Verify canonical URL and latest release link on root index.html
	const rootHtmlPath = path.join(distDir, 'index.html');
	if (fs.existsSync(rootHtmlPath)) {
		const rootHtml = fs.readFileSync(rootHtmlPath, 'utf8');
		if (!rootHtml.includes('<link rel="canonical" href="https://vulpi-apps.github.io/">')) {
			errors.push('index.html: missing <link rel="canonical" href="https://vulpi-apps.github.io/">');
		}
		if (!rootHtml.includes('href="https://github.com/vulpi-apps/vulpi/releases/tag/v0.16.2"')) {
			errors.push('index.html: missing v0.16.2 release link');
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
