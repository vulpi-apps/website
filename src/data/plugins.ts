export interface CorePlugin {
	id: string;
	vModule: string;
	jsExport: string;
	capability: string;
	status: 'implemented' | 'ready';
	descEn: string;
	descEs: string;
	commands: string[];
}

export const CORE_PLUGINS: CorePlugin[] = [
	{
		id: 'fs',
		vModule: 'vulpi.plugins.fs',
		jsExport: '@vulpi-apps/plugin-fs',
		capability: 'filesystem',
		status: 'implemented',
		descEn: 'Capability-scoped file read, write, stat, mkdir, copy, binary I/O, and directory listing with resolved-path containment blocking symlink escapes.',
		descEs: 'Lectura, escritura, stat, mkdir, copia, E/S binaria y listado con ámbito de capacidad y contención de rutas contra escapes por enlaces simbólicos.',
		commands: ['fs.read', 'fs.write', 'fs.list', 'fs.stat'],
	},
	{
		id: 'storage',
		vModule: 'vulpi.plugins.storage',
		jsExport: '@vulpi-apps/plugin-storage',
		capability: 'storage',
		status: 'implemented',
		descEn: 'Scoped JSON key-value persistence inside an allowed application data root (verified in examples/notes across simulated restarts).',
		descEs: 'Persistencia clave-valor JSON dentro de un directorio de aplicación permitido (verificada en examples/notes entre reinicios).',
		commands: ['storage.get', 'storage.set', 'storage.delete', 'storage.has'],
	},
	{
		id: 'http',
		vModule: 'vulpi.plugins.http',
		jsExport: '@vulpi-apps/plugin-http',
		capability: 'http',
		status: 'implemented',
		descEn: 'Explicit host-allowlisted HTTP client with bounded payload size limits and typed request/response envelopes.',
		descEs: 'Cliente HTTP con lista explícita de hosts permitidos, límite de tamaño de respuesta y sobres tipados.',
		commands: ['http.get', 'http.request'],
	},
	{
		id: 'log',
		vModule: 'vulpi.plugins.log',
		jsExport: '@vulpi-apps/plugin-log',
		capability: 'log',
		status: 'implemented',
		descEn: 'Structured application logging from webview frontend to stdout and rotating file sinks with automatic secret redaction.',
		descEs: 'Registro estructurado desde la interfaz web hacia consola y archivos rotativos con redacción automática de secretos.',
		commands: ['log.write'],
	},
	{
		id: 'osinfo',
		vModule: 'vulpi.plugins.osinfo',
		jsExport: '@vulpi-apps/plugin-os',
		capability: 'os',
		status: 'implemented',
		descEn: 'Read-only OS, architecture, CPU cores, memory stats, XDG/macOS/Win32 directories, and active webview backend inspection.',
		descEs: 'Inspección de solo lectura del SO, arquitectura, núcleos CPU, memoria, rutas del sistema y motor WebView activo.',
		commands: ['os.info'],
	},
	{
		id: 'i18n',
		vModule: 'vulpi.plugins.i18n',
		jsExport: '@vulpi-apps/plugin-i18n',
		capability: 'i18n',
		status: 'implemented',
		descEn: 'Native OS locale and timezone detection plus message bundle lookup bridged cleanly to the web UI.',
		descEs: 'Detección nativa de idioma y zona horaria del sistema operativo junto con resolución de cadenas de localización.',
		commands: ['i18n.locale', 'i18n.t'],
	},
	{
		id: 'localhost',
		vModule: 'vulpi.plugins.localhost',
		jsExport: '@vulpi-apps/plugin-localhost',
		capability: 'localhost',
		status: 'ready',
		descEn: 'Explicitly scoped local loopback server for OAuth callbacks or legacy static bundles when custom protocols are bypassed.',
		descEs: 'Servidor local loopback con ámbito explícito para flujos OAuth o paquetes estáticos cuando no se usa el protocolo vulpi://.',
		commands: ['localhost.start', 'localhost.stop', 'localhost.url'],
	},
	{
		id: 'oauth',
		vModule: 'vulpi.plugins.oauth',
		jsExport: '@vulpi-apps/plugin-oauth',
		capability: 'oauth',
		status: 'ready',
		descEn: 'PKCE loopback authorization flow coordination without embedding third-party login webviews.',
		descEs: 'Coordinación de autorización PKCE por loopback sin incrustar vistas web de inicio de sesión de terceros.',
		commands: ['oauth.start_pkce', 'oauth.await_callback', 'oauth.exchange_code'],
	},
	{
		id: 'power',
		vModule: 'vulpi.plugins.power',
		jsExport: '@vulpi-apps/plugin-power',
		capability: 'power',
		status: 'ready',
		descEn: 'Battery charge level, AC power source detection, and suspend/resume event notifications.',
		descEs: 'Nivel de batería, detección de alimentación eléctrica y eventos de suspensión/reanudación.',
		commands: ['power.status'],
	},
	{
		id: 'connectivity',
		vModule: 'vulpi.plugins.connectivity',
		jsExport: '@vulpi-apps/plugin-connectivity',
		capability: 'connectivity',
		status: 'ready',
		descEn: 'Read-only network online/offline state and interface summary.',
		descEs: 'Estado de red en línea/sin conexión y resumen de interfaces de solo lectura.',
		commands: ['connectivity.status'],
	},
	{
		id: 'printing',
		vModule: 'vulpi.plugins.printing',
		jsExport: '@vulpi-apps/plugin-printing',
		capability: 'printing',
		status: 'ready',
		descEn: 'Native WebView print dialog trigger and PDF document export.',
		descEs: 'Disparador de impresión nativa WebView y exportación directa a PDF.',
		commands: ['printing.print', 'printing.export_pdf'],
	},
	{
		id: 'process_info',
		vModule: 'vulpi.plugins.process_info',
		jsExport: '@vulpi-apps/plugin-sdk',
		capability: 'process_info',
		status: 'ready',
		descEn: 'Self-process telemetry including current app PID, uptime, and RSS memory footprint.',
		descEs: 'Telemetría del proceso de la aplicación: PID actual, tiempo activo y consumo de memoria RSS.',
		commands: ['process.self'],
	},
];

