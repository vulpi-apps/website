export interface ExampleApp {
	slug: string;
	repo: string;
	url: string;
	modeEn: string;
	modeEs: string;
	descEn: string;
	descEs: string;
	testCmd: string;
}

export const EXAMPLES: ExampleApp[] = [
	{
		slug: 'bridge-probe',
		repo: 'vulpi-apps/vulpi',
		url: 'https://github.com/vulpi-apps/vulpi/tree/main/examples/bridge-probe',
		modeEn: 'Live GUI (WebKitGTK / WKWebView / WebView2)',
		modeEs: 'GUI en vivo (WebKitGTK / WKWebView / WebView2)',
		descEn: 'Live-verified desktop bridge probe: launches real OS webview, confirms granted os.info dispatch returns host JSON, and verifies ungranted fs.read is denied.',
		descEs: 'Sonda de puente verificada en vivo: abre el WebView nativo del SO, confirma que os.info permitido devuelve datos reales y verifica el rechazo de fs.read.',
		testCmd: 'v run examples/bridge-probe/',
	},
	{
		slug: 'notes',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/notes',
		modeEn: 'Headless real vulpi.runtime + storage plugin',
		modeEs: 'Sin pantalla con vulpi.runtime real + plugin storage',
		descEn: 'Flagship notes example importing real vulpi.runtime, vulpi.plugins.adapters, and vulpi.plugins.storage with simulated-restart persistence tests.',
		descEs: 'Aplicación de referencia notes que importa vulpi.runtime, vulpi.plugins.adapters y vulpi.plugins.storage reales con prueba de persistencia entre reinicios.',
		testCmd: 'v test notes/',
	},
	{
		slug: 'plugin-bridge',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/plugin-bridge',
		modeEn: 'Headless real vulpi.plugins.adapters',
		modeEs: 'Sin pantalla con vulpi.plugins.adapters real',
		descEn: 'Exercises real vulpi.plugins.adapters commands over a real ipc.Router gated by deny-by-default PermissionSet checks.',
		descEs: 'Ejercita comandos reales de vulpi.plugins.adapters sobre ipc.Router con control de permisos denegado por defecto.',
		testCmd: 'v test plugin-bridge/',
	},
	{
		slug: 'minimal',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/minimal',
		modeEn: 'Headless lifecycle',
		modeEs: 'Ciclo de vida sin pantalla',
		descEn: 'Smallest lifecycle demonstration: init, window creation, webview load, show, run, and clean teardown.',
		descEs: 'Demostración mínima del ciclo de vida: inicialización, ventana, carga, ejecución y cierre limpio.',
		testCmd: 'v test minimal/',
	},
	{
		slug: 'multi-window',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/multi-window',
		modeEn: 'Headless multi-window state',
		modeEs: 'Estado multiventana sin pantalla',
		descEn: 'Demonstrates creating, tracking, and destroying multiple independent windows via MockBackend.',
		descEs: 'Demuestra creación, seguimiento y destrucción de múltiples ventanas mediante MockBackend.',
		testCmd: 'v test multi-window/',
	},
	{
		slug: 'ipc-echo',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/ipc-echo',
		modeEn: 'Headless IPC & capability denial',
		modeEs: 'IPC y denegación de capacidades sin pantalla',
		descEn: 'Focused router dispatch test verifying granted echo commands succeed and ungranted commands fail closed.',
		descEs: 'Prueba enfocada en Router que verifica que los comandos permitidos responden y los no autorizados fallan cerrado.',
		testCmd: 'v test ipc-echo/',
	},
	{
		slug: 'markdown-editor',
		repo: 'vulpi-apps/examples',
		url: 'https://github.com/vulpi-apps/examples/tree/main/markdown-editor',
		modeEn: 'Pure V logic unit test',
		modeEs: 'Prueba unitaria de lógica V pura',
		descEn: 'Pure markdown-to-HTML subset converter illustrating testable native application logic independent of UI rendering.',
		descEs: 'Conversor Markdown a HTML en V puro que ilustra lógica nativa comprobable independiente del renderizado.',
		testCmd: 'v test markdown-editor/',
	},
];

export const CLI_COMMANDS = [
	{ cmd: 'vulpi doctor [--json]', descEn: 'Inspect V compiler, GTK/WebKitGTK (X11/Wayland), macOS, or Windows toolchain readiness.', descEs: 'Inspecciona compilador V, GTK/WebKitGTK (X11/Wayland), macOS o Windows.' },
	{ cmd: 'vulpi info [--json]', descEn: 'Print host platform, renderer engine, and Vulpi CLI version metadata.', descEs: 'Muestra plataforma anfitriona, motor WebView y versión del CLI Vulpi.' },
	{ cmd: 'vulpi capabilities [--json]', descEn: 'List core platform capability enums and supported platform matrix.', descEs: 'Lista capacidades centrales de plataforma y soporte por sistema operativo.' },
	{ cmd: 'vulpi inspect [path] [--json]', descEn: 'Read-only deterministic inspection of project name, granted capabilities, bundle plan, and webview backend.', descEs: 'Inspección determinista de nombre de proyecto, capacidades otorgadas, plan de empaquetado y backend.' },
	{ cmd: 'vulpi build [path]', descEn: 'Compile native V application binary for the host target.', descEs: 'Compila el binario nativo V para la plataforma anfitriona.' },
	{ cmd: 'vulpi dev [path]', descEn: 'Run local development workflow for a Vulpi project.', descEs: 'Ejecuta el flujo de desarrollo local de un proyecto Vulpi.' },
	{ cmd: 'vulpi check [path]', descEn: 'Run project formatting and headless test verification.', descEs: 'Ejecuta verificación de formato y pruebas sin pantalla del proyecto.' },
	{ cmd: 'vulpi bundle [path] [--format bundle|deb] [--json]', descEn: 'Generate bundle plan (--json writes nothing) or materialize desktop bundles and Linux .deb packages.', descEs: 'Genera plan de paquete (--json no escribe) o materializa paquetes de escritorio y .deb en Linux.' },
	{ cmd: 'vulpi completion <bash|zsh>', descEn: 'Emit deterministic shell completions directly from the CLI command registry.', descEs: 'Genera scripts deterministas de autocompletado bash o zsh.' },
];
