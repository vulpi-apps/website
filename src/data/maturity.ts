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
		areaEn: 'capabilities / ipc / platform / window / runtime',
		areaEs: 'capabilities / ipc / platform / window / runtime',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'v test per module via bin/test (sequential VJOBS=1); hardens deny-by-default capability enforcement and typed router dispatch.',
		evidenceEs: 'v test por módulo mediante bin/test (secuencial VJOBS=1); aplica capacidades denegadas por defecto y enrutamiento IPC tipado.',
	},
	{
		areaEn: 'Linux WebKitGTK webview + bridge',
		areaEs: 'WebView WebKitGTK en Linux + puente',
		level: 6,
		levelLabelEn: '6 — Platform verified',
		levelLabelEs: '6 — Verificado en plataforma',
		evidenceEn: 'Unit tests, headless no-display error handling, live create on DISPLAY :1, and bridge-probe live dispatch (os.info granted, fs.read denied).',
		evidenceEs: 'Pruebas unitarias, manejo sin pantalla, creación en vivo en DISPLAY :1 y prueba bridge-probe (os.info permitido, fs.read denegado).',
	},
	{
		areaEn: 'macOS WKWebView backend',
		areaEs: 'Backend WKWebView en macOS',
		level: 6,
		levelLabelEn: '6 — Platform verified',
		levelLabelEs: '6 — Verificado en plataforma',
		evidenceEn: 'macos-15 CI compiles, links, and unit-tests WKWebView; manual darwin runtime smoke (run 48929252294) live-verified bridge dispatch. Physical Mac hardware pending.',
		evidenceEs: 'CI macos-15 compila, enlaza y prueba WKWebView; ejecución manual darwin (run 48929252294) verificó el puente en vivo. Hardware Mac físico pendiente.',
	},
	{
		areaEn: 'Windows WebView2 backend',
		areaEs: 'Backend WebView2 en Windows',
		level: 6,
		levelLabelEn: '6 — Platform verified',
		levelLabelEs: '6 — Verificado en plataforma',
		evidenceEn: 'windows-2022 CI compiles, links, and unit-tests C++ shim + dynamic WebView2Loader.dll; manual windows-smoke (run 48928178604) live-verified bridge dispatch. Apps ship WebView2Loader.dll beside the exe.',
		evidenceEs: 'CI windows-2022 compila, enlaza y prueba shim C++ + WebView2Loader.dll; windows-smoke manual (run 48928178604) verificó el puente en vivo.',
	},
	{
		areaEn: 'CLI (doctor, info, capabilities, build, dev, check, bundle, completion, inspect)',
		areaEs: 'CLI (doctor, info, capabilities, build, dev, check, bundle, completion, inspect)',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'Unit tested across subcommands, deterministic --json inspection, bash/zsh completions, and Linux .deb packaging via dpkg-deb (install/launch unverified).',
		evidenceEs: 'Pruebas unitarias por subcomando, inspección --json determinista, autocompletado bash/zsh y empaquetado .deb con dpkg-deb (instalación sin verificar).',
	},
	{
		areaEn: 'Plugins / Bundler / Signed Updater',
		areaEs: 'Plugins / Empaquetador / Actualizador firmado',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'Core plugins (fs, log, osinfo, storage, i18n, http) with resolved-path containment; Linux/macOS/Windows bundle materializers; Ed25519 signed-manifest verification (ADR-0008, RFC 8032 vectors).',
		evidenceEs: 'Plugins centrales (fs, log, osinfo, storage, i18n, http) con contención de rutas; materializadores Linux/macOS/Windows; verificación Ed25519 (ADR-0008, vectores RFC 8032).',
	},
	{
		areaEn: 'Create-Vlang-App template (cva-templates)',
		areaEs: 'Plantilla Create-Vlang-App (cva-templates)',
		level: 5,
		levelLabelEn: '5 — Integration tested',
		levelLabelEs: '5 — Pruebas de integración',
		evidenceEn: 'Merged upstream (PRs #132, #134, #135; currently pinned to v0.8.0 while upgrading to latest release and Create-Node-App integration).',
		evidenceEs: 'Fusionada en cva-templates (PRs #132, #134, #135; fijada temporalmente a v0.8.0 mientras se actualiza a la versión más reciente e integración CNA).',
	},
	{
		areaEn: 'TypeScript SDK (vulpi-apps/js)',
		areaEs: 'SDK de TypeScript (vulpi-apps/js)',
		level: 4,
		levelLabelEn: '4 — Unit tested',
		levelLabelEs: '4 — Pruebas unitarias',
		evidenceEn: 'Node test suite green (invoke, listen, emit, Channel/createChannel, typed fs/log/os/storage/i18n/http clients, mock bridge); unpublished on npm pending @vulpi-apps org setup.',
		evidenceEs: 'Suite Node verde (invoke, listen, emit, Channel/createChannel, clientes tipados fs/log/os/storage/i18n/http, puente simulado); sin publicar en npm aún.',
	},
	{
		areaEn: 'Mobile (Android & iOS, ADR-0009)',
		areaEs: 'Móvil (Android e iOS, ADR-0009)',
		level: 2,
		levelLabelEn: '2 — Designed',
		levelLabelEs: '2 — Diseñado',
		evidenceEn: 'Architecture designed in ADR-0009. V 0.5.3 emits C for -os android/-os ios, but no mobile runtime backend, APK/AAB/IPA, or device verification exists yet.',
		evidenceEs: 'Arquitectura diseñada en ADR-0009. V 0.5.3 genera C para -os android/-os ios, pero aún no existe backend móvil ni APK/AAB/IPA.',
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
		statusEn: 'Platform verified (X11 live; Wayland parity in progress)',
		statusEs: 'Verificado en plataforma (X11 en vivo; paridad Wayland en progreso)',
		notesEn: 'Requires gtk+-3.0 and webkit2gtk-4.1 development headers for native compilation. Headless hosts fail cleanly with NoDisplayError.',
		notesEs: 'Requiere cabeceras de desarrollo gtk+-3.0 y webkit2gtk-4.1 para compilar. Entornos sin pantalla fallan de forma explícita con NoDisplayError.',
	},
	{
		id: 'macos',
		nameEn: 'macOS (Apple Silicon / Intel)',
		nameEs: 'macOS (Apple Silicon / Intel)',
		renderer: 'WKWebView (Cocoa / WebKit)',
		level: 6,
		statusEn: 'Platform verified on macos-15 CI (physical hardware pending)',
		statusEs: 'Verificado en CI macos-15 (hardware físico pendiente)',
		notesEn: 'Objective-C shim compiled with clang; links Cocoa and WebKit frameworks with Info.plist and .app bundle materializer.',
		notesEs: 'Shim en Objective-C compilado con clang; enlaza Cocoa y WebKit con generador de Info.plist y paquete .app.',
	},
	{
		id: 'windows',
		nameEn: 'Windows 10 / 11 (x64 / arm64)',
		nameEs: 'Windows 10 / 11 (x64 / arm64)',
		renderer: 'WebView2 (Edge Chromium)',
		level: 6,
		statusEn: 'Platform verified on windows-2022 CI (physical hardware pending)',
		statusEs: 'Verificado en CI windows-2022 (hardware físico pendiente)',
		notesEn: 'C++17 shim loading WebView2Loader.dll dynamically. Bundled applications must distribute WebView2Loader.dll alongside the executable.',
		notesEs: 'Shim C++17 con carga dinámica de WebView2Loader.dll. Las aplicaciones empaquetadas deben incluir WebView2Loader.dll junto al ejecutable.',
	},
	{
		id: 'android-ios',
		nameEn: 'Android & iOS',
		nameEs: 'Android e iOS',
		renderer: 'Android WebView / UIKit WKWebView (planned)',
		level: 2,
		statusEn: 'Designed only (ADR-0009) — explicit UnsupportedError at runtime',
		statusEs: 'Solo diseñado (ADR-0009) — UnsupportedError explícito en ejecución',
		notesEn: 'Contracts documented in ADR-0009. No APK, AAB, IPA, or emulator/device runs are claimed at this stage.',
		notesEs: 'Contratos documentados en ADR-0009. No se declaran APK, AAB, IPA ni pruebas en emulador o dispositivo en esta etapa.',
	},
	{
		id: 'cef',
		nameEn: 'Managed Chromium / CEF (Optional)',
		nameEs: 'Chromium / CEF gestionado (Opcional)',
		renderer: 'Chromium Embedded Framework (opt-in)',
		level: 2,
		statusEn: 'Designed (ADR-0002) — behind explicit RendererKind capability discovery',
		statusEs: 'Diseñado (ADR-0002) — detrás de descubrimiento explícito RendererKind',
		notesEn: 'Default Vulpi builds remain 100% OS-webview and zero-Chromium. Optional CEF never compromises default binary size.',
		notesEs: 'Las compilaciones por defecto de Vulpi permanecen 100% sobre WebView del sistema y sin Chromium integrado.',
	},
];