export interface DesktopFeature {
	id: string;
	nameEn: string;
	nameEs: string;
	surface: string;
	descEn: string;
	descEs: string;
}

export const DESKTOP_FEATURES: DesktopFeature[] = [
	{
		id: 'system-tray',
		nameEn: 'System Tray',
		nameEs: 'Bandeja del sistema',
		surface: 'X11 · Wayland SNI · Cocoa · Win32',
		descEn: 'Keep background apps alive on close, update tray icons, and restore windows via native status items.',
		descEs: 'Mantén aplicaciones activas al cerrar ventanas, actualiza íconos y restaura desde la bandeja nativa.',
	},
	{
		id: 'native-menus',
		nameEn: 'Native Menus',
		nameEs: 'Menús nativos',
		surface: 'App Bar & Context Menus',
		descEn: 'Declarative MenuItem hierarchies, accelerators, and menu:action events across macOS, Windows, and Linux.',
		descEs: 'Jerarquías MenuItem declarativas, atajos de teclado y eventos menu:action en macOS, Windows y Linux.',
	},
	{
		id: 'dialogs',
		nameEn: 'Native Dialogs',
		nameEs: 'Diálogos nativos',
		surface: 'Open · Save · Confirm',
		descEn: 'OS file pickers, directory selectors, and alert/confirmation sheets with extension filters.',
		descEs: 'Selectores de archivos y carpetas del sistema operativo y cuadros de diálogo nativos con filtros.',
	},
	{
		id: 'clipboard',
		nameEn: 'Clipboard',
		nameEs: 'Portapapeles',
		surface: 'Text & Rich Payloads',
		descEn: 'Capability-gated read and write access to the host system clipboard.',
		descEs: 'Lectura y escritura del portapapeles del sistema protegidas por capacidades explícitas.',
	},
	{
		id: 'notifications',
		nameEn: 'Notifications',
		nameEs: 'Notificaciones',
		surface: 'Desktop Alerts',
		descEn: 'Native OS toast notifications and action callbacks without browser permission prompts.',
		descEs: 'Notificaciones nativas del sistema operativo y acciones sin diálogos de permiso web.',
	},
	{
		id: 'global-shortcuts',
		nameEn: 'Global Shortcuts',
		nameEs: 'Atajos globales',
		surface: 'System Hotkeys',
		descEn: 'Register system-wide keyboard shortcuts that trigger application actions even when unfocused.',
		descEs: 'Registra combinaciones de teclas globales que activan comandos incluso en segundo plano.',
	},
	{
		id: 'sidecars',
		nameEn: 'Shell & Sidecars',
		nameEs: 'Shell y Sidecars',
		surface: 'Scoped Child Processes',
		descEn: 'Launch allowlisted CLI tools or bundled sidecar binaries with structured stdio streaming.',
		descEs: 'Ejecuta herramientas permitidas o binarios auxiliares con transmisión estructurada de stdio.',
	},
	{
		id: 'sqlite',
		nameEn: 'SQL / SQLite',
		nameEs: 'SQL / SQLite',
		surface: 'Local Relational Store',
		descEn: 'Embedded local SQLite persistence contract for structured offline-first desktop state.',
		descEs: 'Contrato de persistencia SQLite embebida para datos estructurados locales sin conexión.',
	},
	{
		id: 'secure-storage',
		nameEn: 'Secure Storage',
		nameEs: 'Almacenamiento seguro',
		surface: 'OS Keychain / Secret Service',
		descEn: 'Store tokens and secrets inside macOS Keychain, Windows Credential Manager, or Linux Secret Service.',
		descEs: 'Guarda credenciales en macOS Keychain, Windows Credential Manager o Linux Secret Service.',
	},
	{
		id: 'deep-links',
		nameEn: 'Deep Links',
		nameEs: 'Enlaces profundos',
		surface: 'Custom URI Schemes',
		descEn: 'Handle custom protocol URLs (e.g. myapp://) directly inside the running native instance.',
		descEs: 'Gestiona esquemas URI personalizados (ej. myapp://) directamente en la instancia nativa activa.',
	},
	{
		id: 'autostart',
		nameEn: 'Autostart',
		nameEs: 'Inicio automático',
		surface: 'OS Login Launch',
		descEn: 'Opt-in application registration with desktop session login managers.',
		descEs: 'Registro opcional de inicio automático al iniciar sesión en el escritorio.',
	},
	{
		id: 'single-instance',
		nameEn: 'Single Instance',
		nameEs: 'Instancia única',
		surface: 'Lock & Argv Forward',
		descEn: 'Prevent duplicate app windows and forward subsequent launch arguments to the primary instance.',
		descEs: 'Evita ventanas duplicadas y reenvía los argumentos de nuevos lanzamientos a la instancia principal.',
	},
	{
		id: 'window-state',
		nameEn: 'Window State',
		nameEs: 'Estado de ventana',
		surface: 'Bounds & Display Restore',
		descEn: 'Save and restore window geometry, maximized state, and monitor placement across launches.',
		descEs: 'Guarda y restaura geometría, maximizado y ubicación entre sesiones.',
	},
	{
		id: 'drag-and-drop',
		nameEn: 'Drag & Drop',
		nameEs: 'Arrastrar y soltar',
		surface: 'OS File Drop & Regions',
		descEn: 'Native OS file drop events with verified filesystem paths and custom window drag regions.',
		descEs: 'Eventos nativos de soltar archivos con rutas del sistema y regiones de arrastre personalizadas.',
	},
];
