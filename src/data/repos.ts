export interface RepoEntry {
	name: string;
	fullName: string;
	url: string;
	roleEn: string;
	roleEs: string;
	stack: string;
	maturityLevel: number;
	highlightsEn: string[];
	highlightsEs: string[];
}

export const REPOS: RepoEntry[] = [
	{
		name: 'vulpi',
		fullName: 'vulpi-apps/vulpi',
		url: 'https://github.com/vulpi-apps/vulpi',
		roleEn: 'Core V desktop framework, webview backends, capability engine, typed IPC, non-reserved plugins, bundler, signed updater, and native vulpi CLI.',
		roleEs: 'Marco central en V, backends WebView, motor de capacidades, IPC tipado, plugins no reservados, empaquetador, actualizador firmado y CLI nativo vulpi.',
		stack: 'V 0.5.3 · C / ObjC / C++17',
		maturityLevel: 6,
		highlightsEn: ['Root v.mod layout (vulpi.*)', 'Linux WebKitGTK, macOS WKWebView, Windows WebView2', 'Canonical source of truth in STATUS.md'],
		highlightsEs: ['Módulo raíz v.mod (vulpi.*)', 'Linux WebKitGTK, macOS WKWebView, Windows WebView2', 'Fuente oficial de madurez en STATUS.md'],
	},
	{
		name: 'js',
		fullName: 'vulpi-apps/js',
		url: 'https://github.com/vulpi-apps/js',
		roleEn: 'TypeScript SDK (@vulpi-apps/sdk, evolving into @vulpi-apps/* workspace packages) with typed invoke, listen, emit, Channel streaming, and plugin clients.',
		roleEs: 'SDK de TypeScript (@vulpi-apps/sdk, evolucionando a paquetes @vulpi-apps/*) con invoke, listen, emit, Channel y clientes tipados.',
		stack: 'TypeScript · Node.js >= 22',
		maturityLevel: 4,
		highlightsEn: ['Typed fs, log, os, storage, i18n, http clients', 'Mock bridge for browser/unit tests', 'Pre-release (unpublished on npm)'],
		highlightsEs: ['Clientes tipados fs, log, os, storage, i18n, http', 'Puente simulado para pruebas', 'Prelanzamiento (pendiente de publicación en npm)'],
	},
	{
		name: 'examples',
		fullName: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples',
		roleEn: 'Testable reference apps including minimal, multi-window, markdown-editor, ipc-echo, plugin-bridge, and notes with real storage persistence.',
		roleEs: 'Aplicaciones de referencia comprobables: minimal, multi-window, markdown-editor, ipc-echo, plugin-bridge y notes con persistencia real.',
		stack: 'V · MockBackend & real vulpi.*',
		maturityLevel: 4,
		highlightsEn: ['Headless CI verified', 'plugin-bridge & notes import real vulpi.* modules', 'Deny-by-default capability assertions'],
		highlightsEs: ['Verificados sin pantalla en CI', 'plugin-bridge y notes importan vulpi.* reales', 'Aserciones de denegación por defecto'],
	},
	{
		name: 'benchmarks',
		fullName: 'vulpi-apps/benchmarks',
		url: 'https://github.com/vulpi-apps/benchmarks',
		roleEn: 'Reproducible stdlib-only measurement harness (bench.py) and in-process IPC dispatch benchmark (ipc-bench) with full raw samples and host metadata.',
		roleEs: 'Banco de pruebas reproducible (bench.py) y medición de despacho IPC en proceso (ipc-bench) con muestras completas y metadatos.',
		stack: 'Python 3 stdlib · V',
		maturityLevel: 4,
		highlightsEn: ['Zero fabricated competitor figures', 'Captures median, p95, stdev, SHA-256, RSS', 'Full methodology documented in README'],
		highlightsEs: ['Cero cifras fabricadas de competidores', 'Registra mediana, p95, desvío, SHA-256, RSS', 'Metodología completa documentada'],
	},
	{
		name: 'conformance',
		fullName: 'vulpi-apps/conformance',
		url: 'https://github.com/vulpi-apps/conformance',
		roleEn: 'Cross-repository standards checker, release/version consistency gate, competitive matrix schema, and @medvednikov 14-capability boundary enforcement.',
		roleEs: 'Verificador de estándares multi-repositorio, consistencia de versiones, matriz competitiva y resguardo de las 14 capacidades reservadas.',
		stack: 'Python 3 · JSON Schema',
		maturityLevel: 5,
		highlightsEn: ['Validates competitive-matrix.json', 'Enforces vlang-science-derived standards', 'Guards reserved capability boundaries'],
		highlightsEs: ['Valida competitive-matrix.json', 'Aplica estándares de ingeniería', 'Protege límites de capacidades reservadas'],
	},
	{
		name: 'website',
		fullName: 'vulpi-apps/website',
		url: 'https://github.com/vulpi-apps/website',
		roleEn: 'Bilingual (EN/ES) Astro 5 documentation portal, WCAG 2.2 AA verified via Playwright, built statically to dist/.',
		roleEs: 'Portal bilingüe (EN/ES) en Astro 5 con verificación WCAG 2.2 AA mediante Playwright, compilado estáticamente hacia dist/.',
		stack: 'Astro 5 · TypeScript · Playwright',
		maturityLevel: 5,
		highlightsEn: ['Complete EN (/) and ES (/es/) parity', 'System / Light / Dark accessible themes', 'Client-side search across all docs'],
		highlightsEs: ['Paridad completa EN (/) y ES (/es/)', 'Temas Sistema / Claro / Oscuro accesibles', 'Búsqueda local en toda la documentación'],
	},
	{
		name: 'vulpi-apps.github.io',
		fullName: 'vulpi-apps/vulpi-apps.github.io',
		url: 'https://github.com/vulpi-apps/vulpi-apps.github.io',
		roleEn: 'Organization root GitHub Pages deployment repository serving https://vulpi-apps.github.io/ via token-free checkout of vulpi-apps/website.',
		roleEs: 'Repositorio raíz de GitHub Pages que publica https://vulpi-apps.github.io/ mediante compilación sin tokens de vulpi-apps/website.',
		stack: 'GitHub Pages · Actions',
		maturityLevel: 5,
		highlightsEn: ['Resolves root org Pages routing', 'Zero-PAT public cross-repo build', 'Scheduled + manual + push deploys'],
		highlightsEs: ['Resuelve el enrutamiento raíz de la org', 'Compilación pública sin PAT', 'Despliegues programados y por push'],
	},
	{
		name: '.github',
		fullName: 'vulpi-apps/.github',
		url: 'https://github.com/vulpi-apps/.github',
		roleEn: 'Organization profile, governance policies, OWNERSHIP_MATRIX.md, ENGINEERING_STANDARDS.md, TAKEOVER_AUDIT.md, Danger rules, and brand assets.',
		roleEs: 'Perfil de organización, gobernanza, OWNERSHIP_MATRIX.md, ENGINEERING_STANDARDS.md, TAKEOVER_AUDIT.md, reglas Danger y activos de marca.',
		stack: 'Governance · Danger · MegaLinter',
		maturityLevel: 5,
		highlightsEn: ['Shared issue & PR templates', 'Codifies @medvednikov non-interference', 'Canonical Veasel-in-fox-costume assets'],
		highlightsEs: ['Plantillas compartidas de issues y PRs', 'Codifica no interferencia con @medvednikov', 'Activos canónicos de Veasel con traje de zorro'],
	},
];

export const EXTERNAL_SCAFFOLDING = [
	{
		org: 'Create-Vlang-App',
		repos: ['create-vlang-app', 'cva-templates'],
		url: 'https://github.com/Create-Vlang-App/cva-templates',
		roleEn: 'Official V-native project scaffolder (`create-vlang-app my-app --template vulpi`). Merged in cva-templates and upgrading from v0.8.0 to the latest Vulpi release + Vite/storage addons.',
		roleEs: 'Generador oficial en V (`create-vlang-app my-app --template vulpi`). Fusionado en cva-templates y actualizándose desde v0.8.0 hacia la última versión y extensiones.',
	},
	{
		org: 'Create-Node-App',
		repos: ['create-awesome-node-app', 'cna-templates'],
		url: 'https://github.com/Create-Node-App/cna-templates',
		roleEn: 'Official JS/TS project scaffolder integrating Vulpi starter & composable `vulpi-desktop` extension targeting @vulpi-apps/cli, @vulpi-apps/api, and Vite frameworks.',
		roleEs: 'Generador oficial JS/TS que integra la plantilla base Vulpi y la extensión componible `vulpi-desktop` usando @vulpi-apps/cli, @vulpi-apps/api y Vite.',
	},
];
