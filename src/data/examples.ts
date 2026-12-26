export interface ProductionShowcase {
	id: string;
	name: string;
	org: string;
	url: string;
	badgeEn: string;
	badgeEs: string;
	summaryEn: string;
	summaryEs: string;
	highlightsEn: string[];
	highlightsEs: string[];
}

export const PRODUCTION_SHOWCASE: ProductionShowcase[] = [
	{
		id: 'veasel',
		name: 'Veasel',
		org: 'veasel-labs/veasel',
		url: 'https://github.com/veasel-labs/veasel',
		badgeEn: 'Production Migration · v0.129.2-next.0',
		badgeEs: 'Migración en producción · v0.129.2-next.0',
		summaryEn: 'Open-source AI workspace and coding agent orchestrator migrated from Electron to native Vulpi, shipping lean cross-platform desktop installers without bundled Chromium',
		summaryEs: 'Espacio de trabajo AI y orquestador de código abierto migrado de Electron a Vulpi nativo, distribuyendo instaladores ligeros sin Chromium empaquetado',
		highlightsEn: [
			'Ships native .AppImage, .deb, .dmg, and .exe desktop releases',
			'546/546 desktop tests passing in CI',
			'Multi-provider AI orchestration over native OS webviews & V backend',
		],
		highlightsEs: [
			'Distribuye instaladores nativos .AppImage, .deb, .dmg y .exe',
			'546/546 pruebas de escritorio pasando en CI',
			'Orquestación AI multiprovedor sobre WebView del sistema y backend en V',
		],
	},
	{
		id: 'vlang-science-studio',
		name: 'Vlang Science Studio',
		org: 'vlang-science/studio',
		url: 'https://github.com/vlang-science/studio',
		badgeEn: 'Flagship Scientific Workbench · v0.3.0',
		badgeEs: 'Laboratorio científico insignia · v0.3.0',
		summaryEn: 'Six-tab WCAG 2.2 AA scientific, quantum, PQC, and AI workbench built in pure V on Vulpi with a visual node-flow canvas, 36 bounded kernels, native Witty terminal, SQLite run tracker, and in-process science-mcp',
		summaryEs: 'Entorno científico, cuántico, PQC e IA de seis pestañas con accesibilidad WCAG 2.2 AA construido en V puro sobre Vulpi, con lienzo visual de nodos, 36 kernels acotados, terminal nativo Witty, rastreador SQLite y science-mcp integrado',
		highlightsEn: [
			'Visual Node-Flow Pipeline Canvas (10 domain templates), 36 bounded kernels across 10 domains, parallel DAG execution, CRDT buffers, and bidirectional .ipynb codec',
			'Embedded native Witty terminal via @vulpi-apps/plugin-terminal and SQLite Experiment & Run Tracker via plugin-sql',
			'Mounts in-process science-mcp v0.2.0 (32 typed tools and 10 WCAG 2.2 AA MCP Apps) with multi-window Vulpi capability isolation',
		],
		highlightsEs: [
			'Lienzo visual de flujos de nodos (10 plantillas de dominio), 36 kernels acotados en 10 dominios, planificador DAG paralelo, buffers CRDT y códec .ipynb bidireccional',
			'Terminal nativo Witty embebido mediante @vulpi-apps/plugin-terminal y rastreador de experimentos SQLite con plugin-sql',
			'Integra science-mcp v0.2.0 en proceso (32 herramientas tipadas y 10 MCP Apps WCAG 2.2 AA) con aislamiento multiventana de Vulpi',
		],
	},
];

export interface ExampleApp {
	slug: string;
	repo: string;
	url: string;
	featured?: boolean;
	modeEn: string;
	modeEs: string;
	descEn: string;
	descEs: string;
	testCmd: string;
}

