export interface AdrEntry {
	id: string;
	num: string;
	slug: string;
	statusEn: string;
	statusEs: string;
	titleEn: string;
	titleEs: string;
	summaryEn: string;
	summaryEs: string;
	url: string;
}

export const ADRS: AdrEntry[] = [
	{
		id: 'ADR-0001',
		num: '0001',
		slug: 'vulpi-definition',
		statusEn: 'Accepted',
		statusEs: 'Aceptado',
		titleEn: 'Vulpi Definition & Core Stack',
		titleEs: 'Definición de Vulpi y pila central',
		summaryEn: 'V-native cross-platform app framework with OS system webview default, deny-by-default capabilities, and typed IPC. Not a Tauri clone; zero Rust or Go core.',
		summaryEs: 'Marco multiplataforma escrito en V con WebView del sistema por defecto, capacidades denegadas por defecto e IPC tipado. No es un clon de Tauri; sin núcleo Rust ni Go.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0001-vulpi-definition.md',
	},
	{
		id: 'ADR-0002',
		num: '0002',
		slug: 'renderer-strategy',
		statusEn: 'Accepted',
		statusEs: 'Aceptado',
		titleEn: 'Renderer Strategy (OS WebView + Optional CEF)',
		titleEs: 'Estrategia de renderizado (WebView del SO + CEF opcional)',
		summaryEn: 'Default to Linux WebKitGTK 4.1, macOS WKWebView, and Windows WebView2. Managed Chromium/CEF stays an opt-in future backend behind explicit capability discovery.',
		summaryEs: 'WebKitGTK 4.1 en Linux, WKWebView en macOS y WebView2 en Windows por defecto. Chromium/CEF gestionado permanece opcional detrás de descubrimiento de capacidades.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0002-renderer-strategy.md',
	},
	{
		id: 'ADR-0003',
		num: '0003',
		slug: 'linux-webview-ffi',
		statusEn: 'Accepted',
		statusEs: 'Aceptado',
		titleEn: 'Linux WebView FFI & Threading',
		titleEs: 'FFI WebView en Linux y concurrencia',
		summaryEn: 'Manual C declarations in .c.v guarded by #pkgconfig, main-thread execution, explicit V handle ownership, and NoDisplayError in headless environments.',
		summaryEs: 'Declaraciones C manuales en .c.v protegidas por #pkgconfig, ejecución en hilo principal, propiedad de punteros en V y NoDisplayError sin pantalla.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0003-linux-webview-ffi.md',
	},
	{
		id: 'ADR-0004',
		num: '0004',
		slug: 'capabilities-ipc',
		statusEn: 'Accepted',
		statusEs: 'Aceptado',
		titleEn: 'Deny-by-Default Capabilities & Typed IPC',
		titleEs: 'Capacidades denegadas por defecto e IPC tipado',
		summaryEn: 'Scoped per window, command, and origin; explicit deny overrides allow; path traversal rejected; IPC Router fails closed on unknown commands with correlated IDs.',
		summaryEs: 'Ámbito por ventana, comando y origen; la denegación explícita prevalece; rechazo de path traversal; IPC Router falla cerrado ante comandos desconocidos.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0004-capabilities-ipc.md',
	},
	{
		id: 'ADR-0005',
		num: '0005',
		slug: 'branding-gate',
		statusEn: 'Proposed (Active Gate)',
		statusEs: 'Propuesto (Compuerta activa)',
		titleEn: 'Branding & Domain Gate (vulpi.dev)',
		titleEs: 'Compuerta de marca y dominio (vulpi.dev)',
		summaryEn: 'vulpi.dev is operated by an unrelated third party ("Vulpine"). Vulpi keeps configurable branding and hosts documentation on https://vulpi-apps.github.io/ until trademark counsel clears Nice 9/42.',
		summaryEs: 'vulpi.dev pertenece a un tercero no relacionado ("Vulpine"). Vulpi mantiene marca configurable y aloja su portal en https://vulpi-apps.github.io/ hasta completar registro de marca.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0005-branding-gate.md',
	},
	{
		id: 'ADR-0006',
		num: '0006',
		slug: 'wkwebview-darwin-plan',
		statusEn: 'Platform Verified (Level 6)',
		statusEs: 'Verificado en plataforma (Nivel 6)',
		titleEn: 'macOS WKWebView Backend',
		titleEs: 'Backend WKWebView en macOS',
		summaryEn: 'Objective-C Cocoa + WKWebView shim linking AppKit and WebKit, verified on macos-15 CI and manual darwin runtime bridge dispatch smoke.',
		summaryEs: 'Shim Objective-C Cocoa + WKWebView enlazando AppKit y WebKit, verificado en CI macos-15 y prueba manual de despacho en vivo.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0006-wkwebview-darwin-plan.md',
	},
	{
		id: 'ADR-0007',
		num: '0007',
		slug: 'webview2-windows-plan',
		statusEn: 'Platform Verified (Level 6)',
		statusEs: 'Verificado en plataforma (Nivel 6)',
		titleEn: 'Windows WebView2 Backend',
		titleEs: 'Backend WebView2 en Windows',
		summaryEn: 'C++17 Win32 + WebView2 COM shim with dynamic WebView2Loader.dll loading, verified on windows-2022 CI and manual windows-smoke runtime dispatch.',
		summaryEs: 'Shim C++17 Win32 + WebView2 COM con carga dinámica de WebView2Loader.dll, verificado en CI windows-2022 y prueba manual windows-smoke.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0007-webview2-windows-plan.md',
	},
	{
		id: 'ADR-0008',
		num: '0008',
		slug: 'signed-updater',
		statusEn: 'Unit Tested (Level 4)',
		statusEs: 'Pruebas unitarias (Nivel 4)',
		titleEn: 'Ed25519 Signed Manifest Updater',
		titleEs: 'Actualizador con manifiestos firmados Ed25519',
		summaryEn: 'Mandatory Ed25519 signature verification over update manifests before download, SHA-256 artifact digest validation, channel matching, and anti-rollback semver checks.',
		summaryEs: 'Verificación obligatoria de firma Ed25519 sobre manifiestos antes de descargar, validación SHA-256, verificación de canal y protección anti-retroceso.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0008-signed-updater.md',
	},
	{
		id: 'ADR-0009',
		num: '0009',
		slug: 'mobile-android-ios',
		statusEn: 'Designed (Level 2)',
		statusEs: 'Diseñado (Nivel 2)',
		titleEn: 'Mobile Architecture (Android & iOS)',
		titleEs: 'Arquitectura móvil (Android e iOS)',
		summaryEn: 'Architectural contracts for Android WebView (JNI) and iOS WKWebView (UIKit). V emits C for both targets, while NDK/Xcode device pipelines remain scoped to future CI.',
		summaryEs: 'Contratos arquitectónicos para Android WebView (JNI) e iOS WKWebView (UIKit). V emite C para ambos objetivos; los ejecutables NDK/Xcode quedan en fase de diseño.',
		url: 'https://github.com/vulpi-apps/vulpi/blob/main/docs/adr/0009-mobile-android-ios.md',
	},
];
