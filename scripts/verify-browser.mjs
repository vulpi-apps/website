#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'application/javascript; charset=utf-8',
	'.mjs': 'application/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.ico': 'image/x-icon',
	'.json': 'application/json; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
	'.txt': 'text/plain; charset=utf-8',
};

const ROUTES = [
	{ name: 'en-home', path: '/' },
	{ name: 'en-getting-started', path: '/getting-started/' },
	{ name: 'en-installation', path: '/installation/' },
	{ name: 'en-platforms', path: '/platforms/' },
	{ name: 'en-architecture', path: '/architecture/' },
	{ name: 'en-plugins', path: '/plugins/' },
	{ name: 'en-benchmarks', path: '/benchmarks/' },
	{ name: 'en-examples', path: '/examples/' },
	{ name: 'en-schemas', path: '/schemas/' },
	{ name: 'en-migrate', path: '/migrate/' },
	{ name: 'en-oss-program', path: '/oss-program/' },
	{ name: 'en-docs', path: '/docs/' },
	{ name: 'en-docs-security', path: '/docs/security/' },
	{ name: 'en-docs-ipc', path: '/docs/ipc/' },
	{ name: 'en-blog', path: '/blog/' },
	{ name: 'en-blog-dez', path: '/blog/migrating-dez-from-tauri-to-vulpi/' },
	{ name: 'en-search', path: '/search/' },
	{ name: 'es-home', path: '/es/' },
	{ name: 'es-getting-started', path: '/es/getting-started/' },
	{ name: 'es-installation', path: '/es/installation/' },
	{ name: 'es-platforms', path: '/es/platforms/' },
	{ name: 'es-architecture', path: '/es/architecture/' },
	{ name: 'es-plugins', path: '/es/plugins/' },
	{ name: 'es-benchmarks', path: '/es/benchmarks/' },
	{ name: 'es-examples', path: '/es/examples/' },
	{ name: 'es-schemas', path: '/es/schemas/' },
	{ name: 'es-migrate', path: '/es/migrate/' },
	{ name: 'es-oss-program', path: '/es/oss-program/' },
	{ name: 'es-docs', path: '/es/docs/' },
	{ name: 'es-docs-security', path: '/es/docs/security/' },
	{ name: 'es-docs-ipc', path: '/es/docs/ipc/' },
	{ name: 'es-blog', path: '/es/blog/' },
	{ name: 'es-blog-dez', path: '/es/blog/migrating-dez-from-tauri-to-vulpi/' },
	{ name: 'es-search', path: '/es/search/' },
];

const THEMES = ['light', 'dark'];

const VIEWPORTS = [
	{ name: 'desktop', width: 1440, height: 900 },
	{ name: 'mobile', width: 390, height: 844 },
];

const EXPECT_3D_STAGE_PATHS = new Set([
	'/',
	'/es/',
	'/architecture/',
	'/es/architecture/',
	'/benchmarks/',
	'/es/benchmarks/',
	'/platforms/',
	'/es/platforms/',
]);

const SCREENSHOT_FULL_PATHS = new Set([
	'/',
	'/es/',
	'/getting-started/',
	'/es/getting-started/',
	'/benchmarks/',
	'/es/benchmarks/',
	'/architecture/',
	'/es/architecture/',
	'/platforms/',
	'/es/platforms/',
	'/docs/',
	'/es/docs/',
	'/docs/security/',
	'/es/docs/security/',
	'/migrate/',
	'/es/migrate/',
	'/oss-program/',
	'/es/oss-program/',
	'/blog/migrating-dez-from-tauri-to-vulpi/',
	'/es/blog/migrating-dez-from-tauri-to-vulpi/',
	'/examples/',
	'/es/examples/',
]);

const ACTIVE_3D_PATHS = new Set(['/', '/es/', '/architecture/', '/benchmarks/']);
const ACTIVE_3D_ROUTES = ROUTES.filter((r) => ACTIVE_3D_PATHS.has(r.path));

async function launchChromiumWithWebgl(executablePath) {
	const webglArgs = [
		'--no-sandbox',
		'--disable-dev-shm-usage',
		'--use-gl=angle',
		'--use-angle=swiftshader',
		'--enable-unsafe-swiftshader',
	];
	try {
		return await chromium.launch({
			executablePath,
			headless: true,
			args: webglArgs,
		});
	} catch (err) {
		console.warn(`SwiftShader/ANGLE Chromium launch failed (${err.message}); falling back to default args.`);
		return await chromium.launch({
			executablePath,
			headless: true,
			args: ['--no-sandbox', '--disable-dev-shm-usage'],
		});
	}
}

async function triggerLazyImages(page) {
	const lazyImgCount = await page.locator('img[loading="lazy"]').count();
	if (lazyImgCount === 0) return;
	await page.evaluate(async () => {
		const lazyImgs = Array.from(document.querySelectorAll('img[loading="lazy"]'));
		for (const img of lazyImgs) {
			img.scrollIntoView({ behavior: 'instant', block: 'center' });
		}
		await Promise.all(
			lazyImgs.map((img) => {
				if (img.complete && img.naturalWidth > 0) return Promise.resolve();
				return new Promise((resolve) => {
					const done = () => resolve();
					img.addEventListener('load', done, { once: true });
					img.addEventListener('error', done, { once: true });
					setTimeout(done, 5000);
				});
			}),
		);
		window.scrollTo({ top: 0, behavior: 'instant' });
	});
}

async function captureFullPageClean(page, outPath) {
	const dims = await page.evaluate(async () => {
		const style = document.createElement('style');
		style.id = 'vulpi-fullpage-capture-override';
		style.textContent =
			'html { scroll-behavior: auto !important; } .site-header { position: relative !important; }';
		document.head.appendChild(style);
		window.scrollTo(0, 0);
		await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		return {
			scrollHeight: document.documentElement.scrollHeight,
			innerHeight: window.innerHeight,
		};
	});
	try {
		await page.screenshot({
			path: outPath,
			fullPage: true,
		});
		if (dims.scrollHeight > 7800) {
			const lowerY = Math.max(0, dims.scrollHeight - dims.innerHeight);
			await page.evaluate(async (y) => {
				window.scrollTo(0, y);
				await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
			}, lowerY);
			await page.screenshot({
				path: outPath.replace(/\.png$/, '-lower.png'),
			});
		}
	} finally {
		await page.evaluate(() => {
			document.getElementById('vulpi-fullpage-capture-override')?.remove();
			window.scrollTo(0, 0);
		});
	}
}