export const EXAMPLES: ExampleApp[] = [
	{
		slug: 'multimedia-studio',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/multimedia-studio',
		featured: true,
		modeEn: 'Reference App · asset:// 206 Range + GrantRegistry',
		modeEs: 'App de referencia · asset:// Range 206 + GrantRegistry',
		descEn: 'Streams media over asset:// HTTP 206 Partial Content with GrantRegistry dynamic file grants, fs.export_file, and multi-monitor window controls',
		descEs: 'Transmite multimedia con asset:// HTTP 206 Partial Content, permisos dinámicos GrantRegistry, fs.export_file y control de ventanas/monitores',
		testCmd: 'v test multimedia-studio/',
	},
	{
		slug: 'ai-app-playground',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/ai-app-playground',
		featured: true,
		modeEn: 'Reference App · SchemeGate + Confinement',
		modeEs: 'App de referencia · SchemeGate + Confinamiento',
		descEn: 'Sandboxed AI workspace pairing custom sandboxapp:// routing with 503 -> 200 SchemeGate readiness, isolated data roots, ContentRuleList, and OS confinement',
		descEs: 'Entorno AI aislado con esquema sandboxapp://, compuerta 503 -> 200 SchemeGate, raíces aisladas, ContentRuleList y confinamiento del SO',
		testCmd: 'v test ai-app-playground/',
	},
	{
		slug: 'streaming-workbench',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/streaming-workbench',
		featured: true,
		modeEn: 'Reference App · SSE Channel + BinaryStore',
		modeEs: 'App de referencia · Canal SSE + BinaryStore',
		descEn: 'Exercises http.stream SSE over ipc.Channel, http.cancel, atomic 0600 http.download, zero-copy vulpi://ipc-bin/ transfers, and opener/idle plugins',
		descEs: 'Usa http.stream SSE sobre ipc.Channel, http.cancel, http.download atómico 0600, transferencias vulpi://ipc-bin/ y plugins opener/idle',
		testCmd: 'v test streaming-workbench/',
	},
	{
		slug: 'desktop-notes-studio',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/desktop-notes-studio',
		featured: true,
		modeEn: 'Reference App · Full Desktop Shell',
		modeEs: 'App de referencia · Escritorio completo',
		descEn: 'Workspace notes application combining typed vulpi.config.json, ipc.Channel streaming, vulpi://ipc-bin/ attachments, native menus, tray, and folder dialogs',
		descEs: 'Aplicación de notas con vulpi.config.json tipado, streaming ipc.Channel, adjuntos vulpi://ipc-bin/, menús nativos, bandeja y diálogos de carpetas',
		testCmd: 'v test desktop-notes-studio/',
	},
	{
		slug: 'mobile-probe',
		repo: 'vulpi-apps/vulpi',
		url: 'https://github.com/vulpi-apps/vulpi/tree/main/examples/mobile-probe',
		modeEn: 'Mobile & Desktop WebView Probe (Android / iOS Simulator / Desktop)',
		modeEs: 'Sonda WebView Móvil y Escritorio (Android / Simulador iOS / Escritorio)',
		descEn: 'Verifies real WebviewBackend bridge dispatch on Android APK, iOS Simulator, and desktop: serves vulpi://app/index.html, allows granted os.info, and denies ungranted fs.read',
		descEs: 'Verifica el despacho real WebviewBackend en APK Android, Simulador iOS y escritorio: sirve vulpi://app/index.html, autoriza os.info y deniega fs.read',
		testCmd: 'vulpi build examples/mobile-probe --target ios-sim',
	},
	{
		slug: 'bridge-probe',
		repo: 'vulpi-apps/vulpi',
		url: 'https://github.com/vulpi-apps/vulpi/tree/main/examples/bridge-probe',
		modeEn: 'Live GUI (WebKitGTK / WKWebView / WebView2)',
		modeEs: 'GUI en vivo (WebKitGTK / WKWebView / WebView2)',
		descEn: 'Live-verified desktop bridge probe: launches real OS webview, confirms granted os.info dispatch returns host JSON, and verifies ungranted fs.read is denied',
		descEs: 'Sonda de puente verificada en vivo: abre el WebView nativo del SO, confirma que os.info permitido devuelve datos reales y verifica el rechazo de fs.read',
		testCmd: 'v run examples/bridge-probe/',
	},
	{
		slug: 'notes',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/notes',
		modeEn: 'Persistent storage + restart proof',
		modeEs: 'Almacenamiento persistente + prueba de reinicio',
		descEn: 'Notes example wired to vulpi.runtime, vulpi.plugins.adapters, and vulpi.plugins.storage with simulated-restart persistence tests',
		descEs: 'Aplicación de notas conectada a vulpi.runtime, vulpi.plugins.adapters y vulpi.plugins.storage reales con prueba de persistencia entre reinicios',
		testCmd: 'v test notes/',
	},
	{
		slug: 'minimal',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/minimal',
		modeEn: 'Minimal WebviewBackend lifecycle',
		modeEs: 'Ciclo de vida mínimo WebviewBackend',
		descEn: 'Smallest runtime.WebviewBackend application serving vulpi://app/index.html with app.ping IPC and headless MockBackend unit tests',
		descEs: 'La aplicación más pequeña con runtime.WebviewBackend sirviendo vulpi://app/index.html, IPC app.ping y pruebas MockBackend',
		testCmd: 'v test minimal/',
	},
	{
		slug: 'multi-window',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/multi-window',
		modeEn: 'Multi-window state & refcounting',
		modeEs: 'Estado multiventana y conteo de referencias',
		descEn: 'Demonstrates creating Main and Inspector windows, emit_all broadcasts, window state tracking, and clean refcounted teardown',
		descEs: 'Demuestra ventanas Main e Inspector, difusión emit_all, seguimiento de estado y cierre limpio con conteo de referencias',
		testCmd: 'v test multi-window/',
	},
	{
		slug: 'ipc-echo',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/ipc-echo',
		modeEn: 'Typed IPC & capability denial',
		modeEs: 'IPC tipado y denegación de capacidades',
		descEn: 'Focused ipc.Router + ipc.CommandSpec TypeScript binding generation test verifying granted commands succeed and ungranted commands fail closed',
		descEs: 'Prueba enfocada en ipc.Router y generación de enlaces TS que verifica respuestas autorizadas y rechazo cerrado de comandos sin permiso',
		testCmd: 'v test ipc-echo/',
	},
	{
		slug: 'markdown-editor',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/markdown-editor',
		modeEn: 'Split-pane Markdown + gated IPC',
		modeEs: 'Editor Markdown + IPC protegido',
		descEn: 'Split-pane Markdown editor with XSS-safe native V converter and capability-gated markdown.render IPC',
		descEs: 'Editor Markdown en V con conversión segura contra XSS y comando IPC markdown.render protegido por capacidades',
		testCmd: 'v test markdown-editor/',
	},
	{
		slug: 'plugin-bridge',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/plugin-bridge',
		modeEn: 'Official plugin adapter integration',
		modeEs: 'Integración de adaptadores de plugins',
		descEn: 'Exercises vulpi.plugins.adapters (fs, storage, osinfo, i18n, http, log, process_info) over ipc.Router gated by deny-by-default PermissionSet checks',
		descEs: 'Ejercita vulpi.plugins.adapters (fs, storage, osinfo, i18n, http, log, process_info) sobre ipc.Router con permisos denegados por defecto',
		testCmd: 'v test plugin-bridge/',
	},
];

