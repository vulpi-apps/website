export interface CorePlugin {
	id: string;
	vModule: string;
	jsExport: string;
	capability: string;
	status: 'implemented' | 'planned';
	descEn: string;
	descEs: string;
	commands: string[];
}

export const CORE_PLUGINS: CorePlugin[] = [
	{
		id: 'fs',
		vModule: 'vulpi.plugins.fs',
		jsExport: '@vulpi-apps/sdk/fs',
		capability: 'filesystem',
		status: 'implemented',
		descEn: 'Capability-scoped file read, write, and directory listing with resolved-path containment rejecting symlink escapes outside allowed roots.',
		descEs: 'Lectura, escritura y listado de archivos con ámbito de capacidad y contención de rutas resueltas que rechaza escapes por enlaces simbólicos.',
		commands: ['fs.read', 'fs.write', 'fs.list'],
	},
	{
		id: 'storage',
		vModule: 'vulpi.plugins.storage',
		jsExport: '@vulpi-apps/sdk/storage',
		capability: 'filesystem / storage',
		status: 'implemented',
		descEn: 'Plain unencrypted JSON key-value store scoped inside an allowed root directory (used by examples/notes). Does not replace reserved secure storage.',
		descEs: 'Almacenamiento clave-valor JSON sin cifrar dentro de un directorio permitido (usado en examples/notes). No sustituye el almacenamiento seguro reservado.',
		commands: ['storage.get', 'storage.set', 'storage.delete'],
	},
	{
		id: 'http',
		vModule: 'vulpi.plugins.http',
		jsExport: '@vulpi-apps/sdk/http',
		capability: 'http',
		status: 'implemented',
		descEn: 'Explicit host-allowlisted HTTP client with bounded payload size limits and typed request/response envelopes.',
		descEs: 'Cliente HTTP con lista explícita de hosts permitidos, límite de tamaño de respuesta y sobres tipados.',
		commands: ['http.get', 'http.request'],
	},
	{
		id: 'log',
		vModule: 'vulpi.plugins.log',
		jsExport: '@vulpi-apps/sdk/log',
		capability: 'log',
		status: 'implemented',
		descEn: 'Structured application logging from webview frontend to native V sinks with level filtering.',
		descEs: 'Registro estructurado desde la interfaz web hacia los destinos nativos en V con filtrado por nivel.',
		commands: ['log.info', 'log.warn', 'log.error'],
	},
	{
		id: 'osinfo',
		vModule: 'vulpi.plugins.osinfo',
		jsExport: '@vulpi-apps/sdk/os',
		capability: 'os',
		status: 'implemented',
		descEn: 'Read-only operating system, architecture, hostname, and platform webview backend inspection.',
		descEs: 'Inspección de solo lectura del sistema operativo, arquitectura, nombre de host y motor webview de la plataforma.',
		commands: ['os.info'],
	},
	{
		id: 'i18n',
		vModule: 'vulpi.plugins.i18n',
		jsExport: '@vulpi-apps/sdk/i18n',
		capability: 'i18n',
		status: 'implemented',
		descEn: 'Locale detection and message bundle lookup bridged safely to the web UI.',
		descEs: 'Detección de idioma y resolución de cadenas de localización conectadas de forma segura a la interfaz.',
		commands: ['i18n.locale', 'i18n.t'],
	},
	{
		id: 'localhost',
		vModule: 'vulpi.plugins.localhost',
		jsExport: '@vulpi-apps/plugin-localhost (planned)',
		capability: 'localhost',
		status: 'planned',
		descEn: 'Explicitly scoped local loopback server for OAuth callbacks or legacy static bundles when vulpi:// custom protocol is bypassed.',
		descEs: 'Servidor local loopback con ámbito explícito para flujos OAuth o paquetes estáticos cuando no se usa el protocolo vulpi://.',
		commands: ['localhost.start', 'localhost.stop'],
	},
	{
		id: 'oauth',
		vModule: 'vulpi.plugins.oauth',
		jsExport: '@vulpi-apps/plugin-oauth (planned)',
		capability: 'oauth',
		status: 'planned',
		descEn: 'PKCE loopback authorization flow coordination without embedding third-party login webviews.',
		descEs: 'Coordinación de autorización PKCE por loopback sin incrustar vistas web de inicio de sesión de terceros.',
		commands: ['oauth.begin', 'oauth.exchange'],
	},
	{
		id: 'power',
		vModule: 'vulpi.plugins.power',
		jsExport: '@vulpi-apps/plugin-power (planned)',
		capability: 'power',
		status: 'planned',
		descEn: 'Battery charge level, AC power source detection, and suspend/resume event notifications.',
		descEs: 'Nivel de batería, detección de alimentación eléctrica y eventos de suspensión/reanudación.',
		commands: ['power.status'],
	},
	{
		id: 'connectivity',
		vModule: 'vulpi.plugins.connectivity',
		jsExport: '@vulpi-apps/plugin-connectivity (planned)',
		capability: 'connectivity',
		status: 'planned',
		descEn: 'Read-only network online/offline state and interface summary.',
		descEs: 'Estado de red en línea/sin conexión y resumen de interfaces de solo lectura.',
		commands: ['connectivity.status'],
	},
	{
		id: 'printing',
		vModule: 'vulpi.plugins.printing',
		jsExport: '@vulpi-apps/plugin-printing (planned)',
		capability: 'printing',
		status: 'planned',
		descEn: 'WebView print trigger and PDF export hooks.',
		descEs: 'Disparador de impresión WebView y exportación a PDF.',
		commands: ['printing.print', 'printing.to_pdf'],
	},
	{
		id: 'process_info',
		vModule: 'vulpi.plugins.process_info',
		jsExport: '@vulpi-apps/plugin-process-info (planned)',
		capability: 'process_info',
		status: 'planned',
		descEn: 'Self-process telemetry only (current app PID, uptime, RSS memory). Never spawns child processes (reserved #7 shell/sidecars).',
		descEs: 'Solo telemetría del proceso actual (PID, tiempo activo, memoria RSS). Nunca ejecuta subprocesos (reservado #7 shell/sidecars).',
		commands: ['process.self'],
	},
];

