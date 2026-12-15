import { SITE_CONFIG } from '../site';
import { CLI_COMMANDS } from '../examples';
import { HEAD_TO_HEAD_METRICS, RECORDED_BENCHMARKS } from '../benchmarks';
import { DEZ_BLOG_STATS } from '../blog';
import type { DocPageSpec } from '../docsTypes';

const vulpiMinimalFw = HEAD_TO_HEAD_METRICS.frameworks.find((f) => f.id === 'vulpi')!;
const vulpiMinimalMib = (vulpiMinimalFw.binarySizeBytes / (1024 * 1024)).toFixed(2);
const peakBinaryStoreThroughput = RECORDED_BENCHMARKS.binaryAndStreaming.payloads.reduce(
	(best, cur) => (parseFloat(cur.binaryMibS.replace(/,/g, '')) > parseFloat(best.binaryMibS.replace(/,/g, '')) ? cur : best),
).binaryMibS;

export const OVERVIEW_DOC: DocPageSpec = {
	slug: '',
	groupId: 'start',
	eyebrowEn: 'Documentation Hub',
	eyebrowEs: 'Centro de Documentación',
	titleEn: 'Vulpi Documentation Overview',
	titleEs: 'Documentación de Vulpi — Resumen',
	shortTitleEn: 'Overview & Quickstart',
	shortTitleEs: 'Resumen e inicio rápido',
	descriptionEn:
		'Complete guide to building fast, lightweight, deny-by-default desktop and mobile applications with V and OS-native WebViews.',
	descriptionEs:
		'Guía completa para construir aplicaciones de escritorio y móvil rápidas, ligeras y seguras por defecto con V y WebViews nativos del SO.',
	keywords:
		'overview quickstart start architecture npm create-awesome-node-app create-vlang-app homebrew aur vlang desktop mobile android ios qr webview',
	sections: [
		{
			id: 'mental-model',
			headingEn: 'Architecture Mental Model',
			headingEs: 'Modelo mental de arquitectura',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi splits every application into two clean, isolated halves: a native V host process compiled ahead of time to machine code, and a web UI rendered inside the operating system’s built-in WebView (WebKitGTK 4.1 on Linux, WKWebView on macOS, Edge WebView2 on Windows, `android.webkit.WebView` on Android, and `UIKit` + `WKWebView` on iOS). There is no bundled Chromium binary and no Node.js runtime in the host process.',
					es: 'Vulpi divide cada aplicación en dos mitades aisladas: un proceso anfitrión nativo en V compilado a código máquina, y una interfaz web renderizada en el WebView del sistema operativo (WebKitGTK 4.1 en Linux, WKWebView en macOS, Edge WebView2 en Windows, `android.webkit.WebView` en Android y `UIKit` + `WKWebView` en iOS). No incluye Chromium empaquetado ni un runtime Node.js en el proceso anfitrión.',
				},
				{
					type: 'cards',
					cols: 3,
					items: [
						{
							pillEn: `${vulpiMinimalMib} MiB binary`,
							pillEs: `Binario ${vulpiMinimalMib} MiB`,
							pillTone: 'fox',
							titleEn: 'OS-Native WebViews',
							titleEs: 'WebViews nativos del SO',
							bodyEn: 'Delegates rendering to WebKitGTK 4.1, WKWebView, WebView2, Android WebView, and iOS WKWebView over vulpi://app/.',
							bodyEs: 'Delega el renderizado a WebKitGTK 4.1, WKWebView, WebView2, Android WebView e iOS WKWebView sobre vulpi://app/.',
							slug: 'docs/architecture/',
						},
						{
							pillEn: 'Deny-by-default',
							pillEs: 'Denegado por defecto',
							pillTone: 'ok',
							titleEn: 'Capability Security',
							titleEs: 'Seguridad por capacidades',
							bodyEn: 'Every IPC command, filesystem root, HTTP host, and sidecar requires an explicit grant in vulpi.capabilities.json.',
							bodyEs: 'Cada comando IPC, raíz de archivos, host HTTP y sidecar requiere un permiso explícito en vulpi.capabilities.json.',
							slug: 'docs/security/',
						},
						{
							pillEn: peakBinaryStoreThroughput,
							pillEs: peakBinaryStoreThroughput,
							pillTone: 'info',
							titleEn: 'Typed IPC & BinaryStore',
							titleEs: 'IPC tipado y BinaryStore',
							bodyEn: 'Call V handlers via @vulpi-apps/api with structured JSON, streaming Channels, and zero-copy vulpi://ipc-bin/ transfers.',
							bodyEs: 'Invoca manejadores en V desde @vulpi-apps/api con JSON tipado, canales en streaming y transferencias vulpi://ipc-bin/.',
							slug: 'docs/ipc/',
						},
						{
							leadEn: 'Android (Optional Mobile Target):',
							leadEs: 'Android (Objetivo móvil opcional):',
							textEn: 'Android SDK (`platforms;android-34`, `build-tools;34.0.0`, `aapt2`, `d8`, `zipalign`, `apksigner`, `adb`), Android NDK (`clang`), and JDK `javac`/`keytool`. Checked as optional by `npx vulpi doctor`.',
							textEs: 'Android SDK (`platforms;android-34`, `build-tools;34.0.0`, `aapt2`, `d8`, `zipalign`, `apksigner`, `adb`), Android NDK (`clang`) y JDK `javac`/`keytool`. Verificado como opcional por `npx vulpi doctor`.',
						},
						{
							leadEn: 'iOS / iOS Simulator (Optional on macOS):',
							leadEs: 'iOS / iOS Simulator (Opcional en macOS):',
							textEn: 'Full Xcode installation on macOS (`iphoneos` + `iphonesimulator` SDKs and `xcrun simctl`). Checked as optional by `npx vulpi doctor`.',
							textEs: 'Instalación completa de Xcode en macOS (SDKs `iphoneos` + `iphonesimulator` y `xcrun simctl`). Verificado como opcional por `npx vulpi doctor`.',
						},
					],
				},
			],
		},
		{
			id: 'quickstart',
			headingEn: '3-Minute Quickstart',
			headingEs: 'Inicio rápido en 3 minutos',
			blocks: [
				{
					type: 'p',
					en: `The default, fastest way to start with Vulpi ${SITE_CONFIG.latestTag} is via npm: \`@vulpi-apps/cli\` ships the prebuilt native binary with zero \`postinstall\` scripts, so \`npx vulpi doctor\` and \`npx vulpi check .\` work immediately without V installed. When compiling custom V backend code (\`npx vulpi dev\` / \`npx vulpi build\`), \`npx vulpi doctor\` detects whether V 0.5.3+ and OS WebView headers are present and prints the exact install command if missing.`,
					es: `La forma predeterminada y más rápida de empezar con Vulpi ${SITE_CONFIG.latestTag} es mediante npm: \`@vulpi-apps/cli\` incluye el binario nativo precompilado sin scripts \`postinstall\`, por lo que \`npx vulpi doctor\` y \`npx vulpi check .\` funcionan de inmediato sin instalar V. Al compilar código nativo en V (\`npx vulpi dev\` / \`npx vulpi build\`), \`npx vulpi doctor\` detecta si V 0.5.3+ y las cabeceras WebView del SO están presentes y muestra el comando exacto de instalación si falta algo.`,
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Quickstart via npm & Create Node App (Recommended)',
					code: `# 1. Scaffold a Vite + TypeScript + Vulpi desktop app (no global V or CLI needed)
npx create-awesome-node-app my-vulpi-app --template vulpi-vite-starter
cd my-vulpi-app
npm install

# 2. Verify host toolchain & manifests (or one-shot: npx @vulpi-apps/cli doctor)
npx vulpi doctor
npx vulpi check .

# 3. Start hot-reloading dev session (Vite HMR + native WebView)
npx vulpi dev

# 4. Build stripped, dead-section-eliminated release binary & bundle
npx vulpi build --profile release
npx vulpi bundle`,
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Secondary: Pure V Quickstart via Create Vlang App / VPM',
					code: `# Install the Vulpi root V module
v install --git https://github.com/vulpi-apps/vulpi

# Or scaffold a pure-V desktop app (omit npx if vulpi is installed via Homebrew/AUR)
create-vlang-app my-v-app --template vulpi
cd my-v-app
npx vulpi test .`,
				},
			],
		},
		{
			id: 'install-channels',
			headingEn: 'Package Manager Channels',
			headingEs: 'Canales de instalación',
			blocks: [
				{
					type: 'table',
					captionEn: 'Official distribution channels for the native vulpi CLI and V module',
					captionEs: 'Canales oficiales de distribución del CLI nativo vulpi y del módulo V',
					headersEn: ['Channel', 'Command', 'Notes'],
					headersEs: ['Canal', 'Comando', 'Notas'],
					rows: [
						{
							cells: [
								{ en: 'npm (all OSes)', es: 'npm (todos los SO)' },
								{ en: `npm i -D @vulpi-apps/cli@${SITE_CONFIG.npmVersion} @vulpi-apps/api@${SITE_CONFIG.npmVersion}`, code: true },
								{ en: 'OIDC Trusted Publishing with SLSA provenance; tested under --ignore-scripts', es: 'Publicación OIDC Trusted con procedencia SLSA; probado bajo --ignore-scripts' },
							],
						},
						{
							cells: [
								{ en: 'Homebrew (macOS / Linux)', es: 'Homebrew (macOS / Linux)' },
								{ en: 'brew install vulpi-apps/tap/vulpi', code: true },
								{ en: 'Official tap formula synchronized with GitHub Releases', es: 'Fórmula oficial sincronizada con GitHub Releases' },
							],
						},
						{
							cells: [
								{ en: 'Arch Linux (AUR)', es: 'Arch Linux (AUR)' },
								{ en: 'yay -S vulpi-bin', code: true },
								{ en: 'Prebuilt static-checked release binary with SHA256SUMS verification', es: 'Binario release precompilado verificado con SHA256SUMS' },
							],
						},
						{
							cells: [
								{ en: 'V Package Manager', es: 'Gestor de paquetes V' },
								{ en: 'v install --git https://github.com/vulpi-apps/vulpi', code: true },
								{ en: 'Installs root module vulpi so import vulpi.* resolves cleanly', es: 'Instala el módulo raíz vulpi para importar vulpi.* directamente' },
							],
						},
					],
				},
			],
		},
		{
			id: 'explore-hub',
			headingEn: 'Explore the Documentation Hub',
			headingEs: 'Explorar el centro de documentación',
			blocks: [
				{
					type: 'cards',
					cols: 2,
					items: [
						{
							pillEn: 'Security & Audit',
							pillEs: 'Seguridad y Auditoría',
							pillTone: 'ok',
							titleEn: 'Security Model & Audit Posture',
							titleEs: 'Modelo de Seguridad y Postura de Auditoría',
							bodyEn: 'Inspect every enforced control, adversarial audit remediation (#63, #24), Landlock/Seccomp/Seatbelt confinement, and honest third-party audit status.',
							bodyEs: 'Inspecciona cada control verificado en CI, remediaciones adversariales (#63, #24), confinamiento Landlock/Seccomp/Seatbelt y estado honesto de auditoría externa.',
							slug: 'docs/security/',
						},
						{
							pillEn: 'CLI Reference',
							pillEs: 'Referencia CLI',
							pillTone: 'fox',
							titleEn: 'Native vulpi CLI Commands',
							titleEs: 'Comandos del CLI nativo vulpi',
							bodyEn: 'Full reference for doctor, init, dev, build, check, bundle, package, schema, migrate, update, and release size flags.',
							bodyEs: 'Referencia completa de doctor, init, dev, build, check, bundle, package, schema, migrate, update y banderas de tamaño release.',
							slug: 'docs/cli/',
						},
						{
							pillEn: 'Draft 2020-12',
							pillEs: 'Draft 2020-12',
							pillTone: 'info',
							titleEn: 'Configuration & JSON Schemas',
							titleEs: 'Configuración y Esquemas JSON',
							bodyEn: 'Configure vulpi.config.json, vulpi.capabilities.json, and updater manifests with instant VS Code, Zed, JetBrains, and Neovim autocomplete.',
							bodyEs: 'Configura vulpi.config.json, vulpi.capabilities.json y manifiestos de actualización con autocompletado en VS Code, Zed, JetBrains y Neovim.',
							slug: 'docs/schemas/',
						},
						{
							pillEn: 'Mobile + QR Dev',
							pillEs: 'Móvil + Dev QR',
							pillTone: 'info',
							titleEn: 'Android, iOS & QR Dev Flow',
							titleEs: 'Android, iOS y Flujo Dev QR',
							bodyEn: 'Build Android APKs, iOS Simulator .app bundles, and .ipa packages, and install live dev builds on your phone via vulpi dev --target QR codes.',
							bodyEs: 'Compila APKs Android, bundles .app de iOS Simulator y paquetes .ipa, e instala builds dev en tu teléfono con códigos QR en vulpi dev --target.',
							slug: 'docs/mobile/',
						},
						{
							pillEn: 'Real-World Proof',
							pillEs: 'Caso real',
							pillTone: 'warn',
							titleEn: 'Migrating from Tauri, Electron & Wails',
							titleEs: 'Migración desde Tauri, Electron y Wails',
							bodyEn: `Concrete API mappings plus verified Dez migration metrics: ${DEZ_BLOG_STATS.combinedCacheVulpi} vs ${DEZ_BLOG_STATS.combinedCacheTauri} build cache and ${DEZ_BLOG_STATS.binaryVulpi} vs ${DEZ_BLOG_STATS.binaryTauri} binary.`,
							bodyEs: `Equivalencias concretas de API y métricas verificadas en Dez: ${DEZ_BLOG_STATS.combinedCacheVulpi} vs ${DEZ_BLOG_STATS.combinedCacheTauri} de caché y ${DEZ_BLOG_STATS.binaryVulpi} vs ${DEZ_BLOG_STATS.binaryTauri} de binario.`,
							slug: 'docs/migration/',
						},
						{
							leadEn: 'Android (Optional Mobile Target):',
							leadEs: 'Android (Objetivo móvil opcional):',
							textEn: 'Android SDK (`platforms;android-34`, `build-tools;34.0.0`, `aapt2`, `d8`, `zipalign`, `apksigner`, `adb`), Android NDK (`clang`), and JDK `javac`/`keytool`. Checked as optional by `npx vulpi doctor`.',
							textEs: 'Android SDK (`platforms;android-34`, `build-tools;34.0.0`, `aapt2`, `d8`, `zipalign`, `apksigner`, `adb`), Android NDK (`clang`) y JDK `javac`/`keytool`. Verificado como opcional por `npx vulpi doctor`.',
						},
						{
							leadEn: 'iOS / iOS Simulator (Optional on macOS):',
							leadEs: 'iOS / iOS Simulator (Opcional en macOS):',
							textEn: 'Full Xcode installation on macOS (`iphoneos` + `iphonesimulator` SDKs and `xcrun simctl`). Checked as optional by `npx vulpi doctor`.',
							textEs: 'Instalación completa de Xcode en macOS (SDKs `iphoneos` + `iphonesimulator` y `xcrun simctl`). Verificado como opcional por `npx vulpi doctor`.',
						},
					],
				},
			],
		},
	],
};

