import { SITE_CONFIG, localizedHref, type Locale } from './site';
import { REPOS } from './repos';
import { CORE_PLUGINS, DESKTOP_FEATURES } from './plugins';
import { EXAMPLES, CLI_COMMANDS } from './examples';
import { MATURITY_ROWS } from './maturity';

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

	for (const cli of CLI_COMMANDS) {
		docs.push({
			title: cli.cmd,
			category: 'CLI',
			summary: locale === 'es' ? cli.descEs : cli.descEn,
			url: localizedHref(locale, 'docs/') + '#cli-reference',
			keywords: `${cli.cmd} cli command doctor inspect bundle completion`,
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

	for (const repo of REPOS) {
		docs.push({
			title: repo.fullName,
			category: locale === 'es' ? 'Repositorio' : 'Repository',
			summary: locale === 'es' ? repo.roleEs : repo.roleEn,
			url: localizedHref(locale, 'ecosystem/') + `#repo-${repo.name.replace(/\./g, '-')}`,
			keywords: `${repo.name} ${repo.fullName} ${repo.stack}`,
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
