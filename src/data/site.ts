export type Locale = 'en' | 'es';

export const SITE_CONFIG = {
	name: 'Vulpi',
	wordmark: 'VULPI',
	canonicalOrigin: 'https://vulpi-apps.github.io',
	repoOrgUrl: 'https://github.com/vulpi-apps',
	coreRepoUrl: 'https://github.com/vulpi-apps/vulpi',
	jsRepoUrl: 'https://github.com/vulpi-apps/js',
	statusUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/STATUS.md',
	contributingUrl: 'https://github.com/vulpi-apps/.github/blob/main/CONTRIBUTING.md',
	securityUrl: 'https://github.com/vulpi-apps/.github/blob/main/SECURITY.md',
	latestTag: 'v0.15.0',
	latestReleaseUrl: 'https://github.com/vulpi-apps/vulpi/releases/tag/v0.15.0',
	brandingNote: {
		thirdPartyDomain: 'vulpi.dev',
		adrRef: 'ADR-0005',
		adrUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0005-branding-gate.md',
	},
	navItems: [
		{ slug: 'getting-started/', labelEn: 'Start', labelEs: 'Inicio rápido' },
		{ slug: 'docs/', labelEn: 'Docs', labelEs: 'Docs' },
		{ slug: 'plugins/', labelEn: 'Plugins', labelEs: 'Plugins' },
		{ slug: 'benchmarks/', labelEn: 'Benchmarks', labelEs: 'Benchmarks' },
		{ slug: 'examples/', labelEn: 'Showcase', labelEs: 'Casos' },
		{ slug: 'migrate/', labelEn: 'Migrate', labelEs: 'Migrar' },
	],
	allRoutes: [
		{ slug: '', titleEn: 'Home', titleEs: 'Inicio' },
		{ slug: 'getting-started/', titleEn: 'Getting Started', titleEs: 'Primeros pasos' },
		{ slug: 'installation/', titleEn: 'Installation', titleEs: 'Instalación' },
		{ slug: 'platforms/', titleEn: 'Platform Support', titleEs: 'Soporte de plataformas' },
		{ slug: 'architecture/', titleEn: 'Architecture & Security', titleEs: 'Arquitectura y seguridad' },
		{ slug: 'ecosystem/', titleEn: 'Ecosystem & Repos', titleEs: 'Ecosistema y repositorios' },
		{ slug: 'docs/', titleEn: 'Documentation & CLI', titleEs: 'Documentación y CLI' },
		{ slug: 'schemas/', titleEn: 'JSON Schemas & IDE Setup', titleEs: 'Esquemas JSON e IDE' },
		{ slug: 'examples/', titleEn: 'Showcase & Reference Apps', titleEs: 'Casos y apps de referencia' },
		{ slug: 'plugins/', titleEn: 'Plugins & Capabilities', titleEs: 'Plugins y capacidades' },
		{ slug: 'templates/', titleEn: 'Templates (CVA & CNA)', titleEs: 'Plantillas (CVA y CNA)' },
		{ slug: 'benchmarks/', titleEn: 'Benchmarks', titleEs: 'Benchmarks' },
		{ slug: 'migrate/', titleEn: 'Migration Guides', titleEs: 'Guías de migración' },
		{ slug: 'releases/', titleEn: 'Release Notes', titleEs: 'Notas de lanzamiento' },
		{ slug: 'roadmap/', titleEn: 'Roadmap', titleEs: 'Hoja de ruta' },
		{ slug: 'community/', titleEn: 'Community & Support', titleEs: 'Comunidad y soporte' },
		{ slug: 'search/', titleEn: 'Search', titleEs: 'Búsqueda' },
	],
} as const;

export function localizedHref(locale: Locale, slug: string): string {
	const clean = slug.replace(/^\/+/, '');
	if (locale === 'es') {
		return clean ? `/es/${clean}` : '/es/';
	}
	return clean ? `/${clean}` : '/';
}