export const INSTALLATION_DOC: DocPageSpec = {
	slug: 'installation',
	groupId: 'start',
	eyebrowEn: 'Start Here',
	eyebrowEs: 'Comenzar',
	titleEn: 'Installation & Tooling',
	titleEs: 'Instalación y Herramientas',
	shortTitleEn: 'Installation & Tooling',
	shortTitleEs: 'Instalación y herramientas',
	descriptionEn:
		'Install @vulpi-apps/cli and @vulpi-apps/api via npm first (zero postinstall, no V needed for doctor/check), then add V 0.5.3+ and native OS WebView headers when compiling custom V backend code.',
	descriptionEs:
		'Instala primero @vulpi-apps/cli y @vulpi-apps/api vía npm (sin postinstall ni V requerido para doctor/check), y agrega V 0.5.3+ y cabeceras WebView del SO al compilar código nativo en V.',
	keywords:
		'installation prerequisites npm @vulpi-apps/cli @vulpi-apps/api npx vulpi doctor v 0.5.3 webkitgtk 4.1 gtk3 wkwebview xcode webview2 visual studio linux macos windows',
	sections: [
		{
			id: 'npm-cli',
			headingEn: '1. Install @vulpi-apps/cli & @vulpi-apps/api via npm (Recommended)',
			headingEs: '1. Instala @vulpi-apps/cli y @vulpi-apps/api vía npm (Recomendado)',
			blocks: [
				{
					type: 'p',
					en: `Start with the published npm packages — no global \`vulpi\` or \`v\` installation is required up front. \`@vulpi-apps/cli\` (${SITE_CONFIG.npmVersion}) ships the prebuilt native Vulpi binary (${SITE_CONFIG.latestTag}) with zero \`postinstall\` scripts, so \`npx vulpi doctor\`, \`npx vulpi check .\`, and \`npx vulpi migrate\` work immediately without V installed.`,
					es: `Empieza con los paquetes publicados en npm — sin instalar \`vulpi\` ni \`v\` globalmente antes. \`@vulpi-apps/cli\` (${SITE_CONFIG.npmVersion}) distribuye el binario nativo precompilado (${SITE_CONFIG.latestTag}) sin scripts \`postinstall\`, por lo que \`npx vulpi doctor\`, \`npx vulpi check .\` y \`npx vulpi migrate\` funcionan al instante sin tener V instalado.`,
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Install CLI & SDK via npm (or run one-shot via npx)',
					code: `npm install --save-dev @vulpi-apps/cli
npm install @vulpi-apps/api
# Optional plugin wrappers: @vulpi-apps/plugin-fs, @vulpi-apps/plugin-dialog, ...

npx vulpi doctor
npx vulpi check .

# One-shot check without installing:
# npx @vulpi-apps/cli doctor

# Secondary global channels (omit npx when installed globally):
# brew install vulpi-apps/tap/vulpi   # macOS / Linux
# yay -S vulpi-bin                   # Arch Linux AUR`,
				},
			],
		},
		{
			id: 'v-compiler',
			headingEn: '2. V Compiler (0.5.3+) — Only When Compiling Custom V Backend Code',
			headingEs: '2. Compilador V (0.5.3+) — Solo al compilar código nativo en V',
			blocks: [
				{
					type: 'p',
					en: 'When you compile custom native V backend code (`npx vulpi dev` or `npx vulpi build`), Vulpi uses the V compiler (reference toolchain: V 0.5.3) plus a standard C compiler (`gcc` or `clang` on Linux/macOS; MSVC or MinGW-w64 `g++` on Windows). Run `npx vulpi doctor` first — it checks whether V and your C toolchain are present and prints the exact install command if missing.',
					es: 'Cuando compiles código nativo en V (`npx vulpi dev` o `npx vulpi build`), Vulpi usa el compilador V (referencia: V 0.5.3) junto a un compilador C estándar (`gcc` o `clang` en Linux/macOS; MSVC o MinGW-w64 `g++` en Windows). Ejecuta `npx vulpi doctor` primero: detecta si V y tu cadena C están presentes y muestra el comando exacto si falta algo.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Install V from source and verify version',
					code: `git clone --depth=1 https://github.com/vlang/v
cd v && make
sudo ./v symlink
v version   # Expect V 0.5.3 or newer`,
				},
			],
		},
		{
			id: 'os-webviews',
			headingEn: '3. Operating System WebView Prerequisites',
			headingEs: '3. Prerrequisitos WebView por sistema operativo',
			blocks: [
				{
					type: 'p',
					en: 'Because Vulpi uses the host OS WebView rather than bundling Chromium, install the native development headers for your target platform once:',
					es: 'Dado que Vulpi usa el WebView del sistema operativo en lugar de empaquetar Chromium, instala una sola vez las cabeceras de desarrollo nativas de tu plataforma:',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Linux — Debian / Ubuntu 24.04 (WebKitGTK 4.1 + GTK 3)',
					code: `sudo apt-get update
sudo apt-get install -y \\
  build-essential pkg-config \\
  libgtk-3-dev libwebkit2gtk-4.1-dev`,
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Linux — Arch Linux / Fedora',
					code: `# Arch Linux
sudo pacman -S --needed base-devel pkgconf gtk3 webkit2gtk-4.1

# Fedora
sudo dnf install -y gcc pkgconf-pkg-config gtk3-devel webkit2gtk4.1-devel`,
				},
				{
					type: 'list',
					items: [
						{
							leadEn: 'macOS (WKWebView):',
							leadEs: 'macOS (WKWebView):',
							textEn: 'Install Xcode Command Line Tools (`xcode-select --install`). WKWebView, Cocoa, and WebKit frameworks ship built into macOS.',
							textEs: 'Instala Xcode Command Line Tools (`xcode-select --install`). WKWebView, Cocoa y WebKit vienen integrados en macOS.',
						},
						{
							leadEn: 'Windows (Edge WebView2):',
							leadEs: 'Windows (Edge WebView2):',
							textEn: 'Windows 11 includes the Edge WebView2 Runtime by default (Windows 10 installs it via Evergreen Bootstrapper). `npx vulpi build` automatically caches and SHA-256 verifies the WebView2 SDK `.nupkg` and stages `WebView2Loader.dll` beside your `.exe`.',
							textEs: 'Windows 11 incluye Edge WebView2 Runtime por defecto (Windows 10 lo instala vía Evergreen Bootstrapper). `npx vulpi build` descarga y verifica por SHA-256 el SDK WebView2 y copia `WebView2Loader.dll` junto a tu `.exe`.',
						},
						{
							leadEn: 'Android (Optional Mobile Target):',
							leadEs: 'Android (Objetivo móvil opcional):',
							textEn: 'Android SDK (`platforms;android-34`, `build-tools;34.0.0`, `aapt2`, `d8`, `zipalign`, `apksigner`, `adb`), Android NDK (`clang`), and JDK `javac`/`keytool`. Checked as optional by `npx vulpi doctor`.',
							textEs: 'Android SDK (`platforms;android-34`, `build-tools;34.0.0`, `aapt2`, `d8`, `zipalign`, `apksigner`, `adb`), Android NDK (`clang`) y JDK `javac`/`keytool`. Verificado como opcional por `npx vulpi doctor`.',
						},
						{
							leadEn: 'iOS / iOS Simulator (Optional on macOS):',
							leadEs: 'iOS / iOS Simulator (Opcional en macOS):',
							textEn: 'Full Xcode installation on macOS (`iphoneos` + `iphonesimulator` SDKs and `xcrun simctl`). Checked as optional by `npx vulpi doctor`.',
							textEs: 'Instalación completa de Xcode en macOS (SDKs `iphoneos` + `iphonesimulator` y `xcrun simctl`). Verificado como opcional por `npx vulpi doctor`.',
						},
					],
				},
			],
		},
		{
			id: 'virtual-displays',
			headingEn: '4. Linux Virtual Displays (Xvfb / Headless CI)',
			headingEs: '4. Pantallas virtuales en Linux (Xvfb / CI sin pantalla)',
			blocks: [
				{
					type: 'callout',
					tone: 'v',
					titleEn: 'Automatic non-GPU memory optimization on X11',
					titleEs: 'Optimización automática de memoria en X11 sin GPU',
					bodyEn: 'On X11 hosts without /dev/dri or /dev/nvidiactl (such as Xvfb CI runners), Vulpi automatically disables WebKitGTK accelerated compositing to keep RSS/PSS low. Wayland and GPU-equipped hosts keep WebKit defaults. Override with WEBKIT_DISABLE_COMPOSITING_MODE=0 if needed.',
					bodyEs: 'En hosts X11 sin /dev/dri ni /dev/nvidiactl (como runners Xvfb en CI), Vulpi desactiva automáticamente la composición acelerada de WebKitGTK para reducir el consumo de memoria. Wayland y equipos con GPU mantienen los valores por defecto. Puedes anularlo con WEBKIT_DISABLE_COMPOSITING_MODE=0.',
				},
			],
		},
		{
			id: 'verify-doctor',
			headingEn: '5. Verify Your Environment with npx vulpi doctor',
			headingEs: '5. Verifica tu entorno con npx vulpi doctor',
			blocks: [
				{
					type: 'p',
					en: 'Run `npx vulpi doctor` (or `npx vulpi doctor --json` in CI) to inspect your V compiler, C toolchain, GTK/WebKitGTK (Wayland/X11), WKWebView, WebView2, Node/npm, OS packaging tools (`dpkg-deb`, `appimagetool`, `rpmbuild`, `hdiutil`, `makensis`), and optional mobile SDKs (`android_sdk`, `android_ndk`, `adb`, `ios_sdk`, `simctl`).',
					es: 'Ejecuta `npx vulpi doctor` (o `npx vulpi doctor --json` en CI) para inspeccionar tu compilador V, cadena C, GTK/WebKitGTK (Wayland/X11), WKWebView, WebView2, Node/npm, herramientas de empaquetado (`dpkg-deb`, `appimagetool`, `rpmbuild`, `hdiutil`, `makensis`) y SDKs móviles opcionales (`android_sdk`, `android_ndk`, `adb`, `ios_sdk`, `simctl`).',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Inspect workstation health',
					code: `npx vulpi doctor
npx vulpi doctor --json
npx vulpi info --json`,
				},
			],
		},
	],
};

