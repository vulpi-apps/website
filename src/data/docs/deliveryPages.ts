import { SITE_CONFIG } from '../site';
import { DEZ_BLOG_STATS } from '../blog';
import type { DocPageSpec } from '../docsTypes';

export const BUNDLING_DOC: DocPageSpec = {
	slug: 'bundling',
	groupId: 'delivery',
	eyebrowEn: 'Distribution',
	eyebrowEs: 'Distribución',
	titleEn: 'Bundling, Distribution & Signed Updater',
	titleEs: 'Empaquetado, Distribución y Actualizador Firmado',
	shortTitleEn: 'Bundling & Updater',
	shortTitleEs: 'Empaquetado y updater',
	descriptionEn:
		'Package native .deb, .AppImage, .rpm, .dmg, .pkg, NSIS .exe, and MSI installers, generate SHA256SUMS + CycloneDX SBOMs, configure Ed25519 signed updates, and automate releases with vulpi-apps/action@v1.',
	descriptionEs:
		'Empaqueta instaladores nativos .deb, .AppImage, .rpm, .dmg, .pkg, NSIS .exe y MSI, genera SHA256SUMS + SBOM CycloneDX, configura actualizaciones Ed25519 y automatiza con vulpi-apps/action@v1.',
	keywords:
		'bundling distribution deb appimage rpm dmg pkg exe nsis msi updater ed25519 latest.json sha256sums sbom cyclonedx github action vulpi-apps/action',
	sections: [
		{
			id: 'package-formats',
			headingEn: 'Supported Native Installer Formats',
			headingEs: 'Formatos de instaladores nativos soportados',
			blocks: [
				{
					type: 'table',
					captionEn: 'Cross-platform bundler targets supported by vulpi bundle / vulpi package',
					captionEs: 'Objetivos multiplataforma soportados por vulpi bundle / vulpi package',
					headersEn: ['Platform', 'Formats', 'Native Packaging Details'],
					headersEs: ['Plataforma', 'Formatos', 'Detalles nativos'],
					rows: [
						{
							cells: [
								{ en: 'Linux', pill: 'ok' },
								{ en: '.deb, .AppImage, .rpm, .tar.gz', code: true },
								{ en: 'Generates .desktop entries, multi-size icons, postinst/prerm hooks, dpkg-deb (CI install/Xvfb/remove smoke verified), AppDir/appimagetool, and rpmbuild specs.', es: 'Genera archivos .desktop, íconos multitamaño, scripts postinst/prerm, dpkg-deb (verificado en CI), AppDir/appimagetool y especificaciones rpmbuild.' },
							],
						},
						{
							cells: [
								{ en: 'macOS', pill: 'info' },
								{ en: '.app, .dmg, .pkg', code: true },
								{ en: 'Configurable bundle_id, Info.plist, .icns icons, universal lipo hooks, entitlements, codesign, and notarytool integration.', es: 'bundle_id configurable, Info.plist, íconos .icns, soporte lipo universal, entitlements, codesign y notarytool.' },
							],
						},
						{
							cells: [
								{ en: 'Windows', pill: 'info' },
								{ en: '.exe (NSIS), .msi, flat zip', code: true },
								{ en: 'Stages WebView2Loader.dll alongside the executable, embeds PerMonitorV2 DPI manifest and .ico resources, plus signtool signing hooks.', es: 'Incluye WebView2Loader.dll junto al ejecutable, incrusta manifiesto DPI PerMonitorV2 e íconos .ico, y ganchos para signtool.' },
							],
						},
						{
							cells: [
								{ en: 'Android', pill: 'ok' },
								{ en: '.apk, .aab', code: true },
								{ en: 'Compiles V via -os android into lib/<abi>/libvulpi_app.so with NDK clang, dexes Java activity/bridge via javac + d8, packages resources with aapt2, aligns with zipalign, and signs via apksigner (ephemeral debug keystore or VULPI_ANDROID_KEYSTORE).', es: 'Compila V con -os android en lib/<abi>/libvulpi_app.so vía NDK clang, genera DEX con javac + d8, empaqueta con aapt2, alinea con zipalign y firma con apksigner (keystore debug efímero o VULPI_ANDROID_KEYSTORE).' },
							],
						},
						{
							cells: [
								{ en: 'iOS', pill: 'info' },
								{ en: 'ios-app (Simulator), .ipa', code: true },
								{ en: 'Compiles -os ios Objective-C/C split against Xcode iphonesimulator / iphoneos SDKs (UIKit + WKWebView), builds Simulator .app with ad-hoc codesign + simctl support, and packages .ipa archives in pure V via compress.szip.', es: 'Compila la división Objective-C/C de -os ios contra SDKs iphonesimulator / iphoneos (UIKit + WKWebView), genera .app para Simulator con firma ad-hoc + simctl y empaqueta .ipa puro en V con compress.szip.' },
							],
						},
					],
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Inspect bundle plan and build desktop or mobile packages + SBOMs',
					code: `# Preview deterministic bundle plan without writing artifacts
npx vulpi bundle . --json

# Build desktop platform installers + SHA256SUMS + CycloneDX/SPDX SBOMs
npx vulpi package . --format deb
npx vulpi package . --format appimage

# Build mobile packages (Android APK / iOS Simulator .app / unsigned .ipa)
npx vulpi build . --target android
npx vulpi build . --target ios-sim   # macOS + Xcode
npx vulpi bundle . --format ipa      # macOS + Xcode`,
				},
			],
		},
		{
			id: 'signed-updater',
			headingEn: 'Ed25519 Signed Auto-Updater (ADR-0008)',
			headingEs: 'Actualizador firmado con Ed25519 (ADR-0008)',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi’s `vulpi.updater` module verifies RFC 8032 Ed25519 signatures on `latest.json` update manifests before downloading any bytes. It enforces SemVer 2.0.0 anti-downgrade ordering, channel binding, HTTPS-only download URLs, `max_bytes` streaming limits, SHA-256 artifact verification, and atomic binary swap with crash-recovery rollback markers.',
					es: 'El módulo `vulpi.updater` verifica firmas Ed25519 (RFC 8032) sobre manifiestos `latest.json` antes de descargar cualquier byte. Exige ordenación anti-downgrade SemVer 2.0.0, enlace de canal, URLs HTTPS obligatorias, límite `max_bytes`, verificación SHA-256 e intercambio atómico con marcadores de rollback.',
				},
				{
					type: 'code',
					lang: 'json',
					filename: 'latest.json — Signed update manifest',
					code: `{
  "$schema": "https://vulpi-apps.github.io/schemas/v1/updater.schema.json",
  "version": "1.2.0",
  "channel": "stable",
  "pub_date": "2026-12-14T12:00:00Z",
  "platforms": {
    "linux-x86_64": {
      "url": "https://releases.example.com/my-app-1.2.0.AppImage",
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      "signature": "<base64-ed25519-signature>"
    }
  }
}`,
				},
			],
		},
		{
			id: 'github-action',
			headingEn: 'CI / CD Release Automation (vulpi-apps/action@v1)',
			headingEs: 'Automatización CI / CD (vulpi-apps/action@v1)',
			blocks: [
				{
					type: 'code',
					lang: 'yaml',
					filename: '.github/workflows/release.yml',
					code: `jobs:
  release:
    strategy:
      matrix:
        os: [ubuntu-24.04, macos-15, windows-2022]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: vulpi-apps/action@v1
        with:
          vulpi-version: '${SITE_CONFIG.latestTag}'
          profile: release
          package: true`,
				},
			],
		},
	],
};

