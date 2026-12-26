import { SITE_CONFIG } from './site';

export interface MaturityRow {
	areaEn: string;
	areaEs: string;
	level: number;
	levelLabelEn: string;
	levelLabelEs: string;
	evidenceEn: string;
	evidenceEs: string;
}

export const MATURITY_SCALE = [
	{ level: 1, en: 'Not started', es: 'No iniciado' },
	{ level: 2, en: 'Designed', es: 'Diseñado' },
	{ level: 3, en: 'Implemented', es: 'Implementado' },
	{ level: 4, en: 'Unit tested', es: 'Pruebas unitarias' },
	{ level: 5, en: 'Integration tested', es: 'Pruebas de integración' },
	{ level: 6, en: 'Platform verified', es: 'Verificado en plataforma' },
	{ level: 7, en: 'Security reviewed', es: 'Revisión de seguridad' },
	{ level: 8, en: 'Documented', es: 'Documentado' },
	{ level: 9, en: 'Released', es: 'Publicado' },
	{ level: 10, en: 'Production validated', es: 'Validado en producción' },
] as const;

export const MATURITY_ROWS: MaturityRow[] = [
	{
		areaEn: 'Linux WebKitGTK webview + bridge',
		areaEs: 'WebView WebKitGTK en Linux + puente',
		level: 6,
		levelLabelEn: '6 · Platform verified',
		levelLabelEs: '6 · Verificado en plataforma',
		evidenceEn: 'Unit tests, headless NoDisplayError handling, live window creation, bridge-probe dispatch, and E2E RTT + PSS benchmarks',
		evidenceEs: 'Pruebas unitarias, manejo NoDisplayError sin pantalla, ventana en vivo, bridge-probe y benchmarks E2E de RTT y PSS',
	},
	{
		areaEn: 'macOS WKWebView backend',
		areaEs: 'Backend WKWebView en macOS',
		level: 6,
		levelLabelEn: '6 · Platform verified',
		levelLabelEs: '6 · Verificado en plataforma',
		evidenceEn: 'Objective-C Cocoa + WKWebView backend verified on macos-15 CI (compile, link, unit tests, and live darwin bridge dispatch)',
		evidenceEs: 'Backend Objective-C Cocoa + WKWebView verificado en CI macos-15 (compilación, enlace, pruebas y despacho en vivo)',
	},
	{
		areaEn: 'Windows WebView2 backend',
		areaEs: 'Backend WebView2 en Windows',
		level: 6,
		levelLabelEn: '6 · Platform verified',
		levelLabelEs: '6 · Verificado en plataforma',
		evidenceEn: 'C++17 Win32 + WebView2 COM shim with dynamic WebView2Loader.dll verified on windows-2022 CI and live bridge dispatch',
		evidenceEs: 'Shim C++17 Win32 + WebView2 COM con WebView2Loader.dll verificado en CI windows-2022 y puente en vivo',
	},
	{
		areaEn: 'Core Runtime (capabilities, ipc, platform, window, confinement)',
		areaEs: 'Núcleo (capabilities, ipc, platform, window, confinement)',
		level: 4,
		levelLabelEn: '4 · Unit tested',
		levelLabelEs: '4 · Pruebas unitarias',
		evidenceEn: 'Deny-by-default PermissionSet + GrantRegistry, vlib/x/verify exhaustive proofs (96/96 capability states and multi-window lifecycle liveness), vlib/quick property tests, json2.decode_standard/encode_append IPC, vlib/simd HTTP header scanning, @[noalloc] parsers, vlib/x/secret, crypto.subtle.secure_zero, and szip.untrusted_limits()',
		evidenceEs: 'PermissionSet denegado por defecto + GrantRegistry, pruebas exhaustivas vlib/x/verify (96/96 estados de capacidades y vivacidad multiventana), pruebas de propiedades vlib/quick, IPC con json2.decode_standard/encode_append, escaneo HTTP con vlib/simd, parsers @[noalloc], vlib/x/secret, crypto.subtle.secure_zero y szip.untrusted_limits()',
	},
	{
		areaEn: 'Native CLI (cmd/vulpi), QR Dev Server & Linux .deb Smoke',
		areaEs: 'CLI nativo (cmd/vulpi), servidor QR móvil y prueba .deb Linux',
		level: 5,
		levelLabelEn: '5 · Integration tested',
		levelLabelEs: '5 · Pruebas de integración',
		evidenceEn: '24+ CLI commands (incl. build --target, dev --target with pure-V ISO/IEC 18004 QR install flow, schema, check, migrate, bundle, package, codegen) plus live dpkg -i -> Xvfb launch -> dpkg -r .deb check on ubuntu-24.04',
		evidenceEs: 'Más de 24 comandos CLI (incl. build --target, dev --target con flujo QR ISO/IEC 18004 en V puro, schema, check, migrate, bundle, package, codegen) y verificación dpkg -i -> Xvfb -> dpkg -r en ubuntu-24.04',
	},
	{
		areaEn: 'Plugins, Desktop/Mobile Bundler & Ed25519 Signed Updater',
		areaEs: 'Plugins, Empaquetador Desktop/Móvil y Actualizador Ed25519',
		level: 4,
		levelLabelEn: '4 · Unit tested',
		levelLabelEs: '4 · Pruebas unitarias',
		evidenceEn: '103 typed IPC CommandSpecs, streaming HTTP + SSRF guards, desktop installers (.deb/AppImage/RPM/.app/.dmg/.pkg/NSIS/MSI) + Android APK/AAB + iOS Simulator .app/.ipa packagers + SBOMs, and Ed25519 signed updates',
		evidenceEs: '103 CommandSpecs IPC tipados, HTTP en streaming con protección SSRF, instaladores desktop (.deb/AppImage/RPM/.app/.dmg/.pkg/NSIS/MSI) + Android APK/AAB + iOS Simulator .app/.ipa + SBOMs y actualizador Ed25519',
	},
	{
		areaEn: 'TypeScript SDK & Tooling (@vulpi-apps/*)',
		areaEs: 'SDK TypeScript y herramientas (@vulpi-apps/*)',
		level: 4,
		levelLabelEn: '4 · Unit tested',
		levelLabelEs: '4 · Pruebas unitarias',
		evidenceEn: 'Workspace packages (@vulpi-apps/cli, api, vite-plugin, test, plugin-sdk, automation, plugins) verified via node --test and tarball checks',
		evidenceEs: 'Paquetes (@vulpi-apps/cli, api, vite-plugin, test, plugin-sdk, automation, plugins) probados con node --test y tarballs',
	},
	{
		areaEn: 'Distribution (GitHub Releases, Homebrew, AUR, npm, GitHub Action, CVA & CNA)',
		areaEs: 'Distribución (GitHub Releases, Homebrew, AUR, npm, GitHub Action, CVA y CNA)',
		level: 5,
		levelLabelEn: '5 · Integration tested',
		levelLabelEs: '5 · Pruebas de integración',
		evidenceEn: `${SITE_CONFIG.latestTag} cross-platform binaries, live @vulpi-apps/*@${SITE_CONFIG.npmVersion} on npm, Homebrew tap (vulpi-apps/tap), live AUR (vulpi & vulpi-bin), vulpi-apps/action@v1, create-vlang-app@0.2.4, and Create-Node-App`,
		evidenceEs: `Binarios ${SITE_CONFIG.latestTag} multiplataforma, @vulpi-apps/*@${SITE_CONFIG.npmVersion} en npm, Homebrew tap (vulpi-apps/tap), AUR vivo (vulpi y vulpi-bin), vulpi-apps/action@v1, create-vlang-app@0.2.4 y Create-Node-App`,
	},
	{
		areaEn: 'Desktop System Tray',
		areaEs: 'Bandeja del sistema de escritorio',
		level: 3,
		levelLabelEn: '3 · Implemented',
		levelLabelEs: '3 · Implementado',
		evidenceEn: 'Opt-in XEmbed (X11), D-Bus StatusNotifierItem (Wayland), NSStatusItem (macOS), and Shell_NotifyIconW (Windows) backends',
		evidenceEs: 'Backends opcionales XEmbed (X11), StatusNotifierItem (Wayland), NSStatusItem (macOS) y Shell_NotifyIconW (Windows)',
	},
	{
		areaEn: 'Mobile (Android & iOS) WebViews, Packaging & QR Dev',
		areaEs: 'Móvil (Android e iOS) WebViews, Empaquetado y Dev QR',
		level: 4,
		levelLabelEn: '4 · Unit tested',
		levelLabelEs: '4 · Pruebas unitarias',
		evidenceEn: 'Android WebView JNI (APK/AAB via NDK clang, javac, d8, aapt2, apksigner), iOS UIKit WKWebView (Simulator .app via simctl + pure-V .ipa), pure-V QR encoder, and token-gated MobileDevServer; physical device & store signing external',
		evidenceEs: 'Android WebView JNI (APK/AAB con NDK clang, javac, d8, aapt2, apksigner), iOS UIKit WKWebView (Simulator .app con simctl + .ipa puro en V), codificador QR y MobileDevServer con token; dispositivos físicos y firmas de tienda son externos',
	},
	{
		areaEn: 'Optional Managed Chromium / CEF',
		areaEs: 'Chromium / CEF gestionado opcional',
		level: 2,
		levelLabelEn: '2 · Designed',
		levelLabelEs: '2 · Diseñado',
		evidenceEn: 'Capability discovery (RendererKind.cef) and _d_cef.v / _notd_cef.v scaffolding; default desktop and mobile builds stay 100% OS-native webview with zero Chromium',
		evidenceEs: 'Descubrimiento de capacidades (RendererKind.cef) y base _d_cef.v / _notd_cef.v; las compilaciones por defecto permanecen 100% sobre WebView del SO sin Chromium',
	},
];