export const CLI_DOC: DocPageSpec = {
	slug: 'cli',
	groupId: 'start',
	eyebrowEn: 'CLI Reference',
	eyebrowEs: 'Referencia CLI',
	titleEn: 'Native vulpi CLI Reference',
	titleEs: 'Referencia del CLI nativo vulpi',
	shortTitleEn: 'CLI Reference',
	shortTitleEs: 'Referencia CLI',
	descriptionEn:
		'Complete command reference for the native vulpi CLI: init, dev, build, check, doctor, bundle, package, schema, migrate, update, and release size flags.',
	descriptionEs:
		'Referencia completa de comandos del CLI nativo vulpi: init, dev, build, check, doctor, bundle, package, schema, migrate, update y banderas de tamaño release.',
	keywords:
		'vulpi cli doctor info capabilities init build dev run test check lint bundle package inspect schema migrate permissions plugin update codegen benchmark clean completion release profile gc-sections strip',
	sections: [
		{
			id: 'subcommands',
			headingEn: 'All Subcommands',
			headingEs: 'Todos los subcomandos',
			blocks: [
				{
					type: 'p',
					en: `Every subcommand below is implemented in \`cmd/vulpi/\` and ships in the single native \`vulpi\` binary (${SITE_CONFIG.latestTag}), distributed npm-first via \`@vulpi-apps/cli\` (\`npx vulpi <cmd>\`, zero \`postinstall\`; Homebrew/AUR users can omit \`npx\`). Most inspection and validation commands support \`--json\` for deterministic CI and agent automation.`,
					es: `Cada subcomando está implementado en \`cmd/vulpi/\` y se distribuye en el binario nativo \`vulpi\` (${SITE_CONFIG.latestTag}), primero vía \`@vulpi-apps/cli\` en npm (\`npx vulpi <cmd>\`, sin \`postinstall\`; los usuarios de Homebrew/AUR pueden omitir \`npx\`). La mayoría de comandos de inspección y validación soportan \`--json\` para automatización determinista en CI.`,
				},
				{
					type: 'table',
					captionEn: 'Subcommands implemented in cmd/vulpi/cli.v',
					captionEs: 'Subcomandos implementados en cmd/vulpi/cli.v',
					headersEn: ['Command', 'Purpose'],
					headersEs: ['Comando', 'Propósito'],
					rows: CLI_COMMANDS.map((item) => ({
						cells: [
							{ en: item.cmd, code: true },
							{ en: item.descEn, es: item.descEs },
						],
					})),
				},
			],
		},
		{
			id: 'build-profiles',
			headingEn: 'Build Profiles & Release Size Optimization',
			headingEs: 'Perfiles de compilación y optimización de tamaño',
			blocks: [
				{
					type: 'p',
					en: 'Running `npx vulpi build --profile release` builds the frontend (if configured in `vulpi.config.json`), embeds `dist/` into the `vulpi://app/` asset table via `$embed_file`, compiles the native V host with size optimizations, and strips symbols.',
					es: 'Ejecutar `npx vulpi build --profile release` compila el frontend (si está configurado en `vulpi.config.json`), embebe `dist/` en la tabla de recursos `vulpi://app/` con `$embed_file`, compila el anfitrión V con optimizaciones de tamaño y elimina símbolos.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Dev vs Release build workflows',
					code: `# Fast development build with debug info
npx vulpi build . --profile dev

# Size-optimized release build:
# Applies -prod, -Os -ffunction-sections -fdata-sections -fno-lto,
# -Wl,--gc-sections on Linux, and post-build strip --strip-all
npx vulpi build . --profile release

# Multi-file custom entry packages (e.g. "entry": "src-vulpi/main.v")
# Automatically compiles the full package directory while keeping asset codegen aligned
npx vulpi check . --json
npx vulpi build . --profile release`,
				},
				{
					type: 'callout',
					tone: 'ok',
					titleEn: `${vulpiMinimalMib} MiB stripped minimal binary (<1 MiB)`,
					titleEs: `Binario mínimo de ${vulpiMinimalMib} MiB sin símbolos (<1 MiB)`,
					bodyEn: `With dead-section stripping (-Wl,--gc-sections) and decoupled vulpi.plugins.hosts, examples/minimal compiles to ${vulpiMinimalFw.binarySizeBytes.toLocaleString()} bytes (${vulpiMinimalMib} MiB) on Linux x86_64 — while retaining 100% of capability, IPC, and confinement checks.`,
					bodyEs: `Con eliminación de secciones muertas (-Wl,--gc-sections) y vulpi.plugins.hosts desacoplado, examples/minimal compila a ${vulpiMinimalFw.binarySizeBytes.toLocaleString()} bytes (${vulpiMinimalMib} MiB) en Linux x86_64 manteniendo el 100% de los controles de seguridad.`,
				},
			],
		},
		{
			id: 'dev-and-hmr',
			headingEn: 'Development Server & Vite HMR',
			headingEs: 'Servidor de desarrollo y Vite HMR',
			blocks: [
				{
					type: 'p',
					en: '`npx vulpi dev` watches your V sources and coordinates with `@vulpi-apps/vite-plugin` via `.vulpi/dev-url`. Frontend edits hot-reload inside the native WebView without restarting the V process; V edits trigger an automatic rebuild and relaunch.',
					es: '`npx vulpi dev` observa tus archivos V y se coordina con `@vulpi-apps/vite-plugin` mediante `.vulpi/dev-url`. Los cambios del frontend se recargan en caliente dentro del WebView nativo sin reiniciar el proceso V; los cambios en V recompilan y relanzan automáticamente.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Launch dev mode with WebView DevTools enabled',
					code: `npx vulpi dev . --devtools

# Mobile dev LAN server + terminal QR code install flow
npx vulpi dev . --target android
npx vulpi dev . --target ios-sim`,
				},
			],
		},
		{
			id: 'signing-and-schemas',
			headingEn: 'Updater Signing, Schemas & Shell Completions',
			headingEs: 'Firma de actualizaciones, esquemas y autocompletado',
			blocks: [
				{
					type: 'code',
					lang: 'bash',
					filename: 'Common maintenance & release commands',
					code: `# Export all four Draft 2020-12 JSON Schemas for offline IDE use
npx vulpi schema --out ./schemas-cache

# Validate config, capabilities, formatting, and unit tests
npx vulpi check .
npx vulpi lint .

# Ed25519 updater signing & verification
npx vulpi update keygen --out ./keys
npx vulpi update sign ./target/package/my-app.AppImage --key ./keys/private.key
npx vulpi update verify ./latest.json --pubkey ./keys/public.key

# Generate shell completions
npx vulpi completion bash > ~/.local/share/bash-completion/completions/vulpi
npx vulpi completion zsh > ~/.zfunc/_vulpi`,
				},
			],
		},
	],
};
