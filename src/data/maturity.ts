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
		levelLabelEn: '6 — Platform verified',
		levelLabelEs: '6 — Verificado en plataforma',
		evidenceEn: 'Unit tests, headless no-display error handling, live window creation, and bridge-probe live dispatch (os.info granted, fs.read denied).',
		evidenceEs: 'Pruebas unitarias, manejo sin pantalla, creación de ventana en vivo y prueba bridge-probe (os.info permitido, fs.read denegado).',
	},
	{
		areaEn: 'macOS WKWebView backend',
		areaEs: 'Backend WKWebView en macOS',
		level: 6,
		levelLabelEn: '6 — Platform verified',
		levelLabelEs: '6 — Verificado en plataforma',
		evidenceEn: 'Objective-C Cocoa + WKWebView backend verified on macos-15 CI (compile, link, unit tests, and live darwin runtime bridge dispatch).',
		evidenceEs: 'Backend Objective-C Cocoa + WKWebView verificado en CI macos-15 (compilación, enlace, pruebas y despacho en vivo).',
	},
	{
		areaEn: 'Windows WebView2 backend',
		areaEs: 'Backend WebView2 en Windows',
		level: 6,
		levelLabelEn: '6 — Platform verified',
		levelLabelEs: '6 — Verificado en plataforma',
		evidenceEn: 'C++17 Win32 + WebView2 COM shim with dynamic WebView2Loader.dll verified on windows-2022 CI and live bridge dispatch smoke.',
		evidenceEs: 'Shim C++17 Win32 + WebView2 COM con WebView2Loader.dll verificado en CI windows-2022 y prueba de puente en vivo.',
	},
	{
		areaEn: 'Core Runtime (capabilities, ipc, platform, window)',
		areaEs: 'Núcleo (capabilities, ipc, platform, window)',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'Deny-by-default PermissionSet enforcement, typed IPC Router dispatch, window lifecycle, and MockBackend unit tests.',
		evidenceEs: 'Control PermissionSet denegado por defecto, enrutamiento IPC tipado, ciclo de ventana y pruebas con MockBackend.',
	},
	{
		areaEn: 'CLI (doctor, info, capabilities, build, dev, check, bundle, completion, inspect)',
		areaEs: 'CLI (doctor, info, capabilities, build, dev, check, bundle, completion, inspect)',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'Unit tested across subcommands, deterministic --json inspection, bash/zsh completions, and Linux .deb packaging via dpkg-deb.',
		evidenceEs: 'Pruebas unitarias por subcomando, inspección --json determinista, autocompletado bash/zsh y empaquetado .deb con dpkg-deb.',
	},
	{
		areaEn: 'Plugins, Bundler & Ed25519 Signed Updater',
		areaEs: 'Plugins, Empaquetador y Actualizador Ed25519',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: '12 official plugin modules with path containment & secret redaction; Linux/macOS/Windows bundle materializers; Ed25519 signed-manifest verification.',
		evidenceEs: '12 módulos de plugins con contención de rutas y redacción de secretos; empaquetadores Linux/macOS/Windows; verificación Ed25519.',
	},
	{
		areaEn: 'TypeScript SDK & Tooling (@vulpi-apps/*)',
		areaEs: 'SDK TypeScript y herramientas (@vulpi-apps/*)',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'Workspace packages (@vulpi-apps/api, cli, vite-plugin, test, plugin-sdk, automation, plugins) verified via node --test and clean-env tarballs.',
		evidenceEs: 'Paquetes de espacio de trabajo (@vulpi-apps/api, cli, vite-plugin, test, plugin-sdk, automation, plugins) probados con node --test.',
	},
	{
		areaEn: 'Create-Vlang-App & Create-Node-App Starters',
		areaEs: 'Plantillas Create-Vlang-App y Create-Node-App',
		level: 5,
		levelLabelEn: '5 — Integration tested',
		levelLabelEs: '5 — Pruebas de integración',
		evidenceEn: 'First-class Vulpi templates in Create-Vlang-App and Create-Node-App driving real vulpi.runtime and frontend Vite toolchains.',
		evidenceEs: 'Plantillas oficiales en Create-Vlang-App y Create-Node-App conectadas a vulpi.runtime y Vite.',
	},
	{
		areaEn: 'Desktop System Tray',
		areaEs: 'Bandeja del sistema de escritorio',
		level: 3,
		levelLabelEn: '3 — Implemented',
		levelLabelEs: '3 — Implementado',
		evidenceEn: 'Opt-in XEmbed (X11), D-Bus StatusNotifierItem (Wayland), NSStatusItem (macOS), and Shell_NotifyIconW (Windows) backends.',
		evidenceEs: 'Backends opcionales XEmbed (X11), StatusNotifierItem (Wayland), NSStatusItem (macOS) y Shell_NotifyIconW (Windows).',
	},
	{
		areaEn: 'Mobile (Android & iOS) and Optional CEF',
		areaEs: 'Móvil (Android e iOS) y CEF opcional',
		level: 2,
		levelLabelEn: '2 — Designed',
		levelLabelEs: '2 — Diseñado',
		evidenceEn: 'Architecture contracts and C-codegen scaffolding in place; default desktop builds remain 100% OS webview with zero Chromium dependency.',
		evidenceEs: 'Contratos arquitectónicos y andamiaje de generación C; las compilaciones por defecto permanecen 100% sobre WebView del SO.',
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
		statusEn: 'Platform verified (X11 & Wayland-ready)',
		statusEs: 'Verificado en plataforma (X11 y soporte Wayland)',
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
		notesEn: 'Objective-C shim compiled with clang; links Cocoa and WebKit frameworks with Info.plist and .app bundle materializer.',
		notesEs: 'Shim en Objective-C compilado con clang; enlaza Cocoa y WebKit con generador de Info.plist y paquete .app.',
	},
	{
		id: 'windows',
		nameEn: 'Windows 10 / 11 (x64 / arm64)',
		nameEs: 'Windows 10 / 11 (x64 / arm64)',
		renderer: 'WebView2 (Edge Chromium)',
		level: 6,
		statusEn: 'Platform verified on windows-2022 CI',
		statusEs: 'Verificado en CI windows-2022',
		notesEn: 'C++17 shim loading WebView2Loader.dll dynamically. Bundled applications distribute WebView2Loader.dll beside the executable.',
		notesEs: 'Shim C++17 con carga dinámica de WebView2Loader.dll. Las aplicaciones empaquetadas incluyen WebView2Loader.dll junto al ejecutable.',
	},
	{
		id: 'android-ios',
		nameEn: 'Android & iOS',
		nameEs: 'Android e iOS',
		renderer: 'Android WebView / UIKit WKWebView (planned)',
		level: 2,
		statusEn: 'Architectural contracts — explicit UnsupportedError at runtime',
		statusEs: 'Contratos arquitectónicos — UnsupportedError explícito en ejecución',
		notesEn: 'Transport contracts and V C-codegen scaffolding defined. Device toolchains (NDK/Xcode) remain on the roadmap.',
		notesEs: 'Contratos de transporte y generación C definidos. Las cadenas de compilación móvil (NDK/Xcode) forman parte de la hoja de ruta.',
	},
	{
		id: 'cef',
		nameEn: 'Managed Chromium / CEF (Optional)',
		nameEs: 'Chromium / CEF gestionado (Opcional)',
		renderer: 'Chromium Embedded Framework (opt-in)',
		level: 2,
		statusEn: 'Opt-in architecture behind RendererKind capability discovery',
		statusEs: 'Arquitectura opcional detrás de descubrimiento RendererKind',
		notesEn: 'Default Vulpi builds remain 100% OS-webview and zero-Chromium so optional CEF never inflates default binary size.',
		notesEs: 'Las compilaciones por defecto de Vulpi permanecen 100% sobre WebView del sistema sin Chromium integrado.',
	},
];