function parseArgs(argv) {
	let distDir = path.resolve(REPO_ROOT, 'dist');
	let screenshotDir = path.join(os.tmpdir(), 'vulpi-website-screenshots');

	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i];
		if (arg === '--screenshot-dir' && argv[i + 1]) {
			screenshotDir = path.resolve(argv[++i]);
		} else if (!arg.startsWith('--')) {
			distDir = path.resolve(REPO_ROOT, arg);
		}
	}
	return { distDir, screenshotDir };
}

function resolveChromiumExecutable() {
	if (
		process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH &&
		fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)
	) {
		return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
	}
	if (fs.existsSync('/usr/bin/chromium')) {
		return '/usr/bin/chromium';
	}
	return chromium.executablePath();
}

function startStaticServer(distDir) {
	return new Promise((resolve, reject) => {
		const server = http.createServer((req, res) => {
			const urlPath = (req.url || '/').split('?')[0];
			let rel = decodeURIComponent(urlPath);
			if (rel.startsWith('/')) rel = rel.slice(1);
			let filePath = path.join(distDir, rel);

			if (!filePath.startsWith(distDir)) {
				res.writeHead(403);
				res.end('Forbidden');
				return;
			}

			if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
				filePath = path.join(filePath, 'index.html');
			} else if (!fs.existsSync(filePath) && fs.existsSync(path.join(filePath, 'index.html'))) {
				filePath = path.join(filePath, 'index.html');
			}

			if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
				res.writeHead(404);
				res.end('Not Found');
				return;
			}

			const ext = path.extname(filePath).toLowerCase();
			res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
			fs.createReadStream(filePath).pipe(res);
		});

		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const addr = server.address();
			resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
		});
	});
}

