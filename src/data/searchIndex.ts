import { SITE_CONFIG, localizedHref, type Locale } from './site';
import { REPOS } from './repos';
import { CORE_PLUGINS, DESKTOP_FEATURES } from './plugins';
import { EXAMPLES, CLI_COMMANDS, PRODUCTION_SHOWCASE } from './examples';
import { MATURITY_ROWS } from './maturity';
import { buildDocsSearchIndex } from './docsNav';

export interface SearchDocument {
	title: string;
	category: string;
	summary: string;
	url: string;
	keywords: string;
}

export function buildSearchIndex(locale: Locale): SearchDocument[] {
	const docs: SearchDocument[] = [];

	for (const route of SITE_CONFIG.allRoutes) {
		if (route.slug === 'search/') continue;
		docs.push({
			title: locale === 'es' ? route.titleEs : route.titleEn,
			category: locale === 'es' ? 'Página' : 'Page',
			summary:
				locale === 'es'
					? `Sección principal: ${route.titleEs}`
					: `Documentation section: ${route.titleEn}`,
			url: localizedHref(locale, route.slug),
			keywords: `${route.titleEn} ${route.titleEs} ${route.slug}`,
		});
	}

	const schemaDocs = [
		{
			title: 'vulpi.config.schema.json',
			summaryEn: 'Draft 2020-12 JSON Schema for vulpi.config.json (build, window, webview, capabilities, plugins, bundler, updater).',
			summaryEs: 'Esquema JSON Draft 2020-12 para vulpi.config.json (compilación, ventana, webview, capacidades, plugins, empaquetado, actualizador).',
		},
		{
			title: 'capabilities.schema.json',
			summaryEn: 'Draft 2020-12 JSON Schema for vulpi.capabilities.json and capabilities/*.json deny-by-default permissions.',
			summaryEs: 'Esquema JSON Draft 2020-12 para vulpi.capabilities.json y permisos denegados por defecto en capabilities/*.json.',
		},
		{
			title: 'updater.schema.json',
			summaryEn: 'Draft 2020-12 JSON Schema for Ed25519 signed update manifests (latest.json).',
			summaryEs: 'Esquema JSON Draft 2020-12 para manifiestos de actualización firmados con Ed25519 (latest.json).',
		},
		{
			title: 'resource-manifest.schema.json',
			summaryEn: 'Draft 2020-12 JSON Schema for SHA-256 and byte-size bundle resource/sidecar manifests.',
			summaryEs: 'Esquema JSON Draft 2020-12 para manifiestos de integridad SHA-256 y tamaño de recursos/sidecars.',
		},
	];
	for (const s of schemaDocs) {
		docs.push({
			title: s.title,
			category: 'JSON Schema',
			summary: locale === 'es' ? s.summaryEs : s.summaryEn,
			url: localizedHref(locale, 'schemas/'),
			keywords: `${s.title} json schema vscode zed jetbrains neovim vulpi check migrate`,
		});
	}

	for (const docItem of buildDocsSearchIndex(locale)) {
		docs.push({
			title: docItem.title,
			category: docItem.category,
			summary: docItem.summary,
			url: docItem.url,
			keywords: docItem.keywords,
		});
	}

	for (const cli of CLI_COMMANDS) {
		docs.push({
			title: cli.cmd,
			category: 'CLI',
			summary: locale === 'es' ? cli.descEs : cli.descEn,
			url: localizedHref(locale, 'docs/cli/') + '#subcommands',
			keywords: `${cli.cmd} cli command doctor inspect bundle package schema check migrate`,
		});
	}

	for (const plugin of CORE_PLUGINS) {
		docs.push({
			title: plugin.vModule,
			category: locale === 'es' ? 'Plugin oficial' : 'Official Plugin',
			summary: locale === 'es' ? plugin.descEs : plugin.descEn,
			url: localizedHref(locale, 'plugins/') + `#plugin-${plugin.id}`,
			keywords: `${plugin.id} ${plugin.vModule} ${plugin.jsExport} ${plugin.commands.join(' ')}`,
		});
	}

	for (const feat of DESKTOP_FEATURES) {
		docs.push({
			title: locale === 'es' ? feat.nameEs : feat.nameEn,
			category: locale === 'es' ? 'Capacidad de escritorio' : 'Desktop Feature',
			summary: locale === 'es' ? feat.descEs : feat.descEn,
			url: localizedHref(locale, 'plugins/') + `#feature-${feat.id}`,
			keywords: `${feat.id} ${feat.nameEn} ${feat.nameEs} ${feat.surface} desktop native`,
		});
	}

	for (const app of PRODUCTION_SHOWCASE) {
		docs.push({
			title: app.name,
			category: locale === 'es' ? 'Caso real' : 'Production App',
			summary: locale === 'es' ? app.summaryEs : app.summaryEn,
			url: localizedHref(locale, 'examples/') + `#showcase-${app.id}`,
			keywords: `${app.name} ${app.org} veasel studio desktop electron migration`,
		});
	}

	for (const ex of EXAMPLES) {
		docs.push({
			title: `examples/${ex.slug}`,
			category: locale === 'es' ? 'Ejemplo' : 'Example',
			summary: locale === 'es' ? ex.descEs : ex.descEn,
			url: localizedHref(locale, 'examples/') + `#example-${ex.slug}`,
			keywords: `${ex.slug} ${ex.repo} ${ex.testCmd}`,
		});
	}

	for (const repo of REPOS) {
		docs.push({
			title: repo.fullName,
			category: locale === 'es' ? 'Repositorio' : 'Repository',
			summary: locale === 'es' ? repo.roleEs : repo.roleEn,
			url: localizedHref(locale, 'ecosystem/') + `#repo-${repo.name.replace(/\./g, '-')}`,
			keywords: `${repo.name} ${repo.fullName} ${repo.stack}`,
		});
	}

	for (const row of MATURITY_ROWS) {
		docs.push({
			title: locale === 'es' ? row.areaEs : row.areaEn,
			category: locale === 'es' ? `Madurez nivel ${row.level}` : `Maturity level ${row.level}`,
			summary: locale === 'es' ? row.evidenceEs : row.evidenceEn,
			url: localizedHref(locale, 'platforms/') + '#maturity-matrix',
			keywords: `${row.areaEn} ${row.areaEs} status maturity level ${row.level}`,
		});
	}

	return docs;
}
