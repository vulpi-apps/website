import { SITE_CONFIG } from './site';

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
		roleEn: 'Core V desktop and mobile framework: OS webview backends (Linux, macOS, Windows, Android, iOS), capability engine, typed IPC, plugins, bundler, QR dev server, signed updater, JSON Schemas, and native CLI',
		roleEs: 'Marco central en V para escritorio y móvil: backends WebView nativos (Linux, macOS, Windows, Android, iOS), motor de capacidades, IPC tipado, plugins, empaquetador, servidor dev QR, actualizador firmado, esquemas JSON y CLI nativo',
		stack: 'V 0.5.3 (d339825c96) · C / ObjC / C++17 / JNI',
		maturityLevel: 6,
		highlightsEn: ['Root v.mod layout (vulpi.*)', 'Linux WebKitGTK, macOS WKWebView, Windows WebView2, Android WebView, and iOS WKWebView', 'V 0.5.3 stdlib hardening (json2, vlib/simd, x.secret, x.verify 96/96 proofs, quick, szip.untrusted_limits())'],
		highlightsEs: ['Módulo raíz v.mod (vulpi.*)', 'Linux WebKitGTK, macOS WKWebView, Windows WebView2, Android WebView e iOS WKWebView', 'Endurecimiento stdlib V 0.5.3 (json2, vlib/simd, x.secret, pruebas x.verify 96/96, quick y szip.untrusted_limits())'],
	},
	{
		name: 'js',
		fullName: 'vulpi-apps/js',
		url: 'https://github.com/vulpi-apps/js',
		roleEn: 'TypeScript and npm workspace (@vulpi-apps/cli, @vulpi-apps/api, @vulpi-apps/vite-plugin, @vulpi-apps/test, @vulpi-apps/plugin-terminal, plugin-sdk, automation, and official plugins)',
		roleEs: 'Espacio de trabajo TypeScript y npm (@vulpi-apps/cli, @vulpi-apps/api, @vulpi-apps/vite-plugin, @vulpi-apps/test, @vulpi-apps/plugin-terminal, plugin-sdk y plugins oficiales)',
		stack: 'TypeScript · Node.js >= 22',
		maturityLevel: 4,
		highlightsEn: ['Zero-postinstall @vulpi-apps/cli launcher', 'Typed invoke, binary IPC, and streaming Channel', 'Mock bridge and WebDriver automation'],
		highlightsEs: ['Lanzador @vulpi-apps/cli sin scripts postinstall', 'invoke tipado, IPC binario y Channel con streaming', 'Puente simulado y automatización WebDriver'],
	},
	{
		name: 'examples',
		fullName: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples',
		roleEn: 'Desktop and mobile reference apps: multimedia-studio, ai-app-playground, streaming-workbench, desktop-notes-studio, mobile-probe, notes, and minimal',
		roleEs: 'Aplicaciones de referencia para escritorio y móvil: multimedia-studio, ai-app-playground, streaming-workbench, desktop-notes-studio, mobile-probe, notes y minimal',
		stack: 'V · WebviewBackend & MockBackend',
		maturityLevel: 5,
		highlightsEn: ['Headless CI and Xvfb smoke checks', 'asset://, SchemeGate, SSE, and BinaryStore demos', 'Deny-by-default capability assertions'],
		highlightsEs: ['Verificados en CI sin pantalla y Xvfb', 'Demos reales de asset://, SchemeGate, SSE y BinaryStore', 'Aserciones de denegación por defecto'],
	},
	{
		name: 'benchmarks',
		fullName: 'vulpi-apps/benchmarks',
		url: 'https://github.com/vulpi-apps/benchmarks',
		roleEn: 'Reproducible measurement suite capturing binary size, WebKitGTK process-tree PSS, E2E RTT, BinaryStore throughput, and 1 GiB Range streaming',
		roleEs: 'Suite de medición reproducible que registra tamaño de binarios, PSS de WebKitGTK, RTT E2E, rendimiento de BinaryStore y streaming Range de 1 GiB',
		stack: 'Python 3 stdlib · V',
		maturityLevel: 5,
		highlightsEn: ['Zero invented competitor figures', 'Real /proc/<pid>/smaps_rollup PSS and E2E RTT', 'Raw samples and SHA-256 metadata in latest.json'],
		highlightsEs: ['Cero cifras inventadas de competidores', 'PSS real con smaps_rollup y RTT E2E en vivo', 'Muestras completas y SHA-256 en latest.json'],
	},
	{
		name: 'action',
		fullName: 'vulpi-apps/action',
		url: 'https://github.com/vulpi-apps/action',
		roleEn: 'GitHub Action (vulpi-apps/action@v1) to check, build, bundle, generate SHA256SUMS, and sign Ed25519 updater manifests in CI',
		roleEs: 'GitHub Action oficial (vulpi-apps/action@v1) para validar, compilar, empaquetar, generar SHA256SUMS y firmar manifiestos Ed25519 en CI',
		stack: 'GitHub Actions · Node.js',
		maturityLevel: 5,
		highlightsEn: ['Supports Linux, macOS, and Windows runners', 'Outputs SHA256SUMS and updater-manifest.json', 'Schema validation via vulpi check'],
		highlightsEs: ['Compatible con Linux, macOS y Windows', 'Genera SHA256SUMS y updater-manifest.json', 'Validación de esquemas con vulpi check'],
	},
	{
		name: 'homebrew-tap',
		fullName: 'vulpi-apps/homebrew-tap',
		url: 'https://github.com/vulpi-apps/homebrew-tap',
		roleEn: 'Homebrew tap (`brew tap vulpi-apps/tap && brew install vulpi`) shipping prebuilt CLI bottles for macOS and Linux',
		roleEs: 'Tap oficial de Homebrew (`brew tap vulpi-apps/tap && brew install vulpi`) con binarios precompilados para macOS y Linux',
		stack: 'Homebrew Formula',
		maturityLevel: 5,
		highlightsEn: ['macOS arm64/x86_64 and Linux x86_64/arm64', `Synced to ${SITE_CONFIG.latestTag} SHA-256 digests`, 'Automated release formula updates'],
		highlightsEs: ['macOS arm64/x86_64 y Linux x86_64/arm64', `Sincronizado con sumas SHA-256 de ${SITE_CONFIG.latestTag}`, 'Actualización automatizada en lanzamientos'],
	},
	{
		name: 'aur-package',
		fullName: 'vulpi-apps/aur-package',
		url: 'https://github.com/vulpi-apps/aur-package',
		roleEn: 'Arch Linux AUR packages for `vulpi` (source build) and `vulpi-bin` (prebuilt tarball) on aur.archlinux.org',
		roleEs: 'Paquetes Arch Linux AUR para `vulpi` (compilación desde fuente) y `vulpi-bin` (binario precompilado) en aur.archlinux.org',
		stack: 'PKGBUILD · .SRCINFO',
		maturityLevel: 5,
		highlightsEn: ['Live on aur.archlinux.org (yay -S vulpi-bin)', 'Supports x86_64 and aarch64', 'Container-verified PKGBUILDs'],
		highlightsEs: ['Activo en aur.archlinux.org (yay -S vulpi-bin)', 'Soporte para x86_64 y aarch64', 'PKGBUILDs verificados en contenedor'],
	},
	{
		name: 'website',
		fullName: 'vulpi-apps/website',
		url: 'https://github.com/vulpi-apps/website',
		roleEn: 'Bilingual (EN/ES) Astro 5 portal, documentation hub, and Draft 2020-12 JSON Schema host, WCAG 2.2 AA verified',
		roleEs: 'Sitio del producto, portal de documentación bilingüe (EN/ES) y servidor de esquemas JSON Draft 2020-12 en Astro 5, verificado WCAG 2.2 AA',
		stack: 'Astro 5 · TypeScript · Playwright',
		maturityLevel: 5,
		highlightsEn: ['Full EN (/) and ES (/es/) parity', 'Hosts /schemas/v1/*.schema.json', 'System / Light / Dark accessible themes'],
		highlightsEs: ['Paridad completa EN (/) y ES (/es/)', 'Aloja /schemas/v1/*.schema.json', 'Temas Sistema / Claro / Oscuro accesibles'],
	},
];

export const EXTERNAL_SCAFFOLDING = [
	{
		org: 'Create-Vlang-App',
		repos: ['create-vlang-app@0.2.4', 'cva-templates'],
		url: 'https://github.com/Create-Vlang-App/cva-templates',
		roleEn: 'V-native scaffolder (`create-vlang-app my-app --template vulpi`) generating ready-to-test Vulpi desktop apps',
		roleEs: 'Generador oficial en V (`create-vlang-app my-app --template vulpi`) que crea aplicaciones de escritorio Vulpi listas para probar',
	},
	{
		org: 'Create-Node-App',
		repos: ['create-awesome-node-app', 'cna-templates'],
		url: 'https://github.com/Create-Node-App/cna-templates',
		roleEn: 'JS/TS scaffolder offering `vulpi-vite-starter` and composable `vulpi-desktop` addons for React, Vue, Svelte, Solid, Preact, and Astro',
		roleEs: 'Generador oficial JS/TS con `vulpi-vite-starter` y la extensión `vulpi-desktop` para React, Vue, Svelte, Solid, Preact y Astro',
	},
];
