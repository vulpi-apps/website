import releases from './releases.json';

export type Locale = 'en' | 'es';

const latestTag = releases.latest;
const latestVersion = releases.latestVersion || latestTag.replace(/^v/, '');
const npmVersion = releases.npmVersion || latestVersion;

export const RELEASE_HISTORY = releases.releases;

export const SITE_CONFIG = {
	name: 'Vulpi',
	wordmark: 'VULPI',
	canonicalOrigin: 'https://vulpi-apps.github.io',
	repoOrgUrl: 'https://github.com/vulpi-apps',
	coreRepoUrl: 'https://github.com/vulpi-apps/vulpi',
	ossProgramFormUrl: 'https://github.com/vulpi-apps/vulpi/issues/new?template=oss-migration-program.yml',
	jsRepoUrl: 'https://github.com/vulpi-apps/js',
	statusUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/STATUS.md',
	contributingUrl: 'https://github.com/vulpi-apps/.github/blob/main/CONTRIBUTING.md',
	securityUrl: 'https://github.com/vulpi-apps/.github/blob/main/SECURITY.md',
	securityPostureUrl: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/SECURITY_POSTURE.md',
	openssfScorecardBadgeUrl: 'https://api.securityscorecards.dev/projects/github.com/vulpi-apps/vulpi/badge',
	openssfScorecardViewerUrl: 'https://securityscorecards.dev/viewer/?uri=github.com/vulpi-apps/vulpi',
	openssfBestPracticesBadgeUrl: 'https://www.bestpractices.dev/projects/18268/badge',
	openssfBestPracticesProjectUrl: 'https://www.bestpractices.dev/projects/18268',
	latestTag,
	latestVersion,
	latestReleaseUrl: releases.latestUrl,
	latestReleaseDate: releases.latestDate || releases.releases[0]?.date || '',
	npmVersion,
	jsLatestTag: releases.jsLatestTag || latestTag,
	releaseStatus: releases.status,
	oldestTrackedTag: releases.releases[releases.releases.length - 1]?.tag || 'v0.8.0',
	brandingNote: {
		thirdPartyDomain: 'vulpi.dev',
	},
	navItems: [
		{ slug: 'getting-started/', labelEn: 'Start', labelEs: 'Inicio rápido' },
		{ slug: 'docs/', labelEn: 'Docs', labelEs: 'Docs' },
		{ slug: 'plugins/', labelEn: 'Plugins', labelEs: 'Plugins' },
		{ slug: 'benchmarks/', labelEn: 'Benchmarks', labelEs: 'Benchmarks' },
		{ slug: 'blog/', labelEn: 'Blog', labelEs: 'Blog' },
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
		{ slug: 'docs/', titleEn: 'Documentation Hub', titleEs: 'Centro de Documentación' },
		{ slug: 'docs/security/', titleEn: 'Security Model & Audit Posture', titleEs: 'Modelo de Seguridad y Auditoría' },
		{ slug: 'docs/ipc/', titleEn: 'Typed IPC & BinaryStore', titleEs: 'IPC Tipado y BinaryStore' },
		{ slug: 'docs/cli/', titleEn: 'CLI Reference', titleEs: 'Referencia CLI' },
		{ slug: 'docs/mobile/', titleEn: 'Mobile (Android & iOS) + QR Dev', titleEs: 'Móvil (Android e iOS) y Dev QR' },
		{ slug: 'blog/', titleEn: 'Engineering Blog', titleEs: 'Blog de Ingeniería' },
		{ slug: 'blog/migrating-dez-from-tauri-to-vulpi/', titleEn: 'Migrating Dez from Tauri v2 to Vulpi', titleEs: 'Migrando Dez de Tauri v2 a Vulpi' },
		{ slug: 'schemas/', titleEn: 'JSON Schemas & IDE Setup', titleEs: 'Esquemas JSON e IDE' },
		{ slug: 'examples/', titleEn: 'Showcase & Reference Apps', titleEs: 'Casos y apps de referencia' },
		{ slug: 'plugins/', titleEn: 'Plugins & Capabilities', titleEs: 'Plugins y capacidades' },
		{ slug: 'templates/', titleEn: 'Templates (CVA & CNA)', titleEs: 'Plantillas (CVA y CNA)' },
		{ slug: 'benchmarks/', titleEn: 'Benchmarks', titleEs: 'Benchmarks' },
		{ slug: 'migrate/', titleEn: 'Migration Guides', titleEs: 'Guías de migración' },
		{ slug: 'oss-program/', titleEn: 'OSS Migration Program', titleEs: 'Programa de Migración OSS' },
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