export interface ReservedCapability {
	num: number;
	id: string;
	nameEn: string;
	nameEs: string;
	artifact: string;
	statusEn: string;
	statusEs: string;
}

export const MEDVEDNIKOV_RESERVED_CAPABILITIES: ReservedCapability[] = [
	{ num: 1, id: 'native-system-tray', nameEn: 'System tray', nameEs: 'Bandeja del sistema', artifact: 'PR vulpi#6 (draft)', statusEn: 'Active draft PR by @medvednikov (X11/Wayland SNI/Cocoa/Win32)', statusEs: 'PR borrador activo de @medvednikov (X11/Wayland SNI/Cocoa/Win32)' },
	{ num: 2, id: 'native-menus', nameEn: 'Native menus (app bar & context)', nameEs: 'Menús nativos (barra y contexto)', artifact: 'PR vulpi#8 (draft)', statusEn: 'Active draft PR by @medvednikov (MenuItem, set_menu, menu:action)', statusEs: 'PR borrador activo de @medvednikov (MenuItem, set_menu, menu:action)' },
	{ num: 3, id: 'native-dialogs', nameEn: 'Native dialogs (open/save/confirm)', nameEs: 'Diálogos nativos (abrir/guardar/confirmar)', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 4, id: 'native-clipboard', nameEn: 'Clipboard (read/write)', nameEs: 'Portapapeles (lectura/escritura)', artifact: 'platform.Capability.clipboard', statusEn: 'Enum seam only; FFI reserved for @medvednikov', statusEs: 'Solo clave enum; FFI reservado para @medvednikov' },
	{ num: 5, id: 'native-notifications', nameEn: 'Desktop notifications', nameEs: 'Notificaciones de escritorio', artifact: 'platform.Capability.notifications', statusEn: 'Enum seam only; FFI reserved for @medvednikov', statusEs: 'Solo clave enum; FFI reservado para @medvednikov' },
	{ num: 6, id: 'native-global-shortcuts', nameEn: 'Global shortcuts', nameEs: 'Atajos globales del sistema', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 7, id: 'native-shell-sidecars', nameEn: 'Shell execution & sidecars', nameEs: 'Ejecución shell y sidecars', artifact: 'platform.Capability.shell', statusEn: 'Enum seam only; subprocess/opener reserved for @medvednikov', statusEs: 'Solo clave enum; subprocesos/opener reservados para @medvednikov' },
	{ num: 8, id: 'native-sql-sqlite', nameEn: 'SQL / SQLite plugin', nameEs: 'Plugin SQL / SQLite', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 9, id: 'native-secure-storage', nameEn: 'Secure storage (OS keychain)', nameEs: 'Almacenamiento seguro (llavero SO)', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 10, id: 'native-deep-links', nameEn: 'Deep links (custom URI schemes)', nameEs: 'Enlaces profundos (esquemas URI)', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 11, id: 'native-autostart', nameEn: 'OS login autostart', nameEs: 'Inicio automático al iniciar sesión', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 12, id: 'native-single-instance', nameEn: 'Single instance lock & argv forward', nameEs: 'Instancia única y reenvío de argumentos', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
	{ num: 13, id: 'native-window-state', nameEn: 'Persistent native window state', nameEs: 'Estado persistente de ventana nativa', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov (vulpi.window stays in-memory)', statusEs: 'Reservado exclusivamente para @medvednikov (vulpi.window es en memoria)' },
	{ num: 14, id: 'native-drag-and-drop', nameEn: 'OS file drag-and-drop & regions', nameEs: 'Arrastrar y soltar nativo', artifact: 'Reserved', statusEn: 'Reserved exclusively for @medvednikov', statusEs: 'Reservado exclusivamente para @medvednikov' },
];