async function main() {
	const { distDir, screenshotDir } = parseArgs(process.argv.slice(2));
	if (!fs.existsSync(distDir)) {
		console.error(`dist directory not found: ${distDir}`);
		process.exit(1);
	}

	fs.mkdirSync(screenshotDir, { recursive: true });
	const executablePath = resolveChromiumExecutable();
	const { server, baseUrl } = await startStaticServer(distDir);
	const failures = [];

	let browser;
	try {
		browser = await chromium.launch({
			executablePath,
			headless: true,
			args: ['--no-sandbox', '--disable-dev-shm-usage'],
		});

		// Verify static JSON Schema endpoints respond 200 over HTTP
		for (const schemaPath of [
			'/schemas/v1/vulpi.config.schema.json',
			'/schemas/v1/capabilities.schema.json',
			'/schemas/v1/updater.schema.json',
			'/schemas/v1/resource-manifest.schema.json',
			'/schemas/vulpi.config.schema.json',
		]) {
			const resp = await fetch(`${baseUrl}${schemaPath}`);
			if (!resp.ok) {
				failures.push(`HTTP ${resp.status} fetching ${schemaPath}`);
			}
		}

		for (const theme of THEMES) {
			for (const vp of VIEWPORTS) {
				const context = await browser.newContext({
					viewport: { width: vp.width, height: vp.height },
					colorScheme: theme,
					reducedMotion: 'reduce',
				});
				await context.addInitScript((chosenTheme) => {
					try {
						localStorage.setItem('vulpi-theme', chosenTheme);
					} catch {}
				}, theme);

				const page = await context.newPage();

				for (const route of ROUTES) {
					const consoleErrors = [];
					const pageErrors = [];
					const failedRequests = [];

					const onConsole = (msg) => {
						if (msg.type() === 'error') consoleErrors.push(msg.text());
					};
					const onPageError = (err) => {
						pageErrors.push(String(err));
					};
					const onResponse = (resp) => {
						if (resp.url().startsWith(baseUrl) && resp.status() >= 400) {
							failedRequests.push(`${resp.status()} ${resp.url()}`);
						}
					};

					page.on('console', onConsole);
					page.on('pageerror', onPageError);
					page.on('response', onResponse);

					await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'load', timeout: 30_000 });
					await page.waitForTimeout(150);
					await triggerLazyImages(page);

					const metrics = await page.evaluate(() => {
						const docEl = document.documentElement;
						const imgs = Array.from(document.querySelectorAll('img'));
						const brokenImgs = imgs
							.filter((img) => {
								const s = window.getComputedStyle(img);
								return s.display !== 'none' && (!img.complete || img.naturalWidth === 0);
							})
							.map((img) => img.getAttribute('src'));

						const missingAlts = imgs
							.filter((img) => !img.hasAttribute('alt'))
							.map((img) => img.getAttribute('src'));

						const h1Count = document.querySelectorAll('h1').length;
						const hasMain = Boolean(document.querySelector('main#main-content'));
						const hasSkipLink = Boolean(document.querySelector('a.skip-link[href="#main-content"]'));

						function parseRgb(str) {
							const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
							if (!m) return null;
							return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] ? Number(m[4]) : 1 };
						}
						function relLum(c) {
							const toLin = (v) => {
								const s = v / 255;
								return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
							};
							return 0.2126 * toLin(c.r) + 0.7152 * toLin(c.g) + 0.0722 * toLin(c.b);
						}
						function contrast(fg, bg) {
							const l1 = relLum(fg);
							const l2 = relLum(bg);
							return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
						}

						const bodyStyle = window.getComputedStyle(document.body);
						const bg = parseRgb(bodyStyle.backgroundColor);
						const fg = parseRgb(bodyStyle.color);
						const bodyContrast = bg && fg ? contrast(fg, bg) : 0;

						const primaryBtns = Array.from(document.querySelectorAll('.btn-primary'));
						let btnContrast = 99;
						for (const primaryBtn of primaryBtns) {
							const bs = window.getComputedStyle(primaryBtn);
							const bbg = parseRgb(bs.backgroundColor);
							const bfg = parseRgb(bs.color);
							if (bbg && bfg) {
								btnContrast = Math.min(btnContrast, contrast(bfg, bbg));
							}
						}

						const secBtnContrast = (() => {
							const secondaryBtn = document.querySelector('.btn-secondary');
							if (!secondaryBtn) return 99;
							const sbs = window.getComputedStyle(secondaryBtn);
							const sbbg = parseRgb(sbs.backgroundColor);
							const sbfg = parseRgb(sbs.color);
							return sbbg && sbfg ? contrast(sbfg, sbbg) : 99;
						})();

						const githubHeroEl = document.querySelector('.btn-github-hero');
						let githubHeroContrast = 99;
						let githubHeroHref = '';
						let githubHeroVisible = false;
						if (githubHeroEl) {
							const gs = window.getComputedStyle(githubHeroEl);
							const gbg = parseRgb(gs.backgroundColor);
							const gfg = parseRgb(gs.color);
							if (gbg && gfg) githubHeroContrast = contrast(gfg, gbg);
							githubHeroHref = githubHeroEl.getAttribute('href') || '';
							const rect = githubHeroEl.getBoundingClientRect();
							githubHeroVisible = gs.display !== 'none' && rect.width > 120 && rect.height >= 44;
						}

						const headerGithubEl = document.querySelector('.header-github-btn');
						let headerGithubContrast = 99;
						let headerGithubHref = '';
						if (headerGithubEl) {
							const hs = window.getComputedStyle(headerGithubEl);
							const hbg = parseRgb(hs.backgroundColor);
							const hfg = parseRgb(hs.color);
							if (hbg && hfg) headerGithubContrast = contrast(hfg, hbg);
							headerGithubHref = headerGithubEl.getAttribute('href') || '';
						}

						const reducedMotionApplied = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
						const stageCanvases = Array.from(
							document.querySelectorAll('[data-3d-stage] [data-3d-canvas]'),
						).map((canvas) => {
							const stage = canvas.closest('[data-3d-stage]');
							const rect = canvas.getBoundingClientRect();
							return {
								stageName: stage?.getAttribute('data-3d-stage') || 'unknown',
								width: canvas.width,
								height: canvas.height,
								rectWidth: rect.width,
								rectHeight: rect.height,
								renderMode: canvas.dataset.renderMode || '',
								motion: canvas.dataset.motion || '',
							};
						});
						const clippedTables = Array.from(document.querySelectorAll('.table-scroll'))
							.filter((el) => {
								if (!el.querySelector('table') || el.closest('[hidden]')) return false;
								const s = window.getComputedStyle(el);
								return s.display !== 'none' && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2;
							})
							.map((el) => {
								const label =
									el.getAttribute('aria-label') ||
									el.querySelector('caption')?.textContent?.trim() ||
									'table';
								return `${label}(${el.scrollWidth}>${el.clientWidth})`;
							});

						return {
							scrollWidth: docEl.scrollWidth,
							innerWidth: window.innerWidth,
							brokenImgs,
							missingAlts,
							h1Count,
							hasMain,
							hasSkipLink,
							resolvedTheme: docEl.dataset.theme,
							bodyContrast: Number(bodyContrast.toFixed(2)),
							btnContrast: Number(btnContrast.toFixed(2)),
							secBtnContrast: Number(secBtnContrast.toFixed(2)),
							githubHeroContrast: Number(githubHeroContrast.toFixed(2)),
							githubHeroHref,
							githubHeroVisible,
							headerGithubContrast: Number(headerGithubContrast.toFixed(2)),
							headerGithubHref,
							reducedMotionApplied,
							stageCanvases,
							clippedTables,
						};
					});

					// Run @axe-core/playwright WCAG 2.2 AA audit across all routes, viewports, and themes
					const axeResults = await new AxeBuilder({ page })
						.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
						.analyze();
					if (axeResults.violations.length > 0) {
						failures.push(
							`${route.path} [${vp.name}/${theme}] axe violations: ${axeResults.violations
								.map(
									(v) =>
										`${v.id}(${v.impact}:${v.nodes.length})[${v.nodes
											.slice(0, 3)
											.map((n) => n.target.join(' '))
											.join(' | ')}]`,
								)
								.join(', ')}`,
						);
					}

					// Capture QA screenshots for visual review across EN/ES routes
					if (SCREENSHOT_FULL_PATHS.has(route.path)) {
						await captureFullPageClean(
							page,
							path.join(screenshotDir, `${route.name}-full-${vp.name}-${theme}.png`),
						);
					}

					// Keyboard navigation & interactive controls on desktop light
					if (vp.name === 'desktop' && theme === 'light' && (route.path === '/' || route.path === '/es/')) {
						await page.keyboard.press('Tab');
						const firstFocusedClass = await page.evaluate(() => document.activeElement?.className || '');
						if (!firstFocusedClass.includes('skip-link')) {
							failures.push(`${route.path} first Tab focus should reach .skip-link (got "${firstFocusedClass}")`);
						}

						await page.click('#qs-tab-cna');
						const codeAfterClick = await page.textContent('#qs-code-display');
						if (!codeAfterClick || !codeAfterClick.includes('vulpi-vite-starter')) {
							failures.push(`${route.path} Quick Start tab switch to CNA failed`);
						}

						await page.click('#qs-copy-btn');
						const expectedCopied = route.path.startsWith('/es/') ? '¡Copiado!' : 'Copied!';
						const qsCopyText = (await page.textContent('#qs-copy-btn'))?.trim();
						if (qsCopyText !== expectedCopied) {
							failures.push(`${route.path} Quick Start copy feedback expected "${expectedCopied}", got "${qsCopyText}"`);
						}

						await page.click('[data-wb-tab="channel"]');
						const channelVisible = await page.locator('[data-wb-panel="channel"]').isVisible();
						if (!channelVisible) {
							failures.push(`${route.path} Workbench tab switch to channel failed`);
						}

						const wbCopyBtn = page.locator('[data-wb-panel="channel"] [data-copy-code]').first();
						await wbCopyBtn.click();
						const wbCopyText = (await wbCopyBtn.textContent())?.trim();
						if (wbCopyText !== expectedCopied) {
							failures.push(`${route.path} Workbench copy feedback expected "${expectedCopied}", got "${wbCopyText}"`);
						}

						// Verify 4-pillar narrative and interactive Mobile (Android + iOS) benchmarks on Home
						const pillarCount = await page.locator('[data-narrative-pillars] [data-narrative-pillar]').count();
						if (pillarCount !== 4) {
							failures.push(`${route.path} expected 4 narrative pillars, got ${pillarCount}`);
						}
						const pillarsText = (await page.locator('[data-narrative-pillars]').textContent()) || '';
						if (!pillarsText.includes('@ulises-jeremias') || !pillarsText.includes('@medvednikov')) {
							failures.push(`${route.path} narrative pillars missing @ulises-jeremias or @medvednikov attribution`);
						}

						await page.click('#bench-tab-mobile');
						const mobilePanelVisible = await page.locator('[data-mobile-benchmarks]').isVisible();
						if (!mobilePanelVisible) {
							failures.push(`${route.path} Mobile benchmark tab switch failed`);
						}
						const androidRowsHome = await page.locator('[data-mobile-benchmarks] [data-mobile-framework^="android-"]').count();
						const iosRowsHome = await page.locator('[data-mobile-benchmarks] [data-mobile-framework^="ios-"]').count();
						if (androidRowsHome < 5 || iosRowsHome < 5) {
							failures.push(`${route.path} expected >=5 Android & >=5 iOS mobile benchmark rows (got ${androidRowsHome}, ${iosRowsHome})`);
						}
						await page.click('#bench-tab-desktop');
					}

					if (
						vp.name === 'desktop' &&
						theme === 'light' &&
						(route.path === '/benchmarks/' || route.path === '/es/benchmarks/')
					) {
						const mobileBenchVisible = await page.locator('[data-mobile-benchmarks]').isVisible();
						if (!mobileBenchVisible) {
							failures.push(`${route.path} mobile benchmark section missing/hidden`);
						}
						const androidRows = await page.locator('[data-mobile-benchmarks] [data-mobile-framework^="android-"]').count();
						const iosRows = await page.locator('[data-mobile-benchmarks] [data-mobile-framework^="ios-"]').count();
						if (androidRows < 5 || iosRows < 5) {
							failures.push(`${route.path} expected >=5 Android & >=5 iOS rows (got ${androidRows}, ${iosRows})`);
						}
						const mobileText = (await page.locator('[data-mobile-benchmarks]').textContent()) || '';
						const expectedSkippedToken = route.path.startsWith('/es/') ? 'Omitido' : 'Skipped';
						if (!mobileText.includes(expectedSkippedToken)) {
							failures.push(`${route.path} expected transparent "${expectedSkippedToken}" status badge for skipped mobile probes`);
						}
					}

					if (
						vp.name === 'desktop' &&
						theme === 'light' &&
						(route.path === '/docs/security/' || route.path === '/es/docs/security/')
					) {
						const expectedCopied = route.path.startsWith('/es/') ? '¡Copiado!' : 'Copied!';
						const secCopyBtn = page.locator('[data-copy-code]').first();
						await secCopyBtn.click();
						const secCopyText = (await secCopyBtn.textContent())?.trim();
						if (secCopyText !== expectedCopied) {
							failures.push(`${route.path} Security docs copy feedback expected "${expectedCopied}", got "${secCopyText}"`);
						}
					}

					// Universal deep-linking checks on key EN & ES routes
					if (
						theme === 'light' &&
						(route.path === '/' ||
							route.path === '/es/' ||
							route.path === '/benchmarks/' ||
							route.path === '/docs/security/')
					) {
						const anchorAudit = await page.evaluate(() => {
							const headings = Array.from(document.querySelectorAll('main h2, main h3')).filter(
								(h) =>
									!h.classList.contains('sr-only') &&
									h.getAttribute('aria-hidden') !== 'true' &&
									!h.closest('a, button, .sr-only, [aria-hidden="true"]'),
							);
							const missingId = [];
							const missingAnchor = [];
							for (const h of headings) {
								if (!h.id) {
									missingId.push(h.textContent?.trim() || '(empty)');
									continue;
								}
								const anchor = h.querySelector('a.heading-anchor[data-copy-anchor]');
								if (
									!anchor ||
									anchor.getAttribute('href') !== `#${h.id}` ||
									!anchor.getAttribute('aria-label')
								) {
									missingAnchor.push(h.id);
								}
							}
							return { total: headings.length, missingId, missingAnchor };
						});
						if (anchorAudit.total === 0) {
							failures.push(`${route.path} [${vp.name}/${theme}] expected main h2/h3 headings`);
						}
						if (anchorAudit.missingId.length > 0) {
							failures.push(`${route.path} [${vp.name}/${theme}] headings missing id: ${anchorAudit.missingId.join(', ')}`);
						}
						if (anchorAudit.missingAnchor.length > 0) {
							failures.push(`${route.path} [${vp.name}/${theme}] headings missing .heading-anchor: ${anchorAudit.missingAnchor.join(', ')}`);
						}

						const targetAnchorId =
							route.path === '/benchmarks/'
								? 'charts-heading'
								: route.path === '/docs/security/'
									? 'openssf-scorecard'
									: 'pillars-heading';
						const targetAnchor = page.locator(`#${targetAnchorId} a.heading-anchor[data-copy-anchor]`);
						await targetAnchor.click();
						await page.waitForTimeout(100);
						const hashAfterClick = await page.evaluate(() => window.location.hash);
						if (hashAfterClick !== `#${targetAnchorId}`) {
							failures.push(`${route.path} [${vp.name}/${theme}] clicking #${targetAnchorId} anchor set hash "${hashAfterClick}"`);
						}
						const expectedLinkCopied = route.path.startsWith('/es/') ? '¡Enlace copiado!' : 'Link copied!';
						const feedbackText = (await page.locator(`#${targetAnchorId} .heading-copy-feedback`).textContent())?.trim();
						if (feedbackText !== expectedLinkCopied) {
							failures.push(`${route.path} [${vp.name}/${theme}] expected anchor feedback "${expectedLinkCopied}", got "${feedbackText}"`);
						}
						const announcerText = (await page.locator('#vulpi-copy-announcer').textContent())?.trim();
						if (announcerText !== expectedLinkCopied) {
							failures.push(`${route.path} [${vp.name}/${theme}] #vulpi-copy-announcer expected "${expectedLinkCopied}", got "${announcerText}"`);
						}
						const hasHighlight = await page.locator(`#${targetAnchorId}.anchor-highlight`).count();
						if (hasHighlight === 0) {
							failures.push(`${route.path} [${vp.name}/${theme}] #${targetAnchorId} missing .anchor-highlight after click`);
						}
						const overflowAfterCopy = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
						if (overflowAfterCopy) {
							failures.push(`${route.path} [${vp.name}/${theme}] horizontal overflow after showing anchor copy feedback`);
						}
					}

					// Mobile drawer keyboard & toggle check
					if (vp.name === 'mobile' && theme === 'light' && route.path === '/') {
						await page.click('#mobile-menu-toggle');
						const drawerVisible = await page.locator('#mobile-nav-drawer').isVisible();
						if (!drawerVisible) {
							failures.push(`${route.path} mobile menu drawer failed to open`);
						}
						await page.keyboard.press('Escape');
						const drawerHiddenAfterEsc = await page.locator('#mobile-nav-drawer').isHidden();
						if (!drawerHiddenAfterEsc) {
							failures.push(`${route.path} mobile menu drawer did not close on Escape`);
						}
					}

					if (vp.name === 'desktop' && theme === 'light' && (route.path === '/search/' || route.path === '/es/search/')) {
						await page.fill('#vulpi-search-input', 'vulpi.config.schema.json');
						const count = await page.locator('[data-search-item]:not([hidden])').count();
						if (count === 0) {
							failures.push(`${route.path} search for vulpi.config.schema.json returned 0 items`);
						}
						await page.click('#vulpi-search-clear');
					}

					// Docs Hub live sidebar search & mobile drawer checks
					if (vp.name === 'desktop' && theme === 'light' && (route.path === '/docs/' || route.path === '/es/docs/')) {
						await page.fill('#docs-search-input', 'Landlock');
						await page.waitForTimeout(200);
						const hits = await page.locator('[data-docs-search-hit]').count();
						if (hits === 0) {
							failures.push(`${route.path} docs sidebar search for Landlock returned 0 hits`);
						}
						await page.fill('#docs-search-input', '');
					}
					if (vp.name === 'mobile' && theme === 'light' && route.path === '/docs/') {
						await page.click('#docs-mobile-sidebar-toggle');
						const sidebarVisible = await page.locator('#docs-sidebar').isVisible();
						if (!sidebarVisible) {
							failures.push(`${route.path} mobile docs sidebar drawer failed to open`);
						}
						await page.keyboard.press('Escape');
						const sidebarHiddenAfterEsc = await page.locator('#docs-sidebar').isHidden();
						if (!sidebarHiddenAfterEsc) {
							failures.push(`${route.path} mobile docs sidebar drawer did not close on Escape`);
						}
					}

					page.off('console', onConsole);
					page.off('pageerror', onPageError);
					page.off('response', onResponse);

					if (consoleErrors.length) failures.push(`${route.path} [${vp.name}/${theme}] console: ${consoleErrors.join('; ')}`);
					if (pageErrors.length) failures.push(`${route.path} [${vp.name}/${theme}] pageerror: ${pageErrors.join('; ')}`);
					if (failedRequests.length) failures.push(`${route.path} [${vp.name}/${theme}] HTTP>=400: ${failedRequests.join('; ')}`);
					if (metrics.scrollWidth > metrics.innerWidth) failures.push(`${route.path} [${vp.name}/${theme}] overflow ${metrics.scrollWidth}>${metrics.innerWidth}`);
					if (metrics.brokenImgs.length) failures.push(`${route.path} [${vp.name}/${theme}] broken imgs: ${metrics.brokenImgs.join(', ')}`);
					if (metrics.missingAlts.length) failures.push(`${route.path} [${vp.name}/${theme}] missing alt: ${metrics.missingAlts.join(', ')}`);
					if (metrics.h1Count !== 1) failures.push(`${route.path} [${vp.name}/${theme}] expected 1 h1, got ${metrics.h1Count}`);
					if (!metrics.hasMain || !metrics.hasSkipLink) failures.push(`${route.path} [${vp.name}/${theme}] missing landmark/skip-link`);
					if (metrics.resolvedTheme !== theme) failures.push(`${route.path} [${vp.name}/${theme}] theme mismatch: ${metrics.resolvedTheme}`);
					if (metrics.bodyContrast < 4.5) failures.push(`${route.path} [${vp.name}/${theme}] body contrast ${metrics.bodyContrast} < 4.5`);
					if (metrics.btnContrast < 4.5) failures.push(`${route.path} [${vp.name}/${theme}] primary button contrast ${metrics.btnContrast} < 4.5`);
					if (metrics.secBtnContrast < 4.5) failures.push(`${route.path} [${vp.name}/${theme}] secondary button contrast ${metrics.secBtnContrast} < 4.5`);
					if (metrics.headerGithubHref !== 'https://github.com/vulpi-apps/vulpi') failures.push(`${route.path} [${vp.name}/${theme}] header GitHub link mismatch: ${metrics.headerGithubHref}`);
					if (metrics.headerGithubContrast < 4.5) failures.push(`${route.path} [${vp.name}/${theme}] header GitHub contrast ${metrics.headerGithubContrast} < 4.5`);
					if (route.path === '/' || route.path === '/es/') {
						if (!metrics.githubHeroVisible || metrics.githubHeroHref !== 'https://github.com/vulpi-apps/vulpi') {
							failures.push(`${route.path} [${vp.name}/${theme}] hero GitHub CTA missing/hidden (${metrics.githubHeroHref})`);
						}
						if (metrics.githubHeroContrast < 4.5) {
							failures.push(`${route.path} [${vp.name}/${theme}] hero GitHub CTA contrast ${metrics.githubHeroContrast} < 4.5`);
						}
					}
					if (!metrics.reducedMotionApplied) failures.push(`${route.path} [${vp.name}/${theme}] reduced-motion emulation inactive`);
					if (vp.name === 'desktop' && metrics.clippedTables.length > 0) {
						failures.push(
							`${route.path} [${vp.name}/${theme}] desktop .table-scroll clips table: ${metrics.clippedTables.join(', ')}`,
						);
					}
					if (route.path === '/' || route.path === '/es/') {
						const vlsMotion = await page.locator('[data-vulpi-live-stage]').getAttribute('data-motion');
						if (vlsMotion !== 'reduced') {
							failures.push(`${route.path} [${vp.name}/${theme}] VulpiLiveStage expected data-motion="reduced", got "${vlsMotion}"`);
						}
					}
					if (EXPECT_3D_STAGE_PATHS.has(route.path) && metrics.stageCanvases.length === 0) {
						failures.push(`${route.path} [${vp.name}/${theme}] expected [data-3d-stage] [data-3d-canvas], found 0`);
					}
					for (const canvasMetric of metrics.stageCanvases) {
						if (canvasMetric.width <= 0 || canvasMetric.height <= 0) {
							failures.push(
								`${route.path} [${vp.name}/${theme}] 3D canvas (${canvasMetric.stageName}) zero size ${canvasMetric.width}x${canvasMetric.height}`,
							);
						}
						if (canvasMetric.motion !== 'reduced') {
							failures.push(
								`${route.path} [${vp.name}/${theme}] 3D canvas (${canvasMetric.stageName}) expected data-motion="reduced", got "${canvasMetric.motion}"`,
							);
						}
						if (!['webgl2', 'canvas2d-fallback'].includes(canvasMetric.renderMode)) {
							failures.push(
								`${route.path} [${vp.name}/${theme}] 3D canvas (${canvasMetric.stageName}) invalid data-render-mode="${canvasMetric.renderMode}"`,
							);
						}
					}

					console.log(`Checked ${route.path} [${vp.name}/${theme}] contrast=${metrics.bodyContrast}:1 btn=${metrics.btnContrast}:1 overflow=${metrics.scrollWidth}/${metrics.innerWidth}`);
				}

				await context.close();
			}
		}

		// Direct #hash navigation positioning & sticky-header clearance checks
		const deepLinkChecks = [
			{ path: '/benchmarks/#mobile-benchmarks', id: 'mobile-benchmarks' },
			{ path: '/docs/security/#openssf-scorecard', id: 'openssf-scorecard' },
			{ path: '/es/#pillars-heading', id: 'pillars-heading' },
			{ path: '/#bench-mobile', id: 'bench-mobile' },
		];
		for (const vp of VIEWPORTS) {
			const ctx = await browser.newContext({
				viewport: { width: vp.width, height: vp.height },
				colorScheme: 'light',
				reducedMotion: 'reduce',
			});
			const dlPage = await ctx.newPage();
			for (const check of deepLinkChecks) {
				await dlPage.goto(`${baseUrl}${check.path}`, { waitUntil: 'load', timeout: 30_000 });
				await dlPage.waitForTimeout(150);
				const pos = await dlPage.evaluate((targetId) => {
					const target = document.getElementById(targetId);
					const header = document.querySelector('.site-header');
					if (!target) return { found: false };
					const tr = target.getBoundingClientRect();
					const hr = header ? header.getBoundingClientRect() : { bottom: 0 };
					return {
						found: true,
						visible: tr.width > 0 && tr.height > 0,
						targetTop: tr.top,
						headerBottom: hr.bottom,
						viewportHeight: window.innerHeight,
						highlighted: target.classList.contains('anchor-highlight'),
					};
				}, check.id);
				if (!pos.found || !pos.visible) {
					failures.push(`Deep-link ${check.path} [${vp.name}] target #${check.id} not found or hidden`);
				} else {
					if (pos.targetTop < pos.headerBottom - 2 || pos.targetTop >= pos.viewportHeight) {
						failures.push(
							`Deep-link ${check.path} [${vp.name}] #${check.id} obscured/out-of-view (top=${pos.targetTop.toFixed(1)}, headerBottom=${pos.headerBottom.toFixed(1)}, vh=${pos.viewportHeight})`,
						);
					}
					if (!pos.highlighted) {
						failures.push(`Deep-link ${check.path} [${vp.name}] #${check.id} missing .anchor-highlight`);
					}
				}
			}
			await ctx.close();
		}

		await browser.close();
		browser = null;

		// Active 3D & Deep-Link Pass (reducedMotion: 'no-preference', SwiftShader/ANGLE WebGL2)
		const activeBrowser = await launchChromiumWithWebgl(executablePath);
		try {
			for (const theme of THEMES) {
				for (const vp of VIEWPORTS) {
					const context = await activeBrowser.newContext({
						viewport: { width: vp.width, height: vp.height },
						colorScheme: theme,
						reducedMotion: 'no-preference',
					});
					await context.addInitScript((chosenTheme) => {
						try {
							localStorage.setItem('vulpi-theme', chosenTheme);
						} catch {}
					}, theme);

					const activePage = await context.newPage();

					for (const route of ACTIVE_3D_ROUTES) {
						const consoleErrors = [];
						const pageErrors = [];
						const failedRequests = [];

						const onConsole = (msg) => {
							if (msg.type() === 'error') consoleErrors.push(msg.text());
						};
						const onPageError = (err) => {
							pageErrors.push(String(err));
						};
						const onResponse = (resp) => {
							if (resp.url().startsWith(baseUrl) && resp.status() >= 400) {
								failedRequests.push(`${resp.status()} ${resp.url()}`);
							}
						};

						activePage.on('console', onConsole);
						activePage.on('pageerror', onPageError);
						activePage.on('response', onResponse);

						await activePage.goto(`${baseUrl}${route.path}`, { waitUntil: 'load', timeout: 30_000 });
						await activePage.waitForTimeout(250);
						await triggerLazyImages(activePage);

						const activeMetrics = await activePage.evaluate(() => {
							const docEl = document.documentElement;
							const stageCanvases = Array.from(
								document.querySelectorAll('[data-3d-stage] [data-3d-canvas]'),
							).map((canvas) => {
								const stage = canvas.closest('[data-3d-stage]');
								const rect = canvas.getBoundingClientRect();
								return {
									stageName: stage?.getAttribute('data-3d-stage') || 'unknown',
									width: canvas.width,
									height: canvas.height,
									rectWidth: rect.width,
									rectHeight: rect.height,
									renderMode: canvas.dataset.renderMode || '',
									motion: canvas.dataset.motion || '',
								};
							});
							return {
								scrollWidth: docEl.scrollWidth,
								innerWidth: window.innerWidth,
								stageCanvases,
							};
						});

						if (activeMetrics.scrollWidth > activeMetrics.innerWidth) {
							failures.push(
								`${route.path} [active3d/${vp.name}/${theme}] overflow ${activeMetrics.scrollWidth}>${activeMetrics.innerWidth}`,
							);
						}
						if (activeMetrics.stageCanvases.length === 0) {
							failures.push(
								`${route.path} [active3d/${vp.name}/${theme}] expected [data-3d-stage] [data-3d-canvas], found 0`,
							);
						}
						for (const canvasMetric of activeMetrics.stageCanvases) {
							if (canvasMetric.width <= 0 || canvasMetric.height <= 0) {
								failures.push(
									`${route.path} [active3d/${vp.name}/${theme}] 3D canvas (${canvasMetric.stageName}) zero size ${canvasMetric.width}x${canvasMetric.height}`,
								);
							}
							if (!['webgl2', 'canvas2d-fallback'].includes(canvasMetric.renderMode)) {
								failures.push(
									`${route.path} [active3d/${vp.name}/${theme}] 3D canvas (${canvasMetric.stageName}) invalid data-render-mode="${canvasMetric.renderMode}"`,
								);
							}
							if (canvasMetric.motion !== 'active') {
								failures.push(
									`${route.path} [active3d/${vp.name}/${theme}] 3D canvas (${canvasMetric.stageName}) expected data-motion="active", got "${canvasMetric.motion}"`,
								);
							}
						}

						// Capture active-3D screenshots for visual review (hero viewport on / & /es/, fullPage on all 4 active 3D routes)
						if (route.path === '/' || route.path === '/es/') {
							await activePage.screenshot({
								path: path.join(screenshotDir, `${route.name}-hero-${vp.name}-${theme}.png`),
							});
						}
						await captureFullPageClean(
							activePage,
							path.join(screenshotDir, `${route.name}-full-${vp.name}-${theme}.png`),
						);

						// Interactive VulpiLiveStage, ArchStackDiagram, BenchInteractiveCompare & deep-link checks
						if (vp.name === 'desktop' && theme === 'light') {
							if (route.path === '/') {
								const liveStage = activePage.locator('[data-vulpi-live-stage]');
								const liveMotion = await liveStage.getAttribute('data-motion');
								if (liveMotion !== 'active') {
									failures.push(`${route.path} [active] VulpiLiveStage expected data-motion="active", got "${liveMotion}"`);
								}

								const device = liveStage.locator('[data-vls-device]');
								const targetChecks = [
									{ id: 'macos', formFactor: 'desktop', titleToken: 'macOS' },
									{ id: 'windows', formFactor: 'desktop', titleToken: 'Windows' },
									{ id: 'android', formFactor: 'mobile', titleToken: 'Android' },
									{ id: 'ios', formFactor: 'mobile', titleToken: 'iOS' },
								];

								for (const t of targetChecks) {
									await liveStage.locator(`[data-vls-target="${t.id}"]`).click();
									await activePage.waitForTimeout(80);
									const shellAttr = await device.getAttribute('data-device-shell');
									const ffAttr = await device.getAttribute('data-form-factor');
									const titleNow = (await liveStage.locator('[data-readout-title]').textContent())?.trim() || '';
									const metricsNow = (await liveStage.locator('[data-readout-metrics]').textContent())?.trim() || '';
									const pressed = await liveStage.locator(`[data-vls-target="${t.id}"]`).getAttribute('aria-pressed');
									if (
										shellAttr !== t.id ||
										ffAttr !== t.formFactor ||
										!titleNow.includes(t.titleToken) ||
										!metricsNow ||
										pressed !== 'true'
									) {
										failures.push(
											`${route.path} [active] VulpiLiveStage switch to ${t.id} failed (shell="${shellAttr}", ff="${ffAttr}", title="${titleNow}", pressed="${pressed}")`,
										);
									}
									if (t.formFactor === 'mobile') {
										const qrVisible = await liveStage.locator('[data-vls-qr-badge]').isVisible();
										if (!qrVisible) {
											failures.push(`${route.path} [active] VulpiLiveStage mobile target ${t.id} missing visible QR Dev badge`);
										}
									}
									if (t.id === 'android') {
										await liveStage.locator('[data-vls-ping]').click();
										await activePage.waitForTimeout(80);
										const pingText = (await liveStage.locator('[data-vls-ping-result]').textContent())?.trim() || '';
										if (!pingText.includes('TS → V → TS') || !pingText.includes('APK')) {
											failures.push(`${route.path} [active] VulpiLiveStage Ping V Host on android failed (got "${pingText}")`);
										}
										await activePage.screenshot({
											path: path.join(screenshotDir, 'en-home-hero-android-desktop-light.png'),
										});
									}
								}

								// Keyboard ArrowRight wraps from iOS back to Linux
								await liveStage.locator('[data-vls-target="ios"]').focus();
								await activePage.keyboard.press('ArrowRight');
								await activePage.waitForTimeout(80);
								const shellAfterKey = await device.getAttribute('data-device-shell');
								if (shellAfterKey !== 'linux') {
									failures.push(`${route.path} [active] VulpiLiveStage ArrowRight wrap expected linux, got "${shellAfterKey}"`);
								}

								// Test Ping V Host on desktop Linux
								await liveStage.locator('[data-vls-ping]').click();
								await activePage.waitForTimeout(80);
								const linuxPingText = (await liveStage.locator('[data-vls-ping-result]').textContent())?.trim() || '';
								if (!linuxPingText.includes('TS → V → TS')) {
									failures.push(`${route.path} [active] VulpiLiveStage Ping V Host on linux failed (got "${linuxPingText}")`);
								}
							}

							if (route.path === '/architecture/') {
								const archStage = activePage.locator('[data-arch-diagram]');
								const beforeArchTitle = (await archStage.locator('[data-readout-title]').textContent())?.trim() || '';
								await archStage.locator('[data-arch-layer="runtime"]').click();
								await activePage.waitForTimeout(80);
								const afterArchTitle = (await archStage.locator('[data-readout-title]').textContent())?.trim() || '';
								const afterModules = (await archStage.locator('[data-readout-modules]').textContent())?.trim() || '';
								const runtimePressed = await archStage.locator('[data-arch-layer="runtime"]').getAttribute('aria-pressed');
								if (!afterArchTitle || afterArchTitle === beforeArchTitle || !afterModules.includes('GrantRegistry') || runtimePressed !== 'true') {
									failures.push(
										`${route.path} [active] ArchStackDiagram layer switch failed (before="${beforeArchTitle}", after="${afterArchTitle}", modules="${afterModules}", pressed="${runtimePressed}")`,
									);
								}

								const archAnchor = activePage.locator('main h2[id] a.heading-anchor[data-copy-anchor]').first();
								const archAnchorHref = (await archAnchor.getAttribute('href')) || '';
								if (!archAnchorHref.startsWith('#')) {
									failures.push(`${route.path} [active] missing .heading-anchor[data-copy-anchor] href="#..."`);
								} else {
									await archAnchor.click();
									await activePage.waitForTimeout(100);
									const hashNow = await activePage.evaluate(() => window.location.hash);
									const announcerNow = (await activePage.locator('#vulpi-copy-announcer').textContent())?.trim() || '';
									if (hashNow !== archAnchorHref) {
										failures.push(
											`${route.path} [active] clicking .heading-anchor set hash "${hashNow}", expected "${archAnchorHref}"`,
										);
									}
									if (announcerNow !== 'Link copied!') {
										failures.push(
											`${route.path} [active] #vulpi-copy-announcer expected "Link copied!", got "${announcerNow}"`,
										);
									}
								}
							}

							if (route.path === '/benchmarks/') {
								const benchStage = activePage.locator('[data-bench-compare]');
								const beforeBenchTitle = (await benchStage.locator('[data-readout-title]').textContent())?.trim() || '';
								const beforeBenchVal = (await benchStage.locator('[data-readout-value]').textContent())?.trim() || '';
								await benchStage.locator('[data-bench-metric="binarySize"]').click();
								await benchStage.locator('[data-bench-fw="tauri"]').click();
								await activePage.waitForTimeout(80);
								const afterBenchTitle = (await benchStage.locator('[data-readout-title]').textContent())?.trim() || '';
								const afterBenchVal = (await benchStage.locator('[data-readout-value]').textContent())?.trim() || '';
								const metricPressed = await benchStage.locator('[data-bench-metric="binarySize"]').getAttribute('aria-pressed');
								const fwPressed = await benchStage.locator('[data-bench-fw="tauri"]').getAttribute('aria-pressed');
								if (
									!afterBenchTitle ||
									afterBenchTitle === beforeBenchTitle ||
									!afterBenchTitle.includes('Tauri') ||
									!afterBenchVal ||
									afterBenchVal === beforeBenchVal ||
									metricPressed !== 'true' ||
									fwPressed !== 'true'
								) {
									failures.push(
										`${route.path} [active] BenchInteractiveCompare switch failed (before="${beforeBenchTitle}/${beforeBenchVal}", after="${afterBenchTitle}/${afterBenchVal}")`,
									);
								}
							}
						}

						activePage.off('console', onConsole);
						activePage.off('pageerror', onPageError);
						activePage.off('response', onResponse);

						if (consoleErrors.length) {
							failures.push(`${route.path} [active3d/${vp.name}/${theme}] console: ${consoleErrors.join('; ')}`);
						}
						if (pageErrors.length) {
							failures.push(`${route.path} [active3d/${vp.name}/${theme}] pageerror: ${pageErrors.join('; ')}`);
						}
						if (failedRequests.length) {
							failures.push(`${route.path} [active3d/${vp.name}/${theme}] HTTP>=400: ${failedRequests.join('; ')}`);
						}

						const modesSummary = activeMetrics.stageCanvases.map((c) => `${c.stageName}:${c.renderMode}`).join(', ');
						console.log(
							`Checked active-3D ${route.path} [${vp.name}/${theme}] stages=[${modesSummary}] overflow=${activeMetrics.scrollWidth}/${activeMetrics.innerWidth}`,
						);
					}

					await context.close();
				}
			}
		} finally {
			await activeBrowser.close();
		}
	} finally {
		if (browser) await browser.close();
		server.close();
	}

	if (failures.length > 0) {
		console.error(`\nBrowser verification FAILED (${failures.length} issue(s)):`);
		for (const f of failures) console.error(`  - ${f}`);
		process.exit(1);
	}

	console.log(`\nBrowser + axe-core verification PASSED across ${ROUTES.length} routes x ${VIEWPORTS.length} viewports x ${THEMES.length} themes.`);
}

main();