export const CLI_COMMANDS = [
	{ cmd: 'vulpi doctor [--json]', descEn: 'Inspect V compiler, GTK/WebKitGTK, WKWebView, WebView2, Node/npm, packaging tools, and optional Android SDK/NDK + Xcode iOS toolchains', descEs: 'Inspecciona compilador V, GTK/WebKitGTK, WKWebView, WebView2, Node/npm, herramientas de empaquetado y SDKs opcionales Android/Xcode iOS' },
	{ cmd: 'vulpi info [--json]', descEn: 'Print host platform, renderer engine, and synced Vulpi CLI version metadata', descEs: 'Muestra plataforma anfitriona, motor WebView y versión sincronizada del CLI Vulpi' },
	{ cmd: 'vulpi capabilities [--json]', descEn: 'Print the deny-by-default capability policy and platform capability keys', descEs: 'Muestra la política de capacidades denegada por defecto y claves de plataforma' },
	{ cmd: 'vulpi init [name]', descEn: 'Delegate project scaffolding cleanly to create-vlang-app or create-node-app', descEs: 'Delega la creación de proyectos a create-vlang-app o create-node-app' },
	{ cmd: 'vulpi build [path] [--profile dev|release] [--target <target>]', descEn: 'Build frontend assets, embed dist/ into vulpi://app/, and compile native desktop binaries (linux, macos, windows) or mobile packages (android, ios, ios-sim)', descEs: 'Compila el frontend, embebe dist/ en vulpi://app/ y genera binarios nativos (linux, macos, windows) o paquetes móviles (android, ios, ios-sim)' },
	{ cmd: 'vulpi dev [path] [--target <target>] [--devtools] [--no-qr]', descEn: 'Watch source files with Vite HMR on desktop, or serve mobile APK/IPA builds (android, ios, ios-sim) over LAN HTTP with a terminal QR code install flow', descEs: 'Observa archivos fuente con Vite HMR en escritorio, o sirve compilaciones APK/IPA (android, ios, ios-sim) en red local HTTP con código QR de instalación en terminal' },
	{ cmd: 'vulpi run / test [path]', descEn: 'Run the built desktop application or execute project unit and MockBackend tests', descEs: 'Ejecuta la aplicación de escritorio o corre las pruebas unitarias y MockBackend' },
	{ cmd: 'vulpi check [path] [--json]', descEn: 'Validate vulpi.config.json & capabilities JSON Schemas, formatting, and project tests', descEs: 'Valida esquemas JSON de vulpi.config.json y capacidades, formato y pruebas' },
	{ cmd: 'vulpi lint [path] [--json]', descEn: 'Run v fmt, v vet, public docs audit, and capability manifest checks', descEs: 'Ejecuta v fmt, v vet, auditoría de documentación pública y validación de manifiestos' },
	{ cmd: 'vulpi bundle [path] [--format <format>] [--json]', descEn: 'Generate bundle plans or build desktop installers (.deb, AppImage, RPM, .dmg, NSIS, MSI) and mobile packages (apk, aab, ios-app, ipa)', descEs: 'Genera planes de empaquetado o construye instaladores desktop (.deb, AppImage, RPM, .dmg, NSIS, MSI) y paquetes móviles (apk, aab, ios-app, ipa)' },
	{ cmd: 'vulpi package [path]', descEn: 'Build OS installers along with SHA256SUMS and CycloneDX/SPDX SBOMs', descEs: 'Construye instaladores de sistema junto con SHA256SUMS y SBOMs CycloneDX/SPDX' },
	{ cmd: 'vulpi inspect [path] [--json]', descEn: 'Deterministic inspection of project metadata, granted capabilities, bundle plan, and backend', descEs: 'Inspección determinista de metadatos, capacidades otorgadas, plan de paquete y backend' },
	{ cmd: 'vulpi schema [name] [--out <path>] [--json]', descEn: 'Print or export embedded Draft 2020-12 JSON Schemas (config, capabilities, updater, resource-manifest)', descEs: 'Imprime o exporta los esquemas JSON Draft 2020-12 integrados (config, capabilities, updater, resource-manifest)' },
	{ cmd: 'vulpi migrate [path] [--from tauri|electron|wails|neutralino] [--write]', descEn: 'Analyze existing desktop projects and generate typed Vulpi configuration and capability manifests', descEs: 'Analiza proyectos existentes y genera configuración Vulpi y manifiestos de capacidades tipados' },
	{ cmd: 'vulpi permissions / plugin / update', descEn: 'Manage capability manifests, official plugins, and Ed25519 updater keygen/sign/verify', descEs: 'Gestiona manifiestos de permisos, plugins oficiales y firma/verificación Ed25519' },
	{ cmd: 'vulpi codegen / benchmark / clean', descEn: 'Generate TypeScript IPC bindings, run binary/startup metrics, or clean target/.vulpi artifacts', descEs: 'Genera enlaces TypeScript IPC, mide métricas de binario/inicio o limpia target/.vulpi' },
	{ cmd: 'vulpi completion <bash|zsh|fish|pwsh>', descEn: 'Emit deterministic shell completions for Bash, Zsh, Fish, and PowerShell', descEs: 'Genera autocompletado determinista para Bash, Zsh, Fish y PowerShell' },
];
