import { localizedHref, type Locale } from './site';
import type { DocGroup, DocPageSpec } from './docsTypes';
import { OVERVIEW_DOC, INSTALLATION_DOC, CLI_DOC } from './docs/startPages';
import { ARCHITECTURE_DOC, IPC_DOC, PLUGINS_DOC } from './docs/runtimePages';
import { SECURITY_DOC, SCHEMAS_DOC, JS_SDK_DOC } from './docs/securityPages';
import { BUNDLING_DOC, MOBILE_DOC, TESTING_DOC, MIGRATION_DOC } from './docs/deliveryPages';

export const DOC_GROUPS: DocGroup[] = [
	{ id: 'start', labelEn: 'Start Here', labelEs: 'Comenzar' },
	{ id: 'runtime', labelEn: 'Core Runtime & APIs', labelEs: 'Runtime y APIs' },
	{ id: 'security', labelEn: 'Security, Config & SDK', labelEs: 'Seguridad, Config y SDK' },
	{ id: 'delivery', labelEn: 'Delivery, Testing & Migration', labelEs: 'Entrega, Pruebas y Migración' },
];

export const ALL_DOC_PAGES: DocPageSpec[] = [
	OVERVIEW_DOC,
	INSTALLATION_DOC,
	CLI_DOC,
	ARCHITECTURE_DOC,
	IPC_DOC,
	PLUGINS_DOC,
	SECURITY_DOC,
	SCHEMAS_DOC,
	JS_SDK_DOC,
	BUNDLING_DOC,
	MOBILE_DOC,
	TESTING_DOC,
	MIGRATION_DOC,
];

export const DOC_SUBPAGES: DocPageSpec[] = ALL_DOC_PAGES.filter((p) => p.slug !== '');

export function docPageRouteSlug(slug: string): string {
	return slug ? `docs/${slug}/` : 'docs/';
}

export function docPageHref(locale: Locale, slug: string): string {
	return localizedHref(locale, docPageRouteSlug(slug));
}

export function getDocPageBySlug(slug: string): DocPageSpec {
	const found = ALL_DOC_PAGES.find((p) => p.slug === slug);
	if (!found) {
		throw new Error(`Unknown docs slug: "${slug}"`);
	}
	return found;
}

export function getPrevNextDoc(slug: string): { prev: DocPageSpec | null; next: DocPageSpec | null } {
	const idx = ALL_DOC_PAGES.findIndex((p) => p.slug === slug);
	if (idx === -1) return { prev: null, next: null };
	return {
		prev: idx > 0 ? ALL_DOC_PAGES[idx - 1] : null,
		next: idx < ALL_DOC_PAGES.length - 1 ? ALL_DOC_PAGES[idx + 1] : null,
	};
}

export interface DocsSearchEntry {
	title: string;
	section: string;
	category: string;
	summary: string;
	url: string;
	keywords: string;
}

export function buildDocsSearchIndex(locale: Locale): DocsSearchEntry[] {
	const isEs = locale === 'es';
	const entries: DocsSearchEntry[] = [];

	for (const page of ALL_DOC_PAGES) {
		const group = DOC_GROUPS.find((g) => g.id === page.groupId);
		const groupLabel = group ? (isEs ? group.labelEs : group.labelEn) : 'Docs';
		const pageUrl = docPageHref(locale, page.slug);
		const pageTitle = isEs ? page.shortTitleEs : page.shortTitleEn;

		entries.push({
			title: isEs ? page.titleEs : page.titleEn,
			section: groupLabel,
			category: isEs ? 'Guía' : 'Guide',
			summary: isEs ? page.descriptionEs : page.descriptionEn,
			url: pageUrl,
			keywords: `${page.titleEn} ${page.titleEs} ${page.keywords}`,
		});

		for (const sec of page.sections) {
			const secHeading = isEs ? sec.headingEs : sec.headingEn;
			const firstP = sec.blocks.find((b) => b.type === 'p');
			const snippet =
				firstP && firstP.type === 'p'
					? (isEs ? firstP.es : firstP.en).slice(0, 140)
					: isEs
						? `${pageTitle} — ${secHeading}`
						: `${pageTitle} — ${secHeading}`;

			entries.push({
				title: secHeading,
				section: pageTitle,
				category: isEs ? 'Sección' : 'Section',
				summary: snippet,
				url: `${pageUrl}#${sec.id}`,
				keywords: `${sec.headingEn} ${sec.headingEs} ${sec.id} ${page.keywords}`,
			});
		}
	}

	return entries;
}
