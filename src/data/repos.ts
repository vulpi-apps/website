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
		roleEn: 'Core V desktop framework, OS webview backends, capability engine, typed IPC, plugins, bundler, signed updater, and native vulpi CLI.',
		roleEs: 'Marco central en V, backends WebView, motor de capacidades, IPC tipado, plugins, empaquetador, actualizador firmado y CLI nativo vulpi.',
		stack: 'V 0.5.3 · C / ObjC / C++17',
		maturityLevel: 6,
		highlightsEn: ['Root v.mod layout (vulpi.*)', 'Linux WebKitGTK, macOS WKWebView, Windows WebView2', 'Verified status tracking in STATUS.md'],
		highlightsEs: ['Módulo raíz v.mod (vulpi.*)', 'Linux WebKitGTK, macOS WKWebView, Windows WebView2', 'Seguimiento verificado en STATUS.md'],
	},
	{
		name: 'js',
		fullName: 'vulpi-apps/js',
		url: 'https://github.com/vulpi-apps/js',
		roleEn: 'TypeScript & npm workspace (@vulpi-apps/cli, @vulpi-apps/api, @vulpi-apps/vite-plugin, @vulpi-apps/test, plugin-sdk, automation, and official plugins).',
		roleEs: 'Espacio de trabajo TypeScript y npm (@vulpi-apps/cli, @vulpi-apps/api, @vulpi-apps/vite-plugin, @vulpi-apps/test, plugin-sdk y plugins oficiales).',
		stack: 'TypeScript · Node.js >= 22',
		maturityLevel: 4,
		highlightsEn: ['Zero-postinstall @vulpi-apps/cli launcher', 'Typed invoke, binary IPC, and streaming Channel', 'Mock bridge & WebDriver automation'],
		highlightsEs: ['Lanzador @vulpi-apps/cli sin scripts postinstall', 'invoke tipado, IPC binario y Channel con streaming', 'Puente simulado y automatización WebDriver'],
	},
	{
		name: 'examples',
		fullName: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples',
		roleEn: 'Testable reference apps including minimal, multi-window, markdown-editor, ipc-echo, plugin-bridge, and notes with persistent storage.',
		roleEs: 'Aplicaciones de referencia comprobables: minimal, multi-window, markdown-editor, ipc-echo, plugin-bridge y notes con persistencia.',
		stack: 'V · MockBackend & vulpi.*',
		maturityLevel: 4,
		highlightsEn: ['Headless CI verified', 'plugin-bridge & notes drive real vulpi.* modules', 'Deny-by-default capability assertions'],
		highlightsEs: ['Verificados sin pantalla en CI', 'plugin-bridge y notes usan módulos vulpi.* reales', 'Aserciones de denegación por defecto'],
	},
	{
		name: 'benchmarks',
		fullName: 'vulpi-apps/benchmarks',
		url: 'https://github.com/vulpi-apps/benchmarks',
		roleEn: 'Reproducible measurement harness (bench.py) and in-process IPC dispatch benchmark (ipc-bench) with full raw samples and host metadata.',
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
		roleEn: 'Automated cross-repository quality checks, release/version consistency gate, and schema-validated feature comparison data.',
		roleEs: 'Verificaciones automáticas de calidad entre repositorios, consistencia de versiones y matriz comparativa validada por esquema.',
		stack: 'Python 3 · JSON Schema',
		maturityLevel: 5,
		highlightsEn: ['Validates competitive-matrix.json', 'Enforces engineering & doc standards', 'Guards release version alignment'],
		highlightsEs: ['Valida competitive-matrix.json', 'Aplica estándares de ingeniería y docs', 'Verifica alineación de versiones'],
	},
	{
		name: 'website',
		fullName: 'vulpi-apps/website',
		url: 'https://github.com/vulpi-apps/website',
		roleEn: 'Bilingual (EN/ES) Astro 5 product site and documentation portal, WCAG 2.2 AA verified in headless Chromium.',
		roleEs: 'Sitio del producto y portal de documentación bilingüe (EN/ES) en Astro 5, verificado WCAG 2.2 AA en Chromium.',
		stack: 'Astro 5 · TypeScript · Playwright',
		maturityLevel: 5,
		highlightsEn: ['Complete EN (/) and ES (/es/) parity', 'System / Light / Dark accessible themes', 'Client-side search across docs & APIs'],
		highlightsEs: ['Paridad completa EN (/) y ES (/es/)', 'Temas Sistema / Claro / Oscuro accesibles', 'Búsqueda local en docs y APIs'],
	},
];

export const EXTERNAL_SCAFFOLDING = [
	{
		org: 'Create-Vlang-App',
		repos: ['create-vlang-app', 'cva-templates'],
		url: 'https://github.com/Create-Vlang-App/cva-templates',
		roleEn: 'Official V-native project scaffolder (`create-vlang-app my-app --template vulpi`) generating ready-to-test Vulpi desktop applications.',
		roleEs: 'Generador oficial en V (`create-vlang-app my-app --template vulpi`) que crea aplicaciones de escritorio Vulpi listas para probar.',
	},
	{
		org: 'Create-Node-App',
		repos: ['create-awesome-node-app', 'cna-templates'],
		url: 'https://github.com/Create-Node-App/cna-templates',
		roleEn: 'Official JS/TS project scaffolder offering `vulpi-vite-starter` and composable `vulpi-desktop` addons for React, Vue, Svelte, Solid, Preact, and Astro.',
		roleEs: 'Generador oficial JS/TS con `vulpi-vite-starter` y la extensión `vulpi-desktop` para React, Vue, Svelte, Solid, Preact y Astro.',
	},
];