export interface PlatformDetail {
	id: string;
	nameEn: string;
	nameEs: string;
	renderer: string;
	level: number;
	statusEn: string;
	statusEs: string;
	notesEn: string;
	notesEs: string;
}

export const PLATFORM_DETAILS: PlatformDetail[] = [
	{
		id: 'linux',
		nameEn: 'Linux (x86_64 / arm64)',
		nameEs: 'Linux (x86_64 / arm64)',
		renderer: 'WebKitGTK 4.1 (GTK 3)',
		level: 6,
		statusEn: 'Platform verified (X11 & Wayland-ready + .deb smoke)',
		statusEs: 'Verificado en plataforma (X11 y Wayland + prueba .deb)',
		notesEn: 'Requires gtk+-3.0 and webkit2gtk-4.1 development headers for native compilation. Headless hosts fail cleanly with NoDisplayError.',
		notesEs: 'Requiere cabeceras de desarrollo gtk+-3.0 y webkit2gtk-4.1 para compilar. Entornos sin pantalla fallan de forma explícita con NoDisplayError.',
	},
	{
		id: 'macos',
		nameEn: 'macOS (Apple Silicon / Intel)',
		nameEs: 'macOS (Apple Silicon / Intel)',
		renderer: 'WKWebView (Cocoa / WebKit)',
		level: 6,
		statusEn: 'Platform verified on macos-15 CI',
		statusEs: 'Verificado en CI macos-15',
		notesEn: 'Objective-C shim compiled with clang; links Cocoa and WebKit frameworks with Info.plist, .app, .dmg, and .pkg packaging',
		notesEs: 'Shim en Objective-C compilado con clang; enlaza Cocoa y WebKit con empaquetado .app, .dmg y .pkg',
	},
	{
		id: 'windows',
		nameEn: 'Windows 10 / 11 (x64 / arm64)',
		nameEs: 'Windows 10 / 11 (x64 / arm64)',
		renderer: 'WebView2 (Edge Chromium)',
		level: 6,
		statusEn: 'Platform verified on windows-2022 CI',
		statusEs: 'Verificado en CI windows-2022',
		notesEn: 'C++17 shim loading WebView2Loader.dll dynamically. Bundled applications distribute WebView2Loader.dll beside the executable (NSIS/MSI supported).',
		notesEs: 'Shim C++17 con carga dinámica de WebView2Loader.dll. Las aplicaciones incluyen WebView2Loader.dll junto al ejecutable (NSIS/MSI soportados).',
	},
	{
		id: 'android-ios',
		nameEn: 'Android & iOS (Mobile)',
		nameEs: 'Android e iOS (Móvil)',
		renderer: 'Android WebView (JNI) / iOS UIKit WKWebView',
		level: 4,
		statusEn: 'Implemented & CI-verified (APK, iOS Simulator .app, .ipa); physical device QA external',
		statusEs: 'Implementado y verificado en CI (APK, iOS Simulator .app, .ipa); QA en dispositivo físico externo',
		notesEn: 'Compiles V via -os android (NDK clang -> libvulpi_app.so + aapt2/d8/apksigner APK) and -os ios (Objective-C/C split -> Simulator .app via simctl + pure-V compress.szip .ipa), plus vulpi dev --target QR LAN install server',
		notesEs: 'Compila V vía -os android (NDK clang -> libvulpi_app.so + APK aapt2/d8/apksigner) y -os ios (Objective-C/C -> Simulator .app con simctl + .ipa puro en V con compress.szip), más servidor QR LAN vulpi dev --target',
	},
	{
		id: 'cef',
		nameEn: 'Managed Chromium / CEF (Optional)',
		nameEs: 'Chromium / CEF gestionado (Opcional)',
		renderer: 'Chromium Embedded Framework (opt-in)',
		level: 2,
		statusEn: 'Opt-in architecture behind RendererKind capability discovery',
		statusEs: 'Arquitectura opcional detrás de descubrimiento RendererKind',
		notesEn: 'Default Vulpi builds remain 100% OS-webview and zero-Chromium so optional CEF never inflates default binary size',
		notesEs: 'Las compilaciones por defecto de Vulpi permanecen 100% sobre WebView del sistema sin Chromium integrado',
	},
];
