export type Locale = 'en' | 'es';

export const SITE_CONFIG = {
	name: 'Vulpi',
	wordmark: 'VULPI',
	canonicalOrigin: 'https://vulpi-apps.github.io',
	repoOrgUrl: 'https://github.com/vulpi-apps',
	coreRepoUrl: 'https://github.com/vulpi-apps/vulpi',
	statusUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/STATUS.md',
	blockersUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/BLOCKERS.md',
	latestTag: 'v0.13.0',
	latestReleaseUrl: 'https://github.com/vulpi-apps/vulpi/releases/tag/v0.13.0',
	brandingNotice: {
		showBanner: true,
		thirdPartyDomain: 'vulpi.dev',
		adrRef: 'ADR-0005',
		adrUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0005-branding-gate.md',
	},
	navItems: [
		{ slug: '', labelEn: 'Home', labelEs: 'Inicio' },
		{ slug: 'getting-started/', labelEn: 'Start', labelEs: 'Inicio rápido' },
		{ slug: 'platforms/', labelEn: 'Platforms', labelEs: 'Plataformas' },
		{ slug: 'architecture/', labelEn: 'Architecture', labelEs: 'Arquitectura' },
		{ slug: 'plugins/', labelEn: 'Plugins', labelEs: 'Plugins' },
		{ slug: 'benchmarks/', labelEn: 'Benchmarks', labelEs: 'Benchmarks' },
		{ slug: 'docs/', labelEn: 'Docs', labelEs: 'Docs' },
		{ slug: 'search/', labelEn: 'Search', labelEs: 'Buscar' },
	],
	allRoutes: [
		{ slug: '', titleEn: 'Home', titleEs: 'Inicio' },
		{ slug: 'getting-started/', titleEn: 'Getting Started', titleEs: 'Primeros pasos' },
		{ slug: 'installation/', titleEn: 'Installation', titleEs: 'Instalación' },
		{ slug: 'platforms/', titleEn: 'Platform Support', titleEs: 'Soporte de plataformas' },
		{ slug: 'architecture/', titleEn: 'Architecture & Security', titleEs: 'Arquitectura y seguridad' },
		{ slug: 'ecosystem/', titleEn: 'Ecosystem & Repos', titleEs: 'Ecosistema y repositorios' },
		{ slug: 'docs/', titleEn: 'Documentation & Tutorials', titleEs: 'Documentación y tutoriales' },
		{ slug: 'examples/', titleEn: 'Examples', titleEs: 'Ejemplos' },
		{ slug: 'plugins/', titleEn: 'Plugin Catalog', titleEs: 'Catálogo de plugins' },
		{ slug: 'templates/', titleEn: 'Templates (CVA & CNA)', titleEs: 'Plantillas (CVA y CNA)' },
		{ slug: 'benchmarks/', titleEn: 'Benchmarks', titleEs: 'Benchmarks' },
		{ slug: 'migrate/', titleEn: 'Migration Guides', titleEs: 'Guías de migración' },
		{ slug: 'releases/', titleEn: 'Release Notes', titleEs: 'Notas de lanzamiento' },
		{ slug: 'roadmap/', titleEn: 'Roadmap', titleEs: 'Hoja de ruta' },
		{ slug: 'community/', titleEn: 'Community & Governance', titleEs: 'Comunidad y gobernanza' },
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