export const MOBILE_DOC: DocPageSpec = {
	slug: 'mobile',
	groupId: 'delivery',
	eyebrowEn: 'Mobile Platforms',
	eyebrowEs: 'Plataformas Móviles',
	titleEn: 'Mobile (Android & iOS) & QR Dev Flow',
	titleEs: 'Móvil (Android e iOS) y Flujo Dev QR',
	shortTitleEn: 'Mobile & QR Dev',
	shortTitleEs: 'Móvil y Dev QR',
	descriptionEn:
		'Build native Android (android.webkit.WebView JNI) and iOS (UIKit + WKWebView) apps in pure V, package APK/AAB/iOS Simulator .app/.ipa bundles, and install live dev builds via QR code.',
	descriptionEs:
		'Compila aplicaciones nativas Android (android.webkit.WebView JNI) e iOS (UIKit + WKWebView) en V puro, empaqueta APK/AAB/iOS Simulator .app/.ipa e instala compilaciones dev por código QR.',
	keywords:
		'mobile android ios ios-sim apk aab ipa simulator wkwebview jni ndk sdk aapt2 apksigner simctl qr code vulpi dev --target MobileDevServer',
	sections: [
		{
			id: 'mobile-architecture',
			headingEn: '1. Native Mobile WebView Backends (ADR-0009)',
			headingEs: '1. Backends WebView móviles nativos (ADR-0009)',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi extends the exact same `runtime.App`, `capabilities.PermissionSet`, and `ipc.Router` contracts to Android and iOS without bundling Chromium, Node.js, or `sokol` `NativeActivity`. Your `main.v` stays identical across Linux, macOS, Windows, Android, and iOS.',
					es: 'Vulpi extiende exactamente los mismos contratos `runtime.App`, `capabilities.PermissionSet` e `ipc.Router` a Android e iOS sin empaquetar Chromium, Node.js ni `sokol` `NativeActivity`. Tu `main.v` se mantiene idéntico entre Linux, macOS, Windows, Android e iOS.',
				},
				{
					type: 'banner',
					captionEn: 'Desktop & Mobile from one V core: Android WebView (JNI) and iOS WKWebView share the exact same IPC and capability contracts as Linux, macOS, and Windows.',
					captionEs: 'Escritorio y móvil desde un núcleo en V: Android WebView (JNI) e iOS WKWebView comparten exactamente los mismos contratos IPC y de capacidades que Linux, macOS y Windows.',
				},
				{
					type: 'table',
					captionEn: 'Mobile WebView implementations and security boundaries',
					captionEs: 'Implementaciones WebView móviles y límites de seguridad',
					headersEn: ['Target', 'Native Host & WebView', 'Bridge & Security Model'],
					headersEs: ['Objetivo', 'Anfitrión nativo y WebView', 'Puente y modelo de seguridad'],
					rows: [
						{
							cells: [
								{ en: 'Android', pill: 'ok' },
								{ en: 'android.app.Activity + android.webkit.WebView (JNI)', code: true },
								{
									en: 'Single @JavascriptInterface postMessage(String) method, Boehm GC thread registration, per-view frame_token sealing, WebViewClient.shouldInterceptRequest for vulpi://, and shouldOverrideUrlLoading navigation filtering.',
									es: 'Método único @JavascriptInterface postMessage(String), registro de hilos Boehm GC, sellado frame_token por vista, WebViewClient.shouldInterceptRequest para vulpi:// y filtrado de navegación shouldOverrideUrlLoading.',
								},
							],
						},
						{
							cells: [
								{ en: 'iOS / iOS Simulator', pill: 'ok' },
								{ en: 'UIKit UIViewController + WKWebView', code: true },
								{
									en: 'Objective-C shim (webview_ios_shim.m) using WKScriptMessageHandlerWithReply, WKURLSchemeHandler (with 206 Range streaming), WKNavigationDelegate, and UIApplicationMain lifecycle seam.',
									es: 'Shim Objective-C (webview_ios_shim.m) con WKScriptMessageHandlerWithReply, WKURLSchemeHandler (incl. streaming Range 206), WKNavigationDelegate y puente de ciclo de vida UIApplicationMain.',
								},
							],
						},
					],
				},
			],
		},
		{
			id: 'mobile-config',
			headingEn: '2. Configuring mobile in vulpi.config.json',
			headingEs: '2. Configurar mobile en vulpi.config.json',
			blocks: [
				{
					type: 'p',
					en: 'Configure Android SDK levels, target ABIs, and permissions alongside iOS deployment targets directly inside `vulpi.config.json` with full Draft 2020-12 JSON Schema autocomplete:',
					es: 'Configura niveles de SDK Android, ABIs y permisos junto con el objetivo de despliegue iOS directamente en `vulpi.config.json` con autocompletado completo del esquema JSON Draft 2020-12:',
				},
				{
					type: 'code',
					lang: 'json',
					filename: 'vulpi.config.json — mobile configuration',
					code: `{
  "$schema": "https://vulpi-apps.github.io/schemas/v1/vulpi.config.schema.json",
  "app_id": "dev.vulpi.myapp",
  "name": "MyVulpiApp",
  "version": "0.1.0",
  "entry": "main.v",
  "dist_dir": "dist",
  "mobile": {
    "bundle_id": "dev.vulpi.myapp",
    "orientation": "unspecified",
    "android": {
      "min_sdk": 24,
      "target_sdk": 34,
      "abis": ["arm64-v8a"],
      "permissions": []
    },
    "ios": {
      "deployment_target": "15.0"
    }
  }
}`,
				},
			],
		},
		{
			id: 'mobile-packaging',
			headingEn: '3. Building APK, iOS Simulator .app & .ipa Packages (ADR-0012)',
			headingEs: '3. Compilar paquetes APK, iOS Simulator .app e .ipa (ADR-0012)',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi orchestrates standard Android SDK/NDK tools (`clang`, `javac`, `d8`, `aapt2`, `zipalign`, `apksigner`, `keytool`) and macOS Xcode (`xcrun`, `clang`, `codesign`, `simctl`) directly with zero external `vpm` dependencies. Development and CI builds work with zero private Play Store or Apple Developer credentials.',
					es: 'Vulpi orquesta directamente las herramientas estándar de Android SDK/NDK (`clang`, `javac`, `d8`, `aapt2`, `zipalign`, `apksigner`, `keytool`) y macOS Xcode (`xcrun`, `clang`, `codesign`, `simctl`) sin dependencias `vpm` externas. Las compilaciones de desarrollo y CI funcionan sin credenciales privadas de Play Store o Apple Developer.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Build Android APK/AAB and iOS Simulator .app / .ipa',
					code: `# Check optional mobile SDKs (Android SDK/NDK + Xcode iOS)
npx vulpi doctor

# Android debug/release APK -> target/mobile/android/<name>-<profile>.apk
# Uses VULPI_ANDROID_KEYSTORE in release or an ephemeral debug keystore
npx vulpi build . --target android --profile dev
npx vulpi bundle . --format apk

# Android App Bundle (requires bundletool on PATH)
npx vulpi bundle . --format aab

# iOS Simulator .app (macOS + Xcode) -> target/mobile/ios-sim/<Name>.app
npx vulpi build . --target ios-sim

# Unsigned / ad-hoc device .ipa (macOS + Xcode, packaged in pure V via compress.szip)
npx vulpi build . --target ios
npx vulpi bundle . --format ipa`,
				},
			],
		},
		{
			id: 'qr-dev-flow',
			headingEn: '4. QR-Code Mobile Dev Flow (vulpi dev --target)',
			headingEs: '4. Flujo de desarrollo móvil por código QR (vulpi dev --target)',
			blocks: [
				{
					type: 'p',
					en: 'Run `vulpi dev --target <android|ios|ios-sim>` to build your mobile artifact, start a pure-V token-gated LAN HTTP server (`MobileDevServer`), and render an ISO/IEC 18004 QR code directly in your terminal using Vulpi’s built-in pure-V QR encoder (`cmd/vulpi/qr.v`). Scan the QR code from your phone on the same LAN to open `/install?token=<t>`, download the APK or `.ipa`, and watch `build_seq` rebuilds on file changes.',
					es: 'Ejecuta `vulpi dev --target <android|ios|ios-sim>` para compilar tu artefacto móvil, iniciar un servidor HTTP LAN con token (`MobileDevServer`) y renderizar un código QR ISO/IEC 18004 en tu terminal con el codificador QR puro en V (`cmd/vulpi/qr.v`). Escanea el QR desde tu teléfono en la misma red para abrir `/install?token=<t>`, descargar el APK o `.ipa` y observar recompilaciones en `build_seq`.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'QR-code mobile development server & plan-only inspection',
					code: `# Build debug APK, launch LAN server, auto-install via adb if attached, and print QR code
npx vulpi dev . --target android

# Launch iOS Simulator (.app via xcrun simctl) + LAN install page
npx vulpi dev . --target ios-sim

# Override advertised LAN IP or port, or suppress terminal QR art
npx vulpi dev . --target android --host 192.168.1.42 --port 8787
npx vulpi dev . --target android --no-qr

# Deterministic plan-only JSON output (no sockets bound, no SDK required)
npx vulpi dev . --target android --json`,
				},
				{
					type: 'callout',
					tone: 'info',
					titleEn: 'Honest note on iOS over-the-air (OTA) installation',
					titleEs: 'Nota transparente sobre instalación OTA en iOS',
					bodyEn: 'Apple’s itms-services:// OTA installer requires a trusted HTTPS URL and valid provisioning/signing. Over local LAN HTTP, /install provides direct .ipa sideload guidance alongside /manifest.plist (usable behind an HTTPS tunnel), while --target ios-sim installs and launches directly via xcrun simctl.',
					bodyEs: 'El instalador OTA itms-services:// de Apple exige una URL HTTPS confiable y firma/aprovisionamiento válido. En HTTP local LAN, /install ofrece descarga directa de .ipa y guía de sideload junto a /manifest.plist (usable tras un túnel HTTPS), mientras --target ios-sim instala y lanza directamente vía xcrun simctl.',
				},
			],
		},
	],
};

export const TESTING_DOC: DocPageSpec = {
	slug: 'testing',
	groupId: 'delivery',
	eyebrowEn: 'Quality & Verification',
	eyebrowEs: 'Calidad y Verificación',
	titleEn: 'Testing, Conformance & E2E Automation',
	titleEs: 'Pruebas, Conformidad y Automatización E2E',
	shortTitleEn: 'Testing & E2E',
	shortTitleEs: 'Pruebas y E2E',
	descriptionEn:
		'Headless unit testing with runtime.MockBackend, PluginTestHarness, @vulpi-apps/test, W3C WebKitWebDriver E2E with @vulpi-apps/automation, and vulpi-apps/conformance.',
	descriptionEs:
		'Pruebas unitarias sin pantalla con runtime.MockBackend, PluginTestHarness, @vulpi-apps/test, E2E con WebKitWebDriver mediante @vulpi-apps/automation y vulpi-apps/conformance.',
	keywords:
		'testing mockbackend headless webkitwebdriver e2e automation conformance plugintestharness v test @vulpi-apps/test @vulpi-apps/automation dez',
	sections: [
		{
			id: 'mock-backend',
			headingEn: '1. Fast Headless V Tests with runtime.MockBackend',
			headingEs: '1. Pruebas rápidas en V sin pantalla con runtime.MockBackend',
			blocks: [
				{
					type: 'p',
					en: 'Factor your app initialization into `build_app(backend runtime.Backend)` so you can test capability grants, IPC handlers, storage persistence across restarts, and error paths in milliseconds using `runtime.MockBackend` — without launching a GUI display server.',
					es: 'Extrae la inicialización de tu app en `build_app(backend runtime.Backend)` para probar permisos, manejadores IPC, persistencia entre reinicios y casos de error en milisegundos con `runtime.MockBackend` — sin abrir un servidor gráfico.',
				},
				{
					type: 'code',
					lang: 'v',
					filename: 'app_test.v — Headless capability & IPC test',
					code: `import vulpi.ipc
import vulpi.runtime

fn test_granted_command_and_ungranted_denial() {
	mut mock := runtime.new_mock_backend()
	mut app := build_app(mock)!

	// Granted command succeeds
	res := app.dispatch('main', ipc.new_message('1', 'app.ping', '{}'))!
	assert res.contains('"pong":true')

	// Ungranted command fails closed
	if _ := app.dispatch('main', ipc.new_message('2', 'fs.read', '{"path":"/etc/passwd"}')) {
		assert false, 'expected capability denial'
	}
}`,
				},
			],
		},
		{
			id: 'webdriver-e2e',
			headingEn: '2. Live WebView E2E with WebKitWebDriver & @vulpi-apps/automation',
			headingEs: '2. E2E en WebView real con WebKitWebDriver y @vulpi-apps/automation',
			blocks: [
				{
					type: 'p',
					en: 'Vulpi wires Linux WebKitGTK 4.1 automation sessions (`is-controlled-by-automation` + `WebKitAutomationSession`) so `@vulpi-apps/automation` can drive your real compiled binary via W3C WebDriver — including async `invoke` and `emit` round-trips, DOM assertions, and Xvfb CI runs.',
					es: 'Vulpi conecta sesiones de automatización WebKitGTK 4.1 en Linux (`is-controlled-by-automation` + `WebKitAutomationSession`) para que `@vulpi-apps/automation` controle tu binario real vía W3C WebDriver — incluyendo `invoke`/`emit` asíncronos, aserciones DOM y ejecución en CI con Xvfb.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Running headless V tests and WebDriver E2E in CI',
					code: `# Run all V unit & MockBackend tests
npx vulpi test .

# Run WebKitWebDriver E2E suite under Xvfb on Linux CI
xvfb-run -a npm run test:e2e`,
				},
			],
		},
		{
			id: 'conformance-dez',
			headingEn: '3. Cross-Repo Conformance & Real-App Proof (Dez & Veasel)',
			headingEs: '3. Conformidad entre repositorios y pruebas en apps reales (Dez y Veasel)',
			blocks: [
				{
					type: 'list',
					items: [
						{
							leadEn: 'vulpi-apps/conformance:',
							leadEs: 'vulpi-apps/conformance:',
							textEn: 'Enforces cross-repository standards across the Vulpi org: 40-char Action SHA pinning, schema parity, and version alignment.',
							textEs: 'Verifica estándares en toda la organización Vulpi: fijación SHA de 40 caracteres en Actions, paridad de esquemas y alineación de versiones.',
						},
						{
							leadEn: 'Real-world validation:',
							leadEs: 'Validación en aplicaciones reales:',
							textEn: 'Dez (migrated from Tauri v2 with 37 IPC commands, sidecars, and confinement) and Veasel (migrated from Electron with 546/546 CI tests passing) continuously validate Vulpi against production desktop workloads.',
							textEs: 'Dez (migrada desde Tauri v2 con 37 comandos IPC, sidecars y confinamiento) y Veasel (migrada desde Electron con 546/546 pruebas en CI) validan Vulpi continuamente en cargas reales.',
						},
					],
				},
			],
		},
	],
};

export const MIGRATION_DOC: DocPageSpec = {
	slug: 'migration',
	groupId: 'delivery',
	eyebrowEn: 'Migration Guides',
	eyebrowEs: 'Guías de Migración',
	titleEn: 'Migrating from Tauri, Electron & Wails',
	titleEs: 'Migrar desde Tauri, Electron y Wails',
	shortTitleEn: 'Migration Guides',
	shortTitleEs: 'Guías de migración',
	descriptionEn:
		'Automated scaffolding with vulpi migrate, concrete API mappings from Tauri v2, Electron, and Wails v2, and verified Dez case-study metrics.',
	descriptionEs:
		'Migración asistida con vulpi migrate, equivalencias concretas de API desde Tauri v2, Electron y Wails v2, y métricas verificadas del caso Dez.',
	keywords:
		'migrate migration tauri electron wails neutralino vulpi migrate api mapping invoke preload ipcRenderer dez benchmark comparison ai agent skills claude cursor antigravity opencode codex windsurf',
	sections: [
		{
			id: 'ai-agent-skills',
			headingEn: '1. Migrate with AI Agent Skills',
			headingEs: '1. Migrar con AI Agent Skills',
			blocks: [
				{
					type: 'p',
					en: 'Give your AI coding agent (Claude Code, Cursor, Antigravity, OpenCode, Codex, Windsurf, or `agent-toolkit`) official Vulpi playbooks in one command:',
					es: 'Dale a tu agente de código IA (Claude Code, Cursor, Antigravity, OpenCode, Codex, Windsurf o `agent-toolkit`) los playbooks oficiales de Vulpi en un solo comando:',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Install official Vulpi Agent Skills',
					code: `# 1-command install via skills CLI
npx skills add vulpi-apps/vulpi

# Or install manually into .agents/skills/ (project) or ~/.agents/skills/ (global)
git clone --depth 1 https://github.com/vulpi-apps/vulpi.git /tmp/vulpi
mkdir -p .agents/skills
cp -r /tmp/vulpi/skills/* .agents/skills/`,
				},
				{
					type: 'list',
					items: [
						{
							code: 'vulpi-migrate',
							textEn: 'Step-by-step migration playbook from Tauri, Electron, Wails, Neutralinojs, and more to Vulpi, with side-by-side API mappings and parity checklists.',
							textEs: 'Playbook paso a paso para migrar desde Tauri, Electron, Wails, Neutralinojs y más a Vulpi, con tablas de equivalencia API y checklist de paridad.',
						},
						{
							code: 'vulpi-build',
							textEn: 'Idiomatic patterns for scaffolding, typed IPC, deny-by-default capabilities, MockBackend unit tests, bundling, and Ed25519 updates.',
							textEs: 'Patrones idiomáticos para scaffolding, IPC tipado, capacidades denegadas por defecto, tests MockBackend, empaquetado y actualizaciones Ed25519.',
						},
						{
							code: 'vulpi-security',
							textEn: 'Security review checklist for capabilities, IPC origins, navigation_filter and CSP, symlink-safe FS, sidecar confinement, and open_with allowlists.',
							textEs: 'Checklist de auditoría de seguridad para capacidades, orígenes IPC, navigation_filter y CSP, FS seguro contra symlinks, confinamiento de sidecars y allowlists open_with.',
						},
					],
				},
				{
					type: 'callout',
					tone: 'fox',
					titleEn: 'Ready-to-paste prompts & OSS Migration Program',
					titleEs: 'Prompts listos para copiar y Programa de Migración OSS',
					bodyEn: 'See the full AI Agent Skills section on the Migration Guides page for ready-to-paste prompts, or apply to the Open-Source Migration Program if you want the Vulpi team to build the migration PR for your OSS project.',
					bodyEs: 'Consulta la sección completa de AI Agent Skills en las Guías de Migración para prompts listos para copiar, o postúlate al Programa de Migración Open Source si quieres que el equipo de Vulpi construya el PR de migración.',
					linkHref: 'migrate/#ai-agent-skills',
					linkLabelEn: 'Open AI Agent Skills Guide →',
					linkLabelEs: 'Abrir guía de AI Agent Skills →',
				},
			],
		},
		{
			id: 'vulpi-migrate-cli',
			headingEn: '2. Automated Analysis with npx vulpi migrate',
			headingEs: '2. Análisis automático con npx vulpi migrate',
			blocks: [
				{
					type: 'p',
					en: 'Install `@vulpi-apps/cli` (dev) and `@vulpi-apps/api`, then run `npx vulpi migrate` against an existing Tauri, Electron, Wails, or Neutralinojs repository to inspect your configuration and generate typed `vulpi.config.json` and `vulpi.capabilities.json` manifests with `$schema` headers. Because `@vulpi-apps/cli` ships the prebuilt native binary with zero `postinstall` scripts, `migrate` and `check` work immediately without V installed.',
					es: 'Instala `@vulpi-apps/cli` (dev) y `@vulpi-apps/api`, y ejecuta `npx vulpi migrate` sobre un proyecto existente de Tauri, Electron, Wails o Neutralinojs para inspeccionar su configuración y generar manifiestos tipados `vulpi.config.json` y `vulpi.capabilities.json` con cabeceras `$schema`. Como `@vulpi-apps/cli` incluye el binario nativo precompilado sin scripts `postinstall`, `migrate` y `check` funcionan al instante sin tener V instalado.',
				},
				{
					type: 'code',
					lang: 'bash',
					filename: 'Install npm packages, inspect, and generate Vulpi manifests',
					code: `npm install --save-dev @vulpi-apps/cli
npm install @vulpi-apps/api

# Dry-run analysis (prints migration report without modifying files)
npx vulpi migrate . --from tauri

# Write generated vulpi.config.json & vulpi.capabilities.json
npx vulpi migrate . --from electron --write
npx vulpi check .`,
				},
			],
		},
		{
			id: 'api-mapping',
			headingEn: '3. Concrete API Mapping',
			headingEs: '3. Equivalencias concretas de API',
			blocks: [
				{
					type: 'table',
					captionEn: 'Frontend & backend concept mapping across Tauri v2, Electron, Wails v2, and Vulpi',
					captionEs: 'Equivalencias de frontend y backend entre Tauri v2, Electron, Wails v2 y Vulpi',
					headersEn: ['Concept', 'Tauri v2', 'Electron', 'Vulpi'],
					headersEs: ['Concepto', 'Tauri v2', 'Electron', 'Vulpi'],
					rows: [
						{
							cells: [
								{ en: 'Frontend RPC', es: 'RPC frontend' },
								{ en: '@tauri-apps/api/core invoke()', code: true },
								{ en: 'ipcRenderer.invoke() + preload', code: true },
								{ en: '@vulpi-apps/api invoke()', code: true },
							],
						},
						{
							cells: [
								{ en: 'Binary transfer', es: 'Transferencia binaria' },
								{ en: 'IPC Raw / ArrayBuffer', code: true },
								{ en: 'Buffer over structured clone', code: true },
								{ en: 'invokeBinary() / vulpi://ipc-bin/', code: true },
							],
						},
						{
							cells: [
								{ en: 'Permissions', es: 'Permisos' },
								{ en: 'capabilities/*.json ACL', code: true },
								{ en: 'Manual preload allowlist', code: true },
								{ en: 'vulpi.capabilities.json (deny-by-default)', code: true },
							],
						},
						{
							cells: [
								{ en: 'Media streaming', es: 'Streaming multimedia' },
								{ en: 'asset:// protocol', code: true },
								{ en: 'protocol.handle()', code: true },
								{ en: 'asset:// (206 Range) + GrantRegistry', code: true },
							],
						},
						{
							cells: [
								{ en: 'Sidecar processes', es: 'Procesos sidecar' },
								{ en: 'tauri-plugin-shell', code: true },
								{ en: 'child_process.spawn()', code: true },
								{ en: 'vulpi.plugins.sidecar + OS confinement', code: true },
							],
						},
					],
				},
			],
		},
		{
			id: 'dez-case-study',
			headingEn: '4. Real-App Case Study: Migrating Dez from Tauri v2 to Vulpi',
			headingEs: '4. Caso real: Migrar Dez de Tauri v2 a Vulpi',
			blocks: [
				{
					type: 'p',
					en: `Dez is a full production desktop app with 37 IPC commands, bundled sidecars (deno, ffmpeg, ffprobe), OS confinement, and custom protocols. Measured sequentially on the exact same GitHub Actions \`ubuntu-24.04\` runner (run \`${DEZ_BLOG_STATS.runId}\`):`,
					es: `Dez es una aplicación de escritorio real con 37 comandos IPC, sidecars embebidos (deno, ffmpeg, ffprobe), confinamiento del SO y protocolos personalizados. Medida secuencialmente en el mismo runner de GitHub Actions \`ubuntu-24.04\` (run \`${DEZ_BLOG_STATS.runId}\`):`,
				},
				{
					type: 'table',
					captionEn: 'Dez: Tauri v2 baseline vs Vulpi migrated (same ubuntu-24.04 CI runner)',
					captionEs: 'Dez: línea base Tauri v2 frente a migración Vulpi (mismo runner ubuntu-24.04)',
					headersEn: ['Metric', 'Dez (Tauri v2)', 'Dez (Vulpi)', 'Improvement'],
					headersEs: ['Métrica', 'Dez (Tauri v2)', 'Dez (Vulpi)', 'Mejora'],
					rows: [
						{ cells: [{ en: 'Combined dev + release build cache', es: 'Caché combinado dev + release' }, { en: DEZ_BLOG_STATS.combinedCacheTauri, code: true }, { en: DEZ_BLOG_STATS.combinedCacheVulpi, code: true }, { en: `${DEZ_BLOG_STATS.combinedCacheRatio} smaller`, es: `${DEZ_BLOG_STATS.combinedCacheRatio} menor`, pill: 'fox' }] },
						{ cells: [{ en: 'Clean release build cache', es: 'Caché release limpio' }, { en: DEZ_BLOG_STATS.cleanCacheTauri, code: true }, { en: DEZ_BLOG_STATS.cleanCacheVulpi, code: true }, { en: `${DEZ_BLOG_STATS.cleanCacheRatio} smaller`, es: `${DEZ_BLOG_STATS.cleanCacheRatio} menor`, pill: 'fox' }] },
						{ cells: [{ en: 'Stripped native binary', es: 'Binario nativo sin símbolos' }, { en: DEZ_BLOG_STATS.binaryTauri, code: true }, { en: DEZ_BLOG_STATS.binaryVulpi, code: true }, { en: `${DEZ_BLOG_STATS.binaryRatio} smaller`, es: `${DEZ_BLOG_STATS.binaryRatio} menor`, pill: 'ok' }] },
						{ cells: [{ en: 'Clean release build time', es: 'Tiempo de compilación release' }, { en: DEZ_BLOG_STATS.cleanBuildTauri, code: true }, { en: DEZ_BLOG_STATS.cleanBuildVulpi, code: true }, { en: `${DEZ_BLOG_STATS.cleanBuildRatio} faster`, es: `${DEZ_BLOG_STATS.cleanBuildRatio} más rápido`, pill: 'ok' }] },
						{ cells: [{ en: 'Startup to visible window', es: 'Arranque hasta ventana visible' }, { en: DEZ_BLOG_STATS.startupTauri, code: true }, { en: DEZ_BLOG_STATS.startupVulpi, code: true }, { en: '11.8% faster', es: '11.8% más rápido', pill: 'info' }] },
						{ cells: [{ en: 'WebDriver E2E IPC throughput', es: 'Rendimiento IPC E2E WebDriver' }, { en: DEZ_BLOG_STATS.ipcTauri, code: true }, { en: DEZ_BLOG_STATS.ipcVulpi, code: true }, { en: '+41.8% faster', es: '+41.8% más rápido', pill: 'info' }] },
					],
				},
			],
		},
	],
};
